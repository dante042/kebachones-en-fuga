'use strict';
// =====================================================================
//  Capítulo 2 — El tren equivocado  (corredor automático sobre el techo del tren)
//  Ginebra → lago Lemán y viñedos de Lavaux → túnel del Simplon → lago Maggiore → Milano Centrale
// =====================================================================
(function () {
  // Gatos grandes (sprites @hd): alturas y física 1.5 veces más grandes que en el prototipo,
  // así los saltos duran lo mismo pero se ven proporcionados.
  const ROOF = 140, SPEED = 120, LEN = 8000, WAG = 196, GAPW = 16;
  const LEADX = 175, FOLLOW_GAP = 40, G2 = 1350;
  const JUMP_V = Math.sqrt(2 * G2 * 54), DJUMP_V = Math.sqrt(2 * G2 * 51);
  const LAG = Math.round(FOLLOW_GAP / SPEED * 60);

  // tramo dentro del vagón (túnel del Simplon)
  let dist, order, lead, hist, obs, kib, got, total, bumps, parts, banner2, hints2, t2, shake2, endT;

  const INTRO2 = [
    { who: null, bg: 'fondo-gva2-calle', text: 'Ginebra, Nochebuena. Los tres gatos bajaron\na la calle nevada, llena de lucecitas...' },
    { who: 'tita', mood: 2, bg: 'fondo-gva2-calle', text: '¡Hace muchísimo frío! ¿Ya nos regresamos?' },
    { who: 'nani', mood: 3, bg: 'fondo-gva2-calle', text: '¡Miren las lucecitas! ¡Y allá está la estación!' },
    { who: 'kebachi', bg: 'fondo-gva2-calle', text: 'Vamos a ver los trenes. Yo voy adelante.' },
    { who: null, bg: 'fondo-gva2-calle', text: 'CAPÍTULO 2 — El tren equivocado\n\n←→ caminar   ↑ saltar   Tab cambiar de gato\nLleguen los TRES a la estación... y súbanse al tren.' },
  ];
  // entre el andén y la carrera sobre el techo
  const MEDIO2 = [
    { who: null, bg: 'fondo-gva2-anden', text: '¡Se subieron! Las puertas se cerraron\ny el tren arrancó...' },
    { who: null, bg: 'fondo-gva2-anden', text: 'Pero adentro había un revisor:\n«Ehi! Dei gatti?!»' },
    { who: 'tita', mood: 2, bg: 'fondo-gva2-anden', text: '¡Nos vio! ¡Nos vio! ¡Corran!' },
    { who: 'kebachi', bg: 'fondo-gva2-anden', text: 'Por la ventanita del techo. ¡Arriba!' },
    { who: null, text: 'Sobre el techo del tren:\n\n↑ / espacio saltar    ▼ agacharse    Tab / Q / 1 2 3 quién va adelante\nCada gato pasa obstáculos distintos: ¡cambien al de adelante!' },
  ];
  const OUTRO2 = [
    // viñetas de premio: llegan a Milán sin saber dónde están
    { who: null, vineta: 'vineta-milan-1', text: 'El tren frenó despacito bajo un techo de fierro gigante.\n«Milano Centrale. Capolinea.»' },
    { who: null, vineta: 'vineta-milan-2', text: 'Bajaron del techo... y afuera había una ciudad ENORME.' },
    { who: 'tita', mood: 2, bg: 'vineta-milan-2', text: 'Esto NO es Ginebra. ¿Dónde estamos?' },
    { who: 'nani', mood: 2, bg: 'vineta-milan-2', text: 'No sé... ¡pero huele a pizza!' },
    { who: 'kebachi', bg: 'vineta-milan-2', text: 'Ya tenemos que regresarnos. Pero estamos lejísimos...' },
    { who: 'nani', mood: 3, bg: 'vineta-milan-2', text: '¿Y si mejor vamos a visitar a nuestra familia?\n¡La que vive lejos! Es Navidad.' },
    { who: 'tita', mood: 3, bg: 'vineta-milan-2', text: '...Eso sí me gusta. Pero ¿cómo?' },
    { who: 'kebachi', bg: 'vineta-milan-2', text: 'Primero salimos de aquí. Ya veremos.' },
];

  // ---------- Antes del tren: tres pantallas en Ginebra (motor de cuartos de cap1.js) ----------
  const one = (x, y, w, extra) => Object.assign({ x, y, w, h: 4, type: 'ledge', oneway: true }, extra);
  const block = (x, y, w, h, type, extra) => Object.assign({ x, y, w, h, type }, extra);
  let door2 = null;   // puerta del tren en el andén
  const DOOR2 = { x: 439, y: 100, w: 21, h: 34, btn: { x: 464, y: 110, w: 6, h: 8 } };   // puerta del tren a Milán
  const ROOMS2 = [
    { // 1. la calle (rue du Mont-Blanc → Place de Cornavin), una sola imagen de 759 de ancho:
      //    el Jet d'eau a la izquierda, el puestito de castañas y la fachada de Cornavin con su escalinata
      name: 'La calle de Ginebra', icon: '❄️', bg: 'fondo-gva2-calle', width: 759, floor: 158, spawn: [10, 30, 50], snow: true,
      tips: ['La estación está a la derecha: la estrellita marca la puerta.', 'Un montón de nieve tapa la escalinata: Kebachi (1) lo tumba caminando contra él.', 'Suban los TRES por la escalinata hasta la estrellita.'],
      solids: () => [
        one(0, 134, 68),                                   // el barandal del lago
        one(76, 50, 24), one(268, 58, 22),                 // arriba de los faroles
        one(116, 72, 40),                                  // un balcón
        one(136, 131, 62),                                 // la banca
        one(178, 84, 70),                                  // el toldo rojo
        one(236, 132, 52),                                 // la jardinera
        one(493, 94, 82), one(497, 124, 58),               // el puestito de castañas: techito y mostrador (Tita no alcanza)
        // la escalinata de la estación (sólida: no se puede pasar por debajo)
        block(580, 148, 124, 10, 'pared'), block(586, 138, 112, 10, 'pared'), block(592, 128, 100, 10, 'pared'),
        block(598, 118, 88, 10, 'pared'), block(604, 108, 76, 10, 'pared'),
        block(556, 118, 24, 40, 'nieve', { breakable: true, breakMsg: '¡Fuera nieve!' }),   // tapa la escalinata
      ],
      kibbles: [[30, 128], [88, 44], [160, 125], [200, 78], [262, 126], [136, 66], [280, 52], [330, 152], [400, 152], [460, 152],
        [530, 88, 'oro'], [520, 118], [600, 142], [640, 102], [670, 102], [730, 152]],
      exit: { x: 610, y: 66, w: 64, h: 42 },
      hints: [
        { x: 0, w: 60, text: 'Ginebra en Nochebuena: el Jet d\'eau y las lucecitas. ¡La estación está al fondo de la calle!' },
        { x: 440, w: 50, text: 'Un montón de nieve tapa la escalinata de la estación... Kebachi (1) lo puede tumbar.' },
        { x: 590, w: 40, text: '¡Las puertas de la estación! Suban los TRES hasta arriba de la escalinata.' },
      ],
    },
    { // 2. el vestíbulo de Cornavin: el boleto arriba de la marquesina de la entrada abre los torniquetes
      name: 'La estación Cornavin', icon: '🚉', bg: 'fondo-gva2-cornavin', width: 640, floor: 155, spawn: [20, 35, 50],
      tips: ['Los torniquetes de la derecha necesitan un boleto.', 'El boleto está arriba de la marquesina de la entrada, a la izquierda.', 'Nani (2): súbete a la maceta roja de la entrada y haz doble salto hasta la marquesina.'],
      solids: () => [
        one(4, 121, 22), one(106, 121, 18),                // las nochebuenas de la entrada
        one(4, 57, 114),                                   // la marquesina de la entrada (solo Nani llega, desde la maceta)
        one(136, 134, 32),                                 // el carrito de maletas
        one(172, 126, 24), one(225, 126, 26),              // las bancas del fondo
        one(192, 137, 20), one(213, 139, 55),              // maceta y banca grande
        one(276, 131, 60),                                 // los regalos del árbol
        one(290, 118, 34), one(298, 98, 22), one(304, 80, 14),   // el árbol de Navidad
        one(392, 103, 42), one(440, 103, 42), one(490, 103, 41), one(402, 118, 28),   // las tienditas
        one(416, 72, 88),                                  // las pantallas de salidas
        one(418, 138, 18), one(437, 147, 54), one(533, 122, 16),
        one(556, 68, 78),                                  // el balcón sobre el pasillo a los andenes
        block(552, -200, 8, 355, 'torniquete', { id: 'gate' }),   // los torniquetes (pintados en el fondo)
      ],
      keyAt: { x: 60, y: 50, msg: '¡Nani encontró un boleto arriba de la marquesina! Se abrieron los torniquetes.' },
      roombas: [{ x: 150, min: 120, max: 400, vx: 34, skin: 'objeto-barredora', w: 42, h: 22 }],   // la barredora amarilla que limpia la estación
      kibbles: [[15, 115], [92, 50, 'oro'], [115, 115], [150, 128], [200, 131], [240, 133], [300, 112], [306, 74], [410, 97], [460, 97],
        [510, 97], [450, 66], [480, 66], [540, 116], [590, 62], [620, 62], [350, 150], [250, 150]],
      exit: { x: 580, y: 100, w: 60, h: 55 },
      hints: [
        { x: 0, w: 60, text: '¡La barredora amarilla está limpiando la estación! Brínquenla... Tita (3) la presiente.' },
        { x: 500, w: 40, text: 'Los torniquetes no dejan pasar sin boleto... ¡hay uno arriba de la marquesina de la entrada! Solo Nani (2) llega.' },
      ],
    },
    { // 3. el andén: el tren grande de dos pisos a Milán, con su puerta abierta
      name: 'El andén', icon: '🚆', bg: 'fondo-gva2-anden', width: 640, floor: 150, spawn: [12, 32, 52], snow: true,
      tips: ['El tren a Milano tiene la puerta cerrada... hay un botón verde junto a la puerta.', 'Brinquen para apretar el botón: la puerta se abre 30 segundos.', 'Suban los TRES al escalón de la puerta antes de que se cierre.'],
      solids: () => [
        one(27, 134, 32),                                  // la jardinera
        one(80, 140, 70),                                  // la banca
        one(227, 135, 35), one(261, 140, 21),              // el baúl y la maletita roja
        one(436, 134, 28), one(440, 121, 20),              // los escalones de la puerta del tren
        one(470, 142, 65), one(484, 132, 40),              // el cajón y la maleta
        one(579, 134, 30),                                 // la otra jardinera
      ],
      kibbles: [[40, 128], [100, 134], [130, 134], [244, 129], [270, 134], [180, 144], [300, 144], [350, 144], [400, 144],
        [450, 115], [500, 126], [520, 136], [594, 128]],
      exit: { x: DOOR2.x, y: 80, w: DOOR2.w, h: 42 },
      onEnter: () => { door2 = { open: 0, t: 0, pressed: false }; },
      onUpdate: dt => {
        if (!door2.pressed && cats.some(c => overlap(c, DOOR2.btn))) {
          door2.pressed = true; door2.t = 30; sfx.click();
          banner = { text: '¡La puerta se abrió! Súbanse los TRES antes de que se cierre.', t: 4 };
        }
        if (door2.pressed) {
          door2.open = Math.min(1, door2.open + dt * 2);
          door2.t -= dt;
          if (door2.t <= 0) {   // se cerró: hay que volver a apretar el botón
            door2.pressed = false; door2.open = 0; sfx.thud();
            banner = { text: '¡Se cerró la puerta! Aprieten otra vez el botón verde.', t: 4 };
          }
        }
      },
      ready: () => door2 && door2.open >= 1,
      notReady: [0, 'La puerta está cerrada. Hay un botón verde junto a la puerta.'],
      onDraw: () => {
        const D = DOOR2, half = D.w / 2, ox = door2.open * (half + 1);
        const Qd = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x + SX1, y, w, h); };
        if (door2.open < 1) for (const [x0, dir] of [[D.x, -1], [D.x + half, 1]]) {   // hojas de la puerta (se abren hacia los lados)
          const x = x0 + dir * ox;
          Qd(x, D.y, half, D.h, '#e9e4df'); Qd(x, D.y, half, 1, '#ffffff'); Qd(x + (dir < 0 ? half - 0.5 : 0), D.y, 0.5, D.h, '#9a9490');
          Qd(x + 1.5, D.y + 4, half - 3, 10, '#2b2a36'); Qd(x + 2, D.y + 4.5, 1.5, 4, '#5a6a8a');
          Qd(x, D.y + 19, half, 2, '#d23a3a');
        }
        const on = door2.pressed, blink = Math.floor(playTime * 3) % 2, b = D.btn;   // botón verde
        Qd(b.x, b.y, b.w, b.h, '#3a3a44'); Qd(b.x + 1, b.y + 1, b.w - 2, b.h - 2, on ? '#7fe08a' : blink ? '#38c24c' : '#2a8a3a');
        Qd(b.x + 1.5, b.y + 1.5, 1.5, 1, 'rgba(255,255,255,0.6)');
        if (door2.pressed) {   // cuenta regresiva
          ctx.font = 'bold 7px ui-rounded, system-ui, sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = door2.t < 8 && blink ? '#ff6a6a' : '#fff6c8';
          ctx.fillText(String(Math.ceil(door2.t)), D.x + half + SX1, D.y - 6);
        }
      },
      hints: [
        { x: 370, w: 40, text: 'La puerta del tren a Milano está cerrada... ¡hay un botón verde a un lado!' },
      ],
    },
  ];
  let phase2 = 'salas', salasKib = 0, salasTot = 0;
  function startAll() {
    phase2 = 'salas';
    startRooms(ROOMS2, () => {
      salasKib = kibbleGot; salasTot = kibbleTotal;
      irAlTren();
    });
  }
  function irAlTren() { startStory(MEDIO2, () => { phase2 = 'tren'; start(); state = 'play'; stateT = 0; }); }   // siempre con su historia

  // ---------- Pista ----------
  function build() {
    seed = 21;
    obs = []; kib = [];
    const put = (type, x) => {
      // nunca encima de un hueco entre vagones
      const d = {
        aire: { w: 20, h: 18, y: ROOF - 18 },
        puente: { w: 90, h: ROOF - 18, y: 0 },          // agachados pasan (15), parados no (24); el tablero del puente es ancho
        maletas: { w: 36, h: 112, y: ROOF - 112, who: 0 },   // ni con doble salto: solo Kebachi la atraviesa
        senal: { w: 10, h: 72, y: ROOF - 72, who: 1 },     // solo con el doble salto de Nani
        bajito: { w: 76, h: ROOF - 12, y: 0, who: 2 },     // solo Tita hecha bolita (10)
      }[type];
      // que quede completito sobre un vagón (nunca encima del hueco entre vagones)
      const m = ((x % WAG) + WAG) % WAG;
      const lo = type === 'senal' ? 112 : 84;   // la señal pide carrerita después del hueco
      { if (m < lo) x += lo - m; else if (m + d.w > WAG - GAPW - 6) x += WAG - m + lo; }
      obs.push(Object.assign({ type, x, hit: false, broken: false }, d));
      return x;
    };
    const plan = [
      [700, 1900, ['aire']], [2000, 3100, ['aire', 'puente']], [3300, 4200, ['maletas', 'aire', 'puente']],
      [4400, 5300, ['senal', 'aire', 'maletas']], [5500, 6300, ['bajito', 'puente', 'aire']],
      [6400, 7700, ['aire', 'puente', 'maletas', 'senal', 'bajito']],
    ];
    const first = { maletas: 3450, senal: 4550, bajito: 5650 };
    for (const [a, b, types] of plan) {
      let x = a;
      while (x < b) {
        let ty = types[Math.floor(rnd() * types.length)];
        for (const k in first) if (types.includes(k) && first[k] && x >= first[k]) { ty = k; first[k] = 0; }
        x = put(ty, x);
        x += (ty === 'bajito' ? 230 : 170) + rnd() * 120;
      }
    }
    // croquetas: arcos sobre los obstáculos bajos y filas sueltas
    for (let x = 300; x < LEN - 300; x += 90 + rnd() * 80) {
      const near = obs.find(o => Math.abs(o.x - x) < 40);
      if (near && near.type !== 'aire') continue;
      const hgt = near ? 51 : (rnd() < 0.5 ? 12 : 39);
      kib.push({ x, y: ROOF - hgt, got: false });
    }
    total = kib.length;
    hints2 = [
      { at: 120, text: '¡Corran! ↑ para saltar los huecos entre vagones.' },
      { at: 700, text: 'Lavaux: viñedos en terrazas sobre el lago Lemán. ¡Qué bonito!' },
      { at: 1900, text: 'Se acercan puentes: mantén ▼ para agacharte.' },
      { at: 3150, text: '¡Un montón de nieve congelada! Solo Kebachi (1) lo rompe. Tab para cambiar.' },
      { at: 4350, text: '¡Una señal altísima! Solo Nani (2) la brinca con doble salto.' },
      { at: 5350, text: 'Un puente bajititito: solo Tita (3) hecha bolita (▼) cabe.' },
      { at: 6350, text: '¡Ya casi! Atentos a quién va adelante.' },
      { at: 7700, text: '¡Ya se ve Milán! Agárrense, el tren va a frenar...' },
    ];
  }

  function start() {
    build();
    dist = 0; t2 = 0; got = 0; bumps = 0; parts = []; banner2 = null; shake2 = 0; endT = 0;
    order = ['kebachi', 'nani', 'tita'];
    lead = { y: ROOF, vy: 0, ground: true, jumps: 0, crouch: false, inv: 0, fall: false, flip: 0 };
    hist = [];
  }

  const leadId = () => order[0];
  function leadBox() {
    const id = leadId();
    const h = lead.crouch ? (id === 'tita' ? 10 : 15) : 24;
    return { x: dist + LEADX - 9, y: lead.y - h, w: 18, h };   // un poco más angosta que el dibujo: brincar se siente justo
  }
  function bump(msg) {
    if (lead.inv > 0) return;
    lead.inv = 1.2; bumps++; shake2 = 0.3;
    meow(CATS[leadId()].pitch); sfx.thud();
    const lost = Math.min(got, 3); got -= lost;
    for (let i = 0; i < lost; i++) parts.push({ x: dist + LEADX, y: lead.y - 10, vx: (rnd() - 0.2) * 120, vy: -120 - rnd() * 80, life: 1, c: '#8a5a2b', s: 3 });
    banner2 = { text: msg, t: 2.2 };
  }

  function update(dt) {
    t2 += dt; playTime += dt;
    if (pressed.KeyR) { start(); return; }
    // ¿quién va adelante?
    let want = null;
    if (inp.swap()) want = order[1];
    if (pressed.Digit1) want = 'kebachi'; if (pressed.Digit2) want = 'nani'; if (pressed.Digit3) want = 'tita';
    if (want && want !== order[0]) {
      order = [want, ...order.filter(o => o !== want)]; sfx.swap();
      banner2 = { text: `${CATS[want].name} va adelante`, t: 1 };
    }
    if (endT > 0) { endT += dt; if (endT > 2.4) winChapter(); return; }
    dist += SPEED * dt;
    if (dist >= LEN) { endT = 0.01; banner2 = { text: '«Milano Centrale»', t: 3 }; return; }

    const id = leadId();
    const downHeld = keys.ArrowDown || keys.KeyS || touch.down;
    lead.inv = Math.max(0, lead.inv - dt); lead.flip = Math.max(0, lead.flip - dt);
    // salto / doble salto
    if (inp.jump()) {
      if (lead.ground) { lead.vy = -JUMP_V; lead.ground = false; lead.jumps = 1; sfx.jump(); }
      else if (id === 'nani' && lead.jumps === 1 && !lead.fall) { lead.vy = -DJUMP_V; lead.jumps = 2; lead.flip = 0.4; sfx.djump(); }
    }
    if (!inp.jumpHeld() && lead.vy < -120) lead.vy *= 0.88;
    lead.crouch = lead.ground && downHeld;
    if (!lead.ground && inp.down()) lead.vy = Math.max(lead.vy, 570);   // caer rápido / Bachonazo
    lead.vy += G2 * dt;
    lead.y += lead.vy * dt;
    // techo del vagón o hueco
    const wx = dist + LEADX, m = ((wx % WAG) + WAG) % WAG, overGap = m > WAG - GAPW;
    if (lead.y >= ROOF && !lead.fall) {
      if (overGap && lead.vy >= 0) lead.fall = true;
      else { lead.y = ROOF; lead.vy = 0; lead.ground = true; lead.jumps = 0; }
    } else if (lead.y < ROOF) lead.ground = false;
    if (lead.fall && lead.y > ROOF + 21) {   // ¡boing! rebota de vuelta al techo
      lead.fall = false; lead.vy = -495; lead.y = ROOF; lead.ground = false; lead.jumps = 1;
      bump('¡Uy! Casi se cae entre los vagones.');
    }
    // obstáculos
    const box = leadBox();
    for (const o of obs) {
      if (o.broken || o.x > dist + W || o.x + o.w < dist) continue;
      if (!overlap(box, o)) continue;
      if (o.type === 'maletas' && id === 'kebachi') {
        o.broken = true; sfx.brk(); shake2 = 0.35;
        for (let i = 0; i < 24; i++) parts.push({ x: o.x + rnd() * o.w, y: o.y + rnd() * o.h, vx: 40 + rnd() * 160, vy: -rnd() * 200, life: 1.2, c: ['#6b4a8a', '#c8505a', '#e8c04f', '#4f86c6'][i % 4], s: 3 });
        banner2 = { text: '¡BACHONAZO!', t: 1.2 };
        continue;
      }
      if (!o.hit) { o.hit = true; bump(o.who !== undefined ? `Aquí necesitan a ${CATS[ORDER[o.who]].name}...` : '¡Auch!'); }
    }
    // croquetas (las agarra el de adelante)
    for (const k of kib) if (!k.got && overlap(box, { x: k.x - 5, y: k.y - 5, w: 10, h: 10 })) {
      k.got = true; got++; sfx.coin();
      for (let i = 0; i < 5; i++) parts.push({ x: k.x, y: k.y, vx: (rnd() - 0.5) * 60, vy: -rnd() * 60, life: 0.4, c: '#ffe27a', s: 1 });
    }
    for (const h of hints2) if (!h.done && dist >= h.at) { h.done = true; banner2 = { text: h.text, t: 4.5 }; }
    if (banner2) { banner2.t -= dt; if (banner2.t <= 0) banner2 = null; }
    parts.forEach(p => { p.vy += 400 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; });
    parts = parts.filter(p => p.life > 0);
    shake2 = Math.max(0, shake2 - dt);
    // historial para que los otros dos copien al de adelante
    let pose, f;
    if (lead.crouch) pose = 'agachado';
    else if (!lead.ground || lead.fall) pose = lead.flip > 0 ? 'flip' : lead.vy < -105 ? 'sube' : lead.vy < 105 ? 'arriba' : 'baja';
    else pose = 'corre';
    hist.unshift({ y: lead.y, pose, inv: lead.inv });
    if (hist.length > LAG * 3) hist.length = LAG * 3;
  }

  // ---------- Dibujo ----------
  const prog = () => dist / LEN;
  function mix(a, b, t) {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const c = [16, 8, 0].map(s => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  }
  function skyColors(p) {
    const keys = [[0, '#8fd0f5', '#d6f0ff'], [0.5, '#7cc3ee', '#cfeaff'], [0.7, '#f3b97a', '#ffe4b8'], [1, '#e98a7a', '#ffd3a0']];
    for (let i = 0; i < keys.length - 1; i++) if (p <= keys[i + 1][0]) {
      const t = (p - keys[i][0]) / (keys[i + 1][0] - keys[i][0]);
      return [mix(keys[i][1], keys[i + 1][1], t), mix(keys[i][2], keys[i + 1][2], t)];
    }
    return [keys[3][1], keys[3][2]];
  }
  const F = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };

  // paisajes pintados por ChatGPT: de noche en Ginebra hasta la mañana en Milán.
  // Cada tramo del viaje usa una panorámica que se va deslizando; entre tramos se funden.
  const PAISAJES = [
    ['paisaje-1-noche', 0.00, 0.12], ['paisaje-2-lausana', 0.12, 0.27], ['paisaje-3-lavaux', 0.27, 0.42],
    ['paisaje-4-montreux', 0.42, 0.625], ['paisaje-5-maggiore', 0.625, 0.86], ['paisaje-6-milan', 0.86, 1.01],
  ];
  function drawPaisajes(p) {
    const imgs = PAISAJES.map(([k]) => typeof FONDOS1 !== 'undefined' && FONDOS1[k] && FONDOS1[k].ok ? FONDOS1[k] : null);
    if (imgs.some(i => !i)) return false;
    const FUNDIDO = 0.03;
    PAISAJES.forEach(([k, a, b], i) => {
      if (p < a - FUNDIDO || p > b + FUNDIDO) return;
      const img = imgs[i], z = img.width <= W * PX ? 1.2 : 1;     // las de una pantalla se acercan un poquito para poder deslizarlas
      const iw = img.width / PX * z, ih = H * z;
      const t = Math.max(0, Math.min(1, (p - a + FUNDIDO) / (b - a + 2 * FUNDIDO)));
      let alpha = 1;
      if (i > 0 && p < a + FUNDIDO) alpha = (p - (a - FUNDIDO)) / (2 * FUNDIDO);   // aparece encima del anterior
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.drawImage(img, -t * (iw - W), -(ih - H) * 0.6, iw, ih);
      ctx.globalAlpha = 1;
    });
    return true;
  }
  function drawScenery() {
    const p = prog();
    if (drawPaisajes(p)) return;
    const [top, bot] = skyColors(p);
    for (let i = 0; i < 8; i++) F(0, i * 12, W, 12, mix(top, bot, i / 7));
    F(0, 96, W, 84, bot);
    // sol
    F(250 - p * 60, 30 + p * 30, 12, 12, p > 0.65 ? '#ffd27a' : '#fff6c8');
    // montañas lejanas (Alpes), parallax 0.08
    const o1 = dist * 0.08;
    for (let x = 0; x < W; x++) {
      const wx = x + o1;
      const hgt = 34 + Math.sin(wx * 0.021) * 14 + Math.sin(wx * 0.053) * 7;
      F(x, 104 - hgt, 1, hgt, p > 0.65 ? '#b48aa0' : '#93a3c0');
      if (hgt > 44) F(x, 104 - hgt, 1, Math.min(5, hgt - 44), '#ffffff');
    }
    // lago (Lemán al principio, Maggiore después)
    const lake = p < 0.5 || (p > 0.7 && p < 0.92);
    if (lake) {
      F(0, 104, W, 14, p > 0.65 ? '#5b8fc0' : '#3f86c4');
      const o2 = dist * 0.15;
      for (let i = 0; i < 12; i++) F(((i * 41 - o2) % (W + 20) + W + 20) % (W + 20) - 10, 108 + (i % 3) * 3, 6, 1, '#9fd0f0');
      if (p < 0.12) {   // Jet d'eau a lo lejos
        const jx = 220 - dist * 0.15;
        F(jx, 72, 2, 34, '#ffffff'); F(jx - 2, 70, 6, 3, '#e8f6ff');
      }
      if (p > 0.72 && p < 0.9) {   // islas Borromeas
        const ix = 300 - (dist - 5800) * 0.15;
        F(ix, 100, 30, 6, '#5a8a4a'); F(ix + 8, 92, 6, 10, '#e8d8b0'); F(ix + 18, 95, 4, 7, '#c8505a');
      }
    } else F(0, 104, W, 14, '#7aa860');
    // cerca: viñedos de Lavaux en terrazas (muritos de piedra, pueblitos), luego campos italianos
    const o3 = dist * 0.35;
    const lav = p < 0.42;
    for (let x = 0; x < W; x++) {
      const wx = x + o3;
      if (lav) {
        const hgt = 30 + Math.sin(wx * 0.011) * 16 + Math.sin(wx * 0.031) * 5;
        const top = 128 - hgt;
        F(x, top, 1, hgt, '#79a453');
        for (let r = 0; r < hgt; r += 7) {
          F(x, top + r, 1, 2, '#c8b89a');                                   // murito de piedra
          if ((Math.floor(wx) % 4) < 2) F(x, top + r + 3, 1, 3, '#4f7d3a');   // hileras de vid
        }
      } else {
        const hgt = 18 + Math.sin(wx * 0.017) * 10;
        F(x, 128 - hgt, 1, hgt, '#8aa85a');
      }
    }
    if (lav) {   // pueblitos con techos rojos y campanario
      for (let i = 0; i < 3; i++) {
        const vx = ((i * 260 + 120 - o3) % 780 + 780) % 780 - 60;
        if (vx < -60 || vx > W + 10) continue;
        const vy = 92 + (i % 2) * 8;
        F(vx, vy, 14, 10, '#f0e4cc'); F(vx - 1, vy - 4, 16, 4, '#c0503a');
        F(vx + 16, vy + 2, 12, 8, '#e8d8bc'); F(vx + 15, vy - 1, 14, 3, '#b04a34');
        F(vx + 30, vy - 12, 6, 22, '#f0e4cc'); F(vx + 30, vy - 16, 6, 4, '#7a5a4a'); F(vx + 32, vy - 8, 2, 3, '#5a4a3a');
      }
    }
    // Milán a lo lejos al final: Duomo, Pirelli, Centrale
    if (p > 0.88) {
      const ox = 330 - (dist - 7040) * 0.25;
      F(ox, 92, 40, 30, '#a07a8a');
      for (let i = 0; i < 7; i++) F(ox + 2 + i * 6, 82 + (i % 2) * 4, 2, 12, '#a07a8a');   // agujas del Duomo
      F(ox + 18, 74, 3, 8, '#d8b84a');                                             // Madonnina
      F(ox + 60, 60, 14, 62, '#8a6a80'); F(ox + 62, 62, 10, 1, '#b090a0');           // Pirelli
      F(ox + 90, 96, 50, 26, '#987080'); F(ox + 96, 90, 38, 6, '#987080');           // Centrale
    }
  }

  // tren moderno de dos pisos, como los que hoy van de Ginebra a Milán:
  // blanco, franja de ventanas oscuras, detalles rojos; por las ventanas se ve adentro
  const hash = n => { n = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); return ((n >>> 15) ^ n) >>> 0; };
  const SKIN = ['#f0c8a0', '#d8a47a', '#a8744a', '#f4d4b8'], SHIRT = ['#4f86c6', '#e8c04f', '#5aa56b', '#c8505a', '#9b6bc4', '#3a3a48'];
  const HAIR = ['#3a2a20', '#e8d080', '#6a3a20', '#aaaaaa'];
  function passenger(x, y, n) {
    F(x, y + 5, 7, 6, SHIRT[n % 6]);
    F(x + 1, y, 5, 5, SKIN[(n >> 3) % 4]);
    F(x + 1, y, 5, 2, HAIR[(n >> 5) % 4]);
    if (n % 5 === 0) F(x - 1, y + 4, 9, 4, '#f4f0e0');   // leyendo el periódico
  }
  // el Astoro pintado por ChatGPT: un vagón con sus fuelles mide un tramo (WAG); el techo queda a 2.8 del borde de arriba.
  // Al final va la cabina (la nariz), que aparece adelante cuando ya casi llegan a Milán.
  const LASTW = Math.ceil((LEN + LEADX) / WAG);
  function drawTrainSprites(o) {
    const nuevo = sheet('tren-sbb-vagon');   // el tren nuevo (ronda 6); si no, el Astoro
    const sv = nuevo || sheet('tren-astoro-vagon'), sc = nuevo ? sheet('tren-sbb-cabeza') : sheet('tren-astoro-cabeza');
    if (!sv) return false;
    const first = Math.floor((o - 40) / WAG);
    for (let i = first; i < first + 4 && i <= LASTW; i++) {
      const s = i === LASTW && sc ? sc : sv;
      ctx.drawImage(s.img, Math.round((i * WAG - o - 8) * PX) / PX, ROOF - 2.8, s.w / PX, s.h / PX);
    }
    return true;
  }
  function drawTrain() {
    const o = dist;
    F(0, 172, W, 8, '#6b5a4a'); F(0, 172, W, 1, '#9a8a7a');
    for (let x = -((o * 1) % 12); x < W; x += 12) F(x, 174, 6, 2, '#4a3a2e');
    if (drawTrainSprites(o)) return;
    const first = Math.floor((o - 40) / WAG);
    for (let i = first; i < first + 4; i++) {
      const x = i * WAG - o, w = WAG - GAPW;
      F(x, ROOF, w, 42, '#f4f4f0');
      F(x + 2, ROOF - 2, w - 4, 3, '#c8ccd0'); F(x, ROOF + 1, w, 1, '#dfe2e4');
      for (const [wy, wh] of [[ROOF + 5, 11], [ROOF + 20, 10]]) {
        F(x + 4, wy, w - 8, wh, '#2e3440');
        for (let k = 0; k < w - 12; k += 12) {
          const n = hash(i * 97 + k + wy);
          F(x + 6 + k, wy + wh - 5, 8, 4, '#5a6a8a');
          if (n % 3 === 0) passenger(x + 7 + k, wy + 1, n);
        }
        for (let k = 0; k < w - 8; k += 24) F(x + 4 + k, wy, 1, wh, '#1e242e');
        F(x + 4, wy, w - 8, 1, '#4a5568');
      }
      F(x, ROOF + 33, w, 4, '#d6283a'); F(x, ROOF + 37, w, 5, '#3a3e44');
      F(x + 10, ROOF + 4, 10, 29, '#d6283a'); F(x + 12, ROOF + 7, 6, 10, '#8aa0b8');
      F(x + w - 20, ROOF + 4, 10, 29, '#d6283a'); F(x + w - 18, ROOF + 7, 6, 10, '#8aa0b8');
      F(x + w / 2 - 6, ROOF + 2, 12, 2, '#d6283a'); F(x + w / 2 - 1, ROOF + 2, 2, 2, '#fff');
      F(x + 24, ROOF + 42, 26, 4, '#2a2a2e'); F(x + w - 50, ROOF + 42, 26, 4, '#2a2a2e');
      F(x + 28, ROOF + 44, 5, 4, '#444'); F(x + 41, ROOF + 44, 5, 4, '#444');
      F(x + w - 46, ROOF + 44, 5, 4, '#444'); F(x + w - 33, ROOF + 44, 5, 4, '#444');
      F(x + w, ROOF + 6, GAPW, 30, '#2a262c'); for (let k = 8; k < 34; k += 4) F(x + w, ROOF + k, GAPW, 1, '#3a363c');
    }
  }
  let badges = [];
  // obstáculos pintados por ChatGPT (objeto-tren-*): aire acondicionado del techo, puente de piedra,
  // montón de nieve (Kebachi), pantógrafo (Nani), galería contra avalanchas (Tita). Si no existen, los de bloques.
  const OBS_ART = { aire: 1.15, puente: 1.25, maletas: 1.45, senal: 2.2, bajito: 1.15 };
  const OBS_ANCLA = { bajito: 0.53 };   // en la galería, la orilla de abajo del techo está a la mitad del dibujo (las columnas se recortan)
  function drawObsSprite(o, x) {
    const s = sheet('objeto-tren-' + o.type);
    if (!s) return false;
    const [bx, by, bw, bh] = s.cajas[0];
    const dw = o.w * OBS_ART[o.type], dh = dw * bh / bw;
    const arriba = o.type === 'puente' || o.type === 'bajito';   // los de arriba cuelgan; los demás van en el techo
    const bottom = arriba ? o.h : ROOF + 1, f = OBS_ANCLA[o.type] || 1;
    ctx.save();
    if (arriba) { ctx.beginPath(); ctx.rect(x - dw, -10, o.w + 2 * dw, bottom + 10); ctx.clip(); }
    ctx.drawImage(s.img, bx, by, bw, bh, x + o.w / 2 - dw / 2, bottom - dh * f, dw, dh);
    ctx.restore();
    return true;
  }
  function drawObstacles() {
    badges = [];
    for (const o of obs) {
      if (o.broken) continue;
      const x = o.x - dist;
      if (x > W + 10 || x + o.w < -10) continue;
      if (!drawObsSprite(o, x)) switch (o.type) {
        case 'aire':
          F(x, o.y, o.w, o.h, '#8e959e'); F(x, o.y, o.w, 2, '#b4bac2');
          for (let i = 3; i < o.w - 2; i += 4) F(x + i, o.y + 4, 2, 6, '#5e646c');
          break;
        case 'puente':
          F(x, 0, o.w, o.h - 10, '#9a8f84');
          for (let yy = 4; yy < o.h - 12; yy += 8) F(x, yy, o.w, 1, '#7a6f64');
          F(x - 4, o.h - 12, o.w + 8, 12, '#b0a598'); F(x - 4, o.h - 2, o.w + 8, 2, '#6a5f54');
          break;
        case 'bajito':
          F(x, 0, o.w, o.h - 6, '#5e6a74');
          for (let i = 0; i < o.w; i += 8) { F(x + i, o.h - 14, 1, 8, '#3e4a54'); }
          F(x - 3, o.h - 6, o.w + 6, 6, '#7e8a94'); F(x - 3, o.h - 1, o.w + 6, 1, '#2e3a44');
          break;
        case 'maletas': {
          const cols = ['#6b4a8a', '#c8505a', '#e8c04f', '#4f86c6', '#5aa56b'];
          let yy = ROOF, i = 0;
          while (yy > o.y) {
            const hh = 12 + (i % 3) * 2, ww = o.w - (i % 2) * 4;
            F(x + (i % 2) * 2, yy - hh, ww, hh, cols[i % 5]); F(x + (i % 2) * 2, yy - hh, ww, 1, '#ffffff55');
            F(x + ww / 2 - 2 + (i % 2) * 2, yy - hh - 2, 4, 2, '#3a2a20');
            yy -= hh; i++;
          }
          break;
        }
        case 'senal':
          F(x + 3, o.y, 2, o.h, '#4a4a50');
          F(x - 2, o.y, 12, 16, '#2e2e34'); F(x + 1, o.y + 3, 6, 4, '#e64a4a'); F(x + 1, o.y + 9, 6, 4, '#5a3a3a');
          break;
      }
      // pista: qué gato se necesita (se dibuja en el HUD como globito con el número)
      if (o.who !== undefined && x > 40) badges.push({ x: x + o.w / 2, y: (o.type === 'maletas' || o.type === 'senal' ? o.y : o.h) - 10, n: o.who + 1 });
    }
    for (const k of kib) if (!k.got) {
      const x = k.x - dist; if (x < -5 || x > W + 5) continue;
      const by = Math.round(Math.sin(t2 * 4 + k.x) * 2) / 2;
      const sk = sheet('objeto-croquetas');
      if (sk) { const tw = (t2 * 2 + k.x * 0.37) % 3; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); drawFrame(sk, tw < 0.2 ? 1 : tw < 0.4 ? 2 : 0, x * PX, (k.y + 4 + by) * PX, 1, 'center'); ctx.restore(); continue; }
      F(x - 2, k.y - 1 + by, 4, 3, '#8a5a2b'); F(x - 1, k.y - 1 + by, 1, 1, '#c99052');
    }
  }

  function drawCatHD(id, pose, f, lx, ly, alpha) {
    const s = sheet(id + '-' + pose + '@hd');
    if (!s) return false;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    drawFrame(s, ((f % s.n) + s.n) % s.n, lx * PX, ly * PX, 1, pose === 'bolita' ? 'center' : 'nose', noseOffsetHD(id));
    ctx.restore();
    return true;
  }
  function poseFrame(id, pose, t) {
    switch (pose) {
      case 'corre': return ['caminar', Math.floor(t * 13) % 6];
      case 'agachado': return id === 'tita' ? ['bolita', 2 + Math.floor(t * 10) % 3] : ['saltar', 0];
      case 'sube': return ['saltar', 1];
      case 'arriba': return ['saltar', 2];
      case 'baja': return ['saltar', id === 'nani' ? 4 : 3];
      case 'flip': return ['saltar', 3];
    }
    return ['quieto', 0];
  }

  function render() {
    const sx = shake2 > 0 ? (rnd() - 0.5) * 4 : 0;
    ctx.setTransform(PX, 0, 0, PX, Math.round(sx * PX), 0);
    drawScenery();
    // postes de la catenaria (detrás del tren)
    for (let x = -((dist * 1.0) % 110); x < W; x += 110) { F(x, 70, 3, ROOF - 72, '#5a5a60'); F(x - 6, 72, 30, 2, '#5a5a60'); }
    F(0, 76, W, 1, '#3a3a40');
    drawTrain();
    drawObstacles();
    // gatos: los dos de atrás copian al de adelante
    for (let i = 2; i >= 0; i--) {
      const id = order[i];
      const h = i === 0 ? hist[0] : hist[Math.min(hist.length - 1, i * LAG)];
      if (!h) continue;
      const [pose, f] = poseFrame(id, h.pose, t2 + i * 0.17);
      const alpha = h.inv > 0 && Math.floor(h.inv * 16) % 2 ? 0.45 : 1;
      if (!drawCatHD(id, pose, f, LEADX - i * FOLLOW_GAP, h.y, alpha)) drawCatAt(id, pose, f, LEADX - i * FOLLOW_GAP, h.y, 1, 1, alpha);
    }
    ctx.setTransform(PX, 0, 0, PX, Math.round(sx * PX), 0);
    parts.forEach(p => F(p.x - dist, p.y, p.s, p.s, p.c));
    if (endT > 1.4) { ctx.fillStyle = `rgba(255,240,220,${Math.min(1, endT - 1.4)})`; ctx.fillRect(0, 0, W, H); }
    ctx.setTransform(PX, 0, 0, PX, 0, 0);
    blit();
    // HUD
    order.forEach((id, i) => hudPortrait(id, 4 + i * 26, 4, i === 0, String(ORDER.indexOf(id) + 1)));
    hudCounter(`${got} / ${total}`);
    // barra de recorrido Ginebra → Milano
    const bx = 90, bw = 140, by = 8;
    roundRect(bx, by - 3, bw, 6, 3, 'rgba(30,20,40,0.45)');
    roundRect(bx, by - 3, Math.max(6, bw * prog()), 6, 3, '#d6283a');
    txt('Ginebra', bx - 2, by + 8, 4.5, '#3a2232', 'left'); txt('Milano', bx + bw + 2, by + 8, 4.5, '#3a2232', 'right');
    for (const b of badges) {
      roundRect(b.x - 6, b.y - 5, 12, 10, 4, '#fff6dc', '#3a2232');
      txt(String(b.n), b.x, b.y + 0.3, 6.5, '#a8434a', 'center');
    }
    if (banner2) hudBanner(banner2.text);
    const id = order[0];
    const tip = { kebachi: 'Kebachi adelante: rompe la nieve congelada.', nani: 'Nani adelante: doble salto (↑ en el aire).', tita: 'Tita adelante: ▼ se hace bolita y cabe por lo más bajito.' }[id];
    hudBar(tip);
  }

  CHAPTERS.push({
    num: 2, title: 'El tren equivocado', intro: INTRO2, outro: OUTRO2, storyBg: 'fondo-gva2-calle',
    partes: [{ nombre: 'La calle de Ginebra', ir: () => {} }, { nombre: 'La estación Cornavin', ir: () => buildWorld(1) }, { nombre: 'El andén', ir: () => buildWorld(2) }, { nombre: 'El tren (la carrera)', ir: irAlTren }, { nombre: 'Las viñetas del final', ir: () => afterWin() }],
    start: startAll,
    update: dt => (phase2 === 'salas' ? cap1Update(dt) : update(dt)),
    render: () => { if (phase2 === 'salas') { renderCap1(); blit(); renderHUD1(); } else render(); },
    saltar: () => { if (phase2 === 'salas') saltarRincon(); else if (!(endT > 0)) dist = LEN; },   // el tren llega a Milán
    phase: () => phase2,
    dbg: () => ({ phase: phase2, dist, lead, obs, order, got, bumps, endT, startTren: () => { phase2 = 'tren'; start(); }, setDist: d => { dist = d; } }),
    score: () => `Croquetas: ${salasKib + got} / ${salasTot + total}    Tropezones: ${bumps}`,
  });
})();
