/**
 * Textes des fiches de la page expériences, écrits comme des articles :
 * un chapô, puis L'entreprise, La mission et Mes projets. Chaque fiche est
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
    description: `<p class="fiche-lead">Évaluer la cybersécurité du <strong>logiciel embarqué d'automates d'analyse sanguine</strong>.</p>
<h2>L'entreprise</h2>
<p><strong>HORIBA ABX</strong> (HORIBA Medical), à Montpellier, fait partie du groupe japonais HORIBA. Elle conçoit et fabrique des <strong>automates d'hématologie</strong> et leurs réactifs, utilisés par les laboratoires d'analyses médicales.</p>
<h2>La mission</h2>
<p>Thème : la <strong>cybersécurité des dispositifs médicaux</strong>. En alternance de septembre 2026 à juillet 2029, pendant mon cycle ingénieur à l'<strong>EPITA</strong> (majeure Cybersécurité &amp; Système), je contribue à définir et à déployer les mesures de cybersécurité des <strong>logiciels intégrés aux automates d'analyse médicale</strong>.</p>
<ul>
    <li>Participer à l'identification des <strong>risques et des vulnérabilités</strong> et à l'utilisation des outils de sécurité.</li>
    <li>Participer à la définition et au suivi des <strong>exigences de cybersécurité produit</strong>.</li>
    <li>Améliorer les pratiques de <strong>développement sécurisé</strong> et de <strong>protection des données</strong>, avec les équipes métiers et dans le respect des exigences qualité.</li>
</ul>
<h2>Mes projets</h2>
<h3>Revue d'exigences</h3>
<p>Pour chaque exigence de sécurité, je définis les critères de vérification, je collecte et j'analyse les preuves, puis je rends un verdict de conformité.</p>
${figure('exp_horiba_revue.svg', `Les quatre étapes : exigence, critères, preuves, verdict`, `La démarche d'une revue d'exigence, de bout en bout.`)}
<ul>
    <li><strong>Cryptographie</strong> : algorithmes approuvés, <strong>FIPS 140-2</strong>, chiffrement, hachage et protection des identifiants.</li>
    <li><strong>Système</strong> : durcissement, gestion des privilèges, exposition réseau, minimisation de l'image de production.</li>
    <li><strong>Données</strong> : bases contenant des données personnelles et de santé (PII/PHI).</li>
    <li><strong>Composants</strong> : inventaire logiciel (<strong>SBOM</strong>) et suivi des vulnérabilités.</li>
</ul>
<h3>Rapports d'audit</h3>
<p>Des rapports destinés aux responsables sécurité et aux équipes de développement.</p>
<h2>Compétences mises en œuvre</h2>
<ul>
    <li>Analyse des <strong>risques et des vulnérabilités</strong>.</li>
    <li>Sécurisation des environnements <strong>Windows et Linux</strong>.</li>
    <li>Outils d'analyse et de sécurité, <strong>scripting et automatisation</strong>.</li>
    <li>Protection des données et développement logiciel sécurisé.</li>
    <li>Exigences de cybersécurité produit et <strong>documentation technique</strong>.</li>
    <li>Travail en équipe pluridisciplinaire et <strong>anglais technique</strong>.</li>
</ul>`,
  },
  {
    start_date: `2026-05`, // Weborama
    description: `<p class="fiche-lead">Quatre mois entre technique et gouvernance : construire <strong>DB360</strong> et encadrer l'usage de l'IA par les équipes non tech.</p>
<h2>L'entreprise</h2>
<p><strong>Weborama</strong> travaille les <strong>données et l'intelligence artificielle appliquées au marketing</strong> : sa plateforme aide les marques, les agences et les éditeurs à comprendre l'intention d'achat de leurs audiences tout au long du parcours client, et à agir dessus.</p>
<h2>La mission</h2>
<p>Un stage <strong>Tech, AI Governance &amp; Citizen Developers</strong> : permettre aux équipes de produire avec l'IA sans sacrifier la sécurité, et mener un projet de données jusqu'à la production.</p>
<h2>Mes projets</h2>
<h3>DB360, mon initiative</h3>
<p>Les chiffres seuls ne justifiaient pas certains écarts de trafic. J'ai donc proposé une base d'événements horodatés (releases, downtimes, campagnes, incidents, faits extérieurs), <strong>corrélable aux métriques</strong>, et je l'ai portée du constat au <strong>déploiement en production</strong>.</p>
${figure('exp_weborama_db360.svg', `Les événements passent par un agent IA relié via MCP à la base MongoDB, exposée par une API REST à Grafana`, `Le trajet d'un événement dans DB360, sans saisie manuelle.`)}
<ul>
    <li><strong>Schéma</strong> conçu depuis la page blanche (<strong>MongoDB</strong>).</li>
    <li>Exposition par des <strong>routes API</strong> (Node.js) plutôt qu'un accès direct à la base.</li>
    <li><strong>Alimentation automatique</strong> par un agent IA raccordé via <strong>MCP</strong>.</li>
    <li>Mise en conteneur avec <strong>Docker</strong> et source de données <strong>Grafana</strong>.</li>
</ul>
<h3>Une équipe de vibe coders non tech</h3>
<p>Création d'une équipe de <strong>vibe coders</strong> issus de métiers non techniques. C'était à moi d'écrire <strong>toutes les règles</strong> qui l'encadrent.</p>
<ul>
    <li>Une <strong>configuration Claude partagée</strong> qui porte ces règles, les mêmes pour tout le monde.</li>
    <li>Sa <strong>mise à jour automatique</strong> sur les postes, skills et MCP compris (crons &amp; hooks).</li>
    <li>Des <strong>workshops</strong> pour expliquer comment tout cela fonctionne.</li>
</ul>
<h3>Gouvernance et outillage</h3>
<ul>
    <li>Revue de <strong>PRs sur le MCP interne</strong> (Python, TypeScript) et développement de <em>skills</em>.</li>
    <li>Validation des solutions des citizen developers : hygiène des secrets, absence de failles.</li>
    <li><strong>CI/CD</strong> avec <strong>GitHub Actions</strong> et intégration d'<strong>API LLM</strong> dans les workflows.</li>
</ul>`,
  },
  {
    start_date: `2025-10`, // ArtMajeur
    description: `<p class="fiche-lead">Comprendre ce qui fait vendre une œuvre, et encadrer les équipes non tech qui codent avec l'IA.</p>
<h2>L'entreprise</h2>
<p><strong>ArtMajeur</strong>, by YourArt, est une plateforme « art &amp; tech » qui met en relation artistes, galeries, collectionneurs et amateurs d'art : environ <strong>3,5 millions d'œuvres</strong> et <strong>1 million de comptes</strong>.</p>
<h2>La mission</h2>
<p>Un stage en <strong>data science</strong> : analyser le comportement des utilisateurs pour trouver ce qui améliore la visibilité, l'engagement et les ventes des artistes.</p>
<h2>Mes projets</h2>
<h3>Ce qui fait vendre une œuvre</h3>
<p>Analyse en <strong>SQL (PostgreSQL)</strong> et <strong>Python</strong>. Tout commence par le choix des ensembles : ce qui est performant, ce qui ne l'est pas, et ce qu'il faut écarter pour éviter le bruit.</p>
${figure('post_sets_diagram.png', `La base est répartie entre un ensemble écarté, un ensemble performant et un ensemble non performant`, `Les trois ensembles de départ, avant la moindre courbe.`)}
<h3>Dashboards</h3>
<p>Visualisations <strong>Plotly/Dash</strong> comparant les œuvres vendues et non vendues, pour les équipes produit, dev et communication.</p>
${figure('post_courbes_centiles.png', `Courbes des œuvres performantes et non performantes, avec les centiles C1 et C99`, `Retirer les centiles extrêmes aide à faire sortir le signal du bruit.`)}
${figure('post_dashboard_timeline.png', `Écran affichant un dashboard avec une timeline cumulative, à côté d'un ordinateur portable`, `Au bureau : un dashboard et sa timeline cumulative.`)}
<h3>Embeddings BERT</h3>
<p>Un pipeline qui classe par thème les descriptions d'œuvres et les biographies d'artistes, au service du référencement et de la recherche.</p>
<h3>Une équipe de vibe coders non tech</h3>
<p>Création d'une équipe de <strong>vibe coders</strong> issus de métiers non techniques. C'était à moi d'écrire <strong>toutes les règles</strong> qui l'encadrent.</p>
<ul>
    <li>Une <strong>configuration Claude partagée</strong> qui porte ces règles, les mêmes pour tout le monde.</li>
    <li>Sa <strong>mise à jour automatique</strong> sur les postes.</li>
    <li>Des <strong>workshops</strong> pour expliquer comment tout cela fonctionne.</li>
</ul>
<h2>Ce que ça a changé</h2>
<ul>
    <li>Une étude qui a mené à un <strong>changement sur la plateforme</strong>, validé par <strong>A/B testing</strong> puis déployé à tous.</li>
    <li>Une <strong>sensibilisation des équipes</strong> aux risques : clés d'API, hygiène des secrets.</li>
</ul>`,
  },
  {
    start_date: `2025-05`, // Hôtel Eldorado
    description: `<p class="fiche-lead">Trois mois de service au contact d'une clientèle internationale.</p>
<h2>L'entreprise</h2>
<p>L'<strong>Hôtel Eldorado</strong> est un hôtel 4 étoiles du quartier des Batignolles, à Paris, avec un restaurant de cuisine française et un jardin.</p>
<h2>La mission</h2>
<p><strong>Commis de salle</strong> : assurer le service au restaurant et en chambre, aux standards de l'établissement.</p>
<h2>Ce que j'ai fait</h2>
<ul>
    <li><strong>En salle</strong> : 40 places, 2 services par repas, environ <strong>75 couverts par service</strong>, avec une mise en place en autonomie.</li>
    <li><strong>En chambre</strong> : service avec attention au détail.</li>
</ul>
${figure('HotelEldorado2.jpg', `Tables dressées sous des parasols dans le jardin de l'Hôtel Eldorado`, `Le jardin de l'Hôtel Eldorado.`)}
<h2>Ce que j'en retiens</h2>
<p>Le <strong>travail en équipe</strong> et la gestion du stress en période d'affluence.</p>`,
  },
  {
    start_date: `2024-07`, // Pharmacie (2024)
    description: `<p class="fiche-lead">Un nouvel été à la réception d'une pharmacie.</p>
<h2>L'entreprise</h2>
<p>La <strong>pharmacie Giphar de Piquerouge</strong>, à Gaillac, est une officine de grande envergure, où environ 2/3 des références relèvent de la parapharmacie.</p>
<h2>La mission</h2>
<p><strong>Réceptionniste</strong> : faire entrer les produits en stock vite et sans erreur, dans le respect des normes de traçabilité.</p>
<h2>Ce que j'ai fait</h2>
${figure('pharmacie_facade_gierski.jpg', `Façade de la Pharmacie Giphar de Piquerouge`, `La pharmacie de Piquerouge, à Gaillac. Photo : Mathieu Gierski.`)}
<ul>
    <li>Réception des livraisons.</li>
    <li><strong>Gestion de stock</strong> et mise en rayon.</li>
</ul>
${figure('exp_pharmacie_circuit.svg', `Les quatre étapes : livraison, réception, stock, mise en rayon`, `Le parcours d'un produit, de la livraison au rayon.`)}
<h2>Ce que j'en retiens</h2>
<p>Le sens de l'<strong>organisation</strong>, dans un environnement réglementé et à fort volume. Le volume est tel qu'un robot de stockage a été installé depuis.</p>`,
  },
  {
    start_date: `2022-05`, // Pharmacie (2022)
    description: `<p class="fiche-lead">Quatre mois à la réception d'une pharmacie.</p>
<h2>L'entreprise</h2>
<p>La <strong>pharmacie Giphar de Piquerouge</strong>, à Gaillac, est une officine de grande envergure, où environ 2/3 des références relèvent de la parapharmacie.</p>
<h2>La mission</h2>
<p><strong>Réceptionniste</strong> : faire entrer les produits en stock vite et sans erreur, dans le respect des normes de traçabilité.</p>
<h2>Ce que j'ai fait</h2>
<ul>
    <li>Réception des livraisons.</li>
    <li><strong>Gestion de stock</strong> et mise en rayon.</li>
</ul>
${figure('exp_pharmacie_circuit.svg', `Les quatre étapes : livraison, réception, stock, mise en rayon`, `Le parcours d'un produit, de la livraison au rayon.`)}
<h2>Ce que j'en retiens</h2>
<p>Le sens de l'<strong>organisation</strong>, dans un environnement réglementé et à fort volume. Le volume est tel qu'un robot de stockage a été installé depuis.</p>`,
  },
];
