'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const ACT = 'zenith_judgement';
const SAVE_KEY = 'valkyrie_sweeper_save';
const RUNTIME = 'eclipse-pact-runtime.v1.js';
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
  const globals = vm.runInContext('({ GameEngine, GALLERY_ITEMS, HERO_CLASSES, ENEMY_SPRITE_DATA, EXPANSION, TOWER_TYPES })', context);
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  if (!Object.keys(dom).length) engine.updateHUD = () => {};
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  engine.activeCampaignId = campaignId;
  return { ...globals, engine, window, storage, pact: window.INFERNAL_CITY_ECLIPSE_PACT };
}

const plain = value => JSON.parse(JSON.stringify(value));
const THRONES = ['xyra', 'ossuary', 'nhalzara', 'astarra', 'umbrael', 'pestifera', 'vexara', 'kalix', 'malika', 'noctis'];

function start({ posts = [], legion = 'ash', allied = THRONES, ...options } = {}) {
  const loaded = load(options);
  const { engine } = loaded;
  engine.completedCampaignIds = new Set(['four_gates', 'ten_thrones', 'abyss_fall']);
  engine.alliedThrones = [...allied];
  engine.eclipseCommand = { posts, legion };
  engine.startNewGame({ campaignId: ACT, difficulty: 'standard', layoutId: 'convergence', silent: true });
  engine.isPaused = false;
  engine.prefersReducedMotion = true;
  return loaded;
}

// Une vague ouverte et vide : chaque test y pose ses propres combattantes.
function arena(options) {
  const loaded = start(options);
  const { engine } = loaded;
  engine.launchPreparedWave();
  engine.waveSpawnQueue = [];
  engine.enemies = [];
  engine.triggerLevelUpModal = () => {};
  const put = (type, x, y, extra = {}) => engine.spawnEnemy(type, 0, { x, y, waypointIndex: 1, ...extra });
  const run = (seconds, step = () => engine.updatePlacedTowers(0.05)) => {
    for (let time = 0; time < seconds; time += 0.05) { engine.rebuildEnemySpatialIndex(); step(0.05); }
  };
  return { ...loaded, put, run };
}

test('the Epilogue is waves 31 to 45, with twelve units, three generals and the Architect', () => {
  const { pact, engine, window, ENEMY_SPRITE_DATA } = load();
  const pack = window.INFERNAL_CITY_DLCS.freeExpansions.find(entry => entry.id === 'free_eclipse_pact');
  assert.deepEqual(plain(pack.wavesRange), [31, 45]);
  assert.match(pack.actName, /Épilogue/u);
  assert.match(pack.tagline, /31–45/u);
  assert.deepEqual(plain(pact.waves.map(wave => wave.number)), Array.from({ length: 15 }, (_, index) => 31 + index));
  assert.equal(new Set(pact.waves.map(wave => wave.story)).size, 15);
  assert.deepEqual(plain(pact.waves.filter(wave => wave.bosses.length).map(wave => [wave.number, wave.bosses])), [
    [34, ['general_equerre']], [38, ['general_solstice']], [42, ['general_nadir']], [45, ['architect_zero']]
  ]);
  assert.equal(pact.units.length, 12);
  assert.equal(new Set(pact.units.map(unit => unit.role)).size, 12);
  assert.equal(new Set(pact.units.map(unit => unit.name)).size, 12);
  const used = new Set(pact.waves.flatMap(wave => wave.groups.map(group => group.type)));
  pact.units.forEach(unit => {
    assert.ok(used.has(unit.id), `${unit.id} sert dans une vague`);
    assert.ok(ENEMY_SPRITE_DATA[unit.id], unit.id);
    assert.ok(window.INFERNAL_CITY_ECLIPSE_ART.ids.includes(unit.id), unit.id);
  });
  assert.equal(engine.getBossDefinition('architect_zero').phases.length, 4);
  Object.values(pact.story).filter(scene => scene?.src).forEach(scene => assert.ok(fs.existsSync(path.join(ROOT, scene.src)), scene.src));
});

