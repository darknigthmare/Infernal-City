'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const MODULE = 'haven-maps-runtime.v1.js';
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));
// Page order, so sieges and mini-bosses wrap the engine exactly as in the game.
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/g)]
  .map(match => match[1])
  .filter(src => !/^(?:audio|atmosphere|pwa)/.test(src));

function element() {
  return {
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    dataset: {}, style: { setProperty() {} }, children: [], textContent: '',
    append() {}, appendChild: child => child, replaceChildren() {}, addEventListener() {}, setAttribute() {},
    getAttribute: () => null, hasAttribute: () => false, querySelector: () => null, querySelectorAll: () => [],
    focus() {}, getContext: () => null
  };
}

function load(layoutId, { withModule = true, nodes = {} } = {}) {
  const sandbox = {
    console,
    document: {
      readyState: 'loading', body: element(), addEventListener() {}, createElement: element,
      getElementById: id => nodes[id] || null, querySelector: () => null, querySelectorAll: () => []
    },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { getGamepads: () => [] },
    audio: new Proxy({}, { get: () => () => undefined }),
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {},
    performance: { now: () => 0 }, addEventListener() {}, removeEventListener() {},
    innerWidth: 1200, innerHeight: 800,
    HTMLInputElement: class {}, HTMLSelectElement: class {}, HTMLTextAreaElement: class {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);
  // Same draws for both sides of a comparison.
  vm.runInContext('{ let seed = 7; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }', context);
  SCRIPTS.filter(src => withModule || src !== MODULE)
    .forEach(src => vm.runInContext(read(src), context, { filename: src }));
  const { GameEngine, TOWERS } = vm.runInContext('({ GameEngine, TOWERS: TOWER_TYPES })', context);
  const engine = new GameEngine();
  engine.canvas = {
    width: 1200, height: 800, getContext: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 800 })
  };
  engine.banners = [];
  engine.showTacticalBanner = (...args) => { engine.banners.push(args); };
  engine.startNewGame({ layoutId, campaignId: 'four_gates', silent: true });
  engine.isPaused = false;
  return { engine, TOWERS, api: sandbox.INFERNAL_CITY_HAVEN_MAPS };
}

function build(engine, type, x, y) {
  const tower = engine.createPlacedDefense(type, x, y);
  engine.placedTowers.push(tower);
  return tower;
}

function step(engine, seconds, method = 'updateEnemies') {
  for (let index = 0; index < Math.round(seconds * 60); index++) engine[method](1 / 60);
}

// Plays the current wave to its end with an unbreakable Citadel.
function playWave(engine) {
  engine.triggerLevelUpModal = () => {};
  engine.launchPreparedWave();
  let seconds = 0;
  for (; engine.waveActive && seconds < 240; seconds += 1 / 30) {
    engine.isPaused = false;
    engine.citadel.hp = engine.citadel.maxHp;
    engine.update(1 / 30);
  }
  assert.equal(engine.waveActive, false, 'la vague doit se terminer');
  return seconds;
}

const isolate = engine => { engine.waveSpawnQueue = []; engine.enemies = []; engine.placedTowers = []; };

test('port : un pont rompu ralentit le sol sans jamais l’arrêter, et épargne les volants', () => {
  const { engine, api } = load('haven_outer_port');
  isolate(engine);
  const west = api.BRIDGES.find(bridge => bridge.side === 'west');
  const cross = (type, hp) => {
    engine.enemies = [];
    engine.havenMap.bridges.west = hp;
    const enemy = engine.spawnEnemy(type, 3, { x: west.x - api.BRIDGE.halfLength + 1, y: west.y, waypointIndex: 2 });
    const { speed, x } = enemy;
    step(engine, 0.5);
    assert.equal(enemy.speed, speed, 'la vitesse propre est rendue');
    return (enemy.x - x) / (speed * 0.5);
  };
  assert.ok(Math.abs(cross('swarmer', 100) - 1) < 0.02);
  assert.ok(Math.abs(cross('swarmer', 0) - api.BRIDGE.wade) < 0.02);
  assert.ok(cross('flying', 0) > 0.98);
});

