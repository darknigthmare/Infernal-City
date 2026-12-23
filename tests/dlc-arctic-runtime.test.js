'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { start: startRun, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const ID = 'cryo_bastion';
const start = options => startRun(ID, options);
const calm = enemy => Object.assign(enemy, { speed: 0, baseSpeed: 0 });
const tank = enemy => Object.assign(enemy, { hp: 1e6, maxHp: 1e6 });
// Arme muette et Citadelle solide : seul l’effet testé agit.
const quiet = engine => {
  Object.values(engine.weapons).forEach(weapon => { weapon.level = 0; });
  engine.citadel.hp = engine.citadel.maxHp = 1e6;
};
const cast = (engine, x, y) => {
  engine.abilityCooldownTimer = 0;
  assert.equal(engine.triggerHeroAbility().ok, true);
  assert.equal(engine.executeHeroAbilityAt(x, y).ok, true);
};
// Une unité au large de la fourche d’une route, prête à choisir son chemin.
const atFork = (engine, map, type, route) => {
  const [[ax, ay], [x, y]] = map.roads[route][1].slice(1, 3);
  const t = 20 / Math.hypot(ax - x, ay - y);
  return engine.spawnEnemy(type, route, { x: x + ((ax - x) * t), y: y + ((ay - y) * t), waypointIndex: 2, countForWave: false });
};

test('plaque à quai : la troupe coupe par la passe ; plaque au large : elle fait le détour', () => {
  const arrival = clock => {
    const { engine, pack } = start({ launch: true });
    quiet(engine);
    engine.dlcRun.clock = clock;
    const [map] = pack.maps;
    const enemy = tank(atFork(engine, map, 'arctic_ice_revenant', 0));
    let time = 0;
    while (engine.enemies.includes(enemy) && time < 11 - (clock % 11)) { step(engine, 0.1); time += 0.1; }
    return { path: enemy.dlcPath, time };
  };
  const open = arrival(0);
  const shut = arrival(11);
  assert.equal(open.path, 'passage');
  assert.equal(shut.path, 'detour');
  assert.ok(shut.time > open.time + 2, `le détour retarde la troupe : ${open.time} s contre ${shut.time} s`);
});

test('la plaque qui s’écarte jette à l’eau qui la traverse, sauf ce qui vole', () => {
  const { engine, pack } = start({ launch: true });
  quiet(engine);
  const [map] = pack.maps;
  const [north] = map.leads;
  engine.dlcRun.clock = map.period - 0.5;
  const at = type => Object.assign(tank(calm(engine.spawnEnemy(type, 0, { x: north.x, y: north.y, waypointIndex: 3, countForWave: false }))));
  const walker = at('arctic_ice_revenant');
  const drone = at('arctic_frost_drone');
  step(engine, 0.3);
  assert.equal(walker.hp, 1e6);
  step(engine, 0.4);
  assert.ok(walker.hp < 1e6 && walker.y < north.y - map.thick, 'rejetée sur la rive du large');
  assert.equal(walker.dlcPath, 'detour');
  assert.ok(walker.slowTimer > 0);
  assert.equal(drone.hp, 1e6);
  assert.equal(engine.validateDefensePlacement(north.x + 60, north.y).ok, false, 'on ne bâtit pas sur l’eau');
});

test('un sapeur amarre une plaque, le marteau d’Astrid la coule', () => {
  const { engine, pack } = start({ launch: true, hero: 'astrid' });
  quiet(engine);
  const [map] = pack.maps;
  const { dlcRun: run } = engine;
  const sapper = tank(calm(spawn(engine, 'arctic_thermal_sapper', map.leads[1].x + 90, map.leads[1].y)));
  step(engine, 2.8);
  assert.ok(run.anchored[1] > 0, 'amarrée');
  assert.equal(run.floes.open[1], true, 'passe ouverte hors de son tour');
  engine.killEnemy(sapper);
  const troop = tank(calm(spawn(engine, 'arctic_plow_ram', map.leads[1].x, map.leads[1].y)));
  cast(engine, map.leads[1].x, map.leads[1].y);
  assert.ok(troop.stunTimer > 0);
  assert.equal(run.anchored[1], 0);
  step(engine, 0.1);
  assert.equal(run.floes.open[1], false);
  assert.equal(troop.dlcPath, 'detour');
  step(engine, 1.5);
  assert.ok(troop.slowTimer > 0, 'la crevasse ralentit encore');
});

