'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { read, SAVE_KEY, SCRIPTS, load, start, build, plain, spawn, step, finishWave } = require('./helpers/dlc-campaign.cjs');

const ASTRAL = 'astral_cathedral';
const { core, window: root, ...tables } = load();
const art = root.INFERNAL_CITY_DLC_ART.assets;

// Un second pack, minimal, pour vérifier que le socle les sépare vraiment.
function withTwin(options) {
  const loaded = load(options);
  const [astral] = loaded.core.packs;
  const twin = {
    ...astral, id: 'dlc_brass_palace', campaign: { ...astral.campaign, id: 'twin_run', name: 'Jumelle', ofName: 'de la Jumelle' }, hooks: {},
    heroes: { vivienne: { ...astral.heroes.seraphine }, clarisse: { ...astral.heroes.beatrice } },
    towers: { steam_gatling: { ...astral.towers.solar_organ }, copper_tesla: { ...astral.towers.stasis_pendulum } },
    weapon: { ...astral.weapon, id: 'voltaic_musket' },
    enemies: {
      twin_ghost: {
        base: 'brute', role: 'stealth', sight: 120, name: 'Ombre', color: '#fff', hint: 'x', spriteSize: 40, spriteScale: 1, traits: ['ground'],
        stats: { hp: 100, speed: 40, damage: 5, reward: 5, radius: 14 }, art: { from: 'runner', tint: '#0ff', accessory() {} }
      }
    },
    bosses: { brass_queen: { ...astral.bosses.archon_aurelien }, duchess_valva: { ...astral.bosses.celestia_bell } },
    maps: astral.maps.map((map, index) => ({ id: `twin_${index}`, untilWave: map.untilWave, name: map.name, rule: 'x', ruleTitle: 'x', roads: [
      ['north', [[300, -200], [300, 200], [600, 400]]], ['south', [[600, 1000], [600, 400]]]
    ] })),
    waves: astral.waves.map(entry => ({ ...entry, groups: [{ type: 'twin_ghost', count: 2, intervalMs: 500, delayMs: 0, routePattern: [0, 1] }], boss: undefined })),
    icons: { vivienne: ['heroes/vivienne', 0, 1, 0.5, 0.5, 0.4], clarisse: ['heroes/clarisse', 0, 1, 0.5, 0.5, 0.4], steam_gatling: ['towers/steam_gatling', 0, 0, 0.5, 0.5, 0.7], copper_tesla: ['towers/copper_tesla', 0, 0, 0.5, 0.5, 0.7], voltaic_musket: ['weapons/voltaic_musket', 0, 0, 0.5, 0.5, 0.6] }
  };
  assert.equal(loaded.core.register(twin), true);
  assert.equal(loaded.core.register(twin), false);
  if (options?.saved) loaded.engine.loadProgress();
  return { ...loaded, twin };
}

