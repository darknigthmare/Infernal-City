'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));
const FRENCH = { name: 'Amélie', lang: 'fr-FR', localService: true };
const ENGLISH = { name: 'Samantha', lang: 'en-US', localService: true };

// Moteur réel, horloge et synthèse simulées : on mesure quand chaque voix commence et finit.
function load({ voices = [ENGLISH, FRENCH], save = null } = {}) {
  let now = 0;
  let timers = [];
  const clock = {
    setTimeout: (run, delay = 0) => { const timer = { run, at: now + delay }; timers.push(timer); return timer; },
    clearTimeout: timer => { timers = timers.filter(item => item !== timer); },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const next = timers.filter(item => item.at <= end).sort((a, b) => a.at - b.at)[0];
        if (!next) break;
        timers = timers.filter(item => item !== next);
        now = next.at;
        next.run();
      }
      now = end;
    }
  };
  const speech = { spoken: [], active: null, overlaps: 0, silent: false };
  const speechSynthesis = {
    getVoices: () => voices,
    addEventListener() {},
    cancel() { speech.active = null; },
    speak(utterance) {
      if (speech.active) speech.overlaps += 1;
      speech.active = utterance;
      speech.spoken.push(utterance);
      if (!speech.silent) clock.setTimeout(() => { if (speech.active === utterance) { speech.active = null; utterance.onend(); } }, 1500);
    }
  };
  const parts = { strong: { textContent: '' }, span: { textContent: '' } };
  const classes = new Set();
  const subtitle = {
    querySelector: name => parts[name],
    classList: { add: name => classes.add(name), remove: name => classes.delete(name) }
  };
  const window = {
    innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {},
    speechSynthesis, performance: { now: () => now },
    SpeechSynthesisUtterance: function Utterance(text) { this.text = text; }
  };
  const audioState = { isMuted: false, ducked: false };
  const context = vm.createContext({
    window, console, navigator: {},
    document: {
      readyState: 'loading', hidden: false, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
      getElementById: id => (id === 'voice-subtitle' ? subtitle : null)
    },
    audio: new Proxy(audioState, {
      get: (target, key) => (key === 'duckMusic' ? active => { target.ducked = active; } : key in target ? target[key] : () => {})
    }),
    setTimeout: clock.setTimeout, clearTimeout: clock.clearTimeout, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: key => (key === 'valkyrie_sweeper_save' ? save : null), setItem() {}, removeItem() {} }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const { GameEngine, HERO_CLASSES } = vm.runInContext('({ GameEngine, HERO_CLASSES })', context);
  return {
    window, clock, speech, audioState, GameEngine, HERO_CLASSES, proto: GameEngine.prototype,
    voices: window.INFERNAL_CITY_VOICES,
    shown: () => (classes.has('is-visible') ? { name: parts.strong.textContent, text: parts.span.textContent } : null)
  };
}

const THRONES = ['xyra', 'ossuary', 'nhalzara', 'astarra', 'umbrael', 'pestifera', 'vexara', 'kalix', 'malika', 'noctis'];

test('sixteen Valkyries, twelve DLC heroines and ten Thrones each have their lines and their own tone', () => {
  const { voices, HERO_CLASSES } = load();
  const heroes = Object.keys(HERO_CLASSES).filter(id => voices.cast[id]);
  assert.equal(heroes.length, 16);
  heroes.forEach(id => {
    ['ability', 'overdrive', 'lounge'].forEach(key => assert.equal(voices.cast[id][key].length, 2, `${id}.${key}`));
    assert.equal(voices.cast[id].stop.length, 1, id);
  });
  THRONES.forEach(id => {
    const cast = voices.cast[id];
    assert.deepEqual([cast.arrive.length, cast.phases.length, cast.fall.length, cast.lounge.length, cast.stop.length], [1, 2, 1, 1, 1], id);
  });
  assert.equal(Object.keys(voices.cast).length, 38);
  const lines = Object.values(voices.cast).flatMap(cast => ['ability', 'overdrive', 'lounge', 'stop', 'arrive', 'phases', 'fall'].flatMap(key => cast[key] || []));
  assert.equal(new Set(lines).size, lines.length, 'no line is shared');
  lines.forEach(line => assert.ok(line.length <= 72, `short enough to be read in combat: ${line}`));
  const tones = Object.values(voices.cast).map(cast => cast.tone.join('/'));
  assert.equal(new Set(tones).size, 38);
  Object.values(voices.cast).forEach(({ tone: [pitch, rate] }) => assert.ok(pitch >= 0.5 && pitch <= 1.3 && rate >= 0.7 && rate <= 1.3));
});