test('le front gèle le côté exposé ; un conduit chaud protège, une vanne déplace la chaleur', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const map = pack.maps[1];
  const { dlcRun: run } = engine;
  assert.deepEqual(plain(run.heat), [0, 1]);
  const warm = build(loaded, 'icebreaker_cannon', 430, 280);
  const bare = build(loaded, 'icebreaker_cannon', 770, 280);
  const south = build(loaded, 'icebreaker_cannon', 430, 600);
  // Trois vannes plus tard, le nord-est n’est plus chauffé.
  engine.buildSelectedTowerAt(...map.conduits[2].pipe[1]);
  engine.buildSelectedTowerAt(...map.conduits[0].pipe[1]);
  assert.deepEqual(plain(run.heat), [2, 0], 'deux conduits au plus, le plus ancien s’éteint');
  assert.equal(engine.placedTowers.length, 3, 'une vanne n’est pas un emplacement');
  run.clock = map.period - map.blow;
  step(engine, map.blow - 0.2);
  assert.ok(bare.disabledTimer > 0 && bare.frozenTimer > 0, 'gelée');
  assert.equal(warm.frost || 0, 0);
  assert.equal(south.frost || 0, 0, 'le front du nord épargne le sud');
  engine.buildSelectedTowerAt(...map.conduits[1].pipe[1]);
  step(engine, 0.1);
  assert.ok(bare.disabledTimer <= 0, 'le conduit rallumé dégage la glace');
});

test('la Balise Boréale renforce ses voisines et freine le gel ; sa variante magenta l’annule', () => {
  const loaded = start({ launch: true });
  const { engine } = loaded;
  quiet(engine);
  const tower = build(loaded, 'icebreaker_cannon', 400, 500);
  const target = tank(calm(spawn(engine, 'arctic_thermal_sapper', 300, 640)));
  const hit = () => { const { hp } = target; engine.damageEnemyFromDefense(tower, target, 100); return hp - target.hp; };
  const alone = hit();
  const beacon = build(loaded, 'boreal_beacon', 340, 540);
  assert.ok(Math.abs((hit() / alone) - 1.18) < 0.001);
  const drone = type => engine.dlcRun.pack.enemies.arctic_frost_drone[type];
  const flyer = tank(calm(spawn(engine, 'arctic_frost_drone', 430, 600)));
  flyer.dlcAim = tower;
  drone('done')(engine, engine.dlcRun, flyer, drone('cast'));
  assert.equal(tower.frost, drone('cast').frost / 2);
  tower.frost = 0;
  beacon.specializationId = 'beacon_magenta';
  drone('done')(engine, engine.dlcRun, flyer, drone('cast'));
  assert.equal(tower.frost, 0);
  beacon.disabledTimer = 2;
  assert.ok(Math.abs(hit() - alone) < 0.001, 'éteinte, elle n’aide plus');
});

test('le Canon Brise-Glace fait éclater une cible ralentie', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  const tower = build(loaded, 'icebreaker_cannon', 400, 500);
  quiet(engine);
  const target = tank(calm(spawn(engine, 'arctic_thermal_sapper', 330, 640)));
  const shot = () => { const { hp } = target; tower.timer = -1e9; engine.fireTower(tower, target); step(engine, 0.6); return hp - target.hp; };
  const cold = shot();
  assert.ok(target.slowTimer > 0);
  const brittle = shot();
  assert.ok(Math.abs((brittle / cold) - pack.towers.icebreaker_cannon.shatter) < 0.02, `${cold} puis ${brittle}`);
});

