'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { start: startRun, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const ID = 'bioluminescent_abyss';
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
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('les geysers repoussent ce qui passe dans leur goulot, sauf boss et crabes', () => {
  const { engine, pack } = start({ launch: true });
  quiet(engine);
  const [fosse] = pack.maps;
  const [geyser] = fosse.geysers;
  const pushed = tank(calm(spawn(engine, 'brute', geyser.x, geyser.y)));
  const crab = tank(calm(spawn(engine, 'abyss_drill_crab', geyser.x + 5, geyser.y)));
  const away = tank(calm(spawn(engine, 'brute', 900, 200)));
  const before = gap(pushed, engine.citadel);
  step(engine, fosse.period + 0.2);
  assert.ok(gap(pushed, engine.citadel) > before + 20, 'repoussé vers le large');
  assert.ok(pushed.hp < pushed.maxHp);
  assert.deepEqual([crab.x, crab.y, crab.hp], [geyser.x + 5, geyser.y, 1e6]);
  assert.deepEqual([away.x, away.y], [900, 200]);
  assert.equal(engine.validateDefensePlacement(fosse.reefs[0].x, fosse.reefs[0].y).ok, false);
});

test('un sas se ferme d’un geste, retient la troupe, laisse passer crabes et boss, puis se recharge', () => {
  const { engine, pack } = start({ wave: 6, launch: true });
  const dome = pack.maps[1];
  const east = dome.locks[1];
  const troop = tank(spawn(engine, 'brute', east.x + 40, east.y));
  const crab = tank(spawn(engine, 'abyss_drill_crab', east.x + 40, east.y));
  const placed = engine.placedTowers.length;
  engine.buildSelectedTowerAt(east.x, east.y);
  assert.equal(engine.placedTowers.length, placed, 'aucune tour posée sur le sas');
  assert.ok(engine.dlcRun.locks[1].closed > 0);
  step(engine, 3);
  assert.ok(troop.x > east.x, 'retenue dehors');
  assert.ok(crab.x < east.x, 'le crabe passe dessous');
  engine.buildSelectedTowerAt(east.x, east.y);
  step(engine, dome.closedSeconds - 2.5);
  assert.equal(engine.dlcRun.locks[1].closed, 0, 'recharge en cours : le second geste n’a rien prolongé');
  step(engine, 2);
  assert.ok(troop.x < east.x + 30, 'la marche reprend');
  assert.ok(engine.dlcRun.locks[1].recharge > 0);
});

test('la Tour Sonar démasque les furtives ; sans elle, une raie reste invisible de loin', () => {
  const loaded = start({ launch: true });
  const { engine } = loaded;
  quiet(engine);
  const ray = tank(calm(spawn(engine, 'abyss_stealth_ray', 480, 110)));
  step(engine, 0.2);
  const eye = { type: 'bullet' };
  assert.equal(engine.canDefenseTargetEnemy(eye, ray), false);
  const tower = build(loaded, 'sonar_tower', 430, 250);
  assert.ok(gap(tower, ray) > 105 && gap(tower, ray) < tower.range);
  step(engine, 2.2);
  assert.equal(engine.canDefenseTargetEnemy(eye, ray), true);
  assert.ok(ray.hp < ray.maxHp, 'et son onde de choc la blesse');
  tower.disabledTimer = 5;
  step(engine, 1);
  assert.equal(engine.canDefenseTargetEnemy(eye, ray), false, 'neutralisée, elle n’entend plus');
});

test('l’Onde Sonar révèle partout, étourdit 1,8 s où elle tombe ; le Maelström aspire', () => {
  const { engine } = start({ launch: true, hero: 'nerea' });
  quiet(engine);
  const near = tank(calm(spawn(engine, 'abyss_stealth_ray', 850, 200)));
  const far = tank(calm(spawn(engine, 'abyss_stealth_ray', 250, 600)));
  cast(engine, 850, 200);
  assert.ok(Math.abs(near.stunTimer - 1.8) < 0.01);
  assert.equal(far.stunTimer, 0);
  assert.equal(far.stealthTimer, 0);
  step(engine, 2);
  assert.equal(engine.canDefenseTargetEnemy({ type: 'bullet' }, far), true);

  const edge = tank(calm(spawn(engine, 'brute', 960, 300)));
  engine.applySelectedHeroUltimate();
  const { x, y } = engine.dlcRun.maelstrom;
  const before = gap(edge, { x, y });
  step(engine, 2);
  assert.ok(gap(edge, { x, y }) < before && edge.hp < 1e6);
  step(engine, 4);
  assert.equal(engine.dlcRun.maelstrom, null);
});

test('le harpon de Thalassa ignore l’armure et glace la ligne ; son ultime repousse et répare', () => {
  const loaded = start({ launch: true, hero: 'thalassa' });
  const { engine } = loaded;
  quiet(engine);
  const shell = calm(spawn(engine, 'abyss_armored_nautilus', 850, 400));
  const shield = shell.shield;
  cast(engine, 850, 400);
  assert.ok(Math.abs((shield - shell.shield) - 250) < 1, 'plein dégât sur la carapace');
  assert.equal(shell.slowSpeedMultiplier, 0.45);

  const tower = build(loaded, 'pressure_harpoon', 430, 260);
  Object.assign(tower, { hp: tower.maxHp * 0.5, disabledTimer: 3 });
  const target = tank(calm(spawn(engine, 'brute', 760, 400)));
  const before = gap(target, engine.citadel);
  engine.applySelectedHeroUltimate();
  assert.ok(gap(target, engine.citadel) > before);
  assert.equal(shell.shield, 0);
  assert.ok(Math.abs(tower.hp - (tower.maxHp * 0.8)) < 1);
  assert.equal(tower.disabledTimer, 0);
});

