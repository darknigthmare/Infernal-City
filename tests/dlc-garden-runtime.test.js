'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { start: startRun, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const start = options => startRun('ashen_garden', options);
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
const walked = (engine, enemy, seconds) => {
  const from = { x: enemy.x, y: enemy.y };
  step(engine, seconds);
  return gap(from, enemy);
};

test('la sève nourrit deux massifs : un geste la déplace, le plus ancien se replie', () => {
  const { engine, pack } = start({ launch: true });
  quiet(engine);
  const [serre] = pack.maps;
  const [north, east] = serre.beds;
  const inside = tank(spawn(engine, 'brute', east.x + 40, east.y));
  const flyer = tank(spawn(engine, 'flora_crystal_wasp', east.x + 40, east.y));
  const crawler = tank(spawn(engine, 'flora_ivy_crawler', east.x + 40, east.y));
  const slowed = walked(engine, inside, 0.5);
  assert.ok(slowed < inside.speed * 0.5 * 0.6, 'les ronces freinent');
  assert.ok(inside.hp < 1e6, 'et griffent');
  assert.equal(flyer.hp, 1e6);
  assert.equal(crawler.hp, 1e6, 'le lierre s’y faufile');

  engine.buildSelectedTowerAt(north.x, north.y);
  assert.equal(engine.placedTowers.length, 0, 'aucune tour posée sur le massif');
  assert.deepEqual(plain(engine.dlcRun.sapOrder), [3, 0]);
  step(engine, 1.3);
  assert.equal(engine.dlcRun.beds[0].grown, 1);
  assert.equal(engine.dlcRun.beds[1].grown, 0);
  Object.assign(inside, { x: east.x + 40, y: east.y });
  assert.ok(walked(engine, inside, 0.5) > slowed * 1.5, 'massif replié : la voie est libre');
  engine.buildSelectedTowerAt(north.x, north.y);
  assert.deepEqual(plain(engine.dlcRun.sapOrder), [3, 0], 'un second geste ne change rien');
});

