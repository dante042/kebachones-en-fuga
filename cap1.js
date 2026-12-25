'use strict';
// =====================================================================
//  Capítulo 1 — La gran fuga (Nochebuena en el depa de Ginebra)
//  Una sola vuelta CONTINUA por el depa: escritorio → árbol y piano → sillón → librero → tele → comedor.
//  Cada rincón está pintado por ChatGPT a partir de las fotos de Dante y Diana (juego/fondos/);
//  van uno junto al otro y la cámara sigue al gato. Entre rincones hay una esquina, y la pared
//  invisible de la esquina se abre cuando llegan los TRES. Se escapan por la ventana del comedor.
//  Unidades: 320 x 180 (cada unidad = 4 píxeles de la pantalla interna de 1280 x 720).
//  El mismo motor ("mundo de rincones") lo usa Ginebra en el Capítulo 2, una pantalla a la vez.
// =====================================================================

// gatos a la escala nueva (más grandes, más rápidos y con más gravedad)
const K1 = 1.5;
const CATS1 = {
  kebachi: Object.assign({}, CATS.kebachi, { w: 24, h: 26, speed: 95, jumpH: 40, grav: 950, k: K1 }),
  nani: Object.assign({}, CATS.nani, { w: 20, h: 23, speed: 120, jumpH: 50, grav: 950, k: K1 }),
  tita: Object.assign({}, CATS.tita, { w: 17, h: 16, speed: 105, jumpH: 34, grav: 950, k: K1 }),
};

// fondos pintados: solo se cargan los del capítulo que se juega (en un iPhone todos juntos no caben en la memoria)
const FONDOS1 = {};
const FONDOS_CAP = {   // con qué empieza el nombre de los fondos de cada capítulo (si agregas un fondo nuevo, que caiga en alguno)
  0: ['portada-', 'fondo-depa-sillon'],   // portada y menú: siempre
  1: ['fondo-casa-', 'vineta-libro-', 'vineta-nochebuena', 'vineta-ninas-', 'vineta-fuga-'],
  2: ['fondo-gva2-', 'paisaje-1-', 'paisaje-2-', 'paisaje-3-', 'paisaje-4-', 'paisaje-5-', 'paisaje-6-', 'vineta-milan-'],
  3: ['fondo-mil-', 'vineta-avion-'],
  4: ['paisaje-vuelo-', 'vineta-paris-'],
  5: ['fondo-eiffel-', 'paisaje-vuelo-3-', 'postal-', 'vineta-cima', 'vineta-final-'],
  6: ['vineta-nochebuena', 'vineta-fuga-2', 'vineta-milan-', 'vineta-avion-', 'vineta-paris-', 'vineta-cima', 'postal-', 'vineta-final-'],   // los créditos
};
const fondosDe = n => Object.keys(typeof FONDO_DATA !== 'undefined' ? FONDO_DATA : {}).filter(k => (FONDOS_CAP[n] || []).some(p => k.startsWith(p)));
function pedirFondos(n) {
  for (const k of fondosDe(n)) if (!FONDOS1[k]) {
    const img = new Image(); let intentos = 0;
    img.onload = () => { img.ok = true; };
    img.onerror = () => { if (intentos++ < 2) setTimeout(() => { img.src = FONDO_DATA[k] + '?r=' + intentos; }, 600); else img.fallo = true; };   // si de plano no llega, sale el dibujo de respaldo
    img.src = FONDO_DATA[k]; FONDOS1[k] = img;
  }
}
function soltarFondos(n) {   // libera los de otros capítulos
  const quedan = new Set([...fondosDe(0), ...fondosDe(n)]);
  for (const k of Object.keys(FONDOS1)) if (!quedan.has(k)) { const img = FONDOS1[k]; img.onload = img.onerror = null; img.ok = false; img.src = ''; delete FONDOS1[k]; }
}
const avanceFondos = n => { const ks = fondosDe(n); return ks.length ? ks.filter(k => FONDOS1[k] && (FONDOS1[k].ok || FONDOS1[k].fallo)).length / ks.length : 1; };
pedirFondos(0);

// ---------- Los ocho rinconcitos ----------
// solid: [x, y, w, h, tipo, extra]   one = plataforma que se atraviesa desde abajo
const one = (x, y, w, extra) => Object.assign({ x, y, w, h: 4, type: 'ledge', oneway: true }, extra);
const block = (x, y, w, h, type, extra) => Object.assign({ x, y, w, h, type }, extra);

