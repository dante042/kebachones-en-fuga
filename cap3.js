'use strict';
// =====================================================================
//  Capítulo 3 — Milán (vista desde arriba: exploración y sigilo), mañana de Navidad
//  Navigli → Galleria Vittorio Emanuele II → Piazza del Duomo → camión a Malpensa
//  Fondos pintados por ChatGPT (fondo-mil-*), cada zona mide 640 x 180 unidades.
//  Los tres caminan en fila; el de adelante decide por dónde pasan:
//    Tita cabe entre las sillas del café, Kebachi empuja la caja, Nani brinca la cadena.
// =====================================================================
(function () {
  const SPD3 = 75;                     // velocidad del de adelante
  const FOOT = { w: 10, h: 6 };        // los pies (para chocar con las cosas)
  const GAP3 = 10;                     // pasos de distancia entre un gato y el siguiente de la fila
  const R = (x, y, w, h, extra) => Object.assign({ x, y, w, h }, extra);

  const ZONES3 = [
    { // 1. Navigli: canal con dos puentecitos; el boleto entre las sillas del café (solo Tita)
      name: 'Los Navigli', bg: 'fondo-mil-navigli', spawn: [18, 78],
      walk: [R(0, 64, 640, 26), R(88, 88, 40, 34), R(537, 86, 36, 38), R(0, 120, 640, 36)],
      blocks: [R(60, 64, 55, 8), R(208, 64, 40, 8), R(330, 64, 36, 8), R(582, 64, 46, 8),
        R(450, 130, 72, 22), R(178, 140, 24, 8), R(392, 141, 22, 8), R(128, 145, 22, 8), R(276, 145, 22, 8), R(600, 145, 26, 8)],
      special: [R(14, 126, 62, 28, { type: 'sillas' })],
      ticket: { x: 45, y: 141, msg: '¡Tita encontró el primer boleto entre las sillas del café!' },
      kibbles: [[60, 80], [160, 80], [260, 80], [400, 80], [500, 80], [108, 104], [555, 104], [120, 136], [240, 136], [350, 136], [430, 150], [600, 132]],
      pigeons: [[230, 132], [330, 130], [470, 78]],
      exit: R(624, 64, 16, 26), needTicket: true,
      hints: [
        { x: 0, w: 60, text: 'Milán, mañana de Navidad. Junten 3 boletos sin que los vean los guardias. Flechas: caminar.' },
        { x: 70, w: 50, minY: 118, text: '¡Hay un boleto entre las sillas del café! Solo Tita (3) cabe: ponla adelante con Tab.' },
      ],
    },
    { // 2. Galleria: la caja tapa el pasillo del boleto (solo Kebachi la empuja); un guardia
      name: 'La Galleria', bg: 'fondo-mil-galleria', spawn: [12, 96],
      walk: [R(0, 72, 640, 46), R(306, 116, 30, 56)],
      blocks: [R(455, 72, 60, 18)],
      crate: R(306, 100, 30, 18),
      ticket: { x: 321, y: 164, msg: '¡Kebachi movió la caja y encontraron el segundo boleto!' },
      guards: [{ path: [[60, 92], [440, 92]], spd: 26 }],
      kibbles: [[60, 80], [140, 110], [220, 80], [400, 110], [430, 80], [540, 100], [600, 80], [321, 145], [180, 100]],
      exit: R(626, 72, 14, 46), needTicket: true,
      hints: [
        { x: 0, w: 40, text: '¡Un guardia! Que no los vea su luz. Tita (3) adelante es más sigilosa.' },
        { x: 250, w: 50, text: 'Una caja tapa el pasillo del boleto... Kebachi (1) adelante la puede empujar.' },
      ],
    },
    { // 3. Piazza del Duomo: el boleto junto a la estatua, dentro de la cadena (solo Nani); dos guardias; el camión
      name: 'La Piazza del Duomo', bg: 'fondo-mil-duomo', spawn: [192, 92],
      walk: [R(0, 72, 640, 98)],
      blocks: [R(50, 75, 45, 15), R(25, 95, 40, 17), R(78, 106, 80, 34), R(475, 128, 40, 24), R(415, 147, 42, 21),
        R(553, 107, 37, 21), R(575, 97, 32, 20), R(542, 72, 41, 18), R(571, 133, 39, 14)],
      special: [R(55, 128, 110, 36, { type: 'valla' })],
      ticket: { x: 70, y: 152, msg: '¡Nani brincó la cadena y encontró el tercer boleto junto a la estatua!' },
      guards: [{ path: [[300, 82], [300, 165]], spd: 22 }, { path: [[330, 100], [520, 100]], spd: 24 }],
      kibbles: [[40, 120], [200, 90], [250, 150], [380, 80], [420, 120], [500, 90], [600, 165], [210, 120], [140, 80]],
      pigeons: [[230, 95], [280, 130], [360, 140], [460, 90], [520, 160], [610, 120]],
      exit: R(560, 148, 60, 20), bus: true,
      hints: [
        { x: 160, w: 40, minY: 120, text: 'El boleto está junto a la estatua, dentro de la cadena... solo Nani (2) la brinca.' },
        { x: 520, w: 60, text: 'La parada del camión a Malpensa. ¡Necesitan los 3 boletos!' },
      ],
    },
  ];

  const INTRO3 = [
    { who: null, text: 'Milán. Mañana de Navidad. Huele a café,\na panettone... y a aventura.' },
    { who: 'kebachi', text: 'Ese camión sale de la ciudad. Para subir necesitamos boletos. Tres.' },
    { who: 'tita', mood: 2, text: '¿Y si nos ven los guardias? ¿Y si nos encierran?' },
    { who: 'nani', mood: 3, text: '¡No nos van a ver! ¡Somos gatos ninja!' },
    { who: null, text: 'CAPÍTULO 3 — Milán\n\nFlechas: caminar    Tab / Q / 1 2 3: quién va adelante\nJunten 3 boletos sin que los vean los guardias y suban al camión.' },
  ];
  const OUTRO3 = [
    { who: null, text: 'El camión los dejó en el aeropuerto de Malpensa.\nAviones enormes despegaban hacia todos lados...' },
    { who: 'nani', mood: 3, bg: 'vineta-avion-1', text: '¡Eso es! ¡Vámonos en avión con nuestra familia!' },
    { who: 'tita', mood: 2, bg: 'vineta-avion-1', text: '¿En avión? ¿Nosotros? Somos gatos...' },
    { who: 'nani', mood: 3, bg: 'vineta-avion-1', text: '¡Mira! ¡Ese avioncito rojo está solito!' },
    { who: 'kebachi', bg: 'vineta-avion-1', text: 'Yo manejo.' },
    // viñetas de premio: Kebachón se sube muy caricaturesco al avioncito y arranca
    { who: null, vineta: 'vineta-avion-1', text: 'Nani se trepó primero de un brinco...\ny Kebachi empujó a Tita para arriba.' },
    { who: null, vineta: 'vineta-avion-2', text: 'Gafas puestas. Cinturones... más o menos.\n¡Kebachi al volante!' },
];

  let zi, Z, order, lead, trail, tickets, zoneTicket, kib, kgot, ktotal, guards, pigeons, parts, banner3, caught, t3, camX, crate, fade3, fadeDir3, zoneName3, hints3;

  function start() {
    order = ['kebachi', 'nani', 'tita'];
    tickets = 0; kgot = 0; ktotal = ZONES3.reduce((a, z) => a + z.kibbles.length, 0); t3 = 0;
    enterZone(0);
  }
  function enterZone(i) {
    zi = i; Z = ZONES3[i];
    kib = Z.kibbles.map(([x, y]) => ({ x, y, got: false }));
    pigeons = (Z.pigeons || []).map(([x, y]) => ({ x, y, fly: 0, vx: 0, vy: 0, a: 1, f: Math.floor(rnd() * 2) }));
    crate = Z.crate ? Object.assign({}, Z.crate) : null;
    zoneTicket = Z.ticket ? Object.assign({ got: false }, Z.ticket) : null;
    hints3 = Z.hints.map(h => Object.assign({ done: false }, h));
    parts = []; banner3 = null;
    fade3 = 1; fadeDir3 = -1; zoneName3 = 2.6;
    respawn();
  }
  function respawn() {
    lead = { x: Z.spawn[0], y: Z.spawn[1], dx: 1, dy: 0, moving: false };
    trail = []; for (let i = 0; i < GAP3 * 3 + 2; i++) trail.push({ x: lead.x, y: lead.y, dx: 1, dy: 0, moving: false });
    guards = (Z.guards || []).map(g => ({ ...g, x: g.path[0][0], y: g.path[0][1], i: 1, wait: 0, fx: 1, fy: 0, anim: 0 }));
    caught = 0; camX = Math.max(0, Math.min(640 - W, lead.x - W / 2));
  }

  // ---------- Choques ----------
  const footAt = (x, y) => ({ x: x - FOOT.w / 2, y: y - FOOT.h, w: FOOT.w, h: FOOT.h });
  const inside = (px, py, r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
  function inWalk(b) {
    const pts = [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]];
    return pts.every(([px, py]) => Z.walk.some(w => inside(px, py, w)));
  }
  function freeFor(b, id, ignoreCrate) {
    if (!inWalk(b)) return false;
    if (Z.blocks.some(r => overlap(b, r))) return false;
    for (const s of Z.special || []) if (overlap(b, s)) {
      if (s.type === 'sillas' && id !== 'tita') return false;
      if (s.type === 'valla' && id !== 'nani') return false;
    }
    if (crate && !ignoreCrate && overlap(b, crate)) return false;
    return true;
  }
  function crateFree(c) {
    if (!inWalk(c)) return false;
    return !Z.blocks.some(r => overlap(c, r)) && !(Z.special || []).some(s => overlap(c, s));
  }
  function tryMove(dx, dy) {
    const id = order[0];
    const nb = footAt(lead.x + dx, lead.y + dy);
    if (freeFor(nb, id)) { lead.x += dx; lead.y += dy; return true; }
    // Kebachi empuja la caja
    if (crate && id === 'kebachi' && overlap(nb, crate) && freeFor(nb, id, true)) {
      const nc = { x: crate.x + dx, y: crate.y + dy, w: crate.w, h: crate.h };
      if (crateFree(nc) && !overlap(nc, footAt(lead.x, lead.y))) {
        crate.x = nc.x; crate.y = nc.y; lead.x += dx; lead.y += dy;
        if (rnd() < 0.08) sfx.thud();
        return true;
      }
    }
    return false;
  }

  function update(dt) {
    t3 += dt; playTime += dt;
    if (fadeDir3 !== 0) {
      fade3 += fadeDir3 * dt * 2.2;
      if (fadeDir3 < 0 && fade3 <= 0) { fade3 = 0; fadeDir3 = 0; }
      if (fadeDir3 > 0 && fade3 >= 1) {
        if (Z.bus) { fadeDir3 = 0; winChapter(); return; }
        enterZone(zi + 1); return;
      }
      if (fadeDir3 > 0) return;
    }
    if (pressed.KeyR) { respawn(); return; }
    // ¿quién va adelante? (no se puede cambiar a uno que no cabe donde están)
    let want = null;
    if (inp.swap()) want = order[1];
    if (pressed.Digit1) want = 'kebachi'; if (pressed.Digit2) want = 'nani'; if (pressed.Digit3) want = 'tita';
    if (want && want !== order[0]) {
      if (freeFor(footAt(lead.x, lead.y), want, true)) {
        order = [want, ...order.filter(o => o !== want)]; sfx.swap();
        banner3 = { text: `${CATS[want].name} va adelante`, t: 1 };
      } else banner3 = { text: `${CATS[want].name} no cabe aquí... primero salgan.`, t: 2 };
    }
    // atrapados: esperan un momento y vuelven al principio de la zona
    if (caught > 0) { caught += dt; if (caught > 1.3) respawn(); return; }

    // caminar
    let mx = 0, my = 0;
    if (inp.left()) mx -= 1; if (inp.right()) mx += 1;
    if (keys.ArrowUp || keys.KeyW || touch.jump) my -= 1;
    if (keys.ArrowDown || keys.KeyS || touch.down) my += 1;
    lead.moving = !!(mx || my);
    if (lead.moving) {
      const k = (mx && my) ? Math.SQRT1_2 : 1;
      const sx = mx * SPD3 * k * dt, sy = my * SPD3 * k * dt;
      let moved = (sx ? tryMove(sx, 0) : false) | (sy ? tryMove(0, sy) : false);
      // ayudita en pasillos angostos: si choca, se acomoda un poquito
      if (!moved && sx && !sy) { if (tryMove(sx, -0.8) || tryMove(sx, 0.8)) moved = 1; }
      if (!moved && sy && !sx) { if (tryMove(-0.8, sy) || tryMove(0.8, sy)) moved = 1; }
      lead.dx = mx; lead.dy = my;
      if (moved) { trail.unshift({ x: lead.x, y: lead.y, dx: mx, dy: my, moving: true }); if (trail.length > GAP3 * 3 + 2) trail.length = GAP3 * 3 + 2; }
    } else trail.forEach(p => { p.moving = false; });

    // boleto de la zona
    const fb = footAt(lead.x, lead.y);
    if (zoneTicket && !zoneTicket.got && overlap(fb, { x: zoneTicket.x - 6, y: zoneTicket.y - 6, w: 12, h: 12 })) {
      zoneTicket.got = true; tickets++; sfx.win(); banner3 = { text: zoneTicket.msg, t: 4 };
      for (let i = 0; i < 18; i++) parts.push({ x: zoneTicket.x, y: zoneTicket.y, vx: (rnd() - 0.5) * 90, vy: -rnd() * 90, life: 0.8, c: '#ffe27a', s: 1 });
    }
    // croquetas
    for (const k of kib) if (!k.got && overlap(fb, { x: k.x - 6, y: k.y - 6, w: 12, h: 12 })) {
      k.got = true; kgot++; sfx.coin();
      for (let i = 0; i < 5; i++) parts.push({ x: k.x, y: k.y, vx: (rnd() - 0.5) * 60, vy: -rnd() * 60, life: 0.5, c: '#ffe27a', s: 1 });
    }
    // palomas: se espantan si se acercan
    for (const p of pigeons) {
      if (!p.fly && Math.hypot(p.x - lead.x, p.y - lead.y) < 30) { p.fly = 0.01; p.vx = (p.x < lead.x ? -1 : 1) * (40 + rnd() * 30); p.vy = -50 - rnd() * 20; }
      if (p.fly) { p.fly += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a = Math.max(0, 1 - p.fly / 1.6); }
      else if (rnd() < 0.02) p.f = 1 - p.f;
    }
    // guardias: caminan su ruta y miran hacia donde van
    const tita = order[0] === 'tita';
    for (const g of guards) {
      g.anim += dt;
      if (g.wait > 0) { g.wait -= dt; }
      else {
        const [tx, ty] = g.path[g.i];
        const ddx = tx - g.x, ddy = ty - g.y, dist = Math.hypot(ddx, ddy);
        if (dist < 1) { g.i = (g.i + 1) % g.path.length; g.wait = 1.2; }
        else { g.x += ddx / dist * g.spd * dt; g.y += ddy / dist * g.spd * dt; g.fx = ddx / dist; g.fy = ddy / dist; }
      }
      // ¿ve a alguno de los gatos?
      const range = tita ? 40 : 62, half = 0.55;
      const seen = [0, 1, 2].some(n => {
        const p = n === 0 ? lead : trail[Math.min(trail.length - 1, n * GAP3)];
        const vx = p.x - g.x, vy = (p.y - 4) - (g.y - 10), d = Math.hypot(vx, vy);
        if (d > range || d < 1) return false;
        const ang = Math.acos(Math.max(-1, Math.min(1, (vx * g.fx + vy * g.fy) / d)));
        if (ang > half) return false;
        for (let s = 0.1; s < 1; s += 0.1) { const sx = g.x + vx * s, sy = g.y - 10 + vy * s; if (Z.blocks.some(r => inside(sx, sy, r))) return false; }
        return true;
      });
      if (seen) { caught = 0.01; meow(CATS[order[0]].pitch); sfx.thud(); banner3 = { text: '«¡Ehi! ¡Gattini!» ¡Los vio el guardia! Vuelvan a intentarlo.', t: 2.2 }; break; }
    }
    // pistas
    for (const h of hints3) if (!h.done && lead.x > h.x && lead.x < h.x + h.w && (!h.minY || lead.y > h.minY)) { h.done = true; banner3 = { text: h.text, t: 5 }; }
    // salida
    if (overlap(fb, Z.exit)) {
      if (Z.bus) {
        if (tickets >= 3) { if (fadeDir3 === 0) { fadeDir3 = 1; sfx.win(); banner3 = { text: '¡Los tres boletos! ¡Al camión a Malpensa!', t: 3 }; } }
        else if (!banner3) banner3 = { text: `Faltan boletos: tienen ${tickets} de 3.`, t: 2 };
      } else if (Z.needTicket && zoneTicket && !zoneTicket.got) { if (!banner3) banner3 = { text: 'Todavía falta el boleto de aquí...', t: 2 }; }
      else if (fadeDir3 === 0) fadeDir3 = 1;
    }
    if (banner3) { banner3.t -= dt; if (banner3.t <= 0) banner3 = null; }
    zoneName3 = Math.max(0, zoneName3 - dt);
    parts.forEach(p => { p.vy += 200 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    parts = parts.filter(p => p.life > 0);
    const tx = Math.max(0, Math.min(640 - W, lead.x - W / 2));
    camX += (tx - camX) * Math.min(1, dt * 6);
  }

  // ---------- Dibujo ----------
  function catPose(id, p) {   // hoja y cuadro según hacia dónde camina
    const t = t3 * 8;
    if (!p.moving) return p.dy < 0 && !p.dx ? [`${id}-espalda`, 0, 1] : p.dy > 0 && !p.dx ? [`${id}-frente`, 0, 1] : [`${id}-quieto`, idleFrame(t3), p.dx < 0 ? -1 : 1];
    if (p.dy < 0 && !p.dx) return [`${id}-espalda`, Math.floor(t) % 4, 1];
    if (p.dy > 0 && !p.dx) return [`${id}-frente`, Math.floor(t) % 4, 1];
    return [`${id}-caminar`, Math.floor(t * 1.3) % 6, p.dx < 0 ? -1 : 1];
  }
  function drawAtFeet(name, f, x, y, face = 1, alpha = 1) {
    const s = sheet(name);
    if (!s) return false;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    drawFrame(s, ((f % s.n) + s.n) % s.n, (x - camX) * PX, y * PX, face, 'center');
    ctx.restore();
    return true;
  }
  const F3 = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x - camX, y, w, h); };

  function render() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    const bg = typeof FONDOS1 !== 'undefined' && FONDOS1[Z.bg];
    if (bg && bg.ok) ctx.drawImage(bg, Math.round(-camX * PX), 0, 640 * PX, H * PX);
    else { ctx.fillStyle = '#c8b8a0'; ctx.fillRect(0, 0, W * PX, H * PX); }
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    // conos de luz de los guardias
    for (const g of guards) {
      const range = order[0] === 'tita' ? 40 : 62, a = Math.atan2(g.fy, g.fx);
      ctx.fillStyle = caught > 0 ? 'rgba(255,70,70,0.4)' : 'rgba(255,200,60,0.32)';
      ctx.beginPath(); ctx.moveTo(g.x - camX, g.y - 10); ctx.arc(g.x - camX, g.y - 10, range, a - 0.55, a + 0.55); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = caught > 0 ? 'rgba(220,40,40,0.8)' : 'rgba(230,150,20,0.75)'; ctx.lineWidth = 0.75; ctx.stroke();
    }
    // todo lo que va en el piso, ordenado de arriba hacia abajo
    const items = [];
    for (const k of kib) if (!k.got) items.push({ y: k.y, d: () => { if (!drawAtFeet('objeto-croquetas', 0, k.x, k.y + 3 + Math.sin(t3 * 4 + k.x))) F3(k.x - 3, k.y - 2, 6, 4, '#8a5a2b'); } });
    if (zoneTicket && !zoneTicket.got) items.push({ y: zoneTicket.y, d: () => {
      const b = Math.sin(t3 * 4) * 1.5, x = zoneTicket.x, y = zoneTicket.y + b;
      F3(x - 8, y - 10, 16, 11, 'rgba(255,230,120,0.25)');
      F3(x - 6, y - 8, 12, 7, '#ffd23a'); F3(x - 6, y - 8, 12, 1.5, '#fff3b0'); F3(x - 2, y - 7, 0.5, 5, '#b8860b'); F3(x, y - 6, 4, 1, '#b8860b'); F3(x, y - 4, 3, 1, '#b8860b');
    } });
    if (crate) items.push({ y: crate.y + crate.h, d: () => { if (!drawAtFeet('objeto-caja', 0, crate.x + crate.w / 2, crate.y + crate.h)) F3(crate.x, crate.y, crate.w, crate.h, '#c99a5e'); } });
    for (const p of pigeons) if (p.a > 0) items.push({ y: p.y, d: () => drawAtFeet('paloma', p.fly ? 2 + Math.floor(p.fly * 10) % 2 : p.f, p.x, p.y, p.vx < 0 ? -1 : 1, p.a) });
    for (const g of guards) items.push({ y: g.y, d: () => {
      const f = Math.floor(g.anim * 6) % 4, still = g.wait > 0;
      F3(g.x - 9, g.y - 2, 18, 4, 'rgba(30,15,25,0.25)');
      if (Math.abs(g.fx) > Math.abs(g.fy)) drawAtFeet('guardia-lado', still ? 0 : f, g.x, g.y, g.fx < 0 ? -1 : 1);
      else drawAtFeet(g.fy > 0 ? 'guardia-frente' : 'guardia-espalda', still ? 0 : f, g.x, g.y);
    } });
    for (let n = 2; n >= 0; n--) {
      const p = n === 0 ? { x: lead.x, y: lead.y, dx: lead.dx, dy: lead.dy, moving: lead.moving } : trail[Math.min(trail.length - 1, n * GAP3)];
      const id = order[n];
      items.push({ y: p.y + (n === 0 ? 0.01 : 0), d: () => {
        const [name, f, face] = catPose(id, p);
        const blink = caught > 0 && Math.floor(t3 * 10) % 2 ? 0.5 : 1;
        F3(p.x - 6, p.y - 1.5, 12, 3, 'rgba(30,15,25,0.25)');
        drawAtFeet(name, f, p.x, p.y, face, blink);
      } });
    }
    items.sort((a, b) => a.y - b.y).forEach(it => it.d());
    parts.forEach(p => F3(p.x, p.y, p.s, p.s, p.c));
    if (typeof debug1 !== 'undefined' && debug1) {   // pruebas: zonas para caminar, estorbos y salida
      ctx.lineWidth = 0.5;
      const sr = (r, c) => { ctx.strokeStyle = c; ctx.strokeRect(r.x - camX, r.y, r.w, r.h); };
      Z.walk.forEach(r => sr(r, '#00ffff')); Z.blocks.forEach(r => sr(r, '#ff00ff')); (Z.special || []).forEach(r => sr(r, '#ffff00')); sr(Z.exit, '#00ff00');
      if (crate) sr(crate, '#ff8800');
    }
    blit();
    // HUD
    order.forEach((id, i) => hudPortrait(id, 4 + i * 26, 4, i === 0, String(ORDER.indexOf(id) + 1)));
    roundRect(84, 6, 40, 12, 3, 'rgba(30,20,40,0.55)');
    txt(`🎫 ${tickets} / 3`, 104, 12.3, 6, '#ffe8b0', 'center');
    hudCounter(`${kgot} / ${ktotal}`);
    if (zoneName3 > 0) {
      const t = `🇮🇹 ${zi + 1} / ${ZONES3.length} · ${Z.name}`, tw = measure(t, 6) + 14;
      vctx.globalAlpha = Math.min(1, zoneName3 / 0.5);
      roundRect(W / 2 - tw / 2, 5, tw, 13, 4, 'rgba(60,20,30,0.75)'); txt(t, W / 2, 11.6, 6, '#ffe8b0', 'center');
      vctx.globalAlpha = 1;
    }
    if (banner3) hudBanner(banner3.text);
    const ab = { kebachi: 'Kebachi adelante: empuja la caja.', nani: 'Nani adelante: brinca la cadena de la estatua.', tita: 'Tita adelante: cabe entre las sillas y es tan sigilosa que los guardias ven menos.' };
    hudBar(ab[order[0]]);
    if (fade3 > 0) { vctx.fillStyle = `rgba(20,12,24,${Math.min(1, fade3)})`; vctx.fillRect(0, 0, W * S, H * S); }
  }

  CHAPTERS.push({
    num: 3, title: 'Milán', intro: INTRO3, outro: OUTRO3, storyBg: 'fondo-mil-duomo', start, update, render,
    saltar: () => {   // se da por ganado el boleto de aquí y pasan a la siguiente zona
      if (fadeDir3 > 0) return;
      if (zoneTicket && !zoneTicket.got) { zoneTicket.got = true; tickets++; }
      caught = 0; fadeDir3 = 1; sfx.win();
    },
    partes: ZONES3.map((z, i) => ({ nombre: z.name, ir: () => { tickets = ZONES3.slice(0, i).filter(q => q.ticket).length; enterZone(i); } })).concat([{ nombre: 'Las viñetas del final', ir: () => afterWin() }]),
    score: () => `Boletos: ${tickets} / 3    Croquetas: ${kgot} / ${ktotal}`,
    dbg: () => ({ zone: zi, lead, order, tickets, crate, guards, caught, kib, ticket: zoneTicket, fade: fade3,
      go: i => enterZone(i), setOrder: o => { order = o; }, noGuards: () => { guards = []; }, place: (x, y) => { lead.x = x; lead.y = y; } }),
  });
})();
