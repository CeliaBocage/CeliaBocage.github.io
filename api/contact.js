import { getDb } from '../lib/db.js';
import { requireAdmin } from '../lib/auth.js';
import { takeSlot } from '../lib/rate-limit.js';
import { mailConfigured, sendMessageEmail, sendTestEmail } from '../lib/mail.js';

async function getOrCreateSessionId(db, session_code) {
  if (!session_code) return null;

  const existing = await db.execute({
    sql: 'SELECT id FROM sessions WHERE session_code = ?',
    args: [session_code],
  });

  if (existing.rows.length > 0) {
    return existing.rows[0].id;
  }

  const result = await db.execute({
    sql: 'INSERT INTO sessions (session_code) VALUES (?)',
    args: [session_code],
  });

  return Number(result.lastInsertRowid);
}

// Longueurs maximales acceptées (reprises en maxlength dans le formulaire).
const MAX_LENGTHS = { nom: 100, email: 254, sujet: 200, message: 5000, session_code: 64 };

// Renvoie le premier champ qui n'est pas du texte ou qui est trop long.
function findInvalidField(body) {
  return Object.keys(MAX_LENGTHS).find((key) => {
    const value = body[key];
    if (value === undefined || value === null) return false;
    return typeof value !== 'string' || value.length > MAX_LENGTHS[key];
  });
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Vue admin : liste des messages reçus (protégée par mot de passe)
  if (req.method === 'GET') {
    try {
      if (!(await requireAdmin(req, res))) return;
    } catch (err) {
      console.error('Erreur contact (auth):', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }

    // Bouton de test de l'admin : envoie un email à CONTACT_TO_EMAIL sans
    // toucher à la base, pour vérifier la configuration Resend.
    if (req.query.test_email === '1') {
      const { status, error } = await sendTestEmail();
      if (status === 'disabled') {
        return res.status(200).json({
          status,
          message: "L'envoi d'emails n'est pas configuré : il manque RESEND_API_KEY ou CONTACT_TO_EMAIL.",
        });
      }
      if (status === 'failed') {
        return res.status(502).json({ status, error, message: "L'envoi a échoué." });
      }
      return res.status(200).json({ status, message: `Email de test envoyé à ${process.env.CONTACT_TO_EMAIL}.` });
    }

    try {
      const db = getDb();
      const result = await db.execute(
        'SELECT id, nom, email, sujet, message, session_code, created_at, mail_status, mail_error FROM messages ORDER BY created_at DESC'
      );
      return res.status(200).json(result.rows);
    } catch (err) {
      console.error('Erreur contact (list):', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  // Vue admin : suppression d'un message
  if (req.method === 'DELETE') {
    try {
      if (!(await requireAdmin(req, res))) return;
      const id = req.query.id || (req.body && req.body.id);
      if (!id) return res.status(400).json({ error: 'Champ requis : id' });
      await getDb().execute({ sql: 'DELETE FROM messages WHERE id = ?', args: [id] });
      return res.status(200).json({ success: true });
    } catch (err) {
      console.error('Erreur contact (delete):', err);
      return res.status(500).json({ error: 'Erreur serveur' });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = req.body || {};

  // Champ piège, invisible dans le formulaire : seul un robot le remplit. La
  // réponse imite un succès pour ne pas lui apprendre à le contourner.
  if (body.website) {
    return res.status(200).json({ success: true, message: 'Message envoyé !' });
  }

  const invalid = findInvalidField(body);
  if (invalid) {
    return res.status(400).json({ error: `Champ invalide ou trop long : ${invalid}` });
  }
  const { nom, email, sujet, message, session_code } = body;

  if (!nom || !email || !message) {
    return res.status(400).json({ error: 'Champs requis : nom, email, message' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Email invalide' });
  }

  try {
    const slot = await takeSlot(req, 'contact', 5, 60 * 60);
    if (!slot.allowed) {
      return res.status(429).json({ error: 'Trop de messages envoyés. Réessayez dans une heure.' });
    }

    const db = getDb();
    const session_id = await getOrCreateSessionId(db, session_code);

    // L'ordre compte : le message est écrit en base d'abord, envoyé par email
    // ensuite. Si Resend tombe ou n'est pas encore configuré, le message est
    // toujours dans l'espace admin au lieu de disparaître, et la confirmation
    // affichée est vraie.
    const inserted = await db.execute({
      sql: `INSERT INTO messages (session_id, session_code, nom, email, sujet, message, mail_status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [
        session_id,
        session_code || null,
        nom,
        email,
        sujet || null,
        message,
        mailConfigured() ? 'pending' : 'disabled',
      ],
    });
    const id = Number(inserted.lastInsertRowid);

    const { status, error } = await sendMessageEmail(
      { nom, email, sujet, message, session_code },
      id,
    );
    if (status !== 'disabled') {
      await db.execute({
        sql: 'UPDATE messages SET mail_status = ?, mail_error = ? WHERE id = ?',
        args: [status, error, id],
      });
    }
    if (status === 'failed') {
      // Le message est en sécurité en base, l'admin signale l'échec d'envoi.
      console.error('Erreur contact (email):', error);
    }

    return res.status(200).json({ success: true, message: 'Message envoyé !' });
  } catch (err) {
    console.error('Erreur contact:', err);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
}