// La casa es UN panorama de 6 tramos pintados de corrido (fondo-casa-1..6): ya no hay esquinas entre rincones.
// Medidas sacadas de las imágenes con cuadrícula (cada tramo = 320 × 180). El piso está en 160 en todos.
// Retos: cada gato tiene dos → Kebachi: caja del escritorio y Bachonazo de la tele · Tita: llave bajo la mesita
// y control remoto bajo el sillón · Nani: llave arriba del librero y seguro de la ventana.
const ROOMS1 = [
  { // 1. el escritorio: salen del túnel; Kebachi empuja la caja para que Tita alcance la silla
    name: 'El escritorio', bg: 'fondo-casa-1', floor: 160, spawn: [0, 4, 8], panorama: true, abierto: true,
    tips: ['Kebachi (1) es el único que empuja cajas: ponlo a la izquierda de la caja y camina a la derecha.', 'Dejen la caja debajo de la silla: así Tita (3) brinca caja → silla → escritorio → rascador.', 'Desde arriba del rascador se brinca la reja. Si la caja se fue para otro lado, aprieten R y vuelve a su lugar.'],
    solids: () => [
      one(63, 99, 20),                       // el farolito (Tita no llega desde el piso ni desde la caja sin mover)
      one(118, 128, 64),                     // asiento de la silla (desde el piso: Kebachi y Nani sí, Tita no)
      one(96, 100, 148),                     // el escritorio
      one(180, 59, 40),                      // arriba del monitor
      one(250, 138, 46), one(254, 105, 40),  // el rascador: abajo y arriba (33 de diferencia: Tita no llega, Kebachi sí)
      // la caja de cartón, junto al túnel: Kebachi sale y la empuja a la derecha hasta la silla
      block(30, 138, 24, 22, 'crate', { box: true, vy: 0, minX: 30, maxX: 150 }),   // minX = donde empieza: nunca se atora a la izquierda (detrás siempre cabe Kebachi)
      // la reja para gatos al final del escritorio: se brinca desde arriba del rascador (desde el piso, solo Nani)
      block(304, 104, 8, 56, 'gate'),
    ],
    emerge: true,
    onUpdate: () => {   // aviso cuando la caja ya quedó debajo de la silla
      const c = solids.find(o => o.type === 'crate');
      if (c && !c.avisado && c.x >= 100) { c.avisado = true; sfx.click(); banner = { text: '¡La caja quedó en la silla! Ahora Tita (3) sube: caja → silla → escritorio → rascador.', t: 5 }; }
    },
    keyboard: { x: 142, w: 46, y: 100 },
    kibbles: [[58, 132], [73, 93], [150, 122], [125, 94], [170, 94], [220, 94], [198, 53], [274, 101], [262, 132], [60, 154]],
    exit: { x: 252, y: 66, w: 44, h: 41 },
    hints: [
      { x: 0, w: 70, text: '¡Nochebuena! ←→ caminar · ↑ saltar · Tab cambia de gato. Para pasar la reja de la derecha, brinquen desde arriba del rascador.' },
      { x: 70, w: 30, text: 'La barrita bajo cada gato es su energía: coman croquetas (¡ñam!) para no quedarse dormidos.' },
      { x: 140, w: 50, y: 100, text: '¡Clic, clic! Caminar sobre el teclado hace ruido...' },
      { x: 80, w: 30, y: 160, text: 'Tita (3) no alcanza la silla... Kebachi (1): empuja la caja de cartón hasta la silla (→).' },
    ],
  },
  { // 2. el piano y el árbol: Tita se mete bajo la mesita de los regalos por la llave
    name: 'El piano y el árbol', bg: 'fondo-casa-2', floor: 160, spawn: [8, 30, 60], panorama: true,
    tips: ['Algo brilla debajo de la mesita de los regalos...', 'Solo Tita (3) cabe debajo de la mesita: cámbienla con Tab (o 3) y métanla ahí.', 'Con la llave se abre la reja. Luego pasan los TRES a la derecha.'],
    solids: () => [
      one(14, 75, 36),                                         // el pizarrón
      one(62, 117, 26),                                        // el banquito
      one(92, 142, 26), one(95, 127, 28), one(100, 110, 30),   // la escalerita
      one(54, 93, 100), one(58, 69, 98),                       // las teclas y la tapa del piano
      one(140, 133, 22), one(157, 141, 24),                    // regalos
      one(146, 118, 28), one(205, 110, 30), one(152, 90, 24), one(204, 80, 24), one(160, 62, 22), one(196, 50, 22), one(176, 28, 26),   // ramas del árbol
      block(206, 137, 90, 6, 'mesita'),                        // debajo quedan 17: solo Tita
      block(296, 96, 8, 64, 'gate', { id: 'gate' }), block(296, -200, 8, 296, 'pared'),
    ],
    keyboard: { x: 54, w: 100, y: 93, piano: true },
    keyAt: { x: 251, y: 152, msg: '¡Tita encontró la llave debajo de la mesita de los regalos!' },
    kibbles: [[24, 69], [75, 111], [112, 104], [80, 63], [130, 63], [160, 112], [218, 104], [163, 84], [214, 74], [188, 22, 'oro'], [251, 130], [175, 152], [288, 152]],
    exit: { x: 304, y: 96, w: 16, h: 64 },
    hints: [
      { x: 60, w: 90, y: 93, text: '¡El piano suena! Caminen sobre las teclas.' },
      { x: 150, w: 50, text: 'Algo brilla debajo de la mesita de los regalos... solo Tita (3) cabe ahí.' },
      { x: 262, w: 30, text: 'La reja está cerrada. ¿Dónde estará la llave?' },
    ],
  },
  { // 3. el sillón: la aspiradora cuida la salida; Tita encuentra el control remoto debajo del sillón
    name: 'El sillón', bg: 'fondo-casa-3', floor: 160, spawn: [14, 26, 38], panorama: true,
    tips: ['La aspiradora no deja pasar... ¿habrá algo para apagarla?', 'Debajo del sillón brilla el control remoto. Solo Tita (3) cabe por debajo.', 'Kebachi y Nani pueden esperar arriba del sillón mientras Tita va por el control.'],
    solids: () => [
      one(44, 99, 14),                         // el brazo del sillón
      one(56, 88, 200),                        // el respaldo
      one(86, 76, 134),                        // la repisa de la ventana (con Winnie Pooh)
      one(56, 128, 150), one(206, 131, 68),    // el asiento y el chaise
      block(56, 139, 218, 4, 'sofa'),          // el cuerpo del sillón: debajo quedan 17 (solo Tita pasa por debajo)
      one(240, 56, 24),                        // la lámpara de pie
    ],
    roombas: [{ x: 290, min: 278, max: 316, vx: 32, tag: 'sillon', base: 300 }],
    remoteAt: { x: 150, y: 154, msg: '¡Tita encontró el control remoto debajo del sillón! La aspiradora se apaga y se va a su base.' },
    kibbles: [[50, 93], [100, 82], [160, 82], [220, 82], [130, 70], [180, 70], [252, 50, 'oro'], [80, 122], [150, 122], [230, 125], [110, 154], [200, 154]],
    exit: { x: 290, y: 110, w: 30, h: 50 },
    ready: () => !roombas.some(q => q.tag === 'sillon' && !q.off),
    notReady: [0, 'La aspiradora no nos deja pasar... ¿y si la apagamos con el control?'],
    hints: [
      { x: 0, w: 50, text: '¡La aspiradora cuida la salida! Debajo del sillón brilla algo... solo Tita (3) cabe ahí.' },
    ],
  },
  { // 4. el librero: Nani sube hasta arriba por la llave
    name: 'El librero', bg: 'fondo-casa-4', floor: 160, spawn: [10, 30, 50], panorama: true,
    tips: ['La llave de la reja está hasta arriba del librero.', 'Solo Nani (2) llega: súbanla a una repisa y hagan doble salto (↑ y otra vez ↑ en el aire).'],
    solids: () => [
      one(62, 135, 106), one(62, 114, 106),   // las repisas de abajo
      one(60, 38, 110),                       // arriba del librero (desde la repisa: solo con doble salto)
      block(296, 96, 8, 64, 'gate', { id: 'gate' }), block(296, -200, 8, 296, 'pared'),
    ],
    keyAt: { x: 115, y: 31, msg: '¡Nani encontró la llave hasta arriba del librero!' },
    kibbles: [[80, 129], [140, 129], [90, 108], [150, 108], [100, 32], [150, 32], [230, 154], [270, 154], [30, 154]],
    exit: { x: 304, y: 96, w: 16, h: 64 },
    hints: [
      { x: 170, w: 60, text: 'La llave de la reja está hasta arriba del librero. Solo Nani (2) llega: ¡doble salto!' },
    ],
  },
  { // 5. la tele: ¡Bachonazo! a la torre de cajas
    name: 'La tele', brincoFacil: true, bg: 'fondo-casa-5', floor: 160, spawn: [10, 30, 50], panorama: true,
    tips: ['Esa torre de cajas no se puede brincar: hay que romperla. ¡Eso le toca a Kebachi (1)!', 'Con Kebachi (1), empujen las cajas sin soltar la flecha → hasta que se caigan. O brinquen arriba de ellas y aprieten ▼: ¡Bachonazo!'],
    solids: () => [
      one(50, 143, 18), one(52, 74, 14),     // la base y el gorro del cascanueces
      one(66, 114, 88), one(72, 60, 78),     // el mueble y arriba de la tele
      block(170, 103, 32, 57, 'cajas', { breakable: true, slamOnly: true, breakMsg: '¡BACHONAZO!' }),
      block(202, -200, 16, 297, 'pared'),    // no se puede brincar la torre: hay que romperla
    ],
    kibbles: [[59, 137], [90, 108], [130, 108], [110, 54, 'oro'], [186, 97], [250, 154], [290, 154]],
    exit: { x: 290, y: 100, w: 30, h: 60 },
    hints: [
      { x: 110, w: 50, text: '¡Una torre de cajas! Kebachi (1) la rompe: brinca encima y aprieta ▼ (¡Bachonazo!)' },
    ],
  },
  { // 6. el comedor: Nani quita el seguro y se escapan por la ventana
    name: 'El comedor', bg: 'fondo-casa-6', floor: 160, spawn: [10, 30, 50], panorama: true,
    tips: ['La ventana tiene un seguro rojo arriba.', 'Suban a Nani (2) a la mesa y hagan doble salto para tocar el seguro.', 'Con la ventana abierta, súbanse los TRES a la mesa, junto a la ventana (donde está la estrellita).'],
    solids: () => [
      one(52, 108, 28), one(52, 33, 25),      // la barra de la cocina y la alacena
      one(103, 122, 26),                      // el banquito
      one(150, 133, 36), one(192, 133, 36),   // las sillas de Santa
      one(125, 104, 122),                     // la mesa
      one(127, 53, 68),                       // la lámpara de 4 focos
    ],
    ventana: { x: 206, y: 40, w: 35, h: 62, dibujo: false, latch: { x: 217, y: 22, w: 12, h: 10 } },
    kibbles: [[66, 102], [64, 27], [116, 116], [150, 98], [180, 98], [230, 98], [160, 47, 'oro'], [168, 127], [210, 127], [280, 154]],
    exit: { x: 204, y: 64, w: 40, h: 40 },
    ready: () => ventana1 && ventana1.open >= 1,
    notReady: [1, 'La ventana tiene seguro allá arriba... ¡yo llego con doble salto!'],
    hints: [
      { x: 100, w: 60, text: '¡La ventana! Tiene un seguro arriba: solo Nani (2) llega, desde la mesa con doble salto.' },
    ],
  },
];

// ---------- Estado: un "mundo" de rincones puestos uno junto al otro ----------
let WORLD = [], worldW = W, seg1 = 0, R1 = null, fade1 = 0, fadeDir1 = 0, kibbleAtWorld1 = 0, roomBanner1 = 0;
let steams1 = [], keyboards1 = [], ventana1 = null, keyT1 = 0, cam1 = 0;
let QUEUE1 = [], world1 = 0, roomsDone = null, continuous1 = false;
let pops1 = [];
let tipT1 = 0, tipIdx1 = 0;   // pistas: salen solas si se tardan (y con la tecla H)   // textitos que flotan ("¡Ñam!")
// energía: el gato que controlas se cansa al moverse; los que descansan la recuperan
const ENERGIA = { gasta: 1.1, descansa: 2.2, croqueta: 15, dormir: 4, turbo: 8 };
const RW = () => worldW;
const segAt = x => WORLD.find(s => x < s.x0 + s.w) || WORLD[WORLD.length - 1];
// compatibilidad (Ginebra y las pruebas): el rincón donde está el gato activo
let room1 = 0;

function spillKibbles(s) {
  for (let i = 0; i < BOLSA1; i++) {
    kibbles.push({ x: s.x + s.w / 2, y: s.y + 10, vx: (rnd() - 0.5) * 140, vy: -80 - rnd() * 90, got: false, fall: true });
  }
}
const BOLSA1 = 8;   // croquetas que salen de una bolsa (el rincón del café ya no está; queda por si se usa)

// startRooms(rincones, alTerminar, croquetasExtra, continuo)
//   continuo = true → todos los rincones forman un solo mundo largo (Capítulo 1)
//   continuo = false → una pantalla a la vez, con transición a negro (Ginebra, Capítulo 2)
function startRooms(rooms, done, extra = 0, continuous = false) {
  roomsDone = done; continuous1 = continuous;
  QUEUE1 = continuous ? [rooms] : rooms.map(r => [r]);
  kibbleGot = 0;
  kibbleTotal = rooms.reduce((a, r) => a + r.kibbles.length, 0) + extra;
  playTime = 0; active = 0;
  buildWorld(0);
}
function startCap1() { startRooms(ROOMS1, winChapter, 0, true); }
function enterRoom1(i) { buildWorld(i); }   // para las pruebas

function offsetRect(o, dx) { return Object.assign({}, o, { x: o.x + dx }); }

