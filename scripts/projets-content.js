/**
 * Textes des fiches de la page projets. Toutes suivent le même plan :
 *   chapô, bloc « en bref », Le problème, Ce que j'ai fait (avec le schéma),
 *   Choix techniques (le quoi et le pourquoi), Le résultat, Ce que j'en
 *   retiens, puis une galerie de captures.
 * Chaque fiche est repérée par son identifiant en base.
 *
 * `cover` est soit un nom court (couverture projet_<nom>_cover.svg), soit un
 * fichier d'assets/Images/. `tech` est une liste de [choix, raison]. Pour
 * ajouter des captures : déposer les fichiers dans assets/Images/, puis
 * remplir `shots` avec des [fichier, légende].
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

const block = (body) => (Array.isArray(body) ? list(body) : `<p>${body}</p>`);

const section = (title, body) => (body ? `<h2>${title}</h2>\n${block(body)}` : '');

const techList = (tech) => (tech.length ? `<h2>Choix techniques</h2>
<dl class="fiche-tech">
${tech.map(([what, why]) => `    <div><dt>${what}</dt><dd>${why}</dd></div>`).join('\n')}
</dl>` : '');

const gallery = (shots) => (shots.length ? `<h2>En images</h2>
<div class="fiche-gallery">
${shots.map(([file, caption]) => figure(file, caption)).join('\n')}
</div>` : '');

const sheet = ({
  id, cover, lead, rows, problem, did, schema, tech = [], result, lesson,
  shots = [], languages,
}) => ({
  id,
  languages,
  image_url: `../assets/Images/${cover.includes('.') ? cover : `projet_${cover}_cover.svg`}`,
  description: [
    `<p class="fiche-lead">${lead}</p>`,
    facts(rows),
    section('Le problème', problem),
    section('Ce que j\'ai fait', did),
    schema ? figure(schema[0], schema[1]) : '',
    techList(tech),
    section('Le résultat', result),
    section('Ce que j\'en retiens', lesson),
    gallery(shots),
  ].filter(Boolean).join('\n'),
});

export const projects = [
  sheet({
    id: 225,
    cover: 'db360',
    lead: `Un <strong>journal d'événements horodatés</strong> pour savoir <em>pourquoi</em> le trafic bouge, porté de l'idée à la <strong>production</strong>.`,
    rows: [['Mon rôle', 'Initiative et réalisation de bout en bout'], ['Cadre', 'Stage chez Weborama'], ['Statut', 'En production']],
    problem: `L'analytics montre <em>que</em> quelque chose s'est passé, jamais <em>pourquoi</em>. Les causes d'un écart de trafic (campagnes, releases, incidents, actualité extérieure, décisions de réunion) ne sont écrites nulle part : elles vivent dans la mémoire de deux ou trois personnes. J'avais déjà buté sur ce manque pendant mes analyses chez <strong>ArtMajeur</strong>.`,
    did: [
      `Identifié le besoin et proposé le projet, puis conçu le <strong>schéma</strong> depuis la page blanche : entités, relations, contraintes.`,
      `Développé une <strong>API REST</strong> en Node.js devant la base.`,
      `Automatisé l'alimentation : une instance de <strong>Kōan</strong>, agent IA autonome, écrit les événements via <strong>MCP</strong>, sans saisie manuelle.`,
      `Conteneurisé avec <strong>Docker</strong>, déployé sur <strong>Railway</strong> et branché comme source de données <strong>Grafana</strong>.`,
    ],
    schema: ['exp_weborama_db360.svg', `Le trajet d'un événement, sans saisie manuelle.`],
    tech: [
      ['MongoDB', `Une release, un incident ou une campagne n'ont pas les mêmes champs. Un modèle document accepte ces formes différentes sans multiplier les tables ni les colonnes vides.`],
      ['Une API plutôt qu\'un accès direct', `Grafana et l'agent passent par des routes définies : la base n'est pas exposée, et le format des données reste sous contrôle.`],
      ['Un agent via MCP', `Personne ne remplit un journal à la main sur la durée. Confier la collecte à un agent est la seule façon pour que la base reste à jour.`],
      ['Grafana', `C'est là que les équipes regardent déjà leurs métriques : les événements s'affichent à côté des courbes, sans nouvel outil à apprendre.`],
    ],
    result: `DB360 est <strong>en production</strong> et <strong>utilisé par les équipes</strong> : la cause d'un écart se cherche dans Grafana au lieu d'être recollée à l'oral.`,
    lesson: `Un outil de données ne vaut que s'il est alimenté. Et la <strong>traçabilité</strong> est une cousine directe de la journalisation et de l'audit en sécurité.`,
  }),
  sheet({
    id: 228,
    cover: 'projet_villa_accueil.jpg',
    lead: `Le site de la maison de vacances de ma mère, sur le <strong>Bassin d'Arcachon</strong> : quatre langues, et un <strong>espace propriétaire</strong> qu'elle utilise seule.`,
    rows: [['Mon rôle', 'Conception et développement'], ['Langues', 'FR, EN, ES, DE'], ['Statut', 'En ligne']],
    problem: `La maison était présentée par une annonce sur une plateforme de location. Il fallait un site à elle, lisible par des voyageurs étrangers, et que ma mère puisse <strong>mettre à jour sans moi</strong>.`,
    did: [
      `Un site en <strong>quatre langues</strong>, avec des URL traduites page par page (<code>/galerie</code> en français, <code>/en/photos</code> en anglais).`,
      `Un sélecteur qui renvoie vers <em>la même page</em> dans l'autre langue, pas vers l'accueil.`,
      `Un <strong>espace propriétaire</strong> : demandes reçues, tarifs, photos et fréquentation.`,
      `Des pages mentions légales et confidentialité.`,
    ],
    schema: ['projet_villa.svg', `Du visiteur à la base, et l'espace propriétaire.`],
    tech: [
      ['Next.js 15 et React 19', `Les pages sont rendues côté serveur : elles s'affichent vite et sont bien référencées dans chaque langue.`],
      ['URL traduites', `Un voyageur allemand trouve et partage une adresse en allemand, et chaque langue est indexée séparément par les moteurs de recherche.`],
      ['Photos redimensionnées dans le navigateur', `Les photos prises au téléphone sont lourdes. Les réduire avant l'envoi rend l'upload rapide et évite les limites de taille du serveur.`],
      ['Analytics maison, identifiants salés', `Mesurer la fréquentation sans traceur tiers : les visiteurs ne sont pas suivis d'un site à l'autre.`],
      ['Turso/libSQL et Vercel', `Une base SQLite hébergée et un déploiement sans serveur à administrer : rien à maintenir pour un site familial.`],
    ],
    result: `Le site est en ligne, et ma mère <strong>gère seule</strong> ses photos et ses tarifs depuis l'espace propriétaire. Tout le contenu vient de l'annonce et de ses réponses : <strong>rien n'est inventé</strong>.`,
    lesson: `Concevoir pour une utilisatrice non technique : chaque écran de l'espace propriétaire répond à une question simple (« Que voulez-vous faire ? »).`,
    shots: [
      ['projet_villa_galerie.jpg', `La galerie, à l'adresse /galerie en français et /en/photos en anglais.`],
      ['projet_villa_langues.jpg', `Le sélecteur de langue garde la page en cours.`],
      ['projet_villa_admin.jpg', `L'espace propriétaire : demandes, tarifs, photos et fréquentation.`],
    ],
  }),
  sheet({
    id: 226,
    cover: 'projet_koan_pr.jpg',
    lead: `<strong>Kōan</strong> est un <strong>agent IA autonome open source</strong> d'Anantys. <em>Je n'en suis pas l'autrice : j'y ai contribué</em>, et ma pull request a été fusionnée.`,
    rows: [['Mon rôle', 'Contributrice'], ['Contribution', 'PR #1822, fusionnée'], ['Base de code', '~24 000 lignes de Python']],
    problem: `Une mission « toute l'organisation » devait couvrir tous les dépôts. En pratique, elle ne traitait que le <strong>premier par ordre alphabétique</strong>, toujours le même. Pour couvrir les <strong>72 dépôts</strong> du parc, il fallait relancer l'agent à la main, un dépôt à la fois.`,
    did: [
      `Remonté à la cause : sans tag de projet, la mission retombait sur <code>projects[0]</code>, et ce dépôt devenait le seul dossier de travail de l'agent.`,
      `Ajouté un tag explicite <code>[project:all]</code> : la mission est lancée <strong>une seule fois</strong> à la racine du workspace, avec tous les dépôts visibles, et itère sur chacun.`,
      `Adapté l'exécuteur : la préparation de branche Git est sautée à la racine, puisque chaque dépôt gère sa branche et sa PR dans la mission.`,
    ],
    schema: ['projet_koan.svg', `Ce que change le tag [project:all].`],
    tech: [
      ['Un tag explicite', `Changer le comportement par défaut aurait surpris les utilisateurs existants. Un tag opt-in ne casse rien, et un vrai projet nommé « all » reste prioritaire.`],
      ['Un correctif minimal', `+164 / −20 lignes sur 7 fichiers : moins de code touché, c'est une revue plus simple et moins de risque dans une base que je ne connaissais pas.`],
    ],
    result: `Une seule exécution couvre l'ensemble des dépôts au lieu de 72 lancements. La PR a été <strong>revue et fusionnée</strong> dans le dépôt d'Anantys.`,
    lesson: `Lire une base de code conséquente écrite par d'autres, trouver la <strong>vraie cause</strong> plutôt que le symptôme, et suivre la revue d'un projet. Côté sécurité, les garde-fous de Kōan (branches <code>koan/*</code>, PR en brouillon, jamais de commit direct sur <code>main</code>) montrent comment encadrer un agent qui écrit dans des dépôts.`,
    shots: [
      ['projet_koan_pr.jpg', `Ma pull request, fusionnée dans le dépôt d'Anantys.`],
    ],
  }),
  sheet({
    id: 212,
    cover: 'piscine',
    lead: `Se préparer à la <strong>piscine</strong> du cycle ingénieur en explorant ses langages et ses contraintes, avant le jour J.`,
    rows: [['Cadre', 'Projet personnel'], ['Langages', 'C, SQL'], ['Livrable', 'Calculatrice en ligne de commande']],
    problem: `La piscine impose du <strong>C</strong> bas niveau et du <strong>SQL</strong>, à un rythme soutenu. Je voulais arriver en ayant déjà pratiqué.`,
    did: [
      `Une <strong>calculatrice</strong> en C : opérations <strong>+, -, *, /, %</strong>, validation des arguments et historique des calculs.`,
      `Des fonctions d'affichage réécrites sans la bibliothèque standard.`,
      `Des exercices <strong>SQL</strong> sur une base de marché de l'art : sélections, jointures, agrégations, sous-requêtes.`,
    ],
    schema: ['projet_piscine.svg', `Le fonctionnement de la calculatrice.`],
    tech: [
      ['Fonctions réécrites', `S'entraîner à la contrainte de la piscine : tout faire avec <code>write</code>, sans <code>printf</code>.`],
      ['Makefile', `Compiler le projet par fichiers séparés, comme dans tous les rendus de la piscine.`],
    ],
    lesson: `Arriver à la piscine en connaissant déjà les outils, pour se concentrer sur les exercices.`,
    shots: [
      ['projet_piscine_sql.svg', `Les quatre tables de la base ArtMarket utilisée pour les exercices.`],
    ],
  }),
  sheet({
    id: 213,
    cover: 'scrap',
    lead: `Apprendre le <strong>web scraping</strong> en Python, entre cours théoriques (TD) et exercices pratiques (TP).`,
    rows: [['Cadre', 'Projet personnel'], ['Langage', 'Python'], ['Volume', '50 pages parcourues']],
    problem: `Récupérer des données qui n'existent que sous forme de pages web, sans API.`,
    did: [
      `Sur books.toscrape.com, l'extraction des titres, prix, notes et liens, sur <strong>50 pages</strong> de résultats.`,
      `La gestion de la pagination et l'<strong>export CSV</strong>.`,
    ],
    schema: ['projet_scrap.svg', `De la page web au fichier CSV.`],
    tech: [
      ['requests et BeautifulSoup4', `Le duo standard : l'un récupère le HTML, l'autre le parcourt avec des sélecteurs lisibles.`],
      ['Délais entre les requêtes', `Ne pas surcharger le site visé : un scraper poli ne se fait pas bloquer.`],
      ['Environnement virtuel', `Des dépendances isolées et reproductibles d'une machine à l'autre.`],
    ],
    result: `Un fichier CSV exploitable, et un support de cours réutilisable.`,
  }),
  sheet({
    id: 227,
    cover: 'projet_lacave_recap.jpg',
    lead: `La <strong>prise de commande au bar</strong> et le <strong>bilan des soirées</strong> de La Cave, l'association EPITA que je préside.`,
    rows: [['Mon rôle', 'Conception et développement'], ['Utilisateurs', 'Association de 200 membres'], ['Statut', 'Utilisé à chaque soirée']],
    problem: `Les commandes et les comptes des soirées étaient tenus <strong>sur papier</strong>. Aux heures d'affluence, avec des dizaines de commandes, c'était source d'erreurs et de comptes impossibles à refaire après coup.`,
    did: [
      `L'écran de <strong>prise de commande</strong> du bar : on clique les produits, on valide.`,
      `Cinq <strong>rôles</strong> qui ne voient pas la même chose : bar, préparation, service, responsable, et un compte de consultation en lecture seule.`,
      `Un <strong>catalogue</strong> de produits, sauces et ingrédients, avec les allergènes.`,
      `Une <strong>liste de courses</strong> générée pour chaque soirée à partir de la carte prévue.`,
      `Un <strong>récapitulatif figé</strong> à la clôture : commandes, chiffre d'affaires, coût et quantités vendues.`,
    ],
    schema: ['projet_lacave.svg', `Des rôles jusqu'à la base.`],
    tech: [
      ['iron-session', `Une session chiffrée dans un cookie : pas de table de sessions à gérer, et le rôle est vérifié côté serveur à chaque action.`],
      ['Server actions Next.js 15', `Chaque modification passe par une action serveur gardée par le rôle : impossible de la déclencher depuis un compte qui n'y a pas droit.`],
      ['Coût figé à la commande', `Si un prix change en cours d'année, le bilan d'une soirée passée reste juste.`],
      ['Prisma et Turso/libSQL', `Un schéma typé de bout en bout en TypeScript, et trois bases séparées : dev, test et production.`],
    ],
    result: `L'application <strong>remplace le papier</strong> et sert à <strong>chaque soirée</strong>, y compris aux créneaux de forte affluence.`,
    lesson: `Livrer à de vrais utilisateurs impose une rigueur que les projets d'école n'exigent pas : une erreur se voit un vendredi soir, au bar, devant tout le monde.`,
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
    rows: [['Mon rôle', 'Conception et développement'], ['Front', 'HTML, CSS, JavaScript'], ['Statut', 'En ligne']],
    problem: `Chaque correction de texte demandait de modifier le code et de redéployer. Je voulais mettre à jour mon parcours en quelques secondes, depuis n'importe où.`,
    did: [
      `Une API <strong>serverless</strong> et une base de données : cartes, publications et textes sont servis dynamiquement.`,
      `Un <strong>espace admin</strong> : modification des textes avec aperçu en direct, cartes, publications, messages et statistiques de visites.`,
      `Un design <strong>responsive</strong> avec des composants réutilisables : vignettes, fiches, filtres à facettes.`,
    ],
    schema: ['projet_portfolio.svg', `L'architecture du site que vous consultez.`],
    tech: [
      ['Sans framework', `Comprendre ce que font les frameworks à ma place, et garder un site léger.`],
      ['Fonctions Vercel et Turso', `Pas de serveur à administrer, et le contenu change sans redéploiement.`],
      ['Comparaison à temps constant', `Le mot de passe admin est vérifié sans fuite d'information par le temps de réponse.`],
      ['DOMPurify', `Le HTML venu de la base est nettoyé avant affichage, contre l'injection de script.`],
    ],
    result: `Le contenu du site se modifie depuis l'admin, sans toucher au code. Chaque push est déployé automatiquement sur <strong>Vercel</strong>.`,
    shots: [
      ['projet_portfolio_admin.jpg', `L'espace admin : textes des pages, cartes, publications, messages et visites.`],
    ],
  }),
  sheet({
    id: 210,
    cover: 'fps',
    lead: `Un <strong>FPS solo</strong> réalisé seule sous <strong>Unreal Engine</strong>, de la conception au jeu jouable.`,
    rows: [['Mon rôle', 'Projet individuel'], ['Cadre', 'ATU Sligo, Irlande'], ['Langage', 'C++']],
    languages: ['C++'],
    problem: `Concevoir un jeu complet seule, dans un moteur nouveau pour moi et dans une langue qui n'est pas la mienne.`,
    did: [
      `La logique de jeu en <strong>C++</strong> : déplacements, tir, ennemis IA et conditions de victoire.`,
      `La carte 3D, les textures et les assets avec <strong>Maya</strong> et Paint.`,
    ],
    schema: ['projet_fps.svg', `Les étapes de réalisation.`],
    result: `Un FPS jouable de bout en bout, rendu dans le cadre d'un semestre entièrement en anglais.`,
    lesson: `Porter seule toutes les casquettes d'un projet : conception, code, graphismes.`,
  }),
  sheet({
    id: 211,
    cover: 'recettes',
    lead: `Une application de recettes capable de proposer des plats <strong>à partir du contenu du frigo</strong>.`,
    rows: [['Cadre', 'ATU Sligo, Irlande'], ['Type', 'Application desktop'], ['Base', 'MariaDB']],
    problem: `Savoir quoi cuisiner avec ce qu'on a déjà, plutôt que chercher une recette puis acheter les ingrédients.`,
    did: [
      `Ajout, suppression, recherche et <strong>filtrage par ingrédient</strong>.`,
      `La suggestion des recettes réalisables avec les ingrédients disponibles, par <strong>constraint programming</strong>.`,
      `Le calcul des <strong>portions</strong> selon le nombre de convives.`,
    ],
    schema: ['projet_recettes.svg', `Les couches de l'application.`],
    tech: [
      ['Constraint programming', `« Quelles recettes puis-je faire ? » est un problème de contraintes : chaque recette exige des ingrédients en quantité suffisante.`],
      ['LINQ sur MariaDB', `Des requêtes écrites en C#, typées et lisibles, au lieu de chaînes SQL assemblées à la main.`],
      ['XAML', `Une interface multi-pages séparée de la logique.`],
    ],
  }),
  sheet({
    id: 208,
    cover: 'projet_ocr_interface.jpg',
    lead: `Photographier une grille de <strong>mots cachés</strong> et la faire résoudre, grâce à la reconnaissance de caractères (<strong>OCR</strong>).`,
    rows: [['Mon rôle', 'Réseau de neurones et interface GTK'], ['Équipe', '4 personnes'], ['Langage', 'C, sans bibliothèque de ML']],
    problem: `Passer d'une simple image à une grille résolue : nettoyer l'image, isoler chaque lettre, la reconnaître, puis chercher les mots. Le tout en C, sans bibliothèque d'apprentissage automatique.`,
    did: [
      `Le <strong>réseau de neurones</strong> qui reconnaît les 26 lettres, écrit de zéro en C avec son entraînement.`,
      `L'<strong>interface GTK</strong> : charger une image, puis lancer chaque étape à la main (nettoyage, rotation, détection, résolution) et voir le résultat s'afficher.`,
    ],
    schema: ['projet_ocr.svg', `Le pipeline, de l'image à la solution.`],
    tech: [
      ['784 → 128 → 26 neurones', `Chaque lettre est ramenée à une image de 28 × 28 pixels, soit 784 entrées. 128 neurones cachés, puis une sortie par lettre de l'alphabet.`],
      ['Sigmoïde et rétropropagation', `Le réseau le plus simple qui apprend : chaque erreur corrige les poids, avec un taux d'apprentissage de 0,1.`],
      ['Une interface étape par étape', `Voir l'image après chaque traitement permet de comprendre où une reconnaissance échoue, et de corriger une rotation à la main.`],
      ['GTK et Glade', `Les écrans sont dessinés dans Glade et reliés au code C par des signaux : l'interface ne se mélange pas au traitement.`],
    ],
    result: `Le réseau atteint <strong>99,9 % de précision</strong> sur son jeu d'entraînement, et le logiciel résout des grilles de bout en bout.`,
    lesson: `Comprendre un réseau de neurones de l'intérieur, sans bibliothèque : chaque multiplication de matrice, chaque mise à jour de poids.`,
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
    rows: [['Mon rôle', 'Menus et configuration des touches'], ['Équipe', '5 personnes'], ['Moteur', 'Godot, C#']],
    languages: ['C#'],
    problem: `Un jeu en équipe de cinq, avec un fantôme qui poursuit les joueurs grâce à un système de <strong>pathfinding</strong>. Se cacher le fait repartir ; s'il attrape un joueur, sa vision se brouille, et un écran entièrement flou signifie la fin de la partie.`,
    did: [
      `Les <strong>menus</strong> du jeu : accueil, pause, multijoueur, game over et victoire.`,
      `L'écran de <strong>configuration des touches</strong> : chaque action se réassigne d'un clic, et un bouton rétablit les touches par défaut.`,
      `Une partie du <strong>site du projet</strong>.`,
    ],
    schema: ['projet_escape.svg', `La boucle de jeu avec le fantôme.`],
    tech: [
      ['InputMap de Godot', `Les actions (avancer, sauter, courir…) sont découplées des touches : changer une touche ne touche pas au code du joueur.`],
      ['Sauvegarde dans un fichier de configuration', `Les touches choisies sont écrites dans un fichier du dossier utilisateur et rechargées au lancement : on les retrouve d'une partie à l'autre.`],
      ['C# dans Godot', `Un langage typé, déjà pratiqué en cours, pour les scripts de toute l'équipe.`],
    ],
    result: `Un premier niveau jouable de bout en bout, en solo ou à deux, présenté en soutenance avec son site et sa procédure d'installation.`,
    lesson: `Travailler à cinq sur un même dépôt : se répartir les scènes pour ne pas se marcher dessus, et intégrer souvent.`,
    shots: [
      ['projet_escape_controles.jpg', `L'écran de configuration des touches.`],
      ['projet_escape_cachette.jpg', `Une chambre du manoir, éclairée à la lampe.`],
      ['projet_escape_manoir.jpg', `Une pièce plongée dans le noir.`],
      ['projet_escape_salle.jpg', `Une autre pièce du manoir, à la lumière d'une lampe.`],
      ['projet_escape_victoire.jpg', `L'écran de victoire, à la fin du premier niveau.`],
    ],
  }),
];
