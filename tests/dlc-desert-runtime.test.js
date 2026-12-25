'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { start: startRun, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const ID = 'glass_desert';
const start = options => startRun(ID, options);
const calm = enemy => Object.assign(enemy, { speed: 0, baseSpeed: 0 });
const tank = enemy => Object.assign(enemy, { hp: 1e6, maxHp: 1e6 });
const dummy = (engine, type, x, y) => tank(calm(spawn(engine, type, x, y)));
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
const lost = enemy => enemy.maxHp - enemy.hp;
const near = (actual, expected, message) => assert.ok(Math.abs(actual - expected) < 1, `${message || ''} ${actual} ≈ ${expected}`);
const along = (mirror, aim, reach) => [mirror.x + (Math.cos(mirror.angles[aim]) * reach), mirror.y + (Math.sin(mirror.angles[aim]) * reach)];

// Portée du pas en cours : le socle l’applique aux tours, puis rend la vraie valeur.
const reachOf = (engine, pack, tower) => {
  const map = pack.maps.find(entry => entry.id === engine.worldLayout.id);
  return tower.range * pack.hooks.rangeFactor(engine, engine.dlcRun, map, tower);
};

test('un laser proche d’un miroir frappe aussi la route visée ; un geste tourne le miroir', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const [oasis] = pack.maps;
  const [mirror] = oasis.mirrors;
  const tower = build(loaded, 'helios_mirror', 430, 260);
  const bullet = build(loaded, 'vulcan_turret', 340, 260);
  const target = dummy(engine, 'brute', 640, 240);
  const roads = [0, 1].map(aim => dummy(engine, 'brute', ...along(mirror, aim, 170)));
  engine.fireTower(tower, target);
  assert.ok(lost(target) > 0);
  assert.ok(lost(roads[0]) > 0 && lost(roads[1]) === 0, 'seule la route visée reçoit le reflet');
  assert.ok(lost(roads[0]) < lost(target), 'le reflet est plus faible que le tir');

  const placed = engine.placedTowers.length;
  engine.buildSelectedTowerAt(mirror.x, mirror.y);
  assert.equal(engine.placedTowers.length, placed, 'aucune tour posée sur le miroir');
  assert.deepEqual(plain(engine.dlcRun.aims), [1, 0, 0, 0]);
  const before = lost(roads[0]);
  engine.fireTower(tower, target);
  assert.equal(lost(roads[0]), before);
  assert.ok(lost(roads[1]) > 0);

  const after = lost(roads[1]);
  engine.fireTower(bullet, target);
  assert.equal(lost(roads[1]), after, 'une balle ne se réfléchit pas');
  engine.dlcRun.sand[0] = 5;
  engine.fireTower(tower, target);
  assert.equal(lost(roads[1]), after, 'ensablé, le miroir est éteint');
});

test('le mur de sable réduit la portée, sauf près d’une Tour Hélios, et pousse la troupe', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const canyon = pack.maps[1];
  const alone = build(loaded, 'vulcan_turret', 430, 560);
  const open = reachOf(engine, pack, alone);
  const storm = canyon.quiet + (canyon.blow / 2);
  engine.dlcRun.clock = storm;
  near(reachOf(engine, pack, alone), open * canyon.range, 'portée dans le sable');
  build(loaded, 'helios_mirror', 520, 620);
  near(reachOf(engine, pack, alone), open, 'éclairée');
  engine.dlcRun.calm = 9;
  assert.equal(reachOf(engine, pack, alone), open);

  // Vent vers la droite : il porte ce qui marche avec lui, freine ce qui marche contre.
  const pace = (clock, x) => {
    const walker = tank(engine.spawnEnemy('brute', x < 600 ? 3 : 1, { x, y: 328, waypointIndex: 2, countForWave: false }));
    engine.dlcRun.calm = 0;
    engine.dlcRun.clock = clock;
    const from = walker.x;
    step(engine, 0.5);
    engine.killEnemy(walker);
    return Math.abs(walker.x - from);
  };
  const edge = canyon.quiet + 2.5;
  assert.ok(pace(edge, 330) > pace(1, 330) * 1.1, 'vent dans le dos');
});