function buildWorld(wi) {
  world1 = wi;
  const rooms = QUEUE1[wi];
  let x0 = 0;
  WORLD = rooms.map((r, i) => { const s = { r, i, x0, w: r.width || W, open: !!r.abierto }; x0 += s.w; return s; });
  worldW = x0;
  kibbleAtWorld1 = kibbleGot;
  solids = [
    { x: -20, y: -200, w: 20, h: 400, type: 'edge' },
    { x: worldW, y: -200, w: 20, h: 400, type: 'edge' },
  ];
  kibbles = []; roombas = []; switches = []; hints = []; steams1 = []; keyboards1 = []; ventana1 = null;
  for (const S of WORLD) {
    const r = S.r, dx = S.x0, last = S.i === WORLD.length - 1;
    solids.push({ x: dx - (S.i === 0 ? 20 : 0), y: r.floor, w: S.w + (S.i === 0 ? 20 : 0) + (last ? 20 : 0), h: 60, type: 'floor', seg: S.i });
    for (const s of r.solids()) {
      const o = offsetRect(s, dx);
      o.seg = S.i; o.floorY = r.floor;
      if (o.id) o.id = o.id + '@' + S.i;
      if (o.box) { o.minX += dx; o.maxX += dx; o.ox = o.x; o.oy = o.y; }
      solids.push(o);
    }
    if (!last && !r.abierto) solids.push({ x: dx + S.w - 1, y: -200, w: 2, h: 400, type: 'seam', seg: S.i });   // esquina: se abre con los tres (abierto: sin pared invisible)
    S.exit = offsetRect(r.exit, dx);
    for (const [x, y, oro] of r.kibbles) kibbles.push({ x: x + dx, y, got: false, gold: oro === 'oro' });
    for (const q of r.roombas || []) {
      // skin: otro dibujo (la barredora amarilla de la estación); si todavía no existe, queda la aspiradora
      const sk = q.skin && sheet(q.skin) ? q : { w: 34, h: 10 };
      roombas.push({ x: q.x + dx, y: (q.floorY || r.floor) - sk.h, w: sk.w, h: sk.h, vx: q.vx, min: q.min + dx, max: q.max + dx, skin: sk.skin, tag: q.tag, base: (q.base || q.x) + dx, off: false });
    }
    if (r.remoteAt) switches.push({ x: r.remoteAt.x - 6 + dx, y: r.remoteAt.y - 4, w: 12, h: 8, type: 'remote', sprite: 'objeto-control-remoto', target: null, on: false, msg: r.remoteAt.msg, onPick: () => roombas.forEach(q => { if (q.tag && r.roombas.some(z => z.tag === q.tag)) q.off = true; }) });
    if (r.keyAt) switches.push({ x: r.keyAt.x - 5 + dx, y: r.keyAt.y - 4, w: 10, h: 8, type: 'key', target: 'gate@' + S.i, on: false, msg: r.keyAt.msg });
    for (const h of r.hints) hints.push(Object.assign({ done: false }, h, { x: h.x + dx }));
    if (r.steam) steams1.push(Object.assign({ t: 0, puff: false }, offsetRect(r.steam, dx)));
    if (r.keyboard) keyboards1.push(offsetRect(r.keyboard, dx));
    if (r.ventana) ventana1 = Object.assign({ open: 0, on: false }, offsetRect(r.ventana, dx), { latch: offsetRect(r.ventana.latch, dx) });
  }
  solids.forEach(s => { s.active = true; });
  placeCats(WORLD[0]);
  if (WORLD[0].r.emerge) cats.forEach((c, n) => { c.emerge = 0.4 + n * 0.55; });
  particles = []; bubbles = []; pops1 = [];
  shake = 0; banner = null; winTimer = 0; keyT1 = 0;
  seg1 = 0; R1 = WORLD[0].r; room1 = continuous1 ? 0 : wi;
  roomBanner1 = 2.6; cam1 = 0;
  fade1 = 1; fadeDir1 = -1;   // aparece desde negro
  if (R1.onEnter) R1.onEnter();
}
function placeCats(S) {
  const F = S.r.floor;
  cats = ORDER.map((id, n) => {
    const d = CATS1[id];
    return { id, def: d, x: S.x0 + S.r.spawn[n], y: F - d.h, w: d.w, h: d.h, vx: 0, vy: 0,
      onGround: true, coyote: 0, jumpsLeft: d.jumps, face: 1, anim: rnd() * 3, inv: 0, kb: 0,
      slam: false, pushing: false, sense: false, inExit: false, energy: 100, sleep: 0, turbo: 0, yawnT: 3 };
  });
}
// R: los tres vuelven al principio del rincón donde estás (lo que ya resolvieron se queda resuelto)
function resetSeg1() {
  const S = WORLD[seg1], act = active;
  placeCats(S); active = act;
  for (const o of solids) if (o.box && o.seg === S.i && !o.avisado) { o.x = o.ox; o.y = o.oy; o.vy = 0; }   // la caja vuelve a su lugar
  bubbles = []; banner = { text: 'Volvieron al principio de este rincón.', t: 2 };
}

// Saltar SOLO el rincón donde están: pasan al siguiente; si es el último, sigue lo de siempre (viñetas e historia)
function saltarRincon() {
  if (fadeDir1 > 0) return;
  if (seg1 === WORLD.length - 1) { fadeDir1 = 1; sfx.win(); return; }
  const wall = solids.find(s => s.type === 'seam' && s.seg === seg1);
  if (wall) wall.active = false;
  WORLD[seg1].open = true;
  seg1++; R1 = WORLD[seg1].r; if (continuous1) room1 = seg1;
  placeCats(WORLD[seg1]); bubbles = []; winTimer = 0; tipT1 = 0; tipIdx1 = 0; roomBanner1 = 2.6;
  banner = { text: `Siguiente rincón: ${R1.name}`, t: 2.5 };
  cam1 = Math.max(0, Math.min(RW() - W, WORLD[seg1].x0));
}

function knock(c, fromX, msg) {
  const dir = c.x + c.w / 2 < fromX ? -1 : 1;
  c.vx = dir * 190; c.vy = -230; c.kb = 0.35; c.inv = 1.2;
  meow(c.def.pitch); say(c, msg, 1.2);
}
function sparkle(x, y, w, h, n = 18, c = '#fff6c8') {
  for (let i = 0; i < n; i++) particles.push({ x: x + rnd() * w, y: y + rnd() * h, vx: (rnd() - 0.5) * 60, vy: -rnd() * 60, life: 0.8, c, s: 1 });
}

