'use strict';
// =====================================================================
//  La gran aventura de Kebachi, Nani y Tita — motor común
//  (lienzo, gatos, sonido, controles, física, historias y menú).
//  Cada capítulo vive en su archivo: cap1.js, cap2.js, ...
// =====================================================================

const W = 320, H = 180, FLOOR = 164, WORLD_W = 900, GRAV = 620;

// ---------- Canvas ----------
// La lógica usa unidades de 320x180. El buffer es de 1280x720 (PX=4): así los fondos y gatos
// de ChatGPT conservan casi todo su detalle. Todo el juego se mide en unidades, no en píxeles.
const PX = 4;
const view = document.getElementById('game');
const vctx = view.getContext('2d');
const buf = document.createElement('canvas');
buf.width = W * PX; buf.height = H * PX;
const ctx = buf.getContext('2d');
let S = 3;
// En iPhone el juego va SIEMPRE acostado: Safari no deja bloquear el giro, así que si el teléfono está vertical
// se gira todo el escenario. La imagen nunca se deforma (16:9); a los lados queda lugar para los botones.
function resize() {
  const esc = document.getElementById('escenario'), tel = isTouch && Math.min(innerWidth, innerHeight) < 600;
  const girado = tel && innerHeight > innerWidth;
  const vw = girado ? innerHeight : innerWidth, vh = girado ? innerWidth : innerHeight;
  esc.style.width = vw + 'px'; esc.style.height = vh + 'px';
  esc.style.transform = girado ? 'rotate(90deg) translateY(-100%)' : 'none';
  esc.classList.toggle('tel', tel);
  let r = Math.min(vw / (W * PX), vh / (H * PX));
  if (tel) r = Math.max(r * 0.8, Math.min(r, (vw - 2 * 122) / (W * PX)));   // 122 px por lado, sin achicar el juego más de 20 %
  S = (r >= 1 ? Math.floor(r) : r) * PX;
  view.width = Math.round(W * S); view.height = Math.round(H * S);
}
addEventListener('resize', resize);   // la primera vez se llama abajo, cuando ya se sabe si es táctil

// ---------- Gatos ----------
const CATS = {
  kebachi: {
    name: 'Kebachi', num: 1, w: 16, h: 14, speed: 62, jumpH: 26, jumps: 1, pitch: 0.7,
    ability: 'FUERZA — empuja cajas y rompe cosas.  En el aire, ▼ = ¡Bachonazo!',
    lines: ['Yo hago lo que quiero.', '¿Hay comida por allá?', 'Aparten, voy yo.', 'Puro músculo.'],
    look: { bw: 14, bh: 8, r: 4, ear: 2, leg: 2, legW: 3, tailW: 2,
      body: '#e9963f', dark: '#c0661f', far: '#c97a30', belly: '#fbf6ee',
      pattern: 'tabbyWhite', iris: '#c8cc4a', outline: '#4a2618' },
  },
  nani: {
    name: 'Nani', num: 2, w: 13, h: 13, speed: 84, jumpH: 38, jumps: 2, pitch: 1.1,
    ability: 'SALTO — salta altísimo y tiene doble salto.',
    lines: ['¡Hola, hola!', '¡Esto es divertidísimo!', '¡A jugar!', '¡Vamos, vamos!'],
    look: { bw: 11, bh: 6, r: 4, ear: 2, leg: 3, legW: 2, tailW: 1,
      body: '#f7f4ef', dark: '#2e2933', far: '#d9d4cc', belly: '#ffffff',
      pattern: 'cap', iris: '#c9cf5a', outline: '#3d3646' },
  },
  tita: {
    name: 'Tita', num: 3, w: 10, h: 9, speed: 74, jumpH: 30, jumps: 1, pitch: 1.35,
    ability: 'PEQUEÑA — cabe por huecos chiquitos y presiente el peligro.',
    lines: ['¿Y si nos regañan?', 'Ay no, ay no, ay no...', 'Está bien... voy.', '¿Es seguro esto?'],
    look: { bw: 8, bh: 5, r: 3, ear: 2, leg: 2, legW: 2, tailW: 1,
      body: '#f7f4ef', dark: '#25212a', far: '#d9d4cc', belly: '#ffffff',
      pattern: 'eyepatch', iris: '#d8c45a', nose: '#3a3038', outline: '#3d3646' },
  },
};
const ORDER = ['kebachi', 'nani', 'tita'];

