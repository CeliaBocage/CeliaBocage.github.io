// ===== La mare : contenu du système de fichiers virtuel =====
// Données seulement. Un dossier est un objet, un fichier une chaîne.
// Les noms qui commencent par un point sont cachés (ls -a).
// Tout est public : ce fichier est envoyé au navigateur, n'y mettre aucun
// vrai secret.
window.Mare = window.Mare || {};

window.Mare.files = {
    home: {
        visiteur: {
            'LISEZMOI.txt': [
                'Bien vu. Tu as trouvé la porte de la mare.',
                '',
                'Tape "help" pour voir les commandes.',
                'Un coffre dort quelque part sous /var.',
                'Certains fichiers préfèrent rester discrets : ls -a',
            ].join('\n'),
            '.indices': [
                'Le coffre s\'ouvre avec trois mots reliés par des tirets.',
                'Chaque mot est marqué "fragment" quelque part.',
                '  1. le journal de la mare sait des choses',
                '  2. ce qu\'on a tapé laisse des traces',
                '  3. la configuration cache un détail',
            ].join('\n'),
            '.bash_history': [
                'ls -a',
                'cat /var/log/mare.log',
                'grep fragment /var/log/mare.log',
                '# fragment 2 : bec',
                'clear',
            ].join('\n'),
        },
        celia: {
            'profil.txt': [
                'Célia Bocage',
                'Élève ingénieure EPITA, majeure Cybersécurité & Système',
                'Apprentie cybersécurité chez HORIBA ABX (Montpellier)',
                'Jusqu\'à juillet 2029',
            ].join('\n'),
            'contact.txt': [
                'Mail     : celia.bocage.pro@gmail.com',
                'GitHub   : github.com/CeliaBocage',
                'Formulaire : /navigation/cv#contact',
            ].join('\n'),
            competences: {
                'langages.txt': 'Python, C, Assembly, C#, SQL, JavaScript, TypeScript, HTML, CSS',
                'cyber.txt': [
                    'Audit de sécurité, FIPS 140-2, SBOM, pentest, CTF, OSINT',
                    'Analyse de vulnérabilités, hardening Linux, détection de secrets',
                    'Nmap, Burp Suite, Wireshark, Metasploit, John, Hashcat',
                ].join('\n'),
                'langues.txt': [
                    'Français  : langue maternelle',
                    'Anglais   : bilingue',
                    'Espagnol  : usage professionnel',
                    'Italien   : notions',
                ].join('\n'),
            },
            projets: {
                'db360.md': [
                    '# DB360',
                    'Base d\'événements horodatés corrélable aux métriques.',
                    'Proposée, conçue et mise en production chez Weborama.',
                    'MongoDB, Node.js, Docker, Grafana, MCP.',
                ].join('\n'),
                'ocr.md': [
                    '# OCR (équipe de 4)',
                    'Réseau de neurones en C, 99,9 % de précision.',
                    'Résolution de mots cachés, interface GTK.',
                ].join('\n'),
                'koan.md': [
                    '# Contribution à Kōan (Anantys)',
                    'Boucle d\'itération sur plusieurs dépôts : fini les 72',
                    'lancements à la main.',
                ].join('\n'),
                'la-cave.md': [
                    '# Command-Taker La Cave',
                    'Prise de commande et stock pour une association de 200 membres.',
                    'Next.js, TypeScript, Prisma, libSQL.',
                ].join('\n'),
            },
            passions: {
                'sport.txt': 'Rugby, surf, plongée sous-marine (niveau 1).',
                'autres.txt': 'CTF, photographie, voyage, œnologie.',
            },
        },
    },
    etc: {
        motd: 'Bienvenue dans la mare. Ici, personne n\'est root.',
        passwd: [
            'root:x:0:0:personne:/nulle-part:/bin/false',
            'celia:x:1000:1000:Célia Bocage:/home/celia:/bin/sh',
            'canard:x:1001:1001:coin:/var/mare:/bin/coin',
            'visiteur:x:1002:1002:toi:/home/visiteur:/bin/mare',
        ].join('\n'),
        shadow: 'Bien essayé.',
        'mare.conf': [
            '# Configuration de la mare',
            'eau = claire',
            'canards = oui',
            'root = jamais',
            '# fragment 3 : palme',
        ].join('\n'),
    },
    var: {
        log: {
            'mare.log': [
                '06:00 le soleil se lève sur la mare',
                '07:12 canard: coin',
                '08:30 fragment 1 : plume',
                '09:45 visiteur inconnu aperçu près du coffre',
                '10:00 canard: coin coin',
            ].join('\n'),
        },
        coffre: {
            'tresor.txt': [
                '        __',
                '      <(o )___',
                '       ( ._> /',
                '        `---\'',
                '',
                'Coffre ouvert. Tu lis les fichiers cachés, tu croises les indices :',
                'on devrait s\'entendre. Raconte-moi comment tu as fait :',
                '/navigation/cv#contact',
            ].join('\n'),
        },
    },
    tmp: {},
};
