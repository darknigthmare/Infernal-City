// DLC-01 jouable : Cathédrale Astrale & Nécropole Solaire (GAME_BIBLE §17.1).
// ASTRAL décrit le contenu, la suite du module le fait vivre : un autre pack
// s’ajoute à PACKS avec ses propres données et les mêmes mécaniques (`kind`).
(function installDlcAstral(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityDlcAstralV1) return;

  const TAU = Math.PI * 2;
  const CENTER = Object.freeze({ x: 600, y: 400 });
  const GOLD = '#fbbf24';
  const PALE = '#fef3c7';
  const SKY = '#38bdf8';
  const RED = '#fb7185';
  const GREEN = '#6ee7b7';

  // --- Contenu ------------------------------------------------------------

  const CHERUB = 'astral_cherub_automaton';
  const CENSER = 'astral_censer_bearer';
  const GOLEM = 'astral_alabaster_golem';
  const PENDULUM = 'astral_siege_pendulum';

  const roads = (id, y) => [
    ['north', [[600, -300], [600, 40], [600, 220], [600, 400]]],
    ['east', [[1500, y], [1160, y], [860, y + 8], [600, 400]]],
    ['south', [[600, 1100], [600, 760], [600, 580], [600, 400]]],
    ['west', [[-300, y], [40, y], [340, y + 8], [600, 400]]]
  ].map(([side, points], index) => ({
    id: `${id}_${side}`,
    side,
    spawn: { x: points[0][0], y: points[0][1] },
    polyline: points.map(([x, py]) => ({ x, y: py })),
    cadenceOffsetMs: index * 220
  }));

  const wave = (number, name, story, reward, troopHp, groups, boss = null) => ({
    number, name, story, reward, troopHp, boss, bosses: boss ? [boss] : [],
    intermissionMs: 6000,
    groups: groups.map(([type, count, intervalMs, delayMs, routePattern]) => (
      { type, count, intervalMs, delayMs, routePattern }
    ))
  });

  const ASTRAL = {
    id: 'dlc_astral_cathedral',
    campaign: {
      id: 'astral_cathedral',
      name: 'Cathédrale Astrale',
      description: 'Dix vagues, du Parvis Solaire à la Nef d’Horlogerie.',
      finalWave: 10,
      finalBossName: 'Archonte Aurélia-X',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    // Les vingt défenses de Haven sont prêtées : la difficulté ne dépend pas des déblocages du joueur.
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'astral_parvis_solaire',
        untilWave: 5,
        name: 'Parvis Solaire',
        ruleTitle: 'MIROIRS CONCENTRATEURS',
        rule: 'Tour posée sur un rai doré : +30 % de portée. Un miroir fissuré éteint ses deux rais.',
        kind: 'mirrors',
        roadY: 383,
        range: 1.3,
        width: 30,
        mirrors: [
          { name: 'nord', x: 600, y: 22 }, { name: 'est', x: 1142, y: 366 },
          { name: 'sud', x: 600, y: 752 }, { name: 'ouest', x: 58, y: 366 }
        ],
        isFloor: ({ x, y }) => (((x - 600) / 505) ** 2) + (((y - 385) / 325) ** 2) <= 1
      },
      {
        id: 'astral_nef_d_horlogerie',
        untilWave: 10,
        name: 'Nef d’Horlogerie',
        ruleTitle: 'GRAND ENGRENAGE',
        rule: 'Volet rouge : il arrête les tirs directs. Lentille dorée : +30 % de dégâts au travers. Un cran toutes les 9 s.',
        kind: 'gears',
        roadY: 368,
        radius: 262,
        period: 9,
        warning: 3,
        step: Math.PI / 6,
        halfArc: 0.24,
        lensDamage: 1.3,
        // Seuls les tirs tendus butent sur un volet ; obus, missiles, arcs et ondes passent.
        direct: ['bullet', 'saw', 'rail', 'cryo', 'drone', 'siphon', 'beam'],
        isFloor: ({ x, y }) => {
          const dx = Math.abs(x - 600);
          // Le dallage est en croix : les quatre angles sont des verrières au-dessus du vide.
          return y < 368 ? y >= 385 - ((620 - dx) * 0.42) && (dx <= 70 || y >= 140 + (dx * 0.33))
            : dx <= 75 || y <= 660 - (dx * 0.5);
        }
      }
    ],
    heroes: {
      seraphine: {
        voice: {
          deploy: 'Garde du Méridien en position. La lumière tiendra la porte.',
          overdrive: 'Zénith d’Or ! Que le soleil tombe sur eux !',
          wave_clear: 'Le parvis est clair. Réglez les miroirs avant la prochaine heure.'
        },
        abilityDesc: 'Un rayon solaire balaie l’allée visée, de la porte à la Citadelle.',
        ultimateDesc: 'Quatre secondes d’invulnérabilité et seize lances de lumière.',
        color: GOLD,
        active: { kind: 'sweep', cooldownMs: 11000, damage: 230, width: 46, seconds: 1.2 },
        ultimate: { kind: 'lances', seconds: 4, count: 16, interval: 0.2, delay: 0.5, radius: 66, damage: 210 }
      },
      beatrice: {
        voice: {
          deploy: 'Mécanisme remonté. Chaque seconde ici m’appartient.',
          overdrive: 'Minuit Solaire. Douze coups, et tout recommence.',
          wave_clear: 'À l’heure. Profitez-en, elle ne reviendra pas.'
        },
        abilityDesc: 'Une zone temporelle ralentit les ennemis de 55 % pendant sept secondes.',
        ultimateDesc: 'Douze coups en six secondes : chacun réarme les tours proches et lève leurs neutralisations.',
        color: SKY,
        active: { kind: 'timezone', cooldownMs: 13000, radius: 165, seconds: 7, slow: 0.45 },
        ultimate: { kind: 'chimes', count: 12, interval: 0.5, radius: 370 }
      }
    },
    towers: {
      solar_organ: {
        icon: '☀️', damage: 42, fireRate: 200, range: 320, hp: 420, kind: 'beam', spriteSize: 60, spriteScale: 1.5,
        desc: 'Rayon continu : ses dégâts montent tant qu’il garde la même cible.',
        ramp: { perSecond: 0.45, max: 1.4 },
        specializations: [
          {
            id: 'organ_full_register', name: 'Grand Jeu',
            description: 'Le rayon se concentre deux fois plus vite et monte plus haut sur une seule cible.',
            modifiers: { damageMultiplier: 1.1, eliteDamageMultiplier: 1.2, rampSpeedMultiplier: 2, rampMaxBonus: 0.8 },
            traits: ['single_target', 'boss_control']
          },
          {
            id: 'organ_plainsong', name: 'Plain-Chant',
            description: 'Trois tuyaux chantent ensemble : trois cibles à la fois, chacune à 62 % des dégâts.',
            modifiers: { damageMultiplier: 0.62, beamCount: 3 },
            traits: ['multi_target', 'horde_control']
          }
        ]
      },
      stasis_pendulum: {
        icon: '🕰️', damage: 85, fireRate: 2400, range: 230, hp: 480, kind: 'chrono', spriteSize: 60, spriteScale: 1.5,
        desc: 'Impulsion qui blesse et ralentit au sol comme en vol tout ce qui est à portée.',
        pulse: { slow: 0.62, minSlow: 0.38, seconds: 1.9 },
        specializations: [
          {
            id: 'pendulum_great_bell', name: 'Grande Sonnerie',
            description: 'Un battement sur trois fige les ennemis pendant une seconde.',
            modifiers: { damageMultiplier: 1.2, stunEvery: 3, stunDurationMs: 1000 },
            traits: ['stun', 'area_control']
          },
          {
            id: 'pendulum_offbeat', name: 'Contretemps',
            description: 'Les ennemis touchés subissent 20 % de dégâts en plus et la portée s’étend.',
            modifiers: { rangeMultiplier: 1.2, markedDamageTakenMultiplier: 1.2, markDurationMs: 2600 },
            traits: ['mark', 'support']
          }
        ]
      }
    },
    weapon: {
      id: 'seraphic_ray', icon: '✨', damage: 24, fireRate: 340, range: 340, type: 'beam',
      desc: 'Un trait de lumière traverse la ligne jusqu’à sa cible, qui prend le plein impact.',
      evolutionDesc: 'Un tir sur trois éclate en supernova sur la cible.',
      pierce: 0.55, width: 16, nova: { every: 3, radius: 95, ratio: 0.9 }
    },
    enemies: {
      [CHERUB]: {
        base: 'flying', role: 'regen', color: '#fcd34d', spriteSize: 40, spriteScale: 2.2,
        stats: { hp: 105, speed: 110, damage: 10, reward: 7, radius: 15 },
        shieldRatio: 0.45, regenAfter: 2.6, traits: ['flying', 'fast'],
        hint: 'Volant ; son égide revient si on le laisse respirer.'
      },
      [CENSER]: {
        base: 'brute', role: 'healer', color: '#a7f3d0', spriteSize: 50, spriteScale: 2.4,
        stats: { hp: 330, speed: 50, damage: 14, reward: 16, radius: 18 },
        cast: { first: 3, cooldown: 6.5, windup: 1.6, radius: 140, heal: 0.18, label: 'ENCENS' },
        traits: ['ground', 'support'],
        hint: 'Soigne son cercle ; un étourdissement coupe la prière.'
      },
      [GOLEM]: {
        base: 'brute', role: 'armored', color: '#e7e5e4', spriteSize: 74, spriteScale: 2,
        stats: { hp: 780, speed: 35, damage: 34, reward: 26, radius: 28 },
        shieldRatio: 0.45, armor: 0.35, breakStun: 1.4, rush: 1.75, traits: ['ground', 'heavy'],
        hint: 'Carapace épaisse ; brisée, il vacille puis charge.'
      },
      [PENDULUM]: {
        base: 'brute', role: 'siege', color: '#fdba74', spriteSize: 62, spriteScale: 2.2,
        stats: { hp: 420, speed: 40, damage: 26, reward: 22, radius: 22 },
        cast: { first: 1.5, cooldown: 6, windup: 1.8, range: 330, radius: 74, damage: 46, disable: 2.4, label: 'BALANCIER' },
        traits: ['ground', 'ranged', 'targets_defenses'],
        hint: 'S’arrête pour frapper une tour à distance ; tuez-le ou étourdissez-le pendant l’élan.'
      }
    },
    bosses: {
      celestia_bell: {
        color: '#fcd34d', title: 'Maîtresse du Carillon', size: 116, spriteScale: 1.55, route: 1,
        stats: { hp: 10200, speed: 40, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Écartez les tours : ses cloches frappent en cercle.',
        patterns: [
          { type: 'ring', count: 8, speed: 190, damage: 14, cooldownMs: 2200 },
          { type: 'aimed', count: 5, speed: 230, damage: 15, cooldownMs: 2100 },
          { type: 'spiral', count: 10, speed: 230, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'toll', cooldown: 6.5, windup: 1.7, radius: 175, damage: 18, disable: 1.8 },
          { kind: 'shatter', cooldown: 7, windup: 1.6, count: 3, radius: 66, damage: 40, disable: 0, crackSeconds: 9 },
          { kind: 'lastBell', cooldown: 7.5, windup: 1.5, count: 3, stagger: 0.7, radius: 84, damage: 44, disable: 1.4, summon: [CHERUB, 4] }
        ]
      },
      archon_aurelien: {
        color: '#f59e0b', title: 'Archonte de la Nécropole Solaire', size: 132, spriteScale: 1.7, route: 3,
        stats: { hp: 17000, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Lames en ligne, éclipse, puis chute d’astrolabe : espacez vos tours.',
        patterns: [
          { type: 'aimed', count: 5, speed: 230, damage: 18, cooldownMs: 2100 },
          { type: 'ring', count: 12, speed: 230, damage: 20, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 260, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'judgement', cooldown: 6.5, windup: 1.8, count: 2, width: 40, damage: 52, disable: 0.8 },
          { kind: 'eclipse', cooldown: 11, windup: 2, seconds: 6, range: 0.72, shield: 0.05, summon: [CHERUB, 3] },
          { kind: 'collapse', cooldown: 7, windup: 1.7, count: 5, stagger: 0.35, radius: 88, damage: 50, disable: 1, citadel: 24 }
        ]
      }
    },
    waves: [
      wave(1, 'L’Heure Prime', 'Les cloches sonnent sans carillonneur. Ce qui monte du parvis a encore forme d’ange.', 90, 2, [
        ['swarmer', 18, 410, 0, [0, 2]], [CHERUB, 6, 1000, 3500, [1, 3]]
      ]),
      wave(2, 'Ailes de Laiton', 'Les chérubins tournent en essaim. Leur égide se referme si vous changez de cible.', 100, 2.3, [
        ['runner', 15, 460, 0, [1, 3]], [CHERUB, 14, 590, 2500, [0, 2]]
      ]),
      wave(3, 'Vapeurs d’Encens', 'Les porte-encensoirs prient en marchant. Faites taire la prière avant l’escorte.', 110, 2.6, [
        ['swarmer', 25, 310, 0, [2, 0]], [CENSER, 5, 2040, 2500, [2, 0]], ['runner', 13, 510, 5000, [3, 1]]
      ]),
      wave(4, 'Statues en Marche', 'L’albâtre s’est levé. Brisez la carapace, puis gardez du feu pour la charge.', 125, 3, [
        [GOLEM, 5, 2620, 0, [1, 3]], [CHERUB, 16, 500, 2500, [0, 2]], ['swarmer', 22, 320, 5000, [1, 3]]
      ]),
      wave(5, 'La Carillonneuse', 'Célestia joue pour elle seule. Quand elle fissure un miroir, vos rais s’éteignent.', 170, 3.2, [
        [CHERUB, 13, 550, 0, [1, 3]], [CENSER, 3, 2140, 2000, [0, 2]], ['runner', 16, 430, 4000, [2, 0]]
      ], 'celestia_bell'),
      wave(6, 'Sous les Rouages', 'La nef est ouverte. Le grand engrenage tourne : attendez la lentille, craignez le volet.', 135, 4.1, [
        [CHERUB, 20, 430, 0, [0, 1, 2, 3]], [PENDULUM, 3, 2700, 2500, [1, 3]], ['swarmer', 27, 260, 4000, [0, 2]]
      ]),
      wave(7, 'Procession Blanche', 'Les golems ouvrent la marche, l’encens les relève. Séparez-les ou ils ne tomberont pas.', 145, 4.6, [
        [GOLEM, 7, 1760, 0, [0, 2]], [CENSER, 7, 1650, 1500, [0, 2]], ['runner', 24, 330, 5000, [1, 3]]
      ]),
      wave(8, 'Le Balancier', 'Les penduliers s’arrêtent pour frapper. C’est à cet instant qu’ils sont vulnérables.', 155, 5, [
        [PENDULUM, 9, 1380, 0, [1, 3, 0]], [CHERUB, 28, 320, 2000, [0, 2]], ['brute', 7, 1500, 4500, [2, 0]]
      ]),
      wave(9, 'Office des Ténèbres', 'Toute la nécropole répond à l’appel. L’Archonte compte nos tours avant d’entrer.', 170, 4.7, [
        [GOLEM, 9, 1470, 0, [0, 2, 1]], [CENSER, 7, 1470, 1500, [2, 0]], [PENDULUM, 7, 1580, 3500, [3, 1]],
        [CHERUB, 28, 290, 6000, [1, 3]]
      ]),
      wave(10, 'Jugement de Midi', 'Aurélia-X rend la sentence elle-même. Elle a trois visages : tenez jusqu’au dernier.', 240, 3.8, [
        [CHERUB, 22, 390, 0, [0, 1, 2, 3]], [GOLEM, 5, 2000, 2000, [1, 3]], [CENSER, 5, 1780, 4000, [0, 2]]
      ], 'archon_aurelien')
    ],
    story: {
      briefing: {
        id: 'astral_briefing', map: 0, eyebrow: 'DLC-01 · BRIEFING', title: 'La Cathédrale qui sonne midi',
        description: 'Une cathédrale s’est posée au-dessus de Haven, et son soleil ne descend plus. Sous ses dalles, '
          + 'la Nécropole Solaire réveille ses automates. Séraphine Vesper-Sol et Béatrice Horologia, qui la gardaient, '
          + 'demandent votre commandement. Tenez le Parvis cinq vagues, puis entrez dans la Nef.'
      },
      turning: {
        id: 'astral_turning', map: 1, eyebrow: 'VAGUE 5 · LES PORTES S’OUVRENT', title: 'La Nef d’Horlogerie',
        description: 'Célestia pose son marteau et s’écarte : elle sonnait pour qu’on vienne. Derrière elle, le grand '
          + 'engrenage tourne au rythme de l’Archonte. Vos tours suivent dans la nef. Cinq vagues avant midi.'
      },
      endingTitle: 'MIDI EST PASSÉ',
      ending: 'Aurélia-X rend l’astrolabe sans se rendre elle-même. L’engrenage ralentit, et l’ombre revient enfin sur les '
        + 'dalles. Célestia remonte au clocher sonner une heure ordinaire.',
      farewell: 'reste sur le parvis jusqu’au soir. Une cathédrale à garder, dit-elle, vaut mieux qu’un soleil à servir.'
    }
  };
  const PACKS = [ASTRAL];

  // --- Registre -----------------------------------------------------------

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
  const register = (table, id, value) => Object.defineProperty(table, id, {
    value, enumerable: false, configurable: true, writable: true
  });
  const withIcon = (value, id, property = 'iconSrc') => Object.defineProperty(value, property, {
    get: () => icons.get(id) || EMPTY_ICON, enumerable: false
  });
  const sprite = (key, size, scale, id) => {
    const spec = catalogue[key];
    return { src: spec?.src, columns: spec?.columns || 8, rows: spec?.rows || 8, row: 0, size, fps: 8, rotate: false, dlcScale: scale, dlcId: id };
  };

  PACKS.forEach(pack => {
    const source = (DLC_PACKS.paidDlcs || []).find(entry => entry.id === pack.id);
    if (!source) return;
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
      register(HERO_CLASSES, hero.id, withIcon(entry, hero.id, 'avatar'));
      register(HERO_SPRITE_DATA, hero.id, sprite(`heroes/${hero.id}`, 94, 1.9, hero.id));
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
      register(TOWER_TYPES, id, withIcon({ id, name, icon, cost, damage, fireRate, range, type: kind, hp, desc }, id));
      register(TOWER_SPRITE_DATA, id, sprite(`towers/${id}`, tower.spriteSize, tower.spriteScale, id));
    });
    const { weapon } = pack;
    byWeapon[weapon.id] = weapon;
    register(WEAPONS_DATA, weapon.id, withIcon({
      id: weapon.id, name: source.weapon.name, icon: weapon.icon, level: 0, maxLevel: 5, damage: weapon.damage,
      fireRate: weapon.fireRate, range: weapon.range, type: weapon.type, desc: weapon.desc,
      evolutionName: source.weapon.evolution, evolutionDesc: weapon.evolutionDesc
    }, weapon.id));
    source.enemies.forEach(({ id, name }) => {
      const enemy = pack.enemies[id];
      byEnemy[id] = enemy;
      enemy.name = name;
      register(ENEMY_SPRITE_DATA, id, sprite(`enemies/${id}`, enemy.spriteSize, enemy.spriteScale, id));
    });
    source.bosses.forEach(boss => {
      const entry = pack.bosses[boss.id];
      byBoss[boss.id] = {
        id: boss.id, name: boss.name, title: entry.title, age: boss.age, isAdult: true, color: entry.color,
        traits: ['astral'], stats: entry.stats, rewards: entry.rewards, counterplay: [entry.counterplay],
        signature: { mechanic: boss.id, name: boss.phases[0] }, recruitment: { available: false },
        signatures: entry.signatures,
        phases: boss.phases.map((name, index) => ({
          number: index + 1, threshold: [1, 0.66, 0.33][index], name, pattern: entry.patterns[index]
        }))
      };
      register(ENEMY_SPRITE_DATA, boss.id, sprite(`bosses/${boss.id}`, entry.size, entry.spriteScale, boss.id));
    });
    pack.maps.forEach(map => {
      const layout = EXPANSION.worldLayouts.convergence;
      byMap[map.id] = map;
      map.layout = {
        ...layout, id: map.id, name: map.name, description: map.rule, tacticalNote: map.rule,
        buildBounds: { minX: 90, minY: 65, maxX: 1110, maxY: 735, x: 90, y: 65, width: 1020, height: 670 },
        spawnRoutes: roads(map.id, map.roadY)
      };
      if (map.mirrors) {
        map.beams = map.mirrors.map((mirror, index) => ({ from: index, to: (index + 1) % map.mirrors.length }));
      }
    });
  });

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
    pack, home, clock: 0, eclipse: 0, eclipseRange: 1, cracked: {}, strikes: [], sweeps: [], beams: [], ghosts: [],
    lances: null, chimes: null, ray: null, shots: 0, starting: null
  });

  // Ce que le joueur retrouvera en quittant le pack ; seul `home` est écrit au premier niveau de la sauvegarde.
  function enter(engine, pack) {
    if (engine.dlcRun) return;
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

  proto.resumeDlcCampaign = function resumeDlcCampaign() {
    const checkpoint = dlcCheckpointOf(this);
    if (!checkpoint || this.reverseAssault || this.isTowerMode || this.dailyChallenge || this.activeBossHuntId) return false;
    this.closeAllGameplayModals();
    if (!this.restoreRunCheckpoint(checkpoint)) return false;
    this.isPaused = Boolean(this.getTopOpenModal?.());
    explainMap(this);
    this.focusBattlefield();
    return true;
  };

  const dlcCheckpointOf = engine => (engine.dlcRun ? engine.savedRunCheckpoint : engine.dlcCheckpoint) || null;

  const baseBriefing = proto.openMissionBriefing;
  proto.openMissionBriefing = function openBriefingOutsideDlc() {
    leave(this);
    return baseBriefing.call(this);
  };

  const baseTower = proto.openTowerInfinitumModal;
  proto.openTowerInfinitumModal = function openTowerOutsideDlc() {
    if (!active(this)) return baseTower.call(this);
    this.showFeedback('La Tour Infinitum attend la fin de la Cathédrale Astrale.', '#f59e0b');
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
    if (!run || data.activeCampaignId !== run.pack.campaign.id) {
      return { ...data, dlcCampaignsCompleted: completed, dlcActiveRun: this.dlcCheckpoint || null };
    }
    const { home } = run;
    return {
      ...data,
      selectedHeroId: home.heroId, selectedLayoutId: home.layoutId, activeCampaignId: home.campaignId,
      mapRotation: home.rotation.slice(), activeRun: home.checkpoint,
      dlcCampaignsCompleted: completed, dlcActiveRun: data.activeRun
    };
  };
  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadDlcProgress() {
    const result = baseLoad.call(this);
    this.dlcCampaignsCompleted = [];
    this.dlcCheckpoint = null;
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null');
      const completed = Array.isArray(saved?.dlcCampaignsCompleted) ? saved.dlcCampaignsCompleted : [];
      this.dlcCampaignsCompleted = Object.keys(byCampaign).filter(id => completed.includes(id));
      if (Object.hasOwn(byCampaign, saved?.dlcActiveRun?.activeCampaignId)) {
        this.dlcCheckpoint = this.sanitizeRunCheckpoint(saved.dlcActiveRun);
      }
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
    Object.assign(run, { strikes: [], sweeps: [], lances: null, chimes: null, eclipse: 0, cracked: {} });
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
      if (zone.crack !== undefined) {
        run.cracked[zone.crack] = zone.crackSeconds;
        engine.showFeedback(`Miroir ${mapOf(engine)?.mirrors?.[zone.crack]?.name || ''} fissuré`, RED);
      }
    }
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

  // --- Cartes -------------------------------------------------------------

  // Le rai qui touche ce point, si ses deux miroirs sont intacts.
  function mirrorBeamAt(engine, map, cracked, point) {
    return map.beams.find(({ from, to }) => !(cracked[from] > 0) && !(cracked[to] > 0)
      && engine.distToSegment(point, map.mirrors[from], map.mirrors[to]) <= map.width) || null;
  }

  const gearStep = (map, clock) => Math.floor(clock / map.period);
  const wrap = (angle, period) => ((angle % period) + period) % period;
  // Volets et lentilles se répètent tous les 90° : au passage d’un cran, chaque route voit volet, lentille ou vide.
  function gearPartAt(map, step, angle) {
    const quarter = TAU / 4;
    const near = phase => {
      const offset = wrap(angle - phase - (step * map.step), quarter);
      return Math.min(offset, quarter - offset) <= map.halfArc;
    };
    return near(0) ? 'shutter' : (near(TAU / 12) ? 'lens' : null);
  }
  // Pièces de l’engrenage que traverse un tir : intersections du segment avec le cercle.
  function gearParts(map, step, from, to) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const fx = from.x - CENTER.x;
    const fy = from.y - CENTER.y;
    const a = (dx * dx) + (dy * dy);
    const b = 2 * ((fx * dx) + (fy * dy));
    const root2 = (b * b) - (4 * a * ((fx * fx) + (fy * fy) - (map.radius ** 2)));
    if (a === 0 || root2 < 0) return [];
    return [-1, 1].map(sign => (-b + (sign * Math.sqrt(root2))) / (2 * a))
      .filter(t => t >= 0 && t <= 1)
      .map(t => gearPartAt(map, step, Math.atan2(fy + (dy * t), fx + (dx * t))))
      .filter(Boolean);
  }
  const gearMapFor = (engine, defense) => {
    const map = mapOf(engine);
    return map?.kind === 'gears' && map.direct.includes(defense?.type) ? map : null;
  };

  const baseCanTarget = proto.canDefenseTargetEnemy;
  proto.canDefenseTargetEnemy = function canTargetPastGear(defense, enemy) {
    if (!baseCanTarget.call(this, defense, enemy)) return false;
    const map = gearMapFor(this, defense);
    return !map || !gearParts(map, gearStep(map, this.dlcRun.clock), defense, enemy).includes('shutter');
  };
  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function damageThroughLens(defense, enemy, amount) {
    const map = defense && enemy && gearMapFor(this, defense);
    const lens = map && gearParts(map, gearStep(map, this.dlcRun.clock), defense, enemy).includes('lens');
    return baseDefenseDamage.call(this, defense, enemy, lens ? amount * map.lensDamage : amount);
  };

  const baseValidate = proto.validateDefensePlacement;
  proto.validateDefensePlacement = function validateOnDlcFloor(x, y, options = {}) {
    const result = baseValidate.call(this, x, y, options);
    const map = result.ok && mapOf(this);
    return map && !map.isFloor({ x, y }) ? { ok: false, reason: 'dlc-floor' } : result;
  };
  const baseFailure = proto.getDefensePlacementFailureMessage;
  proto.getDefensePlacementFailureMessage = function explainDlcPlacement(reason) {
    return reason === 'dlc-floor' ? 'Construisez sur le dallage, pas sur l’architecture.' : baseFailure.call(this, reason);
  };

  function rangeFactor(engine, run, map, tower) {
    return (map?.kind === 'mirrors' && mirrorBeamAt(engine, map, run.cracked, tower) ? map.range : 1)
      * (run.eclipse > 0 ? run.eclipseRange : 1);
  }

  const baseTowers = proto.updatePlacedTowers;
  proto.updatePlacedTowers = function updateDlcTowers(dt) {
    const run = active(this);
    if (!run) return baseTowers.call(this, dt);
    const map = mapOf(this);
    // Portée modifiée pour ce pas seulement : niveaux, reventes et sauvegardes gardent la vraie valeur.
    const changed = this.placedTowers.map(tower => {
      const { range } = tower;
      tower.range *= rangeFactor(this, run, map, tower);
      return { tower, range, applied: tower.range };
    });
    try { return baseTowers.call(this, dt); } finally {
      changed.forEach(({ tower, range, applied }) => { if (tower.range === applied) tower.range = range; });
    }
  };

  // --- Tours et arme ------------------------------------------------------

  function fireBeam(engine, run, tower, target, data, modifiers, damage) {
    const count = modifiers.beamCount || 1;
    if (count === 1) {
      // Ce tir dure un battement : la montée suit la cadence, donc aussi les niveaux.
      const gain = data.ramp.perSecond * (modifiers.rampSpeedMultiplier || 1) * (tower.fireRate / 1000);
      const held = run.focus?.get(tower) === target;
      tower.specializationRamp = held
        ? Math.min(data.ramp.max + (modifiers.rampMaxBonus || 0), (Number(tower.specializationRamp) || 0) + gain) : 0;
      if (!run.focus) run.focus = new WeakMap();
      run.focus.set(tower, target);
      if (!held) audio.playPlasma?.();
    }
    const targets = [target, ...(count > 1
      ? engine.getEnemiesInRange(tower.x, tower.y, tower.range, tower).filter(enemy => enemy !== target) : [])].slice(0, count);
    run.beams = run.beams.filter(beam => beam.tower !== tower);
    targets.forEach(enemy => {
      run.beams.push({ tower, enemy, life: Math.max(0.12, (tower.fireRate / 1000) * 1.25), width: 2 + ((Number(tower.specializationRamp) || 0) * 1.2) });
      engine.damageEnemyFromDefense(tower, enemy, damage);
    });
  }

  function firePulse(engine, tower, data, modifiers, damage) {
    tower.pulseCount = (Number(tower.pulseCount) || 0) + 1;
    const stuns = modifiers.stunEvery && tower.pulseCount % modifiers.stunEvery === 0;
    const slow = Math.max(data.pulse.minSlow, data.pulse.slow - (((tower.effectPower || 1) - 1) * 0.1));
    audio.playFreeze?.();
    engine.getEnemiesInRange(tower.x, tower.y, tower.range, tower).forEach(enemy => {
      enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, data.pulse.seconds);
      enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, enemy.isBoss ? Math.max(0.75, slow) : slow);
      if (stuns) engine.applyEnemyStun(enemy, modifiers.stunDurationMs / 1000);
      engine.damageEnemyFromDefense(tower, enemy, damage);
    });
    engine.particles.push({ type: 'gravity_ring', x: tower.x, y: tower.y, radius: 20, maxRadius: tower.range, life: 0.4, maxLife: 0.4, color: SKY });
  }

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
    if (data.kind === 'beam') fireBeam(this, run, tower, target, data, modifiers, damage);
    else firePulse(this, tower, data, modifiers, damage);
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
    const impact = { x: target.x, y: target.y };
    [...this.enemies].forEach(enemy => {
      if (enemy !== target && !enemy.dead && this.distToSegment(enemy, muzzle, impact) < enemy.radius + data.width) {
        this.damageEnemy(enemy, damage * data.pierce);
      }
    });
    this.damageEnemy(target, damage);
    run.shots++;
    const nova = weapon.isEvolved && run.shots % data.nova.every === 0;
    if (nova) this.createExplosion(impact.x, impact.y, data.nova.radius, damage * data.nova.ratio);
    run.ray = { ...muzzle, x2: impact.x, y2: impact.y, angle, life: 0.26, evolved: weapon.isEvolved === true, nova: nova ? data.nova.radius : 0 };
    audio.playPlasma?.();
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
    if (effect.kind === 'sweep') {
      const road = nearestRoad(this, { x, y });
      run.sweeps.push({ polyline: road.polyline, time: 0, seconds: effect.seconds, width: effect.width, damage: effect.damage * waveScale(this), hit: new Set() });
      this.announce(`Prisme Orbital sur l’allée ${{ north: 'nord', east: 'est', south: 'sud', west: 'ouest' }[road.side]}.`);
    } else if (effect.kind === 'timezone') {
      this.hazards.push({
        x, y, radius: effect.radius, damage: 0, life: effect.seconds, tickTimer: 0.45, color: SKY, ground: false,
        heroId: kit.id, slowMultiplier: effect.slow, dlcClock: true
      });
    }
    return result;
  };

  const baseUltimate = proto.applySelectedHeroUltimate;
  proto.applySelectedHeroUltimate = function applyDlcUltimate() {
    const kit = byHero[this.selectedHero?.id];
    const run = kit && active(this);
    if (!run) return baseUltimate.call(this);
    const effect = kit.ultimate;
    if (effect.kind === 'lances') {
      this.invincibleTimer = Math.max(Number(this.invincibleTimer) || 0, effect.seconds);
      this.placedTowers.forEach(tower => {
        tower.ultimateInvulnerableTimer = Math.max(Number(tower.ultimateInvulnerableTimer) || 0, effect.seconds);
      });
      run.lances = { left: effect.count, timer: 0 };
    } else if (effect.kind === 'chimes') run.chimes = { left: effect.count, timer: 0 };
    return undefined;
  };

  function updateHeroEffects(engine, run, dt) {
    run.sweeps = run.sweeps.filter(sweep => {
      sweep.time += dt;
      const head = pointOnRoad(sweep.polyline, sweep.time / sweep.seconds);
      const tail = pointOnRoad(sweep.polyline, (sweep.time - dt) / sweep.seconds);
      [...engine.enemies].forEach(enemy => {
        if (enemy.dead || sweep.hit.has(enemy) || engine.distToSegment(enemy, tail, head) > sweep.width + enemy.radius) return;
        sweep.hit.add(enemy);
        engine.damageEnemy(enemy, sweep.damage);
      });
      return sweep.time < sweep.seconds;
    });
    const { ultimate } = byHero[engine.selectedHero?.id] || {};
    if (run.lances) {
      run.lances.timer -= dt;
      while (run.lances?.timer <= 0) {
        const targets = engine.enemies.filter(enemy => !enemy.dead);
        // Une lance sur trois vise la plus robuste, les autres suivent la horde.
        const target = run.lances.left % 3 === 0
          ? targets.sort((left, right) => right.hp - left.hp)[0]
          : targets[Math.floor(engine.getRunRandom() * targets.length)];
        if (target) {
          strike(engine, run, { x: target.x, y: target.y, radius: ultimate.radius, delay: ultimate.delay, damage: ultimate.damage * waveScale(engine), friendly: true, color: GOLD });
        }
        run.lances.timer += ultimate.interval;
        run.lances.left--;
        if (run.lances.left <= 0) run.lances = null;
      }
    }
    if (run.chimes) {
      run.chimes.timer -= dt;
      if (run.chimes.timer <= 0) {
        engine.placedTowers.filter(tower => distance(tower, engine.citadel) <= ultimate.radius).forEach(tower => {
          tower.timer = tower.fireRate;
          tower.disabledTimer = 0;
          tower.rearmTimer = 0;
          tower.controlPulseTimer = 0;
          if (byTower[tower.id]?.ramp) tower.specializationRamp = byTower[tower.id].ramp.max;
        });
        run.chimes.ring = 0.2;
        run.chimes.timer = ultimate.interval;
        run.chimes.left--;
        audio.playFreeze?.();
        if (run.chimes.left <= 0) run.chimes = null;
      }
    }
  }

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

  const inArena = (engine, enemy) => enemy.x >= 0 && enemy.x <= engine.worldWidth && enemy.y >= 0 && enemy.y <= engine.worldHeight;

  // Rend le facteur de vitesse de l’unité pour ce pas.
  function updateRole(engine, run, enemy, dt) {
    const data = byEnemy[enemy.type];
    enemy.dlcBreak = Math.max(0, (Number(enemy.dlcBreak) || 0) - dt);
    enemy.dlcSinceHit += dt;
    if (data.role === 'regen') {
      if (enemy.shield < enemy.maxShield && enemy.dlcSinceHit >= data.regenAfter) enemy.shield = enemy.maxShield;
      return 1;
    }
    if (data.role === 'armored') return enemy.shield > 0 ? 1 : data.rush;
    const { cast } = data;
    const state = enemy.dlcCast;
    if (state.windup > 0) {
      if (enemy.stunTimer > 0) {
        state.windup = 0;
        state.cooldown = cast.cooldown;
        engine.addFloatingText(`${cast.label} ROMPU`, enemy.x, enemy.y - 44, PALE);
        return 1;
      }
      state.windup -= dt;
      enemy.attackAnimationTimer = 0.3;
      if (state.windup > 0) return 0;
      state.cooldown = cast.cooldown;
      if (data.role === 'healer') {
        engine.enemies.forEach(ally => {
          if (ally === enemy || ally.dead || ally.isBoss || distance(ally, enemy) > cast.radius) return;
          const healed = Math.min(ally.maxHp - ally.hp, ally.maxHp * cast.heal);
          if (healed <= 0) return;
          ally.hp += healed;
          engine.addFloatingText(`+${Math.round(healed)}`, ally.x, ally.y - 20, data.color);
        });
      }
      return 1;
    }
    state.cooldown -= dt;
    if (state.cooldown > 0 || enemy.stunTimer > 0 || !inArena(engine, enemy)) return 1;
    if (data.role === 'healer') {
      if (!engine.enemies.some(ally => ally !== enemy && !ally.dead && !ally.isBoss && ally.hp < ally.maxHp && distance(ally, enemy) <= cast.radius)) return 1;
    } else {
      const target = priciest(engine, Infinity).find(tower => distance(tower, enemy) <= cast.range);
      if (!target) return 1;
      enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
      strike(engine, run, {
        x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, disable: cast.disable,
        color: data.color, label: cast.label, source: enemy, breakable: true
      });
    }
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

  function castSignature(engine, run, boss, signature) {
    const common = { delay: signature.windup, damage: signature.damage, disable: signature.disable, color: boss.color, source: boss };
    const targets = priciest(engine, signature.count || 0);
    if (signature.kind === 'toll') {
      strike(engine, run, { ...common, x: boss.x, y: boss.y, radius: signature.radius, label: 'RÉSONANCE' });
      boss.dlcHold = signature.windup;
    } else if (signature.kind === 'shatter') {
      targets.forEach(tower => strike(engine, run, { ...common, x: tower.x, y: tower.y, radius: signature.radius, label: 'FISSURE' }));
      const map = mapOf(engine);
      if (map?.mirrors) {
        const index = map.mirrors.map((mirror, id) => ({ id, gap: distance(mirror, boss) }))
          .filter(({ id }) => !(run.cracked[id] > 0)).sort((left, right) => left.gap - right.gap)[0]?.id;
        if (index !== undefined) {
          strike(engine, run, { ...common, ...map.mirrors[index], damage: 0, disable: 0, radius: 40, label: 'MIROIR', crack: index, crackSeconds: signature.crackSeconds });
        }
      }
    } else if (signature.kind === 'judgement') {
      // Deux lames de verre, de l’Archonte à travers les tours les plus précieuses.
      targets.forEach(tower => {
        const angle = Math.atan2(tower.y - boss.y, tower.x - boss.x);
        const reach = Math.min(640, distance(tower, boss) + 140);
        strike(engine, run, { ...common, x: boss.x, y: boss.y, x2: boss.x + (Math.cos(angle) * reach), y2: boss.y + (Math.sin(angle) * reach), width: signature.width, label: 'JUGEMENT' });
      });
      boss.dlcHold = signature.windup;
    } else if (signature.kind === 'eclipse') {
      run.eclipseWarning = { left: signature.windup, seconds: signature.seconds, range: signature.range };
      boss.maxShield = boss.maxHp * signature.shield;
      boss.shield = Math.max(Number(boss.shield) || 0, boss.maxShield);
      engine.showTacticalBanner('ÉCLIPSE DORÉE', 'LA LUMIÈRE BAISSE', `Portée des tours −${Math.round((1 - signature.range) * 100)} % pendant ${signature.seconds} s`, 'danger', 3200);
    } else {
      targets.forEach((tower, index) => strike(engine, run, {
        ...common, x: tower.x, y: tower.y, radius: signature.radius, wait: index * (signature.stagger || 0),
        label: signature.kind === 'collapse' ? 'EFFONDREMENT' : 'GLAS', citadel: signature.citadel
      }));
    }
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
    const changed = [];
    [...this.enemies].forEach(enemy => {
      if (enemy.dead) return;
      const factor = enemy.dlcRole ? updateRole(this, run, enemy, dt) : (enemy.dlcSignature ? updateBoss(this, run, enemy, dt) : 1);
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
    const result = baseDamage.call(this, enemy, shielded && data.armor ? amount * (1 - data.armor) : amount, options);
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
      // La chute du boss clôt ses annonces ; l’éclipse se lève aussitôt.
      if (enemy.isBoss) Object.assign(run, { eclipse: 0, eclipseWarning: null });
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
      if (run.ray && (run.ray.life -= dt) <= 0) run.ray = null;
      if (run.chimes?.ring > 0) run.chimes.ring -= dt;
      if (this.waveActive) {
        run.clock += dt;
        Object.keys(run.cracked).forEach(id => { run.cracked[id] = Math.max(0, run.cracked[id] - dt); });
        run.eclipse = Math.max(0, run.eclipse - dt);
        if (run.eclipseWarning && (run.eclipseWarning.left -= dt) <= 0) {
          Object.assign(run, { eclipse: run.eclipseWarning.seconds, eclipseRange: run.eclipseWarning.range, eclipseWarning: null });
        }
        updateStrikes(this, run, dt);
        updateHeroEffects(this, run, dt);
      }
    }
    return baseUpdate.call(this, dt);
  };

  // --- Images -------------------------------------------------------------

  // [planche, colonne, ligne, centre x, centre y, côté] en fractions de case.
  const ICON_CROPS = {
    seraphine: ['heroes/seraphine', 0, 1, 0.56, 0.46, 0.42], beatrice: ['heroes/beatrice', 0, 1, 0.52, 0.44, 0.42],
    solar_organ: ['towers/solar_organ', 0, 0, 0.56, 0.6, 0.72], stasis_pendulum: ['towers/stasis_pendulum', 0, 0, 0.56, 0.55, 0.78],
    seraphic_ray: ['weapons/seraphic_ray', 0, 0, 0.52, 0.49, 0.62]
  };
  // Aucun portrait ni icône n’existe pour le pack : on les découpe dans les planches approuvées.
  function loadIcons(engine, pack) {
    if (!engine.hasEnteredAdultExperience) return;
    [engine.selectedHero.id, ...Object.keys(pack.towers), pack.weapon.id].forEach(id => {
      if (icons.has(id)) return;
      const [key, column, row, cx, cy, side] = ICON_CROPS[id];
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
        else engine.updateHeroPresentation();
      };
      if (image.complete && image.naturalWidth) crop();
      else image.addEventListener('load', crop, { once: true });
    });
    [pack.weapon.id].forEach(id => engine.preloadSpriteAsset(catalogue[`evolutions/${id}`]?.src, 'Évolution'));
  }

  const HERO_ROWS = { intro: 0, idle: 1, attack: 2, ability: 3, ultimate: 4, victory: 5, defeat: 6, outro: 7 };
  const HERO_SECONDS = { intro: 1.6, attack: 0.3, ability: 0.72, ultimate: 0.95, victory: 2.2, defeat: 3, outro: 4 };
  const once = (left, total) => Math.max(0, Math.min(7, Math.floor((1 - (left / total)) * 8)));
  const loop = (engine, phase = 0) => (engine.prefersReducedMotion ? 0 : ((engine.animationClock * 8) + phase) % 8);

  // La base choisit taille, ombre et repères ; ici, seulement la case de la planche du pack.
  function posed(engine, pose, callback) {
    engine.dlcPose = pose;
    try { return callback(); } finally { engine.dlcPose = null; }
  }
  const baseAtlas = proto.drawAtlasFrame;
  proto.drawAtlasFrame = function drawDlcAtlas(image, data, frame, x, y, size, options = {}) {
    const pose = data?.dlcId ? this.dlcPose : null;
    if (!pose) return baseAtlas.call(this, image, data, frame, x, y, data?.dlcScale ? size * data.dlcScale : size, options);
    return baseAtlas.call(this, image, data, pose.frame, x, y, size * data.dlcScale, { ...options, row: pose.row, smoothFrame: pose.frame });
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
    return posed(this, enemyPose(this, enemy), () => baseDrawEnemy.call(this, enemy));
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

  function drawMirrors(engine, run, map) {
    const { ctx } = engine;
    map.beams.forEach(({ from, to }) => {
      const lit = !(run.cracked[from] > 0) && !(run.cracked[to] > 0);
      const [a, b] = [map.mirrors[from], map.mirrors[to]];
      ctx.lineCap = 'butt';
      ctx.setLineDash(lit ? [] : [10, 12]);
      [[map.width * 2, lit ? 'rgba(251, 191, 36, 0.2)' : 'rgba(30, 27, 75, 0.12)'], [3, lit ? 'rgba(217, 119, 6, 0.85)' : 'rgba(251, 113, 133, 0.6)']]
        .forEach(([width, color]) => { ctx.lineWidth = width; ctx.strokeStyle = color; line(ctx, a, b); });
    });
    ctx.setLineDash([]);
  }

  function drawGear(engine, run, map) {
    const { ctx } = engine;
    const step = gearStep(map, run.clock);
    const inStep = run.clock - (step * map.period);
    const { x, y } = CENTER;
    const teeth = 48;
    // La règle change d’un coup ; le dessin la rejoint en une demi-seconde.
    const lag = engine.prefersReducedMotion || step === 0 ? 0 : Math.max(0, 1 - (inStep / 0.5));
    const turn = (step - lag) * map.step;
    ctx.lineCap = 'butt';
    ctx.strokeStyle = 'rgba(68, 42, 12, 0.75)';
    ctx.lineWidth = 9;
    circle(ctx, x, y, map.radius);
    ctx.stroke();
    ctx.strokeStyle = '#b8862f';
    ctx.lineWidth = 5;
    circle(ctx, x, y, map.radius);
    ctx.stroke();
    ctx.lineWidth = 4;
    for (let tooth = 0; tooth < teeth; tooth++) {
      const angle = turn + ((TAU * tooth) / teeth);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      line(ctx, { x: x + (cos * (map.radius + 3)), y: y + (sin * (map.radius + 3)) }, { x: x + (cos * (map.radius + 11)), y: y + (sin * (map.radius + 11)) });
    }
    const next = inStep >= map.period - map.warning;
    for (let quarter = 0; quarter < 4; quarter++) {
      [[0, '#9f1239', '#fda4af'], [TAU / 12, '#d97706', '#fef3c7']].forEach(([phase, fill, edge], part) => {
        const middle = turn + phase + ((TAU / 4) * quarter);
        ctx.strokeStyle = 'rgba(20, 10, 4, 0.8)';
        ctx.lineWidth = 24;
        circle(ctx, x, y, map.radius, middle - map.halfArc, middle + map.halfArc);
        ctx.stroke();
        ctx.strokeStyle = fill;
        ctx.lineWidth = 18;
        ctx.stroke();
        ctx.strokeStyle = edge;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Le volet porte des barreaux, la lentille un cristal : la forme suffit sans la couleur.
        if (part === 0) {
          [-0.16, -0.08, 0, 0.08, 0.16].forEach(offset => {
            const [cos, sin] = [Math.cos(middle + offset), Math.sin(middle + offset)];
            line(ctx, { x: x + (cos * (map.radius - 9)), y: y + (sin * (map.radius - 9)) }, { x: x + (cos * (map.radius + 9)), y: y + (sin * (map.radius + 9)) });
          });
        } else {
          circle(ctx, x + (Math.cos(middle) * map.radius), y + (Math.sin(middle) * map.radius), 7);
          ctx.fillStyle = '#67e8f9';
          ctx.fill();
          ctx.stroke();
        }
        if (!next) return;
        const coming = ((step + 1) * map.step) + phase + ((TAU / 4) * quarter);
        ctx.setLineDash([8, 6]);
        ctx.lineWidth = 3;
        ctx.strokeStyle = part === 0 ? '#e11d48' : '#f59e0b';
        circle(ctx, x, y, map.radius + 20, coming - map.halfArc, coming + map.halfArc);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }
  }

  function drawStrike(engine, zone) {
    if (zone.wait > 0) return;
    const { ctx } = engine;
    // Mouvement réduit : la zone est pleine d’emblée, sans disque qui grandit.
    const progress = engine.prefersReducedMotion ? 1 : 1 - (zone.delay / zone.total);
    ctx.fillStyle = zone.color;
    ctx.strokeStyle = zone.friendly ? '#b45309' : '#be123c';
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
        ctx.strokeStyle = PALE;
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
      if (enemy.dead || enemy.dlcRole !== 'healer' || !(enemy.dlcCast.windup > 0)) return;
      const { cast } = byEnemy[enemy.type];
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = '#059669';
      circle(ctx, enemy.x, enemy.y, cast.radius * (engine.prefersReducedMotion ? 1 : 1 - (enemy.dlcCast.windup / cast.windup)));
      ctx.fill();
      ctx.globalAlpha = 0.95;
      ctx.strokeStyle = '#059669';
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
    if (map.kind === 'mirrors') drawMirrors(this, run, map);
    else drawGear(this, run, map);
    drawCasts(this);
    run.strikes.forEach(zone => { ctx.globalAlpha = 1; drawStrike(this, zone); });
    ctx.globalAlpha = 1;
    run.sweeps.forEach(sweep => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = sweep.width * 2;
      ctx.beginPath();
      sweep.polyline.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.stroke();
    });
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

  function drawAir(engine, run, map) {
    const { ctx } = engine;
    // Le voile de l’éclipse d’abord : les annonces restent lisibles par-dessus.
    if (run.eclipse > 0 || run.eclipseWarning) {
      ctx.fillStyle = `rgba(20, 14, 46, ${run.eclipse > 0 ? 0.38 : 0.16})`;
      ctx.fillRect(-400, -400, 2000, 1600);
    }
    run.beams.forEach(({ tower, enemy, width }) => {
      if (!enemy.dead) drawGlow(ctx, { x: tower.x, y: tower.y - 12 }, enemy, width, 'rgba(245, 158, 11, 0.5)', PALE);
    });
    if (run.ray) {
      const { ray } = run;
      drawGlow(ctx, ray, { x: ray.x2, y: ray.y2 }, ray.evolved ? 7 : 4, 'rgba(251, 191, 36, 0.45)', '#fffbeb');
      if (ray.nova) {
        ctx.fillStyle = 'rgba(253, 230, 138, 0.4)';
        circle(ctx, ray.x2, ray.y2, ray.nova);
        ctx.fill();
      }
      const spec = catalogue[`${ray.evolved ? 'evolutions' : 'weapons'}/${run.pack.weapon.id}`];
      const image = spec && engine.spriteAtlasImages?.[spec.src];
      if (image && engine.isSpriteReady(image)) {
        const cell = image.naturalWidth / spec.columns;
        const index = engine.prefersReducedMotion ? 3 : once(ray.life, 0.26);
        const size = engine.getReadableWorldSize(ray.evolved ? 120 : 96, 56);
        ctx.save();
        ctx.translate(ray.x, ray.y);
        ctx.rotate(ray.angle);
        ctx.drawImage(image, (index % spec.columns) * cell, Math.floor(index / spec.columns) * cell, cell, cell, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    }
    run.sweeps.forEach(sweep => {
      const head = pointOnRoad(sweep.polyline, sweep.time / sweep.seconds);
      drawGlow(ctx, { x: engine.citadel.x, y: engine.citadel.y - 40 }, head, 9, 'rgba(251, 191, 36, 0.5)', '#fffbeb');
      ctx.fillStyle = 'rgba(255, 251, 235, 0.85)';
      circle(ctx, head.x, head.y, sweep.width * 0.7);
      ctx.fill();
    });
    engine.hazards.filter(hazard => hazard.dlcClock).forEach(({ x, y, radius, life }) => {
      // Un cadran : douze heures et deux aiguilles qui disent le temps restant.
      ctx.strokeStyle = '#0369a1';
      ctx.lineWidth = 3;
      for (let hour = 0; hour < 12; hour++) {
        const angle = (TAU * hour) / 12;
        line(ctx, { x: x + (Math.cos(angle) * radius * 0.86), y: y + (Math.sin(angle) * radius * 0.86) }, { x: x + (Math.cos(angle) * radius * 0.96), y: y + (Math.sin(angle) * radius * 0.96) });
      }
      const angle = -(TAU / 4) + (TAU * (1 - (life / 7)));
      ctx.lineWidth = 4;
      line(ctx, { x, y }, { x: x + (Math.cos(angle) * radius * 0.7), y: y + (Math.sin(angle) * radius * 0.7) });
      line(ctx, { x, y }, { x, y: y - (radius * 0.45) });
    });
    if (run.chimes) {
      const { radius } = byHero[engine.selectedHero.id].ultimate;
      ctx.strokeStyle = run.chimes.ring > 0 ? 'rgba(254, 243, 199, 0.95)' : 'rgba(217, 119, 6, 0.7)';
      ctx.lineWidth = run.chimes.ring > 0 ? 8 : 3;
      circle(ctx, engine.citadel.x, engine.citadel.y, radius);
      ctx.stroke();
      label(engine, `MINUIT SOLAIRE · ${run.chimes.left}`, engine.citadel.x, engine.citadel.y - 176, PALE, 14);
    }
    run.ghosts.forEach(ghost => {
      const data = ENEMY_SPRITE_DATA[ghost.type];
      const size = engine.getReadableWorldSize(data.size * (ghost.boss ? 1 : 0.68), 14);
      posed(engine, { row: ghost.boss ? 4 : 2, frame: once(ghost.life, ghost.total) },
        () => engine.drawAtlasFrame(engine.enemySpriteImages?.[ghost.type], data, 0, ghost.x, ghost.y, size, { flipX: ghost.flip }));
    });
    engine.placedTowers.forEach(tower => {
      if (map.kind === 'mirrors' && mirrorBeamAt(engine, map, run.cracked, tower)) {
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 3;
        circle(ctx, tower.x, tower.y, 27);
        ctx.stroke();
      }
      if (tower.disabledTimer > 0) label(engine, `NEUTRALISÉE ${tower.disabledTimer.toFixed(1)} s`, tower.x, tower.y - 30, RED, 10);
    });
    if (map.mirrors) {
      map.mirrors.forEach((mirror, index) => {
        if (run.cracked[index] > 0) label(engine, `MIROIR FISSURÉ ${Math.ceil(run.cracked[index])} s`, Math.max(120, Math.min(1080, mirror.x)), mirror.y + (index === 2 ? -34 : 34), RED);
      });
    } else if (engine.waveActive) {
      const left = map.period - (run.clock % map.period);
      if (left <= map.warning) label(engine, `L’ENGRENAGE TOURNE · ${Math.ceil(left)}`, CENTER.x, CENTER.y + 178, PALE, 13);
    }
    run.strikes.forEach(zone => {
      if (zone.wait > 0 || !zone.label) return;
      const middle = zone.x2 === undefined ? { x: zone.x, y: zone.y - Math.min(zone.radius, 90) - 10 } : { x: (zone.x + zone.x2) / 2, y: ((zone.y + zone.y2) / 2) - zone.width - 10 };
      label(engine, `${zone.label} ${zone.delay.toFixed(1)} s`, middle.x, middle.y, '#ffe4e6', 11);
    });
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !(enemy.dlcCast?.windup > 0)) return;
      label(engine, byEnemy[enemy.type].cast.label, enemy.x, enemy.y - 44, byEnemy[enemy.type].color, 11);
    });
    if (run.eclipse > 0) label(engine, `ÉCLIPSE ${Math.ceil(run.eclipse)} s · PORTÉE −${Math.round((1 - run.eclipseRange) * 100)} %`, CENTER.x, CENTER.y + 200, PALE, 14);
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
    let text = '';
    let color = PALE;
    if (map.kind === 'mirrors') {
      const lit = mirrorBeamAt(engine, map, run.cracked, { x, y });
      text = lit ? 'SUR UN RAI · PORTÉE +30 %' : 'HORS DES RAIS';
      color = lit ? GOLD : '#e2e8f0';
      if (lit) {
        circle(ctx, x, y, tower.range * map.range);
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    } else {
      const direct = map.direct.includes(tower.type);
      text = direct ? 'TIR DIRECT · ARRÊTÉ PAR LES VOLETS' : 'IGNORE L’ENGRENAGE';
      color = direct ? '#fecdd3' : GREEN;
    }
    label(engine, text, x, y + engine.getReadableWorldSize(48, 32), color, 12);
  }

  const baseRender = proto.render;
  proto.render = function renderDlcRun(...args) {
    const result = baseRender.apply(this, args);
    const map = this.ctx && this.canvas ? mapOf(this) : null;
    if (!map) return result;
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
    const checkpoint = dlcCheckpointOf(engine);
    const panel = el('section', 'dlc-campaign');
    panel.dataset.dlcCampaign = campaign.id;
    panel.append(
      el('h4', '', `Campagne jouable · ${campaign.name}${done ? ' ✓' : ''}`),
      el('p', '', `${campaign.finalWave} vagues, ${pack.maps.map(map => map.name).join(' puis ')}. `
        + `${byBoss.celestia_bell.name} à la vague 5, ${campaign.finalBossName} à la vague 10. `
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
      resume.addEventListener('click', () => engine.resumeDlcCampaign());
      actions.appendChild(resume);
    }
    const start = el('button', checkpoint ? 'btn-secondary' : 'btn-primary', checkpoint ? 'RECOMMENCER' : 'LANCER LA CAMPAGNE');
    start.dataset.dlcStart = campaign.id;
    start.addEventListener('click', () => engine.startDlcCampaign(campaign.id, selected, difficulty.value));
    actions.appendChild(start);
    panel.append(heroes, field, actions, el('small', 'dlc-campaign-note',
      `Réservés à cette campagne : ${[...source.heroines.map(hero => hero.name.split(' ')[0]), ...source.towers.map(tower => tower.name), source.weapon.name].join(', ')}. `
      + 'Les vingt défenses de Haven y sont prêtées. Records, succès et affinités n’y évoluent pas. '
      + 'Votre campagne principale garde son dernier point de contrôle ; une vague en cours est abandonnée.'));
    return panel;
  }

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openPlayableDlcHub(...args) {
    const result = baseHub.apply(this, args);
    const grid = document.getElementById('dlc-paid-grid');
    if (!grid || this.hasEnteredAdultExperience !== true) return result;
    PACKS.forEach(pack => {
      const card = pack.source && grid.children[DLC_PACKS.paidDlcs.indexOf(pack.source)];
      if (card) card.insertBefore(campaignPanel(this, pack), card.children[3] || null);
    });
    return result;
  };

  Object.defineProperty(proto, '__infernalCityDlcAstralV1', { value: true });
  root.INFERNAL_CITY_DLC_ASTRAL = Object.freeze({ PACKS, active, gearParts, gearStep, gearPartAt, mirrorBeamAt, mapForWave, pointOnRoad });
})(typeof window !== 'undefined' ? window : globalThis);
