'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { start: startRun, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const ID = 'brass_palace';
const start = options => startRun(ID, options);
const calm = enemy => Object.assign(enemy, { speed: 0, baseSpeed: 0 });
const tank = enemy => Object.assign(enemy, { hp: 1e6, maxHp: 1e6 });
const quiet = engine => {
  Object.values(engine.weapons).forEach(weapon => { weapon.level = 0; });
  engine.citadel.hp = engine.citadel.maxHp = 1e6;
};
const cast = (engine, x, y) => {
  engine.abilityCooldownTimer = 0;
  assert.equal(engine.triggerHeroAbility().ok, true);
  assert.equal(engine.executeHeroAbilityAt(x, y).ok, true);
};
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const shown = engine => {
  const lines = [];
  engine.showFeedback = text => lines.push(text);
  return lines;
};

test('une chaudière touchée vide sa vapeur dans son couloir, d’autant plus fort que la pression est haute', () => {
  const { engine, pack } = start({ launch: true });
  quiet(engine);
  const [fonderie] = pack.maps;
  const east = fonderie.boilers[1];
  const blast = pressure => {
    engine.enemies = [];
    const inside = tank(calm(spawn(engine, 'brute', 880, 387)));
    const outside = tank(calm(spawn(engine, 'brute', 880, 250)));
    engine.dlcRun.boilers[1].pressure = pressure;
    engine.buildSelectedTowerAt(east.x, east.y);
    assert.deepEqual([outside.x, outside.hp], [880, 1e6]);
    assert.equal(engine.dlcRun.boilers[1].pressure, 0);
    return { damage: 1e6 - inside.hp, push: inside.x - 880 };
  };
  const placed = engine.placedTowers.length;
  const half = blast(0.5);
  const full = blast(1);
  assert.equal(engine.placedTowers.length, placed, 'aucune tour posée sur la chaudière');
  assert.ok(half.damage > 0 && half.push > 0);
  assert.ok(full.damage > half.damage * 2 && full.push > half.push);

  const said = shown(engine);
  engine.dlcRun.boilers[1].pressure = 0.05;
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.match(said[0], /pas assez de pression/u);
  assert.equal(engine.dlcRun.boilers[1].pressure, 0.05);
  const { aimsAt } = pack.hooks;
  assert.equal(aimsAt(engine, engine.dlcRun, fonderie, { x: east.x + 10, y: east.y }), true, 'pas de fantôme de tour dessus');
  assert.equal(aimsAt(engine, engine.dlcRun, fonderie, { x: 430, y: 260 }), false);
});

test('la pression dope les tours proches ; laissée au rouge, la chaudière explose sur elles puis se répare', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const [fonderie] = pack.maps;
  const near = build(loaded, 'steam_gatling', 790, 255);
  const far = build(loaded, 'steam_gatling', 430, 260);
  assert.ok(gap(near, fonderie.boilers[1]) < fonderie.burst.radius && gap(far, fonderie.boilers[1]) > fonderie.reach);
  const foe = tank(calm(spawn(engine, 'brute', 1000, 600)));
  const hit = tower => {
    const { hp } = foe;
    engine.damageEnemyFromDefense(tower, foe, 100);
    return hp - foe.hp;
  };
  engine.dlcRun.boilers.forEach(state => { state.pressure = 0; });
  const base = hit(near);
  engine.dlcRun.boilers[1].pressure = 1;
  assert.ok(Math.abs((hit(near) / base) - 1.3) < 0.02);
  assert.ok(Math.abs((hit(far) / base) - 1) < 0.02);

  engine.enemies = [foe];
  Object.assign(engine.dlcRun.boilers[1], { pressure: 0.999, hot: 0 });
  step(engine, 1);
  assert.ok(engine.dlcRun.boilers[1].hot > 0 && near.hp === near.maxHp, 'l’explosion est annoncée');
  step(engine, fonderie.grace);
  assert.ok(near.hp < near.maxHp && near.disabledTimer > 0);
  assert.equal(far.hp, far.maxHp);
  assert.ok(engine.dlcRun.boilers[1].broken > 0);
  step(engine, fonderie.burst.repair + 1);
  assert.equal(engine.dlcRun.boilers[1].broken, 0);
  assert.ok(engine.dlcRun.boilers[1].pressure > 0);
});

