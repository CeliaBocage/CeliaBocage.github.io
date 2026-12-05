// Traductions anglaises des fiches (table cards), par identifiant.
// Appliquées par scripts/translate-en.js dans la colonne i18n. Les listes
// (contexte, catégories, thèmes) passent par le glossaire terms.en.js.
// `from` : empreinte du français traduit (lib/i18n.js, sourceHash), pour
// repérer une fiche modifiée depuis sa traduction.

export default {
  // ── Expériences ─────────────────────────────────────────────────────────
  232: {
    title: 'Cybersecurity apprentice - <a href="https://www.horiba.com" target="_blank" style="color: inherit; text-decoration: underline;">HORIBA ABX</a>',
    date_range: 'Since Oct. 2026',
    description: `<p class="fiche-lead">Assessing the cybersecurity of the <strong>embedded software of blood analysers</strong>.</p>
<h2>The company</h2>
<p><strong>HORIBA ABX</strong> (HORIBA Medical), in Montpellier, is part of the Japanese HORIBA group. It designs and manufactures <strong>haematology analysers</strong> and their reagents, used by medical laboratories.</p>
<h2>The role</h2>
<p>Topic: the <strong>cybersecurity of medical devices</strong>. As an apprentice from September 2026 to July 2029, during my engineering cycle at <strong>EPITA</strong> (Cybersecurity &amp; Systems major), I help define and roll out the cybersecurity measures of the <strong>software embedded in medical analysers</strong>.</p>
<ul>
    <li>Helping to identify <strong>risks and vulnerabilities</strong> and to use the security tools.</li>
    <li>Helping to define and track <strong>product cybersecurity requirements</strong>.</li>
    <li>Improving <strong>secure development</strong> and <strong>data protection</strong> practices, with the business teams and in line with quality requirements.</li>
</ul>
<h2>My projects</h2>
<h3>Requirements review</h3>
<p>For each security requirement, I define the verification criteria, collect and analyse the evidence, then give a compliance verdict.</p>
<figure>
    <img src="../assets/Images/exp_horiba_revue.svg" alt="The four steps: requirement, criteria, evidence, verdict" loading="lazy">
    <figcaption>How a requirement review works, from start to finish.</figcaption>
</figure>
<ul>
    <li><strong>Cryptography</strong>: approved algorithms, <strong>FIPS 140-2</strong>, encryption, hashing and credential protection.</li>
    <li><strong>System</strong>: hardening, privilege management, network exposure, minimising the production image.</li>
    <li><strong>Data</strong>: databases holding personal and health data (PII/PHI).</li>
    <li><strong>Components</strong>: software inventory (<strong>SBOM</strong>) and vulnerability tracking.</li>
</ul>
<h3>Audit reports</h3>
<p>Reports written for security officers and development teams.</p>
<h2>Skills used</h2>
<ul>
    <li>Analysing <strong>risks and vulnerabilities</strong>.</li>
    <li>Securing <strong>Windows and Linux</strong> environments.</li>
    <li>Analysis and security tools, <strong>scripting and automation</strong>.</li>
    <li>Data protection and secure software development.</li>
    <li>Product cybersecurity requirements and <strong>technical documentation</strong>.</li>
    <li>Working in a multidisciplinary team and <strong>technical English</strong>.</li>
</ul>`,
  },
  224: {
    title: 'Tech internship, AI Governance &amp; Citizen Developers - <a href="https://weborama.com" target="_blank" style="color: inherit; text-decoration: underline;">Weborama</a>',
    date_range: '4 months',
    description: `<p class="fiche-lead">Four months between engineering and governance: building <strong>DB360</strong> and framing how non-tech teams use AI.</p>
<h2>The company</h2>
<p><strong>Weborama</strong> works on <strong>data and artificial intelligence applied to marketing</strong>: its platform helps brands, agencies and publishers understand the purchase intent of their audiences throughout the customer journey, and act on it.</p>
<h2>The role</h2>
<p>A <strong>Tech, AI Governance &amp; Citizen Developers</strong> internship: letting teams build with AI without sacrificing security, and taking a data project all the way to production.</p>
<h2>My projects</h2>
<h3>DB360, my own initiative</h3>
<p>The numbers alone could not explain some traffic gaps. So I proposed a database of timestamped events (releases, downtimes, campaigns, incidents, outside events) <strong>that can be correlated with the metrics</strong>, and took it from the first observation to <strong>production deployment</strong>.</p>
<figure>
    <img src="../assets/Images/exp_weborama_db360.svg" alt="Events go through an AI agent connected via MCP to the MongoDB database, exposed to Grafana by a REST API" loading="lazy">
    <figcaption>The path of an event in DB360, with no manual input.</figcaption>
</figure>
<ul>
    <li>A <strong>schema</strong> designed from a blank page (<strong>MongoDB</strong>).</li>
    <li>Exposed through <strong>API routes</strong> (Node.js) rather than direct database access.</li>
    <li><strong>Automatic feeding</strong> by an AI agent connected through <strong>MCP</strong>.</li>
    <li>Containerised with <strong>Docker</strong>, and a <strong>Grafana</strong> data source.</li>
</ul>
<h3>A team of non-tech vibe coders</h3>
<p>Setting up a team of <strong>vibe coders</strong> from non-technical roles. It was up to me to write <strong>all the rules</strong> that frame it.</p>
<ul>
    <li>A <strong>shared Claude configuration</strong> that carries these rules, the same for everyone.</li>
    <li>Its <strong>automatic update</strong> on every workstation, skills and MCP included (crons &amp; hooks).</li>
    <li><strong>Workshops</strong> to explain how it all works.</li>
</ul>
<h3>Governance and tooling</h3>
<ul>
    <li>Reviewing <strong>PRs on the internal MCP</strong> (Python, TypeScript) and developing <em>skills</em>.</li>
    <li>Validating the citizen developers' solutions: secret hygiene, no vulnerabilities.</li>
    <li><strong>CI/CD</strong> with <strong>GitHub Actions</strong> and integrating <strong>LLM APIs</strong> into the workflows.</li>
</ul>`,
  },
  199: {
    title: 'Data Science internship - <a href="https://www.artmajeur.com" target="_blank" style="color: inherit; text-decoration: underline;">ArtMajeur</a>',
    date_range: '8 months',
    description: `<p class="fiche-lead">Understanding what makes an artwork sell, and framing the non-tech teams who code with AI.</p>
<h2>The company</h2>
<p><strong>ArtMajeur</strong>, by YourArt, is an "art &amp; tech" platform that connects artists, galleries, collectors and art lovers: about <strong>3.5 million artworks</strong> and <strong>1 million accounts</strong>.</p>
<h2>The role</h2>
<p>A <strong>data science</strong> internship: analysing user behaviour to find what improves artists' visibility, engagement and sales.</p>
<h2>My projects</h2>
<h3>What makes an artwork sell</h3>
<p>Analysis in <strong>SQL (PostgreSQL)</strong> and <strong>Python</strong>. It all starts with choosing the sets: what performs, what does not, and what to leave out to avoid noise.</p>
<figure>
    <img src="../assets/Images/post_sets_diagram.png" alt="The database is split into a discarded set, a performing set and a non-performing set" loading="lazy">
    <figcaption>The three starting sets, before a single curve.</figcaption>
</figure>
<h3>Dashboards</h3>
<p><strong>Plotly/Dash</strong> visualisations comparing sold and unsold artworks, for the product, dev and communication teams.</p>
<figure>
    <img src="../assets/Images/post_courbes_centiles.png" alt="Curves of performing and non-performing artworks, with the C1 and C99 percentiles" loading="lazy">
    <figcaption>Removing the extreme percentiles helps the signal stand out from the noise.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/post_dashboard_timeline.png" alt="A screen showing a dashboard with a cumulative timeline, next to a laptop" loading="lazy">
    <figcaption>At the office: a dashboard and its cumulative timeline.</figcaption>
</figure>
<h3>BERT embeddings</h3>
<p>A pipeline that classifies artwork descriptions and artist biographies by topic, to improve SEO and search.</p>
<h3>A team of non-tech vibe coders</h3>
<p>Setting up a team of <strong>vibe coders</strong> from non-technical roles. It was up to me to write <strong>all the rules</strong> that frame it.</p>
<ul>
    <li>A <strong>shared Claude configuration</strong> that carries these rules, the same for everyone.</li>
    <li>Its <strong>automatic update</strong> on every workstation.</li>
    <li><strong>Workshops</strong> to explain how it all works.</li>
</ul>
<h2>What it changed</h2>
<ul>
    <li>A study that led to a <strong>change on the platform</strong>, validated by <strong>A/B testing</strong> and then rolled out to everyone.</li>
    <li><strong>Raising the teams' awareness</strong> of risks: API keys, secret hygiene.</li>
</ul>`,
  },
  200: {
    title: 'Waitress - <a href="https://hoteleldoradoparis.com/" target="_blank" style="color: inherit; text-decoration: underline;">Hôtel Eldorado, 4-star</a>',
    date_range: '3 months',
    description: `<p class="fiche-lead">Three months of service with an international clientele.</p>
<h2>The company</h2>
<p>The <strong>Hôtel Eldorado</strong> is a 4-star hotel in the Batignolles district of Paris, with a French restaurant and a garden.</p>
<h2>The role</h2>
<p><strong>Waitress</strong>: serving in the restaurant and in the rooms, to the hotel's standards.</p>
<h2>What I did</h2>
<ul>
    <li><strong>In the restaurant</strong>: 40 seats, 2 sittings per meal, about <strong>75 covers per service</strong>, with set-up done on my own.</li>
    <li><strong>Room service</strong>: serving with attention to detail.</li>
</ul>
<figure>
    <img src="../assets/Images/HotelEldorado2.jpg" alt="Tables laid under parasols in the garden of the Hôtel Eldorado" loading="lazy">
    <figcaption>The garden of the Hôtel Eldorado.</figcaption>
</figure>
<h2>What I took away</h2>
<p><strong>Teamwork</strong> and handling pressure at peak times.</p>`,
  },
  201: {
    title: 'Receptionist - Pharmacie de Piquerouge',
    date_range: '4 months',
    description: `<p class="fiche-lead">Four months at the receiving desk of a pharmacy.</p>
<h2>The company</h2>
<p>The <strong>Giphar pharmacy of Piquerouge</strong>, in Gaillac, is a large pharmacy where about two thirds of the products are over-the-counter health and beauty items.</p>
<h2>The role</h2>
<p><strong>Receptionist</strong>: getting products into stock quickly and without errors, in line with traceability standards.</p>
<h2>What I did</h2>
<ul>
    <li>Receiving deliveries.</li>
    <li><strong>Stock management</strong> and shelving.</li>
</ul>
<figure>
    <img src="../assets/Images/exp_pharmacie_circuit.svg" alt="The four steps: delivery, receiving, stock, shelving" loading="lazy">
    <figcaption>The path of a product, from delivery to the shelf.</figcaption>
</figure>
<h2>What I took away</h2>
<p>A sense of <strong>organisation</strong>, in a regulated, high-volume environment. The volume is such that a storage robot has since been installed.</p>`,
  },
  202: {
    title: 'Receptionist - Pharmacie de Piquerouge',
    date_range: '2 months',
    description: `<p class="fiche-lead">Another summer at the receiving desk of a pharmacy.</p>
<h2>The company</h2>
<p>The <strong>Giphar pharmacy of Piquerouge</strong>, in Gaillac, is a large pharmacy where about two thirds of the products are over-the-counter health and beauty items.</p>
<h2>The role</h2>
<p><strong>Receptionist</strong>: getting products into stock quickly and without errors, in line with traceability standards.</p>
<h2>What I did</h2>
<figure>
    <img src="../assets/Images/pharmacie_facade_gierski.jpg" alt="Front of the Giphar pharmacy of Piquerouge" loading="lazy">
    <figcaption>The Piquerouge pharmacy, in Gaillac. Photo: Mathieu Gierski.</figcaption>
</figure>
<ul>
    <li>Receiving deliveries.</li>
    <li><strong>Stock management</strong> and shelving.</li>
</ul>
<figure>
    <img src="../assets/Images/exp_pharmacie_circuit.svg" alt="The four steps: delivery, receiving, stock, shelving" loading="lazy">
    <figcaption>The path of a product, from delivery to the shelf.</figcaption>
</figure>
<h2>What I took away</h2>
<p>A sense of <strong>organisation</strong>, in a regulated, high-volume environment. The volume is such that a storage robot has since been installed.</p>`,
  },

  // ── Formations ──────────────────────────────────────────────────────────
  203: {
    title: 'Engineering apprenticeship programme - EPITA School of Engineering',
    description: `<p>Six years at a computer engineering school, with an <strong>engineering cycle as an apprentice</strong>, majoring in <strong>Cybersecurity &amp; Systems</strong>.</p>
<h2>Path</h2>
<ul class="card-description">
    <li>2023 - 2026: preparatory cycle</li>
    <li>Sept. 2026 - July 2029: engineering cycle as an apprentice</li>
    <li>2025: an exchange semester in Ireland (see the dedicated page)</li>
</ul>
<h2>Curriculum</h2>
<ul class="card-description">
    <li>Algorithms and mathematics</li>
    <li>Systems, networks and security</li>
    <li>C, C#, Python, Rust, Assembly, SQL</li>
</ul>
<h2>Achievements</h2>
<ul class="card-description">
    <li><strong>Multiplayer 3D video game</strong> (S2)</li>
    <li><strong>Neural-network OCR</strong> (S3), 99.9% accuracy</li>
</ul>`,
  },
  204: {
    title: 'Semester abroad - Game Design',
    location: 'ATU Sligo, Ireland',
    date_range: 'Jan. 2025 - June 2025',
    description: `<p>A six-month exchange at ATU Sligo, entirely in English, focused on <strong>Game Design</strong>.</p>
<h2>Curriculum</h2>
<ul class="card-description">
    <li>Game design</li>
    <li>3D modelling and graphic assets (Maya, Photoshop)</li>
    <li>Software development</li>
</ul>
<h2>Achievements</h2>
<ul class="card-description">
    <li>A <strong>3D video game</strong> on Unreal Engine, from modelling to gameplay</li>
    <li>A <strong>recipe software</strong> with a relational database</li>
</ul>
<h2>What I took away</h2>
<p>Fluent English, both spoken and written, more autonomy and a broader cultural outlook.</p>`,
  },
  205: {
    title: 'BAFA (youth leader certificate)',
    description: `<p>The <strong>Brevet d'Aptitude aux Fonctions d'Animateur</strong>, the French national certificate for supervising minors, with a scouting specialisation.</p>
<h2>Curriculum</h2>
<ul class="card-description">
    <li>Activity leading techniques</li>
    <li>Group management</li>
    <li>Safety responsibilities</li>
</ul>
<h2>In the field</h2>
<ul class="card-description">
    <li>Camps and weekends with children aged 8 to 11</li>
</ul>`,
  },
  206: {
    title: 'French Baccalauréat (general), with honours',
    description: `<p>A science-focused <strong>general baccalauréat</strong>, obtained with honours (mention Assez Bien), which prepared me for engineering school.</p>
<h2>Subjects</h2>
<ul class="card-description">
    <li>Majors: Mathematics and Physics-Chemistry</li>
    <li>Option: Advanced Mathematics</li>
</ul>`,
  },
  207: {
    title: 'Licences &amp; Certificates',
    description: `<h2>Driving</h2>
<ul class="card-description">
    <li><strong>B licence</strong>: car</li>
    <li><strong>A2 licence</strong>: mid-power motorcycle</li>
</ul>
<h2>Boating</h2>
<ul class="card-description">
    <li>Coastal and inland <strong>boating licence</strong></li>
</ul>
<h2>First aid and prevention</h2>
<ul class="card-description">
    <li><strong>PSC1</strong>: first aid (CPR, recovery position, bleeding)</li>
    <li><strong>Training certificate on gender-based and sexual violence</strong>: prevention and support</li>
</ul>`,
  },

  // ── Projets ─────────────────────────────────────────────────────────────
  225: {
    title: 'DB360: a 360 event database',
    date_range: 'May - Aug. 2026',
    description: `<p class="fiche-lead">A <strong>log of timestamped events</strong> to know <em>why</em> traffic moves, taken from the idea to <strong>production</strong>.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Initiative and end-to-end delivery</dd></div>
    <div><dt>Setting</dt><dd>Internship at Weborama</dd></div>
    <div><dt>Status</dt><dd>In production</dd></div>
</dl>
<h2>The problem</h2>
<p>Analytics shows <em>that</em> something happened, never <em>why</em>. The causes of a traffic gap (campaigns, releases, incidents, outside news, decisions made in meetings) are written down nowhere: they live in the memory of two or three people. I had already run into this gap during my analyses at <strong>ArtMajeur</strong>.</p>
<h2>What I did</h2>
<ul>
    <li>Identified the need and proposed the project, then designed the <strong>schema</strong> from a blank page: entities, relations, constraints.</li>
    <li>Built a <strong>REST API</strong> in Node.js in front of the database.</li>
    <li>Automated the feeding: an instance of <strong>Kōan</strong>, an autonomous AI agent, writes the events through <strong>MCP</strong>, with no manual input.</li>
    <li>Containerised it with <strong>Docker</strong>, deployed it on <strong>Railway</strong> and plugged it in as a <strong>Grafana</strong> data source.</li>
</ul>
<figure>
    <img src="../assets/Images/exp_weborama_db360.svg" alt="The path of an event, with no manual input." loading="lazy">
    <figcaption>The path of an event, with no manual input.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>MongoDB</dt><dd>A release, an incident and a campaign do not have the same fields. A document model accepts these different shapes without multiplying tables or empty columns.</dd></div>
    <div><dt>An API rather than direct access</dt><dd>Grafana and the agent go through defined routes: the database is not exposed, and the data format stays under control.</dd></div>
    <div><dt>An agent through MCP</dt><dd>Nobody keeps filling in a log by hand over time. Handing the collection to an agent is the only way to keep the database up to date.</dd></div>
    <div><dt>Grafana</dt><dd>That is where the teams already look at their metrics: the events show up next to the curves, with no new tool to learn.</dd></div>
</dl>
<h2>The result</h2>
<p>DB360 is <strong>in production</strong> and <strong>used by the teams</strong>: the cause of a gap is looked up in Grafana instead of being pieced together by word of mouth.</p>
<h2>What I took away</h2>
<p>A data tool is only worth something if it is fed. And <strong>traceability</strong> is a close cousin of logging and auditing in security.</p>`,
  },
  226: {
    title: 'Open-source contribution to <a href="https://github.com/Anantys-oss/koan" target="_blank" style="color: inherit; text-decoration: underline;">Kōan</a> (Anantys)',
    description: `<p class="fiche-lead"><strong>Kōan</strong> is an <strong>open-source autonomous AI agent</strong> by Anantys. <em>I am not its author: I contributed to it</em>, and my pull request was merged.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Contributor</dd></div>
    <div><dt>Contribution</dt><dd>PR #1822, merged</dd></div>
    <div><dt>Codebase</dt><dd>~24,000 lines of Python</dd></div>
</dl>
<h2>The problem</h2>
<p>An "entire organisation" mission was supposed to cover every repository. In practice, it only handled the <strong>first one in alphabetical order</strong>, always the same. To cover the <strong>72 repositories</strong>, the agent had to be relaunched by hand, one repository at a time.</p>
<h2>What I did</h2>
<ul>
    <li>Traced the root cause: without a project tag, the mission fell back on <code>projects[0]</code>, and that repository became the agent's only working directory.</li>
    <li>Added an explicit <code>[project:all]</code> tag: the mission is launched <strong>only once</strong> at the root of the workspace, with every repository visible, and iterates over each of them.</li>
    <li>Adapted the executor: the Git branch set-up is skipped at the root, since each repository handles its own branch and PR within the mission.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_koan.svg" alt="What the [project:all] tag changes." loading="lazy">
    <figcaption>What the [project:all] tag changes.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>An explicit tag</dt><dd>Changing the default behaviour would have surprised existing users. An opt-in tag breaks nothing, and a real project named "all" still takes precedence.</dd></div>
    <div><dt>A minimal fix</dt><dd>+164 / −20 lines across 7 files: less code touched means an easier review and less risk in a codebase I did not know.</dd></div>
</dl>
<h2>The result</h2>
<p>A single run covers all the repositories instead of 72 launches. The PR was <strong>reviewed and merged</strong> into the Anantys repository.</p>
<h2>What I took away</h2>
<p>Reading a sizeable codebase written by others, finding the <strong>real cause</strong> rather than the symptom, and following a project's review process. On the security side, Kōan's safeguards (<code>koan/*</code> branches, draft PRs, never a direct commit to <code>main</code>) show how to frame an agent that writes to repositories.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_koan_pr.jpg" alt="My pull request, merged into the Anantys repository." loading="lazy">
    <figcaption>My pull request, merged into the Anantys repository.</figcaption>
</figure>
</div>`,
  },
  227: {
    title: 'Command-Taker La Cave: an internal tool for a student association',
    date_range: 'In use',
    description: `<p class="fiche-lead"><strong>Bar order taking</strong> and <strong>night reports</strong> for La Cave, the EPITA association I chair.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Design and development</dd></div>
    <div><dt>Users</dt><dd>An association of 200 members</dd></div>
    <div><dt>Status</dt><dd>Used at every event night</dd></div>
</dl>
<h2>The problem</h2>
<p>Orders and accounts for each night were kept <strong>on paper</strong>. At peak times, with dozens of orders, this led to mistakes and to accounts that could not be redone afterwards.</p>
<h2>What I did</h2>
<ul>
    <li>The bar's <strong>order-taking screen</strong>: click the products, confirm.</li>
    <li>Five <strong>roles</strong> that do not see the same things: bar, kitchen, service, manager, and a read-only viewer account.</li>
    <li>A <strong>catalogue</strong> of products, sauces and ingredients, with allergens.</li>
    <li>A <strong>shopping list</strong> generated for each night from the planned menu.</li>
    <li>A <strong>frozen summary</strong> at closing time: orders, revenue, cost and quantities sold.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_lacave.svg" alt="From the roles to the database." loading="lazy">
    <figcaption>From the roles to the database.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>iron-session</dt><dd>An encrypted session stored in a cookie: no sessions table to manage, and the role is checked on the server for every action.</dd></div>
    <div><dt>Next.js 15 server actions</dt><dd>Every change goes through a server action guarded by the role: it cannot be triggered from an account that is not allowed to.</dd></div>
    <div><dt>Cost frozen at order time</dt><dd>If a price changes during the year, the report of a past night stays accurate.</dd></div>
    <div><dt>Prisma and Turso/libSQL</dt><dd>A schema typed end to end in TypeScript, and three separate databases: dev, test and production.</dd></div>
</dl>
<h2>The result</h2>
<p>The application <strong>replaces paper</strong> and is used at <strong>every event night</strong>, including at the busiest times.</p>
<h2>What I took away</h2>
<p>Delivering to real users demands a rigour that school projects do not: a bug shows on a Friday night, at the bar, in front of everyone.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_lacave_accueil.jpg" alt="The control room dashboard." loading="lazy">
    <figcaption>The control room dashboard.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_lacave_produits.jpg" alt="The catalogue of products sold at the bar." loading="lazy">
    <figcaption>The catalogue of products sold at the bar.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_lacave_recap.jpg" alt="The summary of a test night, frozen at closing time." loading="lazy">
    <figcaption>The summary of a test night, frozen at closing time.</figcaption>
</figure>
</div>`,
  },
  228: {
    title: '<a href="https://villa-audenge.celiabocage.com/" target="_blank" style="color: inherit; text-decoration: underline;">Villa d\'Audenge: a multilingual showcase website</a>',
    location: 'Personal project',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead">The website of my mother's holiday home on the <strong>Bassin d'Arcachon</strong>: four languages, and an <strong>owner area</strong> she uses on her own.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Design and development</dd></div>
    <div><dt>Languages</dt><dd>FR, EN, ES, DE</dd></div>
    <div><dt>Status</dt><dd>Live</dd></div>
</dl>
<h2>The problem</h2>
<p>The house was presented through a listing on a rental platform. It needed a website of its own, readable by foreign travellers, that my mother could <strong>update without me</strong>.</p>
<h2>What I did</h2>
<ul>
    <li>A website in <strong>four languages</strong>, with URLs translated page by page (<code>/galerie</code> in French, <code>/en/photos</code> in English).</li>
    <li>A language switcher that leads to <em>the same page</em> in the other language, not to the home page.</li>
    <li>An <strong>owner area</strong>: incoming requests, prices, photos and traffic.</li>
    <li>Legal notice and privacy pages.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_villa.svg" alt="From the visitor to the database, and the owner area." loading="lazy">
    <figcaption>From the visitor to the database, and the owner area.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>Next.js 15 and React 19</dt><dd>Pages are rendered on the server: they load fast and are well indexed in every language.</dd></div>
    <div><dt>Translated URLs</dt><dd>A German traveller finds and shares an address in German, and each language is indexed separately by search engines.</dd></div>
    <div><dt>Photos resized in the browser</dt><dd>Photos taken on a phone are heavy. Shrinking them before sending makes uploads fast and avoids the server's size limits.</dd></div>
    <div><dt>Home-made analytics, salted identifiers</dt><dd>Measuring traffic without a third-party tracker: visitors are not followed from one site to another.</dd></div>
    <div><dt>Turso/libSQL and Vercel</dt><dd>A hosted SQLite database and serverless deployment: nothing to maintain for a family website.</dd></div>
</dl>
<h2>The result</h2>
<p>The website is live, and my mother <strong>manages</strong> her photos and prices <strong>on her own</strong> from the owner area. All the content comes from the listing and from her answers: <strong>nothing is made up</strong>.</p>
<h2>What I took away</h2>
<p>Designing for a non-technical user: each screen of the owner area answers one simple question ("What do you want to do?").</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_villa_galerie.jpg" alt="The gallery, at /galerie in French and /en/photos in English." loading="lazy">
    <figcaption>The gallery, at /galerie in French and /en/photos in English.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_villa_langues.jpg" alt="The language switcher keeps the current page." loading="lazy">
    <figcaption>The language switcher keeps the current page.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_villa_admin.jpg" alt="The owner area: requests, prices, photos and traffic." loading="lazy">
    <figcaption>The owner area: requests, prices, photos and traffic.</figcaption>
</figure>
</div>`,
  },
  208: {
    title: 'Solving word searches with OCR (team of 4)',
    date_range: '3rd semester',
    description: `<p class="fiche-lead">Take a photo of a <strong>word search</strong> grid and have it solved, thanks to optical character recognition (<strong>OCR</strong>).</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Neural network and GTK interface</dd></div>
    <div><dt>Team</dt><dd>4 people</dd></div>
    <div><dt>Language</dt><dd>C, with no ML library</dd></div>
</dl>
<h2>The problem</h2>
<p>Going from a plain image to a solved grid: clean the image, isolate each letter, recognise it, then search for the words. All in C, without any machine learning library.</p>
<h2>What I did</h2>
<ul>
    <li>The <strong>neural network</strong> that recognises the 26 letters, written from scratch in C along with its training.</li>
    <li>The <strong>GTK interface</strong>: load an image, then run each step by hand (cleaning, rotation, detection, solving) and watch the result appear.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_ocr.svg" alt="The pipeline, from the image to the solution." loading="lazy">
    <figcaption>The pipeline, from the image to the solution.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>784 → 128 → 26 neurons</dt><dd>Each letter is reduced to a 28 × 28 pixel image, i.e. 784 inputs. 128 hidden neurons, then one output per letter of the alphabet.</dd></div>
    <div><dt>Sigmoid and backpropagation</dt><dd>The simplest network that learns: each error corrects the weights, with a learning rate of 0.1.</dd></div>
    <div><dt>A step-by-step interface</dt><dd>Seeing the image after each processing step shows where recognition fails, and lets you fix a rotation by hand.</dd></div>
    <div><dt>GTK and Glade</dt><dd>The screens are drawn in Glade and wired to the C code through signals: the interface does not mix with the processing.</dd></div>
</dl>
<h2>The result</h2>
<p>The network reaches <strong>99.9% accuracy</strong> on its training set, and the software solves grids from end to end.</p>
<h2>What I took away</h2>
<p>Understanding a neural network from the inside, without a library: every matrix multiplication, every weight update.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_ocr_traitement.jpg" alt="A grid before and after image processing." loading="lazy">
    <figcaption>A grid before and after image processing.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_ocr_segmentation.jpg" alt="Segmentation cuts the grid cell by cell." loading="lazy">
    <figcaption>Segmentation cuts the grid cell by cell.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_ocr_solution.jpg" alt="The words found, circled in the grid." loading="lazy">
    <figcaption>The words found, circled in the grid.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_ocr_interface.jpg" alt="The home screen of the GTK interface." loading="lazy">
    <figcaption>The home screen of the GTK interface.</figcaption>
</figure>
</div>`,
  },
  209: {
    title: '3D Puzzle/Escape Game - Godot (team of 5)',
    date_range: '2nd semester',
    description: `<p class="fiche-lead"><em>Les maisons aux âmes perdues</em> (The houses of lost souls): a single-player or two-player <strong>escape game</strong> in a haunted manor. Solve puzzles while escaping a ghost.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Menus and key bindings</dd></div>
    <div><dt>Team</dt><dd>5 people</dd></div>
    <div><dt>Engine</dt><dd>Godot, C#</dd></div>
</dl>
<h2>The problem</h2>
<p>A game built by a team of five, with a ghost that chases the players using a <strong>pathfinding</strong> system. Hiding makes it go away; if it catches a player, their vision blurs, and a fully blurred screen means game over.</p>
<h2>What I did</h2>
<ul>
    <li>The game's <strong>menus</strong>: home, pause, multiplayer, game over and victory.</li>
    <li>The <strong>key binding</strong> screen: each action can be reassigned with a click, and a button restores the default keys.</li>
    <li>Part of the <strong>project website</strong>.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_escape.svg" alt="The game loop with the ghost." loading="lazy">
    <figcaption>The game loop with the ghost.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>Godot's InputMap</dt><dd>Actions (move forward, jump, run…) are decoupled from keys: changing a key does not touch the player's code.</dd></div>
    <div><dt>Saved in a configuration file</dt><dd>The chosen keys are written to a file in the user folder and reloaded at launch: they carry over from one game to the next.</dd></div>
    <div><dt>C# in Godot</dt><dd>A typed language, already practised in class, for the whole team's scripts.</dd></div>
</dl>
<h2>The result</h2>
<p>A first level playable from start to finish, alone or with two players, presented at the final defence with its website and installation guide.</p>
<h2>What I took away</h2>
<p>Working as five people on the same repository: splitting the scenes so as not to step on each other's toes, and integrating often.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_escape_controles.jpg" alt="The key binding screen." loading="lazy">
    <figcaption>The key binding screen.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_escape_cachette.jpg" alt="A bedroom in the manor, lit by a lamp." loading="lazy">
    <figcaption>A bedroom in the manor, lit by a lamp.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_escape_manoir.jpg" alt="A room plunged into darkness." loading="lazy">
    <figcaption>A room plunged into darkness.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_escape_salle.jpg" alt="Another room in the manor, by lamplight." loading="lazy">
    <figcaption>Another room in the manor, by lamplight.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/projet_escape_victoire.jpg" alt="The victory screen, at the end of the first level." loading="lazy">
    <figcaption>The victory screen, at the end of the first level.</figcaption>
</figure>
</div>`,
  },
  210: {
    title: 'Single-player FPS - Unreal Engine (solo project)',
    location: 'ATU Sligo, Ireland',
    date_range: 'Semester abroad',
    description: `<p class="fiche-lead">A <strong>single-player FPS</strong> made on my own with <strong>Unreal Engine</strong>, from design to a playable game.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Solo project</dd></div>
    <div><dt>Setting</dt><dd>ATU Sligo, Ireland</dd></div>
    <div><dt>Language</dt><dd>C++</dd></div>
</dl>
<h2>The problem</h2>
<p>Designing a complete game on my own, in an engine that was new to me and in a language that is not my own.</p>
<h2>What I did</h2>
<ul>
    <li>The game logic in <strong>C++</strong>: movement, shooting, AI enemies and victory conditions.</li>
    <li>The 3D map, textures and assets with <strong>Maya</strong> and Paint.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_fps.svg" alt="The production steps." loading="lazy">
    <figcaption>The production steps.</figcaption>
</figure>
<h2>The result</h2>
<p>An FPS playable from start to finish, delivered during a semester taught entirely in English.</p>
<h2>What I took away</h2>
<p>Wearing every hat of a project on my own: design, code, graphics.</p>`,
  },
  211: {
    title: 'Recipe software',
    location: 'ATU Sligo, Ireland',
    date_range: 'Semester abroad',
    description: `<p class="fiche-lead">A recipe application that can suggest dishes <strong>based on what is in the fridge</strong>.</p>
<dl class="fiche-facts">
    <div><dt>Setting</dt><dd>ATU Sligo, Ireland</dd></div>
    <div><dt>Type</dt><dd>Desktop application</dd></div>
    <div><dt>Database</dt><dd>MariaDB</dd></div>
</dl>
<h2>The problem</h2>
<p>Knowing what to cook with what you already have, rather than looking for a recipe and then buying the ingredients.</p>
<h2>What I did</h2>
<ul>
    <li>Adding, deleting, searching and <strong>filtering by ingredient</strong>.</li>
    <li>Suggesting the recipes that can be made with the available ingredients, using <strong>constraint programming</strong>.</li>
    <li>Scaling <strong>portions</strong> to the number of guests.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_recettes.svg" alt="The layers of the application." loading="lazy">
    <figcaption>The layers of the application.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>Constraint programming</dt><dd>"Which recipes can I make?" is a constraint problem: each recipe requires enough of each ingredient.</dd></div>
    <div><dt>LINQ on MariaDB</dt><dd>Queries written in C#, typed and readable, instead of SQL strings assembled by hand.</dd></div>
    <div><dt>XAML</dt><dd>A multi-page interface separated from the logic.</dd></div>
</dl>`,
  },
  212: {
    title: '<a href="https://github.com/CeliaBocage/Projet-Preparation-Piscine-Avant-L-Ing-1" target="_blank" style="color: inherit; text-decoration: underline;">Piscine preparation – Before Ing 1</a>',
    date_range: 'Personal project',
    description: `<p class="fiche-lead">Preparing for the engineering cycle's <strong>piscine</strong> (an intensive coding bootcamp) by exploring its languages and constraints before day one.</p>
<dl class="fiche-facts">
    <div><dt>Setting</dt><dd>Personal project</dd></div>
    <div><dt>Languages</dt><dd>C, SQL</dd></div>
    <div><dt>Deliverable</dt><dd>Command-line calculator</dd></div>
</dl>
<h2>The problem</h2>
<p>The piscine demands low-level <strong>C</strong> and <strong>SQL</strong>, at a fast pace. I wanted to arrive having already practised.</p>
<h2>What I did</h2>
<ul>
    <li>A <strong>calculator</strong> in C: <strong>+, -, *, /, %</strong> operations, argument validation and a calculation history.</li>
    <li>Output functions rewritten without the standard library.</li>
    <li><strong>SQL</strong> exercises on an art market database: selections, joins, aggregations, subqueries.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_piscine.svg" alt="How the calculator works." loading="lazy">
    <figcaption>How the calculator works.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>Rewritten functions</dt><dd>Practising the piscine's constraint: doing everything with <code>write</code>, without <code>printf</code>.</dd></div>
    <div><dt>Makefile</dt><dd>Building the project from separate files, as in every piscine submission.</dd></div>
</dl>
<h2>What I took away</h2>
<p>Arriving at the piscine already familiar with the tools, so as to focus on the exercises.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_piscine_sql.svg" alt="The four tables of the ArtMarket database used for the exercises." loading="lazy">
    <figcaption>The four tables of the ArtMarket database used for the exercises.</figcaption>
</figure>
</div>`,
  },
  213: {
    location: 'Personal project',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead">Learning <strong>web scraping</strong> in Python, through theory lessons and hands-on exercises.</p>
<dl class="fiche-facts">
    <div><dt>Setting</dt><dd>Personal project</dd></div>
    <div><dt>Language</dt><dd>Python</dd></div>
    <div><dt>Volume</dt><dd>50 pages crawled</dd></div>
</dl>
<h2>The problem</h2>
<p>Retrieving data that only exists as web pages, with no API.</p>
<h2>What I did</h2>
<ul>
    <li>On books.toscrape.com, extracting titles, prices, ratings and links across <strong>50 pages</strong> of results.</li>
    <li>Handling pagination and <strong>CSV export</strong>.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_scrap.svg" alt="From the web page to the CSV file." loading="lazy">
    <figcaption>From the web page to the CSV file.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>requests and BeautifulSoup4</dt><dd>The standard pair: one fetches the HTML, the other walks through it with readable selectors.</dd></div>
    <div><dt>Delays between requests</dt><dd>Not overloading the target site: a polite scraper does not get blocked.</dd></div>
    <div><dt>Virtual environment</dt><dd>Isolated dependencies, reproducible from one machine to another.</dd></div>
</dl>
<h2>The result</h2>
<p>A usable CSV file, and reusable course material.</p>`,
  },
  214: {
    title: 'Personal project: Portfolio',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead">This website, written <em>from scratch</em> with no framework, grown from a static page into a <strong>full-stack application</strong>.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Design and development</dd></div>
    <div><dt>Front end</dt><dd>HTML, CSS, JavaScript</dd></div>
    <div><dt>Status</dt><dd>Live</dd></div>
</dl>
<h2>The problem</h2>
<p>Every text correction meant changing the code and redeploying. I wanted to update my background in seconds, from anywhere.</p>
<h2>What I did</h2>
<ul>
    <li>A <strong>serverless</strong> API and a database: cards, posts and texts are served dynamically.</li>
    <li>An <strong>admin area</strong>: editing texts with a live preview, cards, posts, messages and visit statistics.</li>
    <li>A <strong>responsive</strong> design with reusable components: tiles, detail pages, faceted filters.</li>
</ul>
<figure>
    <img src="../assets/Images/projet_portfolio.svg" alt="The architecture of the website you are reading." loading="lazy">
    <figcaption>The architecture of the website you are reading.</figcaption>
</figure>
<h2>Technical choices</h2>
<dl class="fiche-tech">
    <div><dt>No framework</dt><dd>Understanding what frameworks do for me, and keeping the website light.</dd></div>
    <div><dt>Vercel functions and Turso</dt><dd>No server to administer, and the content changes without redeploying.</dd></div>
    <div><dt>Constant-time comparison</dt><dd>The admin password is checked without leaking information through the response time.</dd></div>
    <div><dt>DOMPurify</dt><dd>HTML coming from the database is sanitised before display, against script injection.</dd></div>
</dl>
<h2>The result</h2>
<p>The website's content is edited from the admin area, without touching the code. Every push is deployed automatically on <strong>Vercel</strong>.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/projet_portfolio_admin.jpg" alt="The admin area: page texts, cards, posts, messages and visits." loading="lazy">
    <figcaption>The admin area: page texts, cards, posts, messages and visits.</figcaption>
</figure>
</div>`,
  },

  // ── Vie associative ─────────────────────────────────────────────────────
  219: {
    title: 'Scout - Scouts et Guides de France',
    description: `<img src="../assets/Images/vie_sgdf_logo.png" alt="Scouts et Guides de France logo" class="fiche-logo fiche-logo-wide">
<p class="fiche-lead"><strong>Nine years of scouting</strong> in Gaillac, from the youngest group to the oldest.</p>
<dl class="fiche-facts">
    <div><dt>Movement</dt><dd>Scouts et Guides de France</dd></div>
    <div><dt>Place</dt><dd>Gaillac</dd></div>
    <div><dt>Length</dt><dd>9 years</dd></div>
</dl>
<h2>What we did</h2>
<p>Weekly meetings, weekends and summer <strong>camps</strong>.</p>
<h2>What it taught me</h2>
<ul>
    <li><strong>Autonomy</strong>.</li>
    <li>Team spirit.</li>
    <li>A love of outdoor life.</li>
</ul>
<h2>What came next</h2>
<p>In 2022, I moved to the other side by becoming a <a href="fiche?page=vie-associative&amp;id=220">scout leader</a>.</p>
<figure>
    <img src="../assets/Images/vie_scout_parcours.svg" alt="From scout to scout leader." loading="lazy">
    <figcaption>From scout to scout leader.</figcaption>
</figure>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/vie_scout_depart.jpg" alt="Bags packed, before setting off." loading="lazy">
    <figcaption>Bags packed, before setting off.</figcaption>
</figure>
</div>`,
  },
  220: {
    title: 'Scout leader (volunteer) - Scouts et Guides de France',
    description: `<img src="../assets/Images/vie_sgdf_logo.png" alt="Scouts et Guides de France logo" class="fiche-logo fiche-logo-wide">
<p class="fiche-lead">Two years as a volunteer <strong>scout leader</strong> with the Scouts et Guides de France: <strong>30 children</strong> aged 8 to 11 in the care of the team and myself.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Volunteer scout leader</dd></div>
    <div><dt>Group</dt><dd>30 children, aged 8-11</dd></div>
    <div><dt>Commitment</dt><dd>5 to 15 hours a month</dd></div>
</dl>
<h2>Leading activities</h2>
<p>Designing and leading educational activities during weekly meetings, weekends and camps, within a group of about 100 scouts.</p>
<h2>Being responsible</h2>
<p>Looking after the children's <strong>physical and emotional safety</strong>, together with their families.</p>
<h2>What I took away</h2>
<p>Patience, <strong>teaching skills</strong> and a sense of responsibility.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/vie_chef_duo.jpg" alt="In an orange shirt and neckerchief." loading="lazy">
    <figcaption>In an orange shirt and neckerchief.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/vie_chef_hamac.jpg" alt="A hammock break at camp." loading="lazy">
    <figcaption>A hammock break at camp.</figcaption>
</figure>
</div>`,
  },
  221: {
    description: `<p class="fiche-lead">Representing <strong>EPITA</strong> to future students and their families, in France and abroad.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Member of the Staff' Communication</dd></div>
    <div><dt>Pace</dt><dd>About 13 days over the year</dd></div>
    <div><dt>In 2025-2026</dt><dd>3 open days, 10 education fairs</dd></div>
</dl>
<h2>In the field</h2>
<ul>
    <li><strong>3 open days</strong> and <strong>10 education fairs</strong>.</li>
    <li>Presentations in high schools in France (Dunkirk…) and abroad (Romania…).</li>
</ul>
<h2>What I did there</h2>
<ul>
    <li>Welcoming applicants and their families and giving them <strong>personalised advice</strong>.</li>
    <li><strong>Supervising</strong> the students working at the events.</li>
</ul>
<h2>What I gained</h2>
<p><strong>Confidence in public speaking</strong> and people skills.</p>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/vie_com_radio.jpg" alt="At the microphone of the franceinfo workshop, in a Staff' Com sweatshirt." loading="lazy">
    <figcaption>At the microphone of the franceinfo workshop, in a Staff' Com sweatshirt.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/vie_com_equipe.jpg" alt="The Staff' Communication team." loading="lazy">
    <figcaption>The Staff' Communication team.</figcaption>
</figure>
</div>`,
  },
  222: {
    title: 'President of La Cave - French food and wine association (200 members)',
    date_range: '2024 - Present',
    description: `<img src="../assets/Images/vie_cave_logo.webp" alt="La Cave logo" class="fiche-logo ">
<p class="fiche-lead">Chairing <strong>La Cave</strong>, EPITA's French food and wine association: <strong>200 members</strong>, a board of 8 people and catering for up to 500 guests.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>President</dd></div>
    <div><dt>Members</dt><dd>200</dd></div>
    <div><dt>Catering</dt><dd>About ten events a year</dd></div>
</dl>
<h2>Running the association</h2>
<ul>
    <li>Leading a <strong>board of 8 people</strong>.</li>
    <li><strong>Budget management</strong> and yearly planning.</li>
</ul>
<h2>Catering</h2>
<p>I am in charge of catering for events held by the school and other associations, from the first conversation to the service.</p>
<h2>Life in the association</h2>
<ul>
    <li>Wine and cheese tastings.</li>
    <li>Cultural outings and visits to wine cellars, vineyards and local farms.</li>
</ul>
<h2>The tool I built</h2>
<p>To replace paper orders, I designed the <a href="fiche?page=projets&amp;id=227">order-taking and night report application</a>.</p>
<figure>
    <img src="../assets/Images/vie_cave_prestation.svg" alt="The chain of a catering job, handled from end to end." loading="lazy">
    <figcaption>The chain of a catering job, handled from end to end.</figcaption>
</figure>
<h2>In pictures</h2>
<div class="fiche-gallery">
<figure>
    <img src="../assets/Images/vie_cave_raclette.jpg" alt="Raclette, made to order." loading="lazy">
    <figcaption>Raclette, made to order.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/vie_cave_stand.jpg" alt="End of the Epitech piscine: the stand of the &quot;Piquette ou Prime&quot; game, while La Cave recruits." loading="lazy">
    <figcaption>End of the Epitech piscine: the stand of the "Piquette ou Prime" (plonk or prize) game, while La Cave recruits.</figcaption>
</figure>
<figure>
    <img src="../assets/Images/vie_cave_aveugle.jpg" alt="&quot;Piquette ou Prime&quot;: tasting blindfolded and guessing." loading="lazy">
    <figcaption>"Piquette ou Prime": tasting blindfolded and guessing.</figcaption>
</figure>
</div>`,
  },
  223: {
    title: 'Sentinel - STOP VSS',
    date_range: '2025 - Present',
    description: `<img src="../assets/Images/vie_vss_logo.webp" alt="STOP VSS logo" class="fiche-logo ">
<p class="fiche-lead"><strong>Sentinel</strong> against gender-based and sexual violence: watching over, preventing and supporting people during student parties.</p>
<dl class="fiche-facts">
    <div><dt>My role</dt><dd>Trained sentinel</dd></div>
    <div><dt>Where</dt><dd>Student parties</dd></div>
    <div><dt>Since</dt><dd>2025</dd></div>
</dl>
<h2>The cause</h2>
<p><strong>STOP VSS</strong> fights gender-based and sexual violence: from street harassment to sexual assault, including sexist remarks and coercive control.</p>
<h2>Preventing</h2>
<ul>
    <li>Being present at parties to look after the <strong>participants' safety</strong>.</li>
    <li><strong>Patrols</strong> to spot risky situations before they escalate.</li>
</ul>
<h2>Stepping in and supporting</h2>
<ul>
    <li>In case of assault or inappropriate behaviour: <strong>getting the victim to safety</strong>.</li>
    <li>Caring listening and emotional support.</li>
    <li>Referring people to the right support services and helping them with the next steps.</li>
</ul>`,
  },

  // ── Passions ────────────────────────────────────────────────────────────
  215: {
    title: 'Learning cybersecurity on my own',
    location: 'Online platforms',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead">Teaching myself <strong>cybersecurity</strong> by attacking machines built for that purpose.</p>
<dl class="fiche-facts">
    <div><dt>Since</dt><dd>2024</dd></div>
    <div><dt>Practice</dt><dd>Pentesting and CTF</dd></div>
    <div><dt>Platforms</dt><dd>TryHackMe, HackTheBox, RootMe, HackThisSite</dd></div>
</dl>
<h2>Pentesting</h2>
<p>On virtual environments: reconnaissance, vulnerability exploitation, <strong>privilege escalation</strong>.</p>
<h2>CTF</h2>
<p><strong>Capture The Flag</strong> challenges to improve in offensive security: cryptography, steganography, forensics, web.</p>
<h2>Staying up to date</h2>
<ul>
    <li>Keeping track of the latest vulnerabilities (<strong>CVEs</strong>) and attack and defence techniques.</li>
    <li><strong>Small personal projects</strong> to build skills outside the curriculum.</li>
</ul>`,
  },
  216: {
    location: 'USOMC (Les Massives) &amp; gym',
    date_range: 'Regular practice',
    description: `<p class="fiche-lead">Club <strong>rugby</strong>, weight training, running and surfing: sport sets the rhythm of my weeks.</p>
<dl class="fiche-facts">
    <div><dt>Rugby</dt><dd>2 training sessions a week</dd></div>
    <div><dt>Weight training</dt><dd>3 sessions a week</dd></div>
    <div><dt>Club</dt><dd>USOMC, Les Massives</dd></div>
</dl>
<h2>Rugby</h2>
<p>In a club with the Massives of the USOMC: <strong>team spirit</strong>, fighting spirit and solidarity.</p>
<h2>Weight training</h2>
<p>Personal discipline and <strong>pushing my limits</strong>.</p>
<h2>Running</h2>
<p>Regular runs for endurance and pacing.</p>
<h2>Surfing</h2>
<p>On the Atlantic coast: reading the conditions and learning to be patient.</p>`,
  },
  217: {
    title: 'Travel',
    location: 'Various places',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead"><strong>Tanzania, Ireland, Indonesia, Romania</strong>: travelling to discover other cultures and other landscapes.</p>
<dl class="fiche-facts">
    <div><dt>Africa</dt><dd>Tanzania</dd></div>
    <div><dt>Asia</dt><dd>Indonesia</dd></div>
    <div><dt>Europe</dt><dd>Ireland, Romania</dd></div>
</dl>
<h2>Tanzania</h2>
<p>In <strong>Zanzibar</strong>: a unique culture and landscapes in East Africa.</p>
<h2>Ireland</h2>
<p>Sligo, Galway, Dublin, Cork, Belfast… explored during my <strong>exchange semester</strong>.</p>
<h2>Indonesia</h2>
<p>Jakarta, Yogyakarta, Ubud: an immersion in the diversity of the archipelago.</p>
<h2>Romania</h2>
<p>In Bucharest, the historical heritage of Eastern Europe.</p>`,
  },
  218: {
    title: 'Wine tasting',
    date_range: 'Since 2024',
    description: `<p class="fiche-lead">Understanding <strong>wine</strong>, from the vine to the bottle.</p>
<dl class="fiche-facts">
    <div><dt>Since</dt><dd>2024</dd></div>
    <div><dt>Setting</dt><dd>La Cave, EPITA</dd></div>
</dl>
<h2>Learning</h2>
<p>Grape varieties, terroirs and the <strong>winemaking</strong> process.</p>
<h2>Practising</h2>
<p>Guided tastings to refine my palate and my knowledge of wine.</p>
<h2>Sharing</h2>
<p>As <a href="fiche?page=vie-associative&amp;id=222">president of La Cave</a>, I organise tastings and visits to wine estates.</p>`,
  },
  230: {
    title: 'Photography',
    location: 'Various places',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead"><strong>Photography</strong>, when travelling as well as in everyday life.</p>
<dl class="fiche-facts">
    <div><dt>Since</dt><dd>2023</dd></div>
    <div><dt>Where</dt><dd>Travels and everyday life</dd></div>
</dl>
<h2>What I work on</h2>
<p>Framing, light and composition.</p>
<h2>Why</h2>
<p>It is an exercise in <strong>observation</strong> and patience: looking for a long time before pressing the shutter, which carries over rather well to data analysis as well as to reconnaissance.</p>`,
  },
  231: {
    title: 'Scuba diving',
    location: 'FFESSM Level 1',
    date_range: 'Ongoing',
    description: `<p class="fiche-lead"><strong>Scuba diving</strong>, a discipline that captivated me straight away.</p>
<dl class="fiche-facts">
    <div><dt>Level</dt><dd>FFESSM Level 1</dd></div>
    <div><dt>Goal</dt><dd>The next levels</dd></div>
</dl>
<h2>What changes everything</h2>
<p>A relationship with the body, pressure and the environment unlike any other sport I have practised: <strong>breath control</strong> and calm matter more than performance.</p>
<h2>As a team</h2>
<p>Moving through an environment that does not forgive improvisation, with real pleasure in progressing one step at a time.</p>`,
  },
};