test('port : le gué expose les troupes au sol aux tours', () => {
  const { engine, TOWERS, api } = load('haven_outer_port');
  isolate(engine);
  const west = api.BRIDGES.find(bridge => bridge.side === 'west');
  const tower = build(engine, TOWERS.vulcan_turret, 300, 300);
  const loss = (type, hp) => {
    engine.havenMap.bridges.west = hp;
    const enemy = engine.spawnEnemy(type, 3, { x: west.x, y: west.y, hpMultiplier: 50 });
    const before = enemy.hp;
    engine.damageEnemyFromDefense(tower, enemy, 100);
    engine.enemies = [];
    return Math.round(before - enemy.hp);
  };
  assert.deepEqual([loss('swarmer', 100), loss('swarmer', 0), loss('flying', 0)], [100, 140, 100]);
});

test('port : les passages usent le pont, une seule fois par unité, jusqu’à la rupture', () => {
  const { engine, api } = load('haven_outer_port');
  isolate(engine);
  const north = api.BRIDGES[0];
  const spawn = () => engine.spawnEnemy('brute', 0, { x: north.x, y: north.y, waypointIndex: 2 });
  const brute = spawn();
  step(engine, 0.1);
  assert.equal(engine.havenMap.bridges.north, 100 - api.BRIDGE.wear.heavy);
  engine.havenMap.bridges.north = 5;
  const second = spawn();
  step(engine, 1 / 60);
  assert.equal(engine.havenMap.bridges.north, 0);
  assert.ok(brute.stunTimer > 0 && second.stunTimer > 0, 'la rupture secoue les troupes engagées');
  assert.equal(engine.havenMap.bridges.east, 100);
});

test('port : même geste pour souris, toucher et clavier : deux validations sabotent, une répare', () => {
  const { engine, api } = load('haven_outer_port');
  const east = api.BRIDGES.find(bridge => bridge.side === 'east');
  engine.coins = 25;
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.equal(engine.havenMap.bridges.east, 100);
  Object.assign(engine.buildCursor, { x: east.x, y: east.y });
  assert.match(engine.getDefensePlacementFailureMessage('route'), /SABOTER/);
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.equal(engine.havenMap.bridges.east, 0);
  assert.equal(engine.coins, 25);
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.equal(engine.havenMap.bridges.east, 100);
  assert.equal(engine.coins, 25 - api.BRIDGE.repairCost);
  engine.havenMap.bridges.east = 0;
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.equal(engine.havenMap.bridges.east, 0, 'réparation refusée sans crédit');
  assert.equal(engine.placedTowers.length, 0);
});

test('port : la vague se termine ponts rompus et seuls les ponts intacts paient', () => {
  const earned = broken => {
    const { engine, TOWERS } = load('haven_outer_port');
    engine.spawnEnemy = () => { engine.enemiesSpawnedThisWave++; return null; };
    build(engine, TOWERS.vulcan_turret, 300, 300);
    Object.keys(engine.havenMap.bridges).slice(0, broken).forEach(side => { engine.havenMap.bridges[side] = 0; });
    playWave(engine);
    return { coins: engine.coins, checkpoint: engine.savedRunCheckpoint };
  };
  const intact = earned(0);
  const ruined = earned(3);
  assert.equal(intact.coins - ruined.coins, 12);
  assert.equal(intact.checkpoint.coins, intact.coins, 'le point de contrôle contient le ravitaillement');
  assert.equal(ruined.checkpoint.havenMap.bridges.north, 0);
});

test('cathédrale : les piliers masquent les tirs directs, pas les tirs courbes ni les armes de zone', () => {
  const { engine, TOWERS, api } = load('haven_sunken_cathedral');
  isolate(engine);
  const [pillar] = api.PILLARS;
  const enemy = engine.spawnEnemy('swarmer', 0, { x: 600, y: pillar.y, waypointIndex: 2 });
  const direct = ['vulcan_turret', 'railgun_pylon', 'cryo_cannon', 'laser_drone', 'bio_siphon', 'sawblade_turret'];
  const free = ['plasma_mortar', 'missile_pod', 'tesla_spire', 'flame_trap', 'acid_trap', 'gravity_well', 'emp_tower', 'sonic_cannon', 'orbital_beam'];
  const canHit = (id, y) => {
    const tower = engine.createPlacedDefense(TOWERS[id], pillar.x - 60, y);
    return engine.findTarget(tower.x, tower.y, tower.range, tower) === enemy;
  };
  direct.forEach(id => assert.equal(canHit(id, pillar.y), false, id));
  free.forEach(id => assert.equal(canHit(id, pillar.y), true, id));
  direct.forEach(id => assert.equal(canHit(id, pillar.y + 90), true, `${id} dégagé`));
  assert.equal(engine.findTarget(pillar.x - 60, pillar.y, 400), enemy, 'les armes de la Citadelle tirent par-dessus');
});