test('à l’étage, une tour frappe à 60 % sauf depuis un belvédère', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const pont = pack.maps[1];
  const [balcony] = pont.belvederes;
  const high = build(loaded, 'steam_gatling', balcony.x, balcony.y);
  const deck = build(loaded, 'steam_gatling', 880, 340);
  const walker = tank(calm(spawn(engine, 'brute', 860, 198)));
  const below = tank(calm(engine.spawnEnemy('brute', 0, { x: 600, y: 60, waypointIndex: 1, countForWave: false })));
  const hit = (tower, foe) => {
    const { hp } = foe;
    engine.damageEnemyFromDefense(tower, foe, 100);
    return hp - foe.hp;
  };
  const base = hit(deck, below);
  assert.ok(Math.abs((hit(deck, walker) / base) - pont.high) < 0.02);
  assert.ok(Math.abs((hit(high, walker) / base) - pont.level) < 0.02);
  assert.ok(Math.abs((hit(high, below) / base) - 1) < 0.02);
  const flyer = tank(calm(spawn(engine, 'brass_bomber_ornithopter', 860, 198)));
  assert.ok(Math.abs((hit(deck, flyer) / base) - 1) < 0.02, 'un volant n’est pas sur la passerelle');
  assert.equal(engine.validateDefensePlacement(860, 198).ok, false);
});

test('trop de poids sur la travée : elle cède, blesse, étourdit et renvoie la troupe sur la route du bas', () => {
  const { engine, pack } = start({ wave: 6, launch: true });
  quiet(engine);
  const pont = pack.maps[1];
  const put = (x, y = 178) => calm(engine.spawnEnemy('brass_boiler_colossus', 1, { x, y, waypointIndex: 5, countForWave: false }));
  const first = put(560);
  const second = put(640);
  step(engine, 0.1);
  assert.equal(engine.dlcRun.gangways[0].load, 10);
  assert.equal(engine.dlcRun.gangways[0].broken, 0);
  const { hp } = first;
  engine.dlcRun.braced = 5;
  const third = put(600);
  step(engine, 0.1);
  assert.equal(engine.dlcRun.gangways[0].broken, 0, 'renforcée, elle tient');
  engine.dlcRun.braced = 0;
  step(engine, 0.05);
  assert.ok(engine.dlcRun.gangways[0].broken > pont.repair - 0.2);
  [first, second, third].forEach(enemy => {
    assert.ok(enemy.stunTimer > 0 && enemy.dlcDeck);
    assert.deepEqual(plain(enemy.routePolyline), plain(engine.spawnRoutes[0].polyline));
  });
  assert.ok(first.hp + first.shield < hp + first.maxShield);
  // Les suivants trouvent le vide : ils descendent, sans dégâts.
  const late = put(700, 182);
  const fresh = late.hp + late.shield;
  step(engine, 0.1);
  assert.equal(late.dlcDeck, true);
  assert.equal(late.hp + late.shield, fresh);
  assert.equal(engine.dlcRun.gangways[1].broken, 0);
});

test('Vivienne : la surcharge presse les tours puis purge ; sous pression, un mort éclate sur ses voisins', () => {
  const loaded = start({ launch: true, hero: 'vivienne' });
  const { engine } = loaded;
  quiet(engine);
  const tower = build(loaded, 'steam_gatling', 790, 255);
  const foe = tank(calm(spawn(engine, 'brute', tower.x + 60, tower.y - 60)));
  const shots = seconds => {
    let count = 0;
    const fire = engine.fireTower;
    engine.fireTower = () => { count++; };
    step(engine, seconds);
    engine.fireTower = fire;
    return count;
  };
  const normal = shots(3);
  cast(engine, tower.x, tower.y);
  assert.ok(tower.hp < tower.maxHp && tower.hp > 0);
  assert.ok(shots(3) > normal * 1.5);
  const before = foe.hp;
  shots(3.2);
  assert.ok(foe.hp < before, 'la purge brûle ce qui entoure la tour');
  assert.ok(!(tower.brassBoost > 0));

  engine.enemies = [];
  engine.placedTowers = [];
  const victim = calm(spawn(engine, 'brute', 900, 600));
  const neighbour = tank(calm(spawn(engine, 'brute', 940, 600)));
  engine.applySelectedHeroUltimate();
  step(engine, 0.1);
  engine.damageEnemy(victim, 1e7);
  step(engine, 0.1);
  assert.ok(neighbour.hp < 1e6);
  const kept = neighbour.hp;
  engine.damageEnemy(neighbour, 1000);
  step(engine, 6.2);
  assert.equal(engine.dlcRun.pressurized, null);
  assert.ok(neighbour.hp < kept - 1500, 'le survivant rend la pression accumulée');
});

