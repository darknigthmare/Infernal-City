'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const ID = 'astral_cathedral';
const SAVE_KEY = 'valkyrie_sweeper_save';
const RUNTIME = 'dlc-astral-runtime.v1.js';
const PARVIS = 'astral_parvis_solaire';
const NEF = 'astral_nef_d_horlogerie';
// Page order, without the audio, WebGL and service-worker shells.
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));

const element = (extra = {}) => ({
  textContent: '', hidden: false, style: {}, dataset: {}, disabled: false, value: '',
  classList: { contains: () => false, add() {}, remove() {}, toggle() {} },
  setAttribute() {}, removeAttribute() {}, addEventListener() {}, focus() {}, querySelector: () => null, ...extra
});

function load({ saved = null, dom = {}, without = [] } = {}) {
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
  const globals = vm.runInContext(
    '({ GameEngine, HERO_CLASSES, TOWER_TYPES, WEAPONS_DATA, ENEMY_SPRITE_DATA, TOWER_SPRITE_DATA, HERO_SPRITE_DATA, EXPANSION, ADULT_SCENES, GALLERY_ITEMS, DEFENSE_LEVEL_STATS })', context
  );
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  engine.updateHUD = () => {};
  engine.triggerLevelUpModal = () => {};
  engine.triggerEvolutionModal = () => {};
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  return { ...globals, engine, window, storage, dlc: window.INFERNAL_CITY_DLC_ASTRAL };
}

const plain = value => JSON.parse(JSON.stringify(value));

function start({ hero = 'seraphine', wave = 1, launch = false, ...options } = {}) {
  const loaded = load(options);
  const { engine } = loaded;
  assert.equal(engine.startDlcCampaign(ID, hero), true);
  if (wave > 1) {
    const checkpoint = engine.createRunCheckpoint();
    Object.assign(checkpoint, { nextWave: wave, completedWave: wave - 1 });
    assert.equal(engine.restoreRunCheckpoint(checkpoint), true);
  }
  engine.isPaused = false;
  if (launch) {
    engine.launchPreparedWave();
    engine.waveSpawnQueue = [];
  }
  return loaded;
}

function build(loaded, id, x, y, level = 1, choice = 0) {
  const { engine, TOWER_TYPES } = loaded;
  engine.coins = 1e6;
  engine.selectedTowerToBuild = TOWER_TYPES[id];
  const before = engine.placedTowers.length;
  engine.buildSelectedTowerAt(x, y);
  assert.equal(engine.placedTowers.length, before + 1, `${id} se pose en ${x},${y}`);
  const tower = engine.placedTowers[before];
  while (tower.level < level) {
    const result = engine.upgradeDefense(tower);
    if (result.requiresSpecialization) engine.chooseDefenseSpecialization(tower, result.specializationOptions[choice].id);
  }
  return tower;
}

const spawn = (engine, type, x, y) => engine.spawnEnemy(type, 1, { x, y, waypointIndex: 2, countForWave: false });
const step = (engine, seconds) => {
  for (let index = 0; index < Math.round(seconds * 60); index++) {
    engine.isPaused = false;
    engine.update(1 / 60);
  }
};
const finishWave = engine => {
  engine.enemies.forEach(enemy => { enemy.dead = true; });
  engine.enemies = [];
  engine.waveSpawnQueue = [];
  engine.completeWave();
};

