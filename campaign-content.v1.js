(function installInfernalCityCampaignContent(global) {
  'use strict';

  const base = global.INFERNAL_CITY_EXPANSION;
  if (!base || global.INFERNAL_CITY_CAMPAIGN_CONTENT) return;

  // Two waves per Throne, in the order of the boss schedule (even waves).
  const waveNames = [
    'Les Forges de Xyra', 'Le Creuset de Xyra',
    'La Procession d’Ossuary', 'La Crypte d’Ossuary',
    'Les Voiles de Nhal’Zara', 'Le Néant de Nhal’Zara',
    'Les Cendres d’Astarra', 'Le Brasier d’Astarra',
    'Les Voiles d’Umbrael', 'L’Éclipse d’Umbrael',
    'Les Miasmes de Pestifera', 'La Cour de Pestifera',
    'La Marée de Vexara', 'Le Dernier Pavillon de Vexara',
    'Les Griffes de Kali-X', 'Le Duel de Kali-X',
    'La Cour de Malika', 'Le Verdict de Malika',
    'Les Ombres de Noctis', 'La Nuit de Noctis'
  ];
  const legacyEnemyCycles = [
    ['runner', 'swarmer', 'flying'],
    ['brute', 'runner', 'bulwark'],
    ['artillery', 'swarmer', 'splitter'],
    ['bulwark', 'brute', 'artillery'],
    ['flying', 'runner', 'splitter'],
    ['splitter', 'bulwark', 'artillery'],
    ['runner', 'flying', 'artillery'],
    ['brute', 'splitter', 'bulwark'],
    ['swarmer', 'flying', 'runner'],
    ['bulwark', 'artillery', 'splitter']
  ];
  const legionFactionOrder = [
    'bioforge', 'ossuary', 'void', 'infernal', 'shadow',
    'plague', 'dreadtide', 'quantum', 'ash', 'nightmare'
  ];
  const legions = global.INFERNAL_CITY_ENEMY_LEGIONS;
  const hasCompleteLegions = Boolean(legions && legionFactionOrder.every(factionId => (
    Array.isArray(legions.factions?.[factionId]?.enemyIds)
    && legions.factions[factionId].enemyIds.length === 5
  )));
  const enemyCycles = hasCompleteLegions
    ? legionFactionOrder.map(factionId => [...legions.factions[factionId].enemyIds])
    : legacyEnemyCycles;

  function getEnemyThreatRating(type) {
    const definition = legions?.enemies?.[type] || base.enemyDefinitions?.[type] || {};
    const authored = Number(definition.balance?.threatRating);
    if (Number.isFinite(authored) && authored > 0) return authored;
    const stats = definition.stats || definition;
    const hp = Math.max(1, Number(stats.hp) || 100);
    const damage = Math.max(0, Number(stats.damage) || 10);
    const cooldownSeconds = Math.max(0.35, (Number(stats.attackCooldownMs) || 1500) / 1000);
    const armor = Math.max(0, Math.min(0.7, Number(stats.armor) || 0));
    const tier = Math.max(1, Number(definition.tier) || 1);
    return Math.max(5, Math.min(80, Math.round(
      (hp / (120 * Math.max(0.3, 1 - armor))) + ((damage / cooldownSeconds) * 0.5) + (tier * 1.5)
    )));
  }

  function getEnemyCountScale(type) {
    return Number(Math.max(0.12, Math.min(1.35, 9 / getEnemyThreatRating(type))).toFixed(4));
  }

  function createThreatGroup(type, allocatedBudget, intervalMs, delayMs, routePattern, maxCount) {
    const threatRating = getEnemyThreatRating(type);
    const count = Math.max(1, Math.min(maxCount, Math.round(allocatedBudget / threatRating)));
    const scheduledThreat = count * threatRating;
    return {
      type,
      count,
      intervalMs: Math.min(1800, Math.max(intervalMs, Math.round(340 + threatRating * 14))),
      delayMs,
      routePattern,
      countScale: getEnemyCountScale(type),
      threatRating,
      allocatedThreatBudget: Math.round(allocatedBudget),
      scheduledThreat
    };
  }

  const tenThronesWaves = waveNames.map((name, index) => {
    const wave = index + 1;
    const contract = Math.floor(index / 2);
    const isBoss = wave % 2 === 0;
    const factionTypes = enemyCycles[contract];
    const types = hasCompleteLegions
      ? (isBoss
        ? [factionTypes[3], factionTypes[4], factionTypes[0]]
        : [factionTypes[0], factionTypes[1], factionTypes[2]])
      : factionTypes;
    const reconnaissanceBudget = 145 + contract * 28;
    const threatBudget = Math.round(reconnaissanceBudget * (isBoss ? 1.18 : 1));
    const shares = isBoss ? [0.3, 0.28, 0.42] : [0.46, 0.33, 0.21];
    const intervals = isBoss ? [900, 1250, 480] : [620, 780, 960];
    const delays = [0, 850, 1800];
    const maxCounts = isBoss ? [5, 4, 22] : [22, 14, 10];
    const routes = [
      [contract % 4, (contract + 2) % 4],
      [(contract + 1) % 4, (contract + 3) % 4],
      [contract % 4, (contract + 1) % 4, (contract + 2) % 4, (contract + 3) % 4]
    ];
    const groups = types.map((type, groupIndex) => createThreatGroup(
      type,
      threatBudget * shares[groupIndex],
      intervals[groupIndex],
      delays[groupIndex],
      routes[groupIndex],
      maxCounts[groupIndex]
    ));
    const scheduledThreat = groups.reduce((total, group) => total + group.scheduledThreat, 0);
    return {
      number: wave,
      name,
      contract: contract + 1,
      objective: isBoss ? 'Interrompre le rituel du Trône' : 'Sécuriser le relais avancé',
      layoutPolicy: ['western_wall', 'southern_watch', 'twin_rift', 'convergence'][contract % 4],
      intermissionMs: isBoss ? 7200 : 5200,
      reward: 42 + (wave * 12),
      threatBudget,
      scheduledThreat,
      threatUtilization: Number((scheduledThreat / threatBudget).toFixed(3)),
      groups
    };
  });

  const extraMutators = [
    ['ashen_tax', 'Dîme de Cendre', 'Les constructions coûtent plus cher, les objectifs secondaires rapportent davantage.', 2, { defenseCostMultiplier: 1.15, secondaryRewardMultiplier: 1.5 }],
    ['glass_legion', 'Légion de Verre', 'Les ennemis frappent plus fort mais possèdent moins de santé.', 2, { enemyDamageMultiplier: 1.35, enemyHpMultiplier: 0.78 }],
    ['black_tide', 'Marée Noire', 'Les groupes sont plus nombreux et les troupes terrestres accélèrent.', 2, { groupCountMultiplier: 1.25, groundSpeedMultiplier: 1.08 }],
    ['silent_sky', 'Ciel Silencieux', 'Les volants entrent furtivement mais rapportent davantage de Bio-Coins.', 3, { flyingStealthSeconds: 3.5, flyingRewardMultiplier: 1.25 }],
    ['thorn_road', 'Route d’Épines', 'Les routes ralentissent les ennemis mais drainent les barrières.', 2, { enemySpeedMultiplier: 0.88, barrierHpDrainPerSecond: 0.5 }],
    ['royal_guard', 'Garde Royale', 'Davantage de lourds escortent des spécialistes renforcés.', 3, { heavyCountMultiplier: 1.4, specialistHpMultiplier: 1.2 }],
    ['broken_clock', 'Horloge Brisée', 'Les ennemis attaquent plus vite, mais le score de fin augmente.', 2, { enemyFireRateMultiplier: 0.78, completionScoreMultiplier: 1.12 }],
    ['blood_price', 'Prix du Sang', 'La vente rembourse moins, les éliminations valent davantage.', 3, { sellRatioMultiplier: 0.65, coinRewardMultiplier: 1.22 }],
    ['storm_cells', 'Cellules d’Orage', 'Les spécialistes résistent au contrôle mais rapportent davantage.', 3, { specialistControlResistanceMultiplier: 0.7, specialistRewardMultiplier: 1.25 }],
    ['hollow_armor', 'Armure Creuse', 'Les lourds résistent aux tirs directs mais craignent les zones.', 3, { heavyDirectDamageMultiplier: 0.78, heavySplashDamageMultiplier: 1.3 }],
    ['hungry_rift', 'Faille Affamée', 'La Citadelle perd lentement des points de vie, les caisses sont plus fréquentes.', 3, { citadelHpDrainPerSecond: 0.55, crateChanceMultiplier: 1.65 }],
    ['queen_gambit', 'Gambit de la Reine', 'Un objectif secondaire parfait multiplie le score.', 2, { secondaryRewardMultiplier: 2, completionScoreMultiplier: 1.1 }],
    ['neon_fog', 'Brouillard Néon', 'La portée des défenses baisse, les ennemis révélés subissent plus de dégâts.', 2, { defenseRangeMultiplier: 0.86, revealedDamageTakenMultiplier: 1.25 }],
    ['chain_reaction', 'Réaction en Chaîne', 'Les scissipares se multiplient, les dégâts de zone augmentent.', 3, { splitOnDeathChance: 0.18, splashDamageMultiplier: 1.22 }],
    ['siege_moon', 'Lune de Siège', 'L’artillerie tire plus vite, les projectiles hostiles sont plus lents.', 3, { artilleryFireRateMultiplier: 0.72, hostileProjectileSpeedMultiplier: 0.82 }],
    ['last_bastion', 'Dernier Bastion', 'Les barrières sont renforcées, les autres défenses sont plus fragiles.', 2, { barrierHpMultiplier: 1.6, defenseHpMultiplier: 0.88 }],
    ['wild_magic', 'Magie Sauvage', 'Les effets de contrôle durent plus longtemps mais les boss récupèrent plus vite.', 3, { controlDurationMultiplier: 1.28, bossControlResistanceMultiplier: 0.55 }],
    ['coin_eclipse', 'Éclipse Monétaire', 'Moins de Bio-Coins, davantage de Crédits aux paliers.', 2, { coinRewardMultiplier: 0.76, milestoneMetaMultiplier: 1.5 }],
    // Extension « Horizon Aérien & Météo de Siège » : horizon-runtime.v1.js applique ces règles.
    ['acid_monsoon', 'Mousson Acide', 'Pluie acide permanente : armures ennemies −15 %, vos défenses perdent 1 PV par seconde.', 2, { forcedWeather: 'acid_rain', weatherCorrosionPerSecond: 1 }],
    ['ion_tempest', 'Tempête Captive', 'Tempête ionique permanente : la foudre coupe une défense 2 s toutes les 9 s.', 3, { forcedWeather: 'ion_storm', ionStrikeSeconds: 9 }],
    ['pale_mist', 'Brume Pâle', 'Brume infernale permanente : radar réduit, défenses courtes +15 %, volants −10 % de vitesse.', 1, { forcedWeather: 'infernal_fog', flyingSpeedMultiplier: 0.9 }],
    ['storm_eye', 'Œil du Cyclone', 'Le ciel ne se calme jamais et tous les effets de la météo sont doublés.', 3, { forcedWeather: 'cycle', weatherIntensityMultiplier: 2 }],
    ['dry_sky', 'Ciel d’Airain', 'Aucune météo. Éliminations +12 % de Bio-Coins, troupes terrestres +6 % de vitesse.', 1, { forcedWeather: 'clear', coinRewardMultiplier: 1.12, groundSpeedMultiplier: 1.06 }],
    ['headwind', 'Vent Debout', 'Vos projectiles volent 25 % moins vite, les volants 12 % moins vite.', 2, { defenseProjectileSpeedMultiplier: 0.75, flyingSpeedMultiplier: 0.88, aerialRaidShare: 0.12 }],
    ['air_raid', 'Raid Aérien', 'Un ennemi sur trois arrive par les airs.', 3, { aerialRaidShare: 0.34 }],
    ['winged_legion', 'Légion Ailée', 'Les volants ont 30 % de santé en plus et rapportent 40 % de plus.', 2, { flyingHpMultiplier: 1.3, flyingRewardMultiplier: 1.4, aerialRaidShare: 0.12 }],
    ['falling_embers', 'Chute de Braises', 'Un volant abattu s’écrase : 18 dégâts aux défenses proches.', 2, { flyingCrashDamage: 18, aerialRaidShare: 0.12 }],
    ['jet_stream', 'Courant-Jet', 'Les volants vont 22 % plus vite mais subissent 20 % de dégâts en plus.', 2, { flyingSpeedMultiplier: 1.22, flyingDamageTakenMultiplier: 1.2, aerialRaidShare: 0.12 }],
    ['sky_wardens', 'Gardiens du Ciel', 'Chaque volant entre avec un bouclier égal à 30 % de sa santé.', 3, { flyingShieldRatio: 0.3, aerialRaidShare: 0.12 }],
    ['bomber_wing', 'Escadre de Bombardiers', 'Les volants larguent une bombe sur la défense qu’ils survolent toutes les 4 s.', 3, { flyingBombSeconds: 4, aerialRaidShare: 0.12 }]
  ].map(([id, name, description, difficulty, modifiers]) => ({ id, name, description, difficulty, modifiers, tags: ['professional', 'infinitum'] }));

  const defenseRoles = {
    direct: ['vulcan_turret', 'plasma_mortar', 'missile_pod', 'railgun_pylon', 'sawblade_turret', 'orbital_beam'],
    antiAir: ['laser_drone', 'railgun_pylon', 'tesla_spire', 'missile_pod'],
    utility: ['cryo_cannon', 'gravity_well', 'sonic_cannon', 'emp_tower', 'aegis_barrier', 'magnet_drone', 'blood_shrine']
  };
  function stablePick(rng, values) {
    return values[Math.floor(rng() * values.length) % values.length];
  }
  function createProfessionalDaily(value = new Date(), playerSalt = '') {
    const baseChallenge = base.utils.createDailyChallenge(value, playerSalt);
    const rng = base.utils.createSeededRng(baseChallenge.seed ^ 0xa53c9e1d);
    const heroines = ['aria', 'kira', 'rin', 'selene', 'vespera', 'carmilla', ...Object.keys(global.INFERNAL_CITY_CHARACTERS?.heroines || {})];
    const pickedDefenseIds = [];
    const pickRole = role => {
      const unused = defenseRoles[role].filter(id => !pickedDefenseIds.includes(id));
      const choice = stablePick(rng, unused.length > 0 ? unused : defenseRoles[role]);
      pickedDefenseIds.push(choice);
      return choice;
    };
    return {
      ...baseChallenge,
      heroId: stablePick(rng, [...new Set(heroines)]),
      startingDefenseIds: [
        pickRole('direct'),
        pickRole('antiAir'),
        pickRole('utility')
      ]
    };
  }

  global.INFERNAL_CITY_CAMPAIGN_CONTENT = Object.freeze({
    version: '3.1.0',
    tenThronesWaves,
    enemyCycles: Object.freeze(enemyCycles.map(types => Object.freeze([...types]))),
    legionCampaignEnabled: hasCompleteLegions,
    getEnemyCountScale,
    getEnemyThreatRating,
    infinitumMutators: Object.freeze([...base.infinitumMutators, ...extraMutators]),
    createDailyChallenge: createProfessionalDaily,
    defenseRoles: Object.freeze(defenseRoles)
  });
})(typeof window !== 'undefined' ? window : globalThis);
