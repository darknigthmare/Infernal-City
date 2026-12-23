'use strict';

// Opérations Mémoires, Journal de Guerre, météo, mutateurs du ciel, Apex et Ruée des Trônes sur le vrai moteur.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SAVE_KEY = 'valkyrie_sweeper_save';
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));
const plain = value => JSON.parse(JSON.stringify(value));
const close = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1e-6, `${message || ''} ${actual} ≠ ${expected}`);

function load(saved = null) {
  const storage = new Map(saved ? [[SAVE_KEY, typeof saved === 'string' ? saved : JSON.stringify(saved)]] : []);
  const nodes = {};
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById: id => nodes[id] || null,
    querySelector: () => null, querySelectorAll: () => []
  };
  const context = vm.createContext({
    window, document, audio: new Proxy({}, { get: () => () => {} }), console: { ...console, warn() {}, error() {} }, navigator: {},
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, TOWER_TYPES, HERO_CLASSES, EXPANSION })', context);
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  engine.prefersReducedMotion = true;
  engine.triggerLevelUpModal = () => { engine.pendingLevelChoices = 0; };
  engine.loadProgress();
  engine.startNewGame({ campaignId: 'four_gates', difficulty: 'standard', layoutId: 'convergence', silent: true });
  engine.isPaused = false;
  return {
    ...globals, engine, nodes, saved: () => JSON.parse(storage.get(SAVE_KEY)),
    ops: window.INFERNAL_CITY_MEMORY_OPS, horizon: window.INFERNAL_CITY_HORIZON, journal: window.INFERNAL_CITY_WAR_JOURNAL,
    packs: window.INFERNAL_CITY_DLCS, mutators: window.INFERNAL_CITY_CAMPAIGN_CONTENT.infinitumMutators
  };
}

function play(engine) {
  engine.sortie.phase = 'running';
  engine.isPaused = false;
}
function winWave(engine) {
  if (!engine.waveActive) engine.gameplayPhase === 'preparation' ? engine.launchPreparedWave() : engine.advanceWave();
  engine.enemies = [];
  engine.waveSpawnQueue = [];
  engine.sortie.pending = engine.sortie.pending && [];
  engine.sortie.trucks = engine.sortie.trucks && [];
  engine.enemiesSpawnedThisWave = engine.waveSpawnTarget;
  engine.completeWave();
}
const stage = (engine, mutator, wave = 10) => {
  engine.placedTowers = [];
  engine.enemies = [];
  engine.towerMutators = [];
  engine.activeRunMutators = mutator ? [mutator] : [];
  engine.wave = wave;
};
const place = (loaded, id, x, y) => {
  const tower = loaded.engine.createPlacedDefense(loaded.TOWER_TYPES[id], x, y);
  loaded.engine.placedTowers.push(tower);
  return tower;
};

test('les cinq mémoires annoncées ont deux vagues, des unités connues et une date antérieure au siège', () => {
  const { ops, packs, EXPANSION, TOWER_TYPES } = load();
  const announced = packs.freeExpansions.find(pack => pack.operations).operations;
  assert.deepEqual(plain(ops.operations.map(entry => entry.id)), plain(announced.map(entry => entry.id)));
  let previous = -Infinity;
  ops.operations.forEach(operation => {
    assert.equal(operation.waves.length, 2, operation.id);
    assert.match(operation.date, /^J-\d+$/u);
    const day = Number(operation.date.slice(1));
    assert.ok(day < 0 && day > previous, `${operation.id} suit la chronologie`);
    previous = day;
    operation.waves.flat().forEach(([type]) => assert.ok(type === 'leviathan' || EXPANSION.enemyDefinitions[type], type));
    operation.towers.forEach(id => assert.ok(TOWER_TYPES[id], id));
  });
  assert.equal(new Set(ops.operations.map(entry => entry.rule)).size, 5, 'cinq règles différentes');
  assert.equal(ops.operations.filter(entry => entry.dome === false).length, 3, 'pas de dôme avant son éveil');
});