test('the pack fills the catalogue with real assets, adults only, and leaves every base list alone', () => {
  const full = load();
  const base = load({ without: [RUNTIME] });
  for (const table of ['HERO_CLASSES', 'TOWER_TYPES', 'WEAPONS_DATA', 'ENEMY_SPRITE_DATA', 'TOWER_SPRITE_DATA', 'HERO_SPRITE_DATA', 'ADULT_SCENES']) {
    assert.deepEqual(Object.keys(full[table]), Object.keys(base[table]), table);
  }
  assert.equal(full.GALLERY_ITEMS.length, base.GALLERY_ITEMS.length);
  const save = ({ engine }) => JSON.parse(JSON.stringify(engine.createCampaignSaveData()).replace(/"(sessionId|savedAt|updatedAt)":("[^"]*"|\d+)/gu, '"$1":0'));
  assert.deepEqual(save(full), { ...save(base), dlcCampaignsCompleted: [], dlcActiveRun: null });
  assert.deepEqual(plain(full.engine.getUnlockedTowerIds()), plain(base.engine.getUnlockedTowerIds()));
  const { HERO_CLASSES, HERO_SPRITE_DATA, TOWER_SPRITE_DATA, ENEMY_SPRITE_DATA, engine, dlc } = full;
  const [pack] = dlc.PACKS;
  ['seraphine', 'beatrice'].forEach(id => assert.ok(HERO_CLASSES[id].age >= 27 && HERO_CLASSES[id].isAdult));
  Object.keys(pack.bosses).forEach(id => assert.ok(engine.getBossDefinition(id).age >= 27));
  [
    ...Object.keys(pack.heroes).map(id => HERO_SPRITE_DATA[id]), ...Object.keys(pack.towers).map(id => TOWER_SPRITE_DATA[id]),
    ...[...Object.keys(pack.enemies), ...Object.keys(pack.bosses)].map(id => ENEMY_SPRITE_DATA[id])
  ].forEach(sprite => assert.ok(fs.existsSync(path.join(ROOT, sprite.src)), sprite.src));
});

test('ten authored waves use the eight units and both bosses, one line each', () => {
  const { dlc, EXPANSION } = load();
  const [pack] = dlc.PACKS;
  assert.deepEqual(plain(pack.waves.map(wave => wave.number)), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(new Set(pack.waves.map(wave => wave.story)).size, 10);
  assert.deepEqual(plain(pack.waves.filter(wave => wave.boss).map(wave => [wave.number, wave.boss])), [[5, 'celestia_bell'], [10, 'archon_aurelien']]);
  const types = new Set(pack.waves.flatMap(wave => wave.groups.map(group => group.type)));
  assert.equal(Object.keys(pack.enemies).length, 8);
  Object.keys(pack.enemies).forEach(id => assert.ok(types.has(id), id));
  types.forEach(id => assert.ok(pack.enemies[id] || EXPANSION.enemyDefinitions[id], id));
});

test('a run opens on the Parvis with its own heroine, weapon, towers and no lieutenant', () => {
  const { engine, window } = start({ hero: 'beatrice' });
  assert.equal(engine.worldLayout.id, PARVIS);
  assert.equal(engine.selectedHero.id, 'beatrice');
  assert.equal(engine.weapons.seraphic_ray.level, 2);
  assert.equal(engine.coins, 360);
  assert.equal(engine.gameplayPhase, 'preparation');
  assert.equal(engine.getUnlockedTowerIds().length, 22);
  assert.equal(engine.getCampaignDefinition().finalWave, 10);
  const lieutenants = new Set(window.INFERNAL_CITY_MINI_BOSSES.roster.map(entry => entry.id));
  for (let wave = 1; wave <= 10; wave++) {
    engine.configureWave(wave);
    assert.equal(engine.waveSpawnQueue.some(entry => lieutenants.has(entry.type)), false);
    assert.equal(engine.waveSpawnTarget, engine.waveSpawnQueue.length);
  }
  assert.equal(engine.startDlcCampaign(ID, 'aria'), false);
  assert.equal(engine.startDlcCampaign('toString', 'seraphine'), false);
});

test('Séraphine sweeps one lane, then rains lances while nothing can hurt her', () => {
  const loaded = start({ launch: true });
  const { engine } = loaded;
  const east = spawn(engine, 'brute', 1000, 390);
  const west = spawn(engine, 'brute', 200, 390);
  assert.equal(engine.triggerHeroAbility().ok, true);
  assert.equal(engine.executeHeroAbilityAt(950, 400).ok, true);
  engine.weapons = {};
  step(engine, 1.4);
  assert.ok(east.hp < east.maxHp - 200);
  assert.equal(west.hp, west.maxHp);

  const tower = build(loaded, 'vulcan_turret', 860, 290);
  tower.damage = 0;
  engine.frenzyMeter = engine.maxFrenzyMeter;
  engine.triggerOverdrive();
  const hp = engine.citadel.hp;
  engine.dlcRun.strikes.push({ x: 600, y: 400, radius: 60, total: 0.01, delay: 0.01, wait: 0, damage: 0, disable: 0, citadel: 100, color: '#fff' });
  step(engine, 0.05);
  assert.equal(engine.citadel.hp, hp);
  step(engine, 0.3);
  assert.ok(engine.dlcRun.strikes.some(zone => zone.friendly && zone.delay > 0), 'la lance s’annonce avant de frapper');
  step(engine, 3.5);
  assert.ok(west.dead || west.hp < west.maxHp);
});

test('Béatrice slows by 55 % where she aims, then rearms nearby towers twelve times', () => {
  const loaded = start({ hero: 'beatrice', launch: true });
  const { engine } = loaded;
  engine.weapons = {};
  const slowed = spawn(engine, 'brute', 1000, 385);
  const free = spawn(engine, 'brute', 200, 385);
  engine.triggerHeroAbility();
  engine.executeHeroAbilityAt(1000, 385);
  step(engine, 0.6);
  const [a, b] = [slowed.x, free.x];
  step(engine, 1);
  assert.ok(Math.abs((Math.abs(slowed.x - a) / Math.abs(free.x - b)) - 0.45) < 0.03);

  const tower = build(loaded, 'orbital_beam', 860, 290);
  tower.disabledTimer = 9;
  tower.timer = 0;
  engine.frenzyMeter = engine.maxFrenzyMeter;
  engine.triggerOverdrive();
  step(engine, 0.05);
  assert.equal(tower.disabledTimer, 0);
  assert.equal(engine.dlcRun.chimes.left, 11);
  step(engine, 6);
  assert.equal(engine.dlcRun.chimes, null);
});

test('the Orgue Solaire ramps on one target and splits on three once specialised', () => {
  const loaded = start({ launch: true });
  const { engine, DEFENSE_LEVEL_STATS } = loaded;
  engine.weapons = {};
  const organ = build(loaded, 'solar_organ', 860, 300);
  const target = spawn(engine, 'brute', 900, 390);
  target.maxHp = 1e6; target.hp = 1e6; target.baseSpeed = 0; target.speed = 0;
  step(engine, 1);
  const early = organ.specializationRamp;
  const hp = target.hp;
  step(engine, 1);
  const second = hp - target.hp;
  assert.ok(early > 0 && organ.specializationRamp > early);
  step(engine, 3);
  const later = target.hp;
  step(engine, 1);
  assert.ok(later - target.hp > second);
  const base = organ.damage;
  engine.upgradeDefense(organ);
  assert.ok(Math.abs((organ.damage / base) - DEFENSE_LEVEL_STATS[2].damage) < 0.05, 'les niveaux viennent de la table commune');

  const split = build(loaded, 'solar_organ', 990, 300, 3, 1);
  assert.equal(split.specializationId, 'organ_plainsong');
  engine.placedTowers = [split];
  const others = [spawn(engine, 'brute', 960, 390), spawn(engine, 'brute', 1010, 390)];
  others.forEach(enemy => { enemy.maxHp = 1e6; enemy.hp = 1e6; enemy.speed = 0; enemy.baseSpeed = 0; });
  step(engine, 0.5);
  others.forEach(enemy => assert.ok(enemy.hp < 1e6));
});

test('the Pendule Stase slows everything around it and its specialisations stun or mark', () => {
  const loaded = start({ launch: true });
  const { engine, dlc } = loaded;
  engine.weapons = {};
  const pulse = (level, choice) => {
    engine.placedTowers = [];
    engine.enemies = [];
    const tower = build(loaded, 'stasis_pendulum', 860, 290, level, choice);
    const ground = spawn(engine, 'brute', 880, 390);
    const flyer = spawn(engine, 'flying', 900, 380);
    [ground, flyer].forEach(enemy => { enemy.maxHp = 1e6; enemy.hp = 1e6; });
    const count = level > 1 && choice === 0 ? 3 : 1;
    for (let index = 0; index < count; index++) engine.fireTower(tower, ground);
    return { tower, ground, flyer };
  };
  const plainPulse = pulse(1, 0);
  assert.ok(plainPulse.ground.slowTimer > 1.5 && plainPulse.flyer.slowTimer > 1.5);
  assert.ok(plainPulse.ground.hp < 1e6 && !(plainPulse.ground.stunTimer > 0));
  assert.ok(pulse(3, 0).ground.stunTimer > 0);
  assert.ok(pulse(3, 1).tower.range > pulse(3, 0).tower.range);
  Object.values(dlc.PACKS[0].towers).forEach(tower => assert.equal(tower.specializations.length, 2));
});

test('the Rayon Séraphique pierces and its evolution bursts every third shot', () => {
  const { engine } = start({ launch: true });
  const weapon = engine.weapons.seraphic_ray;
  const near = spawn(engine, 'brute', 850, 400);
  const target = spawn(engine, 'brute', 930, 400);
  const aside = spawn(engine, 'brute', 930, 470);
  [near, target, aside].forEach(enemy => { enemy.maxHp = 1e6; enemy.hp = 1e6; });
  engine.fireWeapon(weapon, target);
  assert.ok(near.hp < 1e6 && target.hp < near.hp);
  assert.equal(aside.hp, 1e6);
  weapon.isEvolved = true;
  engine.dlcRun.shots = 0;
  engine.fireWeapon(weapon, target);
  engine.fireWeapon(weapon, target);
  assert.equal(aside.hp, 1e6);
  engine.fireWeapon(weapon, target);
  assert.ok(aside.hp < 1e6);
});

test('four enemies, four roles', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine } = loaded;
  engine.weapons = {};
  const cherub = spawn(engine, 'astral_cherub_automaton', 1100, 300);
  assert.equal(engine.isEnemyFlying(cherub), true);
  engine.damageEnemy(cherub, cherub.shield / 2);
  step(engine, 1);
  assert.ok(cherub.shield < cherub.maxShield);
  step(engine, 2);
  assert.equal(cherub.shield, cherub.maxShield);

  engine.enemies = [];
  const golem = spawn(engine, 'astral_alabaster_golem', 1100, 390);
  const shield = golem.shield;
  engine.damageEnemy(golem, 100);
  assert.ok(Math.abs((shield - golem.shield) - 65) < 1, 'la carapace retient 35 %');
  engine.damageEnemy(golem, golem.shield / 0.65 + 1);
  assert.ok(golem.stunTimer > 1);
  golem.stunTimer = 0;
  const before = golem.x;
  engine.updateEnemies(0.5);
  assert.ok(before - golem.x > golem.speed * 0.5 * 1.5, 'brisé, il charge');

  engine.enemies = [];
  const censer = spawn(engine, 'astral_censer_bearer', 1050, 390);
  const hurt = spawn(engine, 'brute', 1000, 390);
  hurt.hp = hurt.maxHp / 2;
  censer.dlcCast.cooldown = 0;
  step(engine, 0.1);
  assert.ok(censer.dlcCast.windup > 0);
  engine.applyEnemyStun(censer, 0.5);
  step(engine, 0.1);
  assert.equal(hurt.hp, hurt.maxHp / 2, 'un étourdissement rompt la prière');
  censer.stunTimer = 0;
  censer.dlcCast.cooldown = 0;
  step(engine, 1.8);
  assert.ok(hurt.hp > hurt.maxHp / 2);

  engine.enemies = [];
  const cheap = build(loaded, 'vulcan_turret', 940, 310);
  const dear = build(loaded, 'railgun_pylon', 940, 450);
  [cheap, dear].forEach(tower => { tower.damage = 0; });
  const siege = spawn(engine, 'astral_siege_pendulum', 1120, 385);
  siege.dlcCast.cooldown = 0;
  step(engine, 0.05);
  assert.equal(engine.dlcRun.strikes.length, 1);
  assert.ok(Math.hypot(engine.dlcRun.strikes[0].x - dear.x, engine.dlcRun.strikes[0].y - dear.y) < 1, 'la tour la plus chère');
  const place = siege.x;
  step(engine, 1);
  assert.equal(siege.x, place, 'il s’arrête pour frapper');
  const hp = dear.hp;
  step(engine, 1);
  assert.ok(dear.hp < hp && dear.disabledTimer > 0);
  siege.dlcCast.cooldown = 0;
  step(engine, 0.05);
  siege.dead = true;
  step(engine, 0.05);
  assert.equal(engine.dlcRun.strikes.length, 0, 'sa mort annule le coup');
});

test('the four undrawn units: shatter, dash, aegis and stone', () => {
  const { engine } = start({ launch: true });
  Object.values(engine.weapons).forEach(weapon => { weapon.level = 0; });
  engine.citadel.hp = engine.citadel.maxHp = 1e6;

  engine.killEnemy(spawn(engine, 'astral_glass_penitent', 900, 300));
  assert.equal(engine.enemies.filter(enemy => enemy.type === 'swarmer' && !enemy.dead).length, 2);
  engine.enemies = [];

  const courier = spawn(engine, 'astral_hour_courier', 1000, 200);
  const paces = Array.from({ length: 16 }, () => {
    const { x, y } = Object.assign(courier, { x: 1000, y: 200 });
    step(engine, 0.25);
    return Math.hypot(courier.x - x, courier.y - y);
  });
  assert.ok(Math.max(...paces) > Math.min(...paces) * 2, 'bondit puis marche');
  engine.enemies = [];

  spawn(engine, 'astral_candle_bearer', 1100, 250);
  const friend = spawn(engine, 'brute', 1130, 270);
  step(engine, 4.6);
  assert.ok(friend.shield > 0);
  engine.enemies = [];

  const gargoyle = spawn(engine, 'astral_gilded_gargoyle', 900, 250);
  step(engine, 0.1);
  engine.damageEnemy(gargoyle, gargoyle.maxHp * 0.6);
  const { x, hp } = gargoyle;
  engine.damageEnemy(gargoyle, 10);
  assert.ok(Math.abs((hp - gargoyle.hp) - 4) < 0.01, 'la pierre encaisse 60 %');
  step(engine, 1);
  assert.equal(gargoyle.x, x);
  step(engine, 1.5);
  assert.notEqual(gargoyle.x, x);
});

test('mirror beams extend range until Célestia cracks a mirror', () => {
  const loaded = start({ launch: true });
  const { engine, dlc } = loaded;
  const map = dlc.PACKS[0].maps[0];
  const lit = { x: 871, y: 194 };
  assert.ok(dlc.mirrorBeamAt(engine, map, {}, lit));
  assert.equal(dlc.mirrorBeamAt(engine, map, {}, { x: 850, y: 400 }), null);
  const tower = build(loaded, 'vulcan_turret', lit.x, lit.y);
  const range = tower.range;
  const enemy = spawn(engine, 'brute', tower.x + (range * 1.15), tower.y);
  enemy.speed = 0; enemy.baseSpeed = 0;
  engine.weapons = {};
  step(engine, 1);
  assert.ok(enemy.hp < enemy.maxHp);
  assert.equal(tower.range, range, 'la portée enregistrée ne change pas');
  engine.dlcRun.cracked[0] = 60;
  engine.projectiles = [];
  enemy.hp = enemy.maxHp;
  step(engine, 1);
  assert.equal(enemy.hp, enemy.maxHp);
});

test('the great gear blocks direct fire, lenses boost it, and it turns on a clock', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, dlc } = loaded;
  assert.equal(engine.worldLayout.id, NEF);
  const map = dlc.PACKS[0].maps[1];
  const enemy = { x: 1000, y: 400, radius: 20, traits: [] };
  const inside = { x: 780, y: 400, type: 'bullet', range: 400 };
  engine.dlcRun.clock = 0;
  assert.equal(engine.canDefenseTargetEnemy(inside, enemy), false, 'volet');
  assert.equal(engine.canDefenseTargetEnemy({ ...inside, type: 'missile' }, enemy), true);
  engine.dlcRun.clock = map.period * 2;
  assert.deepEqual(plain(dlc.gearParts(map, 2, inside, enemy)), ['lens']);
  assert.equal(engine.canDefenseTargetEnemy(inside, enemy), true);
  const target = spawn(engine, 'brute', 1000, 400);
  const hit = type => { target.hp = target.maxHp; engine.damageEnemyFromDefense({ ...inside, id: 'x', type }, target, 50); return target.maxHp - target.hp; };
  assert.ok(Math.abs((hit('bullet') / hit('missile')) - 1.3) < 0.01);
  engine.dlcRun.clock = map.period;
  assert.deepEqual(plain(dlc.gearParts(map, 1, inside, enemy)), []);
  assert.equal(engine.validateDefensePlacement(180, 150).reason, 'dlc-floor');
  assert.match(engine.getDefensePlacementFailureMessage('dlc-floor'), /dallage/u);
  assert.equal(engine.validateDefensePlacement(860, 300).ok, true);
});

