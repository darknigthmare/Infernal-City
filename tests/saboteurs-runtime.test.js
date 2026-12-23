'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const RUNTIME = 'saboteurs-runtime.v1.js';
// Page order, without the audio, WebGL and service-worker shells.
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));
const plain = value => JSON.parse(JSON.stringify(value));

// The real engine and every combat runtime, without a DOM.
function load({ campaignId = 'four_gates', without = [] } = {}) {
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => []
  };
  const context = vm.createContext({
    window, document, audio: new Proxy({}, { get: () => () => {} }), console, navigator: {},
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  });
  SCRIPTS.filter(name => !without.includes(name)).forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, TOWER_TYPES, ENEMY_SPRITE_DATA })', context);
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  engine.updateHUD = () => {};
  engine.saveProgress = () => {};
  engine.triggerLevelUpModal = () => {};
  engine.getRunRandom = () => 0.5;
  engine.announcements = [];
  engine.announce = text => engine.announcements.push(text);
  engine.banners = [];
  engine.showTacticalBanner = (...args) => engine.banners.push(args);
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  engine.activeCampaignId = campaignId;
  return { ...globals, engine, window, api: window.INFERNAL_CITY_SABOTEURS };
}

// An empty, running battlefield with silent towers: only the saboteur acts.
function field(options) {
  const loaded = load(options);
  const { engine, TOWER_TYPES } = loaded;
  engine.configureWave(6);
  Object.assign(engine, { waveSpawnQueue: [], waveSpawnTarget: 0, enemies: [], placedTowers: [], weapons: {} });
  loaded.tower = (x, y, id = 'missile_pod', extra = {}) => {
    const tower = Object.assign(engine.createPlacedDefense(TOWER_TYPES[id], x, y), { stunIgnoresRemaining: 0, stunIgnoresPerWave: 0, damage: 0 }, extra);
    tower.fireRate = 1e12;
    engine.placedTowers.push(tower);
    return tower;
  };
  loaded.spawn = (id, x, y) => engine.spawnEnemy(id, 0, { x, y, countForWave: false });
  return loaded;
}

function step(engine, seconds, each = () => {}) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.05) {
    engine.updatePlacedTowers(0.05);
    engine.updateEnemies(0.05);
    each();
  }
}

function until(engine, condition, seconds = 30) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.05) {
    if (condition()) return elapsed;
    engine.updatePlacedTowers(0.05);
    engine.updateEnemies(0.05);
  }
  return assert.fail('condition jamais atteinte');
}

const specials = (api, queue) => queue.filter(entry => api.roster.some(unit => unit.id === entry.type) || entry.type === api.carrier.id);

test('five variants from the three announced legions, on shipped art, each with its own approach and counter', () => {
  const { api, ENEMY_SPRITE_DATA } = load();
  assert.equal(api.roster.length, 5);
  assert.deepEqual([...new Set(api.roster.map(unit => unit.faction))].sort(), ['Couvée de la Bioforge', 'Essaim Quantique', 'Maison de l’Éclipse']);
  ['name', 'approach', 'counterplay', 'short', 'sprite'].forEach(key => assert.equal(new Set(api.roster.map(unit => unit[key])).size, 5, key));
  [...api.roster, api.carrier, api.portal].forEach(({ id }) => assert.ok(fs.existsSync(path.join(ROOT, ENEMY_SPRITE_DATA[id].src)), id));
});

for (const id of ['saboteur_breaker', 'saboteur_drone', 'saboteur_thief', 'saboteur_hound', 'saboteur_carapace']) {
  test(`${id}: marks one tower, disables that one for 3 s, and is spent without hurting the Citadel`, () => {
    const { engine, tower, spawn, api } = field();
    const near = tower(600, 180);
    const other = tower(720, 200);
    const unit = spawn(id, 600, 40);
    assert.equal(engine.banners.length, 1);
    assert.equal(engine.banners[0][1], unit.name.toUpperCase());
    until(engine, () => unit.saboteur.target);
    const victim = unit.saboteur.target;
    until(engine, () => unit.saboteur.plant > 0);
    assert.equal(victim.disabledTimer, 0, 'rien pendant le télégraphe');
    const { hp } = engine.citadel;
    until(engine, () => unit.dead);
    assert.equal(victim.disabledTimer, api.rules.outage);
    assert.equal((victim === near ? other : near).disabledTimer, 0);
    assert.equal(engine.enemies.length, 0);
    assert.equal(engine.citadel.hp, hp);
    step(engine, 3.1);
    assert.equal(victim.disabledTimer, 0);
    spawn(id, 600, 40);
    assert.equal(engine.banners.length, 1, 'une seule bannière par partie');
  });
}