test('déblocage en chaîne, prime unique, exploit et sauvegarde', () => {
  const { engine, saved } = load();
  assert.equal(engine.startMemoryOperation('op_convoy_haven'), false);
  assert.equal(engine.startMemoryOperation('op_outer_fall', { heroId: 'freyja' }), false, 'seules les Valkyries d’origine');
  const before = engine.metaCoins;
  for (const expected of [20, 0]) {
    assert.equal(engine.startMemoryOperation('op_outer_fall'), true);
    play(engine);
    winWave(engine);
    assert.equal(engine.sortie.phase, 'running');
    winWave(engine);
    assert.equal(engine.sortie.phase, 'won');
    assert.equal(engine.sortie.reward, expected);
    engine.endSortie();
  }
  assert.equal(engine.metaCoins, before + 20);
  assert.deepEqual(saved().memoryOps, { done: ['op_outer_fall'], feats: ['op_outer_fall'] });
  assert.equal(engine.startMemoryOperation('op_convoy_haven'), true);
  const reloaded = load(saved()).engine;
  assert.deepEqual(plain(reloaded.memoryOps), saved().memoryOps);
});

test('une sortie rend la campagne intacte et n’écrit jamais son propre champ de bataille', () => {
  const { engine } = load();
  engine.coins = 777;
  engine.citadel.hp = 321;
  const save = () => {
    const data = plain(engine.createCampaignSaveData());
    delete data.professionalProgression.saveRevision;
    return data;
  };
  const probe = () => plain({ save: save(), live: [engine.coins, engine.wave, engine.citadel.hp, engine.citadel.maxHp, engine.selectedLayoutId, engine.runMode, engine.selectedHero.id, engine.waveActive, engine.gameplayPhase, engine.placedTowers.length, engine.weapons] });
  const before = probe();
  engine.startMemoryOperation('op_outer_fall', { heroId: 'rin' });
  assert.deepEqual(save(), before.save);
  play(engine);
  engine.launchPreparedWave();
  for (let index = 0; index < 300; index++) engine.update(1 / 30);
  assert.ok(engine.enemies.length > 0);
  engine.triggerGameOver();
  assert.equal(engine.sortie.phase, 'lost');
  engine.endSortie();
  assert.deepEqual(probe().live, before.live);
});

test('chaque mémoire applique réellement sa règle', () => {
  const loaded = load();
  const { engine, ops } = loaded;
  engine.memoryOps = ops.clean({ done: ops.operations.map(entry => entry.id) });

  engine.startMemoryOperation('op_outer_fall');
  assert.deepEqual(plain(engine.getUnlockedTowerIds()), ['vulcan_turret', 'flame_trap', 'landmine', 'sawblade_turret']);

  engine.startMemoryOperation('op_convoy_haven');
  play(engine);
  engine.launchPreparedWave();
  engine.waveSpawnQueue = engine.waveSpawnQueue.map(entry => ({ ...entry, atMs: 1e9 }));
  engine.enemies = [];
  engine.update(0.05);
  assert.equal(engine.sortie.trucks.length, 1);
  const hp = engine.citadel.hp;
  engine.damageCitadel(10);
  close(hp - engine.citadel.hp, 15, 'sans dôme, +50 %');
  engine.sortie.lost = 2;
  engine.sortie.trucks[0].hp = 0;
  engine.update(0.05);
  assert.equal(engine.sortie.phase, 'lost', 'trois transports perdus');

  engine.startMemoryOperation('op_relay_zero');
  const target = () => ({ x: 0, y: 0, hp: 1e6, maxHp: 1e6, radius: 10, traits: [], type: 'swarmer' });
  const plainHit = target();
  engine.damageEnemyFromDefense({ type: 'plasma' }, plainHit, 100);
  close(1e6 - plainHit.hp, 80, 'tir isolé');
  const combo = { ...target(), slowTimer: 2 };
  engine.damageEnemyFromDefense({ type: 'plasma' }, combo, 100);
  close(1e6 - combo.hp, 270, 'choc thermique doublé');
  assert.equal(engine.sortie.combos, 1);

  engine.startMemoryOperation('op_aegis_birth');
  play(engine);
  engine.wave = 2;
  engine.waveActive = true;
  Object.assign(engine.sortie.dome, { on: true, hp: 30, timer: 99 });
  const tower = place(loaded, 'vulcan_turret', engine.citadel.x + engine.citadel.radius + 60, engine.citadel.y);
  const full = engine.citadel.hp;
  engine.damageCitadel(50);
  assert.equal(engine.citadel.hp, full - 20, 'le dôme encaisse 30');
  assert.equal(engine.sortie.domeBroken, true);
  assert.ok(tower.disabledTimer > 0, 'retour de charge');

  engine.startMemoryOperation('op_first_leviathan');
  play(engine);
  engine.wave = 2;
  engine.waveActive = true;
  engine.enemies = [];
  const leviathan = engine.spawnEnemy('leviathan', 2, { countForWave: false });
  const battery = { x: leviathan.x + 40, y: leviathan.y, type: 'bullet', baseRange: 275 };
  const far = engine.spawnEnemy('swarmer', 0, { x: leviathan.x - 160, y: leviathan.y, countForWave: false });
  leviathan.stealthTimer = 99;
  assert.equal(engine.findTarget(battery.x, battery.y, 275, battery), far);
  engine.sortie.shade = 3;
  assert.equal(engine.findTarget(battery.x, battery.y, 275, battery), null, 'portée réduite dans l’ombre');
  leviathan.hp = leviathan.maxHp * 0.4;
  engine.update(0.03);
  assert.equal(engine.sortie.repelled, true, 'il recule, il ne meurt pas');
});