test('le laser traverse la file et ralentit ; la Couronne ajoute des rayons', () => {
  const { engine } = start({ launch: true });
  const weapon = engine.weapons.cryo_laser;
  assert.equal(weapon.level, 2);
  const [first, second, side] = [[820, 400], [900, 400], [600, 640]].map(([x, y]) => tank(calm(spawn(engine, 'arctic_plow_ram', x, y))));
  engine.fireWeapon(weapon, first);
  assert.ok(first.hp < 1e6 && second.hp < 1e6);
  assert.equal(first.slowSpeedMultiplier, 0.8);
  assert.equal(side.hp, 1e6);
  weapon.isEvolved = true;
  engine.fireWeapon(weapon, first);
  assert.ok(side.hp < 1e6);
});

test('Katya : le dôme abrite et arrête les tirs ; la nuit aveugle, l’aube frappe', () => {
  const loaded = start({ launch: true, hero: 'katya' });
  const { engine } = loaded;
  quiet(engine);
  const tower = build(loaded, 'icebreaker_cannon', 400, 500);
  Object.assign(tower, { disabledTimer: 5, frost: 80, timer: -1e9 });
  const { hp } = tower;
  engine.enemyBullets.push({ x: 420, y: 510, vx: 0, vy: 0, damage: 5, radius: 7, color: '#fff' });
  cast(engine, 400, 500);
  step(engine, 0.1);
  assert.equal(tower.disabledTimer, 0);
  assert.equal(tower.frost, 0);
  assert.equal(engine.enemyBullets.length, 0);
  engine.dlcRun.patches.push({ x: tower.x, y: tower.y, radius: 80, frost: 60, left: 3, total: 3 });
  step(engine, 2);
  assert.equal(tower.frost, 0);
  assert.equal(tower.hp, hp);

  const walker = tank(spawn(engine, 'arctic_ice_revenant', 1000, 260));
  const measure = () => { const { x, y } = walker; step(engine, 0.5); return Math.hypot(walker.x - x, walker.y - y); };
  const day = measure();
  const monolith = tank(calm(spawn(engine, 'arctic_walking_monolith', 430, 640)));
  engine.applySelectedHeroUltimate();
  assert.ok(measure() < day * 0.6);
  step(engine, 4);
  assert.equal(monolith.dlcCast.windup, 0, 'aucun ancrage de nuit');
  assert.equal(monolith.hp, 1e6);
  step(engine, 2);
  assert.ok(monolith.hp < 1e6, 'l’aube frappe tout le terrain');
});

test('la faille d’Astrid s’ouvre vers le plus dense, retient le sol et mord six secondes', () => {
  const { engine } = start({ launch: true, hero: 'astrid' });
  quiet(engine);
  const pack = [0, 1, 2].map(index => tank(calm(spawn(engine, 'arctic_rime_hound', 860 + (index * 30), 400))));
  const away = tank(calm(spawn(engine, 'arctic_rime_hound', 300, 400)));
  engine.applySelectedHeroUltimate();
  assert.ok(pack.every(enemy => enemy.hp < 1e6 && enemy.stunTimer > 0));
  assert.equal(away.hp, 1e6);
  const { hp } = pack[0];
  step(engine, 3);
  assert.ok(pack[0].hp < hp);
  step(engine, 3.2);
  assert.equal(engine.dlcRun.rift, null);
});