test('each variant chooses its own prey', () => {
  const { engine, tower, spawn } = field();
  const chosen = (id, x, y) => {
    engine.enemies = [];
    const unit = spawn(id, x, y);
    engine.updateEnemies(0.01);
    return unit.saboteur.target;
  };
  const nearest = tower(600, 170);
  const clustered = tower(690, 170, 'missile_pod', { investedCost: 900 });
  const lonely = tower(440, 190);
  clustered.hp = clustered.maxHp * 0.4;
  assert.equal(chosen('saboteur_breaker', 600, 60), nearest);
  assert.equal(chosen('saboteur_carapace', 600, 60), nearest);
  assert.equal(chosen('saboteur_drone', 600, 60), clustered);
  assert.equal(chosen('saboteur_hound', 600, 60), clustered);
  assert.equal(chosen('saboteur_thief', 600, 60), lonely);
  // Never through the Citadel, never beyond the scent of a ground unit.
  engine.placedTowers = [];
  const behind = tower(600, 620);
  assert.equal(chosen('saboteur_drone', 600, 60), null);
  assert.equal(chosen('saboteur_breaker', 600, 60), null);
  assert.equal(chosen('saboteur_drone', 900, 700), behind);
});

test('two saboteurs never share a tower, and none targets a barrier or a trap', () => {
  const { engine, tower, spawn } = field();
  tower(600, 150, 'aegis_barrier');
  const [first, second] = [tower(560, 180), tower(640, 180)];
  const pair = [spawn('saboteur_breaker', 590, 50), spawn('saboteur_breaker', 610, 50), spawn('saboteur_breaker', 600, 50)];
  engine.updateEnemies(0.01);
  assert.deepEqual(new Set(pair.slice(0, 2).map(unit => unit.saboteur.target)), new Set([first, second]));
  assert.equal(pair[2].saboteur.target, null);
});

test('jamming hides saboteurs from distant towers unless their priority matches', () => {
  const { engine, tower, spawn } = field();
  const far = tower(600, 220);
  const ground = spawn('saboteur_breaker', 600, 10);
  const drone = spawn('saboteur_drone', 610, 10);
  const visible = unit => engine.canDefenseTargetEnemy(far, unit);
  assert.deepEqual([visible(ground), visible(drone)], [false, false]);
  far.targetPolicy = 'flying';
  assert.deepEqual([visible(ground), visible(drone)], [false, true]);
  far.targetPolicy = 'elite';
  assert.deepEqual([visible(ground), visible(drone)], [true, true]);
  assert.equal(engine.canDefenseTargetEnemy(null, ground), true, 'les armes de l’héroïne ne sont pas brouillées');
  far.targetPolicy = 'first';
  ground.y = 60;
  assert.equal(visible(ground), true);
});

test('a stun breaks the planting, a slow stretches it, a kill prevents it, time freeze holds it', () => {
  const { engine, tower, spawn, api } = field();
  const target = tower(600, 180);
  const planting = () => {
    engine.enemies = [];
    const unit = spawn('saboteur_breaker', 600, 100);
    until(engine, () => unit.saboteur.plant > 0);
    return unit;
  };
  const stunned = planting();
  step(engine, 0.4);
  engine.applyEnemyStun(stunned, 1);
  step(engine, 0.2);
  assert.equal(stunned.saboteur.plant, 0);
  assert.equal(target.disabledTimer, 0);

  const { plant } = api.roster[0];
  const slowed = planting();
  Object.assign(slowed, { slowTimer: 60, slowSpeedMultiplier: 0.5 });
  assert.ok(Math.abs(until(engine, () => slowed.dead) - (plant * 2)) < 0.2);
  Object.assign(target, { disabledTimer: 0, sabotageTimer: 0, sabotageImmuneTimer: 0 });

  const killed = planting();
  engine.killEnemy(killed);
  step(engine, 2);
  assert.equal(target.disabledTimer, 0);

  const frozen = planting();
  const progress = frozen.saboteur.plant;
  engine.freezeTimer = 5;
  step(engine, 1);
  assert.equal(frozen.saboteur.plant, progress);
});

