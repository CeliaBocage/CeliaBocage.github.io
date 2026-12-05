import { readFile } from 'node:fs/promises';
import { getDb } from '../lib/db.js';
import { ensureI18nColumn, localize, requestedLang } from '../lib/i18n.js';

// Rend navigation/posts.html ou navigation/fiche.html avec les balises propres
// au contenu demandé (voir middleware.js). Le reste de la page est inchangé :
// le contenu est toujours chargé par le navigateur.
const SITE = 'https://www.celiabocage.com';
const DEFAULT_IMAGE = `${SITE}/assets/Images/og-cover.png`;
const TEMPLATES = {
  fr: {
    post: new URL('../navigation/posts.html', import.meta.url),
    card: new URL('../navigation/fiche.html', import.meta.url),
  },
  en: {
    post: new URL('../en/navigation/posts.html', import.meta.url),
    card: new URL('../en/navigation/fiche.html', import.meta.url),
  },
};
const LOCALES = { fr: 'fr_FR', en: 'en_US' };
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// Texte seul d'un fragment HTML.
function plainText(html) {
  return String(html ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (match, code) => String.fromCodePoint(Number(code)))
    .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (match, name) => ENTITIES[name])
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Les réseaux sociaux n'affichent pas les SVG : image du site à la place.
function shareImage(path) {
  if (!path || !/\.(png|jpe?g)$/i.test(path)) return DEFAULT_IMAGE;
  return new URL(path, `${SITE}/navigation/`).href;
}

async function findPost({ slug }, lang) {
  if (typeof slug !== 'string') return null;
  const db = getDb();
  await ensureI18nColumn(db, 'posts');
  const result = await db.execute({
    sql: 'SELECT title, summary, image_url, i18n FROM posts WHERE slug = ? AND published = 1',
    args: [slug],
  });
  if (!result.rows[0]) return null;
  const post = localize(result.rows[0], 'posts', lang);
  return {
    title: post.title,
    description: post.summary,
    image: post.image_url,
    path: `posts?slug=${encodeURIComponent(slug)}`,
  };
}

async function findCard({ page, id }, lang) {
  if (typeof page !== 'string' || typeof id !== 'string') return null;
  const db = getDb();
  await ensureI18nColumn(db, 'cards');
  const result = await db.execute({
    sql: 'SELECT title, description, image_url, i18n FROM cards WHERE page = ? AND id = ?',
    args: [page, id],
  });
  if (!result.rows[0]) return null;
  const card = localize(result.rows[0], 'cards', lang);
  return {
    title: card.title,
    description: card.description,
    image: card.image_url,
    path: `fiche?page=${encodeURIComponent(page)}&id=${encodeURIComponent(id)}`,
  };
}

function withMeta(html, type, content, lang) {
  const title = escapeHtml(`${plainText(content.title)} – Célia Bocage`);
  const description = escapeHtml(plainText(content.description).slice(0, 160));
  const alternates = {
    fr: escapeHtml(`${SITE}/navigation/${content.path}`),
    en: escapeHtml(`${SITE}/en/navigation/${content.path}`),
  };
  const url = alternates[lang];
  const image = escapeHtml(shareImage(content.image));
  const tags = [
    `<title>${title}</title>`,
    `<link rel="canonical" href="${url}">`,
    `<link rel="alternate" hreflang="fr" href="${alternates.fr}">`,
    `<link rel="alternate" hreflang="en" href="${alternates.en}">`,
    `<link rel="alternate" hreflang="x-default" href="${alternates.fr}">`,
    description && `<meta name="description" content="${description}">`,
    `<meta property="og:type" content="${type === 'post' ? 'article' : 'website'}">`,
    `<meta property="og:locale" content="${LOCALES[lang]}">`,
    '<meta property="og:site_name" content="Célia Bocage">',
    `<meta property="og:title" content="${title}">`,
    description && `<meta property="og:description" content="${description}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    '<meta name="twitter:card" content="summary_large_image">',
  ].filter(Boolean).join('\n  ');

  // Les balises génériques du fichier sont retirées avant d'ajouter les bonnes.
  return html
    .replace(/[ \t]*<title>[\s\S]*?<\/title>\n?/, '')
    .replace(/[ \t]*<link rel="(canonical|alternate)"[^>]*>\n?/g, '')
    .replace(/[ \t]*<meta (name="(description|twitter:card)"|property="og:)[^>]*>\n?/g, '')
    // Une fonction : un « $ » dans un titre ne doit pas être interprété.
    .replace('</head>', () => `  ${tags}\n</head>`);
}

export default async function handler(req, res) {
  const type = req.query.type === 'post' ? 'post' : 'card';
  const lang = requestedLang(req.query.lang) || 'fr';
  let html = await readFile(TEMPLATES[lang][type], 'utf8');
  let cache = 'no-store';

  try {
    const content = await (type === 'post' ? findPost : findCard)(req.query, lang === 'fr' ? null : lang);
    if (content) {
      html = withMeta(html, type, content, lang);
      cache = 'public, s-maxage=60, stale-while-revalidate=600';
    }
  } catch (err) {
    // Base injoignable : la page d'origine est servie telle quelle.
    console.error('Erreur page:', err);
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', cache);
  return res.status(200).send(html);
}