test('les huit unités tiennent leur rôle', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  assert.equal(Object.keys(pack.enemies).length, pack.source.enemiesCount);
  assert.equal(pack.source.enemies.length, 8);
  quiet(engine);
  const tower = build(loaded, 'icebreaker_cannon', 400, 500);
  tower.damage = 0;
  tower.timer = -1e9;

  // Molosse : la meute court plus vite que l’isolé.
  const pace = pack.enemies.arctic_rime_hound;
  const lone = calm(spawn(engine, 'arctic_rime_hound', 1000, 200));
  assert.equal(pace.update(engine, engine.dlcRun, lone, 0, pace), 1);
  const mate = calm(spawn(engine, 'arctic_rime_hound', 1020, 210));
  assert.ok(pace.update(engine, engine.dlcRun, lone, 0, pace) > 1.1);
  engine.killEnemy(lone);
  engine.killEnemy(mate);

  // Bélier : paré de face, pleine force de dos.
  const ram = tank(calm(spawn(engine, 'arctic_plow_ram', 330, 640)));
  const hit = () => { const { hp } = ram; engine.damageEnemyFromDefense(tower, ram, 100); return hp - ram.hp; };
  ram.facingAngle = Math.atan2(tower.y - ram.y, tower.x - ram.x);
  const front = hit();
  ram.facingAngle += Math.PI;
  assert.ok(Math.abs((front / hit()) - 0.35) < 0.01);
  engine.killEnemy(ram);

  // Drone : deux jets gèlent la tour.
  const drone = tank(calm(spawn(engine, 'arctic_frost_drone', 400, 600)));
  step(engine, 2.4);
  assert.ok(tower.frost > 30 && !(tower.disabledTimer > 0));
  step(engine, 6);
  assert.ok(tower.frostGrace > 0, 'prise dans la glace');
  engine.killEnemy(drone);

  // Gisant : un premier coup fatal l’enferme, il se relève ; bloc brisé, il ne revient pas.
  const raised = calm(spawn(engine, 'arctic_ice_revenant', 1000, 250));
  engine.damageEnemy(raised, 1e5);
  assert.equal(raised.dead, false);
  assert.ok(raised.dlcBlock > 0);
  step(engine, 3.8);
  assert.ok(raised.hp >= raised.maxHp * 0.49);
  engine.damageEnemy(raised, 1e5);
  assert.equal(raised.dead, true);
  const broken = calm(spawn(engine, 'arctic_ice_revenant', 1000, 250));
  engine.damageEnemy(broken, 1e5);
  engine.damageEnemy(broken, 1e5);
  assert.equal(broken.dead, true, 'le bloc se brise');

  // Phalène : elle dissipe ralentissement et étourdissement.
  const moth = calm(spawn(engine, 'arctic_aurora_moth', 1000, 200));
  const friend = tank(calm(spawn(engine, 'arctic_plow_ram', 1000, 260)));
  Object.assign(friend, { stunTimer: 3, slowTimer: 3, slowSpeedMultiplier: 0.4 });
  step(engine, 0.1);
  assert.deepEqual([friend.stunTimer, friend.slowTimer], [0, 0]);
  engine.killEnemy(moth);
  engine.killEnemy(friend);

  // Monolithe : ancré, il encaisse peu, puis givre autour de lui.
  Object.assign(tower, { frost: 0, frostGrace: 0, disabledTimer: 0, frozenTimer: 0 });
  const monolith = tank(calm(spawn(engine, 'arctic_walking_monolith', 390, 612)));
  step(engine, 2.7);
  assert.ok(monolith.dlcCast.windup > 0);
  const { hp } = monolith;
  engine.damageEnemy(monolith, 100);
  assert.ok(Math.abs((hp - monolith.hp) - 25) < 0.01);
  step(engine, 2.4);
  assert.ok(tower.frost > 40);
  engine.killEnemy(monolith);

  // Obusier : zone annoncée, puis nappe qui gèle.
  Object.assign(tower, { frost: 0, hp: tower.maxHp });
  const howitzer = tank(calm(spawn(engine, 'arctic_glacier_howitzer', 200, 640)));
  step(engine, 1.8);
  assert.ok(engine.dlcRun.strikes.some(zone => zone.label === 'OBUS'));
  assert.equal(tower.hp, tower.maxHp);
  step(engine, 2.4);
  assert.ok(tower.hp < tower.maxHp && engine.dlcRun.patches.length === 1 && tower.frost > 0);
  engine.killEnemy(howitzer);
});