test('un bourgeon soigne et réveille la tour voisine ; infesté, il soigne l’ennemi jusqu’à la mort du gui', () => {
  const loaded = start({ wave: 6, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const heart = pack.maps[1];
  const [bud] = heart.buds;
  const near = build(loaded, 'spore_hive', 800, 310);
  const far = build(loaded, 'spore_hive', 640, 620);
  assert.ok(gap(near, bud) <= heart.reach && heart.buds.every(entry => gap(far, entry) > heart.reach));
  [near, far].forEach(tower => Object.assign(tower, { hp: tower.maxHp / 2, disabledTimer: 3 }));
  step(engine, 1);
  assert.ok(Math.abs(near.hp - (near.maxHp * 0.52)) < 1);
  assert.equal(far.hp, far.maxHp / 2);
  assert.ok(near.disabledTimer < 1.1 && far.disabledTimer > 1.9);

  const mistletoe = tank(calm(spawn(engine, 'flora_vampire_mistletoe', bud.x + 90, bud.y)));
  const hurt = Object.assign(calm(spawn(engine, 'brute', bud.x + 60, bud.y + 40)), { hp: 1e5, maxHp: 1e6 });
  engine.placedTowers = [near];
  near.disabledTimer = 60;
  step(engine, 2.4);
  assert.ok(engine.dlcRun.buds[0].rot > 0, 'infesté');
  const before = [near.hp, hurt.hp];
  step(engine, 1);
  assert.equal(near.hp, before[0]);
  assert.ok(hurt.hp > before[1] + 2e4);
  engine.killEnemy(mistletoe);
  step(engine, 0.1);
  assert.equal(engine.dlcRun.buds[0].rot, 0, 'guéri');
});

test('le gui reprend sa marche de lui-même : une vague ne reste jamais bloquée', () => {
  const { engine, pack } = start({ wave: 6, launch: true });
  quiet(engine);
  const { cast: spell } = pack.enemies.flora_vampire_mistletoe;
  const mistletoe = tank(spawn(engine, 'flora_vampire_mistletoe', 905, 458));
  step(engine, 3);
  assert.equal(walked(engine, mistletoe, 1), 0, 'enraciné');
  assert.ok(walked(engine, mistletoe, spell.seconds) > 5);
});

test('le mur de Sylva retient le sol, blesse, cède sous les coups et laisse passer les volants', () => {
  const { engine } = start({ launch: true, hero: 'sylva' });
  quiet(engine);
  cast(engine, 1000, 360);
  const troop = tank(spawn(engine, 'brute', 1040, 360));
  const flyer = tank(spawn(engine, 'flora_crystal_wasp', 1040, 360));
  const crawler = tank(spawn(engine, 'flora_ivy_crawler', 1040, 360));
  step(engine, 2.5);
  assert.ok(troop.x > 1000 && troop.hp < 1e6);
  assert.ok(flyer.x < 990 && crawler.x < 990);
  engine.dlcRun.wall.hp = 1;
  step(engine, 0.2);
  assert.equal(engine.dlcRun.wall, null);
  assert.ok(walked(engine, troop, 1) > 5, 'la marche reprend');
});

test('l’Éclosion Écarlate empoisonne, passe au voisin et soigne la Citadelle dans une limite', () => {
  const { engine, pack } = start({ launch: true, hero: 'sylva' });
  quiet(engine);
  const { cap, heal } = pack.heroes.sylva.ultimate;
  engine.citadel.hp = 5e5;
  const weak = Object.assign(calm(spawn(engine, 'brute', 900, 200)), { hp: 5, maxHp: 5 });
  engine.applySelectedHeroUltimate();
  assert.equal(engine.citadel.hp, 5e5 + (heal * 1e6));
  const fresh = tank(calm(spawn(engine, 'brute', 940, 220)));
  step(engine, 0.7);
  assert.equal(weak.dead, true);
  assert.ok(fresh.dlcPoison, 'le poison a changé de porteur');
  for (let index = 0; index < 60; index++) Object.assign(calm(spawn(engine, 'swarmer', 300, 200)), { hp: 1, maxHp: 1 });
  engine.enemies.forEach(enemy => { enemy.dlcPoison = null; });
  engine.citadel.hp = 5e5;
  engine.applySelectedHeroUltimate();
  step(engine, 1);
  assert.ok(engine.citadel.hp > 5e5 + (heal * 1e6) && engine.citadel.hp <= 5e5 + ((heal + cap) * 1e6) + 1);
});

test('le nuage d’Ophélia fait rebrousser chemin et se battre ; la Canopée protège et renforce', () => {
  const loaded = start({ launch: true, hero: 'ophelia' });
  const { engine } = loaded;
  quiet(engine);
  const lost = tank(spawn(engine, 'brute', 1000, 200));
  const other = tank(spawn(engine, 'brute', 1010, 210));
  const from = gap(lost, engine.citadel);
  cast(engine, 1000, 200);
  step(engine, 1.5);
  assert.ok(gap(lost, engine.citadel) > from, 'demi-tour');
  assert.ok(other.hp < 1e6, 'frappée par sa voisine');
  step(engine, 6);
  assert.ok(gap(lost, engine.citadel) < from, 'elle a repris sa route');

  [lost, other].forEach(enemy => engine.killEnemy(enemy));
  const tower = build(loaded, 'botanic_prism', 430, 230);
  Object.assign(tower, { hp: tower.maxHp / 2, disabledTimer: 9 });
  const target = tank(calm(spawn(engine, 'brute', 560, 200)));
  engine.damageEnemyFromDefense(tower, target, 100);
  const plainHit = 1e6 - target.hp;
  engine.applySelectedHeroUltimate();
  engine.damageEnemyFromDefense(tower, target, 100);
  assert.ok(Math.abs((1e6 - target.hp) - (plainHit * 2.3)) < 1);
  step(engine, 1);
  assert.equal(tower.disabledTimer, 0);
  assert.ok(tower.hp > tower.maxHp * 0.54);
  step(engine, 8);
  assert.equal(engine.dlcRun.canopy, null);
});

test('les spores de la ruche chassent hors de portée et changent seules de cible', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const tower = build(loaded, 'spore_hive', 430, 230);
  const first = tank(calm(spawn(engine, 'brute', 330, 200)));
  step(engine, 3);
  assert.ok(first.hp < 1e6);
  assert.ok(engine.dlcRun.motes.length > 0 && engine.dlcRun.motes.length <= pack.towers.spore_hive.swarm.max);
  const outside = tank(calm(spawn(engine, 'brute', 430 - (tower.range * 1.3), 230)));
  engine.killEnemy(first);
  step(engine, 2.5);
  assert.ok(outside.hp < 1e6, 'touchée au-delà de la portée');
  engine.placedTowers = [];
  step(engine, 0.1);
  assert.equal(engine.dlcRun.motes.length, 0);
});

test('le prisme se réfracte sur deux voisins ; la Taille Émeraude ramène les rayons', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const tower = build(loaded, 'botanic_prism', 430, 230);
  const target = tank(calm(spawn(engine, 'brute', 300, 200)));
  const others = [[320, 240], [280, 170], [260, 260]].map(([x, y]) => tank(calm(spawn(engine, 'brute', x, y))));
  engine.fireTower(tower, target);
  assert.ok(target.hp < 1e6);
  assert.equal(others.filter(enemy => enemy.hp < 1e6).length, 2);
  others.forEach(enemy => engine.killEnemy(enemy));
  tower.specializationId = pack.towers.botanic_prism.specializations[1].id;
  const before = target.hp;
  engine.fireTower(tower, target);
  assert.ok(before - target.hp > tower.damage * 2);
});