test('le Harpon Pression perce la carapace mieux qu’une balle et embroche la file', () => {
  const loaded = start({ launch: true });
  const { engine } = loaded;
  const tower = build(loaded, 'pressure_harpoon', 430, 260);
  quiet(engine);
  const first = calm(spawn(engine, 'abyss_armored_nautilus', 560, 200));
  const second = tank(calm(spawn(engine, 'brute', 620, 172)));
  const shield = first.shield;
  engine.fireTower(tower, first);
  assert.ok(Math.abs((shield - first.shield) - tower.damage) < 1);
  assert.ok(second.hp < 1e6);
});

test('la torpille cherche sa cible, son évolution aspire les voisins', () => {
  const { engine } = start({ launch: true });
  const weapon = engine.weapons.cavitation_torpedo;
  assert.equal(weapon.level, 2);
  const target = tank(calm(spawn(engine, 'brute', 860, 400)));
  const neighbour = tank(calm(spawn(engine, 'brute', 860, 490)));
  weapon.isEvolved = true;
  engine.fireWeapon(weapon, target);
  assert.equal(target.hp, 1e6, 'le projectile voyage');
  Object.values(engine.weapons).forEach(entry => { entry.level = 0; });
  step(engine, 1.2);
  assert.ok(target.hp < 1e6);
  assert.ok(neighbour.y < 490, 'aspiré vers la bulle');
});

test('les huit unités tiennent leur rôle', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  assert.equal(Object.keys(pack.enemies).length, pack.source.enemiesCount);
  const tower = build(loaded, 'pressure_harpoon', 430, 260);
  tower.damage = 0;
  quiet(engine);

  const jelly = tank(calm(spawn(engine, 'abyss_emp_jellyfish', 430, 190)));
  step(engine, 3);
  assert.ok(tower.disabledTimer > 0, 'la méduse éteint la tour');
  engine.killEnemy(jelly);

  const angler = tank(calm(spawn(engine, 'abyss_lure_angler', 900, 300)));
  const friend = tank(calm(spawn(engine, 'brute', 930, 330)));
  step(engine, 4.3);
  assert.ok(friend.shield > 0, 'la baudroie couvre son voisin');
  engine.killEnemy(angler);
  engine.killEnemy(friend);

  const eel = spawn(engine, 'abyss_volt_eel', 1000, 300);
  const free = eel.x;
  step(engine, 0.5);
  const run = free - eel.x;
  Object.assign(eel, { slowTimer: 5, slowSpeedMultiplier: 1 });
  const slowed = eel.x;
  step(engine, 0.5);
  assert.ok(run > (slowed - eel.x) * 1.3, 'ralentie, l’anguille perd son élan');
  engine.killEnemy(eel);

  const shrimp = tank(calm(spawn(engine, 'abyss_pistol_shrimp', 880, 400)));
  engine.citadel.hp = engine.citadel.maxHp;
  step(engine, 3.5);
  assert.ok(engine.citadel.hp < engine.citadel.maxHp, 'la crevette touche la Citadelle');
  engine.killEnemy(shrimp);

  const urchin = calm(spawn(engine, 'abyss_mine_urchin', tower.x + 20, tower.y));
  tower.hp = tower.maxHp;
  engine.killEnemy(urchin);
  assert.equal(tower.hp, tower.maxHp, 'le souffle est annoncé');
  step(engine, 1.3);
  assert.ok(tower.hp < tower.maxHp);
});

test('Siréna chante, embrume les siens et scelle les geysers ; Charybde force les sas', () => {
  const first = start({ wave: 5, launch: true }).engine;
  quiet(first);
  const sirena = spawn(first, 'sirena_nautilus', 760, 260);
  tank(sirena);
  step(first, 2);
  assert.ok(first.dlcRun.strikes.some(zone => zone.label === 'CHANT SONAR'));
  const troop = tank(calm(spawn(first, 'swarmer', 800, 300)));
  sirena.hp = sirena.maxHp * 0.5;
  step(first, 9);
  assert.ok(first.enemies.some(enemy => enemy.type === 'abyss_stealth_ray'));
  assert.ok(first.dlcRun.mistAt);
  first.dlcRun.mist = 2;
  Object.assign(first.dlcRun.mistAt, { x: troop.x, y: troop.y });
  step(first, 0.1);
  assert.equal(first.canDefenseTargetEnemy({ type: 'bullet' }, troop), false);
  sirena.hp = sirena.maxHp * 0.2;
  step(first, 10);
  assert.ok(first.dlcRun.sealed > 0);
  first.killEnemy(sirena);
  assert.equal(first.dlcRun.sealed, 0);

  const { engine, pack } = start({ wave: 10, launch: true });
  quiet(engine);
  const charybde = tank(spawn(engine, 'charybde', 700, 560));
  charybde.hp = charybde.maxHp * 0.2;
  step(engine, 2);
  engine.dlcRun.locks[0].closed = 60;
  step(engine, 10);
  assert.equal(engine.dlcRun.locks[0].closed, 0);
  assert.equal(pack.waves[9].boss, 'charybde');
});

test('la vague 5 mène au Dôme, sas remis à neuf, et la reprise s’y rouvre', () => {
  const { engine } = start({ wave: 5, launch: true });
  finishWave(engine);
  assert.equal(engine.worldLayout.id, 'abyss_dome_bathyal');
  assert.deepEqual(plain(engine.dlcRun.locks), Array.from({ length: 4 }, () => ({ closed: 0, recharge: 0 })));
  assert.equal(engine.savedRunCheckpoint.selectedLayoutId, 'abyss_dome_bathyal');
});
