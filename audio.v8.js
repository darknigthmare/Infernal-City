/* Valkyrie Sweeper: Dark Siege - Procedural Web Audio Synthesizer Engine */

// --- Partition adaptative : données ------------------------------------- //

// Horloge : chaque réveil planifie les pas des prochaines secondes sur l’horloge audio.
const MUSIC_LOOKAHEAD = 0.45;
const MUSIC_TICK_MS = 120;
const MUSIC_MAX_VOICES = 40;
// La musique passe sous les tirs et les alertes au réglage par défaut.
const MUSIC_BUS_LEVEL = 0.6;
const MUSIC_LAYERS = ['bass', 'drums', 'pad', 'lead', 'tension'];

const MUSIC_MODES = {
  ionian: [0, 2, 4, 5, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], aeolian: [0, 2, 3, 5, 7, 8, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10], harmonic: [0, 2, 3, 5, 7, 8, 11], hijaz: [0, 1, 4, 5, 7, 8, 10],
  hungarian: [0, 2, 3, 6, 7, 8, 11], byzantine: [0, 1, 4, 5, 7, 8, 11], wholetone: [0, 2, 4, 6, 8, 10],
  octatonic: [0, 1, 3, 4, 6, 7, 9, 10], melodic: [0, 2, 3, 5, 7, 9, 11]
};

// waves/detune : oscillateurs ; harmonics : timbre additif ; fm : [rapport, indice] ; drive : saturation douce ;
// cut/cutTo : filtre et sa course ; a/d/s/r : enveloppe ; vib : [Hz, cents] ; gain : niveau d’une note.
const MUSIC_VOICES = {
  sawBass: { waves: ['sawtooth', 'square'], detune: [0, -8], cut: 900, cutTo: 260, q: 4, a: 0.006, d: 0.12, s: 0.5, r: 0.06, gain: 0.3 },
  metalBass: { waves: ['sawtooth', 'sawtooth'], detune: [0, 702], drive: 6, cut: 1500, a: 0.004, d: 0.1, s: 0.55, r: 0.05, gain: 0.17 },
  fmBass: { waves: ['sine'], fm: [1.41, 3], drive: 2, a: 0.003, d: 0.09, s: 0.35, r: 0.05, gain: 0.32 },
  roundBass: { waves: ['triangle', 'sine'], detune: [0, 0], cut: 600, a: 0.015, d: 0.2, s: 0.7, r: 0.12, gain: 0.36 },
  wobble: { waves: ['sawtooth', 'square'], detune: [-6, 6], cut: 1700, cutTo: 160, q: 9, drive: 2, a: 0.004, d: 0.16, s: 0.7, r: 0.05, gain: 0.22 },
  pedal: { waves: ['sine'], harmonics: [1, 0.7, 0.2, 0.35, 0, 0.12], a: 0.05, d: 0.1, s: 0.95, r: 0.16, gain: 0.32 },
  subDrone: { waves: ['sine', 'triangle'], detune: [0, 7], cut: 220, a: 0.5, d: 0.4, s: 0.9, r: 0.9, gain: 0.44 },
  upright: { waves: ['triangle', 'sawtooth'], detune: [0, 0], cut: 700, cutTo: 240, a: 0.006, d: 0.18, s: 0.25, r: 0.08, gain: 0.4 },

  analog: { waves: ['sawtooth', 'sawtooth'], detune: [-9, 9], cut: 1100, a: 0.35, d: 0.4, s: 0.8, r: 0.6, gain: 0.055 },
  gothicChoir: { waves: ['sawtooth', 'sawtooth'], detune: [-14, 12], filter: 'bandpass', cut: 720, q: 1.4, a: 0.3, d: 0.3, s: 0.85, r: 0.5, gain: 0.13 },
  factory: { waves: ['square'], fm: [0.503, 2.2], filter: 'bandpass', cut: 900, q: 2, a: 0.2, d: 0.3, s: 0.7, r: 0.4, gain: 0.12 },
  velvet: { waves: ['triangle', 'sine'], detune: [-6, 1205], cut: 1500, a: 0.45, d: 0.5, s: 0.85, r: 0.9, gain: 0.085 },
  superSaw: { waves: ['sawtooth', 'sawtooth', 'sawtooth'], detune: [-17, 0, 16], cut: 1800, a: 0.12, d: 0.3, s: 0.7, r: 0.3, gain: 0.04 },
  organ: { waves: ['sine'], harmonics: [1, 0.8, 0.55, 0.5, 0.12, 0.3, 0.05, 0.26], a: 0.03, d: 0.05, s: 0.95, r: 0.14, gain: 0.066 },
  ether: { waves: ['sawtooth', 'triangle'], detune: [-10, 12], filter: 'bandpass', cut: 1050, q: 1.8, vib: [4.8, 14], a: 0.7, d: 0.4, s: 0.9, r: 1.1, gain: 0.12 },
  depths: { waves: ['sawtooth', 'sine'], detune: [-12, 9], cut: 380, q: 3, a: 1.1, d: 0.5, s: 0.9, r: 1.4, gain: 0.15 },
  warmTape: { waves: ['sawtooth', 'triangle'], detune: [-11, 8], cut: 850, vib: [0.9, 11], a: 0.3, d: 0.6, s: 0.75, r: 0.8, gain: 0.09 },
  ice: { waves: ['sine', 'triangle'], detune: [0, 1902], cut: 3200, vib: [0.35, 9], a: 1.2, d: 0.6, s: 0.9, r: 1.8, gain: 0.068 },
  brassSection: { waves: ['sawtooth', 'square'], detune: [-5, 5], cut: 2300, cutTo: 900, q: 1.5, a: 0.018, d: 0.12, s: 0.4, r: 0.07, gain: 0.08 },

  arpSaw: { waves: ['sawtooth', 'square'], detune: [5, -5], cut: 2600, cutTo: 700, q: 3, a: 0.004, d: 0.13, s: 0.2, r: 0.1, gain: 0.1 },
  bell: { waves: ['sine'], fm: [3.5, 2.4], a: 0.003, d: 0.5, s: 0.12, r: 0.7, gain: 0.12 },
  scrap: { waves: ['square'], fm: [2.76, 3.5], filter: 'bandpass', cut: 1700, q: 1.2, a: 0.002, d: 0.06, s: 0.1, r: 0.05, gain: 0.13 },
  softKeys: { waves: ['sine'], fm: [2, 0.8], a: 0.006, d: 0.4, s: 0.25, r: 0.4, gain: 0.15 },
  acid: { waves: ['sawtooth'], cut: 3000, cutTo: 380, q: 11, drive: 2, a: 0.003, d: 0.1, s: 0.4, r: 0.04, gain: 0.085 },
  sonar: { waves: ['sine'], a: 0.004, d: 0.55, s: 0.18, r: 1.2, gain: 0.17 },
  rhodes: { waves: ['sine', 'triangle'], fm: [1, 0.7], detune: [0, 3], vib: [5, 7], a: 0.006, d: 0.35, s: 0.35, r: 0.3, gain: 0.11 },
  santur: { waves: ['sawtooth', 'square'], detune: [0, 1204], cut: 3600, cutTo: 900, q: 2, a: 0.002, d: 0.16, s: 0.12, r: 0.18, gain: 0.1 },
  glass: { waves: ['sine'], fm: [5.4, 0.9], a: 0.004, d: 0.8, s: 0.15, r: 1.4, gain: 0.12 },
  clarinet: { waves: ['square'], cut: 1500, q: 1, vib: [5.4, 12], a: 0.02, d: 0.08, s: 0.75, r: 0.06, gain: 0.1 },

  // Timbres réservés aux Trônes et aux souveraines.
  bioSynth: { waves: ['sawtooth', 'square'], detune: [0, 32], fm: [0.5, 1.6], cut: 2400, cutTo: 600, q: 8, a: 0.01, d: 0.16, s: 0.6, r: 0.08, gain: 0.1 },
  boneXylo: { waves: ['sine', 'triangle'], detune: [0, 2790], a: 0.001, d: 0.12, s: 0.03, r: 0.1, gain: 0.26 },
  theremin: { waves: ['sine', 'triangle'], detune: [0, 4], vib: [6.2, 38], a: 0.16, d: 0.2, s: 0.95, r: 0.4, gain: 0.13 },
  hellHorn: { waves: ['sawtooth', 'sawtooth'], detune: [-10, 10], drive: 3, cut: 1500, a: 0.05, d: 0.2, s: 0.8, r: 0.14, gain: 0.12 },
  shadowReed: { waves: ['square'], filter: 'bandpass', cut: 620, q: 3, vib: [3.1, 20], a: 0.07, d: 0.2, s: 0.7, r: 0.35, gain: 0.26 },
  sickHarmonium: { waves: ['sawtooth', 'square'], detune: [-26, 24], cut: 1300, vib: [2.1, 24], a: 0.06, d: 0.2, s: 0.8, r: 0.16, gain: 0.1 },
  tideSquall: { waves: ['square', 'sawtooth'], detune: [-7, 1207], cut: 2100, vib: [5.8, 10], a: 0.03, d: 0.1, s: 0.8, r: 0.07, gain: 0.085 },
  quantumBit: { waves: ['square'], cut: 4200, a: 0.001, d: 0.05, s: 0.35, r: 0.02, gain: 0.18 },
  ashOud: { waves: ['sawtooth', 'triangle'], detune: [0, -4], cut: 2800, cutTo: 500, q: 3, a: 0.002, d: 0.2, s: 0.18, r: 0.12, gain: 0.17 },
  musicBox: { waves: ['sine', 'sine'], detune: [0, 1909], fm: [7, 0.4], a: 0.001, d: 0.4, s: 0.06, r: 0.6, gain: 0.15 },
  abyssStrings: { waves: ['sawtooth', 'sawtooth'], detune: [-8, 8], cut: 1400, vib: [5, 14], a: 0.12, d: 0.2, s: 0.9, r: 0.2, gain: 0.1 },
  harpsichord: { waves: ['sawtooth', 'square'], detune: [0, 1200], cut: 5200, cutTo: 1600, a: 0.001, d: 0.18, s: 0.15, r: 0.08, gain: 0.18 },
  titanGrowl: { waves: ['sawtooth', 'square'], detune: [0, -1200], drive: 4, cut: 900, q: 3, vib: [7, 30], a: 0.09, d: 0.3, s: 0.85, r: 0.3, gain: 0.13 },
  zenithGlass: { waves: ['sine', 'sine'], detune: [0, 1200], fm: [2, 1.8], a: 0.002, d: 0.3, s: 0.5, r: 0.5, gain: 0.12 }
};

