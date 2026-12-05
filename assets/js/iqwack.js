// ===== The Binding of IQWACK =====
// Un caneton descend à la cave : des salles qui se ferment, des larmes pour
// seule arme, une salle au trésor et, tout au fond, La Botte.
// La page ne s'ouvre qu'après les quatre verrous de /admin.
(function () {
    const open = Number(localStorage.getItem('ctf-iqwack-step')) >= 4;
    document.getElementById(open ? 'cave' : 'closed').hidden = false;
    if (!open) return;

    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const W = 780;
    const H = 520;
    const WALL = 60;
    const DOOR = 70;
    const STEP = 1000 / 60;
    const ROOMS = 8;
    const SIDES = [
        { dx: 0, dy: -1, x: W / 2, y: WALL },
        { dx: 1, dy: 0, x: W - WALL, y: H / 2 },
        { dx: 0, dy: 1, x: W / 2, y: H - WALL },
        { dx: -1, dy: 0, x: WALL, y: H / 2 },
    ];
    const ENEMIES = {
        fly: { hp: 6, r: 12 },
        frog: { hp: 12, r: 18 },
        egg: { hp: 15, r: 20 },
        boot: { hp: 180, r: 55 },
    };
    const ITEMS = [
        { name: 'Pain rassis', text: 'Larmes plus lourdes', apply: (p) => { p.damage += 2.5; } },
        { name: 'Troisième œil', text: 'Triple larme', apply: (p) => { p.triple = true; } },
        { name: 'Palmes de papa', text: 'Plus rapide', apply: (p) => { p.speed += 1.3; } },
        { name: 'Oignon', text: 'Tu pleures beaucoup plus', apply: (p) => { p.delay = 11; } },
    ];
    const MOVES = { KeyW: [0, -1], KeyA: [-1, 0], KeyS: [0, 1], KeyD: [1, 0] };
    const AIMS = { ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowRight: [1, 0] };

    const keys = new Set();
    let mode = 'title';
    let rooms;
    let room;
    let player;
    let tears;
    let shots;
    let message;
    let ticks = 0;
    let grace = 0;

    const rand = (min, max) => min + Math.random() * (max - min);
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const key = (x, y) => `${x},${y}`;
    const neighbour = (from, side) => rooms.get(key(from.x + side.dx, from.y + side.dy));

    // ---- La carte ----
    function makeRoom(x, y, depth) {
        return { x, y, depth, kind: 'normal', enemies: [], cleared: false, seen: false, item: null };
    }

    function buildFloor() {
        rooms = new Map([[key(0, 0), makeRoom(0, 0, 0)]]);
        while (rooms.size < ROOMS) {
            const list = [...rooms.values()];
            const from = list[Math.floor(Math.random() * list.length)];
            const side = SIDES[Math.floor(Math.random() * 4)];
            const x = from.x + side.dx;
            const y = from.y + side.dy;
            if (Math.abs(x) > 3 || Math.abs(y) > 3 || rooms.has(key(x, y))) continue;
            rooms.set(key(x, y), makeRoom(x, y, from.depth + 1));
        }
        const far = [...rooms.values()].slice(1).sort((a, b) => b.depth - a.depth);
        far[0].kind = 'boss';
        const treasure = far[1 + Math.floor(Math.random() * (far.length - 1))];
        treasure.kind = 'treasure';
        treasure.item = ITEMS[Math.floor(Math.random() * ITEMS.length)];
    }

    function makeEnemy(type, x, y) {
        const base = ENEMIES[type];
        return { type, x, y, r: base.r, hp: base.hp, max: base.hp, vx: 0, vy: 0, t: rand(0, 60), hit: 0 };
    }

    function populate(target) {
        if (target.kind === 'boss') {
            target.enemies = [makeEnemy('boot', W / 2, H / 2)];
            return;
        }
        if (target.kind === 'treasure' || target.depth === 0) return;
        const count = 2 + Math.min(target.depth, 3);
        const types = ['fly', 'fly', 'frog', 'egg'];
        // Les ennemis restent loin des quatre portes.
        target.enemies = Array.from({ length: count }, () => makeEnemy(
            types[Math.floor(Math.random() * types.length)],
            rand(WALL + 130, W - WALL - 130),
            rand(WALL + 100, H - WALL - 100),
        ));
    }

    function enter(target) {
        room = target;
        tears = [];
        shots = [];
        grace = 40;
        if (!room.seen) populate(room);
        room.seen = true;
        if (!room.enemies.length) room.cleared = true;
        if (room.kind === 'boss' && !room.cleared) say('LA BOTTE', 'Elle a déjà écrasé tes frères.');
    }

    function say(title, text) {
        message = { title, text, t: 150 };
    }

    function start() {
        window.trackEvent?.('game', 'IQWACK');
        player = {
            x: W / 2, y: H / 2, r: 15, hp: 6, speed: 3.2, damage: 3.5,
            delay: 22, wait: 0, safe: 0, triple: false, face: 1,
        };
        buildFloor();
        message = null;
        enter(rooms.get(key(0, 0)));
        say('La cave', 'Quelque chose pleure. C\'est toi.');
        mode = 'play';
    }

    // ---- Le joueur ----
    function direction(table) {
        let x = 0;
        let y = 0;
        keys.forEach((code) => {
            if (!table[code]) return;
            x += table[code][0];
            y += table[code][1];
        });
        return [x, y];
    }

    function cry() {
        // La dernière flèche enfoncée l'emporte : pas de tir en diagonale.
        const code = [...keys].reverse().find((k) => AIMS[k]);
        if (!code || player.wait > 0) return;
        const [ax, ay] = AIMS[code];
        const spread = player.triple ? [-0.22, 0, 0.22] : [0];
        spread.forEach((angle) => {
            const a = Math.atan2(ay, ax) + angle;
            tears.push({ x: player.x, y: player.y - 6, vx: Math.cos(a) * 6.5, vy: Math.sin(a) * 6.5, life: 60 });
        });
        player.wait = player.delay;
        if (ax) player.face = ax;
    }

    function movePlayer() {
        const [x, y] = direction(MOVES);
        const length = Math.hypot(x, y) || 1;
        player.x += (x / length) * player.speed;
        player.y += (y / length) * player.speed;
        if (x) player.face = Math.sign(x);
        throughDoor();
        player.x = clamp(player.x, WALL + player.r, W - WALL - player.r);
        player.y = clamp(player.y, WALL + player.r, H - WALL - player.r);
        player.wait -= 1;
        player.safe -= 1;
        cry();
    }

    function throughDoor() {
        if (!room.cleared) return;
        const side = SIDES.find((s) => {
            const along = s.dx ? Math.abs(player.y - s.y) : Math.abs(player.x - s.x);
            const past = (player.x - s.x) * s.dx + (player.y - s.y) * s.dy;
            return along < DOOR / 2 && past > -player.r + 2;
        });
        if (!side || !neighbour(room, side)) return;
        enter(neighbour(room, side));
        // Réapparaît devant la porte opposée.
        player.x = side.dx ? W / 2 - side.dx * (W / 2 - WALL - 30) : W / 2;
        player.y = side.dy ? H / 2 - side.dy * (H / 2 - WALL - 30) : H / 2;
        player.safe = 45;
    }

    function hurt() {
        if (player.safe > 0) return;
        player.hp -= 1;
        player.safe = 70;
        if (player.hp <= 0) mode = 'dead';
    }

    // ---- Les ennemis ----
    function fire(from, angle, speed) {
        shots.push({ x: from.x, y: from.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 7 });
    }

    function ring(from, count, offset) {
        for (let i = 0; i < count; i += 1) fire(from, offset + (i * Math.PI * 2) / count, 2.6);
    }

    const AI = {
        fly(e, angle) {
            e.vx = Math.cos(angle) * 1.4 + rand(-1, 1);
            e.vy = Math.sin(angle) * 1.4 + rand(-1, 1);
        },
        frog(e, angle) {
            if (e.t % 70 === 0) {
                e.vx = Math.cos(angle) * 6;
                e.vy = Math.sin(angle) * 6;
            }
            e.vx *= 0.93;
            e.vy *= 0.93;
        },
        egg(e, angle) {
            if (e.t % 100 === 0) fire(e, angle, 3.2);
        },
        boot(e, angle) {
            const angry = e.hp < e.max / 2;
            // Elle bondit, puis soulève un cercle de boue en retombant.
            if (e.t % (angry ? 75 : 110) === 0) {
                e.vx = Math.cos(angle) * 9;
                e.vy = Math.sin(angle) * 9;
            }
            e.vx *= 0.95;
            e.vy *= 0.95;
            if (e.t % (angry ? 75 : 110) === 45) ring(e, angry ? 14 : 9, rand(0, 1));
            if (angry && e.t % 130 === 0) room.enemies.push(makeEnemy('fly', e.x, e.y));
        },
    };

    function moveEnemies() {
        // Un court répit à l'entrée de la salle.
        grace -= 1;
        if (grace > 0) return;
        room.enemies.forEach((e) => {
            e.t = Math.floor(e.t) + 1;
            e.hit -= 1;
            AI[e.type](e, Math.atan2(player.y - e.y, player.x - e.x));
            e.x = clamp(e.x + e.vx, WALL + e.r, W - WALL - e.r);
            e.y = clamp(e.y + e.vy, WALL + e.r, H - WALL - e.r);
            if (dist(e, player) < e.r + player.r - 4) hurt();
        });
    }

    function moveProjectiles() {
        const inside = (p) => p.x > WALL && p.x < W - WALL && p.y > WALL && p.y < H - WALL;
        tears = tears.filter((t) => {
            t.x += t.vx;
            t.y += t.vy;
            t.life -= 1;
            const target = room.enemies.find((e) => e.hp > 0 && dist(e, t) < e.r + 6);
            if (!target) return t.life > 0 && inside(t);
            target.hp -= player.damage;
            target.hit = 6;
            return false;
        });
        shots = shots.filter((s) => {
            s.x += s.vx;
            s.y += s.vy;
            if (dist(s, player) >= s.r + player.r - 4) return inside(s);
            hurt();
            return false;
        });
    }

    function checkRoom() {
        room.enemies = room.enemies.filter((e) => e.hp > 0);
        if (!room.cleared && room.kind === 'boss' && !room.enemies.some((e) => e.type === 'boot')) {
            room.cleared = true;
            mode = 'won';
            return;
        }
        if (!room.cleared && !room.enemies.length) {
            room.cleared = true;
            if (Math.random() < 0.35 && player.hp < 6) room.heart = { x: W / 2, y: H / 2 };
        }
        if (room.heart && player.hp < 6 && dist(room.heart, player) < 28) {
            player.hp = Math.min(6, player.hp + 2);
            room.heart = null;
        }
        if (room.item && dist({ x: W / 2, y: H / 2 }, player) < 30) {
            room.item.apply(player);
            say(room.item.name, room.item.text);
            room.item = null;
        }
    }

    function update() {
        ticks += 1;
        if (message) message.t -= 1;
        if (mode !== 'play') return;
        movePlayer();
        moveEnemies();
        moveProjectiles();
        checkRoom();
    }

    // ---- Dessin ----
    function disc(x, y, rx, ry, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
    }

    function text(value, x, y, size, color) {
        ctx.fillStyle = color || '#e9e2d0';
        ctx.font = `bold ${size}px ui-monospace, monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(value, x, y);
    }

    function drawDuck(x, y, face, scale) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(face * scale, scale);
        disc(0, 16, 15, 5, '#0006');
        disc(-2, 7, 15, 11, '#ffc83d');
        disc(3, -8, 13, 12, '#ffd45e');
        disc(15, -5, 8, 4, '#ff7a2f');
        disc(2, -11, 3, 4, '#111');
        disc(10, -11, 2.5, 4, '#111');
        disc(2, -5, 2, 4, '#7fd4ee');
        ctx.restore();
    }

    const SPRITES = {
        fly(e, body) {
            const flap = Math.sin(ticks / 2) * 4;
            disc(e.x - 11, e.y - 6 + flap, 9, 5, '#cfe8ea88');
            disc(e.x + 11, e.y - 6 + flap, 9, 5, '#cfe8ea88');
            disc(e.x, e.y, 10, 10, body || '#2b2b2b');
            disc(e.x - 4, e.y - 2, 2.5, 2.5, '#e5483b');
            disc(e.x + 4, e.y - 2, 2.5, 2.5, '#e5483b');
        },
        frog(e, body) {
            disc(e.x, e.y + 3, 20, 15, body || '#5d8a3a');
            [-9, 9].forEach((dx) => {
                disc(e.x + dx, e.y - 11, 7, 7, body || '#5d8a3a');
                disc(e.x + dx, e.y - 11, 3, 3, '#111');
            });
        },
        egg(e, body) {
            disc(e.x, e.y, 17, 22, body || '#cfc6ac');
            disc(e.x - 6, e.y - 4, 4, 5, '#111');
            disc(e.x + 6, e.y - 4, 4, 5, '#111');
            disc(e.x, e.y + 9, 6, e.t % 100 > 80 ? 7 : 2, '#4a1512');
        },
        boot(e, body) {
            disc(e.x, e.y + 48, 60, 14, '#0007');
            ctx.fillStyle = body || '#3d5c3a';
            ctx.fillRect(e.x - 34, e.y - 55, 46, 85);
            disc(e.x + 6, e.y + 30, 52, 24, body || '#3d5c3a');
            ctx.fillStyle = '#1d241b';
            ctx.fillRect(e.x - 46, e.y + 44, 104, 10);
            ctx.fillRect(e.x - 36, e.y - 58, 50, 9);
            disc(e.x - 22, e.y - 18, 7, 9, '#e5483b');
            disc(e.x + 2, e.y - 18, 7, 9, '#e5483b');
        },
    };

    function drawDoor(side) {
        const other = neighbour(room, side);
        if (!other) return;
        const colors = { boss: '#8e1f17', treasure: '#c99a1e', normal: '#6b5a45' };
        const kind = other.kind === 'normal' ? room.kind : other.kind;
        const wide = side.dy ? DOOR : 26;
        const high = side.dy ? 26 : DOOR;
        const x = side.x + side.dx * 13 - wide / 2;
        const y = side.y + side.dy * 13 - high / 2;
        ctx.fillStyle = colors[kind];
        ctx.fillRect(x - 5, y - 5, wide + 10, high + 10);
        ctx.fillStyle = room.cleared ? '#050404' : '#41352a';
        ctx.fillRect(x, y, wide, high);
    }

    function drawRoom() {
        ctx.fillStyle = '#1c1512';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = room.kind === 'treasure' ? '#4a3c22' : '#3a2b22';
        ctx.fillRect(WALL, WALL, W - WALL * 2, H - WALL * 2);
        // Des dalles fêlées, toujours aux mêmes places dans une salle donnée.
        for (let i = 0; i < 18; i += 1) {
            const x = WALL + 20 + Math.abs((i * 137 + room.x * 91) % (W - WALL * 2 - 40));
            const y = WALL + 20 + Math.abs((i * 83 + room.y * 57) % (H - WALL * 2 - 40));
            disc(x, y, 9 + (i % 4) * 3, 4, '#00000022');
        }
        SIDES.forEach(drawDoor);
    }

    function drawThings() {
        if (room.item) {
            ctx.fillStyle = '#6b5a45';
            ctx.fillRect(W / 2 - 18, H / 2 + 4, 36, 18);
            disc(W / 2, H / 2 - 12 + Math.sin(ticks / 20) * 4, 11, 11, '#ffe9a8');
            text('?', W / 2, H / 2 - 7, 15, '#6f2a25');
        }
        if (room.heart) text('♥', room.heart.x, room.heart.y + 10, 30, '#e5483b');
        room.enemies.forEach((e) => SPRITES[e.type](e, e.hit > 0 ? '#e9e2d0' : ''));
        tears.forEach((t) => disc(t.x, t.y, 6, 6, '#7fd4ee'));
        shots.forEach((s) => disc(s.x, s.y, s.r, s.r, '#c0392b'));
        if (player.safe <= 0 || ticks % 8 < 4) drawDuck(player.x, player.y, player.face, 1);
    }

    function drawHud() {
        for (let i = 0; i < 3; i += 1) {
            const filled = player.hp - i * 2;
            text('♥', 28 + i * 30, 36, 30, '#4a3c38');
            if (filled <= 0) continue;
            ctx.save();
            ctx.beginPath();
            ctx.rect(13 + i * 30, 0, filled > 1 ? 30 : 15, 50);
            ctx.clip();
            text('♥', 28 + i * 30, 36, 30, '#e5483b');
            ctx.restore();
        }
        // Mini-carte : salles visitées et leurs voisines.
        rooms.forEach((r) => {
            const known = r.seen || SIDES.some((s) => {
                const other = neighbour(r, s);
                return other && other.seen;
            });
            if (!known) return;
            const marks = { boss: '#8e1f17', treasure: '#c99a1e' };
            ctx.fillStyle = r === room ? '#fff' : marks[r.kind] || (r.seen ? '#8a7d6d' : '#453d35');
            ctx.fillRect(W - 80 + r.x * 13, 27 + r.y * 8, 11, 6);
        });
        const boss = room.enemies.find((e) => e.type === 'boot');
        if (boss) {
            ctx.fillStyle = '#000';
            ctx.fillRect(W / 2 - 150, H - 36, 300, 14);
            ctx.fillStyle = '#c0392b';
            ctx.fillRect(W / 2 - 148, H - 34, Math.max(0, 296 * (boss.hp / boss.max)), 10);
        }
        if (message && message.t > 0) {
            text(message.title, W / 2, 130, 26);
            text(message.text, W / 2, 156, 15);
        }
    }

    function overlay(title, lines) {
        ctx.fillStyle = '#000c';
        ctx.fillRect(0, 0, W, H);
        text(title, W / 2, 180, 34, '#ffc83d');
        lines.forEach((line, i) => text(line, W / 2, 300 + i * 28, 16));
    }

    function draw() {
        if (mode === 'title') {
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, W, H);
            overlay('THE BINDING OF IQWACK', [
                'Maman a entendu une voix : « un des canetons est de trop ».',
                'Tu as sauté dans la trappe.',
                'Entrée pour commencer',
            ]);
            drawDuck(W / 2, 235, 1, 2.2);
            return;
        }
        drawRoom();
        drawThings();
        drawHud();
        if (mode === 'pause') overlay('PAUSE', ['P pour reprendre']);
        if (mode === 'dead') overlay('TU ES MORT', ['Dernières volontés : « coin ».', 'Entrée pour recommencer']);
        if (mode === 'won') {
            overlay('LA BOTTE EST VAINCUE', ['IQWACK{coin_coin_tu_as_survecu}', 'Entrée pour redescendre']);
            drawDuck(W / 2, 235, 1, 2.2);
        }
    }

    // ---- Boucle et clavier ----
    window.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        if (MOVES[event.code] || AIMS[event.code]) {
            event.preventDefault();
            keys.add(event.code);
        } else if (event.key === 'Enter' && event.target.tagName !== 'A') {
            if (mode !== 'play' && mode !== 'pause') start();
        } else if (event.key.toLowerCase() === 'p') {
            if (mode === 'play') mode = 'pause';
            else if (mode === 'pause') mode = 'play';
        }
    });
    window.addEventListener('keyup', (event) => keys.delete(event.code));
    window.addEventListener('blur', () => {
        keys.clear();
        if (mode === 'play') mode = 'pause';
    });

    // Pas fixe : même vitesse sur un écran 60 Hz ou 144 Hz.
    let last = 0;
    let owed = 0;
    function loop(now) {
        owed = Math.min(owed + now - (last || now), 100);
        last = now;
        while (owed >= STEP) {
            update();
            owed -= STEP;
        }
        draw();
        requestAnimationFrame(loop);
    }

    canvas.focus();
    requestAnimationFrame(loop);
}());