test('le Journal contient 24 archives de 80 à 140 mots, toutes ouvrables par leur objectif', () => {
  const loaded = load();
  const { engine, journal } = loaded;
  assert.equal(journal.entries.length, loaded.packs.freeExpansions.find(pack => pack.codexEntriesCount).codexEntriesCount);
  assert.equal(new Set(journal.entries.map(entry => entry.id)).size, 24);
  journal.entries.forEach(entry => {
    const words = entry.text.split(/\s+/u).filter(word => /[\p{L}\d]/u.test(word)).length;
    assert.ok(words >= 80 && words <= 140, `${entry.id} : ${words} mots`);
    assert.ok(entry.objective.length > 10);
    assert.ok(entry.value(engine) < entry.goal, `${entry.id} est scellée au départ`);
  });
  engine.memoryOps = loaded.ops.clean({ done: loaded.ops.operations.map(entry => entry.id), feats: loaded.ops.operations.map(entry => entry.id) });
  Object.keys(journal.counters).forEach(id => engine.recordWarJournal(id, 999));
  Object.assign(engine, { bestWave: 15, towerFloor: 11, bossRush: { bestRound: 5 } });
  loaded.HERO_CLASSES.vespera.allied = true;
  loaded.HERO_CLASSES.carmilla.allied = true;
  engine.syncWarJournal(true);
  assert.equal(engine.warJournal.unlocked.length, 24);
  engine.saveProgress();
  assert.equal(loaded.saved().warJournal.unlocked.length, 24);
});

test('chaque tour thermique réelle déclenche ses combos, même en mouvements réduits', () => {
  const loaded = load();
  const { engine, TOWER_TYPES } = loaded;
  const thermal = Object.values(TOWER_TYPES).filter(tower => ['plasma', 'fire', 'drone'].includes(tower.type)).map(tower => tower.id);
  assert.deepEqual(thermal.sort(), ['flame_trap', 'laser_drone', 'plasma_mortar']);
  stage(engine);
  const dealt = (id, status) => {
    const enemy = { x: 0, y: 0, hp: 1e6, maxHp: 1e6, radius: 9, traits: [], type: 'swarmer', ...status };
    engine.damageEnemyFromDefense(engine.createPlacedDefense(TOWER_TYPES[id], 300, 300), enemy, 100);
    return { enemy, amount: 1e6 - enemy.hp };
  };
  thermal.forEach(id => {
    close(dealt(id, { slowTimer: 2 }).amount / dealt(id, {}).amount, 1.35, id);
    const corroded = dealt('bio_siphon', {}).enemy;
    const before = corroded.hp;
    engine.damageEnemyFromDefense(engine.createPlacedDefense(TOWER_TYPES[id], 300, 300), corroded, 100);
    assert.equal(corroded.lastSynergyId, 'embrasement_toxique', id);
    assert.ok(corroded.hp < before);
  });
  assert.equal(engine.prefersReducedMotion, true);
  const reacted = dealt('plasma_mortar', { slowTimer: 99 }).enemy;
  Object.assign(engine, { waveActive: true, waveSpawnQueue: [{ type: 'swarmer', routeIndex: 0, atMs: 1e9 }] });
  engine.update(1.5);
  reacted.lastSynergyId = null;
  engine.damageEnemyFromDefense(engine.createPlacedDefense(TOWER_TYPES.plasma_mortar, 300, 300), reacted, 100);
  assert.equal(reacted.lastSynergyId, 'choc_thermique', 'le délai entre deux combos s’écoule');
});

