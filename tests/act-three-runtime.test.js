'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const ACT = 'abyss_fall';
const SAVE_KEY = 'valkyrie_sweeper_save';
const RUNTIME = 'act-three-runtime.v1.js';
// Page order, without the audio, WebGL and service-worker shells.
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));

const element = (extra = {}) => ({
  textContent: '', hidden: false, style: {}, dataset: {}, disabled: false, value: '',
  classList: { contains: () => false, add() {}, remove() {}, toggle() {} },
  setAttribute() {}, removeAttribute() {}, addEventListener() {}, focus() {}, querySelector: () => null, ...extra
});

// The real engine and every combat runtime. `dom` provides only the nodes a test looks at.
function load({ campaignId = ACT, saved = null, dom = {}, without = [] } = {}) {
  const storage = new Map(saved ? [[SAVE_KEY, JSON.stringify(saved)]] : []);
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById: id => dom[id] || null,
    querySelector: () => null, querySelectorAll: () => []
  };
  const context = vm.createContext({
    window, document, audio: new Proxy({}, { get: () => () => {} }), console, navigator: {},
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: {
      getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key)
    }
  });
  SCRIPTS.filter(name => !without.includes(name)).forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, GALLERY_ITEMS, ENEMY_SPRITE_DATA, EXPANSION, TOWER_TYPES })', context);
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  if (!Object.keys(dom).length) engine.updateHUD = () => {};
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  engine.activeCampaignId = campaignId;
  return { ...globals, engine, window, storage, act: window.INFERNAL_CITY_ACT_THREE };
}

const plain = value => JSON.parse(JSON.stringify(value));
const bossesOf = queue => queue.filter(entry => entry.boss);

function start(options) {
  const loaded = load(options);
  loaded.engine.startNewGame({ campaignId: ACT, difficulty: 'standard', layoutId: 'convergence', silent: true });
  loaded.engine.isPaused = false;
  return loaded;
}

test('ten authored waves mix existing legions, with a double Throne on 25 and 30 only', () => {
  const { act, engine, EXPANSION, ENEMY_SPRITE_DATA, window } = load();
  assert.deepEqual(plain(act.waves.map(wave => wave.number)), [21, 22, 23, 24, 25, 26, 27, 28, 29, 30]);
  assert.equal(new Set(act.waves.map(wave => plain(wave.groups.map(group => group.type)).join())).size, 10);
  assert.equal(new Set(act.waves.map(wave => wave.story)).size, 10);
  act.waves.forEach(wave => {
    assert.equal(wave.bosses.length, [25, 30].includes(wave.number) ? 2 : 0);
    wave.groups.forEach(group => {
      assert.ok(EXPANSION.enemyDefinitions[group.type], group.type);
      assert.ok(ENEMY_SPRITE_DATA[group.type], group.type);
    });
    wave.bosses.forEach(id => assert.ok(engine.getBossDefinition(id).age >= 27));
  });
  const { roster } = window.INFERNAL_CITY_MINI_BOSSES;
  assert.deepEqual(plain(act.waves.filter(wave => wave.lieutenant).map(wave => wave.lieutenant)), plain(roster.map(entry => entry.id)));
  Object.values(act.story).filter(scene => scene.src).forEach(scene => assert.ok(fs.existsSync(path.join(ROOT, scene.src))));
});