test('Clarisse : la griffe repose loin en arrière sur la route ; le carillon rembobine toute la troupe', () => {
  const { engine } = start({ launch: true, hero: 'clarisse' });
  quiet(engine);
  const target = tank(spawn(engine, 'brute', 800, 387));
  const speed = target.speed;
  cast(engine, 800, 387);
  assert.ok(target.hp < 1e6);
  step(engine, 1.2);
  assert.ok(target.x > 1050, 'reposée vers sa porte');
  assert.equal(engine.dlcRun.claws.length, 0);
  assert.equal(target.speed, speed);

  const before = target.x;
  const { hp } = target;
  engine.applySelectedHeroUltimate();
  step(engine, 4.6);
  assert.equal(engine.dlcRun.carillon, null);
  assert.ok(target.x > before - 5, 'quatre coups annulent sa marche');
  assert.ok(target.hp <= hp - 600);
});

test('la Gatling s’arrête pour souffler ; deux bobines tendent un fil qui brûle et freine', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const gatling = build(loaded, 'steam_gatling', 790, 255);
  const near = tank(calm(spawn(engine, 'brute', gatling.x + 70, gatling.y - 40)));
  const beside = tank(calm(spawn(engine, 'brute', gatling.x - 40, gatling.y - 90)));
  for (let index = 0; index < pack.towers.steam_gatling.heatLimit; index++) engine.fireTower(gatling, near);
  assert.ok(gatling.brassPurge > 0 && gatling.brassHeat === 0);
  assert.ok(beside.hp < 1e6 && beside.slowTimer > 0, 'le souffle touche ce qu’elle ne visait pas');
  const frozen = near.hp;
  step(engine, 0.5);
  assert.equal(near.hp, frozen, 'silencieuse pendant le souffle');

  engine.enemies = [];
  engine.placedTowers = [];
  const left = build(loaded, 'copper_tesla', 940, 300);
  const right = build(loaded, 'copper_tesla', 940, 480);
  [left, right].forEach(tower => { tower.fireRate = 1e9; });
  const crossing = tank(calm(spawn(engine, 'brute', 940, 387)));
  step(engine, 1);
  assert.equal(engine.dlcRun.wires.length, 1);
  assert.ok(crossing.hp < 1e6 && crossing.slowTimer > 0);
  right.disabledTimer = 5;
  step(engine, 0.1);
  assert.equal(engine.dlcRun.wires.length, 0, 'une bobine éteinte coupe le fil');
});

test('le mousquet ricoche sur deux voisins, quatre une fois évolué, avec la foudre', () => {
  const { engine } = start({ launch: true });
  const weapon = engine.weapons.voltaic_musket;
  assert.equal(weapon.level, 2);
  const volley = evolved => {
    engine.enemies = [];
    const line = Array.from({ length: 6 }, (_, index) => tank(calm(spawn(engine, 'brute', 800 + (index * 60), 600))));
    Object.assign(weapon, { level: 2, isEvolved: evolved });
    engine.fireWeapon(weapon, line[0]);
    Object.values(engine.weapons).forEach(entry => { entry.level = 0; });
    step(engine, 2.5);
    return line.filter(enemy => enemy.hp < 1e6).length;
  };
  assert.equal(volley(false), 3);
  assert.equal(volley(true), 6);
});