function cap1Update(dt) {
  playTime += dt;
  // transición (solo al terminar un mundo)
  if (fadeDir1 !== 0) {
    fade1 += fadeDir1 * dt * 2.2;
    if (fadeDir1 < 0 && fade1 <= 0) { fade1 = 0; fadeDir1 = 0; }
    if (fadeDir1 > 0 && fade1 >= 1) {
      if (world1 + 1 < QUEUE1.length) buildWorld(world1 + 1);
      else { fadeDir1 = 0; (roomsDone || winChapter)(); }
      return;
    }
    if (fadeDir1 > 0) return;
  }
  if (pressed.KeyR) { resetSeg1(); return; }

  // cambiar de gato
  let sw = -1;
  if (inp.swap()) sw = (active + 1) % 3;
  if (pressed.Digit1) sw = 0; if (pressed.Digit2) sw = 1; if (pressed.Digit3) sw = 2;
  if (sw >= 0 && sw !== active) {
    active = sw; sfx.swap(); const c = cats[active];
    say(c, c.def.lines[Math.floor(rnd() * c.def.lines.length)]);
  }

  // al empezar, salen del túnel uno por uno
  for (const c of cats) if (c.emerge > 0) {
    c.emerge -= dt; c.kb = Math.max(c.kb, 0.05); c.vx = 0;
    if (c.emerge <= 0) { c.vx = 80; c.kb = 0.5; c.emerge = 0; meow(c.def.pitch); }
  }

  for (const s of solids) if (s.tiembla > 0) s.tiembla -= dt;
  updateBoxes(dt);
  cats.forEach((c, i) => updateCat(c, i === active, dt));

  // energía, sueño y turbo
  cats.forEach((c, i) => {
    const ctrl = i === active;
    if (c.sleep > 0) {
      c.sleep -= dt; c.kb = Math.max(c.kb, 0.05); c.vx *= 0.85;
      if (c.sleep <= 0) { c.sleep = 0; c.energy = 35; say(c, '¡Ya desperté! Necesito croquetas...', 2); }
      return;
    }
    if (c.turbo > 0) {
      c.turbo -= dt;
      if (rnd() < 0.5) particles.push({ x: c.x + rnd() * c.w, y: c.y + c.h - rnd() * 20, vx: (rnd() - 0.5) * 20, vy: -20 - rnd() * 30, life: 0.6, c: rnd() < 0.5 ? '#ffe27a' : '#fff6c8', s: 1, float: true });
    } else if (ctrl && (Math.abs(c.vx) > 10 || !c.onGround)) c.energy -= dt * ENERGIA.gasta;
    else if (!ctrl) c.energy += dt * ENERGIA.descansa;
    c.energy = Math.max(0, Math.min(100, c.energy));
    if (c.energy <= 0) {
      c.sleep = ENERGIA.dormir; c.vx = 0; meow(c.def.pitch * 0.8);
      say(c, 'Zzz... (cambia de gato con Tab mientras despierta)', 3);
    }
    c.spdMul = c.turbo > 0 ? 1.25 : c.energy < 20 ? 0.8 : 1;
    c.brincoFacil = c.id === 'kebachi' && !!segAt(c.x + c.w / 2).r.brincoFacil;   // en la tele, Kebachi llega a las cajas desde el piso, aun con un toquecito
    c.jumpMul = c.brincoFacil ? 1.75 : c.turbo > 0 ? 1.15 : 1;
    c.yawnT -= dt;
    if (ctrl && c.energy < 20 && c.yawnT <= 0) { c.yawnT = 7; say(c, 'Aaaah... qué sueño. ¿Croquetas?', 2); }
  });

  // ¿en qué rincón está el gato activo?
  const ac = cats[active];
  const S = segAt(ac.x + ac.w / 2);
  if (S.i !== seg1) { seg1 = S.i; R1 = S.r; roomBanner1 = 2.6; if (continuous1) room1 = S.i; tipT1 = 0; tipIdx1 = 0; }
  // pistas: si se tardan en un rincón sale una (y luego otra más clara); con H piden una cuando quieran
  if (R1.tips && R1.tips.length && !(S.open && !S.r.abierto)) {
    tipT1 += dt;
    const pedir = pressed.KeyH, toca = tipT1 > (tipIdx1 === 0 ? 30 : 22);
    if (pedir || (toca && tipIdx1 < R1.tips.length)) {
      banner = { text: '💡 ' + R1.tips[Math.min(tipIdx1, R1.tips.length - 1)], t: 7 };
      tipIdx1 = Math.min(tipIdx1 + 1, R1.tips.length); tipT1 = 0;
      if (pedir && tipIdx1 >= R1.tips.length) tipIdx1 = 0;   // con H dan la vuelta
    }
  }

  // aspiradoras
  for (const r of roombas) {
    if (r.off) { const d = r.base - r.x; r.x += Math.sign(d) * Math.min(Math.abs(d), 40 * dt); continue; }   // apagada: se va a su base
    r.x += r.vx * dt;
    if (r.x < r.min || r.x > r.max) { r.vx *= -1; r.x = Math.max(r.min, Math.min(r.max, r.x)); }
    for (const c of cats) if (c.inv <= 0 && overlap(c, r)) knock(c, r.x + r.w / 2, '¡MIAU!');
  }
  // vapor de la cafetera
  for (const st of steams1) {
    st.t = (st.t + dt) % st.period;
    st.puff = st.t > st.period - st.on;
    if (st.puff) {
      if (rnd() < 0.6) particles.push({ x: st.x + rnd() * st.w, y: st.y + st.h - rnd() * 6, vx: (rnd() - 0.5) * 20, vy: -40 - rnd() * 40, life: 0.8, c: 'rgba(255,255,255,0.8)', s: 2, float: true });
      for (const c of cats) if (c.inv <= 0 && overlap(c, st)) knock(c, st.x + st.w / 2, '¡Fff! ¡Quema!');
    }
  }
  // Tita presiente el peligro
  const tita = cats[2];
  const tx = tita.x + tita.w / 2;
  tita.sense = roombas.some(r => Math.abs(r.x + r.w / 2 - tx) < 70) ||
    steams1.some(st => Math.abs(st.x - tx) < 60 && st.t > st.period - st.on - 0.9);

  // teclado que hace clic
  for (const kb of keyboards1) {
    for (const c of cats) if (c.onGround && Math.abs(c.vx) > 10 && c.y + c.h === kb.y && c.x + c.w > kb.x && c.x < kb.x + kb.w) {
      c.clickT = (c.clickT || 0) - dt;
      if (c.clickT <= 0) {
        if (kb.piano) {   // el piano: una nota según dónde va el gato (escala pentatónica, siempre suena bonito)
          const NOTAS = [523, 587, 659, 784, 880, 1047, 1175];
          const f = NOTAS[Math.max(0, Math.min(6, Math.floor((c.x + c.w / 2 - kb.x) / kb.w * 7)))];
          tone('triangle', f, f, 0.3, 0.07); c.clickT = 0.22;
        } else { sfx.click(); c.clickT = 0.13; }
      }
    }
  }

  // croquetas (las que se tiran de la bolsa caen al piso de su rincón)
  for (const k of kibbles) {
    if (k.fall) {
      k.vy += 600 * dt; k.x += k.vx * dt; k.y += k.vy * dt;
      const KS = segAt(k.x);
      k.x = Math.max(KS.x0 + 6, Math.min(KS.x0 + KS.w - 6, k.x));
      if (k.y >= KS.r.floor - 3) { k.y = KS.r.floor - 3; k.fall = false; }
    }
    if (k.got) continue;
    for (const c of cats) if (overlap(c, { x: k.x - 5, y: k.y - 5, w: 10, h: 10 })) {
      k.got = true; kibbleGot++; sfx.coin();
      for (let i = 0; i < 6; i++) particles.push({ x: k.x, y: k.y, vx: (rnd() - 0.5) * 80, vy: -rnd() * 80, life: 0.5, c: i % 2 ? '#ffe27a' : '#a5693a', s: 1 });
      if (k.gold) {
        c.energy = 100; c.turbo = ENERGIA.turbo; c.sleep = 0; sfx.win();
        banner = { text: `¡Croqueta dorada! ${c.def.name} tiene turbo: más rápido y más alto.`, t: 3.5 };
        pops1.push({ x: k.x, y: k.y - 4, t: 1.2, text: '¡Turbo!', gold: true });
        sparkle(k.x - 8, k.y - 8, 16, 16, 24, '#ffe27a');
      } else {
        c.energy = Math.min(100, c.energy + ENERGIA.croqueta);
        pops1.push({ x: k.x, y: k.y - 4, t: 0.9, text: '¡Ñam!' });
      }
      break;
    }
  }
  // llave → se abre la reja de ese rincón
  for (const s of switches) {
    if (s.on) continue;
    if (cats.some(c => overlap(c, s))) {
      s.on = true; sfx.click(); banner = { text: s.msg, t: 4 }; keyT1 = 1;
      if (s.onPick) s.onPick();
      solids.forEach(o => { if (o.id === s.target) { o.active = false; sparkle(o.x, o.y, o.w, o.h); } });
    }
  }
  keyT1 = Math.max(0, keyT1 - dt);
  // la ventana del comedor: Nani quita el seguro y se abre
  if (ventana1) {
    const v = ventana1;
    if (!v.on && cats.some(c => overlap(c, v.latch))) {
      v.on = true; sfx.click(); meow(1.2);
      banner = { text: '¡Nani quitó el seguro! ¡La ventana se abre! Súbanse los TRES a la mesa, junto a la ventana.', t: 5 };
    }
    if (v.on && v.open < 1) {
      v.open = Math.min(1, v.open + dt * 1.2);
      if (v.open >= 1) { sfx.win(); sparkle(v.x, v.y, v.w, v.h, 24, '#ffffff'); }
    }
    if (v.open > 0.3 && rnd() < 0.6) particles.push({ x: v.x + rnd() * v.w, y: v.y + rnd() * v.h * 0.8, vx: -15 - rnd() * 25, vy: 10 + rnd() * 15, life: 2.5, c: '#ffffff', s: rnd() < 0.4 ? 1 : 0.5, float: true });
  }
  if (R1.onUpdate) R1.onUpdate(dt);
  // nieve que cae (rincones de afuera)
  if (R1.snow && rnd() < 0.35) particles.push({ x: cam1 + rnd() * 330 - 10, y: -4, vx: -4 - rnd() * 6, vy: 14 + rnd() * 10, life: 12, c: 'rgba(255,255,255,0.85)', s: rnd() < 0.3 ? 1 : 0.5, float: true });
  // pistas
  for (const h of hints) if (!h.done && ac.x + ac.w > h.x && ac.x < h.x + h.w && (!h.y || Math.abs(ac.y + ac.h - h.y) < 2)) { h.done = true; banner = { text: h.text, t: 5.5 }; }

  // salida de cada rincón: los tres juntos → se abre la esquina (o se acaba el mundo)
  const SE = WORLD[seg1];
  cats.forEach(c => { c.inExit = overlap(c, SE.exit); });
  const ready = !R1.ready || R1.ready();
  const lastSeg = seg1 === WORLD.length - 1;
  if (!SE.open && cats.every(c => c.inExit) && ready) {
    winTimer += dt;
    if (winTimer > 0.4) {
      winTimer = 0;
      if (lastSeg) { if (fadeDir1 === 0) { fadeDir1 = 1; sfx.win(); } }
      else {
        SE.open = true; sfx.win();
        const wall = solids.find(s => s.type === 'seam' && s.seg === seg1);
        if (wall) { wall.active = false; sparkle(wall.x - 6, 40, 12, 120, 26); }
        banner = { text: `¡Vamos! Siguiente rincón: ${WORLD[seg1 + 1].r.name}`, t: 2.5 };
      }
    }
  } else {
    winTimer = 0;
    if (!SE.open && ac.inExit && !ready && R1.notReady && !bubbles.some(b => b.cat === cats[R1.notReady[0]])) say(cats[R1.notReady[0]], R1.notReady[1], 2.6);
    else if (!SE.open && ac.inExit && ready && !cats.every(c => c.inExit) && !(banner && banner.faltan)) {
      const faltan = cats.filter(c => !c.inExit).map(c => c.def.name).join(' y ');
      banner = { text: `¡Faltan ${faltan}! Cambia de gato con Tab (o 1, 2, 3).`, t: 3.5, faltan: true };
    }
  }

  // partículas, globos
  particles.forEach(p => { if (!p.float) p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
  particles = particles.filter(p => p.life > 0);
  bubbles.forEach(b => { b.t -= dt; }); bubbles = bubbles.filter(b => b.t > 0);
  pops1.forEach(q => { q.t -= dt; q.y -= dt * 14; }); pops1 = pops1.filter(q => q.t > 0);
  if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }
  roomBanner1 = Math.max(0, roomBanner1 - dt);
  shake = Math.max(0, shake - dt);
  // la cámara sigue al gato activo
  const camT = Math.max(0, Math.min(RW() - W, ac.x + ac.w / 2 - W / 2));
  cam1 += (camT - cam1) * Math.min(1, dt * 6);
}

// ---------- Dibujo ----------
let SX1 = 0, SY1 = 0;   // corrimiento de cámara (SY1 solo lo usa la Torre Eiffel, que sube)
// rectángulo en unidades lógicas (se permiten medias unidades = 1 píxel de la pantalla)
const Q = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + SX1, y + SY1, w, h); };

