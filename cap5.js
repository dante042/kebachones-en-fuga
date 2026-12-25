'use strict';
// =====================================================================
//  Capítulo 5 — La Torre Eiffel (subida vertical) y la decisión
//  Los tres suben brincando entre las vigas de fierro; la cámara sube con ellos.
//  En cada piso hay una escotilla que se abre cuando llegan los TRES debajo de ella.
//  Retos: Nani sube sola la base y jala la palanca larga: baja el elevador por Kebachi y Tita (pantalla partida);
//  Kebachi rompe el hielo; Nani alcanza la palanca del puente;
//  Tita cabe entre los barrotes de la reja de la punta y la abre ahí mismo. El viento sopla en ráfagas
//  (Tita avisa con su "!"). Arriba, de noche, eligen a qué familia ir: Boston, Monterrey o CDMX.
//  Geometría PROVISIONAL: se acomoda a los fondos verticales de ChatGPT (fondo-eiffel-1/2/3) cuando lleguen.
// =====================================================================
(function () {
  const TH = 1700;                       // alto de la torre (unidades)
  const L0 = 1690, L1 = 1130, L2 = 570, CIMA = 74;
  const one = (x, y, w, extra) => Object.assign({ x, y, w, h: 4, type: 'viga', oneway: true }, extra);
  const block = (x, y, w, h, type, extra) => Object.assign({ x, y, w, h, type }, extra);
  const XS = [40, 130, 220, 130];        // vigas en zigzag (huecos de 20: Tita alcanza)

  function zigzag(from, to, skip = []) {   // vigas cada 28 unidades entre dos pisos
    const out = [];
    let i = 0;
    for (let y = from; y > to; y -= 28, i++) if (!skip.some(([a, b]) => y <= a && y >= b)) out.push(one(XS[i % 4], y, 70));
    return out;
  }
  const escalera = (ys, xs) => ys.map((y, i) => one(xs[i], y, 90));
  function buildTower() {
    const s = [
      { x: -20, y: L0, w: 360, h: 40, type: 'floor' },
      { x: -20, y: -400, w: 20, h: TH + 800, type: 'edge' }, { x: 320, y: -400, w: 20, h: TH + 800, type: 'edge' },
      // --- tramo 1: la base. La primera viga solo la alcanza Nani con doble salto; arriba está la palanca del elevador
      ...zigzag(L0 - 62, L1 + 40),
      one(120, L1 + 29, 80),                                                   // la viga debajo de la escotilla 1 (Tita alcanza: 29)
      block(0, L1, 140, 3, 'piso'), block(180, L1, 140, 3, 'piso'),
      block(140, L1, 40, 3, 'escotilla', { id: 'esc1' }),
      // --- tramo 2: con viento. Nani alcanza la palanca que baja el puente; Kebachi rompe el hielo
      // (desde aquí suben los tres: escalones de 22 a 26 y vigas anchas, para que Kebachi y Tita lleguen con un brinco normal)
      ...escalera([L1 - 24, 1082, 1058, 1034, 1010, 986, 962, 938, 919], [130, 40, 130, 220, 130, 40, 130, 40, 130]),
      one(20, 900, 90), one(190, 856, 90),
      one(105, 878, 90, { id: 'puente', hidden: true }),                        // aparece con la palanca de Nani
      ...escalera([834, 812, 790, 768, 746, 723], [110, 30, 110, 190, 110, 30]),
      one(10, 700, 300, { type: 'vigaLarga' }),
      block(150, 660, 26, 40, 'nieve', { breakable: true, breakMsg: '¡Fuera hielo!' }),   // se brinca solo con doble salto
      ...escalera([678, 656, 636, 618], [200, 110, 200, 110]),                  // el camino sigue del otro lado del hielo
      one(120, L2 + 29, 80),
      block(0, L2, 140, 3, 'piso'), block(180, L2, 140, 3, 'piso'),
      block(140, L2, 40, 3, 'escotilla', { id: 'esc2' }),                        // Kebachi la empuja hacia arriba
      one(138, L2 + 14, 44, { id: 'escalon2', hidden: true }),                 // y queda un escalón para subir fácil
      // --- tramo 3: la punta. La reja se abre cuando Tita llega junto a ella (cabe entre los barrotes)
      ...escalera([546, 522, 498, 474, 450, 426, 402, 378, 354, 327], [130, 40, 130, 220, 130, 40, 130, 220, 130, 100]),
      one(170, 300, 140, { type: 'vigaLarga' }),
      ...escalera([278, 256, 234, 212, 190, 168, 146, 124], [120, 30, 120, 210, 120, 30, 120, 30]),
      one(110, 100, 100),
      one(118, CIMA, 84, { type: 'cima' }),
      block(110, CIMA - 30, 100, 30, 'reja', { id: 'rejaCima' }),              // tapa la punta hasta que Tita la abre
    ];
    s.forEach(o => { o.active = !o.hidden; });
    return s;
  }
  const HATCHES = [
    { id: 'esc1', zone: { x: 120, y: L1 + 4, w: 80, h: 24 } },
    { id: 'esc2', zone: { x: 120, y: L2 + 4, w: 80, h: 24 } },
  ];

  const INTRO5 = [
    { who: null, bg: 'paisaje-vuelo-3-paris', text: 'París, tarde de Navidad. El avioncito aterrizó\njunto a la Torre Eiffel...' },
    { who: 'nani', mood: 3, text: '¡Subamos hasta arriba! ¡Desde ahí se ve todo el mundo!' },
    { who: 'tita', mood: 2, text: '¿Hasta ARRIBA? ¿Con este viento? Ay no, ay no...' },
    { who: 'kebachi', text: 'Desde arriba vemos a dónde ir. Pero esa primera viga\nestá altísima... Nani, creo que tú eres la mejor para eso.' },
    { who: 'nani', mood: 3, text: '¿YO? ¡Claro que yo! ¡Con mi doble salto llego\ny les mando el elevador!' },
    { who: null, text: 'CAPÍTULO 5 — La Torre Eiffel\n\n←→ caminar   ↑ saltar   Tab cambiar de gato\nNani sube primero y pide el elevador. Cuidado con el viento: Tita avisa con su "!".' },
  ];
  const FINALES = {
    boston: { nombre: 'Boston', postal: 'postal-boston', color: '#7fb0e0', texto: 'Con Brenda y Sergio, en la nieve' },
    monterrey: { nombre: 'Monterrey', postal: 'postal-monterrey', color: '#f2a23a', texto: 'Con la familia, junto al Cerro de la Silla' },
    cdmx: { nombre: 'Ciudad de México', postal: 'postal-cdmx', color: '#e2524f', texto: 'Con la familia de Diana, en las trajineras' },
  };
  const ORDEN_FINALES = ['cdmx', 'monterrey', 'boston'];
  const OUTROS5 = {
    boston: [{ who: 'kebachi', text: 'Boston. Hace frío... pero ahí están Brenda y Sergio.' }, { who: 'nani', mood: 3, text: '¡Nieve otra vez! ¡Vamos, vamos!' }],
    monterrey: [{ who: 'nani', mood: 3, text: '¡Monterrey! ¡Allá hay un montón de gatitos!' }, { who: 'tita', text: 'Y hace calorcito... está bien. Vamos.' }],
    cdmx: [{ who: 'tita', mood: 3, text: 'A la Ciudad de México... con Bianca y Pelusa.' }, { who: 'kebachi', text: 'Y luego trajineras. Yo manejo.' }],
  };

  // ---------- El elevador: Nani jala la palanca larga y baja por los otros dos ----------
  const PALANCA_E = { x: 178, y: L1 + 3, w: 14, h: 26 };        // sobre la viga de hasta arriba de la base
  const EL = { x: 116, w: 88, h: 48 };                           // la cabina
  const ET = { jala: 0.9, baja: 3.6, abre: 4, entran: 5.4, sube: 8.2, sale: 9 };   // segundos de la escena
  let elev = null;                                               // { t, y (piso de la cabina), puerta 0..1, palanca 0..1 }
  const suave = p => { p = Math.max(0, Math.min(1, p)); return p * p * (3 - 2 * p); };
  function llamarElevador() {
    phase5 = 'elevador'; elev = { t: 0, y: L1, puerta: 0, palanca: 0, dicho: 0 };
    gust.on = 0; gust.t = 4; bubbles = []; banner5 = null;
    cats.forEach(c => { c.vx = 0; c.vy = 0; c.kb = 0; c.slam = false; c.slamHit = 0; c.onGround = true; c.sense = false; });
    const n = cats[1]; n.x = 138; n.y = L1 + 29 - n.h; n.face = 1;
    // Kebachi y Tita esperan abajo, uno de cada lado
    [[0, 88, 1], [2, 216, -1]].forEach(([i, x, f]) => { const c = cats[i]; c.x = x; c.y = L0 - c.h; c.face = f; });
    sfx.click();
  }
  function updateElevador(dt) {
    const e = elev, a = e.t; e.t += dt;
    const t = e.t, paso = s => a < s && t >= s, k = cats[0], n = cats[1], ti = cats[2];
    cats.forEach(c => { c.anim += dt; });
    e.palanca = t < 0.5 ? suave(t / 0.5) : 1 - suave((t - 0.9) / 0.6);   // baja... y sola vuelve a subir
    if (paso(0.5)) { sfx.thud(); shake = 0.15; }
    e.y = t < ET.entran ? L1 + (L0 - L1) * suave((t - ET.jala) / (ET.baja - ET.jala)) : L0 + (L1 - L0) * suave((t - ET.entran - 0.3) / (ET.sube - ET.entran - 0.3));
    e.puerta = t < ET.entran ? suave((t - ET.baja) / 0.35) : 1 - suave((t - ET.entran) / 0.3);
    if (paso(1.2)) say(n, '¡Va el elevador!', 2);
    if (paso(ET.baja)) sfx.coin();                                        // ¡din!
    if (paso(ET.baja + 0.1)) say(ti, '¿Elevador? ¡Por fin!', 1.8);
    // entran caminando
    const p = (t - ET.abre) / (ET.entran - ET.abre - 0.2), anda = p > 0 && p < 1;
    k.x = 88 + (126 - 88) * suave(p); ti.x = 216 + (174 - 216) * suave(p);
    k.vx = anda ? 30 : 0; ti.vx = anda ? -30 : 0;
    if (paso(ET.entran)) { sfx.click(); say(k, 'Así sí.', 1.8); }
    if (t > ET.entran) { k.y = e.y - k.h; ti.y = e.y - ti.h; }
    if (paso(ET.sube)) { sfx.win(); solids.find(o => o.id === 'esc1').active = false; }
    bubbles.forEach(b => { b.t -= dt; }); bubbles = bubbles.filter(b => b.t > 0);
    shake = Math.max(0, shake - dt);
    if (t >= ET.sale) {
      elev = null; phase5 = 'subir'; bubbles = []; irTramo(1);
      banner5 = { text: '¡Ya están los TRES en el primer piso! Desde aquí suben juntos.', t: 4 };
    }
  }
  function drawCabina(atras) {   // atrás: el fondo; adelante: el barandal, la puerta y el techo (los gatos quedan en medio)
    const e = elev, x = EL.x, w = EL.w, y = e.y - EL.h;
    if (atras) {
      Q(x + w / 2 - 6, L1 - 200, 1, y - L1 + 200, '#2a1c18'); Q(x + w / 2 + 5, L1 - 200, 1, y - L1 + 200, '#2a1c18');   // cables
      if (drawObj('objeto-elevador', 0, 160, e.y + 3.5)) return;
      Q(x, y, w, EL.h, '#5e2a22'); Q(x + 3, y + 6, w - 6, EL.h - 9, '#f0b45a'); Q(x + 3, y + 6, w - 6, 12, '#ffd98a');
      for (let i = 1; i < 5; i++) Q(x + 3 + i * (w - 6) / 5, y + 6, 1, EL.h - 9, '#c07a3a');
      Q(x + w / 2 - 5, y + 6, 10, 3, '#fff6c8');
      return;
    }
    const c1 = '#7a3528', c2 = '#b5583a', oro = '#e6c25a';
    const hojaE = sheet('objeto-elevador');
    if (hojaE && hojaE.n >= 3) {   // elevador antiguo: cuadro 2 = reja abierta (entran), cuadro 3 = reja cerrada delante de ellos
      drawObj('objeto-elevador', e.puerta > 0.5 ? 1 : 2, 160, e.y + 3.5);
      return;
    }
    if (hojaE) {   // la reja plegable y, encima, el marco dibujado por ChatGPT
      const hw = 41 * (1 - e.puerta), arriba = e.y - 39;
      for (const [x0, s] of [[118.5, 1], [201.5, -1]]) for (let i = 0; i <= 6; i++) Q(x0 + s * hw * i / 6 - 0.5, arriba, 1, 39, oro);
      if (hw > 1) for (const yy of [arriba + 12, arriba + 26]) { Q(118.5, yy, hw, 1, oro); Q(201.5 - hw, yy, hw, 1, oro); }
      drawObj('objeto-elevador', 1, 160, e.y + 3.5);
      return;
    }
    Q(x - 3, y - 4, w + 6, 7, c1); Q(x - 3, y - 4, w + 6, 1.5, c2); Q(x + w / 2 - 12, y - 8, 24, 4, c1); Q(x + w / 2 - 12, y - 8, 24, 1, oro);
    for (let i = 0; i < 9; i++) Q(x + 2 + i * 10, y + 3, 2, 2, (Math.floor(playTime * 3) + i) % 3 ? '#ffe9a0' : '#ff9a6a');   // foquitos
    Q(x - 1, y, 4, EL.h, c1); Q(x + w - 3, y, 4, EL.h, c1); Q(x - 1, y, 1, EL.h, c2); Q(x + w - 3, y, 1, EL.h, c2);
    Q(x - 3, e.y - 2, w + 6, 4, c1); Q(x - 3, e.y - 2, w + 6, 1, oro);
    const hw = (w / 2 - 3) * (1 - e.puerta);                          // reja plegable de dos hojas
    for (const [x0, s] of [[x + 3, 1], [x + w - 3, -1]]) for (let i = 0; i <= 5; i++) Q(x0 + s * hw * i / 5 - 0.5, y + 6, 1, EL.h - 8, oro);
    if (hw > 1) { Q(x + 3, y + 24, hw, 1, oro); Q(x + w - 3 - hw, y + 24, hw, 1, oro); }
  }
  function drawPalancaE() {   // larga: el mango gira de arriba a abajo
    const hoja = sheet('objeto-palanca-larga');
    if (hoja) {   // los tres cuadros comparten la orilla izquierda de la base: se alinean por ahí
      const pa = elev ? elev.palanca : 0, f = pa < 0.33 ? 0 : pa < 0.75 ? 1 : 2, [cx, cy, cw, ch] = hoja.cajas[f];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(hoja.img, f * hoja.w + cx, cy, cw, ch, Math.round((176 + SX1) * PX), Math.round((L1 + 29 + SY1) * PX) - ch, cw, ch);
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      return;
    }
    const p = elev ? elev.palanca : 0, bx = PALANCA_E.x + 9 + SX1, by = L1 + 27 + SY1, an = -1.25 + p * 1.05, L = 22;
    Q(PALANCA_E.x + 4, L1 + 25, 11, 4, '#3a3a44'); Q(PALANCA_E.x + 4, L1 + 25, 11, 1, '#8a929c');
    const px = bx + Math.cos(an) * L, py = by + Math.sin(an) * L;
    ctx.lineCap = 'round'; ctx.strokeStyle = '#2a2a32'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, py); ctx.stroke();
    ctx.strokeStyle = '#b8c0c8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(px, py); ctx.stroke(); ctx.lineCap = 'butt';
    ctx.fillStyle = p > 0.5 ? '#7fe08a' : '#e64a4a'; ctx.beginPath(); ctx.arc(px, py, 3.5, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(px - 1.5, py - 2, 1.2, 1.2);
  }
  let mitades = null;
  function renderElevador() {   // pantalla partida: izquierda, Nani arriba; derecha, el elevador
    const cam = y => Math.max(0, Math.min(TH - H, y)), camN = cam(L1 - 85), camE = cam(elev.y - H * 0.68);
    if (!mitades) { mitades = document.createElement('canvas'); mitades.width = W * PX; mitades.height = H * PX; }
    const mc = mitades.getContext('2d'), h = W * PX / 2, guarda = camY5;
    [camN, camE].forEach((y, i) => {
      camY5 = y; drawBack(); SX1 = 0; SY1 = -Math.round(camY5 * PX) / PX;
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      solids.forEach(drawSolid5); drawPalancaE();
      if (i === 1) drawCabina(true);
      cats.forEach((c, j) => { if ((j === 1) === (i === 0)) drawCat1(c); });
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      if (i === 1) drawCabina(false);
      mc.drawImage(buf, h / 2 + (i ? 0 : 20 * PX), 0, h, H * PX, i * h, 0, h, H * PX);
    });
    camY5 = guarda; SX1 = 0; SY1 = 0;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(mitades, 0, 0);
    ctx.fillStyle = '#1a1424'; ctx.fillRect(h - 6, 0, 12, H * PX); ctx.fillStyle = '#ffd27a'; ctx.fillRect(h - 2, 0, 4, H * PX);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    blit();
    for (const b of bubbles) {
      const nani = b.cat === cats[1], x = b.cat.x + b.cat.w / 2 - (nani ? 100 : 80) + (nani ? 0 : W / 2);
      bubble(b.text, x, b.cat.y + b.cat.h - (b.cat.spriteH || b.cat.h) - (nani ? camN : camE) - 1);
    }
    const f = Math.max(1 - elev.t / 0.3, (elev.t - ET.sale + 0.4) / 0.4);
    if (f > 0) { vctx.fillStyle = `rgba(20,12,24,${Math.min(1, f)})`; vctx.fillRect(0, 0, W * S, H * S); }
  }

  let phase5, camY5, t5, gust, banner5, hints5, kib5, kgot5, ktot5, sel5, choice5, fade5, endT5;

  function start() {
    solids = buildTower();
    cats = ORDER.map((id, n) => {
      const d = CATS1[id];
      return { id, def: d, x: 70 + n * 24, y: L0 - d.h, w: d.w, h: d.h, vx: 0, vy: 0, onGround: true, coyote: 0, jumpsLeft: d.jumps,
        face: 1, anim: rnd() * 3, inv: 0, kb: 0, slam: false, pushing: false, sense: false };
    });
    active = 1; elev = null; particles = []; bubbles = []; shake = 0;   // empieza Nani: es su reto
    kib5 = [];
    for (const s of solids) if (s.type === 'viga' && rnd() < 0.45) kib5.push({ x: s.x + s.w / 2, y: s.y - 6, got: false });
    kgot5 = 0; ktot5 = kib5.length;
    phase5 = 'subir'; camY5 = TH - H; t5 = 0; gust = { t: 3, on: 0, dir: 1 }; banner5 = null; sel5 = 1; choice5 = null; fade5 = 1; endT5 = 0;
    hints5 = [
      { y: L0 + 2, text: 'Solo Nani (2) alcanza la primera viga: ¡doble salto! Kebachi y Tita la esperan aquí.' },
      { y: L1 + 60, text: '¡Ahí está la palanca del elevador! Que Nani la jale.' },
      { y: L2 + 60, text: '¡Una escotilla! Solo Kebachi (1) tiene fuerza para abrirla hacia arriba: que brinque justo debajo.' },
      { y: L1 - 40, text: '¡Viento! Cuando Tita grita "!", viene una ráfaga: agárrense en una viga.' },
      { y: 905, text: 'Hay una palanca allá arriba, al otro lado. Solo Nani (2) llega con doble salto.' },
      { y: 710, text: '¡Un montón de hielo! Kebachi (1) lo puede romper caminando hacia él.' },
      { y: 126, text: '¡Ya casi! La reja está cerrada: solo Tita (3) cabe entre los barrotes. ¡Que suba hasta aquí!' },
    ].map(h => Object.assign({ done: false }, h));
    say(cats[0], 'Nani, creo que tú eres la mejor para esto.', 4.5);
  }

  // tramo 0 = la base, 1 = el viento, 2 = la punta, 3 = la cima (ahí llegan y viene la decisión)
  let escAbre = 0;
  function abrirEsc2() { solids.find(o => o.id === 'esc2').active = false; solids.find(o => o.id === 'escalon2').active = true; }
  function irTramo(n) {
    const y = [L0, L1, L2, CIMA][n];
    HATCHES.slice(0, n).forEach(h => { solids.find(o => o.id === h.id).active = false; });
    if (n >= 2) abrirEsc2();
    if (n === 3) solids.find(o => o.id === 'rejaCima').active = false;
    cats.forEach((c, i) => { c.x = (n === 3 ? 122 : 40) + i * 27; c.y = y - c.h; c.vx = 0; c.vy = 0; c.kb = 0; c.slam = false; c.onGround = true; });
    gust.on = 0; gust.t = 4; bubbles = []; camY5 = Math.max(0, Math.min(TH - H, y - H * 0.55));
  }
  const tramoActual = () => { const y = Math.min(...cats.map(c => c.y + c.h)); return solids.find(o => o.id === 'esc1').active || y > L1 ? 0 : solids.find(o => o.id === 'esc2').active || y > L2 ? 1 : 2; };
  function update(dt) {
    t5 += dt; playTime += dt;
    if (fade5 > 0 && phase5 === 'subir') fade5 = Math.max(0, fade5 - dt * 2);
    if (phase5 === 'decidir') {
      if (inp.left() && t5 > 0.2) { sel5 = (sel5 + 2) % 3; t5 = 0; sfx.swap(); }
      if (inp.right() && t5 > 0.2) { sel5 = (sel5 + 1) % 3; t5 = 0; sfx.swap(); }
      // patitas 1, 2 y 3 (teclas, clic o dedo): la primera vez se ilumina esa familia; otra vez la misma, y se van
      const pide = pressed.Digit1 ? 0 : pressed.Digit2 ? 1 : pressed.Digit3 ? 2 : tapped && tapPos ? Math.min(2, Math.floor(tapPos.x * 3)) : -1;
      const otraVez = pide >= 0 && pide === sel5 && yaEligio5;
      if (pide >= 0 && !otraVez) { sel5 = pide; yaEligio5 = true; t5 = 0; sfx.swap(); return; }
      if ((otraVez || (inp.confirm() && !tapped)) && t5 > 0.4) {
        choice5 = ORDEN_FINALES[sel5]; sfx.win();
        try { const s = loadSave(); s.final = choice5; localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { /* nada */ }
        winChapter();
      }
      return;
    }
    if (phase5 === 'cima') { endT5 += dt; if (endT5 > 2.2) { phase5 = 'decidir'; t5 = 0; yaEligio5 = false; } return; }
    if (phase5 === 'elevador') { updateElevador(dt); return; }
    if (pressed.KeyR) { const n = tramoActual(); start(); if (n) irTramo(n); return; }   // vuelve al principio de ESTE tramo

    let sw = -1;
    if (inp.swap()) sw = (active + 1) % 3;
    if (pressed.Digit1) sw = 0; if (pressed.Digit2) sw = 1; if (pressed.Digit3) sw = 2;
    if (sw >= 0 && sw !== active) { active = sw; sfx.swap(); const c = cats[active]; say(c, c.def.lines[Math.floor(rnd() * c.def.lines.length)]); }

    updateBoxes(dt);
    cats.forEach((c, i) => updateCat(c, i === active, dt));

    // viento: ráfagas a partir del primer piso
    const windy = cats[active].y < L1;
    gust.t -= dt;
    if (gust.on > 0) {
      gust.on -= dt;
      for (const c of cats) if (c.y < L1) { moveX(c, gust.dir * (c.onGround ? 18 : 30) * dt, null); }
      if (rnd() < 0.7) particles.push({ x: gust.dir > 0 ? -4 : 324, y: camY5 + rnd() * H, vx: gust.dir * (180 + rnd() * 80), vy: (rnd() - 0.5) * 20, life: 2, c: 'rgba(255,255,255,0.8)', s: rnd() < 0.5 ? 1 : 0.5, float: true });
      if (gust.on <= 0) gust.t = 5 + rnd() * 3;
    } else if (gust.t <= 0 && windy) { gust.on = 1.4; gust.dir = rnd() < 0.5 ? -1 : 1; }
    const tita = cats[2];
    tita.sense = windy && gust.on <= 0 && gust.t < 1.1;

    // croquetas
    for (const k of kib5) if (!k.got) for (const c of cats) if (overlap(c, { x: k.x - 5, y: k.y - 5, w: 10, h: 10 })) {
      k.got = true; kgot5++; sfx.coin(); break;
    }
    // escotillas: se abren cuando los tres están en la viga de abajo
    // la palanca larga de la base: solo Nani llega
    if (solids.find(o => o.id === 'esc1').active && overlap(cats[1], PALANCA_E)) { llamarElevador(); return; }
    // la escotilla del segundo piso: Kebachi brinca debajo y la abre de un empujón
    const esc2 = solids.find(o => o.id === 'esc2'), zona2 = HATCHES[1].zone, quien = cats[active];
    if (esc2.active && overlap(quien, zona2)) {
      if (active === 0 && inp.jump()) {
        abrirEsc2(); escAbre = 0.5; sfx.thud(); sfx.win(); shake = 0.25; say(cats[0], '¡Puf! ¡Abierta!', 1.8);
        for (let i = 0; i < 20; i++) particles.push({ x: esc2.x + rnd() * esc2.w, y: esc2.y, vx: (rnd() - 0.5) * 80, vy: -40 - rnd() * 90, life: 0.8, c: '#fff6c8', s: 1 });
        banner5 = { text: '¡Kebachi abrió la escotilla! ¡Arriba los TRES!', t: 3 };
      } else if (!banner5) banner5 = { text: active === 0 ? '¡Kebachi, brinca y empújala hacia arriba!' : 'Está pesadísima... ¡que venga Kebachi (1) a empujarla!', t: 2.5 };
    }
    escAbre = Math.max(0, escAbre - dt);
    // palanca de Nani (baja el puente) y palanca de Tita (abre la reja de la punta)
    const palancaN = { x: 250, y: 842, w: 10, h: 14 };
    const puente = solids.find(o => o.id === 'puente'), reja = solids.find(o => o.id === 'rejaCima');
    if (!puente.active && cats.some(c => overlap(c, palancaN))) { puente.active = true; sfx.click(); banner5 = { text: '¡Nani jaló la palanca y bajó una viga-puente para los demás!', t: 3.5 }; }
    const junto = { x: 80, y: 30, w: 160, h: 74 };   // junto a la reja (arriba, o en la viga de abajo)
    if (reja.active) {
      if (overlap(cats[2], junto) && cats[2].onGround) {
        reja.active = false; sfx.click(); sfx.win(); say(cats[2], '¡Yo sí quepo!', 2);
        for (let i = 0; i < 24; i++) particles.push({ x: reja.x + rnd() * reja.w, y: reja.y + rnd() * reja.h, vx: (rnd() - 0.5) * 70, vy: -rnd() * 70, life: 0.9, c: '#fff6c8', s: 1 });
        banner5 = { text: '¡Tita se metió entre los barrotes y abrió la reja! Suban los TRES a la punta.', t: 4 };
      } else if (active !== 2 && overlap(cats[active], junto) && !banner5) banner5 = { text: 'La reja está cerrada. Cambia a Tita (3) y tráela: ella cabe entre los barrotes.', t: 3 };
    }
    // pistas
    const ac = cats[active];
    for (const h of hints5) if (!h.done && ac.y + ac.h <= h.y + 2 && ac.y + ac.h > h.y - 60) { h.done = true; banner5 = { text: h.text, t: 5 }; }
    // la cima: los tres arriba
    if (!reja.active && !banner5 && overlap(cats[active], { x: 110, y: CIMA - 30, w: 100, h: 30 })) {
      const faltan = cats.filter(c => !overlap(c, { x: 110, y: CIMA - 30, w: 100, h: 30 })).map(c => c.def.name).join(' y ');
      if (faltan) banner5 = { text: `¡Ya casi! Falta que suba ${faltan}.`, t: 2.5 };
    }
    const cima = { x: 110, y: CIMA - 30, w: 100, h: 30 };
    if (cats.every(c => overlap(c, cima))) { phase5 = 'cima'; endT5 = 0; pedirFondos(6); sfx.win(); banner5 = { text: '¡LLEGARON A LA PUNTA DE LA TORRE EIFFEL!', t: 3 }; }

    particles.forEach(p => { if (!p.float) p.vy += 300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    particles = particles.filter(p => p.life > 0);
    bubbles.forEach(b => { b.t -= dt; }); bubbles = bubbles.filter(b => b.t > 0);
    if (banner5) { banner5.t -= dt; if (banner5.t <= 0) banner5 = null; }
    shake = Math.max(0, shake - dt);
    const ty = Math.max(0, Math.min(TH - H, ac.y + ac.h / 2 - H * 0.55));
    camY5 += (ty - camY5) * Math.min(1, dt * 5);
  }

  // ---------- Dibujo ----------
  function img(k) { return typeof FONDOS1 !== 'undefined' && FONDOS1[k] && FONDOS1[k].ok ? FONDOS1[k] : null; }
  function drawBack() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    const panels = ['fondo-eiffel-3', 'fondo-eiffel-2', 'fondo-eiffel-1'].map(img);
    if (panels.every(Boolean)) {   // los tres fondos verticales, uno sobre otro (el 3 arriba)
      let y = 0;
      const total = panels.reduce((a, p) => a + p.height / PX, 0), off = TH - total;
      for (const p of panels) { const h = p.height / PX; ctx.drawImage(p, 0, Math.round((off + y - camY5) * PX), W * PX, h * PX); y += h; }
      ctx.setTransform(PX, 0, 0, PX, 0, 0);
      return;
    }
    // provisional: cielo del atardecer (abajo) a la noche (arriba), el enrejado y las luces de París
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    const k = camY5 / (TH - H);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, k < 0.4 ? '#141a3a' : '#2a2050'); g.addColorStop(1, k < 0.4 ? '#3a2c5a' : '#f2a07a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = 'rgba(255,250,220,0.8)'; ctx.fillRect((i * 97) % W, ((i * 53) % 120), 1, 1); }
    ctx.strokeStyle = 'rgba(90,60,45,0.55)'; ctx.lineWidth = 2;
    const narrow = y => 40 + (1 - y / TH) * 90;   // la torre se angosta hacia arriba
    for (let y = Math.floor(camY5 / 40) * 40; y < camY5 + H + 40; y += 40) {
      const n = narrow(y), sy = y - camY5;
      ctx.beginPath(); ctx.moveTo(n, sy); ctx.lineTo(W - n, sy + 40); ctx.moveTo(W - n, sy); ctx.lineTo(n, sy + 40); ctx.stroke();
      ctx.fillStyle = 'rgba(255,215,120,0.7)'; ctx.fillRect(n - 1, sy, 2, 2); ctx.fillRect(W - n - 1, sy + 20, 2, 2);
    }
  }
  function drawSolid5(s) {
    if (!s.active) {
      if (s.hidden && s.id === 'puente') { ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.setLineDash([2, 2]); ctx.strokeRect(s.x, s.y + SY1, s.w, s.h); ctx.setLineDash([]); }
      return;
    }
    const { x, y, w, h } = s;
    switch (s.type) {
      case 'viga': case 'vigaLarga': case 'cima':
        Q(x, y, w, h, '#5a3a2a'); Q(x, y, w, 1, '#9a6a4a'); Q(x, y + h - 1, w, 1, '#3a2418');
        for (let i = x + 3; i < x + w - 2; i += 8) Q(i, y + 1.5, 1, 1, '#c89a6a');
        if (s.type === 'cima') { Q(x + w / 2 - 2, y - 26, 4, 26, '#6a4a3a'); Q(x + w / 2 - 4, y - 32, 8, 6, '#ffe9a0'); }
        break;
      case 'piso': Q(x, y, w, h, '#6a4a3a'); Q(x, y, w, 1.5, '#a07050'); break;
      case 'escotilla':
        if (!drawObj('objeto-escotilla', 0, x + w / 2, y + h)) { Q(x, y, w, h, '#4a5058'); Q(x + 2, y + 1, w - 4, 1, '#8a929c'); for (let i = x + 4; i < x + w; i += 8) Q(i, y + 3, 1.5, 1.5, '#c0c8d0'); }
        break;
      case 'techito': Q(x, y, w, h, '#5a3a2a'); for (let i = x; i < x + w; i += 6) Q(i, y + h, 1, 14, 'rgba(90,58,42,0.6)'); break;
      case 'reja': for (let i = x; i < x + w; i += 5) Q(i, y, 2, h, '#3a3a44'); Q(x, y, w, 1.5, '#6a6a74'); break;
      default: drawProp1(s);
    }
  }
  function render() {
    if (phase5 === 'decidir') return renderDecision();
    if (phase5 === 'elevador') return renderElevador();
    drawBack();
    SX1 = shake > 0 ? Math.round((rnd() - 0.5) * 4) : 0; SY1 = -Math.round(camY5 * PX) / PX;
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    solids.forEach(drawSolid5);
    // palancas
    drawPalancaE();
    if (!solids.find(o => o.id === 'esc2').active) {   // la tapa, levantada a un lado
      const an = -Math.PI * 0.55 * (1 - escAbre / 0.5);
      ctx.save(); ctx.translate(180, L2 + 1 + SY1); ctx.rotate(-an); ctx.fillStyle = '#4a5058'; ctx.fillRect(-40, -1.5, 40, 3); ctx.fillStyle = '#8a929c'; ctx.fillRect(-40, -1.5, 40, 1); ctx.restore();
    }
    const pal = (x, y, on) => { Q(x + 3, y + 6, 4, 8, '#3a3a44'); Q(x + (on ? 6 : 1), y, 3, 8, on ? '#7fe08a' : '#e64a4a'); };
    pal(250, 842, solids.find(o => o.id === 'puente').active);
    for (const k of kib5) if (!k.got) drawKibble1(k);
    cats.forEach((c, i) => { if (i !== active) drawCat1(c); }); drawCat1(cats[active]);
    if (gust.on > 0) drawObj('objeto-rafaga', Math.floor(t5 * 8), gust.dir > 0 ? 40 + (1.4 - gust.on) * 200 : 280 - (1.4 - gust.on) * 200, camY5 + 110);
    particles.forEach(p => Q(p.x, p.y, p.s, p.s, p.c));
    // flecha: ¡hay que SUBIR! Apunta a la siguiente escotilla (o a la punta); si está fuera de la pantalla, desde arriba
    if (phase5 === 'subir' && typeof drawFlecha1 === 'function') {
      const e1 = solids.find(o => o.id === 'esc1'), e2 = solids.find(o => o.id === 'esc2');
      const meta = e1 && e1.active ? { x: 160, y: L1 } : e2 && e2.active ? { x: 160, y: L2 } : { x: 160, y: CIMA, punta: true };
      const sy = meta.y - camY5, bote = Math.abs(Math.sin(playTime * 4)) * 4;
      if (sy < 14) drawFlecha1(meta.x, 48 - bote, 'arriba');                       // está arriba, fuera de la pantalla
      else if (meta.punta) drawFlecha1(meta.x, sy - 40 - bote, 'abajo');            // la punta: aquí es
      else drawFlecha1(meta.x, sy + 20 - bote, 'arriba');                           // debajo de la escotilla: ¡por aquí se sube!
    }
    SY1 = 0; SX1 = 0;
    blit();
    // HUD
    cats.forEach((c, i) => hudPortrait(c.id, 4 + i * 26, 4, i === active, String(i + 1)));
    hudCounter(`${kgot5} / ${ktot5}`);
    const prog = 1 - Math.max(0, Math.min(1, cats[active].y / TH));
    roundRect(W - 10, 22, 4, 110, 2, 'rgba(30,20,40,0.5)'); roundRect(W - 10, 22 + 110 * (1 - prog), 4, 110 * prog, 2, '#ffd27a');
    const top = c => c.y + c.h - (c.spriteH || c.h) - camY5;
    for (const b of bubbles) bubble(b.text, b.cat.x + b.cat.w / 2, top(b.cat) - 1);
    if (tita_sense()) txt('!', cats[2].x + cats[2].w / 2, top(cats[2]) - 5 + Math.sin(playTime * 12), 9, '#e64a4a', 'center');
    if (banner5) hudBanner(banner5.text);
    hudBar(`${cats[active].def.name}:  ${cats[active].def.ability}`);
    if (phase5 === 'cima') { vctx.fillStyle = `rgba(20,12,30,${Math.min(0.85, endT5 / 2)})`; vctx.fillRect(0, 0, W * S, H * S); }
    if (fade5 > 0) { vctx.fillStyle = `rgba(20,12,24,${fade5})`; vctx.fillRect(0, 0, W * S, H * S); }
  }
  const tita_sense = () => cats[2].sense;

  // el cielo con las tres familias: izquierda CDMX, en medio Monterrey, derecha Boston. La elegida brilla; las otras se apagan
  let luzC = [0, 0, 0], yaEligio5 = false;
  function patita(x, y, k, num, on) {   // huellita con su número
    const oval = (dx, dy, rx, ry, rot) => { vctx.beginPath(); vctx.ellipse((x + dx * k) * S, (y + dy * k) * S, rx * k * S, ry * k * S, rot, 0, Math.PI * 2); vctx.fill(); };
    const huella = g => { oval(0, 3, 7.4 + g, 6 + g, 0); oval(-8, -3.2, 2.5 + g, 3.4 + g, -0.5); oval(-3, -7, 2.6 + g, 3.6 + g, -0.15); oval(3, -7, 2.6 + g, 3.6 + g, 0.15); oval(8, -3.2, 2.5 + g, 3.4 + g, 0.5); };
    vctx.fillStyle = '#3a1430'; huella(1.3); vctx.fillStyle = on ? '#ffd27a' : '#f3dfe4'; huella(0);
    txt(String(num), x, y + 3.4 * k, 9 * k, '#3a1430', 'center');
  }
  function renderCielo(im) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(im, 0, 0, W * PX, H * PX);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    luzC = luzC.map((v, i) => v + ((i === sel5 ? 1 : 0) - v) * 0.12);
    const g = ctx.createLinearGradient(0, 0, W, 0), osc = i => `rgba(15,10,34,${(0.5 * (1 - luzC[i])).toFixed(3)})`;
    [[0, 0], [0.31, 0], [0.38, 1], [0.64, 1], [0.7, 2], [1, 2]].forEach(([p, i]) => g.addColorStop(p, osc(i)));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 90);
    for (let i = 0; i < 12; i++) { ctx.globalAlpha = 1 - (i + 1) / 13; ctx.fillRect(0, 90 + i, W, 1); }   // se desvanece antes de los gatitos
    ctx.globalAlpha = 1;
    for (let i = 0; i < 26; i++) {   // chispitas alrededor de la elegida
      const f = (playTime * 0.25 + i * 0.137) % 1, x = W / 6 + sel5 * W / 3 + Math.sin(i * 2.4) * 46, y = 100 - f * 90;
      ctx.fillStyle = `rgba(255,232,160,${(Math.sin(f * Math.PI) * 0.8).toFixed(2)})`; ctx.fillRect(x + Math.sin(playTime + i) * 3, y, i % 4 ? 1 : 1.75, i % 4 ? 1 : 1.75);
    }
    blit();
    ORDEN_FINALES.forEach((k, i) => {
      const f = FINALES[k], on = i === sel5, z = on ? 8 : 6.5, w = measure(f.nombre, z) + 32, x = W / 6 + i * W / 3 - w / 2, y = (i === 1 ? H - 22 : H - 67) - (on ? 1 + Math.sin(playTime * 4) : 0);
      // la 1 y la 3 van más arriba: en iPad los botones tapan las esquinas de abajo
      roundRect(x + 8, y - 6.5, w - 8, 13, 5, on ? 'rgba(90,30,50,0.92)' : 'rgba(30,14,40,0.75)');
      patita(x + 11, y, on ? 1.05 : 0.85, i + 1, on); txt(f.nombre, x + 25, y + 0.3, z, on ? '#ffd27a' : '#f3e8f6');
    });
    hudBar(isTouch ? '¿A dónde vamos?   Toquen una patita, y otra vez para irse' : '¿A dónde vamos?   Patita 1, 2 o 3   ·   Enter: ¡vamos para allá!');
  }
  function renderDecision() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;
    const v = img('vineta-cima');
    if (v) ctx.drawImage(v, 0, 0, W * PX, H * PX); else { ctx.fillStyle = '#141a3a'; ctx.fillRect(0, 0, W * PX, H * PX); }
    ctx.fillStyle = 'rgba(15,10,30,0.55)'; ctx.fillRect(0, 0, W * PX, H * PX);
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    const cielo = img('vineta-final-cielo');
    if (cielo) return renderCielo(cielo);
    const cw = 84, ch = 56, gap = 14, x0 = (W - (cw * 3 + gap * 2)) / 2, y0 = 60;
    ORDEN_FINALES.forEach((k, i) => {
      const f = FINALES[k], x = x0 + i * (cw + gap), on = i === sel5, lift = on ? 4 + Math.sin(playTime * 4) : 0;
      ctx.fillStyle = on ? '#fff6dc' : 'rgba(255,246,220,0.6)'; ctx.fillRect(x - 3, y0 - 3 - lift, cw + 6, ch + 6);
      const p = img(f.postal);
      if (p) ctx.drawImage(p, x, y0 - lift, cw, ch); else { ctx.fillStyle = f.color; ctx.fillRect(x, y0 - lift, cw, ch); }
    });
    blit();
    txt('¿A dónde vamos?', W / 2, 30, 13, '#ffd27a', 'center');
    txt('Desde la punta de la Torre Eiffel se ve todo el mundo...', W / 2, 44, 6, '#fff6dc', 'center');
    ORDEN_FINALES.forEach((k, i) => {
      const f = FINALES[k], x = x0 + i * (cw + gap) + cw / 2;
      txt(f.nombre, x, y0 + ch + 12, i === sel5 ? 8 : 6.5, i === sel5 ? '#ffd27a' : '#e8dcef', 'center');
      if (i === sel5) txt(f.texto, x, y0 + ch + 22, 5, '#fff6dc', 'center');
    });
    hudBar('←→ elegir   ·   Enter: ¡vamos para allá!');
  }

  CHAPTERS.push({
    num: 5, title: 'La Torre Eiffel', intro: INTRO5, storyBg: 'paisaje-vuelo-3-paris', start, update, render,
    partes: ['La base de la torre', 'El tramo del viento', 'La punta'].map((nombre, i) => ({ nombre, ir: () => irTramo(i) })),
    saltar: () => { if (phase5 === 'subir') { const n = tramoActual(); if (n === 0) llamarElevador(); else irTramo(n + 1); }   // al saltar la base, la escena del elevador sí sale
    },
    creditos: () => choice5 || 'boston',
    get outro() {
      const c = choice5 || 'boston';
      return [{ who: null, vineta: 'vineta-cima', text: `Desde la punta de la torre, los tres miraron hacia ${FINALES[c].nombre}...` },
        ...OUTROS5[c].map(p => Object.assign({ bg: 'vineta-cima' }, p)),
        // transiciones: despegan hacia la luz de su familia, y Diana va cerrando el libro (si todavía no están, sale la postal o la cima)
        { who: null, vineta: img('vineta-final-vuelo') ? 'vineta-final-vuelo' : FINALES[c].postal, text: `El avioncito rojo despegó otra vez,\nderechito a ${FINALES[c].nombre}.` },
        { who: null, vineta: img('vineta-final-libro') ? 'vineta-final-libro' : 'vineta-cima', text: '—Y esa... es otra historia.\nLa del segundo libro.' }];
    },
    score: () => `Croquetas: ${kgot5} / ${ktot5}${choice5 ? '    Destino: ' + FINALES[choice5].nombre : ''}`,
    dbg: () => ({ phase: phase5, elev,  cats, solids, camY: camY5, gust, sel: sel5, choice: choice5, setActive: i => { active = i; },
      place: (i, x, y) => { const c = cats[i]; c.x = x; c.y = y - c.h; c.vx = 0; c.vy = 0; } }),
  });
})();