for (const pack of core.packs) {
  const { campaign, source } = pack;
  test(`${campaign.name} : contenu complet, réel et tenu à l’écart du jeu de base`, () => {
    assert.ok(source, 'le pack existe au catalogue');
    assert.ok(source.heroines.every(hero => hero.age >= 27) && source.bosses.every(boss => boss.age >= 27));
    assert.deepEqual(plain(Object.keys(pack.heroes).sort()), plain(source.heroines.map(hero => hero.id).sort()));
    assert.deepEqual(plain(Object.keys(pack.towers).sort()), plain(source.towers.map(tower => tower.id).sort()));
    assert.deepEqual(plain(Object.keys(pack.bosses).sort()), plain(source.bosses.map(boss => boss.id).sort()));
    assert.equal(pack.weapon.id, source.weapon.id);

    const enemies = Object.entries(pack.enemies);
    if (source.enemies) source.enemies.forEach(({ id }) => assert.ok(pack.enemies[id], id));
    enemies.forEach(([id, enemy]) => {
      assert.ok(enemy.name && enemy.hint && enemy.stats && enemy.role, id);
      const { src } = tables.ENEMY_SPRITE_DATA[id];
      assert.ok(src && fs.existsSync(path.join(__dirname, '..', src)), `${id} : planche`);
      if (enemy.cast) assert.ok(enemy.ready && enemy.cast.label && enemy.cast.windup >= 0.8, `${id} : incantation annoncée`);
    });

    assert.deepEqual(plain(pack.waves.map(entry => entry.number)), Array.from({ length: campaign.finalWave }, (_, index) => index + 1));
    assert.deepEqual(plain(pack.waves.filter(entry => entry.boss).map(entry => entry.number)), [5, 10]);
    assert.equal(source.bosses.find(boss => boss.id === pack.waves[9].boss).name, campaign.finalBossName);
    const used = new Set(pack.waves.flatMap(entry => entry.groups.map(group => group.type)));
    enemies.forEach(([id]) => assert.ok(used.has(id), `${id} paraît dans une vague`));

    Object.values(pack.bosses).forEach(boss => {
      assert.equal(boss.signatures.length, 3);
      assert.equal(boss.patterns.length, 3);
      boss.signatures.forEach(entry => assert.ok(entry.windup >= 1.2, 'attaque de boss annoncée'));
    });
    pack.maps.forEach(map => assert.ok(art[`maps/${map.id}`], map.id));
    [...Object.keys(pack.heroes), ...Object.keys(pack.towers), pack.weapon.id].forEach(id => assert.ok(art[pack.icons[id][0]], `${id} : icône`));
    const listed = [tables.HERO_CLASSES, tables.TOWER_TYPES, tables.WEAPONS_DATA, tables.ENEMY_SPRITE_DATA].flatMap(table => Object.keys(table));
    [...Object.keys(pack.heroes), ...Object.keys(pack.towers), ...Object.keys(pack.enemies), pack.weapon.id]
      .forEach(id => assert.ok(!listed.includes(id), `${id} reste absent des listes du jeu de base`));
  });

  test(`${campaign.name} : dix vagues se jouent jusqu’à la récompense`, () => {
    for (const hero of Object.keys(pack.heroes)) {
      const loaded = start(campaign.id, { hero, launch: true });
      const { engine } = loaded;
      const own = Object.keys(pack.towers);
      own.forEach((id, index) => {
        const spot = [[430, 250], [770, 250], [430, 540], [770, 540], [450, 200], [750, 600]].slice(index)
          .find(([x, y]) => engine.validateDefensePlacement(x, y).ok);
        assert.ok(spot, `${id} trouve une place`);
        build(loaded, id, ...spot);
      });
      engine.citadel.maxHp = engine.citadel.hp = 1e7;
      for (let wave = 1; wave <= 10; wave++) {
        assert.equal(engine.wave, wave);
        // Contrat lu par l’habillage d’interface et la radio.
        assert.deepEqual([engine.dlcRun.pack.id, engine.dlcRun.pack.campaign.id, engine.activeCampaignId], [source.id, campaign.id, campaign.id]);
        assert.equal(engine.worldLayout.id, core.mapForWave(pack, wave).id);
        const definition = pack.waves[wave - 1];
        [...new Set(definition.groups.map(group => group.type)), ...(definition.boss ? [definition.boss] : [])].forEach(type => spawn(engine, type, 700, 380));
        engine.abilityCooldownTimer = 0;
        engine.executeHeroAbilityAt(700, 380);
        engine.applySelectedHeroUltimate();
        engine.enemies.filter(enemy => enemy.isBoss).forEach(boss => { boss.hp = boss.maxHp * 0.3; });
        step(engine, 6);
        assert.equal(engine.isGameOver, false);
        [...engine.enemies].forEach(enemy => engine.killEnemy(enemy));
        finishWave(engine);
        if (wave < 10) {
          engine.isPaused = false;
          for (let guard = 0; guard < 4000 && !engine.waveActive; guard++) { engine.isPaused = false; engine.update(1 / 30); }
          engine.waveSpawnQueue = [];
        }
      }
      assert.equal(engine.campaignVictory, true);
      assert.deepEqual(plain(engine.dlcCampaignsCompleted), [campaign.id]);
    }
  });
}