test('the act stays locked, with its condition shown, until Les Dix Trônes is completed', () => {
  const option = element({ value: ACT });
  const select = element({ value: ACT, querySelector: query => (query.includes(ACT) ? option : null) });
  const dom = { 'campaign-select': select, 'progression-lock-summary': element() };
  const { engine, act, GALLERY_ITEMS } = load({ dom, campaignId: 'four_gates' });
  engine.completedCampaignIds = new Set(['four_gates']);
  engine.campaignCompletions = 3;
  engine.syncProgressionBriefing();
  assert.equal(option.disabled, true);
  assert.match(option.textContent, /Terminez d’abord Les Dix Trônes/u);
  assert.equal(select.value, 'four_gates');
  assert.match(dom['progression-lock-summary'].textContent, /Acte III après les Dix Trônes/u);

  select.value = ACT;
  engine.beginNewCampaign();
  assert.equal(engine.activeCampaignId, 'four_gates', 'un choix forcé retombe sur la campagne de base');

  engine.completedCampaignIds.add('ten_thrones');
  engine.syncProgressionBriefing();
  assert.equal(option.disabled, false);
  assert.match(option.textContent, /10 vagues/u);

  engine.completedCampaignIds = new Set(['four_gates']);
  GALLERY_ITEMS.find(item => item.id === 'ten_thrones_conclusion').unlocked = true;
  assert.equal(act.isUnlocked(engine), true, 'une vieille sauvegarde prouve sa victoire par l’archive');
});

test('a new run opens on wave 21, in preparation, with the announced loadout', () => {
  const { engine, act } = start();
  assert.equal(engine.wave, 21);
  assert.equal(engine.gameplayPhase, 'preparation');
  assert.equal(engine.waveActive, false);
  assert.equal(engine.enemies.length, 0);
  assert.equal(engine.coins, act.loadout.coins);
  assert.equal(engine.level, act.loadout.level);
  assert.equal(engine.citadel.maxHp, 750);
  assert.equal(engine.citadel.hp, 750);
  assert.equal(engine.weapons[engine.selectedHero.startingWeapon].level, act.loadout.heroWeaponLevel);
  assert.ok(act.campaign.description.includes(String(act.loadout.coins)));
  engine.launchPreparedWave();
  assert.equal(engine.activeWaveDefinition.name, 'Le Pacte des Vaincues');
});

test('every wave schedules its counted, ordered queue on each map', () => {
  const { engine, act, EXPANSION, window } = start();
  for (const layoutId of Object.keys(EXPANSION.worldLayouts)) {
    engine.applyWorldLayout(layoutId, { force: true, repositionUnits: false });
    act.waves.forEach(wave => {
      engine.configureWave(wave.number);
      const queue = engine.waveSpawnQueue;
      const lieutenants = queue.filter(entry => entry.type.startsWith('lieutenant_'));
      // The saboteur runtime adds its own published, counted entries to the authored groups.
      const threats = window.INFERNAL_CITY_SABOTEURS.schedule[ACT][wave.number] || [];
      const threatCount = threats.reduce((sum, [, count]) => sum + count, 0);
      assert.equal(engine.waveSpawnTarget, queue.length);
      assert.equal(queue.length, wave.groups.reduce((sum, group) => sum + group.count, 0) + lieutenants.length + threatCount + wave.bosses.length);
      assert.deepEqual(plain(lieutenants.map(entry => entry.type)), wave.lieutenant ? [wave.lieutenant] : []);
      const times = queue.map(entry => entry.atMs);
      assert.deepEqual(plain(times), plain(times).sort((left, right) => left - right));
      assert.ok(queue.every(entry => entry.routeIndex < engine.spawnRoutes.length));
      assert.deepEqual(plain(bossesOf(queue).map(entry => entry.type)), plain(wave.bosses));
      if (wave.bosses.length && engine.spawnRoutes.length > 1) {
        assert.notEqual(bossesOf(queue)[0].routeIndex, bossesOf(queue)[1].routeIndex, `${layoutId} ${wave.number}`);
      }
      const text = engine.describeProfessionalWave(wave.number);
      assert.ok(text.includes(wave.name));
      wave.bosses.forEach(id => assert.ok(text.includes(engine.getBossDefinition(id).name)));
      const lieutenant = window.INFERNAL_CITY_MINI_BOSSES.roster.find(entry => entry.id === wave.lieutenant);
      if (lieutenant) assert.ok(text.includes(lieutenant.name));
    });
  }
});