test('les huit automates tiennent leur rôle', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  assert.equal(Object.keys(pack.enemies).length, pack.source.enemiesCount);
  assert.equal(new Set(Object.values(pack.enemies).map(enemy => enemy.role)).size, 8);
  quiet(engine);
  const reset = () => { engine.enemies = []; engine.dlcRun.wrecks = []; engine.dlcRun.strikes = []; };
  const pace = (enemy, seconds = 0.5) => {
    const { x } = enemy;
    step(engine, seconds);
    return x - enemy.x;
  };

  const footman = tank(spawn(engine, 'brass_key_footman', 1100, 387));
  const wound = pace(footman);
  footman.dlcSpring = 0;
  assert.ok(wound > pace(footman) * 1.8, 'la clé dévidée, il traîne');
  calm(footman);
  const winder = tank(calm(spawn(engine, 'brass_grand_winder', footman.x + 30, 340)));
  step(engine, 3.7);
  assert.ok(footman.dlcSpring > 0.8 && footman.dlcHaste > 0, 'la remonteuse rend l’élan');
  assert.ok(winder.dlcHaste === undefined);

  reset();
  const tower = build(loaded, 'steam_gatling', 790, 255);
  tower.fireRate = 1e9;
  const colossus = tank(calm(spawn(engine, 'brass_boiler_colossus', 860, 260)));
  for (let index = 0; index < 29; index++) engine.damageEnemy(colossus, 1);
  assert.equal(engine.dlcRun.strikes.length, 0);
  engine.damageEnemy(colossus, 1);
  assert.equal(engine.dlcRun.strikes[0].label, 'SOUPAPE');
  step(engine, 1.4);
  assert.ok(tower.disabledTimer > 0);

  reset();
  Object.assign(tower, { disabledTimer: 0, hp: tower.maxHp });
  const pavise = tank(calm(spawn(engine, 'brass_pavise_bearer', 900, 255)));
  const hit = angle => {
    pavise.facingAngle = angle;
    const { hp } = pavise;
    engine.damageEnemyFromDefense(tower, pavise, 100);
    return hp - pavise.hp;
  };
  const back = hit(0);
  assert.ok(Math.abs((hit(Math.PI) / back) - 0.3) < 0.02, 'de face');
  assert.ok(Math.abs((hit(Math.PI / 2) / back) - 1) < 0.02, 'de flanc');

  reset();
  tank(calm(spawn(engine, 'brass_bomber_ornithopter', tower.x + 60, tower.y)));
  step(engine, 1.8);
  assert.ok(tower.hp < tower.maxHp, 'la bombe touche la tour survolée');

  reset();
  const mast = tank(calm(spawn(engine, 'brass_walking_rod', 900, 300)));
  const covered = tank(calm(spawn(engine, 'brute', 940, 300)));
  step(engine, 0.1);
  const turret = { type: 'bullet', x: 800, y: 260, range: 260 };
  assert.equal(engine.canDefenseTargetEnemy(turret, covered), false);
  assert.equal(engine.canDefenseTargetEnemy(turret, mast), true);
  assert.equal(engine.canDefenseTargetEnemy({ ...turret, type: 'missile' }, covered), true);
  assert.equal(engine.canDefenseTargetEnemy({ ...turret, range: 60 }, covered), true, 'mât hors de portée : il n’attire rien');

  reset();
  const gyro = tank(spawn(engine, 'brass_steam_gyrocycle', 1100, 387));
  const free = pace(gyro);
  Object.assign(gyro, { stunTimer: 5, slowTimer: 5, slowSpeedMultiplier: 0.2 });
  assert.ok(Math.abs(pace(gyro) - free) < 2);

  reset();
  const fallen = calm(spawn(engine, 'brass_pavise_bearer', 1000, 500));
  engine.killEnemy(fallen);
  assert.equal(engine.dlcRun.wrecks.length, 1);
  tank(calm(spawn(engine, 'brass_scrap_collector', 1040, 500)));
  engine.enemies = engine.enemies.filter(enemy => !enemy.dead);
  step(engine, 3.5);
  const raised = engine.enemies.find(enemy => enemy.type === 'brass_pavise_bearer');
  assert.ok(raised.dlcRebuilt && raised.authoredReward === 0 && raised.maxHp < fallen.maxHp);
  engine.killEnemy(raised);
  assert.equal(engine.dlcRun.wrecks.length, 0, 'on ne relève pas deux fois la même épave');
});

