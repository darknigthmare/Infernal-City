// Horizon Aérien & Météo de Siège (GAME_BIBLE §15.3, §15.5, §16.2) : effets météo, mutateurs du ciel,
// ennemis Apex au-delà de la vague 20 et Ruée des Trônes sans fin.
(function installHorizon(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityHorizonV1) return;
  Object.defineProperty(proto, '__infernalCityHorizonV1', { value: true });

  const sorties = root.INFERNAL_CITY_SORTIES;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const percent = value => `${Math.round(value * 100)}\u00a0%`;

  const isPlainEnemy = enemy => !enemy.isBoss && !enemy.isMiniBoss && !enemy.saboteur;

  function hurtDefense(engine, tower, amount, cause) {
    if (!(amount > 0) || Number(tower.ultimateInvulnerableTimer) > 0) return;
    tower.hp -= amount;
    if (tower.hp > 0) return;
    const index = engine.placedTowers.indexOf(tower);
    if (index < 0) return;
    engine.placedTowers.splice(index, 1);
    engine.showFeedback(`${tower.name} détruite ${cause}.`, '#ef4444');
  }

  function blastDefenses(engine, x, y, radius, damage, cause) {
    [...engine.placedTowers].filter(tower => Math.hypot(tower.x - x, tower.y - y) <= radius).forEach(tower => {
      engine.addFloatingText(`-${Math.round(damage)}`, tower.x, tower.y - 24, '#fca5a5');
      hurtDefense(engine, tower, damage, cause);
    });
  }

  // --- Météo --------------------------------------------------------------

  // Valeurs de la bible. Le défi quotidien garde sa règle d’origine (recharge +15 %, rien d’autre).
  const WEATHER = Object.freeze({
    armor: 0.15, recharge: 0.2, longRange: 0.1, longRangeFrom: 345, shortDamage: 0.15, shortRangeTo: 230, radar: 300
  });
  // Libellé court du HUD, puis règle complète annoncée à l’ouverture de la vague.
  const LABELS = {
    acid_rain: k => [`Acide · armure −${percent(WEATHER.armor * k)}`, `Pluie acide : armures, auras et boucliers ennemis −${percent(WEATHER.armor * k)}`],
    ion_storm: k => [`Ionique · [E] +${percent(WEATHER.recharge * k)}`, `Tempête ionique : recharge [E] +${percent(WEATHER.recharge * k)}, défenses à longue portée −${percent(WEATHER.longRange * k)}`],
    infernal_fog: k => [`Brume · courtes +${percent(WEATHER.shortDamage * k)}`, `Brume infernale : radar réduit, défenses à courte portée +${percent(WEATHER.shortDamage * k)} de dégâts`]
  };

  const mutatorsOf = engine => engine.getActiveRunMutators() || [];
  const modifier = (engine, key) => mutatorsOf(engine).reduce((value, mutator) => value || mutator.modifiers?.[key] || 0, 0);
  const total = (engine, key) => mutatorsOf(engine).reduce((sum, mutator) => sum + (Number(mutator.modifiers?.[key]) || 0), 0);
  const product = (engine, key) => mutatorsOf(engine).reduce((value, mutator) => value * (Number(mutator.modifiers?.[key]) || 1), 1);

  const baseWeather = proto.getActiveTacticalWeather;
  proto.getActiveTacticalWeather = function getForcedOrTacticalWeather() {
    if (this.dailyChallenge) return baseWeather.call(this);
    // Le dernier contrat du ciel l’emporte sur les précédents.
    const forced = mutatorsOf(this).map(mutator => mutator.modifiers?.forcedWeather).filter(Boolean).pop();
    if (!forced) return baseWeather.call(this);
    return forced === 'cycle' ? ['infernal_fog', 'acid_rain', 'ion_storm'][this.wave % 3] : forced;
  };

  // 0 hors météo, 1 en temps normal, 2 sous l’Œil du Cyclone.
  proto.getWeatherIntensity = function getWeatherIntensity(kind) {
    if (this.dailyChallenge || this.getActiveTacticalWeather() !== kind) return 0;
    return product(this, 'weatherIntensityMultiplier');
  };

  const baseRecharge = proto.getWeatherAbilityRecharge;
  proto.getWeatherAbilityRecharge = function getBibleRecharge() {
    return this.dailyChallenge ? baseRecharge.call(this) : 1 + (WEATHER.recharge * this.getWeatherIntensity('ion_storm'));
  };

  const weatherRange = (engine, defense, range) => (
    defense && Number(defense.baseRange) >= WEATHER.longRangeFrom
      ? range * (1 - (WEATHER.longRange * engine.getWeatherIntensity('ion_storm')))
      : range
  );
  const baseFindTarget = proto.findTarget;
  proto.findTarget = function findTargetInWeather(x, y, range, defense = null) {
    return baseFindTarget.call(this, x, y, weatherRange(this, defense, range), defense);
  };
  const baseInRange = proto.getEnemiesInRange;
  proto.getEnemiesInRange = function getEnemiesInWeather(x, y, range, defense = null) {
    return baseInRange.call(this, x, y, weatherRange(this, defense, range), defense);
  };

  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function damageInWeather(defense, enemy, amount) {
    let value = amount;
    if (defense && enemy) {
      if (Number(defense.baseRange) <= WEATHER.shortRangeTo) value *= 1 + (WEATHER.shortDamage * this.getWeatherIntensity('infernal_fog'));
      if (this.isEnemyFlying(enemy)) value *= product(this, 'flyingDamageTakenMultiplier');
    }
    return baseDefenseDamage.call(this, defense, enemy, value);
  };

  const baseHUD = proto.updateHUD;
  proto.updateHUD = function updateHUDWithWeather() {
    const result = baseHUD.call(this);
    const weather = this.getActiveTacticalWeather();
    const intensity = this.getWeatherIntensity(weather);
    const node = LABELS[weather] && intensity && document.getElementById('hud-weather-txt');
    if (node) [node.textContent, node.title] = LABELS[weather](intensity);
    const objective = this.isTowerMode && document.getElementById('mission-objective-txt');
    if (objective) objective.textContent = `Tour Infinitum · sécuriser l’étage ${this.wave} / 100`;
    return result;
  };

  // Radar réduit : au-delà de la brume, ni compte, ni secteur, ni délai.
  const baseReadout = proto.updateThreatReadout;
  proto.updateThreatReadout = function updateThreatReadoutInFog() {
    const reach = WEATHER.radar / Math.max(1, this.getWeatherIntensity('infernal_fog'));
    if (!this.enemies.length || !this.getWeatherIntensity('infernal_fog')) return baseReadout.call(this);
    const all = this.enemies;
    this.enemies = all.filter(enemy => distance(enemy, this.citadel) <= this.citadel.radius + reach);
    try {
      if (this.enemies.length) return baseReadout.call(this);
    } finally { this.enemies = all; }
    const readout = document.getElementById('mission-threat-txt');
    if (readout) {
      readout.textContent = 'Radar brouillé · contacts dans la brume';
      readout.dataset.state = 'approach';
    }
    return undefined;
  };

  // --- Apex ---------------------------------------------------------------

  const APEX_FROM = 21;
  const APEX = Object.freeze({
    shield: { name: 'Égide', color: '#67e8f9', ratio: 0.35, regen: 0.12, delay: 2.5 },
    split: { name: 'Scission', color: '#fb923c', radius: 70, damage: 26, children: 2, childHp: 0.5 },
    cloak: { name: 'Voile', color: '#c4b5fd', reveal: 150, stay: 4 }
  });
  const APEX_IDS = Object.keys(APEX);
  const APEX_REWARD = 1.5;

  // Tour et mode infini seulement ; la Ruée des Trônes en aligne dès sa deuxième boucle.
  proto.getApexChance = function getApexChance() {
    if (this.dailyChallenge) return 0;
    if (this.sortie) return this.sortie.kind === 'boss_rush' && this.wave > THRONES ? 0.35 : 0;
    if (!(this.isTowerMode || this.endlessMode) || this.wave < APEX_FROM) return 0;
    return Math.min(0.3, 0.06 + ((this.wave - APEX_FROM) * 0.006));
  };

  proto.makeApex = function makeApex(enemy, kind) {
    const rule = APEX[kind];
    if (!rule || !enemy || !isPlainEnemy(enemy)) return false;
    enemy.apex = kind;
    enemy.apexTimer = 0;
    if (kind === 'shield') {
      enemy.maxShield = (Number(enemy.shield) || 0) + Math.round(enemy.maxHp * rule.ratio);
      enemy.shield = enemy.maxShield;
    }
    if (kind === 'cloak') enemy.stealthTimer = 0.4;
    if (!this.apexSeen) {
      this.apexSeen = true;
      this.showTacticalBanner('SIGNATURE APEX', 'BOUCLIER, SCISSION OU VOILE', 'Anneau cyan : bouclier qui se régénère · orange : explose et se divise · violet : invisible loin des défenses', 'danger', 4200);
    }
    return true;
  };

  const baseSpawn = proto.spawnEnemy;
  proto.spawnEnemy = function spawnUnderTheSky(type, routeIndex, options = {}) {
    const enemy = baseSpawn.call(this, type, routeIndex, options);
    if (!enemy) return enemy;
    const acid = 1 - (WEATHER.armor * this.getWeatherIntensity('acid_rain'));
    if (acid < 1) {
      ['legionBaseArmor', 'legionArmor', 'auraDamageReduction', 'shield', 'maxShield'].forEach(key => {
        if (enemy[key] > 0) enemy[key] *= acid;
      });
    }
    const wing = this.isEnemyFlying(enemy) && !enemy.isBoss ? total(this, 'flyingShieldRatio') : 0;
    if (wing) {
      enemy.maxShield = (Number(enemy.maxShield) || 0) + Math.round(enemy.maxHp * wing);
      enemy.shield = enemy.maxShield;
    }
    const chance = options.countForWave === false ? 0 : this.getApexChance();
    if (chance && isPlainEnemy(enemy) && this.getRunRandom() < chance) {
      this.makeApex(enemy, APEX_IDS[Math.floor(this.getRunRandom() * APEX_IDS.length)]);
    }
    return enemy;
  };

  const baseDamage = proto.damageEnemy;
  proto.damageEnemy = function damageApex(enemy, amount, options = {}) {
    if (enemy?.apex === 'shield' && amount > 0) enemy.apexTimer = APEX.shield.delay;
    return baseDamage.call(this, enemy, amount, options);
  };

  function tickApex(engine, dt) {
    engine.enemies.forEach(enemy => {
      if (enemy.dead || !enemy.apex) return;
      enemy.apexTimer = Math.max(0, enemy.apexTimer - dt);
      if (enemy.apex === 'shield' && !enemy.apexTimer) {
        enemy.shield = Math.min(enemy.maxShield, enemy.shield + (enemy.maxShield * APEX.shield.regen * dt));
      }
      if (enemy.apex === 'cloak') {
        const { reveal, stay } = APEX.cloak;
        const seen = enemy.slowTimer > 0 || enemy.stunTimer > 0 || enemy.markedTimer > 0
          || distance(enemy, engine.citadel) <= engine.citadel.radius + reveal
          || engine.placedTowers.some(tower => distance(enemy, tower) <= reveal);
        if (seen) enemy.apexTimer = stay;
        enemy.stealthTimer = enemy.apexTimer > 0 ? 0 : 0.4;
      }
    });
  }

  const baseKill = proto.killEnemy;
  proto.killEnemy = function killUnderTheSky(enemy) {
    if (!enemy || enemy.dead) return baseKill.call(this, enemy);
    const before = this.coins;
    const result = baseKill.call(this, enemy);
    if (enemy.apex) this.coins += Math.round(Math.max(0, this.coins - before) * (APEX_REWARD - 1));
    const crash = this.isEnemyFlying(enemy) ? total(this, 'flyingCrashDamage') : 0;
    if (crash) {
      this.createExplosion(enemy.x, enemy.y, 60, 0);
      blastDefenses(this, enemy.x, enemy.y, 60, crash, 'par la chute d’un volant');
    }
    if (enemy.apex === 'split') {
      const rule = APEX.split;
      this.createExplosion(enemy.x, enemy.y, rule.radius, 0);
      blastDefenses(this, enemy.x, enemy.y, rule.radius, rule.damage, 'par une scission Apex');
      for (let index = 0; index < rule.children; index++) {
        this.spawnEnemy('swarmer', enemy.routeIndex, {
          x: enemy.x + ((index ? 1 : -1) * 16), y: enemy.y, waypointIndex: enemy.waypointIndex,
          hpMultiplier: rule.childHp, countForWave: false
        });
      }
    }
    return result;
  };

  // Anneau, fanion et lettre : la couleur n’est jamais le seul signe.
  function drawApexMark(engine, enemy) {
    const rule = APEX[enemy.apex];
    const { ctx } = engine;
    const size = engine.getReadableWorldSize(enemy.radius * 1.3, 15);
    const mark = engine.getReadableWorldSize(9, 8);
    ctx.save();
    ctx.translate(enemy.x, enemy.y);
    ctx.lineWidth = engine.getReadableWorldSize(3, 2);
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.8)';
    ctx.beginPath(); ctx.arc(0, 0, size + 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = rule.color;
    if (enemy.apex === 'cloak') ctx.setLineDash([6, 6]);
    if (enemy.apex === 'split') ctx.setLineDash([size * 1.2, size * 0.37]);
    ctx.beginPath();
    if (enemy.apex === 'shield') {
      ctx.arc(0, 0, size, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * Math.max(0.02, enemy.shield / enemy.maxShield)));
    } else ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.translate(size * 0.72, -size * 0.72);
    ctx.fillStyle = '#02060f';
    ctx.beginPath(); ctx.arc(0, 0, mark, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = rule.color; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = rule.color;
    ctx.beginPath();
    const m = mark * 0.6;
    if (enemy.apex === 'shield') { ctx.moveTo(-m, -m); ctx.lineTo(m, -m); ctx.lineTo(m, 0); ctx.lineTo(0, m * 1.2); ctx.lineTo(-m, 0); }
    else if (enemy.apex === 'split') { ctx.moveTo(-m, -m); ctx.lineTo(0, 0); ctx.lineTo(-m, m); ctx.closePath(); ctx.moveTo(m, -m); ctx.lineTo(0, 0); ctx.lineTo(m, m); }
    else { ctx.moveTo(-m * 1.2, 0); ctx.quadraticCurveTo(0, -m * 1.4, m * 1.2, 0); ctx.quadraticCurveTo(0, m * 1.4, -m * 1.2, 0); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawEnemyWithApex(enemy, ...args) {
    const result = baseDrawEnemy.call(this, enemy, ...args);
    if (enemy.apex && !enemy.dead) drawApexMark(this, enemy);
    return result;
  };

  // --- Mutateurs du ciel --------------------------------------------------

  // Tirage remplacé, jamais ajouté : l’effectif d’une vague ne change pas.
  const baseFallback = proto.chooseFallbackEnemyType;
  proto.chooseFallbackEnemyType = function chooseTypeUnderTheSky() {
    const share = this.dailyChallenge ? 0 : Math.min(0.5, total(this, 'aerialRaidShare'));
    if (share && this.getRunRandom() < share) {
      const ids = Object.keys(root.INFERNAL_CITY_AERIAL_LEGIONS?.enemies || {});
      const open = this.wave < 4 ? 0 : Math.min(ids.length, Math.ceil(this.wave / 3));
      return open ? ids[Math.floor(this.getRunRandom() * open)] : 'flying';
    }
    return baseFallback.call(this);
  };

  const baseProjectiles = proto.updateProjectiles;
  proto.updateProjectiles = function updateProjectilesInWind(dt) {
    return baseProjectiles.call(this, dt * product(this, 'defenseProjectileSpeedMultiplier'));
  };

  function tickSky(engine, dt) {
    const corrosion = engine.getActiveTacticalWeather() === 'acid_rain' ? total(engine, 'weatherCorrosionPerSecond') : 0;
    if (corrosion) [...engine.placedTowers].forEach(tower => hurtDefense(engine, tower, corrosion * dt, 'par la corrosion'));

    const strike = engine.getActiveTacticalWeather() === 'ion_storm' ? modifier(engine, 'ionStrikeSeconds') : 0;
    if (strike && engine.placedTowers.length) {
      engine.skyStrikeTimer = (engine.skyStrikeTimer ?? strike) - dt;
      if (engine.skyStrikeTimer <= 0) {
        engine.skyStrikeTimer = strike;
        const tower = engine.placedTowers[Math.floor(engine.getRunRandom() * engine.placedTowers.length)];
        tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, 2);
        engine.addFloatingText('FOUDRE · 2 s', tower.x, tower.y - 34, '#67e8f9');
        if (engine.particles.length < 220) {
          engine.particles.push({ type: 'gravity_ring', x: tower.x, y: tower.y, radius: 6, maxRadius: 52, life: 0.4, maxLife: 0.4, color: '#67e8f9' });
        }
      }
    }

    const bombing = modifier(engine, 'flyingBombSeconds');
    if (bombing) {
      engine.enemies.forEach(enemy => {
        if (enemy.dead || enemy.stunTimer > 0 || !engine.isEnemyFlying(enemy)) return;
        enemy.bombTimer = (enemy.bombTimer ?? 1) - dt;
        const target = enemy.bombTimer <= 0 && engine.placedTowers.find(tower => distance(tower, enemy) <= 55);
        if (!target) return;
        enemy.bombTimer = bombing;
        engine.createExplosion(target.x, target.y, 40, 0);
        blastDefenses(engine, target.x, target.y, 40, 16, 'par un bombardier');
      });
    }
  }

  const baseUpdate = proto.update;
  proto.update = function updateUnderTheSky(dt) {
    // Le voile est reposé avant le tir des défenses ; il expire de lui-même sinon.
    if (this.waveActive && !(this.sortie && this.sortie.phase !== 'running')) {
      tickApex(this, dt);
      if (!this.dailyChallenge) tickSky(this, dt);
    }
    return baseUpdate.call(this, dt);
  };

  // --- Umbrael ------------------------------------------------------------

  // Sa fiche promet une disparition brève. Aux phases 2 et 3, le voile se renouvelait avant de tomber :
  // elle tirait sans jamais pouvoir être visée. Elle reste désormais visible 2,2 s entre deux voiles.
  const UNVEILED = 2.2;
  const baseSignature = proto.applyBossSignature;
  proto.applyBossSignature = function applyBriefVeil(boss, definition, ...args) {
    if (definition?.id !== 'umbrael' || !boss || this.dailyChallenge) return baseSignature.call(this, boss, definition, ...args);
    const { stealthTimer, markedTimer } = boss;
    const result = baseSignature.call(this, boss, definition, ...args);
    const clock = this.runElapsedSeconds;
    if (!(boss.stealthTimer > 0)) return result;
    if (clock < (boss.veilReadyAt || 0)) Object.assign(boss, { stealthTimer, markedTimer });
    else boss.veilReadyAt = clock + boss.stealthTimer + UNVEILED;
    return result;
  };

  // --- Tour : dotation des reprises --------------------------------------

  // Chaque reprise repart d’un champ vide face à une horde qui, elle, a gardé son étage :
  // Bio-Coins et intégrité suivent l’étage pour qu’un palier reste une étape, pas un mur.
  proto.getTowerSupply = function getTowerSupply(floor) {
    const climbed = Math.max(0, Math.floor(floor) - 1);
    return { coins: (climbed * 45) + (climbed * climbed * 4), hull: Math.round(climbed * 5) / 100 };
  };
  const baseConfigure = proto.configureWave;
  proto.configureWave = function configureWithSupply(number, options = {}) {
    const entering = options.towerMode === true && !this.isTowerMode;
    if (entering) {
      const { coins, hull } = this.getTowerSupply(number);
      this.coins += coins;
      this.citadel.maxHp = Math.round(this.citadel.maxHp * (1 + hull));
      this.citadel.hp = this.citadel.maxHp;
    }
    const result = baseConfigure.call(this, number, options);
    // La dotation se dépense avant le premier assaut ; les étages suivants s’enchaînent comme avant.
    if (entering) {
      Object.assign(this, { waveActive: false, gameplayPhase: 'preparation' });
      this.syncTacticalControls();
    }
    const weather = this.getActiveTacticalWeather();
    const intensity = LABELS[weather] ? this.getWeatherIntensity(weather) : 0;
    if (intensity) this.showFeedback(LABELS[weather](intensity)[1], '#67e8f9');
    return result;
  };

  // Plusieurs Tours IEM pouvaient figer une troupe pour toujours hors de portée : la vague ne finissait jamais.
  // Chaque étourdissement laisse donc 1,5 s de répit avant le suivant, sauf au Défi quotidien (règles figées).
  const STUN_RESPITE = 1.5;
  const baseStun = proto.applyEnemyStun;
  proto.applyEnemyStun = function applyStunWithRespite(enemy, seconds) {
    if (this.dailyChallenge || !enemy || enemy.isBoss) return baseStun.call(this, enemy, seconds);
    if (this.runElapsedSeconds < (enemy.stunReadyAt || 0)) return 0;
    const duration = baseStun.call(this, enemy, seconds);
    if (duration) enemy.stunReadyAt = this.runElapsedSeconds + duration + STUN_RESPITE;
    return duration;
  };

  // À partir de l’étage 21, vingt mutateurs rongeaient les défenses sans que rien ne les relève :
  // chaque étage franchi répare une part des tours et du rempart.
  const DEEP_REPAIR = Object.freeze({ from: 21, defenses: 0.35, hull: 0.12 });
  const baseTowerWave = proto.completeWave;
  proto.completeWave = function completeWithDeepRepair() {
    const deep = this.isTowerMode && this.waveActive && !this.waveRewardClaimed && this.wave >= DEEP_REPAIR.from;
    const result = baseTowerWave.call(this);
    if (!deep || this.isGameOver) return result;
    for (const unit of this.placedTowers) {
      if (unit.maxHp > 0 && unit.hp > 0) unit.hp = Math.min(unit.maxHp, unit.hp + (unit.maxHp * DEEP_REPAIR.defenses));
    }
    this.citadel.hp = Math.min(this.citadel.maxHp, this.citadel.hp + Math.round(this.citadel.maxHp * DEEP_REPAIR.hull));
    return result;
  };

  // --- Ruée des Trônes ----------------------------------------------------

  const BOSS_IDS = [...(CHARACTER_EXPANSION?.bossIds || []), 'leviathan'];
  const THRONES = BOSS_IDS.length;
  const FACTIONS = Object.values(root.INFERNAL_CITY_ENEMY_LEGIONS?.factions || {});
  const RUSH = Object.freeze({ unlockWave: 10, coins: 900, supply: 230, supplyGrowth: 12, pause: 14, citadelHp: 1.8, metaPerRound: 2, baseHp: 0.4, growth: 0.11, loopGrowth: 0.5 });
  const cleanRush = value => ({
    bestRound: Math.max(0, Math.min(9999, Math.floor(Number(value?.bestRound)) || 0)),
    bestKills: Math.max(0, Math.min(1e6, Math.floor(Number(value?.bestKills)) || 0))
  });
  const bossAt = round => BOSS_IDS[(round - 1) % THRONES];
  const bossName = id => (id === 'leviathan' ? 'Léviathan' : CHARACTER_EXPANSION.bossDefinitions[id].name);
  const rushHp = round => (RUSH.baseHp + (RUSH.growth * (round - 1))) * (1 + (RUSH.loopGrowth * Math.floor((round - 1) / THRONES)));

  // Les premiers Trônes retiennent leurs coups : la Ruée use la Citadelle avant de la briser.
  const rushDamage = round => Math.min(2, 0.5 + (0.09 * (round - 1)));
  const baseDamageCitadel = proto.damageCitadel;
  proto.damageCitadel = function damageCitadelInRush(amount, options) {
    return baseDamageCitadel.call(this, this.sortie?.kind === 'boss_rush' ? amount * rushDamage(this.wave) : amount, options);
  };

  function escortOf(round) {
    const index = (round - 1) % THRONES;
    const faction = FACTIONS[index] || FACTIONS[6];
    const count = Math.min(26, 8 + round);
    const pool = faction.enemyIds.slice(0, Math.min(faction.enemyIds.length, 2 + Math.floor(round / 6)));
    return Array.from({ length: count }, (_, order) => pool[order % pool.length]);
  }

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadProgressWithRush() {
    const result = baseLoad.call(this);
    this.bossRush = cleanRush(null);
    try {
      this.bossRush = cleanRush(JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null')?.bossRush);
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    this.syncWarJournal?.(true);
    return result;
  };
  const baseSaveData = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createSaveDataWithRush() {
    return { ...baseSaveData.call(this), bossRush: cleanRush(this.bossRush) };
  };

  proto.isBossRushUnlocked = function isBossRushUnlocked() {
    return (Number(this.bestWave) || 0) >= RUSH.unlockWave || this.completedCampaignIds?.has?.('four_gates') === true;
  };
  proto.startBossRush = function startBossRush(options = {}) {
    if (!this.isBossRushUnlocked()) return false;
    return this.startSortie('boss_rush', {
      heroId: (this.sortie?.state || this).selectedHero.id, difficulty: (this.sortie?.state || this).difficulty, ...options
    });
  };

  sorties.register('boss_rush', {
    setup(engine, sortie) {
      sortie.previousBest = cleanRush(engine.bossRush).bestRound;
      engine.apexSeen = false;
      return { coins: RUSH.coins, layoutId: 'convergence', baseline: false, citadelHp: RUSH.citadelHp };
    },
    hpMultiplier(engine, sortie, type) {
      if (!BOSS_IDS.includes(type)) return 0;
      // L’échelle générale des vagues est neutralisée : seule la courbe de la Ruée compte.
      const native = type === 'leviathan' ? (4500 + (engine.wave * 800)) / 9000 : 1 + ((engine.wave - 1) * 0.1);
      return rushHp(engine.wave) / native;
    },
    queue(engine, sortie, round) {
      const routes = engine.spawnRoutes.length;
      const escort = escortOf(round).map((type, index) => ({ type, routeIndex: (round + index) % routes, atMs: 600 + (index * 700), boss: false }));
      return [...escort, { type: bossAt(round), routeIndex: round % routes, atMs: 5000, boss: true }];
    },
    weather: engine => ['clear', 'acid_rain', 'ion_storm', 'infernal_fog'][Math.floor((engine.wave - 1) / 3) % 4],
    describe: (engine, sortie, round) => `Trône ${round} · ${bossName(bossAt(round))} et ${escortOf(round).length} légionnaires`,
    cleared(engine, sortie, round) {
      const coins = RUSH.supply + (round * RUSH.supplyGrowth);
      const record = cleanRush(engine.bossRush);
      if (round > record.bestRound) {
        engine.bossRush = { bestRound: round, bestKills: engine.mutantsKilled };
        engine.syncWarJournal?.();
        engine.saveProgress();
      }
      engine.healCitadel(Math.round(engine.citadel.maxHp * 0.08));
      const loop = round % THRONES === 0 ? ' Une nouvelle boucle commence : les Trônes reviennent plus forts, escortés d’Apex.' : '';
      return { coins, pause: RUSH.pause, title: `TRÔNE ${round} RENVERSÉ`, text: `Prochain : ${bossName(bossAt(round + 1))}.${loop}` };
    },
    // Sans fin : seule la chute clôt la partie, et seul un record paie.
    reward(engine, sortie) {
      return Math.max(0, cleanRush(engine.bossRush).bestRound - sortie.previousBest) * RUSH.metaPerRound;
    },
    objective: (engine, sortie) => `Ruée des Trônes · ${engine.wave} · ${bossName(bossAt(engine.wave))} · record ${Math.max(sortie.previousBest, cleanRush(engine.bossRush).bestRound)}`,
    dialog(engine, sortie) {
      const ended = sortie.phase === 'lost';
      const fallen = ended || !engine.waveActive ? engine.wave - (engine.waveActive || ended || sortie.phase === 'brief' ? 1 : 0) : engine.wave - 1;
      const best = cleanRush(engine.bossRush).bestRound;
      return {
        eyebrow: 'Infinitum · mode sans fin',
        title: { brief: 'RUÉE DES TRÔNES', running: 'RUÉE SUSPENDUE', lost: 'LA RUÉE S’ACHÈVE' }[sortie.phase],
        copy: ended
          ? [fallen > sortie.previousBest ? `Nouveau record : ${fallen} Trônes renversés.` : `${fallen} Trône${fallen > 1 ? 's' : ''} renversé${fallen > 1 ? 's' : ''}. Record : ${best}.`,
            sortie.reward ? `Prime de record : +${sortie.reward} ◆.` : 'Seul un record rapporte des Crédits.']
          : ['Les dix Trônes puis le Léviathan se présentent un par un, chacun avec sa légion. Ensuite, ils recommencent, plus forts.',
            'Vos défenses débloquées, recherches et améliorations comptent. La Citadelle part avec 80 % d’intégrité en plus et récupère 8 % après chaque Trône.'],
        facts: [
          ['Trônes renversés', String(Math.max(0, fallen))],
          ['Record', String(best)],
          ['Valkyrie', engine.selectedHero.name],
          ['Ennemis vaincus', String(engine.mutantsKilled)]
        ]
      };
    },
    reopen: engine => engine.openTowerInfinitumModal()
  });

  function renderRushEntry(engine) {
    const modal = document.getElementById('tower-infinitum-modal');
    const box = modal?.querySelector('.modal-box');
    if (!box) return;
    let entry = document.getElementById('boss-rush-entry');
    if (!entry) {
      entry = document.createElement('section');
      entry.id = 'boss-rush-entry';
      entry.className = 'br-entry';
      const title = document.createElement('h3');
      title.textContent = 'Ruée des Trônes';
      const copy = document.createElement('p');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn-secondary';
      button.addEventListener('click', () => engine.startBossRush());
      entry.append(title, copy, button);
      box.appendChild(entry);
    }
    const open = engine.isBossRushUnlocked();
    const best = cleanRush(engine.bossRush).bestRound;
    entry.querySelector('p').textContent = `Dix Trônes puis le Léviathan, sans fin. ${best ? `Record : ${best} renversés.` : 'Aucun record.'}`;
    const button = entry.querySelector('button');
    button.disabled = !open;
    button.textContent = open ? 'LANCER LA RUÉE' : `REPOUSSEZ LA VAGUE ${RUSH.unlockWave} D’UNE CAMPAGNE`;
  }

  const baseTowerModal = proto.openTowerInfinitumModal;
  proto.openTowerInfinitumModal = function openTowerWithRush() {
    const result = baseTowerModal.call(this);
    renderRushEntry(this);
    const rule = document.getElementById('tower-supply-txt');
    if (rule) rule.textContent = this.towerFloor > 1
      ? `Dotation de reprise : +${this.getTowerSupply(this.towerFloor).coins} Bio-Coins, Citadelle +${percent(this.getTowerSupply(this.towerFloor).hull)}.${this.towerFloor + 9 >= DEEP_REPAIR.from ? ` Dès l’étage ${DEEP_REPAIR.from}, chaque étage franchi répare vos tours et le rempart.` : ''}` : '';
    return result;
  };

  root.INFERNAL_CITY_HORIZON = Object.freeze({ weather: WEATHER, apex: APEX, apexFrom: APEX_FROM, rush: RUSH, bossIds: Object.freeze(BOSS_IDS), rushHp, bossAt, cleanRush });
})(typeof window !== 'undefined' ? window : globalThis);