test('the thief is hidden until a defense or the rampart is close', () => {
  const { engine, tower, spawn } = field();
  tower(600, 200);
  const thief = spawn('saboteur_thief', 600, 10);
  engine.updateEnemies(0.01);
  assert.ok(thief.stealthTimer > 0);
  assert.equal(engine.canDefenseTargetEnemy(null, thief), false);
  until(engine, () => thief.stealthTimer === 0);
  assert.ok(Math.hypot(thief.x - 600, thief.y - 200) > 140, 'découverte avant la pose');
});

test('a barrier on its line breaks the hound’s leap', () => {
  const { engine, tower, spawn } = field();
  const target = tower(600, 215);
  const hound = spawn('saboteur_hound', 600, 50);
  until(engine, () => hound.saboteur.plant > 0);
  const barrier = tower(600, 160, 'aegis_barrier');
  // Planting pins the hound: only the leap can meet the barrier.
  const { hp } = hound;
  const wall = barrier.hp;
  until(engine, () => hound.stunTimer > 0 || hound.dead);
  assert.equal(target.disabledTimer, 0);
  assert.ok(hound.hp < hp * 0.6);
  assert.ok(barrier.hp > 0 && barrier.hp < wall);
});

test('the carapace discharges on death, but only inside its drawn circle', () => {
  const { engine, tower, spawn, api } = field();
  const target = tower(600, 200);
  const { deadman } = api.roster.find(unit => unit.id === 'saboteur_carapace');
  engine.killEnemy(spawn('saboteur_carapace', 600, 200 - deadman - 5));
  assert.equal(target.disabledTimer, 0);
  engine.killEnemy(spawn('saboteur_carapace', 600, 200 - deadman + 5));
  assert.equal(target.disabledTimer, api.rules.outage);
});

test('a sabotaged tower can be relit by hand and then stays immune: no endless chain', () => {
  const { engine, tower, spawn, api } = field();
  const target = tower(600, 180);
  let opened = 0;
  engine.renderDefenseManagementModal = () => { opened++; };
  until(engine, (unit => () => unit.dead)(spawn('saboteur_breaker', 600, 100)));
  engine.openDefenseManagementModal(target);
  assert.deepEqual([target.disabledTimer, target.sabotageTimer, opened], [0, 0, 0]);
  assert.equal(engine.reactivateDefense(target), false);

  // A crowd of saboteurs on one tower for a minute: it works most of the time.
  let down = 0;
  let outages = 0;
  let previous = 0;
  step(engine, 60, () => {
    engine.citadel.hp = engine.citadel.maxHp;
    if (engine.enemies.length < 3) spawn('saboteur_breaker', 600, 100);
    if (target.disabledTimer > 0) down += 0.05;
    if (target.disabledTimer > previous) outages++;
    previous = target.disabledTimer;
  });
  assert.ok(outages >= 2);
  assert.ok(down <= 60 * (api.rules.outage / (api.rules.outage + api.rules.immunity)) + api.rules.outage, `${down} s de panne`);
});

test('Aria’s Aegis halves the first outage, a longer silence survives the restart, and announcements are throttled', () => {
  const { engine, tower, spawn, api } = field();
  const target = tower(600, 180, 'missile_pod', { stunIgnoresRemaining: 1 });
  until(engine, (unit => () => unit.dead)(spawn('saboteur_breaker', 600, 100)));
  assert.equal(target.disabledTimer, api.rules.wardedOutage);
  assert.equal(target.stunIgnoresRemaining, 0);
  target.disabledTimer = 9;
  engine.reactivateDefense(target);
  assert.equal(target.disabledTimer, 9);

  const others = [[480, 200], [720, 200]].map(([x, y]) => tower(x, y));
  engine.announcements = [];
  others.forEach(({ x, y }) => spawn('saboteur_breaker', x, y - 60));
  until(engine, () => others.every(entry => entry.sabotageTimer > 0));
  assert.equal(engine.announcements.filter(text => /sabotée/u.test(text)).length, 0, 'moins de huit secondes après la précédente');
});