test('cathédrale : piliers constructibles jamais, voies et citadelle dégagées', () => {
  const { engine, api } = load('haven_sunken_cathedral');
  api.PILLARS.forEach(pillar => {
    assert.equal(engine.validateDefensePlacement(pillar.x, pillar.y).reason, 'pillar');
    assert.ok(Math.hypot(pillar.x - 600, pillar.y - 400) > engine.citadel.radius + api.PILLAR_RADIUS);
    assert.ok(Math.min(Math.abs(pillar.x - 600), Math.abs(pillar.y - 400)) > api.PILLAR_RADIUS + 22);
    const spot = engine.findValidDefensePlacement(pillar.x, pillar.y, { radius: 18 });
    assert.ok(engine.validateDefensePlacement(spot.x, spot.y).ok);
  });
  assert.equal(engine.getDefensePlacementFailureMessage('pillar'), 'Un pilier occupe cet emplacement.');
});

test('cathédrale : un emplacement masqué s’affiche avant de coûter quoi que ce soit', () => {
  const { engine, TOWERS, api } = load('haven_sunken_cathedral');
  engine.coins = 500;
  const [x, y] = [440, 150];
  assert.ok(api.roadView(engine, x, y, TOWERS.vulcan_turret.range).hiddenRatio > 0.1);
  engine.selectedTowerToBuild = TOWERS.vulcan_turret;
  engine.buildSelectedTowerAt(x, y);
  assert.equal(engine.placedTowers.length, 0);
  assert.equal(engine.coins, 500);
  assert.deepEqual(plain([engine.buildCursor.x, engine.buildCursor.y, engine.buildCursor.visible]), [x, y, true]);
  engine.buildSelectedTowerAt(x + 5, y);
  assert.equal(engine.placedTowers.length, 1);
  // Curved fire has nothing to confirm.
  engine.selectedTowerToBuild = TOWERS.plasma_mortar;
  engine.buildSelectedTowerAt(x, y + 60);
  assert.equal(engine.placedTowers.length, 2);
});

test('réacteur : +25 % dégâts et −15 % portée dans la zone, sans altérer la tour', () => {
  const { engine, TOWERS, api } = load('haven_abyssal_reactor');
  isolate(engine);
  const angle = api.REACTOR.rings[0].phase;
  const hot = build(engine, TOWERS.vulcan_turret, 600 + (Math.cos(angle) * 215), 400 + (Math.sin(angle) * 215));
  const cold = build(engine, TOWERS.vulcan_turret, 600 + (Math.cos(angle + 1.05) * 215), 400 + (Math.sin(angle + 1.05) * 215));
  assert.deepEqual([hot, cold].map(tower => api.isHot(engine.havenMap, tower)), [true, false]);
  const seen = new Map();
  engine.findTarget = (x, y, range, tower) => { seen.set(tower, [tower.damage, range]); return null; };
  hot.timer = 1e4;
  cold.timer = 1e4;
  engine.updatePlacedTowers(1 / 60);
  assert.deepEqual(seen.get(hot), [hot.baseDamage * 1.25, hot.baseRange * 0.85]);
  assert.deepEqual(seen.get(cold), [cold.baseDamage, cold.baseRange]);
  assert.deepEqual([hot.damage, hot.range], [hot.baseDamage, hot.baseRange]);
});

test('réacteur : les anneaux tournent par crans pendant l’assaut seulement et couvrent la moitié du temps', () => {
  const { engine, api } = load('haven_abyssal_reactor');
  step(engine, 3, 'update');
  assert.equal(engine.havenMap.clock, 0, 'immobiles pendant le déploiement');
  engine.waveActive = true;
  engine.gameplayPhase = 'combat';
  step(engine, 1, 'update');
  assert.ok(Math.abs(engine.havenMap.clock - 1) < 0.01);
  api.REACTOR.rings.forEach(ring => {
    const radius = (ring.from + ring.to) / 2;
    for (let index = 0; index < 24; index++) {
      const angle = 0.01 + ((Math.PI * 2 * index) / 24);
      const point = { x: 600 + (Math.cos(angle) * radius), y: 400 + (Math.sin(angle) * radius) };
      const hot = [0, 1, 2, 3].filter(turn => api.isHot({ clock: 0 }, point, turn)).length;
      assert.equal(hot, 2, `${radius} ${index}`);
    }
  });
});

