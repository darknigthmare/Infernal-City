'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const AUDIO_SOURCE = fs.readFileSync(path.join(ROOT, 'audio.v8.js'), 'utf8');

class FakeSource {
  constructor() {
    this.listeners = new Map();
    this.buffer = null;
  }

  connect() {}
  start(time) { this.startTime = time; }
  stop(time) { this.stopTime = time; }
  setPeriodicWave() {}

  addEventListener(name, callback) {
    this.listeners.set(name, callback);
  }

  emit(name) {
    this.listeners.get(name)?.();
  }
}

class FakeAudioParam {
  setValueAtTime(value) { this.first ??= value; }
  setTargetAtTime(value) { this.target = value; }
  cancelScheduledValues() {}
  exponentialRampToValueAtTime() {}
  linearRampToValueAtTime() {}
}

class FakeAudioContext {
  constructor() {
    this.currentTime = 0;
    this.sampleRate = 1000;
    this.state = 'running';
    this.destination = {};
    this.bufferCreateCount = 0;
    this.oscillators = [];
    this.bufferSources = [];
    this.suspendCalls = 0;
    this.resumeCalls = 0;
  }

  createGain() {
    return { gain: new FakeAudioParam(), connect() {}, disconnect() {} };
  }

  createOscillator() {
    const source = new FakeSource();
    source.frequency = new FakeAudioParam();
    source.detune = new FakeAudioParam();
    source.type = 'sine';
    this.oscillators.push(source);
    return source;
  }

  createBuffer(_channels, size) {
    this.bufferCreateCount++;
    const samples = new Float32Array(size);
    return { getChannelData() { return samples; } };
  }

  createBufferSource() {
    const source = new FakeSource();
    this.bufferSources.push(source);
    return source;
  }

  createBiquadFilter() {
    return { type: '', frequency: new FakeAudioParam(), Q: new FakeAudioParam(), connect() {} };
  }

  createDelay() {
    return { delayTime: new FakeAudioParam(), connect() {}, disconnect() {} };
  }

  createDynamicsCompressor() {
    const names = ['threshold', 'knee', 'ratio', 'attack', 'release'];
    return { ...Object.fromEntries(names.map(name => [name, new FakeAudioParam()])), connect() {} };
  }

  createWaveShaper() { return { connect() {} }; }
  createPeriodicWave() { return {}; }

  resume() {
    this.resumeCalls++;
    this.state = 'running';
    return Promise.resolve();
  }

  suspend() {
    this.suspendCalls++;
    this.state = 'suspended';
    return Promise.resolve();
  }
}

function createSoundEngine() {
  const sandbox = {
    console,
    window: { AudioContext: FakeAudioContext },
    setTimeout,
    clearTimeout
  };
  sandbox.globalThis = sandbox;

  const context = vm.createContext(sandbox);
  const exportHook = ';globalThis.__AUDIO_TEST__ = { SoundEngine, RADIO_STATIONS, THRONE_MOTIFS, MUSIC_VOICES, MUSIC_DRUMS, MUSIC_MODES, MUSIC_MAX_VOICES };';
  vm.runInContext(`${AUDIO_SOURCE}\n${exportHook}`, context, { filename: 'audio.v8.js' });

  const engine = new context.__AUDIO_TEST__.SoundEngine();
  assert.equal(engine.init(), true);
  engine.data = context.__AUDIO_TEST__;
  return engine;
}

test('les buffers procéduraux sont réutilisés pour les flammes et explosions', () => {
  const engine = createSoundEngine();

  engine.playFlame();
  const firstFlameBuffer = engine.ctx.bufferSources[0].buffer;
  engine.ctx.currentTime = 0.06;
  engine.playFlame();

  assert.equal(engine.ctx.bufferCreateCount, 1);
  assert.equal(engine.ctx.bufferSources[1].buffer, firstFlameBuffer);

  engine.ctx.currentTime = 0.12;
  engine.playExplosion();
  engine.ctx.currentTime = 0.18;
  engine.playExplosion();

  assert.equal(engine.ctx.bufferCreateCount, 2);
  assert.equal(engine.ctx.bufferSources[2].buffer, engine.ctx.bufferSources[3].buffer);
});

