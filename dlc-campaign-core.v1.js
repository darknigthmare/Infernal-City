// Socle des campagnes DLC (GAME_BIBLE §17) : ce qu’un pack n’a pas à réécrire.
//
// Il fournit : bouton de lancement dans les extensions, sauvegarde et reprise (une partie par campagne),
// récompenses, isolement du contenu et des records, cartes, vagues, boss à trois phases, attaques annoncées,
// projectiles, dessin des planches, portraits et icônes découpés, indications sous le curseur.
//
// CHAMPS LUS AILLEURS, à ne jamais renommer (habillage dlc-hud-skins.v1.css, ambiance-runtime.v1.js, radio) :
//   engine.dlcRun.pack.id            identifiant du pack dans dlc-packs.v1.js ;
//   engine.dlcRun.pack.campaign.id   identifiant de sa campagne ;
//   engine.activeCampaignId          le même pendant la partie. engine.dlcRun vaut null hors campagne DLC.
//   Un pack n’a donc ni habillage ni station à déclarer.
//
// ÉCRIRE UN PACK
//   Un fichier `dlc-<nom>-runtime.v1.js`, chargé après celui-ci, et rien d’autre à modifier :
//     (function installDlcX(root) {
//       const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
//       if (!core || typeof GameEngine !== 'function') return;
//       const { wave, strike } = core.kit;
//       core.register({ …pack… });
//     })(window);
//   Noms, âges, coûts, phases de boss et évolution viennent de dlc-packs.v1.js, les images de dlc-art-manifest.v1.js.
//   Exemples complets : dlc-astral-runtime.v1.js et dlc-abyss-runtime.v1.js.
//   Mesure d’équilibre : node scripts/simulate-dlc.cjs <campaign.id> 40
//   tests/dlc-campaign-core.test.js vérifie d’office chaque pack enregistré.
//
// LE PACK
//   id            identifiant dans dlc-packs.v1.js ; trait : trait commun de ses boss.
//   campaign      { id, name, ofName: 'du …' (après « la fin »), description, finalWave, finalBossName,
//                   completionRewards: { score, metaCoins } } ; replayMetaCoins : Crédits des victoires suivantes.
//   loadout       { coins, weaponLevel } au départ.
//   theme         facultatif, couleurs du panneau : { edge, back, title, accent, pick }.
//   maps          dans l’ordre : { id (clé `maps/<id>`), untilWave, name, ruleTitle, rule, roadY,
//                   isFloor({x, y}), floorMessage }. `roadY` trace quatre routes droites ; `roads` les remplace :
//                   [['north'|'east'|'south'|'west', [[x, y], …, [600, 400]]], …]. Terrain 1200 × 800,
//                   Citadelle en (600, 400). Toute autre propriété est à vous.
//   heroes        { [id]: { voice: { deploy, overdrive, wave_clear }, abilityDesc, ultimateDesc, color, spriteScale,
//                   active: { cooldownMs, cast(engine, run, {x, y}, active, kit), … },
//                   ultimate: { cast(engine, run, ultimate, kit), … } } }.
//   towers        { [id]: { icon, damage, fireRate, range, hp, kind, desc, spriteSize, spriteScale,
//                   aims (1 : dessin tourné vers la droite, -1 : vers la gauche ; il suivra sa cible),
//                   specializations: [2 × { id, name, description, modifiers, traits }],
//                   fire(engine, run, { tower, target, data, modifiers, damage }) } }.
//   weapon        { id, icon, damage, fireRate, range, type, desc, evolutionDesc,
//                   fire(engine, run, { weapon, target, data, damage, muzzle, angle }) } ; weapon.isEvolved.
//   enemies       { [id]: { base: 'brute'|'flying'|…, role, color, stats: { hp, speed, damage, reward, radius },
//                   traits, hint, spriteSize, spriteScale, name (s’il manque à dlc-packs), art, … } }.
//                 `base` prête son échelle de vague et de difficulté. Rôles tout faits :
//                   regen    shieldRatio, regenAfter            armored  shieldRatio, armor, breakStun, rush
//                   healer   cast { radius, heal }              siege    cast { range, radius, damage, disable }
//                   aegis    cast { radius, shield } : couvre ses voisins d’une égide
//                   stealth  sight (distance à laquelle une tour la voit) ; kit.reveal la démasque.
//                 Tout autre rôle se décrit : update(engine, run, enemy, dt, data) → facteur de vitesse,
//                 onHit(engine, run, enemy, amount, data) → dégâts retenus, onDeath(engine, run, enemy).
//                 Incantation : cast { first, cooldown, windup, label, ring (couleur du cercle), radius }, avec
//                 ready(engine, run, enemy, cast, data) → vrai pour commencer, done(…mêmes…) à la fin ;
//                 un étourdissement l’interrompt.
//   art           pour une unité SANS dessin : { from: 'brute' } emprunte la planche d’une unité de base ou de légion,
//                 { like: 'enemies/<id>' } celle d’un autre DLC ; tint (couleur), strength (0 à 1),
//                 mirror (dessin tourné vers la gauche), trim ([côtés, bas] de case à effacer, 0 à 1 ; demande une teinte),
//                 accessory(ctx, enemy, engine) dessine par-dessus, centré, tourné vers la marche,
//                 10 unités = le rayon de l’ennemi. Sans `art`, la planche `enemies/<id>` est utilisée.
//   bosses        { [id]: { color, title, size, spriteScale, route, stats, rewards, counterplay, patterns: [3], signatures: [3] } }.
//                 Une signature par phase : { kind: 'circle' | 'towers' | 'lines' | autre, label, cooldown, windup, damage,
//                 disable, radius, width, count, stagger, citadel, summon: [type, nombre], cast(engine, run, boss, signature, common, targets) }.
//   waves         wave(numéro, nom, phrase, pièces, PV des troupes, groupes, boss).
//   icons         { [héroïne|tour|arme]: [clé d’image, colonne, ligne, centre x, centre y, côté] } en fractions de case.
//   story         briefing, turning : { id, map (indice), eyebrow, title, description } ; endingTitle, ending, farewell.
//   hooks         tous facultatifs ; run est l’état de la partie, map la carte du moment :
//     state() / waveState()      champs ajoutés à run au départ / remis à neuf après chaque vague.
//     tick(engine, run, dt)      à chaque pas ; step(engine, run, map, dt) pendant une vague, avant les frappes ;
//     effects(engine, run, map, dt) après elles.
//     enemyPace(engine, run, map, enemy) → facteur de vitesse de toute unité, base comprise (0 : retenue).
//     canTarget(engine, run, map, tower, enemy) → false interdit ; damageFactor(…mêmes…) et
//     rangeFactor(engine, run, map, tower) → facteur.
//     useAt(engine, run, map, point) → vrai si le geste (pointeur, clavier, manette) a actionné un élément de carte.
//     aimsAt(engine, run, map, point) → vrai si useAt répondrait là : le fantôme de tour s’efface.
//     placementMessage(engine, run, map, point) → phrase quand la pose est refusée.
//     bossDown(engine, run, boss).
//     Dessin : drawGround et drawGroundEffects (sous / sur les annonces), drawVeil, drawAir, drawLabels
//     (engine, run, map), drawTowerMark(engine, run, map, tower),
//     hint(engine, run, map, tower, point) → { text, color, range, ring }.
//
// LA BOÎTE À OUTILS (core.kit)
//   strike(engine, run, { x, y, radius | x2, y2, width, delay, wait, damage, disable, citadel, color, label, source,
//     breakable, friendly, then(engine, run, zone) }) : toute attaque de zone, annoncée au sol. `friendly` vise les ennemis.
//   launch(run, { x, y, tx, ty, target, speed, color, size, draw(ctx, missile, engine), hit(engine, run, missile) }).
//   beam(run, { from, to, life, width, outer, inner, lift }) ; piercing(run, fn) : dégâts qui ignorent l’armure.
//   hurtTower, summon, reveal, priciest, nearestRoad, pointOnRoad, waveScale, distance, inArena, mapOf, active ;
//   circle, line, label, glow, drawWeaponSprite, once, loop.
//   engine.prefersReducedMotion : figez ce qui bouge pour décorer.
(function installDlcCampaignCore(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityDlcCampaignCoreV1) return;

  const TAU = Math.PI * 2;
  const CENTER = Object.freeze({ x: 600, y: 400 });
  const PALE = '#fef3c7';
  const RED = '#fb7185';

  // --- Aides pour écrire les données d’un pack -----------------------------

  // Quatre routes cardinales. [côté, [[x, y], …]], de l’entrée lointaine jusqu’à la Citadelle.
  const cardinalRoads = y => [
    ['north', [[600, -300], [600, 40], [600, 220], [600, 400]]],
    ['east', [[1500, y], [1160, y], [860, y + 8], [600, 400]]],
    ['south', [[600, 1100], [600, 760], [600, 580], [600, 400]]],
    ['west', [[-300, y], [40, y], [340, y + 8], [600, 400]]]
  ];
  const routesOf = map => (map.roads || cardinalRoads(map.roadY)).map(([side, points], index) => ({
    id: `${map.id}_${side}`,
    side,
    spawn: { x: points[0][0], y: points[0][1] },
    polyline: points.map(([x, y]) => ({ x, y })),
    cadenceOffsetMs: index * 220
  }));

  // groups : [type, effectif, intervalle ms, délai ms, [routes]] ; 0 nord, 1 est, 2 sud, 3 ouest.
  const wave = (number, name, story, reward, troopHp, groups, boss = null) => ({
    number, name, story, reward, troopHp, boss, bosses: boss ? [boss] : [],
    intermissionMs: 6000,
    groups: groups.map(([type, count, intervalMs, delayMs, routePattern]) => (
      { type, count, intervalMs, delayMs, routePattern }
    ))
  });

  // --- Registre -----------------------------------------------------------

  const packs = [];
  const catalogue = root.INFERNAL_CITY_DLC_ART?.assets || {};
  const byHero = {};
  const byTower = {};
  const byWeapon = {};
  const byEnemy = {};
  const byBoss = {};
  const byMap = {};
  const byCampaign = {};
  const replayCampaigns = {};
  const EMPTY_ICON = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
  const icons = new Map();

  // Consultables par identifiant, absents des listes : roster, codex, coûts, sauvegardes et tirages restent ceux du jeu de base.
  const define = (table, id, value) => Object.defineProperty(table, id, {
    value, enumerable: false, configurable: true, writable: true
  });
  const withIcon = (value, id, property = 'iconSrc') => Object.defineProperty(value, property, {
    get: () => icons.get(id) || EMPTY_ICON, enumerable: false
  });
  const sprite = (spec, size, scale, id, look = {}) => ({
    src: spec?.src, columns: spec?.columns || 8, rows: spec?.rows || 8, row: 0, size, fps: 8, rotate: false, dlcScale: scale, dlcId: id, ...look
  });

  function register(pack) {
    const source = (DLC_PACKS.paidDlcs || []).find(entry => entry.id === pack.id);
    if (!source || packs.includes(pack)) return false;
    packs.push(pack);
    pack.source = source;
    byCampaign[pack.campaign.id] = pack;
    replayCampaigns[pack.campaign.id] = {
      ...pack.campaign,
      completionRewards: { ...pack.campaign.completionRewards, metaCoins: pack.replayMetaCoins }
    };
    source.heroines.forEach(hero => {
      const kit = pack.heroes[hero.id];
      byHero[hero.id] = kit;
      kit.id = hero.id;
      const entry = {
        id: hero.id, name: hero.name, title: hero.title, age: hero.age, isAdult: true, altAvatar: '', activeSkin: 'default',
        abilityName: hero.ability, abilityDesc: kit.abilityDesc, cooldown: kit.active.cooldownMs / 1000,
        startingWeapon: pack.weapon.id, affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false,
        boundary: '', loungeLines: []
      };
      define(HERO_CLASSES, hero.id, withIcon(entry, hero.id, 'avatar'));
      define(HERO_SPRITE_DATA, hero.id, sprite(catalogue[`heroes/${hero.id}`], 94, kit.spriteScale || 1.9, hero.id));
      kit.kit = {
        id: hero.id, name: hero.name,
        active: { id: kit.active.kind, name: hero.ability, description: kit.abilityDesc, cooldownMs: kit.active.cooldownMs, targeting: 'ground_point', effect: kit.active },
        ultimate: { id: kit.ultimate.kind, name: hero.ultimate, description: kit.ultimateDesc, chargeRequired: 100, effect: kit.ultimate }
      };
    });
    source.towers.forEach(({ id, name, cost }) => {
      const tower = pack.towers[id];
      byTower[id] = tower;
      const { icon, damage, fireRate, range, hp, desc, kind } = tower;
      define(TOWER_TYPES, id, withIcon({ id, name, icon, cost, damage, fireRate, range, type: kind, hp, desc }, id));
      define(TOWER_SPRITE_DATA, id, sprite(catalogue[`towers/${id}`], tower.spriteSize, tower.spriteScale, id, tower.aims ? { aims: tower.aims } : {}));
    });
    const { weapon } = pack;
    byWeapon[weapon.id] = weapon;
    define(WEAPONS_DATA, weapon.id, withIcon({
      id: weapon.id, name: source.weapon.name, icon: weapon.icon, level: 0, maxLevel: 5, damage: weapon.damage,
      fireRate: weapon.fireRate, range: weapon.range, type: weapon.type, desc: weapon.desc,
      evolutionName: source.weapon.evolution, evolutionDesc: weapon.evolutionDesc
    }, weapon.id));
    Object.entries(pack.enemies).forEach(([id, enemy]) => {
      byEnemy[id] = enemy;
      const named = source.enemies?.find(entry => entry.id === id);
      if (named) enemy.name = named.name;
      const stock = ROLES[enemy.role] || {};
      ['update', 'ready', 'done'].forEach(step => { if (!enemy[step] && stock[step]) enemy[step] = stock[step]; });
      const { from, like, tint, strength, mirror, trim } = enemy.art || {};
      const borrowed = from && ENEMY_SPRITE_DATA[from];
      const drawn = borrowed ? { src: borrowed.src, columns: 4, rows: borrowed.rows || 4 } : catalogue[like || `enemies/${id}`];
      define(ENEMY_SPRITE_DATA, id, sprite(drawn, enemy.spriteSize, enemy.spriteScale, id, {
        // Planche de base : une rangée par unité ; marche, marche, attaque, chute.
        ...(borrowed ? { dlcRow: borrowed.row } : {}),
        ...(mirror ? { dlcMirror: true } : {}),
        ...(trim ? { dlcTrim: trim } : {}),
        ...(tint ? { dlcTint: tint, dlcTintStrength: strength ?? 0.45 } : {})
      }));
    });
    source.bosses.forEach(boss => {
      const entry = pack.bosses[boss.id];
      byBoss[boss.id] = {
        id: boss.id, name: boss.name, title: entry.title, age: boss.age, isAdult: true, color: entry.color,
        traits: [pack.trait], stats: entry.stats, rewards: entry.rewards, counterplay: [entry.counterplay],
        signature: { mechanic: boss.id, name: boss.phases[0] }, recruitment: { available: false },
        signatures: entry.signatures,
        phases: boss.phases.map((name, index) => ({
          number: index + 1, threshold: [1, 0.66, 0.33][index], name, pattern: entry.patterns[index]
        }))
      };
      define(ENEMY_SPRITE_DATA, boss.id, sprite(catalogue[`bosses/${boss.id}`], entry.size, entry.spriteScale, boss.id));
    });
    pack.maps.forEach(map => {
      const layout = EXPANSION.worldLayouts.convergence;
      byMap[map.id] = map;
      map.layout = {
        ...layout, id: map.id, name: map.name, description: map.rule, tacticalNote: map.rule,
        buildBounds: { minX: 90, minY: 65, maxX: 1110, maxY: 735, x: 90, y: 65, width: 1020, height: 670 },
        spawnRoutes: routesOf(map)
      };
    });
    return true;
  }

  const mapForWave = (pack, number) => pack.maps.find(map => number <= map.untilWave) || pack.maps[pack.maps.length - 1];
  const waveOf = (pack, number) => pack.waves.find(entry => entry.number === Number(number)) || null;
  const isPackHero = id => Object.hasOwn(byHero, id);

  // La campagne en cours, ou null partout où ses règles doivent se taire (siège inversé, chasse, défi).
  function active(engine) {
    const run = engine.dlcRun;
    return run && engine.activeCampaignId === run.pack.campaign.id && engine.runMode === 'campaign'
      && !engine.reverseAssault && !engine.isTowerMode && !engine.dailyChallenge && !engine.activeBossHuntId
      ? run : null;
  }
  const mapOf = engine => (active(engine) ? byMap[engine.worldLayout?.id] || null : null);

  // Le temps d’un appel, les contenus du pack rejoignent les listes que le moteur parcourt.
  function exposed(pack, tables, callback) {
    const ids = [
      [WEAPONS_DATA, tables.weapons ? [pack.weapon.id] : []],
      [TOWER_TYPES, tables.towers ? Object.keys(pack.towers) : []]
    ];
    const toggle = enumerable => ids.forEach(([table, keys]) => keys.forEach(id => Object.defineProperty(table, id, { enumerable })));
    toggle(true);
    try { return callback(); } finally { toggle(false); }
  }

  const baseCampaign = proto.getCampaignDefinition;
  proto.getCampaignDefinition = function getDlcCampaign(...args) {
    const id = args.length ? args[0] : this.activeCampaignId;
    if (!Object.hasOwn(byCampaign, id)) return baseCampaign.apply(this, args);
    return this.dlcCampaignsCompleted?.includes(id) ? replayCampaigns[id] : byCampaign[id].campaign;
  };
  const baseBoss = proto.getBossDefinition;
  proto.getBossDefinition = function getDlcBoss(type) {
    return Object.hasOwn(byBoss, type) ? byBoss[type] : baseBoss.call(this, type);
  };
  const baseKit = proto.getHeroKit;
  proto.getHeroKit = function getDlcHeroKit(...args) {
    const id = args.length ? args[0] : this.selectedHero?.id;
    return isPackHero(id) ? byHero[id].kit : baseKit.apply(this, args);
  };
  const baseLayout = proto.getWorldLayout;
  proto.getWorldLayout = function getDlcLayout(...args) {
    const id = args.length ? args[0] : this.selectedLayoutId;
    return Object.hasOwn(byMap, id) ? byMap[id].layout : baseLayout.apply(this, args);
  };
  const baseSpecializations = proto.getDefenseSpecializationOptions;
  proto.getDefenseSpecializationOptions = function getDlcSpecializations(defense) {
    return Object.hasOwn(byTower, defense?.id) ? byTower[defense.id].specializations : baseSpecializations.call(this, defense);
  };
  const baseFlying = proto.isEnemyFlying;
  proto.isEnemyFlying = function isDlcEnemyFlying(enemy) {
    return enemy?.dlcRole ? enemy.traits.includes('flying') : baseFlying.call(this, enemy);
  };
  const baseTowerIds = proto.getUnlockedTowerIds;
  proto.getUnlockedTowerIds = function getDlcTowerIds() {
    const run = active(this);
    return run ? [...Object.keys(run.pack.towers), ...Object.keys(TOWER_TYPES)] : baseTowerIds.call(this);
  };
  const baseInitWeapons = proto.initWeapons;
  proto.initWeapons = function initDlcWeapons() {
    const run = active(this);
    return run ? exposed(run.pack, { weapons: true }, () => baseInitWeapons.call(this)) : baseInitWeapons.call(this);
  };
  const baseBuildBar = proto.renderBuildBar;
  proto.renderBuildBar = function renderDlcBuildBar() {
    const run = active(this);
    if (!run) return baseBuildBar.call(this);
    const result = exposed(run.pack, { towers: true }, () => baseBuildBar.call(this));
    const bar = document.getElementById('hud-build-bar');
    const cards = [...(bar?.querySelectorAll?.('.build-tower-card') || [])].filter(card => byTower[card.dataset.towerId]);
    if (cards.length) bar.prepend(...cards);
    return result;
  };
  const baseMap = proto.getDlcIllustratedMap;
  proto.getDlcIllustratedMap = function getDlcCampaignMap(...args) {
    const map = args.length ? null : mapOf(this);
    return map ? catalogue[`maps/${map.id}`] || null : baseMap.apply(this, args);
  };
  const baseWeather = proto.getActiveTacticalWeather;
  proto.getActiveTacticalWeather = function getDlcWeather() {
    return active(this) ? 'clear' : baseWeather.call(this);
  };

  // --- Partie : entrée, sortie, reprise -----------------------------------

  const freshRun = (pack, home) => ({
    pack, home, clock: 0, strikes: [], beams: [], ghosts: [], missiles: [], piercing: false, starting: null,
    ...pack.hooks?.state?.()
  });

  // Une seule partie par campagne DLC : la dernière jouée dans dlcCheckpoint, les autres ici.
  function stash(engine, checkpoint) {
    if (checkpoint) engine.dlcSavedRuns = { ...engine.dlcSavedRuns, [checkpoint.activeCampaignId]: checkpoint };
  }

  // Ce que le joueur retrouvera en quittant le pack ; seul `home` est écrit au premier niveau de la sauvegarde.
  function enter(engine, pack) {
    const { id } = pack.campaign;
    if (engine.dlcCheckpoint && engine.dlcCheckpoint.activeCampaignId !== id) {
      stash(engine, engine.dlcCheckpoint);
      engine.dlcCheckpoint = null;
    }
    if (engine.dlcRun) {
      if (engine.dlcRun.pack !== pack) stash(engine, engine.savedRunCheckpoint);
      return;
    }
    engine.dlcRun = freshRun(pack, {
      heroId: isPackHero(engine.selectedHero?.id) ? 'aria' : engine.selectedHero?.id || 'aria',
      layoutId: engine.selectedLayoutId,
      campaignId: engine.activeCampaignId,
      difficulty: engine.difficulty,
      rotation: engine.mapRotation.slice(),
      checkpoint: engine.savedRunCheckpoint || null
    });
  }

  function leave(engine, { keepRotation = false } = {}) {
    const run = engine.dlcRun;
    if (!run) return;
    const { home } = run;
    engine.dlcCheckpoint = engine.savedRunCheckpoint || null;
    engine.dlcRun = null;
    engine.activeRunCheckpoint = home.checkpoint;
    engine.savedRunCheckpoint = home.checkpoint;
    engine.professionalRetryCheckpointAvailable = false;
    engine.activeCampaignId = home.campaignId;
    engine.difficulty = home.difficulty;
    if (isPackHero(engine.selectedHero.id)) engine.selectedHero = HERO_CLASSES[home.heroId] || HERO_CLASSES.aria;
    Object.assign(engine, { placedTowers: [], enemies: [], enemyBullets: [], projectiles: [], hazards: [], bossHazards: [], waveActive: false });
    engine.applyWorldLayout(home.layoutId, { force: true, repositionUnits: false });
    if (!keepRotation) engine.setMapRotation(home.rotation);
    engine.initWeapons();
    engine.updateHeroPresentation();
  }

  const baseApplyLayout = proto.applyWorldLayout;
  proto.applyWorldLayout = function applyDlcLayout(layoutId = this.selectedLayoutId, options = {}) {
    // Le moteur ramène toute carte inconnue à la Convergence ; au départ, c’est celle du pack qu’il faut dresser.
    return baseApplyLayout.call(this, this.dlcRun?.starting || layoutId, options);
  };

  const baseStart = proto.startNewGame;
  proto.startNewGame = function startDlcRun(options = {}) {
    const id = options.campaignId || this.activeCampaignId;
    const pack = !options.dailyChallenge && Object.hasOwn(byCampaign, id) ? byCampaign[id] : null;
    if (!pack) {
      if (!this.dlcRun) return baseStart.call(this, options);
      const { layoutId } = this.dlcRun.home;
      leave(this, { keepRotation: Boolean(options.dailyChallenge) });
      return baseStart.call(this, Object.hasOwn(byMap, options.layoutId) ? { ...options, layoutId } : options);
    }
    enter(this, pack);
    const run = freshRun(pack, this.dlcRun.home);
    run.starting = mapForWave(pack, this.dlcResumeWave || 1).id;
    this.dlcRun = run;
    if (this.dlcSavedRuns?.[id]) delete this.dlcSavedRuns[id];
    this.setMapRotation([]);
    if (!pack.heroes[this.selectedHero.id]) this.selectedHero = HERO_CLASSES[Object.keys(pack.heroes)[0]];
    // Actif dès maintenant : les tables et la carte du pack servent pendant le départ lui-même.
    Object.assign(this, { activeCampaignId: id, runMode: 'campaign', isTowerMode: false, dailyChallenge: null, activeBossHuntId: null });
    try {
      return baseStart.call(this, { ...options, campaignId: id, rotation: undefined });
    } finally {
      run.starting = null;
      // Une reprise écrase ensuite cette dotation par celle du point de contrôle.
      this.coins = pack.loadout.coins + (this.hasResearch('res_supply_depot') ? 60 : 0);
      const weapon = this.weapons[this.selectedHero.startingWeapon];
      if (weapon) weapon.level = pack.loadout.weaponLevel;
      this.tutorialActive = false;
      this.syncTutorialCoach?.();
      loadIcons(this, pack);
      this.updateWeaponsHUD();
      this.updateHUD();
      if (!options.preserveCheckpoint) this.saveProgress();
    }
  };

  proto.startDlcCampaign = function startDlcCampaign(campaignId, heroId, difficulty = 'standard') {
    const pack = Object.hasOwn(byCampaign, campaignId) ? byCampaign[campaignId] : null;
    if (!pack || !pack.heroes[heroId]) return false;
    if (this.professionalTabConflict) {
      this.announce('Cette session reste verrouillée tant que l’autre partie est ouverte.');
      return false;
    }
    if (this.reverseAssault || this.isTowerMode || this.dailyChallenge || this.activeBossHuntId) {
      this.showFeedback('Terminez d’abord le mode en cours.', '#f59e0b');
      return false;
    }
    this.closeAllGameplayModals();
    enter(this, pack);
    this.selectedHero = HERO_CLASSES[heroId];
    this.startNewGame({ campaignId, difficulty });
    this.isPaused = false;
    this.heroAnimationState = 'intro';
    this.heroAnimationTimer = 1.6;
    explainMap(this);
    this.showCommanderComms('deploy');
    this.focusBattlefield();
    tell(this, pack, pack.story.briefing);
    return true;
  };

  proto.resumeDlcCampaign = function resumeDlcCampaign(campaignId) {
    const checkpoint = checkpointOf(this, campaignId);
    if (!checkpoint || this.reverseAssault || this.isTowerMode || this.dailyChallenge || this.activeBossHuntId) return false;
    this.closeAllGameplayModals();
    if (!this.restoreRunCheckpoint(checkpoint)) return false;
    this.isPaused = Boolean(this.getTopOpenModal?.());
    explainMap(this);
    this.focusBattlefield();
    return true;
  };

  // L’introduction met en pause : sans ce rappel, « LANCER LA VAGUE » restait grisé une fois refermée.
  const baseClose = proto.closeModal;
  proto.closeModal = function closeModalInDlc(...args) {
    const result = baseClose.apply(this, args);
    if (active(this)) this.syncTacticalControls();
    return result;
  };

  // Sans identifiant : la dernière campagne DLC jouée.
  function checkpointOf(engine, campaignId) {
    const latest = (engine.dlcRun ? engine.savedRunCheckpoint : engine.dlcCheckpoint) || null;
    if (!campaignId || latest?.activeCampaignId === campaignId) return latest;
    return engine.dlcRun?.pack.campaign.id === campaignId ? null : engine.dlcSavedRuns?.[campaignId] || null;
  }

  const baseBriefing = proto.openMissionBriefing;
  proto.openMissionBriefing = function openBriefingOutsideDlc() {
    leave(this);
    return baseBriefing.call(this);
  };

  const baseTower = proto.openTowerInfinitumModal;
  proto.openTowerInfinitumModal = function openTowerOutsideDlc() {
    const run = active(this);
    if (!run) return baseTower.call(this);
    this.showFeedback(`La Tour Infinitum attend la fin ${run.pack.campaign.ofName}.`, '#f59e0b');
    this.announce('Tour indisponible pendant la campagne du DLC.');
    return undefined;
  };

  const baseCapture = proto.captureGameplayState;
  proto.captureGameplayState = function captureDlcState() {
    return { ...baseCapture.call(this), dlcRun: this.dlcRun || null };
  };
  const baseRestoreState = proto.restoreGameplayState;
  proto.restoreGameplayState = function restoreDlcState(saved) {
    // Posé avant la base : elle redessine la barre de tours, qui dépend de la partie en cours.
    const previous = this.dlcRun;
    if (saved && typeof saved === 'object') this.dlcRun = saved.dlcRun || null;
    const result = baseRestoreState.call(this, saved);
    if (!result) this.dlcRun = previous;
    else if (this.dlcRun) this.renderBuildBar();
    return result;
  };

  const baseCheckpoint = proto.createRunCheckpoint;
  proto.createRunCheckpoint = function createDlcCheckpoint() {
    const checkpoint = baseCheckpoint.call(this);
    const run = checkpoint && active(this);
    if (run) checkpoint.dlcClock = run.clock;
    return checkpoint;
  };

  const baseSanitize = proto.sanitizeRunCheckpoint;
  proto.sanitizeRunCheckpoint = function sanitizeDlcCheckpoint(checkpoint) {
    const id = checkpoint?.activeCampaignId;
    const pack = Object.hasOwn(byCampaign, id) ? byCampaign[id] : null;
    if (!pack) return baseSanitize.call(this, checkpoint);
    const clean = exposed(pack, { weapons: true }, () => baseSanitize.call(this, checkpoint));
    if (!clean) return clean;
    clean.selectedLayoutId = mapForWave(pack, clean.nextWave).id;
    if (!pack.heroes[clean.selectedHeroId]) clean.selectedHeroId = Object.keys(pack.heroes)[0];
    clean.dlcClock = Number.isFinite(checkpoint.dlcClock) ? Math.max(0, Math.min(1e6, checkpoint.dlcClock)) : 0;
    return clean;
  };

  const baseRestore = proto.restoreRunCheckpoint;
  proto.restoreRunCheckpoint = function restoreDlcCheckpoint(checkpoint = this.savedRunCheckpoint) {
    const id = checkpoint?.activeCampaignId;
    const pack = Object.hasOwn(byCampaign, id) ? byCampaign[id] : null;
    if (!pack) return baseRestore.call(this, checkpoint);
    const clean = this.sanitizeRunCheckpoint(checkpoint);
    if (!clean) return false;
    enter(this, pack);
    this.dlcResumeWave = clean.nextWave;
    try {
      if (!baseRestore.call(this, checkpoint)) {
        leave(this);
        return false;
      }
    } finally { this.dlcResumeWave = 0; }
    this.dlcRun.clock = clean.dlcClock;
    return true;
  };

  const baseSave = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createDlcSaveData() {
    const data = baseSave.call(this);
    const completed = (this.dlcCampaignsCompleted || []).slice();
    const run = this.dlcRun;
    // Pendant un siège inversé, `data` décrit déjà la campagne suspendue : c’est elle qui fait foi.
    const others = { ...this.dlcSavedRuns };
    const kept = () => (Object.keys(others).length ? { dlcSavedRuns: others } : {});
    if (!run || data.activeCampaignId !== run.pack.campaign.id) {
      return { ...data, dlcCampaignsCompleted: completed, dlcActiveRun: this.dlcCheckpoint || null, ...kept() };
    }
    const { home } = run;
    return {
      ...data,
      selectedHeroId: home.heroId, selectedLayoutId: home.layoutId, activeCampaignId: home.campaignId,
      mapRotation: home.rotation.slice(), activeRun: home.checkpoint,
      dlcCampaignsCompleted: completed, dlcActiveRun: data.activeRun, ...kept()
    };
  };
  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadDlcProgress() {
    const result = baseLoad.call(this);
    this.dlcCampaignsCompleted = [];
    this.dlcCheckpoint = null;
    this.dlcSavedRuns = {};
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null');
      const completed = Array.isArray(saved?.dlcCampaignsCompleted) ? saved.dlcCampaignsCompleted : [];
      this.dlcCampaignsCompleted = Object.keys(byCampaign).filter(id => completed.includes(id));
      if (Object.hasOwn(byCampaign, saved?.dlcActiveRun?.activeCampaignId)) {
        this.dlcCheckpoint = this.sanitizeRunCheckpoint(saved.dlcActiveRun);
      }
      Object.keys(byCampaign).filter(id => saved?.dlcSavedRuns?.[id]?.activeCampaignId === id && id !== this.dlcCheckpoint?.activeCampaignId)
        .forEach(id => stash(this, this.sanitizeRunCheckpoint(saved.dlcSavedRuns[id])));
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };

  // --- Progression : rien ne déborde sur le jeu de base -------------------

  const baseSideMode = proto.isSideModeForPermanentProgression;
  proto.isSideModeForPermanentProgression = function isDlcSideMode() {
    return Boolean(active(this)) || baseSideMode.call(this);
  };
  const baseUnlockTowers = proto.unlockTowersForWave;
  proto.unlockTowersForWave = function unlockTowersOutsideDlc(number) {
    return active(this) ? false : baseUnlockTowers.call(this, number);
  };

  // Records, succès et déblocages appartiennent aux campagnes de base ; Crédits Haven et historique, eux, comptent.
  function keepRecords(engine, callback) {
    if (!active(engine)) return callback();
    const kept = {
      bestWave: engine.bestWave, bestScore: engine.bestScore, campaignCompletions: engine.campaignCompletions,
      totalCoinsEarned: engine.totalCoinsEarned,
      completedCampaignIds: new Set(engine.completedCampaignIds),
      unlockedTowerIds: new Set(engine.unlockedTowerIds),
      campaignCompletionsByDifficulty: { ...engine.campaignCompletionsByDifficulty }
    };
    try { return callback(); } finally {
      Object.assign(engine, kept);
      engine.saveProgress();
    }
  }
  const baseGameOver = proto.triggerGameOver;
  proto.triggerGameOver = function triggerDlcGameOver() {
    return keepRecords(this, () => baseGameOver.call(this));
  };

  const setText = (id, text) => {
    const node = document.getElementById(id);
    if (node) node.textContent = text;
  };
  const baseVictory = proto.triggerCampaignVictory;
  proto.triggerCampaignVictory = function triggerDlcVictory() {
    const run = active(this);
    if (!run || this.campaignVictoryClaimed) return baseVictory.call(this);
    const { story, campaign } = run.pack;
    const result = keepRecords(this, () => baseVictory.call(this));
    if (!this.dlcCampaignsCompleted) this.dlcCampaignsCompleted = [];
    if (!this.dlcCampaignsCompleted.includes(campaign.id)) this.dlcCampaignsCompleted.push(campaign.id);
    this.syncProgressionBriefing?.();
    setText('victory-title', story.endingTitle);
    setText('victory-description', story.ending);
    setText('victory-ending-copy', `${this.selectedHero.name} ${story.farewell}`);
    const endless = document.getElementById('btn-continue-endless');
    if (endless) endless.hidden = true;
    this.saveProgress();
    return result;
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function completeDlcWave() {
    const run = active(this);
    if (!run || this.waveRewardClaimed || !this.waveActive) return baseComplete.call(this);
    const finished = this.wave;
    const result = keepRecords(this, () => baseComplete.call(this));
    Object.assign(run, { strikes: [], missiles: [], ...run.pack.hooks?.waveState?.() });
    if (this.campaignVictory || this.isGameOver) return result;
    const next = mapForWave(run.pack, finished + 1);
    if (next.id === this.worldLayout.id) return result;
    this.applyWorldLayout(next.id, { rotation: true, force: true });
    run.clock = 0;
    // Le point de contrôle de la base date d’avant le changement de carte.
    const checkpoint = this.createRunCheckpoint();
    if (checkpoint) {
      this.activeRunCheckpoint = checkpoint;
      this.savedRunCheckpoint = checkpoint;
    }
    this.saveProgress();
    explainMap(this);
    tell(this, run.pack, run.pack.story.turning);
    return result;
  };

  // --- Vagues et récit ----------------------------------------------------

  function tell(engine, pack, scene) {
    if (!engine.hasEnteredAdultExperience) return;
    const map = pack.maps[scene.map];
    engine.queueCinematic({
      id: scene.id, src: catalogue[`maps/${map.id}`]?.src, alt: `${map.name}, vue du champ de bataille.`,
      eyebrow: scene.eyebrow, title: scene.title, description: scene.description
    });
  }
  function explainMap(engine) {
    const map = mapOf(engine);
    if (!map) return;
    engine.showTacticalBanner(map.name, map.ruleTitle, map.rule, 'amber', 9000);
    engine.announce(`${map.name}. ${map.rule}`);
  }

  const baseQueue = proto.buildWaveSpawnQueue;
  proto.buildWaveSpawnQueue = function buildDlcQueue(number = this.wave) {
    const run = active(this);
    const definition = run && waveOf(run.pack, number);
    if (!definition) return baseQueue.call(this, number);
    this.activeWaveDefinition = definition;
    const queue = definition.groups.flatMap(group => (
      Array.from({ length: this.getAdjustedWaveGroupCount(group) }, (_, index) => {
        const routeIndex = group.routePattern[index % group.routePattern.length] % this.spawnRoutes.length;
        return {
          type: group.type, routeIndex,
          atMs: group.delayMs + (index * group.intervalMs) + (this.spawnRoutes[routeIndex].cadenceOffsetMs || 0)
        };
      })
    )).sort((left, right) => left.atMs - right.atMs);
    if (definition.boss) queue.push({ type: definition.boss, routeIndex: run.pack.bosses[definition.boss].route, atMs: queue[queue.length - 1].atMs + 1400, boss: true });
    return queue;
  };

  const baseConfigure = proto.configureWave;
  proto.configureWave = function configureDlcWave(number, options = {}) {
    const result = baseConfigure.call(this, number, options);
    if (!active(this)) return result;
    // Les lieutenants des campagnes de base n’ont pas leur place ici.
    const strangers = new Set((root.INFERNAL_CITY_MINI_BOSSES?.roster || []).map(entry => entry.id));
    this.waveSpawnQueue = this.waveSpawnQueue.filter(entry => !strangers.has(entry.type));
    this.waveSpawnTarget = this.waveSpawnQueue.length;
    if (this.hasEnteredAdultExperience) new Set(this.waveSpawnQueue.map(entry => entry.type)).forEach(type => this.ensureEnemySprite(type));
    return result;
  };

  const baseDefinition = proto.getProfessionalWaveDefinition;
  proto.getProfessionalWaveDefinition = function getDlcWaveDefinition(number) {
    const run = active(this);
    return run ? waveOf(run.pack, number) : baseDefinition.call(this, number);
  };
  const baseDescribe = proto.describeProfessionalWave;
  proto.describeProfessionalWave = function describeDlcWave(number) {
    const run = active(this);
    const definition = run && waveOf(run.pack, number);
    if (!definition) return baseDescribe.call(this, number);
    const troops = definition.groups.map(group => {
      const name = byEnemy[group.type]?.name || EXPANSION.enemyDefinitions[group.type]?.name || group.type;
      return `${this.getAdjustedWaveGroupCount(group)} × ${name}`;
    });
    const boss = definition.boss ? [`Boss : ${byBoss[definition.boss].name}`] : [];
    return [definition.name, troops.join(', '), ...boss].join(' · ');
  };

  // La première apparition d’une unité dit comment la contrer.
  function introduceUnits(engine, run) {
    const typesOf = entry => entry.groups.map(group => group.type).filter(type => byEnemy[type]);
    const seen = new Set(run.pack.waves.filter(entry => entry.number < engine.wave).flatMap(typesOf));
    const fresh = typesOf(waveOf(run.pack, engine.wave) || { groups: [] }).find(type => !seen.has(type));
    const { boss } = waveOf(run.pack, engine.wave) || {};
    if (boss) engine.showTacticalBanner('BOSS EN APPROCHE', byBoss[boss].name, byBoss[boss].counterplay[0], 'danger', 7000);
    if (!fresh) return;
    engine.showTacticalBanner('NOUVELLE UNITÉ', byEnemy[fresh].name, byEnemy[fresh].hint, 'amber', 6000);
  }

  const baseComms = proto.showCommanderComms;
  proto.showCommanderComms = function showDlcComms(eventKey, customLine = '') {
    const run = active(this);
    if (!run || customLine) return baseComms.call(this, eventKey, customLine);
    const line = eventKey === 'wave_start' ? waveOf(run.pack, this.wave)?.story : byHero[this.selectedHero.id]?.voice[eventKey];
    if (eventKey === 'wave_start') introduceUnits(this, run);
    return baseComms.call(this, eventKey, line || '');
  };

  // --- Frappes annoncées --------------------------------------------------

  const waveScale = engine => 1 + (Math.max(0, engine.wave - 1) * 0.1);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  // Toute attaque au sol passe ici : une forme visible, un délai, puis l’effet.
  function strike(engine, run, options) {
    run.strikes.push({ total: options.delay, wait: 0, ...options });
  }
  function strikeHits(engine, zone, point, margin = 0) {
    return zone.x2 === undefined
      ? distance(zone, point) <= zone.radius + margin
      : engine.distToSegment(point, zone, { x: zone.x2, y: zone.y2 }) <= zone.width + margin;
  }
  function hurtTower(engine, tower, damage, disable) {
    if (tower.ultimateInvulnerableTimer > 0) return;
    if (disable > 0) tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, disable);
    if (!(damage > 0)) return;
    tower.hp -= damage;
    engine.addFloatingText(`-${Math.round(damage)}`, tower.x, tower.y - 24, '#fca5a5');
    if (tower.hp > 0) return;
    engine.placedTowers = engine.placedTowers.filter(entry => entry !== tower);
    engine.showFeedback(`${tower.name} détruite.`, '#ef4444');
  }
  function resolveStrike(engine, run, zone) {
    if (zone.friendly) {
      [...engine.enemies].forEach(enemy => {
        if (!enemy.dead && strikeHits(engine, zone, enemy, enemy.radius)) engine.damageEnemy(enemy, zone.damage);
      });
    } else {
      [...engine.placedTowers].forEach(tower => {
        if (strikeHits(engine, zone, tower)) hurtTower(engine, tower, zone.damage, zone.disable);
      });
      if (zone.citadel && !engine.isOverdriveActive && engine.invincibleTimer <= 0
        && strikeHits(engine, zone, engine.citadel, engine.citadel.radius)) engine.damageCitadel(zone.citadel);
    }
    zone.then?.(engine, run, zone);
    if (!engine.prefersReducedMotion && engine.particles.length < 220) {
      engine.particles.push({
        type: 'gravity_ring', x: zone.x2 === undefined ? zone.x : (zone.x + zone.x2) / 2,
        y: zone.y2 === undefined ? zone.y : (zone.y + zone.y2) / 2,
        radius: 16, maxRadius: zone.radius || 90, life: 0.35, maxLife: 0.35, color: zone.color
      });
    }
    audio.playExplosion?.();
  }
  function updateStrikes(engine, run, dt) {
    const due = [];
    run.strikes = run.strikes.filter(zone => {
      if (zone.source && (zone.source.dead || (zone.breakable && zone.source.stunTimer > 0))) return false;
      if (zone.wait > 0) { zone.wait -= dt; return true; }
      zone.delay -= dt;
      if (zone.delay > 0) return true;
      due.push(zone);
      return false;
    });
    due.forEach(zone => resolveStrike(engine, run, zone));
  }
  const priciest = (engine, count) => engine.placedTowers.slice()
    .sort((left, right) => (right.investedCost || 0) - (left.investedCost || 0)).slice(0, count);
  // Projectile lent dessiné par le socle ; `hit` reçoit le point d’impact.
  function launch(run, options) {
    run.missiles.push({ speed: 420, life: 6, color: '#e2e8f0', size: 6, trail: [], ...options });
  }
  function updateMissiles(engine, run, dt) {
    const landed = [];
    run.missiles = run.missiles.filter(missile => {
      const { target } = missile;
      if (target && !target.dead) Object.assign(missile, { tx: target.x, ty: target.y });
      const gap = Math.hypot(missile.tx - missile.x, missile.ty - missile.y);
      missile.angle = Math.atan2(missile.ty - missile.y, missile.tx - missile.x);
      missile.trail.push({ x: missile.x, y: missile.y });
      if (missile.trail.length > 12) missile.trail.shift();
      missile.life -= dt;
      const reached = gap <= (missile.speed * dt) + (target && !target.dead ? target.radius : 0);
      const travel = reached ? gap : missile.speed * dt;
      missile.x += Math.cos(missile.angle) * travel;
      missile.y += Math.sin(missile.angle) * travel;
      if (reached) landed.push(missile);
      return !reached && missile.life > 0;
    });
    landed.forEach(missile => missile.hit(engine, run, missile));
  }

  // Trait lumineux éphémère entre deux points ; `to` peut être une unité, il s’éteint à sa mort.
  function beam(run, options) {
    run.beams.push({ life: 0.2, width: 3, outer: 'rgba(148, 163, 184, 0.5)', inner: '#f8fafc', ...options });
  }

  // Pendant l’appel, les dégâts ignorent l’armure des carapaces.
  function piercing(run, callback) {
    run.piercing = true;
    try { return callback(); } finally { run.piercing = false; }
  }

  // --- Rôles d’ennemis prêts à l’emploi --------------------------------------

  const inArena = (engine, enemy) => enemy.x >= 0 && enemy.x <= engine.worldWidth && enemy.y >= 0 && enemy.y <= engine.worldHeight;

  // Révélée, une unité furtive reste visible et ciblable pendant `seconds`.
  function reveal(enemy, seconds) {
    enemy.dlcRevealed = Math.max(Number(enemy.dlcRevealed) || 0, seconds);
    enemy.stealthTimer = 0;
  }

  const ROLES = {
    // L’égide (shieldRatio) revient entière après `regenAfter` secondes sans coup.
    regen: {
      update(engine, run, enemy, dt, data) {
        if (enemy.shield < enemy.maxShield && enemy.dlcSinceHit >= data.regenAfter) enemy.shield = enemy.maxShield;
        return 1;
      }
    },
    // Carapace (shieldRatio + armor) ; brisée, l’unité est sonnée (breakStun) puis charge (rush).
    armored: { update: (engine, run, enemy, dt, data) => (enemy.shield > 0 ? 1 : data.rush) },
    // Invisible hors de portée de vue (`sight`) d’une tour ou de la Citadelle, ou tant qu’on ne la révèle pas.
    stealth: {
      update(engine, run, enemy, dt, data) {
        const seen = enemy.dlcRevealed > 0 || distance(enemy, engine.citadel) <= engine.citadel.radius + data.sight
          || engine.placedTowers.some(tower => distance(tower, enemy) <= data.sight);
        enemy.stealthTimer = seen ? 0 : 0.4;
        return 1;
      }
    },
    // Soigne `cast.heal` des PV autour d’elle, seulement s’il y a quelqu’un à soigner.
    healer: {
      ready: (engine, run, enemy, cast) => engine.enemies.some(ally => ally !== enemy && !ally.dead && !ally.isBoss && ally.hp < ally.maxHp && distance(ally, enemy) <= cast.radius),
      done(engine, run, enemy, cast, data) {
        engine.enemies.forEach(ally => {
          if (ally === enemy || ally.dead || ally.isBoss || distance(ally, enemy) > cast.radius) return;
          const healed = Math.min(ally.maxHp - ally.hp, ally.maxHp * cast.heal);
          if (healed <= 0) return;
          ally.hp += healed;
          engine.addFloatingText(`+${Math.round(healed)}`, ally.x, ally.y - 20, data.color);
        });
      }
    },
    // Couvre ses voisins d’une égide valant `cast.shield` de leurs PV.
    aegis: {
      ready: (engine, run, enemy, cast) => engine.enemies.some(ally => ally !== enemy && !ally.dead && !ally.isBoss && !(ally.shield > 0) && distance(ally, enemy) <= cast.radius),
      done(engine, run, enemy, cast) {
        engine.enemies.forEach(ally => {
          if (ally === enemy || ally.dead || ally.isBoss || distance(ally, enemy) > cast.radius) return;
          const shield = ally.maxHp * cast.shield;
          if ((Number(ally.shield) || 0) >= shield) return;
          ally.maxShield = Math.max(Number(ally.maxShield) || 0, shield);
          ally.shield = shield;
        });
      }
    },
    // Vise à `cast.range` la tour la plus chère : zone annoncée, dégâts et neutralisation.
    siege: {
      ready(engine, run, enemy, cast, data) {
        const target = priciest(engine, Infinity).find(tower => distance(tower, enemy) <= cast.range);
        if (!target) return false;
        enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
        strike(engine, run, {
          x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, disable: cast.disable,
          color: data.color, label: cast.label, source: enemy, breakable: true
        });
        return true;
      }
    }
  };

  // --- Règles de carte et tours --------------------------------------------

  // Le crochet `name` du pack en cours, ou undefined s’il n’en a pas.
  const hook = (run, name, ...args) => run.pack.hooks?.[name]?.(...args);

  const baseCanTarget = proto.canDefenseTargetEnemy;
  proto.canDefenseTargetEnemy = function canDlcDefenseTarget(defense, enemy) {
    if (!baseCanTarget.call(this, defense, enemy)) return false;
    const map = mapOf(this);
    return !map || hook(this.dlcRun, 'canTarget', this, this.dlcRun, map, defense, enemy) !== false;
  };
  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function damageOnDlcMap(defense, enemy, amount) {
    const map = defense && enemy && mapOf(this);
    const factor = (map && hook(this.dlcRun, 'damageFactor', this, this.dlcRun, map, defense, enemy)) || 1;
    return baseDefenseDamage.call(this, defense, enemy, amount * factor);
  };

  const baseValidate = proto.validateDefensePlacement;
  proto.validateDefensePlacement = function validateOnDlcFloor(x, y, options = {}) {
    const result = baseValidate.call(this, x, y, options);
    const map = result.ok && mapOf(this);
    return map?.isFloor && !map.isFloor({ x, y }) ? { ok: false, reason: 'dlc-floor' } : result;
  };
  const baseFailure = proto.getDefensePlacementFailureMessage;
  proto.getDefensePlacementFailureMessage = function explainDlcPlacement(reason) {
    const map = mapOf(this);
    const special = map && hook(this.dlcRun, 'placementMessage', this, this.dlcRun, map, this.buildCursor);
    if (special) return special;
    return reason === 'dlc-floor' ? map?.floorMessage || 'Construisez sur le dallage, pas sur l’architecture.' : baseFailure.call(this, reason);
  };

  // Pointeur, clavier et manette passent tous par la construction : la carte peut répondre avant elle.
  const baseBuild = proto.buildSelectedTowerAt;
  proto.buildSelectedTowerAt = function buildOnDlcMap(x, y) {
    const map = this.isGameplayInputBlocked() ? null : mapOf(this);
    if (map && hook(this.dlcRun, 'useAt', this, this.dlcRun, map, { x, y })) return undefined;
    return baseBuild.call(this, x, y);
  };

  const baseTowers = proto.updatePlacedTowers;
  proto.updatePlacedTowers = function updateDlcTowers(dt) {
    const run = active(this);
    if (!run) return baseTowers.call(this, dt);
    const map = mapOf(this);
    // Portée modifiée pour ce pas seulement : niveaux, reventes et sauvegardes gardent la vraie valeur.
    const changed = this.placedTowers.map(tower => {
      const { range } = tower;
      tower.range *= hook(run, 'rangeFactor', this, run, map, tower) || 1;
      return { tower, range, applied: tower.range };
    });
    try { return baseTowers.call(this, dt); } finally {
      changed.forEach(({ tower, range, applied }) => { if (tower.range === applied) tower.range = range; });
    }
  };

  const baseFireTower = proto.fireTower;
  proto.fireTower = function fireDlcTower(tower, target) {
    const data = Object.hasOwn(byTower, tower.id) ? byTower[tower.id] : null;
    const run = data && active(this);
    if (!run) return baseFireTower.call(this, tower, target);
    const modifiers = data.specializations.find(option => option.id === tower.specializationId)?.modifiers || {};
    const damage = tower.damage
      * (this.quadDamageTimer > 0 ? 4 : 1)
      * this.getRunModifierProduct('defenseDamageMultiplier')
      * this.getDefenseAuraModifiers(tower).damageMultiplier;
    tower.facingAngle = Math.atan2(target.y - tower.y, target.x - tower.x);
    tower.animationTimer = 0.34;
    data.fire(this, run, { tower, target, data, modifiers, damage });
    return undefined;
  };

  const baseFireWeapon = proto.fireWeapon;
  proto.fireWeapon = function fireDlcWeapon(weapon, target) {
    const data = Object.hasOwn(byWeapon, weapon.id) ? byWeapon[weapon.id] : null;
    const run = data && active(this);
    if (!run) return baseFireWeapon.call(this, weapon, target);
    const angle = Math.atan2(target.y - this.citadel.y, target.x - this.citadel.x);
    const muzzle = {
      x: this.citadel.x + (Math.cos(angle) * this.citadelOutset),
      y: this.citadel.y + (Math.sin(angle) * this.citadelOutset)
    };
    const damage = weapon.damage * weapon.level * (this.quadDamageTimer > 0 ? 4 : 1) * this.getShrineDamageMultiplier();
    this.heroFacingAngle = angle;
    if (!['ability', 'ultimate'].includes(this.heroAnimationState)) {
      this.heroAnimationState = 'attack';
      this.heroAnimationTimer = 0.3;
    }
    data.fire(this, run, { weapon, target, data, damage, muzzle, angle });
    return undefined;
  };

  // --- Héroïnes -----------------------------------------------------------

  function nearestRoad(engine, point) {
    return engine.spawnRoutes.map(route => ({
      route,
      gap: Math.min(...route.polyline.slice(1).map((to, index) => engine.distToSegment(point, route.polyline[index], to)))
    })).sort((left, right) => left.gap - right.gap)[0].route;
  }
  function pointOnRoad(polyline, ratio) {
    const legs = polyline.slice(1).map((to, index) => ({ from: polyline[index], to, length: distance(polyline[index], to) }));
    let rest = legs.reduce((sum, leg) => sum + leg.length, 0) * Math.max(0, Math.min(1, ratio));
    const leg = legs.find(entry => { if (rest <= entry.length) return true; rest -= entry.length; return false; }) || legs[legs.length - 1];
    const t = Math.min(1, rest / leg.length);
    return { x: leg.from.x + ((leg.to.x - leg.from.x) * t), y: leg.from.y + ((leg.to.y - leg.from.y) * t) };
  }

  const baseAbility = proto.executeHeroAbilityAt;
  proto.executeHeroAbilityAt = function executeDlcAbility(x, y) {
    const kit = byHero[this.selectedHero?.id];
    const result = baseAbility.call(this, x, y);
    const run = kit && result?.ok ? active(this) : null;
    if (!run) return result;
    const effect = kit.active;
    effect.cast(this, run, { x, y }, effect, kit);
    return result;
  };

  const baseUltimate = proto.applySelectedHeroUltimate;
  proto.applySelectedHeroUltimate = function applyDlcUltimate() {
    const kit = byHero[this.selectedHero?.id];
    const run = kit && active(this);
    if (!run) return baseUltimate.call(this);
    kit.ultimate.cast(this, run, kit.ultimate, kit);
    return undefined;
  };

  // --- Ennemis ------------------------------------------------------------

  const baseSpawn = proto.spawnEnemy;
  proto.spawnEnemy = function spawnDlcEnemy(type, routeIndex, options = {}) {
    const run = active(this);
    const definition = options.countForWave && run ? waveOf(run.pack, this.wave) : null;
    const scaled = definition && !options.isBoss && !Object.hasOwn(byBoss, type) ? { ...options, hpMultiplier: definition.troopHp } : options;
    const data = Object.hasOwn(byEnemy, type) ? byEnemy[type] : null;
    if (!data) {
      const boss = baseSpawn.call(this, type, routeIndex, scaled);
      if (boss && Object.hasOwn(byBoss, type)) boss.dlcSignature = { cooldown: 1.5, windup: 0, total: 1 };
      return boss;
    }
    // Bâti sur une unité de base : l’échelle de vague, la difficulté et les réglages s’appliquent tels quels.
    const enemy = baseSpawn.call(this, data.base, routeIndex, scaled);
    if (!enemy) return enemy;
    const base = EXPANSION.enemyDefinitions[data.base].stats;
    const { stats } = data;
    enemy.maxHp *= stats.hp / base.hp;
    enemy.hp = enemy.maxHp;
    enemy.speed *= stats.speed / base.speed;
    enemy.baseSpeed *= stats.speed / base.speed;
    enemy.damage *= stats.damage / base.damage;
    Object.assign(enemy, {
      type, name: data.name, color: data.color, radius: stats.radius, authoredReward: stats.reward, traits: data.traits.slice(),
      dlcRole: data.role, dlcCast: { cooldown: data.cast?.first || 0, windup: 0 }, dlcSinceHit: 0
    });
    if (data.shieldRatio) {
      enemy.maxShield = Math.round(enemy.maxHp * data.shieldRatio);
      enemy.shield = enemy.maxShield;
    }
    if (this.hasEnteredAdultExperience) this.ensureEnemySprite(type);
    return enemy;
  };

  // Rend le facteur de vitesse de l’unité pour ce pas : 0 pendant une incantation, sinon celui de son rôle.
  function updateRole(engine, run, enemy, dt) {
    const data = byEnemy[enemy.type];
    enemy.dlcBreak = Math.max(0, (Number(enemy.dlcBreak) || 0) - dt);
    enemy.dlcSinceHit += dt;
    const pace = data.update?.(engine, run, enemy, dt, data) ?? 1;
    const { cast } = data;
    if (!cast) return pace;
    const state = enemy.dlcCast;
    if (state.windup > 0) {
      if (enemy.stunTimer > 0) {
        state.windup = 0;
        state.cooldown = cast.cooldown;
        engine.addFloatingText(`${cast.label} ROMPU`, enemy.x, enemy.y - 44, PALE);
        return pace;
      }
      state.windup -= dt;
      enemy.attackAnimationTimer = 0.3;
      if (state.windup > 0) return 0;
      state.cooldown = cast.cooldown;
      data.done?.(engine, run, enemy, cast, data);
      return pace;
    }
    state.cooldown -= dt;
    if (state.cooldown > 0 || enemy.stunTimer > 0 || !inArena(engine, enemy)) return pace;
    if (!data.ready(engine, run, enemy, cast, data)) return pace;
    state.windup = cast.windup;
    return 0;
  }

  // --- Boss ---------------------------------------------------------------

  function summon(engine, boss, [type, count]) {
    for (let index = 0; index < count; index++) {
      const angle = (TAU * index) / count;
      engine.spawnEnemy(type, boss.routeIndex, {
        x: boss.x + (Math.cos(angle) * 90), y: boss.y + (Math.sin(angle) * 90),
        waypointIndex: boss.waypointIndex, countForWave: false
      });
    }
  }

  // kind « circle » : autour du boss ; « towers » : sur les tours les plus chères ; « lines » : lames qui les traversent.
  // Sinon signature.cast(engine, run, boss, signature, common, targets).
  function castSignature(engine, run, boss, signature) {
    const common = { delay: signature.windup, damage: signature.damage, disable: signature.disable, color: boss.color, source: boss, label: signature.label };
    const targets = priciest(engine, signature.count || 0);
    if (signature.kind === 'circle') {
      strike(engine, run, { ...common, x: boss.x, y: boss.y, radius: signature.radius });
      boss.dlcHold = signature.windup;
    } else if (signature.kind === 'lines') {
      targets.forEach(tower => {
        const angle = Math.atan2(tower.y - boss.y, tower.x - boss.x);
        const reach = Math.min(640, distance(tower, boss) + 140);
        strike(engine, run, { ...common, x: boss.x, y: boss.y, x2: boss.x + (Math.cos(angle) * reach), y2: boss.y + (Math.sin(angle) * reach), width: signature.width });
      });
      boss.dlcHold = signature.windup;
    } else if (signature.kind === 'towers') {
      targets.forEach((tower, index) => strike(engine, run, {
        ...common, x: tower.x, y: tower.y, radius: signature.radius, wait: index * (signature.stagger || 0), citadel: signature.citadel
      }));
    }
    signature.cast?.(engine, run, boss, signature, common, targets);
    if (signature.summon) summon(engine, boss, signature.summon);
    audio.playBossAttack?.();
  }

  const BOSS_STANDOFF = 325;
  const BOSS_ENTRY_PACE = 2.2;
  const BOSS_GUARD = 0.25;

  function updateBoss(engine, run, boss, dt) {
    const state = boss.dlcSignature;
    const signature = byBoss[boss.type].signatures[Math.max(0, (boss.bossPhase || 1) - 1)];
    state.windup = Math.max(0, state.windup - dt);
    boss.dlcHold = Math.max(0, (Number(boss.dlcHold) || 0) - dt);
    // Le boss officie à distance pendant deux phases, puis marche sur la Citadelle.
    const pace = boss.dlcHold > 0 || ((boss.bossPhase || 1) < 3 && distance(boss, engine.citadel) <= BOSS_STANDOFF) ? 0 : 1;
    if (!inArena(engine, boss)) return BOSS_ENTRY_PACE;
    if (boss.stunTimer > 0 || boss.poseState === 'phase_shift') return pace;
    state.cooldown -= dt;
    if (state.cooldown <= 0) {
      state.cooldown = signature.cooldown;
      state.windup = signature.windup;
      state.total = signature.windup;
      castSignature(engine, run, boss, signature);
    }
    return boss.dlcHold > 0 ? 0 : pace;
  }

  const baseEnemies = proto.updateEnemies;
  proto.updateEnemies = function updateDlcEnemies(dt) {
    const run = active(this);
    if (!run || this.freezeTimer > 0) return baseEnemies.call(this, dt);
    // Vitesse modifiée pour ce pas seulement : les autres modules restent maîtres d’enemy.speed.
    const map = mapOf(this);
    const changed = [];
    [...this.enemies].forEach(enemy => {
      if (enemy.dead) return;
      if (enemy.dlcRevealed > 0) enemy.dlcRevealed = Math.max(0, enemy.dlcRevealed - dt);
      const pace = enemy.dlcRole ? updateRole(this, run, enemy, dt) : (enemy.dlcSignature ? updateBoss(this, run, enemy, dt) : 1);
      const factor = map ? pace * (hook(run, 'enemyPace', this, run, map, enemy) ?? 1) : pace;
      if (factor === 1) return;
      changed.push({ enemy, speed: enemy.speed });
      enemy.speed *= factor;
    });
    try { return baseEnemies.call(this, dt); } finally { changed.forEach(({ enemy, speed }) => { enemy.speed = speed; }); }
  };

  const baseDamage = proto.damageEnemy;
  proto.damageEnemy = function damageDlcEnemy(enemy, amount, options) {
    if (enemy?.dlcSignature && !enemy.dead) {
      // Hors du terrain et pendant une mue, le boss encaisse à peine : chaque phase a le temps d’être jouée.
      const guarded = !inArena(this, enemy) || enemy.poseState === 'phase_shift';
      return baseDamage.call(this, enemy, guarded ? amount * BOSS_GUARD : amount, options);
    }
    if (!enemy?.dlcRole || enemy.dead) return baseDamage.call(this, enemy, amount, options);
    const data = byEnemy[enemy.type];
    const shielded = enemy.shield > 0;
    enemy.dlcSinceHit = 0;
    const run = this.dlcRun;
    const armored = shielded && data.armor && !run?.piercing ? amount * (1 - data.armor) : amount;
    const result = baseDamage.call(this, enemy, (run && data.onHit?.(this, run, enemy, armored, data)) ?? armored, options);
    if (shielded && enemy.shield <= 0 && !enemy.dead) {
      enemy.dlcBreak = 0.5;
      if (data.breakStun) {
        enemy.stunTimer = Math.max(Number(enemy.stunTimer) || 0, data.breakStun);
        this.addFloatingText('CARAPACE BRISÉE', enemy.x, enemy.y - 44, PALE);
      }
    }
    return result;
  };

  const baseKill = proto.killEnemy;
  proto.killEnemy = function killDlcEnemy(enemy) {
    const run = enemy && !enemy.dead && (enemy.dlcRole || enemy.dlcSignature) ? active(this) : null;
    const result = baseKill.call(this, enemy);
    if (run && enemy.dead) {
      if (!this.prefersReducedMotion && run.ghosts.length < 40) {
        run.ghosts.push({ type: enemy.type, boss: enemy.isBoss, x: enemy.x, y: enemy.y, flip: Math.cos(enemy.facingAngle || 0) < 0, life: enemy.isBoss ? 1.6 : 0.6, total: enemy.isBoss ? 1.6 : 0.6 });
      }
      byEnemy[enemy.type]?.onDeath?.(this, run, enemy);
      if (enemy.isBoss) hook(run, 'bossDown', this, run, enemy);
    }
    return result;
  };

  const baseUpdate = proto.update;
  proto.update = function updateDlcRun(dt) {
    const run = active(this);
    if (run && !this.isPaused && !this.isGameOver) {
      const fade = list => list.filter(entry => (entry.life -= dt) > 0);
      run.beams = fade(run.beams);
      run.ghosts = fade(run.ghosts);
      hook(run, 'tick', this, run, dt);
      if (this.waveActive) {
        const map = mapOf(this);
        run.clock += dt;
        hook(run, 'step', this, run, map, dt);
        updateStrikes(this, run, dt);
        updateMissiles(this, run, dt);
        hook(run, 'effects', this, run, map, dt);
      }
    }
    return baseUpdate.call(this, dt);
  };

  // --- Images -------------------------------------------------------------

  // Aucun portrait ni icône n’existe pour les packs : on les découpe dans les planches approuvées.
  // pack.icons[id] = [planche, colonne, ligne, centre x, centre y, côté], en fractions de case.
  function loadIcons(engine, pack) {
    if (!engine.hasEnteredAdultExperience) return;
    [engine.selectedHero.id, ...Object.keys(pack.towers), pack.weapon.id].forEach(id => {
      if (icons.has(id)) return;
      const [key, column, row, cx, cy, side] = pack.icons[id];
      const spec = catalogue[key];
      const image = spec && engine.preloadSpriteAsset(spec.src, spec.name);
      if (!image?.addEventListener) return;
      const crop = () => {
        const cell = image.naturalWidth / spec.columns;
        const canvas = document.createElement('canvas');
        canvas.width = 128;
        canvas.height = 128;
        const ctx = canvas.getContext?.('2d');
        if (!ctx || !cell || icons.has(id)) return;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(image, (column + cx - (side / 2)) * cell, (row + cy - (side / 2)) * cell, side * cell, side * cell, 0, 0, 128, 128);
        icons.set(id, canvas.toDataURL('image/png'));
        if (!active(engine)) return;
        if (byTower[id]) engine.renderBuildBar();
        else if (byWeapon[id]) engine.updateWeaponsHUD();
        else {
          engine.updateHeroPresentation();
          // Le premier message radio part souvent avant la planche : son portrait vide est remplacé sur place.
          const radio = document.getElementById('comms-avatar-img');
          if (radio?.src === EMPTY_ICON) radio.src = icons.get(id);
        }
      };
      if (image.complete && image.naturalWidth) crop();
      else image.addEventListener('load', crop, { once: true });
    });
    [pack.weapon.id].forEach(id => engine.preloadSpriteAsset(catalogue[`evolutions/${id}`]?.src, 'Évolution'));
  }

  // Les fenêtres d’amélioration cherchent un fichier d’icône qui n’existe pas pour l’arme du pack.
  ['triggerLevelUpModal', 'triggerEvolutionModal'].forEach(name => {
    const base = proto[name];
    proto[name] = function openWithDlcIcons(...args) {
      const result = base.apply(this, args);
      const id = active(this)?.pack.weapon.id;
      if (id) {
        document.getElementById('upgrade-options-container')?.querySelectorAll?.(`img[src$="/${id}.png"]`)
          .forEach(image => { image.src = WEAPONS_DATA[id].iconSrc; });
      }
      return result;
    };
  });

  // Copie teintée d’une planche, réduite à 128 px par case : le relief reste, la couleur change.
  const tints = new Map();
  function tinted(engine, image, data) {
    if (!data.dlcTint || !engine.isSpriteReady(image)) return image;
    if (tints.has(data.dlcId)) return tints.get(data.dlcId);
    const scale = Math.min(1, (128 * data.columns) / image.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return image;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = data.dlcTintStrength;
    ctx.fillStyle = data.dlcTint;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = 1;
    // Certaines planches débordent sur la case voisine.
    if (data.dlcTrim) {
      const [side, bottom] = data.dlcTrim;
      const width = canvas.width / data.columns;
      const height = canvas.height / data.rows;
      for (let column = 0; column <= data.columns; column++) ctx.clearRect((column - side) * width, 0, side * 2 * width, canvas.height);
      for (let row = 1; row <= data.rows; row++) ctx.clearRect(0, (row - bottom) * height, canvas.width, bottom * height);
    }
    canvas.complete = true;
    tints.set(data.dlcId, canvas);
    return canvas;
  }

  const HERO_ROWS = { intro: 0, idle: 1, attack: 2, ability: 3, ultimate: 4, victory: 5, defeat: 6, outro: 7 };
  const HERO_SECONDS = { intro: 1.6, attack: 0.3, ability: 0.72, ultimate: 0.95, victory: 2.2, defeat: 3, outro: 4 };
  const once = (left, total) => Math.max(0, Math.min(7, Math.floor((1 - (left / total)) * 8)));
  // Case entière : le fondu du moteur entre deux cases rendait les unités à demi transparentes.
  const loop = (engine, phase = 0) => (engine.prefersReducedMotion ? 0 : Math.floor(((engine.animationClock * 8) + phase) % 8));

  // La base choisit taille, ombre et repères ; ici, seulement la case de la planche du pack.
  function posed(engine, pose, callback) {
    engine.dlcPose = pose;
    try { return callback(); } finally { engine.dlcPose = null; }
  }
  const baseAtlas = proto.drawAtlasFrame;
  proto.drawAtlasFrame = function drawDlcAtlas(image, data, frame, x, y, size, options = {}) {
    if (!data?.dlcId) return baseAtlas.call(this, image, data, frame, x, y, size, options);
    const pose = this.dlcPose;
    const plate = tinted(this, image, data);
    const drawn = data.dlcTint || data.dlcMirror
      ? { ...options, ...(data.dlcTint ? { allowSmooth: false } : {}), ...(data.dlcMirror ? { flipX: !options.flipX } : {}) } : options;
    if (!pose) return baseAtlas.call(this, plate, data, frame, x, y, size * data.dlcScale, drawn);
    const cell = data.dlcRow === undefined ? { row: pose.row, smoothFrame: pose.frame }
      : {
        row: data.dlcRow, smoothFrame: pose.row === 0 ? Math.floor(pose.frame / 2) % 2 : Math.min(3, pose.row + 1),
        ...(pose.fade === undefined ? {} : { alpha: pose.fade })
      };
    return baseAtlas.call(this, plate, data, pose.frame, x, y, size * data.dlcScale, { ...drawn, ...cell });
  };

  const baseDrawHero = proto.drawHero;
  proto.drawHero = function drawDlcHero(x, y, options = {}) {
    if (!isPackHero(options.heroId || this.selectedHero?.id)) return baseDrawHero.call(this, x, y, options);
    const state = HERO_ROWS[this.heroAnimationState] === undefined ? 'idle' : this.heroAnimationState;
    const frame = state === 'idle' ? loop(this) : once(this.heroAnimationTimer, HERO_SECONDS[state]);
    return posed(this, { row: HERO_ROWS[state], frame }, () => baseDrawHero.call(this, x, y, options));
  };

  const baseDrawTower = proto.drawTower;
  proto.drawTower = function drawDlcTower(tower, options = {}) {
    if (!Object.hasOwn(byTower, tower.id)) return baseDrawTower.call(this, tower, options);
    // Niveaux 1 à 3, puis les rangées « charged » et « overdrive » au-delà.
    const pose = { row: Math.max(0, Math.min(4, (tower.level || 1) - 1)), frame: tower.animationTimer > 0 ? once(tower.animationTimer, 0.34) : 0 };
    return posed(this, pose, () => baseDrawTower.call(this, tower, options));
  };

  function enemyPose(engine, enemy) {
    if (enemy.dlcSignature) {
      if (enemy.poseState === 'intro') return { row: 0, frame: once(enemy.poseTimer, 1.6) };
      if (enemy.poseState === 'phase_shift') return { row: enemy.bossPhase >= 3 ? 2 : 1, frame: once(enemy.poseTimer, 1.5) };
      if (enemy.dlcSignature.windup > 0) return { row: 3, frame: once(enemy.dlcSignature.windup, enemy.dlcSignature.total) };
      return { row: 5, frame: loop(engine) };
    }
    if (enemy.dlcBreak > 0) return { row: 3, frame: once(enemy.dlcBreak, 0.5) };
    const { cast } = byEnemy[enemy.type];
    if (enemy.dlcCast.windup > 0) return { row: 1, frame: once(enemy.dlcCast.windup, cast.windup) };
    return enemy.attackAnimationTimer > 0
      ? { row: 1, frame: once(enemy.attackAnimationTimer, 0.3) } : { row: 0, frame: loop(engine, enemy.animationPhase) };
  }
  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawDlcEnemy(enemy) {
    if (!enemy.dlcRole && !enemy.dlcSignature) return baseDrawEnemy.call(this, enemy);
    const result = posed(this, enemyPose(this, enemy), () => baseDrawEnemy.call(this, enemy));
    const accessory = byEnemy[enemy.type]?.art?.accessory;
    if (accessory) {
      const { ctx } = this;
      ctx.save();
      ctx.translate(enemy.x, enemy.y);
      if (Math.cos(enemy.facingAngle || 0) < 0) ctx.scale(-1, 1);
      const unit = this.getReadableWorldSize(byEnemy[enemy.type].stats.radius, 7) / 10;
      ctx.scale(unit, unit);
      ctx.globalAlpha = enemy.stealthTimer > 0 ? 0.2 : 1;
      accessory(ctx, enemy, this);
      ctx.restore();
    }
    return result;
  };

  // --- Dessin au sol et étiquettes ----------------------------------------

  function circle(ctx, x, y, radius, from = 0, to = TAU) {
    ctx.beginPath();
    ctx.arc(x, y, radius, from, to);
  }
  function line(ctx, from, to) {
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  }
  function label(engine, text, x, y, color, size = 12) {
    const { ctx } = engine;
    ctx.font = `bold ${engine.getReadableWorldSize(size, 10)}px Rajdhani, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = engine.getReadableWorldSize(3, 2.5);
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function drawStrike(engine, zone) {
    if (zone.wait > 0) return;
    const { ctx } = engine;
    // Mouvement réduit : la zone est pleine d’emblée, sans disque qui grandit.
    const progress = engine.prefersReducedMotion ? 1 : 1 - (zone.delay / zone.total);
    ctx.fillStyle = zone.color;
    ctx.strokeStyle = zone.edge || (zone.friendly ? '#b45309' : '#be123c');
    ctx.lineWidth = 3;
    if (zone.x2 === undefined) {
      ctx.globalAlpha = zone.friendly ? 0.28 : 0.34;
      circle(ctx, zone.x, zone.y, zone.radius * progress);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.setLineDash(zone.friendly ? [] : [12, 7]);
      circle(ctx, zone.x, zone.y, zone.radius);
      ctx.stroke();
      ctx.setLineDash([]);
      if (zone.friendly) {
        // La lance tombe : un trait qui rejoint le sol.
        ctx.lineWidth = 5;
        ctx.strokeStyle = zone.spear || PALE;
        const height = (1 - progress) * 260;
        line(ctx, { x: zone.x, y: zone.y - height - 70 }, { x: zone.x, y: zone.y - height });
      }
      return;
    }
    const angle = Math.atan2(zone.y2 - zone.y, zone.x2 - zone.x);
    const length = distance(zone, { x: zone.x2, y: zone.y2 });
    ctx.save();
    ctx.translate(zone.x, zone.y);
    ctx.rotate(angle);
    ctx.globalAlpha = 0.36;
    ctx.fillRect(0, -zone.width * progress, length, zone.width * 2 * progress);
    ctx.globalAlpha = 0.95;
    ctx.setLineDash([12, 7]);
    ctx.strokeRect(0, -zone.width, length, zone.width * 2);
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawCasts(engine) {
    const { ctx } = engine;
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !(enemy.dlcCast?.windup > 0)) return;
      const { cast, role } = byEnemy[enemy.type];
      // Le cercle de l’incantation : celui d’un soin, ou `cast.ring` si le pack en veut un.
      const color = cast.ring || (role === 'healer' ? '#059669' : null);
      if (!color) return;
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = color;
      circle(ctx, enemy.x, enemy.y, cast.radius * (engine.prefersReducedMotion ? 1 : 1 - (enemy.dlcCast.windup / cast.windup)));
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 6]);
      circle(ctx, enemy.x, enemy.y, cast.radius);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });
  }

  const baseGates = proto.drawSpawnGates;
  proto.drawSpawnGates = function drawDlcGround(...args) {
    const result = baseGates.apply(this, args);
    const map = mapOf(this);
    if (!map) return result;
    const run = this.dlcRun;
    const { ctx } = this;
    ctx.save();
    hook(run, 'drawGround', this, run, map);
    drawCasts(this);
    run.strikes.forEach(zone => { ctx.globalAlpha = 1; drawStrike(this, zone); });
    ctx.globalAlpha = 1;
    hook(run, 'drawGroundEffects', this, run, map);
    ctx.restore();
    return result;
  };

  function drawGlow(ctx, from, to, width, outer, inner) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = outer;
    ctx.lineWidth = width * 2.6;
    line(ctx, from, to);
    ctx.strokeStyle = inner;
    ctx.lineWidth = width;
    line(ctx, from, to);
  }

  function drawMissile(engine, missile) {
    const { ctx } = engine;
    missile.trail.forEach((point, index) => {
      ctx.globalAlpha = (index + 1) / (missile.trail.length * 2);
      ctx.fillStyle = missile.color;
      circle(ctx, point.x, point.y, missile.size * 0.6);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (missile.draw) {
      ctx.save();
      ctx.translate(missile.x, missile.y);
      ctx.rotate(missile.angle || 0);
      missile.draw(ctx, missile, engine);
      ctx.restore();
      return;
    }
    circle(ctx, missile.x, missile.y, missile.size);
    ctx.fill();
  }

  // Planche `weapons/` ou `evolutions/` de l’arme du pack ; faux tant qu’elle n’est pas chargée.
  function drawWeaponSprite(engine, run, { x, y, angle, frame, size, evolved }) {
    const spec = catalogue[`${evolved ? 'evolutions' : 'weapons'}/${run.pack.weapon.id}`];
    const image = spec && engine.spriteAtlasImages?.[spec.src];
    if (!image || !engine.isSpriteReady(image)) return false;
    const { ctx } = engine;
    const cell = image.naturalWidth / spec.columns;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(image, (frame % spec.columns) * cell, Math.floor(frame / spec.columns) * cell, cell, cell, -size / 2, -size / 2, size, size);
    ctx.restore();
    return true;
  }

  function drawAir(engine, run, map) {
    const { ctx } = engine;
    // Voile général d’abord : les annonces restent lisibles par-dessus.
    hook(run, 'drawVeil', engine, run, map);
    run.beams.forEach(({ from, to, lift, width, outer, inner }) => {
      if (!to.dead) drawGlow(ctx, { x: from.x, y: from.y - (lift || 0) }, to, width, outer, inner);
    });
    run.missiles.forEach(missile => drawMissile(engine, missile));
    hook(run, 'drawAir', engine, run, map);
    run.ghosts.forEach(ghost => {
      const data = ENEMY_SPRITE_DATA[ghost.type];
      const size = engine.getReadableWorldSize(data.size * (ghost.boss ? 1 : 0.68), 14);
      posed(engine, { row: ghost.boss ? 4 : 2, frame: once(ghost.life, ghost.total), fade: ghost.life / ghost.total },
        () => engine.drawAtlasFrame(engine.enemySpriteImages?.[ghost.type], data, 0, ghost.x, ghost.y, size, { flipX: ghost.flip }));
    });
    engine.placedTowers.forEach(tower => {
      hook(run, 'drawTowerMark', engine, run, map, tower);
      if (tower.disabledTimer > 0) label(engine, `NEUTRALISÉE ${tower.disabledTimer.toFixed(1)} s`, tower.x, tower.y - 30, RED, 10);
    });
    run.strikes.forEach(zone => {
      if (zone.wait > 0 || !zone.label) return;
      const middle = zone.x2 === undefined ? { x: zone.x, y: zone.y - Math.min(zone.radius, 90) - 10 } : { x: (zone.x + zone.x2) / 2, y: ((zone.y + zone.y2) / 2) - zone.width - 10 };
      label(engine, `${zone.label} ${zone.delay.toFixed(1)} s`, middle.x, middle.y, '#ffe4e6', 11);
    });
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !(enemy.dlcCast?.windup > 0)) return;
      label(engine, byEnemy[enemy.type].cast.label, enemy.x, enemy.y - 44, byEnemy[enemy.type].color, 11);
    });
    hook(run, 'drawLabels', engine, run, map);
  }

  // Ce que la carte fait à la tour sous le curseur, achetée ou non.
  function drawCursorHint(engine, run, map) {
    const { ctx, buildCursor } = engine;
    if (!buildCursor.visible || engine.isPaused || engine.activeHeroTargeting) return;
    const placed = engine.findPlacedDefenseAt(buildCursor.x, buildCursor.y);
    const tower = placed || engine.selectedTowerToBuild;
    if (!tower || !(tower.range > 0)) return;
    const { x, y } = placed || buildCursor;
    if (!placed && !engine.validateDefensePlacement(x, y).ok) return;
    const hint = hook(run, 'hint', engine, run, map, tower, { x, y });
    if (!hint) return;
    if (hint.range) {
      circle(ctx, x, y, hint.range);
      ctx.strokeStyle = hint.ring || hint.color;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    label(engine, hint.text, x, y + engine.getReadableWorldSize(48, 32), hint.color, 12);
  }

  const baseRender = proto.render;
  proto.render = function renderDlcRun(...args) {
    const map = this.ctx && this.canvas ? mapOf(this) : null;
    if (!map) return baseRender.apply(this, args);
    const { visible } = this.buildCursor;
    if (visible && hook(this.dlcRun, 'aimsAt', this, this.dlcRun, map, this.buildCursor)) this.buildCursor.visible = false;
    const result = baseRender.apply(this, args);
    this.buildCursor.visible = visible;
    this.ctx.save();
    this.applyBattlefieldView(this.getBattlefieldView(this.canvas.width, this.canvas.height));
    drawAir(this, this.dlcRun, map);
    drawCursorHint(this, this.dlcRun, map);
    this.ctx.restore();
    return result;
  };

  // --- Extensions : lancer la campagne ------------------------------------

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function campaignPanel(engine, pack) {
    const { campaign, source } = pack;
    const done = engine.dlcCampaignsCompleted?.includes(campaign.id);
    const checkpoint = checkpointOf(engine, campaign.id);
    const panel = el('section', 'dlc-campaign');
    panel.dataset.dlcCampaign = campaign.id;
    Object.entries(pack.theme || {}).forEach(([name, color]) => panel.style.setProperty(`--dlc-${name}`, color));
    panel.append(
      el('h4', '', `Campagne jouable · ${campaign.name}${done ? ' ✓' : ''}`),
      el('p', '', `${campaign.finalWave} vagues, ${pack.maps.map(map => map.name).join(' puis ')}. `
        + `${pack.waves.filter(entry => entry.boss).map(entry => `${byBoss[entry.boss].name} à la vague ${entry.number}`).join(', ')}. `
        + `Récompense : ${done ? `${pack.replayMetaCoins} ◆ par victoire` : `${campaign.completionRewards.metaCoins} ◆ à la première victoire`}.`)
    );
    const heroes = el('div', 'dlc-campaign-heroes');
    heroes.setAttribute('role', 'radiogroup');
    heroes.setAttribute('aria-label', 'Héroïne de la campagne');
    let selected = pack.heroes[engine.selectedHero?.id] ? engine.selectedHero.id : checkpoint?.selectedHeroId || source.heroines[0].id;
    source.heroines.forEach(hero => {
      const option = el('label', 'dlc-campaign-hero');
      const input = el('input');
      input.type = 'radio';
      input.name = `dlc-hero-${campaign.id}`;
      input.value = hero.id;
      input.checked = hero.id === selected;
      input.addEventListener('change', () => { selected = hero.id; });
      const text = el('span');
      text.append(
        el('strong', '', `${hero.name}, ${hero.age} ans`),
        el('small', '', `[E] ${hero.ability} : ${pack.heroes[hero.id].abilityDesc}`),
        el('small', '', `${hero.ultimate} : ${pack.heroes[hero.id].ultimateDesc}`)
      );
      option.append(input, text);
      heroes.appendChild(option);
    });
    const field = el('label', 'dlc-campaign-difficulty', 'Difficulté ');
    const difficulty = el('select');
    const nightmare = engine.campaignCompletions > 0 || engine.campaignCompletionsByDifficulty?.standard > 0;
    Object.entries(DIFFICULTY_DATA).forEach(([id, data]) => {
      const option = el('option', '', id === 'nightmare' && !nightmare ? `${data.name} (après une victoire Standard)` : data.name);
      option.value = id;
      option.disabled = id === 'nightmare' && !nightmare;
      difficulty.appendChild(option);
    });
    difficulty.value = engine.difficulty === 'nightmare' && !nightmare ? 'standard' : engine.difficulty || 'standard';
    field.appendChild(difficulty);
    const actions = el('div', 'dlc-campaign-actions');
    if (checkpoint) {
      const resume = el('button', 'btn-primary', `REPRENDRE · VAGUE ${checkpoint.nextWave}`);
      resume.addEventListener('click', () => engine.resumeDlcCampaign(campaign.id));
      actions.appendChild(resume);
    }
    const start = el('button', checkpoint ? 'btn-secondary' : 'btn-primary', checkpoint ? 'RECOMMENCER' : 'LANCER LA CAMPAGNE');
    start.dataset.dlcStart = campaign.id;
    start.addEventListener('click', () => engine.startDlcCampaign(campaign.id, selected, difficulty.value));
    actions.appendChild(start);
    panel.append(heroes, field, actions, el('small', 'dlc-campaign-note',
      `Réservés à cette campagne : ${[...source.heroines.map(hero => hero.name.replace('Lady ', '').split(' ')[0]), ...source.towers.map(tower => tower.name), source.weapon.name].join(', ')}. `
      + 'Les vingt défenses de Haven y sont prêtées. Records, succès et affinités n’y évoluent pas. '
      + 'Votre campagne principale garde son dernier point de contrôle ; une vague en cours est abandonnée.'));
    return panel;
  }

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openPlayableDlcHub(...args) {
    const result = baseHub.apply(this, args);
    const grid = document.getElementById('dlc-paid-grid');
    if (!grid || this.hasEnteredAdultExperience !== true) return result;
    packs.forEach(pack => {
      const card = pack.source && grid.children[DLC_PACKS.paidDlcs.indexOf(pack.source)];
      if (card) card.insertBefore(campaignPanel(this, pack), card.children[3] || null);
    });
    return result;
  };

  // --- Interface pour les packs ---------------------------------------------

  const kit = Object.freeze({
    TAU, CENTER, PALE, RED, wave, distance, waveScale, inArena, priciest, active, mapOf,
    strike, launch, beam, piercing, reveal, hurtTower, summon, nearestRoad, pointOnRoad,
    circle, line, label, glow: drawGlow, once, loop, posed, drawWeaponSprite
  });
  Object.defineProperty(proto, '__infernalCityDlcCampaignCoreV1', { value: true });
  root.INFERNAL_CITY_DLC_CAMPAIGNS = Object.freeze({ packs, register, kit, active, mapForWave });
})(typeof window !== 'undefined' ? window : globalThis);