test('citadelle : trois niveaux, corps à corps renforcé, tir hors les murs affaibli', () => {
  const { engine, TOWERS, api } = load('haven_inner_citadel');
  isolate(engine);
  const at = radius => ({ x: 600 - radius, y: 400 });
  assert.deepEqual([400, 330, 260, 190].map(radius => api.rampartLevel(at(radius))), [0, 1, 2, 3]);
  assert.ok(Math.min(...api.RAMPARTS.radii) - api.RAMPARTS.thickness > engine.citadel.radius);
  const tower = build(engine, TOWERS.vulcan_turret, 600 - 260, 460);
  assert.equal(api.rampartLevel(tower), 2);
  const loss = (radius, source = tower) => {
    const enemy = engine.spawnEnemy('swarmer', 3, { ...at(radius), hpMultiplier: 50 });
    const before = enemy.hp;
    engine.damageEnemyFromDefense(source, enemy, 100);
    engine.enemies = [];
    return Math.round(before - enemy.hp);
  };
  assert.deepEqual([400, 330, 260, 190].map(radius => loss(radius)), [90, 100, 130, 100]);
  assert.equal(loss(400, null), 100, 'les armes de la Citadelle restent neutres');
});

test('citadelle : chaque rempart ralentit le sol, pas les volants', () => {
  const { engine, api } = load('haven_inner_citadel');
  isolate(engine);
  const ratio = type => {
    const enemy = engine.spawnEnemy(type, 3, { x: 600 - 295 - 10, y: 400, waypointIndex: 3 });
    const { x, speed } = enemy;
    step(engine, 0.2);
    engine.enemies = [];
    return (enemy.x - x) / (speed * 0.2);
  };
  assert.ok(Math.abs(ratio('swarmer') - api.RAMPARTS.climb) < 0.02);
  assert.ok(ratio('flying') > 0.98);
});

test('chaque carte s’explique au briefing, au déploiement et à la première vague', () => {
  const node = element();
  ['haven_outer_port', 'haven_sunken_cathedral', 'haven_abyssal_reactor', 'haven_inner_citadel'].forEach(id => {
    const { engine, api } = load(id, { nodes: { 'layout-description': node } });
    assert.equal(engine.banners.at(-1)[1], api.RULES[id].title);
    engine.banners.length = 0;
    engine.launchPreparedWave();
    assert.equal(engine.banners.at(-1)[1], api.RULES[id].title);
    engine.updateLayoutDescription(id);
    assert.ok(node.textContent.includes(api.RULES[id].text));
  });
});

test('point de contrôle : l’état revient, les anciennes sauvegardes et valeurs corrompues restent valides', () => {
  const port = load('haven_outer_port').engine;
  Object.assign(port.havenMap.bridges, { north: 0, west: 42 });
  port.wave = 3;
  const checkpoint = plain(port.createRunCheckpoint());
  const resumed = load('convergence').engine;
  assert.equal(resumed.restoreRunCheckpoint(checkpoint), true);
  assert.deepEqual(plain(resumed.havenMap.bridges), { north: 0, east: 100, south: 100, west: 42 });

  const reactor = load('haven_abyssal_reactor').engine;
  reactor.havenMap.clock = 37.5;
  reactor.wave = 3;
  assert.equal(resumed.restoreRunCheckpoint(plain(reactor.createRunCheckpoint())), true);
  assert.equal(resumed.havenMap.clock, 37.5);

  const legacy = { ...checkpoint };
  delete legacy.havenMap;
  [legacy, { ...checkpoint, havenMap: 'x' }, { ...checkpoint, havenMap: { layoutId: 'haven_outer_port', bridges: { north: 'NaN', west: 9999 } } }]
    .forEach(saved => {
      assert.equal(resumed.restoreRunCheckpoint(plain(saved)), true);
      assert.deepEqual(plain(resumed.havenMap.bridges), { north: 100, east: 100, south: 100, west: 100 });
    });
  assert.equal('havenMap' in load('convergence').engine.sanitizeRunCheckpoint({ ...checkpoint, selectedLayoutId: 'convergence' }), false);
});