// ---------- Generador de sprites pixel art ----------
const PINK = '#f4a3b4', NOSE = '#f08aa0', PUPIL = '#1b1222';
function makeCat(p, pose, f) {
  const GW = 30, GH = 22, g = new Array(GW * GH).fill(null);
  const inb = (x, y) => x >= 0 && y >= 0 && x < GW && y < GH;
  const set = (x, y, c) => { if (inb(x, y)) g[y * GW + x] = c; };
  const get = (x, y) => (inb(x, y) ? g[y * GW + x] : null);
  const rect = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) set(x, y, c); };
  const paint = (x, y, c) => { const v = get(x, y); if (v && v !== p.outline) set(x, y, c); };

  const ground = GH - 2, air = pose === 'jump', scared = pose === 'scared';
  const wf = pose === 'walk' ? [0, 1, 0, -1][f] : 0;
  const breathe = pose === 'idle' && f === 1 ? 1 : 0;
  const bx = 7, bw = p.bw, bh = p.bh, lw = p.legW, L = p.leg;
  const bodyBot = ground - L, bodyTop = bodyBot - bh + 1;

  // patas lejanas (más oscuras)
  if (air) { rect(bx - 1, bodyBot + 1, 2, L, p.far); rect(bx + bw - 1, bodyBot + 1, 2, L, p.far); }
  else { rect(bx + 2 - wf, bodyBot + 1, 2, L, p.far); rect(bx + bw - 4 + wf, bodyBot + 1, 2, L, p.far); }
  // cuerpo
  rect(bx, bodyTop, bw, bh, p.body);
  [[bx, bodyTop], [bx + bw - 1, bodyTop], [bx, bodyBot], [bx + bw - 1, bodyBot]].forEach(([x, y]) => set(x, y, null));
  // patas cercanas (la que avanza se levanta)
  if (air) { rect(bx - 2, bodyBot, 2, L, p.body); rect(bx + bw - 1, bodyBot, lw, L, p.body); }
  else {
    rect(bx + 1 + wf, bodyBot + 1, 2, L - (wf > 0 ? 1 : 0), p.body);
    rect(bx + bw - 1 - lw - wf, bodyBot + 1, lw, L - (wf < 0 ? 1 : 0), p.body);
  }
  // cabeza
  const r = p.r, hx = bx + bw - 2, hy = bodyTop - 1 + breathe;
  rect(hx - r, hy - r + 1, 2 * r + 1, 2 * r - 1, p.body);
  set(hx - r, hy + r - 1, null); set(hx + r, hy + r - 1, null);
  const et = hy - r;
  for (let i = 0; i < p.ear; i++) {
    const wE = p.ear - i + 1;
    rect(hx - r, et - i, wE, 1, p.body);
    rect(hx + r - wE + 1, et - i, wE, 1, p.body);
  }
  // cola
  const s = pose === 'walk' ? wf : breathe;
  const tp = air
    ? [[bx - 1, bodyTop + 1], [bx - 2, bodyTop + 1], [bx - 3, bodyTop], [bx - 4, bodyTop], [bx - 5, bodyTop - 1]]
    : [[bx - 1, bodyTop + 1], [bx - 2, bodyTop], [bx - 2, bodyTop - 1], [bx - 3, bodyTop - 2], [bx - 3 + s, bodyTop - 3], [bx - 3 + s, bodyTop - 4]];
  const tw = p.tailW + (scared ? 1 : 0);
  tp.forEach(([x, y]) => rect(x - (tw - 1), y, tw, 1, p.body));

  // contorno automático
  const out = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++)
    if (!get(x, y) && (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1))) out.push([x, y]);
  out.forEach(([x, y]) => set(x, y, p.outline));

  // detalles
  for (let x = bx + 2; x <= bx + bw - 3; x++) { paint(x, bodyBot, p.belly); paint(x, bodyBot - 1, p.belly); }
  for (let x = hx - 1; x <= hx + 1; x++) for (let y = hy + r - 2; y <= hy + r - 1; y++) paint(x, y, p.belly);
  if (p.pattern === 'tabby') {
    for (let x = bx + 1; x < bx + bw - 3; x += 3) { paint(x, bodyTop, p.dark); paint(x, bodyTop + 1, p.dark); if (bh >= 7) paint(x, bodyTop + 2, p.dark); }
    paint(hx, hy - r + 1, p.dark); paint(hx - 2, hy - r + 1, p.dark); paint(hx + 2, hy - r + 1, p.dark);
    tp.forEach(([x, y], i) => { if (i % 2) paint(x, y, p.dark); });
  } else if (p.pattern === 'tabbyWhite') {   // Kebachi: atigrado naranja con blanco
    for (let x = bx + 1; x < bx + bw - 4; x += 3) { paint(x, bodyTop, p.dark); paint(x, bodyTop + 1, p.dark); if (bh >= 7) paint(x, bodyTop + 2, p.dark); }
    paint(hx - 2, hy - r + 1, p.dark); paint(hx, hy - r + 1, p.dark); paint(hx + 2, hy - r + 1, p.dark); paint(hx - r, hy, p.dark);
    tp.forEach(([x, y], i) => { if (i % 2) paint(x, y, p.dark); });
    for (let x = hx - 1; x <= hx + 2; x++) for (let y = hy + 1; y <= hy + r; y++) paint(x, y, p.belly);
    for (let x = bx + bw - 5; x < bx + bw; x++) for (let y = bodyTop; y <= bodyBot; y++) paint(x, y, p.belly);
    for (let x = 0; x < GW; x++) paint(x, ground, p.belly);
  } else if (p.pattern === 'cap') {          // Nani: gorrita negra con franja blanca
    for (let y = et - p.ear; y <= hy; y++) for (let x = hx - r; x <= hx + r; x++) if (x !== hx && x !== hx + 1) paint(x, y, p.dark);
    tp.forEach(([x, y], i) => { if (i >= 2) paint(x, y, p.dark); });
    paint(bx + 2, bodyTop, p.dark); paint(bx + 3, bodyTop, p.dark);
  } else if (p.pattern === 'eyepatch') {     // Tita: parche negro sobre un ojo y una oreja
    for (let y = et - p.ear; y <= hy + 1; y++) for (let x = hx + 1; x <= hx + r; x++) paint(x, y, p.dark);
    paint(hx - r, et - 1, p.dark); paint(hx - r, et, p.dark);
    const tip = tp[tp.length - 1]; paint(tip[0], tip[1], p.dark);
  }
  const ex1 = hx - 1, ex2 = hx + (r >= 4 ? 2 : 1);
  [ex1, ex2].forEach(ex => {
    if (pose === 'blink') paint(ex, hy + 1, p.outline);
    else { paint(ex, hy, p.iris); paint(ex, hy + 1, PUPIL); if (scared) paint(ex, hy - 1, '#ffffff'); }
  });
  paint(Math.ceil((ex1 + ex2) / 2), hy + 2, p.nose || NOSE);
  paint(ex1 - 1, hy + 2, PINK); paint(ex2 + 1, hy + 2, PINK);
  paint(hx - r + 1, et, PINK); paint(hx + r - 1, et, PINK);

  const c = document.createElement('canvas'); c.width = GW; c.height = GH;
  const cx = c.getContext('2d');
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = g[y * GW + x]; if (v) { cx.fillStyle = v; cx.fillRect(x, y, 1, 1); } }
  return { c, ax: Math.round((bx - 1 + hx + r + 1) / 2), ay: ground + 1 };
}
const spriteCache = {};
function sprite(id, pose, f) {
  const k = id + pose + f;
  return spriteCache[k] || (spriteCache[k] = makeCat(CATS[id].look, pose, f));
}

// ---------- Sprites de ChatGPT (juego/sprites/, generados por construir_sprites.py) ----------
// Si no cargan (o falta sprites.js) se usan los gatos generados por código.
const SHEETS = {};
if (typeof SPRITE_DATA !== 'undefined') {
  for (const [name, d] of Object.entries(SPRITE_DATA)) {
    const img = new Image();
    let intentos = 0;
    img.onload = () => { d.ok = true; };
    img.onerror = () => { if (intentos++ < 4) setTimeout(() => { img.src = d.src + '?r=' + intentos; }, 500 * intentos); };   // si falló la conexión, se vuelve a pedir
    img.src = d.src;
    SHEETS[name] = Object.assign(d, { img });
  }
}
const sheet = name => (SHEETS[name] && SHEETS[name].ok ? SHEETS[name] : null);
// distancia del centro del cuerpo a la nariz (para alinear todos los cuadros por la nariz)
function noseOffset(id) {
  const s = SHEETS[id + '-caminar'];
  return s ? s.cajas.reduce((a, c) => a + c[2], 0) / s.cajas.length / 2 : 0;
}
// secuencia de "quieto": [cuadro, segundos]
const IDLE_SEQ = [[0, 1.0], [1, 0.6], [0, 0.8], [2, 0.15], [0, 0.6], [3, 1.0]];
const IDLE_LEN = IDLE_SEQ.reduce((a, s) => a + s[1], 0);
function idleFrame(t) {
  t %= IDLE_LEN;
  for (const [f, d] of IDLE_SEQ) { if (t < d) return f; t -= d; }
  return 0;
}
// dibuja el cuadro f de una hoja en el buffer; (x, y) = pies, en píxeles del buffer
function drawFrame(s, f, x, y, face, align = 'nose', nose = 0, k = 1) {
  const [bx, by, bw, bh] = s.cajas[f];
  const left = align === 'center' ? -bw / 2 : nose - bw;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (face < 0) ctx.scale(-1, 1);
  ctx.drawImage(s.img, f * s.w + bx, by, bw, bh, Math.round(left * k), -bh * k, bw * k, bh * k);
  ctx.restore();
}

