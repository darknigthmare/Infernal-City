// DLC-01 jouable : Cathédrale Astrale & Nécropole Solaire (GAME_BIBLE §17.1).
// Contenu et mécaniques propres au pack ; tout le commun vit dans dlc-campaign-core.v1.js.
(function installDlcAstral(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function' || root.INFERNAL_CITY_DLC_ASTRAL) return;
  const {
    TAU, CENTER, PALE, RED, wave, distance, waveScale, mapOf, active,
    strike, beam, nearestRoad, pointOnRoad, circle, line, label, glow, once, drawWeaponSprite
  } = core.kit;
  const GOLD = '#fbbf24';
  const SKY = '#38bdf8';
  const GREEN = '#6ee7b7';

  // --- Contenu ------------------------------------------------------------

  const CHERUB = 'astral_cherub_automaton';
  const CENSER = 'astral_censer_bearer';
  const GOLEM = 'astral_alabaster_golem';
  const PENDULUM = 'astral_siege_pendulum';
  const PENITENT = 'astral_glass_penitent';
  const COURIER = 'astral_hour_courier';
  const CANDLE = 'astral_candle_bearer';
  const GARGOYLE = 'astral_gilded_gargoyle';

  const ASTRAL = {
    id: 'dlc_astral_cathedral',
    trait: 'astral',
    campaign: {
      id: 'astral_cathedral',
      name: 'Cathédrale Astrale',
      ofName: 'de la Cathédrale Astrale',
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
        active: { kind: 'sweep', cast: castSweep, cooldownMs: 11000, damage: 230, width: 46, seconds: 1.2 },
        ultimate: { kind: 'lances', cast: castLances, seconds: 4, count: 16, interval: 0.2, delay: 0.5, radius: 66, damage: 210 }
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
        active: { kind: 'timezone', cast: castTimezone, cooldownMs: 13000, radius: 165, seconds: 7, slow: 0.45 },
        ultimate: { kind: 'chimes', cast: (engine, run, effect) => { run.chimes = { left: effect.count, timer: 0 }; }, count: 12, interval: 0.5, radius: 370 }
      }
    },
    towers: {
      solar_organ: {
        icon: '☀️', damage: 42, fireRate: 200, range: 320, hp: 420, kind: 'beam', fire: fireBeam, spriteSize: 60, spriteScale: 1.5,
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
        icon: '🕰️', damage: 85, fireRate: 2400, range: 230, hp: 480, kind: 'chrono', fire: firePulse, spriteSize: 60, spriteScale: 1.5,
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
      fire: fireRay, pierce: 0.55, width: 16, nova: { every: 3, radius: 95, ratio: 0.9 }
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
      },
      [PENITENT]: {
        name: 'Pénitent de Vitrail', base: 'brute', role: 'shatter', color: '#fda4af', spriteSize: 52, spriteScale: 1.5,
        stats: { hp: 470, speed: 44, damage: 22, reward: 15, radius: 23 }, traits: ['ground', 'heavy'],
        onDeath(engine, run, enemy) {
          [-1, 1].forEach(side => engine.spawnEnemy('swarmer', enemy.routeIndex, {
            x: enemy.x + (side * 16), y: enemy.y + (side * 10), waypointIndex: enemy.waypointIndex, countForWave: false
          }));
        },
        art: { from: 'bulwark', tint: '#fef3c7', strength: 0.36, accessory: drawGlassHalo },
        hint: 'Abattu, il se brise en deux éclats qui courent encore.'
      },
      [COURIER]: {
        name: 'Coureur des Heures', base: 'runner', role: 'dash', color: '#fde047', spriteSize: 40, spriteScale: 1.5,
        stats: { hp: 95, speed: 100, damage: 8, reward: 5, radius: 14 }, traits: ['ground', 'fast'],
        // Une seconde sur quatre, il court une heure d’avance.
        update: (engine, run, enemy) => (dashing(run, enemy) ? 2.2 : 0.9),
        art: { from: 'runner', tint: '#f59e0b', strength: 0.42, accessory: drawClockwork },
        hint: 'Bondit une seconde sur quatre. Visez entre deux bonds.'
      },
      [CANDLE]: {
        name: 'Porte-Cierge', base: 'brute', role: 'aegis', color: '#bae6fd', spriteSize: 46, spriteScale: 2.3,
        stats: { hp: 300, speed: 50, damage: 14, reward: 15, radius: 18 },
        cast: { first: 2.5, cooldown: 7.5, windup: 1.6, radius: 130, shield: 0.18, label: 'CIERGE', ring: '#0284c7' },
        traits: ['ground', 'support'],
        art: { like: 'enemies/astral_censer_bearer', tint: '#1d4ed8', strength: 0.4, accessory: drawCandle },
        hint: 'Sa flamme couvre ses voisins d’une égide ; un étourdissement la souffle.'
      },
      [GARGOYLE]: {
        name: 'Gargouille Dorée', base: 'flying', role: 'stone', color: '#fbbf24', spriteSize: 50, spriteScale: 1.6,
        stats: { hp: 185, speed: 84, damage: 14, reward: 11, radius: 18 }, traits: ['flying'], stone: { seconds: 2, armor: 0.6 },
        update(engine, run, enemy, dt) {
          enemy.dlcStone = Math.max(0, (Number(enemy.dlcStone) || 0) - dt);
          return enemy.dlcStone > 0 ? 0 : 1;
        },
        onHit(engine, run, enemy, amount, data) {
          if (enemy.dlcStone === undefined || enemy.dlcStoned) return enemy.dlcStone > 0 ? amount * (1 - data.stone.armor) : amount;
          if (enemy.hp - amount > enemy.maxHp / 2) return amount;
          Object.assign(enemy, { dlcStoned: true, dlcStone: data.stone.seconds });
          return amount;
        },
        art: { from: 'flying', tint: '#d97706', strength: 0.42, accessory: drawStone },
        hint: 'Blessée, elle se change en statue deux secondes. Tirez ailleurs en attendant.'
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
          { kind: 'circle', label: 'RÉSONANCE', cooldown: 6.5, windup: 1.7, radius: 175, damage: 18, disable: 1.8 },
          { kind: 'towers', label: 'FISSURE', cast: crackMirror, cooldown: 7, windup: 1.6, count: 3, radius: 66, damage: 40, disable: 0, crackSeconds: 9 },
          { kind: 'towers', label: 'GLAS', cooldown: 7.5, windup: 1.5, count: 3, stagger: 0.7, radius: 84, damage: 44, disable: 1.4, summon: [CHERUB, 4] }
        ]
      },
      archon_aurelien: {
        color: '#f59e0b', title: 'Archonte de la Nécropole Solaire', size: 132, spriteScale: 1.7, route: 3,
        stats: { hp: 24000, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Lames en ligne, éclipse, puis chute d’astrolabe : espacez vos tours.',
        patterns: [
          { type: 'aimed', count: 5, speed: 230, damage: 18, cooldownMs: 2100 },
          { type: 'ring', count: 12, speed: 230, damage: 20, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 260, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'lines', label: 'JUGEMENT', cooldown: 6.5, windup: 1.8, count: 2, width: 40, damage: 52, disable: 0.8 },
          { kind: 'eclipse', cast: announceEclipse, cooldown: 11, windup: 2, seconds: 6, range: 0.72, shield: 0.05, summon: [CHERUB, 3] },
          { kind: 'towers', label: 'EFFONDREMENT', cooldown: 7, windup: 1.7, count: 5, stagger: 0.35, radius: 88, damage: 50, disable: 1, citadel: 24 }
        ]
      }
    },
    waves: [
      wave(1, 'L’Heure Prime', 'Les cloches sonnent sans carillonneur. Ce qui monte du parvis a encore forme d’ange.', 90, 2, [
        ['swarmer', 18, 410, 0, [0, 2]], [CHERUB, 6, 1000, 3500, [1, 3]]
      ]),
      wave(2, 'Ailes de Laiton', 'Les chérubins tournent en essaim. Leur égide se referme si vous changez de cible.', 100, 2.3, [
        ['runner', 9, 760, 0, [1, 3]], [COURIER, 7, 900, 400, [3, 1]], [CHERUB, 14, 590, 2500, [0, 2]]
      ]),
      wave(3, 'Vapeurs d’Encens', 'Les porte-encensoirs prient en marchant. Faites taire la prière avant l’escorte.', 110, 2.6, [
        ['swarmer', 25, 310, 0, [2, 0]], [CENSER, 5, 2040, 2500, [2, 0]], [COURIER, 13, 510, 5000, [3, 1]]
      ]),
      wave(4, 'Statues en Marche', 'L’albâtre s’est levé. Brisez la carapace, puis gardez du feu pour la charge.', 125, 3, [
        [GOLEM, 5, 2620, 0, [1, 3]], [CHERUB, 9, 890, 2500, [0, 2]], [GARGOYLE, 5, 1500, 3000, [2, 0]], ['swarmer', 22, 320, 5000, [1, 3]]
      ]),
      wave(5, 'La Carillonneuse', 'Célestia joue pour elle seule. Quand elle fissure un miroir, vos rais s’éteignent.', 170, 3.2, [
        [CHERUB, 13, 550, 0, [1, 3]], [CENSER, 3, 2140, 2000, [0, 2]], ['runner', 16, 430, 4000, [2, 0]]
      ], 'celestia_bell'),
      wave(6, 'Sous les Rouages', 'La nef est ouverte. Le grand engrenage tourne : attendez la lentille, craignez le volet.', 135, 4.1, [
        [CHERUB, 20, 430, 0, [0, 1, 2, 3]], [PENDULUM, 3, 2700, 2500, [1, 3]], [CANDLE, 3, 2300, 4500, [0, 2]], ['swarmer', 18, 390, 4000, [0, 2]]
      ]),
      wave(7, 'Procession Blanche', 'Les golems ouvrent la marche, l’encens les relève. Séparez-les ou ils ne tomberont pas.', 145, 4.6, [
        [GOLEM, 7, 1760, 0, [0, 2]], [CENSER, 4, 2700, 1500, [0, 2]], [CANDLE, 3, 3200, 2500, [2, 0]], [COURIER, 24, 330, 5000, [1, 3]]
      ]),
      wave(8, 'Le Balancier', 'Les penduliers s’arrêtent pour frapper. C’est à cet instant qu’ils sont vulnérables.', 155, 5.8, [
        [PENDULUM, 9, 1380, 0, [1, 3, 0]], [CHERUB, 16, 560, 2000, [0, 2]], [GARGOYLE, 8, 1100, 2500, [2, 0]], [PENITENT, 7, 1500, 4500, [2, 0]]
      ]),
      wave(9, 'Office des Ténèbres', 'Toute la nécropole répond à l’appel. L’Archonte compte nos tours avant d’entrer.', 170, 5.7, [
        [GOLEM, 7, 1890, 0, [0, 2, 1]], [PENITENT, 3, 3600, 1200, [1, 0]], [CENSER, 7, 1470, 1500, [2, 0]], [PENDULUM, 7, 1580, 3500, [3, 1]],
        [CHERUB, 28, 290, 6000, [1, 3]]
      ]),
      wave(10, 'Jugement de Midi', 'Aurélia-X rend la sentence elle-même. Elle a trois visages : tenez jusqu’au dernier.', 240, 5.4, [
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
    },
    // [planche, colonne, ligne, centre x, centre y, côté] en fractions de case.
    icons: {
      seraphine: ['heroes/seraphine', 0, 1, 0.56, 0.46, 0.42], beatrice: ['heroes/beatrice', 0, 1, 0.52, 0.44, 0.42],
      solar_organ: ['towers/solar_organ', 0, 0, 0.56, 0.6, 0.72], stasis_pendulum: ['towers/stasis_pendulum', 0, 0, 0.56, 0.55, 0.78],
      seraphic_ray: ['weapons/seraphic_ray', 0, 0, 0.52, 0.49, 0.62]
    },
    hooks: {
      state: () => ({ eclipse: 0, eclipseRange: 1, cracked: {}, sweeps: [], lances: null, chimes: null, ray: null, shots: 0 }),
      waveState: () => ({ sweeps: [], lances: null, chimes: null, eclipse: 0, cracked: {} }),
      tick(engine, run, dt) {
        if (run.ray && (run.ray.life -= dt) <= 0) run.ray = null;
        if (run.chimes?.ring > 0) run.chimes.ring -= dt;
      },
      step(engine, run, map, dt) {
        Object.keys(run.cracked).forEach(id => { run.cracked[id] = Math.max(0, run.cracked[id] - dt); });
        run.eclipse = Math.max(0, run.eclipse - dt);
        if (run.eclipseWarning && (run.eclipseWarning.left -= dt) <= 0) {
          Object.assign(run, { eclipse: run.eclipseWarning.seconds, eclipseRange: run.eclipseWarning.range, eclipseWarning: null });
        }
      },
      effects: (engine, run, map, dt) => updateHeroEffects(engine, run, dt),
      rangeFactor: (engine, run, map, tower) => (map?.kind === 'mirrors' && mirrorBeamAt(engine, map, run.cracked, tower) ? map.range : 1)
        * (run.eclipse > 0 ? run.eclipseRange : 1),
      canTarget: (engine, run, map, defense, enemy) => !facesGear(map, defense)
        || !gearParts(map, gearStep(map, run.clock), defense, enemy).includes('shutter'),
      damageFactor: (engine, run, map, defense, enemy) => (facesGear(map, defense)
        && gearParts(map, gearStep(map, run.clock), defense, enemy).includes('lens') ? map.lensDamage : 1),
      // La chute du boss lève l’éclipse aussitôt.
      bossDown: (engine, run) => Object.assign(run, { eclipse: 0, eclipseWarning: null }),
      drawGround: (engine, run, map) => (map.kind === 'mirrors' ? drawMirrors(engine, run, map) : drawGear(engine, run, map)),
      drawGroundEffects: drawSweepRoads,
      drawVeil(engine, run) {
        if (!(run.eclipse > 0) && !run.eclipseWarning) return;
        engine.ctx.fillStyle = `rgba(20, 14, 46, ${run.eclipse > 0 ? 0.38 : 0.16})`;
        engine.ctx.fillRect(-400, -400, 2000, 1600);
      },
      drawAir: drawHeroEffects,
      drawTowerMark(engine, run, map, tower) {
        if (map.kind !== 'mirrors' || !mirrorBeamAt(engine, map, run.cracked, tower)) return;
        engine.ctx.strokeStyle = GOLD;
        engine.ctx.lineWidth = 3;
        circle(engine.ctx, tower.x, tower.y, 27);
        engine.ctx.stroke();
      },
      drawLabels,
      hint(engine, run, map, tower, point) {
        if (map.kind === 'mirrors') {
          return mirrorBeamAt(engine, map, run.cracked, point)
            ? { text: 'SUR UN RAI · PORTÉE +30 %', color: GOLD, range: tower.range * map.range, ring: '#b45309' }
            : { text: 'HORS DES RAIS', color: '#e2e8f0' };
        }
        return map.direct.includes(tower.type)
          ? { text: 'TIR DIRECT · ARRÊTÉ PAR LES VOLETS', color: '#fecdd3' } : { text: 'IGNORE L’ENGRENAGE', color: GREEN };
      }
    }
  };
  ASTRAL.maps[0].beams = ASTRAL.maps[0].mirrors.map((mirror, index, all) => ({ from: index, to: (index + 1) % all.length }));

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
  const facesGear = (map, defense) => map.kind === 'gears' && map.direct.includes(defense?.type);

  // --- Tours et arme ------------------------------------------------------

  function fireBeam(engine, run, { tower, target, data, modifiers, damage }) {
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
    run.beams = run.beams.filter(entry => entry.from !== tower);
    targets.forEach(enemy => {
      beam(run, {
        from: tower, to: enemy, lift: 12, life: Math.max(0.12, (tower.fireRate / 1000) * 1.25),
        width: 2 + ((Number(tower.specializationRamp) || 0) * 1.2), outer: 'rgba(245, 158, 11, 0.5)', inner: PALE
      });
      engine.damageEnemyFromDefense(tower, enemy, damage);
    });
  }

  function firePulse(engine, run, { tower, data, modifiers, damage }) {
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

  function fireRay(engine, run, { weapon, target, data, damage, muzzle, angle }) {
    const impact = { x: target.x, y: target.y };
    [...engine.enemies].forEach(enemy => {
      if (enemy !== target && !enemy.dead && engine.distToSegment(enemy, muzzle, impact) < enemy.radius + data.width) {
        engine.damageEnemy(enemy, damage * data.pierce);
      }
    });
    engine.damageEnemy(target, damage);
    run.shots++;
    const nova = weapon.isEvolved && run.shots % data.nova.every === 0;
    if (nova) engine.createExplosion(impact.x, impact.y, data.nova.radius, damage * data.nova.ratio);
    run.ray = { ...muzzle, x2: impact.x, y2: impact.y, angle, life: 0.26, evolved: weapon.isEvolved === true, nova: nova ? data.nova.radius : 0 };
    audio.playPlasma?.();
  }

  // --- Héroïnes -----------------------------------------------------------

  function castSweep(engine, run, point, effect) {
    const road = nearestRoad(engine, point);
    run.sweeps.push({ polyline: road.polyline, time: 0, seconds: effect.seconds, width: effect.width, damage: effect.damage * waveScale(engine), hit: new Set() });
    engine.announce(`Prisme Orbital sur l’allée ${{ north: 'nord', east: 'est', south: 'sud', west: 'ouest' }[road.side]}.`);
  }
  function castTimezone(engine, run, { x, y }, effect, { id }) {
    engine.hazards.push({
      x, y, radius: effect.radius, damage: 0, life: effect.seconds, tickTimer: 0.45, color: SKY, ground: false,
      heroId: id, slowMultiplier: effect.slow, dlcClock: true
    });
  }
  function castLances(engine, run, effect) {
    engine.invincibleTimer = Math.max(Number(engine.invincibleTimer) || 0, effect.seconds);
    engine.placedTowers.forEach(tower => {
      tower.ultimateInvulnerableTimer = Math.max(Number(tower.ultimateInvulnerableTimer) || 0, effect.seconds);
    });
    run.lances = { left: effect.count, timer: 0 };
  }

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
    const { ultimate } = ASTRAL.heroes[engine.selectedHero?.id] || {};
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
          const { ramp } = ASTRAL.towers[tower.id] || {};
          if (ramp) tower.specializationRamp = ramp.max;
        });
        run.chimes.ring = 0.2;
        run.chimes.timer = ultimate.interval;
        run.chimes.left--;
        audio.playFreeze?.();
        if (run.chimes.left <= 0) run.chimes = null;
      }
    }
  }
  // --- Accessoires des unités sans dessin (repère du socle : 10 unités = le rayon) ---

  const dashing = (run, enemy) => (run.clock + ((Number(enemy.animationPhase) || 0) * 0.5)) % 4 < 1;

  function drawGlassHalo(ctx) {
    ['#f43f5e', '#fbbf24', '#38bdf8', '#a78bfa', '#34d399'].forEach((color, index) => {
      // Auréole de vitrail : un arc de verre cerné de plomb.
      const from = Math.PI + (index * Math.PI / 5);
      [['#422006', 4.4], [color, 2.6]].forEach(([stroke, width]) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        circle(ctx, 0, -5, 9, from + 0.05, from + (Math.PI / 5) - 0.05);
        ctx.stroke();
      });
    });
  }

  function drawClockwork(ctx, enemy, engine) {
    const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 4;
    const fast = engine.dlcRun && dashing(engine.dlcRun, enemy);
    ctx.fillStyle = fast ? '#fef9c3' : '#fbbf24';
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 1.1;
    circle(ctx, -4, -7, 4.6);
    ctx.fill();
    ctx.stroke();
    line(ctx, { x: -4, y: -7 }, { x: -4 + (Math.cos(turn) * 3.4), y: -7 + (Math.sin(turn) * 3.4) });
    line(ctx, { x: -4, y: -7 }, { x: -4, y: -9.6 });
    if (!fast) return;
    ctx.strokeStyle = '#fde047';
    [-3, 2, 7].forEach(y => line(ctx, { x: -14, y }, { x: -26, y }));
  }

  function drawCandle(ctx, enemy, engine) {
    const flicker = engine.prefersReducedMotion ? 0 : Math.sin(engine.animationClock * 9) * 0.8;
    ctx.fillStyle = '#fefce8';
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1;
    ctx.fillRect(5.6, -7, 2.8, 9);
    ctx.strokeRect(5.6, -7, 2.8, 9);
    ctx.fillStyle = 'rgba(125, 211, 252, 0.35)';
    circle(ctx, 7, -10, enemy.dlcCast.windup > 0 ? 8 : 5);
    ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(7, -10, 1.4, 2.9 + (flicker * 0.7), 0, 0, TAU);
    ctx.fill();
  }

  // Statue : un cerne de pierre tant qu’elle encaisse.
  function drawStone(ctx, enemy) {
    if (!(enemy.dlcStone > 0)) return;
    ctx.fillStyle = 'rgba(214, 211, 209, 0.45)';
    ctx.strokeStyle = '#fafaf9';
    ctx.lineWidth = 1.6;
    circle(ctx, 0, 0, 14);
    ctx.fill();
    ctx.stroke();
  }

  // --- Boss ---------------------------------------------------------------

  // Célestia fissure le miroir intact le plus proche d’elle.
  function crackMirror(engine, run, boss, signature, common) {
    const map = mapOf(engine);
    if (!map?.mirrors) return;
    const index = map.mirrors.map((mirror, id) => ({ id, gap: distance(mirror, boss) }))
      .filter(({ id }) => !(run.cracked[id] > 0)).sort((left, right) => left.gap - right.gap)[0]?.id;
    if (index === undefined) return;
    strike(engine, run, {
      ...common, ...map.mirrors[index], damage: 0, disable: 0, radius: 40, label: 'MIROIR',
      then() {
        run.cracked[index] = signature.crackSeconds;
        engine.showFeedback(`Miroir ${map.mirrors[index].name} fissuré`, RED);
      }
    });
  }
  function announceEclipse(engine, run, boss, signature) {
    run.eclipseWarning = { left: signature.windup, seconds: signature.seconds, range: signature.range };
    boss.maxShield = boss.maxHp * signature.shield;
    boss.shield = Math.max(Number(boss.shield) || 0, boss.maxShield);
    engine.showTacticalBanner('ÉCLIPSE DORÉE', 'LA LUMIÈRE BAISSE', `Portée des tours −${Math.round((1 - signature.range) * 100)} % pendant ${signature.seconds} s`, 'danger', 3200);
  }

  // --- Dessin -------------------------------------------------------------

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
  function drawSweepRoads(engine, run) {
    const { ctx } = engine;
    run.sweeps.forEach(sweep => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.32)';
      ctx.lineWidth = sweep.width * 2;
      ctx.beginPath();
      sweep.polyline.forEach(({ x, y }) => ctx.lineTo(x, y));
      ctx.stroke();
    });
  }

  function drawHeroEffects(engine, run) {
    const { ctx } = engine;
    if (run.ray) {
      const { ray } = run;
      glow(ctx, ray, { x: ray.x2, y: ray.y2 }, ray.evolved ? 7 : 4, 'rgba(251, 191, 36, 0.45)', '#fffbeb');
      if (ray.nova) {
        ctx.fillStyle = 'rgba(253, 230, 138, 0.4)';
        circle(ctx, ray.x2, ray.y2, ray.nova);
        ctx.fill();
      }
      drawWeaponSprite(engine, run, {
        x: ray.x, y: ray.y, angle: ray.angle, evolved: ray.evolved,
        frame: engine.prefersReducedMotion ? 3 : once(ray.life, 0.26), size: engine.getReadableWorldSize(ray.evolved ? 120 : 96, 56)
      });
    }
    run.sweeps.forEach(sweep => {
      const head = pointOnRoad(sweep.polyline, sweep.time / sweep.seconds);
      glow(ctx, { x: engine.citadel.x, y: engine.citadel.y - 40 }, head, 9, 'rgba(251, 191, 36, 0.5)', '#fffbeb');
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
      const { radius } = ASTRAL.heroes[engine.selectedHero.id].ultimate;
      ctx.strokeStyle = run.chimes.ring > 0 ? 'rgba(254, 243, 199, 0.95)' : 'rgba(217, 119, 6, 0.7)';
      ctx.lineWidth = run.chimes.ring > 0 ? 8 : 3;
      circle(ctx, engine.citadel.x, engine.citadel.y, radius);
      ctx.stroke();
      label(engine, `MINUIT SOLAIRE · ${run.chimes.left}`, engine.citadel.x, engine.citadel.y - 176, PALE, 14);
    }
  }

  function drawLabels(engine, run, map) {
    if (map.mirrors) {
      map.mirrors.forEach((mirror, index) => {
        if (run.cracked[index] > 0) label(engine, `MIROIR FISSURÉ ${Math.ceil(run.cracked[index])} s`, Math.max(120, Math.min(1080, mirror.x)), mirror.y + (index === 2 ? -34 : 34), RED);
      });
    } else if (engine.waveActive) {
      const left = map.period - (run.clock % map.period);
      if (left <= map.warning) label(engine, `L’ENGRENAGE TOURNE · ${Math.ceil(left)}`, CENTER.x, CENTER.y + 178, PALE, 13);
    }
    if (run.eclipse > 0) label(engine, `ÉCLIPSE ${Math.ceil(run.eclipse)} s · PORTÉE −${Math.round((1 - run.eclipseRange) * 100)} %`, CENTER.x, CENTER.y + 200, PALE, 14);
  }

  core.register(ASTRAL);
  root.INFERNAL_CITY_DLC_ASTRAL = Object.freeze({ PACKS: [ASTRAL], active, gearParts, gearStep, gearPartAt, mirrorBeamAt, mapForWave: core.mapForWave, pointOnRoad });
})(typeof window !== 'undefined' ? window : globalThis);
