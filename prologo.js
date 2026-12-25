'use strict';
// =====================================================================
//  Prólogo del Capítulo 1. Orden (Dante): la portada → Enter → empieza la
//  música → Diana leyendo → el libro abierto («Érase una vez tres gatitos
//  muy bonitos») con el dibujo de los tres en la ventana → la cámara entra
//  hasta los gatos y se abre a la primera escena de la historia.
//  Usa vineta-libro-1 (Diana) y vineta-libro-2 (el libro) cuando estén
//  aprobadas; si falta una, se brinca esa escena.
// =====================================================================

// La ventana de los gatos: dónde está en el libro y en la viñeta (0..1). El dibujo del libro mide 0.72 de la viñeta,
// así que acercándose 3 al libro y 3 × 0.72 a la viñeta, los gatos quedan del mismo tamaño y en el mismo lugar.
const VENTANA = { libro: [602 / 1672, 471 / 941], vineta: [1095 / 1672, 445 / 941], z: 3, escala: 0.72 };
// cx, cy: punto que mira la cámara (0..1); z0 → z1: acercamiento; dur: segundos; desde / hasta: cuándo se mueve la cámara
const PROLOGO = [
  { img: 'vineta-libro-1', dur: 7, cx: 0.575, cy: 0.62, z0: 1, z1: 1.35, desde: 0, hasta: 8.2, text: 'Una noche de invierno, junto al árbol,\nalguien abrió un libro viejito...' },
  { img: 'vineta-libro-2', dur: 8, cx: VENTANA.libro[0], cy: VENTANA.libro[1], z0: 1, z1: VENTANA.z, desde: 4, hasta: 7.9, libro: true },
];
const FUNDE = 1.2;   // fundido entre escenas y hacia la historia
let escenas0 = [], esc0 = 0, prologoFin = null, trasPrologo = null;   // prologoFin: la última escena, para fundirla con la historia
let zPortada = 0;    // qué tan acercada iba la portada cuando dieron Enter (0 = no veníamos de la portada)

const acercaPortada = t => 1 + 0.04 * Math.min(1, t / 12);
function startPrologo(luego) {
  escenas0 = PROLOGO.filter(e => storyImage(e.img));
  zPortada = state === 'portada' ? acercaPortada(stateT) : 0;
  esc0 = 0; stateT = 0; prologoFin = null; trasPrologo = luego;
  if (escenas0.length) state = 'prologo'; else luego();
}
function siguienteEscena() {
  if (esc0 + 1 < escenas0.length) { esc0++; stateT = 0; return; }
  prologoFin = { e: escenas0[esc0], t: stateT }; trasPrologo();
}
function updatePrologo() {   // cada toque pasa a la imagen que sigue (no se salta ninguna)
  if ((inp.confirm() && stateT > 0.5) || stateT >= escenas0[esc0].dur) siguienteEscena();
}

function dibuja0(img, cx, cy, z, alfa) {
  const bw = W * PX * z, bh = H * PX * z;
  // el punto (cx, cy) se va al centro, sin que se vea la orilla
  const x = Math.min(0, Math.max(W * PX - bw, W * PX / 2 - cx * bw));
  const y = Math.min(0, Math.max(H * PX - bh, H * PX / 2 - cy * bh));
  ctx.globalAlpha = alfa; ctx.drawImage(img, x, y, bw, bh);
  ctx.globalAlpha = 1;
}
function camara0(e, t, alfa) {
  const img = storyImage(e.img); if (!img) return;
  const p = Math.max(0, Math.min(1, (t - e.desde) / (e.hasta - e.desde))), s = p * p * (3 - 2 * p);
  dibuja0(img, e.cx, e.cy, e.z0 + (e.z1 - e.z0) * s, alfa);
}
function polvito0(t, fuerza) {   // polvito dorado que sale del libro
  for (let i = 0; i < 46; i++) {
    const v = 0.12 + (i * 37 % 20) / 90, f = (t * v + i * 0.137) % 1;
    const x = (i * 83 % W) + Math.sin(t * 1.3 + i) * 7, y = H * (1.02 - f);
    ctx.globalAlpha = fuerza * Math.sin(f * Math.PI) * (0.55 + 0.45 * Math.sin(t * 5 + i * 2));
    ctx.fillStyle = i % 3 ? '#ffd27a' : '#fff6c8';
    const r = i % 5 ? 1 : 1.75; ctx.fillRect(x * PX, y * PX, r * PX, r * PX);
  }
  ctx.globalAlpha = 1;
}
function renderPrologo() {
  const e = escenas0[esc0], t = stateT;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W * PX, H * PX);
  if (t < FUNDE) {   // debajo, lo que se está yendo
    if (esc0 > 0) camara0(escenas0[esc0 - 1], escenas0[esc0 - 1].dur + t, 1);
    else if (zPortada && storyImage('portada-kebachones')) dibuja0(storyImage('portada-kebachones'), 0.5, 0.5, zPortada, 1);
  }
  camara0(e, t, Math.min(1, t / FUNDE));
  if (e.libro) polvito0(t, Math.max(0, Math.min(1, t / 2, (e.dur - t) / 1.5)));
  blit();
  if (!e.text) return;   // en el libro, el texto está escrito en la página
  // texto como subtítulo de cuento
  const a = Math.max(0, Math.min(1, (t - 0.8) / 0.8, (e.dur - 0.3 - t) / 0.8)), lines = e.text.split('\n');
  if (a > 0) {
    vctx.globalAlpha = a;
    const g = vctx.createLinearGradient(0, (H - 56) * S, 0, H * S);
    g.addColorStop(0, 'rgba(25,12,28,0)'); g.addColorStop(0.5, 'rgba(25,12,28,0.8)'); g.addColorStop(1, 'rgba(25,12,28,0.9)');
    vctx.fillStyle = g; vctx.fillRect(0, (H - 56) * S, W * S, 57 * S);
    lines.forEach((l, i) => txt(l, W / 2, H - 28 + i * 10, 8, '#fff6dc', 'center'));
    txt(`${isTouch ? 'Toca' : 'Enter'}: siguiente`, W / 2, H - 5, 4.8, 'rgba(255,246,220,0.75)', 'center');
    vctx.globalAlpha = 1;
  }
}
// el prólogo se funde con la primera escena de la historia
function renderFundeHistoria() {
  if (!prologoFin || storyIdx > 0) return;
  const t = stateT, e = prologoFin.e, v = storyImage('vineta-nochebuena'), ABRE = 3.2;
  if (t >= (e.libro && v ? ABRE : FUNDE)) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
  if (e.libro && v) {   // de la ventana dibujada a la ventana real, y la cámara se abre a toda Ginebra
    const p = Math.max(0, Math.min(1, (t - 0.8) / (ABRE - 1.2))), s = p * p * (3 - 2 * p), z0 = VENTANA.z * VENTANA.escala;
    dibuja0(v, VENTANA.vineta[0], VENTANA.vineta[1], z0 + (1.03 - z0) * s, Math.min(1, (ABRE - t) / 0.4));
  }
  if (t < FUNDE) camara0(e, prologoFin.t + t, 1 - t / FUNDE);
}