const MUSIC_DRUMS = {
  kick: { tone: [150, 45, 0.09], length: 0.26, gain: 0.3 },
  kickSoft: { tone: [100, 46, 0.1], length: 0.3, gain: 0.25 },
  kickHard: { tone: [190, 44, 0.05], length: 0.2, gain: 0.3 },
  snare: { tone: [210, 150, 0.05], noise: [1800, 'bandpass', 0.7], length: 0.17, gain: 0.34 },
  gated: { tone: [190, 130, 0.06], noise: [1500, 'bandpass', 0.5], length: 0.24, gain: 0.34 },
  brush: { noise: [2600, 'bandpass', 0.6], length: 0.14, gain: 0.2 },
  hat: { noise: [7000, 'highpass', 0.7], length: 0.045, gain: 0.17 },
  shaker: { noise: [5200, 'bandpass', 1.2], length: 0.07, gain: 0.18 },
  anvil: { noise: [3100, 'bandpass', 9], tone: [840, 790, 0.05], length: 0.13, gain: 0.3 },
  wood: { tone: [920, 760, 0.02], length: 0.06, gain: 0.26 },
  timpani: { tone: [98, 70, 0.12], noise: [260, 'lowpass', 0.7], length: 0.55, gain: 0.26 },
  heart: { tone: [68, 38, 0.12], length: 0.42, gain: 0.26 },
  doum: { tone: [130, 78, 0.06], length: 0.24, gain: 0.27 },
  tek: { tone: [540, 420, 0.02], noise: [3800, 'bandpass', 2], length: 0.07, gain: 0.26 },
  frost: { noise: [8200, 'bandpass', 6], length: 0.3, gain: 0.12 },
  clap: { noise: [1300, 'bandpass', 1.1], length: 0.12, gain: 0.36 }
};