// Dibuja un gato en coordenadas lógicas (pies en lx, ly). Devuelve false si no hay sprite.
function drawCatAt(id, pose, f, lx, ly, face = 1, k = 1, alpha = 1) {
  const s = sheet(id + '-' + pose);
  if (!s) return false;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = alpha;
  drawFrame(s, ((f % s.n) + s.n) % s.n, lx * PX, ly * PX, face, pose === 'bolita' ? 'center' : 'nose', noseOffset(id), k);
  ctx.restore();
  return true;
}
// lo mismo para hojas que no son de gatos (p. ej. el avioncito), centradas
function drawSheetAt(name, f, lx, ly, k = 1) {
  const s = sheet(name);
  if (!s) return false;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawFrame(s, ((f % s.n) + s.n) % s.n, lx * PX, ly * PX, 1, 'center', 0, k);
  ctx.restore();
  return true;
}
// retrato chiquito de un gato en el HUD (coordenadas lógicas de la vista)
function hudPortrait(id, x, y, on, label) {
  roundRect(x, y, 23, 20, 3, on ? 'rgba(255,240,180,0.9)' : 'rgba(30,20,40,0.45)', on ? '#3a2232' : null);
  const sq = sheet(id + '-quieto');
  if (sq) {
    vctx.imageSmoothingEnabled = false;
    const [bx, by, bw, bh] = sq.cajas[0], k = Math.min(21 / bw, 17 / bh) * S;
    vctx.drawImage(sq.img, bx, by, bw, bh, (x + 11.5) * S - bw * k / 2, (y + 19) * S - bh * k, bw * k, bh * k);
  }
  if (label) txt(label, x + 3, y + 4, 5, on ? '#3a2232' : '#fff');
}
function hudCounter(text, x = W - 52) {
  roundRect(x, 4, 48, 12, 3, 'rgba(30,20,40,0.45)');
  vctx.fillStyle = '#8a5a2b'; vctx.fillRect((x + 5) * S, 8.5 * S, 4 * S, 3 * S);
  txt(text, x + 26, 10.3, 6, '#fff', 'center');
}
// en celular o tableta los textos nombran los botones de la pantalla, no las teclas
function paraTouch(text) {
  if (!isTouch) return text;
  return text.replace('aprieten R', 'pongan pausa y toquen ↺')
    .replace(/con Tab( \(o [\d, ]+\))?/g, 'con la patita').replace(/Tab para/g, 'La patita para').replace(/(Tab \/ Q \/ 1 2 3|Tab \/ Q|Tab)/g, 'Patita:')
    .replace(/::/g, ':').replace('Patita: cambia de', 'patita cambia de')
    .replace(/Flechas/g, 'Botones').replace('↑ / espacio', '▲').replace(/↑/g, '▲').replace(/←→/g, '◀ ▶').replace('Enter:', '▲:');
}
function hudBanner(text) {
  text = paraTouch(text);
  // si no cabe en un renglón, se parte en los que haga falta
  const lines = [''];
  for (const w of text.split(' ')) {
    const sig = (lines[lines.length - 1] + ' ' + w).trim();
    if (lines[lines.length - 1] && measure(sig, 6) > W - 34) lines.push(w); else lines[lines.length - 1] = sig;
  }
  const tw = Math.max(...lines.map(l => measure(l, 6))) + 14;
  roundRect(W / 2 - tw / 2, 28, tw, 6 + lines.length * 8, 4, 'rgba(255,250,235,0.95)', '#3a2232');
  lines.forEach((l, i) => txt(l, W / 2, 35.3 + i * 8, 6, '#3a2232', 'center'));
}
function hudBar(text) {
  text = paraTouch(text);
  vctx.fillStyle = 'rgba(25,15,35,0.65)'; vctx.fillRect(0, (H - 11) * S, W * S, 11 * S);
  txt(text, W / 2, H - 5.3, 5.5, '#fff6dc', 'center');
}

// ---------- Audio (chiptune con WebAudio) ----------
let AC = null, audioMudo = null;
// iPad/iPhone en modo silencio callan el sonido de las páginas: se les avisa que esto es música, como un video.
// En los que son viejitos y no entienden el aviso, un audio en silencio de fondo logra lo mismo.
function audioComoMusica() {
  try { if (navigator.audioSession) { if (navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; return; } } catch (e) { /* se usa el otro modo */ }
  if (!isTouch) return;
  if (!audioMudo) {
    const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => { b[o + i] = c.charCodeAt(0); });
    w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true);
    audioMudo = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); audioMudo.loop = true;
    document.addEventListener('visibilitychange', () => { if (document.hidden) audioMudo.pause(); });
  }
  if (audioMudo.paused) audioMudo.play().catch(() => { /* se intenta en el siguiente toque */ });
}
function audioInit() {
  audioComoMusica();
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* sin audio */ } }
  if (AC && AC.state !== 'running') AC.resume().catch(() => {});   // también 'interrupted': una llamada, Siri, cambiar de app
}
function tone(type, f0, f1, dur, vol = 0.06, delay = 0) {
  if (!AC) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(), gn = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(gn).connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol = 0.12) {
  if (!AC) return;
  const n = AC.sampleRate * dur, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), gn = AC.createGain(); s.buffer = b; gn.gain.value = vol;
  s.connect(gn).connect(AC.destination); s.start();
}
function meow(pitch) {
  if (!AC) return;
  const t = AC.currentTime, o = AC.createOscillator(), gn = AC.createGain(), lp = AC.createBiquadFilter();
  o.type = 'sawtooth'; lp.type = 'lowpass'; lp.frequency.value = 1800;
  o.frequency.setValueAtTime(520 * pitch, t);
  o.frequency.linearRampToValueAtTime(820 * pitch, t + 0.1);
  o.frequency.linearRampToValueAtTime(430 * pitch, t + 0.35);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(0.07, t + 0.04);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  o.connect(lp).connect(gn).connect(AC.destination); o.start(t); o.stop(t + 0.4);
}
const sfx = {
  jump: () => tone('square', 320, 640, 0.12, 0.04),
  djump: () => tone('square', 520, 980, 0.12, 0.04),
  coin: () => { tone('square', 988, 988, 0.06, 0.035); tone('square', 1319, 1319, 0.12, 0.035, 0.06); },
  click: () => { tone('triangle', 400, 800, 0.08, 0.08); tone('triangle', 800, 1200, 0.1, 0.08, 0.09); },
  thud: () => { tone('sine', 140, 50, 0.2, 0.15); noise(0.12, 0.08); },
  brk: () => { noise(0.3, 0.14); tone('square', 200, 60, 0.25, 0.05); },
  swap: () => tone('triangle', 660, 880, 0.08, 0.05),
  pum: () => { tone('square', 90, 40, 0.25, 0.08); noise(0.18, 0.12); tone('triangle', 1400, 700, 0.12, 0.03, 0.05); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone('square', f, f, 0.18, 0.045, i * 0.13)),
};