test('locked until the ten Thrones are rallied, and rallying waits for Act III', () => {
  const option = element({ value: ACT });
  const select = element({ value: ACT, querySelector: query => (query.includes(ACT) ? option : null) });
  const { engine, pact } = load({ dom: { 'campaign-select': select, 'progression-lock-summary': element() }, campaignId: 'four_gates' });
  engine.completedCampaignIds = new Set(['four_gates', 'ten_thrones']);
  engine.syncProgressionBriefing();
  assert.equal(option.disabled, true);
  assert.match(option.textContent, /Acte III/u);
  assert.equal(engine.rallyThrone('xyra'), false);
  assert.equal(engine.rallyThrone('constructor'), false);

  engine.completedCampaignIds.add('abyss_fall');
  THRONES.slice(0, 9).forEach(id => assert.equal(engine.rallyThrone(id), true));
  assert.equal(engine.rallyThrone('xyra'), false, 'une seule fois chacune');
  engine.syncProgressionBriefing();
  assert.equal(option.disabled, true);
  assert.match(option.textContent, /9\/10/u);
  select.value = ACT;
  engine.beginNewCampaign();
  assert.equal(engine.activeCampaignId, 'four_gates', 'un choix forcé retombe sur la campagne de base');

  engine.rallyThrone('noctis');
  assert.equal(pact.isUnlocked(engine), true);
  assert.equal(option.disabled, false);
});

test('alliances and posts survive a save; damaged data is dropped, old saves stay valid', () => {
  const first = start({ posts: [{ id: 'kalix', sector: 1 }, { id: 'astarra', sector: 3 }], legion: 'void' });
  first.engine.saveProgress();
  const again = load({ saved: JSON.parse(first.storage.get(SAVE_KEY)) });
  again.engine.loadProgress();
  assert.deepEqual(plain(again.engine.alliedThrones), THRONES);
  assert.deepEqual(plain(again.engine.eclipseCommand), { posts: [{ id: 'kalix', sector: 1 }, { id: 'astarra', sector: 3 }], legion: 'void' });

  for (const [recruitedBosses, eclipseCommand, posts] of [
    [undefined, undefined, []],
    ['xyra', 'cassée', []],
    [['xyra', 7, '__proto__', 'inconnue'], { posts: [null, { id: 'xyra', sector: 99 }, { id: 'xyra' }, { id: 'noctis', sector: 1 }], legion: 'toString' }, [{ id: 'xyra', sector: 3 }]]
  ]) {
    const { engine } = load({ campaignId: 'four_gates', saved: { version: 5, bestWave: 12, recruitedBosses, eclipseCommand } });
    engine.loadProgress();
    assert.equal(engine.bestWave, 12);
    assert.deepEqual(plain(engine.eclipseCommand), { posts, legion: 'bioforge' });
  }
});

test('a new run opens on wave 31 with the announced loadout, and a checkpoint resumes it', () => {
  const { engine, storage, pact, TOWER_TYPES } = start({ posts: [{ id: 'xyra', sector: 0 }] });
  assert.equal(engine.wave, 31);
  assert.equal(engine.gameplayPhase, 'preparation');
  assert.equal(engine.coins, pact.loadout.coins + pact.loadout.fourFrontsCoins);
  assert.equal(engine.level, pact.loadout.level);
  assert.equal(engine.citadel.hp, engine.citadel.maxHp);
  assert.ok(pact.campaign.description.includes(String(pact.loadout.coins)));
  assert.equal(engine.eclipseRun.sovereigns.length, 1);

  engine.placedTowers = [engine.createPlacedDefense(TOWER_TYPES.missile_pod, 300, 250)];
  engine.configureWave(37);
  engine.citadel.hp = 321;
  engine.coins = 777;
  engine.saveRunCheckpoint();
  const { engine: resumed } = load({ campaignId: 'four_gates', saved: JSON.parse(storage.get(SAVE_KEY)) });
  resumed.loadProgress();
  assert.equal(resumed.restoreRunCheckpoint(), true);
  assert.equal(resumed.activeCampaignId, ACT);
  assert.equal(resumed.wave, 38);
  assert.deepEqual([resumed.coins, resumed.citadel.hp, resumed.citadel.maxHp, resumed.placedTowers.length], [777, 321, engine.citadel.maxHp, 1]);
  assert.equal(resumed.waveSpawnQueue.filter(entry => entry.boss).length, 1);
  resumed.updatePlacedTowers(0.05);
  assert.deepEqual(plain(resumed.eclipseRun.sovereigns.map(queen => queen.id)), ['xyra']);
});

