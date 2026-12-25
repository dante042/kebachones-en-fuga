'use strict';
// =====================================================================
//  Pantalla de entrada: los tres jugando en el sillón en Nochebuena.
//  Fondo: fondo-depa-sillon. Encima, las animaciones de ChatGPT:
//    entrada-kebachi-nani (Kebachi le lame la cabeza a Nani, que se mece)
//    entrada-tita-pelota  (Tita juega con una esfera)
//  Si todavía no llegan, se arma la escena con los sprites que ya hay.
// =====================================================================

const SEAT_Y = 118;   // asiento del sillón, en unidades del juego
let hearts0 = [];

function drawAt(s, f, lx, ly, face, align = 'nose', nose = 0) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawFrame(s, ((f % s.n) + s.n) % s.n, lx * PX, ly * PX, face, align, nose);
}
function heart(x, y, a) {
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  ctx.globalAlpha = a; ctx.fillStyle = '#ff6f8f';
  ctx.fillRect(x - 2, y - 1, 1.5, 1.5); ctx.fillRect(x + 0.5, y - 1, 1.5, 1.5); ctx.fillRect(x - 2, y, 4, 1.5);
  ctx.fillRect(x - 1.5, y + 1.5, 3, 1); ctx.fillRect(x - 0.5, y + 2.5, 1, 1);
  ctx.fillStyle = '#ffd0dc'; ctx.fillRect(x - 1.5, y - 1, 0.5, 0.5);
  ctx.globalAlpha = 1;
}
function ornament(x, y, rot) {
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  ctx.fillStyle = '#c8303c'; ctx.beginPath(); ctx.arc(x, y - 4, 4, 0, 7); ctx.fill();
  ctx.fillStyle = '#e8545e'; ctx.beginPath(); ctx.arc(x - 1.2, y - 5.2, 1.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9c2'; ctx.fillRect(x + Math.cos(rot) * 2 - 0.5, y - 4 + Math.sin(rot) * 2 - 0.5, 1, 1);
  ctx.fillStyle = '#e6c25a'; ctx.fillRect(x - 1, y - 9, 2, 1.5);
}

function renderTitleScene() {
  const bg = typeof FONDOS1 !== 'undefined' && FONDOS1['fondo-depa-sillon'];
  if (!bg || !bg.ok) return false;
  const t = stateT;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(bg, 0, 0, W * PX, H * PX);

  // Kebachi y Nani
  const kn = sheet('entrada-kebachi-nani');
  if (kn) drawAt(kn, Math.floor(t * 6), 120, SEAT_Y + 2, 1, 'center');
  else {
    const k = sheet('kebachi-quieto@hd'), n = sheet('nani-quieto@hd');
    if (k) drawAt(k, idleFrame(t), 128, SEAT_Y, 1, 'nose', noseOffsetHD('kebachi'));
    if (n) drawAt(n, idleFrame(t + 1.7), 150 + Math.sin(t * 2.2) * 1.5, SEAT_Y, -1, 'nose', noseOffsetHD('nani'));
  }
  // corazoncitos entre los dos
  if (rnd() < 0.02) hearts0.push({ x: (kn ? 120 : 140) + rnd() * 6, y: SEAT_Y - (kn ? 48 : 28), t: 0 });
  hearts0.forEach(h => { h.t += 1 / 60; });
  hearts0 = hearts0.filter(h => h.t < 2);
  hearts0.forEach(h => heart(h.x + Math.sin(h.t * 4) * 2, h.y - h.t * 10, Math.min(1, 2 - h.t)));

  // Tita y su esfera
  const tp = sheet('entrada-tita-pelota');
  if (tp) drawAt(tp, Math.floor(t * 7), 222, SEAT_Y + 2, 1, 'center');
  else {
    const ph = t * 1.3, bx = 232 + 20 * Math.sin(ph);
    const tx = 232 + 20 * Math.sin(ph - 0.7), vx = Math.cos(ph - 0.7);
    ornament(bx + (vx > 0 ? 6 : -6), SEAT_Y, t * 6 * (vx > 0 ? 1 : -1));
    const w = sheet('tita-caminar@hd');
    if (w) drawAt(w, Math.floor(t * 9), tx, SEAT_Y, vx > 0 ? 1 : -1, 'nose', noseOffsetHD('tita'));
  }

  // velo oscuro arriba para que se lea el título
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, 110 * PX);
  g.addColorStop(0, 'rgba(30,14,26,0.82)'); g.addColorStop(0.75, 'rgba(30,14,26,0.45)'); g.addColorStop(1, 'rgba(30,14,26,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W * PX, 110 * PX);
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  return true;
}