// ---------- Entrada (teclado + táctil) ----------
const keys = {}, pressed = {}, touch = {}, tpressed = {};
let tapped = false, tapPos = null;   // tapPos: dónde tocaron el dibujo (0 a 1), aunque la pantalla esté girada
// Ojo: en Mac, con ⌘ apretado o al cambiar de ventana el navegador no siempre avisa que se
// soltó una tecla y se quedaba "pegada" (el gato no se movía). Por eso se limpia todo en esos casos.
let lastH = 0;
function releaseAll() { for (const k in keys) keys[k] = false; for (const k in touch) touch[k] = false; }
addEventListener('keydown', e => {
  audioInit();
  if (e.metaKey || e.ctrlKey) { releaseAll(); return; }
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') lastH = -1;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') lastH = 1;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.key === 'Meta') releaseAll(); });
addEventListener('blur', releaseAll);
document.addEventListener('visibilitychange', releaseAll);
addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('.tb, .tm, button')) return; audioInit(); tapped = true; tapPos = e.target === vctx.canvas ? { x: e.offsetX / e.target.clientWidth, y: e.offsetY / e.target.clientHeight } : null; });   // también cuenta tocar las orillas
// Celular o tableta: los botones salen solos. Si se usa un teclado se esconden, y al tocar la pantalla regresan.
let isTouch = false;
function setTouch(on) { isTouch = on; document.getElementById('touch').classList.toggle('on', on); resize(); }
setTouch(matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 1 && /iPad|iPhone|Macintosh|Android/.test(navigator.userAgent)));
addEventListener('pointerdown', e => { if (e.pointerType === 'touch' && !isTouch) setTouch(true); }, true);
addEventListener('keydown', () => { if (isTouch) setTouch(false); });
// Safari: ni zoom con dos toques ni con dos dedos; y el sonido solo se puede prender al LEVANTAR el dedo
document.addEventListener('touchend', e => { audioInit(); if (e.cancelable && !(e.target.closest && e.target.closest('button'))) e.preventDefault(); }, { passive: false });
for (const g of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(g, e => { if (isTouch) e.preventDefault(); }, { passive: false });
// Botones chicos (pausa, reiniciar, menú, saltar la actividad): hacen lo mismo que su tecla y solo salen cuando sirven.
document.querySelectorAll('.tm').forEach(el => el.addEventListener('pointerdown', e => {
  e.preventDefault(); audioInit();
  if (el.dataset.c === 'KeyR') { paused = false; releaseAll(); }   // reiniciar también quita la pausa
  pressed[el.dataset.c] = true;
}));
let botones0 = '';
function updateBotones() {
  const jugando = state === 'play', clave = [state, jugando && paused].join();
  if (clave === botones0) return;
  botones0 = clave;
  const ver = { KeyP: jugando, KeyR: jugando && paused, Escape: (jugando && paused) || ['story', 'prologo', 'portada', 'creditos', 'cargando'].includes(state), KeyN: jugando && paused };
  document.querySelectorAll('.tm').forEach(el => { el.style.display = ver[el.dataset.c] ? 'flex' : 'none'; });
  document.getElementById('touch').classList.toggle('cine', ['prologo', 'portada', 'story', 'creditos', 'cargando'].includes(state));   // ahí se avanza tocando la pantalla
  document.querySelector('.tm[data-c="KeyP"]').textContent = paused ? '▶' : 'Ⅱ';
}
document.querySelectorAll('.tb').forEach(el => {
  const k = el.dataset.k;
  const on = e => { e.preventDefault(); audioInit(); if (!touch[k]) tpressed[k] = true; touch[k] = true; if (k === 'left') lastH = -1; if (k === 'right') lastH = 1; };
  const off = e => { e.preventDefault(); touch[k] = false; };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off);
  el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off);
});
const inp = {
  // si las dos flechas parecen apretadas, gana la última que se presionó
  left: () => (keys.ArrowLeft || keys.KeyA || touch.left) && !((keys.ArrowRight || keys.KeyD || touch.right) && lastH > 0),
  right: () => (keys.ArrowRight || keys.KeyD || touch.right) && !((keys.ArrowLeft || keys.KeyA || touch.left) && lastH < 0),
  jumpHeld: () => keys.ArrowUp || keys.KeyW || keys.Space || touch.jump,
  jump: () => pressed.ArrowUp || pressed.KeyW || pressed.Space || tpressed.jump,
  down: () => pressed.ArrowDown || pressed.KeyS || tpressed.down,
  swap: () => pressed.Tab || pressed.KeyQ || tpressed.swap,
  confirm: () => pressed.Enter || pressed.Space || pressed.ArrowUp || pressed.KeyW || tpressed.jump || tapped,
};
function clearPressed() {
  for (const k in pressed) delete pressed[k];
  for (const k in tpressed) delete tpressed[k];
  tapped = false;
}

// ---------- Utilidades ----------
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------- Estado del nivel ----------
let solids, cats, active, roombas, kibbles, switches, hints, particles, bubbles;
const SLAM_T = 1.1;   // cuánto dura el ¡PUM! en el piso (aplastado ~0.6 s, luego se levanta)
let hitStop = 0;
let cam, shake = 0, banner, windowOpen, kibbleTotal, kibbleGot, winTimer, playTime = 0;

