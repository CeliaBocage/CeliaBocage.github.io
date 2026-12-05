// ===== Mini-jeu de la page 404 : la pêche aux canards =====
// Des canetons défilent sur trois files. On clique pour lancer l'hameçon.
// Chaque espèce rapporte des points, les bottes en font perdre. 30 secondes.
//
// Événements cachés :
//   - 10 coups d'hameçon dans l'eau d'affilée : pluie de canards
//   - 15 bottes pêchées d'affilée : les bottes de sept lieues
(function () {
    const canvas = document.getElementById('pond');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const scoreEl = document.getElementById('score');
    const bestEl = document.getElementById('best');

    const W = 960;
    const H = 400;
    const LANES = [
        { y: 200, dir: 1 },
        { y: 288, dir: -1 },
        { y: 372, dir: 1 },
    ];
    const FPS = 60;
    const DURATION = 30 * FPS;
    const BEST_KEY = 'duck-fishing-best';
    const MISS_STREAK = 10;
    const BOOT_STREAK = 15;

    // ---- Les espèces ----
    // body / shade / wing / beak : couleurs, extra : accessoire dessiné en plus
    const YELLOW = { body: '#FFC83D', shade: '#F2A900', wing: '#F2A900', beak: '#FF7A2F' };
    const KINDS = {
        duck: { name: '+1', points: 1, size: 56, speed: 1.6, weight: 30, look: YELLOW },
        pink: {
            name: '+1', points: 1, size: 56, speed: 1.6, weight: 9,
            look: { body: '#FFA3CC', shade: '#EF6FAA', wing: '#F27DB5', beak: '#FF7A2F' },
        },
        teal: {
            name: '+1', points: 1, size: 56, speed: 1.6, weight: 9,
            look: { body: '#8FD3D8', shade: '#4FA9B0', wing: '#5DB4BB', beak: '#FF7A2F' },
        },
        // une maman suivie de trois petits (pseudo-espèce, voir swim)
        family: { weight: 8 },
        baby: { name: '+2 bébé', points: 2, size: 30, speed: 1.6, weight: 0, look: YELLOW },
        sleepy: { name: '+2 il dormait', points: 2, size: 56, speed: 0.9, weight: 7, look: YELLOW, extra: 'sleep' },
        dabbler: { name: '+3 tête sous l\'eau', points: 3, size: 56, speed: 1.3, weight: 7, look: YELLOW, extra: 'dabble' },
        gold: {
            name: '+5 caneton doré', points: 5, size: 40, speed: 3.4, weight: 3, extra: 'glow',
            look: { body: '#FFD95A', shade: '#E0A800', wing: '#E8B400', beak: '#FF9A3D' },
        },
        boot: { name: '-3 une botte', points: -3, size: 44, speed: 1.6, weight: 16 },
        bigboot: { name: '+20 LA BOTTE D\'OR', points: 20, size: 110, speed: 1.1, weight: 0 },
    };

    // Le canard de duck.svg, découpé pour pouvoir le recolorer
    const BODY = new Path2D('M10 56 Q6 38 22 45 Q30 50 42 49 L80 49 Q106 49 106 70 Q106 95 62 95 Q18 95 10 56 Z');
    const SHADE = new Path2D('M20 80 Q40 92 62 92 Q96 92 104 74 Q102 95 62 95 Q30 95 20 80 Z');
    const WING = new Path2D('M40 63 Q57 54 72 65 Q62 81 43 74 Z');
    const BEAK = new Path2D('M95 35 Q114 32 117 41 Q109 50 93 46 Z');
    const BEAK_LOW = new Path2D('M95 41 Q107 42 117 41 Q109 50 93 46 Z');

    const MISSES = ['plouf', 'raté', 'rien', 'coin ?', '404', 'splash'];

    let best = Number(localStorage.getItem(BEST_KEY)) || 0;
    bestEl.textContent = best;

    // Les séries survivent d'une partie à l'autre : 15 bottes, c'est long
    let missStreak = 0;
    let bootStreak = 0;

    const state = {
        mode: 'ready',
        t: 0,
        left: DURATION,
        score: 0,
        items: [],
        caught: [],
        popups: [],
        hook: null,
        event: null,
        nextSpawn: [0, 25, 50],
    };

    function start() {
        window.trackEvent?.('game', 'Pêche aux canards');
        state.mode = 'playing';
        state.left = DURATION;
        state.score = 0;
        state.hook = null;
        state.event = null;
        scoreEl.textContent = '0';
    }

    // ---- Apparitions ----
    function pickKind() {
        const boots = state.event && state.event.type === 'boots';
        let total = 0;
        const weights = Object.keys(KINDS).map(function (k) {
            let w = KINDS[k].weight;
            if (boots && k === 'boot') w *= 6;
            total += w;
            return [k, w];
        });
        let r = Math.random() * total;
        for (let i = 0; i < weights.length; i++) {
            r -= weights[i][1];
            if (r <= 0) return weights[i][0];
        }
        return 'duck';
    }

    function addItem(kind, lane, x, drop, speed) {
        state.items.push({
            kind: kind,
            lane: lane,
            x: x,
            drop: drop || 0,
            vy: 0,
            speed: speed || KINDS[kind].speed * (0.85 + Math.random() * 0.3),
            bob: Math.random() * 6,
        });
    }

    function spawnFamily(lane) {
        const start = lane.dir > 0 ? -40 : W + 40;
        addItem('duck', lane, start, 0, 1.5);
        for (let i = 0; i < 3; i++) {
            addItem('baby', lane, start - lane.dir * (52 + i * 34), 0, 1.5);
        }
    }

    function hurry() {
        return state.mode === 'playing' ? 1 + (DURATION - state.left) / DURATION : 1;
    }

    function swim() {
        const h = hurry();
        LANES.forEach(function (lane, i) {
            state.nextSpawn[i] -= 1;
            if (state.nextSpawn[i] > 0) return;
            const kind = pickKind();
            if (kind === 'family') {
                spawnFamily(lane);
            } else {
                const s = KINDS[kind].size;
                addItem(kind, lane, lane.dir > 0 ? -s : W + s);
            }
            state.nextSpawn[i] = (60 + Math.random() * 60) / h;
        });
        state.items.forEach(function (it) {
            if (it.drop < 0) {
                it.vy += 0.35;
                it.drop = Math.min(0, it.drop + it.vy);
                if (it.drop === 0) popup(it.x, it.lane.y, 'splash', '#9fd6da');
                return;
            }
            it.x += it.speed * h * it.lane.dir;
        });
        state.items = state.items.filter(function (it) {
            return it.x > -140 && it.x < W + 140;
        });
    }

    // ---- Événements ----
    function startEvent(type) {
        if (type === 'rain') {
            state.event = {
                type: 'rain', until: state.t + 6 * FPS, from: state.t,
                title: 'La mare a pitié de toi',
                subtitle: 'Pluie de canards !',
            };
        } else {
            state.event = {
                type: 'boots', until: state.t + 10 * FPS, from: state.t,
                title: '15 bottes d\'affilée. Pourquoi ?',
                subtitle: 'Bottes de sept lieues : chaque botte vaut +3',
            };
            addItem('bigboot', LANES[1], W + 120);
        }
    }

    function updateEvent() {
        const e = state.event;
        if (!e) return;
        if (state.t >= e.until) {
            state.event = null;
            return;
        }
        if (e.type === 'rain' && state.t % 7 === 0) {
            const lane = LANES[Math.floor(Math.random() * LANES.length)];
            const kinds = ['duck', 'duck', 'pink', 'teal', 'baby', 'gold'];
            const kind = kinds[Math.floor(Math.random() * kinds.length)];
            addItem(kind, lane, 40 + Math.random() * (W - 80), -lane.y - 40);
        }
    }

    function pointsOf(kind) {
        if (kind === 'boot' && state.event && state.event.type === 'boots') return 3;
        return KINDS[kind].points;
    }

    // ---- Hameçon ----
    function cast(x, y) {
        if (state.mode === 'ready') {
            start();
            return;
        }
        if (state.mode === 'over') {
            if (state.t - state.overAt > 40) start();
            return;
        }
        if (state.hook) return;
        state.hook = { x: x, y: y, depth: 0, phase: 'down' };
    }

    function itemBox(it) {
        const s = KINDS[it.kind].size;
        let h = s * 0.84;
        if (it.kind === 'boot' || it.kind === 'bigboot') h = s;
        if (it.kind === 'dabbler') h = s * 0.55;
        const y = it.lane.y - h + 10 + it.drop + Math.sin(state.t / 14 + it.bob) * 2;
        return { x: it.x - s / 2, y: y, w: s, h: h };
    }

    function tryCatch() {
        const hk = state.hook;
        let index = -1;
        for (let i = state.items.length - 1; i >= 0; i--) {
            const b = itemBox(state.items[i]);
            if (hk.x > b.x - 6 && hk.x < b.x + b.w + 6
                && hk.y > b.y - 10 && hk.y < b.y + b.h + 12) {
                index = i;
                break;
            }
        }
        if (index < 0) {
            miss(hk);
            return;
        }
        missStreak = 0;
        const it = state.items.splice(index, 1)[0];
        const b = itemBox(it);
        const pts = pointsOf(it.kind);
        state.score = Math.max(0, state.score + pts);
        scoreEl.textContent = state.score;
        const label = it.kind === 'boot' && pts > 0 ? '+3 botte magique' : KINDS[it.kind].name;
        popup(hk.x, b.y, label, pts > 0 ? '#ffc83d' : '#ff8a7a');
        state.caught.push({ kind: it.kind, x: b.x + b.w / 2, y: b.y, vy: -7, spin: 0 });
        countBoot(it.kind, b.y);
    }

    function miss(hk) {
        missStreak += 1;
        const word = MISSES[Math.floor(Math.random() * MISSES.length)];
        const tease = missStreak >= 5 ? ' x' + missStreak : '';
        popup(hk.x, hk.y, word + tease, '#9fd6da');
        if (missStreak >= MISS_STREAK && !state.event) {
            missStreak = 0;
            startEvent('rain');
        }
    }

    function countBoot(kind, y) {
        if (state.event && state.event.type === 'boots') return;
        if (kind !== 'boot') {
            bootStreak = 0;
            return;
        }
        bootStreak += 1;
        if (bootStreak >= 5 && bootStreak < BOOT_STREAK) {
            popup(W / 2, y - 24, bootStreak + ' bottes d\'affilée…', '#c9a27e');
        }
        if (bootStreak >= BOOT_STREAK && !state.event) {
            bootStreak = 0;
            startEvent('boots');
        }
    }

    function popup(x, y, text, color) {
        state.popups.push({ x: x, y: y, text: text, color: color, life: 55 });
    }

    // ---- Boucle ----
    function update() {
        state.t += 1;
        swim();
        if (state.mode !== 'playing') return;

        state.left -= 1;
        if (state.left <= 0) {
            endGame();
            return;
        }
        updateEvent();

        const hk = state.hook;
        if (hk) {
            if (hk.phase === 'down') {
                hk.depth += 0.16;
                if (hk.depth >= 1) {
                    hk.depth = 1;
                    hk.phase = 'up';
                    tryCatch();
                }
            } else {
                hk.depth -= 0.12;
                if (hk.depth <= 0) state.hook = null;
            }
        }
    }

    function endGame() {
        state.mode = 'over';
        state.overAt = state.t;
        state.hook = null;
        state.event = null;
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
        if (s === 0) return 'Zéro canard. La page et toi, même combat.';
        if (s < 10) return 'Pêche modeste. Les canards rigolent.';
        if (s < 25) return 'Pas mal. Un stand de fête foraine t\'attend.';
        if (s < 45) return 'Pêcheuse de canards confirmée.';
        return 'Légende de la mare. Les canards te craignent.';
    }

    // ---- Dessin des canards ----
    function circle(x, y, r, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    // Dessin dans le repère de duck.svg (120 x 100)
    function drawDuck(kind, size) {
        const k = KINDS[kind];
        const c = k.look;
        const s = size / 120;
        ctx.scale(s, s);
        ctx.translate(-60, -55);
        if (k.extra === 'glow') {
            ctx.shadowColor = 'rgba(255, 220, 120, 0.95)';
            ctx.shadowBlur = 18;
        }
        ctx.fillStyle = c.body;
        ctx.fill(BODY);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = c.shade;
        ctx.fill(SHADE);
        ctx.globalAlpha = 1;
        ctx.fillStyle = c.wing;
        ctx.fill(WING);
        circle(78, 35, 22, c.body);
        ctx.fillStyle = c.beak;
        ctx.fill(BEAK);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
        ctx.fill(BEAK_LOW);
        if (k.extra === 'sleep') {
            ctx.strokeStyle = '#1E2B2F';          // oeil fermé
            ctx.lineWidth = 2.5;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(84, 28, 4, 0.2, Math.PI - 0.2);
            ctx.stroke();
        } else {
            circle(84, 29, 3.6, '#1E2B2F');
            circle(85.2, 27.8, 1.2, '#fff');
        }
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = '#FF8FA3';
        ctx.beginPath();
        ctx.ellipse(88, 40, 4, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    // Canard qui barbote : la tête sous l'eau, le croupion et les pattes en l'air
    function drawDabbler(size) {
        const kick = Math.sin(state.t / 5) * 0.25;
        ctx.save();
        ctx.rotate(1.75);
        drawDuck('dabbler', size);
        ctx.restore();
        ctx.fillStyle = '#FF7A2F';
        [[-10, -0.5], [4, 0.4]].forEach(function (f, i) {
            ctx.save();
            ctx.translate(f[0] * size / 56, -size * 0.42);
            ctx.rotate(f[1] + (i ? kick : -kick));
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(-5, -11);
            ctx.lineTo(5, -11);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }

    function drawBoot(size, gold) {
        const w = size;
        const h = size;
        ctx.fillStyle = gold ? '#FFC83D' : '#5B4636';
        ctx.beginPath();
        ctx.moveTo(-w / 2 + 6, -h / 2);
        ctx.lineTo(w * 0.1, -h / 2);
        ctx.lineTo(w * 0.1, h / 2 - h * 0.35);
        ctx.quadraticCurveTo(w / 2, h / 2 - h * 0.3, w / 2, h / 2);
        ctx.lineTo(-w / 2 + 6, h / 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = gold ? '#E09A00' : '#3D2F25';
        ctx.fillRect(-w / 2 + 4, -h / 2 - 3, w * 0.35, 5);
        ctx.fillRect(-w / 2 + 6, h / 2 - 4, w - 6, 4);
        if (gold) {
            ctx.fillStyle = '#FFF3C4';
            ctx.fillRect(-w / 2 + 12, -h / 2 + 8, 4, h * 0.5);
        }
    }

    function drawItem(kind, box, dir, angle, waterY) {
        ctx.save();
        if (kind === 'dabbler' && waterY !== undefined) {
            ctx.beginPath();
            ctx.rect(box.x - 40, box.y - 40, box.w + 80, waterY - box.y + 42);
            ctx.clip();
            ctx.translate(box.x + box.w / 2, waterY + 4);
        } else {
            ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
        }
        ctx.rotate(angle);
        if (dir < 0) ctx.scale(-1, 1);
        if (kind === 'boot' || kind === 'bigboot') {
            drawBoot(KINDS[kind].size, kind === 'bigboot');
        } else if (kind === 'dabbler' && waterY !== undefined) {
            drawDabbler(KINDS[kind].size);
        } else {
            drawDuck(kind, KINDS[kind].size);
        }
        ctx.restore();
        if (kind === 'sleepy' && waterY !== undefined) drawSnore(box, dir);
    }

    function drawSnore(box, dir) {
        ctx.fillStyle = 'rgba(250, 248, 243, 0.6)';
        ctx.textAlign = 'center';
        for (let i = 0; i < 2; i++) {
            const p = ((state.t / 70) + i / 2) % 1;
            ctx.globalAlpha = 1 - p;
            ctx.font = '600 ' + (10 + p * 6) + 'px "JetBrains Mono", monospace';
            ctx.fillText('z', box.x + box.w / 2 + dir * (14 + p * 10), box.y - p * 22);
        }
        ctx.globalAlpha = 1;
    }

    // ---- Dessin de la scène ----
    function drawWater(y, color, phase) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 8) {
            ctx.lineTo(x, y + Math.sin((x + phase) / 30) * 3);
        }
        ctx.lineTo(W, H);
        ctx.fill();
    }

    function drawHook() {
        const hk = state.hook;
        if (!hk) return;
        const y = hk.depth * hk.y;
        ctx.strokeStyle = 'rgba(250, 248, 243, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(hk.x, 0);
        ctx.lineTo(hk.x, y);
        ctx.stroke();
        ctx.strokeStyle = '#ffc83d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(hk.x - 5, y, 5, 0, Math.PI);
        ctx.stroke();
    }

    function text(str, y, size, color) {
        ctx.fillStyle = color;
        ctx.font = '600 ' + size + 'px "Space Grotesk", Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(str, W / 2, y);
    }

    function drawBunting() {
        const colors = ['#ffc83d', '#6fc1c7', '#ff8fa3', '#faf8f3'];
        for (let x = 6, i = 0; x < W; x += 26, i++) {
            ctx.globalAlpha = 0.28;
            ctx.fillStyle = colors[i % colors.length];
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + 14, 0);
            ctx.lineTo(x + 7, 13);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    function drawEventBanner() {
        const e = state.event;
        if (!e) return;
        const age = state.t - e.from;
        const left = Math.ceil((e.until - state.t) / FPS);
        if (age < 3 * FPS) {
            const pop = Math.min(1, age / 12);
            ctx.save();
            ctx.translate(W / 2, 66);
            ctx.scale(pop, pop);
            ctx.translate(-W / 2, -66);
            text(e.title, 62, 30, '#ffc83d');
            text(e.subtitle, 94, 17, 'rgba(250, 248, 243, 0.85)');
            ctx.restore();
        }
        ctx.fillStyle = '#ffc83d';
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText((e.type === 'rain' ? 'pluie de canards ' : 'bottes magiques ') + left + ' s', 16, 40);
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
        ctx.clearRect(0, 0, W, H);
        drawBig404();
        if (state.event && state.event.type === 'boots') {
            ctx.fillStyle = 'rgba(255, 200, 61, 0.05)';
            ctx.fillRect(0, 0, W, H);
        }
        drawBunting();

        const waters = ['rgba(22, 112, 122, 0.35)', 'rgba(22, 112, 122, 0.6)', '#0f5257'];
        LANES.forEach(function (lane, i) {
            drawWater(lane.y, waters[i], state.t * lane.dir * 1.5);
            state.items.forEach(function (it) {
                if (it.lane === lane) drawItem(it.kind, itemBox(it), it.lane.dir, 0, lane.y + it.drop);
            });
        });
        drawWater(H - 12, '#0b3b40', -state.t);

        state.caught = state.caught.filter(function (c) {
            c.vy += 0.4;
            c.y += c.vy;
            c.spin += 0.2;
            const s = KINDS[c.kind].size;
            drawItem(c.kind, { x: c.x - s / 2, y: c.y, w: s, h: s }, 1, c.spin);
            return c.y < H + 120;
        });

        drawHook();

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

        if (state.mode === 'playing') {
            ctx.fillStyle = state.left < 5 * FPS ? '#ff8a7a' : 'rgba(250, 248, 243, 0.7)';
            ctx.font = '600 15px "JetBrains Mono", monospace';
            ctx.textAlign = 'right';
            ctx.fillText(Math.ceil(state.left / FPS) + ' s', W - 16, 40);
            drawEventBanner();
        } else if (state.mode === 'ready') {
            text('La pêche aux canards', 70, 32, '#ffc83d');
            text('Clique pour commencer · 30 secondes', 104, 17, 'rgba(250, 248, 243, 0.7)');
        } else {
            text(verdict(state.score), 66, 26, '#ffc83d');
            text(state.score + ' point' + (state.score > 1 ? 's' : '')
                 + (state.newBest ? '  ·  nouveau record !' : ''),
                 98, 17, 'rgba(250, 248, 243, 0.85)');
            text('Clique pour rejouer', 124, 14, 'rgba(250, 248, 243, 0.55)');
        }
    }

    function loop() {
        if (!canvas.closest('[hidden]')) {     // en pause quand le mode est caché
            update();
            draw();
        }
        requestAnimationFrame(loop);
    }

    // ---- Entrées ----
    canvas.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        const r = canvas.getBoundingClientRect();
        cast((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
    });

    // Netteté sur écrans haute densité
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    // Les canards nagent déjà quand la page s'ouvre
    for (let i = 0; i < 700; i++) {
        swim();
    }
    loop();
})();