test('le mirage attire, renvoie les lasers sur trois cibles, puis éclate ; le Soleil fige dans le verre', () => {
  const loaded = start({ wave: 6, launch: true, hero: 'sheherazade' });
  const { engine } = loaded;
  quiet(engine);
  const tower = build(loaded, 'helios_mirror', 430, 240);
  const target = dummy(engine, 'brute', 600, 150);
  const crowd = [0, 1, 2, 3].map(index => dummy(engine, 'brute', 250 + (index * 25), 330 + (index * 12)));
  cast(engine, 330, 330);
  assert.ok(engine.decoys.some(decoy => decoy.dlcPrism));
  engine.fireTower(tower, target);
  assert.equal(crowd.filter(enemy => lost(enemy) > 0).length, 3);
  const before = crowd.map(lost);
  step(engine, 5.5);
  assert.ok(crowd.every((enemy, index) => lost(enemy) > before[index] + 150), 'l’éclat touche la foule');

  tower.dlcGlass = tower.disabledTimer = 5;
  engine.applySelectedHeroUltimate();
  assert.equal(tower.disabledTimer, 0, 'le soleil libère les tours vitrifiées');
  assert.ok(engine.dlcRun.sun && engine.dlcRun.calm > 0);
  step(engine, 5.2);
  assert.equal(engine.dlcRun.sun, null);
  assert.ok(target.stunTimer > 0);
  assert.equal(target.markedDamageTakenMultiplier, 1.25);
});

test('la Lance de Daria perce une ligne, y laisse du verre fondu et libère une tour ; la Tempête d’Or enrichit', () => {
  const loaded = start({ wave: 6, launch: true, hero: 'daria' });
  const { engine } = loaded;
  quiet(engine);
  const tower = build(loaded, 'silica_mortar', 860, 480);
  tower.dlcGlass = tower.disabledTimer = 5;
  const line = [820, 980].map(x => dummy(engine, 'brute', x, 400));
  const aside = dummy(engine, 'brute', 900, 200);
  cast(engine, 900, 400);
  assert.ok(line.every(enemy => lost(enemy) >= 170) && lost(aside) === 0);
  assert.equal(tower.disabledTimer, 5, 'à 80 px de la ligne, elle reste prise');
  assert.ok(engine.hazards.filter(hazard => hazard.dlcMolten).length >= 5);
  const hit = lost(line[0]);
  step(engine, 1);
  assert.ok(lost(line[0]) > hit, 'le verre fondu brûle');
  cast(engine, 860, 480);
  assert.equal(tower.disabledTimer, 0);

  const reward = Number(line[0].authoredReward) || 0;
  engine.applySelectedHeroUltimate();
  step(engine, 4);
  assert.ok(line[0].slowTimer > 0 && line[0].slowSpeedMultiplier < 1);
  assert.ok(line[0].authoredReward >= Math.ceil(reward * 1.5));
  step(engine, 3);
  assert.equal(engine.dlcRun.gold, null);
});

test('le Mortier Silice laisse un sol de verre ; le sabre traverse, son évolution revient', () => {
  const loaded = start({ launch: true });
  const { engine } = loaded;
  const weapon = engine.weapons.solar_saber;
  assert.equal(weapon.level, 2);
  const mortar = build(loaded, 'silica_mortar', 780, 260);
  quiet(engine);
  const pair = [dummy(engine, 'brute', 880, 300), dummy(engine, 'brute', 920, 320)];
  engine.fireTower(mortar, pair[0]);
  assert.equal(lost(pair[0]), 0, 'l’obus voyage');
  step(engine, 1.2);
  assert.ok(pair.every(enemy => lost(enemy) > 0));
  assert.ok(engine.hazards.some(hazard => hazard.dlcGlassFloor && hazard.slowMultiplier < 1));
  mortar.damage = 0;
  engine.hazards = [];

  const hits = evolved => {
    pair.forEach(engine.killEnemy.bind(engine));
    const file = [820, 880].map(x => dummy(engine, 'brute', x, 400));
    Object.assign(weapon, { isEvolved: evolved, level: 2 });
    engine.fireWeapon(weapon, file[0]);
    weapon.level = 0;
    step(engine, 1.6);
    const total = file.map(lost);
    file.forEach(enemy => engine.killEnemy(enemy));
    return total;
  };
  const once = hits(false);
  assert.ok(once.every(value => value > 0), 'traverse la file');
  assert.ok(hits(true)[1] > once[1] * 1.5, 'frappe à l’aller et au retour');
});