test('chaque campagne garde sa partie : en lancer une seconde n’efface pas la première', () => {
  const { engine, storage } = withTwin();
  engine.startDlcCampaign(ASTRAL, 'seraphine');
  engine.launchPreparedWave();
  finishWave(engine);
  assert.equal(engine.savedRunCheckpoint.nextWave, 2);
  assert.equal(engine.startDlcCampaign('twin_run', 'vivienne'), true);
  assert.equal(engine.dlcRun.pack.campaign.id, 'twin_run');
  assert.equal(engine.dlcSavedRuns[ASTRAL].nextWave, 2);
  engine.isPaused = false;
  engine.launchPreparedWave();
  finishWave(engine);

  const saved = JSON.parse(storage.get(SAVE_KEY));
  assert.equal(saved.dlcActiveRun.activeCampaignId, 'twin_run');
  assert.equal(saved.dlcSavedRuns[ASTRAL].nextWave, 2);
  assert.equal(saved.selectedHeroId, 'aria');

  const again = withTwin({ saved }).engine;
  assert.equal(again.resumeDlcCampaign(ASTRAL), true);
  assert.equal(again.dlcRun.pack.campaign.id, ASTRAL);
  assert.equal(again.wave, 2);
  assert.equal(again.dlcSavedRuns.twin_run.activeCampaignId, 'twin_run');
  assert.equal(again.dlcSavedRuns[ASTRAL], undefined);
  assert.equal(again.resumeDlcCampaign('twin_run'), true);
  assert.equal(again.dlcSavedRuns[ASTRAL].nextWave, 2);
});

test('refermer l’introduction réactive le lancement de vague', () => {
  const { engine } = start(load().core.packs[0].campaign.id);
  const paused = [];
  engine.syncTacticalControls = () => paused.push(engine.isPaused);
  engine.isPaused = true;
  engine.closeModal({ id: 'cinematic-modal', classList: { contains: () => true, remove() {} } });
  assert.deepEqual(paused, [false]);
});

test('des parties rangées illisibles ou étrangères sont ignorées', () => {
  const base = load();
  base.engine.saveProgress();
  const saved = JSON.parse(base.storage.get(SAVE_KEY));
  for (const dlcSavedRuns of [null, 4, 'x', [], { [ASTRAL]: 7 }, { [ASTRAL]: { activeCampaignId: 'ten_thrones' } }, { inconnue: {} }]) {
    const { engine } = load({ saved: { ...saved, dlcSavedRuns } });
    engine.loadProgress();
    assert.deepEqual(Object.values(engine.dlcSavedRuns).filter(Boolean), []);
  }
});

test('une carte peut tracer ses routes, une unité emprunter un dessin, se cacher et se révéler', () => {
  const { engine, core: { kit }, ENEMY_SPRITE_DATA } = withTwin();
  engine.startDlcCampaign('twin_run', 'vivienne');
  engine.isPaused = false;
  engine.launchPreparedWave();
  engine.waveSpawnQueue = [];
  assert.deepEqual(plain(engine.spawnRoutes.map(route => route.side)), ['north', 'south']);
  assert.equal(ENEMY_SPRITE_DATA.twin_ghost.src, ENEMY_SPRITE_DATA.runner.src);
  assert.equal(ENEMY_SPRITE_DATA.twin_ghost.dlcRow, ENEMY_SPRITE_DATA.runner.row);

  const drawn = [];
  engine.ctx = new Proxy({}, { get: (_, key) => (key === 'drawImage' ? (...args) => drawn.push(args) : () => {}), set: () => true });
  engine.enemySpriteImages.twin_ghost = { complete: true, naturalWidth: 400, naturalHeight: 400 };
  const ghost = spawn(engine, 'twin_ghost', 1100, 700);
  step(engine, 0.1);
  assert.equal(engine.canDefenseTargetEnemy({ type: 'bullet' }, ghost), false);
  kit.reveal(ghost, 1);
  assert.equal(engine.canDefenseTargetEnemy({ type: 'bullet' }, ghost), true);
});

test('un projectile du socle suit sa cible puis rend son point d’impact', () => {
  const { engine, core: { kit } } = start(ASTRAL, { launch: true });
  const target = spawn(engine, 'brute', 800, 380);
  let hit = null;
  kit.launch(engine.dlcRun, { x: 600, y: 200, target, speed: 500, hit: (_, __, missile) => { hit = missile; } });
  step(engine, 2);
  assert.ok(hit && Math.hypot(hit.x - target.x, hit.y - target.y) < 120);
  assert.equal(engine.dlcRun.missiles.length, 0);
});

test('le socle et chaque pack sont livrés, préchargés et vérifiés, dans l’ordre', () => {
  const files = SCRIPTS.filter(name => /^dlc-(?:campaign-core|(?!art)[a-z]+-runtime)\.v1\.js$/u.test(name));
  assert.equal(files[0], 'dlc-campaign-core.v1.js');
  assert.equal(files.length, 7);
  files.forEach(name => {
    assert.ok(read('sw.js').includes(`'./${name}'`), name);
    assert.ok(read('package.json').includes(`node --check ${name}`), name);
  });
});