function bossFight(id, wave) {
  const loaded = start({ wave, launch: true });
  const { engine } = loaded;
  engine.weapons = {};
  const towers = [build(loaded, 'railgun_pylon', 860, 300), build(loaded, 'missile_pod', 860, 470), build(loaded, 'tesla_spire', 340, 470)];
  const boss = spawn(engine, id, 900, 385);
  boss.maxHp = 1e7; boss.hp = 1e7;
  engine.citadel.maxHp = 1e7; engine.citadel.hp = 1e7;
  const kinds = phase => {
    boss.hp = boss.maxHp * [0, 0.99, 0.6, 0.3][phase];
    step(engine, 2);
    boss.x = 900; boss.y = 385;
    engine.dlcRun.strikes = [];
    boss.dlcSignature.cooldown = 0;
    towers.forEach(tower => { tower.hp = 1e6; });
    engine.updateEnemies(1 / 60);
    assert.equal(boss.bossPhase, phase);
    assert.ok(boss.dlcSignature.windup > 1, 'annonce d’au moins une seconde');
    return engine.dlcRun.strikes.map(zone => zone.label);
  };
  return { ...loaded, boss, towers, kinds };
}

test('Célestia rings, shatters a mirror, then tolls across three phases', () => {
  const { engine, towers, kinds } = bossFight('celestia_bell', 5);
  assert.deepEqual(plain(kinds(1)), ['RÉSONANCE']);
  step(engine, 1.75);
  assert.ok(towers[0].disabledTimer > 0);
  const second = kinds(2);
  assert.ok(second.includes('MIROIR') && second.includes('FISSURE'));
  step(engine, 1.7);
  assert.ok(engine.dlcRun.cracked[1] > 0, 'le miroir le plus proche se fissure');
  assert.equal(kinds(3).filter(label => label === 'GLAS').length, 3);
  assert.ok(engine.enemies.some(enemy => enemy.type === 'astral_cherub_automaton'));
});