// Motifs en doubles croches. bass : degrés au-dessus de l’accord ; lead : degrés du mode ; « . » et null : silence.
// hot : motifs ajoutés dès la phase II. echo : [secondes, réinjection, envoi]. mix : basse, percussions, nappe, mélodie, égalisées par rendu hors-ligne.
const RADIO_STATIONS = {
  synthwave: {
    label: 'CH-01 · Synthwave', bpm: 104, root: 45, mode: 'aeolian', chords: [0, 5, 2, 6], mix: [0.34, 1.76, 0.92, 0.86],
    bass: ['sawBass', '0.0.0.0.0.0.7.0.', 1.6], pad: ['analog', 12, 3], echo: [0.29, 0.34, 0.3],
    drums: [['kick', 'x...x...x...x...'], ['gated', '....x.......x...'], ['hat', '..x...x...x...x.']],
    hot: [['hat', 'xxxxxxxxxxxxxxxx'], ['kick', '..............x.']],
    lead: ['arpSaw', 24, [0, null, 2, 4, 7, null, 4, 2, 0, null, 2, 4, 9, null, 7, 4], 1.2]
  },
  gothic: {
    label: 'CH-02 · Gothic Metal', bpm: 138, root: 38, mode: 'harmonic', chords: [0, 0, 5, 4], mix: [0.77, 1.95, 0.65, 0.77],
    bass: ['metalBass', '0.000.000.000.00', 0.9], pad: ['gothicChoir', 24, 3], echo: [0.33, 0.3, 0.22],
    drums: [['kickHard', 'x.....x.x.....x.'], ['snare', '........x.......'], ['hat', 'x...x...x...x...']],
    hot: [['kickHard', '.xx.xx...xx.xx.x'], ['snare', '....x.......x...']],
    lead: ['bell', 36, [0, null, null, null, 4, null, null, null, 2, null, null, 1, 0, null, -1, null,
      0, null, null, null, 5, null, null, null, 4, null, null, 3, 2, null, null, null], 4]
  },
  industrial: {
    label: 'CH-03 · Cyber Industrial', bpm: 124, root: 40, mode: 'phrygian', chords: [0, 0, 1, 0], mix: [0.83, 1.4, 1.33, 1.86],
    bass: ['fmBass', '0..00..0.00..0.1', 0.8], pad: ['factory', 12, 2], echo: [0.18, 0.42, 0.24],
    drums: [['kickHard', 'x...x...x...x...'], ['anvil', '....x..x....x...'], ['shaker', '..x...x...x...x.']],
    hot: [['anvil', 'x..x..x..x..x.x.'], ['snare', '....x.......x..x']],
    lead: ['scrap', 24, [0, null, null, 0, null, null, 1, null, 0, null, null, 4, null, 3, null, 1], 0.7]
  },
  chillwave: {
    label: 'CH-04 · Chillwave', bpm: 84, root: 41, mode: 'ionian', chords: [0, 5, 3, 4], mix: [0.46, 2.4, 0.51, 1.15], sevenths: true,
    bass: ['roundBass', '0.....0.....0.4.', 3], pad: ['velvet', 12, 4], echo: [0.42, 0.38, 0.35],
    drums: [['kickSoft', 'x.......x..x....'], ['brush', '....x.......x...'], ['shaker', '..x...x...x...x.']],
    hot: [['shaker', 'x.x.x.x.x.x.x.x.'], ['kickSoft', '......x.......x.']],
    lead: ['softKeys', 24, [4, null, null, null, null, null, 2, null, null, null, 1, null, null, null, null, null,
      0, null, null, null, 2, null, null, null, null, null, 4, null, 6, null, null, null], 3]
  },
  heavy: {
    label: 'CH-05 · Heavy Electro', bpm: 128, root: 40, mode: 'aeolian', chords: [0, 0, 3, 5], mix: [0.51, 2.19, 0.97, 1.64],
    bass: ['wobble', '0..0..0.0..0..0.', 1.8], pad: ['superSaw', 24, 3], echo: [0.23, 0.3, 0.2],
    drums: [['kickHard', 'x...x...x...x...'], ['clap', '....x.......x...'], ['hat', '..x...x...x...x.']],
    hot: [['hat', 'x.xxx.xxx.xxx.xx'], ['clap', '..............xx']],
    lead: ['acid', 24, [0, null, 0, 2, null, 0, null, 7, null, 6, null, 4, null, 2, null, null], 0.9]
  },
  celestial: {
    label: 'CH-06 · Celestial Organ', bpm: 92, root: 38, mode: 'harmonic', chords: [0, 3, 6, 2, 5, 1, 4, 0], mix: [0.51, 2.0, 0.73, 2.02],
    bass: ['pedal', '0.......4...2...', 4], pad: ['ether', 24, 3], echo: [0.31, 0.45, 0.35],
    drums: [['timpani', 'x...........x...']],
    hot: [['timpani', '....x...x.x...x.'], ['hat', 'x...x...x...x...']],
    // Broderies et gammes conduites sur la marche harmonique, à la manière d’un prélude.
    lead: ['organ', 24, [0, 2, 4, 7, 4, 2, 4, 2, 0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 7, 9, 7, 4, 7, 6, 5, 4, 3, 2, 3, 1, 2], 1]
  },
  abyssal: {
    label: 'CH-07 · Abyssal Pulse', bpm: 56, root: 33, mode: 'phrygian', chords: [0, 0, 1, 5], mix: [0.75, 2.4, 0.65, 1.5],
    bass: ['subDrone', '0.......0.......', 7.5], pad: ['depths', 12, 3], echo: [0.62, 0.58, 0.6],
    drums: [['heart', 'x..x............']],
    hot: [['heart', '........x..x....'], ['doum', '......x.......x.']],
    lead: ['sonar', 48, [0, null, null, null, null, null, null, null, null, null, null, null, 0, null, null, null,
      null, null, null, null, 4, null, null, null, null, null, null, null, null, null, null, null], 1.5]
  },
  flora: {
    label: 'CH-08 · Velvet Flora', bpm: 82, root: 40, mode: 'dorian', chords: [0, 3, 0, 6], mix: [0.56, 1.78, 0.83, 0.98], sevenths: true, swing: [2, 0.32],
    bass: ['roundBass', '0..0......2.4...', 2.4], pad: ['warmTape', 12, 4], echo: [0.37, 0.36, 0.3],
    drums: [['kickSoft', 'x......x..x.....'], ['snare', '....x.......x...'], ['wood', '..x..x...x...xx.'], ['shaker', 'x.x.x.x.x.x.x.x.']],
    hot: [['wood', 'x..x..x..x.x..x.'], ['kickSoft', '...x..........x.']],
    lead: ['rhodes', 24, [null, null, 4, null, null, 3, 2, null, null, null, 0, null, null, null, null, null,
      null, null, 2, null, null, 4, 6, null, null, 5, 4, null, null, null, 2, null], 2.2]
  },
  desert: {
    label: 'CH-09 · Desert Synthwave', bpm: 108, root: 38, mode: 'hijaz', chords: [0, 1, 0, 6], mix: [0.44, 1.74, 0.87, 1.15],
    bass: ['sawBass', '0.00..0.0.00..4.', 1.2], pad: ['analog', 24, 3], echo: [0.28, 0.4, 0.34],
    drums: [['doum', 'x.....x.x.......'], ['tek', '..x.x...x.x.x...'], ['kick', 'x.......x.......'], ['hat', '..x...x...x...x.']],
    hot: [['tek', '.x.x.xx..x.x.xxx'], ['kick', '....x.......x...']],
    lead: ['santur', 24, [0, null, 1, 2, null, 1, 0, null, 2, 3, 4, null, 3, 2, 1, null,
      4, null, 5, 4, null, 3, 2, null, 3, 2, 1, null, 0, null, null, null], 1.4]
  },
  arctic: {
    label: 'CH-10 · Arctic Ambient', bpm: 60, root: 43, mode: 'lydian', chords: [0, 1, 0, 4], mix: [0.49, 2.4, 0.48, 1.27], sevenths: true,
    bass: ['subDrone', '0...............', 14], pad: ['ice', 24, 4], echo: [0.75, 0.55, 0.6],
    drums: [['frost', '....x.......x.x.']],
    hot: [['heart', 'x.......x.x.....'], ['frost', 'x.x...x.x.x...x.']],
    lead: ['glass', 36, [null, null, 4, null, null, null, null, 6, null, null, null, null, null, null, 3, null,
      null, null, null, null, 7, null, null, null, null, 4, null, null, null, null, null, null], 2]
  },
  brass: {
    label: 'CH-11 · Brass Electro-Swing', bpm: 122, root: 41, mode: 'dorian', chords: [0, 3, 4, 0], mix: [0.72, 2.19, 1.11, 0.92], sevenths: true, swing: [4, 0.66],
    bass: ['upright', '0...2...4...5...', 2.6], stabs: '..x...x...x...x.', pad: ['brassSection', 24, 4], echo: [0.16, 0.18, 0.12],
    drums: [['kick', 'x...x...x...x...'], ['clap', '....x.......x...'], ['hat', 'x.x.x.x.x.x.x.x.']],
    hot: [['snare', '..x...x..xx..xx.'], ['wood', 'x...x.x.x...x.x.']],
    lead: ['clarinet', 36, [4, null, 5, null, 4, null, 2, null, null, null, 0, null, 2, null, 4, null,
      7, null, 6, null, 4, null, 3, null, 2, null, null, null, 0, null, null, null], 1.7]
  }
};