// ---------- Física ----------
function breakSolid(s) {
  s.active = false; sfx.brk(); shake = 0.3;
  for (let i = 0; i < 26; i++) particles.push({ x: s.x + rnd() * s.w, y: s.y + rnd() * s.h,
    vx: (rnd() - 0.3) * 140, vy: -rnd() * 160, life: 1 + rnd() * 0.6, c: rnd() < 0.5 ? '#d6a463' : '#a8743c', s: 2 });
  say(cats[0], s.breakMsg || '¡Ja! Fácil.');
  if (s.onBreak) s.onBreak(s);
}
function moveX(o, dx, cat) {
  o.x += dx;
  if (o.box) o.x = Math.max(o.minX, Math.min(o.maxX, o.x));
  for (const s of solids) {
    if (!s.active || s === o || s.oneway || !overlap(o, s)) continue;
    if (cat && cat.id === 'kebachi') {
      if (s.breakable && !s.slamOnly && dx !== 0) { breakSolid(s); continue; }
      if (s.slamOnly && dx !== 0) cat.topa = s;   // la torre de cajas: si la sigue empujando, se cae (ver updateCat)
      if (s.box && cat.onGround && dx !== 0 && !(cat.emerge > 0) && !(cat.kb > 0)) {   // (no empuja mientras sale del túnel ni cuando lo avientan)
        const want = dx > 0 ? (o.x + o.w) - s.x : (o.x) - (s.x + s.w);
        moveX(s, want, null);
        cat.pushing = true;
        if (!overlap(o, s)) continue;
      }
    }
    if (dx > 0) o.x = s.x - o.w; else if (dx < 0) o.x = s.x + s.w;
  }
}
function moveY(o, dy, cat) {
  const prevBottom = o.y + o.h;
  o.y += dy;
  if (cat) cat.onGround = false;
  for (const s of solids) {
    if (!s.active || s === o || !overlap(o, s)) continue;
    if (s.oneway && (dy <= 0 || prevBottom > s.y + 0.01)) continue;
    if (cat && cat.slam && dy > 0 && s.breakable) { breakSolid(s); continue; }
    if (dy > 0) { o.y = s.y - o.h; o.vy = 0; if (cat) cat.onGround = true; }
    else if (dy < 0) { o.y = s.y + s.h; o.vy = 0; }
  }
}
function say(c, text, t = 2.4) {
  bubbles = bubbles.filter(b => b.cat !== c);
  bubbles.push({ cat: c, text, t });
}

function updateCat(c, controlled, dt) {
  const d = c.def;
  c.anim += dt; c.inv = Math.max(0, c.inv - dt); c.kb = Math.max(0, c.kb - dt);
  c.flip = Math.max(0, (c.flip || 0) - dt); c.land = Math.max(0, (c.land || 0) - dt);
  c.slamHit = Math.max(0, (c.slamHit || 0) - dt);
  c.pushing = false;
  let dir = 0;
  if (controlled && c.kb <= 0) { if (inp.left()) dir -= 1; if (inp.right()) dir += 1; }
  if (dir) c.face = dir;
  if (c.kb <= 0) {
    const target = dir * d.speed * (c.id === 'kebachi' && c.pushingPrev ? 0.6 : 1) * (c.spdMul || 1);   // spdMul: cansancio / turbo
    const acc = (c.onGround ? 900 : 600) * (d.k || 1) * dt;
    c.vx += Math.max(-acc, Math.min(acc, target - c.vx));
  }
  // salto
  if (c.onGround) { c.coyote = 0.08; c.jumpsLeft = d.jumps; } else c.coyote -= dt;
  if (controlled && inp.jump()) {
    const v = Math.sqrt(2 * (d.grav || GRAV) * d.jumpH * (c.jumpMul || 1));
    if (c.coyote > 0) { c.vy = -v; c.coyote = 0; c.jumpsLeft = d.jumps - 1; sfx.jump(); }
    else if (c.jumpsLeft > 0 && d.jumps > 1) {
      c.vy = -v; c.jumpsLeft--; sfx.djump(); c.flip = 0.4;
      for (let i = 0; i < 8; i++) particles.push({ x: c.x + c.w / 2, y: c.y + c.h, vx: (rnd() - 0.5) * 80, vy: rnd() * 40, life: 0.4, c: '#ffffff', s: 1 });
    }
  }
  if (controlled && !c.brincoFacil && !inp.jumpHeld() && c.vy < -60 * (d.k || 1)) c.vy *= 0.85;
  // ¡Bachonazo! en tres tiempos para que se aprecie: se encoge y gira en el aire (anticipación), cae en picada, ¡PUM!
  if (controlled && c.id === 'kebachi' && !c.onGround && inp.down() && !c.slam) { c.slam = true; c.slamWind = 0.26; c.vy = -70 * (d.k || 1); c.vx = 0; }
  // parado encima de la torre de cajas, ▼ también vale (sin tener que brincar antes)
  if (controlled && c.id === 'kebachi' && c.onGround && inp.down() && !c.slam && !(c.slamHit > 0) &&
    solids.some(s => s.active && s.slamOnly && Math.abs(c.y + c.h - s.y) < 1 && c.x < s.x + s.w && c.x + c.w > s.x)) {
    c.slam = true; c.slamWind = 0.26; c.vy = -70 * (d.k || 1); c.vx = 0; c.onGround = false;
  }
  if (c.slamWind > 0) {
    c.slamWind -= dt; c.vx = 0;
    c.vy = Math.min(c.vy + 300 * dt, 0);                 // se queda flotando un instante
    if (c.slamWind <= 0) c.vy = 380 * (d.k || 1);        // ¡y para abajo!
  } else c.vy = Math.min(c.vy + (d.grav || GRAV) * dt, (c.slam ? 420 : 300) * (d.k || 1));
  const wasAir = !c.onGround, vyBefore = c.vy;
  if (c.slamHit > SLAM_T - 0.6) c.vx = 0;   // aplastadito: se queda quieto un ratito (¡piuf!)
  c.topa = null;
  moveX(c, c.vx * dt, c);
  // empujar la torre de cajas: tiembla un momento y se viene abajo
  if (c.topa && dir && c.onGround) {
    c.pushing = true; c.empujon = (c.empujon || 0) + dt; c.topa.tiembla = 0.1;
    if (c.empujon > 0.7) { breakSolid(c.topa); c.empujon = 0; }
  } else c.empujon = 0;
  c.pushingPrev = c.pushing;
  moveY(c, c.vy * dt, c);
  if (c.x < 0) c.x = 0;
  if (c.onGround && wasAir) c.land = 0.1;
  // ¿hay techo bajito encima? (debajo del sillón) → Tita se hace bolita
  const probe = { x: c.x + 1, y: c.y - 5, w: c.w - 2, h: 5 };
  c.lowCeil = c.onGround && solids.some(s => s.active && !s.oneway && s.type !== 'floor' && overlap(probe, s));
  if (c.onGround && wasAir && vyBefore > 150 * (d.k || 1)) {
    const n = c.slam ? 14 : 4;
    for (let i = 0; i < n; i++) particles.push({ x: c.x + c.w / 2, y: c.y + c.h - 1, vx: (rnd() - 0.5) * (c.slam ? 160 : 60), vy: -rnd() * 50, life: 0.35, c: '#e9dcc6', s: 1 });
    if (c.slam) { sfx.thud(); sfx.pum(); shake = 0.35; c.slamHit = SLAM_T; hitStop = 0.08; }
  }
  if (c.onGround) { c.slam = false; c.slamWind = 0; }
}

function updateBoxes(dt) {
  for (const b of solids) {
    if (!b.box) continue;
    b.vy = Math.min(b.vy + (b.grav || GRAV) * dt, 300 * (b.k || 1));
    moveY(b, b.vy * dt, null);
  }
}

