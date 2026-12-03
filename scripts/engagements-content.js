/**
 * Textes des fiches des pages vie associative et passions : un chapô, un bloc
 * « en bref », des sections et, si besoin, un schéma puis une galerie.
 * Chaque fiche est repérée par son identifiant en base.
 *
 * Pour ajouter des photos : les déposer dans assets/Images/, puis remplir
 * `shots` avec des [fichier, légende], sans y remettre la photo de
 * couverture. `cover` est soit un nom court
 * (couverture vie_<cover>_cover.svg), soit un fichier d'assets/Images/.
 */

const figure = (file, caption) => `<figure>
    <img src="../assets/Images/${file}" alt="${caption}" loading="lazy">
    <figcaption>${caption}</figcaption>
</figure>`;

const facts = (rows) => `<dl class="fiche-facts">
${rows.map(([label, value]) => `    <div><dt>${label}</dt><dd>${value}</dd></div>`).join('\n')}
</dl>`;

const block = (body) => (Array.isArray(body)
  ? `<ul>\n${body.map((item) => `    <li>${item}</li>`).join('\n')}\n</ul>`
  : `<p>${body}</p>`);

const gallery = (shots) => (shots.length ? `<h2>En images</h2>
<div class="fiche-gallery">
${shots.map(([file, caption]) => figure(file, caption)).join('\n')}
</div>` : '');

const sheet = ({
  id, cover, logo, lead, rows, sections, schema, shots = [], dates,
}) => ({
  id,
  // [libellé affiché, date de fin AAAA-MM], pour un engagement terminé.
  dates,
  image_url: `../assets/Images/${cover.includes('.') ? cover : `vie_${cover}_cover.svg`}`,
  description: [
    logo ? `<img src="../assets/Images/${logo[0]}" alt="${logo[1]}" class="fiche-logo ${logo[2] || ''}">` : '',
    `<p class="fiche-lead">${lead}</p>`,
    facts(rows),
    ...sections.map(([title, body]) => `<h2>${title}</h2>\n${block(body)}`),
    schema ? figure(...schema) : '',
    gallery(shots),
  ].filter(Boolean).join('\n'),
});