// dibuja un objeto de ChatGPT (sprites/objeto-*.png) centrado en cx, con la base en bottom (unidades del juego)
function drawObj(name, f, cx, bottom, face = 1) {
  const s = sheet(name);
  if (!s) return false;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawFrame(s, ((f % s.n) + s.n) % s.n, (cx + SX1) * PX, (bottom + SY1) * PX, face, 'center');
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  return true;
}
const OBJ1 = { gate: 'objeto-reja', mesita: 'objeto-mesita', crate: 'objeto-caja', bolsa: 'objeto-bolsa', cajas: 'objeto-torre-cajas' };

function drawProp1(s) {
  if (!s.active) return;
  const { x, y, w, h } = s;
  if (s.type === 'tunel' && s.fg && !s.drawingFg) return;   // el túnel va delante de los gatos (se dibuja después)
  if (OBJ1[s.type]) {
    const bottom = s.type === 'mesita' ? s.floorY : y + h;
    const tb = s.tiembla > 0 ? Math.sin(playTime * 60) * 1.2 : 0;   // la torre de cajas tiembla mientras Kebachi la empuja
    if (drawObj(OBJ1[s.type], 0, x + w / 2 + tb, bottom)) return;
  }
  switch (s.type) {
    case 'gate': { // reja para gatos, blanca
      Q(x - 1, y, w + 2, 2, '#f4efe6'); Q(x - 1, y + h - 2, w + 2, 2, '#d9d1c4');
      Q(x, y, 1, h, '#e9e2d6'); Q(x + w - 1, y, 1, h, '#e9e2d6');
      for (let yy = y + 5; yy < y + h - 3; yy += 5) Q(x + 1, yy, w - 2, 1.5, '#fbf8f2');
      Q(x + w / 2 - 1, y + h / 2 - 3, 2, 5, '#c9a24a');   // candado
      Q(x + w / 2 - 0.5, y + h / 2 - 1, 1, 1, '#5a3a12');
      Q(x - 1, y + h, w + 2, 0.5, 'rgba(0,0,0,0.25)');
      break;
    }
    case 'mesita': { // mesita bajita con regalos encima
      Q(x, y, w, h, '#8a5a35'); Q(x, y, w, 1.5, '#b07a4c'); Q(x, y + h - 1, w, 1, '#5e3b20');
      Q(x + 2, y + h, 2.5, s.floorY - y - h, '#5e3b20'); Q(x + w - 4.5, y + h, 2.5, s.floorY - y - h, '#5e3b20');
      Q(x + 4, y + h, w - 8, s.floorY - y - h, 'rgba(25,10,20,0.35)');   // sombrita de abajo
      const gifts = [[4, 14, 12, '#c8424a', '#f2d36b'], [20, 10, 9, '#3f8a5a', '#f6efe0'], [33, 16, 14, '#e8c04f', '#c8424a'], [50, 8, 7, '#4f6fb5', '#f6efe0']];
      for (const [gx, gw, gh, c1, c2] of gifts) {
        Q(x + gx, y - gh, gw, gh, c1); Q(x + gx + gw / 2 - 1, y - gh, 2, gh, c2); Q(x + gx, y - gh / 2 - 1, gw, 1.5, c2);
        Q(x + gx + gw / 2 - 3, y - gh - 2, 2.5, 2, c2); Q(x + gx + gw / 2 + 0.5, y - gh - 2, 2.5, 2, c2);
        Q(x + gx, y - gh, gw, 0.5, 'rgba(255,255,255,0.35)');
      }
      break;
    }
    case 'nieve': { // montón de nieve: montañita redonda, más angosta arriba
      const rows = 22;
      for (let r = 0; r < rows; r++) {
        const f = (r + 0.5) / rows, ww = w * (0.3 + 0.7 * Math.sqrt(f)) + (r % 3 === 1 ? 1 : 0);
        const c = f < 0.12 ? '#ffffff' : f < 0.5 ? '#f1f6fc' : f < 0.8 ? '#dfe8f4' : '#cbd8ea';
        Q(x + (w - ww) / 2, y + h * r / rows, ww, h / rows + 0.5, c);
      }
      // bultitos y brillos
      Q(x + w * 0.18, y + h * 0.42, 5, 3, '#ffffff'); Q(x + w * 0.58, y + h * 0.3, 4, 2, '#ffffff');
      Q(x + w * 0.66, y + h * 0.62, 5, 2, '#d3deee'); Q(x + w * 0.25, y + h * 0.75, 6, 2, '#d3deee');
      Q(x + w * 0.5, y + 2, 1, 1, '#fffbe0'); Q(x + w * 0.3, y + h * 0.55, 1, 1, '#fffbe0');
      Q(x - 1, y + h - 1.5, w + 2, 1.5, 'rgba(120,140,170,0.45)');
      break;
    }
    case 'tunel': { // túnel de tela de juguete (provisional: se cambia por el dibujo de ChatGPT)
      if (drawObj('objeto-tunel', 0, x + w / 2, s.floorY)) break;
      const hh = s.floorY - y, cols = ['#e2524f', '#f2a23a', '#f4d24a', '#5cb85c', '#4a90d9', '#8e5cc2'];
      for (let i = 0; i < 12; i++) Q(x + i * w / 12, y + 1 + Math.sin(i * 1.3) * 0.8, w / 12 + 0.5, hh - 1, cols[i % 6]);
      Q(x, y, w, 1.5, 'rgba(255,255,255,0.35)'); Q(x, s.floorY - 2, w, 2, 'rgba(0,0,0,0.25)');
      Q(x + w - 6, y + 3, 6, hh - 4, 'rgba(30,15,30,0.55)');   // la boca del túnel
      break;
    }
    case 'crate': { // caja de cartón (del monitor)
      Q(x, y, w, h, '#c99a5e'); Q(x, y, w, 2, '#e0b878'); Q(x, y + h - 1.5, w, 1.5, '#9c7038');
      Q(x + w / 2 - 1, y, 2, h, '#e8d6a8'); Q(x + 3, y + 7, 7, 1, '#7a5428'); Q(x + 3, y + 9, 5, 1, '#7a5428');
      Q(x + w - 7, y + h - 7, 4, 4, '#7a5428'); Q(x + w - 6, y + h - 6, 2, 2, '#c99a5e');
      break;
    }
    case 'cajas': { // torre de cajas de las compras navideñas
      const parts = [[0, 26, 32, '#c4935a'], [3, 0, 26, '#d4a76c']];
      for (const [px, py, pw, c] of parts) {
        const ph = py === 0 ? 26 : h - 26;
        Q(x + px, y + py, pw, ph, c); Q(x + px, y + py, pw, 1.5, '#e8c590'); Q(x + px, y + py + ph - 1, pw, 1, '#8f6532');
        Q(x + px + pw / 2 - 1, y + py, 2, ph, '#ead9ad');
        Q(x + px + 3, y + py + 5, 6, 1, '#7a5428'); Q(x + px + 3, y + py + 7, 4, 1, '#7a5428');
      }
      Q(x + 20, y + 34, 8, 6, '#f2efe6'); Q(x + 21, y + 35, 3, 1, '#c8424a');   // etiqueta
      break;
    }
    case 'bolsa': { // bolsa de croquetas
      Q(x, y + 3, w, h - 3, '#e4d2ac'); Q(x + 1, y, w - 2, 4, '#cdb88d'); Q(x + 2, y - 1, w - 4, 1.5, '#b59f74');
      Q(x, y + 3, 1, h - 3, '#c4ae84'); Q(x + w - 1, y + 3, 1, h - 3, '#c4ae84');
      Q(x + 4, y + 10, w - 8, 10, '#d9574f');                                  // etiqueta roja
      Q(x + 7, y + 13, 7, 4, '#ffe9c2'); Q(x + 14, y + 14, 2, 2, '#ffe9c2');   // pescadito
      Q(x + 8, y + 14, 1, 1, '#3a2232');
      for (let i = 0; i < 3; i++) Q(x + 5 + i * 5, y + 23, 3, 2, '#8a5a2b');   // croquetitas pintadas
      break;
    }
  }
}

function drawKey1(s) {
  if (s.on) return;
  const b = Math.sin(playTime * 4) * 1;
  if (drawObj(s.sprite || 'objeto-llave', 0, s.x + s.w / 2, s.y + s.h + b)) return;
  const x = s.x + 1, y = s.y + 2 + b;
  Q(x - 1, y - 1, 10, 6, 'rgba(255,230,120,0.25)');
  Q(x, y, 4, 4, '#f2c230'); Q(x + 1, y + 1, 2, 2, '#9a6f08'); Q(x + 4, y + 1, 4, 1.5, '#f2c230'); Q(x + 6.5, y + 2.5, 1, 1.5, '#f2c230');
  if (Math.floor(playTime * 3) % 2) Q(x + 1, y - 1, 1, 1, '#fffbe0');
}