test('Valva embrume les tours et pousse les feux ; la vapeur chasse son nuage', () => {
  const loaded = start({ wave: 5, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const tower = build(loaded, 'steam_gatling', 790, 255);
  tower.fireRate = 1e9;
  const valva = tank(calm(spawn(engine, 'duchess_valva', 960, 600)));
  engine.dlcRun.boilers.forEach(state => { state.pressure = 0; });
  step(engine, 2);
  assert.equal(engine.dlcRun.strikes.filter(zone => zone.source === valva).length, pack.bosses.duchess_valva.signatures[0].steps);
  valva.hp = valva.maxHp * 0.5;
  step(engine, 9);
  const { clouds } = engine.dlcRun;
  assert.ok(clouds.some(cloud => gap(cloud, tower) < 5));
  const seen = tank(calm(engine.spawnEnemy('brute', 0, { x: tower.x + 220, y: tower.y - 60, waypointIndex: 2, countForWave: false })));
  const target = () => {
    let found = false;
    const { fireTower } = engine;
    engine.fireTower = (_, enemy) => { found = found || enemy === seen; };
    engine.enemies = [seen];
    Object.assign(tower, { fireRate: 100, timer: 1000, disabledTimer: 0 });
    step(engine, 0.05);
    engine.fireTower = fireTower;
    return found;
  };
  assert.equal(target(), false, 'dans le nuage, la portée tombe');
  engine.dlcRun.boilers[2].pressure = 0.5;
  engine.buildSelectedTowerAt(pack.maps[0].boilers[2].x, pack.maps[0].boilers[2].y);
  assert.equal(engine.dlcRun.clouds.length, 0);
  assert.equal(target(), true);

  tower.fireRate = 1e9;
  engine.enemies = [valva];
  valva.hp = valva.maxHp * 0.2;
  engine.dlcRun.boilers.forEach(state => Object.assign(state, { pressure: 0, hot: 0, broken: 0 }));
  step(engine, 2);
  valva.dlcSignature.cooldown = 0.1;
  step(engine, 1);
  assert.ok(engine.dlcRun.boilers[0].pressure > (3 / pack.maps[0].fillSeconds) + 0.35);
});

test('Brass-Queen relève les siens, tourne ses jets puis renforce les passerelles', () => {
  const loaded = start({ wave: 10, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  build(loaded, 'steam_gatling', 880, 340).fireRate = 1e9;
  const wreck = calm(engine.spawnEnemy('brass_pavise_bearer', 0, { x: 640, y: 60, waypointIndex: 1, countForWave: false }));
  engine.killEnemy(wreck);
  const queen = tank(calm(spawn(engine, 'brass_queen', 960, 300)));
  step(engine, 2);
  assert.ok(engine.enemies.some(enemy => enemy.dlcRebuilt));
  assert.equal(engine.enemies.filter(enemy => enemy.type === 'brass_key_footman').length, 5);
  queen.hp = queen.maxHp * 0.5;
  let arms = 0;
  for (let index = 0; index < 120; index++) {
    step(engine, 0.1);
    arms = Math.max(arms, engine.dlcRun.strikes.filter(zone => zone.source === queen && zone.x2 !== undefined).length);
  }
  assert.equal(arms, pack.bosses.brass_queen.signatures[1].arms);
  queen.hp = queen.maxHp * 0.2;
  step(engine, 9);
  assert.ok(engine.dlcRun.braced > 0);
  engine.killEnemy(queen);
  assert.equal(engine.dlcRun.braced, 0);
});

test('la vague 5 mène au Pont, passerelles et chaudières remises à neuf, et la reprise s’y rouvre', () => {
  const { engine } = start({ wave: 5, launch: true });
  engine.dlcRun.gangways[0].broken = 5;
  finishWave(engine);
  assert.equal(engine.worldLayout.id, 'brass_pont_des_dirigeables');
  assert.deepEqual(plain(engine.dlcRun.gangways), [{ load: 0, broken: 0 }, { load: 0, broken: 0 }]);
  assert.equal(engine.savedRunCheckpoint.selectedLayoutId, 'brass_pont_des_dirigeables');
});