test('les tirs redondants sont limités sans modifier la méthode publique', () => {
  const engine = createSoundEngine();

  engine.playShoot();
  engine.ctx.currentTime = 0.01;
  engine.playShoot();
  engine.ctx.currentTime = 0.03;
  engine.playShoot();

  assert.equal(engine.ctx.oscillators.length, 2);
});

test('le budget de voix se libère lorsque les sources se terminent', () => {
  const engine = createSoundEngine();
  engine.maxHotSfxVoices = 2;

  engine.playShoot();
  engine.ctx.currentTime = 0.05;
  engine.playPlasma();
  engine.ctx.currentTime = 0.12;
  engine.playFlame();

  assert.equal(engine.activeHotSfxVoices, 2);
  assert.equal(engine.ctx.bufferSources.length, 0);

  engine.ctx.oscillators[0].emit('ended');
  engine.ctx.currentTime = 0.2;
  engine.playFlame();

  assert.equal(engine.activeHotSfxVoices, 2);
  assert.equal(engine.ctx.bufferSources.length, 1);
});

test('les volumes musique et effets sont independants, bornes et appliques au mix existant', () => {
  const engine = createSoundEngine();

  assert.equal(engine.setMusicVolume(0.35), 0.35);
  assert.equal(engine.setSfxVolume(1.5), 1);
  assert.equal(engine.musicGain.gain.value, 0.125);
  assert.ok(Math.abs(engine.sfxGain.gain.value - 0.4375) < Number.EPSILON);
  assert.equal(engine.setMusicVolume(-1), 0);
  assert.equal(engine.musicGain.gain.value, 0);
});

test('la radio ne se declare active qu apres initialisation audio et evite un second timer', () => {
  const engine = createSoundEngine();

  assert.equal(engine.startMusic(), true);
  const firstTimer = engine.musicTimer;
  assert.ok(firstTimer);
  assert.equal(engine.startMusic(), true);
  assert.equal(engine.musicTimer, firstTimer);

  engine.stopMusic();
  engine.ctx = null;
  engine.init = () => false;
  assert.equal(engine.startMusic(), false);
  assert.equal(engine.isPlayingMusic, false);
  assert.equal(engine.musicTimer, null);
});

test('masquer puis restaurer la page suspend et reprend exactement la radio active', () => {
  const engine = createSoundEngine();
  engine.startMusic();

  engine.suspendForVisibility();
  assert.equal(engine.isPlayingMusic, false);
  assert.equal(engine.resumeMusicAfterVisibility, true);
  assert.equal(engine.musicTimer, null);
  assert.equal(engine.ctx.suspendCalls, 1);

  assert.equal(engine.resumeFromVisibility(), true);
  assert.equal(engine.isPlayingMusic, true);
  assert.equal(engine.resumeMusicAfterVisibility, false);
  assert.ok(engine.musicTimer);
  engine.stopMusic();

  engine.suspendForVisibility();
  assert.equal(engine.resumeFromVisibility(), false, 'une radio deja arretee ne doit pas demarrer seule');
});

// Déroule la partition hors du minuteur, comme l’horloge audio le ferait.
function perform(engine, seconds) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.12) {
    engine.ctx.currentTime += 0.12;
    const { currentTime } = engine.ctx;
    [...engine.musicSession.sources].filter(source => source.stopTime <= currentTime).forEach(source => source.onended());
    engine.scheduleMusic(currentTime + 0.45);
  }
}

test('les onze stations et chaque motif n’emploient que des timbres, percussions et modes écrits', () => {
  const { data } = createSoundEngine();
  assert.equal(Object.keys(data.RADIO_STATIONS).length, 11);
  const identities = Object.entries(data.RADIO_STATIONS).map(([id, station], index) => {
    assert.ok(station.label.startsWith(`CH-${String(index + 1).padStart(2, '0')} · `), id);
    [station.bass[0], station.pad[0], station.lead[0]].forEach(voice => assert.ok(data.MUSIC_VOICES[voice], `${id}: ${voice}`));
    [...station.drums, ...station.hot].forEach(([drum, line]) => {
      assert.ok(data.MUSIC_DRUMS[drum], `${id}: ${drum}`);
      assert.equal(line.length, 16, `${id}: ${drum}`);
    });
    assert.equal(station.bass[1].length, 16, id);
    assert.equal(station.lead[2].length % 16, 0, id);
    assert.ok(data.MUSIC_MODES[station.mode], id);
    return `${station.bass[0]}|${station.pad[0]}|${station.lead[0]}`;
  });
  assert.equal(new Set(identities).size, 11, 'aucune station ne partage l’instrumentation d’une autre');
  const thrones = ['xyra', 'ossuary', 'nhalzara', 'astarra', 'umbrael', 'pestifera', 'vexara', 'kalix', 'malika', 'noctis'];
  thrones.forEach(id => {
    const theme = data.THRONE_MOTIFS[id];
    assert.ok(data.MUSIC_VOICES[theme.voice] && data.MUSIC_MODES[theme.mode], id);
    theme.motif.forEach(([start]) => assert.ok(start < (theme.meter || 16) * 2, id));
  });
  assert.equal(new Set(thrones.map(id => data.THRONE_MOTIFS[id].voice)).size, 10);
});