for (const wave of [25, 30]) {
  test(`wave ${wave}: two independent Thrones, both cinematics, both rewards, one completion`, () => {
    const secondParts = { '.boss-hud-eyebrow': element(), '.boss-hud-name': element(), '.boss-hud-fill': element() };
    const dom = {};
    const row = element({ querySelector: query => secondParts[query] });
    Object.assign(dom, {
      'boss-hud-bar': element({ insertAdjacentHTML() { dom['boss-hud-second'] = row; } }),
      'boss-hud-name': element(), 'boss-hud-phase': element(), 'boss-hud-fill': element()
    });
    const { engine, act } = start({ dom });
    engine.hasEnteredAdultExperience = true;
    engine.ensureEnemySprite = () => {};
    engine.triggerLevelUpModal = () => {};
    let completions = 0;
    const complete = engine.completeWave;
    engine.completeWave = function countCompletion() { completions++; return complete.call(this); };
    if (wave === 30) engine.triggerCampaignVictory = function victory() { this.campaignVictory = true; };

    engine.configureWave(wave);
    engine.gameplayPhase = 'combat';
    for (let guard = 0; guard < 3000 && engine.waveSpawnQueue.length; guard++) {
      engine.updateSpawns(0.1);
      engine.enemies.filter(enemy => !enemy.isBoss).forEach(enemy => { enemy.legionRevived = true; engine.killEnemy(enemy); });
      engine.enemies = engine.enemies.filter(enemy => !enemy.dead);
    }
    const ids = plain(act.waves.find(entry => entry.number === wave).bosses);
    const [first, second] = engine.enemies;
    assert.deepEqual([first.type, second.type], ids);
    assert.deepEqual(plain(engine.pendingCinematics.map(item => item.id)), ids.map(id => `${id}_intro`));

    // Health, phases and the two HUD rows follow each Throne separately.
    second.hp = second.maxHp * 0.5;
    engine.updateBossPhase(first);
    engine.updateBossPhase(second);
    assert.deepEqual([first.bossPhase, second.bossPhase], [1, 2]);
    engine.updateHUD();
    assert.equal(row.hidden, false);
    assert.equal(dom['boss-hud-name'].textContent, first.name);
    assert.equal(secondParts['.boss-hud-name'].textContent, second.name);
    assert.equal(secondParts['.boss-hud-eyebrow'].textContent, 'PHASE II');
    assert.equal(secondParts['.boss-hud-fill'].style.width, '50%');

    // An elite-focused tower switches to the survivor.
    const tower = { x: second.x, y: second.y, targetPolicy: 'elite', type: 'rail' };
    engine.rebuildEnemySpatialIndex();
    assert.equal(engine.findTarget(second.x, second.y, 60, tower), second);

    const { mutantsKilled, score, coins } = engine;
    engine.killEnemy(first);
    engine.enemies = engine.enemies.filter(enemy => !enemy.dead);
    engine.updateSpawns(0.1);
    assert.equal(completions, 0, 'la vague attend la seconde souveraine');
    const afterFirst = { score: engine.score, coins: engine.coins };
    assert.ok(afterFirst.score > score && afterFirst.coins > coins);
    engine.updateHUD();
    assert.equal(row.hidden, true);
    assert.equal(dom['boss-hud-name'].textContent, second.name);

    engine.killEnemy(second);
    engine.enemies = engine.enemies.filter(enemy => !enemy.dead);
    assert.ok(engine.score > afterFirst.score && engine.coins > afterFirst.coins);
    assert.equal(engine.mutantsKilled, mutantsKilled + 2);
    assert.deepEqual(plain(engine.defeatedBossIds), ids);
    engine.updateSpawns(0.1);
    engine.updateSpawns(0.1);
    assert.equal(completions, 1);
    assert.equal(dom['boss-hud-bar'].hidden, true);
    const queued = plain(engine.pendingCinematics.map(item => item.id));
    assert.deepEqual(queued.slice(2, 4), ids.map(id => `${id}_defeat`));
    assert.equal(queued.includes('act_three_turning'), wave === 25);
    assert.equal(engine.campaignVictory, wave === 30);
  });
}