test('every wave schedules its counted, ordered queue on each map', () => {
  const { engine, pact, EXPANSION } = start();
  for (const layoutId of Object.keys(EXPANSION.worldLayouts)) {
    engine.applyWorldLayout(layoutId, { force: true, repositionUnits: false });
    pact.waves.forEach(wave => {
      engine.configureWave(wave.number);
      const queue = engine.waveSpawnQueue;
      assert.equal(engine.waveSpawnTarget, queue.length);
      wave.groups.forEach(group => assert.ok(queue.some(entry => entry.type === group.type)));
      assert.deepEqual(plain(queue.filter(entry => entry.boss).map(entry => entry.type)), plain(wave.bosses));
      const times = plain(queue.map(entry => entry.atMs));
      assert.deepEqual(times, times.slice().sort((left, right) => left - right));
      assert.ok(queue.every(entry => entry.routeIndex < engine.spawnRoutes.length));
      const text = engine.describeProfessionalWave(wave.number);
      assert.ok(text.includes(wave.name));
      pact.units.filter(unit => wave.groups.some(group => group.type === unit.id)).forEach(unit => assert.equal(text.split(unit.name).length, 2, `${unit.name} une seule fois`));
    });
  }
});

test('the twelve Zenith roles each do what they announce', () => {
  const at = (setup, options) => { const scene = arena(options); return setup(scene) ?? true; };
  const hit = (engine, enemy, amount) => { const before = enemy.hp; engine.damageEnemy(enemy, amount); return before - enemy.hp; };
  const step = engine => () => engine.updateEnemies(0.05);
  const checks = {
    link: () => at(({ engine, put }) => {
      const alone = hit(engine, put('zenith_drone', 900, 300), 20);
      const trio = [put('zenith_drone', 300, 300), put('zenith_drone', 320, 300), put('zenith_drone', 340, 300)];
      assert.ok(hit(engine, trio[0], 20) < alone);
    }),
    charge: () => at(({ engine, put, run }) => {
      const lancer = put('zenith_lancer', 600, 40);
      let windup = false; let dash = false;
      run(6, () => { engine.updateEnemies(0.05); windup ||= lancer.eclipseCast.windup > 0; dash ||= lancer.eclipseCast.active > 0; });
      assert.ok(windup && dash);
    }),
    guard: () => at(({ engine, put }) => {
      const wall = put('zenith_bastion', 300, 300);
      const ward = put('zenith_lancer', 320, 300);
      const before = wall.hp;
      const taken = hit(engine, ward, 40);
      assert.ok(before > wall.hp);
      assert.ok(taken < hit(engine, put('zenith_lancer', 900, 600), 40));
    }),
    heal: () => at(({ engine, put, run }) => {
      put('zenith_weaver', 600, 60);
      const hurt = put('zenith_bastion', 620, 60);
      hurt.hp = hurt.maxHp * 0.4;
      run(6, step(engine));
      assert.ok(hurt.hp > hurt.maxHp * 0.4);
    }),
    silence: () => at(({ engine, put, run, TOWER_TYPES }) => {
      engine.placedTowers = [engine.createPlacedDefense(TOWER_TYPES.cryo_cannon, 600, 150)];
      put('zenith_eraser', 600, 40);
      let off = 0;
      run(6, () => { engine.updateEnemies(0.05); engine.updatePlacedTowers(0.05); off = Math.max(off, engine.placedTowers[0]?.disabledTimer || 0); });
      assert.ok(off > 0);
    }),
    split: () => at(({ engine, put }) => {
      engine.killEnemy(put('zenith_fractal', 300, 300));
      assert.equal(engine.enemies.filter(enemy => enemy.type === 'zenith_drone' && !enemy.dead).length, 3);
    }),
    phase: () => at(({ engine, put, run }) => {
      const pilgrim = put('zenith_phaser', 600, -200);
      let hidden = false;
      run(6, () => { engine.updateEnemies(0.05); hidden ||= pilgrim.stealthTimer > 0; });
      assert.ok(hidden);
    }),
    siege: () => at(({ engine, put, run }) => {
      const mortar = put('zenith_mortar', 600, 120);
      let shells = 0;
      run(8, () => { engine.updateEnemies(0.05); shells = Math.max(shells, engine.eclipseRun.strikes.length); });
      assert.ok(shells > 0 && !mortar.dead);
    }),
    fury: () => at(({ engine, put, run }) => {
      const travel = ratio => { const vigil = put('zenith_vigil', 600, 40); vigil.hp *= ratio; const { y } = vigil; run(0.5, step(engine)); return vigil.y - y; };
      assert.ok(travel(0.3) > travel(1) * 1.4);
    }),
    haste: () => at(({ engine, put, run }) => {
      const drone = put('zenith_drone', 600, 40);
      run(0.5, step(engine));
      const slow = drone.y - 40;
      put('zenith_anchor', 600, 60);
      const { y } = drone;
      run(0.5, step(engine));
      assert.ok(drone.y - y > slow * 1.2);
    }),
    bomb: () => at(({ engine, put, run }) => {
      const near = put('zenith_bastion', 330, 300);
      const full = near.hp;
      engine.killEnemy(put('zenith_charge', 300, 300));
      assert.equal(near.hp, full, 'la charge prévient avant d’éclater');
      run(3);
      assert.ok(near.hp < full);
    }),
    mirror: () => at(({ engine, put }) => {
      const glass = put('zenith_mirror', 600, 120);
      glass.eclipseCast.active = 2;
      assert.ok(hit(engine, glass, 100) < 40);
      assert.ok(glass.eclipseCast.stock > 0);
      glass.stunTimer = 1;
      engine.updateEnemies(0.05);
      assert.equal(glass.eclipseCast.active, 0, 'un étourdissement brise la glace');
    })
  };
  const { pact } = load();
  pact.units.forEach(unit => { assert.ok(checks[unit.role], unit.role); checks[unit.role](); });
});