export const engagements = [
  // === Vie associative ===
  sheet({
    id: 221,
    cover: 'vie_com_cover.jpg',
    dates: ['2025 - 2026', '2026-08'],
    lead: `Représenter l'<strong>EPITA</strong> auprès des futurs étudiants et de leurs familles, en France comme à l'étranger.`,
    rows: [['Mon rôle', `Membre du Staff' Communication`], ['Rythme', 'Environ 13 journées sur l\'année'], ['En 2025-2026', '3 JPO, 10 salons']],
    sections: [
      ['Sur le terrain', [
        `<strong>3 journées portes ouvertes</strong> et <strong>10 salons étudiants</strong>.`,
        `Des présentations dans des lycées en France (Dunkerque…) et à l'étranger (Roumanie…).`,
      ]],
      ['Ce que j\'y ai fait', [
        `Accueil et <strong>conseil personnalisé</strong> des candidats et de leurs familles.`,
        `<strong>Encadrement</strong> des étudiants présents sur les événements.`,
      ]],
      ['Ce que j\'y ai gagné', `De l'<strong>aisance à l'oral</strong> et le sens du relationnel.`],
    ],
    shots: [
      ['vie_com_radio.jpg', `Au micro de l'atelier franceinfo, en sweat du Staff' Com.`],
      ['vie_com_equipe.jpg', `L'équipe du Staff' Communication.`],
    ],
  }),
  sheet({
    id: 223,
    cover: 'vie_vss_cover.jpg',
    logo: ['vie_vss_logo.webp', 'Logo de STOP VSS'],
    lead: `<strong>Sentinelle</strong> contre les violences sexistes et sexuelles : veiller, prévenir et accompagner pendant les soirées étudiantes.`,
    rows: [['Mon rôle', 'Sentinelle formée'], ['Terrain', 'Soirées étudiantes'], ['Depuis', '2025']],
    sections: [
      ['La cause', `<strong>STOP VSS</strong> lutte contre les violences sexistes et sexuelles : du harcèlement de rue aux agressions sexuelles, en passant par les propos sexistes et les situations d'emprise.`],
      ['Prévenir', [
        `Une présence en soirée pour veiller à la <strong>sécurité des participants</strong>.`,
        `Des <strong>maraudes</strong> pour détecter les situations à risque avant qu'elles dégénèrent.`,
      ]],
      ['Intervenir et accompagner', [
        `En cas d'agression ou de comportement inapproprié : <strong>mise en sécurité</strong> de la victime.`,
        `Une écoute bienveillante et un soutien moral.`,
        `L'orientation vers les dispositifs d'aide adaptés et l'accompagnement dans les démarches.`,
      ]],
    ],
  }),
  sheet({
    id: 222,
    cover: 'vie_cave_cover.jpg',
    logo: ['vie_cave_logo.webp', 'Logo de La Cave'],
    lead: `Présider <strong>La Cave</strong>, l'association du terroir de l'EPITA : <strong>200 membres</strong>, un bureau de 8 personnes et des prestations traiteur jusqu'à 500 convives.`,
    rows: [['Mon rôle', 'Présidente'], ['Membres', '200'], ['Prestations', 'Une dizaine par an']],
    sections: [
      ['Diriger l\'association', [
        `Animation d'un <strong>bureau de 8 personnes</strong>.`,
        `<strong>Gestion budgétaire</strong> et planification annuelle.`,
      ]],
      ['Les prestations traiteur', `Je suis responsable des prestations pour les événements de l'école et des autres associations, du premier échange jusqu'au service.`],
      ['La vie de l\'association', [
        `Dégustations de vins et de fromages.`,
        `Sorties culturelles et visites de caves, de domaines viticoles et de fermes locales.`,
      ]],
      ['L\'outil que j\'ai développé', `Pour remplacer les commandes sur papier, j'ai conçu l'application de <a href="fiche?page=projets&amp;id=227">prise de commande et de bilan des soirées</a>.`],
    ],
    schema: ['vie_cave_prestation.svg', `La chaîne d'une prestation, prise en charge de bout en bout.`],
    shots: [
      ['vie_cave_raclette.jpg', `La raclette, préparée à la demande.`],
      ['vie_cave_stand.jpg', `Fin de piscine Epitech : le stand du jeu « Piquette ou Prime », pendant que La Cave recrute.`],
      ['vie_cave_aveugle.jpg', `« Piquette ou Prime » : goûter les yeux bandés et deviner.`],
    ],
  }),
  sheet({
    id: 220,
    cover: 'vie_chef_cover.jpg',
    logo: ['vie_sgdf_logo.png', 'Logo des Scouts et Guides de France', 'fiche-logo-wide'],
    lead: `Deux ans de bénévolat comme <strong>cheftaine</strong> aux Scouts et Guides de France : <strong>30 jeunes</strong> de 8 à 11 ans sous ma responsabilité et celle de l'équipe.`,
    rows: [['Mon rôle', 'Cheftaine bénévole'], ['Groupe', '30 jeunes, 8-11 ans'], ['Engagement', '5 à 15 h par mois']],
    sections: [
      ['Animer', `Concevoir et animer des activités éducatives pendant les réunions hebdomadaires, les week-ends et les camps, au sein d'une unité d'environ 100 scouts.`],
      ['Être responsable', `Veiller à la <strong>sécurité physique et morale</strong> des jeunes, en lien avec leurs familles.`],
      ['Ce que j\'en retiens', `La patience, la <strong>pédagogie</strong> et le sens des responsabilités.`],
    ],
    shots: [
      ['vie_chef_duo.jpg', `En chemise orange et foulard.`],
      ['vie_chef_hamac.jpg', `Pause hamac au camp.`],
    ],
  }),
  sheet({
    id: 219,
    cover: 'vie_scout_cover.jpg',
    logo: ['vie_sgdf_logo.png', 'Logo des Scouts et Guides de France', 'fiche-logo-wide'],
    lead: `<strong>Neuf ans de scoutisme</strong> à Gaillac, de la branche cadette à la branche aînée.`,
    rows: [['Mouvement', 'Scouts et Guides de France'], ['Lieu', 'Gaillac'], ['Durée', '9 ans']],
    sections: [
      ['Au programme', `Réunions hebdomadaires, week-ends et <strong>camps</strong> d'été.`],
      ['Ce que ça m\'a appris', [
        `L'<strong>autonomie</strong>.`,
        `Le sens du collectif.`,
        `Le goût de la vie en plein air.`,
      ]],
      ['La suite', `En 2022, je suis passée de l'autre côté en devenant <a href="fiche?page=vie-associative&amp;id=220">cheftaine</a>.`],
    ],
    schema: ['vie_scout_parcours.svg', `De scoute à cheftaine.`],
    shots: [
      ['vie_scout_depart.jpg', `Sacs bouclés, avant le départ.`],
    ],
  }),

  // === Passions ===
  sheet({
    id: 216,
    cover: 'sport',
    lead: `Du <strong>rugby</strong> en club, de la musculation, de la course et du surf : le sport rythme mes semaines.`,
    rows: [['Rugby', '2 entraînements par semaine'], ['Musculation', '3 séances par semaine'], ['Club', 'USOMC, Les Massives']],
    sections: [
      ['Rugby', `En club avec les Massives de l'USOMC : <strong>esprit d'équipe</strong>, combativité et solidarité.`],
      ['Musculation', `La discipline personnelle et le <strong>dépassement de soi</strong>.`],
      ['Running', `Des courses régulières pour l'endurance et la gestion de l'effort.`],
      ['Surf', `Sur la côte atlantique : lire les conditions et savoir patienter.`],
    ],
  }),
  sheet({
    id: 215,
    cover: 'cyber',
    lead: `Apprendre la <strong>cybersécurité</strong> en autodidacte, en attaquant des machines faites pour ça.`,
    rows: [['Depuis', '2024'], ['Pratique', 'Pentest et CTF'], ['Plateformes', 'TryHackMe, HackTheBox, RootMe, HackThisSite']],
    sections: [
      ['Pentest', `Sur des environnements virtuels : reconnaissance, exploitation de vulnérabilités, <strong>élévation de privilèges</strong>.`],
      ['CTF', `Des <strong>Capture The Flag</strong> pour progresser en sécurité offensive : cryptographie, stéganographie, forensics, web.`],
      ['Rester à jour', [
        `Veille sur les dernières vulnérabilités (<strong>CVE</strong>) et les techniques d'attaque et de défense.`,
        `Des <strong>petits projets personnels</strong> pour monter en compétences en dehors du cursus.`,
      ]],
    ],
  }),
  sheet({
    id: 218,
    cover: 'oeno',
    lead: `Comprendre le <strong>vin</strong>, de la vigne à la bouteille.`,
    rows: [['Depuis', '2024'], ['Cadre', 'La Cave, EPITA']],
    sections: [
      ['Apprendre', `Les cépages, les terroirs et le processus de <strong>vinification</strong>.`],
      ['Pratiquer', `Des dégustations commentées pour affiner le palais et la culture œnologique.`],
      ['Partager', `Comme <a href="fiche?page=vie-associative&amp;id=222">présidente de La Cave</a>, j'organise des dégustations et des visites de domaines.`],
    ],
  }),
  sheet({
    id: 217,
    cover: 'voyage',
    lead: `<strong>Tanzanie, Irlande, Indonésie, Roumanie</strong> : voyager pour découvrir d'autres cultures et d'autres paysages.`,
    rows: [['Afrique', 'Tanzanie'], ['Asie', 'Indonésie'], ['Europe', 'Irlande, Roumanie']],
    sections: [
      ['Tanzanie', `À <strong>Zanzibar</strong> : une culture et des paysages uniques en Afrique de l'Est.`],
      ['Irlande', `Sligo, Galway, Dublin, Cork, Belfast… explorées pendant mon <strong>semestre d'échange</strong>.`],
      ['Indonésie', `Jakarta, Yogyakarta, Ubud : une immersion dans la diversité de l'archipel.`],
      ['Roumanie', `À Bucarest, le patrimoine historique d'Europe de l'Est.`],
    ],
  }),
  sheet({
    id: 230,
    cover: 'photo',
    lead: `La <strong>photographie</strong>, en voyage comme au quotidien.`,
    rows: [['Depuis', '2023'], ['Terrain', 'Voyages et quotidien']],
    sections: [
      ['Ce que je travaille', `Le cadrage, la lumière et la composition.`],
      ['Pourquoi', `C'est un exercice d'<strong>observation</strong> et de patience : regarder longtemps avant de déclencher, ce qui se transpose plutôt bien à l'analyse de données comme à la reconnaissance.`],
    ],
  }),
  sheet({
    id: 231,
    cover: 'plongee',
    lead: `La <strong>plongée sous-marine</strong>, une discipline qui m'a immédiatement captivée.`,
    rows: [['Niveau', '1 FFESSM'], ['Objectif', 'Les niveaux suivants']],
    sections: [
      ['Ce qui change tout', `Un rapport au corps, à la pression et à l'environnement différent de tous les autres sports que j'ai pratiqués : le <strong>contrôle de la respiration</strong> et le calme priment sur la performance.`],
      ['En équipe', `Évoluer dans un milieu qui ne pardonne pas l'improvisation, avec un vrai plaisir à progresser palier par palier.`],
    ],
  }),
];
