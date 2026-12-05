// Traductions anglaises des publications (table posts), par slug.
// Appliquées par scripts/translate-en.js dans la colonne i18n. Les thèmes
// passent par le glossaire terms.en.js.

export default {
  'securiser-mon-propre-portfolio': {
    title: 'Securing my own portfolio 🔐',
    summary: 'Hashed password, brute-force protection, a suspicious form and a CSP: what I hardened on this website.',
    content: `<p>This portfolio has an admin area, a contact form and a database. So it has an attack surface, even a small one. Here is what I put in place, and why.</p>

<h2>1. An admin password nobody can read back</h2>
<p>The server checks the password against a salted <strong>scrypt</strong> hash, without storing it in plain text. The comparison runs in constant time, and if nothing is configured, every write is refused.</p>

<h2>2. Limiting brute force</h2>
<p>After <strong>10 failures in 15 minutes</strong>, an address is blocked, even if it ends up finding the right password. Two details matter:</p>
<ul>
<li>the attempt is recorded <em>before</em> it is counted, so that simultaneous requests cannot all slip under the limit;</li>
<li>the counter lives in the database, because the memory of a serverless function does not survive from one call to the next. The IP address is never written there in plain text.</li>
</ul>

<h2>3. A suspicious contact form</h2>
<p>The type and length of every field are checked on the server, 5 messages per hour per address, and an invisible trap field: a bot that fills it in gets a fake confirmation.</p>

<h2>4. Limiting the damage of an injection</h2>
<p>A <strong>Content Security Policy</strong> only allows the website's own scripts. SQL queries pass values as parameters. One compromise remains: inline styles are still allowed, which I would like to remove.</p>

<h2>5. Checking that it holds</h2>
<p>Automated tests replay the blocking after failures, the form limit and the refusal of writes without a password, on an in-memory database.</p>

<p><strong>What I took away:</strong> defending your own website forces you to think about the cases you ignore when attacking a CTF machine: simultaneous requests, forgotten configuration, default behaviour.</p>`,
  },
  'mcp-nouvelle-surface-attaque': {
    title: 'An MCP server is a way in. Who guards it? 🔐',
    summary: 'The Model Context Protocol standardises how AI agents access a company\'s tools. So it also standardises the attack surface. What my AI governance internship taught me.',
    content: `<p>During my Tech internship at <strong>Weborama</strong>, I spent four months on the internal MCP: reviewing PRs, developing skills, syncing configurations across workstations. And I came out of it with a conviction I did not have when I arrived.</p>

<p><strong>Let's start with the problem MCP solves.</strong></p>

<p>Without a standard, plugging an LLM into a company's tools means writing a custom connector for each model × tool pair. N models, M tools, N × M connectors to maintain. The <strong>Model Context Protocol</strong> defines a common interface: a server written once can be used by any compatible client. We go from N × M to N + M.</p>

<p>Technically: a host (the application, for example Claude Code) embeds an <strong>MCP client</strong> that talks to <strong>MCP servers</strong> over JSON-RPC: stdio locally, HTTP/SSE remotely. A server exposes three primitives: <strong>tools</strong> (the actions the model can call), <strong>resources</strong> (readable data, addressed by URI) and <strong>prompts</strong> (reusable prompt templates). The model discovers the capabilities at run time: nothing is hard-coded.</p>

<p>It is elegant. And that is precisely what worries me. 🧐</p>

<p><strong>What we have just created is a single, documented entry point into internal systems.</strong> Databases, business APIs, Git. An MCP server is not an integration detail: it is an <strong>attack surface</strong>, and a security checkpoint in its own right.</p>

<p>The four reflexes I watched take shape:</p>

<p><strong>1. Tool scope kept to the strict minimum.</strong> A tool that can read the whole database because it was simpler to write is a tool that will be able to exfiltrate the whole database.</p>

<p><strong>2. Secrets stay on the server side.</strong> Never in the model's context. A context gets logged, cached, and sent to a third-party provider.</p>

<p><strong>3. Tool outputs are untrusted data.</strong> This is <strong>indirect prompt injection</strong>: the content of a web page or a ticket that the tool brings back can contain instructions. The model does not tell the difference between "here is the data" and "here is what you must do". We do, provided we thought about it beforehand.</p>

<p><strong>4. Human approval for anything destructive, logging for every call.</strong> A tool call that is not recorded is a call that cannot be audited.</p>

<p>Add to this <strong>citizen developers</strong>, non-developer colleagues equipped with AI, who now produce useful code. That was the other half of my internship: supporting them, running workshops, and above all talking about secret hygiene before the issue settled itself, badly.</p>

<p><strong>Internal AI agents do not create risks that are new in nature. They create one more door, better documented than the others. 🚪</strong></p>`,
  },
  'ce-qui-nest-pas-ecrit-nexiste-pas': {
    title: 'The variation nobody could explain. 🕰️',
    summary: 'A strong variation left unexplained, five people to ask, and no date to be found. The story that convinced me that traceability is not a documentation issue, but a memory issue.',
    content: `<p>At <strong>ArtMajeur</strong>, a platform that brings together thousands of artists, I came across an anomaly in the data one day: a <strong>strong variation on one segment of the catalogue</strong>, with no explanation in the numbers. 📊</p>

<p>So I did what you do in that case: I asked. One person, then two, then <strong>five</strong>. And little by little, a hypothesis came together: a past operation whose exact date nobody remembered any more.</p>

<p>A hypothesis. Pieced together by word of mouth. And above all: <strong>impossible to date the event.</strong></p>

<p>The operation was written down nowhere. It only existed in the memory of two people.</p>

<p><strong>That is when it clicked.</strong> 💡</p>

<p>My problem was not the analysis. My analysis was fine. My problem was the <strong>lack of memory</strong>. Data without its context cannot be interpreted, and context that is not written down disappears with the people who carried it.</p>

<p>I proposed a database of timestamped events, internal and external, that can be correlated with the metrics: <strong>DB360</strong>. Releases, campaigns, incidents, outside events. So that the cause of a gap could be <em>queried</em> instead of being pieced together by word of mouth. I took the idea all the way to production during my next internship.</p>

<p><strong>And it is in cybersecurity that this lesson has served me most.</strong></p>

<p>Because the sentence is exactly the same. An undocumented incident is an incident that will happen again. Without a timestamped log, there is <strong>no post-mortem and no learning</strong>, just people who roughly remember, and who will eventually leave.</p>

<p>The SIEM, application logs, logging the tool calls of an AI agent: these are all answers to the same problem. Not "keeping a trace just in case". <strong>Making the past queryable.</strong></p>

<p><strong>What is not written down does not exist. I have never looked at a dashboard the same way since. 🕰️</strong></p>

<p><em>A note in the name of honesty: I never found the exact date of that operation. That is the whole point of the story.</em></p>`,
  },
  'contribution-koan-72-lancements': {
    title: '72 manual launches. I turned them into one. 🔁',
    summary: 'My contribution to Kōan, the open-source autonomous AI agent by Anantys: few lines of code, but the ones that turn a tool from a demo into something usable.',
    content: `<p>A clarification first, because it matters: <strong>Kōan is not my project.</strong> It is an <strong>open-source autonomous AI agent</strong> published by <strong>Anantys</strong>: "an autonomous AI agent that works while you sleep". About 24,000 lines of Python. I <strong>contributed</strong> to it. 🧑‍💻</p>

<p>What Kōan does: it uses spare model quota to run <strong>code reviews</strong>, bug fixes and codebase analyses in the background. A shared mission queue, a task lifecycle, adaptive budget modes, memory isolated per project, control through a messaging app.</p>

<p>And one architectural detail I find exemplary: it works on <code>koan/*</code> branches and only opens <strong>draft pull requests</strong>. <strong>Never a direct commit to <code>main</code>.</strong> An autonomous agent with write access to your repositories is an attack surface, and here the safeguard is built into the design, not left to the user's good will. 🔒</p>

<p><strong>Now, my contribution. It is modest, and that is the whole point of the story.</strong></p>

<p>The tool only applied to <strong>one repository per run</strong>. To cover all of them, it had to be relaunched… <strong>72 times. By hand.</strong></p>

<p>I added the <strong>loop over the repositories</strong>. A single run now covers all of them.</p>

<p>It is not much code. But 72 manual launches is exactly the kind of friction that <strong>dooms a tool</strong>: nobody does it reliably, so nobody really adopts it, so the tool dies without anyone switching it off. Removing that friction is what takes it from <em>demo</em> to <em>usable in production</em>. 🚀</p>

<p><strong>What it taught me, which I did not know before:</strong></p>

<p><strong>1. Reading code written by someone else is a skill in its own right.</strong><br>
24,000 lines of Python, conventions that are not mine, a review process to respect. You do not walk into an open-source project imposing your own way of doing things.</p>

<p><strong>2. The real point of friction is almost never the visible symptom.</strong><br>
We could have written a shell script that launches Kōan 72 times. It would have "worked". The real problem was inside the execution loop, not around it.</p>

<p><strong>3. The impact of a contribution is not measured in lines.</strong><br>
That is the lesson I keep. A developer's added value is not proportional to the volume they produce.</p>

<p>I also saw this tool go from the public repository to an <strong>internal deployment</strong>, with missions tied to the company's business context. That instance is what feeds <strong>DB360</strong>, the event database I designed: Kōan runs its missions and writes the result to the database, which I connected to the agent through <strong>MCP</strong>. No manual input.</p>

<p>Watching an open-source project make the leap to real adoption raises a question the code does not raise on its own: <strong>a tool only exists if it is used.</strong> 🎯</p>`,
  },
  'raisonner-couche-par-couche': {
    title: 'Seven layers, seven attack surfaces. 🧅',
    summary: 'We learn the OSI model for the exam. But it was in CTFs that I understood what it is really for: to stop guessing, and isolate the faulty layer.',
    content: `<p>Everyone learns the OSI model. Seven layers, you recite them, you pass the exam, you forget. 📚</p>

<p>What made me truly understand it was <strong>CTFs</strong>. Because when a machine does not respond as expected, you have two options: guess, or <strong>go down the stack</strong>.</p>

<p><strong>What the model really brings: a method.</strong></p>

<p>Each layer adds its header on the way down the stack, and removes it on the way up. This <strong>encapsulation</strong> is what makes methodical debugging possible: the problem lives in one layer, only one, and you can isolate it. The cable or the signal (L1)? Frames and ARP (L2)? Addressing and routing (L3)? Ports and TCP state (L4)? Or an application-level blunder at L7?</p>

<p>By the way: the real stack, TCP/IP, condenses it into four. OSI remains the <strong>common vocabulary</strong> for pointing someone else to a problem, which is already huge.</p>

<p><strong>And the security reading fits in one sentence: every layer has its attacks.</strong> 🎯</p>

<p>L2, ARP spoofing and MAC flooding. L3, IP spoofing and network scanning. L4, SYN floods and port scanning. L7, injection, XSS, broken authentication. <em>Defence in depth</em> can only be reasoned about layer by layer.</p>

<p><strong>An example that stuck with me: TCP versus UDP.</strong></p>

<p>It is often presented as a preference. It is a <strong>trade-off between reliability and latency</strong>. TCP opens a connection (SYN / SYN-ACK / ACK), numbers, acknowledges, retransmits and controls congestion, at the cost of set-up latency and a minimum 20-byte header. UDP has an 8-byte header, no acknowledgement, no reordering. You choose it when losing a packet costs less than waiting: DNS, DHCP, VoIP, games, and QUIC/HTTP3, which rebuilds reliability on top.</p>

<p>Knowing <em>why</em> DNS runs over UDP (and switches to TCP beyond 512 bytes or for a zone transfer) is worth more than knowing <em>that</em> DNS runs over UDP.</p>

<p>And the same trade-off explains the attacks: the three-way handshake is the basis of the <strong>SYN flood</strong> and of Nmap scans (half-open SYN versus connect scan); UDP is stateless, so trivial to spoof, which makes it the vector for <strong>DNS and NTP amplification</strong>.</p>

<p>Today, when I open a capture in <strong>Wireshark</strong>, I no longer see lines. I see encapsulated layers, each with its own attack surface.</p>

<p><strong>You do not debug a network by intuition. You peel it. 🧅</strong></p>`,
  },
  'db-360-la-memoire-de-lentreprise': {
    title: 'I built the memory the company did not have. 🧠🗄️',
    summary: 'DB 360: a single timeline where every business event is recorded and, often, comes in on its own. From the idea to the deployment.',
    content: `<p>A few months ago, I wrote here that a good part of working in data is playing detective: a spike in a dashboard, and nobody knows why. The information is scattered across the heads of 4 people, between communication, tech and sales. I made that observation during my data internship at <strong>ArtMajeur</strong>.</p>

<p>I said we would need a single database to put an end to that.</p>

<p><strong>I built that database. It is called DB 360.</strong> 🗄️</p>

<p>The idea: a <strong>timeline of every business event</strong> in the company. A marketing campaign, a production release, a price change, an A/B test, a product launch… all in the same place, dated, with context.</p>

<p>That way, the next time a curve drops, the answer is no longer in someone's memory. It is in the database.</p>

<p><strong>🏗️ What I learned while designing it:</strong></p>

<p><strong>1. A good data model can be read in 5 minutes.</strong><br>
A single type of object at the centre, the <strong>timestamped event</strong>, with just enough fields to place it: when, what, who, which source, which scope. You do not need to be technical to understand the model, and that is the whole point: the teams who feed it are not developers.</p>

<p><strong>2. Data that nobody fills in will never exist.</strong><br>
The trap with such a tool is asking teams to fill in one more form. Nobody does. So I plugged in <strong>connectors that feed the database automatically</strong>: product releases come from GitHub, coupons from Stripe, posts from social networks, and the rest from a Google Sheet.</p>

<p>👉 The event is recorded <strong>without anyone having to think about it.</strong></p>

<p><strong>3. A data project is not just a query.</strong><br>
It is also a real application: a <strong>REST API</strong>, an event model on <strong>MongoDB</strong>, a data source plugged into <strong>Grafana</strong> to correlate events with metrics, all containerised with <strong>Docker</strong> and deployed on <strong>Railway</strong>. I worked on the whole chain, from the first observation to production.</p>

<p>The most satisfying part?</p>

<p>Going from a frustration (<em>"but why this spike?!"</em>) to a concrete tool that answers the question for the whole team, today and two years from now.</p>

<p><strong>A company's most valuable data is the data that was never recorded. I built the place to record it. 💡</strong></p>

<p><em>The need came out of my analyses at ArtMajeur; the design and production release took place during my Tech internship at Weborama (May - August 2026).</em></p>`,
  },
  'pourquoi-je-me-fais-pirater': {
    title: 'Why I spend my evenings getting hacked (on purpose) 🛡️',
    summary: 'CTFs, pentesting, machines to break on TryHackMe and HackTheBox… What offensive security teaches me that classes do not.',
    content: `<p>Most people open Netflix in the evening.<br>
I open a vulnerable machine on <strong>HackTheBox</strong> and try to take control of it. 😅</p>

<p>For a while now, I have been teaching myself <strong>offensive security</strong>: CTFs, pentesting, enumeration, exploitation… on <strong>TryHackMe</strong>, <strong>HackTheBox</strong> and <strong>RootMe</strong>.</p>

<p>And I have understood something that traditional classes do not really pass on:</p>

<p><strong>Security is not about learning by heart. It is about knowing how to search.</strong></p>

<p>On a machine, you start from nothing. An IP, an open port, a running service. And you have to:</p>
<ul>
  <li>🔎 <strong>Enumerate</strong>: let nothing slip, because the flaw is often in the detail you overlook.</li>
  <li>🧩 <strong>Connect the clues</strong>: a username lying around here, a poorly protected config file there… and suddenly everything falls into place.</li>
  <li>⏳ <strong>Handle the frustration</strong>: getting stuck for 2 hours on a machine, then realising the solution was a tiny detail.</li>
</ul>

<p>What I love is that it draws on exactly the same reflex as data: <strong>observe, form a hypothesis, test, start again.</strong></p>

<p>Except here, the dashboard is a shell. 🐚</p>

<p>My goal is clear: an <strong>internship in offensive security, SOC or vulnerability analysis</strong>. And every machine I solve brings me closer to that field.</p>

<p><strong>You cannot learn to defend a system without understanding how it is attacked.</strong></p>`,
  },
  'penser-comme-un-attaquant': {
    title: 'To secure, you first need to know how to attack. 🧠',
    summary: 'Pentesting taught me to read a system backwards: not "how does it work", but "how does it break".',
    content: `<p>When you develop, you ask yourself: <em>"How do I make this work?"</em></p>

<p>When you pentest, the question flips: <em>"How do I make this break?"</em></p>

<p>And honestly, this change of perspective has transformed the way I code.</p>

<p>Before, I saw a form as a field to fill in.<br>
Now, I see <strong>an entry point</strong>. What happens if I put an apostrophe in it? A script? 10,000 characters?</p>

<p>💡 <strong>The attacker's mindset is not malice. It is methodical distrust.</strong></p>

<p>It means telling yourself that:</p>
<ul>
  <li>All user input is hostile until proven otherwise.</li>
  <li>What is "hidden" is not "protected".</li>
  <li>The flaw is almost never where the code is complex, it is where someone assumed that "nobody would do that".</li>
</ul>

<p>The funny part? Since I started thinking like an attacker, <strong>I write more robust code.</strong> I validate my inputs, I distrust my own assumptions, I test the twisted cases.</p>

<p>Offensive security and defensive security are not two opposing camps.</p>

<p><strong>They are the same coin, seen from both sides.</strong></p>`,
  },
  'apprendre-a-une-machine-a-lire': {
    title: 'Teaching a machine to read. 👁️',
    summary: 'An OCR written in C that can solve a word search. What it taught me about what REALLY happens under an AI.',
    content: `<p>Today, people say "AI" and picture a magic box.</p>

<p>A few months ago, I built that box. In <strong>C</strong>. No magic. 🧱</p>

<p>The project: an <strong>OCR software</strong> that can read a word search grid from a simple image, then solve the grid on its own.</p>

<p>And believe me, before a machine "reads" a letter, a lot happens:</p>
<ul>
  <li>🖼️ <strong>Image preprocessing</strong>: converting to greyscale, binarisation, noise removal. A machine does not see a letter, it sees pixels.</li>
  <li>✂️ <strong>Segmentation</strong>: cutting the image into lines, then into characters. Where the human eye separates everything instantly, the code needs everything explained.</li>
  <li>🧠 <strong>Recognition</strong>: training a neural network to match a block of pixels to a letter.</li>
</ul>

<p>The big lesson of this project?</p>

<p><strong>Coding intelligence "by hand" in C makes you realise how nothing is obvious to a machine.</strong></p>

<p>Every step our brain takes without thinking (recognising an "A", ignoring a smudge) becomes a line of code, an algorithm, a decision.</p>

<p>And that is exactly what makes computer science exciting: <strong>breaking down the obvious until a machine can reproduce it.</strong></p>`,
  },
  'de-blender-au-code-jeu-3d': {
    title: 'From Blender to code: building a 3D game from A to Z. 🎮',
    summary: 'Modelling, C# scripts, dynamic menus… A project where I worked on the whole chain, from visuals to logic.',
    content: `<p>People think making a video game is "coding".</p>

<p>In reality, it means wearing ten different hats. 🎨🧑‍💻</p>

<p>On my <strong>3D game</strong> project (<strong>Godot</strong> engine, scripts in <strong>C#</strong>), I worked on the whole chain:</p>
<ul>
  <li>🗿 <strong>3D modelling in Blender</strong>: creating objects and textures, thinking about what the player will see.</li>
  <li>⚙️ <strong>C# scripts</strong>: movement, interactions, game logic.</li>
  <li>📋 <strong>Dynamic menus driven by JSON</strong>: instead of hard-coding every option, loading the configuration from a file.</li>
</ul>

<p>That last point taught me something I have reused everywhere since:</p>

<p>💡 <strong>Separating data from logic.</strong></p>

<p>A menu hard-coded in the program becomes unmanageable as soon as you want to add an option. A menu described in JSON means the code adapts to the data on its own. You change a file, not the program.</p>

<p>It is exactly the same philosophy as this portfolio, by the way: the content lives in a database, and the code only displays it. 😉</p>

<p>Going from visuals (Blender) to logic (C#) and then to configuration (JSON) makes you understand that a project is never a single isolated skill.</p>

<p><strong>It is about getting building blocks that, at first, do not speak the same language to talk to each other.</strong></p>`,
  },
  'data-et-securite-meme-combat': {
    title: 'Data & security: the same detective work. 🔗',
    summary: 'Spotting an anomaly in a dashboard or an intrusion in logs… it is the same reflex. Let me explain.',
    content: `<p>People often ask me: <em>"But what does your data internship have to do with your goal in cybersecurity?"</em></p>

<p>Answer: <strong>the same detective reflex.</strong> 🔍</p>

<p>During my internship at <strong>ArtMajeur</strong>, my job often consists of spotting an anomaly in a dataset: a spike that should not be there, a curve that drops, a figure that does not "make business sense".</p>

<p>In security, it is exactly the same thing, applied to other data:</p>
<ul>
  <li>📊 In data: <em>"Why this sales spike on the 12th?"</em></li>
  <li>🛡️ In security: <em>"Why this login at 3 a.m. from an unknown IP?"</em></li>
</ul>

<p>In both cases, the approach is identical:</p>
<ul>
  <li>Establish what is <strong>normal</strong> (the baseline).</li>
  <li>Spot what <strong>deviates from it</strong>.</li>
  <li>Reconstruct <strong>the story</strong> behind the deviation.</li>
  <li>Tell the <strong>signal</strong> from the <strong>noise</strong>.</li>
</ul>

<p>💡 Intrusion detection, <em>threat hunting</em>, SOC analysis… it is all data analysis applied to security.</p>

<p>What I am learning to make speak at ArtMajeur (numbers), I want to make speak tomorrow in logs, network flows and behaviours.</p>

<p><strong>Data does not lie. It is just waiting for someone who knows how to ask the right questions.</strong></p>`,
  },
  'data-inspecteur-anomalies': {
    title: '🔍 Working in data sometimes means being a detective.',
    summary: 'You open your dashboard and spot an anomaly. And nobody knows why. So you put on your detective hat.',
    content: `<p>You open your dashboard and spot an anomaly.</p>

<p>A sales spike here.<br>
A drop in traffic there.</p>

<p>And nobody knows why.</p>

<p>So you put on your detective hat.<br>
You ask questions. You dig through emails and through people's memories.</p>

<p><em>"Wasn't there a promotion that day?"</em></p>

<p><em>"Didn't we change something on the website?"</em></p>

<p><em>"Oh yes, I think a newsletter went out…"</em></p>

<p>And you end up putting the puzzle together. With scraps of collective memory.</p>

<p>The problem? That information exists nowhere. It is in the heads of 4 different people, spread across communication, tech, sales and accounting.</p>

<p>So of course, as a data person, you do not leave things as they are.</p>

<p>You propose a simple, clear database that everyone can access. A single place where each team could log its events: a marketing campaign, a production release, a price change, an A/B test.</p>

<p>No need to be technical to contribute. That is precisely the point.</p>

<p>Because ultimately, the real job in data is not just analysing numbers.</p>

<p><strong>It is structuring the information that did not exist yet, so that those who come after no longer have to play detective.</strong></p>

<p>💡 <strong>A company's most valuable data is sometimes the data that was never recorded.</strong></p>`,
  },
  'quand-ia-ferme-une-boucle': {
    title: 'When AI closes a loop. 🔄',
    summary: 'Humans created it to save time on reading documentation. Today, it does not even try to read it itself...',
    content: `<p>Humans created it to save time on reading documentation.<br>
Today, it does not even try to read it itself.</p>

<p>Yesterday, during my internship at <strong>ArtMajeur</strong>, I asked Claude Code to add a dropdown to a Dash Plotly data table. Simple, right?</p>

<p>First try → dropdown <strong>ABOVE</strong> the table.<br>
Second try → dropdown <strong>BELOW</strong> the table.</p>

<p>Besides being ugly, it is anything but intuitive when you are building a dashboard for a non-tech team.</p>

<p>I rephrased my prompt. Because a bad prompt = a bad answer. That is the basic principle of vibe coding: it is not the AI that is bad, it is the request that lacks precision.</p>

<p>Third try: Claude finally understood what I wanted… and told me <strong>it was impossible</strong>.</p>

<p>I lost patience. I searched online. First link: the official Dash Plotly documentation. Everything was explained there, clearly.</p>

<p><strong>Result: 30 minutes lost</strong> wrestling with an AI over a task I finished on my own in a few minutes.</p>

<p><strong>The lesson?</strong></p>

<p>AI is an incredible accelerator. Claude Code saved me a considerable amount of time throughout my internship, and it is a tool I recommend to anyone working in tech.</p>

<p>But it does not replace skill. It does not replace the reflex of going to read the docs. And above all, it does not replace the critical sense of knowing when to stop prompting and take back control.</p>

<p><strong>AI is a tool. Not a crutch.</strong></p>`,
  },
  'courbes-histoire-incomplete': {
    title: 'When your curves tell a story… an incomplete one 📊',
    summary: 'A gaping hole. Then an explosion of data. Welcome to the reality of databases that have evolved over time.',
    content: `<p>In a data internship, there is that moment we all know:</p>

<p>You build your dashboard.<br>
You run your query.<br>
You plot the curve.</p>

<p>And then…<br>
<strong>A gaping hole. Then an explosion of data.</strong></p>

<img src="/assets/Images/post_dashboard_timeline.jpg" alt="Dashboard with a cumulative timeline showing a gap, then an explosion of data">

<p>Welcome to the reality of databases that have evolved over time.</p>

<p>Events happened before tracking was set up.<br>
We know things happened.<br>
We can see their indirect traces.<br>
But we do not have the granularity to tell the story properly.</p>

<p>It is frustrating.<br>
But it is also what makes the work interesting.</p>

<p>It forces you to ask the right questions:</p>

<p>→ How do you interpret a metric with an incomplete history?<br>
→ How do you avoid biased conclusions?<br>
→ How do you make sure that tomorrow, we measure better than yesterday?</p>

<p><strong>Because data is not just numbers.<br>
It is also understanding what is missing.</strong></p>`,
  },
  'faire-parler-les-chiffres': {
    title: 'How do you make numbers speak so you can interpret them better? 📊',
    summary: 'A weak result is not necessarily a useless result. Sometimes it is not the effect that is small, it is the signal that is drowned out.',
    content: `<p>Since the start of my data analysis internship at <strong>ArtMajeur</strong>, I have realised one thing: numbers do not lie… but they can turn out to be hard to understand.</p>

<p>Once the numbers have been extracted from the right datasets (performing vs non-performing sets, excluding what is irrelevant), the study can begin.</p>

<p>👉 And then, there are three possible cases.</p>

<p><strong>1. Highly polarised results</strong> (a strongly positive or negative uplift)</p>

<p>→ The study is probably robust. But a check is still essential:</p>
<ul>
  <li>Is it consistent with the initial hypothesis?</li>
  <li>Does it make business sense?</li>
</ul>

<p>If it does not fit at all:</p>
<ul>
  <li>either our intuition was wrong,</li>
  <li>or the method or the datasets are not the right ones.</li>
</ul>

<p>👉 In that case, during my internship, I learned that you need to change the angle of analysis: redo the study on other sets, or use another method to confirm (or invalidate) the result.</p>

<p><strong>2. Weak results</strong> (a +2% that seems insignificant)</p>

<p>Two possibilities:</p>
<ul>
  <li>Nothing can be concluded</li>
  <li>Or this +2% hides a bigger effect on a specific part of the data (e.g. +15% on certain profiles)</li>
</ul>

<p>How do you clear up the ambiguity?</p>

<p>👉 <strong>By handling the extreme values</strong></p>

<p>You remove the first and last percentile (or decile).<br>
Goal: reduce the noise and bring out the real trends. It is an approach I use regularly in my internship analyses.</p>

<img src="/assets/Images/post_courbes_centiles.png" alt="Performing vs non-performing curves with the C1 and C99 percentiles">

<p><strong>💡 A concrete method</strong></p>

<p>You plot two curves, non-performing and performing, against the variable under study.</p>

<p>Two scenarios:</p>

<p><strong>1: the curves overlap</strong><br>
→ you choose the percentiles/deciles that remove the outliers<br>
→ you keep: the minimum of the first percentile/decile and the maximum of the last percentile/decile</p>

<p><strong>2: the curves are clearly separated</strong> (non-performing very low, performing very high, or the reverse)</p>

<p>➡️ This case usually corresponds to results that are already polarised. But when it is drowned among weak results, you refine it by selecting the percentiles of the non-performing curve that converge towards the performing one.</p>

<p><strong>Conclusion:</strong></p>

<p>What I am learning at ArtMajeur: a weak result is not necessarily a useless result.</p>

<p><strong>Sometimes it is not the effect that is small, it is the signal that is drowned out.</strong></p>`,
  },
  'gemini-3-pro-sprinter': {
    title: 'Gemini 3 Pro: a sprinter, not a marathon runner? 🏃',
    summary: 'I tested Google\'s new model to find a cheaper alternative to Claude. Here is my hands-on feedback.',
    content: `<p>During my internship at <strong>ArtMajeur</strong>, I use Cursor intensively. We all know that models like Anthropic's Claude Opus or Sonnet are beasts, but they get expensive in tokens on long contexts.</p>

<p>So I tested Google's new model, <strong>Gemini 3 Pro</strong>, to find a cheaper alternative.</p>

<p><strong>📉 The reality on the ground:</strong></p>

<p><strong>1️⃣ The start:</strong> Very strong. It clearly outclasses a lightweight model like Haiku on simple tasks.</p>

<p><strong>2️⃣ Endurance:</strong> This is where it falls apart. Its context saturates quickly. It becomes "dumb" after a few exchanges, whereas Claude stays stable and consistent. And above all, that quickly makes it more expensive in tokens.</p>

<p><strong>3️⃣ The bug that kills the flow (data viz):</strong><br>
This is the biggest obstacle for data analysis: multimodal confusion. If I ask it to change a colour on a chart produced by a Python script, it does not touch my code... It sends me a generated image of the expected result!</p>

<p>It is pretty, but unusable in my pipeline.</p>

<p><strong>Conclusion:</strong> The price is attractive, but for serious data work, Claude keeps its crown. 👑</p>`,
  },
  'pire-erreur-data': {
    title: 'The worst mistake in data? Believing the analysis starts with the numbers. 📊',
    summary: 'Before analysing anything, I always ask myself the same four questions...',
    content: `<p>In reality… everything is decided before you even run the first query.</p>

<p>Before analysing anything, I always ask myself the same four questions:</p>
<p>➡️ Which population do I really want to analyse?<br>
➡️ Which set do I put the data in?<br>
➡️ Which set do I compare it with?<br>
➡️ Is there a set I need to remove to avoid noise?</p>

<p>During my internship at <strong>ArtMajeur</strong>, I almost always work with three sets:</p>
<ul>
  <li><strong>Performing set</strong>: what really works: the positive data.</li>
  <li><strong>Non-performing set</strong>: what holds back, underperforms or drags the results down: the negative data.</li>
  <li><strong>Irrelevant / unusable set</strong>: what we decide to exclude because it adds nothing… or skews everything.</li>
</ul>

<img src="/assets/Images/post_sets_diagram.png" alt="Diagram: DB → Irrelevant Set (bin), Performing Set and Non-performing Set → Analysis, charts and insights">

<p><strong>This is where 80% of an analysis's quality is decided.</strong></p>

<p>Making a mistake at the end is no big deal: you adjust a chart, rephrase an insight, refine a comparison.</p>

<p>❌ <strong>But making a mistake at the start?</strong><br>
Poorly defining the sets, mixing populations, keeping noisy data…<br>
→ And the whole analysis has to be redone: extraction, cleaning, filters, visualisation, conclusions.<br>
Result: 2 to 3 days of work to start over from scratch.</p>

<p>And honestly:<br>
📉 Jumping straight into the numbers is going too fast.<br>
Before analysing them, you first have to define them.</p>

<p>It is like comparing the temperature of two years… but in two different areas: the number looks consistent, but it means nothing.</p>

<p><strong>A good analysis does not start with the data.<br>
👉 It starts with the framework you set from the outset.</strong></p>`,
  },
  'vibe-coding-ia-remplacement': {
    title: '💻 Vibe coding & AI: what if we stopped talking about "replacement"?',
    summary: 'In my day-to-day work, I see exactly the opposite. AI does not replace us, it transforms our jobs.',
    content: `<p>During my internship, I am working on a project analysing the semantics of artwork descriptions on <strong>Artmajeur</strong>. An experience that is making me completely rethink the way I code… and the role of AI in our jobs.</p>

<p>🔥 There is a lot of talk about AI replacing developers.<br>
In my day-to-day work, I see exactly the opposite.</p>

<p>💭 <strong>The usual debate:</strong> "AI is going to replace developers/data scientists/analysts…"<br>
<strong>My conviction:</strong> AI does not replace us, it transforms our jobs. Welcome to the era of vibe coding.</p>

<p><strong>❓ In practice, what does it change?</strong></p>

<p><strong>Before:</strong> I spent 30 minutes or even an hour writing a complex SQL query, calling it from a Python script, debugging, optimising…</p>

<p><strong>Now:</strong> with tools like Cursor, I write a good prompt, the AI generates the query, and I spend that time doing what really adds value:</p>
<ul>
  <li>Reading and understanding the code produced</li>
  <li>Validating the logic</li>
  <li>Adjusting it to the business context</li>
  <li>Iterating quickly on several approaches</li>
  <li>Going deeper into the analysis instead of getting stuck on technical obstacles</li>
</ul>

<p><strong>💡 The real skill today?</strong><br>
Asking the right questions. Stating precisely what you want.<br>
It is much faster to read, understand and modify code than to produce it from scratch.<br>
AI becomes my pair programmer, not my replacement.</p>

<p>✨ <strong>AI speeds up the <em>how</em>, but it does not understand the <em>why</em>.</strong><br>
And it is in that <em>why</em> that value is created.</p>

<p><strong>⚡ The real gain?</strong><br>
When you are asked for results quickly, you save precious time on technical execution and reinvest it where you make the difference: in-depth analysis, interpretation, strategy.</p>

<p><strong>📊 In my internship at ArtMajeur:</strong><br>
I analyse how artwork descriptions affect sales. Thanks to vibe coding and Cursor, I can test 10 hypotheses in the time it would have taken me to code 2 by hand. My brain stays focused on what matters: understanding patterns, questioning the data, extracting meaning.</p>

<p><strong>🎯 The job is evolving:</strong><br>
From "the one who codes" to "the one who orchestrates, understands and decides".<br>
And it is fascinating.</p>

<p><strong>AI is not a threat.<br>
It is a lever. It is up to us to pull it.</strong></p>`,
  },
  'salon-etudiant-radio-franceinfo': {
    title: 'Education fair & franceinfo radio workshop 🎙️',
    summary: 'On the EPITA stand, I talked with many high school students and took part in a live radio workshop.',
    content: `<p>On the <strong>EPITA</strong> stand on Friday and Sunday, I talked with many high school students curious about studying computer science.</p>

<p>🎙️ I also took part in a <strong>live radio workshop with franceinfo</strong>, alongside a journalist and Lina Godefroy. A great experience to learn how to speak clearly and in a structured way… while presenting our school!</p>

<p><strong>An intense but very rewarding immersion.</strong></p>`,
  },
  'ce-que-jai-appris-restauration': {
    title: '🍽️ What I learned after a few months in a restaurant',
    summary: '"It is just a student job", apparently. Yet it taught me to handle stress, take the lead, and never stay passive.',
    content: `<p><em>"It is just a student job", apparently. Yet it taught me to handle stress, take the lead, and never stay passive.</em></p>

<p>Working in a restaurant is intense. Really intense.</p>

<p>There, I discovered that:</p>

<p>🔹 Anticipating as much as possible avoids confusion during service<br>
🔹 Teamwork is essential – if one person drops off, the whole service suffers<br>
🔹 You have to stay calm, even when the room is full and everything speeds up<br>
🔹 There is always something to do: putting glasses away, cleaning the pass with vinegar, sorting the cutlery…<br>
🔹 Unless you consciously choose to take a break, you do not get one<br>
🔹 And above all: when the pressure rises, someone has to take the lead</p>

<p>I learned to do it. Not by shouting louder, but by keeping the big picture in mind, calling out the orders, reassigning tasks, reassuring the others.</p>

<p>It may not be the job I am aiming for in the long run.<br>
But this experience taught me things no training would have passed on so quickly.</p>

<p><strong>And frankly: everyone should go through it at least once.</strong></p>`,
  },
};