test('victory is recorded once for the act and leaves the other campaigns alone', () => {
  const dom = { 'victory-title': element(), 'victory-description': element() };
  const { engine, act, storage, GALLERY_ITEMS } = start({ dom });
  engine.completedCampaignIds = new Set(['four_gates', 'ten_thrones']);
  engine.campaignCompletions = 2;
  engine.configureWave(30);
  const { metaCoins } = engine;
  engine.triggerCampaignVictory();
  engine.triggerCampaignVictory();
  assert.deepEqual([...engine.completedCampaignIds], ['four_gates', 'ten_thrones', ACT]);
  assert.equal(engine.campaignCompletions, 3);
  assert.equal(engine.bestWave, 30);
  assert.ok(engine.metaCoins >= metaCoins + act.campaign.completionRewards.metaCoins);
  assert.equal(dom['victory-title'].textContent, act.story.endingTitle);
  assert.equal(dom['victory-description'].textContent, act.story.ending);
  assert.equal(GALLERY_ITEMS.find(item => item.id === 'ten_thrones_conclusion').unlocked, false);

  const reloaded = load({ campaignId: 'four_gates', saved: JSON.parse(storage.get(SAVE_KEY)) });
  reloaded.engine.loadProgress();
  assert.deepEqual([...reloaded.engine.completedCampaignIds], ['four_gates', 'ten_thrones', ACT]);
  assert.equal(reloaded.engine.activeCampaignId, ACT);

  engine.continueEndlessMode();
  assert.equal(engine.wave, 31);
  assert.equal(engine.activeWaveDefinition, null);
});

test('a checkpoint taken mid-act survives a save and resumes on the double Throne wave', () => {
  const { engine, storage, TOWER_TYPES } = start();
  engine.placedTowers = [engine.createPlacedDefense(TOWER_TYPES.missile_pod, 300, 250)];
  engine.configureWave(24);
  engine.citadel.hp = 610;
  engine.coins = 777;
  engine.saveRunCheckpoint();

  const { engine: resumed } = load({ campaignId: 'four_gates', saved: JSON.parse(storage.get(SAVE_KEY)) });
  resumed.loadProgress();
  assert.equal(resumed.savedRunCheckpoint.activeCampaignId, ACT);
  assert.equal(resumed.restoreRunCheckpoint(), true);
  assert.equal(resumed.wave, 25);
  assert.equal(resumed.gameplayPhase, 'preparation');
  assert.equal(bossesOf(resumed.waveSpawnQueue).length, 2);
  assert.deepEqual([resumed.coins, resumed.citadel.hp, resumed.citadel.maxHp], [777, 610, 750]);
  assert.equal(resumed.placedTowers.length, 1);
});

test('saves written before the act load unchanged', () => {
  const saved = {
    version: 5, activeCampaignId: 'ten_thrones', campaignCompletions: 2, bestWave: 20,
    professionalProgression: { completedCampaignIds: ['four_gates', 'ten_thrones', 'inconnue'] }
  };
  const { engine, act } = load({ campaignId: 'four_gates', saved });
  engine.loadProgress();
  assert.deepEqual([...engine.completedCampaignIds], ['four_gates', 'ten_thrones']);
  assert.equal(engine.activeCampaignId, 'ten_thrones');
  assert.equal(engine.bestWave, 20);
  assert.equal(act.isUnlocked(engine), true);
  assert.equal(engine.getCampaignFinalWave(), 20);

  const unnamed = load({ campaignId: ACT, saved: { version: 5 } });
  unnamed.engine.loadProgress();
  assert.equal(unnamed.engine.activeCampaignId, 'four_gates');
});

