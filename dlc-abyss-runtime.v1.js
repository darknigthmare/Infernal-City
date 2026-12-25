// DLC-02 jouable : Abysses Bioluminescents (GAME_BIBLE §17.2). Le commun vit dans dlc-campaign-core.v1.js.
(function installDlcAbyss(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function') return;
  const {
    TAU, CENTER, RED, wave, distance, waveScale, inArena,
    strike, launch, beam, piercing, reveal, hurtTower, circle, line, label, drawWeaponSprite
  } = core.kit;
  const TEAL = '#2dd4bf';
  const FOAM = '#ccfbf1';
  const VIOLET = '#a855f7';
  const CORAL = '#fb7185';

  const NAUTILUS = 'abyss_armored_nautilus';
  const JELLYFISH = 'abyss_emp_jellyfish';
  const RAY = 'abyss_stealth_ray';
  const CRAB = 'abyss_drill_crab';
  const EEL = 'abyss_volt_eel';
  const URCHIN = 'abyss_mine_urchin';
  const ANGLER = 'abyss_lure_angler';
  const SHRIMP = 'abyss_pistol_shrimp';

  const ABYSS = {
    id: 'dlc_bioluminescent_abyss',
    trait: 'abyssal',
    theme: { edge: '#0f766e', back: '#04201f', title: '#99f6e4', accent: '#2dd4bf', pick: '#0b3b38' },
    campaign: {
      id: 'bioluminescent_abyss',
      name: 'Abysses Bioluminescents',
      ofName: 'des Abysses Bioluminescents',
      description: 'Dix vagues, de la Fosse de Corail au Dôme Bathyal.',
      finalWave: 10,
      finalBossName: 'Léviathane Charybde',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'abyss_fosse_de_corail',
        untilWave: 5,
        name: 'Fosse de Corail',
        ruleTitle: 'GOULOTS ET GEYSERS',
        rule: 'Les récifs serrent les ennemis dans quatre goulots. Toutes les 8 s, un geyser les y repousse.',
        kind: 'geysers',
        floorMessage: 'Construisez sur le fond rocheux, pas sur les récifs.',
        roads: [
          ['north', [[600, -300], [600, 20], [552, 95], [650, 182], [600, 400]]],
          ['east', [[1500, 372], [1130, 372], [1000, 322], [865, 428], [600, 400]]],
          ['south', [[600, 1100], [600, 760], [648, 700], [550, 612], [600, 400]]],
          ['west', [[-300, 372], [70, 372], [200, 424], [335, 318], [600, 400]]]
        ],
        reefs: [
          { x: 628, y: 92 }, { x: 574, y: 180 }, { x: 1000, y: 396 }, { x: 866, y: 354 },
          { x: 572, y: 696 }, { x: 626, y: 616 }, { x: 200, y: 350 }, { x: 334, y: 392 }
        ],
        geysers: [{ x: 650, y: 182 }, { x: 865, y: 428 }, { x: 550, y: 612 }, { x: 335, y: 318 }],
        period: 8, warning: 1.6, radius: 62, push: 105, damage: 30, squeeze: 0.75,
        isFloor(point) {
          return (((point.x - 600) / 480) ** 2) + (((point.y - 375) / 285) ** 2) <= 1
            && this.reefs.every(reef => distance(reef, point) > 40);
        }
      },
      {
        id: 'abyss_dome_bathyal',
        untilWave: 10,
        name: 'Dôme Bathyal',
        ruleTitle: 'SAS ÉTANCHES',
        rule: 'Touchez un sas pour le fermer 6 s : il retient tout, sauf les boss et les crabes. Recharge : 20 s.',
        kind: 'locks',
        floorMessage: 'Construisez sur les plaques du dôme, pas sur la verrière.',
        roadY: 375,
        locks: [
          { x: 600, y: 184, side: 'nord' }, { x: 890, y: 382, side: 'est' },
          { x: 600, y: 614, side: 'sud' }, { x: 310, y: 382, side: 'ouest' }
        ],
        closedSeconds: 6, recharge: 20, reach: 52,
        isFloor(point) {
          return (((point.x - 600) / 470) ** 2) + (((point.y - 385) / 285) ** 2) <= 1
            && this.locks.every(lock => distance(lock, point) > 58);
        }
      }
    ],
    heroes: {
      nerea: {
        voice: {
          deploy: 'Palier atteint, oreilles ouvertes. Rien ne bouge ici sans que je l’entende.',
          overdrive: 'Maelström Bathyal ! Descendez avec moi !',
          wave_clear: 'Fond calme. Écoutez-le bien, il ne le restera pas.'
        },
        abilityDesc: 'Une onde révèle les unités furtives huit secondes et étourdit la zone visée pendant 1,8 s.',
        ultimateDesc: 'Cinq secondes de tourbillon là où l’ennemi est le plus dense : il aspire et broie.',
        color: TEAL,
        active: { cast: castSonar, cooldownMs: 12000, radius: 175, stun: 1.8, damage: 110, reveal: 8 },
        ultimate: { cast: castMaelstrom, seconds: 5, radius: 230, tick: 0.25, pull: 15, damage: 52 }
      },
      thalassa: {
        voice: {
          deploy: 'Bathyscaphe à poste. Pression stable, équipage prêt.',
          overdrive: 'Décompression Souveraine. Ouvrez tout.',
          wave_clear: 'Coque intacte. Vérifiez les joints avant la prochaine poussée.'
        },
        abilityDesc: 'Un harpon perce la ligne visée sans craindre l’armure et la glace : −55 % de vitesse, 3 s.',
        ultimateDesc: 'La pression s’échappe : elle repousse tout, arrache les égides et répare 30 % de vos tours.',
        color: '#7dd3fc',
        active: { cast: castHarpoon, cooldownMs: 10000, length: 620, width: 34, damage: 250, slow: 0.45, seconds: 3 },
        ultimate: { cast: castDecompression, radius: 430, damage: 620, push: 130, repair: 0.3 }
      }
    },
    towers: {
      sonar_tower: {
        icon: '📡', damage: 58, fireRate: 1900, range: 235, hp: 420, kind: 'sonar', fire: fireSonar, spriteSize: 60, spriteScale: 1.4,
        desc: 'Révèle sans cesse les unités furtives à portée ; son onde de choc touche sol et vol.',
        specializations: [
          {
            id: 'sonar_deep_echo', name: 'Écho Profond',
            description: 'Portée +25 % ; les unités touchées subissent 18 % de dégâts en plus.',
            modifiers: { rangeMultiplier: 1.25, markedDamageTakenMultiplier: 1.18, markDurationMs: 2400 },
            traits: ['mark', 'support']
          },
          {
            id: 'sonar_shockwave', name: 'Onde de Choc',
            description: 'Dégâts +25 % ; une onde sur trois étourdit pendant 0,9 s.',
            modifiers: { damageMultiplier: 1.25, stunEvery: 3, stunDurationMs: 900 },
            traits: ['stun', 'area_control']
          }
        ]
      },
      pressure_harpoon: {
        icon: '🔱', damage: 205, fireRate: 1700, range: 330, hp: 460, kind: 'harpoon', fire: fireHarpoon, aims: -1, spriteSize: 60, spriteScale: 1.35,
        desc: 'Harpon lourd : ignore l’armure des carapaces et embroche la file derrière sa cible.',
        pierce: 0.6, width: 15, overshoot: 130,
        specializations: [
          {
            id: 'harpoon_tungsten', name: 'Pointe Tungstène',
            description: 'Dégâts +35 %, et encore +30 % contre élites et boss.',
            modifiers: { damageMultiplier: 1.35, eliteDamageMultiplier: 1.3 },
            traits: ['single_target', 'boss_control']
          },
          {
            id: 'harpoon_cable', name: 'Câble de Treuil',
            description: 'Chaque harpon ramène ses victimes en arrière et les ralentit de 35 %.',
            modifiers: { harpoonDrag: 26, harpoonSlow: 0.65 },
            traits: ['area_control', 'horde_control']
          }
        ]
      }
    },
    weapon: {
      id: 'cavitation_torpedo', icon: '🚀', damage: 58, fireRate: 900, range: 350, type: 'torpedo',
      desc: 'Torpille à tête chercheuse : sa bulle implose et blesse tout le groupe.',
      evolutionDesc: 'La bulle devient un tourbillon qui aspire les survivants vers son centre.',
      fire: fireTorpedo, speed: 430, radius: 72, splash: 0.65, vortex: { radius: 125, pull: 42 }
    },
    enemies: {
      [NAUTILUS]: {
        base: 'brute', role: 'armored', color: '#5eead4', spriteSize: 74, spriteScale: 2,
        stats: { hp: 760, speed: 36, damage: 32, reward: 26, radius: 28 },
        shieldRatio: 0.45, armor: 0.4, breakStun: 1.2, rush: 1.6, traits: ['ground', 'heavy'],
        hint: 'Sa coquille amortit tout, sauf les harpons ; brisée, il accélère.'
      },
      [JELLYFISH]: {
        base: 'flying', role: 'emp', color: '#c4b5fd', spriteSize: 48, spriteScale: 2.2,
        stats: { hp: 190, speed: 72, damage: 10, reward: 11, radius: 17 },
        cast: { first: 1, cooldown: 6, windup: 1.4, radius: 115, disable: 2.2, label: 'DÉCHARGE', ring: VIOLET },
        traits: ['flying', 'support'],
        ready: (engine, run, enemy, cast) => engine.placedTowers.some(tower => distance(tower, enemy) <= cast.radius - 15),
        done(engine, run, enemy, cast) {
          engine.placedTowers.forEach(tower => {
            if (distance(tower, enemy) > cast.radius) return;
            hurtTower(engine, tower, 0, cast.disable);
            beam(run, { from: { x: enemy.x, y: enemy.y }, to: { x: tower.x, y: tower.y }, life: 0.3, width: 2, outer: 'rgba(168, 85, 247, 0.6)', inner: '#ede9fe' });
          });
        },
        hint: 'Volante ; sa décharge éteint les tours de son cercle. Étourdissez-la avant.'
      },
      [RAY]: {
        base: 'flying', role: 'stealth', color: '#67e8f9', spriteSize: 50, spriteScale: 2.2, sight: 105,
        stats: { hp: 150, speed: 96, damage: 14, reward: 11, radius: 17 }, traits: ['flying', 'fast', 'stealth'],
        hint: 'Invisible de loin. La Tour Sonar et l’Onde Sonar la démasquent.'
      },
      [CRAB]: {
        base: 'brute', role: 'siege', color: '#fdba74', spriteSize: 56, spriteScale: 2, burrows: true,
        stats: { hp: 430, speed: 46, damage: 24, reward: 20, radius: 22 },
        cast: { first: 1, cooldown: 5, windup: 1.6, range: 150, radius: 52, damage: 72, disable: 0, label: 'FORAGE' },
        traits: ['ground', 'targets_defenses'],
        hint: 'Creuse sous les sas et les geysers, puis perce la tour la plus chère à sa portée.'
      },
      [EEL]: {
        name: 'Anguille Voltaïque', base: 'runner', role: 'surge', color: '#22d3ee', spriteSize: 46, spriteScale: 1.5, surge: 1.55,
        stats: { hp: 115, speed: 92, damage: 9, reward: 7, radius: 14 }, traits: ['ground', 'fast'],
        update: (engine, run, enemy, dt, data) => (enemy.slowTimer > 0 ? 1 : data.surge),
        art: { from: 'runner', tint: '#0891b2', strength: 0.4, accessory: drawEelTail },
        hint: 'Fonce tant que rien ne la ralentit : le froid coupe son élan.'
      },
      [URCHIN]: {
        name: 'Oursin-Mine', base: 'splitter', role: 'mine', color: '#c084fc', spriteSize: 44, spriteScale: 1.4,
        stats: { hp: 300, speed: 50, damage: 20, reward: 13, radius: 20 }, traits: ['ground'],
        blast: { delay: 1.1, radius: 92, damage: 58, disable: 0.8 },
        onDeath(engine, run, enemy) {
          const { blast } = ABYSS.enemies[URCHIN];
          strike(engine, run, { x: enemy.x, y: enemy.y, ...blast, color: VIOLET, label: 'MINE' });
        },
        art: { from: 'splitter', tint: '#581c87', strength: 0.5, accessory: drawUrchinSpikes },
        hint: 'Sa coque explose après sa mort. Abattez-le loin de vos tours.'
      },
      [ANGLER]: {
        name: 'Baudroie au Leurre', base: 'brute', role: 'aegis', color: '#fde68a', spriteSize: 54, spriteScale: 1.6,
        stats: { hp: 380, speed: 48, damage: 18, reward: 18, radius: 21 },
        cast: { first: 2.5, cooldown: 7, windup: 1.5, radius: 135, shield: 0.22, label: 'LEURRE', ring: '#f59e0b' },
        traits: ['ground', 'support'],
        art: { from: 'swarmer', tint: '#164e63', strength: 0.5, accessory: drawAnglerLure },
        hint: 'Son leurre couvre ses voisins d’une égide. Abattez-la d’abord.'
      },
      [SHRIMP]: {
        name: 'Crevette-Pistolet', base: 'artillery', role: 'sniper', color: '#fda4af', spriteSize: 54, spriteScale: 2,
        stats: { hp: 260, speed: 52, damage: 16, reward: 16, radius: 19 },
        cast: { first: 1.5, cooldown: 5.5, windup: 1.6, range: 330, damage: 15, label: 'CLAQUEMENT' },
        traits: ['ground', 'ranged'],
        ready(engine, run, enemy, cast) {
          if (distance(enemy, engine.citadel) > cast.range) return false;
          enemy.facingAngle = Math.atan2(engine.citadel.y - enemy.y, engine.citadel.x - enemy.x);
          return true;
        },
        done(engine, run, enemy, cast) {
          const angle = Math.atan2(enemy.y - engine.citadel.y, enemy.x - engine.citadel.x);
          const reach = engine.citadel.radius;
          beam(run, {
            from: { x: enemy.x, y: enemy.y }, to: { x: engine.citadel.x + (Math.cos(angle) * reach), y: engine.citadel.y + (Math.sin(angle) * reach) },
            life: 0.28, width: 4, outer: 'rgba(251, 113, 133, 0.6)', inner: '#fff1f2'
          });
          if (!engine.isOverdriveActive && engine.invincibleTimer <= 0) engine.damageCitadel(cast.damage);
        },
        art: { like: 'enemies/abyss_drill_crab', tint: '#e11d48', strength: 0.42, accessory: drawShrimpClaw },
        hint: 'S’arrête et tire sur la Citadelle de loin. L’étourdir annule le claquement.'
      }
    },
    bosses: {
      sirena_nautilus: {
        color: TEAL, title: 'Voix de la Fosse', size: 112, spriteScale: 1.5, route: 0,
        stats: { hp: 10200, speed: 40, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Sa brume cache les siens : gardez une Tour Sonar allumée.',
        patterns: [
          { type: 'ring', count: 8, speed: 185, damage: 14, cooldownMs: 2200 },
          { type: 'aimed', count: 5, speed: 230, damage: 15, cooldownMs: 2100 },
          { type: 'spiral', count: 10, speed: 225, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'circle', label: 'CHANT SONAR', cooldown: 6.5, windup: 1.8, radius: 185, damage: 16, disable: 2.2 },
          { kind: 'mist', cast: raiseMist, cooldown: 10, windup: 1.6, seconds: 5.5, radius: 340, summon: [RAY, 3] },
          { kind: 'towers', cast: sealGeysers, label: 'ABYSSES', cooldown: 7.5, windup: 1.6, count: 3, stagger: 0.6, radius: 84, damage: 44, disable: 1.2, seconds: 7 }
        ]
      },
      charybde: {
        color: VIOLET, title: 'Impératrice Abyssale', size: 118, spriteScale: 1.3, route: 2,
        stats: { hp: 19500, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Courants en ligne, essaim, puis pression : elle force vos sas.',
        patterns: [
          { type: 'aimed', count: 5, speed: 230, damage: 18, cooldownMs: 2100 },
          { type: 'ring', count: 12, speed: 225, damage: 20, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 255, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'lines', label: 'COURANT NOIR', cooldown: 6.5, windup: 1.8, count: 2, width: 42, damage: 50, disable: 1 },
          { kind: 'circle', label: 'ESSAIM', cooldown: 10, windup: 1.8, radius: 200, damage: 22, disable: 1.4, summon: [JELLYFISH, 4] },
          { kind: 'towers', cast: forceLocks, label: 'PRESSION', cooldown: 7, windup: 1.7, count: 5, stagger: 0.35, radius: 88, damage: 50, disable: 1, citadel: 24 }
        ]
      }
    },
    waves: [
      wave(1, 'Premiers Remous', 'La coque grince et le fond s’allume. Ce qui remonte de la fosse a des dents.', 90, 2, [
        ['swarmer', 18, 410, 0, [0, 2]], [EEL, 8, 900, 3500, [1, 3]]
      ]),
      wave(2, 'Ombres Plates', 'Des raies passent sous nos lampes sans une ride. Il nous faut un sonar.', 100, 2.3, [
        [EEL, 14, 520, 0, [1, 3]], [RAY, 9, 900, 2500, [0, 2]]
      ]),
      wave(3, 'Champ de Mines', 'Les oursins roulent vers les tours. Faites-les sauter dans les goulots, pas chez nous.', 110, 2.9, [
        ['swarmer', 22, 320, 0, [2, 0]], [URCHIN, 8, 1300, 2000, [2, 0]], [RAY, 8, 850, 5000, [3, 1]]
      ]),
      wave(4, 'Coquilles de Fer', 'Un blindage qui nage. Les harpons sont faits pour ça.', 125, 3.4, [
        [NAUTILUS, 5, 2500, 0, [1, 3]], [EEL, 18, 420, 2500, [0, 2]], [JELLYFISH, 7, 1300, 4500, [1, 3]]
      ]),
      wave(5, 'La Voix de la Fosse', 'Siréna chante, et la brume la suit. Cherchez les siens au sonar, pas à l’œil.', 170, 3.7, [
        [RAY, 12, 600, 0, [1, 3]], [URCHIN, 5, 1500, 2000, [0, 2]], ['swarmer', 20, 380, 4000, [2, 0]]
      ], 'sirena_nautilus'),
      wave(6, 'Sas Un à Quatre', 'Le dôme tient, et ses sas répondent. Fermez au bon moment : ils s’entassent devant.', 135, 4.6, [
        ['swarmer', 27, 260, 0, [0, 1, 2, 3]], [ANGLER, 4, 2300, 2000, [0, 2]], [EEL, 20, 380, 4000, [1, 3]]
      ]),
      wave(7, 'Ce qui Creuse', 'Les crabes passent sous les portes. Gardez de quoi les accueillir de ce côté.', 145, 5.2, [
        [CRAB, 8, 1500, 0, [0, 2]], [JELLYFISH, 10, 950, 1500, [1, 3]], ['swarmer', 26, 280, 5000, [0, 2]]
      ]),
      wave(8, 'Claquements', 'Les crevettes visent la Citadelle depuis le couloir. Chaque claquement compte.', 155, 6.4, [
        [SHRIMP, 9, 1300, 0, [1, 3, 0]], [RAY, 20, 420, 2000, [0, 2]], [NAUTILUS, 5, 2000, 4500, [2, 0]]
      ]),
      wave(9, 'Marée Noire', 'Toute la fosse monte d’un coup. Derrière, quelque chose d’immense retient son souffle.', 170, 6.2, [
        [NAUTILUS, 7, 1700, 0, [0, 2, 1]], [ANGLER, 6, 1700, 1500, [2, 0]], [CRAB, 7, 1550, 3500, [3, 1]],
        [EEL, 24, 330, 6000, [1, 3]]
      ]),
      wave(10, 'Pression Critique', 'Charybde entre par le sud. Elle forcera les sas : ne comptez sur eux qu’au début.', 240, 5.2, [
        [JELLYFISH, 12, 700, 0, [0, 1, 2, 3]], [URCHIN, 8, 1300, 2000, [1, 3]], [SHRIMP, 6, 1600, 4000, [0, 2]]
      ], 'charybde')
    ],
    story: {
      briefing: {
        id: 'abyss_briefing', map: 0, eyebrow: 'DLC-02 · BRIEFING', title: 'Le chant sous la coque',
        description: 'Le bathyscaphe de Thalassa Vance s’est posé au bord de la fosse, sous la côte de Haven. Depuis, le corail '
          + 's’allume en mesure, et Néréa Kestrel jure que quelqu’un chante. Les deux femmes vous confient le pont. '
          + 'Tenez la Fosse cinq vagues, puis rejoignez le Dôme.'
      },
      turning: {
        id: 'abyss_turning', map: 1, eyebrow: 'VAGUE 5 · LE DÔME S’OUVRE', title: 'Le Dôme Bathyal',
        description: 'Siréna se tait et montre la route : elle appelait à l’aide, pas à la guerre. Ce qui la poussait remonte '
          + 'derrière elle. Vos tours passent les sas avec vous. Cinq vagues avant que Charybde n’arrive.'
      },
      endingTitle: 'LE FOND SE RENDORT',
      ending: 'Charybde relâche la pression d’un seul souffle et consent à parler. Le dôme tient. Autour de la vitre, les '
        + 'méduses se rallument une à une, et Siréna reprend son chant, plus bas.',
      farewell: 'reste un moment à la vitre, casque sous le bras. La fosse a une voix, dit-elle, il fallait lui répondre.'
    },
    icons: {
      nerea: ['heroes/nerea', 0, 1, 0.59, 0.43, 0.42], thalassa: ['heroes/thalassa', 0, 1, 0.56, 0.42, 0.42],
      sonar_tower: ['towers/sonar_tower', 0, 0, 0.56, 0.58, 0.74], pressure_harpoon: ['towers/pressure_harpoon', 0, 0, 0.52, 0.52, 0.8],
      cavitation_torpedo: ['weapons/cavitation_torpedo', 0, 0, 0.5, 0.5, 0.7]
    },
    hooks: {
      state: () => ({ rings: [], maelstrom: null, mist: 0, sealed: 0, burst: [0, 0, 0, 0], locks: freshLocks() }),
      waveState: () => ({ rings: [], maelstrom: null, mist: 0, sealed: 0, burst: [0, 0, 0, 0], locks: freshLocks() }),
      tick(engine, run, dt) {
        run.rings = run.rings.filter(ring => (ring.life -= dt) > 0);
        run.burst = run.burst.map(left => Math.max(0, left - dt));
      },
      step(engine, run, map, dt) {
        run.mist = Math.max(0, run.mist - dt);
        run.sealed = Math.max(0, run.sealed - dt);
        if (map.kind === 'geysers') updateGeysers(engine, run, map, dt);
        else {
          run.locks.forEach(lock => {
            lock.closed = Math.max(0, lock.closed - dt);
            lock.recharge = Math.max(0, lock.recharge - dt);
          });
        }
        if (run.mist > 0) {
          engine.enemies.forEach(enemy => {
            if (!enemy.isBoss && !(enemy.dlcRevealed > 0) && distance(enemy, run.mistAt) <= run.mistAt.radius) enemy.stealthTimer = Math.max(Number(enemy.stealthTimer) || 0, 0.3);
          });
        }
        // La Tour Sonar écoute en continu : elle démasque même ce qu’aucune tour ne peut encore viser.
        engine.placedTowers.forEach(tower => {
          if (tower.id !== 'sonar_tower' || tower.disabledTimer > 0) return;
          engine.enemies.forEach(enemy => { if (!enemy.dead && distance(enemy, tower) <= tower.range) reveal(enemy, 0.5); });
        });
      },
      effects: updateMaelstrom,
      enemyPace(engine, run, map, enemy) {
        if (enemy.isBoss) return 1;
        const burrows = ABYSS.enemies[enemy.type]?.burrows;
        if (map.kind === 'geysers') return burrows || engine.isEnemyFlying(enemy) || !map.geysers.some(geyser => distance(geyser, enemy) <= map.radius) ? 1 : map.squeeze;
        return !burrows && run.locks.some((lock, index) => lock.closed > 0 && heldBy(map, index, enemy)) ? 0 : 1;
      },
      useAt: useLock,
      bossDown: (engine, run) => Object.assign(run, { mist: 0, sealed: 0 }),
      drawGround(engine, run, map) {
        drawCaustics(engine, run);
        if (map.kind === 'geysers') drawFosse(engine, run, map);
        else drawLocks(engine, run, map);
      },
      drawGroundEffects(engine, run) {
        drawMaelstrom(engine, run);
        drawRings(engine, run);
      },
      drawVeil(engine, run) {
        if (!(run.mist > 0)) return;
        const { ctx } = engine;
        const { x, y, radius } = run.mistAt;
        const veil = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
        veil.addColorStop(0, 'rgba(45, 212, 191, 0.34)');
        veil.addColorStop(0.75, 'rgba(88, 28, 135, 0.3)');
        veil.addColorStop(1, 'rgba(88, 28, 135, 0)');
        ctx.fillStyle = veil;
        circle(ctx, x, y, radius);
        ctx.fill();
      },
      drawAir: drawBubbles,
      drawLabels,
      hint(engine, run, map, tower) {
        const { buildCursor } = engine;
        const at = engine.findPlacedDefenseAt(buildCursor.x, buildCursor.y) || buildCursor;
        const points = map.kind === 'geysers' ? map.geysers : map.locks;
        const covered = points.filter(point => distance(point, at) <= tower.range).length;
        const name = map.kind === 'geysers' ? `GOULOT${covered > 1 ? 'S' : ''}` : 'SAS';
        return covered ? { text: `COUVRE ${covered} ${name}`, color: '#5eead4' } : { text: `NE COUVRE AUCUN ${name}`, color: '#e2e8f0' };
      }
    }
  };

  // --- Fosse de Corail : geysers -------------------------------------------

  // Temps restant avant l’éruption : les quatre geysers se relaient.
  const geyserLeft = (map, clock, index) => map.period - ((clock + (index * map.period / map.geysers.length)) % map.period);

  function updateGeysers(engine, run, map, dt) {
    if (run.sealed > 0) return;
    map.geysers.forEach((geyser, index) => {
      // L’horloge vient d’avancer de dt : le compteur repasse à une période entière au moment de l’éruption.
      if (geyserLeft(map, run.clock, index) <= map.period - dt) return;
      run.burst[index] = 0.7;
      [...engine.enemies].forEach(enemy => {
        if (enemy.dead || enemy.isBoss || ABYSS.enemies[enemy.type]?.burrows || distance(enemy, geyser) > map.radius + enemy.radius) return;
        // Repoussé vers le large : à l’opposé de la Citadelle.
        engine.displaceEnemy(enemy, CENTER.x, CENTER.y, map.push);
        engine.damageEnemy(enemy, map.damage * waveScale(engine));
      });
    });
  }

  // --- Dôme Bathyal : sas --------------------------------------------------

  const freshLocks = () => [0, 1, 2, 3].map(() => ({ closed: 0, recharge: 0 }));
  // Un sas fermé retient ce qui arrive du large sur sa route.
  const heldBy = (map, index, enemy) => distance(map.locks[index], enemy) <= map.reach
    && distance(enemy, CENTER) > distance(map.locks[index], CENTER) - 6;

  function useLock(engine, run, map, point) {
    if (map.kind !== 'locks') return false;
    const reach = engine.getReadableWorldSize(46, 24);
    const index = map.locks.findIndex(lock => distance(lock, point) <= reach);
    if (index < 0) return false;
    const { side } = map.locks[index];
    const lock = run.locks[index];
    if (!engine.waveActive) engine.showFeedback('Les sas répondent pendant les vagues.', '#99f6e4');
    else if (lock.recharge > 0) engine.showFeedback(`Sas ${side} : ${Math.ceil(lock.recharge)} s.`, '#99f6e4');
    else {
      lock.closed = map.closedSeconds;
      lock.recharge = map.closedSeconds + map.recharge;
      engine.showFeedback(`Sas ${side} fermé.`, TEAL);
      engine.announce(`Sas ${side} fermé pendant ${map.closedSeconds} secondes.`);
      audio.playFreeze?.();
    }
    return true;
  }

  // --- Tours et arme --------------------------------------------------------

  function ring(run, x, y, radius, color, life = 0.6) {
    if (run.rings.length < 24) run.rings.push({ x, y, radius, color, life, total: life });
  }

  function fireSonar(engine, run, { tower, data, modifiers, damage }) {
    tower.pulseCount = (Number(tower.pulseCount) || 0) + 1;
    const stuns = modifiers.stunEvery && tower.pulseCount % modifiers.stunEvery === 0;
    ring(run, tower.x, tower.y, tower.range, stuns ? FOAM : TEAL, 0.7);
    audio.playPlasma?.();
    engine.getEnemiesInRange(tower.x, tower.y, tower.range, tower).forEach(enemy => {
      if (stuns) engine.applyEnemyStun(enemy, modifiers.stunDurationMs / 1000);
      engine.damageEnemyFromDefense(tower, enemy, damage);
    });
  }

  function fireHarpoon(engine, run, { tower, target, data, modifiers, damage }) {
    const angle = Math.atan2(target.y - tower.y, target.x - tower.x);
    const reach = distance(tower, target) + data.overshoot;
    const tip = { x: tower.x + (Math.cos(angle) * reach), y: tower.y + (Math.sin(angle) * reach) };
    beam(run, { from: { x: tower.x, y: tower.y }, to: tip, lift: 10, life: 0.24, width: 2.5, outer: 'rgba(125, 211, 252, 0.45)', inner: '#f0f9ff' });
    piercing(run, () => [...engine.enemies].forEach(enemy => {
      if (enemy.dead || (enemy !== target && (!engine.canDefenseTargetEnemy(tower, enemy) || engine.distToSegment(enemy, tower, tip) > enemy.radius + data.width))) return;
      engine.damageEnemyFromDefense(tower, enemy, enemy === target ? damage : damage * data.pierce);
      if (!modifiers.harpoonDrag || enemy.dead) return;
      engine.displaceEnemy(enemy, CENTER.x, CENTER.y, modifiers.harpoonDrag);
      slow(enemy, enemy.isBoss ? 0.85 : modifiers.harpoonSlow, 1.8);
    }));
    audio.playExplosion?.();
  }

  function slow(enemy, factor, seconds) {
    enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, seconds);
    enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, factor);
  }

  function pull(engine, point, radius, force) {
    engine.enemies.forEach(enemy => {
      const gap = distance(enemy, point);
      if (enemy.dead || enemy.isBoss || gap > radius || gap < 4) return;
      engine.displaceEnemy(enemy, point.x, point.y, Math.min(gap, force), -1);
    });
  }

  function fireTorpedo(engine, run, { weapon, target, data, damage, muzzle, angle }) {
    const evolved = weapon.isEvolved === true;
    launch(run, {
      ...muzzle, target, angle, tx: target.x, ty: target.y, speed: data.speed, color: evolved ? '#c4b5fd' : '#99f6e4', size: 5,
      draw: (ctx, missile) => {
        const drawn = drawWeaponSprite(engine, run, {
          x: 0, y: 0, angle: 0, evolved, frame: engine.prefersReducedMotion ? 0 : Math.floor(engine.animationClock * 10) % 4,
          size: engine.getReadableWorldSize(evolved ? 64 : 50, 30)
        });
        if (drawn) return;
        circle(ctx, 0, 0, missile.size + 2);
        ctx.fill();
      },
      hit(_, __, missile) {
        const impact = { x: missile.x, y: missile.y };
        if (!target.dead) engine.damageEnemy(target, damage);
        [...engine.enemies].forEach(enemy => {
          if (enemy !== target && !enemy.dead && distance(enemy, impact) <= data.radius + enemy.radius) engine.damageEnemy(enemy, damage * data.splash);
        });
        ring(run, impact.x, impact.y, evolved ? data.vortex.radius : data.radius, evolved ? VIOLET : TEAL, 0.4);
        if (evolved) pull(engine, impact, data.vortex.radius, data.vortex.pull);
        audio.playExplosion?.();
      }
    });
    audio.playPlasma?.();
  }

  // --- Héroïnes -------------------------------------------------------------

  function castSonar(engine, run, { x, y }, effect) {
    ring(run, x, y, effect.radius, FOAM, 0.9);
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead) return;
      // L’onde s’entend partout ; elle ne frappe que là où on la vise.
      reveal(enemy, effect.reveal);
      if (distance(enemy, { x, y }) > effect.radius + enemy.radius) return;
      engine.applyEnemyStun(enemy, effect.stun);
      engine.damageEnemy(enemy, effect.damage * waveScale(engine));
    });
  }

  function castMaelstrom(engine, run, effect) {
    const inside = engine.enemies.filter(enemy => !enemy.dead && inArena(engine, enemy));
    const weight = enemy => inside.filter(other => distance(other, enemy) <= effect.radius).length + (enemy.isBoss ? 4 : 0);
    const center = inside.map(enemy => ({ enemy, score: weight(enemy) })).sort((left, right) => right.score - left.score)[0]?.enemy || { x: 600, y: 230 };
    run.maelstrom = { x: center.x, y: center.y, left: effect.seconds, timer: 0, total: effect.seconds };
  }

  function updateMaelstrom(engine, run, map, dt) {
    const whirl = run.maelstrom;
    if (!whirl) return;
    const effect = ABYSS.heroes.nerea.ultimate;
    whirl.left -= dt;
    whirl.timer -= dt;
    if (whirl.timer <= 0) {
      whirl.timer += effect.tick;
      pull(engine, whirl, effect.radius, effect.pull);
      [...engine.enemies].forEach(enemy => {
        if (enemy.dead || distance(enemy, whirl) > effect.radius + enemy.radius) return;
        if (!enemy.isBoss) slow(enemy, 0.5, 0.4);
        engine.damageEnemy(enemy, effect.damage * waveScale(engine));
      });
    }
    if (whirl.left <= 0) run.maelstrom = null;
  }

  function castHarpoon(engine, run, point, effect) {
    const { citadel } = engine;
    const angle = Math.atan2(point.y - citadel.y, point.x - citadel.x);
    const from = { x: citadel.x + (Math.cos(angle) * citadel.radius), y: citadel.y + (Math.sin(angle) * citadel.radius) };
    const to = { x: citadel.x + (Math.cos(angle) * effect.length), y: citadel.y + (Math.sin(angle) * effect.length) };
    beam(run, { from, to, life: 0.45, width: 9, outer: 'rgba(125, 211, 252, 0.5)', inner: '#f0f9ff' });
    piercing(run, () => [...engine.enemies].forEach(enemy => {
      if (enemy.dead || engine.distToSegment(enemy, from, to) > enemy.radius + effect.width) return;
      slow(enemy, enemy.isBoss ? 0.75 : effect.slow, effect.seconds);
      engine.damageEnemy(enemy, effect.damage * waveScale(engine));
    }));
  }

  function castDecompression(engine, run, effect) {
    ring(run, CENTER.x, CENTER.y, effect.radius, '#e0f2fe', 1);
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || distance(enemy, CENTER) > effect.radius + enemy.radius) return;
      if (!enemy.isBoss) enemy.shield = 0;
      engine.displaceEnemy(enemy, CENTER.x, CENTER.y, effect.push);
      engine.damageEnemy(enemy, effect.damage * waveScale(engine));
    });
    engine.placedTowers.forEach(tower => {
      tower.disabledTimer = 0;
      tower.hp = Math.min(tower.maxHp, tower.hp + (tower.maxHp * effect.repair));
    });
  }

  // --- Boss -----------------------------------------------------------------

  function raiseMist(engine, run, boss, signature) {
    run.mist = signature.seconds;
    run.mistAt = { x: boss.x, y: boss.y, radius: signature.radius };
    engine.showTacticalBanner('BRUME BIOLUMINESCENTE', 'LES SIENS DISPARAISSENT', 'Sonar ou Onde Sonar : ce qui est révélé reste visible.', 'danger', 3200);
  }
  function sealGeysers(engine, run, boss, signature) {
    if (core.kit.mapOf(engine)?.kind !== 'geysers') return;
    run.sealed = signature.seconds;
    engine.showFeedback('Geysers scellés', RED);
  }
  function forceLocks(engine, run) {
    const forced = run.locks.some(lock => lock.closed > 0);
    run.locks.forEach(lock => { lock.closed = 0; });
    if (forced) engine.showFeedback('Charybde force les sas !', RED);
  }

  // --- Accessoires des unités sans dessin -------------------------------------
  // Repère du socle : centre de l’unité, 10 unités = son rayon, marche vers la droite.

  const sway = (enemy, engine, speed = 6) => (engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * speed) + (Number(enemy.animationPhase) || 0)));

  function drawEelTail(ctx, enemy, engine) {
    const bend = sway(enemy, engine, 9) * 4;
    ctx.lineCap = 'round';
    [['#083344', 5.5], ['#22d3ee', 2.4]].forEach(([color, width]) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(-6, 1);
      ctx.bezierCurveTo(-13, 1 - bend, -18, 1 + bend, -25, -2 - bend);
      ctx.stroke();
    });
    // L’arc n’apparaît que lancée : c’est le signe qu’il faut la ralentir.
    if (enemy.slowTimer > 0) return;
    ctx.strokeStyle = '#ecfeff';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-4, -13 + bend);
    ctx.lineTo(1, -9);
    ctx.lineTo(8, -14 - bend);
    ctx.stroke();
  }

  function drawUrchinSpikes(ctx, enemy) {
    ctx.lineCap = 'round';
    for (let index = 0; index < 14; index++) {
      const angle = (TAU * index) / 14;
      const reach = index % 2 ? 12 : 15;
      [['#1e0b3a', 2], ['#7c5cc4', 0.9]].forEach(([color, width]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        line(ctx, { x: Math.cos(angle) * 6.5, y: Math.sin(angle) * 6.5 }, { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach });
      });
    }
    ctx.fillStyle = CORAL;
    circle(ctx, 0, 0, enemy.hp < enemy.maxHp * 0.4 ? 3.4 : 1.8);
    ctx.fill();
  }

  function drawAnglerLure(ctx, enemy, engine) {
    const bob = sway(enemy, engine, 3) * 1.5;
    const casting = enemy.dlcCast.windup > 0;
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(2, -8);
    ctx.quadraticCurveTo(8, -23, 17, -14 + bob);
    ctx.stroke();
    ctx.fillStyle = 'rgba(253, 224, 71, 0.3)';
    circle(ctx, 17, -12 + bob, casting ? 9 : 5);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    circle(ctx, 17, -12 + bob, 2.2);
    ctx.fill();
  }

  function drawShrimpClaw(ctx, enemy, engine) {
    const open = enemy.dlcCast.windup > 0 ? 0.55 : 0.18;
    ctx.save();
    ctx.translate(7, 2);
    ctx.scale(0.75, 0.75);
    [-open, open].forEach(angle => {
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = '#be4a60';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(6, Math.sign(angle) * 1.2, 6, 2.1, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
    ctx.restore();
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1;
    const drift = sway(enemy, engine, 4) * 2;
    [-3, 1].forEach(offset => {
      ctx.beginPath();
      ctx.moveTo(6, -3);
      ctx.quadraticCurveTo(12, -12 + offset, 17, -10 + offset + drift);
      ctx.stroke();
    });
  }

  // --- Dessin du décor ----------------------------------------------------------

  // Reflets de surface : des filets clairs qui ondulent lentement sur le fond.
  function drawCaustics(engine, run) {
    const { ctx } = engine;
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock * 0.5;
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let index = 0; index < 16; index++) {
      const x = 170 + ((index * 227) % 860);
      const y = 120 + ((index * 149) % 540);
      const drift = Math.sin(time + index) * 14;
      ctx.globalAlpha = 0.08 + (0.07 * (1 + Math.sin((time * 1.7) + (index * 2))));
      ctx.beginPath();
      ctx.moveTo(x - 46, y + drift);
      ctx.quadraticCurveTo(x - 18, y - 20 - drift, x, y);
      ctx.quadraticCurveTo(x + 18, y + 20 + drift, x + 46, y - drift);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Récifs : des massifs découpés dans la peinture de la carte elle-même, aux bords fondus.
  const REEF_CUTS = [[262, 78, 52], [1032, 556, 50], [938, 662, 56], [345, 738, 52]];
  let reefPlates = null;
  function reefPlate(engine, seed) {
    const spec = root.INFERNAL_CITY_DLC_ART?.assets['maps/abyss_fosse_de_corail'];
    const image = engine.spriteAtlasImages?.[spec?.src];
    if (!reefPlates && image && engine.isSpriteReady(image)) {
      const zoom = image.naturalWidth / 1200;
      reefPlates = REEF_CUTS.map(([x, y, half]) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 160;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image, (x - half) * zoom, (y - half) * zoom, half * 2 * zoom, half * 2 * zoom, 0, 0, 160, 160);
        const edge = ctx.createRadialGradient(80, 80, 44, 80, 80, 78);
        edge.addColorStop(0, '#000');
        edge.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.globalCompositeOperation = 'destination-in';
        ctx.fillStyle = edge;
        ctx.fillRect(0, 0, 160, 160);
        return canvas;
      });
    }
    return reefPlates?.[seed % REEF_CUTS.length];
  }

  function drawFosse(engine, run, map) {
    const { ctx } = engine;
    map.reefs.forEach((reef, index) => {
      ctx.fillStyle = 'rgba(2, 12, 20, 0.55)';
      ctx.beginPath();
      ctx.ellipse(reef.x, reef.y + 10, 38, 24, 0, 0, TAU);
      ctx.fill();
      const plate = reefPlate(engine, index);
      if (plate) ctx.drawImage(plate, reef.x - 46, reef.y - 46, 92, 92);
    });
    map.geysers.forEach((geyser, index) => {
      const left = geyserLeft(map, run.clock, index);
      const warned = run.sealed <= 0 && left <= map.warning && engine.waveActive;
      ctx.fillStyle = '#031a1f';
      ctx.strokeStyle = run.sealed > 0 ? '#64748b' : TEAL;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(geyser.x, geyser.y, 19, 12, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      if (warned) {
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = FOAM;
        circle(ctx, geyser.x, geyser.y, map.radius);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.globalAlpha = 0.22;
        ctx.fillStyle = TEAL;
        circle(ctx, geyser.x, geyser.y, map.radius * (engine.prefersReducedMotion ? 1 : 1 - (left / map.warning)));
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (!(run.burst[index] > 0)) return;
      const rise = engine.prefersReducedMotion ? 0.5 : 1 - (run.burst[index] / 0.7);
      ctx.globalAlpha = 0.75 * (1 - (rise * 0.6));
      ctx.fillStyle = FOAM;
      for (let drop = 0; drop < 12; drop++) {
        const angle = (TAU * drop) / 12;
        circle(ctx, geyser.x + (Math.cos(angle) * map.radius * rise), geyser.y + (Math.sin(angle) * map.radius * 0.7 * rise) - (Math.sin(rise * Math.PI) * 44), 6 - (rise * 3));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }

  function drawLocks(engine, run, map) {
    const { ctx } = engine;
    map.locks.forEach((lock, index) => {
      const { closed, recharge } = run.locks[index];
      const vertical = index % 2 === 1;
      const ready = recharge <= 0;
      ctx.save();
      ctx.translate(lock.x, lock.y);
      if (vertical) ctx.rotate(Math.PI / 2);
      // Deux battants : écartés quand le sas est ouvert, joints quand il est fermé.
      const gap = closed > 0 ? 0 : 30;
      [-1, 1].forEach(side => {
        const left = side > 0 ? gap : -gap - 44;
        const steel = ctx.createLinearGradient(0, -14, 0, 14);
        steel.addColorStop(0, '#4b6b74');
        steel.addColorStop(0.45, '#1f3d47');
        steel.addColorStop(1, '#0a1a20');
        ctx.fillStyle = steel;
        ctx.strokeStyle = '#04141a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.rect(left, -14, 44, 28);
        ctx.fill();
        ctx.stroke();
        ctx.lineWidth = 1.5;
        [11, 22, 33].forEach(x => line(ctx, { x: left + x, y: -12 }, { x: left + x, y: 12 }));
        // Le joint, seul repère de couleur : corail fermé, turquoise prêt, gris en recharge.
        ctx.fillStyle = closed > 0 ? CORAL : (ready ? TEAL : '#64748b');
        ctx.fillRect(side > 0 ? left : left + 39, -14, 5, 28);
      });
      ctx.restore();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(4, 20, 26, 0.75)';
      circle(ctx, lock.x, lock.y, 46);
      ctx.stroke();
      ctx.strokeStyle = closed > 0 ? CORAL : (ready ? TEAL : '#94a3b8');
      const filled = closed > 0 ? closed / map.closedSeconds : 1 - (recharge / (map.recharge + map.closedSeconds));
      circle(ctx, lock.x, lock.y, 46, -Math.PI / 2, (-Math.PI / 2) + (TAU * filled));
      ctx.stroke();
    });
  }

  function drawMaelstrom(engine, run) {
    const whirl = run.maelstrom;
    if (!whirl) return;
    const { ctx } = engine;
    const { radius } = ABYSS.heroes.nerea.ultimate;
    const spin = engine.prefersReducedMotion ? 0 : engine.animationClock * 5;
    ctx.fillStyle = 'rgba(4, 47, 46, 0.55)';
    circle(ctx, whirl.x, whirl.y, radius);
    ctx.fill();
    ctx.lineCap = 'round';
    for (let arm = 0; arm < 5; arm++) {
      ctx.strokeStyle = arm % 2 ? VIOLET : TEAL;
      ctx.lineWidth = 5;
      ctx.beginPath();
      for (let index = 0; index <= 14; index++) {
        const t = index / 14;
        const angle = spin + ((TAU * arm) / 5) + (t * 2.6);
        const reach = radius * (1 - t);
        const point = [whirl.x + (Math.cos(angle) * reach), whirl.y + (Math.sin(angle) * reach)];
        if (index) ctx.lineTo(...point); else ctx.moveTo(...point);
      }
      ctx.stroke();
    }
  }

  function drawRings(engine, run) {
    const { ctx } = engine;
    run.rings.forEach(({ x, y, radius, color, life, total }) => {
      const spread = engine.prefersReducedMotion ? 1 : 1 - (life / total);
      ctx.strokeStyle = color;
      [1, 0.72, 0.44].forEach((share, index) => {
        ctx.globalAlpha = (life / total) * (0.9 - (index * 0.25));
        ctx.lineWidth = 4 - index;
        circle(ctx, x, y, Math.max(1, radius * spread * share));
        ctx.stroke();
      });
    });
    ctx.globalAlpha = 1;
  }

  function drawBubbles(engine) {
    if (engine.prefersReducedMotion) return;
    const { ctx } = engine;
    ctx.strokeStyle = '#ccfbf1';
    ctx.lineWidth = 1.5;
    for (let index = 0; index < 18; index++) {
      const rise = ((engine.animationClock * (18 + (index % 5) * 7)) + (index * 97)) % 860;
      const x = 90 + ((index * 193) % 1020) + (Math.sin((engine.animationClock * 1.4) + index) * 9);
      ctx.globalAlpha = 0.14 + ((index % 4) * 0.05);
      circle(ctx, x, 830 - rise, 3 + (index % 4) * 1.6);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawLabels(engine, run, map) {
    if (map.kind === 'geysers') {
      if (!engine.waveActive) return;
      map.geysers.forEach((geyser, index) => {
        const left = geyserLeft(map, run.clock, index);
        if (run.sealed > 0) label(engine, 'SCELLÉ', geyser.x, geyser.y - 26, '#cbd5e1', 10);
        else if (left <= map.warning) label(engine, `GEYSER ${left.toFixed(1)} s`, geyser.x, geyser.y - map.radius - 8, FOAM, 11);
      });
    } else {
      map.locks.forEach((lock, index) => {
        const { closed, recharge } = run.locks[index];
        const text = closed > 0 ? `FERMÉ ${closed.toFixed(1)} s` : (recharge > 0 ? `SAS ${Math.ceil(recharge)} s` : 'SAS PRÊT');
        label(engine, text, lock.x, lock.y - 58, closed > 0 ? '#fecdd3' : (recharge > 0 ? '#cbd5e1' : '#5eead4'), 11);
      });
    }
    engine.enemies.forEach(enemy => {
      if (!(enemy.dlcRevealed > 0) || enemy.dead || enemy.dlcRole !== 'stealth') return;
      engine.ctx.strokeStyle = FOAM;
      engine.ctx.lineWidth = 2;
      circle(engine.ctx, enemy.x, enemy.y, enemy.radius + 9);
      engine.ctx.stroke();
    });
  }

  core.register(ABYSS);
})(typeof window !== 'undefined' ? window : globalThis);