// ---------- Estados del juego ----------
let state = 'title', storyPages = [], storyIdx = 0, storyNext = null, stateT = 0;
function startStory(pages, next) { state = 'story'; storyPages = pages; storyIdx = 0; storyNext = next; stateT = 0; }

// ---------- Capítulos ----------
// Cada capítulo: { num, title, intro, outro, start(), update(dt), render(), score() }.
// cap2.js, cap3.js... se registran con CHAPTERS.push(...). render() dibuja en el buffer y en la vista.
const CHAPTERS = [];
let chapter = null, menuSel = 0, paused = false, parteSel = 0;   // parteSel: 0 = todo el capítulo (con su historia); 1.. = una parte
// ---------- Avance guardado (en este navegador) ----------
const SAVE_KEY = 'gatos-avance';
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; } }
function saveProgress(num) {
  const s = loadSave();
  s.done = Array.from(new Set([...(s.done || []), num]));
  s.next = Math.max(s.next || 1, num + 1);
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* sin localStorage */ }
}
// Antes de empezar, espera a que lleguen los fondos de ese capítulo («Cargando...»); si ya están, entra directo
let carga = null;
function startChapter(ch, parte = 0) {
  soltarFondos(ch.num); pedirFondos(ch.num);
  if (avanceFondos(ch.num) >= 1) { carga = null; empezarCapitulo(ch, parte); return; }
  carga = { ch, parte }; state = 'cargando'; stateT = 0; paused = false;
}
function renderCargando() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1a1424'; ctx.fillRect(0, 0, W * PX, H * PX);
  const p = avanceFondos(carga.ch.num), k = sheet('kebachi-caminar@hd');
  if (k) drawFrame(k, Math.floor(stateT * 10) % k.n, (100 + 120 * p) * PX, 96 * PX, 1, 'center');
  blit();
  roundRect(90, 102, 140, 6, 3, 'rgba(255,246,220,0.2)'); if (p > 0.03) roundRect(90, 102, 140 * p, 6, 3, '#ffd27a');
  txt(`Cargando  ·  ${carga.ch.title}`, W / 2, 120, 7, '#fff6dc', 'center');
}
function empezarCapitulo(ch, parte) {
  chapter = ch; sfx.swap(); paused = false;
  const p = parte > 0 && ch.partes && ch.partes[parte - 1];
  if (p) { ch.start(); state = 'play'; stateT = 0; p.ir(); return; }   // directo a esa parte, sin la historia
  const historia = () => startStory(ch.intro, () => { ch.start(); state = 'play'; stateT = 0; });
  prologoFin = null;
  if (ch.num === 1) startPrologo(historia); else historia();   // el Capítulo 1 empieza con Diana abriendo el libro
}
function winChapter() { sfx.win(); state = 'win'; stateT = 0; if (chapter) saveProgress(chapter.num); }
function blit() { vctx.imageSmoothingEnabled = false; vctx.drawImage(buf, 0, 0, W * S, H * S); }

function update(dt) {
  stateT += dt;
  if (pressed.Escape && state !== 'title') { state = 'title'; stateT = 0; releaseAll(); return; }
  if (state === 'cargando') { if (avanceFondos(carga.ch.num) >= 1) { const c = carga; carga = null; empezarCapitulo(c.ch, c.parte); } return; }
  if (state === 'prologo') { updatePrologo(); return; }
  if (state === 'creditos') { updateCreditos(dt); return; }
  if (state === 'portada') {
    if (inp.confirm() && stateT > 0.4) { startChapter(CHAPTERS[0]); }   // Enter: empieza la música y se abre el cuento (Esc o ⌂: elegir capítulo)
    return;
  }
  if (state === 'title') {
    const n = CHAPTERS.length;
    if (pressed.ArrowRight || pressed.KeyD || tpressed.right) { menuSel = (menuSel + 1) % n; parteSel = 0; sfx.swap(); }
    if (pressed.ArrowLeft || pressed.KeyA || tpressed.left) { menuSel = (menuSel + n - 1) % n; parteSel = 0; sfx.swap(); }
    const np = (CHAPTERS[menuSel].partes || []).length + 1;   // ↑↓: desde qué parte empezar
    if (pressed.ArrowDown || pressed.KeyS || tpressed.down) { parteSel = (parteSel + 1) % np; sfx.swap(); }
    if (pressed.ArrowUp || pressed.KeyW) { parteSel = (parteSel + np - 1) % np; sfx.swap(); }
    if (inp.confirm()) startChapter(CHAPTERS[menuSel], parteSel);
    return;
  }
  if (state === 'story') {
    // La historia nunca se salta: se pasa imagen por imagen. Lo que se puede saltar es cada actividad (tecla N).
    if (inp.confirm() && stateT > 0.25 && !storyRevealed()) { stateT = 99; return; }   // primero se muestra todo el texto
    if (inp.confirm() && stateT > 0.25) {
      stateT = 0; storyIdx++; sfx.swap();
      if (storyIdx >= storyPages.length) storyNext();
    }
    return;
  }
  if (state === 'play') {
    if (pressed.KeyN && chapter.saltar) { paused = false; releaseAll(); sfx.swap(); chapter.saltar(); return; }   // salta SOLO esta actividad; lo que sigue sí sale
    if (pressed.KeyP) { paused = !paused; sfx.swap(); }
    if (paused) { if (inp.confirm()) paused = false; return; }
    chapter.update(dt);
  }
}