test('les mutateurs lourds et spécialistes touchent les rangs de légion', () => {
  const { engine, EXPANSION } = load();
  const spawned = (type, modifiers) => {
    stage(engine, modifiers && { id: 'essai', name: 'essai', modifiers });
    return engine.spawnEnemy(type, 0);
  };
  ['bioforge_carapace', 'infernal_gehenna_guard', 'brute'].forEach(type => {
    close(spawned(type, { heavyHpMultiplier: 1.55 }).maxHp / spawned(type).maxHp, 1.55, type);
    const enemy = spawned(type, { heavyDirectDamageMultiplier: 0.5 });
    const reference = spawned(type);
    Object.assign(enemy, { hp: 1e6, shield: 0, legionBaseArmor: 0 });
    Object.assign(reference, { hp: 1e6, shield: 0, legionBaseArmor: 0 });
    stage(engine); engine.damageEnemy(reference, 100);
    stage(engine, { id: 'essai', modifiers: { heavyDirectDamageMultiplier: 0.5 } }); engine.damageEnemy(enemy, 100);
    close((1e6 - enemy.hp) / (1e6 - reference.hp), 0.5, type);
  });
  ['bioforge_broodmother', 'bioforge_carapace', 'air_void_manta'].forEach(type => {
    close(spawned(type, { specialistHpMultiplier: 1.2 }).maxHp / spawned(type).maxHp, 1.2, type);
  });
  close(spawned('bioforge_scarab', { heavyHpMultiplier: 1.55, specialistHpMultiplier: 1.2 }).maxHp, spawned('bioforge_scarab').maxHp, 'les simples troupes restent intactes');
  stage(engine, { id: 'essai', modifiers: { heavyCountMultiplier: 1.4 } });
  assert.ok(EXPANSION.enemyDefinitions.bioforge_carapace);
  assert.equal(engine.getAdjustedWaveGroupCount({ type: 'bioforge_carapace', count: 10 }), 14);
});

test('les compteurs du Journal suivent les combos et les victimes, pas l’Assaut Inversé', () => {
  const { engine } = load();
  stage(engine);
  const enemy = engine.spawnEnemy('flying', 0);
  engine.damageEnemyFromDefense({ type: 'fire' }, { x: 0, y: 0, hp: 1e6, maxHp: 1e6, radius: 9, slowTimer: 2, traits: [] }, 10);
  assert.equal(engine.warJournal.stats.choc_thermique, 1, 'le Piège Inferno déclenche le Choc Thermique');
  engine.killEnemy(enemy);
  engine.killEnemy(enemy);
  assert.equal(engine.warJournal.stats.flying, 1);
  engine.reverseAssault = {};
  engine.recordWarJournal('flying');
  assert.equal(engine.warJournal.stats.flying, 1);
});

test('une sauvegarde absente ou corrompue ne casse aucun nouveau champ', () => {
  const broken = { version: 8, memoryOps: 'x', warJournal: { unlocked: 7, stats: { flying: -4, choc_thermique: 'NaN' } }, bossRush: [], serviceOutfits: { a: 1 } };
  const { engine } = load(broken);
  assert.deepEqual(plain(engine.memoryOps), { done: [], feats: [] });
  assert.equal(engine.warJournal.stats.flying, 0);
  assert.deepEqual(plain(engine.bossRush), { bestRound: 0, bestKills: 0 });
  assert.deepEqual(plain(engine.serviceOutfits), []);
  assert.doesNotThrow(() => load('{'));
});