test('other campaigns and side modes build exactly the queues they had without the act', () => {
  const queues = (without, campaignId, setup = () => {}, options = {}) => {
    const { engine } = load({ campaignId, without });
    setup(engine);
    return plain(Array.from({ length: 24 }, (_, index) => {
      engine.configureWave(index + 1, options);
      return [engine.wave, engine.waveSpawnTarget, engine.waveSpawnQueue, engine.activeWaveDefinition?.name || null];
    }));
  };
  const modes = {
    campagne: [],
    quotidien: [engine => { engine.dailyChallenge = { id: 'daily', waveScriptId: 'siege_15' }; engine.runMode = 'daily'; }],
    infini: [engine => { engine.endlessMode = true; engine.runMode = 'endless'; }],
    chasse: [engine => { engine.activeBossHuntId = 'ossuary'; engine.runMode = 'hunt'; }],
    tour: [undefined, { towerMode: true }]
  };
  for (const campaignId of ['four_gates', 'ten_thrones']) {
    for (const [mode, args] of Object.entries(modes)) {
      assert.deepEqual(queues([], campaignId, ...args), queues([RUNTIME], campaignId, ...args), `${campaignId} ${mode}`);
    }
  }
  // Même lancés depuis l’Acte III, les modes annexes gardent leurs propres vagues.
  for (const mode of ['quotidien', 'infini', 'tour']) {
    queues([], ACT, ...modes[mode]).forEach(([wave, , queue, name], index) => {
      assert.equal(wave, index + 1, mode);
      assert.ok(!queue.some(entry => entry.boss && ['vexara', 'nhalzara', 'astarra', 'noctis'].includes(entry.type)), mode);
      assert.ok(!/Pacte des Vaincues/u.test(name || ''), mode);
    });
  }
});

test('a siege, a boss hunt and the Tower suspend the act and give it back intact', () => {
  const { engine } = start();
  engine.configureWave(25);
  engine.gameplayPhase = 'combat';
  engine.updateSpawns(3);
  const before = plain([engine.wave, engine.waveSpawnQueue, engine.enemiesSpawnedThisWave, engine.coins, engine.citadel.maxHp, engine.runMode]);
  const state = engine.captureGameplayState();
  Object.assign(engine, { runMode: 'reverse_assault', wave: 1, waveSpawnQueue: [], enemies: [] });
  const sieged = engine.spawnEnemy('astarra', 0, { isBoss: true, countForWave: true });
  assert.equal(sieged.maxHp, engine.getBossDefinition('astarra').stats.hp, 'un Trône de siège garde toute sa santé');
  engine.restoreGameplayState(state);
  assert.deepEqual(plain([engine.wave, engine.waveSpawnQueue, engine.enemiesSpawnedThisWave, engine.coins, engine.citadel.maxHp, engine.runMode]), before);

  engine.defeatedBossIds = ['ossuary'];
  assert.equal(engine.startVillainHunt('ossuary'), true);
  assert.equal(engine.wave, 4);
  assert.equal(engine.citadel.maxHp, 500);
  assert.equal(bossesOf(engine.waveSpawnQueue).length, 1);
  engine.restoreGameplayState(engine.campaignStateBeforeBossHunt);
  assert.equal(engine.wave, 25);
  assert.equal(engine.activeCampaignId, ACT);
});

test('the runtime is shipped by the page, the service worker and the syntax check', () => {
  const html = read('index.html');
  const at = name => html.indexOf(`src="${name}"`);
  assert.ok(at(RUNTIME) > at('graphics-runtime.v1.js') && at(RUNTIME) > at('mini-boss-runtime.v1.js'));
  assert.ok(at('pwa.v4.js') > at(RUNTIME));
  assert.match(html, /<option value="abyss_fall" disabled>[^<]*Terminez d’abord Les Dix Trônes/u);
  assert.ok(read('sw.js').includes(`'./${RUNTIME}'`));
  assert.ok(read('package.json').includes(`node --check ${RUNTIME}`));
});