test('Aurélia-X judges, eclipses and collapses, holding ground until her last face', () => {
  const { engine, boss, towers, kinds } = bossFight('archon_aurelien', 10);
  assert.deepEqual(plain(kinds(1)), ['JUGEMENT', 'JUGEMENT']);
  step(engine, 1.9);
  assert.ok(towers.some(tower => tower.hp < 1e6));
  const place = boss.x;
  step(engine, 1);
  assert.equal(boss.x, place, 'elle officie à distance');
  kinds(2);
  assert.ok(engine.dlcRun.eclipseWarning.left > 1);
  step(engine, 2.1);
  assert.ok(engine.dlcRun.eclipse > 5);
  engine.dlcRun.eclipse = 0;
  assert.ok(kinds(3).every(label => label === 'EFFONDREMENT'));
  step(engine, 3);
  assert.ok(boss.x < 890, 'elle marche sur la Citadelle');
  engine.enemies.filter(enemy => enemy !== boss).forEach(enemy => { enemy.dead = true; });
  boss.x = -100;
  const hp = boss.hp;
  engine.damageEnemy(boss, 1000);
  assert.ok(hp - boss.hp < 300, 'hors du terrain, elle encaisse à peine');
});

test('the campaign completes once, pays proportionally and touches no base record', () => {
  const title = element();
  const { engine, storage } = start({ wave: 10, launch: true, dom: { 'victory-title': title, 'btn-continue-endless': element() } });
  Object.assign(engine, { bestWave: 3, bestScore: 12, campaignCompletions: 0 });
  const affinity = JSON.stringify(engine.createCampaignSaveData().heroProgress ?? null);
  const metaCoins = engine.metaCoins;
  finishWave(engine);
  assert.equal(engine.campaignVictory, true);
  const first = engine.metaCoins - metaCoins;
  assert.ok(first >= 120 && first < 200, `${first} ◆`);
  assert.equal(title.textContent, 'MIDI EST PASSÉ');
  assert.deepEqual([engine.bestWave, engine.bestScore, engine.campaignCompletions], [3, 12, 0]);
  assert.equal(engine.completedCampaignIds.has(ID), false);
  const saved = JSON.parse(storage.get(SAVE_KEY));
  assert.deepEqual(saved.dlcCampaignsCompleted, [ID]);
  assert.equal(JSON.stringify(engine.createCampaignSaveData().heroProgress ?? null), affinity);
  assert.equal(engine.getCampaignDefinition(ID).completionRewards.metaCoins, 30, 'une revanche paie moins');
});