test('la météo suit la bible, sauf pendant le défi quotidien', () => {
  const loaded = load();
  const { engine, nodes } = loaded;
  stage(engine, null, 6); // tempête ionique
  assert.equal(engine.getActiveTacticalWeather(), 'ion_storm');
  close(engine.getWeatherAbilityRecharge(), 1.2);
  const enemy = engine.spawnEnemy('swarmer', 0, { x: 440, y: 0 });
  assert.equal(engine.findTarget(0, 0, 460, { type: 'drone', baseRange: 460 }), null, 'longue portée −10 %');
  assert.equal(engine.findTarget(0, 0, 460, { type: 'bullet', baseRange: 275 }), enemy, 'les autres ne changent pas');
  const label = { style: {} };
  nodes['hud-weather-txt'] = label;
  engine.updateHUD();
  assert.match(label.textContent, /\[E\] \+20\s%/u);
  engine.dailyChallenge = { rules: {} };
  close(engine.getWeatherAbilityRecharge(), 1.15, 'défi inchangé');
  engine.dailyChallenge = null;

  stage(engine, null, 5); // pluie acide
  const guard = engine.spawnEnemy('infernal_gehenna_guard', 0);
  close(guard.legionBaseArmor, loaded.EXPANSION.enemyDefinitions.infernal_gehenna_guard.stats.armor * 0.85, 'armure −15 %');

  stage(engine, null, 7); // brume
  const hit = { x: 0, y: 0, hp: 1e6, maxHp: 1e6, radius: 9, traits: [] };
  engine.damageEnemyFromDefense({ type: 'fire', baseRange: 205 }, hit, 100);
  close(1e6 - hit.hp, 115, 'courte portée +15 %');
  const readout = { dataset: {} };
  nodes['mission-threat-txt'] = readout;
  engine.spawnEnemy('swarmer', 0);
  engine.updateThreatReadout();
  assert.match(readout.textContent, /Radar brouillé/u);
});

test('douze mutateurs du ciel, chacun avec un effet mesurable', () => {
  const loaded = load();
  const { engine, mutators, packs } = loaded;
  const ids = ['acid_monsoon', 'ion_tempest', 'pale_mist', 'storm_eye', 'dry_sky', 'headwind', 'air_raid', 'winged_legion', 'falling_embers', 'jet_stream', 'sky_wardens', 'bomber_wing'];
  assert.equal(ids.length, packs.freeExpansions.find(pack => pack.newMutatorsCount).newMutatorsCount);
  const use = (id, wave) => stage(engine, mutators.find(entry => entry.id === id), wave);

  use('acid_monsoon'); engine.waveActive = true;
  assert.equal(engine.getActiveTacticalWeather(), 'acid_rain');
  const rusted = place(loaded, 'vulcan_turret', 300, 300);
  const hp = rusted.hp;
  engine.update(0.5);
  assert.ok(rusted.hp < hp);

  use('ion_tempest'); engine.skyStrikeTimer = 0.01;
  const struck = place(loaded, 'vulcan_turret', 300, 300);
  engine.update(0.05);
  assert.ok(struck.disabledTimer > 1);

  use('pale_mist'); assert.equal(engine.getActiveTacticalWeather(), 'infernal_fog');
  use('dry_sky', 6); assert.equal(engine.getActiveTacticalWeather(), 'clear');
  use('storm_eye', 8);
  assert.equal(engine.getActiveTacticalWeather(), 'ion_storm');
  close(engine.getWeatherAbilityRecharge(), 1.4);

  use('headwind');
  engine.projectiles = [{ x: 0, y: 0, vx: 100, vy: 0, damage: 1, radius: 2, type: 'bullet' }];
  engine.updateProjectiles(0.1);
  close(engine.projectiles[0].x, 7.5);
  engine.projectiles = [];

  const share = () => {
    let air = 0;
    for (let index = 0; index < 600; index++) if (engine.isEnemyFlying({ type: engine.chooseFallbackEnemyType() })) air++;
    return air / 600;
  };
  stage(engine, null, 2);
  assert.equal(share(), 0, 'aucun volant avant la vague 4');
  use('air_raid', 2);
  assert.ok(Math.abs(share() - 0.34) < 0.09);

  const flyer = () => engine.spawnEnemy('flying', 0, { x: 300, y: 300 });
  stage(engine); const plainFlyer = flyer();
  use('winged_legion'); close(flyer().maxHp, plainFlyer.maxHp * 1.3);
  use('sky_wardens'); assert.equal(flyer().shield, Math.round(plainFlyer.maxHp * 0.3));
  use('jet_stream');
  const swift = flyer();
  close(swift.speed, plainFlyer.speed * 1.22);
  swift.hp = swift.maxHp = 1e6;
  engine.damageEnemyFromDefense({ type: 'bullet', baseRange: 275 }, swift, 100);
  close(1e6 - swift.hp, 120);
  use('falling_embers');
  const under = place(loaded, 'vulcan_turret', 310, 300);
  const intact = under.hp;
  engine.killEnemy(flyer());
  assert.equal(under.hp, intact - 18);
  use('bomber_wing');
  const bombed = place(loaded, 'vulcan_turret', 310, 300);
  bombed.fireRate = 1e9;
  const wing = flyer(); wing.bombTimer = 0;
  engine.update(0.01);
  assert.ok(bombed.hp < intact);
});