test('a saboteur whose prey is sold picks another, and strikes the rampart when nothing is left', () => {
  const { engine, tower, spawn } = field();
  const first = tower(600, 180);
  const second = tower(680, 190);
  const unit = spawn('saboteur_breaker', 600, 40);
  engine.updateEnemies(0.01);
  assert.equal(unit.saboteur.target, first);
  engine.sellDefense(first);
  engine.updateEnemies(0.01);
  assert.equal(unit.saboteur.target, second);
  engine.sellDefense(second);
  const { hp } = engine.citadel;
  until(engine, () => unit.dead);
  assert.ok(engine.citadel.hp < hp);
});

test('the carrier opens one finite portal halfway after 8 s on the field, and it closes by itself', () => {
  const { engine, spawn, api } = field();
  engine.damageCitadel = () => {};
  const carrier = spawn('breach_carrier', 600, -60);
  step(engine, 0.5);
  assert.equal(carrier.breach.anchor, null, 'le décompte attend l’entrée sur le terrain');
  until(engine, () => carrier.breach.anchor);
  const { anchor } = carrier.breach;
  const wall = engine.citadel.y - engine.citadel.radius;
  assert.ok(Math.abs(anchor.y - (wall / 2)) < 12, 'à mi-chemin du rempart');
  const seconds = until(engine, () => engine.enemies.some(enemy => enemy.portal));
  assert.ok(Math.abs(seconds - api.carrier.fuse) < 0.2, `${seconds} s`);
  const portal = engine.enemies.find(enemy => enemy.portal);
  assert.deepEqual([portal.x, portal.y], [anchor.x, anchor.y]);
  const seen = new Set();
  engine.applyEnemyStun(portal, 1);
  engine.displaceEnemy(portal, 0, 0, 300);
  step(engine, api.portal.life + 0.2, () => engine.enemies.forEach(enemy => { if (enemy !== carrier && enemy !== portal) seen.add(enemy); }));
  assert.equal(seen.size, api.portal.pulses.length * api.portal.units.length);
  assert.deepEqual([portal.x, portal.y], [anchor.x, anchor.y]);
  assert.equal(engine.enemies.includes(portal), false);
  assert.equal(engine.enemies.filter(enemy => enemy.portal).length, 0, 'une seule brèche par porteuse');
  assert.equal(engine.enemiesSpawnedThisWave, 0);
});

test('killing the carrier in time, stunning it or slowing it holds the breach shut', () => {
  const { engine, spawn, api } = field();
  engine.damageCitadel = () => {};
  const dead = spawn('breach_carrier', 600, 20);
  step(engine, 7);
  engine.killEnemy(dead);
  step(engine, 5);
  assert.equal(engine.enemies.length, 0);

  const carrier = spawn('breach_carrier', 600, 20);
  step(engine, 1);
  const { fuse } = carrier.breach;
  carrier.stunTimer = 3;
  step(engine, 2.5);
  assert.equal(carrier.breach.fuse, fuse);
  carrier.stunTimer = 0;
  Object.assign(carrier, { slowTimer: 60, slowSpeedMultiplier: 0.5 });
  step(engine, 4);
  assert.ok(Math.abs((fuse - carrier.breach.fuse) - 2) < 0.2);
  assert.ok(carrier.breach.fuse < api.carrier.fuse);
});

