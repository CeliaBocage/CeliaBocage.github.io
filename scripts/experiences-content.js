/**
 * Textes des fiches de la page expériences, écrits comme des articles :
 * un chapô, des intertitres et des images légendées. Chaque fiche est
 * repérée par sa date de début (start_date).
 */

const figure = (file, alt, caption) => `<figure>
    <img src="../assets/Images/${file}" alt="${alt}" loading="lazy">
    <figcaption>${caption}</figcaption>
</figure>`;

export const experiences = [
  {
    start_date: `2026-10`, // HORIBA ABX
    image_url: `../assets/Images/horiba.png`,
    description: `<p class="fiche-lead">Évaluer la cybersécurité du <strong>logiciel embarqué d'automates d'analyse sanguine</strong>, pour vérifier sa conformité aux exigences cyber du marché des <strong>dispositifs médicaux</strong>.</p>
<h2>Le contexte</h2>
<p>Je suis en alternance pendant mon <strong>cycle ingénieur à l'EPITA</strong>, majeure <strong>Cybersécurité &amp; Système</strong>, de septembre 2026 à juillet 2029.</p>
<h2>Revue d'exigences</h2>
<p>Pour chaque exigence de sécurité, je définis les critères de vérification, je collecte et j'analyse les preuves, puis je rends un verdict de conformité.</p>
${figure('exp_horiba_revue.svg', `Les quatre étapes : exigence, critères, preuves, verdict`, `La démarche d'une revue d'exigence, de bout en bout.`)}
<h2>Ce que j'examine</h2>
<ul>
    <li><strong>Cryptographie</strong> : algorithmes approuvés, <strong>FIPS 140-2</strong>, chiffrement, hachage et protection des identifiants.</li>
    <li><strong>Système</strong> : durcissement, gestion des privilèges, exposition réseau, minimisation de l'image de production.</li>
    <li><strong>Données</strong> : bases contenant des données personnelles et de santé (PII/PHI).</li>
    <li><strong>Composants</strong> : inventaire logiciel (<strong>SBOM</strong>) et suivi des vulnérabilités.</li>
</ul>
<h2>Ce que je livre</h2>
<p>Des <strong>rapports d'audit</strong> destinés aux responsables sécurité et aux équipes de développement.</p>`,
  },
  {
    start_date: `2026-05`, // Weborama
    description: `<p class="fiche-lead">Quatre mois entre technique et gouvernance : construire <strong>DB360</strong> jusqu'à la production, et encadrer l'usage de l'IA par les équipes non tech.</p>
<h2>DB360, mon initiative</h2>
<p>Les chiffres seuls ne justifiaient pas certains écarts de trafic. J'ai donc proposé une base d'événements horodatés (releases, downtimes, campagnes, incidents, faits extérieurs), <strong>corrélable aux métriques</strong>, et je l'ai portée du constat au <strong>déploiement en production</strong>.</p>
${figure('exp_weborama_db360.svg', `Les événements passent par un agent IA relié via MCP à la base MongoDB, exposée par une API REST à Grafana`, `Le trajet d'un événement dans DB360, sans saisie manuelle.`)}
<h2>La chaîne complète</h2>
<ul>
    <li><strong>Schéma</strong> conçu depuis la page blanche : entités, relations, contraintes (<strong>MongoDB</strong>).</li>
    <li>Exposition par des <strong>routes API</strong> (Node.js) plutôt qu'un accès direct à la base.</li>
    <li><strong>Alimentation automatique</strong> : un agent IA raccordé à la base via <strong>MCP</strong>.</li>
    <li>Mise en conteneur avec <strong>Docker</strong> et source de données <strong>Grafana</strong>.</li>
</ul>
<h2>Gouvernance de l'IA</h2>
<ul>
    <li>Revue de <strong>PRs sur le MCP interne</strong> (Python, TypeScript) et développement de <em>skills</em>.</li>
    <li>Validation des solutions produites par les <strong>citizen developers</strong> : hygiène des secrets, absence de failles, rôle technique de management des différents pôles.</li>
    <li><strong>CI/CD</strong> avec <strong>GitHub Actions</strong> et intégration d'<strong>API LLM</strong> dans les workflows développeurs.</li>
    <li><strong>Synchronisation des configurations</strong> Claude, skills et MCP sur les postes (crons &amp; hooks).</li>
</ul>
<h2>Transmettre</h2>
<p>Un suivi hebdomadaire et des <strong>workshops</strong> sur les bases de l'informatique, le <em>vibe coding</em> et la gouvernance IA : sensibiliser aux risques, débloquer, faire monter en autonomie.</p>`,
  },
  {
    start_date: `2025-10`, // ArtMajeur
    description: `<p class="fiche-lead">Comprendre ce qui fait vendre une œuvre sur une plateforme d'environ <strong>3,5 millions d'œuvres</strong> et <strong>1 million de comptes</strong>, acheteurs et artistes.</p>
<h2>Bien découper les données</h2>
<p>J'analyse le comportement des utilisateurs en <strong>SQL (PostgreSQL)</strong> et <strong>Python</strong> (pandas, statistiques). Tout commence par le choix des ensembles : ce qui est performant, ce qui ne l'est pas, et ce qu'il faut écarter pour éviter le bruit.</p>
${figure('post_sets_diagram.png', `La base est répartie entre un ensemble écarté, un ensemble performant et un ensemble non performant`, `Les trois ensembles de départ, avant la moindre courbe.`)}
<p>J'écris des <strong>requêtes SQL complexes</strong> qui traitent les données directement, et je participe à la gestion, à la maintenance et à l'optimisation de la <strong>base de données</strong> de la plateforme.</p>
<h2>Faire parler les courbes</h2>
<p>Dashboards et visualisations <strong>Plotly/Dash</strong> (radar charts, courbes de percentiles) comparent les œuvres vendues et non vendues, pour les équipes produit, dev et communication.</p>
${figure('post_courbes_centiles.png', `Courbes des œuvres performantes et non performantes, avec les centiles C1 et C99`, `Retirer les centiles extrêmes aide à faire sortir le signal du bruit.`)}
${figure('post_dashboard_timeline.png', `Écran affichant un dashboard avec une timeline cumulative, à côté d'un ordinateur portable`, `Au bureau : un dashboard et sa timeline cumulative.`)}
<h2>Du texte au référencement</h2>
<p>J'ai développé un <strong>pipeline d'embeddings BERT</strong> pour analyser les descriptions d'œuvres et les biographies d'artistes (classification thématique), au service du référencement et de la recherche.</p>
<h2>Ce que ça a changé</h2>
<ul>
    <li>Des <strong>leviers d'amélioration</strong> pour la visibilité, l'engagement et les ventes des artistes.</li>
    <li>Une étude qui a mené à un <strong>changement sur la plateforme</strong>, validé par <strong>A/B testing</strong> puis déployé à tous les utilisateurs.</li>
    <li>Une <strong>sensibilisation des équipes</strong> aux risques de sécurité : clés d'API, hygiène des secrets.</li>
</ul>`,
  },
  {
    start_date: `2025-05`, // Hôtel Eldorado
    description: `<p class="fiche-lead">Trois mois de service dans un <strong>hôtel 4 étoiles</strong> parisien, au contact d'une clientèle internationale.</p>
<h2>En salle</h2>
<p>La salle compte 40 places, avec 2 services par repas, soit environ <strong>75 couverts par service</strong>. Je faisais la mise en place en <strong>autonomie</strong> et je gérais le service en toute polyvalence.</p>
${figure('HotelEldorado2.jpg', `Tables dressées sous des parasols dans le jardin de l'Hôtel Eldorado`, `Le jardin de l'Hôtel Eldorado.`)}
<h2>En chambre</h2>
<p>J'assurais aussi le <strong>service en chambre</strong>, avec attention au détail et respect des standards de l'établissement.</p>
<h2>Ce que j'en retiens</h2>
<p>Le <strong>travail en équipe</strong> et la gestion du stress en période d'affluence.</p>`,
  },
  {
    start_date: `2024-07`, // Pharmacie, second passage
    description: `<p class="fiche-lead">Un nouvel été à la réception d'une pharmacie de grande envergure, où environ 2/3 des références relèvent de la parapharmacie.</p>
${figure('pharmacie_facade_gierski.jpg', `Façade de la Pharmacie Giphar de Piquerouge`, `La pharmacie de Piquerouge, à Gaillac. Photo : Mathieu Gierski.`)}
<h2>Au quotidien</h2>
<p>Réception des livraisons, <strong>gestion de stock</strong> et mise en rayon.</p>
${figure('exp_pharmacie_circuit.svg', `Les quatre étapes : livraison, réception, stock, mise en rayon`, `Le parcours d'un produit, de la livraison au rayon.`)}
<h2>L'exigence</h2>
<p>De la <strong>rigueur</strong> et de la rapidité, dans le respect des normes de traçabilité. Le volume est tel qu'un robot de stockage a été installé depuis.</p>
<h2>Ce que j'en retiens</h2>
<p>Le sens de l'<strong>organisation</strong>, dans un environnement réglementé et à fort volume.</p>`,
  },
  {
    start_date: `2022-05`, // Pharmacie, premier passage
    description: `<p class="fiche-lead">Quatre mois à la réception d'une pharmacie de grande envergure, où environ 2/3 des références relèvent de la parapharmacie.</p>
<h2>Au quotidien</h2>
<p>Réception des livraisons, <strong>gestion de stock</strong> et mise en rayon.</p>
${figure('exp_pharmacie_circuit.svg', `Les quatre étapes : livraison, réception, stock, mise en rayon`, `Le parcours d'un produit, de la livraison au rayon.`)}
<h2>L'exigence</h2>
<p>De la <strong>rigueur</strong> et de la rapidité, dans le respect des normes de traçabilité. Le volume est tel qu'un robot de stockage a été installé depuis.</p>
<h2>Ce que j'en retiens</h2>
<p>Le sens de l'<strong>organisation</strong>, dans un environnement réglementé et à fort volume.</p>`,
  },
];