test('les huit unités tiennent leur rôle', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, pack } = loaded;
  assert.equal(Object.keys(pack.enemies).length, pack.source.enemiesCount);
  const helios = build(loaded, 'helios_mirror', 430, 240);
  const vulcan = build(loaded, 'vulcan_turret', 800, 240);
  quiet(engine);
  const shot = (tower, enemy, amount = 100) => {
    const before = enemy.hp + (enemy.shield || 0);
    engine.damageEnemyFromDefense(tower, enemy, amount);
    return before - enemy.hp - (enemy.shield || 0);
  };

  const scarab = dummy(engine, 'desert_quartz_scarab', 700, 150);
  const seen = new Set();
  for (let index = 0; index < 50; index++) {
    step(engine, 0.1);
    assert.equal(engine.canDefenseTargetEnemy(vulcan, scarab), !scarab.dlcBuried);
    seen.add(scarab.dlcBuried);
  }
  assert.equal(seen.size, 2, 'il s’enterre puis ressort');
  engine.killEnemy(scarab);

  const hounds = [1000, 1030, 1060].map(x => tank(spawn(engine, 'desert_salt_hound', x, 328)));
  step(engine, 0.1);
  assert.deepEqual(hounds.map(hound => hound.dlcPack), [2, 2, 2]);
  hounds.forEach(hound => engine.killEnemy(hound));

  const pyramids = [600, 680].map(x => dummy(engine, 'desert_floating_pyramidion', x, 130));
  step(engine, 0.1);
  const linked = shot(vulcan, pyramids[0]);
  engine.killEnemy(pyramids[1]);
  step(engine, 0.1);
  near(shot(vulcan, pyramids[0]), linked * 2, 'isolé, il encaisse plein pot');
  engine.killEnemy(pyramids[0]);

  const guard = calm(spawn(engine, 'desert_obsidian_guard', 700, 150));
  assert.ok(guard.shield > 0);
  assert.ok(shot(helios, guard) < shot(vulcan, guard) * 0.5, 'l’obsidienne renvoie le laser');
  engine.killEnemy(guard);

  const dervish = dummy(engine, 'desert_dune_dervish', 700, 150);
  dervish.dlcSpin = true;
  assert.ok(shot(vulcan, dervish) < shot(helios, dervish) * 0.5, 'il dévie les balles, pas la lumière');
  engine.killEnemy(dervish);

  const peddler = dummy(engine, 'desert_reflection_peddler', 940, 330);
  const friend = dummy(engine, 'brute', 970, 350);
  step(engine, 3.3);
  const copies = engine.enemies.filter(enemy => enemy.dlcMirage > 0);
  assert.equal(copies.length, 3);
  assert.ok(copies.every(copy => copy.type === friend.type && copy.damage < 1));
  step(engine, 0.1);
  engine.killEnemy(peddler);
  engine.killEnemy(friend);
  step(engine, 7.5);
  assert.equal(engine.enemies.filter(enemy => enemy.dlcMirage !== undefined).length, 0, 'les reflets s’effacent');

  engine.dlcRun.clock = 0;
  const range = reachOf(engine, pack, vulcan);
  const bearer = dummy(engine, 'desert_noon_bearer', 880, 300);
  step(engine, 0.1);
  assert.ok(reachOf(engine, pack, vulcan) < range * 0.7);
  bearer.stunTimer = 2;
  near(reachOf(engine, pack, vulcan), range, 'étourdi, il baisse sa lampe');
  engine.killEnemy(bearer);

  dummy(engine, 'desert_naphtha_gunner', 900, 330);
  vulcan.hp = vulcan.maxHp = helios.hp = helios.maxHp = 5000;
  step(engine, 3.6);
  assert.equal(engine.dlcRun.fires.length, 1);
  const burning = [vulcan, helios].find(tower => tower.hp < 5000);
  const singed = burning.hp;
  step(engine, 1);
  assert.ok(burning.hp < singed, 'la tour brûle encore');
});