test('a stun tower cannot freeze the Zenith for ever', () => {
  const { engine, put } = arena();
  const drone = put('zenith_drone', 600, 40);
  assert.ok(engine.applyEnemyStun(drone, 1) > 0);
  assert.equal(engine.applyEnemyStun(drone, 1), 0);
});

test('each general casts her own signature; the Architect opens four distinct phases', () => {
  const { engine, put, run, pact, TOWER_TYPES } = arena();
  const cast = {};
  const watch = (lord, seconds) => {
    let seen = false;
    run(seconds, () => {
      lord.stunTimer = 0;
      engine.updateEnemies(0.05);
      seen ||= lord.eclipseBoss.windup > 0 || Boolean(lord.eclipseBoss.reset) || engine.eclipseRun.strikes.length > 0;
    });
    return seen;
  };
  engine.damageCitadel = () => {};
  engine.placedTowers = [[500, 160], [720, 160], [800, 420]].map(([x, y]) => engine.createPlacedDefense(TOWER_TYPES.missile_pod, x, y));
  for (const id of ['general_equerre', 'general_solstice', 'general_nadir']) {
    const lord = put(id, 600, 110, { isBoss: true });
    engine.eclipseRun.fallen = [{ type: 'zenith_drone', routeIndex: 0, waypointIndex: 1, x: 500, y: 100 }];
    cast[id] = pact.bosses.find(boss => boss.id === id).phases.map(phase => phase.cast.kind);
    assert.ok(watch(lord, 14), id);
    engine.enemies = [];
    engine.eclipseRun.strikes = [];
  }
  assert.equal(new Set(Object.values(cast).map(kinds => kinds[0])).size, 3);

  const architect = put('architect_zero', 600, 110, { isBoss: true });
  const { phases } = engine.getBossDefinition('architect_zero');
  assert.equal(new Set(phases.map(phase => phase.cast.kind)).size, 4);
  const reached = [1];
  for (const ratio of [0.7, 0.45, 0.2]) {
    architect.hp = architect.maxHp * ratio;
    engine.updateBossPhase(architect);
    reached.push(architect.bossPhase);
  }
  assert.deepEqual(reached, [1, 2, 3, 4]);
});

test('breaking the Architect’s countdown staggers it; letting it end hurts the Citadel', () => {
  const countdown = broken => {
    const { engine, put, run } = arena();
    const architect = put('architect_zero', 600, 110, { isBoss: true });
    architect.bossPhase = 4;
    architect.hp = architect.maxHp * 0.2;
    architect.eclipseBoss.cooldown = 0;
    engine.updateEnemies(0.05);
    assert.ok(architect.eclipseBoss.reset);
    if (broken) architect.hp = architect.eclipseBoss.reset.goal - 1;
    const before = engine.citadel.hp;
    run(broken ? 0.1 : 10, () => { architect.x = 600; architect.y = 110; engine.invincibleTimer = 0; engine.updateEnemies(0.05); });
    return { lost: before - engine.citadel.hp, stunned: architect.stunTimer > 0 };
  };
  const broken = countdown(true);
  assert.equal(broken.lost, 0);
  assert.equal(broken.stunned, true);
  assert.ok(countdown(false).lost > 0);
});

