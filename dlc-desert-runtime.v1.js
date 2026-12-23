// DLC-04 jouable : Mirage Chromatique & Cité des Sables de Verre (GAME_BIBLE §17.4). Le commun vit dans dlc-campaign-core.v1.js.
(function installDlcDesert(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityDlcDesertV1) return;
  const {
    TAU, CENTER, RED, wave, distance, waveScale, inArena, active, mapOf,
    strike, launch, beam, hurtTower, circle, line, label, glow, drawWeaponSprite
  } = core.kit;
  const catalogue = root.INFERNAL_CITY_DLC_ART?.assets || {};
  const SAND = '#fde68a';
  const TERRA = '#ea580c';
  const LAPIS = '#1d4ed8';
  const SKY = '#93c5fd';
  const OBSIDIAN = '#0f172a';
  const GLASS = '#e0f2fe';

  const SCARAB = 'desert_quartz_scarab';
  const HOUND = 'desert_salt_hound';
  const PYRAMID = 'desert_floating_pyramidion';
  const GUARD = 'desert_obsidian_guard';
  const DERVISH = 'desert_dune_dervish';
  const PEDDLER = 'desert_reflection_peddler';
  const BEARER = 'desert_noon_bearer';
  const GUNNER = 'desert_naphtha_gunner';

  // Ce qui est lumière se réfléchit : railgun, canon orbital, drone laser, Tour Hélios.
  const LASERS = ['rail', 'orbital', 'drone', 'helios'];
  const isLaser = tower => LASERS.includes(tower?.type);

  const ROAD_TARGETS = { nord: [600, 90], est: [930, 378], sud: [600, 690], ouest: [270, 378] };
  const mirrorOf = (name, x, y, ...roads) => ({
    name, x, y, roads, angles: roads.map(road => Math.atan2(ROAD_TARGETS[road][1] - y, ROAD_TARGETS[road][0] - x))
  });

  // Ramène un accessoire à la taille du dessin quand le rayon de tir est plus large que la silhouette.
  const fitted = (scale, draw) => (ctx, enemy, engine) => { ctx.scale(scale, scale); draw(ctx, enemy, engine); };

  const DESERT = {
    id: 'dlc_glass_desert',
    trait: 'desert',
    theme: { edge: '#b45309', back: '#241307', title: '#fde68a', accent: '#f59e0b', pick: '#4a2508' },
    campaign: {
      id: 'glass_desert',
      name: 'Cité des Sables de Verre',
      ofName: 'de la Cité des Sables de Verre',
      description: 'Dix vagues, de l’Oasis Vitrifiée au Canyon des Miroirs.',
      finalWave: 10,
      finalBossName: 'Sultane Ignis-Rah',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'desert_oasis_vitrifiee',
        untilWave: 5,
        name: 'Oasis Vitrifiée',
        ruleTitle: 'MIROIRS SOLAIRES',
        rule: 'Près d’un miroir, vos lasers rebondissent et frappent une seconde route. Touchez le miroir pour le tourner.',
        kind: 'oasis',
        roadY: 375,
        floorMessage: 'Construisez sur le dallage, à l’écart des miroirs.',
        mirrors: [
          mirrorOf('nord-ouest', 388, 206, 'nord', 'ouest'), mirrorOf('nord-est', 812, 206, 'nord', 'est'),
          mirrorOf('sud-ouest', 388, 570, 'sud', 'ouest'), mirrorOf('sud-est', 812, 570, 'sud', 'est')
        ],
        // link : une tour laser l’éclaire ; reach et spread : le secteur où part le reflet.
        link: 150, reach: 300, spread: 0.5, width: 13, share: 0.65,
        isFloor(point) {
          return (((point.x - 600) / 500) ** 2) + (((point.y - 385) / 300) ** 2) <= 1
            && this.mirrors.every(mirror => distance(mirror, point) > 46);
        }
      },
      {
        id: 'desert_canyon_des_miroirs',
        untilWave: 10,
        name: 'Canyon des Miroirs',
        ruleTitle: 'TEMPÊTE DE SABLE',
        rule: 'Un mur de sable traverse le canyon toutes les 24 s : dedans, −40 % de portée. Une Tour Hélios éclaire ses voisines.',
        kind: 'canyon',
        roadY: 328,
        floorMessage: 'Construisez sur le verre du canyon, pas sur les terrasses.',
        quiet: 14, blow: 10, warning: 3.5, half: 215, range: 0.6, tail: 0.25, head: 0.35,
        outline: [
          [60, 278], [205, 278], [278, 205], [292, 158], [345, 140], [510, 130], [538, 60], [662, 60], [690, 130], [855, 140],
          [908, 158], [922, 205], [995, 278], [1140, 278], [1140, 372], [1040, 384], [962, 470], [872, 596], [730, 622], [684, 700],
          [516, 700], [470, 622], [328, 596], [238, 470], [160, 384], [60, 372]
        ],
        isFloor({ x, y }) {
          let inside = false;
          this.outline.forEach(([ax, ay], index) => {
            const [bx, by] = this.outline[(index + 1) % this.outline.length];
            if ((ay > y) !== (by > y) && x < ax + (((y - ay) * (bx - ax)) / (by - ay))) inside = !inside;
          });
          return inside;
        }
      }
    ],
    heroes: {
      sheherazade: {
        voice: {
          deploy: 'Je leur raconte une ville. Le temps qu’ils la cherchent, vous tirez.',
          overdrive: 'Soleil de Silice. Levez les yeux, puis plus rien.',
          wave_clear: 'Ils ont cru à l’histoire. La suivante devra être meilleure.'
        },
        abilityDesc: 'Un mirage attire l’ennemi 5 s puis éclate. Il renvoie aussi vos lasers proches sur trois cibles.',
        ultimateDesc: 'Un second soleil brûle tout le terrain 5 s, chasse le sable, puis fige l’ennemi dans le verre.',
        color: SKY,
        active: {
          kind: 'mirage', cast: castMirage, cooldownMs: 13000, seconds: 5, pulse: 22, pulseRadius: 80,
          burst: 220, burstRadius: 125, link: 260, share: 0.5, targets: 3, reach: 210
        },
        ultimate: { kind: 'sun', cast: castSun, seconds: 5, tick: 0.5, damage: 56, stun: 2, taken: 1.25, takenSeconds: 5, calm: 9 }
      },
      daria: {
        voice: {
          deploy: 'Lance chauffée à blanc. Montrez-moi leur route.',
          overdrive: 'Tempête d’Or ! Le désert reprend ce qu’il a prêté !',
          wave_clear: 'Le sable a tout recouvert. Laissez-le refroidir.'
        },
        abilityDesc: 'La lance transperce la ligne visée et y laisse 5 s de verre en fusion, qui brûle et englue.',
        ultimateDesc: 'Six secondes de sable d’or autour de la Citadelle : il lacère, ralentit, et chaque prise rapporte moitié plus.',
        color: '#fb923c',
        active: { kind: 'lance', cast: castLance, cooldownMs: 11000, length: 520, width: 30, damage: 170, seconds: 5, pool: 34, burn: 17, slow: 0.65 },
        ultimate: { kind: 'gold', cast: castGold, seconds: 6, from: 130, to: 440, tick: 0.3, damage: 40, slow: 0.62, gold: 1.5 }
      }
    },
    towers: {
      helios_mirror: {
        icon: '🔆', damage: 82, fireRate: 900, range: 300, hp: 430, kind: 'helios', fire: fireHelios, aims: 1, spriteSize: 60, spriteScale: 1.5,
        desc: 'Laser solaire. Les tours voisines gagnent 15 % de dégâts et voient à travers la tempête.',
        aura: 145, boost: 1.15,
        specializations: [
          {
            id: 'helios_focus', name: 'Foyer Ardent',
            description: 'Dégâts +30 %, et encore +35 % contre élites et boss.',
            modifiers: { damageMultiplier: 1.3, eliteDamageMultiplier: 1.35 },
            traits: ['single_target', 'boss_control']
          },
          {
            id: 'helios_heliostat', name: 'Grand Héliostat',
            description: 'Rayon d’éclairage +40 % ; ses voisines gagnent 30 % de dégâts au lieu de 15 %.',
            modifiers: { auraScale: 1.4, auraBoost: 1.3 },
            traits: ['support', 'aura']
          }
        ]
      },
      silica_mortar: {
        icon: '🏺', damage: 118, fireRate: 2300, range: 330, hp: 470, kind: 'silica', fire: fireMortar, spriteSize: 60, spriteScale: 1.45,
        desc: 'Obus de silice en cloche : il éclate en zone et vitrifie le sol, qui brûle et ralentit.',
        flight: 0.75, radius: 74, splash: 0.7, field: { seconds: 3.4, slow: 0.7, burn: 0.09 }, armorBreak: 1.6,
        specializations: [
          {
            id: 'silica_tempered', name: 'Verre Trempé',
            description: 'Le sol vitrifié tient deux fois plus longtemps et ralentit de 48 %.',
            modifiers: { fieldScale: 2, fieldSlow: 0.52 },
            traits: ['area_control', 'horde_control']
          },
          {
            id: 'silica_shards', name: 'Obus à Éclats',
            description: 'Dégâts +15 % ; six éclats partent de l’impact et touchent plus loin.',
            modifiers: { damageMultiplier: 1.15, shards: 6 },
            traits: ['multi_target', 'horde_control']
          }
        ]
      }
    },
    weapon: {
      id: 'solar_saber', icon: '⚔️', damage: 30, fireRate: 620, range: 330, type: 'saber',
      desc: 'Un croissant de lumière part du sabre et tranche toute la ligne, une fois par ennemi.',
      evolutionDesc: 'Le croissant d’obsidienne revient en fin de course et tranche une seconde fois.',
      fire: fireSaber, speed: 560, width: 26
    },
    enemies: {
      // --- Automates : bronze bleui, verre et sel -----------------------------
      [SCARAB]: {
        base: 'swarmer', role: 'burrow', color: '#93c5fd', spriteSize: 46, spriteScale: 1.35,
        stats: { hp: 78, speed: 74, damage: 6, reward: 4, radius: 15 }, traits: ['ground', 'light'],
        dive: { every: 4.4, seconds: 1.4, pace: 1.35 },
        update(engine, run, enemy, dt, data) {
          if (enemy.dlcAge === undefined) enemy.dlcAge = (run.count = (run.count || 0) + 1) * 0.7;
          enemy.dlcAge += dt;
          enemy.dlcBuried = !(enemy.dlcRevealed > 0) && !(enemy.stunTimer > 0) && inArena(engine, enemy)
            && enemy.dlcAge % data.dive.every < data.dive.seconds;
          if (!enemy.dlcBuried) return 1;
          enemy.stealthTimer = Math.max(Number(enemy.stealthTimer) || 0, 0.1);
          return data.dive.pace;
        },
        art: { from: 'bioforge_scarab', tint: '#2563eb', strength: 0.34, mirror: true, accessory: fitted(0.9, drawScarabShell) },
        hint: 'S’enterre une seconde et demie : aucune tour ne le vise alors, mais le sol en feu le brûle.'
      },
      [HOUND]: {
        base: 'runner', role: 'pack', color: '#e2e8f0', spriteSize: 50, spriteScale: 1.45,
        stats: { hp: 118, speed: 84, damage: 9, reward: 6, radius: 15 }, traits: ['ground', 'fast'],
        pack: { radius: 110, each: 0.14, most: 4 },
        update(engine, run, enemy, dt, data) {
          enemy.dlcPack = Math.min(data.pack.most, engine.enemies.filter(other => (
            other !== enemy && !other.dead && other.type === HOUND && distance(other, enemy) <= data.pack.radius
          )).length);
          return 1 + (enemy.dlcPack * data.pack.each);
        },
        art: { from: 'bioforge_hound', tint: '#f1f5f9', strength: 0.42, mirror: true, accessory: fitted(0.97, drawHoundMane) },
        hint: 'Chaque lévrier proche accélère les autres. Cassez la meute, elle ralentit.'
      },
      [PYRAMID]: {
        base: 'flying', role: 'relay', color: '#fcd34d', spriteSize: 48, spriteScale: 1.6,
        stats: { hp: 180, speed: 84, damage: 12, reward: 10, radius: 17 }, traits: ['flying'],
        relay: { radius: 150, armor: 0.5 },
        onHit: (engine, run, enemy, amount, data) => (linkOf(enemy) ? amount * (1 - data.relay.armor) : amount),
        art: { from: 'quantum_qubit_drone', tint: '#d97706', strength: 0.46, mirror: true, accessory: drawPyramidion },
        hint: 'Volant. Reliés par un fil de lumière, deux pyramidions encaissent moitié moins : isolez-en un.'
      },
      [GUARD]: {
        base: 'brute', role: 'armored', color: '#a5b4fc', spriteSize: 74, spriteScale: 0.78,
        stats: { hp: 720, speed: 36, damage: 32, reward: 26, radius: 27 },
        shieldRatio: 0.5, armor: 0, breakStun: 1.2, rush: 1.35, laser: 0.25, traits: ['ground', 'heavy'],
        art: { from: 'quantum_entangled_sentinel', tint: '#312e81', strength: 0.36, mirror: true, trim: [0.04, 0.03], accessory: fitted(0.62, drawGuardCrest) },
        hint: 'Son obsidienne polie renvoie les lasers. Le Mortier Silice la brise plus vite que tout.'
      },
      // --- Nomades : étoffes de terre cuite ---------------------------------------
      [DERVISH]: {
        base: 'runner', role: 'deflect', color: '#fdba74', spriteSize: 52, spriteScale: 1.1,
        stats: { hp: 150, speed: 88, damage: 10, reward: 8, radius: 16 }, traits: ['ground', 'fast'],
        spin: { every: 5, seconds: 2.2, factor: 0.3 },
        update(engine, run, enemy, dt, data) {
          if (enemy.dlcAge === undefined) enemy.dlcAge = (run.count = (run.count || 0) + 1) * 0.9;
          enemy.dlcAge += dt;
          enemy.dlcSpin = !(enemy.stunTimer > 0) && enemy.dlcAge % data.spin.every < data.spin.seconds;
          if (enemy.dlcSpin) enemy.attackAnimationTimer = 0.2;
          return 1;
        },
        art: { from: 'ash_cinder_dervish', tint: '#ea580c', strength: 0.36, trim: [0.02, 0], accessory: fitted(0.74, drawDervishSash) },
        hint: 'En tournoyant, il dévie balles et obus. La lumière passe : lasers, sabre et pouvoirs.'
      },
      [PEDDLER]: {
        base: 'brute', role: 'peddler', color: '#c4b5fd', spriteSize: 56, spriteScale: 1.2,
        stats: { hp: 320, speed: 50, damage: 15, reward: 17, radius: 19 },
        cast: { first: 1.5, cooldown: 7.5, windup: 1.5, radius: 125, copies: 3, label: 'REFLETS', ring: '#4f46e5' },
        traits: ['ground', 'support'],
        ready: (engine, run, enemy) => !enemy.dlcMirage && engine.enemies.filter(other => other.dlcMirage > 0).length < 12,
        done(engine, run, enemy, cast) {
          const models = engine.enemies.filter(other => other !== enemy && !other.dead && !other.isBoss && !other.dlcMirage && distance(other, enemy) <= cast.radius)
            .sort((left, right) => right.maxHp - left.maxHp);
          for (let index = 0; index < cast.copies; index++) mirageOf(engine, models[index % (models.length || 1)] || enemy, index);
        },
        art: { from: 'ash_mirage_weaver', tint: '#7c3aed', strength: 0.24, trim: [0.03, 0.15], accessory: fitted(0.78, drawPeddlerPack) },
        hint: 'Dédouble ses voisins. Les reflets ne blessent pas, mais vos tours les visent.'
      },
      [BEARER]: {
        base: 'brute', role: 'dazzle', color: '#fde047', spriteSize: 58, spriteScale: 1.1,
        stats: { hp: 360, speed: 46, damage: 16, reward: 19, radius: 20 }, traits: ['ground', 'support'],
        glare: { radius: 145, range: 0.65 },
        art: { from: 'shadow_black_lamplighter', tint: '#b45309', strength: 0.36, mirror: true, trim: [0.06, 0], accessory: fitted(0.76, drawNoonLamp) },
        hint: 'Sa lampe éblouit : dans son halo, vos tours perdent un tiers de portée. Étourdi, il la baisse.'
      },
      [GUNNER]: {
        base: 'brute', role: 'naphtha', color: '#fca5a5', spriteSize: 58, spriteScale: 0.98,
        stats: { hp: 310, speed: 43, damage: 18, reward: 20, radius: 20 },
        cast: { first: 1.5, cooldown: 6.5, windup: 1.7, range: 300, radius: 58, damage: 24, disable: 0, label: 'NAPHTE', fire: 4, burn: 9 },
        traits: ['ground', 'ranged', 'targets_defenses'],
        ready(engine, run, enemy, cast, data) {
          const target = !enemy.dlcMirage && core.kit.priciest(engine, Infinity).find(tower => distance(tower, enemy) <= cast.range);
          if (!target) return false;
          enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
          strike(engine, run, {
            x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, disable: 0,
            color: TERRA, label: cast.label, source: enemy, breakable: true,
            then: (_, __, zone) => { if (run.fires.length < 12) run.fires.push({ x: zone.x, y: zone.y, radius: cast.radius, left: cast.fire, burn: cast.burn, timer: 0 }); }
          });
          return true;
        },
        art: { from: 'ash_wish_artillerist', tint: '#9f1239', strength: 0.32, mirror: true, accessory: fitted(0.7, drawGunnerFlask) },
        hint: 'Incendie la tour la plus chère à portée : elle brûle quatre secondes. Étourdissez-le avant le tir.'
      }
    },
    bosses: {
      miraj_obsidian: {
        color: '#fb923c', title: 'Danseuse des Deux Lames', size: 112, spriteScale: 1.08, route: 1,
        stats: { hp: 10200, speed: 42, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Elle tire par vos miroirs. Tournez celui qui rougeoie avant le coup : le reflet lui revient.',
        patterns: [
          { type: 'aimed', count: 5, speed: 225, damage: 14, cooldownMs: 2200 },
          { type: 'spiral', count: 8, speed: 220, damage: 15, cooldownMs: 2100 },
          { type: 'ring', count: 10, speed: 225, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'burn', cast: burningReflection, label: 'REFLET BRÛLANT', cooldown: 7, windup: 2.4, damage: 48, disable: 1.6, width: 24, returned: 0.05 },
          { kind: 'blades', cast: silicaBlades, label: 'LAMES', cooldown: 7, windup: 1.6, damage: 30, disable: 0.6, width: 20, length: 470, fan: 0.42, back: 1.3 },
          { kind: 'storm', cast: glassStorm, label: 'TEMPÊTE', cooldown: 8, windup: 1.5, damage: 36, disable: 0.9, radius: 72, steps: 6, stagger: 0.32, sand: 6, summon: [SCARAB, 4] }
        ]
      },
      ignis_rah: {
        color: '#fbbf24', title: 'Sultane du Zénith', size: 120, spriteScale: 0.94, route: 3,
        stats: { hp: 12800, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Elle change vos tours en verre : un pouvoir lancé dessus les libère. Puis cherchez la vraie Sultane.',
        patterns: [
          { type: 'ring', count: 10, speed: 225, damage: 18, cooldownMs: 2100 },
          { type: 'aimed', count: 7, speed: 235, damage: 19, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 255, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'towers', cast: null, label: 'VITRIFICATION', cooldown: 8, windup: 1.8, count: 3, stagger: 0.3, radius: 58, damage: 26, disable: 0, glass: 5.5 },
          { kind: 'mirage', cast: tripleMirage, label: 'MIRAGE', cooldown: 12, windup: 1.7, damage: 34, disable: 1, radius: 120, seconds: 9, share: 0.5 },
          { kind: 'zenith', cast: zenithStar, label: 'ZÉNITH', cooldown: 7.5, windup: 1.7, damage: 46, disable: 0.9, width: 25, length: 560, citadel: 14, beat: 0.9 }
        ]
      }
    },
    waves: [
      wave(1, 'Sable qui Marche', 'Les dunes avancent à contre-vent. Regardez mieux : elles ont des pattes.', 90, 2, [
        ['swarmer', 16, 420, 0, [0, 2]], [SCARAB, 10, 800, 3000, [1, 3]]
      ]),
      wave(2, 'La Meute de Sel', 'Les lévriers courent ensemble ou pas du tout. Séparez-les.', 100, 2.3, [
        [HOUND, 14, 420, 0, [1, 1, 3, 3]], [SCARAB, 14, 620, 2500, [0, 2]]
      ]),
      wave(3, 'Ceux qui Tournent', 'Les derviches rendent les balles. Orientez les miroirs, la lumière ne se rend pas.', 110, 2.7, [
        [DERVISH, 12, 850, 0, [0, 2]], ['swarmer', 20, 340, 2000, [2, 0]], [HOUND, 10, 480, 5000, [3, 1]]
      ]),
      wave(4, 'Triangles au Zénith', 'Des pyramidions se tiennent par un fil. Coupez le fil, ils tombent vite.', 125, 3.1, [
        [PYRAMID, 12, 780, 0, [1, 3]], [GUARD, 3, 3600, 1500, [0, 2]], [SCARAB, 20, 430, 4000, [2, 0]]
      ]),
      wave(5, 'La Danseuse', 'Miraj danse entre vos miroirs. Celui qui rougeoie lui appartient, sauf si vous le tournez.', 170, 3.3, [
        [DERVISH, 10, 760, 0, [1, 3]], [PYRAMID, 8, 900, 2000, [0, 2]], ['swarmer', 20, 380, 4000, [2, 0]]
      ], 'miraj_obsidian'),
      wave(6, 'Premier Vent', 'Le canyon souffle. Quand le mur de sable passe, seules les tours proches d’une Hélios voient clair.', 135, 4.2, [
        ['swarmer', 26, 270, 0, [0, 1, 2, 3]], [PEDDLER, 4, 2300, 1500, [1, 3]], [HOUND, 18, 360, 4000, [1, 1, 3, 3]]
      ]),
      wave(7, 'Midi en Marche', 'Les porteurs de midi éblouissent. Frappez-les de loin, avant leur halo.', 145, 4.8, [
        [BEARER, 6, 1900, 0, [0, 2]], [DERVISH, 16, 560, 1500, [1, 3]], [SCARAB, 26, 320, 4500, [0, 2]]
      ]),
      wave(8, 'Feu Grégeois', 'Le naphte colle aux tours et brûle longtemps. Ne les groupez pas trop.', 155, 5.6, [
        [GUNNER, 8, 1400, 0, [1, 3, 0]], [GUARD, 5, 2100, 2000, [0, 2]], [PYRAMID, 16, 520, 3500, [2, 0]]
      ]),
      wave(9, 'Caravane sans Fin', 'La moitié de cette caravane n’existe pas. Trouvez laquelle.', 170, 5.6, [
        [GUARD, 6, 1900, 0, [0, 2, 1]], [PEDDLER, 6, 1700, 1500, [2, 0]], [BEARER, 4, 2400, 3000, [3, 1]],
        [GUNNER, 5, 1900, 3500, [1, 3]], [HOUND, 24, 320, 6000, [1, 1, 3, 3]]
      ]),
      wave(10, 'Zénith', 'Ignis-Rah entre avec le soleil dans le dos. Elle sera trois avant d’être vaincue.', 240, 3.5, [
        [PYRAMID, 14, 620, 0, [0, 1, 2, 3]], [DERVISH, 12, 800, 2000, [1, 3]], [PEDDLER, 4, 2200, 4000, [0, 2]]
      ], 'ignis_rah')
    ],
    story: {
      briefing: {
        id: 'desert_briefing', map: 0, eyebrow: 'DLC-04 · BRIEFING', title: 'La ville que personne n’a bâtie',
        description: 'Un ancien tir orbital a fondu le désert à l’est de Haven. Depuis, une cité de verre y paraît à midi et '
          + 'disparaît le soir. Shéhérazade Solis en connaît les mirages, Daria Al-Qamar en connaît les pistes. Les nomades '
          + 'qui en reviennent marchent au pas, entourés d’automates. Tenez l’Oasis cinq vagues, puis entrez dans le Canyon.'
      },
      turning: {
        id: 'desert_turning', map: 1, eyebrow: 'VAGUE 5 · LE CANYON S’OUVRE', title: 'Le Canyon des Miroirs',
        description: 'Miraj plante ses lames dans le sable et vous laisse passer : elle dansait pour gagner du temps. Le vent se '
          + 'lève dans le canyon, et la Sultane l’attend. Vos tours suivent. Cinq vagues avant le zénith.'
      },
      endingTitle: 'LE SOIR TOMBE ENFIN',
      ending: 'Ignis-Rah éteint son propre soleil et regarde, étonnée, la première ombre depuis des années. La cité ne disparaît '
        + 'pas avec la lumière : elle était vraie. Les nomades y rallument des lampes ordinaires.',
      farewell: 'marche jusqu’à la dernière dune avant de rentrer. Une ville vraie, dit-elle, se quitte à pied.'
    },
    icons: {
      sheherazade: ['heroes/sheherazade', 0, 1, 0.6, 0.58, 0.42], daria: ['heroes/daria', 0, 1, 0.53, 0.42, 0.42],
      helios_mirror: ['towers/helios_mirror', 0, 0, 0.51, 0.55, 0.76], silica_mortar: ['towers/silica_mortar', 0, 0, 0.53, 0.55, 0.78],
      solar_saber: ['weapons/solar_saber', 0, 0, 0.54, 0.5, 0.66]
    },
    hooks: {
      // aims : l’orientation des miroirs reste d’une vague à l’autre.
      state: () => ({ aims: [0, 0, 0, 0], ...freshWave() }),
      waveState: () => freshWave(),
      step: stepDesert,
      effects: updateEffects,
      enemyPace(engine, run, map, enemy) {
        // Les doubles d’Ignis-Rah tiennent leur distance, comme elle.
        if (enemy.dlcDouble) return distance(enemy, CENTER) <= 315 ? 0 : 1;
        const storm = enemy.isBoss ? null : stormAt(run, map);
        if (!storm?.blowing || Math.abs(enemy.x - storm.x) > map.half) return 1;
        const along = Math.cos(Number(enemy.facingAngle) || 0) * storm.dir;
        return 1 + (along * (along > 0 ? map.tail : map.head));
      },
      rangeFactor(engine, run, map, tower) {
        const dazzled = engine.enemies.some(enemy => glares(enemy) && distance(enemy, tower) <= DESERT.enemies[BEARER].glare.radius);
        return (dazzled ? DESERT.enemies[BEARER].glare.range : 1) * (inStorm(engine, run, map, tower) ? map.range : 1);
      },
      damageFactor(engine, run, map, tower, enemy) {
        const data = DESERT.enemies[enemy.type];
        let factor = 1;
        const boost = heliosFor(engine, tower, true);
        if (boost) factor *= boost;
        if (enemy.dlcSpin && !isLaser(tower)) factor *= data.spin.factor;
        if (enemy.type === GUARD && enemy.shield > 0) {
          if (isLaser(tower)) factor *= data.laser;
          else if (tower.id === 'silica_mortar') factor *= DESERT.towers.silica_mortar.armorBreak;
        }
        if (enemy.isBoss && engine.enemies.some(other => other.dlcDouble && !other.dead)) factor *= DESERT.bosses.ignis_rah.signatures[1].share;
        return factor;
      },
      useAt: turnMirror,
      bossDown(engine, run) {
        Object.assign(run, { burning: null, sand: [0, 0, 0, 0] });
        engine.placedTowers.forEach(freeTower);
        engine.enemies = engine.enemies.filter(enemy => !enemy.dlcDouble);
      },
      drawGround(engine, run, map) {
        drawHeat(engine);
        if (map.kind === 'oasis') drawMirrors(engine, run, map);
        drawFires(engine, run);
      },
      drawGroundEffects,
      drawVeil,
      drawAir: drawDesertAir,
      drawTowerMark,
      drawLabels,
      hint(engine, run, map, tower, point) {
        const helios = tower.id === 'helios_mirror' ? { range: heliosAura(tower), ring: '#fbbf24' } : {};
        if (map.kind === 'canyon') {
          if (helios.range) return { text: 'ÉCLAIRE SES VOISINES', color: SAND, ...helios };
          return heliosFor(engine, { ...point, id: tower.id })
            ? { text: 'ÉCLAIRÉE : LE SABLE NE LA GÊNE PAS', color: SAND } : { text: 'SANS HÉLIOS : −40 % DANS LE SABLE', color: '#e2e8f0' };
        }
        if (!isLaser(tower)) return { text: 'TIR NON RÉFLÉCHI', color: '#e2e8f0' };
        const index = mirrorNear(map, point);
        return index < 0 ? { text: 'LASER TROP LOIN D’UN MIROIR', color: '#e2e8f0', ...helios }
          : { text: `LASER RÉFLÉCHI : MIROIR ${map.mirrors[index].name.toUpperCase()}`, color: SAND, ...helios };
      }
    }
  };

  const freshWave = () => ({
    sand: [0, 0, 0, 0], burning: null, slashes: [], fires: [], sun: null, gold: null, calm: 0, flash: [0, 0, 0, 0], blades: []
  });

  // --- Oasis : la lumière rebondit ----------------------------------------------

  function mirrorNear(map, point) {
    const near = map.mirrors.map((mirror, index) => ({ index, gap: distance(mirror, point) })).sort((left, right) => left.gap - right.gap)[0];
    return near.gap <= map.link ? near.index : -1;
  }

  const lightPower = (engine, tower) => tower.damage * (engine.quadDamageTimer > 0 ? 4 : 1)
    * engine.getRunModifierProduct('defenseDamageMultiplier') * engine.getDefenseAuraModifiers(tower).damageMultiplier;

  // Le reflet part vers l’ennemi le plus avancé du secteur, et traverse tout jusqu’au bout de sa course.
  function reflect(engine, run, map, tower) {
    const index = mirrorNear(map, tower);
    if (index < 0 || run.sand[index] > 0) return;
    const mirror = map.mirrors[index];
    const facing = mirror.angles[run.aims[index]];
    const angleTo = enemy => Math.atan2(enemy.y - mirror.y, enemy.x - mirror.x);
    const off = enemy => { const turn = angleTo(enemy) - facing; return Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))); };
    const target = engine.enemies.filter(enemy => distance(enemy, mirror) <= map.reach && off(enemy) <= map.spread && engine.canDefenseTargetEnemy(tower, enemy))
      .sort((left, right) => distance(left, CENTER) - distance(right, CENTER))[0];
    if (!target) return;
    const angle = angleTo(target);
    const from = { x: mirror.x, y: mirror.y - 16 };
    const tip = { x: mirror.x + (Math.cos(angle) * map.reach), y: mirror.y + (Math.sin(angle) * map.reach) };
    beam(run, { from: { x: tower.x, y: tower.y - 10 }, to: from, life: 0.18, width: 1.6, outer: 'rgba(251, 191, 36, 0.4)', inner: '#fffbeb' });
    beam(run, { from, to: tip, life: 0.24, width: 3, outer: 'rgba(249, 115, 22, 0.45)', inner: '#fffbeb' });
    run.flash[index] = 0.24;
    const power = lightPower(engine, tower) * map.share;
    [...engine.enemies].forEach(enemy => {
      if (engine.canDefenseTargetEnemy(tower, enemy) && engine.distToSegment(enemy, mirror, tip) <= enemy.radius + map.width) engine.damageEnemyFromDefense(tower, enemy, power);
    });
  }

  // Le mirage de Shéhérazade est un miroir de poche : il éclate le rayon vers trois cibles.
  function refract(engine, run, tower) {
    const { link, share, targets, reach } = DESERT.heroes.sheherazade.active;
    const mirage = engine.decoys.find(decoy => decoy.dlcPrism && decoy.life > 0 && distance(decoy, tower) <= link);
    if (!mirage) return;
    const struck = engine.enemies.filter(enemy => distance(enemy, mirage) <= reach && engine.canDefenseTargetEnemy(tower, enemy))
      .sort((left, right) => distance(left, mirage) - distance(right, mirage)).slice(0, targets);
    if (!struck.length) return;
    beam(run, { from: { x: tower.x, y: tower.y - 10 }, to: { x: mirage.x, y: mirage.y - 12 }, life: 0.18, width: 1.6, outer: 'rgba(147, 197, 253, 0.45)', inner: '#eff6ff' });
    const power = lightPower(engine, tower) * share;
    struck.forEach((enemy, index) => {
      beam(run, { from: { x: mirage.x, y: mirage.y - 12 }, to: { x: enemy.x, y: enemy.y }, life: 0.22, width: 2, outer: ['rgba(249, 115, 22, 0.5)', 'rgba(37, 99, 235, 0.55)', 'rgba(168, 85, 247, 0.5)'][index % 3], inner: '#eff6ff' });
      engine.damageEnemyFromDefense(tower, enemy, power);
    });
  }

  const baseFireTower = proto.fireTower;
  proto.fireTower = function fireLightTower(tower, target) {
    const result = baseFireTower.call(this, tower, target);
    const run = isLaser(tower) ? active(this) : null;
    if (run?.pack !== DESERT) return result;
    const map = mapOf(this);
    if (map?.kind === 'oasis') reflect(this, run, map, tower);
    refract(this, run, tower);
    // L’obsidienne renvoie : le rayon ricoche, on voit d’un coup d’œil qu’il ne sert à rien.
    if (target?.type === GUARD && target.shield > 0) {
      const back = Math.atan2(tower.y - target.y, tower.x - target.x) + 0.8;
      beam(run, { from: { x: target.x, y: target.y }, to: { x: target.x + (Math.cos(back) * 90), y: target.y + (Math.sin(back) * 90) }, life: 0.16, width: 1.6, outer: 'rgba(165, 180, 252, 0.5)', inner: '#eef2ff' });
    }
    return result;
  };

  function turnMirror(engine, run, map, point) {
    if (map.kind !== 'oasis') return false;
    const reach = engine.getReadableWorldSize(46, 24);
    const index = map.mirrors.findIndex(mirror => distance(mirror, point) <= reach);
    if (index < 0) return false;
    const mirror = map.mirrors[index];
    run.aims[index] = 1 - run.aims[index];
    const road = mirror.roads[run.aims[index]];
    engine.showFeedback(`Miroir ${mirror.name} : route ${road}.`, SAND);
    engine.announce(`Miroir ${mirror.name} tourné vers la route ${road}.`);
    if (run.burning?.index === index) returnReflection(engine, run, mirror);
    return true;
  }

  // --- Canyon : le mur de sable ------------------------------------------------------

  // L’horloge de la carte dit tout : { blowing, x, dir } pendant le passage, { left, dir } pendant l’alerte.
  function stormAt(run, map) {
    if (map?.kind !== 'canyon' || run.calm > 0) return null;
    const period = map.quiet + map.blow;
    const time = run.clock % period;
    const dir = Math.floor(run.clock / period) % 2 ? -1 : 1;
    if (time < map.quiet) return time >= map.quiet - map.warning ? { left: map.quiet - time, dir } : null;
    const across = (time - map.quiet) / map.blow;
    return { blowing: true, dir, x: 600 + (dir * ((across - 0.5) * (1200 + (2 * map.half)))) };
  }
  const heliosAura = tower => DESERT.towers.helios_mirror.aura * (tower.specializationId === 'helios_heliostat' ? 1.4 : 1);
  // La Tour Hélios qui éclaire ce point. `boost` : rend le facteur de dégâts plutôt que vrai.
  function heliosFor(engine, tower, boost = false) {
    const lit = engine.placedTowers.filter(other => other.id === 'helios_mirror' && other !== tower && !(other.disabledTimer > 0) && distance(other, tower) <= heliosAura(other));
    if (!boost) return tower.id === 'helios_mirror' || lit.length > 0;
    if (!lit.length) return 0;
    return lit.some(other => other.specializationId === 'helios_heliostat') ? 1.3 : DESERT.towers.helios_mirror.boost;
  }
  function inStorm(engine, run, map, tower) {
    const storm = stormAt(run, map);
    return Boolean(storm?.blowing) && Math.abs(tower.x - storm.x) <= map.half && !heliosFor(engine, tower);
  }

  // --- À chaque pas --------------------------------------------------------------------

  const glares = enemy => enemy.type === BEARER && !enemy.dead && !(enemy.stunTimer > 0) && !enemy.dlcMirage;
  const linkOf = enemy => (enemy.dlcLink && !enemy.dlcLink.dead ? enemy.dlcLink : null);

  function stepDesert(engine, run, map, dt) {
    const cool = value => Math.max(0, value - dt);
    run.sand = run.sand.map(cool);
    run.flash = run.flash.map(cool);
    run.calm = cool(run.calm);
    // Le vol des lames n’est qu’une image : le coup est déjà porté.
    run.blades = run.blades.filter(blade => (blade.life -= dt) > 0);
    if (run.burning && ((run.burning.left -= dt) <= 0 || run.burning.boss.dead)) run.burning = null;
    // Reflets et doubles s’effacent d’eux-mêmes, ou en touchant la Citadelle.
    engine.enemies = engine.enemies.filter(enemy => {
      if (enemy.dlcMirage === undefined) return true;
      enemy.dlcMirage -= dt;
      return enemy.dlcMirage > 0 && distance(enemy, engine.citadel) > engine.citadel.radius + enemy.radius + 4;
    });
    const relays = engine.enemies.filter(enemy => enemy.type === PYRAMID && !enemy.dead);
    const { radius } = DESERT.enemies[PYRAMID].relay;
    relays.forEach(enemy => {
      enemy.dlcLink = enemy.dlcMirage ? null : relays.filter(other => other !== enemy && !other.dlcMirage && distance(other, enemy) <= radius)
        .sort((left, right) => distance(left, enemy) - distance(right, enemy))[0] || null;
    });
    engine.placedTowers.forEach(tower => { if (tower.dlcGlass > 0) tower.dlcGlass = Math.min(cool(tower.dlcGlass), Number(tower.disabledTimer) || 0); });
    run.fires = run.fires.filter(fire => {
      fire.timer -= dt;
      if (fire.timer <= 0) {
        fire.timer += 0.5;
        [...engine.placedTowers].forEach(tower => { if (distance(tower, fire) <= fire.radius) hurtTower(engine, tower, fire.burn * 0.5, 0); });
      }
      return (fire.left -= dt) > 0;
    });
  }

  function slow(enemy, factor, seconds) {
    enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, seconds);
    enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, factor);
  }

  function updateEffects(engine, run, map, dt) {
    run.slashes = run.slashes.filter(slash => updateSlash(engine, slash, dt));
    const { sun, gold } = run;
    if (sun) {
      const effect = DESERT.heroes.sheherazade.ultimate;
      sun.left -= dt;
      sun.timer -= dt;
      if (sun.timer <= 0) {
        sun.timer += effect.tick;
        [...engine.enemies].forEach(enemy => { if (!enemy.dead && inArena(engine, enemy)) engine.damageEnemy(enemy, effect.damage * waveScale(engine)); });
      }
      if (sun.left <= 0) {
        run.sun = null;
        engine.enemies.forEach(enemy => {
          if (enemy.dead || !inArena(engine, enemy)) return;
          engine.applyEnemyStun(enemy, effect.stun);
          enemy.markedTimer = Math.max(Number(enemy.markedTimer) || 0, effect.takenSeconds);
          enemy.markedDamageTakenMultiplier = Math.max(Number(enemy.markedDamageTakenMultiplier) || 1, effect.taken);
          enemy.dlcVitrified = effect.takenSeconds;
        });
      }
    }
    engine.enemies.forEach(enemy => { if (enemy.dlcVitrified > 0) enemy.dlcVitrified -= dt; });
    if (gold) {
      const effect = DESERT.heroes.daria.ultimate;
      gold.left -= dt;
      gold.timer -= dt;
      gold.radius = effect.from + ((effect.to - effect.from) * Math.min(1, (effect.seconds - gold.left) / (effect.seconds * 0.6)));
      if (gold.timer <= 0) {
        gold.timer += effect.tick;
        [...engine.enemies].forEach(enemy => {
          if (enemy.dead || distance(enemy, CENTER) > gold.radius + enemy.radius) return;
          if (!enemy.isBoss) slow(enemy, effect.slow, 0.5);
          if (!enemy.dlcGolden && !enemy.isBoss) Object.assign(enemy, { dlcGolden: true, authoredReward: Math.ceil((Number(enemy.authoredReward) || 0) * effect.gold) });
          engine.damageEnemy(enemy, effect.damage * waveScale(engine));
        });
      }
      if (gold.left <= 0) run.gold = null;
    }
  }

  // --- Tours et arme ----------------------------------------------------------------------

  function fireHelios(engine, run, { tower, target, damage }) {
    beam(run, { from: { x: tower.x, y: tower.y }, to: target, lift: 14, life: 0.26, width: 3.2, outer: 'rgba(251, 146, 60, 0.5)', inner: '#fffbeb' });
    engine.damageEnemyFromDefense(tower, target, damage);
    audio.playPlasma?.();
  }

  function fireMortar(engine, run, { tower, target, data, modifiers, damage }) {
    // L’obus vise où sera la cible : il part vite, mais monte haut.
    const reach = Math.max(1, distance(tower, target));
    launch(run, {
      x: tower.x, y: tower.y - 8, tx: target.x, ty: target.y, total: reach, speed: reach / data.flight, color: '#fb923c', size: 6,
      draw(ctx, missile, view) {
        const share = Math.max(0, Math.min(1, Math.hypot(missile.tx - missile.x, missile.ty - missile.y) / missile.total));
        const height = view.prefersReducedMotion ? 0 : Math.sin(share * Math.PI) * 70;
        ctx.rotate(-(missile.angle || 0));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 4, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = TERRA;
        circle(ctx, 0, -height, 9);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        circle(ctx, -2, -height - 2, 4.5);
        ctx.fill();
      },
      hit(_, __, missile) {
        const impact = { x: missile.x, y: missile.y };
        [...engine.enemies].forEach(enemy => {
          const gap = distance(enemy, impact);
          if (enemy.dead || gap > data.radius + enemy.radius) return;
          engine.damageEnemyFromDefense(tower, enemy, gap <= 30 + enemy.radius ? damage : damage * data.splash);
        });
        for (let index = 0; index < (modifiers.shards || 0); index++) {
          const angle = (TAU * index) / modifiers.shards;
          const tip = { x: impact.x + (Math.cos(angle) * 150), y: impact.y + (Math.sin(angle) * 150) };
          beam(run, { from: impact, to: tip, life: 0.2, width: 1.8, outer: 'rgba(147, 197, 253, 0.5)', inner: GLASS });
          [...engine.enemies].forEach(enemy => {
            if (!enemy.dead && distance(enemy, impact) > data.radius && engine.distToSegment(enemy, impact, tip) <= enemy.radius + 8) engine.damageEnemyFromDefense(tower, enemy, damage * 0.4);
          });
        }
        if (engine.hazards.length < 40) {
          engine.hazards.push({
            x: impact.x, y: impact.y, radius: data.radius * 0.8, damage: damage * data.field.burn, life: data.field.seconds * (modifiers.fieldScale || 1),
            tickTimer: 0, color: '#fdba74', slowMultiplier: modifiers.fieldSlow || data.field.slow, sourceDefense: tower, dlcGlassFloor: true
          });
        }
        audio.playExplosion?.();
      }
    });
    audio.playShoot?.();
  }

  function fireSaber(engine, run, { weapon, data, damage, muzzle, angle }) {
    if (run.slashes.length > 20) return;
    run.slashes.push({ ...muzzle, angle, damage, gone: 0, back: false, hit: new Set(), evolved: weapon.isEvolved === true, range: weapon.range || data.range });
    audio.playPlasma?.();
  }

  function updateSlash(engine, slash, dt) {
    const { speed, width } = DESERT.weapon;
    const travel = speed * dt * (slash.back ? -1 : 1);
    slash.x += Math.cos(slash.angle) * travel;
    slash.y += Math.sin(slash.angle) * travel;
    slash.gone += travel;
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || slash.hit.has(enemy) || distance(enemy, slash) > enemy.radius + width) return;
      slash.hit.add(enemy);
      engine.damageEnemy(enemy, slash.damage);
    });
    if (slash.back) return slash.gone > 0;
    if (slash.gone < slash.range) return true;
    if (!slash.evolved) return false;
    slash.back = true;
    slash.hit = new Set();
    return true;
  }

  // --- Héroïnes --------------------------------------------------------------------------------

  // Un pouvoir lancé sur une tour vitrifiée la libère.
  function freeTower(tower) {
    if (!(tower.dlcGlass > 0)) return false;
    tower.dlcGlass = 0;
    tower.disabledTimer = 0;
    return true;
  }
  function breakGlass(engine, test) {
    const freed = engine.placedTowers.filter(tower => test(tower) && freeTower(tower)).length;
    if (freed) engine.showFeedback(freed > 1 ? `${freed} tours libérées du verre` : 'Tour libérée du verre', GLASS);
  }

  function castMirage(engine, run, { x, y }, effect) {
    breakGlass(engine, tower => distance(tower, { x, y }) <= 150);
    engine.decoys.push({
      x, y, radius: 24, life: effect.seconds, color: SKY, heroId: 'sheherazade', dlcPrism: true,
      pulseDamage: effect.pulse * waveScale(engine), pulseRadius: effect.pulseRadius,
      explosionDamage: effect.burst * waveScale(engine), explosionRadius: effect.burstRadius
    });
  }

  function castSun(engine, run, effect) {
    run.sun = { left: effect.seconds, total: effect.seconds, timer: 0 };
    run.calm = effect.calm;
    run.sand = [0, 0, 0, 0];
    breakGlass(engine, () => true);
  }

  function castLance(engine, run, point, effect) {
    const { citadel } = engine;
    const angle = Math.atan2(point.y - citadel.y, point.x - citadel.x);
    const at = reach => ({ x: citadel.x + (Math.cos(angle) * reach), y: citadel.y + (Math.sin(angle) * reach) });
    const from = at(citadel.radius);
    const to = at(effect.length);
    beam(run, { from, to, life: 0.4, width: 8, outer: 'rgba(249, 115, 22, 0.55)', inner: '#fff7ed' });
    [...engine.enemies].forEach(enemy => {
      if (!enemy.dead && engine.distToSegment(enemy, from, to) <= enemy.radius + effect.width) engine.damageEnemy(enemy, effect.damage * waveScale(engine));
    });
    for (let reach = citadel.radius + 20; reach <= effect.length; reach += effect.pool * 1.5) {
      engine.hazards.push({
        ...at(reach), radius: effect.pool, damage: effect.burn * waveScale(engine), life: effect.seconds, tickTimer: 0,
        color: '#fb923c', slowMultiplier: effect.slow, dlcMolten: true
      });
    }
    breakGlass(engine, tower => engine.distToSegment(tower, from, to) <= 60);
  }

  function castGold(engine, run, effect) {
    run.gold = { left: effect.seconds, timer: 0, radius: effect.from };
    breakGlass(engine, tower => distance(tower, CENTER) <= effect.to);
  }

  // --- Reflets et boss ------------------------------------------------------------------------------

  // Copie creuse : même allure, presque aucun PV, aucun dégât, aucune prime.
  function mirageOf(engine, model, index, options = {}) {
    const angle = 2.1 * (index + 1);
    const copy = engine.spawnEnemy(options.type || model.type, model.routeIndex, {
      x: model.x + (Math.cos(angle) * 46), y: model.y + (Math.sin(angle) * 46), waypointIndex: model.waypointIndex, countForWave: false
    });
    if (!copy) return null;
    copy.maxHp = Math.max(1, options.hp || model.maxHp * 0.14);
    return Object.assign(copy, { hp: copy.maxHp, shield: 0, maxShield: 0, damage: 0.01, authoredReward: 1, dlcMirage: 7, ...options.fields });
  }

  function burningReflection(engine, run, boss, signature, common) {
    const map = mapOf(engine);
    const [tower] = core.kit.priciest(engine, 1);
    if (!tower) return;
    const near = map?.kind === 'oasis' ? map.mirrors.map((mirror, index) => ({ mirror, index, gap: distance(mirror, tower) }))
      .sort((left, right) => left.gap - right.gap)[0] : null;
    const from = near?.mirror || boss;
    const angle = Math.atan2(tower.y - from.y, tower.x - from.x);
    const reach = distance(tower, from) + 70;
    strike(engine, run, { ...common, x: from.x, y: from.y, x2: from.x + (Math.cos(angle) * reach), y2: from.y + (Math.sin(angle) * reach), width: signature.width, burning: true });
    boss.dlcHold = signature.windup;
    if (!near) return;
    run.burning = { index: near.index, boss, left: signature.windup, total: signature.windup };
    engine.showFeedback(`Tournez le miroir ${near.mirror.name} !`, RED);
    engine.announce(`Reflet brûlant : tournez le miroir ${near.mirror.name}.`);
  }
  function returnReflection(engine, run, mirror) {
    const { boss } = run.burning;
    run.burning = null;
    run.strikes = run.strikes.filter(zone => !zone.burning);
    beam(run, { from: { x: mirror.x, y: mirror.y - 16 }, to: boss, life: 0.5, width: 7, outer: 'rgba(249, 115, 22, 0.6)', inner: '#fffbeb' });
    engine.addFloatingText('REFLET RENVOYÉ', boss.x, boss.y - 70, SAND);
    engine.damageEnemy(boss, boss.maxHp * DESERT.bosses.miraj_obsidian.signatures[0].returned);
    engine.applyEnemyStun(boss, 4);
  }

  // Trois lames en éventail : elles partent, puis reviennent par le même chemin.
  function silicaBlades(engine, run, boss, signature, common) {
    const target = core.kit.priciest(engine, 1)[0] || engine.citadel;
    const facing = Math.atan2(target.y - boss.y, target.x - boss.x);
    [-1, 0, 1].forEach(side => {
      const angle = facing + (side * signature.fan);
      const tip = { x: boss.x + (Math.cos(angle) * signature.length), y: boss.y + (Math.sin(angle) * signature.length) };
      const path = { ...common, label: side ? '' : signature.label, width: signature.width };
      const fly = (from, to) => (_, live) => { if (live.blades.length < 12) live.blades.push({ from, to, life: 0.35, total: 0.35 }); };
      const hand = { x: boss.x, y: boss.y };
      strike(engine, run, { ...path, ...hand, x2: tip.x, y2: tip.y, then: fly(hand, tip) });
      strike(engine, run, { ...path, label: side ? '' : 'RETOUR', ...tip, x2: hand.x, y2: hand.y, delay: signature.back, wait: signature.windup, then: fly(tip, hand) });
    });
    boss.dlcHold = signature.windup + signature.back;
  }

  function glassStorm(engine, run, boss, signature, common) {
    const target = core.kit.priciest(engine, 1)[0] || engine.citadel;
    const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
    for (let index = 0; index < signature.steps; index++) {
      const reach = 40 + (index * 76);
      const sway = Math.sin(index * 1.7) * 26;
      strike(engine, run, {
        ...common, label: index ? '' : signature.label, radius: signature.radius, wait: index * signature.stagger,
        x: boss.x + (Math.cos(angle) * reach) - (Math.sin(angle) * sway), y: boss.y + (Math.sin(angle) * reach) + (Math.cos(angle) * sway)
      });
    }
    if (mapOf(engine)?.kind !== 'oasis') return;
    // Le sable couvre les deux miroirs les plus proches d’elle.
    mapOf(engine).mirrors.map((mirror, index) => ({ index, gap: distance(mirror, boss) })).sort((left, right) => left.gap - right.gap)
      .slice(0, 2).forEach(({ index }) => { run.sand[index] = signature.sand; });
  }

  // La Vitrification ajoute son verre aux frappes que le socle vient de poser.
  DESERT.bosses.ignis_rah.signatures[0].cast = (engine, run, boss, signature) => {
    run.strikes.forEach(zone => {
      if (zone.source !== boss || zone.label !== signature.label || zone.then) return;
      zone.then = () => engine.placedTowers.forEach(tower => {
        if (distance(tower, zone) > zone.radius || tower.ultimateInvulnerableTimer > 0) return;
        tower.dlcGlass = signature.glass;
        tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, signature.glass);
      });
    });
  };

  function tripleMirage(engine, run, boss, signature, common) {
    engine.enemies = engine.enemies.filter(enemy => !enemy.dlcDouble);
    const places = engine.spawnRoutes.map((route, routeIndex) => {
      const points = route.polyline;
      const from = points[points.length - 2];
      const angle = Math.atan2(from.y - CENTER.y, from.x - CENTER.x);
      // Plus près au nord et au sud, où les bandeaux masqueraient la scène.
      const far = Math.abs(Math.sin(angle)) > 0.7 ? 240 : 310;
      return { routeIndex, waypointIndex: points.length - 1, x: CENTER.x + (Math.cos(angle) * far), y: CENTER.y + (Math.sin(angle) * far) };
    }).filter(place => place.routeIndex !== boss.routeIndex);
    // Une seule des trois est vraie, et elle vient de changer de place.
    const own = places.splice(Math.floor(engine.getRunRandom() * places.length), 1)[0];
    const old = { x: boss.x, y: boss.y, routeIndex: boss.routeIndex, waypointIndex: boss.waypointIndex };
    const points = engine.spawnRoutes[own.routeIndex].polyline;
    Object.assign(boss, own, { routePolyline: points.map(point => ({ ...point })) });
    [old, places[0]].forEach((place, index) => {
      const copy = mirageOf(engine, { ...place, type: PEDDLER }, index, { type: PEDDLER, hp: boss.maxHp * 0.035, fields: { dlcDouble: true, dlcMirage: signature.seconds, name: 'Mirage d’Ignis-Rah', radius: 40 } });
      if (copy) Object.assign(copy, { x: place.x, y: place.y });
    });
    [boss, old, places[0]].forEach(place => strike(engine, run, { ...common, x: place.x, y: place.y, radius: signature.radius }));
    engine.showTacticalBanner('MIRAGE TRIPLE', 'UNE SEULE EST VRAIE', 'Tant qu’un mirage tient, vos tours la blessent moitié moins. Seule la vraie porte une ombre dorée.', 'danger', 4200);
  }

  // Huit rais en deux temps : on tient entre les rais du premier, puis du second.
  function zenithStar(engine, run, boss, signature, common) {
    const facing = Math.atan2(CENTER.y - boss.y, CENTER.x - boss.x);
    for (let index = 0; index < 8; index++) {
      const angle = facing + ((TAU * index) / 8);
      const second = index % 2 === 1;
      strike(engine, run, {
        ...common, label: index === 0 ? signature.label : '', x: boss.x, y: boss.y, width: signature.width, wait: second ? signature.beat : 0,
        x2: boss.x + (Math.cos(angle) * signature.length), y2: boss.y + (Math.sin(angle) * signature.length), citadel: index === 0 ? signature.citadel : 0
      });
    }
    boss.dlcHold = signature.windup + signature.beat;
  }

  // --- Accessoires : 10 unités = le rayon, marche vers la droite -------------------------------------

  const sway = (enemy, engine, speed = 6) => (engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * speed) + (Number(enemy.animationPhase) || 0)));
  const shape = (ctx, points, fill, stroke = OBSIDIAN, width = 1) => {
    ctx.beginPath();
    points.forEach(([x, y], index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  };

  // Éclats de quartz sur le dos ; enterré, il ne reste qu’une bosse de sable qui file.
  function drawScarabShell(ctx, enemy, engine) {
    if (enemy.dlcBuried) {
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#b98a4e';
      ctx.strokeStyle = '#4a2c0f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-13, 7);
      ctx.quadraticCurveTo(-2, -9 + sway(enemy, engine, 12), 12, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      shape(ctx, [[-4, -1], [-1, -7], [2, -1]], '#bfdbfe', '#1e3a8a', 0.8);
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.6;
      line(ctx, { x: -21, y: 7 }, { x: -15, y: 4 });
      line(ctx, { x: -25, y: 9 }, { x: -20, y: 7 });
      return;
    }
    [[-7, -5, 5], [-3, -7, 7], [1, -7, 5]].forEach(([x, y, rise]) => shape(ctx, [[x - 2, y], [x - 1.5, y - rise], [x + 2, y + 0.6]], '#dbeafe', '#1e3a8a', 0.7));
  }

  // Crinière de cristaux de sel : plus la meute est serrée, plus elle se dresse.
  function drawHoundMane(ctx, enemy) {
    const rise = 2.5 + ((enemy.dlcPack || 0) * 1.1);
    [-6, -2.5, 1, 4.5].forEach((x, index) => shape(ctx, [[x - 1.4, -4 + (index * 0.8)], [x - 2.4, -5 - rise + (index * 0.8)], [x + 1.4, -3.4 + (index * 0.8)]], '#ffffff', '#334155', 0.6));
  }

  // Coiffe d’or : la pointe reste lisible même minuscule.
  function drawPyramidion(ctx, enemy) {
    shape(ctx, [[-1.5, -11.5], [-4.2, -5.5], [2, -4.8]], '#fde047', '#713f12', 0.8);
    if (!linkOf(enemy)) return;
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.2;
    circle(ctx, 0, 0, 11.5);
    ctx.stroke();
  }

  // Bouclier poli : intact, il brille ; brisé, il disparaît.
  function drawGuardCrest(ctx, enemy) {
    if (!(enemy.shield > 0)) return;
    shape(ctx, [[5, -5], [10, -6.5], [12, 0], [9.5, 8], [5.5, 5]], '#1e1b4b', '#c7d2fe', 0.9);
    shape(ctx, [[6.2, -3.6], [9.4, -4.8], [7, 2.6]], 'rgba(224, 231, 255, 0.9)', null);
  }

  // Ceinture qui vole ; en vrille, un cercle de lames dit qu’il dévie.
  function drawDervishSash(ctx, enemy, engine) {
    const flap = sway(enemy, engine, 7) * 2;
    if (!enemy.dlcSpin) {
      ctx.lineCap = 'round';
      [['#7c2d12', 2.8], ['#fdba74', 1.5]].forEach(([color, width]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.quadraticCurveTo(-9, -3 + flap, -14, 1 - flap);
        ctx.stroke();
      });
      return;
    }
    const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 11;
    ctx.strokeStyle = '#fff7ed';
    ctx.lineWidth = 1.2;
    [0, TAU / 3, (2 * TAU) / 3].forEach(offset => {
      ctx.beginPath();
      ctx.ellipse(0, 1, 14, 8.5, 0, turn + offset, turn + offset + 1.2);
      ctx.stroke();
    });
  }

  // Perche de colporteur : un miroir à main à chaque bout.
  function drawPeddlerPack(ctx, enemy, engine) {
    const swing = sway(enemy, engine, 3) * 0.8;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    line(ctx, { x: -10, y: -5.5 }, { x: 10, y: -6.5 });
    [-10, 10].forEach((x, index) => {
      ctx.fillStyle = index ? '#bfdbfe' : '#ddd6fe';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 0.9;
      circle(ctx, x + swing, -2.6, 2.8);
      ctx.fill();
      ctx.stroke();
    });
  }

  // La lanterne de la planche, changée en petit soleil.
  function drawNoonLamp(ctx, enemy) {
    const lit = glares(enemy);
    const at = { x: 6.6, y: 0.5 };
    ctx.fillStyle = lit ? 'rgba(253, 224, 71, 0.5)' : 'rgba(100, 116, 139, 0.4)';
    circle(ctx, at.x, at.y, lit ? 5 : 3.4);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1;
    for (let index = 0; lit && index < 8; index++) {
      const angle = (TAU * index) / 8;
      line(ctx, { x: at.x + (Math.cos(angle) * 4), y: at.y + (Math.sin(angle) * 4) }, { x: at.x + (Math.cos(angle) * 7), y: at.y + (Math.sin(angle) * 7) });
    }
    ctx.fillStyle = lit ? '#fffbeb' : '#64748b';
    circle(ctx, at.x, at.y, 2.2);
    ctx.fill();
  }

  // Jarre de naphte dans le dos, mèche allumée pendant la visée.
  function drawGunnerFlask(ctx, enemy) {
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = '#fecaca';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(-7, -1, 3, 4.2, 0.2, 0, TAU);
    ctx.fill();
    ctx.stroke();
    shape(ctx, [[-8.4, -5], [-5.6, -5], [-6, -7], [-8, -7]], '#fbbf24', '#451a03', 0.6);
    if (enemy.dlcCast.windup > 0) shape(ctx, [[-8.8, -7], [-7, -13], [-5.2, -7]], '#fde047', '#ea580c', 0.8);
  }

  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawDesertEnemy(enemy) {
    if (enemy.dlcMirage === undefined) return baseDrawEnemy.call(this, enemy);
    const { ctx } = this;
    const image = enemy.dlcDouble && this.enemySpriteImages?.ignis_rah;
    const shimmer = this.prefersReducedMotion ? 0.62 : 0.6 + (Math.sin((this.animationClock * 9) + enemy.x) * 0.12);
    if (!enemy.dlcDouble || !this.isSpriteReady(image)) {
      // Un reflet n’a ni ombre franche ni couleur : deux traits de verre le barrent.
      baseDrawEnemy.call(this, enemy);
    } else {
      const data = ENEMY_SPRITE_DATA.ignis_rah;
      core.kit.posed(this, { row: 5, frame: core.kit.loop(this) }, () => this.drawAtlasFrame(image, data, 0, enemy.x, enemy.y, data.size, {
        flipX: Math.cos(enemy.facingAngle || 0) < 0, alpha: shimmer, shadowColor: '#60a5fa', shadowBlur: 22
      }));
    }
    const half = enemy.radius * (enemy.dlcDouble ? 1.05 : 1.25);
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.strokeStyle = '#bfdbfe';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    circle(ctx, enemy.x, enemy.y, half);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 0.6;
    line(ctx, { x: enemy.x - (half * 0.5), y: enemy.y + half * 0.4 }, { x: enemy.x + (half * 0.3), y: enemy.y - half * 0.7 });
    ctx.restore();
    if (enemy.dlcDouble) label(this, 'IGNIS-RAH ?', enemy.x, enemy.y - 64, SKY, 11);
  };

  // --- Dessin du décor --------------------------------------------------------------------------------

  // Poudre qui glisse au ras du sol, et chaleur en filets.
  function drawHeat(engine) {
    const { ctx } = engine;
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock;
    ctx.strokeStyle = '#fff7ed';
    ctx.lineCap = 'round';
    ctx.lineWidth = 2;
    for (let index = 0; index < 14; index++) {
      const x = 130 + (((index * 211) + (time * (22 + ((index % 4) * 8)))) % 940);
      const y = 130 + ((index * 157) % 540);
      ctx.globalAlpha = 0.1 + (0.06 * (1 + Math.sin(time + index)));
      ctx.beginPath();
      ctx.moveTo(x - 40, y);
      ctx.bezierCurveTo(x - 16, y - 9, x + 14, y + 9, x + 40, y - 3);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function monument(engine) {
    const spec = catalogue['props/desert_monument'];
    if (!spec) return null;
    const image = engine.spriteAtlasImages?.[spec.src] || engine.preloadSpriteAsset?.(spec.src, 'Miroir solaire');
    return image && engine.isSpriteReady(image) ? { image, spec } : null;
  }

  function drawMirrors(engine, run, map) {
    const { ctx } = engine;
    const art = monument(engine);
    const laser = engine.buildCursor?.visible && isLaser(engine.selectedTowerToBuild);
    map.mirrors.forEach((mirror, index) => {
      const covered = run.sand[index] > 0;
      const burning = run.burning?.index === index;
      const facing = mirror.angles[run.aims[index]];
      const color = covered ? '#a8a29e' : (burning ? '#dc2626' : '#d97706');
      // Le secteur éclairé : là où partira le reflet.
      ctx.globalAlpha = covered ? 0.08 : 0.2;
      ctx.fillStyle = burning ? '#ef4444' : '#fef08a';
      ctx.beginPath();
      ctx.moveTo(mirror.x, mirror.y);
      ctx.arc(mirror.x, mirror.y, map.reach * 0.72, facing - map.spread, facing + map.spread);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = covered ? 0.3 : 0.8;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 8]);
      line(ctx, { x: mirror.x + (Math.cos(facing) * 48), y: mirror.y + (Math.sin(facing) * 48) }, { x: mirror.x + (Math.cos(facing) * 132), y: mirror.y + (Math.sin(facing) * 132) });
      ctx.setLineDash([]);
      ctx.save();
      ctx.translate(mirror.x + (Math.cos(facing) * 146), mirror.y + (Math.sin(facing) * 146));
      ctx.rotate(facing);
      ctx.fillStyle = color;
      shape(ctx, [[0, -10], [16, 0], [0, 10], [5, 0]], color, '#451a03', 1.5);
      ctx.restore();
      if (laser) {
        ctx.globalAlpha = 0.75;
        ctx.strokeStyle = LAPIS;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 8]);
        circle(ctx, mirror.x, mirror.y, map.link);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.globalAlpha = 1;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
      ctx.beginPath();
      ctx.ellipse(mirror.x, mirror.y + 20, 32, 13, 0, 0, TAU);
      ctx.fill();
      const frame = run.flash[index] > 0 || burning ? 2 : 0;
      const drawn = art && engine.drawAtlasFrame(art.image, art.spec, frame % 2, mirror.x, mirror.y - 10, 104, { row: Math.floor(frame / 2), alpha: covered ? 0.6 : 1, allowSmooth: false });
      if (!drawn) {
        shape(ctx, [[mirror.x - 16, mirror.y + 18], [mirror.x, mirror.y - 34], [mirror.x + 16, mirror.y + 18]], OBSIDIAN, '#fbbf24', 3);
      }
      if (covered) {
        ctx.fillStyle = '#c69a5b';
        ctx.beginPath();
        ctx.ellipse(mirror.x, mirror.y + 12, 38, 18, 0, 0, TAU);
        ctx.fill();
      }
      if (!burning) return;
      const { left, total } = run.burning;
      ctx.strokeStyle = '#fff1f2';
      ctx.lineWidth = 7;
      circle(ctx, mirror.x, mirror.y, 46);
      ctx.stroke();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 5;
      circle(ctx, mirror.x, mirror.y, 46, -Math.PI / 2, (-Math.PI / 2) + (TAU * (left / total)));
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    if (run.burning && !run.burning.boss.dead) {
      const mirror = map.mirrors[run.burning.index];
      ctx.globalAlpha = 0.85;
      glow(ctx, run.burning.boss, { x: mirror.x, y: mirror.y - 16 }, 2, 'rgba(239, 68, 68, 0.35)', '#fecaca');
      ctx.globalAlpha = 1;
    }
  }

  function drawFires(engine, run) {
    const { ctx } = engine;
    run.fires.forEach(fire => {
      ctx.globalAlpha = Math.min(1, fire.left) * 0.4;
      ctx.fillStyle = '#7f1d1d';
      circle(ctx, fire.x, fire.y, fire.radius);
      ctx.fill();
      ctx.globalAlpha = Math.min(1, fire.left) * 0.9;
      for (let index = 0; index < 9; index++) {
        const angle = index * 2.4;
        const reach = fire.radius * (0.25 + ((index % 4) * 0.2));
        const lick = engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * 10) + index) * 5;
        const x = fire.x + (Math.cos(angle) * reach);
        const y = fire.y + (Math.sin(angle) * reach * 0.8);
        shape(ctx, [[x - 5, y + 4], [x + lick * 0.4, y - 14 - lick], [x + 5, y + 4]], index % 2 ? '#f97316' : '#fbbf24', null);
      }
    });
    ctx.globalAlpha = 1;
  }

  function drawGroundEffects(engine, run) {
    const { ctx } = engine;
    engine.hazards.forEach((hazard, index) => {
      if (!hazard.dlcMolten && !hazard.dlcGlassFloor) return;
      const fade = Math.min(1, hazard.life);
      const heart = ctx.createRadialGradient(hazard.x, hazard.y, 2, hazard.x, hazard.y, hazard.radius);
      (hazard.dlcMolten ? ['#fff7ed', '#fb923c', '#9a3412'] : ['#e0f2fe', '#fdba74', '#b45309']).forEach((color, step) => heart.addColorStop(step * 0.45, color));
      ctx.globalAlpha = fade * (hazard.dlcMolten ? 0.75 : 0.5);
      ctx.fillStyle = heart;
      ctx.beginPath();
      ctx.ellipse(hazard.x, hazard.y, hazard.radius, hazard.radius * 0.72, 0, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = fade * 0.9;
      ctx.strokeStyle = hazard.dlcMolten ? '#ffedd5' : '#eff6ff';
      ctx.lineWidth = 1.5;
      for (let crack = 0; crack < 4; crack++) {
        const angle = (index * 1.3) + (crack * 1.65);
        line(ctx, { x: hazard.x, y: hazard.y }, { x: hazard.x + (Math.cos(angle) * hazard.radius * 0.8), y: hazard.y + (Math.sin(angle) * hazard.radius * 0.55) });
      }
    });
    ctx.globalAlpha = 1;
    // Le halo des porteurs : ce qui est dedans voit mal.
    const { radius } = DESERT.enemies[BEARER].glare;
    engine.enemies.forEach(enemy => {
      if (!glares(enemy)) return;
      const halo = ctx.createRadialGradient(enemy.x, enemy.y, 10, enemy.x, enemy.y, radius);
      halo.addColorStop(0, 'rgba(254, 249, 195, 0.6)');
      halo.addColorStop(1, 'rgba(253, 224, 71, 0.1)');
      ctx.fillStyle = halo;
      circle(ctx, enemy.x, enemy.y, radius);
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([3, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    const real = engine.enemies.find(enemy => enemy.isBoss && !enemy.dead);
    if (real && engine.enemies.some(enemy => enemy.dlcDouble && !enemy.dead)) {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.55)';
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(real.x, real.y + 46, 62, 20, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    if (run.gold) drawGold(engine, run.gold);
  }

  function drawGold(engine, gold) {
    const { ctx } = engine;
    const fade = Math.min(1, gold.left);
    const spin = engine.prefersReducedMotion ? 0 : engine.animationClock * 2.4;
    const cloud = ctx.createRadialGradient(CENTER.x, CENTER.y, 100, CENTER.x, CENTER.y, gold.radius);
    cloud.addColorStop(0, 'rgba(251, 191, 36, 0.1)');
    cloud.addColorStop(0.8, 'rgba(217, 119, 6, 0.42)');
    cloud.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.globalAlpha = fade;
    ctx.fillStyle = cloud;
    circle(ctx, CENTER.x, CENTER.y, gold.radius);
    ctx.fill();
    ctx.lineCap = 'round';
    for (let index = 0; index < 22; index++) {
      const reach = 125 + (((index * 67) % 100) / 100) * (gold.radius - 125);
      const start = (spin * (1.2 - (reach / 900))) + (index * 1.9);
      ctx.strokeStyle = index % 3 ? '#fde68a' : '#f59e0b';
      ctx.lineWidth = 2 + (index % 3);
      ctx.globalAlpha = fade * 0.75;
      circle(ctx, CENTER.x, CENTER.y, reach, start, start + 0.5);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawVeil(engine, run, map) {
    const { ctx } = engine;
    if (run.sun) {
      const share = Math.min(1, run.sun.total - run.sun.left, run.sun.left);
      const light = ctx.createRadialGradient(600, 150, 20, 600, 150, 900);
      light.addColorStop(0, 'rgba(254, 240, 138, 0.6)');
      light.addColorStop(0.3, 'rgba(251, 146, 60, 0.32)');
      light.addColorStop(1, 'rgba(234, 88, 12, 0.12)');
      ctx.save();
      ctx.globalAlpha = Math.max(0, share);
      ctx.fillStyle = light;
      ctx.fillRect(-300, -300, 1800, 1400);
      // Le disque lui-même, assez bas pour qu’on le voie sous le bandeau.
      const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 0.5;
      ctx.strokeStyle = '#fef08a';
      ctx.lineCap = 'round';
      for (let index = 0; index < 16; index++) {
        const angle = turn + ((TAU * index) / 16);
        const reach = index % 2 ? 78 : 98;
        ctx.lineWidth = index % 2 ? 3 : 5;
        line(ctx, { x: 600 + (Math.cos(angle) * 58), y: 150 + (Math.sin(angle) * 58) }, { x: 600 + (Math.cos(angle) * reach), y: 150 + (Math.sin(angle) * reach) });
      }
      const disc = ctx.createRadialGradient(600, 150, 4, 600, 150, 48);
      disc.addColorStop(0, '#ffffff');
      disc.addColorStop(0.6, '#fef9c3');
      disc.addColorStop(1, '#f59e0b');
      ctx.fillStyle = disc;
      circle(ctx, 600, 150, 48);
      ctx.fill();
      ctx.restore();
    }
    const storm = stormAt(run, map);
    if (!storm?.blowing) return;
    const left = storm.x - map.half;
    const wall = ctx.createLinearGradient(left - 40, 0, left + (map.half * 2) + 40, 0);
    wall.addColorStop(0, 'rgba(180, 116, 50, 0)');
    wall.addColorStop(0.12, 'rgba(202, 138, 70, 0.46)');
    wall.addColorStop(0.5, 'rgba(180, 116, 50, 0.32)');
    wall.addColorStop(0.88, 'rgba(202, 138, 70, 0.46)');
    wall.addColorStop(1, 'rgba(180, 116, 50, 0)');
    ctx.save();
    ctx.fillStyle = wall;
    ctx.fillRect(left - 40, -300, (map.half * 2) + 80, 1400);
    ctx.lineCap = 'round';
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock * 520 * storm.dir;
    for (let index = 0; index < 46; index++) {
      const span = map.half * 2;
      const x = left + ((((index * 97) + time) % span) + span) % span;
      const y = -40 + ((index * 71) % 880);
      ctx.globalAlpha = 0.35 + ((index % 4) * 0.1);
      ctx.strokeStyle = index % 3 ? '#fde68a' : '#7c4a1e';
      ctx.lineWidth = 1.5 + (index % 3);
      line(ctx, { x, y }, { x: x - (storm.dir * (18 + ((index % 5) * 8))), y: y + 3 });
    }
    // Les Hélios percent le mur : on voit qui reste abrité.
    engine.placedTowers.forEach(tower => {
      if (tower.id !== 'helios_mirror' || tower.disabledTimer > 0 || Math.abs(tower.x - storm.x) > map.half + 60) return;
      const reach = heliosAura(tower);
      const lamp = ctx.createRadialGradient(tower.x, tower.y, 10, tower.x, tower.y, reach);
      lamp.addColorStop(0, 'rgba(255, 251, 235, 0.55)');
      lamp.addColorStop(1, 'rgba(254, 240, 138, 0.12)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = lamp;
      circle(ctx, tower.x, tower.y, reach);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawDesertAir(engine, run) {
    const { ctx } = engine;
    engine.enemies.forEach(enemy => {
      const other = linkOf(enemy);
      // Chaque fil une seule fois.
      if (enemy.dead || !other || (linkOf(other) === enemy && enemy.x < other.x)) return;
      glow(ctx, enemy, other, 1.8, 'rgba(29, 78, 216, 0.6)', '#dbeafe');
    });
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !(enemy.dlcVitrified > 0) || enemy.isBoss) return;
      const { x, y, radius } = enemy;
      ctx.globalAlpha = 0.4;
      shape(ctx, [[-1.1, 0.9], [-1.2, -0.4], [-0.3, -1.5], [0.8, -1.2], [1.25, 0.2], [0.7, 1.1]].map(([dx, dy]) => [x + (dx * radius), y + (dy * radius)]), '#bae6fd', null);
      ctx.globalAlpha = 0.95;
      shape(ctx, [[-1.1, 0.9], [-1.2, -0.4], [-0.3, -1.5], [0.8, -1.2], [1.25, 0.2], [0.7, 1.1]].map(([dx, dy]) => [x + (dx * radius), y + (dy * radius)]), null, '#f0f9ff', 1.8);
      ctx.globalAlpha = 1;
    });
    run.slashes.forEach(slash => {
      const size = engine.getReadableWorldSize(slash.evolved ? 92 : 78, 40);
      const angle = slash.angle + (slash.back ? Math.PI : 0);
      if (drawWeaponSprite(engine, run, { x: slash.x, y: slash.y, angle, evolved: slash.evolved, size, frame: engine.prefersReducedMotion ? 2 : Math.floor(engine.animationClock * 12) % 4 })) return;
      ctx.strokeStyle = SAND;
      ctx.lineWidth = 6;
      circle(ctx, slash.x, slash.y, 18, angle - 1.1, angle + 1.1);
      ctx.stroke();
    });
    run.blades.forEach(blade => {
      const share = engine.prefersReducedMotion ? 0.5 : 1 - (blade.life / blade.total);
      const x = blade.from.x + ((blade.to.x - blade.from.x) * share);
      const y = blade.from.y + ((blade.to.y - blade.from.y) * share);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(engine.prefersReducedMotion ? 0 : share * 14);
      ctx.strokeStyle = OBSIDIAN;
      ctx.lineWidth = 9;
      circle(ctx, 0, 0, 20, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#bfdbfe';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawTowerMark(engine, run, map, tower) {
    const { ctx } = engine;
    if (tower.dlcGlass > 0) {
      ctx.save();
      ctx.translate(tower.x, tower.y - 6);
      ctx.globalAlpha = 0.62;
      shape(ctx, [[-26, 22], [-31, -8], [-14, -36], [8, -41], [28, -18], [30, 14], [10, 28]], '#bae6fd', '#f0f9ff', 2.5);
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      line(ctx, { x: -14, y: -36 }, { x: -4, y: 4 });
      line(ctx, { x: -4, y: 4 }, { x: 30, y: 14 });
      line(ctx, { x: -4, y: 4 }, { x: -26, y: 22 });
      ctx.restore();
      return;
    }
    if (inStorm(engine, run, map, tower)) label(engine, '−40 %', tower.x, tower.y - 34, '#fed7aa', 10);
  }

  function drawLabels(engine, run, map) {
    if (map.kind === 'oasis') {
      map.mirrors.forEach((mirror, index) => {
        if (run.burning?.index === index) label(engine, `TOURNEZ-LE ${run.burning.left.toFixed(1)} s`, mirror.x, mirror.y + 44, '#ffe4e6', 12);
        else if (run.sand[index] > 0) label(engine, `ENSABLÉ ${Math.ceil(run.sand[index])} s`, mirror.x, mirror.y + 44, '#e7e5e4', 11);
        else label(engine, `↻ ${mirror.roads[run.aims[index]].toUpperCase()}`, mirror.x, mirror.y + 42, SAND, 11);
      });
      return;
    }
    const storm = stormAt(run, map);
    if (!storm || storm.blowing || !engine.waveActive) return;
    const x = storm.dir > 0 ? 120 : 1080;
    const { ctx } = engine;
    ctx.globalAlpha = 0.9;
    [0, 1, 2].forEach(step => shape(ctx, [[0, -12], [18, 0], [0, 12], [6, 0]].map(([dx, dy]) => [x + (storm.dir * (dx + (step * 20) - 28)), 238 + dy]), '#fdba74', '#451a03', 2));
    ctx.globalAlpha = 1;
    label(engine, `TEMPÊTE ${storm.left.toFixed(1)} s`, x, 208, '#ffedd5', 13);
  }

  Object.defineProperty(proto, '__infernalCityDlcDesertV1', { value: true });
  core.register(DESERT);
})(typeof window !== 'undefined' ? window : globalThis);