test('a French voice is chosen, ducks the music and always carries a subtitle', () => {
  const { voices, speech, shown, clock, audioState } = load();
  assert.equal(voices.say('rin', 'ability', 'Une réplique.'), true);
  assert.equal(speech.spoken[0].voice.name, 'Amélie');
  assert.deepEqual([speech.spoken[0].pitch, speech.spoken[0].rate, speech.spoken[0].volume], [1.12, 0.96, 0.8]);
  assert.deepEqual(shown(), { name: 'Rin', text: 'Une réplique.' });
  assert.equal(audioState.ducked, true);
  clock.advance(5000);
  assert.equal(shown(), null);
  assert.equal(audioState.ducked, false);
});

test('voices never overlap: louder moments interrupt, lesser ones are dropped', () => {
  const { voices, speech, clock } = load();
  assert.equal(voices.say('aria', 'overdrive', 'Un.'), true);
  assert.equal(voices.say('aria', 'ability', 'Deux.'), false);
  assert.equal(voices.say('astarra', 'boss', 'Trois.'), true);
  assert.equal(voices.say('astarra', 'phase', 'Quatre.'), true);
  assert.equal(voices.say('kira', 'overdrive', 'Cinq.'), false);
  assert.deepEqual(speech.spoken.map(item => item.text), ['Un.', 'Trois.', 'Quatre.']);
  assert.equal(speech.overlaps, 0);
  clock.advance(2500);
  assert.equal(voices.say('kira', 'overdrive', 'Trop tôt.'), false, 'a rest follows each line');
  clock.advance(3000);
  assert.equal(voices.say('kira', 'overdrive', 'À l’heure.'), true);
});

test('ability lines are rate-limited and a browser that never ends a voice is released', () => {
  const { voices, speech, clock, shown } = load();
  speech.silent = true;
  assert.equal(voices.say('aria', 'ability', 'Un.'), true);
  clock.advance(6000);
  assert.equal(voices.isSpeaking(), false);
  assert.equal(shown(), null);
  clock.advance(4000);
  assert.equal(voices.say('aria', 'ability', 'Deux.'), false);
  clock.advance(6000);
  assert.equal(voices.say('aria', 'ability', 'Trois.'), true);
});

test('without a French voice, disabled, at zero or muted, only the subtitle remains', () => {
  const cases = [
    [{ voices: [ENGLISH] }, () => {}],
    [{ voices: [] }, () => {}],
    [{}, loaded => { loaded.voices.settings.enabled = false; }],
    [{}, loaded => { loaded.voices.settings.volume = 0; }],
    [{}, loaded => { loaded.audioState.isMuted = true; }]
  ];
  cases.forEach(([options, prepare]) => {
    const loaded = load(options);
    prepare(loaded);
    assert.equal(loaded.voices.say('hana', 'ability', 'Une coupe.'), true);
    assert.equal(loaded.speech.spoken.length, 0);
    assert.equal(loaded.shown().text, 'Une coupe.');
    loaded.clock.advance(5000);
    assert.equal(loaded.shown(), null);
  });
});