function drawRoomba1(r) {
  const { x, y, w, h } = r;
  if (r.skin && drawObj(r.skin, Math.floor(playTime * 8), x + w / 2, y + h, r.vx >= 0 ? 1 : -1)) return;
  if (drawObj('objeto-aspiradora', 0, x + w / 2, y + h, r.vx >= 0 ? 1 : -1)) return;
  Q(x + 2, y, w - 4, h, '#59616e'); Q(x, y + 2, w, h - 3, '#59616e');
  Q(x + 3, y, w - 6, 2, '#8d95a3'); Q(x + 6, y + 3, w - 12, 2, '#3e444f');
  const blink = Math.floor(playTime * 4) % 2;
  Q(x + (r.vx > 0 ? w - 8 : 5), y + 1, 3, 1.5, blink ? '#ff5a5a' : '#ffd0d0');
  Q(x + 3, y + h - 1, w - 6, 1, '#2d323b');
  Q(x + 2, y + h, w - 4, 1, 'rgba(0,0,0,0.3)');
  // gorrito navideño de la aspiradora
  Q(x + w / 2 - 4, y - 4, 8, 4, '#c8424a'); Q(x + w / 2 - 5, y - 1, 10, 1.5, '#f6efe0'); Q(x + w / 2 + 3, y - 6, 2.5, 2.5, '#f6efe0');
}

function drawKibble1(k) {
  const by = k.fall ? 0 : Math.round(Math.sin(playTime * 4 + k.x) * 2) / 2;
  const x = k.x, y = k.y + by;
  const tw0 = (playTime * 2 + x * 0.37) % 3;   // cuadros 1 y 2 = brillito de vez en cuando (el 3 es la dorada, para después)
  if (k.gold) {   // croqueta dorada: brilla siempre
    if (rnd() < 0.15) particles.push({ x: x + (rnd() - 0.5) * 10, y: y + (rnd() - 0.5) * 8, vx: 0, vy: -8, life: 0.5, c: '#fff6c8', s: 0.5, float: true });
    if (drawObj('objeto-croquetas', 3, x, y + 4)) return;
  }
  if (drawObj('objeto-croquetas', tw0 < 0.2 ? 1 : tw0 < 0.4 ? 2 : 0, x, y + 4)) return;
  Q(x - 3.5, y + 3, 7, 0.5, 'rgba(40,20,10,0.3)');                       // sombrita
  Q(x - 2.5, y - 3, 5, 0.5, '#6e4120'); Q(x - 3.5, y - 2.5, 7, 5, '#6e4120'); Q(x - 2.5, y + 2.5, 5, 0.5, '#6e4120');
  Q(x - 2.5, y - 2.5, 5, 4.5, '#a5693a'); Q(x - 3, y - 2, 6, 3.5, '#a5693a');
  Q(x - 2, y - 2.5, 3, 1, '#d29a5c'); Q(x - 1.5, y - 2, 1, 0.5, '#f6d29c');   // brillo
  Q(x + 0.5, y, 1, 1, '#7d4b25'); Q(x - 1.5, y + 0.5, 1, 0.5, '#7d4b25');   // textura
  const tw = (playTime * 2 + x * 0.37) % 3;                               // destello de vez en cuando
  if (tw < 0.35) { Q(x + 3, y - 5, 0.5, 2, '#fff6c8'); Q(x + 2.25, y - 4.25, 2, 0.5, '#fff6c8'); }
}

function noseOffsetHD(id) {
  const s = SHEETS[id + '-caminar@hd'];
  return s ? s.cajas.reduce((a, c) => a + c[2], 0) / s.cajas.length / 2 : 0;
}
// pose y cuadro de un gato (igual que antes, ahora con las hojas grandes)
function catFrame1(c) {
  const id = c.id;
  if (c.sleep > 0) return id === 'tita' ? ['bolita', 3, 'center'] : ['quieto', 2];   // dormidito (ojos cerrados)
  if (id === 'tita' && c.lowCeil) {
    const f = Math.abs(c.vx) > 10 ? 2 + Math.floor(c.anim * 8) % 3 : 2;
    return ['bolita', f, 'center'];
  }
  const bach = id === 'kebachi' && sheet('kebachi-bachonazo@hd');
  // Bachonazo: con la hoja de 12 cuadros (v2) cada tiempo tiene su dibujo, voltereta incluida; con la de 4 se reparte
  const b12 = bach && bach.n >= 12, b8 = bach && bach.n >= 8 && !b12;   // (la de 8 es la versión que se pidió primero)
  if (bach && c.slamWind > 0) {                                                                          // se encoge y da la voltereta
    if (b12) return ['bachonazo', Math.min(4, Math.floor((1 - c.slamWind / 0.26) * 5))];
    if (b8) return ['bachonazo', c.slamWind > 0.13 ? 0 : 1];
    return ['saltar', 2];
  }
  if (bach && c.slam && !c.onGround) return ['bachonazo', (b12 ? 5 : b8 ? 2 : 0) + Math.floor(c.anim * 10) % 2];  // en picada
  if (bach && c.slamHit > 0) {                                                                          // ¡PUM! y se levanta
    const k = 1 - c.slamHit / SLAM_T;   // aplastado más de la mitad del tiempo, luego se levanta
    if (b12) return ['bachonazo', k < 0.55 ? 7 : k < 0.66 ? 8 : k < 0.78 ? 9 : k < 0.9 ? 10 : 11];
    if (b8) return ['bachonazo', k < 0.55 ? 4 : k < 0.68 ? 5 : k < 0.84 ? 6 : 7];
    return ['bachonazo', k < 0.6 ? 2 : 3];
  }
  if (!c.onGround) {
    let f;
    if (id === 'kebachi') f = c.slam ? 4 : c.vy < -100 ? 1 : c.vy < 100 ? 2 : 3;
    else if (id === 'nani') f = c.flip > 0 ? 3 : c.vy < -100 ? 1 : c.vy < 100 ? 2 : 4;
    else f = c.vy < -100 ? 1 : c.vy < 90 ? 2 : 3;
    return ['saltar', f];
  }
  if (c.land > 0) return ['saltar', 0];
  if (Math.abs(c.vx) > 10) return ['caminar', Math.floor(c.anim * (c.pushingPrev ? 6 : 10)) % 6];
  if (id === 'tita' && c.sense) return ['bolita', Math.floor(c.anim * 2) % 2, 'center'];
  return ['quieto', idleFrame(c.anim)];
}
function drawCat1(c) {
  const [pose, f, align] = catFrame1(c);
  const s = sheet(c.id + '-' + pose + '@hd');
  c.spriteH = s ? s.cajas[f][3] / PX : c.h;
  if (!s) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (c.inv > 0 && Math.floor(c.inv * 16) % 2) ctx.globalAlpha = 0.45;
  // sombrita en el piso
  ctx.fillStyle = 'rgba(30,15,25,0.22)';
  if (c.onGround) ctx.fillRect(Math.round((c.x + 2 + SX1) * PX), Math.round((c.y + c.h + SY1) * PX) - PX / 2, Math.round((c.w - 4) * PX), PX);
  // ¡Bachonazo!: líneas de velocidad al caer
  if (c.slam && !c.onGround) {
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 4; i++) {
      const lx = (c.x + 3 + i * (c.w - 6) / 3 + SX1) * PX, ly = (c.y - 6 - ((playTime * 300 + i * 23) % 22) + SY1) * PX;
      ctx.fillRect(Math.round(lx), Math.round(ly), PX, 8 * PX);
    }
  }
  // aplastadito un instante al pegar en el piso
  const kh = c.slamHit > 0 ? 1 - c.slamHit / SLAM_T : 1;
  // ¡piuf!: muy aplastado al pegar, se queda aplanadito "respirando", y al levantarse da un rebotito
  const squash = kh < 0.06 ? 0.62 : kh < 0.55 ? 0.74 + 0.03 * Math.sin(kh * 40) : kh < 0.66 ? 1.1 : 1;
  if (c.slamWind > 0 && !((sheet('kebachi-bachonazo@hd') || {}).n >= 8)) {   // mientras llega la voltereta dibujada: un encogido de anticipación
    const k = 0.88, fx = (c.x + c.w / 2 + SX1) * PX, fy = (c.y + c.h + SY1) * PX;
    ctx.setTransform(1 / k, 0, 0, k, fx - fx / k, fy - fy * k);
  } else if (squash !== 1) {
    const fx = (c.x + c.w / 2 + SX1) * PX, fy = (c.y + c.h + SY1) * PX;
    ctx.setTransform(1 / squash, 0, 0, squash, fx - fx / squash, fy - fy * squash);
  }
  drawFrame(s, f, (c.x + c.w / 2 + SX1) * PX, (c.y + c.h + SY1) * PX, c.face, align || 'nose', noseOffsetHD(c.id));
  ctx.globalAlpha = 1;
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  // onda expansiva y estrellitas
  if (c.slamHit > 0) {
    const k = Math.min(1, (1 - c.slamHit / SLAM_T) * 1.6), cx = c.x + c.w / 2 + SX1, fy = c.y + c.h + SY1;
    ctx.strokeStyle = `rgba(255,240,200,${0.9 * (1 - k)})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, fy - 1, 8 + k * 34, 2 + k * 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, fy - 1, 4 + k * 20, 1 + k * 4, 0, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.1 + 0.8 * i / 5), r = 10 + k * 22;
      Q(cx - SX1 - Math.cos(a) * r - 1, fy - SY1 - 4 - Math.sin(a) * r * 0.7 - 1, 2, 2, `rgba(255,226,122,${1 - k})`);
    }
  }
}

// esquina entre dos rincones (va delante de todo)
function drawCorner1(xs) {
  if (drawObj('objeto-esquina', 0, xs, H)) return;
  const x = xs + SX1;
  ctx.fillStyle = 'rgba(25,14,22,0.55)'; ctx.fillRect(x - 9, 0, 18, H);
  const g = ctx.createLinearGradient(x - 7, 0, x + 7, 0);
  g.addColorStop(0, '#6e4a3a'); g.addColorStop(0.45, '#c79a73'); g.addColorStop(0.55, '#a87a58'); g.addColorStop(1, '#4e3226');
  ctx.fillStyle = g; ctx.fillRect(x - 7, 0, 14, H);
  ctx.fillStyle = 'rgba(255,240,210,0.25)'; ctx.fillRect(x - 1, 0, 1, H);
  // guirnalda con lucecitas
  for (let y = 4; y < H; y += 9) {
    ctx.fillStyle = '#2f6b3a'; ctx.fillRect(x - 5 + Math.sin(y) * 2, y, 10, 4);
    const on = Math.floor(playTime * 2 + y) % 3;
    ctx.fillStyle = ['#ffd96a', '#ff7a7a', '#9be08a'][(y / 9 + on) % 3 | 0];
    ctx.fillRect(x - 1 + Math.sin(y * 0.7) * 3, y + 1, 1.5, 1.5);
  }
}

// la ventana del comedor abriéndose (provisional hasta que llegue objeto-ventana)
function drawVentana1(v) {
  const f = Math.min(3, Math.floor(v.open * 3.99));
  if (v.dibujo !== false && drawObj('objeto-ventana', f, v.x + v.w / 2, v.y + v.h)) return;
  if (v.open > 0) {   // aire frío de afuera
    Q(v.x, v.y, v.w * v.open, v.h, `rgba(210,230,255,${0.25 * v.open})`);
    Q(v.x + v.w * (1 - v.open * 0.85), v.y, 3, v.h, '#efe6d8');   // la hoja que se abre
  }
  const l = v.latch;
  if (!v.on) {
    Q(l.x + 3, l.y + 2, 6, 6, '#d9574f'); Q(l.x + 4, l.y + 3, 2, 1, 'rgba(255,255,255,0.6)');
    if (Math.floor(playTime * 2) % 2) Q(l.x + 2, l.y, 8, 1, '#fff6c8');
  } else Q(l.x + 3, l.y + 2, 6, 6, '#6fbf73');
}

function drawEstrella1(cx, cy, k = 1) {
  ctx.save(); ctx.translate(cx + SX1, cy + SY1); ctx.scale(k, k); ctx.translate(-(cx + SX1), -(cy + SY1));
  const x = cx + SX1, y = cy + SY1 + Math.sin(playTime * 3) * 2, a0 = playTime * 2.2;
  const brillo = 0.5 + 0.5 * Math.sin(playTime * 5);
  ctx.fillStyle = `rgba(255,230,140,${0.18 + 0.12 * brillo})`;
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(255,240,180,${0.15 + 0.1 * brillo})`; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = (i % 2 ? 3.4 : 8) * (1 + 0.08 * brillo), a = a0 + i * Math.PI / 5;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  ctx.closePath(); ctx.fillStyle = '#ffd94a'; ctx.fill();
  ctx.lineWidth = 0.8; ctx.strokeStyle = '#b8861b'; ctx.stroke();
  ctx.fillStyle = '#fff8d8'; ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
  if (Math.floor(playTime * 6) % 3 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 11 * Math.cos(-a0), y + 11 * Math.sin(-a0), 1.5, 1.5); }   // chispita que da vueltas
  ctx.restore();
}

