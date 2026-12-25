'use strict';
// =====================================================================
//  Capítulo 4 — El vuelo  (arcade de avioncito: Milán → los Alpes → Francia → París)
//  Kebachi pilotea, Nani va de copiloto saludando, Tita atrás agarrándose.
// =====================================================================
(function () {
  const LEN = 62;   // segundos de vuelo
  let px, py, vx, vy, t4, obs, items, parts, got, total, bumps, inv, banner4, honkCD, spawnT, endT, shake4, warn, hints4;

  const INTRO4 = [
    { who: null, text: 'Aeropuerto de Malpensa. Un avioncito rojo de juguete, con cuerda y todo.' },
    { who: 'kebachi', text: 'Abróchense los cinturones. Bueno, no hay cinturones.' },
    { who: 'nani', mood: 3, text: '¡Copiloto Nani, lista! ¡Hola, nubes!' },
    { who: 'tita', mood: 2, text: 'Ay no ay no ay no ay no...' },
    { who: null, text: 'CAPÍTULO 4 — El vuelo\n\nFlechas: volar    Tab / Q: ¡MIAU! (espanta a los pájaros)\nEsquiva las nubes de tormenta y junta croquetas hasta París.' },
  ];
  const OUTRO4 = [
    { who: null, vineta: 'vineta-paris-1', text: 'Allá abajo... ¡la Torre Eiffel!' },
    { who: 'nani', mood: 3, bg: 'vineta-paris-1', text: '¡PARÍS! ¡Llegamos volando!' },
    { who: 'tita', mood: 2, bg: 'vineta-paris-1', text: 'Nunca. Más. Me subo. A un avión.' },
    { who: 'kebachi', bg: 'vineta-paris-1', text: 'Aterrizaje perfecto. De nada.' },
    { who: null, text: 'Continuará...\n\nCapítulo 5 — La Torre Eiffel' },
  ];

  function start() {
    seed = 44;
    px = 70; py = 80; vx = 0; vy = 0; t4 = 0; obs = []; items = []; parts = []; got = 0; total = 0; bumps = 0;
    inv = 0; banner4 = { text: '¡A volar! Flechas para moverse.', t: 3.5 }; honkCD = 0; spawnT = 1.5; endT = 0; shake4 = 0; warn = [];
    hints4 = [
      { at: 9, text: 'Nubes de tormenta: ¡esquívalas!' },
      { at: 19, text: '¡Pájaros! Tab / Q: ¡MIAU! para espantarlos.' },
      { at: 28, text: 'Los Alpes... ¡qué frío! Ese de allá es el Mont Blanc.' },
      { at: 42, text: 'Francia. Tita: «¿Ya llegamos? ¿Ya llegamos?»' },
      { at: 54, text: '¡Se ve París!' },
    ];
  }

  const prog = () => Math.min(1, t4 / LEN);
  function spawn() {
    const p = prog(), r = rnd();
    if (p > 0.9) return;
    const y = 24 + rnd() * 120;
    if (r < 0.4 && t4 > 6) obs.push({ type: 'nube', x: W + 30, y, w: 40, h: 22, vx: -70 - rnd() * 30, ph: rnd() * 6 });
    else if (r < 0.65 && t4 > 16) {   // bandada en V
      const gid = rnd();   // una parvada: se dibuja una sola vez, en el pájaro de en medio
      for (let i = 0; i < 5; i++) obs.push({ type: 'pajaro', x: W + 20 + Math.abs(i - 2) * 10, y: y + (i - 2) * 8, w: 8, h: 6, vx: -110, vy: 0, ph: rnd() * 6, g: gid, gi: i });
    } else if (r < 0.75 && t4 > 30) obs.push({ type: 'globo', x: W + 20, y: 40 + rnd() * 70, w: 22, h: 30, vx: -45, ph: 0 });
    // croquetas en fila ondulada
    const n = 4 + Math.floor(rnd() * 4), yy = 30 + rnd() * 110;
    for (let i = 0; i < n; i++) items.push({ x: W + 60 + i * 14, y: yy + Math.sin(i * 0.8) * 10, fish: false });
    total += n;
    if (rnd() < 0.18) { items.push({ x: W + 60 + n * 14 + 20, y: yy, fish: true }); total += 5; }
    // aviso de Tita: un "!" en el borde derecho
    warn.push({ y: Math.min(150, Math.max(20, y)), t: 1 });
  }

  function update(dt) {
    t4 += dt; playTime += dt;
    if (pressed.KeyR) { start(); return; }
    if (endT > 0) { endT += dt; px += (200 - px) * dt; py += (150 - py) * dt; if (endT > 2.6) winChapter(); return; }
    let ax = 0, ay = 0;
    if (keys.ArrowLeft || keys.KeyA || touch.left) ax -= 1;
    if (keys.ArrowRight || keys.KeyD || touch.right) ax += 1;
    if (keys.ArrowUp || keys.KeyW || touch.jump) ay -= 1;
    if (keys.ArrowDown || keys.KeyS || touch.down) ay += 1;
    vx += (ax * 120 - vx) * Math.min(1, dt * 6); vy += (ay * 110 - vy) * Math.min(1, dt * 6);
    px = Math.max(30, Math.min(W - 40, px + vx * dt)); py = Math.max(22, Math.min(H - 26, py + vy * dt));
    inv = Math.max(0, inv - dt); honkCD = Math.max(0, honkCD - dt); shake4 = Math.max(0, shake4 - dt);
    // ¡MIAU!
    if (inp.swap() && honkCD <= 0) {
      honkCD = 1.6; meow(0.8); setTimeout(() => meow(1.1), 90); setTimeout(() => meow(1.35), 180);
      for (const o of obs) if (o.type === 'pajaro' && Math.hypot(o.x - px, o.y - py) < 110) { o.scared = true; o.vy = -160 - rnd() * 80; o.vx = -40; }
      parts.push({ ring: true, x: px, y: py, r: 4, life: 0.5 });
    }
    spawnT -= dt;
    if (spawnT <= 0) { spawn(); spawnT = 1.6 + rnd() * 1.2 - prog() * 0.5; }
    const box = { x: px - 20, y: py - 9, w: 40, h: 18 };
    for (const o of obs) {
      o.x += o.vx * dt; o.ph += dt;
      if (o.type === 'pajaro') { o.y += (o.vy || 0) * dt + Math.sin(o.ph * 6) * 0.3; }
      if (o.type === 'globo') o.y += Math.sin(o.ph) * 0.2;
      if (o.scared || inv > 0) continue;
      if (overlap(box, { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h })) {
        inv = 1.4; bumps++; shake4 = 0.35; sfx.thud(); meow(1.35);
        const lost = Math.min(got, 4); got -= lost;
        for (let i = 0; i < lost; i++) parts.push({ x: px, y: py, vx: -60 - rnd() * 80, vy: (rnd() - 0.5) * 120, life: 1, c: '#8a5a2b', s: 2 });
        banner4 = { text: o.type === 'nube' ? 'Tita: «¡Turbulencia! ¡TURBULENCIA!»' : o.type === 'globo' ? '¡Perdón, señor del globo!' : '¡Plumas por todos lados!', t: 1.8 };
      }
    }
    obs = obs.filter(o => o.x > -60 && o.y > -40);
    for (const it of items) {
      it.x -= 80 * dt;
      if (!it.got && Math.hypot(it.x - px, it.y - py) < 16) {
        it.got = true; got += it.fish ? 5 : 1; sfx.coin();
        for (let i = 0; i < 5; i++) parts.push({ x: it.x, y: it.y, vx: (rnd() - 0.5) * 60, vy: (rnd() - 0.5) * 60, life: 0.4, c: '#ffe27a', s: 1 });
      }
    }
    items = items.filter(it => it.x > -10 && !it.got);
    warn.forEach(w => { w.t -= dt; }); warn = warn.filter(w => w.t > 0);
    parts.forEach(p => { if (p.ring) { p.r += 220 * dt; } else { p.x += p.vx * dt; p.y += p.vy * dt; } p.life -= dt; });
    parts = parts.filter(p => p.life > 0);
    for (const h of hints4) if (!h.done && t4 >= h.at) { h.done = true; banner4 = { text: h.text, t: 4 }; }
    if (banner4) { banner4.t -= dt; if (banner4.t <= 0) banner4 = null; }
    if (t4 >= LEN && obs.every(o => o.x < px - 40)) { endT = 0.01; sfx.win(); }
  }

  // ---------- Dibujo ----------
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    return '#' + [16, 8, 0].map(s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t).toString(16).padStart(2, '0')).join('');
  }
  function sky(p) {
    const k = [[0, '#ffd6a8', '#fff0d8'], [0.25, '#8fd0f5', '#e0f4ff'], [0.7, '#7cc3ee', '#d6f0ff'], [1, '#f4a07a', '#ffd8b0']];
    for (let i = 0; i < k.length - 1; i++) if (p <= k[i + 1][0]) {
      const t = (p - k[i][0]) / (k[i + 1][0] - k[i][0]);
      return [mix(k[i][1], k[i + 1][1], t), mix(k[i][2], k[i + 1][2], t)];
    }
    return [k[3][1], k[3][2]];
  }
  // paisajes pintados por ChatGPT: los Alpes en la mañana → la campiña francesa → París al atardecer
  const VUELO = [['paisaje-vuelo-1-alpes', 0, 0.4], ['paisaje-vuelo-2-francia', 0.4, 0.78], ['paisaje-vuelo-3-paris', 0.78, 1.01]];
  function drawPaisajesVuelo(p) {
    const imgs = VUELO.map(([k]) => typeof FONDOS1 !== 'undefined' && FONDOS1[k] && FONDOS1[k].ok ? FONDOS1[k] : null);
    if (imgs.some(i => !i)) return false;
    const FUN = 0.035;
    VUELO.forEach(([k, a, b], i) => {
      if (p < a - FUN || p > b + FUN) return;
      const img = imgs[i], iw = img.width / PX;
      const t = Math.max(0, Math.min(1, (p - a + FUN) / (b - a + 2 * FUN)));
      ctx.globalAlpha = i > 0 && p < a + FUN ? Math.max(0, Math.min(1, (p - (a - FUN)) / (2 * FUN))) : 1;
      ctx.drawImage(img, -t * (iw - W), 0, iw, H);
      ctx.globalAlpha = 1;
    });
    // nubecitas blancas que pasan rápido por delante (sensación de velocidad)
    const d = t4 * 80;
    for (let i = 0; i < 5; i++) {
      const x = ((i * 131 - d * 0.9) % (W + 80) + W + 80) % (W + 80) - 40, y = 16 + (i * 41) % 110;
      F(x, y, 34, 5, 'rgba(255,255,255,0.35)'); F(x + 7, y - 3, 18, 4, 'rgba(255,255,255,0.35)');
    }
    return true;
  }
  function drawWorld() {
    const p = prog(), d = t4 * 80;
    if (drawPaisajesVuelo(p)) return;
    const [a, b] = sky(p);
    for (let i = 0; i < 10; i++) F(0, i * 18, W, 18, mix(a, b, i / 9));
    // nubes bonitas de fondo (parallax)
    for (let i = 0; i < 7; i++) {
      const x = ((i * 97 - d * 0.25) % (W + 80) + W + 80) % (W + 80) - 40, y = 20 + (i * 37) % 90;
      F(x, y, 30, 6, '#ffffffaa'); F(x + 6, y - 4, 16, 6, '#ffffffaa');
    }
    // suelo según el tramo: llanura de Lombardía → Alpes → campos franceses → París
    const ground = 150;
    if (p < 0.3 || p > 0.62) {
      F(0, ground, W, H - ground, p > 0.62 ? '#9cc46a' : '#a8c47a');
      for (let x = -((d * 0.6) % 40); x < W; x += 40) F(x, ground + 6, 22, 3, p > 0.62 ? '#e8d06a' : '#7aa85a');   // campos
    }
    if (p > 0.25 && p < 0.7) {   // Alpes con el Mont Blanc
      const o = d * 0.4 - 0.25 * LEN * 80 * 0.4;
      for (let x = 0; x < W; x++) {
        const wx = x + o, hgt = 46 + Math.sin(wx * 0.02) * 22 + Math.sin(wx * 0.047) * 10 + (Math.abs(wx - 700) < 60 ? 30 - Math.abs(wx - 700) / 2 : 0);
        F(x, H - hgt, 1, hgt, '#8a9ab8');
        F(x, H - hgt, 1, Math.min(10, hgt), '#ffffff');
      }
    }
    if (p > 0.8) {   // París y la Torre Eiffel
      const k = (p - 0.8) / 0.2, ox = W - k * 220;
      for (let i = 0; i < 14; i++) F(ox - 120 + i * 18, ground - 8 - (i % 3) * 4, 16, 12 + (i % 3) * 4, '#d8c8b0');   // edificios haussmannianos
      for (let i = 0; i < 14; i++) F(ox - 120 + i * 18, ground - 10 - (i % 3) * 4, 16, 3, '#6a7a8a');                 // techos de zinc
      const ex = ox + 60;
      for (let y = 0; y < 90; y++) { const w = Math.max(2, Math.round(26 * Math.pow(1 - y / 90, 2))); F(ex - w / 2, ground - y, w, 1, '#7a5a3a'); }
      F(ex - 13, ground - 22, 26, 3, '#6a4a2a'); F(ex - 7, ground - 48, 14, 2, '#6a4a2a'); F(ex - 1, ground - 96, 2, 8, '#6a4a2a');
      F(ex - 9, ground - 12, 18, 12, mix(a, b, 0.9));   // el arco de abajo
    }
  }
  function spriteAt(name, f, x, bottom) {
    const s = sheet(name);
    if (!s) return false;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawFrame(s, ((f % s.n) + s.n) % s.n, x * PX, bottom * PX, 1, 'center');
    ctx.restore();
    return true;
  }
  function drawObs(o) {
    if (o.type === 'nube' && spriteAt('objeto-nube-tormenta', Math.floor(o.ph * 3) % 7 === 0 ? 1 : 0, o.x, o.y + 18)) return;
    if (o.type === 'globo' && spriteAt('objeto-globo', 0, o.x, o.y + 17)) return;
    if (o.type === 'pajaro' && sheet('objeto-pajaros')) {
      if (o.gi === 2 || (o.scared && o.gi % 2 === 0)) spriteAt('objeto-pajaros', Math.floor(o.ph * 8), o.x, o.y + 16);
      return;
    }
    if (o.type === 'nube') {
      const fl = Math.floor(o.ph * 3) % 7 === 0;
      F(o.x - 20, o.y - 4, 40, 12, '#5a5a72'); F(o.x - 12, o.y - 11, 22, 10, '#6a6a82'); F(o.x - 16, o.y + 7, 32, 3, '#4a4a60');
      if (fl) { F(o.x - 2, o.y + 10, 3, 6, '#ffe86a'); F(o.x + 1, o.y + 15, 3, 5, '#ffe86a'); }
    } else if (o.type === 'pajaro') {
      const up = Math.floor(o.ph * 10) % 2;
      F(o.x - 3, o.y - 1, 6, 3, '#4a4a52'); F(o.x - 5, o.y - (up ? 3 : -1), 4, 2, '#4a4a52'); F(o.x + 1, o.y - (up ? 3 : -1), 4, 2, '#4a4a52');
      F(o.x - 5, o.y, 2, 1, '#e8a040');
    } else if (o.type === 'globo') {
      F(o.x - 10, o.y - 15, 20, 18, '#e85a5a'); F(o.x - 6, o.y - 18, 12, 3, '#e85a5a'); F(o.x - 4, o.y - 15, 3, 18, '#f2c230'); F(o.x + 3, o.y - 15, 3, 18, '#f2c230');
      F(o.x - 3, o.y + 9, 6, 5, '#8a5a30'); F(o.x - 4, o.y + 3, 1, 6, '#5a3a20'); F(o.x + 3, o.y + 3, 1, 6, '#5a3a20');
    }
  }
  function render() {
    const sx = shake4 > 0 ? (rnd() - 0.5) * 4 : 0, sy = shake4 > 0 ? (rnd() - 0.5) * 4 : 0;
    ctx.setTransform(PX, 0, 0, PX, Math.round(sx * PX), Math.round(sy * PX));
    drawWorld();
    for (const it of items) {
      if (it.fish) { F(it.x - 5, it.y - 2, 8, 5, '#6ab0e0'); F(it.x + 3, it.y - 3, 3, 7, '#6ab0e0'); F(it.x - 3, it.y - 1, 1, 1, '#222'); }
      else if (!spriteAt('objeto-croquetas', Math.floor(t4 * 3 + it.x) % 5 === 0 ? 1 : 0, it.x, it.y + 4)) { F(it.x - 2, it.y - 1, 4, 3, '#8a5a2b'); F(it.x - 1, it.y - 1, 1, 1, '#c99052'); }
    }
    obs.forEach(drawObs);
    // el avioncito (con un poquito de vaivén)
    const bob = Math.sin(t4 * 5) * 1.5, blink = inv > 0 && Math.floor(inv * 14) % 2;
    if (!blink) {
      if (!drawSheetAt('avioncito', Math.floor(t4 * 14), px, py + 15 + bob)) {
        F(px - 22, py - 4 + bob, 40, 10, '#d6283a'); F(px + 18, py - 8 + bob, 3, 18, '#ccc');
      }
    }
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    // estela de humito
    if (Math.floor(t4 * 20) % 3 === 0) parts.push({ x: px - 30, y: py + 4 + bob, vx: -40, vy: -6, life: 0.5, c: '#ffffffcc', s: 2 });
    for (const p of parts) {
      if (p.ring) { ctx.strokeStyle = `rgba(255,255,255,${p.life * 2})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.stroke(); }
      else F(p.x, p.y, p.s, p.s, p.c);
    }
    if (endT > 0) { ctx.fillStyle = `rgba(255,236,210,${Math.min(1, endT / 2.4)})`; ctx.fillRect(0, 0, W, H); }
    blit();
    // HUD
    ['kebachi', 'nani', 'tita'].forEach((id, i) => hudPortrait(id, 4 + i * 26, 4, false));
    hudCounter(`${got}`);
    const bx = 90, bw = 140, by = 8;
    roundRect(bx, by - 3, bw, 6, 3, 'rgba(30,20,40,0.45)');
    roundRect(bx, by - 3, Math.max(6, bw * prog()), 6, 3, '#2f6fb8');
    txt('Milano', bx - 2, by + 8, 4.5, '#ffffff', 'left'); txt('Paris', bx + bw + 2, by + 8, 4.5, '#ffffff', 'right');
    for (const w of warn) if (Math.floor(w.t * 8) % 2) txt('!', W - 6, w.y, 10, '#e64a4a', 'center');
    if (banner4) hudBanner(banner4.text);
    hudBar(honkCD > 0 ? 'Recuperando el aliento para otro ¡MIAU!...' : 'Tab / Q: ¡MIAU!   ·   Los "!" son Tita avisando lo que viene.');
  }

  CHAPTERS.push({
    num: 4, title: 'El vuelo', intro: INTRO4, outro: OUTRO4, storyBg: 'paisaje-vuelo-3-paris', start, update, render,
    saltar: () => { if (!(endT > 0)) { obs = []; warn = []; t4 = LEN; } },   // llegan a París
    partes: [{ nombre: 'El vuelo', ir: () => {} }, { nombre: 'Las viñetas del final', ir: () => afterWin() }],
    dbg: () => ({ t4, px, py, obs, got, bumps, endT }),
    score: () => `Croquetas: ${got}    Sustos: ${bumps}`,
  });
})();