test('combat hooks speak for the right character and return the engine result untouched', () => {
  const { proto, clock, speech, window, GameEngine } = load();
  const engine = new GameEngine();
  Object.assign(engine, { canvas: { width: 1200, height: 800, dataset: {} }, updateHUD() {}, saveProgress() {}, triggerLevelUpModal() {} });
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  const boss = engine.spawnEnemy('astarra', 0, { countForWave: false });
  assert.equal(boss.isBoss, true);
  assert.equal(speech.spoken.at(-1).text, window.INFERNAL_CITY_VOICES.cast.astarra.arrive[0]);
  boss.hp = boss.maxHp * 0.2;
  engine.updateBossPhase(boss);
  assert.equal(boss.bossPhase, 3);
  assert.equal(speech.spoken.at(-1).text.replace(/\u202f/gu, ' '), window.INFERNAL_CITY_VOICES.cast.astarra.phases[1]);
  clock.advance(20000);
  engine.killEnemy(boss);
  assert.equal(speech.spoken.at(-1).text, window.INFERNAL_CITY_VOICES.cast.astarra.fall[0]);
  assert.equal(speech.overlaps, 0);

  clock.advance(20000);
  const refused = { selectedHero: { id: 'aria' }, activeHeroTargeting: null };
  const before = speech.spoken.length;
  assert.equal(Boolean(proto.executeHeroAbilityAt.call(Object.assign(Object.create(proto), refused, { isPaused: true }), 0, 0)?.ok), false);
  assert.equal(speech.spoken.length, before, 'a refused ability stays silent');
});

test('in the Salon a refusal or a pause is heard at once, and a gift says nothing', () => {
  const { proto, speech, window } = load();
  const { cast } = window.INFERNAL_CITY_VOICES;
  const engine = Object.create(proto);
  const hero = { id: 'freyja', name: 'Freyja', romanceOptIn: true, affinityLvl: 1, loungeLines: {} };
  engine.announceLoungeResult(hero, 'talk');
  assert.equal(speech.spoken.at(-1).text, cast.freyja.lounge[0]);
  engine.announceLoungeResult(hero, 'gift');
  assert.equal(speech.spoken.length, 1);
  engine.announceLoungeResult(hero, 'pause');
  assert.match(speech.spoken.at(-1).text, /^Tu hésites/u);
  engine.announceLoungeResult({ ...hero, romanceOptIn: false }, 'opt-in');
  assert.match(speech.spoken.at(-1).text, /^Tu hésites/u);
  assert.equal(speech.spoken.length, 3);
  assert.equal(speech.overlaps, 0);
});

test('closing the Salon silences its voice, but never a combat line', () => {
  const { proto, speech, window } = load();
  const engine = Object.create(proto);
  const { isSpeaking, say } = window.INFERNAL_CITY_VOICES;
  engine.announceLoungeResult({ id: 'freyja', name: 'Freyja', romanceOptIn: true, affinityLvl: 1, loungeLines: {} }, 'talk');
  engine.closeModal('hq-menu-modal');
  assert.equal(isSpeaking(), false);
  say('astarra', 'boss', 'Un.');
  engine.closeModal('hq-menu-modal');
  assert.equal(isSpeaking(), true);
  assert.equal(speech.overlaps, 0);
});

test('voice settings survive a reload and ignore corrupt values', () => {
  const settingsAfter = voices => {
    const loaded = load({ save: typeof voices === 'string' ? voices : JSON.stringify({ voices }) });
    new loaded.GameEngine().loadProgress();
    return JSON.parse(JSON.stringify(loaded.voices.settings));
  };
  assert.deepEqual(settingsAfter({ enabled: false, volume: 0.35 }), { enabled: false, volume: 0.35 });
  assert.deepEqual(settingsAfter({ enabled: 'oui', volume: null }), { enabled: true, volume: 0.8 });
  assert.deepEqual(settingsAfter({ volume: 12 }), { enabled: true, volume: 1 });
  assert.deepEqual(settingsAfter('{'), { enabled: true, volume: 0.8 });
  const loaded = load();
  loaded.voices.settings.volume = 0.5;
  assert.deepEqual(JSON.parse(JSON.stringify(new loaded.GameEngine().createCampaignSaveData().voices)), { enabled: true, volume: 0.5 });
});

test('voices are honestly named and wired into the page, the offline shell and the check', () => {
  const html = read('index.html');
  assert.match(html, /<span>Voix de synthèse<\/span>/u);
  assert.match(html, /id="voice-volume"[^>]*type="range"/u);
  assert.match(html, /<script src="voice-runtime\.v1\.js"><\/script>/u);
  assert.match(read('sw.js'), /'\.\/voice-runtime\.v1\.js'/u);
  assert.match(read('package.json'), /node --check voice-runtime\.v1\.js/u);
});
