'use strict';
// =====================================================================
//  Música navideña en chiptune (WebAudio, sin archivos).
//  Villancicos de dominio público, arreglados aquí:
//    - "Jingle Bells" (J. L. Pierpont, 1857) → pantalla de entrada e historias del Capítulo 1
//    - "Deck the Halls" (tradicional galés)  → mientras se juega el Capítulo 1
//    - en la carrera sobre el tren vuelve "Jingle Bells"
//    - "Pequeña fuga en sol menor" (Bach) → la portada «Kebachones en fuga»
//    - "Danza del Hada de Azúcar" (El Cascanueces, Chaikovski) → la calle y la estación de Ginebra (Cap. 2)
//    - "Guillermo Tell", galope (Rossini) → la carrera sobre el tren
//    - "La gazza ladra" (Rossini) → el sigilo en Milán
//    - "Galop infernal" / Can-can (Offenbach) → el vuelo a París
//    - "Il est né, le divin Enfant" (villancico francés) → subir la Torre Eiffel
//  M = prender / apagar la música (se recuerda entre visitas).
// =====================================================================

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
const midiOf = n => { const m = n.match(/^([A-G]#?)(\d)$/); return 12 * (+m[2] + 1) + NOTE[m[1]]; };
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
// "E5 1, G5 .5, R 1" → [[midi|null, tiempos], ...]
const seq = s => s.split(',').map(x => x.trim()).filter(Boolean).map(x => { const [n, d] = x.split(/\s+/); return [n === 'R' ? null : midiOf(n), +d]; });

const SONGS = {
  jingle: {
    bpm: 150, vol: 1,
    lead: (() => {
      const a = 'E5 1, E5 1, E5 2, E5 1, E5 1, E5 2, E5 1, G5 1, C5 1.5, D5 .5, E5 4, F5 1, F5 1, F5 1.5, F5 .5, F5 1, E5 1, E5 1, E5 .5, E5 .5';
      return seq(`${a}, E5 1, D5 1, D5 1, E5 1, D5 2, G5 2, ${a}, G5 1, G5 1, F5 1, D5 1, C5 4`);
    })(),
    bass: 'C C C C F C D G C C C C F C G C',
    bells: true,
  },
  deck: {
    bpm: 116, vol: 0.8,
    lead: (() => {
      const l1 = 'G5 1.5, F5 .5, E5 1, D5 1, C5 1, D5 1, E5 1, C5 1, D5 .5, E5 .5, F5 .5, D5 .5, E5 1.5, D5 .5, C5 1, B4 1, C5 2';
      const l2 = 'D5 1.5, E5 .5, F5 1, D5 1, E5 1.5, F5 .5, G5 1, D5 1, E5 .5, F#5 .5, G5 1, A5 .5, B5 .5, C6 1, B5 1, A5 1, G5 2';
      const l3 = 'G5 1.5, F5 .5, E5 1, D5 1, C5 1, D5 1, E5 1, C5 1, A5 .5, A5 .5, A5 .5, A5 .5, G5 1.5, F5 .5, E5 1, D5 1, C5 2';
      return seq(`${l1}, ${l1}, ${l2}, ${l3}`);
    })(),
    bass: 'C C G C C C G C G C D G C C F C',
    bells: false,
  },
  // "Danza del Hada de Azúcar" (El Cascanueces, Chaikovski, 1892): el tema de la celesta, compases 5–20
  hada: {
    bpm: 84, vol: 0.9,
    lead: seq([
      'R 0.5, B4 0.25, E5 0.25, B4 0.5, A4 0.5, F#4 0.5, G4 0.5, G#4 0.25, G#4 0.25, G#4 0.5, G4 0.25, G4 0.25, G4 0.5, F#4 0.25, F#4 0.25, F#4 0.5, B4 0.25, G4 0.25, C5 0.25, E5 0.25, B4 0.5, R 0.5',
      'R 0.5, C4 0.25, E4 0.25, C4 0.5, C4 0.5, D#4 0.5, E4 0.5, C#5 0.25, C#5 0.25, C#5 0.5, B4 0.25, B4 0.25, B4 0.5, A#4 0.25, A#4 0.25, A#4 0.5, B4 0.25, F#5 0.25, A#4 0.25, F#5 0.25, B4 0.5, R 0.5',
      'R 0.5, B4 0.25, E5 0.25, B4 0.5, A4 0.5, F#4 0.5, G4 0.5, G#4 0.25, G#4 0.25, G#4 0.5, G4 0.25, G4 0.25, G4 0.5, F#4 0.25, F#4 0.25, F#4 0.5, B4 0.25, G4 0.25, C5 0.25, F#4 0.25, B4 0.5, R 0.5',
      'R 0.5, A#4 0.25, F#4 0.25, A#4 0.5, B4 0.5, R 0.5, G#4 0.25, E4 0.25, G#4 0.5, A4 0.5, R 0.5, F#4 0.25, D4 0.25, F#4 0.5, G4 0.5, R 0.5, B4 0.125, D#5 0.125, F#5 0.125, B5 0.125, B4 0.5, R 0.5',
    ].join(', ')),
    bass: 'E E A B E E B B',
    bells: false, soft: true,
  },
  // "Pequeña fuga en sol menor" (J. S. Bach, BWV 578): Kebach-ones en fuga 😄 → la portada.
  // Las dos primeras voces, compases 1–9 (el tema y su respuesta), de la transcripción de Jeff Bigler (MIT).
  fuga: {
    bpm: 96, vol: 0.85, sinBombo: true,
    lead: seq('G4 1, D5 1, A#4 1.5, A4 0.5, G4 0.5, A#4 0.5, A4 0.5, G4 0.5, F#4 0.5, A4 0.5, D4 1, G4 0.5, D4 0.5, A4 0.5, D4 0.5, A#4 0.5, A4 0.25, G4 0.25, A4 0.5, D4 0.5, G4 0.5, D4 0.25, G4 0.25, A4 0.5, D4 0.25, A4 0.25, A#4 0.5, A4 0.25, G4 0.25, A4 0.25, D4 0.25, D5 0.25, C5 0.25, A#4 0.25, A4 0.25, G4 0.25, A#4 0.25, A4 0.25, G4 0.25, F#4 0.25, A4 0.25, G4 0.25, D4 0.25, G4 0.25, A4 0.25, A#4 0.25, C5 0.25, D5 0.25, E5 0.25, F5 0.25, E5 0.25, D5 0.25, F5 0.25, E5 0.25, D5 0.25, C#5 0.25, E5 0.25, D5 0.5, A4 0.5, D5 0.5, E5 0.5, F5 0.25, G5 0.25, F5 0.25, G5 0.25, G5 0.75, F5 0.125, G5 0.125, A5 0.25, G5 0.25, A5 0.25, A#5 0.25, A5 0.25, G5 0.25, F5 0.25, E5 0.25, F5 0.25, A5 0.25, G5 0.25, A5 0.25, C#5 0.25, A5 0.25, G5 0.25, A5 0.25, D5 0.25, A5 0.25, G5 0.25, A5 0.25, C#5 0.25, A5 0.25, G5 0.25, A5 0.25, F5 0.25, D5 0.25, C#5 0.25, D5 0.25, G5 0.25, D5 0.25, C#5 0.25, D5 0.25, A5 0.25, D5 0.25, C#5 0.25, D5 0.25, G5 0.25, D5 0.25, C#5 0.25, D5 0.25'),
    lead2: seq('R 4, R 4, R 4, R 4, R 4, D4 1, A4 1, F4 1.5, E4 0.5, D4 0.5, F4 0.5, E4 0.5, D4 0.5, C#4 0.5, E4 0.5, A3 1, D4 0.5, A3 0.5, E4 0.5, A3 0.5, F4 0.5, E4 0.25, D4 0.25, E4 0.5, A3 0.5, D4 0.5, A3 0.25, D4 0.25, E4 0.5, A3 0.25, E4 0.25, F4 0.5, E4 0.25, D4 0.25, E4 0.25, A3 0.25, A4 0.25, G4 0.25'),
    bass: '',
    bells: false,
  },
  // "Guillermo Tell", el galope final (Rossini, 1829): la carrera sobre el techo del tren — Guillermo Tell es el héroe de Suiza. Melodía de la versión para flauta de flutetunes.com (dominio público).
  tell: {
    bpm: 152, vol: 0.8, bajoAuto: 2, bells: true,
    lead: seq('B3 1, R 0.5, B3 0.25, B3 0.25, B3 1, R 0.5, B3 0.25, B3 0.25, B3 0.5, G#3 0.5, E3 0.5, G#3 0.5, B3 0.5, G#3 0.5, B3 0.5, E4 0.5, B3 0.5, G#3 0.5, E3 0.5, G#3 0.5, B3 0.5, G#3 0.5, B3 0.5, E4 0.5, B3 1, R 0.5, B3 0.25, B3 0.25, B3 1, R 0.5, B3 0.25, B3 0.25, B3 1, R 0.5, B3 0.25, B3 0.25, B3 1, R 0.5, B3 0.25, B3 0.25, B3 0.5, B3 0.25, B3 0.25, B3 0.5, B3 0.5, B3 0.5, B3 0.25, B3 0.25, B3 0.5, B3 0.5, B3 0.5, B3 0.25, B3 0.25, B3 0.5, B3 0.5, B3 0.5, B3 0.25, B3 0.25, B3 0.5, B3 0.5, B3 4.5, R 3, B3 0.125, R 0.125, B3 0.125, R 0.125, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, E4 0.25, R 0.25, F#4 0.25, R 0.25, G#4 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, E4 0.25, R 0.25, G#4 0.125, R 0.125, G#4 0.125, R 0.125, F#4 0.25, R 0.25, D#4 0.25, R 0.25, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, B3 0.25, R 0.25, B3 0.125, R 0.125, B3 0.125, R 0.125, E4 0.5, F#4 0.5, G#4 0.5, E4 0.125, R 0.125, G#4 0.125, R 0.125, B4 1.25, A4 0.25, G#4 0.25, F#4 0.25, E4 0.5, G#4 0.5, E4 0.5, B4 0.25, B4 0.25, B4 0.5, B4 0.25, B4 0.25, B4 0.5, B4 0.25, B4 0.25, E5 0.5, F#5 0.5, G#5 0.5, B4 0.25, B4 0.25, B4 0.5, B4 0.25, B4 0.25, E5 0.5, G#5 0.25, G#5 0.25, F#5 0.5, D#5 0.5, B4 0.5, B4 0.25, B4 0.25, B4 0.5, B4 0.25, B4 0.25, B4 0.5, B4 0.25, B4 0.25, E5 0.5, F#5 0.5, G#5 0.5, E4 0.25, G#4 0.25'),
    bass: '',
  },
  // "La gazza ladra" ("La urraca ladrona", Rossini, 1817): ¡una ópera sobre robar a escondidas! → el sigilo en Milán. Melodía de la versión para flauta de flutetunes.com (dominio público).
  gazza: {
    bpm: 132, vol: 0.8, bajoAuto: 3, bells: false,
    lead: seq('R 2, D4 0.333, E4 0.333, D4 0.333, C#4 2, D4 1, G4 1, R 1, D4 0.333, E4 0.333, D4 0.333, C#4 2, D4 1, B4 1, R 1, D5 0.25, R 0.25, D5 0.25, R 0.25, C#5 0.25, R 0.25, C#5 0.25, R 0.25, C5 0.25, R 0.25, C5 0.25, R 0.25, B4 0.25, R 0.25, B4 0.25, R 0.25, A#4 0.25, R 0.25, A#4 0.25, R 0.25, A4 0.25, R 0.25, A4 0.25, R 0.25, G4 0.25, R 0.25, G4 0.25, R 0.25, F#4 0.25, R 0.25, F#4 0.25, R 0.25, E4 0.25, R 0.25, E4 0.25, R 0.25, D#4 0.25, R 0.25, D#4 0.25, R 0.25, D4 0.25, E4 0.25, F#4 0.25, G4 0.25, A4 0.5, R 0.5, D4 0.333, E4 0.333, D4 0.333, C#4 2, D4 1, F#4 1, R 1, D4 0.333, E4 0.333, D4 0.333, C#4 2, D4 1, A4 1, R 1, E5 0.25, R 0.25, E5 0.25, R 0.25, D#5 0.25, R 0.25, D#5 0.25, R 0.25, D5 0.25, R 0.25, D5 0.25, R 0.25, C#5 0.25, R 0.25, C#5 0.25, R 0.25, C5 0.25, R 0.25, C5 0.25, R 0.25, B4 0.25, R 0.25, B4 0.25, R 0.25, A#4 0.25, R 0.25, A#4 0.25, R 0.25, A4 0.25, R 0.25, A4 0.25, R 0.25, E4 0.25, R 0.25, E4 0.25, R 0.25, F#4 0.25, R 0.25, F#4 0.25, R 0.25'),
    bass: '',
  },
  // "Galop infernal", el Can-can (Offenbach, 1858): ¡rumbo a Francia! → el vuelo. Melodía de la versión para flauta de flutetunes.com (dominio público).
  cancan: {
    bpm: 160, vol: 0.8, bajoAuto: 2, bells: true,
    lead: seq('A3 0.5, E4 0.5, E4 0.5, F#4 0.385, F#4 0.112, R 0.003, E4 0.5, D4 0.5, D4 0.5, F#4 0.5, G4 0.5, B4 0.5, D5 0.5, B4 0.5, B4 0.5, A4 0.5, A4 1, B4 0.5, C#4 0.5, C#4 0.5, B4 0.5, A4 0.5, D4 0.5, D4 0.5, F#4 0.385, G#4 0.112, R 0.003, F#4 0.5, E4 0.5, F#4 0.5, E4 0.385, G#4 0.112, R 0.003, F#4 0.5, E4 0.5, F#4 0.5, E4 0.5, A3 0.5, E4 0.5, E4 0.5, F#4 0.385, F#4 0.112, R 0.003, E4 0.5, D4 0.5, D4 0.5, F#4 0.5, G4 0.5, B4 0.5, D5 0.5, B4 0.5, B4 0.5, A4 0.5, A4 1, B4 0.5, C#4 0.5, C#4 0.5, B4 0.5, A4 0.5, D4 0.5, D4 0.5, F#4 0.385, G#4 0.112, R 0.003, F#4 0.5, E4 0.5, F#4 0.5, E4 0.5, E4 0.5, D4 0.5, D4 1, F#5 1, D5 1, B4 1, A4 1, A4 0.5, E4 0.5, F#4 0.5, G4 0.5, F#4 0.5, E4 0.5, D4 1, F#5 1, D5 1, B4 1, A4 1, G#4 0.5, A4 0.5, B4 0.5, C#5 0.5, E5 0.5, D5 0.5, D5 1, F#5 1, D5 1, B4 1, A4 1, A4 0.5, E4 0.5, F#4 0.5, G4 0.5, F#4 0.5, E4 0.5, D4 1, F#5 1, D5 1, B4 1, A4 1, G#4 0.5, A4 0.5, B4 0.5, C#5 0.5, D5 0.5, A4 0.5, C#5 0.5, A4 0.5'),
    bass: '',
  },
  // "Il est né, le divin Enfant" (villancico francés tradicional) → subir la Torre Eiffel. Melodía de la versión para flauta de flutetunes.com (dominio público).
  ilestne: {
    bpm: 112, vol: 0.8, bajoAuto: 4, bells: true,
    lead: seq('F4 1, A#4 1, A#4 1, D5 0.5, A#4 0.5, F4 1, A#4 1, A#4 2, A#4 1, A#4 0.5, C5 0.5, D5 1, D#5 0.5, D5 0.5, C5 1, A#4 1, C5 0.5, A4 0.5, F4 1, F4 1, A#4 1, A#4 1, D5 0.5, A#4 0.5, F4 1, A#4 1, A#4 2, A#4 1, C5 1, D5 1, D#5 0.5, D5 0.5, C5 1, F5 1, A#4 1.75, R 0.25, D5 1, D#5 1, F5 1, D#5 0.5, D5 0.5, D#5 1, G5 1, F5 2, D5 1, D#5 1, F5 1, G5 0.5, F5 0.5, D#5 1, D5 1, D5 1, C5 1, D5 1, D#5 1, F5 1, D#5 0.5, D5 0.5, D#5 1, G5 1, F5 2, D5 1, D#5 1, F5 1, G5 0.5, F5 0.5, D#5 1, D5 1, C5 1.75, R 0.25, F4 1, A#4 1, A#4 1, D5 0.5, A#4 0.5, F4 1, A#4 1, A#4 2, A#4 1, A#4 0.5, C5 0.5, D5 1, D#5 0.5, D5 0.5, C5 1, A#4 1, C5 0.5, A4 0.5, F4 1, F4 1, A#4 1, A#4 1, D5 0.5, A#4 0.5, F4 1, A#4 1, A#4 2, A#4 1, C5 1, D5 1, D#5 0.5, D5 0.5, C5 1, F5 1, A#4 2'),
    bass: '',
  },
};
// arma la lista de eventos (en tiempos) de cada canción
for (const s of Object.values(SONGS)) {
  const ev = [];
  let b = 0;
  for (const [m, d] of s.lead) { if (m !== null) ev.push({ b, m, d, inst: 'lead', soft: s.soft }); b += d; }
  s.len = b;
  if (s.lead2) { let b2 = 0; for (const [m, d] of s.lead2) { if (m !== null) ev.push({ b: b2, m, d, inst: 'lead2' }); b2 += d; } }
  if (s.bajoAuto) {
    const B = s.bajoAuto, notas = ev.filter(e => e.inst === 'lead');
    for (let c = 0; c * B < s.len - 1e-6; c++) {
      const n = notas.find(e => e.b >= c * B - 1e-6 && e.b < (c + 1) * B - 1e-6);
      if (n) {
        let m = n.m; while (m > 52) m -= 12;   // al registro del bajo
        ev.push({ b: c * B, m, d: B / 2 * 0.9, inst: 'bass' }, { b: c * B + B / 2, m: m + 12, d: B / 2 * 0.9, inst: 'bass' });
      }
      ev.push({ b: c * B, inst: 'kick' });
      if (s.bells) ev.push({ b: c * B + B / 2, inst: 'bell' });
    }
  }
  if (s.bass) s.bass.split(' ').forEach((r, bar) => {
    const root = midiOf(r + '3'), fifth = root + 7;
    [root, fifth, root, fifth].forEach((m, i) => ev.push({ b: bar * 4 + i, m: i % 2 ? m - 12 : m, d: 0.9, inst: 'bass' }));
    if (s.bells) [1, 3].forEach(i => ev.push({ b: bar * 4 + i, inst: 'bell' }));
    if (!s.soft && !s.sinBombo) ev.push({ b: bar * 4, inst: 'kick' });   // la del hada va sin bombo, delicadita
  });
  ev.sort((x, y) => x.b - y.b);
  s.ev = ev;
}

const MUS = { cur: null, t0: 0, i: 0, loop: 0, master: null, muted: false };
try { MUS.muted = localStorage.getItem('musica') === 'no'; } catch (e) { /* sin localStorage */ }

function musNote(e, t, spb, vol) {
  const g = AC.createGain();
  g.connect(MUS.master);
  if (e.inst === 'bell' || e.inst === 'kick') {
    if (e.inst === 'kick') {
      const o = AC.createOscillator(); o.type = 'sine';
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
      g.gain.setValueAtTime(0.09 * vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g); o.start(t); o.stop(t + 0.16);
      return;
    }
    const n = Math.floor(AC.sampleRate * 0.09), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
    const src = AC.createBufferSource(), hp = AC.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 7000; src.buffer = buf;
    g.gain.value = 0.05 * vol; src.connect(hp).connect(g); src.start(t);
    return;
  }
  const o = AC.createOscillator(), dur = e.d * spb;
  if (e.inst === 'lead2') {   // la segunda voz de la fuga: más grave y suavecita, como órgano
    o.type = 'triangle'; o.frequency.setValueAtTime(hz(e.m), t);
    const v2 = 0.07 * vol;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v2, t + 0.01);
    g.gain.setValueAtTime(v2 * 0.8, t + Math.min(0.08, dur * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.95);
    o.connect(g); o.start(t); o.stop(t + dur);
    return;
  }
  const lead = e.inst === 'lead';
  o.type = lead && !e.soft ? 'square' : 'triangle';   // la celesta del hada: suavecita
  o.frequency.setValueAtTime(hz(e.m), t);
  const v = (lead ? (e.soft ? 0.07 : 0.026) : 0.06) * vol;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.008);
  g.gain.setValueAtTime(v * 0.75, t + Math.min(0.06, dur * 0.3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.92);
  o.connect(g); o.start(t); o.stop(t + dur);
  if (lead) {   // un brillito una octava arriba, muy suave
    const o2 = AC.createOscillator(), g2 = AC.createGain();
    o2.type = 'triangle'; o2.frequency.setValueAtTime(hz(e.m + 12), t);
    g2.gain.setValueAtTime(v * (e.soft ? 0.6 : 0.35), t);   // brillito de campanita g2.gain.exponentialRampToValueAtTime(0.0001, t + Math.min(dur, 0.25));
    o2.connect(g2).connect(MUS.master); o2.start(t); o2.stop(t + dur);
  }
}

// qué canción toca según dónde estemos
function wantedSong() {
  if (typeof state === 'undefined') return null;
  if (state === 'creditos') return 'fuga';
  if (state === 'portada') return null;   // en silencio hasta que den Enter
  if (state === 'prologo' || state === 'title') return 'fuga';   // «Kebachones en fuga» con la fuga de Bach (portada y menú)
  if (chapter && chapter.num === 1) {
    if (state === 'story') return 'jingle';
    if (state === 'play') return 'deck';
  }
  if (chapter && chapter.num === 2) {   // Ginebra con el Cascanueces; la carrera del tren con Guillermo Tell
    if (state === 'story') return 'jingle';
    if (state === 'play') return chapter.phase && chapter.phase() === 'salas' ? 'hada' : 'tell';
  }
  if (chapter && chapter.num === 3) return state === 'play' ? 'gazza' : state === 'story' ? 'jingle' : null;   // Milán: La gazza ladra
  if (chapter && chapter.num === 4) return state === 'play' ? 'cancan' : state === 'story' ? 'jingle' : null;   // el vuelo: el Can-can
  if (chapter && chapter.num === 5) return state === 'play' ? 'ilestne' : state === 'story' ? 'jingle' : null;   // la Torre Eiffel: Il est né
  return null;
}

function musicTick() {
  if (!AC) return;
  if (!MUS.master) { MUS.master = AC.createGain(); MUS.master.connect(AC.destination); }
  MUS.master.gain.value = MUS.muted ? 0 : 1;
  const want = MUS.muted ? null : wantedSong();
  const now = AC.currentTime;
  if (want !== MUS.cur) { MUS.cur = want; MUS.t0 = now + 0.12; MUS.i = 0; MUS.loop = 0; }
  if (!want) return;
  const s = SONGS[want], spb = 60 / s.bpm;
  for (let guard = 0; guard < 64; guard++) {
    const e = s.ev[MUS.i];
    let t = MUS.t0 + (MUS.loop * s.len + e.b) * spb;
    if (t < now - 0.05) {   // la pestaña estuvo dormida: retomar desde ahora
      MUS.t0 = now + 0.05 - (MUS.loop * s.len + e.b) * spb; t = now + 0.05;
    }
    if (t > now + 0.25) break;
    musNote(e, t, spb, s.vol);
    MUS.i++;
    if (MUS.i >= s.ev.length) { MUS.i = 0; MUS.loop++; }
  }
}

// silencio: tecla M o el botón 🔊 de la esquina (se recuerda entre visitas)
function setMuted(m) {
  MUS.muted = m;
  try { localStorage.setItem('musica', m ? 'no' : 'si'); } catch (err) { /* nada */ }
  const b = document.getElementById('silencio');
  if (b) { b.textContent = m ? '🔇' : '🔊'; b.title = m ? 'Prender la música (M)' : 'Silenciar la música (M)'; }
}
addEventListener('keydown', e => {
  if (e.code !== 'KeyM' || e.repeat) return;
  setMuted(!MUS.muted);
});
addEventListener('load', () => {
  const b = document.createElement('button');
  b.id = 'silencio';
  b.style.cssText = 'position:absolute;touch-action:manipulation;top:10px;right:10px;z-index:10;width:44px;height:44px;border-radius:22px;' +
    'border:2px solid rgba(255,246,220,0.7);background:rgba(43,33,64,0.65);color:#fff;font-size:22px;cursor:pointer;line-height:1;padding:0';
  b.addEventListener('click', e => { setMuted(!MUS.muted); b.blur(); e.stopPropagation(); });
  b.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
  document.getElementById('escenario').appendChild(b);
  setMuted(MUS.muted);
});