test('Skadi se voile derrière ses phalènes puis fige les plaques ; la Tsarine éteint les conduits', () => {
  const loaded = start({ wave: 5, launch: true });
  const first = loaded.engine;
  quiet(first);
  const tower = build(loaded, 'icebreaker_cannon', 400, 500);
  Object.assign(tower, { damage: 0, timer: -1e9 });
  const skadi = tank(spawn(first, 'skadi_prism', 860, 330));
  const hit = () => { const { hp } = skadi; first.damageEnemyFromDefense(tower, skadi, 1000); return hp - skadi.hp; };
  step(first, 3);
  const veiledHit = hit();
  assert.ok(first.enemies.some(enemy => enemy.type === 'arctic_aurora_moth'));
  first.enemies.filter(enemy => enemy !== skadi).forEach(enemy => first.killEnemy(enemy));
  assert.ok(Math.abs((veiledHit / hit()) - 0.35) < 0.01);
  skadi.hp = skadi.maxHp * 0.5;
  let guard = 0;
  while (!(tower.frost > 0 || tower.frostGrace > 0) && guard++ < 200) step(first, 0.1);
  assert.ok(guard < 200, 'les stalactites givrent');
  skadi.hp = skadi.maxHp * 0.2;
  guard = 0;
  while (!(first.dlcRun.solstice > 0) && guard++ < 200) step(first, 0.1);
  step(first, 0.1);
  assert.deepEqual(plain(first.dlcRun.floes.open), [true, true, true, true]);
  first.killEnemy(skadi);
  assert.equal(first.dlcRun.solstice, 0);

  const { engine, pack } = start({ wave: 10, launch: true });
  quiet(engine);
  const tsarine = tank(spawn(engine, 'cryo_valkyr', 930, 370));
  tsarine.hp = tsarine.maxHp * 0.5;
  guard = 0;
  while (!engine.dlcRun.strikes.some(zone => zone.label === 'AURORE') && guard++ < 150) step(engine, 0.1);
  assert.equal(engine.dlcRun.strikes.filter(zone => zone.source === tsarine).length, 7, 'éventail de sept lames');
  tsarine.hp = tsarine.maxHp * 0.2;
  guard = 0;
  while (engine.dlcRun.heat.length && guard++ < 250) step(engine, 0.1);
  assert.equal(engine.dlcRun.heat.length, 0);
  assert.ok(engine.dlcRun.zero > 0);
  engine.buildSelectedTowerAt(...pack.maps[1].conduits[3].pipe[1]);
  assert.deepEqual(plain(engine.dlcRun.heat), [3]);
  assert.equal(pack.waves[9].boss, 'cryo_valkyr');
});

test('la vague 5 mène à la Centrale, la reprise s’y rouvre et la chaleur passe d’une vague à l’autre', () => {
  const { engine, pack } = start({ wave: 5, launch: true });
  finishWave(engine);
  assert.equal(engine.worldLayout.id, 'arctic_centrale_polaire');
  assert.equal(engine.savedRunCheckpoint.selectedLayoutId, 'arctic_centrale_polaire');
  engine.isPaused = false;
  engine.buildSelectedTowerAt(...pack.maps[1].conduits[2].pipe[1]);
  assert.deepEqual(plain(engine.dlcRun.heat), [1, 2], 'réglable entre deux vagues');
  for (let guard = 0; guard < 4000 && !engine.waveActive; guard++) { engine.isPaused = false; engine.update(1 / 30); }
  finishWave(engine);
  assert.deepEqual(plain(engine.dlcRun.heat), [1, 2]);
});
