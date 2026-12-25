// DLC-05 jouable : Bastion Cryo-Brutaliste & Aurores Boréales (GAME_BIBLE §17.5). Le commun vit dans dlc-campaign-core.v1.js.
//
// Deux idées portent le pack :
//   la banquise bouge : une plaque à quai ouvre un raccourci, une plaque au large impose le détour ;
//   le gel s’accumule sur les tours (tower.frost, 0 à 100) : à 100, la tour est prise dans la glace.
(function installDlcArctic(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function') return;
  const {
    TAU, CENTER, RED, wave, distance, waveScale, inArena, mapOf,
    strike, launch, beam, hurtTower, circle, line, label, drawWeaponSprite
  } = core.kit;
  const ICE = '#e0f2fe';
  const GREEN = '#4ade80';
  const MAGENTA = '#e879f9';
  const EMBER = '#fb923c';
  const NIGHT = '#0b1b33';

  const HOUND = 'arctic_rime_hound';
  const RAM = 'arctic_plow_ram';
  const DRONE = 'arctic_frost_drone';
  const SAPPER = 'arctic_thermal_sapper';
  const REVENANT = 'arctic_ice_revenant';
  const HOWITZER = 'arctic_glacier_howitzer';
  const MOTH = 'arctic_aurora_moth';
  const MONOLITH = 'arctic_walking_monolith';

  const FROST = { thaw: 6, thawAfter: 3, frozenSeconds: 3.5, graceSeconds: 2.5 };
  const AURA = 150;

  const ARCTIC = {
    id: 'dlc_cryo_brutalist',
    trait: 'cryonic',
    theme: { edge: '#4ade80', back: '#0f1a2c', title: '#e0f2fe', accent: '#4ade80', pick: '#1e3350' },
    campaign: {
      id: 'cryo_bastion',
      name: 'Bastion Cryo-Brutaliste',
      ofName: 'du Bastion Cryo-Brutaliste',
      description: 'Dix vagues, de la Banquise Fracturée à la Centrale Polaire.',
      finalWave: 10,
      finalBossName: 'Tsarine Cryo-Valkyr',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'arctic_banquise_fracturee',
        untilWave: 5,
        name: 'Banquise Fracturée',
        ruleTitle: 'PLAQUES MOUVANTES',
        rule: 'Une plaque à quai ouvre un raccourci. Toutes les 11 s, les passes changent d’axe : qui est dessus tombe à l’eau.',
        kind: 'floes',
        floorMessage: 'Construisez sur la glace ferme, hors des chenaux et des passes.',
        // Chaque route contourne son chenal ; `far` est la rive d’en face, atteinte d’un trait quand la plaque est à quai.
        roads: [
          ['north', [[600, -300], [600, 40], [600, 108], [742, 116], [778, 180], [735, 246], [600, 400]]],
          ['east', [[1500, 368], [1100, 368], [958, 368], [952, 492], [896, 536], [818, 494], [600, 400]]],
          ['south', [[600, 1100], [600, 740], [600, 672], [458, 664], [422, 602], [465, 540], [600, 400]]],
          ['west', [[-300, 368], [100, 368], [242, 368], [248, 244], [304, 202], [382, 242], [600, 400]]]
        ],
        leads: [
          { x: 600, y: 170, far: [600, 236], drift: -1, side: 'nord' },
          { x: 902, y: 368, far: [838, 372], drift: -1, side: 'est', upright: true },
          { x: 600, y: 610, far: [600, 546], drift: 1, side: 'sud' },
          { x: 298, y: 368, far: [362, 372], drift: 1, side: 'ouest', upright: true }
        ],
        period: 11, warning: 2.5, half: 100, thick: 24, slide: 64,
        bath: { damage: 90, slow: 0.5, seconds: 2.5 },
        isFloor(point) {
          if ((((point.x - 600) / 505) ** 2) + (((point.y - 388) / 288) ** 2) > 1) return false;
          return this.leads.every((lead, index) => {
            const { along, across } = leadOffset(lead, point);
            if (Math.abs(along) < this.half + 18 && Math.abs(across) < this.thick + 18) return false;
            // La passe elle-même reste dégagée, de la rive à la Citadelle.
            return index % 2 ? Math.abs(point.y - 370) > 36 : Math.abs(point.x - 600) > 36;
          });
        }
      },
      {
        id: 'arctic_centrale_polaire',
        untilWave: 10,
        name: 'Centrale Polaire',
        ruleTitle: 'CONDUITS THERMIQUES',
        rule: 'Le front froid gèle les tours d’un côté à la fois. Touchez une vanne : deux conduits chauds sur quatre les protègent.',
        kind: 'heat',
        roadY: 370,
        floorMessage: 'Construisez à côté des conduits, pas dessus.',
        // Quadrants : 0 nord-ouest, 1 nord-est, 2 sud-est, 3 sud-ouest.
        conduits: [
          { name: 'nord-ouest', pipe: [[232, 160], [330, 232], [478, 232]] },
          { name: 'nord-est', pipe: [[968, 160], [870, 232], [722, 232]] },
          { name: 'sud-est', pipe: [[990, 612], [870, 536], [722, 536]] },
          { name: 'sud-ouest', pipe: [[210, 612], [330, 536], [478, 536]] }
        ],
        // Le vent tourne dans le sens des aiguilles : un seul conduit change d’un front à l’autre.
        fronts: [
          { name: 'NORD', hits: [0, 1] }, { name: 'EST', hits: [1, 2] },
          { name: 'SUD', hits: [2, 3] }, { name: 'OUEST', hits: [3, 0] }
        ],
        period: 15, warning: 5, blow: 5.5, frost: 23, warmth: 92, live: 2,
        isFloor(point) {
          const { x, y } = point;
          // Dalle octogonale, à l’intérieur des rampes chauffées peintes sur la carte.
          if (x < 170 || x > 1030 || y < 158 || y > 640) return false;
          if (Math.abs(x - 600) + (Math.abs(y - 395) * 1.25) > 640) return false;
          return this.conduits.every(({ pipe }) => pipeGap(pipe, point) > 32 && distance(valveOf(pipe), point) > 46);
        }
      }
    ],
    heroes: {
      astrid: {
        voice: {
          deploy: 'Marteau en main. Dites-moi où casser, je m’occupe du reste.',
          overdrive: 'Faille Glaciaire ! Reculez de la ligne !',
          wave_clear: 'La glace tient. Elle me doit bien ça.'
        },
        abilityDesc: 'Le marteau fend la glace : dégâts, sol étourdi 1,2 s, crevasse qui ralentit 5 s. Coule une plaque 8 s.',
        ultimateDesc: 'Une faille s’ouvre de la Citadelle vers l’ennemi le plus dense et broie le sol six secondes.',
        color: '#7dd3fc',
        active: { cast: castHammer, cooldownMs: 11000, radius: 118, damage: 235, stun: 1.2, slow: 0.5, seconds: 5, sink: 8 },
        ultimate: { cast: castRift, seconds: 6, length: 660, width: 46, damage: 560, tick: 0.5, bite: 125, slow: 0.35, stun: 1.4 }
      },
      katya: {
        voice: {
          deploy: 'Sentinelle au poste. Le froid et moi, on se connaît.',
          overdrive: 'Nuit Polaire. Comptez jusqu’à six, puis fermez les yeux.',
          wave_clear: 'Horizon vide. Je garde la lampe allumée.'
        },
        abilityDesc: 'Dôme de 7 s : ses tours, intouchables et dégelées, frappent 25 % plus fort ; il arrête les projectiles.',
        ultimateDesc: 'Six secondes de nuit : l’ennemi avance à l’aveugle et n’incante plus. L’aube frappe tout le terrain.',
        color: GREEN,
        active: { cast: castDome, cooldownMs: 14000, radius: 142, seconds: 7, damage: 1.25, slow: 0.7 },
        ultimate: { cast: castNight, seconds: 6, pace: 0.42, bossPace: 0.7, damage: 640 }
      }
    },
    towers: {
      icebreaker_cannon: {
        icon: '🧊', damage: 122, fireRate: 1650, range: 290, hp: 500, kind: 'heavy_cryo', fire: fireIcebreaker, aims: -1, spriteSize: 60, spriteScale: 1.3,
        desc: 'Obus lourd qui ralentit la zone. Sur une cible déjà ralentie, la glace éclate : +60 % de dégâts.',
        radius: 62, splash: 0.6, slow: 0.62, seconds: 2.6, shatter: 1.6,
        specializations: [
          {
            id: 'icebreaker_splitter', name: 'Obus Fendeur',
            description: 'L’éclatement passe à +120 % de dégâts, et +20 % contre élites et boss.',
            modifiers: { shatterMultiplier: 2.2, eliteDamageMultiplier: 1.2 },
            traits: ['single_target', 'boss_control']
          },
          {
            id: 'icebreaker_whiteout', name: 'Souffle Blanc',
            description: 'Zone d’impact +45 % et ralentissement de 55 %.',
            modifiers: { blastMultiplier: 1.45, blastSlow: 0.45 },
            traits: ['area_control', 'horde_control']
          }
        ]
      },
      boreal_beacon: {
        icon: '🔮', damage: 30, fireRate: 950, range: 210, hp: 420, kind: 'aura_buff', fire: fireBeacon, spriteSize: 56, spriteScale: 1.55,
        desc: 'Les tours proches frappent 18 % plus fort et gèlent deux fois moins vite. Ses arcs touchent trois ennemis.',
        aura: 1.18, arcs: 3,
        specializations: [
          {
            id: 'beacon_green', name: 'Aurore Verte',
            description: 'Les tours proches frappent 34 % plus fort au lieu de 18 %.',
            modifiers: { auroraDamage: 1.34 },
            traits: ['support', 'damage_aura']
          },
          {
            id: 'beacon_magenta', name: 'Aurore Magenta',
            description: 'Les tours proches ne gèlent plus et voient 15 % plus loin.',
            modifiers: { auroraRange: 1.15, auroraWarmth: true },
            traits: ['support', 'range_aura']
          }
        ]
      }
    },
    weapon: {
      id: 'cryo_laser', icon: '❄️', damage: 46, fireRate: 850, range: 345, type: 'cryo_laser',
      desc: 'Rayon qui traverse toute la file et la ralentit de 20 %.',
      evolutionDesc: 'Une couronne d’aurore : quatre rayons de plus frappent les ennemis les plus proches.',
      fire: fireLaser, width: 13, slow: 0.8, seconds: 1.1, crown: { rays: 4, damage: 0.4 }
    },
    enemies: {
      [HOUND]: {
        base: 'runner', role: 'pack', color: '#7dd3fc', spriteSize: 50, spriteScale: 1.35, pack: { radius: 95, haste: 0.12, max: 4 },
        stats: { hp: 82, speed: 72, damage: 6, reward: 4, radius: 14 }, traits: ['ground', 'light'],
        update(engine, run, enemy, dt, data) {
          let mates = 0;
          engine.enemies.forEach(other => { if (other !== enemy && !other.dead && other.type === HOUND && distance(other, enemy) <= data.pack.radius) mates++; });
          return 1 + (data.pack.haste * Math.min(data.pack.max, mates));
        },
        art: { from: 'swarmer', tint: '#1e6091', strength: 0.5, accessory: drawHoundSpines },
        hint: 'Chasse en meute : plus ils sont serrés, plus ils courent. Séparez-les.'
      },
      [RAM]: {
        base: 'brute', role: 'plow', color: '#cbd5e1', spriteSize: 70, spriteScale: 1.3, plow: 0.65,
        stats: { hp: 640, speed: 38, damage: 32, reward: 24, radius: 26 }, traits: ['ground', 'heavy'],
        art: { from: 'brute', tint: '#334155', strength: 0.5, accessory: drawPlow },
        hint: 'Sa lame pare 65 % des tirs reçus de face. Frappez de flanc ou de dos.'
      },
      [DRONE]: {
        base: 'flying', role: 'froster', color: '#67e8f9', spriteSize: 56, spriteScale: 1.35,
        stats: { hp: 165, speed: 78, damage: 10, reward: 10, radius: 17 }, traits: ['flying', 'support'],
        cast: { first: 1, cooldown: 4.5, windup: 1.2, range: 135, frost: 60, label: 'GIVRAGE' },
        ready(engine, run, enemy, cast) {
          enemy.dlcAim = nearestTower(engine, enemy, cast.range, tower => !(tower.disabledTimer > 0));
          return Boolean(enemy.dlcAim);
        },
        done(engine, run, enemy, cast) {
          const tower = enemy.dlcAim;
          if (!engine.placedTowers.includes(tower)) return;
          beam(run, { from: { x: enemy.x, y: enemy.y }, to: { x: tower.x, y: tower.y }, life: 0.35, width: 5, outer: 'rgba(103, 232, 249, 0.5)', inner: '#ecfeff' });
          addFrost(engine, run, tower, cast.frost);
        },
        art: { like: 'enemies/air_quantum_glider', tint: '#0e7490', strength: 0.4, accessory: drawDroneRotors },
        hint: 'Volant ; deux jets de suite suffisent à geler une tour. Une Balise Boréale en absorbe la moitié.'
      },
      [SAPPER]: {
        base: 'brute', role: 'sapper', color: '#fdba74', spriteSize: 56, spriteScale: 1.35,
        stats: { hp: 330, speed: 50, damage: 20, reward: 17, radius: 20 }, traits: ['ground', 'support'],
        cast: { first: 0.6, cooldown: 9, windup: 1.8, range: 165, anchor: 7, cut: 9, label: 'SABOTAGE' },
        ready: (engine, run, enemy, cast) => sabotageTarget(engine, run, enemy, cast) >= 0,
        done: sabotage,
        art: { from: 'hellwarden', tint: '#1e3a5f', strength: 0.5, accessory: drawSapperTools },
        hint: 'Amarre les plaques pour garder une passe ouverte ; plus loin, coupe les conduits. Étourdissez-le.'
      },
      [REVENANT]: {
        base: 'brute', role: 'revenant', color: '#bae6fd', spriteSize: 54, spriteScale: 1.5, block: { seconds: 3.6, hp: 0.3, revive: 0.5 },
        stats: { hp: 330, speed: 47, damage: 18, reward: 14, radius: 19 }, traits: ['ground'],
        update(engine, run, enemy, dt, data) {
          if (!(enemy.dlcBlock > 0)) return 1;
          enemy.dlcBlock -= dt;
          if (enemy.dlcBlock > 0) return 0;
          enemy.hp = enemy.maxHp * data.block.revive;
          engine.addFloatingText('IL SE RELÈVE', enemy.x, enemy.y - 40, ICE);
          return 1;
        },
        onHit(engine, run, enemy, amount, data) {
          const dealt = amount * (Number(enemy.markedDamageTakenMultiplier) || 1) * (Number(enemy.armorBreakMultiplier) || 1);
          if (enemy.dlcBlock !== undefined || dealt < enemy.hp + (Number(enemy.shield) || 0)) return amount;
          // Premier coup fatal : la glace se referme, il faut encore la briser.
          Object.assign(enemy, { dlcBlock: data.block.seconds, hp: enemy.maxHp * data.block.hp });
          engine.addFloatingText('PRIS DANS LA GLACE', enemy.x, enemy.y - 40, ICE);
          return 0;
        },
        art: { like: 'enemies/air_ash_ifrit', tint: '#38a3d1', strength: 0.55, accessory: drawIceBlock },
        hint: 'Abattu, il se fige dans un bloc et se relève 3,6 s plus tard. Brisez le bloc.'
      },
      [HOWITZER]: {
        base: 'artillery', role: 'howitzer', color: '#93c5fd', spriteSize: 64, spriteScale: 1.3,
        stats: { hp: 330, speed: 42, damage: 20, reward: 20, radius: 21 }, traits: ['ground', 'ranged', 'targets_defenses'],
        cast: { first: 1.5, cooldown: 7, windup: 1.8, range: 310, radius: 74, damage: 30, frost: 18, seconds: 5, label: 'OBUS' },
        // Il n’a pas le déploiement de l’artillerie de base, dont il ne garde que l’échelle.
        update(engine, run, enemy) { enemy.siegeDeployTimer = 0; return 1; },
        ready(engine, run, enemy, cast, data) {
          const reach = engine.placedTowers.filter(tower => distance(tower, enemy) <= cast.range);
          if (!reach.length) return false;
          // Il cherche le groupe de tours, pas la plus chère.
          const crowd = tower => engine.placedTowers.filter(other => distance(other, tower) <= cast.radius).length;
          const target = reach.map(tower => ({ tower, count: crowd(tower) })).sort((left, right) => right.count - left.count)[0].tower;
          enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
          strike(engine, run, {
            x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, disable: 0,
            color: data.color, label: 'OBUS', source: enemy, breakable: true,
            then: () => run.patches.push({ x: target.x, y: target.y, radius: cast.radius, frost: cast.frost, left: cast.seconds, total: cast.seconds })
          });
          return true;
        },
        art: { from: 'artillery', tint: '#1e40af', strength: 0.36, accessory: drawHowitzerIce },
        hint: 'Vise vos tours groupées et laisse une nappe qui les gèle. Espacez-les.'
      },
      [MOTH]: {
        base: 'flying', role: 'aurora', color: MAGENTA, spriteSize: 58, spriteScale: 1.45, aurora: { radius: 125, haste: 1.16 },
        stats: { hp: 210, speed: 60, damage: 10, reward: 14, radius: 18 }, traits: ['flying', 'support'],
        update(engine, run, enemy, dt, data) {
          engine.enemies.forEach(ally => {
            if (ally === enemy || ally.dead || ally.isBoss || distance(ally, enemy) > data.aurora.radius) return;
            Object.assign(ally, { stunTimer: 0, slowTimer: 0, slowSpeedMultiplier: 1, dlcAurora: 0.15 });
          });
          return 1;
        },
        art: { like: 'enemies/air_nightmare_moth', tint: '#a21caf', strength: 0.22, accessory: drawMothTrail },
        hint: 'Sous sa lumière, rien ne ralentit ni n’étourdit les siens. Abattez-la d’abord.'
      },
      [MONOLITH]: {
        base: 'brute', role: 'monolith', color: '#94a3b8', spriteSize: 84, spriteScale: 1.7, anchored: 0.75,
        stats: { hp: 980, speed: 31, damage: 40, reward: 32, radius: 30 }, traits: ['ground', 'heavy'],
        cast: { first: 2.5, cooldown: 7.5, windup: 2.4, radius: 140, damage: 16, frost: 60, label: 'ANCRAGE', ring: MAGENTA },
        ready: (engine, run, enemy, cast) => Boolean(nearestTower(engine, enemy, cast.radius - 10)),
        done(engine, run, enemy, cast) {
          [...engine.placedTowers].forEach(tower => {
            if (distance(tower, enemy) > cast.radius) return;
            addFrost(engine, run, tower, cast.frost);
            hurtTower(engine, tower, cast.damage, 0);
          });
          ring(run, enemy.x, enemy.y, cast.radius, MAGENTA, 0.5);
        },
        onHit: (engine, run, enemy, amount, data) => (enemy.dlcCast.windup > 0 ? amount * (1 - data.anchored) : amount),
        art: { like: 'enemies/astral_alabaster_golem', tint: '#1e293b', strength: 0.7, accessory: drawSlabs },
        hint: 'Ancré, il encaisse 75 % de moins et givre les tours proches. Tirez quand il marche.'
      }
    },
    bosses: {
      skadi_prism: {
        color: GREEN, title: 'Prêtresse du Solstice', size: 118, spriteScale: 1.75, route: 3,
        stats: { hp: 10200, speed: 40, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Son voile tient par ses phalènes : abattez-les, puis visez-la.',
        veil: 0.35,
        patterns: [
          { type: 'ring', count: 8, speed: 185, damage: 14, cooldownMs: 2200 },
          { type: 'aimed', count: 5, speed: 230, damage: 15, cooldownMs: 2100 },
          { type: 'spiral', count: 10, speed: 225, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'veil', cast: raiseVeil, cooldown: 11, windup: 1.6, moths: 2, mothHp: 2.5 },
          { kind: 'towers', cast: frostStrikes, label: 'STALACTITE', cooldown: 6.5, windup: 1.6, count: 4, stagger: 0.45, radius: 66, damage: 42, disable: 0, frost: 45 },
          { kind: 'circle', cast: freezeFloes, label: 'SOLSTICE', cooldown: 9, windup: 1.9, radius: 210, damage: 24, disable: 0, frost: 60, seconds: 6 }
        ]
      },
      cryo_valkyr: {
        color: MAGENTA, title: 'Tsarine de la Glace', size: 128, spriteScale: 1.4, route: 1,
        stats: { hp: 20500, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Elle gèle en ligne, puis en éventail. À la fin, elle éteint les conduits : rallumez-les.',
        patterns: [
          { type: 'aimed', count: 5, speed: 230, damage: 18, cooldownMs: 2100 },
          { type: 'ring', count: 12, speed: 225, damage: 20, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 255, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'lines', cast: frostStrikes, label: 'GIVRE ABSOLU', cooldown: 6.5, windup: 1.8, count: 2, width: 40, damage: 40, disable: 0, frost: 70 },
          { kind: 'fan', cast: breakAurora, label: 'AURORE', cooldown: 9, windup: 1.6, blades: 7, spread: 1.9, stagger: 0.28, reach: 520, width: 26, damage: 44, disable: 0, frost: 35, summon: [DRONE, 3] },
          { kind: 'zero', cast: absoluteZero, label: 'ZÉRO POLAIRE', cooldown: 12, windup: 2.2, seconds: 5, radius: 150, damage: 26, disable: 0, citadel: 24 }
        ]
      }
    },
    waves: [
      wave(1, 'Pas sur la Glace', 'La banquise craque en mesure. Une meute arrive, et elle connaît les passes.', 90, 2, [
        [HOUND, 20, 420, 0, [0, 2]], [HOUND, 10, 700, 5000, [1, 3]]
      ]),
      wave(2, 'Sous le Bloc', 'Certains se relèvent. Un bloc de glace n’est pas un cadavre : frappez-le encore.', 100, 2.3, [
        [HOUND, 18, 420, 0, [1, 3]], [REVENANT, 7, 1300, 2500, [0, 2]]
      ]),
      wave(3, 'Amarres', 'Des sapeurs plantent leurs câbles dans les plaques. Une passe amarrée ne se referme plus.', 110, 2.8, [
        [HOUND, 22, 340, 0, [2, 0]], [SAPPER, 6, 1700, 1500, [2, 0, 1, 3]], [DRONE, 7, 1000, 5000, [3, 1]]
      ]),
      wave(4, 'Étraves', 'Des lames de brise-glace, montées sur pattes. De face, vos obus ricochent.', 125, 3.2, [
        [RAM, 6, 2300, 0, [1, 3]], [HOUND, 22, 380, 2500, [0, 2]], [REVENANT, 7, 1300, 4500, [2, 0]]
      ]),
      wave(5, 'La Prêtresse du Solstice', 'Skadi marche derrière ses phalènes. Tant qu’elles volent, elle n’est qu’un reflet.', 170, 3.5, [
        [MOTH, 4, 2200, 0, [1, 3]], [HOUND, 26, 330, 1500, [0, 2]], [DRONE, 8, 900, 4000, [2, 0]]
      ], 'skadi_prism'),
      wave(6, 'Pression de Service', 'La centrale chauffe encore deux conduits sur quatre. Suivez le vent, tournez les vannes.', 135, 4.2, [
        [HOUND, 30, 270, 0, [0, 1, 2, 3]], [DRONE, 10, 900, 2500, [1, 3]], [RAM, 4, 2400, 4000, [0, 2]]
      ]),
      wave(7, 'Coupures', 'Les sapeurs visent les tuyaux. Un conduit coupé, et tout un quartier gèle.', 145, 5, [
        [SAPPER, 9, 1350, 0, [0, 2]], [REVENANT, 12, 850, 1500, [1, 3]], [MOTH, 5, 1900, 3000, [0, 2]]
      ]),
      wave(8, 'Batterie de Glace', 'Des obusiers derrière le béton qui marche. Ne laissez pas vos tours en grappe.', 155, 5.6, [
        [HOWITZER, 8, 1500, 0, [1, 3, 0]], [MONOLITH, 4, 3000, 1500, [2, 0]], [HOUND, 30, 290, 5000, [0, 2]]
      ]),
      wave(9, 'Le Bastion Marche', 'Ce ne sont plus des soldats, ce sont ses murs. La Tsarine vide sa forteresse.', 170, 5.6, [
        [MONOLITH, 6, 2200, 0, [0, 2, 1]], [RAM, 6, 1900, 1500, [2, 0]], [SAPPER, 6, 1700, 3500, [3, 1]],
        [HOWITZER, 5, 1900, 5000, [1, 3]], [MOTH, 4, 2300, 6000, [0, 2]]
      ]),
      wave(10, 'Zéro Polaire', 'La Tsarine entre par l’est. Quand elle soufflera les conduits, rallumez-les sans attendre.', 240, 5.1, [
        [REVENANT, 14, 700, 0, [0, 1, 2, 3]], [DRONE, 9, 1000, 2000, [1, 3]], [RAM, 5, 2000, 4000, [0, 2]]
      ], 'cryo_valkyr')
    ],
    story: {
      briefing: {
        id: 'arctic_briefing', map: 0, eyebrow: 'DLC-05 · BRIEFING', title: 'Le bastion sous l’aurore',
        description: 'Au nord de Haven, l’océan a gelé d’un bloc autour d’un bastion de béton que personne n’a construit. '
          + 'Astrid Valen y a mené un brise-glace, il n’est pas revenu. Katya Moroz garde la dernière balise allumée. '
          + 'Elles vous confient la banquise : tenez cinq vagues, puis entrez dans la centrale.'
      },
      turning: {
        id: 'arctic_turning', map: 1, eyebrow: 'VAGUE 5 · LA CENTRALE', title: 'La Centrale Polaire',
        description: 'Skadi éteint son voile et tend la clé des vannes : la Tsarine lui prenait sa lumière pour faire tenir la glace. '
          + 'Il reste de la chaleur dans les murs, pour deux conduits à la fois. Vos tours s’installent au plus près. '
          + 'Cinq vagues avant Cryo-Valkyr.'
      },
      endingTitle: 'LE DÉGEL',
      ending: 'La Tsarine lâche son épée, et la banquise se fend sans bruit jusqu’à l’horizon. Le brise-glace d’Astrid flotte '
        + 'de nouveau. Skadi rallume l’aurore, verte et magenta, pour rien, pour qu’on la regarde.',
      farewell: 'reste sur le pont, une tasse brûlante entre les gants. Le froid garde tout, dit-elle, il faut bien que quelqu’un rende.'
    },
    icons: {
      astrid: ['heroes/astrid', 0, 1, 0.6, 0.5, 0.46], katya: ['heroes/katya', 0, 1, 0.55, 0.52, 0.46],
      icebreaker_cannon: ['towers/icebreaker_cannon', 0, 0, 0.58, 0.52, 0.8], boreal_beacon: ['towers/boreal_beacon', 0, 0, 0.52, 0.52, 0.74],
      cryo_laser: ['weapons/cryo_laser', 0, 0, 0.5, 0.5, 0.74]
    },
    hooks: {
      state: () => ({ ...freshWave(), rings: [], shards: [], heat: [0, 1], cut: [0, 0, 0, 0] }),
      // Les conduits ouverts le restent d’une vague à l’autre.
      waveState: () => ({ ...freshWave(), rings: [], cut: [0, 0, 0, 0] }),
      tick(engine, run, dt) {
        run.rings = run.rings.filter(entry => (entry.life -= dt) > 0);
        run.shards = run.shards.filter(entry => (entry.life -= dt) > 0);
        if (!engine.waveActive) engine.placedTowers.forEach(tower => { tower.frost = 0; });
      },
      step(engine, run, map, dt) {
        ['solstice', 'zero', 'night'].forEach(name => {
          if (!(run[name] > 0)) return;
          run[name] -= dt;
          if (name === 'night' && run.night <= 0) breakDawn(engine, run);
        });
        run.anchored = run.anchored.map(left => Math.max(0, left - dt));
        run.sunk = run.sunk.map(left => Math.max(0, left - dt));
        run.cut = run.cut.map(left => Math.max(0, left - dt));
        if (map.kind === 'floes') updateFloes(engine, run, map, dt);
        else updateFront(engine, run, map, dt);
        updateDomes(engine, run, dt);
        updateFrost(engine, run, map, dt);
        engine.enemies.forEach(enemy => {
          enemy.dlcAurora = Math.max(0, (Number(enemy.dlcAurora) || 0) - dt);
          // La nuit coupe la parole : aucune incantation ne commence, celles en cours se perdent.
          if (run.night > 0 && enemy.dlcCast) Object.assign(enemy.dlcCast, { windup: 0, cooldown: Math.max(enemy.dlcCast.cooldown, 0.4) });
        });
      },
      effects: updateGround,
      enemyPace(engine, run, map, enemy) {
        const night = ARCTIC.heroes.katya.ultimate;
        const dark = run.night > 0 ? (enemy.isBoss ? night.bossPace : night.pace) : 1;
        return dark * (enemy.dlcAurora > 0 ? ARCTIC.enemies[MOTH].aurora.haste : 1);
      },
      damageFactor(engine, run, map, tower, enemy) {
        let factor = beaconAura(engine, tower).damage;
        if (run.domes.some(dome => distance(dome, tower) <= dome.radius)) factor *= ARCTIC.heroes.katya.active.damage;
        if (enemy.type === RAM && !(enemy.stunTimer > 0) && facesTower(enemy, tower)) factor *= 1 - ARCTIC.enemies[RAM].plow;
        if (veiled(engine, enemy)) factor *= ARCTIC.bosses.skadi_prism.veil;
        return factor;
      },
      rangeFactor: (engine, run, map, tower) => beaconAura(engine, tower).range,
      useAt: turnValve,
      bossDown: (engine, run) => Object.assign(run, { solstice: 0, zero: 0 }),
      drawGround(engine, run, map) {
        // La nuit couvre le terrain, pas ce qui s’y bat.
        engine.ctx.fillStyle = 'rgba(3, 7, 24, 0.62)';
        if (run.night > 0) engine.ctx.fillRect(-1200, -800, 3600, 2400);
        if (map.kind === 'floes') drawFloes(engine, run, map);
        else drawPlant(engine, run, map);
      },
      drawGroundEffects,
      drawVeil(engine, run, map) {
        if (map.kind === 'heat') drawFront(engine, run, map);
        drawAurora(engine, run);
      },
      drawAir,
      drawTowerMark,
      drawLabels,
      hint(engine, run, map, tower, point) {
        if (map.kind === 'heat') {
          const index = map.conduits.findIndex(({ pipe }) => pipeGap(pipe, point) <= map.warmth);
          return index < 0 ? { text: 'EXPOSÉE AU GEL', color: ICE } : { text: `CONDUIT ${map.conduits[index].name.toUpperCase()}`, color: '#fdba74' };
        }
        const covered = map.leads.filter(lead => distance(lead, point) <= tower.range).length;
        return covered ? { text: `COUVRE ${covered} PASSE${covered > 1 ? 'S' : ''}`, color: '#86efac' } : { text: 'NE COUVRE AUCUNE PASSE', color: '#e2e8f0' };
      }
    }
  };

  function freshWave() {
    return {
      floes: null, anchored: [0, 0, 0, 0], sunk: [0, 0, 0, 0], solstice: 0, zero: 0, night: 0,
      patches: [], crevasses: [], domes: [], rift: null
    };
  }

  // --- Géométrie --------------------------------------------------------------

  // Position dans le repère d’un chenal : le long de l’eau, et d’une rive à l’autre.
  function leadOffset(lead, point) {
    const dx = point.x - lead.x;
    const dy = point.y - lead.y;
    return lead.upright ? { along: dy, across: dx } : { along: dx, across: dy };
  }
  const segments = pipe => pipe.slice(1).map((to, index) => [pipe[index], to]);
  function pipeGap(pipe, point) {
    return Math.min(...segments(pipe).map(([[ax, ay], [bx, by]]) => {
      const length = ((bx - ax) ** 2) + ((by - ay) ** 2);
      const t = Math.max(0, Math.min(1, (((point.x - ax) * (bx - ax)) + ((point.y - ay) * (by - ay))) / length));
      return Math.hypot(point.x - (ax + ((bx - ax) * t)), point.y - (ay + ((by - ay) * t)));
    }));
  }
  const valveOf = pipe => ({ x: pipe[1][0], y: pipe[1][1] });
  const nearestTower = (engine, point, range, accept = () => true) => engine.placedTowers
    .filter(tower => distance(tower, point) <= range && accept(tower))
    .sort((left, right) => distance(left, point) - distance(right, point))[0] || null;
  function slow(enemy, factor, seconds) {
    enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, seconds);
    enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, factor);
  }
  function ring(run, x, y, radius, color, life = 0.6) {
    if (run.rings.length < 24) run.rings.push({ x, y, radius, color, life, total: life });
  }

  // --- Le gel -----------------------------------------------------------------

  // Ce que les Balises Boréales allumées apportent à une tour voisine.
  function beaconAura(engine, tower) {
    const aura = { damage: 1, range: 1, warm: false, lit: false };
    engine.placedTowers.forEach(beacon => {
      if (beacon.id !== 'boreal_beacon' || beacon === tower || beacon.disabledTimer > 0 || distance(beacon, tower) > AURA) return;
      const data = ARCTIC.towers.boreal_beacon;
      const modifiers = data.specializations.find(option => option.id === beacon.specializationId)?.modifiers || {};
      aura.lit = true;
      aura.damage = Math.max(aura.damage, modifiers.auroraDamage || data.aura);
      aura.range = Math.max(aura.range, modifiers.auroraRange || 1);
      aura.warm = aura.warm || Boolean(modifiers.auroraWarmth);
    });
    return aura;
  }
  function heatedBy(map, run, tower) {
    return map?.kind === 'heat' && run.heat.some(index => !(run.cut[index] > 0) && pipeGap(map.conduits[index].pipe, tower) <= map.warmth);
  }
  function sheltered(engine, run, tower) {
    return tower.ultimateInvulnerableTimer > 0 || run.night > 0
      || run.domes.some(dome => distance(dome, tower) <= dome.radius) || heatedBy(mapOf(engine), run, tower);
  }
  function addFrost(engine, run, tower, amount) {
    if (tower.disabledTimer > 0 || tower.frostGrace > 0 || sheltered(engine, run, tower)) return;
    const aura = beaconAura(engine, tower);
    if (aura.warm) return;
    tower.frost = (Number(tower.frost) || 0) + (amount * (aura.lit ? 0.5 : 1));
    tower.frostSince = 0;
    if (tower.frost < 100) return;
    Object.assign(tower, { frost: 0, frostGrace: FROST.frozenSeconds + FROST.graceSeconds, frozenTimer: FROST.frozenSeconds });
    hurtTower(engine, tower, 0, FROST.frozenSeconds);
    ring(run, tower.x, tower.y, 46, ICE, 0.4);
    audio.playFreeze?.();
  }
  function updateFrost(engine, run, map, dt) {
    run.patches = run.patches.filter(patch => (patch.left -= dt) > 0);
    run.patches.forEach(patch => engine.placedTowers.forEach(tower => {
      if (distance(tower, patch) <= patch.radius) addFrost(engine, run, tower, patch.frost * dt);
    }));
    engine.placedTowers.forEach(tower => {
      tower.frostGrace = Math.max(0, (Number(tower.frostGrace) || 0) - dt);
      tower.frozenTimer = Math.max(0, (Number(tower.frozenTimer) || 0) - dt);
      tower.frostSince = (Number(tower.frostSince) || 0) + dt;
      const warm = sheltered(engine, run, tower);
      if (tower.frost > 0 && (warm || tower.frostSince > FROST.thawAfter)) tower.frost = Math.max(0, tower.frost - (FROST.thaw * (warm ? 6 : 1) * dt));
      // Un conduit rallumé dégage aussi la glace déjà prise.
      if (warm && tower.frozenTimer > 0) {
        tower.frozenTimer = 0;
        tower.disabledTimer = Math.max(0, tower.disabledTimer - FROST.frozenSeconds);
      }
    });
  }

  // --- Banquise Fracturée : plaques --------------------------------------------

  const axisOf = (map, clock) => Math.floor(clock / map.period) % 2;
  const turnLeft = (map, clock) => map.period - (clock % map.period);
  // Une plaque est à quai à son tour, amarrée par un sapeur ou prise par le solstice ; coulée, elle ne l’est jamais.
  const docked = (run, map, index) => !(run.sunk[index] > 0)
    && (run.anchored[index] > 0 || run.solstice > 0 || axisOf(map, run.clock) === index % 2);
  const onLead = (map, lead, enemy, margin = 0) => {
    const { along, across } = leadOffset(lead, enemy);
    return Math.abs(along) <= 58 && Math.abs(across) <= map.thick + margin;
  };

  const FORK = 2;
  const detourOf = (map, index) => map.roads[index][1].map(([x, y]) => ({ x, y }));
  const passageOf = (map, index) => {
    const points = detourOf(map, index);
    const [x, y] = map.leads[index].far;
    return [...points.slice(0, FORK + 1), { x, y }, points[points.length - 1]];
  };

  function updateFloes(engine, run, map, dt) {
    const now = map.leads.map((_, index) => docked(run, map, index));
    const before = run.floes || { open: now, shift: now.map(open => (open ? 0 : 1)) };
    now.forEach((open, index) => { if (before.open[index] && !open) plunge(engine, run, map, index); });
    const pace = engine.prefersReducedMotion ? 1 : dt * 2;
    run.floes = {
      open: now,
      shift: before.shift.map((shift, index) => (now[index] ? Math.max(0, shift - pace) : Math.min(1, shift + pace)))
    };
    engine.enemies.forEach(enemy => {
      if (enemy.dead || enemy.isBoss || !enemy.routePolyline) return;
      const index = enemy.routeIndex;
      const lead = map.leads[index];
      if (engine.isEnemyFlying(enemy)) {
        // L’eau n’arrête pas ce qui vole.
        if (enemy.dlcPath !== 'air') { enemy.dlcPath = 'air'; enemy.routePolyline = passageOf(map, index); enemy.waypointIndex = Math.min(enemy.waypointIndex, FORK + 1); }
        return;
      }
      if (enemy.waypointIndex !== FORK + 1) return;
      const outside = distance(enemy, CENTER) > distance(lead, CENTER) + map.thick;
      if (!enemy.dlcPath) {
        enemy.dlcPath = now[index] ? 'passage' : 'detour';
        if (now[index]) enemy.routePolyline = passageOf(map, index);
      } else if (enemy.dlcPath === 'passage' && !now[index] && outside) {
        // La plaque est partie avant lui : il fait le tour.
        enemy.dlcPath = 'detour';
        enemy.routePolyline = detourOf(map, index);
      }
    });
  }

  // La plaque s’écarte : ce qui marchait dessus tombe à l’eau et regagne la rive du large.
  function plunge(engine, run, map, index) {
    const lead = map.leads[index];
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || enemy.isBoss || engine.isEnemyFlying(enemy) || enemy.routeIndex !== index || !onLead(map, lead, enemy, 6)) return;
      const out = Math.sign(lead.upright ? lead.x - CENTER.x : lead.y - CENTER.y);
      const bank = map.thick + enemy.radius + 4;
      if (lead.upright) enemy.x = lead.x + (out * bank); else enemy.y = lead.y + (out * bank);
      Object.assign(enemy, { routePolyline: detourOf(map, index), waypointIndex: FORK + 1, dlcPath: 'detour' });
      slow(enemy, map.bath.slow, map.bath.seconds);
      ring(run, enemy.x, enemy.y, 30, '#22d3ee', 0.5);
      engine.addFloatingText('À L’EAU', enemy.x, enemy.y - 34, '#a5f3fc');
      engine.damageEnemy(enemy, map.bath.damage * waveScale(engine));
    });
  }

  // --- Centrale Polaire : vent et conduits ----------------------------------------

  function frontOf(map, clock) {
    const step = Math.floor(clock / map.period);
    const time = clock % map.period;
    const calm = map.period - map.blow;
    return {
      ...map.fronts[step % map.fronts.length],
      left: Math.max(0, calm - time), blowing: time >= calm, warned: time < calm && time >= calm - map.warning
    };
  }
  const quarterOf = ({ x, y }) => (y < 385 ? (x < 600 ? 0 : 1) : (x < 600 ? 3 : 2));

  function updateFront(engine, run, map, dt) {
    const front = frontOf(map, run.clock);
    engine.placedTowers.forEach(tower => {
      if (run.zero > 0 || (front.blowing && front.hits.includes(quarterOf(tower)))) addFrost(engine, run, tower, map.frost * dt);
    });
  }

  function turnValve(engine, run, map, point) {
    if (map.kind !== 'heat') return false;
    const reach = engine.getReadableWorldSize(44, 22);
    const index = map.conduits.findIndex(({ pipe }) => distance(valveOf(pipe), point) <= reach);
    if (index < 0) return false;
    const { name } = map.conduits[index];
    if (run.cut[index] > 0) engine.showFeedback(`Conduit ${name} coupé : ${Math.ceil(run.cut[index])} s.`, '#fecaca');
    else if (run.heat.includes(index)) engine.showFeedback(`Conduit ${name} déjà chaud.`, '#fdba74');
    else {
      run.heat = [...run.heat, index].slice(-map.live);
      engine.showFeedback(`Chaleur envoyée au ${name}.`, EMBER);
      engine.announce(`Conduit ${name} chaud. Conduits actifs : ${run.heat.map(id => map.conduits[id].name).join(' et ')}.`);
      audio.playPlasma?.();
    }
    return true;
  }

  // Le sapeur prend ce que la carte lui offre : une plaque à amarrer, ou un conduit chaud à couper.
  function sabotageTarget(engine, run, enemy, cast) {
    const map = mapOf(engine);
    if (map?.kind === 'floes') return map.leads.findIndex((lead, index) => distance(lead, enemy) <= cast.range && !(run.anchored[index] > 0) && !(run.sunk[index] > 0));
    return map?.kind === 'heat' ? run.heat.find(index => !(run.cut[index] > 0) && pipeGap(map.conduits[index].pipe, enemy) <= cast.range) ?? -1 : -1;
  }
  function sabotage(engine, run, enemy, cast) {
    const index = sabotageTarget(engine, run, enemy, cast);
    if (index < 0) return;
    const map = mapOf(engine);
    const target = map.kind === 'floes' ? map.leads[index] : valveOf(map.conduits[index].pipe);
    beam(run, { from: { x: enemy.x, y: enemy.y }, to: { x: target.x, y: target.y }, life: 0.6, width: 3, outer: 'rgba(251, 146, 60, 0.6)', inner: '#ffedd5' });
    if (map.kind === 'floes') {
      run.anchored[index] = cast.anchor;
      engine.showFeedback(`Passe ${target.side} amarrée.`, RED);
    } else {
      run.cut[index] = cast.cut;
      engine.showFeedback(`Conduit ${map.conduits[index].name} coupé !`, RED);
    }
  }

  // --- Tours et arme ---------------------------------------------------------------

  const facesTower = (enemy, tower) => {
    const angle = Math.atan2(tower.y - enemy.y, tower.x - enemy.x) - (enemy.facingAngle || 0);
    return Math.cos(angle) > 0.45;
  };

  function fireIcebreaker(engine, run, { tower, target, data, modifiers, damage }) {
    const angle = Math.atan2(target.y - tower.y, target.x - tower.x);
    launch(run, {
      x: tower.x + (Math.cos(angle) * 20), y: tower.y - 8 + (Math.sin(angle) * 20), target, angle, tx: target.x, ty: target.y,
      speed: 520, color: '#bae6fd', size: 7,
      draw(ctx) {
        ctx.fillStyle = '#f0f9ff';
        ctx.strokeStyle = '#0369a1';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(13, 0);
        ctx.lineTo(-3, -7);
        ctx.lineTo(-11, 0);
        ctx.lineTo(-3, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      },
      hit(_, __, missile) {
        const impact = { x: missile.x, y: missile.y };
        const radius = data.radius * (modifiers.blastMultiplier || 1);
        let burst = false;
        [...engine.enemies].forEach(enemy => {
          if (enemy.dead || distance(enemy, impact) > radius + enemy.radius || (enemy !== target && !engine.canDefenseTargetEnemy(tower, enemy))) return;
          const brittle = enemy.slowTimer > 0 || enemy.stunTimer > 0;
          burst = burst || brittle;
          engine.damageEnemyFromDefense(tower, enemy, damage * (enemy === target ? 1 : data.splash) * (brittle ? modifiers.shatterMultiplier || data.shatter : 1));
          if (!enemy.dead) slow(enemy, enemy.isBoss ? 0.88 : modifiers.blastSlow || data.slow, data.seconds);
        });
        ring(run, impact.x, impact.y, radius, burst ? '#ffffff' : '#7dd3fc', 0.35);
        if (burst) shatter(engine, run, impact, 7);
        audio.playExplosion?.();
      }
    });
  }
  function shatter(engine, run, { x, y }, count) {
    if (engine.prefersReducedMotion || run.shards.length > 70) return;
    for (let index = 0; index < count; index++) run.shards.push({ x, y, angle: ((TAU * index) / count) + (index * 0.7), speed: 90 + ((index * 53) % 70), life: 0.45, total: 0.45 });
  }

  function fireBeacon(engine, run, { tower, data, damage }) {
    engine.getEnemiesInRange(tower.x, tower.y, tower.range, tower)
      .sort((left, right) => distance(left, tower) - distance(right, tower)).slice(0, data.arcs)
      .forEach((enemy, index) => {
        beam(run, {
          from: { x: tower.x, y: tower.y }, to: enemy, lift: 14, life: 0.22, width: 2,
          outer: index % 2 ? 'rgba(232, 121, 249, 0.55)' : 'rgba(74, 222, 128, 0.55)', inner: '#f7fee7'
        });
        engine.damageEnemyFromDefense(tower, enemy, damage);
      });
    audio.playPlasma?.();
  }

  function fireLaser(engine, run, { weapon, target, data, damage, muzzle, angle }) {
    const evolved = weapon.isEvolved === true;
    const ray = (heading, power, colors, width) => {
      const from = {
        x: engine.citadel.x + (Math.cos(heading) * engine.citadelOutset), y: engine.citadel.y + (Math.sin(heading) * engine.citadelOutset)
      };
      const to = { x: from.x + (Math.cos(heading) * data.range), y: from.y + (Math.sin(heading) * data.range) };
      beam(run, { from, to, life: 0.2, width, ...colors });
      [...engine.enemies].forEach(enemy => {
        if (enemy.dead || enemy.stealthTimer > 0 || engine.distToSegment(enemy, from, to) > enemy.radius + data.width) return;
        engine.damageEnemy(enemy, power);
        if (!enemy.dead) slow(enemy, enemy.isBoss ? 0.95 : data.slow, data.seconds);
      });
    };
    ray(angle, damage, { outer: evolved ? 'rgba(74, 222, 128, 0.5)' : 'rgba(125, 211, 252, 0.5)', inner: '#f0f9ff' }, evolved ? 5 : 3.5);
    if (evolved) {
      engine.enemies.filter(enemy => enemy !== target && !enemy.dead && inArena(engine, enemy))
        .sort((left, right) => distance(left, engine.citadel) - distance(right, engine.citadel)).slice(0, data.crown.rays)
        .forEach((enemy, index) => ray(
          Math.atan2(enemy.y - engine.citadel.y, enemy.x - engine.citadel.x), damage * data.crown.damage,
          { outer: index % 2 ? 'rgba(74, 222, 128, 0.5)' : 'rgba(232, 121, 249, 0.5)', inner: '#fdf4ff' }, 2.5
        ));
    }
    run.muzzle = { ...muzzle, angle, evolved, life: 0.3 };
    audio.playPlasma?.();
  }

  // --- Héroïnes ----------------------------------------------------------------------

  function castHammer(engine, run, { x, y }, effect) {
    run.crevasses.push({ x, y, radius: effect.radius, left: effect.seconds, total: effect.seconds, slow: effect.slow, seed: Math.round(x + y) });
    ring(run, x, y, effect.radius, ICE, 0.5);
    shatter(engine, run, { x, y }, 14);
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || distance(enemy, { x, y }) > effect.radius + enemy.radius) return;
      if (!engine.isEnemyFlying(enemy)) engine.applyEnemyStun(enemy, effect.stun);
      engine.damageEnemy(enemy, effect.damage * waveScale(engine));
    });
    const map = mapOf(engine);
    if (map?.kind !== 'floes') return;
    map.leads.forEach((lead, index) => {
      if (distance(lead, { x, y }) > effect.radius) return;
      run.sunk[index] = effect.sink;
      run.anchored[index] = 0;
      engine.showFeedback(`Plaque ${lead.side} coulée : ${effect.sink} s de détour.`, GREEN);
    });
  }

  function densest(engine, radius) {
    const inside = engine.enemies.filter(enemy => !enemy.dead && inArena(engine, enemy));
    const weight = enemy => inside.filter(other => distance(other, enemy) <= radius).length + (enemy.isBoss ? 4 : 0);
    return inside.map(enemy => ({ enemy, score: weight(enemy) })).sort((left, right) => right.score - left.score)[0]?.enemy || null;
  }

  function castRift(engine, run, effect) {
    const focus = densest(engine, 150) || { x: 900, y: 370 };
    const angle = Math.atan2(focus.y - CENTER.y, focus.x - CENTER.x);
    const at = reach => ({ x: CENTER.x + (Math.cos(angle) * reach), y: CENTER.y + (Math.sin(angle) * reach) });
    run.rift = { from: at(engine.citadel.radius * 0.8), to: at(effect.length), left: effect.seconds, total: effect.seconds, timer: effect.tick };
    [...engine.enemies].forEach(enemy => {
      if (!inRift(engine, run.rift, enemy)) return;
      const flying = engine.isEnemyFlying(enemy);
      if (!flying) engine.applyEnemyStun(enemy, effect.stun);
      engine.damageEnemy(enemy, effect.damage * (flying ? 0.5 : 1) * waveScale(engine));
    });
  }
  const inRift = (engine, rift, enemy) => !enemy.dead && engine.distToSegment(enemy, rift.from, rift.to) <= enemy.radius + ARCTIC.heroes.astrid.ultimate.width;

  // Crevasses et faille : ce qui est au sol s’y enlise, ce qui vole passe.
  function updateGround(engine, run, map, dt) {
    run.crevasses = run.crevasses.filter(crack => (crack.left -= dt) > 0);
    run.crevasses.forEach(crack => engine.enemies.forEach(enemy => {
      if (!enemy.dead && !engine.isEnemyFlying(enemy) && distance(enemy, crack) <= crack.radius) slow(enemy, enemy.isBoss ? 0.85 : crack.slow, 0.3);
    }));
    if (run.muzzle && (run.muzzle.life -= dt) <= 0) run.muzzle = null;
    const { rift } = run;
    if (!rift) return;
    const effect = ARCTIC.heroes.astrid.ultimate;
    rift.left -= dt;
    rift.timer -= dt;
    const bites = rift.timer <= 0;
    if (bites) rift.timer += effect.tick;
    [...engine.enemies].forEach(enemy => {
      if (engine.isEnemyFlying(enemy) || !inRift(engine, rift, enemy)) return;
      slow(enemy, enemy.isBoss ? 0.8 : effect.slow, 0.4);
      if (bites) engine.damageEnemy(enemy, effect.bite * waveScale(engine));
    });
    if (rift.left <= 0) run.rift = null;
  }

  function castDome(engine, run, { x, y }, effect) {
    run.domes.push({ x, y, radius: effect.radius, left: effect.seconds, total: effect.seconds });
    ring(run, x, y, effect.radius, GREEN, 0.7);
  }
  function updateDomes(engine, run, dt) {
    run.domes = run.domes.filter(dome => (dome.left -= dt) > 0);
    run.domes.forEach(dome => {
      engine.placedTowers.forEach(tower => {
        if (distance(tower, dome) > dome.radius) return;
        tower.ultimateInvulnerableTimer = Math.max(Number(tower.ultimateInvulnerableTimer) || 0, 0.12);
        Object.assign(tower, { disabledTimer: 0, frozenTimer: 0, frost: 0 });
      });
      engine.enemies.forEach(enemy => {
        if (!enemy.dead && distance(enemy, dome) <= dome.radius) slow(enemy, enemy.isBoss ? 0.9 : ARCTIC.heroes.katya.active.slow, 0.3);
      });
      engine.enemyBullets = engine.enemyBullets.filter(bullet => distance(bullet, dome) > dome.radius);
    });
  }

  function castNight(engine, run, effect) {
    run.night = effect.seconds;
    engine.showTacticalBanner('NUIT POLAIRE', 'ILS AVANCENT À L’AVEUGLE', 'Aucune incantation avant l’aube, dans six secondes.', 'amber', 2800);
  }
  function breakDawn(engine, run) {
    const { damage } = ARCTIC.heroes.katya.ultimate;
    ring(run, CENTER.x, CENTER.y, 620, GREEN, 0.9);
    [...engine.enemies].forEach((enemy, index) => {
      if (enemy.dead || !inArena(engine, enemy)) return;
      if (index < 24) {
        beam(run, {
          from: { x: enemy.x + 18, y: enemy.y - 190 }, to: { x: enemy.x, y: enemy.y }, life: 0.5, width: 5,
          outer: index % 2 ? 'rgba(232, 121, 249, 0.5)' : 'rgba(74, 222, 128, 0.5)', inner: '#f7fee7'
        });
      }
      engine.damageEnemy(enemy, damage * waveScale(engine));
    });
  }

  // --- Boss --------------------------------------------------------------------------

  // Phase 1 de Skadi : son voile tient tant qu’une phalène vole.
  const veiled = (engine, enemy) => enemy.type === 'skadi_prism' && (enemy.bossPhase || 1) === 1
    && engine.enemies.some(other => other.type === MOTH && !other.dead && inArena(engine, other));
  function raiseVeil(engine, run, boss, signature) {
    for (let index = 0; index < signature.moths; index++) {
      engine.spawnEnemy(MOTH, boss.routeIndex, {
        x: boss.x, y: boss.y + (index ? 80 : -80), waypointIndex: boss.waypointIndex, hpMultiplier: signature.mothHp, countForWave: false
      });
    }
    engine.showTacticalBanner('VOILE BORÉAL', 'SKADI SE CACHE DANS L’AURORE', 'Abattez ses phalènes : le voile tombe avec la dernière.', 'danger', 3200);
  }
  // Les zones que le socle vient d’annoncer déposent aussi du gel.
  function frostStrikes(engine, run, boss, signature) {
    const chill = (_, __, zone) => {
      engine.placedTowers.forEach(tower => { if (zoneHolds(engine, zone, tower)) addFrost(engine, run, tower, signature.frost); });
      if (zone.x2 === undefined) shatter(engine, run, zone, 8);
    };
    run.strikes.forEach(zone => {
      if (zone.source !== boss || zone.label !== signature.label || zone.then) return;
      zone.then = chill;
      zone.icicle = signature.kind === 'towers';
    });
  }
  const zoneHolds = (engine, zone, tower) => (zone.x2 === undefined
    ? distance(zone, tower) <= zone.radius : engine.distToSegment(tower, zone, { x: zone.x2, y: zone.y2 }) <= zone.width);
  function freezeFloes(engine, run, boss, signature, ...rest) {
    frostStrikes(engine, run, boss, signature, ...rest);
    if (mapOf(engine)?.kind !== 'floes') return;
    run.solstice = signature.windup + signature.seconds;
    engine.showTacticalBanner('SOLSTICE GELÉ', 'TOUTES LES PASSES S’OUVRENT', 'Les plaques sont prises. Le marteau d’Astrid peut encore les couler.', 'danger', 3200);
  }
  // Un éventail de lames qui balaie devant elle, l’une après l’autre.
  function breakAurora(engine, run, boss, signature, common) {
    const heading = Math.atan2(CENTER.y - boss.y, CENTER.x - boss.x);
    for (let index = 0; index < signature.blades; index++) {
      const angle = heading + (signature.spread * ((index / (signature.blades - 1)) - 0.5));
      strike(engine, run, {
        ...common, label: index ? '' : signature.label, color: index % 2 ? GREEN : MAGENTA, x: boss.x, y: boss.y,
        x2: boss.x + (Math.cos(angle) * signature.reach), y2: boss.y + (Math.sin(angle) * signature.reach),
        width: signature.width, wait: index * signature.stagger,
        then: (_, __, zone) => engine.placedTowers.forEach(tower => { if (zoneHolds(engine, zone, tower)) addFrost(engine, run, tower, signature.frost); })
      });
    }
    boss.dlcHold = signature.windup + (signature.blades * signature.stagger);
  }
  function absoluteZero(engine, run, boss, signature, common) {
    strike(engine, run, {
      ...common, x: CENTER.x, y: CENTER.y, radius: signature.radius, citadel: signature.citadel,
      then() {
        run.heat = [];
        run.zero = signature.seconds;
        engine.showTacticalBanner('ZÉRO POLAIRE', 'CONDUITS ÉTEINTS', 'Le gel vient de partout : rouvrez deux vannes.', 'danger', 3200);
      }
    });
    boss.dlcHold = signature.windup;
  }

  // --- Accessoires des unités sans dessin ------------------------------------------------
  // Repère du socle : centre de l’unité, 10 unités = son rayon, marche vers la droite.

  const sway = (enemy, engine, speed = 6) => (engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * speed) + (Number(enemy.animationPhase) || 0)));
  function shape(ctx, points, fill, stroke = null, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  // Remplissage à deux tons, du haut clair au bas sombre, pour rester dans le relief des planches peintes.
  function solid(ctx, points, light, dark, edge) {
    const ys = points.map(point => point[1]);
    const tone = ctx.createLinearGradient(0, Math.min(...ys), 0, Math.max(...ys));
    tone.addColorStop(0, light);
    tone.addColorStop(1, dark);
    shape(ctx, points, tone, edge, 0.45);
  }
  function halo(ctx, x, y, radius, color) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, '#ffffff');
    light.addColorStop(0.35, color);
    light.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = light;
    circle(ctx, x, y, radius);
    ctx.fill();
  }
  const icicle = (ctx, x, y, dx, dy, width) => {
    const length = Math.hypot(dx, dy);
    const nx = (-dy / length) * width;
    const ny = (dx / length) * width;
    solid(ctx, [[x + nx, y + ny], [x + dx, y + dy], [x - nx, y - ny]], '#ffffff', '#7dd3fc', '#0c4a6e');
  };

  function drawHoundSpines(ctx) {
    // Une crête de glaçons couchés vers l’arrière.
    [[-8, 0, -5, -5], [-5, -2, -4, -8], [-1, -3, -4, -9], [3, -2, -3, -7]].forEach(([x, y, dx, dy]) => icicle(ctx, x, y, dx, dy, 1.5));
  }
  function drawPlow(ctx) {
    // L’étrave : une lame d’acier bombée, bordée de glace.
    solid(ctx, [[6, -8.5], [9.5, -8], [13.5, 0], [10.5, 7.5], [6.5, 8.5], [8.6, 4], [9.4, 0], [8.6, -4]], '#f1f5f9', '#64748b', '#0f172a');
    solid(ctx, [[9.5, -8], [13.5, 0], [10.5, 7.5], [11.6, 0]], '#94a3b8', '#334155', null);
    ctx.fillStyle = EMBER;
    [[7.6, -6.4], [7.8, 5]].forEach(([x, y]) => ctx.fillRect(x, y, 2.4, 1.3));
    [[7.5, 8.2, -0.5, 4], [9.6, 7.6, 0.4, 3]].forEach(([x, y, dx, dy]) => icicle(ctx, x, y, dx, dy, 0.9));
  }
  function drawDroneRotors(ctx, enemy, engine) {
    const blur = engine.prefersReducedMotion ? 1 : 0.75 + (0.25 * Math.abs(sway(enemy, engine, 26)));
    [-8.5, 8.5].forEach(x => {
      ctx.strokeStyle = '#0f2f3d';
      ctx.lineWidth = 1;
      line(ctx, { x, y: -5.4 }, { x: x * 0.62, y: -1.5 });
      ctx.fillStyle = 'rgba(236, 254, 255, 0.6)';
      ctx.lineWidth = 0.4;
      ctx.beginPath();
      ctx.ellipse(x, -5.8, 5.2 * blur, 1.3, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
    // La buse, dont le givre gonfle pendant l’incantation.
    halo(ctx, 0, 5.5, enemy.dlcCast.windup > 0 ? 5.5 : 2.4, '#22d3ee');
  }
  function drawSapperTools(ctx, enemy, engine) {
    // Bonbonnes orange au dos, lance thermique en avant.
    [-7.6, -5].forEach(x => {
      const tank = ctx.createLinearGradient(x, 0, x + 2.4, 0);
      tank.addColorStop(0, '#7c2d12');
      tank.addColorStop(0.4, '#fb923c');
      tank.addColorStop(1, '#9a3412');
      ctx.fillStyle = tank;
      ctx.strokeStyle = '#1c0a04';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.ellipse(x + 1.2, -2.5, 1.5, 4.6, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    });
    ctx.lineCap = 'round';
    [['#0f172a', 1.7], ['#94a3b8', 0.8]].forEach(([color, width]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      line(ctx, { x: -3, y: 1 }, { x: 10, y: -2.5 });
    });
    halo(ctx, 11, -2.8, enemy.dlcCast.windup > 0 ? 5.5 + sway(enemy, engine, 20) : 2.2, '#fb923c');
  }
  function drawIceBlock(ctx, enemy) {
    if (enemy.dlcBlock > 0) {
      const crackShare = 1 - (enemy.dlcBlock / ARCTIC.enemies[REVENANT].block.seconds);
      const block = ctx.createLinearGradient(-8, -10, 8, 10);
      block.addColorStop(0, 'rgba(240, 249, 255, 0.8)');
      block.addColorStop(0.5, 'rgba(125, 211, 252, 0.42)');
      block.addColorStop(1, 'rgba(14, 116, 144, 0.65)');
      shape(ctx, [[-7, -8.5], [1, -11], [8, -7.5], [9, 5], [3.5, 9.5], [-6.5, 8], [-8.8, 0]], block, '#f0f9ff', 0.7);
      shape(ctx, [[1, -11], [8, -7.5], [3.5, -5], [-7, -8.5]], 'rgba(255, 255, 255, 0.5)');
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      ctx.lineWidth = 0.5;
      line(ctx, { x: 3.5, y: -5 }, { x: 3.5, y: 9.5 });
      // Les fêlures montent à mesure qu’il va se relever.
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(1, 9);
      ctx.lineTo(-1.5, 9 - (6 * crackShare));
      ctx.lineTo(1.5, 9 - (12 * crackShare));
      ctx.lineTo(-2, 9 - (18 * crackShare));
      ctx.stroke();
      return;
    }
    // Debout : linceul raidi, glaçons aux épaules et à l’ourlet.
    [[-4, -2, -2.5, -5], [4, -2, 2.5, -5], [-3, 4, -1, 5], [0.5, 5, 0, 5], [3.5, 4, 1, 4.5]].forEach(([x, y, dx, dy]) => icicle(ctx, x, y, dx, dy, 1));
  }
  function drawHowitzerIce(ctx, enemy) {
    // Couronne de glace au bout du tube, chargée pendant la visée.
    [[4, -8, -1.5, -4.5], [6, -7.5, 1.5, -5.5], [8, -6, 4.5, -3.5], [7, -3.5, 5, 0.5]].forEach(([x, y, dx, dy]) => icicle(ctx, x, y, dx, dy, 1.2));
    if (enemy.dlcCast.windup > 0) halo(ctx, 8.5, -7.5, 6, '#38bdf8');
  }
  function drawMothTrail(ctx, enemy, engine) {
    // Deux rubans d’aurore qui s’effacent derrière elle.
    [['74, 222, 128', -1.5], ['232, 121, 249', 2]].forEach(([tone, y], index) => {
      const bend = sway(enemy, engine, 3 + index) * 3.5;
      const ribbon = ctx.createLinearGradient(-4, 0, -22, 0);
      ribbon.addColorStop(0, `rgba(${tone}, 0.95)`);
      ribbon.addColorStop(1, `rgba(${tone}, 0)`);
      ctx.fillStyle = ribbon;
      ctx.beginPath();
      ctx.moveTo(-4, y - 1.6);
      ctx.bezierCurveTo(-10, y - 2 - bend, -16, y - 1 + bend, -22, y - bend);
      ctx.bezierCurveTo(-16, y + 2.4 + bend, -10, y + 2 - bend, -4, y + 1.6);
      ctx.fill();
    });
  }
  function drawSlabs(ctx, enemy) {
    const rooted = enemy.dlcCast.windup > 0;
    // Dalles de béton dressées sur le dos ; ancré, elles glissent devant lui et l’enferment.
    [[-7, 4, 9], [-3.4, 4.4, 12], [0.8, 3.8, 8]].forEach(([x, width, height]) => {
      const y = rooted ? 6 - height : 2.6 - height;
      const spread = rooted ? (x + 1.5) * 1.25 : x;
      solid(ctx, [[spread, y + height], [spread, y + 1.2], [spread + 1, y], [spread + width, y], [spread + width, y + height]], '#7b8797', '#273142', '#0b1220');
      shape(ctx, [[spread, y + 1.4], [spread + 1, y - 0.4], [spread + width, y - 0.4], [spread + width, y + 0.9], [spread + (width * 0.5), y + 1.5]], '#f8fafc');
      ctx.fillStyle = rooted ? MAGENTA : GREEN;
      ctx.fillRect(spread + (width / 2) - 0.35, y + 2.8, 0.8, height - 4.2);
    });
  }

  // --- Dessin du décor ----------------------------------------------------------------------

  // La plaque est découpée dans la peinture de la carte : même glace, même lumière, même tranche.
  const FLOE = [
    [322, 702], [335, 696], [352, 692], [370, 681], [390, 680], [402, 690], [417, 697], [430, 701], [440, 714], [438, 737], [421, 741],
    [408, 745], [395, 750], [384, 754], [376, 745], [362, 738], [356, 728], [345, 729], [333, 721], [323, 713]
  ];
  const FLOE_AT = { x: 381, y: 712 };
  let floePlate = null;
  function floeImage(engine) {
    const spec = root.INFERNAL_CITY_DLC_ART?.assets['maps/arctic_banquise_fracturee'];
    const image = engine.spriteAtlasImages?.[spec?.src];
    if (floePlate || !image || !engine.isSpriteReady(image)) return floePlate;
    const zoom = image.naturalWidth / 1200;
    const canvas = document.createElement('canvas');
    canvas.width = 260;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(65 - FLOE_AT.x, 40 - FLOE_AT.y);
    ctx.beginPath();
    FLOE.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(image, 316 * zoom, 672 * zoom, 130 * zoom, 90 * zoom, 316, 672, 130, 90);
    floePlate = canvas;
    return floePlate;
  }

  // Bord irrégulier d’un chenal, identique d’une image à l’autre.
  function leadPath(ctx, map, lead, grow = 0) {
    const jag = (index, side) => (Math.sin((index * 2.7) + (side * 1.9) + lead.x) * 5) + (Math.sin((index * 5.1) + lead.y) * 3);
    const points = [];
    for (let index = 0; index <= 12; index++) points.push([-map.half + ((index * map.half) / 6), -map.thick - grow - jag(index, 1)]);
    points.push([map.half + 16 + grow, 0]);
    for (let index = 12; index >= 0; index--) points.push([-map.half + ((index * map.half) / 6), map.thick + grow + jag(index, 2)]);
    points.push([-map.half - 16 - grow, 0]);
    ctx.beginPath();
    points.forEach(([along, across], index) => {
      const [x, y] = lead.upright ? [lead.x + across, lead.y + along] : [lead.x + along, lead.y + across];
      if (index) ctx.lineTo(x, y); else ctx.moveTo(x, y);
    });
    ctx.closePath();
  }

  function drawFloes(engine, run, map) {
    const { ctx } = engine;
    const state = run.floes || { open: map.leads.map((_, index) => docked(run, map, index)), shift: map.leads.map((_, index) => (docked(run, map, index) ? 0 : 1)) };
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock;
    map.leads.forEach((lead, index) => {
      // Le chemin que prendra la prochaine troupe au sol.
      ctx.strokeStyle = state.open[index] ? '#be123c' : '#166534';
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.setLineDash([2, 14]);
      ctx.lineDashOffset = -time * 22;
      ctx.beginPath();
      (state.open[index] ? passageOf(map, index) : detourOf(map, index)).slice(1).forEach((point, step) => (step ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      ctx.globalAlpha = 1;
    });
    map.leads.forEach((lead, index) => {
      // La banquise a une épaisseur : lèvre givrée, tranche bleue côté nord, puis l’eau noire en contrebas.
      leadPath(ctx, map, lead, 2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
      ctx.fill();
      leadPath(ctx, map, lead);
      const cliff = ctx.createLinearGradient(0, lead.y - (lead.upright ? map.half : map.thick), 0, lead.y + (lead.upright ? map.half : map.thick));
      cliff.addColorStop(0, '#5fb4d3');
      cliff.addColorStop(1, '#1c7f97');
      ctx.fillStyle = cliff;
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.translate(0, 11);
      leadPath(ctx, map, lead);
      ctx.translate(0, -11);
      ctx.fillStyle = NIGHT;
      ctx.fill();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.55)';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      for (let wavelet = 0; wavelet < 7; wavelet++) {
        const along = -map.half + 14 + (wavelet * 34);
        const across = (Math.sin((wavelet * 2.3) + (time * 0.8)) * 11);
        const [x, y] = lead.upright ? [lead.x + across, lead.y + along] : [lead.x + along, lead.y + across];
        ctx.globalAlpha = 0.35;
        line(ctx, { x: x - 9, y }, { x: x + 9, y: y + 1 });
      }
      ctx.restore();
      ctx.globalAlpha = 1;
      const shift = state.shift[index] * map.slide * lead.drift;
      const at = lead.upright ? { x: lead.x, y: lead.y + shift } : { x: lead.x + shift, y: lead.y };
      const plate = floeImage(engine);
      ctx.save();
      if (run.sunk[index] > 0) ctx.globalAlpha = 0.28;
      if (plate) ctx.drawImage(plate, at.x - 65, at.y - 42, 130, 90);
      else {
        ctx.fillStyle = ICE;
        ctx.beginPath();
        ctx.ellipse(at.x, at.y, 56, 28, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      if (run.anchored[index] > 0) {
        // Deux câbles tendus d’une rive à l’autre.
        ctx.strokeStyle = EMBER;
        ctx.lineWidth = 3;
        [-26, 26].forEach(along => (lead.upright
          ? line(ctx, { x: lead.x - 42, y: lead.y + along }, { x: lead.x + 42, y: lead.y + along })
          : line(ctx, { x: lead.x + along, y: lead.y - 42 }, { x: lead.x + along, y: lead.y + 42 })));
      }
    });
  }

  function drawPlant(engine, run, map) {
    const { ctx } = engine;
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock;
    map.conduits.forEach(({ pipe }, index) => {
      const cut = run.cut[index] > 0;
      const hot = run.heat.includes(index) && !cut;
      const trace = () => {
        ctx.beginPath();
        pipe.forEach(([x, y], corner) => (corner ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      };
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (hot) {
        // La zone protégée se lit d’un coup d’œil.
        trace();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.13)';
        ctx.lineWidth = map.warmth * 2;
        ctx.stroke();
      }
      [['#020617', 24], ['#475569', 19], ['#1e293b', 11], [hot ? '#f97316' : '#334155', 6]].forEach(([color, width]) => {
        trace();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      });
      if (hot) {
        ctx.setLineDash([12, 16]);
        ctx.lineDashOffset = -time * 34;
        trace();
        ctx.strokeStyle = '#fef3c7';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;
      }
      // Colliers de fixation.
      segments(pipe).forEach(([from, to]) => [0.35, 0.75].forEach(t => {
        const angle = Math.atan2(to[1] - from[1], to[0] - from[0]);
        ctx.save();
        ctx.translate(from[0] + ((to[0] - from[0]) * t), from[1] + ((to[1] - from[1]) * t));
        ctx.rotate(angle);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-3, -12, 6, 24);
        ctx.restore();
      }));
      const valve = valveOf(pipe);
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = cut ? RED : (hot ? EMBER : '#cbd5e1');
      ctx.lineWidth = 5;
      circle(ctx, valve.x, valve.y, 27);
      ctx.fill();
      ctx.stroke();
      ctx.save();
      ctx.translate(valve.x, valve.y);
      ctx.rotate(hot ? Math.PI / 4 : 0);
      ctx.lineWidth = 5;
      [0, Math.PI / 2].forEach(angle => line(ctx, { x: -Math.cos(angle) * 17, y: -Math.sin(angle) * 17 }, { x: Math.cos(angle) * 17, y: Math.sin(angle) * 17 }));
      ctx.fillStyle = ctx.strokeStyle;
      circle(ctx, 0, 0, 7);
      ctx.fill();
      ctx.restore();
    });
  }

  // Le front : un voile blanc qui entre par son bord, puis des traits de neige couchés par le vent.
  function drawFront(engine, run, map) {
    if (!engine.waveActive) return;
    const front = frontOf(map, run.clock);
    const { ctx } = engine;
    const everywhere = run.zero > 0;
    if (!front.blowing && !front.warned && !everywhere) return;
    const side = map.fronts.findIndex(entry => entry.name === front.name);
    const box = everywhere ? [0, 0, 1200, 800] : [[0, 0, 1200, 385], [600, 0, 600, 800], [0, 385, 1200, 415], [0, 0, 600, 800]][side];
    const ends = everywhere ? [600, 0, 600, 800] : [[600, 0, 600, 385], [1200, 385, 600, 385], [600, 800, 600, 385], [0, 385, 600, 385]][side];
    const strength = front.blowing || everywhere ? 1 : 0.45 * (1 - (front.left / map.warning)) + 0.15;
    const veil = ctx.createLinearGradient(...ends);
    veil.addColorStop(0, 'rgba(224, 242, 254, 0.5)');
    veil.addColorStop(1, everywhere ? 'rgba(224, 242, 254, 0.5)' : 'rgba(224, 242, 254, 0.12)');
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.fillStyle = veil;
    ctx.fillRect(...box);
    if (front.blowing || everywhere) {
      ctx.beginPath();
      ctx.rect(...box);
      ctx.clip();
      const heading = [Math.PI / 2, Math.PI, -Math.PI / 2, 0][side];
      const time = engine.prefersReducedMotion ? 0 : engine.animationClock * 620;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.lineCap = 'round';
      ctx.globalAlpha = 0.6;
      for (let index = 0; index < 70; index++) {
        const travel = (time + (index * 167)) % (everywhere ? 1300 : (side % 2 ? 680 : 470));
        const across = (index * 223) % 1200;
        const [x, y] = [[across, travel - 40], [1240 - travel, across * 0.67], [across, 840 - travel], [travel - 40, across * 0.67]][side];
        line(ctx, { x, y }, { x: x - (Math.cos(heading) * 38), y: y - (Math.sin(heading) * 38) });
      }
    }
    ctx.restore();
  }

  function drawGroundEffects(engine, run) {
    const { ctx } = engine;
    run.patches.forEach(({ x, y, radius, left, total }) => {
      ctx.globalAlpha = 0.5 * Math.min(1, left / (total * 0.4));
      ctx.fillStyle = ICE;
      circle(ctx, x, y, radius);
      ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    ctx.globalAlpha = 1;
    run.crevasses.forEach(({ x, y, radius, left, total, seed }) => {
      const fade = Math.min(1, left / (total * 0.3));
      for (let arm = 0; arm < 7; arm++) {
        const angle = ((TAU * arm) / 7) + (seed % 6);
        const bend = Math.sin(seed + (arm * 3)) * 0.35;
        const middle = { x: x + (Math.cos(angle + bend) * radius * 0.5), y: y + (Math.sin(angle + bend) * radius * 0.5) };
        const tip = { x: x + (Math.cos(angle) * radius), y: y + (Math.sin(angle) * radius) };
        crack(ctx, [{ x, y }, middle, tip], 17, fade);
      }
    });
    if (run.rift) {
      const { from, to: end, left, total } = run.rift;
      // Le dessin s’effile avant le bord du terrain ; la zone d’effet, elle, va au bout.
      const reachX = end.x < from.x ? (from.x - 50) / (from.x - end.x) : (1150 - from.x) / Math.max(1, end.x - from.x);
      const reachY = end.y < from.y ? (from.y - 40) / (from.y - end.y) : (760 - from.y) / Math.max(1, end.y - from.y);
      const share = Math.max(0.2, Math.min(1, reachX, reachY));
      const to = { x: from.x + ((end.x - from.x) * share), y: from.y + ((end.y - from.y) * share) };
      const points = [];
      for (let index = 0; index <= 22; index++) {
        const t = index / 22;
        const off = index % 22 ? (Math.sin(index * 2.6) * 9) + (Math.sin(index * 0.8) * 9) : 0;
        const angle = Math.atan2(to.y - from.y, to.x - from.x) + (Math.PI / 2);
        points.push({ x: from.x + ((to.x - from.x) * t) + (Math.cos(angle) * off), y: from.y + ((to.y - from.y) * t) + (Math.sin(angle) * off) });
      }
      crack(ctx, points, 42, Math.min(1, left / (total * 0.2)));
      // Des fêlures en partent, de part et d’autre.
      [4, 8, 12, 16].forEach((at, branch) => {
        const heading = Math.atan2(to.y - from.y, to.x - from.x) + (branch % 2 ? 0.9 : -0.9);
        const reach = 58 - (branch * 7);
        const root = points[at];
        crack(ctx, [0, 0.5, 1].map(t => ({
          x: root.x + (Math.cos(heading + (t * 0.4)) * reach * t), y: root.y + (Math.sin(heading + (t * 0.4)) * reach * t)
        })), 15, Math.min(1, left / (total * 0.2)));
      });
    }
    ctx.globalAlpha = 1;
    engine.enemies.forEach(enemy => {
      if (enemy.type !== MOTH || enemy.dead) return;
      const { radius } = ARCTIC.enemies[MOTH].aurora;
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = MAGENTA;
      circle(ctx, enemy.x, enemy.y, radius);
      ctx.fill();
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = '#c026d3';
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    run.domes.forEach(({ x, y, radius, left, total }) => {
      const dome = ctx.createRadialGradient(x, y, radius * 0.5, x, y, radius);
      dome.addColorStop(0, 'rgba(74, 222, 128, 0.06)');
      dome.addColorStop(0.8, 'rgba(74, 222, 128, 0.24)');
      dome.addColorStop(1, 'rgba(232, 121, 249, 0.5)');
      ctx.globalAlpha = Math.min(1, left / (total * 0.15));
      ctx.fillStyle = dome;
      circle(ctx, x, y, radius);
      ctx.fill();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    run.rings.forEach(({ x, y, radius, color, life, total }) => {
      const spread = engine.prefersReducedMotion ? 1 : 1 - (life / total);
      ctx.strokeStyle = color;
      ctx.globalAlpha = (life / total) * 0.9;
      ctx.lineWidth = 5;
      circle(ctx, x, y, Math.max(1, radius * spread));
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
  }

  // Une fente aux bords déchiquetés, effilée aux deux bouts : lèvre givrée, tranche bleue, gouffre, lueur au fond.
  function crack(ctx, points, width, fade) {
    const outline = (share, drop) => {
      const sides = [-1, 1].map(side => points.map((point, index) => {
        const before = points[Math.max(0, index - 1)];
        const after = points[Math.min(points.length - 1, index + 1)];
        const angle = Math.atan2(after.y - before.y, after.x - before.x) + (Math.PI / 2);
        const t = index / (points.length - 1);
        const reach = (width / 2) * share * Math.min(1, 0.15 + (3.2 * Math.min(t + 0.12, 1 - t))) * (0.78 + (0.3 * Math.sin((index * 3.7) + (side * 1.3))));
        return [point.x + (Math.cos(angle) * reach * side), point.y + (Math.sin(angle) * reach * side) + drop];
      }));
      return [...sides[0], ...sides[1].reverse()];
    };
    ctx.globalAlpha = fade;
    ctx.lineJoin = 'round';
    shape(ctx, outline(1, 0), '#4aa3c7', '#f0f9ff', Math.max(1.5, width * 0.07));
    shape(ctx, outline(0.8, width * 0.09), '#06162b');
    ctx.globalAlpha = fade * 0.35;
    shape(ctx, outline(0.42, width * 0.12), GREEN);
    ctx.globalAlpha = fade * 0.9;
    shape(ctx, outline(0.12, width * 0.12), '#bbf7d0');
  }

  // Rideaux d’aurore : une bande dégradée préparée une fois, posée en lamelles qui ondulent.
  let curtains = null;
  function curtainImages() {
    if (!curtains) {
      curtains = ['74, 222, 128', '232, 121, 249'].map(tone => {
        const canvas = document.createElement('canvas');
        canvas.width = 2;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');
        const fall = ctx.createLinearGradient(0, 0, 0, 128);
        fall.addColorStop(0, `rgba(${tone}, 0)`);
        fall.addColorStop(0.7, `rgba(${tone}, 0.5)`);
        fall.addColorStop(0.92, `rgba(${tone}, 0.85)`);
        fall.addColorStop(1, `rgba(${tone}, 0)`);
        ctx.fillStyle = fall;
        ctx.fillRect(0, 0, 2, 128);
        return canvas;
      });
    }
    return curtains;
  }
  function drawAurora(engine, run) {
    const { ctx } = engine;
    if (run.night > 0) {
      ctx.fillStyle = 'rgba(3, 7, 24, 0.16)';
      ctx.fillRect(-1200, -800, 3600, 2400);
    }
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock * 0.35;
    const images = curtainImages();
    const strong = run.night > 0 ? 2 : 1;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    [[0, 40, 90, 560, 0], [1, 640, 80, 520, 2.1], [1, 30, 640, 420, 4], [0, 760, 650, 420, 5.3]].forEach(([tone, x, y, width, phase]) => {
      for (let strip = 0; strip < 26; strip++) {
        const t = strip / 26;
        const lift = Math.sin((t * 5) + time + phase) * 26;
        const height = 120 + (Math.sin((t * 9) - (time * 1.6) + phase) * 34);
        ctx.globalAlpha = Math.min(0.5, 0.17 * strong * Math.sin(Math.PI * t) * (0.7 + (0.3 * Math.sin((t * 14) + (time * 2.4)))));
        ctx.drawImage(images[tone], x + (t * width), y + lift - height, (width / 26) + 0.5, height);
      }
    });
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawAir(engine, run) {
    const { ctx } = engine;
    if (run.muzzle) {
      const { x, y, angle, evolved, life } = run.muzzle;
      drawWeaponSprite(engine, run, { x, y, angle, evolved, frame: Math.max(0, Math.min(3, Math.floor(life * 12))), size: engine.getReadableWorldSize(evolved ? 74 : 56, 30) });
    }
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1;
    run.shards.forEach(({ x, y, angle, speed, life, total }) => {
      const reach = speed * (total - life) * 1.6;
      ctx.save();
      ctx.globalAlpha = life / total;
      ctx.translate(x + (Math.cos(angle) * reach), y + (Math.sin(angle) * reach));
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(10, 0);
      ctx.lineTo(-4, -4);
      ctx.lineTo(-4, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    // Stalactites de Skadi : elles descendent sur leur cercle pendant l’annonce.
    run.strikes.forEach(zone => {
      if (!zone.icicle || zone.wait > 0) return;
      const height = engine.prefersReducedMotion ? 60 : 24 + (170 * (zone.delay / zone.total));
      shape(ctx, [[zone.x - 11, zone.y - height - 46], [zone.x + 11, zone.y - height - 46], [zone.x, zone.y - height]], '#f5d0fe', '#86198f', 2);
    });
    if (engine.prefersReducedMotion) return;
    // Cristaux de givre en suspension : de petites étoiles à six branches, lentes.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.3;
    for (let index = 0; index < 24; index++) {
      const x = 40 + ((index * 211) % 1120) + (Math.sin((engine.animationClock * 0.7) + index) * 22);
      const y = ((engine.animationClock * (13 + ((index % 4) * 6))) + (index * 113)) % 830;
      const size = 3 + (index % 3) * 1.7;
      ctx.globalAlpha = 0.35 + ((index % 4) * 0.12);
      ctx.beginPath();
      for (let arm = 0; arm < 3; arm++) {
        const angle = ((Math.PI * arm) / 3) + (engine.animationClock * 0.3);
        ctx.moveTo(x - (Math.cos(angle) * size), y - (Math.sin(angle) * size));
        ctx.lineTo(x + (Math.cos(angle) * size), y + (Math.sin(angle) * size));
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawTowerMark(engine, run, map, tower) {
    const { ctx } = engine;
    const size = engine.getReadableWorldSize(24, 16);
    if (tower.id === 'boreal_beacon' && !(tower.disabledTimer > 0)) {
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 12]);
      [[GREEN, 0], [MAGENTA, 11]].forEach(([color, offset]) => {
        ctx.strokeStyle = color;
        ctx.lineDashOffset = offset;
        circle(ctx, tower.x, tower.y, AURA);
        ctx.stroke();
      });
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
      ctx.globalAlpha = 1;
    }
    if (tower.frozenTimer > 0) {
      // La tour entière est prise dans un bloc.
      ctx.save();
      ctx.translate(tower.x, tower.y);
      ctx.scale(size / 14, size / 14);
      shape(ctx, [[-12, -10], [-2, -16], [11, -11], [15, 5], [7, 14], [-9, 13], [-15, 2]], 'rgba(186, 230, 253, 0.6)', '#f0f9ff', 1.5);
      shape(ctx, [[-12, -10], [-2, -16], [-1, -4], [-11, 1]], 'rgba(255, 255, 255, 0.55)');
      ctx.restore();
      return;
    }
    if (!(tower.frost > 4)) return;
    // Jauge de gel : un arc qui se ferme autour de la tour.
    const share = Math.min(1, tower.frost / 100);
    ctx.lineWidth = engine.getReadableWorldSize(5, 3);
    ctx.strokeStyle = 'rgba(8, 24, 46, 0.8)';
    circle(ctx, tower.x, tower.y, size);
    ctx.stroke();
    ctx.strokeStyle = share > 0.7 ? '#ffffff' : '#67e8f9';
    circle(ctx, tower.x, tower.y, size, -Math.PI / 2, (-Math.PI / 2) + (TAU * share));
    ctx.stroke();
  }

  function drawLabels(engine, run, map) {
    if (map.kind === 'floes') {
      const left = turnLeft(map, run.clock);
      map.leads.forEach((lead, index) => {
        const open = docked(run, map, index);
        const point = { x: lead.x, y: lead.y + (lead.upright ? -map.half - 26 : -46) };
        if (run.sunk[index] > 0) label(engine, `COULÉE ${Math.ceil(run.sunk[index])} s`, point.x, point.y, '#bbf7d0', 11);
        else if (run.anchored[index] > 0) label(engine, `AMARRÉE ${Math.ceil(run.anchored[index])} s`, point.x, point.y, '#fed7aa', 11);
        else if (run.solstice > 0) label(engine, 'PRISE PAR LE GEL', point.x, point.y, '#fbcfe8', 11);
        else if (left <= map.warning && engine.waveActive) label(engine, `${open ? 'S’ÉCARTE' : 'À QUAI'} ${left.toFixed(1)} s`, point.x, point.y, open ? '#fde68a' : '#fecdd3', 11);
        else if (open) label(engine, 'PASSE OUVERTE', point.x, point.y, '#fecdd3', 11);
      });
    } else {
      const front = frontOf(map, run.clock);
      map.conduits.forEach(({ pipe }, index) => {
        const valve = valveOf(pipe);
        const hot = run.heat.includes(index);
        const needed = !hot && (front.warned || front.blowing) && front.hits.includes(index) && engine.waveActive;
        const text = run.cut[index] > 0 ? `COUPÉ ${Math.ceil(run.cut[index])} s` : (hot ? 'CHAUD' : (needed ? 'OUVRIR !' : 'FERMÉ'));
        label(engine, text, valve.x, valve.y - 44, run.cut[index] > 0 ? '#fecdd3' : (hot ? '#fed7aa' : (needed ? '#fef08a' : '#e2e8f0')), needed ? 14 : 11);
      });
      const side = map.fronts.findIndex(entry => entry.name === front.name);
      if (engine.waveActive && run.zero > 0) label(engine, `ZÉRO POLAIRE ${run.zero.toFixed(1)} s`, 600, 240, '#ffffff', 16);
      else if (engine.waveActive && (front.warned || front.blowing)) {
        const [x, y] = [[600, 208], [1000, 330], [600, 606], [200, 330]][side];
        label(engine, front.blowing ? `FRONT ${front.name}` : `FRONT ${front.name} ${front.left.toFixed(1)} s`, x, y, '#ffffff', 15);
      }
    }
    engine.enemies.forEach(enemy => {
      if (!veiled(engine, enemy)) return;
      const { ctx } = engine;
      [[GREEN, 0], [MAGENTA, Math.PI]].forEach(([color, start]) => {
        const spin = engine.prefersReducedMotion ? 0 : engine.animationClock;
        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 7;
        circle(ctx, enemy.x, enemy.y, 68, start + spin, start + spin + 2.6);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
      label(engine, 'VOILÉE', enemy.x, enemy.y + 82, '#bbf7d0', 12);
    });
  }

  core.register(ARCTIC);
})(typeof window !== 'undefined' ? window : globalThis);