test('the ten sovereigns hold a bastion, and each attacks in her own way', () => {
  const traces = THRONES.map(id => {
    const { engine, put, run } = arena({ posts: [{ id, sector: 0 }] });
    const [queen] = engine.eclipseRun.sovereigns;
    assert.equal(queen.id, id);
    assert.equal(engine.validateDefensePlacement(queen.x, queen.y).ok, false, 'le bastion est occupé');
    const foes = [0, 1, 2, 3].map(index => put('zenith_vigil', queen.x + 40 + (index * 30), queen.y - 80));
    foes[3].hp = foes[3].maxHp * 0.2;
    const from = foes.map(foe => [foe.x, foe.y]);
    const health = foes.map(foe => foe.hp);
    run(1.4);
    return [
      foes.map((foe, index) => (foe.hp < health[index] ? 1 : 0)).join(''), foes.filter(foe => foe.stunTimer > 0).length,
      foes.filter(foe => foe.markedTimer > 0).length, foes.filter(foe => foe.eclipsePoison).length,
      foes.some((foe, index) => foe.x !== from[index][0] || foe.y !== from[index][1]),
      engine.hazards.length, engine.decoys.length, engine.eclipseRun.squads.length, engine.eclipseRun.strikes.length, foes.filter(foe => foe.dead).length
    ].join('|');
  });
  assert.equal(new Set(traces).size, 10, traces.join('\n'));
});

test('sovereigns only watch over the Epilogue', () => {
  const { engine } = load({ campaignId: 'four_gates' });
  Object.assign(engine, { alliedThrones: [...THRONES], eclipseCommand: { posts: [{ id: 'xyra', sector: 0 }], legion: 'ash' } });
  engine.startNewGame({ campaignId: 'four_gates', difficulty: 'standard', layoutId: 'convergence', silent: true });
  engine.updatePlacedTowers(0.05);
  assert.ok(!engine.eclipseRun?.sovereigns.length);
  assert.equal(engine.callLegionReinforcement(), false);
});

test('each legion answers the call once, then recharges', () => {
  const { pact } = load();
  assert.equal(pact.legions.length, 10);
  assert.equal(new Set(pact.legions.map(legion => legion.trait)).size, 10);
  pact.legions.forEach(({ id, count }) => {
    const { engine, put, run } = arena({ legion: id });
    assert.equal(engine.callLegionReinforcement(), false, 'la première charge se gagne');
    run(pact.call.first + 0.2);
    const foe = put('zenith_bastion', 600, 210);
    const before = foe.hp;
    assert.equal(engine.callLegionReinforcement(), true, id);
    assert.equal(engine.eclipseRun.squads.length, count);
    assert.equal(engine.callLegionReinforcement(), false);
    run(6);
    assert.ok(foe.hp < before, `${id} combat`);
    run(pact.call.life);
    assert.equal(engine.eclipseRun.squads.length, 0, 'les renforts repartent');
    assert.ok(engine.eclipseRun.cooldown > 0);
    run(pact.call.cooldown);
    assert.equal(engine.eclipseRun.cooldown, 0);
  });
});

test('the four duo ultimates have four different effects, and need their ally', () => {
  const play = (duoId, allied = THRONES) => {
    const { engine, put, run, TOWER_TYPES } = arena({ allied });
    engine.placedTowers = [engine.createPlacedDefense(TOWER_TYPES.barrier_aegis || TOWER_TYPES.cryo_cannon, 300, 200)];
    engine.citadel.hp = 200;
    engine.abilityCooldownTimer = 9;
    engine.activeDuoComboId = duoId;
    const foe = put('zenith_bastion', 600, engine.citadel.y - engine.citadel.radius - 60);
    put('zenith_bastion', 700, foe.y);
    const from = foe.x;
    engine.frenzyMeter = engine.maxFrenzyMeter;
    engine.triggerOverdrive();
    const instant = [engine.placedTowers[0].ultimateInvulnerableTimer > 0, engine.freezeTimer > 0, engine.abilityCooldownTimer < 1, engine.eclipseRun?.squads.length || 0];
    const hp = engine.citadel.hp;
    const { freezeTimer } = engine;
    engine.freezeTimer = 0;
    run(1.2);
    return { duo: engine.eclipseRun?.duo?.id || null, trace: [...instant, engine.citadel.hp > hp, Math.abs(foe.x - from) > 5].join('|'), freezeTimer };
  };
  const { pact } = load();
  const ids = Object.keys(pact.duos);
  assert.equal(ids.length, 4);
  const results = ids.map(id => play(id));
  results.forEach((result, index) => assert.equal(result.duo, ids[index]));
  assert.equal(new Set(results.map(result => result.trace)).size, 4, results.map(result => result.trace).join('\n'));
  ids.forEach(id => assert.equal(play(id, []).duo, null, 'sans alliance, pas de duo'));
});

