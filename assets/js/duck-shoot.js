// ===== Mini-jeu de la page 404, mode adulte : le tir aux canards =====
// Les canards sortent des roseaux et traversent le ciel. Six balles par
// chargeur, R ou clic droit pour recharger. 30 secondes.
//
// Événements cachés :
//   - 10 tirs dans le vide d'affilée : le Gros Canard (3 balles, +10)
//   - 5 canards touchés d'affilée : main chaude (munitions illimitées, ralenti)
//   - 3 tirs dans le soleil : nuit noire, les canards dorés sortent
//   - puis 3 tirs dans la lune : une météorite tombe et rase tout.
//     Le feu prend partout, 10 s plus tard les canards fantômes sortent,
//     puis le Stack (une pile de canards) : 100 tirs pour le faire tomber.
(function () {
    const canvas = document.getElementById('shoot');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('shoot-score');
    const bestEl = document.getElementById('shoot-best');

    const W = 960;
    const H = 400;
    const REEDS = 352;
    const FPS = 60;
    const DURATION = 30 * FPS;
    const AMMO = 6;
    const RELOAD = 45;
    const BEST_KEY = 'duck-shoot-best';
    const SUN = { x: 820, y: 80, r: 30 };
    const MISS_STREAK = 10;
    const HIT_STREAK = 5;
    const SUN_SHOTS = 3;
    const MOON_SHOTS = 3;
    const IMPACT = { x: 480, y: REEDS + 10 };
    const GHOST_TIME = 15 * FPS;
    const STACK_HP = 100;
    const STACK_LOOKS = [
        { body: '#FFC83D', shade: '#F2A900', wing: '#F2A900' },
        { body: '#8FD3D8', shade: '#4FA9B0', wing: '#3E8F96' },
        { body: '#FFA3CC', shade: '#EF6FAA', wing: '#F27DB5' },
    ];

    const YELLOW = { body: '#FFC83D', shade: '#F2A900', wing: '#F2A900' };
    const KINDS = {
        duck: { points: 1, size: 62, speed: 2.2, weight: 70, look: YELLOW },
        teal: {
            points: 2, size: 54, speed: 3.2, weight: 22,
            look: { body: '#8FD3D8', shade: '#4FA9B0', wing: '#3E8F96' },
        },
        gold: {
            points: 5, size: 42, speed: 4.6, weight: 8, glow: true,
            look: { body: '#FFD95A', shade: '#E0A800', wing: '#E8B400' },
        },
        ghost: {
            points: 3, size: 64, speed: 1.8, weight: 0, ghost: true,
            look: { body: '#dff4f5', shade: '#9fd6da', wing: '#bfe6e8' },
        },
        giant: {
            points: 10, size: 190, speed: 1, weight: 0,
            look: { body: '#FFC83D', shade: '#F2A900', wing: '#E39B00' },
        },
    };

    const BODY = new Path2D('M10 56 Q6 38 22 45 Q30 50 42 49 L80 49 Q106 49 106 70 Q106 95 62 95 Q18 95 10 56 Z');
    const SHADE = new Path2D('M20 80 Q40 92 62 92 Q96 92 104 74 Q102 95 62 95 Q30 95 20 80 Z');
    const BEAK = new Path2D('M95 35 Q114 32 117 41 Q109 50 93 46 Z');

    let best = Number(localStorage.getItem(BEST_KEY)) || 0;
    bestEl.textContent = best;

    const aim = { x: W / 2, y: H / 2, on: false };
    const state = {
        mode: 'ready',
        t: 0,
        left: DURATION,
        score: 0,
        shots: 0,
        hits: 0,
        ammo: AMMO,
        reloading: 0,
        ducks: [],
        falling: [],
        feathers: [],
        holes: [],
        popups: [],
        flash: 0,
        nextDuck: 30,
        event: null,
        missStreak: 0,
        hitStreak: 0,
        sunShots: 0,
        moonShots: 0,
        meteor: null,
        boom: 0,
        shake: 0,
        apocalypse: 0,
        smoke: [],
        fires: [],
        embers: [],
        ghostStarted: false,
        ghostLeft: 0,
        ghostsKilled: 0,
        stack: null,
        stackDone: 0,
    };

    function start() {
        window.trackEvent?.('game', 'Tir aux canards');
        state.mode = 'playing';
        state.left = DURATION;
        state.score = 0;
        state.shots = 0;
        state.hits = 0;
        state.ammo = AMMO;
        state.reloading = 0;
        state.ducks = [];
        state.holes = [];
        state.nextDuck = 20;
        state.event = null;
        state.missStreak = 0;
        state.hitStreak = 0;
        state.sunShots = 0;
        state.moonShots = 0;
        state.meteor = null;
        state.boom = 0;
        state.shake = 0;
        state.apocalypse = 0;
        state.smoke = [];
        state.fires = [];
        state.embers = [];
        state.ghostStarted = false;
        state.ghostLeft = 0;
        state.ghostsKilled = 0;
        state.stack = null;
        state.stackDone = 0;
        scoreEl.textContent = '0';
    }

    // ---- Les canards ----
    function pickKind() {
        if (isEvent('night') && Math.random() < 0.45) return 'gold';
        let r = Math.random() * 100;
        const keys = Object.keys(KINDS);
        for (let i = 0; i < keys.length; i++) {
            r -= KINDS[keys[i]].weight;
            if (r <= 0 && KINDS[keys[i]].weight) return keys[i];
        }
        return 'duck';
    }

    function spawn(only) {
        const kind = only || pickKind();
        const k = KINDS[kind];
        const hurry = 1 + (DURATION - state.left) / DURATION * 0.6;
        const dir = Math.random() < 0.5 ? 1 : -1;
        state.ducks.push({
            kind: kind,
            x: 80 + Math.random() * (W - 160),
            y: REEDS + 20,
            vx: dir * k.speed * hurry * (0.7 + Math.random() * 0.5),
            vy: -k.speed * hurry * (0.8 + Math.random() * 0.4),
            age: 0,
            stay: (3 + Math.random() * 2) * FPS,  // après ça, il s'enfuit
            wobble: Math.random() * 6,
        });
    }

    function moveDucks() {
        const slow = isEvent('hot') ? 0.45 : 1;
        state.ducks.forEach(function (d) {
            d.age += 1;
            d.x += d.vx * slow;
            d.y += (d.vy + Math.sin(d.age / 12 + d.wobble) * 0.8) * slow;
            const fleeing = d.age > d.stay;
            if (d.kind === 'giant') {
                d.y = 150 + Math.sin(d.age / 40) * 30;
            } else if (!fleeing) {
                if (d.x < 40 || d.x > W - 40) d.vx = -d.vx;
                if (d.y < 50 && d.vy < 0) d.vy = -d.vy;
                if (d.y > REEDS - 60 && d.vy > 0 && d.age > 40) d.vy = -d.vy;
            } else if (d.vy > -3) {
                d.vy -= 0.15;
            }
        });
        state.ducks = state.ducks.filter(function (d) {
            const m = KINDS[d.kind].size;
            const gone = d.y < -60 || d.x < -m || d.x > W + m;
            if (gone && state.mode === 'playing') {
                let label = 'envolé';
                if (d.kind === 'giant') label = 'le Gros Canard est reparti';
                if (d.kind === 'ghost') label = 'disparu';
                popup(Math.min(Math.max(d.x, 120), W - 120), 40, label, '#9fd6da');
                if (d.kind === 'giant') endEvent();
            }
            return !gone;
        });
    }

    // ---- Le tir ----
    function shoot(x, y) {
        if (state.mode === 'ready') {
            start();
            return;
        }
        if (state.mode === 'over') {
            if (state.t - state.overAt > 40) start();
            return;
        }
        const finale = state.ghostStarted && !state.stackDone;
        if (state.reloading || state.meteor || (state.apocalypse && !finale)) return;
        if (state.ammo === 0) {
            popup(x, y - 18, 'clic. vide.', '#ff8a7a');
            return;
        }
        if (!isEvent('hot')) state.ammo -= 1;
        state.shots += 1;
        state.flash = 4;
        if (state.ammo === 0) state.reloading = RELOAD;

        if (hitStack(x, y)) return;
        for (let i = state.ducks.length - 1; i >= 0; i--) {
            const d = state.ducks[i];
            const r = KINDS[d.kind].size * 0.48;
            if (Math.hypot(x - d.x, y - d.y) < r) {
                hit(i, x, y);
                return;
            }
        }
        if (Math.hypot(x - SUN.x, y - SUN.y) < SUN.r && !isEvent('meteor') && !state.apocalypse) {
            if (isEvent('night')) {
                shootMoon();
            } else {
                shootSun();
            }
            return;
        }
        state.holes.push({ x: x, y: y, life: 90 });
        state.hitStreak = 0;
        state.missStreak += 1;
        if (state.missStreak >= 5) popup(x, y - 18, 'raté x' + state.missStreak, '#9fd6da');
        if (state.missStreak >= MISS_STREAK && !state.event) {
            state.missStreak = 0;
            startEvent('giant');
        }
    }

    function shootMoon() {
        state.moonShots += 1;
        const words = ['hé', 'sérieusement ?', ''];
        popup(SUN.x, SUN.y + 50, words[state.moonShots - 1] || '', '#dfe7e6');
        if (state.moonShots >= MOON_SHOTS) {
            state.moonShots = 0;
            state.event = null;
            startEvent('meteor');
        }
    }

    function shootSun() {
        state.sunShots += 1;
        const words = ['aïe', 'arrête.', ''];
        popup(SUN.x, SUN.y + 50, words[state.sunShots - 1] || '', '#ffc83d');
        if (state.sunShots >= SUN_SHOTS && !state.event) {
            state.sunShots = 0;
            startEvent('night');
        }
    }

    function hit(i, x, y) {
        const target = state.ducks[i];
        feathers(x, y, KINDS[target.kind].look.body);
        state.missStreak = 0;
        if (target.hp > 1) {                    // le Gros Canard encaisse
            target.hp -= 1;
            state.hits += 1;
            popup(x, y - 40, target.hp === 2 ? 'il a rien senti' : 'encore une', '#ffc83d');
            return;
        }
        if (target.kind === 'giant') endEvent();
        state.hitStreak += 1;
        if (state.hitStreak >= 3 && state.hitStreak < HIT_STREAK) {
            popup(target.x, target.y - 52, 'série x' + state.hitStreak, '#9fd6da');
        }
        if (state.hitStreak >= HIT_STREAK && !state.event) {
            state.hitStreak = 0;
            startEvent('hot');
        }
        const d = state.ducks.splice(i, 1)[0];
        const pts = KINDS[d.kind].points;
        state.hits += 1;
        state.score += pts;
        scoreEl.textContent = state.score;
        popup(d.x, d.y - 30, '+' + pts, '#ffc83d');
        if (d.kind === 'ghost') {               // un fantôme se dissipe
            state.ghostsKilled += 1;
            feathers(d.x, d.y, '#dff4f5');
            return;
        }
        d.vy = -3;
        d.spin = 0;
        state.falling.push(d);
    }

    function feathers(x, y, color) {
        for (let n = 0; n < 12; n++) {
            state.feathers.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 5,
                vy: (Math.random() - 0.8) * 4,
                rot: Math.random() * 6,
                life: 70,
                color: color,
            });
        }
    }

    // ---- Événements ----
    const EVENTS = {
        giant: {
            seconds: 12,
            title: '10 tirs dans le vide.',
            subtitle: 'Voilà le Gros Canard. Même toi, tu peux le toucher.',
            label: 'gros canard',
        },
        hot: {
            seconds: 6,
            title: 'Main chaude',
            subtitle: 'Munitions illimitées et canards au ralenti',
            label: 'main chaude',
        },
        meteor: {
            seconds: 60,
            title: 'La lune aussi ?',
            subtitle: 'Très bien.',
            label: 'impact imminent',
        },
        ghosts: {
            seconds: 15,
            title: 'Les canards reviennent.',
            subtitle: 'Pas tout à fait comme avant.',
            label: 'fantômes',
        },
        stack: {
            seconds: 0,
            title: 'Le Stack.',
            subtitle: '100 tirs. Bon courage.',
            label: 'le Stack',
        },
        overflow: {
            seconds: 0,
            title: 'Stack overflow.',
            subtitle: 'Le Stack s\'est effondré.',
            label: '',
        },
        night: {
            seconds: 8,
            title: 'Tu as tiré sur le soleil.',
            subtitle: 'Il est parti. Dans le noir, les canards dorés sortent.',
            label: 'nuit noire',
        },
    };

    function isEvent(type) {
        return state.event !== null && state.event.type === type;
    }

    function startEvent(type) {
        const e = EVENTS[type];
        state.event = {
            type: type,
            from: state.t,
            until: state.t + e.seconds * FPS,
        };
        if (type === 'meteor') {
            state.meteor = { x: W + 220, y: -240, vx: -6.2, vy: 7.8 };
        }
        if (type === 'hot') {
            state.ammo = AMMO;
            state.reloading = 0;
        }
        if (type === 'giant') {
            const dir = Math.random() < 0.5 ? 1 : -1;
            state.ducks.push({
                kind: 'giant',
                x: dir > 0 ? -90 : W + 90,
                y: 150,
                vx: dir * 1.1,
                vy: 0,
                age: 0,
                stay: Infinity,
                wobble: 0,
                hp: 3,
            });
        }
    }

    function endEvent() {
        state.event = null;
    }

    function reload() {
        if (state.mode !== 'playing' || state.reloading || state.ammo === AMMO) return;
        state.reloading = RELOAD;
    }

    function popup(x, y, text, color) {
        state.popups.push({ x: x, y: y, text: text, color: color, life: 50 });
    }

    // ---- Boucle ----
    function update() {
        state.t += 1;
        if (state.flash > 0) state.flash -= 1;
        if (state.mode === 'ready' && state.ducks.length < 3 && state.t % 50 === 0) spawn();
        moveDucks();
        if (state.mode !== 'playing') return;

        if (!state.apocalypse) {                 // le chrono s'arrête après l'impact
            state.left -= 1;
            if (state.left <= 0) {
                endGame();
                return;
            }
        }
        if (state.event && state.t >= state.event.until) endEvent();
        const phase = updateMeteor();
        if (phase === 'wait') return;
        if (state.reloading > 0) {
            state.reloading -= 1;
            if (state.reloading === 0) state.ammo = AMMO;
        }
        if (phase === 'stack') return;
        if (phase === 'ghosts') {
            state.nextDuck -= 1;
            if (state.nextDuck <= 0) {
                spawn('ghost');
                state.nextDuck = 25 + Math.random() * 30;
            }
            return;
        }
        state.nextDuck -= 1;
        if (state.nextDuck <= 0) {
            spawn();
            state.nextDuck = 35 + Math.random() * 45;
        }
    }

    // Après la lune : 'wait' (rien à faire), 'ghosts', 'stack', ou null
    function updateMeteor() {
        if (state.boom > 0) state.boom -= 1;
        if (state.shake > 0) state.shake -= 1;
        const m = state.meteor;
        if (m) {
            m.x += m.vx;
            m.y += m.vy;
            m.vy += 0.08;
            state.smoke.push({ x: m.x, y: m.y, r: 24 + Math.random() * 22, life: 60 });
            if (m.y >= IMPACT.y - 50) impact();
            return 'wait';
        }
        if (!state.apocalypse) return null;
        updateEmbers();
        if (state.t - state.apocalypse < 10 * FPS) return 'wait';
        if (!state.ghostStarted) startGhosts();
        if (state.ghostLeft > 0) {
            state.ghostLeft -= 1;
            if (state.ghostLeft === 0) startStack();
            return 'ghosts';
        }
        if (state.stackDone) {
            if (state.t - state.stackDone > 4 * FPS) endGame();
            return 'wait';
        }
        return 'stack';
    }

    function startGhosts() {
        state.ghostStarted = true;
        state.ghostLeft = GHOST_TIME;
        state.ammo = AMMO;
        state.reloading = 0;
        state.nextDuck = 20;
        state.event = { type: 'ghosts', from: state.t, until: state.t + GHOST_TIME };
    }

    // ---- Le Stack ----
    function startStack() {
        state.ducks.forEach(function (d) {
            d.stay = 0;                          // les derniers fantômes s'en vont
        });
        state.stack = { hp: STACK_HP, from: state.t };
        state.event = { type: 'stack', from: state.t, until: Infinity };
    }

    function stackLevel(i) {
        const age = state.t - state.stack.from;
        const rise = Math.min(1, age / 90);      // il sort du cratère
        const x = IMPACT.x + Math.sin(age / 80) * 280 * rise;
        return {
            x: x + Math.sin(state.t / 25 + i * 0.6) * i * 1.6,
            y: REEDS - 8 - i * 30 + (1 - rise) * 330,
        };
    }

    function stackDuck(i) {
        const p = stackLevel(i);
        return {
            kind: 'duck',
            x: p.x,
            y: p.y,
            vx: i % 2 ? -1 : 1,
            wobble: i,
            still: true,
            size: 56,
            look: STACK_LOOKS[i % STACK_LOOKS.length],
        };
    }

    function hitStack(x, y) {
        const st = state.stack;
        if (!st) return false;
        const n = Math.ceil(st.hp / 10);
        for (let i = n - 1; i >= 0; i--) {
            const p = stackLevel(i);
            if (Math.abs(x - p.x) < 30 && Math.abs(y - p.y) < 22) {
                damageStack(n, x, y);
                return true;
            }
        }
        return false;
    }

    function damageStack(n, x, y) {
        const st = state.stack;
        st.hp -= 1;
        state.hits += 1;
        state.score += 1;
        scoreEl.textContent = state.score;
        feathers(x, y, STACK_LOOKS[(n - 1) % STACK_LOOKS.length].body);
        if (Math.ceil(st.hp / 10) < n) {        // le canard du haut saute
            const d = stackDuck(n - 1);
            d.vx = (Math.random() - 0.5) * 20;
            d.vy = -7;
            d.spin = 0;
            state.falling.push(d);
            popup(d.x, d.y - 30, st.hp + ' / ' + STACK_HP, '#ffc83d');
        }
        if (st.hp <= 0) stackOverflow();
    }

    function stackOverflow() {
        state.stack = null;
        state.stackDone = state.t;
        state.score += 50;
        scoreEl.textContent = state.score;
        popup(IMPACT.x, 160, '+50', '#ffc83d');
        state.shake = 40;
        state.boom = 25;
        state.event = { type: 'overflow', from: state.t, until: Infinity };
    }

    function impact() {
        state.meteor = null;
        state.boom = 80;
        state.shake = 60;
        state.apocalypse = state.t;
        state.event = null;
        let gained = 0;
        state.ducks.forEach(function (d) {
            gained += KINDS[d.kind].points;
            d.burnt = true;
            d.spin = 0;
            d.vx = (d.x - IMPACT.x) / 40;
            d.vy = -6 - Math.random() * 4;
            state.falling.push(d);
        });
        state.hits += state.ducks.length;
        state.ducks = [];
        state.score += gained;
        scoreEl.textContent = state.score;
        if (gained) popup(IMPACT.x, 150, '+' + gained + ' (tous)', '#ffc83d');
        for (let n = 0; n < 70; n++) {
            const x = Math.random() * W;
            state.fires.push({
                x: x,
                y: 300 + Math.random() * 96,
                size: 10 + Math.random() * 18,
                delay: Math.abs(x - IMPACT.x) / 5,
                seed: Math.random() * 10,
            });
        }
        for (let n = 0; n < 40; n++) {
            state.smoke.push({
                x: IMPACT.x + (Math.random() - 0.5) * 300,
                y: IMPACT.y - Math.random() * 120,
                r: 20 + Math.random() * 30,
                life: 120 + Math.random() * 80,
            });
        }
    }

    function endGame() {
        state.mode = 'over';
        state.overAt = state.t;
        state.event = null;
        state.meteor = null;
        state.newBest = state.score > best;
        if (state.newBest) {
            best = state.score;
            bestEl.textContent = best;
            try {
                localStorage.setItem(BEST_KEY, String(best));
            } catch (e) {
                // stockage indisponible
            }
        }
    }

    function verdict(s) {
        if (state.stackDone) return 'Stack overflow. Il ne reste vraiment plus rien.';
        if (state.ghostsKilled) return 'Tu as rasé la mare. Et même ses fantômes.';
        if (state.apocalypse) return 'Tu as rasé la mare. Les canards ne reviendront pas.';
        if (s === 0) return 'Les canards te remercient.';
        if (s < 10) return 'Quelques plumes ont eu peur.';
        if (s < 25) return 'Joli tir.';
        if (s < 40) return 'Chasseuse redoutable.';
        return 'Les canards ont porté plainte.';
    }

    // ---- Dessin ----
    function circle(x, y, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Canard en vol, dans le repère de duck.svg (120 x 100)
    function drawDuck(d, angle) {
        const k = KINDS[d.kind];
        const c = d.burnt ? { body: '#3a3330', shade: '#1c1816', wing: '#2a2421' } : d.look || k.look;
        const s = (d.size || k.size) / 120;
        const base = k.ghost ? 0.4 + 0.3 * Math.sin(state.t / 14 + d.wobble) : 1;
        ctx.save();
        ctx.globalAlpha = base;
        ctx.translate(d.x, d.y);
        ctx.rotate(angle);
        if (d.vx < 0) ctx.scale(-1, 1);
        ctx.scale(s, s);
        ctx.translate(-60, -55);
        if (k.ghost) {
            ctx.shadowColor = 'rgba(160, 230, 235, 0.9)';
            ctx.shadowBlur = 22;
        }
        if (k.glow && !d.burnt) {
            ctx.shadowColor = 'rgba(255, 220, 120, 0.95)';
            ctx.shadowBlur = 18;
        }
        ctx.fillStyle = c.body;
        ctx.fill(BODY);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.55 * base;
        ctx.fillStyle = c.shade;
        ctx.fill(SHADE);
        ctx.globalAlpha = base;
        circle(78, 35, 22, c.body);
        ctx.fillStyle = '#FF7A2F';
        ctx.fill(BEAK);
        if (angle) {
            ctx.strokeStyle = '#1E2B2F';     // touché : yeux en croix
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(80, 25);
            ctx.lineTo(88, 33);
            ctx.moveTo(88, 25);
            ctx.lineTo(80, 33);
            ctx.stroke();
        } else {
            if (k.ghost) {
                circle(84, 29, 5, 'rgba(10, 30, 35, 0.8)');   // orbite vide
            } else {
                circle(84, 29, 3.6, '#1E2B2F');
                circle(85.2, 27.8, 1.2, '#fff');
            }
        }
        // l'aile qui bat
        const flap = angle || d.still ? 0.2 : Math.sin(state.t / 3 + d.wobble) * 0.9;
        ctx.save();
        ctx.translate(58, 60);
        ctx.rotate(-0.4 + flap);
        ctx.fillStyle = c.wing;
        ctx.beginPath();
        ctx.ellipse(-4, -18, 13, 26, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        ctx.restore();
    }

    function drawScene() {
        const night = isEvent('night') || isEvent('meteor');
        const burning = state.apocalypse > 0;
        const sky = ctx.createLinearGradient(0, 0, 0, H);
        if (burning) {
            sky.addColorStop(0, '#1a0703');
            sky.addColorStop(1, '#6b2a0c');
        } else {
            sky.addColorStop(0, night ? '#02080a' : '#0a2a2e');
            sky.addColorStop(1, night ? '#0a2226' : '#1d5a5c');
        }
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H);

        if (night) {
            ctx.fillStyle = 'rgba(250, 248, 243, 0.7)';
            for (let i = 0; i < 40; i++) {
                const twinkle = (state.t / 20 + i) % 7 < 1 ? 0 : 1.5;
                ctx.fillRect((i * 211) % W, (i * 73) % 230, twinkle, twinkle);
            }
            drawMoon();
        } else if (!burning) {
            const hurt = Math.min(state.sunShots, SUN_SHOTS);
            const jitter = hurt ? Math.sin(state.t) * hurt : 0;
            circle(SUN.x + jitter, SUN.y, 34, 'rgba(255, 200, 61, ' + (0.18 - hurt * 0.04) + ')');
            circle(SUN.x + jitter, SUN.y, 22, 'rgba(255, 200, 61, ' + (0.35 - hurt * 0.08) + ')');
        }

        ctx.fillStyle = burning ? '#2e1209' : '#0d3a3d';   // collines
        ctx.beginPath();
        ctx.moveTo(0, 300);
        ctx.quadraticCurveTo(180, 230, 380, 290);
        ctx.quadraticCurveTo(600, 240, 760, 285);
        ctx.quadraticCurveTo(880, 260, W, 280);
        ctx.lineTo(W, H);
        ctx.lineTo(0, H);
        ctx.fill();
    }

    function drawMoon() {
        const hurt = state.moonShots;
        const jitter = hurt ? Math.sin(state.t * 1.3) * hurt : 0;
        const x = SUN.x + jitter;
        circle(x, SUN.y, 32, 'rgba(223, 231, 230, 0.08)');
        circle(x, SUN.y, 22, '#dfe7e6');
        circle(x - 7, SUN.y - 5, 4, '#bfcac9');
        circle(x + 6, SUN.y + 6, 5, '#bfcac9');
        circle(x + 8, SUN.y - 8, 2.5, '#bfcac9');
        if (hurt) {                                  // fissures
            ctx.strokeStyle = '#7d8b8a';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(x - 12, SUN.y - 14);
            ctx.lineTo(x - 2, SUN.y);
            ctx.lineTo(x - 8, SUN.y + 12);
            if (hurt > 1) {
                ctx.moveTo(x - 2, SUN.y);
                ctx.lineTo(x + 14, SUN.y + 4);
            }
            ctx.stroke();
        }
    }

    function flameShape(x, y, w, h, sway) {
        ctx.beginPath();
        ctx.moveTo(x - w, y);
        ctx.quadraticCurveTo(x - w, y - h * 0.5, x + sway, y - h);
        ctx.quadraticCurveTo(x + w, y - h * 0.5, x + w, y);
        ctx.closePath();
        ctx.fill();
    }

    function drawFires() {
        const age = state.t - state.apocalypse;
        state.fires.forEach(function (f) {
            if (age < f.delay) return;
            const grow = Math.min(1, (age - f.delay) / 30);
            const flick = 1 + Math.sin(state.t / 4 + f.seed) * 0.15 + Math.sin(state.t / 7 + f.seed * 3) * 0.1;
            const w = f.size * grow;
            const h = f.size * 2.4 * flick * grow;
            const sway = Math.sin(state.t / 6 + f.seed) * w * 0.4;
            ctx.fillStyle = 'rgba(255, 80, 20, 0.85)';
            flameShape(f.x, f.y, w, h, sway);
            ctx.fillStyle = 'rgba(255, 170, 40, 0.9)';
            flameShape(f.x, f.y, w * 0.6, h * 0.65, sway * 0.7);
            ctx.fillStyle = 'rgba(255, 238, 170, 0.9)';
            flameShape(f.x, f.y, w * 0.28, h * 0.35, sway * 0.4);
        });
        state.embers.forEach(function (e) {
            ctx.globalAlpha = Math.min(1, e.life / 40);
            ctx.fillStyle = e.life % 10 < 5 ? '#ffb347' : '#ff6a1a';
            ctx.fillRect(e.x, e.y, 2.5, 2.5);
        });
        ctx.globalAlpha = 1;
    }

    function updateEmbers() {
        const age = state.t - state.apocalypse;
        for (let n = 0; n < 3 && state.fires.length; n++) {
            const f = state.fires[Math.floor(Math.random() * state.fires.length)];
            if (age < f.delay) continue;
            state.embers.push({
                x: f.x,
                y: f.y - f.size * 2,
                vx: (Math.random() - 0.5) * 1.2,
                vy: -1 - Math.random() * 1.8,
                life: 60 + Math.random() * 50,
            });
        }
        state.embers = state.embers.filter(function (e) {
            e.life -= 1;
            e.x += e.vx + Math.sin((state.t + e.life) / 10) * 0.4;
            e.y += e.vy;
            return e.life > 0;
        });
    }

    function drawStack() {
        const st = state.stack;
        if (!st) return;
        const n = Math.ceil(st.hp / 10);
        for (let i = 0; i < n; i++) {
            drawDuck(stackDuck(i), 0);
        }
    }

    function drawStackBar() {
        const st = state.stack;
        if (!st) return;
        const w = 320;
        const x = W / 2 - w / 2;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(x, 40, w, 10);
        ctx.fillStyle = '#ffc83d';
        ctx.fillRect(x, 40, w * st.hp / STACK_HP, 10);
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STACK  ' + st.hp + ' / ' + STACK_HP, W / 2, 32);
    }

    function drawMeteor() {
        state.smoke = state.smoke.filter(function (p) {
            p.life -= 1;
            p.r += 0.4;
            p.y -= 0.3;
            ctx.globalAlpha = Math.min(0.5, p.life / 120);
            circle(p.x, p.y, p.r, state.apocalypse ? '#2b1d17' : '#4a3a33');
            ctx.globalAlpha = 1;
            return p.life > 0;
        });
        const m = state.meteor;
        if (m) {
            for (let i = 6; i > 0; i--) {                // traînée de feu
                ctx.globalAlpha = 0.12 * (7 - i);
                circle(m.x - m.vx * i * 3.4, m.y - m.vy * i * 3.4, 68 - i * 4,
                       i > 3 ? '#ff6a1a' : '#ffc83d');
            }
            ctx.globalAlpha = 1;
            circle(m.x, m.y, 66, '#ff8a3d');
            circle(m.x, m.y, 50, '#3d2b22');
            circle(m.x - 15, m.y - 12, 11, '#2a1d17');
            circle(m.x + 17, m.y + 13, 9, '#2a1d17');
            circle(m.x + 14, m.y - 18, 6, '#2a1d17');
        }
        if (state.apocalypse) {
            const age = state.t - state.apocalypse;
            ctx.strokeStyle = 'rgba(255, 200, 120, ' + Math.max(0, 1 - age / 50) + ')';
            ctx.lineWidth = 8;                             // onde de choc
            ctx.beginPath();
            ctx.ellipse(IMPACT.x, IMPACT.y, age * 14, age * 4, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.fillStyle = '#120806';                     // cratère
            ctx.beginPath();
            ctx.ellipse(IMPACT.x, IMPACT.y + 18, 200, 30, 0, 0, Math.PI * 2);
            ctx.fill();
            drawFires();
        }
    }

    function drawReeds() {
        ctx.fillStyle = state.apocalypse ? '#2a120a' : '#0f5257';
        ctx.fillRect(0, REEDS + 18, W, H);
        ctx.strokeStyle = state.apocalypse ? '#140806' : '#082f33';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        for (let x = 4; x < W; x += 11) {
            const sway = Math.sin(state.t / 40 + x / 50) * 4;
            const h = 30 + ((x * 37) % 28);
            ctx.beginPath();
            ctx.moveTo(x, H);
            ctx.quadraticCurveTo(x, REEDS + 10, x + sway, REEDS + 30 - h);
            ctx.stroke();
        }
    }

    function drawHud() {
        // cartouches
        for (let i = 0; i < AMMO; i++) {
            const x = W - 26 - i * 16;
            ctx.fillStyle = i < state.ammo ? '#ffc83d' : 'rgba(250, 248, 243, 0.18)';
            ctx.fillRect(x, H - 38, 8, 22);
            ctx.fillStyle = i < state.ammo ? '#c9561f' : 'rgba(250, 248, 243, 0.1)';
            ctx.fillRect(x, H - 22, 8, 6);
        }
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        if (isEvent('hot')) {
            ctx.fillStyle = '#ffc83d';
            ctx.fillText('∞', W - 120, H - 22);
        } else if (state.reloading) {
            ctx.fillStyle = '#ffc83d';
            ctx.fillText('rechargement…', W - 120, H - 22);
        } else if (state.ammo === 0) {
            ctx.fillStyle = '#ff8a7a';
            ctx.fillText('R pour recharger', W - 120, H - 22);
        }
        ctx.fillStyle = state.left < 5 * FPS ? '#ff8a7a' : 'rgba(250, 248, 243, 0.75)';
        ctx.font = '600 15px "JetBrains Mono", monospace';
        if (!state.stack && !state.stackDone) {
            ctx.fillText(Math.ceil((state.ghostLeft || state.left) / FPS) + ' s', W - 16, 30);
        }
    }

    function drawCrosshair() {
        if (!aim.on) return;
        const r = state.flash ? 16 : 13;
        ctx.strokeStyle = state.reloading ? 'rgba(250, 248, 243, 0.4)' : '#ffc83d';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(aim.x, aim.y, r, 0, Math.PI * 2);
        ctx.moveTo(aim.x - r - 7, aim.y);
        ctx.lineTo(aim.x - 4, aim.y);
        ctx.moveTo(aim.x + 4, aim.y);
        ctx.lineTo(aim.x + r + 7, aim.y);
        ctx.moveTo(aim.x, aim.y - r - 7);
        ctx.lineTo(aim.x, aim.y - 4);
        ctx.moveTo(aim.x, aim.y + 4);
        ctx.lineTo(aim.x, aim.y + r + 7);
        ctx.stroke();
    }

    function text(str, y, size, color) {
        ctx.fillStyle = color;
        ctx.font = '600 ' + size + 'px "Space Grotesk", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(str, W / 2, y);
    }

    function drawEventBanner() {
        const e = state.event;
        if (!e) return;
        const info = EVENTS[e.type];
        const age = state.t - e.from;
        if (age < 3 * FPS) {
            const pop = Math.min(1, age / 12);
            ctx.save();
            ctx.translate(W / 2, 80);
            ctx.scale(pop, pop);
            ctx.translate(-W / 2, -80);
            text(info.title, 76, 30, '#ffc83d');
            text(info.subtitle, 108, 17, 'rgba(250, 248, 243, 0.85)');
            ctx.restore();
        }
        ctx.fillStyle = '#ffc83d';
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        const left = e.type === 'meteor' || e.until === Infinity
            ? '' : ' ' + Math.ceil((e.until - state.t) / FPS) + ' s';
        ctx.fillText(info.label + left, 16, 30);
    }

    // Un grand « 404 » très pâle en fond, seulement quand le jeu est agrandi
    function drawBig404() {
        if (!canvas.closest('.is-big')) return;
        ctx.save();
        ctx.fillStyle = 'rgba(250, 248, 243, 0.035)';
        ctx.font = '700 300px "Space Grotesk", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('404', W / 2, H / 2 + 10);
        ctx.restore();
    }

    function draw() {
        ctx.save();
        if (state.shake) {
            const a = state.shake / 3;
            ctx.translate((Math.random() - 0.5) * a, (Math.random() - 0.5) * a);
        }
        drawScene();
        drawBig404();

        state.holes = state.holes.filter(function (h) {
            h.life -= 1;
            ctx.globalAlpha = Math.min(1, h.life / 30);
            circle(h.x, h.y, 3, '#061b1d');
            ctx.globalAlpha = 1;
            return h.life > 0;
        });

        state.ducks.forEach(function (d) {
            drawDuck(d, 0);
        });
        drawStack();

        state.falling = state.falling.filter(function (d) {
            d.vy += 0.35;
            d.y += d.vy;
            d.x += d.vx * 0.2;
            d.spin += 0.18;
            drawDuck(d, d.spin);
            return d.y < H + 60;
        });

        drawReeds();
        drawMeteor();

        state.feathers = state.feathers.filter(function (f) {
            f.life -= 1;
            f.vy += 0.06;
            f.vx *= 0.97;
            f.x += f.vx;
            f.y += f.vy;
            f.rot += 0.1;
            ctx.save();
            ctx.globalAlpha = Math.min(1, f.life / 30);
            ctx.translate(f.x, f.y);
            ctx.rotate(f.rot);
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, 5, 2, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            return f.life > 0;
        });

        state.popups = state.popups.filter(function (p) {
            p.life -= 1;
            p.y -= 0.6;
            ctx.globalAlpha = Math.min(1, p.life / 20);
            ctx.fillStyle = p.color;
            ctx.font = '600 15px "JetBrains Mono", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(p.text, p.x, p.y);
            ctx.globalAlpha = 1;
            return p.life > 0;
        });

        if (state.flash) {
            ctx.fillStyle = 'rgba(255, 240, 200, ' + state.flash * 0.03 + ')';
            ctx.fillRect(0, 0, W, H);
        }
        if (state.boom) {
            ctx.fillStyle = 'rgba(255, 245, 225, ' + Math.min(1, state.boom / 40) + ')';
            ctx.fillRect(-20, -20, W + 40, H + 40);
        }
        ctx.restore();

        if (state.mode === 'playing' && state.apocalypse && !state.ghostStarted) {
            if (state.t - state.apocalypse > 70) {
                text('Il n\'y a plus rien.', 90, 34, '#ffc83d');
                text('Bravo.', 124, 18, 'rgba(250, 248, 243, 0.85)');
            }
        } else if (state.mode === 'playing') {
            drawHud();
            drawEventBanner();
            drawStackBar();
        } else if (state.mode === 'ready') {
            text('Tir aux canards', 80, 32, '#ffc83d');
            text('Clique pour commencer · 30 secondes', 114, 17, 'rgba(250, 248, 243, 0.75)');
        } else {
            const acc = state.shots ? Math.round(state.hits / state.shots * 100) : 0;
            text(verdict(state.score), 76, 26, '#ffc83d');
            text(state.score + ' point' + (state.score > 1 ? 's' : '') + '  ·  précision ' + acc + ' %'
                 + (state.newBest ? '  ·  nouveau record !' : ''),
                 108, 17, 'rgba(250, 248, 243, 0.85)');
            text('Clique pour rejouer', 134, 14, 'rgba(250, 248, 243, 0.6)');
        }

        drawCrosshair();
    }

    function loop() {
        if (!canvas.closest('[hidden]')) {     // en pause quand le mode est caché
            update();
            draw();
        }
        requestAnimationFrame(loop);
    }

    // ---- Entrées ----
    function toCanvas(e) {
        const r = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - r.left) * W / r.width,
            y: (e.clientY - r.top) * H / r.height,
        };
    }

    canvas.addEventListener('pointermove', function (e) {
        const p = toCanvas(e);
        aim.x = p.x;
        aim.y = p.y;
        aim.on = true;
    });
    canvas.addEventListener('pointerleave', function () {
        aim.on = false;
    });
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        const p = toCanvas(e);
        aim.x = p.x;
        aim.y = p.y;
        aim.on = true;
        if (e.button === 2) {
            reload();
            return;
        }
        shoot(p.x, p.y);
    });
    canvas.addEventListener('contextmenu', function (e) {
        e.preventDefault();
    });
    document.addEventListener('keydown', function (e) {
        if ((e.key === 'r' || e.key === 'R') && !canvas.closest('[hidden]')) reload();
    });

    // Netteté sur écrans haute densité
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    loop();
})();