test('at most two portals at once; the next breach waits, and a destroyed portal stops spawning', () => {
  const { engine, spawn, api } = field();
  engine.damageCitadel = () => {};
  const carriers = [560, 600, 640].map(x => spawn('breach_carrier', x, 20));
  const portals = () => engine.enemies.filter(enemy => enemy.portal);
  step(engine, api.carrier.fuse + 1, () => assert.ok(portals().length <= api.portal.cap));
  assert.equal(portals().length, api.portal.cap);
  assert.equal(carriers.filter(enemy => enemy.breach.opened).length, 2);
  engine.damageEnemy(portals()[0], 1e6);
  step(engine, 0.1);
  assert.equal(carriers.every(enemy => enemy.breach.opened), true);
  carriers.forEach(enemy => engine.killEnemy(enemy));
  portals().forEach(enemy => engine.damageEnemy(enemy, 1e6));
  engine.enemies.slice().forEach(enemy => engine.killEnemy(enemy));
  step(engine, 6);
  assert.equal(engine.enemies.length, 0);
});

test('the published schedule is counted, ordered and described; excluded modes get exactly the queues they had', () => {
  const expected = { four_gates: [6, 7, 9, 10, 11, 13, 15], ten_thrones: [6, 7, 9, 10, 11, 13, 15, 16, 17, 18, 19, 20], abyss_fall: [21, 22, 23, 24, 26, 27, 28, 29] };
  const breaches = { four_gates: [], ten_thrones: [16, 17, 18, 19, 20], abyss_fall: [21, 22, 23, 24, 26, 27, 28] };
  Object.entries(expected).forEach(([campaignId, waves]) => {
    const { engine, api } = load({ campaignId });
    const withBreach = [];
    const found = [];
    for (let wave = campaignId === 'abyss_fall' ? 21 : 1; wave <= engine.getCampaignFinalWave(); wave++) {
      engine.configureWave(wave);
      const threats = specials(api, engine.waveSpawnQueue);
      if (threats.length) found.push(wave);
      if (threats.some(entry => entry.type === api.carrier.id)) withBreach.push(wave);
      assert.equal(engine.waveSpawnTarget, engine.waveSpawnQueue.length);
      const times = plain(engine.waveSpawnQueue.map(entry => entry.atMs));
      assert.deepEqual(times, [...times].sort((left, right) => left - right));
      new Set(threats.map(entry => entry.type)).forEach(type => {
        const unit = [...api.roster, api.carrier].find(entry => entry.id === type);
        assert.ok(engine.describeProfessionalWave(wave).includes(`${unit.name} (${unit.short})`));
      });
    }
    assert.deepEqual(found, waves, campaignId);
    assert.deepEqual(withBreach, breaches[campaignId]);
  });

  const queues = (without, setup) => {
    const { engine } = load({ campaignId: 'ten_thrones', without });
    setup(engine);
    return plain(Array.from({ length: 20 }, (_, index) => {
      engine.configureWave(index + 1);
      return [engine.waveSpawnTarget, engine.waveSpawnQueue, engine.describeProfessionalWave(index + 1)];
    }));
  };
  [
    engine => { engine.dailyChallenge = { id: 'daily', waveScriptId: 'siege_15' }; },
    engine => { engine.activeBossHuntId = 'ossuary'; },
    engine => { engine.endlessMode = true; }
  ].forEach(setup => assert.deepEqual(queues([], setup), queues([RUNTIME], setup)));
});

test('Infinitum: the carrier replaces an adaptive unit from floor 12, never on a boss floor', () => {
  const { engine, api } = load();
  for (const floor of [1, 11, 12, 13, 14, 20, 40, 44]) {
    engine.configureWave(floor, { towerMode: true });
    let carriers = 0;
    while (engine.enemiesSpawnedThisWave < engine.waveSpawnTarget) {
      engine.spawnMutant();
      carriers += engine.enemies.filter(enemy => enemy.breach).length;
      engine.enemies = [];
    }
    assert.equal(carriers, api.towerCarriers(floor), `étage ${floor}`);
    assert.equal(engine.enemiesSpawnedThisWave, engine.waveSpawnTarget);
  }
  assert.deepEqual([12, 13, 20, 44].map(api.towerCarriers), [1, 0, 0, 2]);
});

