/**
 * Textes des fiches de la page projets, avec la même structure partout : un
 * chapô, un bloc « en bref », un schéma, des intertitres et une galerie.
 * Chaque fiche est repérée par son identifiant en base. Les couvertures et les
 * schémas sont les fichiers assets/Images/projet_*.svg.
 *
 * `cover` est soit un nom court (couverture projet_<nom>_cover.svg), soit un
 * fichier d'assets/Images/. Pour ajouter des captures à une fiche : déposer
 * les fichiers dans assets/Images/, puis remplir son tableau `shots` avec des
 * [fichier, légende].
 */

const figure = (file, caption, alt = caption) => `<figure>
    <img src="../assets/Images/${file}" alt="${alt}" loading="lazy">
    <figcaption>${caption}</figcaption>
</figure>`;

const facts = (rows) => `<dl class="fiche-facts">
${rows.map(([label, value]) => `    <div><dt>${label}</dt><dd>${value}</dd></div>`).join('\n')}
</dl>`;

const list = (items) => `<ul>
${items.map((item) => `    <li>${item}</li>`).join('\n')}
</ul>`;

const gallery = (shots) => (shots.length ? `<h2>En images</h2>
<div class="fiche-gallery">
${shots.map(([file, caption]) => figure(file, caption)).join('\n')}
</div>` : '');

const sheet = ({ id, cover, lead, rows, schema, sections, shots = [], languages }) => ({
  id,
  languages,
  image_url: `../assets/Images/${cover.includes('.') ? cover : `projet_${cover}_cover.svg`}`,
  description: [
    `<p class="fiche-lead">${lead}</p>`,
    facts(rows),
    figure(schema[0], schema[1]),
    ...sections.map(([title, body]) => `<h2>${title}</h2>\n${Array.isArray(body) ? list(body) : `<p>${body}</p>`}`),
    gallery(shots),
  ].filter(Boolean).join('\n'),
});