// ---------- HUD en alta resolución ----------
function txt(str, x, y, size, color, align = 'left', weight = 'bold') {
  vctx.font = `${weight} ${Math.round(size * S)}px ui-rounded, "Trebuchet MS", system-ui, sans-serif`;
  vctx.textAlign = align; vctx.textBaseline = 'middle'; vctx.fillStyle = color;
  vctx.fillText(str, x * S, y * S);
}
function roundRect(x, y, w, h, r, fill, stroke) {
  vctx.beginPath(); vctx.roundRect(x * S, y * S, w * S, h * S, r * S);
  vctx.fillStyle = fill; vctx.fill();
  if (stroke) { vctx.lineWidth = Math.max(1, S * 0.6); vctx.strokeStyle = stroke; vctx.stroke(); }
}
function measure(str, size) {
  vctx.font = `bold ${Math.round(size * S)}px ui-rounded, "Trebuchet MS", system-ui, sans-serif`;
  return vctx.measureText(str).width / S;
}
function bubble(text, wx, wy) {
  const tw = measure(text, 5.5) + 8, x = Math.max(2, Math.min(W - tw - 2, wx - tw / 2)), y = wy - 13;
  roundRect(x, y, tw, 10, 3, '#ffffff', '#3a2232');
  vctx.beginPath(); vctx.moveTo((wx - 2) * S, (y + 10) * S); vctx.lineTo(wx * S, (y + 13) * S); vctx.lineTo((wx + 2) * S, (y + 10) * S);
  vctx.fillStyle = '#ffffff'; vctx.fill();
  txt(text, x + tw / 2, y + 5.2, 5.5, '#3a2232', 'center');
}
// ---------- Historias, estilo anime / novela visual ----------
// Cada página: { who: 'kebachi' | 'nani' | 'tita' | null, text, mood?: 0 normal · 1 hablando · 2 sorprendido · 3 feliz,
//                vineta?: 'vineta-...' (ilustración de fondo para la narración), bg?: fondo detrás del close-up }
// Quien habla sale en close-up (retrato-<gato> de ChatGPT; mientras, su sprite grande).
const STORY_SIDE = { kebachi: -1, nani: 1, tita: 1 };
const storyChars = () => Math.max(0, Math.floor((stateT - (storyIdx === 0 && prologoFin && prologoFin.e.libro ? 2.4 : 0)) * 45));   // al salir del libro, espera a que se abra la cámara
const storyRevealed = () => !storyPages[storyIdx] || storyChars() >= storyPages[storyIdx].text.length;
function storyImage(key) {
  return typeof FONDOS1 !== 'undefined' && FONDOS1[key] && FONDOS1[key].ok ? FONDOS1[key] : null;
}
function renderStory(pages, idx) {
  const page = pages[idx];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  // fondo: viñeta de la página, o el fondo del capítulo un poco acercado y oscuro, o el cielo de estrellas
  const vin = page.vineta && storyImage(page.vineta);
  const bg = vin || storyImage(page.bg || (chapter && chapter.storyBg) || '');
  if (bg) {
    // viñeta: se acerca despacito (como cámara de película) y se funde con la anterior
    const kb = (img, t, i) => {
      const z = 1.02 + 0.06 * Math.min(1, t / 9), dir = i % 2 ? 1 : -1;
      const bw = W * PX * z, bh = H * PX * z;
      ctx.drawImage(img, (W * PX - bw) / 2 + dir * (bw - W * PX) * 0.3, (H * PX - bh) / 2, bw, bh);
    };
    const prev = idx > 0 && pages[idx - 1].vineta && storyImage(pages[idx - 1].vineta);
    if (vin) {
      if (prev && prev !== vin && stateT < 0.8) kb(prev, 9, idx - 1);
      ctx.globalAlpha = prev && prev !== vin ? Math.min(1, stateT / 0.8) : 1;
      kb(vin, stateT, idx);
      ctx.globalAlpha = 1;
    } else {
      const z = 1.12 + 0.02 * Math.sin(stateT * 0.4);
      const bw = W * PX * z, bh = H * PX * z;
      ctx.drawImage(bg, (W * PX - bw) / 2, (H * PX - bh) / 2, bw, bh);
    }
    if (!vin || page.who) { ctx.fillStyle = page.who ? 'rgba(25,12,28,0.5)' : 'rgba(25,12,28,0.3)'; ctx.fillRect(0, 0, W * PX, H * PX); }
  } else {
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    ctx.fillStyle = '#2b2140'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { const sx = (i * 73) % W, sy = (i * 41) % 110; ctx.fillStyle = (i + Math.floor(stateT * 2)) % 7 ? '#5a4a7a' : '#fff6c8'; ctx.fillRect(sx, sy, 1, 1); }
    ctx.fillStyle = '#3d2f57'; ctx.fillRect(0, 138, W, 42);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (page.who) {
    // close-up de quien habla, entra deslizándose desde su lado
    const id = page.who, side = STORY_SIDE[id] || 1;
    const slide = Math.max(0, 1 - stateT / 0.25), talking = !storyRevealed();
    const cx = W / 2 + side * 78 + side * slide * 40, base = H - 40;
    const bob = talking ? Math.abs(Math.sin(stateT * 9)) * 1.5 : Math.sin(stateT * 2) * 0.6;
    ctx.globalAlpha = 1 - slide;
    const r = sheet('retrato-' + id);
    if (r) {
      const mood = page.mood || 0;
      const f = talking && Math.floor(stateT * 6) % 2 ? 1 : mood;
      drawFrame(r, Math.min(f, r.n - 1), cx * PX, (base - bob) * PX, -side, 'center');
    } else {
      const s = sheet(id + '-quieto@hd') || sheet(id + '-quieto');
      if (s) drawFrame(s, talking ? 0 : idleFrame(stateT), cx * PX, (base - bob) * PX, -side, 'center', 0, s === sheet(id + '-quieto') ? 2.5 : 1.3);
    }
    ctx.globalAlpha = 1;
  } else if (!vin) {
    // narración sin viñeta: los tres juntitos
    // grandes y parados justo arriba del cuadro de texto (antes quedaban chiquitos y tapados)
    const base = H - (14 + page.text.split('\n').length * 9) - 8;
    ORDER.forEach((id, i) => {
      const s = sheet(id + '-quieto@hd') || sheet(id + '-quieto');
      if (s) drawFrame(s, idleFrame(stateT + i * 1.3), (W / 2 - 95 + i * 95) * PX, base * PX, i === 0 ? 1 : -1, 'center', 0, s === sheet(id + '-quieto') ? 3.4 : 1.7);
    });
  }
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
}
function renderStoryText(pages, idx) {
  if (idx === 0 && prologoFin && prologoFin.e.libro && stateT < 2.4) return;
  const page = Object.assign({}, pages[idx], { text: paraTouch(pages[idx].text) });
  const shown = page.text.slice(0, storyChars());
  const lines = page.text.split('\n'), shownLines = shown.split('\n');
  const who = page.who ? CATS[page.who].name : null;
  const h = 14 + lines.length * 9, y0 = H - h - 6;
  roundRect(12, y0, W - 24, h, 5, 'rgba(255,250,235,0.96)', '#3a2232');
  if (who) {   // etiqueta con el nombre, del lado de quien habla
    const side = STORY_SIDE[page.who] || 1, nw = measure(who, 6.5) + 14;
    const nx = side < 0 ? 20 : W - 20 - nw;
    roundRect(nx, y0 - 9, nw, 12, 4, '#a8434a', '#3a2232');
    txt(who, nx + nw / 2, y0 - 3, 6.5, '#fff6dc', 'center');
  }
  let y = y0 + 11;
  shownLines.forEach(l => { txt(l, who ? 24 : W / 2, y, 6.5, '#3a2232', who ? 'left' : 'center'); y += 9; });
  if (storyRevealed() && Math.floor(stateT * 2) % 2) txt('▼', W - 22, y0 + h - 6, 5, '#3a2232', 'center');
}

function render() {
  vctx.imageSmoothingEnabled = false;
  if (state === 'cargando') { renderCargando(); return; }
  if (state === 'prologo') { renderPrologo(); return; }
  if (state === 'creditos') { renderCreditos(); return; }
  if (state === 'portada') {   // la portada «Kebachones en fuga» (ChatGPT), acercándose despacito
    const img = storyImage('portada-kebachones');
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    if (img) {
      const z = acercaPortada(stateT), bw = W * PX * z, bh = H * PX * z;
      ctx.globalAlpha = Math.min(1, stateT / 1.2);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W * PX, H * PX);
      ctx.drawImage(img, (W * PX - bw) / 2, (H * PX - bh) / 2, bw, bh);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    blit();
    if (stateT > 1.5 && Math.floor(stateT * 2) % 2) txt(isTouch ? 'Toca para empezar   ·   ⌂ elegir capítulo' : 'Enter: empezar   ·   Esc: elegir capítulo', W / 2, H - 9, 7, '#fff6dc', 'center');
    return;
  }
  if (state === 'title') {
    // la sala navideña con los tres jugando (entrada.js); si no carga, el fondo de estrellas
    if (!(typeof renderTitleScene === 'function' && renderTitleScene())) renderStory([{ who: 'nani', text: '' }], 0);
    blit();
    txt('Kebachones en fuga', W / 2, 32, 15, '#ffd27a', 'center');
    txt('La gran aventura de Kebachi, Nani y Tita', W / 2, 48, 7, '#fff6c8', 'center');
    const sv = loadSave();
    const ch = CHAPTERS[menuSel];
    if (ch) {
      txt(`◀   Capítulo ${ch.num}: ${ch.title}   ▶`, W / 2, 66, 7, '#e8dcef', 'center');
      if (ch.partes) {
        const nom = parteSel === 0 ? 'Todo el capítulo (con su historia)' : ch.partes[parteSel - 1].nombre;
        roundRect(W / 2 - 80, 82, 160, 11, 4, 'rgba(30,14,26,0.55)');
        txt(`▲▼  Empezar en: ${nom}`, W / 2, 87.6, 5.5, parteSel ? '#ffd27a' : '#fff6dc', 'center');
      }
      CHAPTERS.forEach((c, i) => {
        vctx.beginPath(); vctx.arc((W / 2 + (i - (CHAPTERS.length - 1) / 2) * 8) * S, 75 * S, (i === menuSel ? 2 : 1.2) * S, 0, 7);
        vctx.fillStyle = i === menuSel ? '#ffd27a' : (sv.done || []).includes(c.num) ? '#7fe08a' : '#8a7aa8'; vctx.fill();
      });
    }
    vctx.fillStyle = 'rgba(30,14,26,0.55)'; vctx.fillRect(0, (H - 13) * S, W * S, 13 * S);
    if (Math.floor(stateT * 2) % 2) txt(isTouch ? '◀ ▶ capítulo  ·  ▼ desde qué parte  ·  ▲ empezar' : '←→ capítulo  ·  ↑↓ desde qué parte  ·  Enter empezar  ·  M música', W / 2, H - 6.3, 6, '#ffffff', 'center');
    return;
  }
  if (state === 'story') {
    renderStory(storyPages, storyIdx);
    renderFundeHistoria();
    blit();
    renderStoryText(storyPages, storyIdx);
    return;
  }
  chapter.render();
  if (state === 'play' && paused) {   // pausa con los controles
    vctx.fillStyle = 'rgba(25,12,28,0.72)'; vctx.fillRect(0, 0, W * S, H * S);
    txt('Pausa', W / 2, 40, 14, '#ffd27a', 'center');
    const lines = isTouch ? ['◀ ▶ caminar     ▲ saltar     ▼ agacharse / ¡Bachonazo! (Kebachi en el aire)',
      'Botón de la patita: cambiar de gato', 'Coman croquetas para no quedarse dormidos. La croqueta dorada da turbo.',
      'A la derecha:  ▶ seguir jugando     ↺ volver a empezar esta parte     ⌂ menú',
      '⏭\uFE0E saltar esta actividad (la historia sigue)'] : ['←→ caminar     ↑ / espacio saltar     ▼ agacharse / ¡Bachonazo! (Kebachi en el aire)',
      'Tab / Q / 1 2 3 cambiar de gato     R volver al principio del rincón     H una pista',
      'Coman croquetas para no quedarse dormidos. La croqueta dorada da turbo.',
      'N  o  ⏭\uFE0E  saltar esta actividad (la historia sigue)', 'M música     Esc menú     P seguir jugando'];
    lines.forEach((l, i) => txt(l, W / 2, 70 + i * 13, 6.5, '#fff6dc', 'center'));
  }
  if (state === 'win') {
    const a = Math.min(1, stateT / 1.2);
    vctx.fillStyle = `rgba(43,33,64,${a})`; vctx.fillRect(0, 0, W * S, H * S);
    if (a >= 1) {
      txt(`¡Capítulo ${chapter.num} completado!`, W / 2, 70, 11, '#ffd27a', 'center');
      txt(chapter.score(), W / 2, 90, 7, '#fff6c8', 'center');
      if (Math.floor(stateT * 2) % 2) txt(isTouch ? 'Toca para continuar' : 'Presiona Enter', W / 2, 110, 6, '#ffffff', 'center');
    }
  }
}
function afterWin() {
  const next = CHAPTERS.find(c => c.num === chapter.num + 1);
  if (next) pedirFondos(next.num);   // se van cargando mientras ven las viñetas
  startStory(chapter.outro, () => { if (next) { menuSel = CHAPTERS.indexOf(next); startChapter(next); } else if (chapter.creditos) startCreditos(chapter.creditos()); else { state = 'title'; stateT = 0; } });
}

// ---------- Bucle principal ----------
let last = performance.now(), accT = 0;
function frame(now) {
  accT += Math.min(0.1, (now - last) / 1000); last = now;
  while (accT >= 1 / 60) {
    if (state === 'win') { stateT += 1 / 60; if (pressed.Escape) { state = 'title'; stateT = 0; } else if (stateT > 1.6 && inp.confirm()) afterWin(); }
    else if (hitStop > 0) hitStop -= 1 / 60;
    else update(1 / 60);
    accT -= 1 / 60; clearPressed();
  }
  render(); updateBotones();
  if (typeof musicTick === 'function') musicTick();
  requestAnimationFrame(frame);
}
// arranca cuando ya cargaron todos los capítulos (cap2.js, cap3.js, ...)
addEventListener('load', () => {
  CHAPTERS.sort((a, b) => a.num - b.num);
  const i = CHAPTERS.findIndex(c => c.num === loadSave().next);   // el menú arranca en el capítulo que sigue
  if (i >= 0) menuSel = i;
  if (storyImage('portada-kebachones')) { state = 'portada'; stateT = 0; }   // la portada → Enter → el cuento (prologo.js) → Capítulo 1
  pedirFondos(1);   // el cuento se va cargando mientras ven la portada
  last = performance.now(); requestAnimationFrame(frame);
});