test('wave five leads into the Nef and the checkpoint already knows it', () => {
  const { engine, storage } = start({ wave: 5, launch: true });
  assert.equal(engine.worldLayout.id, PARVIS);
  finishWave(engine);
  assert.equal(engine.worldLayout.id, NEF);
  assert.equal(engine.savedRunCheckpoint.nextWave, 6);
  const { dlcActiveRun } = JSON.parse(storage.get(SAVE_KEY));
  assert.equal(dlcActiveRun.selectedLayoutId, NEF);
});

test('save, reload and resume keep both the DLC run and the base campaign checkpoint', () => {
  const first = load();
  first.engine.startNewGame({ campaignId: 'four_gates', difficulty: 'standard', layoutId: 'convergence' });
  first.engine.isPaused = false;
  first.engine.launchPreparedWave();
  finishWave(first.engine);
  const baseRun = plain(first.engine.savedRunCheckpoint);
  assert.equal(baseRun.activeCampaignId, 'four_gates');
  assert.equal(first.engine.startDlcCampaign(ID, 'seraphine'), true);
  build(first, 'solar_organ', 860, 300, 2);
  first.engine.isPaused = false;
  first.engine.launchPreparedWave();
  finishWave(first.engine);
  const saved = JSON.parse(first.storage.get(SAVE_KEY));
  assert.equal(saved.activeCampaignId, 'four_gates');
  assert.equal(saved.selectedHeroId, 'aria');
  assert.deepEqual(saved.activeRun, baseRun);
  assert.equal(saved.dlcActiveRun.nextWave, 2);

  const { engine } = load({ saved });
  engine.loadProgress();
  assert.equal(engine.savedRunCheckpoint.activeCampaignId, 'four_gates');
  assert.equal(engine.resumeDlcCampaign(), true);
  assert.equal(engine.selectedHero.id, 'seraphine');
  assert.equal(engine.wave, 2);
  assert.equal(engine.weapons.seraphic_ray.level, 2);
  assert.deepEqual(plain(engine.placedTowers.map(tower => [tower.id, tower.level])), [['solar_organ', 2]]);

  engine.openMissionBriefing();
  assert.equal(engine.dlcRun, null);
  assert.equal(engine.activeCampaignId, 'four_gates');
  assert.equal(engine.selectedHero.id, 'aria');
  assert.equal(engine.worldLayout.id, 'convergence');
  assert.equal(engine.weapons.seraphic_ray, undefined);
  assert.equal(engine.savedRunCheckpoint.activeCampaignId, 'four_gates');
  assert.equal(engine.dlcCheckpoint.nextWave, 2);
});