// Chaque Trône impose son mode, sa mesure, son allure et son timbre ; la station garde ses propres basses et percussions.
// motif : [pas, degré, durée]. meter : pas par mesure (12 = valse ou 6/8, 14 = 7/8).
const THRONE_MOTIFS = {
  xyra: { mode: 'octatonic', tempo: 1.06, voice: 'bioSynth', octave: 12, chords: [0, 0, 3, 1], motif: [[0, 0, 2], [3, 0, 1], [4, 3, 2], [8, 2, 2], [11, 1, 1], [12, 0, 3], [16, 0, 2], [19, 0, 1], [20, 5, 2], [24, 4, 2], [28, 1, 3]] },
  ossuary: { mode: 'harmonic', tempo: 0.94, meter: 12, voice: 'boneXylo', octave: 36, chords: [0, 3, 4, 0], motif: [[0, 4, 2], [4, 2, 1], [6, 2, 1], [8, 0, 2], [12, 6, 2], [16, 4, 1], [18, 5, 1], [20, 4, 2]] },
  nhalzara: { mode: 'wholetone', tempo: 0.82, voice: 'theremin', octave: 24, chords: [0, 1, 2, 1], motif: [[0, 0, 7], [8, 3, 7], [16, 5, 5], [22, 4, 9]] },
  astarra: { mode: 'byzantine', tempo: 1, voice: 'hellHorn', octave: 12, chords: [0, 0, 1, 0], motif: [[0, 0, 4], [4, 0, 1], [6, 1, 1], [8, 2, 6], [16, 4, 4], [20, 3, 2], [22, 2, 2], [24, 1, 6]] },
  umbrael: { mode: 'locrian', tempo: 0.9, voice: 'shadowReed', octave: 24, chords: [0, 4, 0, 1], motif: [[2, 4, 3], [6, 3, 2], [10, 0, 5], [18, 4, 3], [22, 5, 2], [26, 1, 5]] },
  pestifera: { mode: 'phrygian', tempo: 0.86, voice: 'sickHarmonium', octave: 24, chords: [0, 1, 0, 6], motif: [[0, 0, 3], [4, 1, 3], [8, 0, 3], [12, -1, 3], [16, 0, 3], [20, 1, 3], [24, 3, 3], [28, 1, 4]] },
  vexara: { mode: 'dorian', tempo: 1.08, meter: 12, voice: 'tideSquall', octave: 24, chords: [0, 6, 0, 4], motif: [[0, 0, 2], [2, 0, 1], [4, 2, 2], [6, 4, 3], [10, 3, 1], [12, 2, 2], [14, 1, 1], [16, 0, 2], [18, -1, 3], [22, 0, 2]] },
  kalix: { mode: 'melodic', tempo: 1.12, meter: 14, voice: 'quantumBit', octave: 24, chords: [0, 3, 0, 5], motif: [[0, 0, 1], [2, 4, 1], [4, 1, 1], [6, 5, 1], [8, 2, 1], [10, 6, 1], [12, 3, 1], [14, 7, 1], [16, 3, 1], [18, 6, 1], [20, 2, 1], [22, 5, 1], [24, 1, 1], [26, 4, 1]] },
  malika: { mode: 'hijaz', tempo: 1.04, voice: 'ashOud', octave: 24, chords: [0, 1, 6, 0], motif: [[0, 4, 1], [1, 3, 1], [2, 4, 2], [6, 2, 1], [7, 1, 1], [8, 2, 3], [12, 1, 1], [14, 0, 2], [16, 0, 1], [18, 1, 1], [19, 2, 1], [20, 3, 2], [24, 1, 2], [28, 0, 3]] },
  noctis: { mode: 'hungarian', tempo: 0.8, voice: 'musicBox', octave: 36, chords: [0, 5, 0, 4], motif: [[0, 4, 3], [4, 2, 3], [8, 4, 3], [12, 2, 3], [16, 5, 2], [18, 4, 2], [20, 3, 2], [22, 2, 2], [24, 1, 6]] },
  vespera: { mode: 'aeolian', tempo: 0.96, voice: 'abyssStrings', octave: 24, chords: [0, 5, 3, 4], motif: [[0, 0, 6], [6, 1, 2], [8, 2, 6], [16, 4, 8], [24, 3, 4], [28, 1, 4]] },
  carmilla: { mode: 'harmonic', tempo: 1.02, voice: 'harpsichord', octave: 24, chords: [0, 3, 4, 0], motif: [[0, 0, 1], [2, 2, 1], [4, 4, 1], [6, 7, 2], [10, 6, 1], [12, 7, 2], [16, 5, 1], [18, 4, 1], [20, 3, 1], [22, 2, 2], [26, -1, 1], [28, 0, 3]] },
  leviathan: { mode: 'phrygian', tempo: 0.78, voice: 'titanGrowl', octave: 12, chords: [0, 1, 0, 0], motif: [[0, 0, 7], [8, 1, 3], [12, 0, 4], [16, -2, 8], [26, 1, 6]] },
  architect_zero: { mode: 'lydian', tempo: 1, voice: 'zenithGlass', octave: 36, chords: [0, 1, 2, 3], motif: [[0, 0, 3], [4, 3, 3], [8, 6, 3], [12, 3, 3], [16, 7, 3], [20, 4, 3], [24, 1, 3], [28, 4, 3]] }
};
// Souveraine sans thème écrit : le lead de la station joue un appel martial, dans le mode de la station.
const DEFAULT_MOTIF = { tempo: 1.03, motif: [[0, 0, 3], [4, 0, 1], [6, 4, 2], [8, 3, 4], [16, 0, 3], [20, 0, 1], [22, 5, 2], [24, 4, 5]] };