function drawFlecha1(x, y, dir) {   // flecha dorada con contorno; dir: 'abajo' | 'der' | 'izq'
  const art = sheet('objeto-flecha');
  if (art) {   // la flecha que dibujó Codex (apunta hacia abajo; aquí se gira)
    const g = { abajo: 0, der: -Math.PI / 2, izq: Math.PI / 2, arriba: Math.PI }[dir], [bx, by, bw, bh] = art.cajas[0];
    ctx.save(); ctx.translate(x, y); ctx.rotate(g);
    const f = Math.floor(playTime * 8) % art.n, cj = art.cajas[f];
    ctx.drawImage(art.img, f * art.w + cj[0], cj[1], cj[2], cj[3], -cj[2] / PX / 2, -cj[3] / PX / 2, cj[2] / PX, cj[3] / PX);
    ctx.restore();
    return;
  }
  // mientras llega la de Codex: flecha de bastón de caramelo con listón, y huellitas de gato que llevan hacia allá
  const r = { abajo: Math.PI / 2, der: 0, izq: Math.PI, arriba: -Math.PI / 2 }[dir], t = playTime;
  ctx.save(); ctx.translate(x, y); ctx.rotate(r);
  // huellitas detrás de la flecha, apareciendo una tras otra
  for (let i = 0; i < 3; i++) {
    const fase = ((t * 1.6 - i * 0.33) % 1 + 1) % 1, a = Math.max(0, 1 - fase * 1.4);
    if (a <= 0) continue;
    const px = -14 - i * 7, py = (i % 2 ? 2.5 : -2.5);
    ctx.fillStyle = `rgba(255,246,220,${0.85 * a})`;
    ctx.beginPath(); ctx.ellipse(px, py, 1.9, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy] of [[2.1, -1.6], [2.6, 0], [2.1, 1.6]]) { ctx.beginPath(); ctx.arc(px + dx, py + dy, 0.75, 0, Math.PI * 2); ctx.fill(); }
  }
  const k = 1 + 0.08 * Math.sin(t * 8);   // se estira un poquito, como respirando
  ctx.scale(k, 1 / k);
  const flecha = () => { ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(1, -8.5); ctx.lineTo(1, -3.5); ctx.lineTo(-9, -3.5); ctx.lineTo(-9, 3.5); ctx.lineTo(1, 3.5); ctx.lineTo(1, 8.5); ctx.closePath(); };
  flecha(); ctx.fillStyle = '#fffaf2'; ctx.fill();
  ctx.save(); flecha(); ctx.clip();   // rayas rojas en diagonal que corren
  ctx.fillStyle = '#d6283a';
  const off = (t * 6) % 6;
  for (let sx = -24 + off; sx < 16; sx += 6) { ctx.beginPath(); ctx.moveTo(sx, -10); ctx.lineTo(sx + 3, -10); ctx.lineTo(sx + 9, 10); ctx.lineTo(sx + 6, 10); ctx.closePath(); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-8, -2.6, 9, 1.1);   // brillito
  ctx.restore();
  flecha(); ctx.lineWidth = 1.1; ctx.strokeStyle = '#6a1a22'; ctx.stroke();
  // listón dorado en la cola
  ctx.fillStyle = '#ffd94a'; ctx.fillRect(-6.5, -3.5, 2, 7);
  ctx.beginPath(); ctx.moveTo(-6, -3.5); ctx.lineTo(-10, -7); ctx.lineTo(-8, -3.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 3.5); ctx.lineTo(-10, 7); ctx.lineTo(-8, 3.5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawMeta1(e) {
  const cx = e.x + e.w / 2 + SX1, t = playTime;
  if (cx > 12 && cx < W - 12) {   // se ve: flecha que rebota hacia abajo y estrellita arriba
    const y = e.y - 12 + Math.abs(Math.sin(t * 4)) * -5;
    ctx.fillStyle = `rgba(255,230,140,${0.2 + 0.1 * Math.sin(t * 5)})`;
    ctx.beginPath(); ctx.ellipse(cx, e.y + 2, 10, 3, 0, 0, Math.PI * 2); ctx.fill();   // brillito donde hay que llegar
    drawFlecha1(cx, y, 'abajo');
    drawEstrella1(cx - SX1, y - 13 - SY1, 0.55);
  } else {   // fuera de la pantalla: en la orilla, apuntando hacia allá
    const der = cx >= W - 12, x = der ? W - 12 + Math.sin(t * 5) * 2 : 12 - Math.sin(t * 5) * 2;
    drawFlecha1(x, 92, der ? 'der' : 'izq');
    drawEstrella1(x - SX1, 78 - SY1, 0.5);
  }
}

let debug1 = false;   // en la consola: debug1 = true → muestra las plataformas
function renderCap1() {
  SX1 = (shake > 0 ? Math.round((rnd() - 0.5) * 4) : 0) - Math.round(cam1 * PX) / PX; SY1 = 0;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#3a2a3a'; ctx.fillRect(0, 0, W * PX, H * PX);
  // fondos de los rincones que se ven
  for (const S of WORLD) {
    if (S.x0 + S.w + SX1 < 0 || S.x0 + SX1 > W) continue;
    const bg = FONDOS1[S.r.bg];
    if (bg && bg.ok) ctx.drawImage(bg, Math.round((S.x0 + SX1) * PX), 0, S.w * PX, H * PX);
  }
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  if (ventana1) drawVentana1(ventana1);
  solids.forEach(drawProp1);
  if (R1.onDraw) R1.onDraw();
  switches.forEach(drawKey1);
  kibbles.forEach(k => { if (!k.got) drawKibble1(k); });
  roombas.forEach(drawRoomba1);
  // capa de enfrente (sillas, túnel...): los gatos en el piso pasan por detrás;
  // los que van brincando o subidos en algo se dibujan encima
  const floorOf = c => segAt(c.x + c.w / 2).r.floor;
  const behind = c => c.onGround && c.y + c.h >= floorOf(c) - 0.5;
  const order = [...cats.filter((c, i) => i !== active), cats[active]];
  order.filter(behind).forEach(drawCat1);
  for (const S of WORLD) {
    const fr = S.r.frente && FONDOS1[S.r.frente] && FONDOS1[S.r.frente].ok ? FONDOS1[S.r.frente] : null;
    if (fr) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(fr, Math.round((S.x0 + SX1) * PX), 0, S.w * PX, H * PX); ctx.setTransform(PX, 0, 0, PX, 0, 0); }
  }
  for (const s of solids) if (s.fg && s.active) { s.drawingFg = true; drawProp1(s); s.drawingFg = false; }
  order.filter(c => !behind(c)).forEach(drawCat1);
  particles.forEach(p => Q(p.x, p.y, p.s, p.s, p.c));
  for (const S of WORLD) if (S.i > 0 && !S.r.panorama) drawCorner1(S.x0);
  // flecha a la meta del rincón donde están: si se ve, apunta hacia abajo (a la puerta); si no, desde la orilla
  for (const S of WORLD) if (S.i === seg1 && (!S.open || S.r.abierto) && S.exit) drawMeta1(S.exit);
  if (debug1) {
    ctx.translate(SX1, 0);
    ctx.lineWidth = 0.5;
    for (const s of solids) if (s.active) { ctx.strokeStyle = s.oneway ? '#00ffff' : '#ff00ff'; ctx.strokeRect(s.x, s.y, s.w, s.h); }
    ctx.strokeStyle = '#00ff00'; for (const S of WORLD) ctx.strokeRect(S.exit.x, S.exit.y, S.exit.w, S.exit.h);
    for (const c of cats) { ctx.strokeStyle = '#ffff00'; ctx.strokeRect(c.x, c.y, c.w, c.h); }
    if (ventana1) { ctx.strokeStyle = '#ff8800'; ctx.strokeRect(ventana1.latch.x, ventana1.latch.y, ventana1.latch.w, ventana1.latch.h); }
  }
}