test('old, foreign or damaged saves stay loadable', () => {
  const base = load({ without: [RUNTIME] });
  const old = plain(base.engine.createCampaignSaveData());
  const { engine } = load({ saved: old });
  engine.loadProgress();
  assert.deepEqual([plain(engine.dlcCampaignsCompleted), engine.dlcCheckpoint], [[], null]);
  const broken = load({ saved: { ...old, dlcCampaignsCompleted: ['constructor', ID], dlcActiveRun: { activeCampaignId: ID, nextWave: 'x' } } });
  broken.engine.loadProgress();
  assert.deepEqual(plain(broken.engine.dlcCampaignsCompleted), [ID]);
  assert.doesNotThrow(() => broken.engine.resumeDlcCampaign());

  const played = start({ wave: 3, launch: true });
  finishWave(played.engine);
  const back = load({ saved: JSON.parse(played.storage.get(SAVE_KEY)), without: [RUNTIME] });
  assert.doesNotThrow(() => back.engine.loadProgress());
  assert.equal(back.engine.activeCampaignId, 'four_gates', 'une version sans le pack relit la campagne de base');
});

test('a reverse assault suspends the run and gives it back intact', () => {
  const loaded = start({ wave: 6 });
  const { engine } = loaded;
  build(loaded, 'solar_organ', 860, 300);
  engine.hasEnteredAdultExperience = true;
  engine.dlcRun.clock = 12;
  const saved = engine.captureGameplayState();
  const run = engine.dlcRun;
  engine.dlcRun = null;
  engine.activeCampaignId = 'four_gates';
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  assert.equal(engine.getUnlockedTowerIds().includes('solar_organ'), false);
  assert.ok(engine.restoreGameplayState(saved));
  assert.equal(engine.dlcRun, run);
  assert.equal(engine.dlcRun.clock, 12);
  assert.equal(engine.worldLayout.id, NEF);
  assert.equal(engine.selectedHero.id, 'seraphine');
  assert.equal(engine.placedTowers[0].id, 'solar_organ');
  engine.reverseAssault = { sentinel: true };
  assert.equal(loaded.dlc.active(engine), null, 'ses règles se taisent pendant le siège');
});