test('les Apex n’existent qu’au-delà de la vague 20, hors défi, et leurs trois pouvoirs fonctionnent', () => {
  const loaded = load();
  const { engine } = loaded;
  stage(engine, null, 21);
  assert.equal(engine.getApexChance(), 0, 'pas en campagne');
  engine.isTowerMode = true;
  engine.wave = 20; assert.equal(engine.getApexChance(), 0);
  engine.wave = 21; assert.ok(engine.getApexChance() > 0);
  engine.dailyChallenge = {}; assert.equal(engine.getApexChance(), 0);
  engine.dailyChallenge = null;
  engine.isTowerMode = false;
  engine.waveActive = true;
  engine.waveSpawnQueue = [{ type: 'swarmer', routeIndex: 0, atMs: 1e9 }];
  const spawn = kind => {
    const enemy = engine.spawnEnemy('brute', 0, { x: 40, y: 40 });
    enemy.speed = enemy.baseSpeed = 0;
    assert.equal(engine.makeApex(enemy, kind), true);
    return enemy;
  };
  engine.weapons = {};

  const shield = spawn('shield');
  engine.damageEnemy(shield, 50);
  const worn = shield.shield;
  engine.update(1);
  assert.equal(shield.shield, worn, 'pas de régénération sous le feu');
  engine.update(2); engine.update(1);
  assert.ok(shield.shield > worn);

  engine.enemies = [];
  const cloak = spawn('cloak');
  engine.update(0.05);
  assert.equal(engine.canDefenseTargetEnemy({ type: 'bullet' }, cloak), false);
  place(loaded, 'vulcan_turret', 120, 40);
  engine.update(0.05);
  assert.equal(engine.canDefenseTargetEnemy({ type: 'bullet' }, cloak), true, 'révélé près d’une défense');

  engine.enemies = []; engine.placedTowers = [];
  const split = spawn('split');
  const near = place(loaded, 'vulcan_turret', 80, 40);
  const hp = near.hp;
  engine.killEnemy(split);
  assert.ok(near.hp < hp);
  assert.equal(engine.enemies.filter(enemy => !enemy.dead && enemy !== split).length, 2);
});

test('la Ruée enchaîne les dix Trônes et le Léviathan, recommence plus fort et garde son record', () => {
  const { engine, horizon, saved } = load();
  assert.equal(engine.startBossRush(), false, 'fermée avant la vague 10');
  engine.bestWave = 10;
  assert.equal(engine.startBossRush(), true);
  play(engine);
  const seen = [];
  for (let round = 1; round <= 12; round++) {
    if (!engine.waveActive) engine.gameplayPhase === 'preparation' ? engine.launchPreparedWave() : engine.advanceWave();
    const bosses = engine.waveSpawnQueue.filter(entry => entry.boss);
    assert.equal(bosses.length, 1);
    seen.push(bosses[0].type);
    winWave(engine);
    assert.equal(engine.sortie.phase, 'running', 'sans fin');
  }
  assert.deepEqual(seen.slice(0, 11), plain(horizon.bossIds));
  assert.equal(new Set(seen.slice(0, 11)).size, 11);
  assert.equal(seen[11], seen[0]);
  assert.ok(horizon.rushHp(12) > horizon.rushHp(11) * 1.2);
  engine.wave = 1;
  assert.ok(Math.abs(engine.spawnEnemy('xyra', 0, { countForWave: false }).maxHp - 5100 * horizon.rushHp(1)) < 1);
  engine.triggerGameOver();
  assert.equal(engine.sortie.reward, 12 * horizon.rush.metaPerRound);
  engine.endSortie();
  assert.equal(saved().bossRush.bestRound, 12);
  assert.equal(load(saved()).engine.bossRush.bestRound, 12);
});

