// DLC-03 jouable : Jardin de Cendre & Verrière Art Nouveau (GAME_BIBLE §17.3). Le commun vit dans dlc-campaign-core.v1.js.
(function installDlcGarden(root) {
  'use strict';

  const core = root.INFERNAL_CITY_DLC_CAMPAIGNS;
  if (!core || typeof GameEngine !== 'function') return;
  const {
    TAU, CENTER, RED, wave, distance, waveScale, inArena, priciest, mapOf,
    strike, beam, circle, line, label, drawWeaponSprite
  } = core.kit;
  const SAP = '#34d399';
  const ROSE = '#e11d48';
  const PETAL = '#fda4af';
  const POLLEN = '#fbbf24';
  const DARK = '#04160f';

  const WASP = 'flora_crystal_wasp';
  const TREANT = 'flora_steel_treant';
  const MORTAR = 'flora_mortar_flower';
  const CRAWLER = 'flora_ivy_crawler';
  const MISTLETOE = 'flora_vampire_mistletoe';
  const PITCHER = 'flora_gorging_pitcher';
  const POLYPORE = 'flora_revenant_polypore';
  const SLUG = 'flora_sap_slug';

  const GARDEN = {
    id: 'dlc_art_nouveau_garden',
    trait: 'floral',
    theme: { edge: '#9f1239', back: '#04231a', title: '#a7f3d0', accent: '#fbbf24', pick: '#0b4532' },
    campaign: {
      id: 'ashen_garden',
      name: 'Jardin de Cendre',
      ofName: 'du Jardin de Cendre',
      description: 'Dix vagues, de la Grande Serre aux Racines du Cœur.',
      finalWave: 10,
      finalBossName: 'Reine Noctiflora',
      completionRewards: { score: 4000, metaCoins: 120 }
    },
    replayMetaCoins: 30,
    loadout: { coins: 360, weaponLevel: 2 },
    maps: [
      {
        id: 'flora_grande_serre',
        untilWave: 5,
        name: 'Grande Serre',
        ruleTitle: 'RONCES RÉTRACTABLES',
        rule: 'La sève nourrit deux massifs de ronces sur quatre. Touchez un massif replié pour l’y envoyer : le plus ancien se rétracte.',
        kind: 'brambles',
        floorMessage: 'Construisez dans les parterres, pas sur la verrière.',
        roadY: 360,
        beds: [
          { x: 600, y: 170, side: 'nord' }, { x: 890, y: 366, side: 'est' },
          { x: 600, y: 630, side: 'sud' }, { x: 310, y: 366, side: 'ouest' }
        ],
        alive: 2, half: 66, width: 44, grow: 1.1, fold: 0.6, slow: 0.5, bossSlow: 0.8, scratch: 9,
        isFloor: ({ x, y }) => (((x - 600) / 490) ** 2) + (((y - 370) / 300) ** 2) <= 1
      },
      {
        id: 'flora_racines_du_c_ur',
        untilWave: 10,
        name: 'Racines du Cœur',
        ruleTitle: 'BOURGEONS D’ÉNERGIE',
        rule: 'Une tour proche d’un bourgeon se soigne et se réveille deux fois plus vite. Infesté, il soigne l’ennemi.',
        kind: 'buds',
        floorMessage: 'Construisez sur le dallage, pas sur les racines ni les bourgeons.',
        // Les racines s’enroulent autour du Cœur : quatre routes courbes, dans le même sens.
        roads: [
          ['north', [[600, -300], [600, 60], [694, 138], [748, 250], [600, 400]]],
          ['east', [[1500, 358], [1030, 358], [905, 458], [762, 522], [600, 400]]],
          ['south', [[600, 1100], [600, 748], [506, 662], [452, 550], [600, 400]]],
          ['west', [[-300, 358], [170, 358], [295, 262], [438, 278], [600, 400]]]
        ],
        buds: [{ x: 850, y: 238 }, { x: 770, y: 640 }, { x: 350, y: 560 }, { x: 462, y: 158 }, { x: 990, y: 505 }, { x: 212, y: 262 }],
        reach: 108, heal: 0.02, foeHeal: 0.03, foeReach: 135,
        isFloor(point) {
          const dx = Math.abs(point.x - 600);
          return point.y >= 128 + Math.max(0, (dx - 330) * 0.75) && point.y <= 672 - Math.max(0, (dx - 170) * 0.42) && dx <= 480
            && this.buds.every(bud => distance(bud, point) > 40);
        }
      }
    ],
    heroes: {
      sylva: {
        voice: {
          deploy: 'J’ai dessiné cette verrière. Je sais où elle plie, et où elle coupe.',
          overdrive: 'Éclosion Écarlate ! Qu’elles fleurissent toutes !',
          wave_clear: 'Les allées respirent. Redressez les ronces avant la prochaine poussée.'
        },
        abilityDesc: 'Un mur barre la route visée 7 s ou jusqu’à ce qu’il cède, puis explose en cristaux. Les volants passent.',
        ultimateDesc: 'Une rose s’ouvre sur chaque ennemi : poison contagieux, et chaque mort soigne un peu la Citadelle.',
        color: '#fb7185',
        active: { cast: castWall, cooldownMs: 13000, seconds: 7, half: 62, hp: 620, thorns: 28, tick: 0.5, burst: 130, burstRadius: 92 },
        ultimate: { cast: castBloom, seconds: 6, tick: 0.5, damage: 46, spread: 120, spreadSeconds: 3, heal: 0.05, killHeal: 0.006, cap: 0.12 }
      },
      ophelia: {
        voice: {
          deploy: 'Chaque plante ici a un nom. Celles qui marchent, je les ai perdues.',
          overdrive: 'Canopée d’Émeraude. À couvert, toutes.',
          wave_clear: 'Silence dans les allées. Écoutez : elles repoussent déjà.'
        },
        abilityDesc: 'Un nuage doré de 6 s : qui y entre fait demi-tour, frappe ses voisins, puis repart au ralenti.',
        ultimateDesc: 'Huit secondes de feuillage : vos tours frappent 30 % plus fort, se soignent et ne peuvent plus être neutralisées.',
        color: POLLEN,
        active: { cast: castSpores, cooldownMs: 13000, radius: 150, seconds: 6, confusion: 2.4, slow: 0.62, damage: 34, tick: 0.6 },
        ultimate: { cast: castCanopy, seconds: 8, radius: 420, damage: 1.3, heal: 0.05, slow: 0.7 }
      }
    },
    towers: {
      spore_hive: {
        icon: '🌼', damage: 19, fireRate: 1500, range: 235, hp: 430, kind: 'swarm', fire: fireHive, spriteSize: 60, spriteScale: 1.45,
        desc: 'Lâche des spores autonomes : elles chassent au-delà de sa portée et changent seules de cible.',
        swarm: { max: 4, life: 6.5, speed: 215, bite: 0.5, leash: 1.7 },
        specializations: [
          {
            id: 'hive_great_swarm', name: 'Grand Essaim',
            description: 'Trois spores de plus en vol, et la ruche les libère 20 % plus vite.',
            modifiers: { fireRateMultiplier: 0.8, extraSpores: 3 },
            traits: ['multi_target', 'horde_control']
          },
          {
            id: 'hive_stinging', name: 'Spores Urticantes',
            description: 'Dégâts +20 % ; chaque piqûre ralentit de 30 % et fait subir 15 % de dégâts en plus.',
            modifiers: { damageMultiplier: 1.2, stingSlow: 0.7, markedDamageTakenMultiplier: 1.15, markDurationMs: 1800 },
            traits: ['mark', 'support']
          }
        ]
      },
      botanic_prism: {
        icon: '💎', damage: 82, fireRate: 1150, range: 290, hp: 440, kind: 'prism', fire: firePrism, spriteSize: 60, spriteScale: 1.4,
        desc: 'Laser qui se réfracte sur sa cible vers deux ennemis voisins, au sol comme en vol.',
        refract: { count: 2, reach: 150, ratio: 0.6 },
        specializations: [
          {
            id: 'prism_rose_cut', name: 'Taille Rosace',
            description: 'La lumière se brise en cinq rayons au lieu de deux.',
            modifiers: { extraRays: 3 },
            traits: ['multi_target', 'horde_control']
          },
          {
            id: 'prism_emerald_cut', name: 'Taille Émeraude',
            description: 'Dégâts +15 % ; un rayon sans voisin à frapper revient sur la cible.',
            modifiers: { damageMultiplier: 1.15, converge: true },
            traits: ['single_target', 'boss_control']
          }
        ]
      }
    },
    weapon: {
      id: 'plasma_vine', icon: '🌿', damage: 31, fireRate: 820, range: 330, type: 'whip',
      desc: 'Un fouet de sève ardente balaie un large arc et cingle tout ce qu’il touche.',
      evolutionDesc: 'Un coup sur trois fait le tour complet de la Citadelle et empoisonne.',
      fire: fireVine, arc: 0.5, extra: 34, crown: { every: 3, ratio: 0.8, poison: 14, seconds: 3 }
    },
    enemies: {
      [WASP]: {
        base: 'flying', role: 'swarm', color: '#6ee7b7', spriteSize: 46, spriteScale: 2.8,
        stats: { hp: 105, speed: 104, damage: 10, reward: 7, radius: 15 }, traits: ['flying', 'fast'],
        swarm: { reach: 85, each: 0.14, max: 4, alone: 0.82 },
        update(engine, run, enemy, dt, data) {
          const { reach, each, max, alone } = data.swarm;
          const near = engine.enemies.filter(other => other !== enemy && !other.dead && other.type === WASP && distance(other, enemy) <= reach).length;
          return alone + (each * Math.min(max, near));
        },
        hint: 'Volante ; serrée contre ses sœurs, elle va presque deux fois plus vite. Éclaircissez l’essaim.'
      },
      [TREANT]: {
        base: 'brute', role: 'bark', color: '#a3e635', spriteSize: 74, spriteScale: 2,
        stats: { hp: 800, speed: 35, damage: 34, reward: 26, radius: 28 }, traits: ['ground', 'heavy'],
        bark: { flat: 17, least: 0.3 },
        // Chaque coup perd une valeur fixe : dix petites balles ne valent pas un gros impact.
        onHit: (engine, run, enemy, amount, data) => Math.max(amount * data.bark.least, amount - (data.bark.flat * waveScale(engine))),
        hint: 'Son écorce retire une part fixe à chaque coup : opposez-lui les gros calibres.'
      },
      [MORTAR]: {
        base: 'brute', role: 'mortar', color: '#fb7185', spriteSize: 60, spriteScale: 2.1,
        stats: { hp: 400, speed: 42, damage: 22, reward: 20, radius: 21 },
        cast: { first: 1.5, cooldown: 7, windup: 1.7, range: 320, radius: 76, damage: 34, seconds: 6, label: 'GRAINE' },
        traits: ['ground', 'ranged', 'targets_defenses'],
        ready(engine, run, enemy, cast) {
          const target = priciest(engine, Infinity).find(tower => distance(tower, enemy) <= cast.range);
          if (!target) return false;
          enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
          strike(engine, run, {
            x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, color: ROSE, label: cast.label, source: enemy, breakable: true,
            then: (_, __, zone) => run.clouds.push({ x: zone.x, y: zone.y, radius: cast.radius, left: cast.seconds })
          });
          return true;
        },
        hint: 'Sa graine éclate en pollen : portée −30 % pour les tours du nuage. Étourdissez-la pendant le tir.'
      },
      [CRAWLER]: {
        base: 'brute', role: 'strangler', color: '#86efac', spriteSize: 50, spriteScale: 2.7, climbs: true,
        stats: { hp: 260, speed: 66, damage: 16, reward: 14, radius: 18 },
        cast: { first: 0.5, cooldown: 7, windup: 0.8, range: 118, seconds: 4, drain: 9, label: 'ÉTREINTE' },
        traits: ['ground', 'targets_defenses'],
        update: (engine, run, enemy) => (run.vines.some(vine => vine.from === enemy) ? 0 : 1),
        ready: (engine, run, enemy, cast) => Boolean(freeTower(engine, run, enemy, cast.range)),
        done(engine, run, enemy, cast) {
          const tower = freeTower(engine, run, enemy, cast.range);
          if (tower) tie(run, enemy, tower, cast.seconds, cast.drain * waveScale(engine));
        },
        hint: 'File dans les ronces, puis s’accroche à une tour et l’éteint. L’abattre la libère aussitôt.'
      },
      [MISTLETOE]: {
        name: 'Gui Vampire', base: 'brute', role: 'parasite', color: '#d9f99d', spriteSize: 46, spriteScale: 0.04,
        stats: { hp: 340, speed: 54, damage: 15, reward: 17, radius: 19 },
        cast: { first: 0.5, cooldown: 14, windup: 1.6, range: 190, seconds: 11, label: 'INFESTATION' },
        traits: ['ground', 'support'],
        update: (engine, run, enemy) => (run.buds.some(bud => bud.by === enemy) ? 0 : 1),
        ready: (engine, run, enemy, cast) => cleanBud(engine, run, enemy, cast.range) >= 0,
        done(engine, run, enemy, cast) {
          const index = cleanBud(engine, run, enemy, cast.range);
          if (index < 0) return;
          Object.assign(run.buds[index], { rot: cast.seconds, by: enemy });
          engine.showFeedback('Bourgeon infesté : abattez le gui', RED);
        },
        onDeath: (engine, run, enemy) => scatter(engine, run, enemy, '#ecfccb'),
        art: { from: 'splitter', accessory: drawMistletoe },
        hint: 'S’enracine près d’un bourgeon, qui soigne alors l’ennemi. Abattez-le : le bourgeon guérit.'
      },
      [PITCHER]: {
        name: 'Népenthès Goulue', base: 'brute', role: 'devourer', color: '#f0abfc', spriteSize: 54, spriteScale: 0.04,
        stats: { hp: 420, speed: 44, damage: 22, reward: 18, radius: 21 }, traits: ['ground', 'heavy'],
        feast: { reach: 125, max: 5, growth: 0.12 },
        update(engine, run, enemy, dt, data) {
          const { reach, max, growth } = data.feast;
          const eaten = (enemy.dlcPrey || []).filter(prey => prey.dead && !prey.isBoss && prey.hp <= 0).length;
          for (let meal = 0; meal < eaten && (enemy.dlcMeals || 0) < max; meal++) {
            enemy.dlcMeals = (enemy.dlcMeals || 0) + 1;
            const gain = (enemy.maxHp / (1 + ((enemy.dlcMeals - 1) * growth))) * growth;
            enemy.maxHp += gain;
            enemy.hp += gain;
            enemy.dlcGulp = 0.5;
            engine.addFloatingText('AVALÉ', enemy.x, enemy.y - 34, data.color);
          }
          enemy.dlcGulp = Math.max(0, (enemy.dlcGulp || 0) - dt);
          enemy.dlcPrey = engine.enemies.filter(other => other !== enemy && !other.dead && other.type !== PITCHER && distance(other, enemy) <= reach);
          return 1;
        },
        onDeath: (engine, run, enemy) => scatter(engine, run, enemy, '#e879f9'),
        art: { from: 'splitter', accessory: drawPitcher },
        hint: 'Avale les siens qui tombent près d’elle et grossit, cinq fois au plus. Tuez-la avant l’escorte.'
      },
      [POLYPORE]: {
        name: 'Amadouvier Revenant', base: 'brute', role: 'revenant', color: '#fdba74', spriteSize: 50, spriteScale: 0.04,
        stats: { hp: 290, speed: 50, damage: 18, reward: 15, radius: 20 }, traits: ['ground'],
        stump: { seconds: 3.5, hp: 0.4, back: 0.65 },
        update(engine, run, enemy, dt, data) {
          if (!(enemy.dlcStump > 0)) return 1;
          enemy.dlcStump -= dt;
          if (enemy.dlcStump <= 0) {
            enemy.hp = enemy.maxHp * data.stump.back;
            engine.addFloatingText('REPOUSSE', enemy.x, enemy.y - 34, data.color);
          }
          return 0;
        },
        onHit(engine, run, enemy, amount, data) {
          const dealt = amount * (Number(enemy.markedDamageTakenMultiplier) || 1) * (Number(enemy.armorBreakMultiplier) || 1);
          if (enemy.dlcReborn || dealt < enemy.hp + (Number(enemy.shield) || 0)) return amount;
          Object.assign(enemy, { dlcReborn: true, dlcStump: data.stump.seconds, hp: enemy.maxHp * data.stump.hp, shield: 0 });
          return 0;
        },
        onDeath: (engine, run, enemy) => scatter(engine, run, enemy, '#fb923c'),
        art: { from: 'splitter', accessory: drawPolypore },
        hint: 'Abattu, il laisse une souche qui repousse en 3,5 s. Brûlez-la avant.'
      },
      [SLUG]: {
        name: 'Limace à Sève', base: 'brute', role: 'trail', color: '#fcd34d', spriteSize: 52, spriteScale: 0.04,
        stats: { hp: 330, speed: 58, damage: 14, reward: 15, radius: 19 }, traits: ['ground', 'support'],
        slick: { every: 0.3, seconds: 5, radius: 26, boost: 1.35 },
        update(engine, run, enemy, dt, data) {
          enemy.dlcDrip = (enemy.dlcDrip || 0) - dt;
          if (enemy.dlcDrip <= 0 && inArena(engine, enemy)) {
            enemy.dlcDrip = data.slick.every;
            run.slick.push({ x: enemy.x, y: enemy.y, left: data.slick.seconds });
            if (run.slick.length > 140) run.slick.shift();
          }
          return 1;
        },
        onDeath: (engine, run, enemy) => scatter(engine, run, enemy, '#fde68a'),
        art: { from: 'splitter', accessory: drawSlug },
        hint: 'Sa traînée fait glisser les suivants 35 % plus vite. Visez la tête du cortège.'
      }
    },
    bosses: {
      belladonna_glass: {
        color: '#e879f9', title: 'Verrière Vivante', size: 112, spriteScale: 1.55, route: 1,
        stats: { hp: 9900, speed: 40, damage: 44, reward: 120, radius: 46 },
        rewards: { score: 900, coins: 120, xp: 200, metaCoins: 0 },
        counterplay: 'Elle empoisonne un massif nourri : déplacez la sève avant l’impact.',
        patterns: [
          { type: 'aimed', count: 5, speed: 230, damage: 14, cooldownMs: 2200 },
          { type: 'ring', count: 8, speed: 185, damage: 15, cooldownMs: 2100 },
          { type: 'spiral', count: 10, speed: 225, damage: 17, cooldownMs: 1900 }
        ],
        signatures: [
          { kind: 'spikes', cast: growSpikes, label: 'ÉPINES', cooldown: 6.5, windup: 1.5, radius: 46, gap: 66, damage: 40, disable: 0.8 },
          { kind: 'acid', cast: pourAcid, label: 'SÈVE ACIDE', cooldown: 8.5, windup: 1.9, count: 2, radius: 80, damage: 18, seconds: 6, drain: 0.035, dry: 9 },
          { kind: 'shards', cast: dropShards, label: 'VERRE', cooldown: 7.5, windup: 1.4, shards: 10, radius: 46, damage: 34, citadel: 9, summon: [WASP, 4] }
        ]
      },
      noctiflora: {
        color: '#fb7185', title: 'Souveraine du Jardin de Cendre', size: 124, spriteScale: 1.35, route: 0,
        stats: { hp: 24500, speed: 36, damage: 66, reward: 240, radius: 56 },
        rewards: { score: 1600, coins: 200, xp: 300, metaCoins: 0 },
        counterplay: 'Un bourgeon sain protège du pollen ; [E] sur une tour tranche sa liane.',
        patterns: [
          { type: 'ring', count: 10, speed: 215, damage: 18, cooldownMs: 2100 },
          { type: 'aimed', count: 5, speed: 235, damage: 20, cooldownMs: 2000 },
          { type: 'spiral', count: 14, speed: 255, damage: 22, cooldownMs: 1700 }
        ],
        signatures: [
          { kind: 'pollen', cast: spreadPollen, label: 'POLLEN', cooldown: 8, windup: 1.7, count: 4, radius: 78, damage: 16, seconds: 6, power: 0.35 },
          { kind: 'strangle', cast: strangle, label: 'LIANE', cooldown: 10, windup: 1.6, count: 3, radius: 44, seconds: 7, drain: 11, snap: 0.035, summon: [CRAWLER, 2] },
          { kind: 'rosette', cast: openRosette, label: 'FLORAISON', cooldown: 8, windup: 1.8, petals: 6, second: 0.9, width: 24, damage: 46, disable: 0.8, citadel: 9, rot: 6 }
        ]
      }
    },
    waves: [
      wave(1, 'Cendres Fertiles', 'Le quartier des fonderies a brûlé il y a dix ans. Ce soir, ce qui a poussé dessus se lève.', 90, 2, [
        ['swarmer', 18, 410, 0, [0, 2]], [WASP, 8, 900, 3500, [1, 3]]
      ]),
      wave(2, 'Fil d’Argent', 'Des limaces ouvrent la marche et la horde glisse derrière. Coupez la tête du cortège.', 100, 2.4, [
        [SLUG, 4, 2600, 0, [1, 3]], ['runner', 14, 560, 1200, [1, 3]], [WASP, 10, 620, 3000, [0, 2]]
      ]),
      wave(3, 'Ce qui Repousse', 'Abattus, ils laissent une souche. Ne lui tournez pas le dos.', 110, 2.9, [
        ['swarmer', 22, 330, 0, [2, 0]], [POLYPORE, 9, 1250, 1500, [2, 0]], [WASP, 10, 620, 5000, [3, 1]]
      ]),
      wave(4, 'Écorce et Acier', 'Le tréant a digéré une grue. Les petites balles se perdent dans son écorce.', 125, 3.4, [
        [TREANT, 5, 2600, 0, [1, 3]], [CRAWLER, 9, 1050, 2000, [1, 3]], ['swarmer', 22, 330, 4000, [0, 2]]
      ]),
      wave(5, 'La Dame de Verre', 'Belladonna marche comme si la serre lui appartenait. Surveillez quelle ronce elle regarde.', 170, 3.7, [
        [WASP, 16, 480, 0, [0, 2]], [POLYPORE, 6, 1500, 2000, [1, 3]], [SLUG, 3, 2600, 3500, [2, 0]], ['runner', 12, 480, 4500, [2, 0]]
      ], 'belladonna_glass'),
      wave(6, 'Sous la Serre', 'Les racines boivent encore la cendre. Posez vos tours contre les bourgeons, ils vous le rendront.', 135, 5.1, [
        ['swarmer', 26, 280, 0, [0, 1, 2, 3]], [MISTLETOE, 5, 2100, 1500, [0, 2, 1]], [WASP, 18, 420, 4000, [1, 3]]
      ]),
      wave(7, 'Bouches Ouvertes', 'Chaque mort nourrit les népenthès. Choisissez dans quel ordre ils tombent.', 145, 6, [
        [PITCHER, 6, 1900, 0, [0, 2]], ['swarmer', 28, 270, 600, [0, 2]], [CRAWLER, 11, 900, 3000, [1, 3]]
      ]),
      wave(8, 'Pluie de Graines', 'Les fleurs s’arrêtent, visent, et vos tours ne voient plus à dix pas.', 155, 7.4, [
        [MORTAR, 8, 1450, 0, [1, 3, 0]], [SLUG, 5, 1900, 1000, [0, 2]], [POLYPORE, 9, 1050, 1800, [0, 2]], [WASP, 16, 480, 4500, [2, 0]]
      ]),
      wave(9, 'Tout le Jardin', 'Elle a réveillé jusqu’à la dernière racine. Noctiflora n’est plus loin, l’air sent la rose brûlée.', 170, 7.7, [
        [TREANT, 7, 1800, 0, [0, 2, 1]], [MISTLETOE, 5, 1900, 1200, [2, 0, 3]], [PITCHER, 5, 1900, 2500, [3, 1]], [MORTAR, 5, 1900, 3500, [1, 3]],
        [WASP, 26, 310, 6000, [1, 3]]
      ]),
      wave(10, 'La Reine de Nuit', 'Noctiflora entre par le nord. Tenez un bourgeon sain, et tranchez ses lianes.', 240, 6.3, [
        [WASP, 20, 420, 0, [0, 1, 2, 3]], [CRAWLER, 8, 1200, 2000, [1, 3]], [TREANT, 4, 2200, 3000, [0, 2]], [MISTLETOE, 4, 2400, 4500, [2, 0]]
      ], 'noctiflora')
    ],
    story: {
      briefing: {
        id: 'garden_briefing', map: 0, eyebrow: 'DLC-03 · BRIEFING', title: 'La serre qui a mangé le quartier',
        description: 'Sur les cendres des vieilles fonderies de Haven, Sylva Rosier a bâti une serre et Ophélia Lierre y a semé. '
          + 'Le jardin a continué sans elles : un matin, il les a mises dehors et a refermé la porte. '
          + 'Elles y retournent avec vous. Tenez la Grande Serre cinq vagues, puis descendez aux racines.'
      },
      turning: {
        id: 'garden_turning', map: 1, eyebrow: 'VAGUE 5 · LE SOL S’OUVRE', title: 'Les Racines du Cœur',
        description: 'Belladonna retire sa couronne d’éclats et vous rend une clé : elle fermait la serre pour qu’on n’y meure plus. '
          + 'Dessous, le Cœur bat encore, et des bourgeons s’ouvrent à votre passage. Vos tours descendent avec vous. '
          + 'Cinq vagues avant que la Reine ne se lève.'
      },
      endingTitle: 'LE JARDIN SE REPOSE',
      ending: 'Noctiflora referme ses pétales et s’assied au milieu des tours, épuisée. Elle gardait le jardin contre ceux qui '
        + 'l’avaient brûlé ; personne ne lui avait dit que le feu était éteint. Belladonna lui apporte de l’eau.',
      farewell: 'accroche une lampe à la verrière. Un jardin, dit-elle, se défend aussi en laissant la porte ouverte.'
    },
    icons: {
      sylva: ['heroes/sylva', 0, 1, 0.53, 0.27, 0.36], ophelia: ['heroes/ophelia', 0, 1, 0.54, 0.35, 0.34],
      spore_hive: ['towers/spore_hive', 0, 0, 0.53, 0.57, 0.72], botanic_prism: ['towers/botanic_prism', 0, 0, 0.55, 0.52, 0.8],
      plasma_vine: ['weapons/plasma_vine', 3, 0, 0.45, 0.48, 0.76]
    },
    hooks: {
      state: () => ({ ...freshEffects(), beds: freshBeds(), sapOrder: [1, 3], lashCount: 0, leaves: [] }),
      waveState: freshEffects,
      tick(engine, run, dt) {
        ['lashes', 'leaves', 'spikes'].forEach(name => { run[name] = run[name].filter(entry => (entry.life -= dt) > 0); });
        const [serre] = GARDEN.maps;
        run.beds.forEach((bed, index) => {
          const fed = run.sapOrder.includes(index) && !(bed.dry > 0);
          bed.grown = fed ? Math.min(1, bed.grown + (dt / serre.grow)) : Math.max(0, bed.grown - (dt / serre.fold));
        });
      },
      step(engine, run, map, dt) {
        ['clouds', 'slick', 'acid', 'dazed'].forEach(name => { run[name] = run[name].filter(entry => (entry.left -= dt) > 0); });
        if (map.kind === 'brambles') updateBeds(engine, run, map, dt);
        else updateBuds(engine, run, map, dt);
        updateVines(engine, run, dt);
        updateAcid(engine, run, dt);
        updatePoison(engine, run, dt);
      },
      effects(engine, run, map, dt) {
        updateWall(engine, run, dt);
        updateSpores(engine, run, dt);
        updateCanopy(engine, run, dt);
        updateMotes(engine, run, dt);
      },
      enemyPace,
      damageFactor: (engine, run, map, tower) => (run.canopy && distance(tower, CENTER) <= GARDEN.heroes.ophelia.ultimate.radius ? GARDEN.heroes.ophelia.ultimate.damage : 1)
        * (run.dazed.some(entry => entry.tower === tower) ? GARDEN.bosses.noctiflora.signatures[0].power : 1),
      rangeFactor: (engine, run, map, tower) => (run.clouds.some(cloud => distance(cloud, tower) <= cloud.radius) ? 0.7 : 1),
      useAt: feedBed,
      bossDown(engine, run, boss) {
        Object.assign(run, { vines: run.vines.filter(vine => vine.from !== boss || release(vine)), dazed: [], acid: [] });
        run.buds.forEach(bud => { if (!bud.by) bud.rot = 0; });
        scatter(engine, run, boss, PETAL, 26);
      },
      drawGround(engine, run, map) {
        if (map.kind === 'brambles') drawBeds(engine, run, map);
        else drawRoots(engine, run, map);
        drawPuddles(engine, run);
      },
      drawGroundEffects,
      drawAir,
      drawTowerMark,
      drawLabels,
      hint(engine, run, map, tower, point) {
        if (map.kind === 'buds') {
          const index = map.buds.findIndex(bud => distance(bud, point) <= map.reach);
          if (index < 0) return { text: 'LOIN DES BOURGEONS', color: '#e2e8f0' };
          return run.buds[index].rot > 0 ? { text: 'BOURGEON INFESTÉ', color: '#fecdd3' } : { text: 'BOURGEON · SOIN 2 %/s', color: '#a7f3d0' };
        }
        const covered = map.beds.filter(bed => distance(bed, point) <= tower.range).length;
        return covered ? { text: `COUVRE ${covered} MASSIF${covered > 1 ? 'S' : ''}`, color: '#a7f3d0' } : { text: 'NE COUVRE AUCUN MASSIF', color: '#e2e8f0' };
      }
    }
  };

  function freshEffects() {
    return {
      clouds: [], slick: [], acid: [], dazed: [], vines: [], motes: [], lashes: [], spikes: [], poison: null,
      wall: null, spores: null, canopy: null, buds: GARDEN.maps[1].buds.map(() => ({ rot: 0, by: null }))
    };
  }
  function freshBeds() {
    return GARDEN.maps[0].beds.map((_, index) => ({ grown: index % 2, dry: 0, timer: 0 }));
  }

  const isGround = (engine, enemy) => !engine.isEnemyFlying(enemy);
  const climbs = enemy => Boolean(GARDEN.enemies[enemy.type]?.climbs);
  function slow(enemy, factor, seconds) {
    enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, seconds);
    enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, factor);
  }
  // Pétales et éclats d’une fin d’unité : décor seulement.
  function scatter(engine, run, enemy, color, count = 9) {
    if (engine.prefersReducedMotion || run.leaves.length > 90) return;
    for (let index = 0; index < count; index++) {
      const life = 0.5 + ((index % 4) * 0.12);
      run.leaves.push({ x: enemy.x, y: enemy.y, angle: (TAU * index) / count, reach: 34 + ((index * 17) % 40) + (count > 9 ? 70 : 0), color, life, total: life });
    }
  }

  function enemyPace(engine, run, map, enemy) {
    let pace = 1;
    const ground = isGround(engine, enemy);
    if (map.kind === 'brambles' && ground && map.beds.some((bed, index) => run.beds[index].grown >= 1 && inBed(map, index, enemy))) {
      pace = climbs(enemy) ? 1.5 : (enemy.isBoss ? map.bossSlow : map.slow);
    }
    if (ground && !enemy.isBoss && enemy.type !== SLUG && run.slick.some(drop => distance(drop, enemy) <= GARDEN.enemies[SLUG].slick.radius)) pace *= GARDEN.enemies[SLUG].slick.boost;
    if (run.canopy && ground && distance(enemy, CENTER) <= GARDEN.heroes.ophelia.ultimate.radius) pace *= enemy.isBoss ? 0.85 : GARDEN.heroes.ophelia.ultimate.slow;
    if (held(engine, run, enemy)) return enemy.isBoss ? pace * 0.3 : 0;
    // Désorientée, l’unité rebrousse chemin.
    return enemy.dlcConfused > 0 && !enemy.isBoss ? -0.65 * pace : pace;
  }

  // --- Grande Serre : massifs de ronces --------------------------------------

  // Les massifs suivent leur allée : verticaux au nord et au sud, horizontaux à l’est et à l’ouest.
  function inBed(map, index, point) {
    const bed = map.beds[index];
    const [along, across] = index % 2 ? [point.x - bed.x, point.y - bed.y] : [point.y - bed.y, point.x - bed.x];
    return Math.abs(along) <= map.half && Math.abs(across) <= map.width;
  }

  function feedBed(engine, run, map, point) {
    if (map.kind !== 'brambles') return false;
    const reach = engine.getReadableWorldSize(48, 24);
    const index = map.beds.findIndex((bed, id) => inBed(map, id, point) || distance(bed, point) <= reach);
    if (index < 0) return false;
    const { side } = map.beds[index];
    if (run.beds[index].dry > 0) engine.showFeedback(`Massif ${side} brûlé : ${Math.ceil(run.beds[index].dry)} s.`, PETAL);
    else if (run.sapOrder.includes(index)) engine.showFeedback(`Le massif ${side} a déjà la sève.`, '#a7f3d0');
    else {
      const [folded] = run.sapOrder;
      run.sapOrder = [...run.sapOrder.slice(1 - map.alive), index];
      engine.showFeedback(`Sève : ${map.beds[folded].side} → ${side}.`, SAP);
      engine.announce(`Ronces déployées, allée ${side}. L’allée ${map.beds[folded].side} se replie.`);
      audio.playPlasma?.();
    }
    return true;
  }

  function updateBeds(engine, run, map, dt) {
    run.beds.forEach((bed, index) => {
      bed.dry = Math.max(0, bed.dry - dt);
      bed.timer -= dt;
      if (bed.grown < 1 || bed.timer > 0) return;
      bed.timer = 0.5;
      [...engine.enemies].forEach(enemy => {
        if (!enemy.dead && !climbs(enemy) && isGround(engine, enemy) && inBed(map, index, enemy)) engine.damageEnemy(enemy, map.scratch * waveScale(engine));
      });
    });
  }

  // --- Racines du Cœur : bourgeons ---------------------------------------------

  const budNear = (run, map, tower) => map?.kind === 'buds' && map.buds.some((bud, index) => !(run.buds[index].rot > 0) && distance(bud, tower) <= map.reach);
  function cleanBud(engine, run, enemy, range) {
    const map = mapOf(engine);
    if (map?.kind !== 'buds') return -1;
    return map.buds.map((bud, index) => ({ index, gap: distance(bud, enemy) }))
      .filter(({ index, gap }) => gap <= range && !(run.buds[index].rot > 0)).sort((left, right) => left.gap - right.gap)[0]?.index ?? -1;
  }

  function updateBuds(engine, run, map, dt) {
    run.buds.forEach((bud, index) => {
      if (bud.by?.dead) Object.assign(bud, { rot: 0, by: null });
      bud.rot = Math.max(0, bud.rot - dt);
      if (bud.rot <= 0) {
        bud.by = null;
        return;
      }
      engine.enemies.forEach(enemy => {
        if (!enemy.dead && !enemy.isBoss && distance(enemy, map.buds[index]) <= map.foeReach) enemy.hp = Math.min(enemy.maxHp, enemy.hp + (enemy.maxHp * map.foeHeal * dt));
      });
    });
    engine.placedTowers.forEach(tower => {
      if (!budNear(run, map, tower)) return;
      tower.hp = Math.min(tower.maxHp, tower.hp + (tower.maxHp * map.heal * dt));
      if (tower.disabledTimer > 0) tower.disabledTimer = Math.max(0, tower.disabledTimer - dt);
      run.dazed.forEach(entry => { if (entry.tower === tower) entry.left -= dt; });
    });
  }

  // --- Lianes : un ennemi tient une tour -----------------------------------------

  const freeTower = (engine, run, enemy, range) => engine.placedTowers
    .filter(tower => distance(tower, enemy) <= range && !(tower.ultimateInvulnerableTimer > 0) && !run.vines.some(vine => vine.tower === tower))
    .sort((left, right) => distance(left, enemy) - distance(right, enemy))[0];
  function tie(run, from, tower, left, drain, options = {}) {
    if (run.canopy || run.vines.some(vine => vine.tower === tower)) return;
    tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, left);
    run.vines.push({ from, tower, left, drain, ...options });
  }
  // La tour se rallume à l’instant où la liane casse.
  function release(vine) {
    vine.tower.disabledTimer = 0;
    return false;
  }
  function updateVines(engine, run, dt) {
    run.vines = run.vines.filter(vine => {
      const { from, tower } = vine;
      vine.left -= dt;
      if (!engine.placedTowers.includes(tower)) return false;
      if (vine.left <= 0 || from.dead || from.stunTimer > 0 || run.canopy || tower.ultimateInvulnerableTimer > 0 || (vine.snapAt && from.hp <= vine.snapAt)) return release(vine);
      tower.hp -= vine.drain * dt;
      if (tower.hp > 0) return true;
      engine.placedTowers = engine.placedTowers.filter(entry => entry !== tower);
      engine.showFeedback(`${tower.name} étranglée.`, '#ef4444');
      return false;
    });
  }
  // [E] près d’une tour tranche les lianes qui la tiennent, quelle que soit l’héroïne.
  function cutVines(engine, run, point) {
    const before = run.vines.length;
    run.vines = run.vines.filter(vine => distance(vine.tower, point) > 120 || release(vine));
    if (run.vines.length < before) engine.showFeedback('Liane tranchée', SAP);
  }

  function updateAcid(engine, run, dt) {
    if (!run.acid.length) return;
    [...engine.placedTowers].forEach(tower => {
      const pool = run.acid.find(entry => distance(entry, tower) <= entry.radius);
      if (!pool || tower.ultimateInvulnerableTimer > 0) return;
      // L’acide ronge sans jamais achever.
      tower.hp = Math.max(Math.min(tower.hp, 1), tower.hp - (tower.maxHp * pool.drain * dt));
    });
  }

  // --- Tours et arme ----------------------------------------------------------------

  function fireHive(engine, run, { tower, data, modifiers, damage }) {
    const own = run.motes.filter(mote => mote.hive === tower);
    if (own.length >= data.swarm.max + (modifiers.extraSpores || 0)) return;
    run.motes.push({ hive: tower, x: tower.x, y: tower.y - 16, life: data.swarm.life, bite: 0, target: null, damage, sting: modifiers.stingSlow || 0, phase: (run.motes.length * 1.7) % TAU, vx: 0, vy: 0 });
    audio.playPlasma?.();
  }
  function updateMotes(engine, run, dt) {
    const { swarm } = GARDEN.towers.spore_hive;
    run.motes = run.motes.filter(mote => (mote.life -= dt) > 0 && engine.placedTowers.includes(mote.hive));
    run.motes.forEach(mote => {
      const leash = mote.hive.range * swarm.leash;
      if (!mote.target || mote.target.dead || distance(mote.target, mote.hive) > leash) {
        const chasers = enemy => run.motes.filter(other => other !== mote && other.target === enemy).length;
        mote.target = engine.enemies.filter(enemy => !enemy.dead && !(enemy.stealthTimer > 0) && distance(enemy, mote.hive) <= leash)
          .map(enemy => ({ enemy, score: distance(enemy, mote) + (chasers(enemy) * 55) }))
          .sort((left, right) => left.score - right.score)[0]?.enemy || null;
      }
      const goal = mote.target || { x: mote.hive.x + (Math.cos(mote.life * 2) * 34), y: mote.hive.y - 14 + (Math.sin(mote.life * 2) * 20), radius: 0 };
      const gap = distance(mote, goal);
      const angle = Math.atan2(goal.y - mote.y, goal.x - mote.x);
      const travel = Math.min(gap, swarm.speed * dt);
      mote.x += Math.cos(angle) * travel;
      mote.y += Math.sin(angle) * travel;
      mote.bite -= dt;
      if (!mote.target || gap > goal.radius + 12 || mote.bite > 0) return;
      mote.bite = swarm.bite;
      if (mote.sting) slow(mote.target, mote.target.isBoss ? 0.9 : mote.sting, 0.9);
      engine.damageEnemyFromDefense(mote.hive, mote.target, mote.damage);
    });
  }

  const RAYS = [['rgba(225, 29, 72, 0.45)', '#ffe4e6'], ['rgba(251, 191, 36, 0.45)', '#fef9c3'], ['rgba(56, 189, 248, 0.45)', '#e0f2fe'], ['rgba(232, 121, 249, 0.45)', '#fae8ff'], ['rgba(163, 230, 53, 0.45)', '#f7fee7']];
  function firePrism(engine, run, { tower, target, data, modifiers, damage }) {
    const { count, reach, ratio } = data.refract;
    const rays = count + (modifiers.extraRays || 0);
    const at = { x: target.x, y: target.y };
    beam(run, { from: { x: tower.x, y: tower.y }, to: at, lift: 20, life: 0.26, width: 3.4, outer: 'rgba(52, 211, 153, 0.5)', inner: '#ecfdf5' });
    const near = engine.enemies.filter(enemy => enemy !== target && !enemy.dead && distance(enemy, at) <= reach && engine.canDefenseTargetEnemy(tower, enemy))
      .sort((left, right) => distance(left, at) - distance(right, at)).slice(0, rays);
    near.forEach((enemy, index) => {
      const [outer, inner] = RAYS[index % RAYS.length];
      beam(run, { from: at, to: { x: enemy.x, y: enemy.y }, life: 0.26, width: 2.4, outer, inner });
    });
    const back = modifiers.converge ? rays - near.length : 0;
    engine.damageEnemyFromDefense(tower, target, damage * (1 + (back * ratio)));
    near.forEach(enemy => engine.damageEnemyFromDefense(tower, enemy, damage * ratio));
    audio.playPlasma?.();
  }

  function fireVine(engine, run, { weapon, target, data, damage, angle }) {
    run.lashCount++;
    const evolved = weapon.isEvolved === true;
    const crown = evolved && run.lashCount % data.crown.every === 0;
    const reach = crown ? data.range + data.extra : Math.max(230, Math.min(data.range, distance(target, CENTER)) + data.extra);
    run.lashes.push({ angle, reach, crown, evolved, side: run.lashCount % 2 ? 1 : -1, life: crown ? 0.55 : 0.32, total: crown ? 0.55 : 0.32 });
    [...engine.enemies].forEach(enemy => {
      if (enemy.dead || (enemy !== target && distance(enemy, CENTER) > reach + enemy.radius)) return;
      const turn = Math.atan2(enemy.y - CENTER.y, enemy.x - CENTER.x) - angle;
      if (!crown && enemy !== target && Math.abs(Math.atan2(Math.sin(turn), Math.cos(turn))) > data.arc) return;
      if (crown) poison(run, enemy, data.crown.poison * weapon.level, data.crown.seconds);
      engine.damageEnemy(enemy, crown ? damage * data.crown.ratio : damage);
    });
    audio.playPlasma?.();
  }

  // --- Poison : une rose sur l’ennemi, qui passe au voisin -----------------------------

  function poison(run, enemy, damage, seconds, contagious = false) {
    if (enemy.dead) return;
    const known = enemy.dlcPoison;
    enemy.dlcPoison = {
      left: Math.max(known?.left || 0, seconds), damage: Math.max(known?.damage || 0, damage), timer: known?.timer ?? 0.5,
      contagious: contagious || Boolean(known?.contagious)
    };
    if (!run.poison) run.poison = new Set();
    run.poison.add(enemy);
  }
  function updatePoison(engine, run, dt) {
    if (!run.poison) return;
    const { spread, spreadSeconds, killHeal } = GARDEN.heroes.sylva.ultimate;
    [...run.poison].forEach(enemy => {
      const dose = enemy.dlcPoison;
      if (!enemy.dead && dose) {
        dose.left -= dt;
        dose.timer -= dt;
        if (dose.timer <= 0) {
          dose.timer += 0.5;
          engine.damageEnemy(enemy, dose.damage * waveScale(engine));
        }
      }
      if (enemy.dead) {
        run.poison.delete(enemy);
        if (!dose?.contagious || enemy.hp > 0) return;
        const healed = Math.min(run.bloomHeal || 0, engine.citadel.maxHp * killHeal);
        if (healed > 0) {
          run.bloomHeal -= healed;
          engine.healCitadel(healed);
        }
        engine.enemies.filter(other => !other.dead && !other.dlcPoison && distance(other, enemy) <= spread).slice(0, 2)
          .forEach(other => poison(run, other, dose.damage, spreadSeconds, true));
      } else if (dose.left <= 0) {
        enemy.dlcPoison = null;
        run.poison.delete(enemy);
      }
    });
  }

  // --- Héroïnes ---------------------------------------------------------------------

  function castWall(engine, run, point, effect) {
    cutVines(engine, run, point);
    // Le mur se dresse en travers du tronçon de route le plus proche du point visé.
    const legs = engine.spawnRoutes.flatMap(({ polyline }) => polyline.slice(1).map((to, index) => ({ from: polyline[index], to })))
      .map(leg => ({ ...leg, gap: engine.distToSegment(point, leg.from, leg.to) })).sort((left, right) => left.gap - right.gap);
    const { from, to } = legs[0];
    const length = distance(from, to);
    const [ux, uy] = [(to.x - from.x) / length, (to.y - from.y) / length];
    const t = Math.max(0, Math.min(length, ((point.x - from.x) * ux) + ((point.y - from.y) * uy)));
    const { half } = effect;
    const at = { x: from.x + (ux * t), y: from.y + (uy * t) };
    if (run.wall) burstWall(engine, run);
    run.wall = {
      ...at, ux, uy, x1: at.x - (uy * half), y1: at.y + (ux * half), x2: at.x + (uy * half), y2: at.y - (ux * half),
      left: effect.seconds, total: effect.seconds, hp: effect.hp * waveScale(engine), maxHp: effect.hp * waveScale(engine), timer: 0
    };
    scatter(engine, run, at, PETAL, 9);
  }
  // Retenue : au sol, contre la face extérieure du mur. Les rampeurs l’escaladent.
  function held(engine, run, enemy) {
    const { wall } = run;
    if (!wall || climbs(enemy) || !isGround(engine, enemy)) return false;
    const ahead = ((wall.x - enemy.x) * wall.ux) + ((wall.y - enemy.y) * wall.uy);
    return ahead > -4 && ahead <= enemy.radius + 12
      && engine.distToSegment(enemy, { x: wall.x1, y: wall.y1 }, { x: wall.x2, y: wall.y2 }) <= enemy.radius + 14;
  }
  function burstWall(engine, run) {
    const { wall } = run;
    const { burst, burstRadius } = GARDEN.heroes.sylva.active;
    run.wall = null;
    [...engine.enemies].forEach(enemy => {
      if (!enemy.dead && engine.distToSegment(enemy, { x: wall.x1, y: wall.y1 }, { x: wall.x2, y: wall.y2 }) <= burstRadius + enemy.radius) engine.damageEnemy(enemy, burst * waveScale(engine));
    });
    [-0.6, 0, 0.6].forEach(share => scatter(engine, run, { x: wall.x + ((wall.x1 - wall.x) * share), y: wall.y + ((wall.y1 - wall.y) * share) }, '#fecdd3', 10));
    audio.playExplosion?.();
  }
  function updateWall(engine, run, dt) {
    const { wall } = run;
    if (!wall) return;
    const effect = GARDEN.heroes.sylva.active;
    wall.left -= dt;
    wall.timer -= dt;
    const against = engine.enemies.filter(enemy => !enemy.dead && held(engine, run, enemy));
    against.forEach(enemy => {
      wall.hp -= (Number(enemy.damage) || 10) * (enemy.isBoss ? 4 : 1) * dt;
      enemy.attackAnimationTimer = 0.2;
    });
    if (wall.timer <= 0) {
      wall.timer = effect.tick;
      against.forEach(enemy => engine.damageEnemy(enemy, effect.thorns * waveScale(engine)));
    }
    if (wall.left <= 0 || wall.hp <= 0) burstWall(engine, run);
  }

  function castBloom(engine, run, effect) {
    run.bloomHeal = engine.citadel.maxHp * effect.cap;
    engine.healCitadel(engine.citadel.maxHp * effect.heal);
    engine.enemies.filter(enemy => !enemy.dead && inArena(engine, enemy)).forEach(enemy => {
      poison(run, enemy, enemy.isBoss ? effect.damage * 2 : effect.damage, effect.seconds, true);
      scatter(engine, run, enemy, '#fb7185', 5);
    });
  }

  function castSpores(engine, run, { x, y }, effect) {
    cutVines(engine, run, { x, y });
    run.spores = { x, y, left: effect.seconds, total: effect.seconds, timer: effect.tick, seen: new Set() };
  }
  function updateSpores(engine, run, dt) {
    const effect = GARDEN.heroes.ophelia.active;
    const { spores } = run;
    engine.enemies.forEach(enemy => { if (enemy.dlcConfused > 0) enemy.dlcConfused = Math.max(0, enemy.dlcConfused - dt); });
    if (!spores) return;
    spores.left -= dt;
    spores.timer -= dt;
    const inside = engine.enemies.filter(enemy => !enemy.dead && distance(enemy, spores) <= effect.radius + (enemy.radius * 0.5));
    inside.forEach(enemy => {
      slow(enemy, enemy.isBoss ? 0.8 : effect.slow, 0.5);
      if (spores.seen.has(enemy)) return;
      spores.seen.add(enemy);
      enemy.dlcConfused = effect.confusion * (enemy.isBoss ? 0.5 : 1);
    });
    if (spores.timer <= 0) {
      spores.timer += effect.tick;
      // Désorientés, ils frappent le voisin le plus proche.
      inside.filter(enemy => enemy.dlcConfused > 0).forEach(enemy => {
        const victim = inside.filter(other => other !== enemy && !other.dead).sort((left, right) => distance(left, enemy) - distance(right, enemy))[0] || enemy;
        enemy.attackAnimationTimer = 0.25;
        engine.damageEnemy(victim, effect.damage * waveScale(engine));
      });
    }
    if (spores.left <= 0) run.spores = null;
  }

  function castCanopy(engine, run, effect) {
    run.canopy = { left: effect.seconds, total: effect.seconds };
    run.dazed = [];
    run.vines = run.vines.filter(release);
  }
  function updateCanopy(engine, run, dt) {
    if (!run.canopy) return;
    const { radius, heal } = GARDEN.heroes.ophelia.ultimate;
    engine.placedTowers.forEach(tower => {
      if (distance(tower, CENTER) > radius) return;
      tower.disabledTimer = 0;
      tower.hp = Math.min(tower.maxHp, tower.hp + (tower.maxHp * heal * dt));
    });
    if ((run.canopy.left -= dt) <= 0) run.canopy = null;
  }

  // --- Boss --------------------------------------------------------------------------

  // Les épines sortent l’une après l’autre, de Belladonna jusqu’à la tour la plus chère.
  function growSpikes(engine, run, boss, signature, common) {
    const target = priciest(engine, 1)[0] || engine.citadel;
    const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
    const count = Math.max(2, Math.min(9, Math.ceil(distance(target, boss) / signature.gap)));
    for (let index = 1; index <= count; index++) {
      const reach = Math.min(index * signature.gap, distance(target, boss));
      strike(engine, run, {
        ...common, x: boss.x + (Math.cos(angle) * reach), y: boss.y + (Math.sin(angle) * reach), radius: signature.radius, wait: (index - 1) * 0.12, label: index === count ? signature.label : '',
        then: (_, __, zone) => run.spikes.push({ x: zone.x, y: zone.y, life: 0.9, total: 0.9 })
      });
    }
    boss.dlcHold = signature.windup;
  }
  // L’acide coule sur deux tours et dans le massif nourri le plus proche : lui retirer la sève à temps le sauve.
  function pourAcid(engine, run, boss, signature, common, targets) {
    targets.forEach(tower => strike(engine, run, {
      ...common, x: tower.x, y: tower.y, radius: signature.radius,
      then: (_, __, zone) => run.acid.push({ x: zone.x, y: zone.y, radius: signature.radius, left: signature.seconds, drain: signature.drain })
    }));
    const map = mapOf(engine);
    if (map?.kind !== 'brambles') return;
    const index = run.sapOrder.slice().sort((left, right) => distance(map.beds[left], boss) - distance(map.beds[right], boss)).find(id => !(run.beds[id].dry > 0));
    if (index === undefined) return;
    strike(engine, run, {
      ...common, ...map.beds[index], damage: 0, disable: 0, radius: map.half, label: 'RETIREZ LA SÈVE',
      then() {
        if (!run.sapOrder.includes(index)) return engine.showFeedback('Massif sauvé', SAP);
        run.beds[index].dry = signature.dry;
        return engine.showFeedback(`Massif ${map.beds[index].side} brûlé`, RED);
      }
    });
  }
  function dropShards(engine, run, boss, signature, common) {
    const towers = engine.placedTowers;
    for (let index = 0; index < signature.shards; index++) {
      const near = towers.length && index % 5 ? towers[Math.floor(engine.getRunRandom() * towers.length)] : engine.citadel;
      const spread = near === engine.citadel ? 150 : 40;
      const angle = engine.getRunRandom() * TAU;
      strike(engine, run, {
        ...common, x: near.x + (Math.cos(angle) * spread), y: near.y + (Math.sin(angle) * spread), radius: signature.radius, wait: index * 0.16,
        citadel: signature.citadel, label: '', shard: true,
        then: (_, __, zone) => scatter(engine, run, zone, '#a7f3d0', 6)
      });
    }
    engine.showTacticalBanner('VERRIÈRE BRISÉE', 'LE TOIT TOMBE', 'Les éclats visent vos tours, au hasard.', 'danger', 2600);
  }
  // Le pollen fait délirer les tours ; à l’abri d’un bourgeon sain, il ne prend pas.
  function spreadPollen(engine, run, boss, signature, common, targets) {
    targets.forEach((tower, index) => strike(engine, run, {
      ...common, x: tower.x, y: tower.y, radius: signature.radius, wait: index * 0.25,
      then(_, __, zone) {
        engine.placedTowers.forEach(entry => {
          if (distance(entry, zone) > zone.radius || run.canopy || budNear(run, mapOf(engine), entry)) return;
          run.dazed = run.dazed.filter(other => other.tower !== entry);
          run.dazed.push({ tower: entry, left: signature.seconds });
        });
      }
    }));
  }
  function strangle(engine, run, boss, signature, common, targets) {
    targets.forEach((tower, index) => strike(engine, run, {
      ...common, x: tower.x, y: tower.y, radius: signature.radius, wait: index * 0.3, damage: 0,
      then() {
        if (engine.placedTowers.includes(tower)) tie(run, boss, tower, signature.seconds, signature.drain * waveScale(engine), { snapAt: boss.hp - (boss.maxHp * signature.snap) });
      }
    }));
    engine.showTacticalBanner('LIANES ÉTRANGLEUSES', 'VOS TOURS SONT TENUES', '[E] sur une tour tranche sa liane. Blesser la Reine les casse toutes.', 'danger', 3600);
  }
  // Une rosace de pétales, puis une seconde dans les intervalles. Les bourgeons virent au rouge.
  function openRosette(engine, run, boss, signature, common) {
    const first = Math.atan2(CENTER.y - boss.y, CENTER.x - boss.x);
    [0, 1].forEach(volley => {
      for (let petal = 0; petal < signature.petals; petal++) {
        const angle = first + ((petal + (volley / 2)) * (TAU / signature.petals));
        strike(engine, run, {
          ...common, x: boss.x, y: boss.y, x2: boss.x + (Math.cos(angle) * 600), y2: boss.y + (Math.sin(angle) * 600), width: signature.width,
          wait: volley * signature.second, citadel: petal ? 0 : signature.citadel * 2, label: petal ? '' : signature.label, petal: true
        });
      }
    });
    boss.dlcHold = signature.windup + signature.second;
    run.buds.forEach(bud => { bud.rot = Math.max(bud.rot, signature.rot); });
  }

  // --- Unités sans planche : dessinées ici ----------------------------------------------
  // Repère du socle : centre de l’unité, 10 unités = son rayon, marche vers la droite.
  // Leur planche d’emprunt, réduite à un point, ne sert qu’à l’ombre et au repli hors ligne.

  const sway = (enemy, engine, speed = 6) => (engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * speed) + (Number(enemy.animationPhase) || 0)));
  const wink = (engine, speed, phase = 0) => (engine.prefersReducedMotion ? 0.5 : 0.5 + (Math.sin((engine.animationClock * speed) + phase) * 0.5));

  function blob(ctx, fill, outline, width, trace) {
    ctx.beginPath();
    trace(ctx);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (!outline) return;
    ctx.strokeStyle = outline;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function shade(ctx, x, y, radius, light, dark) {
    const tone = ctx.createRadialGradient(x - (radius * 0.35), y - (radius * 0.45), radius * 0.1, x, y, radius);
    tone.addColorStop(0, light);
    tone.addColorStop(1, dark);
    return tone;
  }
  const oval = (x, y, rx, ry, turn = 0) => ctx => ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
  // Pattes de racine : trois de chaque côté, qui s’agitent en marchant.
  function rootLegs(ctx, step, color, from = 5, spread = 9) {
    ctx.lineCap = 'round';
    [-1, 1].forEach(side => [0.35, 0.7, 1].forEach((share, index) => {
      const lift = step * (index % 2 ? -1.6 : 1.6) * side;
      [[DARK, 3.6], [color, 1.9]].forEach(([stroke, width]) => {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(side * share * 4, from);
        ctx.quadraticCurveTo(side * share * spread, from - 1 + lift, side * ((share * spread) + 2), from + 7 + lift);
        ctx.stroke();
      });
    }));
  }
  // L’éclair d’impact des planches, pour les unités dessinées.
  const BODY = 0.64;
  function lit(ctx, enemy, draw) {
    ctx.scale(BODY, BODY);
    draw();
    if (!(enemy.hitFlashTimer > 0)) return;
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= 0.4;
    draw();
  }

  // Gui : une boule de rameaux fourchus, baies blanches, sur pattes de racine.
  function drawMistletoe(ctx, enemy, engine) {
    const rooted = engine.dlcRun?.buds?.some(bud => bud.by === enemy);
    const step = rooted ? 0 : sway(enemy, engine, 9);
    lit(ctx, enemy, () => {
      rootLegs(ctx, step, '#a16207', 6, rooted ? 13 : 9);
      for (let index = 0; index < 11; index++) {
        const angle = ((TAU * index) / 11) + (step * 0.05);
        const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
        [-0.32, 0.32].forEach((fork, side) => blob(ctx, side ? '#a3c957' : '#4d7c0f', '#111f04', 1.2, oval(cos * 9.5, (sin * 9.5) - 3, 6, 2.5, angle + fork)));
      }
      blob(ctx, shade(ctx, 0, -3, 9, '#84cc16', '#1a2e05'), '#1a2e05', 1.3, oval(0, -3, 7.6, 7.6));
      [[-5, -8], [5, -8.4], [0, -11.5], [-7, -1], [7.4, -2], [0.5, 3.2]].forEach(([x, y]) => blob(ctx, rooted ? '#fda4af' : '#fefce8', '#4d7c0f', 0.8, oval(x, y, 2.3, 2.3)));
      // La bouche rouge : le vampire.
      blob(ctx, '#7f1d1d', '#1a0505', 0.8, oval(1.5, -2.6, 3.6, rooted ? 3 : 1.7));
      blob(ctx, '#fff7ed', null, 0, path => { path.moveTo(-0.6, -4); path.lineTo(0.6, -1.4); path.lineTo(1.4, -4); path.moveTo(2, -4); path.lineTo(3, -1.4); path.lineTo(4, -4); });
    });
  }

  // Népenthès : une urne ventrue à col rouge ; le couvercle s’ouvre, le ventre grossit.
  function drawPitcher(ctx, enemy, engine) {
    const step = sway(enemy, engine, 7);
    const swell = 1 + ((enemy.dlcMeals || 0) * 0.08) + (enemy.dlcGulp > 0 ? 0.08 : 0);
    ctx.scale(swell, swell);
    lit(ctx, enemy, () => {
      rootLegs(ctx, step, '#4d7c0f', 7, 8);
      const skin = ctx.createLinearGradient(-9, 0, 10, 0);
      skin.addColorStop(0, '#d8a5dd');
      skin.addColorStop(0.35, '#a1249f');
      skin.addColorStop(1, '#4a044e');
      blob(ctx, skin, '#2e0432', 1.6, path => {
        path.moveTo(-6.5, -9);
        path.bezierCurveTo(-6, -3, -12.5, 1, -10.5, 7);
        path.bezierCurveTo(-8.5, 13, 8.5, 13, 10.5, 7);
        path.bezierCurveTo(12.5, 1, 6, -3, 6.5, -9);
        path.closePath();
      });
      ctx.strokeStyle = '#d9f99d';
      ctx.lineWidth = 0.9;
      [-5, 0, 5].forEach(x => { ctx.beginPath(); ctx.moveTo(x * 0.8, -6); ctx.quadraticCurveTo(x * 1.7, 3, x, 9); ctx.stroke(); });
      blob(ctx, '#1a0216', '#be123c', 2.6, oval(0, -9.4, 7.2, 2.9));
      const open = enemy.dlcGulp > 0 ? 0.05 : 0.5 + (step * 0.08);
      ctx.save();
      ctx.translate(-6.4, -10.5);
      ctx.rotate(-open);
      blob(ctx, shade(ctx, 6, -2, 9, '#bef264', '#3f6212'), '#1a2e05', 1.3, oval(7, -1.6, 8, 3.2));
      ctx.restore();
      // Un cran lumineux par proie avalée.
      for (let meal = 0; meal < (enemy.dlcMeals || 0); meal++) blob(ctx, '#fef08a', '#4a044e', 0.6, oval(-6 + (meal * 3), 6.4, 1.2, 1.2));
    });
  }

  // Amadouvier : un tronc à trois chapeaux superposés. En souche, un moignon de braise et son décompte.
  function drawPolypore(ctx, enemy, engine) {
    const stump = enemy.dlcStump > 0;
    lit(ctx, enemy, () => {
      if (stump) {
        const glow = wink(engine, 7);
        blob(ctx, `rgba(251, 146, 60, ${0.2 + (glow * 0.2)})`, null, 0, oval(0, 5, 13, 8));
        blob(ctx, '#57341b', '#1c0f05', 1.5, path => { path.moveTo(-9, 10); path.lineTo(-6.5, 0); path.lineTo(-3, 3); path.lineTo(0, -1.5); path.lineTo(3, 2.4); path.lineTo(6.5, -0.4); path.lineTo(9, 10); path.closePath(); });
        [[-4, 6], [0, 4], [4, 6.6]].forEach(([x, y]) => blob(ctx, glow > 0.5 ? '#fed7aa' : '#fb923c', null, 0, oval(x, y, 1.6, 1.6)));
        const share = 1 - (enemy.dlcStump / GARDEN.enemies[POLYPORE].stump.seconds);
        ctx.strokeStyle = 'rgba(28, 15, 5, 0.85)';
        ctx.lineWidth = 3.4;
        circle(ctx, 0, 3, 14);
        ctx.stroke();
        ctx.strokeStyle = '#fdba74';
        ctx.lineWidth = 2;
        circle(ctx, 0, 3, 14, -TAU / 4, (-TAU / 4) + (TAU * share));
        ctx.stroke();
        return;
      }
      rootLegs(ctx, sway(enemy, engine, 8), '#7c4a21', 6, 8);
      blob(ctx, enemy.dlcReborn ? '#9a3412' : '#6b4423', '#1c0f05', 1.4, path => { path.moveTo(-5, 9); path.quadraticCurveTo(-3.4, -4, -4.4, -13); path.lineTo(4, -13); path.quadraticCurveTo(3.4, -4, 5.4, 9); path.closePath(); });
      [[-1.5, 2.6, 12.5], [1.5, -5.4, 10.5], [-0.4, -12.6, 8]].forEach(([x, y, reach]) => {
        // Chapeau en console : dessous crème, dessus cerné de brun, orange et crème.
        blob(ctx, '#ffedd5', '#1c0f05', 1.2, oval(x, y + 1.6, reach, 2.8));
        [['#6b2710', 1], ['#c2501a', 0.76], ['#eec08f', 0.42]].forEach(([color, share], ring) => blob(ctx, color, ring ? null : '#1c0f05', 1.2, path => {
          path.ellipse(x, y + 1, reach * share, 6.4 * share, 0, Math.PI, TAU);
          path.closePath();
        }));
      });
    });
  }

  // Limace : longue, basse et dorée, manteau de feuille et cornes à œil.
  function drawSlug(ctx, enemy, engine) {
    const crawl = sway(enemy, engine, 7);
    const stretch = crawl * 1.4;
    lit(ctx, enemy, () => {
      blob(ctx, 'rgba(254, 240, 138, 0.5)', null, 0, oval(-6, 8.4, 17 + stretch, 3));
      const body = ctx.createLinearGradient(0, -7, 0, 9);
      body.addColorStop(0, '#f3dfa6');
      body.addColorStop(0.45, '#c47f17');
      body.addColorStop(1, '#5b2a0c');
      blob(ctx, body, '#3b1a04', 1.5, path => {
        path.moveTo(-21 - stretch, 8);
        path.quadraticCurveTo(-13, -1 - crawl, -5, -4);
        path.quadraticCurveTo(3, -7 + crawl, 9, -5);
        path.quadraticCurveTo(16 + stretch, -4, 15 + stretch, 3);
        path.quadraticCurveTo(14 + stretch, 8, 8, 8.5);
        path.closePath();
      });
      blob(ctx, '#15803d', '#052e16', 1.2, path => { path.moveTo(-13, -0.4); path.quadraticCurveTo(-4, -13, 7, -5.4); path.quadraticCurveTo(-1, 3.6, -13, -0.4); });
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 0.9;
      line(ctx, { x: -12, y: -0.8 }, { x: 5, y: -5.2 });
      [[11, -4, 15], [13.5, -3, 20]].forEach(([x, y, tip]) => {
        const end = { x: tip + stretch, y: -12 + (crawl * 1.2) };
        [['#3b1a04', 3], ['#fbbf24', 1.6]].forEach(([color, width]) => { ctx.strokeStyle = color; ctx.lineWidth = width; line(ctx, { x: x + stretch, y }, end); });
        blob(ctx, '#fffbeb', '#3b1a04', 0.9, oval(end.x, end.y, 1.9, 1.9));
        blob(ctx, '#111827', null, 0, oval(end.x + 0.5, end.y, 0.8, 0.8));
      });
    });
  }

  // --- Dessin du décor ----------------------------------------------------------------

  // Suite pseudo-aléatoire fixe : le décor ne change pas d’une image à l’autre.
  const grain = seed => { const value = Math.sin(seed * 127.1) * 43758.5453; return value - Math.floor(value); };

  // Un sarment épineux le long d’une courbe, dessiné jusqu’à `share`.
  function thornVine(ctx, points, share, width, tones) {
    const last = Math.max(1, Math.round((points.length - 1) * share));
    const shown = points.slice(0, last + 1);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tones.forEach((color, layer) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width * [1.7, 1, 0.34][layer];
      ctx.beginPath();
      shown.forEach(({ x, y }, index) => (index ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    });
    ctx.fillStyle = tones[2];
    ctx.strokeStyle = tones[0];
    ctx.lineWidth = 0.8;
    for (let index = 1; index < last; index += 2) {
      const [from, to] = [shown[index], shown[index + 1] || shown[index]];
      const angle = Math.atan2(to.y - from.y, to.x - from.x) + ((index % 4 === 1 ? 1 : -1) * 1.9);
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const size = width * 1.9;
      ctx.beginPath();
      ctx.moveTo(from.x - (sin * width * 0.6), from.y + (cos * width * 0.6));
      ctx.lineTo(from.x + (cos * size), from.y + (sin * size));
      ctx.lineTo(from.x + (sin * width * 0.6), from.y - (cos * width * 0.6));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  const curve = (from, bend, to, steps = 14) => Array.from({ length: steps + 1 }, (_, index) => {
    const t = index / steps;
    return {
      x: ((1 - t) ** 2 * from.x) + (2 * t * (1 - t) * bend.x) + (t * t * to.x),
      y: ((1 - t) ** 2 * from.y) + (2 * t * (1 - t) * bend.y) + (t * t * to.y)
    };
  });

  function rose(ctx, x, y, size, color = ROSE) {
    blob(ctx, '#4c0519', null, 0, oval(x, y + 1, size * 1.2, size * 1.1));
    for (let petal = 0; petal < 5; petal++) {
      const angle = (TAU * petal) / 5;
      blob(ctx, petal % 2 ? color : '#fb7185', '#4c0519', 0.7, oval(x + (Math.cos(angle) * size * 0.55), y + (Math.sin(angle) * size * 0.5), size * 0.6, size * 0.5, angle));
    }
    blob(ctx, '#fecdd3', null, 0, oval(x, y, size * 0.28, size * 0.28));
  }

  const LIVE = ['#03160d', '#166534', '#4ade80'];
  const IDLE = ['#03160d', '#14532d', '#3f8f5f'];
  const BURNT = ['#0c0a09', '#57534e', '#a8a29e'];
  let brambles = null;
  function bedVines(map) {
    if (!brambles) {
      brambles = map.beds.map((bed, index) => Array.from({ length: 13 }, (_, vine) => {
        const seed = (index * 31) + (vine * 7) + 3;
        const side = vine % 2 ? 1 : -1;
        const along = -map.half + 4 + ((map.half * 2 - 8) * (vine / 12));
        const clamp = u => Math.max(-map.half, Math.min(map.half, u));
        const place = (u, v) => (index % 2 ? { x: bed.x + u, y: bed.y + v } : { x: bed.x + v, y: bed.y + u });
        return curve(place(along, side * (map.width + 12)), place(clamp(along + ((grain(seed) - 0.5) * 190)), side * 26 * (grain(seed + 1) - 0.4)), place(clamp(along + ((grain(seed + 2) - 0.5) * 120)), -side * (map.width - 4 - (grain(seed + 4) * 22))));
      }));
    }
    return brambles;
  }

  function drawBeds(engine, run, map) {
    const { ctx } = engine;
    const vines = bedVines(map);
    map.beds.forEach((bed, index) => {
      const state = run.beds[index];
      const fed = run.sapOrder.includes(index);
      const [rx, ry] = index % 2 ? [map.half + 12, map.width + 14] : [map.width + 14, map.half + 12];
      blob(ctx, 'rgba(3, 20, 13, 0.42)', null, 0, oval(bed.x, bed.y, rx, ry));
      const tones = state.dry > 0 ? BURNT : (fed ? LIVE : IDLE);
      vines[index].forEach((points, vine) => {
        thornVine(ctx, points, 0.2 + (0.8 * state.grown), 3 + (grain(vine + 2) * 2.4), tones);
        if (state.grown > 0.85 && vine % 3 === 0) rose(ctx, points[10].x, points[10].y, 6.5);
      });
      // Cadre de fer forgé : plein et vif où va la sève, pointillé où l’on peut l’envoyer.
      ctx.lineWidth = 3;
      ctx.strokeStyle = state.dry > 0 ? '#a8a29e' : (fed ? SAP : '#fcd34d');
      ctx.setLineDash(fed ? [] : [9, 8]);
      ctx.beginPath();
      ctx.ellipse(bed.x, bed.y, rx, ry, 0, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      if (!fed || state.dry > 0) return;
      // La sève tourne le long du cadre.
      const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 0.8;
      for (let drop = 0; drop < 4; drop++) {
        const angle = turn + ((TAU * drop) / 4);
        blob(ctx, '#ecfdf5', SAP, 1.5, oval(bed.x + (Math.cos(angle) * rx), bed.y + (Math.sin(angle) * ry), 4, 4));
      }
    });
  }

  function drawRoots(engine, run, map) {
    const { ctx } = engine;
    const flow = engine.prefersReducedMotion ? 0 : -engine.animationClock * 26;
    engine.spawnRoutes.forEach(({ polyline }) => {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(polyline[0].x, polyline[0].y);
        polyline.slice(1, -1).forEach((point, index) => {
          const next = polyline[index + 2];
          ctx.quadraticCurveTo(point.x, point.y, (point.x + next.x) / 2, (point.y + next.y) / 2);
        });
        ctx.lineTo(CENTER.x, CENTER.y);
        ctx.stroke();
      };
      [['rgba(3, 14, 9, 0.5)', 46], ['rgba(66, 42, 22, 0.55)', 36], ['rgba(20, 60, 40, 0.75)', 24]].forEach(([color, width]) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        trace();
      });
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 26]);
      ctx.lineDashOffset = flow;
      trace();
      ctx.setLineDash([]);
      ctx.lineDashOffset = 0;
    });
    map.buds.forEach((bud, index) => {
      const { rot } = run.buds[index];
      const sick = rot > 0;
      const beat = wink(engine, 2.4, index);
      ctx.globalAlpha = 1;
      const aura = ctx.createRadialGradient(bud.x, bud.y, 8, bud.x, bud.y, map.reach);
      aura.addColorStop(0, sick ? 'rgba(190, 18, 60, 0.42)' : 'rgba(251, 191, 36, 0.3)');
      aura.addColorStop(1, sick ? 'rgba(190, 18, 60, 0.05)' : 'rgba(52, 211, 153, 0.03)');
      ctx.fillStyle = aura;
      circle(ctx, bud.x, bud.y, map.reach);
      ctx.fill();
      ctx.strokeStyle = sick ? 'rgba(251, 113, 133, 0.85)' : 'rgba(167, 243, 208, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash(sick ? [6, 7] : []);
      ctx.stroke();
      ctx.setLineDash([]);
      // La tige rejoint chaque tour soignée.
      if (!sick) {
        engine.placedTowers.forEach(tower => {
          if (distance(tower, bud) > map.reach) return;
          ctx.strokeStyle = 'rgba(3, 22, 13, 0.7)';
          ctx.lineWidth = 7;
          line(ctx, bud, tower);
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 3;
          line(ctx, bud, tower);
        });
      }
      drawBud(ctx, bud, sick, beat);
      const parasite = run.buds[index].by;
      if (parasite && !parasite.dead) thornVine(ctx, curve(parasite, { x: (parasite.x + bud.x) / 2, y: ((parasite.y + bud.y) / 2) - 26 }, bud, 10), 1, 3.4, ['#1a0505', '#9f1239', '#fda4af']);
    });
  }

  function drawBud(ctx, bud, sick, beat) {
    ctx.save();
    ctx.translate(bud.x, bud.y);
    for (let leaf = 0; leaf < 6; leaf++) {
      const angle = ((TAU * leaf) / 6) + 0.3;
      blob(ctx, leaf % 2 ? '#166534' : '#14532d', '#03160d', 1.6, oval(Math.cos(angle) * 21, (Math.sin(angle) * 17) + 4, 14, 6.5, angle));
    }
    const petals = sick ? ['#4c0519', '#9f1239'] : ['#047857', '#34d399'];
    [-0.75, 0.75, -0.36, 0.36, 0].forEach((lean, index) => {
      ctx.save();
      ctx.rotate(lean * (sick ? 0.55 : 1));
      blob(ctx, petals[index % 2], '#03160d', 1.7, path => { path.moveTo(0, 13); path.quadraticCurveTo(-15, -4, 0, -29); path.quadraticCurveTo(15, -4, 0, 13); });
      ctx.restore();
    });
    const heart = 6 + (beat * 2.4);
    blob(ctx, sick ? 'rgba(251, 113, 133, 0.35)' : 'rgba(253, 230, 138, 0.45)', null, 0, oval(0, -5, heart * 2, heart * 2));
    blob(ctx, sick ? '#fb7185' : '#fef3c7', sick ? '#4c0519' : '#b45309', 1.4, oval(0, -5, heart, heart * 1.2));
    ctx.restore();
  }

  function drawPuddles(engine, run) {
    const { ctx } = engine;
    run.slick.forEach(({ x, y, left }) => {
      ctx.globalAlpha = Math.min(0.2, left * 0.1);
      blob(ctx, '#fcd34d', null, 0, oval(x, y + 6, 17, 7));
      ctx.globalAlpha *= 2;
      blob(ctx, '#fef9c3', null, 0, oval(x - 3, y + 4, 6, 1.6));
    });
    run.acid.forEach(({ x, y, radius, left }) => {
      ctx.globalAlpha = Math.min(0.75, left);
      blob(ctx, shade(ctx, x, y, radius, 'rgba(217, 70, 239, 0.65)', 'rgba(74, 4, 78, 0.5)'), '#f0abfc', 2.5, oval(x, y, radius, radius));
      for (let bubble = 0; bubble < 7; bubble++) {
        const angle = (bubble * 2.4) + 0.6;
        const swell = wink(engine, 4, bubble);
        blob(ctx, null, '#fae8ff', 1.4, oval(x + (Math.cos(angle) * radius * 0.62), y + (Math.sin(angle) * radius * 0.62), 2 + (swell * 5), 2 + (swell * 5)));
      }
    });
    ctx.globalAlpha = 1;
  }

  const crystal = (ctx, x, y, height, lean, tones) => {
    const width = height * 0.24;
    blob(ctx, tones[1], tones[0], 1.4, path => { path.moveTo(x - width, y); path.lineTo(x + lean, y - height); path.lineTo(x + width, y); path.lineTo(x, y + (width * 0.7)); path.closePath(); });
    blob(ctx, tones[2], null, 0, path => { path.moveTo(x - (width * 0.45), y - 1); path.lineTo(x + lean, y - height); path.lineTo(x + (width * 0.1), y); path.closePath(); });
  };

  function drawGroundEffects(engine, run) {
    const { ctx } = engine;
    if (run.canopy) {
      const { radius } = GARDEN.heroes.ophelia.ultimate;
      const rise = engine.prefersReducedMotion ? 1 : Math.min(1, (run.canopy.total - run.canopy.left) * 2, run.canopy.left * 2);
      ctx.globalAlpha = 0.2 * rise;
      blob(ctx, '#10b981', null, 0, oval(CENTER.x, CENTER.y, radius, radius));
      ctx.globalAlpha = 0.9 * rise;
      for (let leaf = 0; leaf < 96; leaf++) {
        const angle = (TAU * leaf) / 96;
        const rim = radius - ((leaf % 4) * 9);
        blob(ctx, leaf % 3 ? '#15803d' : '#4ade80', '#052e16', 1.4, oval(CENTER.x + (Math.cos(angle) * rim), CENTER.y + (Math.sin(angle) * rim), 24, 8, angle + 1.1 + (leaf % 2 ? 0.5 : -0.3)));
      }
      ctx.globalAlpha = 1;
    }
    run.strikes.forEach(zone => {
      if (!zone.petal || zone.wait > 0) return;
      const open = engine.prefersReducedMotion ? 1 : 1 - (zone.delay / zone.total);
      ctx.save();
      ctx.translate(zone.x, zone.y);
      ctx.rotate(Math.atan2(zone.y2 - zone.y, zone.x2 - zone.x));
      ctx.globalAlpha = 0.5;
      const tone = ctx.createLinearGradient(0, 0, 600, 0);
      tone.addColorStop(0, '#4c0519');
      tone.addColorStop(0.6, '#e11d48');
      tone.addColorStop(1, '#fecdd3');
      blob(ctx, tone, '#ffe4e6', 2, path => { path.moveTo(0, 0); path.quadraticCurveTo(280, -zone.width * 2.1 * open, 600 * Math.max(0.3, open), 0); path.quadraticCurveTo(280, zone.width * 2.1 * open, 0, 0); });
      ctx.restore();
    });
    run.spikes.forEach(({ x, y, life, total }) => {
      const up = engine.prefersReducedMotion ? 1 : Math.min(1, (total - life) * 9, life * 3);
      [[-20, 6, 34, -7], [16, 8, 40, 6], [-2, 2, 62, 2], [6, 16, 28, 3], [-13, 16, 24, -3]].forEach(([dx, dy, height, lean]) => crystal(ctx, x + dx, y + dy, height * up, lean, ['#4a044e', '#d946ef', '#fdf4ff']));
    });
    const { wall } = run;
    if (wall) {
      const up = engine.prefersReducedMotion ? 1 : Math.min(1, (wall.total - wall.left) * 5);
      thornVine(ctx, curve({ x: wall.x1, y: wall.y1 }, { x: wall.x - (wall.ux * 14), y: wall.y - (wall.uy * 14) }, { x: wall.x2, y: wall.y2 }), up, 9, LIVE);
      const spots = Array.from({ length: 9 }, (_, index) => ({ share: index / 8, seed: index + 1 }))
        .map(({ share, seed }) => ({ x: wall.x1 + ((wall.x2 - wall.x1) * share), y: wall.y1 + ((wall.y2 - wall.y1) * share), seed })).sort((left, right) => left.y - right.y);
      const worn = 0.55 + (0.45 * Math.max(0, wall.hp / wall.maxHp));
      spots.forEach(({ x, y, seed }) => crystal(ctx, x + (wall.ux * (seed % 2 ? 9 : -9)), y + 7 + (wall.uy * (seed % 2 ? 6 : -6)), (32 + (grain(seed + 5) * 26)) * up * worn, ((seed % 2 ? wall.ux : -wall.ux) * 14) + ((grain(seed + 9) - 0.5) * 8), ['#4c0519', '#fb7185', '#fff1f2']));
      rose(ctx, wall.x, wall.y + 4, 9);
    }
  }

  function drawVine(engine, vine) {
    const { ctx } = engine;
    const { from, tower } = vine;
    const swayed = engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * 5) + tower.x) * 12;
    const middle = { x: ((from.x + tower.x) / 2) + swayed, y: ((from.y + tower.y) / 2) - 26 };
    const tones = from.isBoss ? ['#1a0505', '#9f1239', '#fda4af'] : ['#03160d', '#4d7c0f', '#bef264'];
    thornVine(ctx, curve(from, middle, tower, 16), 1, from.isBoss ? 5 : 3.6, tones);
    [0, 1, 2].forEach(turn => {
      ctx.strokeStyle = tones[turn === 1 ? 2 : 1];
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(tower.x, tower.y + 9 - (turn * 9), 21 - (turn * 2), 7, 0.25, 0, TAU);
      ctx.stroke();
    });
  }

  function drawLash(engine, run, lash) {
    const { ctx } = engine;
    const data = GARDEN.weapon;
    const share = engine.prefersReducedMotion ? 0.55 : 1 - (lash.life / lash.total);
    const at = (angle, reach) => ({ x: CENTER.x + (Math.cos(angle) * reach), y: CENTER.y + (Math.sin(angle) * reach) });
    ctx.globalAlpha = Math.min(1, lash.life * 7);
    if (lash.crown) {
      const reach = engine.citadel.radius + ((lash.reach - engine.citadel.radius) * Math.min(1, share * 1.5));
      const ring = Array.from({ length: 73 }, (_, index) => at((TAU * index) / 72, reach + (index % 2 ? 7 : -7)));
      thornVine(ctx, ring, 1, 8, ['#4c0519', '#e11d48', '#fecdd3']);
      for (let bloom = 0; bloom < 12; bloom++) {
        const point = at((TAU * bloom) / 12, reach);
        rose(ctx, point.x, point.y, 11);
      }
      ctx.globalAlpha = 1;
      return;
    }
    const swing = lash.angle + (lash.side * data.arc * ((share * 2) - 1));
    // Traîne : la zone balayée reste marquée un instant.
    ctx.fillStyle = lash.evolved ? 'rgba(225, 29, 72, 0.2)' : 'rgba(52, 211, 153, 0.2)';
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, lash.reach, ...(lash.side > 0 ? [lash.angle - data.arc, swing] : [swing, lash.angle + data.arc]));
    ctx.arc(CENTER.x, CENTER.y, engine.citadel.radius, ...(lash.side > 0 ? [swing, lash.angle - data.arc] : [lash.angle + data.arc, swing]), true);
    ctx.fill();
    const root = at(lash.angle, engine.citadelOutset);
    const tip = at(swing, lash.reach);
    const bend = at(swing - (lash.side * 0.42), lash.reach * 0.72);
    thornVine(ctx, curve(root, bend, tip, 18), 1, lash.evolved ? 8 : 6, lash.evolved ? ['#4c0519', '#e11d48', '#fecdd3'] : ['#022c22', '#10b981', '#ecfdf5']);
    drawWeaponSprite(engine, run, {
      x: tip.x, y: tip.y, angle: Math.atan2(tip.y - bend.y, tip.x - bend.x), evolved: lash.evolved,
      frame: engine.prefersReducedMotion ? 3 : 2 + Math.floor(share * 3), size: engine.getReadableWorldSize(lash.evolved ? 92 : 74, 40)
    });
    ctx.globalAlpha = 1;
  }

  function drawCloud(engine, { x, y, radius, left }, inner, outer, motes, spin) {
    const { ctx } = engine;
    const time = engine.prefersReducedMotion ? 0 : engine.animationClock;
    ctx.globalAlpha = Math.min(1, left * 2);
    for (let puff = 0; puff < 7; puff++) {
      const angle = ((TAU * puff) / 7) + (time * spin);
      const at = { x: x + (Math.cos(angle) * radius * 0.5), y: y + (Math.sin(angle) * radius * 0.5) };
      const tone = ctx.createRadialGradient(at.x, at.y, 2, at.x, at.y, radius * 0.55);
      tone.addColorStop(0, inner);
      tone.addColorStop(1, outer);
      ctx.fillStyle = tone;
      circle(ctx, at.x, at.y, radius * 0.55);
      ctx.fill();
    }
    ctx.fillStyle = motes;
    for (let mote = 0; mote < 16; mote++) {
      const angle = (mote * 2.4) + (time * spin * 3);
      circle(ctx, x + (Math.cos(angle) * radius * (0.2 + (grain(mote + 1) * 0.75))), y + (Math.sin(angle) * radius * (0.2 + (grain(mote + 1) * 0.75))), 2 + (grain(mote + 7) * 2));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawAir(engine, run, map) {
    const { ctx } = engine;
    run.clouds.forEach(cloud => drawCloud(engine, cloud, 'rgba(225, 29, 72, 0.3)', 'rgba(251, 191, 36, 0)', '#fde68a', 0.25));
    if (run.spores) {
      const { radius } = GARDEN.heroes.ophelia.active;
      drawCloud(engine, { ...run.spores, radius }, 'rgba(251, 191, 36, 0.36)', 'rgba(251, 191, 36, 0)', '#fef9c3', 0.9);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([3, 9]);
      circle(ctx, run.spores.x, run.spores.y, radius);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    run.vines.forEach(vine => drawVine(engine, vine));
    run.lashes.forEach(lash => drawLash(engine, run, lash));
    run.motes.forEach(mote => {
      const flutter = engine.prefersReducedMotion ? 0 : Math.sin((engine.animationClock * 14) + mote.phase) * 3;
      const size = engine.getReadableWorldSize(5, 3);
      blob(ctx, mote.sting ? 'rgba(251, 113, 133, 0.35)' : 'rgba(251, 191, 36, 0.35)', null, 0, oval(mote.x, mote.y + flutter, size * 2, size * 2));
      [-0.7, 0.7].forEach(side => blob(ctx, '#d1fae5', '#065f46', 0.8, oval(mote.x + (side * size), mote.y + flutter - (size * 0.6), size, size * 0.45, side)));
      blob(ctx, mote.sting ? '#fb7185' : '#fbbf24', '#451a03', 1.2, oval(mote.x, mote.y + flutter, size * 0.8, size * 0.95));
    });
    engine.enemies.forEach(enemy => {
      if (enemy.dead) return;
      const top = enemy.y - engine.getReadableWorldSize(enemy.radius + 12, 14);
      if (enemy.dlcPoison) rose(ctx, enemy.x + (enemy.radius * 0.6), top + 6, engine.getReadableWorldSize(6, 4));
      if (!(enemy.dlcConfused > 0) || enemy.isBoss) return;
      // Trois grains d’or qui tournent : l’unité a perdu sa route.
      const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 6;
      [0, 1, 2].forEach(star => blob(ctx, '#fde047', '#713f12', 1, oval(enemy.x + (Math.cos(turn + ((TAU * star) / 3)) * 12), top + (Math.sin(turn + ((TAU * star) / 3)) * 4), 3, 3)));
    });
    // Les éclats de verrière tombent pendant toute l’annonce.
    run.strikes.forEach(zone => {
      if (!zone.shard || zone.wait > 0) return;
      const height = engine.prefersReducedMotion ? 60 : (zone.delay / zone.total) * 330;
      ctx.save();
      ctx.translate(zone.x, zone.y - height);
      ctx.rotate(engine.prefersReducedMotion ? 0.4 : (zone.delay * 3) + zone.x);
      blob(ctx, 'rgba(110, 231, 183, 0.85)', '#ecfdf5', 1.6, path => { path.moveTo(-4, -20); path.lineTo(12, -4); path.lineTo(3, 18); path.lineTo(-11, 5); path.closePath(); });
      ctx.restore();
    });
    run.leaves.forEach(({ x, y, angle, reach, color, life, total }) => {
      const share = 1 - (life / total);
      ctx.globalAlpha = life / total;
      blob(ctx, color, 'rgba(4, 22, 15, 0.7)', 1, oval(x + (Math.cos(angle) * reach * share), y + (Math.sin(angle) * reach * share) - (share * 12), 7, 3.4, angle + (share * 5)));
    });
    ctx.globalAlpha = 1;
    drawPetals(engine, map);
  }

  // Pluie de pétales cristallins et pollen lumineux ; rien ne bouge en mouvement réduit.
  function drawPetals(engine, map) {
    if (engine.prefersReducedMotion) return;
    const { ctx } = engine;
    const time = engine.animationClock;
    for (let index = 0; index < 26; index++) {
      const fall = ((time * (16 + ((index % 5) * 6))) + (index * 83)) % 880;
      const x = 60 + ((index * 211) % 1080) + (Math.sin((time * 0.9) + index) * 26);
      if (index % 3 === 0) {
        ctx.globalAlpha = 0.25 + (0.35 * wink(engine, 2.5, index));
        blob(ctx, POLLEN, null, 0, oval(x, 840 - fall, 2.6, 2.6));
        continue;
      }
      ctx.globalAlpha = 0.42;
      const flip = Math.abs(Math.sin((time * 1.8) + index));
      blob(ctx, index % 2 ? '#fb7185' : (map.kind === 'buds' ? '#6ee7b7' : '#fda4af'), 'rgba(255, 241, 242, 0.8)', 0.7, oval(x, fall - 40, 6.5, 1.2 + (flip * 2.6), index + (time * 0.7)));
    }
    ctx.globalAlpha = 1;
  }

  function drawTowerMark(engine, run, map, tower) {
    const dazed = run.dazed.find(entry => entry.tower === tower);
    if (!dazed) return;
    const { ctx } = engine;
    const turn = engine.prefersReducedMotion ? 0 : engine.animationClock * 4;
    [ROSE, POLLEN, '#a78bfa'].forEach((color, index) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      circle(ctx, tower.x, tower.y - 8, 14 + (index * 6), turn + (index * 2.1), turn + (index * 2.1) + 3.4);
      ctx.stroke();
    });
    if (!(tower.disabledTimer > 0)) label(engine, `DÉLIRE ${dazed.left.toFixed(1)} s`, tower.x, tower.y - 40, '#fde68a', 10);
  }

  function drawLabels(engine, run, map) {
    if (map.kind === 'brambles') {
      map.beds.forEach((bed, index) => {
        // L’annonce d’acide de Belladonna prend la place de l’étiquette.
        if (run.strikes.some(zone => zone.x === bed.x && zone.y === bed.y)) return;
        const { dry, grown } = run.beds[index];
        const fed = run.sapOrder.includes(index);
        const [text, color] = dry > 0 ? [`BRÛLÉ ${Math.ceil(dry)} s`, '#d6d3d1']
          : (fed ? [grown < 1 ? 'POUSSE…' : 'RONCES', '#a7f3d0'] : ['ENVOYER LA SÈVE', '#fde68a']);
        // Au nord et au sud, l’étiquette se place à côté de l’allée pour rester dans l’écran.
        const [x, y] = index % 2 ? [bed.x, bed.y - map.width - 26] : [bed.x + map.width + engine.getReadableWorldSize(66, 52), bed.y];
        label(engine, text, x, y, color, 11);
      });
    } else {
      map.buds.forEach((bud, index) => {
        if (run.buds[index].rot > 0) label(engine, `INFESTÉ ${Math.ceil(run.buds[index].rot)} s`, bud.x, bud.y + 34, '#fecdd3', 11);
      });
    }
    if (run.canopy) label(engine, `CANOPÉE · ${Math.ceil(run.canopy.left)} s`, CENTER.x, CENTER.y - 176, '#a7f3d0', 14);
    if (run.wall) label(engine, `MUR ${Math.ceil(run.wall.left)} s`, run.wall.x, run.wall.y - 62, '#fecdd3', 11);
  }

  core.register(GARDEN);
})(typeof window !== 'undefined' ? window : globalThis);