// Niveau des couches, ouverture du filtre et allure, selon la situation.
const MUSIC_SCENES = {
  calm: { bass: 0.42, drums: 0, pad: 0.95, lead: 0.3, tension: 0, cut: 2600, tempo: 1 },
  lounge: { bass: 0.4, drums: 0.12, pad: 0.95, lead: 0.55, tension: 0, cut: 2400, tempo: 0.94 },
  wave: { bass: 0.85, drums: 0.7, pad: 0.5, lead: 0.55, tension: 0, cut: 6500, tempo: 1 },
  boss1: { bass: 0.92, drums: 0.72, pad: 0.42, lead: 0.85, tension: 0, cut: 7500, tempo: 1 },
  boss2: { bass: 0.98, drums: 0.85, pad: 0.55, lead: 0.95, tension: 0.35, cut: 9500, tempo: 1.04 },
  boss3: { bass: 1.05, drums: 0.98, pad: 0.65, lead: 1.05, tension: 0.6, cut: 12000, tempo: 1.09 },
  boss4: { bass: 1.1, drums: 1.05, pad: 0.8, lead: 1.1, tension: 0.85, cut: 14000, tempo: 1.14 },
  victory: { bass: 0.8, drums: 0.55, pad: 1, lead: 0.9, tension: 0, cut: 9000, tempo: 1, mode: 'ionian', chords: [0, 3, 4, 0] },
  defeat: { bass: 0.5, drums: 0, pad: 0.85, lead: 0, tension: 0, cut: 1100, tempo: 0.62, mode: 'aeolian', chords: [0, 5, 3, 0] }
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.musicGain = null;
    this.musicFilter = null;
    this.sfxGain = null;
    this.musicVolume = 0.7;
    this.sfxVolume = 0.8;
    this.isMuted = false;
    this.isPlayingMusic = false;
    this.musicTimer = null;
    this.resumeMusicAfterVisibility = false;
    this.currentStation = 'synthwave'; // une clé de RADIO_STATIONS
    this.musicState = { scene: 'calm', boss: null, phase: 1, danger: false, paused: false };
    this.musicSession = null;
    this.musicDuck = null;
    this.musicDucked = false;
    this.activeMusicVoices = 0;
    this.musicWaves = new Map();
    this.driveCurves = new Map();

    // Cached procedural buffers avoid rebuilding thousands of random samples for
    // every flame or explosion fired by the automatic defenses.
    this.noiseBuffers = new Map();

    // Hot combat sounds share a small voice budget. Gameplay effects are never
    // throttled: only redundant audio cues are skipped during dense barrages.
    this.hotSfxLastPlayedAt = new Map();
    this.activeHotSfxVoices = 0;
    this.maxHotSfxVoices = 24;
  }

  init() {
    if (this.ctx) return true;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    try {
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.getMusicGainValue();
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 2400;
      this.musicFilter.Q.value = 0.7;
      this.musicDuck = this.ctx.createGain();
      this.musicGain.connect(this.musicFilter);
      this.musicFilter.connect(this.musicDuck);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.getSfxGainValue();

      // Garde-fou commun : seules les crêtes d’un barrage dense sont retenues avant la saturation.
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -5;
      limiter.knee.value = 0;
      limiter.ratio.value = 20;
      limiter.attack.value = 0.002;
      limiter.release.value = 0.12;
      const output = this.ctx.createGain();
      // Le navigateur ajoute un gain de rattrapage de 0,6 × la réduction maximale ; on le retire.
      output.gain.value = 10 ** ((-5 * (1 - (1 / 20)) * 0.6) / 20);
      this.musicDuck.connect(limiter);
      this.sfxGain.connect(limiter);
      limiter.connect(output);
      output.connect(this.ctx.destination);
      return true;
    } catch (error) {
      console.warn('Audio indisponible dans ce navigateur.', error);
      this.ctx = null;
      this.musicGain = null;
      this.musicFilter = null;
      this.musicDuck = null;
      this.sfxGain = null;
      return false;
    }
  }

  ensureAudio() {
    if (!this.ctx && !this.init()) return false;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return Boolean(this.ctx);
  }

  getNoiseBuffer(durationSeconds) {
    if (!this.ctx || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return null;

    const durationMs = Math.max(1, Math.round(durationSeconds * 1000));
    const cacheKey = `${this.ctx.sampleRate}:${durationMs}`;
    if (this.noiseBuffers.has(cacheKey)) return this.noiseBuffers.get(cacheKey);

    const bufferSize = Math.max(1, Math.round(this.ctx.sampleRate * (durationMs / 1000)));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const output = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    this.noiseBuffers.set(cacheKey, buffer);
    return buffer;
  }

  canPlayHotSfx(key, minimumIntervalSeconds) {
    if (!this.ctx || this.activeHotSfxVoices >= this.maxHotSfxVoices) return false;

    const now = this.ctx.currentTime;
    const previousTime = this.hotSfxLastPlayedAt.get(key);
    if (Number.isFinite(previousTime) && now - previousTime < minimumIntervalSeconds) return false;

    this.hotSfxLastPlayedAt.set(key, now);
    return true;
  }

  trackHotSfxSource(source) {
    if (!source) return source;

    this.activeHotSfxVoices++;
    let released = false;
    const releaseVoice = () => {
      if (released) return;
      released = true;
      this.activeHotSfxVoices = Math.max(0, this.activeHotSfxVoices - 1);
    };

    if (typeof source.addEventListener === 'function') {
      source.addEventListener('ended', releaseVoice, { once: true });
    } else {
      source.onended = releaseVoice;
    }
    return source;
  }

  setStation(station) {
    this.currentStation = station;
  }

  clampVolume(value, fallback = 1) {
    const numeric = Number(value);
    return Number.isFinite(numeric)
      ? Math.max(0, Math.min(1, numeric))
      : fallback;
  }

  getMusicGainValue() {
    // Keep the original mix at the UI default while still exposing a useful
    // 0-100 range. This avoids suddenly overpowering dialogue after migration.
    return 0.25 * (this.musicVolume / 0.7);
  }

  getSfxGainValue() {
    return 0.35 * (this.sfxVolume / 0.8);
  }

  setMusicVolume(value) {
    this.musicVolume = this.clampVolume(value, this.musicVolume);
    if (this.musicGain) this.musicGain.gain.value = this.getMusicGainValue();
    return this.musicVolume;
  }

  setSfxVolume(value) {
    this.sfxVolume = this.clampVolume(value, this.sfxVolume);
    if (this.sfxGain) this.sfxGain.gain.value = this.getSfxGainValue();
    return this.sfxVolume;
  }

  toggleSfx() {
    this.isMuted = !this.isMuted;
    return !this.isMuted;
  }

  // --- Sound Effects Synthesizer --- //

  playShoot() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;
    if (!this.canPlayHotSfx('shoot', 0.025)) return;
    
    const now = this.ctx.currentTime;
    const osc = this.trackHotSfxSource(this.ctx.createOscillator());
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.08);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.08);
  }

  playPlasma() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;
    if (!this.canPlayHotSfx('plasma', 0.04)) return;

    const now = this.ctx.currentTime;
    const osc = this.trackHotSfxSource(this.ctx.createOscillator());
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(600, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.18);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.18);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.18);
  }

  playRailgun() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;
    if (!this.canPlayHotSfx('railgun', 0.06)) return;

    const now = this.ctx.currentTime;
    const osc = this.trackHotSfxSource(this.ctx.createOscillator());
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  playFlame() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;
    if (!this.canPlayHotSfx('flame', 0.055)) return;

    const now = this.ctx.currentTime;
    const buffer = this.getNoiseBuffer(0.1);
    if (!buffer) return;

    const whiteNoise = this.trackHotSfxSource(this.ctx.createBufferSource());
    whiteNoise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

    whiteNoise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    whiteNoise.start(now);
  }

  playExplosion() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;
    if (!this.canPlayHotSfx('explosion', 0.05)) return;

    const now = this.ctx.currentTime;
    const buffer = this.getNoiseBuffer(0.4);
    if (!buffer) return;

    const noise = this.trackHotSfxSource(this.ctx.createBufferSource());
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, now);
    filter.frequency.exponentialRampToValueAtTime(30, now + 0.4);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.8, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    noise.start(now);
  }

  playPickup() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.05);

      gain.gain.setValueAtTime(0.25, now + idx * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.05 + 0.12);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + idx * 0.05);
      osc.stop(now + idx * 0.05 + 0.12);
    });
  }

  playAbility() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(900, now + 0.35);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.35);
  }

  playOverdrive() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(1800, now + 0.6);

    gain.gain.setValueAtTime(0.7, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.6);
  }

  playNuke() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, now);
    osc.frequency.exponentialRampToValueAtTime(20, now + 1.2);

    gain.gain.setValueAtTime(1.0, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 1.2);
  }

  playFreeze() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, now);
    osc.frequency.exponentialRampToValueAtTime(200, now + 0.5);

    gain.gain.setValueAtTime(0.6, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.5);
  }

  playSlotSpin() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    for (let i = 0; i < 6; i++) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400 + i * 100, now + i * 0.08);

      gain.gain.setValueAtTime(0.3, now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.08 + 0.06);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.06);
    }
  }

  playDragonRoar() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(60, now);
    osc.frequency.linearRampToValueAtTime(150, now + 0.4);
    osc.frequency.exponentialRampToValueAtTime(30, now + 1.5);

    gain.gain.setValueAtTime(0.9, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 1.5);
  }

  playHurtVoice() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(450, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.25);

    gain.gain.setValueAtTime(0.4, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.25);
  }

  playRelationshipCue() {
    if (this.isMuted) return;
    if (!this.ensureAudio()) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.linearRampToValueAtTime(659, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(523, now + 0.55);

    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.55);

    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.55);
  }

  // --- Diegetic UI, Tactical Comms & Transition Cues --- //

  playUiClick() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('ui_click', 0.045)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(480, now + 0.045);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.005, now + 0.045);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  playModalOpen() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('modal_open', 0.12)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  playModalClose() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('modal_close', 0.12)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.13);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.006, now + 0.14);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playTowerPlace() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('tower_place', 0.08)) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const thudGain = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(160, now);
    thud.frequency.exponentialRampToValueAtTime(55, now + 0.12);
    thudGain.gain.setValueAtTime(0.24, now);
    thudGain.gain.exponentialRampToValueAtTime(0.008, now + 0.13);
    thud.connect(thudGain);
    thudGain.connect(this.sfxGain);
    this.trackHotSfxSource(thud);
    thud.start(now);
    thud.stop(now + 0.13);

    const chime = this.ctx.createOscillator();
    const chimeGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(680, now + 0.04);
    chime.frequency.exponentialRampToValueAtTime(1020, now + 0.16);
    chimeGain.gain.setValueAtTime(0.11, now + 0.04);
    chimeGain.gain.exponentialRampToValueAtTime(0.005, now + 0.18);
    chime.connect(chimeGain);
    chimeGain.connect(this.sfxGain);
    this.trackHotSfxSource(chime);
    chime.start(now + 0.04);
    chime.stop(now + 0.18);
  }

  playWaveStart() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('wave_start', 0.3)) return;
    const now = this.ctx.currentTime;
    const horn = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    horn.type = 'sawtooth';
    horn.frequency.setValueAtTime(146.83, now);
    horn.frequency.linearRampToValueAtTime(220, now + 0.25);
    horn.frequency.exponentialRampToValueAtTime(196, now + 0.55);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.008, now + 0.58);
    horn.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(horn);
    horn.start(now);
    horn.stop(now + 0.58);
  }

  playWaveClear() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('wave_clear', 0.35)) return;
    const now = this.ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const start = now + idx * 0.075;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.006, start + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  playBossAlert() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('boss_alert', 0.4)) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 2; i++) {
      const start = now + i * 0.24;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, start);
      osc.frequency.linearRampToValueAtTime(82.41, start + 0.2);
      gain.gain.setValueAtTime(0.26, start);
      gain.gain.exponentialRampToValueAtTime(0.008, start + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.22);
    }
  }

  playCommsBeep() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('comms_beep', 0.25)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.setValueAtTime(1420, now + 0.05);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + 0.12);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playTowerUpgrade() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('tower_upgrade', 0.1)) return;
    const now = this.ctx.currentTime;

    const sweep = this.ctx.createOscillator();
    const sweepGain = this.ctx.createGain();
    sweep.type = 'triangle';
    sweep.frequency.setValueAtTime(440, now);
    sweep.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    sweepGain.gain.setValueAtTime(0.14, now);
    sweepGain.gain.exponentialRampToValueAtTime(0.005, now + 0.16);
    sweep.connect(sweepGain);
    sweepGain.connect(this.sfxGain);
    this.trackHotSfxSource(sweep);
    sweep.start(now);
    sweep.stop(now + 0.16);

    [880, 1318.51].forEach((freq, idx) => {
      const start = now + 0.06 + idx * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.004, start + 0.22);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.22);
    });
  }

  playLevelUp() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('level_up', 0.25)) return;
    const now = this.ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.14, start);
      gain.gain.exponentialRampToValueAtTime(0.005, start + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  playVictoryFanfare() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('victory_fanfare', 0.6)) return;
    const now = this.ctx.currentTime;

    [293.66, 349.23, 440.0, 587.33].forEach((freq, idx) => {
      const start = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.12, start + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.005, start + 0.55);

      if (typeof this.ctx.createBiquadFilter === 'function') {
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, start);
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.55);
    });
  }

  playDefeatStinger() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('defeat_stinger', 0.6)) return;
    const now = this.ctx.currentTime;

    const lead = this.ctx.createOscillator();
    const leadGain = this.ctx.createGain();
    lead.type = 'sawtooth';
    lead.frequency.setValueAtTime(146.83, now);
    lead.frequency.exponentialRampToValueAtTime(55.0, now + 0.65);
    leadGain.gain.setValueAtTime(0.18, now);
    leadGain.gain.exponentialRampToValueAtTime(0.005, now + 0.68);
    lead.connect(leadGain);
    leadGain.connect(this.sfxGain);
    this.trackHotSfxSource(lead);
    lead.start(now);
    lead.stop(now + 0.68);

    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(98.0, now);
    sub.frequency.exponentialRampToValueAtTime(36.71, now + 0.75);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.004, now + 0.78);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    this.trackHotSfxSource(sub);
    sub.start(now);
    sub.stop(now + 0.78);
  }

  playShieldImpact() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('shield_impact', 0.14)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(160, now + 0.16);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.004, now + 0.17);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playCitadelHeal() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('citadel_heal', 0.5)) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const start = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.003, start + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.33);
    });
  }

  playBossAttack() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('boss_attack', 0.35)) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.28);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.003, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    this.trackHotSfxSource(osc);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playSynergyCombo() {
    if (this.isMuted || !this.ensureAudio()) return;
    if (!this.canPlayHotSfx('synergy_combo', 0.28)) return;
    const now = this.ctx.currentTime;
    [587.33, 880.0].forEach((freq, idx) => {
      const start = now + idx * 0.04;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.18, start + 0.16);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.003, start + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      this.trackHotSfxSource(osc);
      osc.start(start);
      osc.stop(start + 0.18);
    });
  }

  // --- Radio Haven : 11 stations, musique adaptative à couches --- //

  toggleMusic() {
    if (!this.ensureAudio()) return;
    if (this.isPlayingMusic) {
      this.stopMusic();
    } else {
      this.startMusic();
    }
  }

  startMusic() {
    if (this.isPlayingMusic) return true;
    if (!this.ensureAudio()) {
      this.isPlayingMusic = false;
      return false;
    }
    this.isPlayingMusic = true;
    this.musicSession = this.openMusicSession();
    const pump = () => {
      if (!this.isPlayingMusic || !this.ctx) return;
      this.scheduleMusic(this.ctx.currentTime + MUSIC_LOOKAHEAD);
      this.musicTimer = setTimeout(pump, MUSIC_TICK_MS);
    };
    pump();
    return true;
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
    this.closeMusicSession(this.musicSession);
    this.musicSession = null;
  }

  suspendForVisibility() {
    this.resumeMusicAfterVisibility = this.isPlayingMusic;
    this.stopMusic();
    this.ctx?.suspend?.().catch?.(() => {});
  }

  resumeFromVisibility() {
    if (!this.resumeMusicAfterVisibility) return false;
    this.resumeMusicAfterVisibility = false;
    return this.startMusic();
  }

  // scene : calm, lounge, wave, boss, victory ou defeat ; boss : identifiant ; phase : 1 à 4.
  // danger et paused s’ajoutent à la scène. Les couches glissent tout de suite, l’harmonie change à la demi-mesure.
  setMusicState(next = {}) {
    const state = {
      scene: MUSIC_SCENES[next.scene] || next.scene === 'boss' ? next.scene : 'calm',
      boss: next.scene === 'boss' ? String(next.boss || 'unknown') : null,
      phase: Math.max(1, Math.min(4, Math.floor(Number(next.phase) || 1))),
      danger: next.danger === true,
      paused: next.paused === true
    };
    const previous = this.musicState;
    if (Object.keys(state).every(key => state[key] === previous[key])) return false;
    this.musicState = state;
    if (this.musicSession) this.applyMusicMix(this.musicSession, this.ctx.currentTime);
    return true;
  }

  getMusicScene(state = this.musicState) {
    return MUSIC_SCENES[state.scene === 'boss' ? `boss${state.phase}` : state.scene];
  }

  getMusicMix(state = this.musicState) {
    const mix = { ...this.getMusicScene(state) };
    if (state.danger && (state.scene === 'wave' || state.scene === 'boss')) {
      mix.tension = 1;
      mix.pad *= 0.6;
      if (state.scene === 'wave') Object.assign(mix, { drums: 0.9, lead: 0.35, bass: 1 });
    }
    if (state.paused) {
      Object.assign(mix, { drums: 0, lead: 0, tension: 0, bass: mix.bass * 0.35, pad: Math.min(0.7, mix.pad), cut: 900 });
    }
    return mix;
  }

  // La voix de synthèse passe devant la musique sans toucher au réglage du joueur.
  duckMusic(active) {
    this.musicDucked = active === true;
    this.musicDuck?.gain.setTargetAtTime(this.musicDucked ? 0.45 : 1, this.ctx.currentTime, this.musicDucked ? 0.06 : 0.35);
  }

  openMusicSession() {
    const { ctx } = this;
    const now = ctx.currentTime;
    const session = {
      bus: ctx.createGain(), layers: {}, sources: new Set(), closed: false,
      stationId: null, section: '', step: 0, nextTime: now + 0.06
    };
    session.bus.gain.setValueAtTime(0, now);
    session.bus.gain.setTargetAtTime(MUSIC_BUS_LEVEL, now, 0.12);
    session.bus.connect(this.musicGain);
    // Un seul écho partagé par la mélodie et la nappe.
    session.echo = ctx.createDelay(1);
    session.echoFeedback = ctx.createGain();
    session.echoSend = ctx.createGain();
    session.echoSend.connect(session.echo);
    session.echo.connect(session.echoFeedback);
    session.echoFeedback.connect(session.echo);
    session.echo.connect(session.bus);
    MUSIC_LAYERS.forEach(name => {
      const layer = ctx.createGain();
      layer.gain.setValueAtTime(0, now);
      layer.connect(session.bus);
      if (name === 'lead' || name === 'pad') layer.connect(session.echoSend);
      session.layers[name] = layer;
    });
    this.applyMusicMix(session, now);
    return session;
  }

  closeMusicSession(session) {
    if (!session || session.closed) return;
    session.closed = true;
    const now = this.ctx?.currentTime || 0;
    session.bus.gain.cancelScheduledValues(now);
    session.bus.gain.setTargetAtTime(0, now, 0.05);
    // Les voix pas encore entamées sont annulées, les autres s’éteignent sous le fondu.
    session.sources.forEach(source => { try { source.stop(now + 0.35); } catch (_) { /* Déjà terminée. */ } });
    if (!session.sources.size) this.disposeMusicSession(session);
  }

  disposeMusicSession(session) {
    [session.bus, session.echo, session.echoFeedback, session.echoSend, ...Object.values(session.layers)]
      .forEach(node => node.disconnect());
  }

  applyMusicMix(session, time) {
    const mix = this.getMusicMix();
    MUSIC_LAYERS.forEach(name => {
      const param = session.layers[name].gain;
      // Une montée se sent vite, une retombée se fait oublier.
      const rising = mix[name] > (session.mix?.[name] || 0);
      param.setTargetAtTime(mix[name], time, rising ? 0.22 : 0.6);
    });
    this.musicFilter?.frequency?.setTargetAtTime?.(mix.cut, time, 0.3);
    session.mix = mix;
  }

  // Appelé au début d’une demi-mesure : station, Trône ou dénouement ont-ils changé ?
  syncMusicSection(session, time) {
    const { scene, boss } = this.musicState;
    const stationId = RADIO_STATIONS[this.currentStation] ? this.currentStation : 'synthwave';
    const section = `${stationId}|${boss || (scene === 'victory' || scene === 'defeat' ? scene : '')}`;
    if (section === session.section) return;
    if (stationId !== session.stationId) {
      const [delay, feedback, send] = RADIO_STATIONS[stationId].echo;
      const glide = session.stationId ? 0.08 : 0.001;
      session.echo.delayTime.setTargetAtTime(delay, time, glide);
      session.echoFeedback.gain.setTargetAtTime(feedback, time, glide);
      session.echoSend.gain.setTargetAtTime(send, time, glide);
      session.stationId = stationId;
    }
    session.section = section;
    session.step = 0;
  }

  scheduleMusic(until) {
    const session = this.musicSession;
    if (!session || !this.ctx) return;
    // Après un blocage du fil principal, on reprend à l’heure au lieu de rejouer le retard d’un bloc.
    const now = this.ctx.currentTime;
    if (session.nextTime < now) session.nextTime = now + 0.04;
    while (session.nextTime < until) {
      if (session.step % 8 === 0) this.syncMusicSection(session, session.nextTime);
      session.nextTime += this.scheduleMusicStep(session, session.nextTime);
      session.step += 1;
    }
  }

  // Écrit une double croche et rend sa durée.
  scheduleMusicStep(session, time) {
    const { scene, boss, phase, danger, paused } = this.musicState;
    const station = RADIO_STATIONS[session.stationId];
    const theme = scene === 'boss' ? THRONE_MOTIFS[boss] || DEFAULT_MOTIF : null;
    const mix = this.getMusicScene();
    const meter = theme?.meter || 16;
    const pos = session.step % meter;
    const bar = Math.floor(session.step / meter);
    const stepLength = 15 / (station.bpm * mix.tempo * (theme?.tempo || 1));
    const mode = MUSIC_MODES[theme?.mode || mix.mode || station.mode];
    const chords = theme?.chords || mix.chords || station.chords;
    const chord = chords[bar % chords.length];
    // La phase IV monte d’un demi-ton : le sol se dérobe.
    const root = station.root + (scene === 'boss' && phase === 4 ? 1 : 0);
    const note = degree => {
      const octave = Math.floor(degree / mode.length);
      return root + (octave * 12) + mode[degree - (octave * mode.length)];
    };
    const [swingUnit, swing] = station.swing || [0, 0];
    const late = swingUnit === 2 ? (pos % 2) * swing : (swingUnit === 4 && pos % 4 > 1 ? (4 - (pos % 4)) * (swing / 2) : 0);
    const at = time + (late * stepLength);
    const intense = scene === 'boss' && phase >= 2;
    const [bassLevel, drumLevel, padLevel, leadLevel] = station.mix;
    const levels = { bass: bassLevel, pad: padLevel, lead: theme?.voice ? 1 : leadLevel };
    const play = (layer, voice, midi, length, level = 1) => (
      this.playMusicNote(session, layer, voice, midi, at, length * stepLength, level * levels[layer])
    );

    if (paused) {
      // Menus : une basse par mesure et la nappe, rien d’autre à calculer.
      if (pos === 0) play('bass', station.bass[0], note(chord), Math.min(meter, station.bass[2] * 2));
    } else {
      const [bassVoice, bassLine, bassLength] = station.bass;
      const bassDegree = bassLine[pos];
      if (bassDegree !== '.' && !(scene === 'calm' && pos % 8 !== 0)) {
        play('bass', bassVoice, note(chord + Number(bassDegree)), bassLength, pos === 0 ? 1.1 : 1);
      }
      if (mix.drums > 0) {
        [...station.drums, ...(intense ? station.hot : [])].forEach(([drum, line]) => {
          if (line[pos] === 'x') this.playMusicDrum(session, 'drums', drum, at, (pos % 4 === 0 ? 1 : 0.8) * drumLevel);
        });
      }
      if (danger || mix.tension > 0) {
        // Battement et triton : l’alarme de la Citadelle, la même sur toutes les stations.
        if (pos % 8 === 0 || pos % 8 === 2) this.playMusicDrum(session, 'tension', 'heart', time, 0.8);
        if (danger && pos % 8 === 4) this.playMusicNote(session, 'tension', 'theremin', station.root + (pos === 4 ? 24 : 30), time, stepLength * 3, 0.45);
      }
      this.scheduleMusicLead(session, { theme, station, play, note, phase, chord, meter, scene, bar });
    }

    if (station.stabs && !paused && scene !== 'defeat') {
      if (station.stabs[pos] === 'x') this.musicChord(station, chord).forEach(degree => play('pad', station.pad[0], note(degree) + station.pad[1], 1.1));
    } else if (pos === 0) {
      this.musicChord(station, chord).forEach(degree => play('pad', station.pad[0], note(degree) + station.pad[1], meter));
    }
    return stepLength;
  }

  musicChord(station, chord) {
    return [0, 2, 4, 6].slice(0, station.pad[2]).map(interval => chord + interval);
  }

  scheduleMusicLead(session, { theme, station, play, note, phase, chord, meter, scene, bar }) {
    if (theme) {
      const position = session.step % (meter * 2);
      const voice = theme.voice || station.lead[0];
      const octave = theme.octave ?? station.lead[1];
      theme.motif.forEach(([start, degree, length]) => {
        if (start === position) {
          play('lead', voice, note(degree) + octave, length);
          if (phase >= 3) play('lead', voice, note(degree) + octave + 12, length, 0.45);
        }
        // Phase IV : le motif se poursuit lui-même à une demi-mesure.
        if (phase === 4 && (start + 8) % (meter * 2) === position) play('lead', voice, note(degree + 2) + octave, length, 0.55);
      });
      return;
    }
    if (scene === 'defeat' || (scene === 'calm' && bar % 2 === 1)) return;
    const [voice, octave, line, length] = station.lead;
    const degree = line[session.step % line.length];
    if (degree !== null) play('lead', voice, note(chord + degree) + octave, length);
  }

  // Une source finie débranche sa voix ; au-delà du budget, la note est simplement omise.
  trackMusicVoice(session, sources, tail, start, stop) {
    let pending = sources.length;
    this.activeMusicVoices += 1;
    const ended = source => {
      session.sources.delete(source);
      pending -= 1;
      if (pending > 0) return;
      this.activeMusicVoices = Math.max(0, this.activeMusicVoices - 1);
      tail.disconnect();
      if (session.closed && !session.sources.size) this.disposeMusicSession(session);
    };
    sources.forEach(source => {
      session.sources.add(source);
      source.onended = () => ended(source);
      source.start(start);
      source.stop(stop);
    });
  }

  playMusicNote(session, layer, voiceId, midi, start, length, level) {
    if (this.activeMusicVoices >= MUSIC_MAX_VOICES) return;
    const { ctx } = this;
    const voice = MUSIC_VOICES[voiceId];
    const frequency = 440 * (2 ** ((midi - 69) / 12));
    const release = start + Math.max(voice.a + 0.01, length);
    const stop = release + (voice.r * 1.6);
    const sources = [];
    const amp = ctx.createGain();
    const peak = voice.gain * level;
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(peak, start + voice.a);
    amp.gain.setTargetAtTime(peak * voice.s, start + voice.a, voice.d / 2);
    amp.gain.setTargetAtTime(0, release, voice.r / 4);

    let input = amp;
    if (voice.cut) {
      const filter = ctx.createBiquadFilter();
      filter.type = voice.filter || 'lowpass';
      filter.Q.value = voice.q || 0.7;
      filter.frequency.setValueAtTime(voice.cut, start);
      if (voice.cutTo) filter.frequency.setTargetAtTime(voice.cutTo, start + voice.a, voice.d);
      filter.connect(amp);
      input = filter;
    }
    if (voice.drive) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = this.getDriveCurve(voice.drive);
      shaper.connect(input);
      input = shaper;
    }
    let vibrato = null;
    if (voice.vib) {
      vibrato = ctx.createOscillator();
      vibrato.frequency.value = voice.vib[0];
      const depth = ctx.createGain();
      depth.gain.value = voice.vib[1];
      vibrato.connect(depth);
      sources.push(vibrato);
      vibrato = depth;
    }
    voice.waves.forEach((wave, index) => {
      const oscillator = ctx.createOscillator();
      if (voice.harmonics) oscillator.setPeriodicWave(this.getMusicWave(voiceId, voice.harmonics));
      else oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, start);
      if (voice.detune) oscillator.detune.value = voice.detune[index];
      vibrato?.connect(oscillator.detune);
      if (voice.fm && index === 0) {
        const modulator = ctx.createOscillator();
        const depth = ctx.createGain();
        modulator.frequency.value = frequency * voice.fm[0];
        depth.gain.setValueAtTime(frequency * voice.fm[0] * voice.fm[1], start);
        depth.gain.setTargetAtTime(frequency * voice.fm[0] * voice.fm[1] * 0.3, start, voice.d);
        modulator.connect(depth);
        depth.connect(oscillator.frequency);
        sources.push(modulator);
      }
      oscillator.connect(input);
      sources.push(oscillator);
    });
    amp.connect(session.layers[layer]);
    this.trackMusicVoice(session, sources, amp, start, stop);
  }

  playMusicDrum(session, layer, drumId, start, level) {
    if (this.activeMusicVoices >= MUSIC_MAX_VOICES) return;
    const { ctx } = this;
    const drum = MUSIC_DRUMS[drumId];
    const stop = start + drum.length;
    const sources = [];
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, start);
    amp.gain.linearRampToValueAtTime(drum.gain * level, start + 0.002);
    amp.gain.setTargetAtTime(0, start + 0.002, drum.length / 5);
    if (drum.tone) {
      const [from, to, fall] = drum.tone;
      const oscillator = ctx.createOscillator();
      oscillator.frequency.setValueAtTime(from, start);
      oscillator.frequency.exponentialRampToValueAtTime(to, start + fall);
      oscillator.connect(amp);
      sources.push(oscillator);
    }
    if (drum.noise) {
      const [frequency, type, q] = drum.noise;
      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      noise.buffer = this.getNoiseBuffer(0.6);
      filter.type = type;
      filter.frequency.value = frequency;
      filter.Q.value = q;
      noise.connect(filter);
      filter.connect(amp);
      sources.push(noise);
    }
    amp.connect(session.layers[layer]);
    this.trackMusicVoice(session, sources, amp, start, stop);
  }

  getMusicWave(id, harmonics) {
    if (!this.musicWaves.has(id)) {
      const real = new Float32Array(harmonics.length + 1);
      this.musicWaves.set(id, this.ctx.createPeriodicWave(real, new Float32Array([0, ...harmonics])));
    }
    return this.musicWaves.get(id);
  }

  getDriveCurve(amount) {
    if (!this.driveCurves.has(amount)) {
      const curve = new Float32Array(1025);
      for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / 512) - 1) * amount) / Math.tanh(amount);
      this.driveCurves.set(amount, curve);
    }
    return this.driveCurves.get(amount);
  }
}

const audio = new SoundEngine();