test('Umbrael redevient visible entre deux voiles', () => {
  const { engine } = load();
  stage(engine);
  const boss = engine.spawnEnemy('umbrael', 0, { suppressCinematic: true });
  const definition = engine.getBossDefinition('umbrael');
  let visible = 0;
  for (let step = 0; step < 200; step++) {
    engine.runElapsedSeconds += 0.1;
    boss.stealthTimer = Math.max(0, (boss.stealthTimer || 0) - 0.1);
    if (step % 11 === 0) { boss.patternIndex = 1; engine.applyBossSignature(boss, definition, 3); }
    if (!boss.stealthTimer) visible++;
  }
  assert.ok(visible > 50, `${visible} pas visibles sur 200`);
});

test('un ennemi étourdi en boucle finit par avancer, en campagne comme sans fin ; le Défi quotidien ne change pas', () => {
  const { engine } = load();
  stage(engine);
  const free = () => {
    const enemy = engine.spawnEnemy('brute', 0);
    let steps = 0;
    for (let step = 0; step < 100; step++) {
      engine.runElapsedSeconds += 0.1;
      enemy.stunTimer = Math.max(0, enemy.stunTimer - 0.1);
      engine.applyEnemyStun(enemy, 1);
      if (!enemy.stunTimer) steps++;
    }
    return steps;
  };
  assert.ok(free() > 40);
  engine.endlessMode = true;
  assert.ok(free() > 40);
  engine.endlessMode = false;
  engine.dailyChallenge = { rules: {} };
  assert.equal(free(), 0);
});

test('dès l’étage 21, un étage franchi répare tours et rempart ; pas avant', () => {
  const { engine, mutators } = load();
  const after = floor => {
    engine.configureWave(floor, { towerMode: true, mutator: mutators[0], mutators: [mutators[0]] });
    engine.launchPreparedWave();
    engine.placedTowers = [{ hp: 10, maxHp: 100 }, { hp: 0, maxHp: 100 }];
    engine.citadel.maxHp = 1000;
    engine.citadel.hp = 100;
    engine.waveActive = true;
    engine.waveRewardClaimed = false;
    engine.completeWave();
    return [engine.placedTowers[0].hp, engine.placedTowers[1].hp, engine.citadel.hp];
  };
  assert.deepEqual(after(22), [45, 0, 220]);
  assert.deepEqual(after(12), [10, 0, 100]);
});

test('la reprise de la Tour reçoit une dotation qui suit l’étage, une seule fois', () => {
  const { engine, mutators } = load();
  engine.coins = 220;
  engine.configureWave(21, { towerMode: true, mutator: mutators[0], mutators: [mutators[0]] });
  const supplied = engine.coins;
  assert.equal(supplied, 220 + engine.getTowerSupply(21).coins);
  assert.equal(engine.gameplayPhase, 'preparation', 'on construit avant l’assaut');
  assert.equal(engine.launchPreparedWave(), true);
  assert.equal(engine.wave, 21);
  engine.configureWave(22, { towerMode: true, mutator: mutators[0], mutators: [mutators[0]] });
  assert.equal(engine.coins, supplied);
});

test('six tenues de service se gagnent par les mémoires et se portent sans toucher au skin existant', () => {
  const { engine, ops, packs, HERO_CLASSES, saved } = load();
  assert.equal(ops.outfits.length, packs.freeExpansions.find(pack => pack.freeSkinsCount).freeSkinsCount);
  assert.equal(engine.wearServiceOutfit('aria'), false);
  engine.memoryOps = ops.clean({ done: ['op_outer_fall'] });
  engine.openWardrobeModal = () => {};
  engine.renderGallery = () => {};
  engine.applyHeroSkin(HERO_CLASSES.aria, 'service');
  assert.deepEqual(saved().serviceOutfits, ['aria']);
  assert.equal(HERO_CLASSES.aria.activeSkin, 'default');
  engine.applyHeroSkin(HERO_CLASSES.aria, 'default');
  assert.deepEqual(saved().serviceOutfits, []);
});

test('une unité convertie frappe l’ennemi voisin, pas un allié ni une cible lointaine', () => {
  const { engine } = load();
  stage(engine);
  const [turned, near, far] = [0, 60, 900].map(offset => {
    const enemy = engine.spawnEnemy('brute', 0);
    return Object.assign(enemy, { x: 100 + offset, y: 100, speed: 0 });
  });
  Object.assign(turned, { convertedTimer: 5, convertedAttackTimer: 0 });
  const before = [turned.hp, near.hp, far.hp];
  engine.updateEnemies(0.05);
  assert.ok(near.hp < before[1]);
  assert.deepEqual([turned.hp, far.hp], [before[0], before[2]]);
});