test('victory pays once, records the Epilogue and opens the endless mode at 46', () => {
  const dom = { 'victory-title': element(), 'victory-description': element() };
  const { engine, pact, storage } = start({ dom });
  engine.configureWave(45);
  const { metaCoins } = engine;
  engine.triggerCampaignVictory();
  engine.triggerCampaignVictory();
  assert.equal(engine.completedCampaignIds.has(ACT), true);
  assert.equal(dom['victory-title'].textContent, pact.story.endingTitle);
  assert.equal(dom['victory-description'].textContent, pact.story.ending);
  assert.ok(engine.metaCoins >= metaCoins + pact.campaign.completionRewards.metaCoins);
  assert.ok(engine.metaCoins < metaCoins + (2 * pact.campaign.completionRewards.metaCoins) + 2000);
  const reloaded = load({ saved: JSON.parse(storage.get(SAVE_KEY)) });
  reloaded.engine.loadProgress();
  assert.equal(reloaded.engine.completedCampaignIds.has(ACT), true);
  engine.continueEndlessMode();
  assert.equal(engine.wave, 46);
});

test('victory, and only victory, opens the Aftermath chapters of the rallied Thrones', () => {
  const { engine, HERO_CLASSES, window } = start();
  const { chapters } = window.INFERNAL_VN_AFTERMATH;
  const locks = () => chapters.map(({ id, hero }) => {
    const chapter = engine.getVnExpansionChapter(hero, id) && { ...window.INFERNAL_VN_SCENES.heroines[hero].chapters.find(entry => entry.id === id) };
    return engine.getVnChapterLockReason(HERO_CLASSES[hero], chapter);
  });
  Object.values(HERO_CLASSES).forEach(hero => { hero.unlocked = true; if (hero.isAlly || 'allied' in hero) hero.allied = true; });
  assert.ok(locks().every(reason => /Le Jugement du Zénith/u.test(reason)));
  engine.configureWave(45);
  engine.triggerCampaignVictory();
  assert.equal(locks().filter(Boolean).join(), '');
});

test('the Citadel can fall: the run ends without completing the Epilogue', () => {
  const { engine } = arena();
  let defeats = 0;
  engine.triggerGameOver = () => { defeats++; };
  engine.damageCitadel(engine.citadel.hp + 1);
  engine.update(0.03);
  assert.equal(defeats, 1);
  assert.equal(engine.completedCampaignIds.has(ACT), false);
});

test('other campaigns and side modes build exactly the queues they had without the Epilogue', () => {
  const queues = (without, campaignId, setup = () => {}, options = {}) => {
    const { engine } = load({ campaignId, without });
    setup(engine);
    return plain(Array.from({ length: 34 }, (_, index) => {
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
  for (const campaignId of ['four_gates', 'ten_thrones', 'abyss_fall']) {
    for (const [mode, args] of Object.entries(modes)) {
      assert.deepEqual(queues([], campaignId, ...args), queues([RUNTIME], campaignId, ...args), `${campaignId} ${mode}`);
    }
  }
});

test('a siege or a Tower run suspends the Epilogue and gives it back intact', () => {
  const { engine, run } = arena({ posts: [{ id: 'xyra', sector: 0 }] });
  run(2);
  const saved = engine.eclipseRun;
  const state = engine.captureGameplayState();
  Object.assign(engine, { runMode: 'reverse_assault', eclipseRun: null });
  engine.updatePlacedTowers(0.05);
  assert.equal(engine.eclipseRun, null, 'ni souveraine ni renfort pendant un siège');
  engine.restoreGameplayState(state);
  assert.equal(engine.eclipseRun, saved);
});

test('page, service worker and check script all know the new files', () => {
  for (const name of ['eclipse-pact-art.v1.js', RUNTIME, 'eclipse-pact.v1.css']) {
    assert.ok(read('index.html').includes(name), name);
    assert.ok(read('sw.js').includes(name), name);
    if (name.endsWith('.js')) assert.ok(JSON.parse(read('package.json')).scripts.check.includes(name), name);
  }
});