function renderHUD1() {
  cats.forEach((c, i) => {
    const x = 4 + i * 26;
    hudPortrait(c.id, x, 4, i === active, String(i + 1));
    if (c.inExit) txt('✓', x + 20, 8, 6, '#2f9a3e', 'center');
    // energía
    const e = c.energy / 100;
    roundRect(x, 25.5, 23, 4.5, 2, 'rgba(30,20,40,0.7)');
    if (e > 0) roundRect(x + 0.75, 26.25, 21.5 * e, 3, 1.5, c.turbo > 0 ? '#ffd23a' : e > 0.5 ? '#7fe08a' : e > 0.2 ? '#f2c230' : '#e64a4a');
    if (c.sleep > 0) txt('Zzz', x + 11.5, 15, 6, '#9fd0ff', 'center');
  });
  hudCounter(`${kibbleGot} / ${kibbleTotal}`);
  // nombre del rincón
  const a = Math.min(1, roomBanner1 / 0.5);
  if (a > 0) {
    const n = continuous1 ? seg1 : world1, tot = continuous1 ? WORLD.length : QUEUE1.length;
    const t = `${R1.icon || '🎄'} ${n + 1} / ${tot} · ${R1.name}`;
    const tw = measure(t, 6) + 14;
    vctx.globalAlpha = a;
    roundRect(W / 2 - tw / 2, 5, tw, 13, 4, 'rgba(60,20,30,0.75)');
    txt(t, W / 2, 11.6, 6, '#ffe8b0', 'center');
    vctx.globalAlpha = 1;
  }
  // globos de diálogo (arriba de la cabeza del sprite)
  const top = c => c.y + c.h - (c.spriteH || c.h);
  for (const b of bubbles) bubble(b.text, b.cat.x + b.cat.w / 2 + SX1, top(b.cat) - 1);
  // dormidos: zetas flotando
  for (const c of cats) if (c.sleep > 0) {
    const zz = (playTime * 1.2) % 1;
    txt('z', c.x + c.w / 2 + 4 + SX1 + zz * 4, top(c) - 2 - zz * 8, 5 + zz * 3, `rgba(170,210,255,${1 - zz})`, 'center');
  }
  for (const q of pops1) {   // ¡Ñam! / ¡Turbo!
    vctx.globalAlpha = Math.min(1, q.t * 2);
    txt(q.text, q.x + SX1 + 0.5, q.y + 0.5, q.gold ? 8 : 6, '#3a2232', 'center', '900');
    txt(q.text, q.x + SX1, q.y, q.gold ? 8 : 6, q.gold ? '#ffd23a' : '#fff6dc', 'center', '900');
    vctx.globalAlpha = 1;
  }
  const kb = cats[0];
  if (kb.slamHit > 0) {   // ¡PUM! de cómic
    const k = Math.min(1, (1 - kb.slamHit / SLAM_T) * 1.6), sz = 10 + 6 * Math.sin(Math.min(1, k * 3) * Math.PI / 2);
    vctx.globalAlpha = Math.min(1, kb.slamHit / 0.15);
    txt('¡PUM!', kb.x + kb.w / 2 + 1 + SX1, top(kb) - 6 - k * 6 + 0.6, sz, '#3a2232', 'center', '900');
    txt('¡PUM!', kb.x + kb.w / 2 + SX1, top(kb) - 6 - k * 6, sz, '#ffd23a', 'center', '900');
    vctx.globalAlpha = 1;
  }
  const t = cats[2];
  if (t.sense && !bubbles.some(b => b.cat === t)) txt('!', t.x + t.w / 2 + SX1, top(t) - 5 + Math.sin(playTime * 12), 9, '#e64a4a', 'center');
  if (banner) hudBanner(banner.text);
  const c = cats[active];
  hudBar(`${c.def.name}:  ${c.def.ability}`);
  if (fade1 > 0) { vctx.fillStyle = `rgba(20,12,24,${Math.min(1, fade1)})`; vctx.fillRect(0, 0, W * S, H * S); }
}

const INTRO1 = [
  // (Diana leyendo el libro ahora sale al abrir el juego: prologo.js)
  { who: null, vineta: 'vineta-nochebuena', text: 'Ginebra. Nochebuena. Afuera nieva\ny el depa huele a galletas...' },
  { who: null, vineta: 'vineta-ninas-jugando', text: 'Nani y Tita jugaban con un listón...\ny Kebachi se aburría.' },
  { who: 'kebachi', text: 'Estoy aburrido. Hoy nos vamos de aventura.' },
  { who: 'tita', mood: 2, text: '¿Hoy? ¿En Nochebuena? ¿Y si nos regañan? ¿Y si hace frío?' },
  { who: 'nani', mood: 3, text: '¡SÍ! ¡Aventura navideña! ¡Vamos, vamos, vamos!' },
  { who: null, text: 'CAPÍTULO 1 — La gran fuga\n\n←→ caminar   ↑ / espacio saltar   Tab / Q cambiar de gato\nDen la vuelta al depa con los TRES juntos... y escápense por la ventana.' },
];
const OUTRO1 = [
  // viñetas de premio: se van escabullendo (si todavía no existen, salen los tres juntitos)
  { who: null, vineta: 'vineta-fuga-1', text: 'La pelotita se quedó en el tapete...\n¡y abrieron la ventana del balcón!' },
  { who: null, vineta: 'vineta-fuga-2', text: 'Uno, dos, tres... ¡al montón de nieve!' },
  { who: null, vineta: 'vineta-fuga-3', text: '...y a la calle, entre las lucecitas de Ginebra.' },
  { who: 'nani', mood: 3, bg: 'vineta-fuga-3', text: '¡Lo logramos! ¡Somos libres!' },
  { who: 'tita', mood: 2, bg: 'vineta-fuga-3', text: 'Hace frío... ¿no nos van a extrañar?' },
  { who: 'kebachi', bg: 'vineta-fuga-3', text: 'Una vueltita y regresamos. Vamos a ver los trenes.' },
];

CHAPTERS.push({
  num: 1, title: 'La gran fuga', intro: INTRO1, outro: OUTRO1, start: startCap1, update: cap1Update, saltar: saltarRincon,
    partes: ROOMS1.map((r, i) => ({ nombre: r.name, ir: () => CHAPTERS.find(c => c.num === 1).dbg().go(i) })).concat([{ nombre: 'Las viñetas del final', ir: () => afterWin() }]),
  storyBg: 'fondo-casa-3',
  render() { renderCap1(); blit(); renderHUD1(); },
  score: () => `Croquetas: ${kibbleGot} / ${kibbleTotal}`,
  dbg: () => ({ seg: seg1, world: WORLD, cats, solids, kibbles, switches, active, fade: fade1, kibbleGot, kibbleTotal, ventana: ventana1,
    // ir al rincón i (abre las esquinas anteriores)
    go: i => { WORLD.forEach(S => { if (S.i < i) { S.open = true; const wl = solids.find(s => s.type === 'seam' && s.seg === S.i); if (wl) wl.active = false; } });
      placeCats(WORLD[i]); seg1 = i; R1 = WORLD[i].r; cam1 = Math.max(0, Math.min(RW() - W, WORLD[i].x0)); fade1 = 0; fadeDir1 = 0; },
    setActive: i => { active = i; } }),
});