test('la liane fouette un arc ; évoluée, elle fait le tour au troisième coup', () => {
  const { engine } = start({ launch: true });
  const weapon = engine.weapons.plasma_vine;
  assert.equal(weapon.level, 2);
  const target = tank(calm(spawn(engine, 'brute', 860, 400)));
  const beside = tank(calm(spawn(engine, 'brute', 850, 460)));
  const behind = tank(calm(spawn(engine, 'brute', 350, 400)));
  engine.fireWeapon(weapon, target);
  assert.ok(target.hp < 1e6 && beside.hp < 1e6);
  assert.equal(behind.hp, 1e6);
  weapon.isEvolved = true;
  engine.dlcRun.lashCount = 2;
  engine.fireWeapon(weapon, target);
  assert.ok(behind.hp < 1e6 && behind.dlcPoison);
});

test('les huit unités tiennent leur rôle', () => {
  const loaded = start({ launch: true });
  const { engine, pack } = loaded;
  assert.equal(Object.keys(pack.enemies).length, pack.source.enemiesCount);
  quiet(engine);

  // Guêpe : plus vite en essaim.
  const wasp = tank(spawn(engine, 'flora_crystal_wasp', 1000, 200));
  const alone = walked(engine, wasp, 0.4);
  const sisters = [10, 20, 30].map(shift => tank(spawn(engine, 'flora_crystal_wasp', wasp.x + shift, wasp.y)));
  assert.ok(walked(engine, wasp, 0.4) > alone * 1.3);
  [wasp, ...sisters].forEach(enemy => engine.killEnemy(enemy));

  // Tréant : l’écorce mange les petits coups.
  const treant = tank(calm(spawn(engine, 'flora_steel_treant', 1000, 200)));
  engine.damageEnemy(treant, 20);
  assert.ok(Math.abs((1e6 - treant.hp) - 6) < 0.01);
  engine.damageEnemy(treant, 200);
  assert.ok(Math.abs((1e6 - treant.hp) - 189) < 0.01);
  engine.killEnemy(treant);

  // Limace : la suite glisse.
  const slug = tank(calm(spawn(engine, 'flora_sap_slug', 1080, 200)));
  const follower = tank(spawn(engine, 'brute', 1080, 200));
  const { boost } = pack.enemies.flora_sap_slug.slick;
  const expected = follower.speed * 0.2;
  assert.ok(Math.abs(walked(engine, follower, 0.2) - (expected * boost)) < expected * 0.12);
  [slug, follower].forEach(enemy => engine.killEnemy(enemy));

  // Népenthès : grossit quand les siens tombent, cinq fois au plus.
  const pitcher = calm(spawn(engine, 'flora_gorging_pitcher', 1000, 200));
  const size = pitcher.maxHp;
  const prey = Array.from({ length: 7 }, () => calm(spawn(engine, 'swarmer', 1010, 210)));
  step(engine, 0.1);
  prey.forEach(enemy => engine.damageEnemy(enemy, 1e5));
  step(engine, 0.1);
  assert.equal(pitcher.dlcMeals, 5);
  assert.ok(Math.abs(pitcher.maxHp - (size * 1.6)) < 1);
  engine.killEnemy(pitcher);

  // Amadouvier : souche, puis repousse ; une seule fois.
  const polypore = calm(spawn(engine, 'flora_revenant_polypore', 1000, 200));
  engine.damageEnemy(polypore, 1e5);
  assert.equal(polypore.dead, false);
  assert.ok(polypore.dlcStump > 0);
  step(engine, 3.7);
  assert.ok(polypore.hp > polypore.maxHp * 0.6);
  engine.damageEnemy(polypore, 1e5);
  assert.equal(polypore.dead, true);

  const tower = build(loaded, 'botanic_prism', 430, 230);
  tower.damage = 0;
  // Fleur mortier : le pollen réduit la portée.
  const mortar = tank(calm(spawn(engine, 'flora_mortar_flower', 250, 250)));
  step(engine, 3.6);
  assert.ok(tower.hp < tower.maxHp);
  const cloud = engine.dlcRun.clouds[0];
  assert.ok(cloud && gap(cloud, tower) < 1);
  assert.equal(pack.hooks.rangeFactor(engine, engine.dlcRun, pack.maps[0], tower), 0.7);
  engine.killEnemy(mortar);

  // Rampeur : la tour revient dès qu’il meurt.
  const crawler = tank(calm(spawn(engine, 'flora_ivy_crawler', 350, 230)));
  step(engine, 1.7);
  assert.equal(engine.dlcRun.vines.length, 1);
  assert.ok(tower.disabledTimer > 2);
  engine.killEnemy(crawler);
  step(engine, 0.05);
  assert.equal(tower.disabledTimer, 0);
});