test('a siege, a daily challenge and a hunt launched from the pack all lead back to it', () => {
  const loaded = start({ wave: 5, launch: true });
  const { engine, storage } = loaded;
  finishWave(engine);
  build(loaded, 'solar_organ', 860, 300);
  engine.savedRunCheckpoint = engine.createRunCheckpoint();
  engine.saveProgress();
  engine.renderAll = () => {};
  const snapshot = () => {
    const saved = JSON.parse(storage.get(SAVE_KEY));
    return [
      engine.activeCampaignId, engine.selectedHero.id, engine.worldLayout.id, engine.wave, engine.runMode,
      engine.placedTowers.map(tower => tower.id).join(), Object.keys(engine.weapons).includes('seraphic_ray'),
      engine.savedRunCheckpoint?.activeCampaignId, engine.savedRunCheckpoint?.nextWave, engine.dlcRun?.home.campaignId,
      saved.activeCampaignId, saved.activeRun, saved.dlcActiveRun?.nextWave, saved.dlcActiveRun?.activeCampaignId
    ];
  };
  const before = plain(snapshot());
  assert.equal(before[12], 6);
  const visits = {
    siege: [() => engine.startReverseAssault('vexara', 1), () => engine.endReverseAssault()],
    daily: [() => engine.startDailyChallenge('2026-01-05'), () => engine.restoreGameplayState(engine.campaignStateBeforeDaily)],
    hunt: [() => {
      engine.defeatedBossIds = ['vexara'];
      return engine.startVillainHunt('vexara');
    }, () => engine.restoreGameplayState(engine.campaignStateBeforeBossHunt)]
  };
  Object.entries(visits).forEach(([name, [enterMode, leaveMode]]) => {
    assert.ok(enterMode(), name);
    assert.equal(loaded.dlc.active(engine), null, `${name} : règles du pack éteintes`);
    engine.isPaused = false;
    engine.update(1 / 60);
    engine.saveProgress();
    const saved = JSON.parse(storage.get(SAVE_KEY));
    // Une chasse enregistre déjà « ten_thrones » dans le jeu de base, avec ou sans le pack.
    if (name !== 'hunt') assert.equal(saved.activeCampaignId, 'four_gates', `${name} : sauvegarde de base`);
    assert.equal(saved.dlcActiveRun?.nextWave, 6, `${name} : partie du pack conservée`);
    leaveMode();
    engine.dailyChallenge = null;
    engine.saveProgress();
    assert.deepEqual(plain(snapshot()), before, name);
  });
});

