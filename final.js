'use strict';
// =====================================================================
//  Final del primer libro (idea de Dante): créditos rodando con las
//  imágenes de la aventura, que terminan en el destino que eligieron,
//  y «Fin del primer libro». La historia sigue en Año Nuevo.
//  Tocar o Enter: ruedan más rápido (no se saltan).
// =====================================================================
const DESTINOS = {
  cdmx: { nombre: 'Ciudad de México', postal: 'postal-cdmx', con: 'Con la familia de Diana' },
  monterrey: { nombre: 'Monterrey', postal: 'postal-monterrey', con: 'Con la familia de Monterrey' },
  boston: { nombre: 'Boston', postal: 'postal-boston', con: 'Con Brenda y Sergio' },
};
let cred = null;   // { t, y, prisa, items, alto, destino, fin }

function startCreditos(destino) {
  const d = DESTINOS[destino] || DESTINOS.boston;
  const T = (text, size, color, aire) => ({ text, size, color: color || '#fff6dc', h: size + (aire || 5) }), F = (img, pie) => ({ img, pie, h: 112 }), E = h => ({ h });
  const items = [
    T('Kebachones en fuga', 16, '#ffd27a', 8), T('Las aventuras kebachecas · Libro 1', 7), E(30),
    T('Una historia de', 6, '#e8dcef'), T('Dante y Diana', 11, '#ffd27a'), E(24),
    T('Con', 6, '#e8dcef'), T('Kebachi  ·  Nani  ·  Tita', 11, '#ffd27a'), E(26),
    F('vineta-nochebuena', 'Ginebra. Una Nochebuena muy tranquila...'), F('vineta-fuga-2', '...hasta que se escaparon.'),
    F('vineta-milan-1', 'El tren equivocado'), F('vineta-milan-2', 'Una ciudad ENORME'),
    F('vineta-avion-1', 'Nadie preguntó quién manejaba'), F('vineta-avion-2', 'Manejaba Kebachi'),
    F('vineta-paris-1', 'Aterrizaje perfecto. De nada.'), F('vineta-cima', 'Hasta arriba, los tres juntos'),
    E(10), T('Y ahora, rumbo a', 6, '#e8dcef'), T(d.nombre, 13, '#ffd27a', 8), F(d.postal, d.con), E(16),
    T('Dibujos', 6, '#e8dcef'), T('ChatGPT', 9), E(8), T('Programación', 6, '#e8dcef'), T('Claude', 9), E(8),
    T('Música', 6, '#e8dcef'), T('Bach, Rossini, Chaikovski, Offenbach', 8), T('y villancicos de siempre', 8), E(24),
    T('Ningún guardia de Milán', 6.5), T('fue lastimado en esta aventura.', 6.5), E(30),
  ];
  pedirFondos(6);
  cred = { t: 0, y: H + 6, prisa: 0, items, alto: items.reduce((a, i) => a + i.h, 0), d, fin: 0 };
  state = 'creditos'; stateT = 0; releaseAll();
}
function updateCreditos(dt) {
  const c = cred; c.t += dt;
  if (c.fin > 0) { c.fin += dt; if (c.fin > 2.5 && inp.confirm()) { cred = null; state = 'title'; stateT = 0; } return; }
  if (inp.confirm()) c.prisa = 0.7;
  c.prisa = Math.max(0, c.prisa - dt);
  c.y -= (c.prisa > 0 || inp.jumpHeld() || keys.Enter ? 95 : 20) * dt;
  if (c.y + c.alto < 0) c.fin = 0.01;
}
function fondoCreditos(img, velo) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = '#1a1424'; ctx.fillRect(0, 0, W * PX, H * PX);
  if (img) { const z = 1.04 + 0.03 * Math.sin(cred.t * 0.15), bw = W * PX * z, bh = Math.max(H * PX * z, bw * img.height / img.width); ctx.drawImage(img, (W * PX - bw) / 2, (H * PX - bh) / 2, bw, bh); }
  ctx.fillStyle = `rgba(20,12,34,${velo})`; ctx.fillRect(0, 0, W * PX, H * PX);
}
function renderCreditos() {
  const c = cred;
  if (c.fin > 0) {   // la última página
    const libro = storyImage('vineta-final-libro'), a = i => Math.max(0, Math.min(1, (c.fin - i) / 0.8));
    fondoCreditos(libro || storyImage(c.d.postal), libro ? 0.12 : 0.72); polvito0(c.t, a(0)); blit();
    const cx = libro ? W * 0.55 : W / 2;   // en la parte oscura, sin taparle la cara a Diana
    [['Fin del primer libro', 58, 17, '#ffd27a', 0.3], ['Las aventuras kebachecas:', 82, 8, '#fff6dc', 1], ['Kebachones en fuga', 96, 11, '#ffd27a', 1.2], ['Continuará en Año Nuevo...', 124, 8, '#fff6dc', 2]].forEach(([s, y0, z, col, i]) => {
      const y = libro ? 20 + (y0 - 58) * 0.8 : y0;
      vctx.globalAlpha = a(i); txt(s, cx + 0.6, y + 0.7, z, 'rgba(20,10,20,0.85)', 'center'); txt(s, cx, y, z, col, 'center');
    });
    vctx.globalAlpha = 1;
    if (c.fin > 3 && Math.floor(c.t * 2) % 2) txt(isTouch ? 'Toca para volver al menú' : 'Enter: volver al menú', W / 2, H - 10, 6, '#fff6dc', 'center');
    return;
  }
  fondoCreditos(storyImage(c.d.postal), 0.74);
  const fw = 144, fh = 81; let y = c.y;
  const visibles = [];
  for (const it of c.items) { if (y + it.h > -4 && y < H + 4) visibles.push([it, y]); y += it.h; }
  for (const [it, y0] of visibles) if (it.img) {
    const im = storyImage(it.img), x = (W - fw) / 2;
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect((x - 2) * PX, (y0 - 1) * PX, (fw + 7) * PX, (fh + 7) * PX);
    ctx.fillStyle = '#fff6dc'; ctx.fillRect((x - 3) * PX, (y0 - 3) * PX, (fw + 6) * PX, (fh + 6) * PX);
    if (im) { const h = im.width * fh / fw, sy = Math.max(0, (im.height - h) / 2); ctx.drawImage(im, 0, sy, im.width, Math.min(im.height, h), x * PX, y0 * PX, fw * PX, fh * PX); }
    else { ctx.fillStyle = '#3d2f57'; ctx.fillRect(x * PX, y0 * PX, fw * PX, fh * PX); }
  }
  blit();
  for (const [it, y0] of visibles) {
    if (it.text) txt(it.text, W / 2, y0 + it.size / 2, it.size, it.color, 'center');
    if (it.pie) txt(it.pie, W / 2, y0 + fh + 12, 6.5, '#fff6dc', 'center');
  }
}