export const projects = [
  sheet({
    id: 225,
    cover: 'db360',
    lead: `Un <strong>journal d'événements horodatés</strong> pour savoir <em>pourquoi</em> le trafic bouge, porté du constat à la <strong>production</strong>.`,
    rows: [['Rôle', 'Mon initiative'], ['Cadre', 'Stage chez Weborama'], ['Statut', 'En production']],
    schema: ['exp_weborama_db360.svg', `Le trajet d'un événement, sans saisie manuelle.`],
    sections: [
      ['Le problème', `L'analytics montre <em>que</em> quelque chose s'est passé, jamais <em>pourquoi</em>. Les causes (campagnes, releases, incidents, actualité extérieure, décisions de réunion) vivent dans la mémoire de deux ou trois personnes. Le besoin est né de mes analyses chez <strong>ArtMajeur</strong>.`],
      ['La chaîne complète', [
        `<strong>Schéma</strong> conçu depuis la page blanche : entités, relations, contraintes.`,
        `Exposition par des <strong>routes API</strong> plutôt qu'un accès direct à la base.`,
        `<strong>Alimentation automatique</strong> : une instance de <strong>Kōan</strong> raccordée à la base via <strong>MCP</strong>.`,
        `<strong>MongoDB</strong>, Node.js, <strong>Docker</strong>, déploiement <strong>Railway</strong>, source de données <strong>Grafana</strong>.`,
      ]],
      ['Ce que j\'en retiens', `La <strong>traçabilité</strong> et la mémoire organisationnelle, cousines directes de la journalisation et de l'audit en sécurité.`],
    ],
  }),
  sheet({
    id: 228,
    cover: 'projet_villa_accueil.jpg',
    lead: `Le site d'une maison de vacances sur le <strong>Bassin d'Arcachon</strong>, en quatre langues, avec un <strong>espace propriétaire</strong>.`,
    rows: [['Cadre', 'Projet personnel'], ['Langues', 'FR, EN, ES, DE'], ['Statut', 'En ligne']],
    schema: ['projet_villa.svg', `Du visiteur à la base, et l'espace propriétaire.`],
    sections: [
      ['Pour le visiteur', [
        `<strong>Quatre langues</strong> avec des URL traduites par page.`,
        `Le sélecteur renvoie vers <em>la même page</em> dans l'autre langue, pas vers l'accueil.`,
      ]],
      ['Pour la propriétaire', `Un <strong>espace protégé</strong> pour changer les photos, fixer les tarifs et suivre le trafic. Les images sont redimensionnées et ré-encodées dans le navigateur avant l'envoi.`],
      ['Technique', [
        `<strong>Next.js 15</strong>, <strong>React 19</strong>, <strong>TypeScript</strong>, <strong>Tailwind CSS 4</strong>.`,
        `Base <strong>Turso/libSQL</strong>, déploiement <strong>Vercel</strong>.`,
      ]],
      ['Vie privée et rigueur', [
        `Analytics maison avec <strong>salage des identifiants</strong>, sans traceur tiers.`,
        `Pages mentions légales et confidentialité.`,
        `<strong>Aucun contenu inventé</strong> : tout vient de l'annonce et des échanges avec la propriétaire.`,
      ]],
    ],
    shots: [
      ['projet_villa_galerie.jpg', `La galerie, à l'adresse /galerie en français et /en/photos en anglais.`],
      ['projet_villa_langues.jpg', `Le sélecteur de langue garde la page en cours.`],
      ['projet_villa_admin.jpg', `L'espace propriétaire : demandes, tarifs, photos et fréquentation.`],
    ],
  }),
  sheet({
    id: 226,
    cover: 'projet_koan_pr.jpg',
    lead: `<strong>Kōan</strong> est un <strong>agent IA autonome open source</strong> d'Anantys. <em>Je n'en suis pas l'autrice : j'y ai contribué.</em>`,
    rows: [['Rôle', 'Contributrice'], ['Cadre', 'Open source'], ['Base de code', '~24 000 lignes de Python']],
    schema: ['projet_koan.svg', `Ce que change la boucle sur les dépôts.`],
    sections: [
      ['Le point de friction', `L'outil ne traitait qu'<strong>un dépôt par exécution</strong>. Pour couvrir tout le parc, il fallait le relancer <strong>72 fois à la main</strong>.`],
      ['Ma contribution', `La <strong>boucle d'itération sur les dépôts</strong>. Peu de code, mais c'est ce qui fait passer un outil du stade démonstration au stade exploitable.`],
      ['Ce que ça a demandé', [
        `Lire et modifier une base de code conséquente écrite par quelqu'un d'autre.`,
        `Identifier le <strong>vrai</strong> point de friction plutôt que le symptôme.`,
        `Suivre les conventions et la revue du projet.`,
      ]],
      ['Lecture sécurité', `Un agent avec accès en écriture à des dépôts Git est une surface à encadrer : branches <code>koan/*</code>, pull requests en brouillon uniquement, jamais de commit direct sur <code>main</code>.`],
    ],
    shots: [
      ['projet_koan_pr.jpg', `Ma pull request, fusionnée dans le dépôt d'Anantys.`],
    ],
  }),
  sheet({
    id: 212,
    cover: 'piscine',
    lead: `Se préparer à la <strong>piscine</strong> du cycle ingénieur en explorant ses langages et ses concepts.`,
    rows: [['Cadre', 'Projet personnel'], ['Langages', 'C, SQL'], ['Livrable', 'Calculatrice en ligne de commande']],
    schema: ['projet_piscine.svg', `Le fonctionnement de la calculatrice.`],
    sections: [
      ['La calculatrice', [
        `Opérations <strong>+, -, *, /, %</strong> en <strong>C</strong>, avec validation des arguments.`,
        `Fonctions d'affichage réimplémentées sans la bibliothèque standard.`,
        `Compilation et organisation avec un <strong>Makefile</strong>.`,
      ]],
      ['Le SQL', `Sur une base de marché de l'art : sélections, jointures, agrégations et sous-requêtes.`],
    ],
    shots: [
      ['projet_piscine_sql.svg', `Les quatre tables de la base ArtMarket utilisée pour les exercices.`],
    ],
  }),
  sheet({
    id: 213,
    cover: 'scrap',
    lead: `Apprendre le <strong>web scraping</strong> en Python, entre cours théoriques (TD) et exercices pratiques (TP).`,
    rows: [['Cadre', 'Projet personnel'], ['Langage', 'Python'], ['Volume', '50 pages parcourues']],
    schema: ['projet_scrap.svg', `De la page web au fichier CSV.`],
    sections: [
      ['L\'exercice', `Sur books.toscrape.com : extraire titres, prix, notes et liens, en gérant la pagination.`],
      ['Bonnes pratiques', [
        `Environnement virtuel Python.`,
        `<strong>Rate-limiting</strong> et délais entre les requêtes.`,
      ]],
    ],
  }),
  sheet({
    id: 227,
    cover: 'projet_lacave_recap.jpg',
    lead: `La <strong>prise de commande au bar</strong> et le <strong>bilan des soirées</strong> de l'association La Cave, jusque-là tenus à la main.`,
    rows: [['Rôle', 'Présidente de l\'association'], ['Utilisateurs', 'Association de 200 membres'], ['Statut', 'En service']],
    schema: ['projet_lacave.svg', `Des rôles jusqu'à la base.`],
    sections: [
      ['Chacun sa vue', `Authentification et rôles avec <strong>iron-session</strong> : le barman, le trésorier et le membre ne voient pas la même chose.`],
      ['Technique', `<strong>Next.js 15</strong>, <strong>TypeScript</strong>, ORM <strong>Prisma</strong>, base <strong>Turso/libSQL</strong>, déploiement <strong>Vercel</strong>.`],
      ['Autour du service', [
        `Un <strong>catalogue</strong> de produits, sauces et ingrédients, avec les allergènes.`,
        `Une <strong>liste de courses</strong> générée pour chaque soirée à partir de la carte prévue.`,
        `Un <strong>récapitulatif</strong> figé à la clôture : commandes, chiffre d'affaires, coût et quantités vendues.`,
      ]],
      ['Ce que j\'en retiens', `Livrer à de vrais utilisateurs impose une rigueur que les projets d'école n'exigent pas : une erreur se voit un vendredi soir, au bar, devant tout le monde.`],
    ],
    shots: [
      ['projet_lacave_accueil.jpg', `Le tableau de bord de la régie.`],
      ['projet_lacave_produits.jpg', `Le catalogue des produits vendus au bar.`],
      ['projet_lacave_recap.jpg', `Le récapitulatif d'une soirée de test, figé à la clôture.`],
    ],
  }),
  sheet({
    id: 214,
    cover: 'projet_portfolio_admin.jpg',
    lead: `Ce site, écrit <em>from scratch</em> sans framework, passé d'une page statique à une <strong>application full-stack</strong>.`,
    rows: [['Cadre', 'Projet personnel'], ['Front', 'HTML, CSS, JavaScript'], ['Statut', 'En ligne']],
    schema: ['projet_portfolio.svg', `L'architecture du site que vous consultez.`],
    sections: [
      ['Côté serveur', [
        `API <strong>serverless</strong> (fonctions Vercel) et base <strong>Turso/libSQL</strong> : le contenu est servi dynamiquement.`,
        `<strong>Espace admin</strong> protégé : comparaison à temps constant, secret en variable d'environnement.`,
      ]],
      ['Côté interface', `Design <strong>responsive</strong>, composants réutilisables (cartes, chips, grilles, filtres à facettes) et CSS découpé par domaine.`],
      ['Mise en ligne', `Déploiement continu sur <strong>Vercel</strong> à chaque push.`],
    ],
    shots: [
      ['projet_portfolio_admin.jpg', `L'espace admin : textes des pages, cartes, publications, messages et visites.`],
    ],
  }),
  sheet({
    id: 210,
    cover: 'fps',
    lead: `Un <strong>FPS solo</strong> réalisé seule sous <strong>Unreal Engine</strong>, de la conception au jeu jouable.`,
    rows: [['Équipe', 'Projet individuel'], ['Cadre', 'ATU Sligo, Irlande'], ['Langage', 'C++']],
    languages: ['C++'],
    schema: ['projet_fps.svg', `Les étapes de réalisation.`],
    sections: [
      ['Le gameplay', `Logique en <strong>C++</strong> : déplacements, tir, ennemis IA et conditions de victoire.`],
      ['Les assets', `Carte 3D, textures et visuels créés avec <strong>Maya</strong> et Paint.`],
      ['Le contexte', `Un projet en environnement international, entièrement en anglais.`],
    ],
  }),
  sheet({
    id: 211,
    cover: 'recettes',
    lead: `Une application de gestion de recettes capable de proposer des plats <strong>à partir du contenu du frigo</strong>.`,
    rows: [['Cadre', 'ATU Sligo, Irlande'], ['Type', 'Application desktop'], ['Base', 'MariaDB']],
    schema: ['projet_recettes.svg', `Les couches de l'application.`],
    sections: [
      ['Les fonctions', [
        `Ajout, suppression, recherche et <strong>filtrage par ingrédient</strong>.`,
        `<strong>Constraint programming</strong> : suggestion des recettes réalisables.`,
        `Calcul des <strong>portions</strong> selon le nombre de convives.`,
      ]],
      ['Technique', `<strong>C#</strong>, interface multi-pages en <strong>XAML</strong>, requêtes <strong>SQL/LINQ</strong>.`],
    ],
  }),
  sheet({
    id: 208,
    cover: 'projet_ocr_interface.jpg',
    lead: `Photographier une grille de <strong>mots cachés</strong> et la faire résoudre, grâce à la reconnaissance de caractères (<strong>OCR</strong>).`,
    rows: [['Équipe', '4 personnes'], ['Langage', 'C'], ['Précision', '99,9 % sur l\'alphabet français']],
    schema: ['projet_ocr.svg', `Le pipeline, de l'image à la solution.`],
    sections: [
      ['Le réseau de neurones', `Implémenté en <strong>C</strong>, avec la création de sa base de données d'entraînement.`],
      ['Le pipeline', `Prétraitement de l'image, segmentation, reconnaissance puis résolution.`],
      ['L\'interface', `<strong>GTK</strong> et <strong>Glade</strong> : charger une image et visualiser le résultat.`],
    ],
    shots: [
      ['projet_ocr_traitement.jpg', `Une grille avant et après le traitement de l'image.`],
      ['projet_ocr_segmentation.jpg', `La segmentation découpe la grille case par case.`],
      ['projet_ocr_solution.jpg', `Les mots retrouvés, entourés dans la grille.`],
      ['projet_ocr_interface.jpg', `L'écran d'accueil de l'interface GTK.`],
    ],
  }),
  sheet({
    id: 209,
    cover: 'projet_escape_salle.jpg',
    lead: `<em>Les maisons aux âmes perdues</em> : un <strong>escape game</strong> en solo ou à deux, dans un manoir hanté. Résoudre des énigmes en échappant à un fantôme.`,
    rows: [['Équipe', '5 personnes'], ['Moteur', 'Godot'], ['3D', 'Blender']],
    schema: ['projet_escape.svg', `La boucle de jeu avec le fantôme.`],
    sections: [
      ['L\'ennemi', `Le fantôme suit les joueurs grâce à un système de <strong>pathfinding</strong>. Se cacher le fait repartir. S'il attrape un joueur, sa vision se brouille et il réapparaît plus loin ; un écran entièrement flou, et c'est perdu.`],
      ['La réalisation', [
        `<strong>Modélisation 3D</strong> du manoir, des décors et de l'éclairage avec <strong>Blender</strong>.`,
        `Configuration des contrôles en <strong>C#</strong>, sauvegardée en <strong>JSON</strong>.`,
        `Intégration dans <strong>Godot</strong> : gameplay, physique, IA et interface.`,
      ]],
    ],
    shots: [
      ['projet_escape_cachette.jpg', `Une chambre du manoir, éclairée à la lampe.`],
      ['projet_escape_manoir.jpg', `Une pièce plongée dans le noir.`],
      ['projet_escape_salle.jpg', `Une autre pièce du manoir, à la lumière d'une lampe.`],
      ['projet_escape_controles.jpg', `Les touches se configurent et sont sauvegardées en JSON.`],
      ['projet_escape_victoire.jpg', `L'écran de victoire à la fin du premier niveau.`],
    ],
  }),
];
