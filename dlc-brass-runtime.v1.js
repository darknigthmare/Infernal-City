// DLC-06 jouable : Palais Mécanique & Horlogerie de Cuivre (GAME_BIBLE §17.6). Le commun vit dans dlc-campaign-core.v1.js.
(function installDlcBrass(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function') return;
  const {
    TAU, CENTER, PALE, RED, wave, distance, waveScale, inArena, summon,
    strike, launch, beam, piercing, hurtTower, circle, line, label, drawWeaponSprite
  } = core.kit;
  const COPPER = '#d97706';
  const BRASS = '#fbbf24';
  const STEAM = '#fff7ed';
  const VOLT = '#c4b5fd';
  const INK = '#1c0d08';

  const FOOTMAN = 'brass_key_footman';
  const WINDER = 'brass_grand_winder';
  const COLOSSUS = 'brass_boiler_colossus';
  const PAVISE = 'brass_pavise_bearer';
  const ORNITHOPTER = 'brass_bomber_ornithopter';
  const ROD = 'brass_walking_rod';
  const SCRAPPER = 'brass_scrap_collector';
  const GYRO = 'brass_steam_gyrocycle';

  const NORTH_LANE = [[600, -300], [600, 20], [600, 220], [600, 400]];
  const SOUTH_LANE = [[600, 1100], [600, 780], [600, 580], [600, 400]];
  // Un aller-retour autour de la Citadelle : la passerelle sud est l’image de l’autre par rotation.
  const HIGH_NORTH = [[1500, 40], [1120, 125], [985, 215], [770, 186], [600, 176], [430, 186], [255, 285], [262, 400], [600, 400]];
  const HIGH_SOUTH = HIGH_NORTH.slice(0, -1).map(([x, y]) => [1200 - x, 800 - y]).concat([[600, 400]]);
  const SPAN = [3, 5];

  const BRASS_PACK = {
    id: 'dlc_brass_palace',
    trait: 'brass',
    theme: { edge: '#b45309', back: '#27121b', title: '#fde68a', accent: '#fbbf24', pick: '#4a1a2a' },
    campaign: {
      id: 'brass_palace',
      name: 'Palais Mécanique',
      ofName: 'du Palais Mécanique',
      description: 'Dix vagues, de la Fonderie Impériale au Pont des Dirigeables.',
      finalWave: 10,
      finalBossName: 'Automate Brass-Queen',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'brass_fonderie_imperiale',
        untilWave: 5,
        name: 'Fonderie Impériale',
        ruleTitle: 'CHAUDIÈRES SOUS PRESSION',
        rule: 'Touchez une chaudière pour vider sa vapeur sur la route. Pleine, elle dope les tours proches… puis explose.',
        kind: 'boilers',
        floorMessage: 'Construisez sur la tôle, à l’écart des chaudières.',
        roadY: 387,
        // from → to : le couloir que la vapeur balaie, de la Citadelle vers la porte.
        boilers: [
          { side: 'nord', x: 668, y: 196, from: { x: 600, y: 236 }, to: { x: 600, y: -40 } },
          { side: 'est', x: 850, y: 319, from: { x: 764, y: 389 }, to: { x: 1110, y: 387 } },
          { side: 'sud', x: 532, y: 604, from: { x: 600, y: 564 }, to: { x: 600, y: 840 } },
          { side: 'ouest', x: 350, y: 457, from: { x: 436, y: 389 }, to: { x: 90, y: 387 } }
        ],
        fillSeconds: 24, grace: 5, minimum: 0.2, width: 50, damage: 60, fullDamage: 430, push: 60, fullPush: 170,
        reach: 165, bonus: 0.3,
        burst: { radius: 140, damage: 58, disable: 3.5, repair: 14 },
        isFloor(point) {
          const dx = Math.abs(point.x - 600);
          const dy = Math.abs(point.y - 392);
          return dx <= 465 && dy <= 225 && dx + dy <= 610 && this.boilers.every(boiler => distance(boiler, point) > 56);
        }
      },
      {
        id: 'brass_pont_des_dirigeables',
        untilWave: 10,
        name: 'Pont des Dirigeables',
        ruleTitle: 'PASSERELLES SURCHARGÉES',
        rule: 'Ce qui marche à l’étage encaisse 40 % de moins, sauf des belvédères. Trop de poids au milieu : la passerelle cède.',
        kind: 'gangways',
        floorMessage: 'Construisez sur le pont ou les belvédères, pas dans le vide.',
        roads: [['north', NORTH_LANE], ['east', HIGH_NORTH], ['south', SOUTH_LANE], ['west', HIGH_SOUTH]],
        gangways: [
          { route: 1, side: 'nord', below: 0, points: HIGH_NORTH.slice(0, -1).map(([x, y]) => ({ x, y })) },
          { route: 3, side: 'sud', below: 2, points: HIGH_SOUTH.slice(0, -1).map(([x, y]) => ({ x, y })) }
        ],
        belvederes: [{ x: 392, y: 282 }, { x: 848, y: 272 }, { x: 808, y: 518 }, { x: 352, y: 528 }],
        platform: 50, capacity: 13, repair: 9, high: 0.6, level: 1.15,
        fall: { share: 0.3, stun: 1.6, crush: 150 },
        isFloor(point) {
          const dx = Math.abs(point.x - 600);
          const rise = point.y < 400 ? point.y - 148 : 645 - point.y;
          return dx <= 505 && rise >= Math.max(0, (dx - 300) * 0.8);
        }
      }
    ],
    heroes: {
      vivienne: {
        voice: {
          deploy: 'Lady Gearhart à la manœuvre. J’ai dessiné ces chaudières : je sais où elles cèdent.',
          overdrive: 'Pressurisation Totale ! Fermez les soupapes… et reculez.',
          wave_clear: 'Aiguilles au vert. Resserrez les boulons avant qu’ils n’y pensent.'
        },
        abilityDesc: 'Les tours de la zone tirent 70 % plus vite pendant 6 s, puis purgent leur vapeur sur ce qui les entoure.',
        ultimateDesc: 'Six secondes sous pression : tout automate abattu éclate, et les survivants éclatent à la fin.',
        color: BRASS,
        active: { cast: castOverload, cooldownMs: 12000, radius: 175, seconds: 6, haste: 0.7, scald: 80, purge: 170, purgeRadius: 105, wear: 0.08 },
        ultimate: { cast: castPressure, seconds: 6, radius: 95, deathShare: 0.4, stored: 0.6, bossCap: 0.07 }
      },
      clarisse: {
        voice: {
          deploy: 'Clarisse Pendule, à la seconde près. Montrez-moi laquelle dépasse.',
          overdrive: 'Carillon de Cuivre ! On reprend tout depuis le début.',
          wave_clear: 'Tout est à l’heure. Gardez vos doigts loin des engrenages.'
        },
        abilityDesc: 'La griffe saisit les trois ennemis les plus solides de la zone et les repose loin en arrière. Elle déchire un boss.',
        ultimateDesc: 'Quatre coups de cloche : chacun blesse tout ce qui marche et rembobine ses derniers pas.',
        color: '#fb923c',
        active: { cast: castClaw, cooldownMs: 11000, radius: 130, count: 3, damage: 170, back: 310, seconds: 1.1, bossFactor: 2.6 },
        ultimate: { cast: (engine, run, effect) => { run.carillon = { left: effect.count, timer: 0, recoil: 0, ring: 0 }; }, count: 4, interval: 1, recoil: 0.5, pace: -3.6, damage: 150 }
      }
    },
    towers: {
      steam_gatling: {
        icon: '♨️', damage: 21, fireRate: 130, range: 285, hp: 430, kind: 'steam_gatling', fire: fireGatling, aims: -1, spriteSize: 60, spriteScale: 1.35,
        desc: 'Cadence infernale ; tous les 24 coups, elle s’arrête et souffle sa vapeur sur les ennemis collés à elle.',
        heatLimit: 24, purge: { seconds: 1, radius: 105, factor: 4, slow: 0.6 },
        specializations: [
          {
            id: 'gatling_water_jacket', name: 'Chemise d’Eau',
            description: 'Dégâts +15 % ; elle tire deux fois plus longtemps avant de souffler.',
            modifiers: { damageMultiplier: 1.15, heatMultiplier: 2 },
            traits: ['single_target', 'boss_control']
          },
          {
            id: 'gatling_open_valve', name: 'Soupape Ouverte',
            description: 'Le souffle porte à 150, frappe deux fois plus fort et ralentit de 60 %.',
            modifiers: { purgeRadius: 150, purgeMultiplier: 2, purgeSlow: 0.4 },
            traits: ['area_control', 'horde_control']
          }
        ]
      },
      copper_tesla: {
        icon: '🔌', damage: 74, fireRate: 1350, range: 240, hp: 440, kind: 'copper_coil', fire: fireCoil, spriteSize: 60, spriteScale: 1.35,
        desc: 'Arc sur trois cibles. Deux bobines à moins de 290 tendent un fil qui brûle et freine ce qui le traverse.',
        chain: 3, falloff: 0.75, hop: 130, wire: { reach: 290, tick: 0.25, share: 0.24, width: 15, slow: 0.72 },
        specializations: [
          {
            id: 'coil_high_voltage', name: 'Haute Tension',
            description: 'Ses fils portent 30 % plus loin et brûlent deux fois plus.',
            modifiers: { wireReach: 1.3, wireMultiplier: 2 },
            traits: ['area_control', 'support']
          },
          {
            id: 'coil_branching', name: 'Arc Ramifié',
            description: 'Dégâts +10 % ; l’arc saute sur six cibles au lieu de trois.',
            modifiers: { damageMultiplier: 1.1, chainBonus: 3 },
            traits: ['multi_target', 'horde_control']
          }
        ]
      }
    },
    weapon: {
      id: 'voltaic_musket', icon: '🔫', damage: 62, fireRate: 950, range: 350, type: 'musket',
      desc: 'Une balle lourde et chargée : elle ricoche sur deux voisins de sa cible.',
      evolutionDesc: 'Quatre ricochets, et la foudre tombe à chaque impact.',
      fire: fireMusket, speed: 720, hop: 165, bounces: 2, falloff: 0.72, storm: { bounces: 4, radius: 74, share: 0.5 }
    },
    enemies: {
      [FOOTMAN]: {
        base: 'swarmer', role: 'spring', color: '#fca5a5', spriteSize: 27, spriteScale: 1.85, draw: drawFootman, load: 1,
        stats: { hp: 62, speed: 62, damage: 6, reward: 3, radius: 13 }, traits: ['ground', 'light'], unwind: 15,
        // La clé se dévide : pressé à la porte, il traîne devant la Citadelle.
        update(engine, run, enemy, dt, data) {
          enemy.dlcSpring = Math.max(0, (enemy.dlcSpring ?? 1) - (dt / data.unwind));
          return 0.6 + (0.9 * enemy.dlcSpring);
        },
        hint: 'Rapide tant que sa clé tourne. Le temps joue contre lui.'
      },
      [WINDER]: {
        base: 'brute', role: 'winder', color: '#fde68a', spriteSize: 32, spriteScale: 1.9, draw: drawWinder, load: 2,
        stats: { hp: 330, speed: 50, damage: 14, reward: 16, radius: 18 }, traits: ['ground', 'support'], haste: 4,
        cast: { first: 2, cooldown: 6.5, windup: 1.5, radius: 145, label: 'REMONTAGE', ring: '#ea580c' },
        ready: (engine, run, enemy, cast) => alliesNear(engine, enemy, cast.radius).length > 0,
        done(engine, run, enemy, cast, data) {
          alliesNear(engine, enemy, cast.radius).forEach(ally => rewind(ally, data.haste));
        },
        hint: 'Elle remonte les clés autour d’elle : tout accélère. Étourdissez-la pendant le geste.'
      },
      [COLOSSUS]: {
        base: 'brute', role: 'boiler', color: '#fdba74', spriteSize: 44, spriteScale: 1.9, draw: drawColossus, load: 5,
        stats: { hp: 800, speed: 34, damage: 34, reward: 26, radius: 27 }, shieldRatio: 0.35, armor: 0.3, traits: ['ground', 'heavy'],
        heat: { hits: 30, radius: 128, delay: 1.2, damage: 34, disable: 1.8 },
        onHit(engine, run, enemy, amount, data) {
          enemy.dlcHeat = (Number(enemy.dlcHeat) || 0) + 1;
          if (enemy.dlcHeat < data.heat.hits) return amount;
          enemy.dlcHeat = 0;
          const { radius, delay, damage, disable } = data.heat;
          strike(engine, run, { x: enemy.x, y: enemy.y, radius, delay, damage, disable, color: COPPER, label: 'SOUPAPE', source: enemy, breakable: true });
          return amount;
        },
        hint: 'Chaque coup le chauffe ; au trentième il souffle vos tours. Frappez fort, pas souvent.'
      },
      [PAVISE]: {
        base: 'brute', role: 'pavise', color: '#fcd34d', spriteSize: 33, spriteScale: 1.9, draw: drawPavise, load: 3,
        stats: { hp: 390, speed: 46, damage: 20, reward: 16, radius: 20 }, traits: ['ground', 'heavy'], front: 0.3, arc: 1.15,
        hint: 'Son pavois arrête 70 % des tirs de face. Prenez-le de flanc ou de dos.'
      },
      [ORNITHOPTER]: {
        base: 'flying', role: 'bomber', color: '#f0abfc', spriteSize: 33, spriteScale: 1.9, draw: drawOrnithopter, load: 0,
        stats: { hp: 165, speed: 88, damage: 12, reward: 11, radius: 17 }, traits: ['flying', 'fast'],
        bomb: { reach: 88, cooldown: 2.4, delay: 1, radius: 48, damage: 44 },
        update(engine, run, enemy, dt, data) {
          enemy.dlcBomb = (enemy.dlcBomb ?? 0.4) - dt;
          if (enemy.dlcBomb > 0) return 1;
          const target = engine.placedTowers.find(tower => distance(tower, enemy) <= data.bomb.reach);
          if (!target) return 1;
          enemy.dlcBomb = data.bomb.cooldown;
          enemy.attackAnimationTimer = 0.3;
          strike(engine, run, { x: target.x, y: target.y, ...data.bomb, disable: 0, color: '#f97316', label: 'BOMBE' });
          return 1;
        },
        hint: 'Volant ; il lâche une bombe sur chaque tour qu’il frôle, sans ralentir.'
      },
      [ROD]: {
        base: 'brute', role: 'rod', color: '#ddd6fe', spriteSize: 40, spriteScale: 1.9, draw: drawRod, load: 3,
        stats: { hp: 560, speed: 42, damage: 20, reward: 20, radius: 19 }, traits: ['ground', 'support'], attract: 118,
        hint: 'Il attire tirs directs et arcs destinés à ses voisins. Les obus et les souffles, eux, passent.'
      },
      [SCRAPPER]: {
        base: 'brute', role: 'scrapper', color: '#a7f3d0', spriteSize: 34, spriteScale: 1.9, draw: drawScrapper, load: 3,
        stats: { hp: 420, speed: 47, damage: 18, reward: 20, radius: 20 }, traits: ['ground', 'support'],
        cast: { first: 1.5, cooldown: 5.5, windup: 1.6, radius: 155, count: 2, hp: 0.5, label: 'RÉPARATION', ring: '#0d9488' },
        ready: (engine, run, enemy, cast) => run.wrecks.some(wreck => distance(wreck, enemy) <= cast.radius),
        done: (engine, run, enemy, cast) => rebuild(engine, run, enemy, cast),
        hint: 'Elle relève deux épaves d’automates à la fois. Abattez-la avant le reste.'
      },
      [GYRO]: {
        base: 'runner', role: 'gyro', color: '#7dd3fc', spriteSize: 29, spriteScale: 1.85, draw: drawGyro, load: 1,
        stats: { hp: 125, speed: 96, damage: 9, reward: 7, radius: 15 }, traits: ['ground', 'fast'],
        update(engine, run, enemy) {
          Object.assign(enemy, { slowTimer: 0, slowSpeedMultiplier: 1, stunTimer: 0 });
          return 1;
        },
        hint: 'Son gyroscope annule froid et étourdissements. Seuls les dégâts l’arrêtent.'
      }
    },
    bosses: {
      duchess_valva: {
        color: '#fb923c', title: 'Maîtresse de Forge', size: 112, spriteScale: 1.2, route: 1,
        stats: { hp: 10200, speed: 40, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Elle pousse vos chaudières dans le rouge : videz-les avant qu’elle n’y touche.',
        patterns: [
          { type: 'aimed', count: 4, speed: 220, damage: 14, cooldownMs: 2200 },
          { type: 'ring', count: 9, speed: 200, damage: 15, cooldownMs: 2200 },
          { type: 'spiral', count: 10, speed: 230, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'piston', cast: marchPiston, label: 'PISTON', cooldown: 6.5, windup: 1.5, count: 1, steps: 4, stagger: 0.26, radius: 62, damage: 42, disable: 1 },
          { kind: 'clouds', cast: raiseClouds, cooldown: 10, windup: 1.6, count: 2, seconds: 8, radius: 120, range: 0.55, summon: [GYRO, 3] },
          { kind: 'overheat', cast: overheat, label: 'PISTON', cooldown: 7.5, windup: 1.6, count: 2, steps: 3, stagger: 0.26, radius: 66, damage: 44, disable: 1.2, pressure: 0.4 }
        ]
      },
      brass_queen: {
        color: BRASS, title: 'Souveraine Remontée', size: 122, spriteScale: 1.2, route: 0,
        stats: { hp: 19000, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Elle relève ses soldats, puis tourne ses jets : écartez vos tours en étoile.',
        patterns: [
          { type: 'ring', count: 10, speed: 215, damage: 18, cooldownMs: 2200 },
          { type: 'aimed', count: 6, speed: 235, damage: 19, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 255, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'towers', cast: royalWinding, label: 'SCEPTRE', cooldown: 8, windup: 1.6, count: 2, stagger: 0.5, radius: 78, damage: 44, disable: 1.4, haste: 4.5, rebuilt: 4, summon: [FOOTMAN, 5] },
          { kind: 'arms', cast: spinJets, label: 'JET', cooldown: 6, windup: 1.7, arms: 4, length: 430, width: 30, damage: 46, disable: 1.2 },
          { kind: 'towers', cast: braceGangways, label: 'SURCHAUFFE', cooldown: 7, windup: 1.7, count: 5, stagger: 0.35, radius: 88, damage: 50, disable: 1, citadel: 24, seconds: 8 }
        ]
      }
    },
    waves: [
      wave(1, 'Tour de Clé', 'Des soldats de fer-blanc sortent au pas. Quelqu’un les a remontés ce matin.', 90, 2, [
        [FOOTMAN, 20, 400, 0, [0, 2]], [GYRO, 6, 1000, 4000, [1, 3]]
      ]),
      wave(2, 'Premières Bombes', 'Ça bat des ailes au-dessus des fours. Ce qui tombe n’est pas de la suie.', 100, 2.3, [
        [FOOTMAN, 18, 380, 0, [1, 3]], [ORNITHOPTER, 9, 950, 2500, [0, 2]]
      ]),
      wave(3, 'Mur de Laiton', 'Ils avancent derrière leurs pavois. De face, on use des balles pour rien.', 110, 2.8, [
        [PAVISE, 8, 1300, 0, [0, 2]], [GYRO, 16, 480, 2500, [1, 3]], [FOOTMAN, 18, 380, 4500, [2, 0]]
      ]),
      wave(4, 'La Grande Chauffe', 'Un colosse, et une mécanicienne pour le presser. Gardez une chaudière pleine.', 125, 3.2, [
        [COLOSSUS, 5, 2500, 0, [1, 3]], [WINDER, 3, 3000, 1500, [1, 3]], [FOOTMAN, 26, 300, 3000, [0, 2]], [ORNITHOPTER, 6, 1200, 5000, [0, 2]]
      ]),
      wave(5, 'La Maîtresse de Forge', 'Valva entre par l’est, clé à la main. C’est à nos soupapes qu’elle en veut.', 170, 3.5, [
        [GYRO, 16, 480, 0, [1, 3]], [PAVISE, 5, 1500, 2000, [0, 2]], [FOOTMAN, 24, 330, 4000, [2, 0]]
      ], 'duchess_valva'),
      wave(6, 'Embarquement', 'Ils descendent des dirigeables par les passerelles. Elles n’ont pas été faites pour une armée.', 135, 4.2, [
        [FOOTMAN, 36, 260, 0, [1, 3]], [ROD, 3, 2600, 2000, [0, 2]], [GYRO, 18, 420, 4000, [0, 2]]
      ]),
      wave(7, 'Atelier Mobile', 'Rien ne reste cassé longtemps : elles ramassent les épaves et ça repart.', 145, 4.8, [
        [PAVISE, 12, 900, 0, [1, 3]], [SCRAPPER, 4, 2300, 2500, [0, 2]], [FOOTMAN, 28, 290, 3500, [0, 2]], [ORNITHOPTER, 9, 850, 5000, [1, 3]]
      ]),
      wave(8, 'Orage de Cuivre', 'Les mâts marchent en tête et boivent la foudre. Passez-leur des obus.', 155, 5.4, [
        [ROD, 6, 1700, 0, [1, 3, 0]], [COLOSSUS, 5, 2100, 2500, [0, 2]], [ORNITHOPTER, 16, 520, 3000, [2, 0]], [GYRO, 18, 400, 5000, [1, 3]]
      ]),
      wave(9, 'Grande Parade', 'Tout le palais défile. La Reine ne sort jamais avant la musique.', 170, 5.4, [
        [COLOSSUS, 7, 1700, 0, [1, 3, 0]], [WINDER, 5, 2000, 1500, [1, 3]], [SCRAPPER, 5, 2000, 3500, [2, 0]], [PAVISE, 9, 1200, 4500, [0, 2]],
        [FOOTMAN, 34, 260, 6000, [1, 3]]
      ]),
      wave(10, 'Sa Majesté Mécanique', 'Brass-Queen descend la nef. Ce qu’elle touche se remet à marcher.', 240, 4.6, [
        [FOOTMAN, 28, 300, 0, [1, 3, 0, 2]], [ROD, 4, 2200, 2000, [0, 2]], [ORNITHOPTER, 12, 750, 3500, [1, 3]]
      ], 'brass_queen')
    ],
    story: {
      briefing: {
        id: 'brass_briefing', map: 0, eyebrow: 'DLC-06 · BRIEFING', title: 'Le palais qui se remonte seul',
        description: 'Un palais de cuivre s’est amarré aux murs de Haven, et ses fours tournent sans ouvriers. Lady Vivienne '
          + 'Gearhart en a tracé les plans ; Clarisse Pendule en réglait les horloges. Toutes deux ont claqué la porte le jour '
          + 'où la Reine s’est remontée elle-même. Tenez la Fonderie cinq vagues, puis prenez le Pont.'
      },
      turning: {
        id: 'brass_turning', map: 1, eyebrow: 'VAGUE 5 · LE PONT EST ABAISSÉ', title: 'Le Pont des Dirigeables',
        description: 'Valva pose sa clé sur l’établi et demande à boire. Elle croyait servir une Reine ; elle entretenait un '
          + 'ressort. Les dirigeables débarquent leurs dernières troupes. Vos tours montent avec vous. Cinq vagues.'
      },
      endingTitle: 'LE RESSORT EST AU BOUT',
      ending: 'Brass-Queen ralentit, s’assoit et regarde sa propre clé tourner à vide. Elle consent à ce qu’une autre main '
        + 'la remonte, le matin, si on le lui demande. Dans la Fonderie, Valva baisse les feux un à un.',
      farewell: 'garde la clé royale dans sa poche. Une machine, dit-elle, a aussi le droit de se reposer.'
    },
    icons: {
      vivienne: ['heroes/vivienne', 0, 1, 0.55, 0.32, 0.42], clarisse: ['heroes/clarisse', 0, 1, 0.55, 0.36, 0.38],
      steam_gatling: ['towers/steam_gatling', 0, 0, 0.55, 0.54, 0.76], copper_tesla: ['towers/copper_tesla', 0, 0, 0.58, 0.56, 0.76],
      voltaic_musket: ['weapons/voltaic_musket', 0, 0, 0.56, 0.5, 0.62]
    },
    hooks: {
      state: () => ({ rings: [], wires: [], wireTimer: 0, debris: [], spin: 0, ...freshWave() }),
      waveState: freshWave,
      tick(engine, run, dt) {
        run.rings = run.rings.filter(ring => (ring.life -= dt) > 0);
        run.jets = run.jets.filter(jet => (jet.life -= dt) > 0);
        run.debris = run.debris.filter(piece => (piece.life -= dt) > 0);
      },
      step(engine, run, map, dt) {
        run.rods = engine.enemies.filter(enemy => enemy.type === ROD && !enemy.dead);
        run.wrecks = run.wrecks.filter(wreck => (wreck.life -= dt) > 0);
        engine.enemies.forEach(enemy => { if (enemy.dlcHaste > 0) enemy.dlcHaste -= dt; });
        if (map.kind === 'boilers') updateBoilers(engine, run, map, dt);
        else updateGangways(engine, run, map, dt);
        updateTowers(engine, run, dt);
      },
      effects(engine, run, map, dt) {
        updateClaws(run, dt);
        updatePressure(engine, run, dt);
        updateCarillon(engine, run, dt);
      },
      enemyPace(engine, run, map, enemy) {
        if (run.carillon?.recoil > 0 && !enemy.isBoss && inArena(engine, enemy)) return BRASS_PACK.heroes.clarisse.ultimate.pace;
        return enemy.dlcHaste > 0 ? 1.35 : 1;
      },
      // Le paratonnerre à portée prend pour lui tirs tendus et arcs ; obus, ondes et souffles l’ignorent.
      canTarget(engine, run, map, tower, enemy) {
        if (enemy.type === ROD || !DIRECT.includes(tower?.type)) return true;
        return !run.rods.some(rod => !rod.dead && distance(rod, enemy) <= BRASS_PACK.enemies[ROD].attract
          && distance(rod, tower) <= tower.range);
      },
      damageFactor(engine, run, map, tower, enemy) {
        const front = facesPavise(tower, enemy) ? BRASS_PACK.enemies[PAVISE].front : 1;
        if (map.kind === 'boilers') return front * (1 + (map.bonus * pressureAt(run, map, tower)));
        if (!isHigh(map, enemy)) return front;
        return front * (onBelvedere(map, tower) ? map.level : map.high);
      },
      rangeFactor: (engine, run, map, tower) => (run.clouds.some(cloud => distance(cloud, tower) <= cloud.radius)
        ? BRASS_PACK.bosses.duchess_valva.signatures[1].range : 1),
      useAt: useBoiler,
      aimsAt: (engine, run, map, point) => boilerAt(engine, map, point) >= 0,
      bossDown: (engine, run) => Object.assign(run, { clouds: [], braced: 0 }),
      drawGround(engine, run, map) {
        paintUnits(engine);
        if (map.kind === 'boilers') drawBoilers(engine, run, map);
        else drawDeck(engine, run, map);
        drawWrecks(engine, run);
      },
      drawGroundEffects(engine, run, map) {
        drawWires(engine, run);
        if (map.kind === 'boilers') drawJets(engine, run, map);
        drawRings(engine, run);
      },
      drawVeil(engine, run, map) {
        if (map.kind === 'gangways') drawSpansAbove(engine, run, map);
        run.clouds.forEach((cloud, index) => {
          const drift = engine.prefersReducedMotion ? 0 : engine.animationClock * 0.35;
          for (let puff = 0; puff < 11; puff++) {
            const angle = (TAU * puff) / 11 + drift + index;
            const reach = puff ? cloud.radius * (puff % 2 ? 0.72 : 0.42) : 0;
            drawPuff(engine, cloud.x + (Math.cos(angle) * reach), cloud.y + (Math.sin(angle) * reach * 0.8), cloud.radius * 0.52, 0.34 * Math.min(1, cloud.left));
          }
        });
      },
      drawAir(engine, run, map) {
        const aimed = engine.buildCursor.visible && !engine.isPaused ? map.boilers?.[boilerAt(engine, map, engine.buildCursor)] : null;
        if (aimed) {
          const below = engine.getReadableWorldSize(55, 34) * (aimed.side === 'nord' ? -1 : 1);
          label(engine, 'TOUCHEZ : VAPEUR', aimed.x, aimed.y + below, '#fff7ed', 12);
        }
        drawUnitMarks(engine, run);
        drawClaws(engine, run);
        drawEmbers(engine, map);
      },
      drawTowerMark(engine, run, map, tower) {
        const { ctx } = engine;
        const boost = map.kind === 'boilers' ? pressureAt(run, map, tower) : 0;
        if (tower.brassBoost > 0) {
          ctx.strokeStyle = STEAM;
          ctx.lineWidth = 3;
          circle(ctx, tower.x, tower.y, 27, -Math.PI / 2, (-Math.PI / 2) + (TAU * tower.brassBoost / BRASS_PACK.heroes.vivienne.active.seconds));
          ctx.stroke();
          drawPuff(engine, tower.x + 9, tower.y - 24, 13, 0.6);
        } else if (boost > 0.05) {
          ctx.strokeStyle = gaugeColor(boost);
          ctx.lineWidth = 2.5;
          circle(ctx, tower.x, tower.y, 25, Math.PI - (Math.PI * 0.5 * boost), Math.PI + (Math.PI * 0.5 * boost));
          ctx.stroke();
          circle(ctx, tower.x, tower.y, 25, -Math.PI * 0.5 * boost, Math.PI * 0.5 * boost);
          ctx.stroke();
        }
        if (tower.brassPurge > 0) label(engine, 'SOUFFLE', tower.x, tower.y - 30, STEAM, 10);
      },
      drawLabels,
      hint(engine, run, map, tower, point) {
        if (map.kind === 'boilers') {
          return map.boilers.some(boiler => distance(boiler, point) <= map.reach)
            ? { text: 'PRÈS D’UNE CHAUDIÈRE · DÉGÂTS JUSQU’À +30 %', color: BRASS } : { text: 'HORS PRESSION', color: '#e2e8f0' };
        }
        return onBelvedere(map, point)
          ? { text: 'BELVÉDÈRE · FRAPPE L’ÉTAGE À +15 %', color: BRASS } : { text: 'SUR LE PONT · ÉTAGE −40 %', color: '#e2e8f0' };
      }
    }
  };

  // Tirs tendus et arcs : ce qu’un mât de cuivre peut attirer.
  const DIRECT = ['bullet', 'saw', 'rail', 'cryo', 'drone', 'siphon', 'beam', 'tesla', 'steam_gatling', 'copper_coil'];

  function freshWave() {
    return {
      boilers: [0.1, 0.3, 0.5, 0.2].map(pressure => ({ pressure, hot: 0, broken: 0 })),
      gangways: [0, 1].map(() => ({ load: 0, broken: 0 })),
      jets: [], clouds: [], wrecks: [], rods: [], claws: [], pressurized: null, carillon: null, braced: 0
    };
  }

  // --- Troupes --------------------------------------------------------------

  const alliesNear = (engine, enemy, radius) => engine.enemies.filter(ally => ally !== enemy && !ally.dead && !ally.isBoss && distance(ally, enemy) <= radius);
  function rewind(enemy, seconds) {
    enemy.dlcSpring = 1;
    enemy.dlcHaste = Math.max(Number(enemy.dlcHaste) || 0, seconds);
  }

  // Toute unité du palais laisse une épave, sauf celles qu’on a déjà relevées.
  Object.values(BRASS_PACK.enemies).forEach(data => {
    data.art = { like: 'towers/steam_gatling' };
    data.onDeath = (engine, run, enemy) => {
      if (enemy.type === SCRAPPER || enemy.dlcRebuilt || run.wrecks.length >= 16) return;
      const { x, y, type, routeIndex, waypointIndex, maxHp, dlcDeck, routePolyline } = enemy;
      run.wrecks.push({ x, y, type, routeIndex, waypointIndex, maxHp, dlcDeck, routePolyline, life: 9, seed: run.wrecks.length });
    };
  });

  function rebuild(engine, run, origin, { radius, count, hp }) {
    const near = run.wrecks.filter(wreck => distance(wreck, origin) <= radius)
      .sort((left, right) => right.maxHp - left.maxHp).slice(0, count);
    near.forEach(wreck => {
      const raised = engine.spawnEnemy(wreck.type, wreck.routeIndex, { x: wreck.x, y: wreck.y, waypointIndex: wreck.waypointIndex, countForWave: false });
      if (!raised) return;
      // Relevée une seule fois, à demi, et sans rapporter deux fois.
      Object.assign(raised, { maxHp: wreck.maxHp * hp, hp: wreck.maxHp * hp, shield: 0, dlcRebuilt: true, authoredReward: 0, dlcDeck: wreck.dlcDeck, routePolyline: wreck.routePolyline });
      engine.addFloatingText('RELEVÉE', wreck.x, wreck.y - 26, '#a7f3d0');
      ring(run, wreck.x, wreck.y, 34, '#2dd4bf', 0.5);
    });
    run.wrecks = run.wrecks.filter(wreck => !near.includes(wreck));
  }

  function facesPavise(tower, enemy) {
    if (enemy.type !== PAVISE || enemy.stunTimer > 0 || !Number.isFinite(tower.x)) return false;
    const angle = Math.atan2(tower.y - enemy.y, tower.x - enemy.x) - (Number(enemy.facingAngle) || 0);
    return Math.cos(angle) > Math.cos(BRASS_PACK.enemies[PAVISE].arc);
  }

  // --- Fonderie Impériale : chaudières -------------------------------------------

  // Pression de la meilleure chaudière en marche à portée du point, de 0 à 1.
  const pressureAt = (run, map, point) => map.boilers.reduce((best, boiler, index) => (
    run.boilers[index].broken <= 0 && distance(boiler, point) <= map.reach ? Math.max(best, run.boilers[index].pressure) : best), 0);

  function updateBoilers(engine, run, map, dt) {
    run.clouds = run.clouds.filter(cloud => (cloud.left -= dt) > 0);
    map.boilers.forEach((boiler, index) => {
      const state = run.boilers[index];
      if (state.broken > 0) {
        state.broken = Math.max(0, state.broken - dt);
        return;
      }
      if (state.pressure < 1) {
        state.pressure = Math.min(1, state.pressure + (dt / map.fillSeconds));
        if (state.pressure < 1) return;
        state.hot = map.grace;
        engine.showFeedback(`Chaudière ${boiler.side} en surchauffe !`, RED);
        engine.announce(`Surchauffe de la chaudière ${boiler.side}. Videz-la avant ${map.grace} secondes.`);
        return;
      }
      state.hot -= dt;
      if (state.hot > 0) return;
      Object.assign(state, { pressure: 0, hot: 0, broken: map.burst.repair });
      [...engine.placedTowers].forEach(tower => {
        if (distance(tower, boiler) <= map.burst.radius) hurtTower(engine, tower, map.burst.damage, map.burst.disable);
      });
      ring(run, boiler.x, boiler.y, map.burst.radius, '#f97316', 0.8);
      engine.showFeedback(`La chaudière ${boiler.side} a explosé.`, RED);
      engine.addCameraShake?.(6);
      audio.playExplosion?.();
    });
  }

  function boilerAt(engine, map, point) {
    const reach = engine.getReadableWorldSize(44, 24);
    return map.kind === 'boilers' ? map.boilers.findIndex(boiler => distance(boiler, point) <= reach) : -1;
  }

  function useBoiler(engine, run, map, point) {
    const index = boilerAt(engine, map, point);
    if (index < 0) return false;
    const { side } = map.boilers[index];
    const state = run.boilers[index];
    if (!engine.waveActive) engine.showFeedback('Les chaudières montent pendant les vagues.', '#fde68a');
    else if (state.broken > 0) engine.showFeedback(`Chaudière ${side} en réparation : ${Math.ceil(state.broken)} s.`, '#fde68a');
    else if (state.pressure < map.minimum) engine.showFeedback(`Chaudière ${side} : pas assez de pression.`, '#fde68a');
    else release(engine, run, map, index);
    return true;
  }

  // Le souffle vaut le carré de la pression : attendre paie, jusqu’au rouge.
  function release(engine, run, map, index) {
    const { side, from, to } = map.boilers[index];
    const state = run.boilers[index];
    const { pressure } = state;
    Object.assign(state, { pressure: 0, hot: 0 });
    run.jets.push({ index, pressure, life: 0.9, total: 0.9 });
    // La vapeur chasse aussi les nuages de Valva.
    run.clouds = [];
    const damage = (map.damage + (map.fullDamage * pressure * pressure)) * waveScale(engine);
    const push = map.push + (map.fullPush * pressure);
    let hits = 0;
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || engine.distToSegment(enemy, from, to) > map.width + enemy.radius) return;
      hits++;
      engine.displaceEnemy(enemy, CENTER.x, CENTER.y, push);
      engine.damageEnemy(enemy, damage);
    });
    engine.showFeedback(`Vapeur ${side} : ${Math.round(pressure * 100)} %, ${hits} touché${hits > 1 ? 's' : ''}.`, BRASS);
    engine.announce(`Chaudière ${side} vidée à ${Math.round(pressure * 100)} pour cent.`);
    audio.playExplosion?.();
  }

  // --- Pont des Dirigeables : passerelles ------------------------------------------

  const onBelvedere = (map, point) => map.belvederes.some(belvedere => distance(belvedere, point) <= map.platform);
  // À l’étage : à pied sur une passerelle, ni tombé ni arrivé au bout de la rampe.
  const isHigh = (map, enemy) => !enemy.isBoss && !enemy.dlcDeck && !enemy.traits?.includes('flying')
    && map.gangways.some(gangway => gangway.route === enemy.routeIndex)
    && enemy.waypointIndex < enemy.routePolyline.length - 1;
  const spanOf = gangway => gangway.points.slice(SPAN[0], SPAN[1] + 1);
  const onSpan = (engine, gangway, enemy) => {
    const [first, middle, last] = spanOf(gangway);
    return enemy.routeIndex === gangway.route && Math.min(engine.distToSegment(enemy, first, middle), engine.distToSegment(enemy, middle, last)) <= 34;
  };

  function updateGangways(engine, run, map, dt) {
    run.braced = Math.max(0, run.braced - dt);
    map.gangways.forEach((gangway, index) => {
      const state = run.gangways[index];
      state.broken = Math.max(0, state.broken - dt);
      const crossing = engine.enemies.filter(enemy => !enemy.dead && isHigh(map, enemy) && onSpan(engine, gangway, enemy));
      state.load = crossing.reduce((sum, enemy) => sum + (BRASS_PACK.enemies[enemy.type]?.load ?? 1), 0);
      if (state.broken > 0) crossing.forEach(enemy => toDeck(engine, gangway, enemy));
      else if (state.load >= map.capacity && run.braced <= 0) collapse(engine, run, map, gangway, state, crossing);
    });
  }

  // Sur le pont, l’unité suit la route qui passe dessous.
  function toDeck(engine, gangway, enemy) {
    const { polyline } = engine.spawnRoutes[gangway.below];
    Object.assign(enemy, { dlcDeck: true, routePolyline: polyline, waypointIndex: polyline.length - 1 });
  }

  function collapse(engine, run, map, gangway, state, crossing) {
    const [first, middle, last] = spanOf(gangway);
    Object.assign(state, { broken: map.repair, load: 0 });
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || enemy.isBoss || crossing.includes(enemy) || engine.isEnemyFlying(enemy) || distance(enemy, middle) > 90) return;
      engine.damageEnemy(enemy, map.fall.crush * waveScale(engine));
    });
    piercing(run, () => crossing.forEach(enemy => {
      toDeck(engine, gangway, enemy);
      engine.applyEnemyStun(enemy, map.fall.stun);
      engine.damageEnemy(enemy, (enemy.maxHp + (Number(enemy.maxShield) || 0)) * map.fall.share);
    }));
    for (let index = 0; index < 14; index++) {
      const t = index / 13;
      run.debris.push({ x: first.x + ((last.x - first.x) * t), y: middle.y + ((index % 3) * 8) - 8, angle: index * 1.7, life: 1.2, total: 1.2 });
    }
    ring(run, middle.x, middle.y, 150, BRASS, 0.7);
    engine.showFeedback(`La passerelle ${gangway.side} cède !`, BRASS);
    engine.announce(`La passerelle ${gangway.side} cède : ${crossing.length} automates tombent.`);
    engine.addCameraShake?.(6);
    audio.playExplosion?.();
  }

  // --- Tours et arme ----------------------------------------------------------

  function ring(run, x, y, radius, color, life = 0.6) {
    if (run.rings.length < 24) run.rings.push({ x, y, radius, color, life, total: life });
  }
  function slow(enemy, factor, seconds) {
    enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, seconds);
    enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, factor);
  }
  const modifiersOf = tower => BRASS_PACK.towers[tower.id].specializations.find(option => option.id === tower.specializationId)?.modifiers || {};

  function fireGatling(engine, run, { tower, target, data, modifiers, damage }) {
    tower.brassHeat = (Number(tower.brassHeat) || 0) + 1;
    beam(run, { from: { x: tower.x, y: tower.y }, to: { x: target.x, y: target.y }, lift: 9, life: 0.07, width: 1.6, outer: 'rgba(251, 191, 36, 0.4)', inner: '#fef3c7' });
    engine.damageEnemyFromDefense(tower, target, damage);
    if (tower.brassHeat % 3 === 0) audio.playShoot?.();
    if (tower.brassHeat < data.heatLimit * (modifiers.heatMultiplier || 1)) return;
    const radius = modifiers.purgeRadius || data.purge.radius;
    Object.assign(tower, { brassHeat: 0, brassPurge: data.purge.seconds });
    ring(run, tower.x, tower.y, radius, STEAM, 0.6);
    engine.getEnemiesInRange(tower.x, tower.y, radius, { ...tower, type: 'steam' }).forEach(enemy => {
      slow(enemy, enemy.isBoss ? 0.85 : modifiers.purgeSlow || data.purge.slow, 1.3);
      engine.damageEnemyFromDefense(tower, enemy, damage * data.purge.factor * (modifiers.purgeMultiplier || 1));
    });
  }

  function fireCoil(engine, run, { tower, target, data, modifiers, damage }) {
    const struck = [];
    let from = { x: tower.x, y: tower.y };
    let next = target;
    let power = damage;
    while (next && struck.length < data.chain + (modifiers.chainBonus || 0)) {
      struck.push(next);
      const to = { x: next.x, y: next.y };
      beam(run, { from, to, lift: struck.length === 1 ? 20 : 0, life: 0.2, width: 2.4, outer: 'rgba(217, 119, 6, 0.55)', inner: '#ffedd5' });
      engine.damageEnemyFromDefense(tower, next, power);
      power *= data.falloff;
      from = to;
      next = engine.enemies.filter(enemy => !enemy.dead && !struck.includes(enemy) && distance(enemy, to) <= data.hop && engine.canDefenseTargetEnemy(tower, enemy))
        .sort((left, right) => distance(left, to) - distance(right, to))[0];
    }
    audio.playRailgun?.();
  }

  // Purges, suralimentation et fils tendus entre bobines.
  function updateTowers(engine, run, dt) {
    const effect = BRASS_PACK.heroes.vivienne.active;
    [...engine.placedTowers].forEach(tower => {
      if (tower.brassPurge > 0) {
        tower.brassPurge -= dt;
        tower.timer = 0;
      }
      if (!(tower.brassBoost > 0)) return;
      tower.brassBoost -= dt;
      if (!(tower.disabledTimer > 0)) tower.timer = (Number(tower.timer) || 0) + (dt * 1000 * effect.haste);
      if (tower.brassBoost > 0) return;
      ring(run, tower.x, tower.y, effect.purgeRadius, STEAM, 0.7);
      [...engine.enemies].forEach(enemy => {
        if (!enemy.dead && distance(enemy, tower) <= effect.purgeRadius + enemy.radius) engine.damageEnemy(enemy, effect.purge * waveScale(engine));
      });
    });
    const coils = engine.placedTowers.filter(tower => tower.id === 'copper_tesla' && !(tower.disabledTimer > 0));
    const { wire } = BRASS_PACK.towers.copper_tesla;
    run.wires = [];
    const links = new Map();
    coils.flatMap((from, index) => coils.slice(index + 1).map(to => ({ from, to, gap: distance(from, to) })))
      .sort((left, right) => left.gap - right.gap)
      .forEach(({ from, to, gap }) => {
        const reach = wire.reach * Math.max(modifiersOf(from).wireReach || 1, modifiersOf(to).wireReach || 1);
        // Deux fils par bobine : une ligne ou une boucle, pas une toile.
        if (gap > reach || (links.get(from) || 0) >= 2 || (links.get(to) || 0) >= 2) return;
        [from, to].forEach(coil => links.set(coil, (links.get(coil) || 0) + 1));
        run.wires.push({ from, to });
      });
    run.wireTimer -= dt;
    if (run.wireTimer > 0) return;
    run.wireTimer = wire.tick;
    const bonus = (engine.quadDamageTimer > 0 ? 4 : 1) * engine.getRunModifierProduct('defenseDamageMultiplier');
    run.wires.forEach(({ from, to }) => {
      const strong = [from, to].sort((left, right) => (right.damage * (modifiersOf(right).wireMultiplier || 1)) - (left.damage * (modifiersOf(left).wireMultiplier || 1)))[0];
      const damage = strong.damage * wire.share * (modifiersOf(strong).wireMultiplier || 1) * bonus;
      [...engine.enemies].forEach(enemy => {
        if (enemy.dead || enemy.stealthTimer > 0 || engine.distToSegment(enemy, from, to) > wire.width + enemy.radius) return;
        slow(enemy, enemy.isBoss ? 0.9 : wire.slow, 0.5);
        engine.damageEnemyFromDefense(strong, enemy, damage);
      });
    });
  }

  function fireMusket(engine, run, { weapon, target, data, damage, muzzle, angle }) {
    const evolved = weapon.isEvolved === true;
    const struck = [];
    const shoot = (from, enemy, power, heading) => launch(run, {
      ...from, target: enemy, angle: heading, tx: enemy.x, ty: enemy.y, speed: data.speed, color: evolved ? VOLT : BRASS, size: 4,
      draw(ctx, missile) {
        const drawn = drawWeaponSprite(engine, run, {
          x: 0, y: 0, angle: 0, evolved, frame: engine.prefersReducedMotion ? 0 : Math.floor(engine.animationClock * 12) % 4,
          size: engine.getReadableWorldSize(evolved ? 62 : 48, 28)
        });
        if (drawn) return;
        ctx.fillStyle = missile.color;
        circle(ctx, 0, 0, missile.size + 1);
        ctx.fill();
      },
      hit(_, __, missile) {
        const at = { x: missile.x, y: missile.y };
        struck.push(enemy);
        if (!enemy.dead) engine.damageEnemy(enemy, power);
        if (evolved) {
          beam(run, { from: { x: at.x + 24, y: at.y - 230 }, to: at, life: 0.22, width: 4, outer: 'rgba(168, 85, 247, 0.55)', inner: '#faf5ff' });
          ring(run, at.x, at.y, data.storm.radius, VOLT, 0.35);
          [...engine.enemies].forEach(other => {
            if (other !== enemy && !other.dead && distance(other, at) <= data.storm.radius + other.radius) engine.damageEnemy(other, power * data.storm.share);
          });
        }
        if (struck.length > (evolved ? data.storm.bounces : data.bounces)) return;
        const next = engine.enemies.filter(other => !other.dead && !(other.stealthTimer > 0) && !struck.includes(other) && distance(other, at) <= data.hop)
          .sort((left, right) => distance(left, at) - distance(right, at))[0];
        if (next) shoot(at, next, power * data.falloff, Math.atan2(next.y - at.y, next.x - at.x));
      }
    });
    shoot(muzzle, target, damage, angle);
    audio.playRailgun?.();
  }

  // --- Héroïnes ---------------------------------------------------------------

  function castOverload(engine, run, { x, y }, effect) {
    ring(run, x, y, effect.radius, STEAM, 0.8);
    engine.placedTowers.forEach(tower => {
      if (distance(tower, { x, y }) > effect.radius || !(tower.fireRate > 0)) return;
      // La vapeur use la tour sans jamais l’achever.
      Object.assign(tower, { brassBoost: effect.seconds, disabledTimer: 0, hp: Math.max(1, tower.hp - (tower.maxHp * effect.wear)) });
    });
    [...engine.enemies].forEach(enemy => {
      if (!enemy.dead && distance(enemy, { x, y }) <= effect.radius + enemy.radius) engine.damageEnemy(enemy, effect.scald * waveScale(engine));
    });
  }

  function castPressure(engine, run, effect) {
    run.pressurized = { left: effect.seconds, marks: new Map() };
    ring(run, CENTER.x, CENTER.y, 520, '#fb923c', 1);
  }
  const vitality = enemy => enemy.hp + (Number(enemy.shield) || 0);
  function updatePressure(engine, run, dt) {
    const state = run.pressurized;
    if (!state) return;
    const effect = BRASS_PACK.heroes.vivienne.ultimate;
    const burst = (point, damage, except = null) => {
      ring(run, point.x, point.y, effect.radius, '#fb923c', 0.45);
      [...engine.enemies].forEach(enemy => {
        if (!enemy.dead && enemy !== except && distance(enemy, point) <= effect.radius + enemy.radius) engine.damageEnemy(enemy, damage);
      });
    };
    state.left -= dt;
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !inArena(engine, enemy)) return;
      const mark = state.marks.get(enemy);
      if (mark) Object.assign(mark, { x: enemy.x, y: enemy.y });
      else state.marks.set(enemy, { x: enemy.x, y: enemy.y, start: vitality(enemy) });
    });
    // Un mort éclate une fois ; ses victimes éclateront au pas suivant.
    [...state.marks].filter(([enemy]) => enemy.dead).forEach(([enemy, mark]) => {
      state.marks.delete(enemy);
      if (enemy.hp <= 0) burst(mark, enemy.maxHp * (enemy.isBoss ? 0.02 : effect.deathShare));
    });
    if (state.left > 0) return;
    run.pressurized = null;
    state.marks.forEach((mark, enemy) => {
      const stored = (mark.start - vitality(enemy)) * effect.stored;
      if (stored <= 0) return;
      engine.damageEnemy(enemy, enemy.isBoss ? Math.min(stored, enemy.maxHp * effect.bossCap) : stored);
      burst(mark, Math.min(stored, enemy.maxHp * effect.bossCap * (enemy.isBoss ? 1 : 6)), enemy);
    });
  }

  // Recule d’une distance le long de sa propre route.
  function backtrack(enemy, length) {
    const points = enemy.routePolyline || [];
    let index = Math.max(1, Math.min(points.length - 1, enemy.waypointIndex || 1));
    let at = { x: enemy.x, y: enemy.y };
    let rest = length;
    while (rest > 0 && points[index - 1]) {
      const previous = points[index - 1];
      const gap = distance(at, previous);
      if (gap >= rest) {
        at = { x: at.x + (((previous.x - at.x) * rest) / gap), y: at.y + (((previous.y - at.y) * rest) / gap) };
        break;
      }
      at = { x: previous.x, y: previous.y };
      rest -= gap;
      if (index === 1) break;
      index--;
    }
    return { ...at, waypointIndex: index };
  }

  function castClaw(engine, run, point, effect) {
    const inside = engine.enemies.filter(enemy => !enemy.dead && distance(enemy, point) <= effect.radius + enemy.radius)
      .sort((left, right) => vitality(right) - vitality(left)).slice(0, effect.count);
    ring(run, point.x, point.y, effect.radius, '#fdba74', 0.6);
    piercing(run, () => inside.forEach(enemy => {
      if (enemy.isBoss) enemy.shield = 0;
      else run.claws.push({ enemy, from: { x: enemy.x, y: enemy.y }, to: backtrack(enemy, effect.back), left: effect.seconds, total: effect.seconds });
      engine.damageEnemy(enemy, effect.damage * waveScale(engine) * (enemy.isBoss ? effect.bossFactor : 1));
    }));
  }
  function updateClaws(run, dt) {
    run.claws = run.claws.filter(claw => {
      const { enemy, from, to } = claw;
      claw.left -= dt;
      if (enemy.dead) return false;
      // Elle serre un instant, puis emporte.
      const t = Math.max(0, Math.min(1, ((1 - (claw.left / claw.total)) - 0.25) / 0.75));
      enemy.x = from.x + ((to.x - from.x) * t);
      enemy.y = from.y + ((to.y - from.y) * t);
      enemy.stunTimer = Math.max(Number(enemy.stunTimer) || 0, 0.12);
      if (claw.left > 0) return true;
      enemy.waypointIndex = to.waypointIndex;
      return false;
    });
  }

  function updateCarillon(engine, run, dt) {
    const bell = run.carillon;
    if (!bell) return;
    const effect = BRASS_PACK.heroes.clarisse.ultimate;
    bell.recoil = Math.max(0, bell.recoil - dt);
    bell.timer -= dt;
    if (bell.left > 0 && bell.timer <= 0) {
      bell.timer += effect.interval;
      bell.left--;
      bell.recoil = effect.recoil;
      ring(run, CENTER.x, CENTER.y, 620, BRASS, 0.9);
      [...engine.enemies].forEach(enemy => { if (!enemy.dead && inArena(engine, enemy)) engine.damageEnemy(enemy, effect.damage * waveScale(engine)); });
      audio.playAbility?.();
    }
    if (bell.left <= 0 && bell.recoil <= 0) run.carillon = null;
  }

  // --- Boss ---------------------------------------------------------------------

  // Un pilon qui marche : les coups avancent du boss jusqu’à la tour visée.
  function marchPiston(engine, run, boss, signature, common, targets) {
    targets.forEach(tower => {
      for (let index = 1; index <= signature.steps; index++) {
        const t = index / signature.steps;
        strike(engine, run, {
          ...common, x: boss.x + ((tower.x - boss.x) * t), y: boss.y + ((tower.y - boss.y) * t),
          radius: signature.radius, wait: (index - 1) * signature.stagger, label: index === signature.steps ? common.label : ''
        });
      }
    });
    boss.dlcHold = signature.windup;
  }
  function raiseClouds(engine, run, boss, signature, common, targets) {
    if (!targets.length) return;
    run.clouds = targets.map(tower => ({ x: tower.x, y: tower.y, radius: signature.radius, left: signature.seconds }));
    engine.showTacticalBanner('NUAGE DE VAPEUR', 'VOS TOURS N’Y VOIENT PLUS', 'Portée réduite de 45 %. Videz une chaudière pour le chasser.', 'danger', 3200);
  }
  function overheat(engine, run, boss, signature, common, targets) {
    marchPiston(engine, run, boss, signature, common, targets);
    if (core.kit.mapOf(engine)?.kind !== 'boilers') return;
    run.boilers.forEach(state => { if (state.broken <= 0 && state.pressure < 1) state.pressure = Math.min(0.98, state.pressure + signature.pressure); });
    engine.showFeedback('Valva pousse les feux !', RED);
  }
  function royalWinding(engine, run, boss, signature) {
    engine.enemies.forEach(enemy => { if (!enemy.isBoss && !enemy.dead) rewind(enemy, signature.haste); });
    rebuild(engine, run, boss, { radius: Infinity, count: signature.rebuilt, hp: 0.5 });
    engine.showFeedback('La Reine remonte ses automates !', RED);
  }
  function spinJets(engine, run, boss, signature, common) {
    run.spin += 0.45;
    for (let arm = 0; arm < signature.arms; arm++) {
      const angle = run.spin + ((TAU * arm) / signature.arms);
      strike(engine, run, {
        ...common, x: boss.x, y: boss.y, x2: boss.x + (Math.cos(angle) * signature.length), y2: boss.y + (Math.sin(angle) * signature.length),
        width: signature.width, label: arm ? '' : common.label
      });
    }
    boss.dlcHold = signature.windup;
  }
  function braceGangways(engine, run, boss, signature) {
    if (core.kit.mapOf(engine)?.kind !== 'gangways') return;
    run.braced = signature.seconds;
    engine.showFeedback('Passerelles renforcées !', RED);
  }

  // --- Dessin des automates ---------------------------------------------------------
  // Aucune planche n’existe pour eux : chacun est peint une fois, image par image, sur sa propre planche
  // (rangées du socle : marche, geste, chute, choc). Repère : centre de la case, ±50, tourné vers la droite.

  const CELL = 128;
  const METALS = {
    copper: ['#ffd3a3', '#cf701d', '#6b2c08'], brass: ['#fff2b8', '#dd9f22', '#74490a'],
    steel: ['#bccad9', '#52647a', '#1c2636'], velvet: ['#e0457a', '#96163f', '#430620'], fire: ['#fff7c2', '#fb923c', '#b91c1c']
  };
  function metal(ctx, name, x0, y0, x1, y1) {
    const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
    METALS[name].forEach((color, index) => gradient.addColorStop(index / 2, color));
    return gradient;
  }
  function outlined(ctx, fill, width = 3.4) {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  function shape(ctx, name, points, width) {
    const xs = points.map(point => point[0]);
    const ys = points.map(point => point[1]);
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    outlined(ctx, metal(ctx, name, Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)), width);
  }
  const plate = (ctx, name, x, y, w, h, width) => shape(ctx, name, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], width);
  function ball(ctx, name, x, y, radius, width) {
    circle(ctx, x, y, radius);
    outlined(ctx, metal(ctx, name, x - (radius * 0.6), y - radius, x + (radius * 0.6), y + radius), width);
  }
  function rod(ctx, color, width, ...points) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    [[INK, width + 4.5], [color, width]].forEach(([stroke, size]) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = size;
      ctx.beginPath();
      points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    });
  }
  function eye(ctx, x, y, radius = 3) {
    ctx.fillStyle = '#ff7a18';
    circle(ctx, x, y, radius + 1.6);
    ctx.fill();
    ctx.fillStyle = '#fffbe0';
    circle(ctx, x, y, radius);
    ctx.fill();
  }
  function cog(ctx, name, x, y, radius, teeth, angle) {
    ctx.beginPath();
    for (let index = 0; index < teeth * 4; index++) {
      const reach = index % 4 < 2 ? radius : radius * 0.76;
      const at = angle + ((TAU * index) / (teeth * 4));
      const point = [x + (Math.cos(at) * reach), y + (Math.sin(at) * reach)];
      if (index) ctx.lineTo(...point); else ctx.moveTo(...point);
    }
    ctx.closePath();
    outlined(ctx, metal(ctx, name, x, y - radius, x, y + radius), 2.4);
    ctx.fillStyle = INK;
    circle(ctx, x, y, radius * 0.26);
    ctx.fill();
  }
  // Clé de remontage : deux anneaux sur une tige ; `turn` l’amincit comme si elle tournait.
  function windKey(ctx, x, y, size, turn) {
    const wide = size * (0.45 + (0.55 * Math.abs(turn)));
    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.ellipse(x, y + (side * wide * 0.62), size * 0.52, wide * 0.52, 0, 0, TAU);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.strokeStyle = '#ffd766';
      ctx.lineWidth = 3.8;
      ctx.stroke();
    });
  }

  function drawFootman(ctx, { swing, act, turn }) {
    rod(ctx, '#e0a94a', 4, [-13, 0], [-25, 0]);
    windKey(ctx, -31, 0, 15, turn);
    rod(ctx, '#3b4a5e', 7, [-6, 16], [-6 + (swing * 11), 42]);
    rod(ctx, '#64748b', 7, [7, 16], [7 - (swing * 11), 42]);
    shape(ctx, 'velvet', [[-15, -14], [15, -14], [18, 20], [-17, 20]]);
    rod(ctx, '#ffd766', 3, [-11, -10], [12, 15]);
    ball(ctx, 'copper', 2, -21, 11);
    eye(ctx, 8, -21, 2.8);
    plate(ctx, 'steel', -10, -49, 23, 21);
    plate(ctx, 'brass', -13, -30, 31, 5, 2.4);
    rod(ctx, '#fb7185', 4, [-6, -50], [-13, -46 + (swing * 3)]);
    rod(ctx, '#cbd5e1', 3.6, [2 + (act * 6), 6], [44 + (act * 5), -10 - (act * 4)]);
    ball(ctx, 'brass', 12 + (act * 6), 2, 5, 2.6);
  }

  function drawWinder(ctx, { swing, act, turn }) {
    ctx.save();
    ctx.translate(swing * 1.5, 0);
    shape(ctx, 'brass', [[-10, -10], [10, -10], [27, 38], [-27, 38]]);
    shape(ctx, 'velvet', [[-16, 8], [16, 8], [21, 22], [-21, 22]], 2.4);
    [-15, 0, 15].forEach(x => cog(ctx, 'steel', x, 40, 8, 6, turn * 2));
    ball(ctx, 'copper', 0, -17, 11);
    eye(ctx, 5, -18, 2.8);
    // La clé géante portée à bout de bras fait toute la silhouette.
    ctx.translate(0, -39);
    ctx.rotate(act * 0.45);
    rod(ctx, '#ffd766', 5, [0, 4], [0, 14]);
    [-1, 1].forEach(side => {
      circle(ctx, side * 17, 0, 11);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 9.5;
      ctx.stroke();
      ctx.strokeStyle = '#ffd766';
      ctx.lineWidth = 5;
      ctx.stroke();
    });
    ball(ctx, 'copper', 0, 0, 6, 2.6);
    ctx.restore();
    [-1, 1].forEach(side => rod(ctx, '#c8691c', 5, [side * 10, -8], [side * 21, -18], [side * 15, -33]));
  }

  function drawColossus(ctx, { swing, act }) {
    plate(ctx, 'steel', -25, -46, 11, 26);
    plate(ctx, 'steel', -10, -50, 11, 26);
    plate(ctx, 'brass', -27, -49, 15, 6, 2.4);
    plate(ctx, 'brass', -12, -53, 15, 6, 2.4);
    rod(ctx, '#3b4a5e', 13, [-14, 26], [-15 + (swing * 6), 43]);
    rod(ctx, '#52647a', 13, [14, 26], [15 - (swing * 6), 43]);
    rod(ctx, '#8a4312', 12, [-28, -4], [-41, 16 + (swing * 4)]);
    ball(ctx, 'steel', -41, 20 + (swing * 4), 9);
    ball(ctx, 'copper', 0, 2, 32);
    ball(ctx, 'fire', 7, 8, 14);
    rod(ctx, '#1c0d08', 1.5, [1, -3], [1, 19]);
    rod(ctx, '#1c0d08', 1.5, [12, -3], [12, 19]);
    ball(ctx, 'brass', 15, -25, 10);
    eye(ctx, 20, -25, 3.4);
    rod(ctx, '#cf701d', 12, [26, -6], [41 + (act * 3), 14 - (act * 26)]);
    ball(ctx, 'steel', 41 + (act * 3), 18 - (act * 28), 10);
  }

  function drawPavise(ctx, { swing, act }) {
    rod(ctx, '#3b4a5e', 7, [-16, 18], [-16 + (swing * 10), 42]);
    rod(ctx, '#64748b', 7, [-6, 18], [-6 - (swing * 10), 42]);
    shape(ctx, 'steel', [[-27, -14], [2, -14], [2, 20], [-24, 20]]);
    ball(ctx, 'copper', -12, -24, 11);
    shape(ctx, 'brass', [[-24, -29], [-12, -42], [2, -29]], 2.6);
    eye(ctx, -5, -23, 2.6);
    const push = act * 6;
    ctx.beginPath();
    ctx.moveTo(6 + push, -47);
    ctx.quadraticCurveTo(36 + push, -34, 36 + push, 0);
    ctx.quadraticCurveTo(36 + push, 34, 6 + push, 45);
    ctx.quadraticCurveTo(19 + push, 0, 6 + push, -47);
    outlined(ctx, metal(ctx, 'brass', 6, -40, 36, 40), 4);
    ctx.beginPath();
    ctx.moveTo(23 + push, -28);
    ctx.quadraticCurveTo(29 + push, 0, 23 + push, 28);
    ctx.strokeStyle = '#96163f';
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  function drawOrnithopter(ctx, { act, flap }) {
    const wing = (dx, lift, name) => {
      shape(ctx, name, [[-8 + dx, 0], [12 + dx, 0], [6 + dx, -20 * lift], [-6 + dx, -44 * lift], [-20 + dx, -36 * lift], [-24 + dx, -14 * lift]]);
      rod(ctx, '#ffd766', 1.6, [2 + dx, -1], [-6 + dx, -42 * lift]);
    };
    wing(9, flap * 0.86, 'steel');
    shape(ctx, 'velvet', [[-24, 2], [-46, -13], [-42, 6], [-46, 18], [-24, 10]]);
    if (act < 0.5) {
      ball(ctx, 'steel', 2, 21, 8);
      rod(ctx, '#fb923c', 2, [-6, 21], [10, 21]);
    }
    ctx.beginPath();
    ctx.ellipse(2, 6, 30, 11, 0, 0, TAU);
    outlined(ctx, metal(ctx, 'copper', 0, -6, 0, 18));
    ball(ctx, 'brass', 26, 4, 9);
    eye(ctx, 29, 2, 2.8);
    wing(-2, flap, 'velvet');
    ctx.fillStyle = 'rgba(255, 242, 184, 0.55)';
    ctx.beginPath();
    ctx.ellipse(39, 4, 3, 17, 0, 0, TAU);
    ctx.fill();
  }

  function drawRod(ctx, { swing, act, flap }) {
    rod(ctx, '#52647a', 6, [-6, 16], [-21 + (swing * 5), 42]);
    rod(ctx, '#64748b', 6, [6, 16], [21 - (swing * 5), 42]);
    rod(ctx, '#3b4a5e', 6, [0, 16], [swing * -4, 43]);
    plate(ctx, 'copper', -13, 4, 26, 16);
    eye(ctx, 6, 12, 2.8);
    rod(ctx, '#94a3b8', 7, [0, 4], [0, -32]);
    [[-2, 17], [-13, 14], [-23, 11]].forEach(([y, half]) => {
      ctx.beginPath();
      ctx.ellipse(0, y, half, 4.4, 0, 0, TAU);
      outlined(ctx, metal(ctx, 'brass', 0, y - 5, 0, y + 5), 2.8);
    });
    ball(ctx, 'steel', 0, -39, 9);
    ctx.fillStyle = '#f5f3ff';
    circle(ctx, 0, -40, 5);
    ctx.fill();
    // Les étincelles sautent d’une image à l’autre.
    [-1, 1].forEach(side => {
      const jag = flap * 5 * side;
      rod(ctx, '#ddd6fe', 2, [side * 8, -41], [side * 17, -46 + jag], [side * 22, -36 - jag], [side * (32 + (act * 6)), -42 + jag]);
    });
  }

  function drawScrapper(ctx, { swing, act, turn }) {
    [[-20, -34], [-8, -16], [8, 16], [20, 34]].forEach(([hip, foot], index) => {
      const lift = (index % 2 ? swing : -swing) * 5;
      rod(ctx, index % 2 ? '#64748b' : '#3b4a5e', 5, [hip, 16], [(hip + foot) / 2 + (Math.sign(foot) * 6), 14 + lift], [foot + lift, 42]);
    });
    cog(ctx, 'brass', -17, -9, 13, 8, turn);
    cog(ctx, 'copper', -2, -6, 10, 7, -turn);
    cog(ctx, 'steel', -27, -2, 8, 6, turn);
    shape(ctx, 'steel', [[-36, -4], [16, -4], [22, 20], [-29, 20]]);
    rod(ctx, '#2dd4bf', 3, [-28, 8], [10, 8]);
    ball(ctx, 'copper', 21, 8, 11);
    eye(ctx, 26, 6, 3);
    // La grue et sa pince.
    const drop = act * 16;
    rod(ctx, '#e0a94a', 5, [6, -4], [14, -40], [37, -34 + drop]);
    [-1, 1].forEach(side => rod(ctx, '#cbd5e1', 3.6, [37, -32 + drop], [37 + (side * 9), -25 + drop], [37 + (side * (6 - (act * 3))), -15 + drop]));
  }

  function drawGyro(ctx, { swing, turn }) {
    rod(ctx, '#e0457a', 6, [-10, -20], [-28, -27 + (swing * 4)], [-44, -20 - (swing * 5)]);
    circle(ctx, 0, 8, 31);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 17;
    ctx.stroke();
    ctx.strokeStyle = '#52647a';
    ctx.lineWidth = 10.5;
    ctx.stroke();
    ctx.setLineDash([6, 6.2]);
    ctx.lineDashOffset = -turn * 12.2;
    ctx.strokeStyle = '#bccad9';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    circle(ctx, 0, 8, 24.5);
    ctx.strokeStyle = '#ffd766';
    ctx.lineWidth = 3;
    ctx.stroke();
    ball(ctx, 'copper', 0, 8, 17);
    ball(ctx, 'steel', 1, -19, 10.5);
    ctx.beginPath();
    ctx.ellipse(6, -20, 7, 4.4, 0, 0, TAU);
    outlined(ctx, '#7dd3fc', 2.4);
    eye(ctx, 5, 8, 4);
  }

  const sheets = new Map();
  function sheetOf(id) {
    if (sheets.has(id)) return sheets.get(id);
    const canvas = document.createElement('canvas');
    canvas.width = CELL * 8;
    canvas.height = CELL * 4;
    const ctx = canvas.getContext('2d');
    for (let row = 0; row < 4; row++) {
      for (let frame = 0; frame < 8; frame++) {
        const t = frame / 8;
        const wreck = row === 2 ? frame / 7 : 0;
        const pose = {
          swing: row === 0 ? Math.sin(TAU * t) : 0, act: row === 1 ? Math.sin((Math.PI * frame) / 7) : 0,
          turn: Math.cos(TAU * t), flap: row === 2 ? 0.3 : 0.62 + (0.38 * Math.cos(TAU * t * 2))
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(frame * CELL, row * CELL, CELL, CELL);
        ctx.clip();
        ctx.translate((frame + 0.5) * CELL, (row + 0.5) * CELL);
        ctx.scale((CELL / 100) * 0.9, (CELL / 100) * 0.9);
        ctx.save();
        // La chute : l’automate bascule et s’affaisse, ses rouages partent.
        ctx.translate(wreck * 4, wreck * 20);
        ctx.rotate(wreck * 0.9);
        ctx.scale(1, 1 - (wreck * 0.4));
        BRASS_PACK.enemies[id].draw(ctx, pose);
        ctx.restore();
        if (row === 2) {
          for (let bit = 0; bit < 5; bit++) {
            const angle = -2.7 + (bit * 0.6);
            cog(ctx, bit % 2 ? 'brass' : 'copper', Math.cos(angle) * 40 * wreck, (Math.sin(angle) * 36 * wreck) + (30 * wreck * wreck), 6, 6, wreck * 5 + bit);
          }
        } else if (row === 3) {
          ctx.strokeStyle = '#fff7ed';
          ctx.lineWidth = 3.4;
          for (let ray = 0; ray < 9; ray++) {
            const angle = (TAU * ray) / 9;
            const reach = 26 + (frame * 3);
            line(ctx, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach }, { x: Math.cos(angle) * (reach + 9), y: Math.sin(angle) * (reach + 9) });
          }
        }
        ctx.restore();
      }
    }
    canvas.complete = true;
    sheets.set(id, canvas);
    return canvas;
  }

  function paintUnits(engine) {
    new Set([...engine.enemies.map(enemy => enemy.type), ...engine.dlcRun.ghosts.map(ghost => ghost.type)]).forEach(id => {
      if (BRASS_PACK.enemies[id]) engine.enemySpriteImages[id] = sheetOf(id);
    });
  }

  // --- Dessin du décor --------------------------------------------------------------

  let puffSprite = null;
  function drawPuff(engine, x, y, radius, alpha) {
    if (!puffSprite) {
      puffSprite = document.createElement('canvas');
      puffSprite.width = puffSprite.height = 64;
      const ctx = puffSprite.getContext('2d');
      const cloud = ctx.createRadialGradient(28, 26, 3, 32, 32, 31);
      cloud.addColorStop(0, '#ffffff');
      cloud.addColorStop(0.45, 'rgba(255, 237, 213, 0.75)');
      cloud.addColorStop(1, 'rgba(254, 215, 170, 0)');
      ctx.fillStyle = cloud;
      ctx.fillRect(0, 0, 64, 64);
    }
    const { ctx } = engine;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.drawImage(puffSprite, x - radius, y - radius, radius * 2, radius * 2);
    ctx.globalAlpha = 1;
  }

  const gaugeColor = pressure => (pressure >= 1 ? '#f43f5e' : (pressure >= 0.65 ? '#fb923c' : '#facc15'));

  function drawBoilers(engine, run, map) {
    const { ctx } = engine;
    map.boilers.forEach((boiler, index) => {
      const { pressure, hot, broken } = run.boilers[index];
      const { x, y, from, to } = boiler;
      const inX = from.x === to.x ? from.x : x;
      const inY = from.x === to.x ? y : from.y;
      // Le tuyau qui rejoint la route, et le couloir que la vapeur balaiera.
      if (engine.waveActive && broken <= 0 && pressure >= map.minimum) {
        ctx.save();
        ctx.globalAlpha = 0.1 + (0.16 * pressure);
        ctx.strokeStyle = gaugeColor(pressure);
        ctx.lineWidth = map.width * 2;
        ctx.lineCap = 'butt';
        line(ctx, from, to);
        ctx.restore();
      }
      ctx.lineCap = 'round';
      [[INK, 17], ['#8a4312', 12], ['#f0a45a', 4]].forEach(([color, width]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        line(ctx, { x, y }, { x: inX + ((x - inX) * 0.3), y: inY + ((y - inY) * 0.3) });
      });
      if (hot > 0) {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 3;
        ctx.setLineDash([12, 7]);
        circle(ctx, x, y, map.burst.radius);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
      }
      drawBoiler(engine, run, map, index);
    });
  }

  function drawBoiler(engine, run, map, index) {
    const { ctx } = engine;
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock;
    const { x, y } = map.boilers[index];
    const { pressure, hot, broken } = run.boilers[index];
    const shake = hot > 0 ? Math.sin(time * 46) * 1.6 : 0;
    ctx.save();
    ctx.translate(x + shake, y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(4, 22, 32, 12, 0, 0, TAU);
    ctx.fill();
    cog(ctx, 'steel', 0, 0, 34, 12, broken > 0 ? 0 : time * (0.2 + (pressure * 1.2)));
    ball(ctx, broken > 0 ? 'steel' : 'copper', 0, 0, 25);
    // Le cadran : l’aiguille va de gauche à droite, la zone rouge est au bout.
    ctx.fillStyle = '#fff7e0';
    circle(ctx, 0, 0, 16);
    ctx.fill();
    [[0, 0.65, '#ca8a04'], [0.65, 0.92, '#ea580c'], [0.92, 1, '#e11d48']].forEach(([start, end, color]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      circle(ctx, 0, 0, 12.5, Math.PI * (0.85 + (start * 1.3)), Math.PI * (0.85 + (end * 1.3)));
      ctx.stroke();
    });
    const needle = Math.PI * (0.85 + (pressure * 1.3));
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    line(ctx, { x: 0, y: 0 }, { x: Math.cos(needle) * 13, y: Math.sin(needle) * 13 });
    ctx.restore();
    ctx.lineWidth = 6;
    ctx.strokeStyle = 'rgba(28, 13, 8, 0.8)';
    circle(ctx, x, y, 42);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.strokeStyle = broken > 0 ? '#94a3b8' : gaugeColor(pressure);
    const filled = broken > 0 ? 1 - (broken / map.burst.repair) : (hot > 0 ? hot / map.grace : pressure);
    circle(ctx, x, y, 42, -Math.PI / 2, (-Math.PI / 2) + (TAU * filled));
    ctx.stroke();
    if (pressure > 0.5 || broken > 0) {
      for (let puff = 0; puff < 3; puff++) {
        const rise = ((time * 0.7) + (puff / 3)) % 1;
        drawPuff(engine, x - 20 + (puff * 5), y - 24 - (rise * 34), 9 + (rise * 12), (1 - rise) * (broken > 0 ? 0.45 : pressure * 0.75));
      }
    }
  }

  function drawJets(engine, run, map) {
    const { ctx } = engine;
    run.jets.forEach(jet => {
      const { from, to } = map.boilers[jet.index];
      const age = 1 - (jet.life / jet.total);
      const reach = engine.prefersReducedMotion ? 1 : Math.min(1, age * 3.2);
      const power = 0.55 + (jet.pressure * 0.45);
      if (age < 0.4) {
        ctx.lineCap = 'round';
        [['rgba(251, 146, 60, 0.55)', map.width * 1.5], ['rgba(255, 247, 237, 0.85)', map.width * 0.7]].forEach(([color, width]) => {
          ctx.globalAlpha = 1 - (age / 0.4);
          ctx.strokeStyle = color;
          ctx.lineWidth = width * power;
          line(ctx, from, { x: from.x + ((to.x - from.x) * reach), y: from.y + ((to.y - from.y) * reach) });
        });
        ctx.globalAlpha = 1;
      }
      for (let puff = 0; puff < 16; puff++) {
        const t = (puff + 0.5) / 16;
        if (t > reach) break;
        const side = Math.sin(puff * 2.4) * map.width * 0.55;
        const across = from.x === to.x ? { x: side, y: 0 } : { x: 0, y: side };
        drawPuff(engine, from.x + ((to.x - from.x) * t) + across.x, from.y + ((to.y - from.y) * t) + across.y - (age * 14), (26 + (t * 26) + (age * 22)) * power, (1 - age) * 0.8);
      }
    });
  }

  // Une passerelle : ombre portée, deux rails de laiton, des planches.
  function drawWalk(ctx, points, braced, shadow = true) {
    const trace = (color, width, dash, dx = 0, dy = 0) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash || []);
      ctx.beginPath();
      points.forEach((point, index) => (index ? ctx.lineTo(point.x + dx, point.y + dy) : ctx.moveTo(point.x + dx, point.y + dy)));
      ctx.stroke();
      ctx.setLineDash([]);
    };
    ctx.lineJoin = 'round';
    ctx.lineCap = 'butt';
    if (shadow) trace('rgba(10, 3, 2, 0.5)', 52, null, 9, 17);
    trace(INK, 56);
    trace(braced ? '#a5b4c6' : '#e8ab35', 51);
    trace(INK, 43);
    trace('#8d5730', 40);
    trace('#5f351a', 40, [2.5, 9]);
  }

  function drawDeck(engine, run, map) {
    const { ctx } = engine;
    map.belvederes.forEach(({ x, y }) => {
      ctx.fillStyle = 'rgba(10, 3, 2, 0.5)';
      circle(ctx, x + 6, y + 11, map.platform + 2);
      ctx.fill();
      cog(ctx, 'brass', x, y, map.platform + 7, 18, 0);
      circle(ctx, x, y, map.platform - 5);
      ctx.fillStyle = '#4a2233';
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.stroke();
      circle(ctx, x, y, map.platform - 13);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    map.gangways.forEach((gangway, index) => {
      const { broken } = run.gangways[index];
      if (broken <= 0) drawWalk(ctx, gangway.points, run.braced > 0);
      else {
        // Le milieu manque : deux moignons, et la travée qui se recompose.
        const middle = spanOf(gangway)[1];
        const cut = (from, to) => ({ x: from.x + ((to.x - from.x) * 0.25), y: from.y + ((to.y - from.y) * 0.25) });
        drawWalk(ctx, [...gangway.points.slice(0, SPAN[0] + 1), cut(gangway.points[SPAN[0]], middle)], false);
        drawWalk(ctx, [cut(gangway.points[SPAN[1]], middle), ...gangway.points.slice(SPAN[1])], false);
        ctx.setLineDash([10, 12]);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.lineWidth = 3;
        const [first, , last] = spanOf(gangway);
        [-22, 22].forEach(side => line(ctx, { x: first.x, y: middle.y + side }, { x: last.x, y: middle.y + side }));
        ctx.setLineDash([]);
      }
      // La rampe qui redescend sur le pont.
      const end = gangway.points[gangway.points.length - 1];
      const before = gangway.points[gangway.points.length - 2];
      const angle = Math.atan2(end.y - before.y, end.x - before.x);
      ctx.save();
      ctx.translate(end.x, end.y);
      ctx.rotate(angle);
      shape(ctx, 'brass', [[-4, -27], [15, -21], [15, 21], [-4, 27]], 3);
      ctx.restore();
    });
    run.debris.forEach(piece => {
      const fall = engine.prefersReducedMotion ? 0.6 : 1 - (piece.life / piece.total);
      ctx.save();
      ctx.globalAlpha = Math.min(1, piece.life * 2);
      ctx.translate(piece.x + (Math.cos(piece.angle) * 30 * fall), piece.y + (fall * fall * 46));
      ctx.rotate(piece.angle + (fall * 4));
      ctx.fillStyle = '#8d5730';
      ctx.fillRect(-15, -4, 30, 8);
      ctx.restore();
    });
  }

  // La travée passe au-dessus de la route : elle recouvre ceux d’en bas, puis on repeint ceux d’en haut.
  function drawSpansAbove(engine, run, map) {
    const { ctx } = engine;
    map.gangways.forEach((gangway, index) => {
      if (run.gangways[index].broken > 0) return;
      const [first, middle, last] = spanOf(gangway);
      const near = engine.enemies.filter(enemy => !enemy.dead && Math.abs(enemy.x - middle.x) < 190 && Math.abs(enemy.y - middle.y) < 75);
      if (!near.some(enemy => !enemy.isBoss && !engine.isEnemyFlying(enemy) && !isHigh(map, enemy))) return;
      drawWalk(ctx, [first, middle, last], run.braced > 0, false);
      near.filter(enemy => enemy.isBoss || engine.isEnemyFlying(enemy) || isHigh(map, enemy)).forEach(enemy => engine.drawEnemy(enemy));
    });
  }

  function drawWrecks(engine, run) {
    const { ctx } = engine;
    run.wrecks.forEach(({ x, y, life, seed }) => {
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, life / 2);
      ctx.translate(x, y + 6);
      ctx.scale(0.55, 0.55);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 24, 9, 0, 0, TAU);
      ctx.fill();
      ctx.rotate(((seed % 5) - 2) * 0.25);
      plate(ctx, 'steel', -18, -3, 22, 9);
      cog(ctx, 'brass', 9, -2, 11, 7, seed);
      cog(ctx, 'copper', -5, -8, 8, 6, seed * 2);
      ctx.restore();
    });
    ctx.globalAlpha = 1;
  }

  function drawWires(engine, run) {
    const { ctx } = engine;
    const phase = engine.prefersReducedMotion ? 0 : Math.floor(engine.animationClock * 14);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    run.wires.forEach(({ from, to }) => {
      const length = distance(from, to);
      const nx = -(to.y - from.y) / length;
      const ny = (to.x - from.x) / length;
      const count = Math.max(3, Math.round(length / 20));
      ctx.beginPath();
      ctx.moveTo(from.x, from.y - 14);
      for (let index = 1; index < count; index++) {
        const t = index / count;
        const jag = Math.sin((index * 5.3) + (phase * 2.1)) * 7;
        ctx.lineTo(from.x + ((to.x - from.x) * t) + (nx * jag), from.y - 14 + ((to.y - from.y) * t) + (ny * jag));
      }
      ctx.lineTo(to.x, to.y - 14);
      [['rgba(217, 119, 6, 0.5)', 8], ['#ffedd5', 2]].forEach(([color, width]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      });
    });
  }

  function drawRings(engine, run) {
    const { ctx } = engine;
    run.rings.forEach(({ x, y, radius, color, life, total }) => {
      const spread = engine.prefersReducedMotion ? 1 : 1 - (life / total);
      ctx.strokeStyle = color;
      ctx.globalAlpha = life / total;
      ctx.lineWidth = 5;
      circle(ctx, x, y, Math.max(1, radius * spread));
      ctx.stroke();
      if (color !== STEAM) return;
      for (let puff = 0; puff < 12; puff++) {
        const angle = (TAU * puff) / 12;
        drawPuff(engine, x + (Math.cos(angle) * radius * spread * 0.85), y + (Math.sin(angle) * radius * spread * 0.85), 18 + (radius * 0.16), (life / total) * 0.75);
      }
    });
    ctx.globalAlpha = 1;
  }

  // Ce que le joueur doit lire sur une unité : pavois, champ du mât, chauffe du colosse, clé remontée, pression.
  function drawUnitMarks(engine, run) {
    const { ctx } = engine;
    engine.enemies.forEach(enemy => {
      if (enemy.dead) return;
      const { x, y } = enemy;
      const reach = engine.getReadableWorldSize(enemy.radius + 11, 15);
      if (enemy.type === PAVISE && !(enemy.stunTimer > 0)) {
        const { arc } = BRASS_PACK.enemies[PAVISE];
        const facing = Number(enemy.facingAngle) || 0;
        [[INK, 6.5], [BRASS, 3.5]].forEach(([color, width]) => {
          ctx.strokeStyle = color;
          ctx.lineWidth = width;
          circle(ctx, x, y, reach, facing - arc, facing + arc);
          ctx.stroke();
        });
      } else if (enemy.type === ROD) {
        ctx.strokeStyle = 'rgba(196, 181, 253, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 9]);
        circle(ctx, x, y, BRASS_PACK.enemies[ROD].attract);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (enemy.type === COLOSSUS && enemy.dlcHeat > 0) {
        ctx.strokeStyle = enemy.dlcHeat > 20 ? '#f43f5e' : '#fb923c';
        ctx.lineWidth = 4;
        circle(ctx, x, y, reach + 4, -Math.PI / 2, (-Math.PI / 2) + (TAU * enemy.dlcHeat / BRASS_PACK.enemies[COLOSSUS].heat.hits));
        ctx.stroke();
      }
      if (enemy.dlcHaste > 0) {
        const back = Math.cos(enemy.facingAngle || 0) < 0 ? 1 : -1;
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = 2.5;
        [-7, 1, 9].forEach((dy, index) => line(ctx, { x: x + (back * reach), y: y + dy }, { x: x + (back * (reach + 10 + ((index % 2) * 5))), y: y + dy }));
      }
      if (run.pressurized && run.pressurized.marks.has(enemy)) {
        ctx.fillStyle = 'rgba(251, 146, 60, 0.18)';
        circle(ctx, x, y, reach * (1.15 - (0.35 * run.pressurized.left / BRASS_PACK.heroes.vivienne.ultimate.seconds)));
        ctx.fill();
      }
    });
  }

  function drawClaws(engine, run) {
    const { ctx } = engine;
    run.claws.forEach(({ enemy, left, total }) => {
      const t = 1 - (left / total);
      const size = engine.getReadableWorldSize(enemy.radius + 12, 18);
      const y = enemy.y - (Math.min(1, t * 4) * 4);
      const open = Math.max(0, 1 - (t * 4)) * 12;
      rod(ctx, '#e0a94a', 5, [enemy.x, y - 420], [enemy.x, y - size - 8]);
      cog(ctx, 'brass', enemy.x, y - size - 4, 11, 8, t * 6);
      [-1, 1].forEach(side => rod(ctx, '#cbd5e1', 4.5, [enemy.x, y - size], [enemy.x + (side * (size + open)), y - (size * 0.4)], [enemy.x + (side * ((size * 0.5) + open)), y + (size * 0.5)]));
    });
  }

  // Escarbilles de la Fonderie, bouffées de brume au Pont.
  function drawEmbers(engine, map) {
    if (engine.prefersReducedMotion) return;
    const { ctx } = engine;
    for (let index = 0; index < 16; index++) {
      const x = 90 + ((index * 197) % 1020);
      const rise = ((engine.animationClock * (16 + ((index % 5) * 6))) + (index * 103)) % 860;
      if (map.kind === 'boilers') {
        ctx.globalAlpha = 0.35 + ((index % 3) * 0.15);
        ctx.fillStyle = index % 2 ? '#fdba74' : '#f97316';
        circle(ctx, x + (Math.sin(engine.animationClock + index) * 14), 830 - rise, 1.6 + (index % 3) * 0.6);
        ctx.fill();
      } else if (index < 7) drawPuff(engine, ((rise * 1.7) + (index * 160)) % 1400 - 100, (index % 2 ? 90 : 690) + (Math.sin(index * 2) * 30), 58, 0.16);
    }
    ctx.globalAlpha = 1;
  }

  function drawLabels(engine, run, map) {
    if (map.kind === 'boilers') {
      map.boilers.forEach(({ x, y, side }, index) => {
        const { pressure, hot, broken } = run.boilers[index];
        const text = broken > 0 ? `EN PANNE ${Math.ceil(broken)} s` : (hot > 0 ? `SURCHAUFFE ${hot.toFixed(1)} s` : `PRESSION ${Math.round(pressure * 100)} %`);
        // Au nord, l’étiquette passe dessous : le bandeau d’objectif couvre le haut de l’écran.
        label(engine, text, x, y + (engine.getReadableWorldSize(55, 34) * (side === 'nord' ? 1 : -1)), broken > 0 ? '#cbd5e1' : (hot > 0 ? '#fecdd3' : '#fde68a'), 11);
      });
      return;
    }
    map.gangways.forEach((gangway, index) => {
      const { load, broken } = run.gangways[index];
      const { x, y } = spanOf(gangway)[1];
      const above = gangway.side === 'nord' ? 44 : -44;
      const text = broken > 0 ? `EN RÉPARATION ${Math.ceil(broken)} s` : (run.braced > 0 ? 'RENFORCÉE' : `CHARGE ${load} / ${map.capacity}`);
      label(engine, text, x, y + above, broken > 0 ? '#cbd5e1' : (run.braced > 0 ? RED : (load > map.capacity * 0.6 ? '#fdba74' : PALE)), 11);
    });
  }

  core.register(BRASS_PACK);
  Object.keys(BRASS_PACK.enemies).forEach(id => { ENEMY_SPRITE_DATA[id].rows = 4; });
})(typeof window !== 'undefined' ? window : globalThis);