test('Miraj tire par un miroir : le tourner à temps lui renvoie le reflet ; sa tempête ensable', () => {
  const loaded = start({ wave: 5, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  assert.equal(pack.waves[4].boss, 'miraj_obsidian');
  const tower = build(loaded, 'helios_mirror', 430, 260);
  const miraj = tank(calm(spawn(engine, 'miraj_obsidian', 860, 380)));
  tower.damage = 0;
  for (let index = 0; index < 100 && !engine.dlcRun.burning; index++) step(engine, 0.1);
  const { index } = engine.dlcRun.burning;
  assert.equal(index, 0, 'le miroir voisin de la tour visée');
  const mirror = pack.maps[0].mirrors[index];
  const before = miraj.hp;
  const hp = tower.hp;
  engine.buildSelectedTowerAt(mirror.x, mirror.y);
  assert.ok(before - miraj.hp >= miraj.maxHp * 0.04 && miraj.stunTimer > 0);
  assert.equal(engine.dlcRun.burning, null);
  assert.equal(engine.dlcRun.strikes.some(zone => zone.burning), false, 'le coup est annulé');
  tower.hp = hp;

  miraj.hp = miraj.maxHp * 0.2;
  for (let turn = 0; turn < 150 && !engine.dlcRun.sand.some(Boolean); turn++) step(engine, 0.1);
  assert.equal(engine.dlcRun.sand.filter(Boolean).length, 2);
});

test('Ignis-Rah vitrifie les tours, se dédouble et encaisse moitié moins tant qu’un mirage tient', () => {
  const loaded = start({ wave: 10, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  assert.equal(pack.waves[9].boss, 'ignis_rah');
  const tower = build(loaded, 'silica_mortar', 430, 240);
  tower.damage = 0;
  tower.hp = tower.maxHp = 1e6;
  const ignis = tank(calm(spawn(engine, 'ignis_rah', 860, 330)));
  for (let index = 0; index < 120 && !(tower.dlcGlass > 0); index++) step(engine, 0.1);
  assert.ok(tower.dlcGlass > 0 && tower.disabledTimer > 0);

  ignis.hp = ignis.maxHp * 0.6;
  const doubles = () => engine.enemies.filter(enemy => enemy.dlcDouble);
  for (let index = 0; index < 160 && !doubles().length; index++) step(engine, 0.1);
  assert.equal(doubles().length, 2);
  const hit = () => { const before = ignis.hp; engine.damageEnemyFromDefense(tower, ignis, 1000); return before - ignis.hp; };
  const halved = hit();
  doubles().forEach(enemy => engine.killEnemy(enemy));
  step(engine, 1 / 60);
  near(hit(), halved * 2, 'sans mirage, les tours frappent plein pot');

  ignis.hp = ignis.maxHp * 0.2;
  for (let index = 0; index < 160 && !engine.dlcRun.strikes.some(zone => zone.label === 'ZÉNITH'); index++) step(engine, 0.1);
  assert.equal(engine.dlcRun.strikes.filter(zone => zone.source === ignis && zone.x2 !== undefined).length, 8);
});

test('la vague 5 mène au Canyon et la reprise s’y rouvre', () => {
  const { engine } = start({ wave: 5, launch: true });
  assert.equal(engine.worldLayout.id, 'desert_oasis_vitrifiee');
  finishWave(engine);
  assert.equal(engine.worldLayout.id, 'desert_canyon_des_miroirs');
  assert.equal(engine.savedRunCheckpoint.selectedLayoutId, 'desert_canyon_des_miroirs');
});