test('starting a base campaign after the pack restores its rules, its waves and its towers', () => {
  const pristine = load({ without: [RUNTIME] }).engine;
  pristine.startNewGame({ campaignId: 'ten_thrones', difficulty: 'standard', layoutId: 'western_wall' });
  const { engine } = start({ wave: 6, launch: true });
  engine.startNewGame({ campaignId: 'ten_thrones', difficulty: 'standard', layoutId: 'western_wall' });
  assert.equal(engine.dlcRun, null);
  assert.equal(engine.worldLayout.id, 'western_wall');
  assert.equal(engine.selectedHero.id, 'aria');
  assert.equal(engine.coins, pristine.coins);
  for (const wave of [1, 5, 10, 20]) {
    engine.configureWave(wave);
    pristine.configureWave(wave);
    assert.deepEqual(plain(engine.waveSpawnQueue), plain(pristine.waveSpawnQueue), `vague ${wave}`);
  }
  assert.deepEqual(plain(engine.getUnlockedTowerIds()), plain(pristine.getUnlockedTowerIds()));
  assert.deepEqual(Object.keys(engine.weapons), Object.keys(pristine.weapons));
});

test('the runtime is shipped, precached and checked, after the modules it wraps', () => {
  const order = SCRIPTS.indexOf(RUNTIME);
  assert.ok(order > SCRIPTS.indexOf('act-three-runtime.v1.js') && order > SCRIPTS.indexOf('reverse-assault-runtime.v1.js'));
  assert.match(read('sw.js'), new RegExp(`'\\./${RUNTIME.replaceAll('.', '\\.')}'`, 'u'));
  assert.match(read('package.json'), new RegExp(`node --check ${RUNTIME.replaceAll('.', '\\.')}`, 'u'));
  assert.doesNotMatch(read('sw.js'), /illustrated-v1\/(heroes|towers|bosses|enemies)\/(seraphine|beatrice|solar_organ|archon)/u);
});