test('les couches montent du calme à la phase IV, le danger et la pause les corrigent', () => {
  const engine = createSoundEngine();
  const mix = state => { engine.setMusicState(state); return engine.getMusicMix(); };
  const calm = mix({ scene: 'calm' });
  const wave = mix({ scene: 'wave' });
  const danger = mix({ scene: 'wave', danger: true });
  const phases = [1, 2, 3, 4].map(phase => mix({ scene: 'boss', boss: 'xyra', phase }));
  assert.equal(calm.drums, 0);
  assert.ok(wave.drums > calm.drums && wave.bass > calm.bass);
  assert.ok(danger.tension === 1 && wave.tension === 0);
  phases.slice(1).forEach((phase, index) => {
    ['bass', 'drums', 'lead', 'tension', 'cut', 'tempo'].forEach(key => assert.ok(phase[key] > phases[index][key], `${key} ${index + 2}`));
  });
  const paused = mix({ scene: 'boss', boss: 'xyra', phase: 3, paused: true });
  assert.equal(paused.drums + paused.lead + paused.tension, 0);
  assert.ok(paused.cut < 1000);
  assert.equal(engine.setMusicState({ scene: 'boss', boss: 'xyra', phase: 3, paused: true }), false, 'un état identique ne replanifie rien');
});

test('la musique est planifiée d’avance sur l’horloge audio, sous un budget de voix, et tout est libéré', () => {
  const engine = createSoundEngine();
  engine.setMusicState({ scene: 'boss', boss: 'malika', phase: 4, danger: true });
  Object.keys(engine.data.RADIO_STATIONS).forEach(station => {
    engine.setStation(station);
    engine.startMusic();
    const { musicSession: session } = engine;
    perform(engine, 12);
    assert.ok(engine.activeMusicVoices <= engine.data.MUSIC_MAX_VOICES, station);
    assert.ok(engine.activeMusicVoices > 3, station);
    assert.ok([...session.sources].every(source => source.stopTime > source.startTime));
    // Fil principal bloqué deux secondes : pas de rafale rattrapée d’un bloc.
    engine.ctx.currentTime += 2;
    const before = engine.ctx.oscillators.length;
    engine.scheduleMusic(engine.ctx.currentTime + 0.45);
    assert.ok(engine.ctx.oscillators.length - before < 90, station);
    assert.ok(session.nextTime >= engine.ctx.currentTime);
    engine.stopMusic();
    assert.ok([...session.sources].every(source => source.stopTime <= engine.ctx.currentTime + 0.35));
    [...session.sources].forEach(source => source.onended());
    assert.equal(engine.activeMusicVoices, 0, station);
  });
});

test('changer de station ou de Trône en jeu se fait à la demi-mesure, sans couper la session', () => {
  const engine = createSoundEngine();
  engine.startMusic();
  const { musicSession } = engine;
  perform(engine, 1);
  engine.currentStation = 'celestial';
  perform(engine, 3);
  assert.equal(engine.musicSession, musicSession);
  assert.equal(musicSession.stationId, 'celestial');
  engine.setMusicState({ scene: 'boss', boss: 'ossuary', phase: 1 });
  perform(engine, 3);
  assert.equal(musicSession.section, 'celestial|ossuary');
  engine.currentStation = 'station-inconnue';
  perform(engine, 3);
  assert.equal(musicSession.stationId, 'synthwave');
  engine.stopMusic();
});