test('Belladonna brûle un massif nourri, sauf si la sève l’a quitté à temps', () => {
  for (const moved of [false, true]) {
    const loaded = start({ wave: 5, launch: true });
    const { engine, pack } = loaded;
    quiet(engine);
    const boss = tank(spawn(engine, 'belladonna_glass', 940, 330));
    boss.hp = boss.maxHp * 0.5;
    step(engine, 0.2);
    Object.assign(boss, { bossPhase: 2, poseState: 'idle' });
    boss.dlcSignature.cooldown = 0.1;
    step(engine, 0.4);
    assert.ok(engine.dlcRun.strikes.some(zone => zone.label === 'RETIREZ LA SÈVE'));
    if (moved) {
      const { x, y } = pack.maps[0].beds[0];
      engine.buildSelectedTowerAt(x, y);
    }
    step(engine, 1.8);
    assert.equal(engine.dlcRun.beds[1].dry > 0, !moved);
  }
});

test('Noctiflora : pollen arrêté par un bourgeon, lianes tranchées par [E], rosace en deux temps', () => {
  const loaded = start({ wave: 10, launch: true });
  const { engine, pack } = loaded;
  quiet(engine);
  const sheltered = build(loaded, 'spore_hive', 800, 310);
  const exposed = build(loaded, 'botanic_prism', 640, 620);
  const boss = calm(tank(spawn(engine, 'noctiflora', 700, 160)));
  const [pollen, vines, rosette] = pack.bosses.noctiflora.signatures;
  const fire = signature => signature.cast(engine, engine.dlcRun, boss, signature, { delay: signature.windup, damage: 0, disable: 0, color: boss.color, source: boss, label: signature.label }, [sheltered, exposed]);
  boss.dlcSignature.cooldown = 1e6;
  fire(pollen);
  step(engine, 2.2);
  assert.equal(engine.dlcRun.dazed.length, 1, 'le bourgeon a protégé sa voisine');
  assert.equal(engine.dlcRun.dazed[0].tower, exposed);

  fire(vines);
  step(engine, 2.1);
  assert.equal(engine.dlcRun.vines.length, 2);
  cast(engine, exposed.x, exposed.y);
  assert.equal(engine.dlcRun.vines.length, 1, 'seule la liane visée est tranchée');
  assert.equal(engine.dlcRun.vines[0].tower, sheltered);
  assert.equal(exposed.disabledTimer, 0);
  boss.hp -= boss.maxHp * 0.05;
  step(engine, 0.05);
  assert.equal(engine.dlcRun.vines.length, 0, 'la Reine blessée lâche prise');

  fire(rosette);
  const petals = engine.dlcRun.strikes.filter(zone => zone.petal);
  assert.equal(petals.length, 12);
  assert.equal(petals.filter(zone => zone.wait > 0).length, 6);
  assert.ok(engine.dlcRun.buds.every(bud => bud.rot > 0));
  engine.killEnemy(boss);
  assert.ok(engine.dlcRun.buds.every(bud => bud.rot === 0));
});

test('la vague 5 mène aux Racines, tours replacées hors des routes, et la reprise s’y rouvre', () => {
  const loaded = start({ wave: 5, launch: true });
  const { engine } = loaded;
  build(loaded, 'botanic_prism', 770, 230);
  finishWave(engine);
  assert.equal(engine.worldLayout.id, 'flora_racines_du_c_ur');
  assert.equal(engine.savedRunCheckpoint.selectedLayoutId, 'flora_racines_du_c_ur');
  const [tower] = engine.placedTowers;
  assert.ok(engine.spawnRoutes.every(({ polyline }) => polyline.slice(1).every((to, index) => engine.distToSegment(tower, polyline[index], to) >= 40)));
});