// Positions, health and economy of a full opening wave.
function trace(layoutId, withModule) {
  const { engine, TOWERS } = load(layoutId, { withModule });
  engine.campaignRng = engine.createFallbackSeededRng(99);
  [[330, 260], [860, 300], [480, 640], [760, 640]].forEach(([x, y], index) => {
    const spot = engine.findValidDefensePlacement(x, y);
    build(engine, TOWERS[['vulcan_turret', 'plasma_mortar', 'cryo_cannon', 'tesla_spire'][index]], spot.x, spot.y);
  });
  const lines = [];
  const baseUpdate = engine.updateEnemies;
  engine.updateEnemies = function traced(dt) {
    const result = baseUpdate.call(this, dt);
    lines.push(this.enemies.map(enemy => [enemy.type, enemy.x, enemy.y, enemy.hp]));
    return result;
  };
  playWave(engine);
  return JSON.stringify([lines, engine.coins, engine.score, engine.havenMap ?? null]);
}

test('les autres cartes restent identiques au calcul près', () => {
  ['convergence', 'western_wall', 'southern_watch', 'twin_rift'].forEach(id => {
    assert.ok(trace(id, true) === trace(id, false), id);
  });
  assert.ok(trace('haven_outer_port', true) !== trace('haven_outer_port', false), 'le témoin doit réagir');
});

test('le défi quotidien reste identique avec ou sans le module', () => {
  const contract = withModule => {
    const { engine } = load('convergence', { withModule });
    engine.startDailyChallenge('2026-12-22', 'haven');
    return JSON.stringify([engine.dailyChallenge, engine.waveSpawnQueue, engine.worldLayout.id]);
  };
  assert.equal(contract(true), contract(false));
});

test('un siège lancé en pleine campagne ignore les mécaniques puis rend l’état intact', () => {
  const siege = (number, withModule) => {
    const { engine } = load('haven_outer_port', { withModule });
    if (withModule) Object.assign(engine.havenMap.bridges, { north: 0, west: 42 });
    engine.coins = 777;
    assert.equal(engine.startReverseAssault('xyra', number), true);
    engine.reverseAssault.essence = 150;
    ['west', 'north'].forEach(gate => {
      engine.selectReverseAssaultGate(gate);
      engine.deployReverseAssaultSquad('sq_vanguard');
    });
    const log = [];
    for (let index = 0; index < 60 * 25; index++) {
      engine.update(1 / 60);
      if (index % 30 === 0) log.push(engine.enemies.map(enemy => [enemy.x, enemy.y, enemy.hp]));
    }
    const result = JSON.stringify([log, engine.citadel.hp, engine.placedTowers.map(tower => [tower.x, tower.y, tower.hp])]);
    assert.equal(engine.endReverseAssault(), true);
    if (withModule) assert.deepEqual(plain(engine.havenMap.bridges), { north: 0, east: 100, south: 100, west: 42 });
    assert.equal(engine.coins, 777);
    return result;
  };
  [1, 2, 3].forEach(number => assert.ok(siege(number, true) === siege(number, false), `siège ${number}`));
});

test('Infinitum et le mode infini gardent la carte et rendent l’état de campagne', () => {
  const { engine } = load('haven_outer_port');
  engine.havenMap.bridges.south = 30;
  const saved = engine.captureGameplayState();
  engine.havenMap.bridges.south = 0;
  assert.equal(saved.havenMap.bridges.south, 30, 'la capture est une copie');
  assert.equal(engine.restoreGameplayState(saved), true);
  assert.equal(engine.havenMap.bridges.south, 30);
  engine.endlessMode = true;
  engine.configureWave(16);
  assert.equal(engine.havenMap.bridges.south, 30);
});

test('une vague de lieutenant se termine sur les quatre cartes sans défense', () => {
  ['haven_outer_port', 'haven_sunken_cathedral', 'haven_abyssal_reactor', 'haven_inner_citadel'].forEach(id => {
    const { engine } = load(id);
    engine.configureWave(4);
    engine.waveActive = false;
    engine.gameplayPhase = 'preparation';
    if (engine.havenMap.bridges) Object.keys(engine.havenMap.bridges).forEach(side => { engine.havenMap.bridges[side] = 0; });
    assert.ok(playWave(engine) < 120, id);
  });
});

test('le module est livré par la page, le service worker et la vérification', () => {
  const html = read('index.html');
  const at = name => html.indexOf(`src="${name}"`);
  assert.ok(at(MODULE) > at('graphics-runtime.v1.js'));
  // Sieges wrap this module so a tap picks a gate, never a bridge.
  assert.ok(at('reverse-assault-runtime.v1.js') > at(MODULE));
  assert.ok(at('pwa.v4.js') > at(MODULE));
  assert.ok(read('sw.js').includes(`'./${MODULE}'`));
  assert.ok(read('package.json').includes(`node --check ${MODULE}`));
});