test('a portal never blocks the wave: completion waits for it once, then happens once', () => {
  const { engine, api } = load({ campaignId: 'ten_thrones' });
  let completions = 0;
  engine.completeWave = function complete() { completions++; this.waveActive = false; this.waveIntermissionTimer = 99; };
  engine.damageCitadel = () => {};
  engine.configureWave(16);
  engine.gameplayPhase = 'combat';
  Object.assign(engine, { weapons: {}, placedTowers: [] });
  let portals = 0;
  let waited = false;
  for (let guard = 0; guard < 6000 && engine.waveActive; guard++) {
    engine.updateSpawns(0.05);
    engine.updateEnemies(0.05);
    engine.enemies.filter(enemy => !enemy.breach && !enemy.portal).forEach(enemy => engine.killEnemy(enemy));
    if (engine.enemies.some(enemy => enemy.portal) && !portals) {
      portals++;
      engine.enemies.filter(enemy => enemy.breach).forEach(enemy => engine.killEnemy(enemy));
    }
    if (portals && !engine.waveSpawnQueue.length && engine.enemies.length === 1 && engine.enemies[0].portal) {
      waited = true;
      assert.equal(completions, 0);
    }
  }
  assert.equal(portals, 1);
  assert.equal(waited || completions === 1, true);
  assert.equal(completions, 1);
  assert.equal(engine.enemies.length, 0);
  assert.ok(api.portal.life <= 10);
});

test('a checkpoint resumes on the same threats, with towers in working order', () => {
  const { engine, api, TOWER_TYPES } = load({ campaignId: 'ten_thrones' });
  engine.placedTowers = [Object.assign(engine.createPlacedDefense(TOWER_TYPES.missile_pod, 300, 250), { disabledTimer: 3, sabotageTimer: 3, sabotageImmuneTimer: 12 })];
  engine.configureWave(15);
  const checkpoint = plain(engine.createRunCheckpoint());
  assert.equal(engine.restoreRunCheckpoint(checkpoint), true);
  assert.equal(engine.wave, 16);
  assert.equal(specials(api, engine.waveSpawnQueue).length, 3);
  assert.equal(engine.waveSpawnTarget, engine.waveSpawnQueue.length);
  assert.ok(!(engine.placedTowers[0].disabledTimer > 0) && !(engine.placedTowers[0].sabotageTimer > 0));
  assert.equal(engine.enemies.filter(enemy => enemy.portal).length, 0);
});

test('the reverse assault never meets them and gives an open breach back exactly as it was', () => {
  const { engine, tower, spawn, api } = field();
  engine.isPaused = false;
  const target = tower(600, 640);
  const saboteur = spawn('saboteur_breaker', 600, 760);
  const carrier = spawn('breach_carrier', 600, 20);
  step(engine, 0.3);
  until(engine, () => engine.enemies.some(enemy => enemy.portal));
  const portal = engine.enemies.find(enemy => enemy.portal);
  const before = plain([portal.portal, carrier.breach, target.sabotageImmuneTimer, engine.enemies.length]);
  assert.equal(saboteur.dead, true);
  if (typeof engine.closeAllGameplayModals === 'function') engine.closeAllGameplayModals = () => {};
  const state = engine.captureGameplayState();
  Object.assign(engine, { runMode: 'reverse_assault', wave: 1, enemies: [], placedTowers: [] });
  engine.updateEnemies(1);
  engine.updatePlacedTowers(1);
  assert.equal(engine.enemies.some(enemy => enemy.type.startsWith('saboteur_') || enemy.type === api.carrier.id), false);
  engine.restoreGameplayState(state);
  assert.deepEqual(plain([portal.portal, carrier.breach, target.sabotageImmuneTimer, engine.enemies.length]), before);
  step(engine, api.portal.life);
  assert.equal(engine.enemies.includes(portal), false);
});

test('the runtime is shipped by the page, the service worker and the syntax check', () => {
  const html = read('index.html');
  const at = name => html.indexOf(`src="${name}"`);
  assert.ok(at(RUNTIME) > at('haven-maps-runtime.v1.js'));
  assert.ok(at('reverse-assault-runtime.v1.js') > at(RUNTIME) && at('pwa.v4.js') > at(RUNTIME));
  assert.ok(read('sw.js').includes(`'./${RUNTIME}'`));
  assert.ok(read('package.json').includes(`node --check ${RUNTIME}`));
});
