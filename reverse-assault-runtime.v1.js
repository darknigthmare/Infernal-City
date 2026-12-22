// « Règne des Trônes : Assaut Inversé » — le joueur commande les hordes contre un bastion d’Haven tenu par l’IA.
(function installReverseAssaultRuntime(root) {
  'use strict';

  if (root.INFERNAL_CITY_REVERSE_ASSAULT?.installed === true) return;
  if (typeof GameEngine !== 'function') {
    console.warn('Assaut Inversé ignoré : GameEngine doit être chargé en premier.');
    return;
  }

  const proto = GameEngine.prototype;
  const PACK = (DLC_PACKS.freeExpansions || []).find(pack => pack.modeType === 'reverse_tower_defense');
  if (!PACK) return;

  const ESSENCE = Object.freeze({ start: 80, max: 150, regenPerSecond: 5, towerBounty: 15 });
  // Unités existantes jouées par chaque carte ; la carte « boss » déploie le Trône choisi.
  const SQUAD_UNITS = Object.freeze({ fast: 'runner', tank: 'bulwark', siege: 'artillery', air: 'flying' });
  // Une brèche compte double, sinon seul le Trône pèserait sur l’intégrité du bastion.
  const SQUAD_BREACH_MULTIPLIER = 2;
  // Les Trônes sont des personnages jouables : mêmes PV et même puissance, seuls leurs motifs diffèrent.
  const THRONE = Object.freeze({ hp: 4200, damage: 50, patternDamage: 12 });
  const SPAWN_INTERVAL = 0.32;
  const GATES = Object.freeze({ north: 'Nord', east: 'Est', south: 'Sud', west: 'Ouest' });
  const GATE_KEYS = Object.freeze({ ArrowUp: 'north', ArrowRight: 'east', ArrowDown: 'south', ArrowLeft: 'west' });
  const ROMAN = Object.freeze(['', 'I', 'II', 'III']);
  // La garnison est volontairement inégale : lire les portes faibles est la première décision du joueur.
  const SIEGES = Object.freeze([
    {
      number: 1, name: 'Port Extérieur', layoutId: 'haven_outer_port', reward: 15,
      citadelHp: 2200, seconds: 180, towerLevel: 1, weaponLevel: 1,
      garrison: {
        north: ['vulcan_turret', 'cryo_cannon'], east: ['vulcan_turret'],
        south: ['plasma_mortar', 'vulcan_turret'], west: ['flame_trap']
      }
    },
    {
      number: 2, name: 'Cathédrale Engloutie', layoutId: 'haven_sunken_cathedral', reward: 25,
      citadelHp: 2300, seconds: 180, towerLevel: 1, weaponLevel: 1,
      garrison: {
        north: ['vulcan_turret', 'plasma_mortar'], east: ['tesla_spire', 'cryo_cannon', 'vulcan_turret'],
        south: ['vulcan_turret', 'sawblade_turret'], west: ['missile_pod', 'flame_trap', 'vulcan_turret']
      }
    },
    {
      number: 3, name: 'Citadelle Intérieure', layoutId: 'haven_inner_citadel', reward: 40,
      citadelHp: 2400, seconds: 200, towerLevel: 1, weaponLevel: 2,
      garrison: {
        north: ['railgun_pylon', 'vulcan_turret'],
        east: ['tesla_spire', 'cryo_cannon', 'vulcan_turret', 'plasma_mortar'],
        south: ['missile_pod', 'vulcan_turret', 'emp_tower'],
        west: ['tesla_spire', 'flame_trap', 'vulcan_turret']
      }
    }
  ]);
  // Champs que captureGameplayState ne couvre pas, ou que restoreGameplayState remet à zéro.
  const EXTRA_STATE = Object.freeze([
    'activeBossHuntId', 'campaignStateBeforeBossHunt', 'campaignStateBeforeDaily', 'campaignStateBeforeTower',
    'isTowerMode', 'towerMutator', 'infinitumCanReturn', 'dlcResearchUnlocked', 'activeDlcBiomeId',
    'combatCombo', 'combatComboTimer', 'cameraShake', 'citadelShieldFlash', 'animationClock',
    'heroAnimationState', 'heroAnimationTimer', 'heroFacingAngle', 'nextSpawnGateIndex', 'spawnGatePulses',
    'buildCursor', 'lastLowHpAlertTime', 'gameplayPhase', 'professionalRunStarted', 'professionalRunHeroId'
  ]);

  const byId = id => document.getElementById(id);
  const setText = (id, value) => {
    const node = byId(id);
    if (node && node.textContent !== value) node.textContent = value;
  };
  const clearKey = (bossId, number) => `${bossId}:${number}`;
  const VALID_CLEAR_KEYS = new Set(PACK.playableBosses.flatMap(bossId => SIEGES.map(siege => clearKey(bossId, siege.number))));
  const cleanClears = value => [...new Set(Array.isArray(value) ? value : [])].filter(key => VALID_CLEAR_KEYS.has(key));
  const bossName = (engine, bossId) => engine.getBossDefinition(bossId)?.name || 'Léviathan';
  const active = engine => engine.reverseAssault || null;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function spriteIcon(type) {
    const icon = el('span', 'ra-icon');
    icon.setAttribute('aria-hidden', 'true');
    const sprite = ENEMY_SPRITE_DATA[type];
    if (sprite) {
      icon.style.backgroundImage = `url("${sprite.src}")`;
      icon.style.backgroundPosition = `0 ${(sprite.row / 3) * 100}%`;
    }
    return icon;
  }

  // --- Sauvegarde ---------------------------------------------------------

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadProgressWithSieges() {
    const result = baseLoad.call(this);
    this.dlcSiegesCleared = [];
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null');
      this.dlcSiegesCleared = cleanClears(saved?.dlcSiegesCleared);
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };

  const baseSaveData = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createSaveDataOutsideSiege() {
    const siege = active(this);
    if (!siege) return { ...baseSaveData.call(this), dlcSiegesCleared: cleanClears(this.dlcSiegesCleared) };
    // Pendant un siège, seule la campagne suspendue est écrite sur le disque.
    const suspended = { ...siege.state, ...siege.extra };
    const keys = Object.keys(suspended).filter(key => key in this);
    const live = Object.fromEntries(keys.map(key => [key, this[key]]));
    keys.forEach(key => { this[key] = suspended[key]; });
    try {
      return { ...baseSaveData.call(this), dlcSiegesCleared: cleanClears(this.dlcSiegesCleared) };
    } finally {
      Object.assign(this, live);
    }
  };

  // --- Cycle de vie -------------------------------------------------------

  function placeGarrison(engine, siege) {
    const outward = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
    engine.placedTowers = [];
    Object.entries(siege.config.garrison).forEach(([side, ids]) => {
      const [dx, dy] = outward[side];
      ids.forEach((id, index) => {
        const depth = engine.citadel.radius + 48 + (Math.floor(index / 2) * 34);
        const lateral = (index % 2 ? 1 : -1) * (64 + (Math.floor(index / 2) * 46));
        const spot = engine.findValidDefensePlacement(
          engine.citadel.x + (dx * depth) - (dy * lateral),
          engine.citadel.y + (dy * depth) + (dx * lateral),
          { radius: 18, defenses: engine.placedTowers }
        );
        if (!spot) return;
        const tower = engine.createPlacedDefense(TOWER_TYPES[id], spot.x, spot.y);
        engine.applyDefenseLevelStats(tower, siege.config.towerLevel);
        tower.reverseAssaultGate = side;
        engine.placedTowers.push(tower);
      });
    });
    siege.towers = engine.placedTowers.slice();
  }

  function resetBattlefield(engine, siege) {
    const { config } = siege;
    Object.assign(engine, {
      runMode: 'reverse_assault', difficulty: 'standard', wave: 1, waveActive: true, gameplayPhase: 'combat',
      dailyChallenge: null, dailyRng: null, activeRunMutators: [], isTowerMode: false, towerMutator: null,
      activeBossHuntId: null, endlessMode: false, campaignVictory: false, isGameOver: false,
      waveSpawnQueue: [], waveSpawnTarget: 0, enemiesSpawnedThisWave: 0, bossSpawnedThisWave: false,
      // Aria tient toujours le bastion : ni l’héroïne ni les achats du joueur ne renforcent l’ennemi.
      selectedHero: HERO_CLASSES.aria, shopUpgrades: { hpBonus: 0, fireRateBonus: 0, magnetRange: 0 },
      dlcResearchUnlocked: [], activeDlcBiomeId: null, activeHeroTargeting: null, selectedPlacedDefense: null,
      frenzyMeter: 0, isOverdriveActive: false, overdriveTimer: 0, freezeTimer: 0, quadDamageTimer: 0,
      invincibleTimer: 0, abilityCooldownTimer: 0, hostileProjectileFreezeTimer: 0,
      heroUltimateDefenseDamageTimer: 0, combatCombo: 0, combatComboTimer: 0, gameSpeed: 1,
      tutorialActive: false, weaponTimers: {}, pendingCinematics: [], activeCinematic: null,
      enemies: [], enemyBullets: [], projectiles: [], particles: [], floatingTexts: [], decoys: [], crates: [],
      powerups: [], hazards: [], bossHazards: [], mercenaries: [], petDrones: [], towerAnimationGhosts: [],
      kiraMarkedRoutes: new Set(), nyxExposedRoutes: new Set(), waveRouteKills: new Set()
    });
    if (engine.legionRuntime) Object.assign(engine.legionRuntime, { fields: [], delayed: [] });
    engine.applyWorldLayout(config.layoutId, { force: true, repositionUnits: false });
    engine.citadel.maxHp = config.citadelHp;
    engine.citadel.hp = config.citadelHp;
    engine.initWeapons();
    engine.weapons[engine.selectedHero.startingWeapon].level = config.weaponLevel;
    placeGarrison(engine, siege);
    if (engine.hasEnteredAdultExperience) {
      [...Object.values(SQUAD_UNITS), siege.bossId].forEach(type => engine.ensureEnemySprite(type));
      engine.ensureHeroSprite('aria');
    }
  }

  proto.startReverseAssault = function startReverseAssault(bossId, siegeNumber) {
    const config = SIEGES.find(entry => entry.number === Number(siegeNumber));
    if (!config || !PACK.playableBosses.includes(bossId)) return false;
    if (this.professionalTabConflict) {
      this.announce('Cette session reste verrouillée tant que l’autre partie est ouverte.');
      return false;
    }
    const previous = active(this);
    const state = previous?.state || this.captureGameplayState();
    const extra = previous?.extra || Object.fromEntries(EXTRA_STATE.map(key => [
      key, ['spawnGatePulses', 'buildCursor'].includes(key) ? { ...this[key] } : this[key]
    ]));
    this.closeAllGameplayModals();
    const siege = {
      state, extra, bossId, config, phase: 'running',
      essence: ESSENCE.start, timeLeft: config.seconds, gate: 'south', queue: [], boss: null, bossDeployed: false,
      towersDestroyed: 0, unitsDeployed: 0, hudTimer: 0, clock: 0
    };
    this.reverseAssault = siege;
    resetBattlefield(this, siege);
    mountHud(this);
    this.resetBattlefieldCamera();
    this.fitBattlefieldCamera();
    this.isPaused = false;
    this.lastTime = 0;
    this.updateHUD();
    syncHud(this);
    audio.playWaveStart?.();
    this.announce(`Siège ${ROMAN[config.number]}, ${config.name}. ${bossName(this, bossId)} commande. Choisissez une porte, puis déployez vos escouades avant ${config.seconds} secondes.`);
    requestAnimationFrame(() => byId('ra-squads')?.querySelector?.('button')?.focus({ preventScroll: true }));
    return true;
  };

  // Rend le champ de bataille à la campagne suspendue, sans rien ouvrir.
  proto.endReverseAssault = function endReverseAssault() {
    const siege = active(this);
    if (!siege) return false;
    this.closeAllGameplayModals();
    unmountHud();
    this.reverseAssault = null;
    this.restoreGameplayState(siege.state);
    Object.assign(this, siege.extra);
    // La capture date du QG ouvert : la pause appartenait à ce menu, qui la reposera s’il se rouvre.
    this.isPaused = false;
    this.lastTime = 0;
    this.renderBuildBar();
    this.updateBattlefieldCameraControls();
    this.updateHUD();
    this.saveProgress();
    return true;
  };

  proto.returnFromReverseAssault = function returnFromReverseAssault() {
    if (!this.endReverseAssault()) return false;
    this.openModal('hq-menu-modal');
    this.openDlcHubModal();
    this.announce('Retour au quartier général. Votre campagne est exactement là où vous l’aviez laissée.');
    return true;
  };

  function finishSiege(engine, victory) {
    const siege = active(engine);
    if (!siege || siege.phase !== 'running') return;
    siege.phase = victory ? 'won' : 'lost';
    siege.queue = [];
    siege.reward = 0;
    if (victory) {
      const key = clearKey(siege.bossId, siege.config.number);
      engine.dlcSiegesWon = (Number(engine.dlcSiegesWon) || 0) + 1;
      if (!cleanClears(engine.dlcSiegesCleared).includes(key)) {
        engine.dlcSiegesCleared = [...cleanClears(engine.dlcSiegesCleared), key];
        siege.reward = siege.config.reward;
        // La campagne suspendue est la seule source écrite et restaurée.
        siege.state.metaCoins = (Number(siege.state.metaCoins) || 0) + siege.reward;
        engine.metaCoins = siege.state.metaCoins;
      }
      audio.playVictoryFanfare?.();
      engine.saveProgress();
    } else audio.playDefeatStinger?.();
    syncHud(engine);
    openSiegeDialog(engine);
  }

  // --- Commandement -------------------------------------------------------

  proto.selectReverseAssaultGate = function selectReverseAssaultGate(side) {
    const siege = active(this);
    if (!siege || !GATES[side]) return false;
    siege.gate = side;
    syncHud(this);
    this.announce(`Porte ${GATES[side]} choisie, ${towersAtGate(this, side)} tours en défense.`);
    return true;
  };

  const towersAtGate = (engine, side) => engine.placedTowers.filter(tower => tower.reverseAssaultGate === side).length;

  function cardState(engine, card) {
    const siege = active(engine);
    let label = card.role === 'boss' ? bossName(engine, siege.bossId) : card.name;
    let blocked = '';
    if (card.role === 'boss' && siege.bossDeployed) {
      const phase = siege.boss?.bossPhase || 1;
      if (!siege.boss) blocked = 'En approche';
      else if (siege.boss.dead) blocked = 'Trône tombé';
      else if (phase >= 3) blocked = 'Phase III active';
      else label = `Passer en phase ${ROMAN[phase + 1]}`;
    }
    if (blocked) label = blocked;
    return { label, blocked, ready: !blocked && siege.phase === 'running' && siege.essence >= card.essenceCost };
  }

  proto.deployReverseAssaultSquad = function deployReverseAssaultSquad(cardId) {
    const siege = active(this);
    const card = PACK.squadCards.find(entry => entry.id === cardId);
    if (!siege || !card || this.isPaused || siege.phase !== 'running') return false;
    const { ready, blocked, label } = cardState(this, card);
    if (!ready) {
      this.announce(blocked || `Essence insuffisante : ${card.essenceCost} requises, ${Math.floor(siege.essence)} disponibles.`);
      return false;
    }
    siege.essence -= card.essenceCost;
    if (card.role === 'boss' && siege.boss) {
      // Montée de phase manuelle ; le seuil de PV du moteur ne redescend jamais une phase déjà atteinte.
      const { boss } = siege;
      boss.bossPhase += 1;
      boss.patternIndex = 0;
      this.applyBossSignature(boss, this.getBossDefinition(boss.type), boss.bossPhase, 'phase');
      audio.playBossAlert?.();
      this.announce(`${boss.name}, phase ${boss.bossPhase}.`);
    } else {
      const routeIndex = Math.max(0, this.spawnRoutes.findIndex(route => route.side === siege.gate));
      const type = card.role === 'boss' ? siege.bossId : SQUAD_UNITS[card.role];
      if (card.role === 'boss') siege.bossDeployed = true;
      for (let index = 0; index < card.count; index++) {
        siege.queue.push({ type, routeIndex, at: siege.clock + (index * SPAWN_INTERVAL), lane: (index % 3) - 1 });
      }
      siege.unitsDeployed += card.count;
      audio.playBossAttack?.();
      this.announce(`${label} vers la porte ${GATES[siege.gate]}. Essence restante : ${Math.floor(siege.essence)}.`);
    }
    syncHud(this);
    return true;
  };

  function spawnQueued(engine, siege) {
    siege.queue = siege.queue.filter(entry => {
      if (entry.at > siege.clock) return true;
      const start = engine.spawnRoutes[entry.routeIndex].polyline[0];
      const vertical = ['north', 'south'].includes(engine.spawnRoutes[entry.routeIndex].side);
      const enemy = engine.spawnEnemy(entry.type, entry.routeIndex, {
        countForWave: false,
        suppressCinematic: true,
        x: start.x + (vertical ? entry.lane * 22 : 0),
        y: start.y + (vertical ? 0 : entry.lane * 22)
      });
      if (entry.type === siege.bossId) {
        siege.boss = enemy;
        enemy.hp = THRONE.hp;
        enemy.maxHp = THRONE.hp;
        // Le Léviathan n’a pas de phases rédigées : son premier motif inflige 23.
        const patternDamage = Number(engine.getBossDefinition(enemy.type)?.phases?.[0]?.pattern?.damage) || 23;
        enemy.damageDebuffMultiplier = THRONE.patternDamage / patternDamage;
        enemy.damageDebuffTimer = Infinity;
        enemy.damage = THRONE.damage / enemy.damageDebuffMultiplier;
      } else enemy.damage *= SQUAD_BREACH_MULTIPLIER;
      return false;
    });
  }

  function tickSiege(engine, siege, dt) {
    siege.clock += dt;
    siege.timeLeft = Math.max(0, siege.timeLeft - dt);
    siege.essence = Math.min(ESSENCE.max, siege.essence + (ESSENCE.regenPerSecond * dt));
    spawnQueued(engine, siege);
    const standing = new Set(engine.placedTowers);
    siege.towers = siege.towers.filter(tower => {
      if (standing.has(tower)) return true;
      siege.towersDestroyed++;
      siege.essence = Math.min(ESSENCE.max, siege.essence + ESSENCE.towerBounty);
      engine.addFloatingText(`+${ESSENCE.towerBounty} ESSENCE`, tower.x, tower.y - 34, '#fbbf24');
      return false;
    });
    siege.hudTimer -= dt;
    if (siege.hudTimer <= 0) {
      siege.hudTimer = 0.2;
      syncHud(engine);
    }
    if (engine.citadel.hp <= 0) finishSiege(engine, true);
    else if (siege.timeLeft <= 0) finishSiege(engine, false);
  }

  // --- Raccords au moteur -------------------------------------------------

  const baseUpdate = proto.update;
  proto.update = function updateReverseAssault(dt) {
    const siege = active(this);
    if (!siege) return baseUpdate.call(this, dt);
    if (siege.phase !== 'running') return undefined;
    const result = baseUpdate.call(this, dt);
    if (active(this) === siege && siege.phase === 'running') tickSiege(this, siege, dt);
    return result;
  };

  const baseGameOver = proto.triggerGameOver;
  proto.triggerGameOver = function triggerGameOverUnlessSiege() {
    return active(this) ? finishSiege(this, true) : baseGameOver.call(this);
  };

  const baseSpawns = proto.updateSpawns;
  proto.updateSpawns = function updateSpawnsUnlessSiege(dt) {
    if (!active(this)) return baseSpawns.call(this, dt);
    Object.keys(this.spawnGatePulses).forEach(side => {
      this.spawnGatePulses[side] = Math.max(0, this.spawnGatePulses[side] - dt);
    });
    return undefined;
  };

  const baseSideMode = proto.isSideModeForPermanentProgression;
  proto.isSideModeForPermanentProgression = function isSideModeWithSiege() {
    return Boolean(active(this)) || baseSideMode.call(this);
  };

  const baseCoinValue = proto.getCoinValueMultiplier;
  proto.getCoinValueMultiplier = function getCoinValueOutsideSiege() {
    return active(this) ? 0 : baseCoinValue.call(this);
  };

  // Progression, butin, héroïne et construction appartiennent à la campagne : muets pendant un siège.
  [
    'addXp', 'gainFrenzy', 'gainAffinity', 'addBoundedLoot', 'queueBossCinematic', 'showCommanderComms',
    'triggerHeroAbility', 'triggerOverdrive', 'launchPreparedWave', 'handleDefenseUpgrade', 'handleDefenseSale',
    'focusSelectedBuildCard', 'cycleSelectedBuildTower', 'cycleGameSpeed', 'renderBuildBar'
  ].forEach(method => {
    const base = proto[method];
    if (typeof base !== 'function') return;
    proto[method] = function skippedDuringSiege(...args) {
      return active(this) ? undefined : base.apply(this, args);
    };
  });

  // Un tap ou Entrée sur le terrain choisit la porte la plus proche au lieu de construire.
  const selectGateAt = (engine, x, y) => {
    const dx = x - engine.citadel.x;
    const dy = y - engine.citadel.y;
    return engine.selectReverseAssaultGate(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : (dy > 0 ? 'south' : 'north'));
  };
  const baseBuild = proto.buildSelectedTowerAt;
  proto.buildSelectedTowerAt = function buildUnlessSiege(x, y) {
    return active(this) ? selectGateAt(this, x, y) : baseBuild.call(this, x, y);
  };
  const baseManage = proto.openDefenseManagementModal;
  proto.openDefenseManagementModal = function manageUnlessSiege(defense) {
    return active(this) ? selectGateAt(this, defense.x, defense.y) : baseManage.call(this, defense);
  };

  // Le QG et ses boutiques modifieraient un état suspendu : seul le menu du siège s’ouvre.
  const baseOpenModal = proto.openModal;
  proto.openModal = function openModalWithSiege(modalOrId) {
    const id = typeof modalOrId === 'string' ? modalOrId : modalOrId?.id;
    if (active(this) && id === 'hq-menu-modal') return openSiegeDialog(this);
    if (active(this) && !['reverse-assault-modal', 'runtime-error-modal'].includes(id)) return undefined;
    return baseOpenModal.call(this, modalOrId);
  };
  if (typeof proto.toggleProfessionalPause === 'function') {
    const basePause = proto.toggleProfessionalPause;
    proto.toggleProfessionalPause = function pauseWithSiege() {
      return active(this) ? openSiegeDialog(this) : basePause.call(this);
    };
  }
  const baseBriefing = proto.returnToMissionBriefing;
  proto.returnToMissionBriefing = function returnToBriefingAfterSiege() {
    this.endReverseAssault();
    return baseBriefing.call(this);
  };

  const baseStatus = proto.updateAccessibleBattlefieldStatus;
  proto.updateAccessibleBattlefieldStatus = function updateSiegeStatus() {
    const siege = active(this);
    if (!siege) return baseStatus.call(this);
    this.lastAccessibleThreatSignature = null;
    const quarter = Math.ceil((this.citadel.hp / this.citadel.maxHp) * 4) * 25;
    const text = `Citadelle ennemie sous ${quarter} %. ${this.placedTowers.length} tours debout, ${Math.ceil(siege.timeLeft / 30) * 30} secondes au plus.`;
    setText('battlefield-status', text);
    return undefined;
  };

  const baseRender = proto.render;
  proto.render = function renderWithSiegeRoute(...args) {
    const siege = active(this);
    if (!siege) return baseRender.apply(this, args);
    this.buildCursor.visible = false;
    const result = baseRender.apply(this, args);
    const route = this.spawnRoutes.find(entry => entry.side === siege.gate);
    if (!this.ctx || !route) return result;
    const { ctx } = this;
    ctx.save();
    this.applyBattlefieldView(this.getBattlefieldView(this.canvas.width, this.canvas.height));
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
    ctx.lineWidth = this.getReadableWorldSize(4, 2.5);
    ctx.setLineDash([22, 16]);
    ctx.lineDashOffset = this.prefersReducedMotion ? 0 : -siege.clock * 60;
    ctx.beginPath();
    route.polyline.forEach((point, index) => (index ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y)));
    ctx.stroke();
    ctx.restore();
    return result;
  };

  // --- Interface ----------------------------------------------------------

  function mountHud(engine) {
    const header = byId('hud-header');
    const bar = byId('hud-build-bar');
    const siege = active(engine);
    unmountHud();
    if (!header || !bar) return;
    document.body.classList.add('is-reverse-assault');

    const top = el('div', 'ra-top');
    top.id = 'ra-top';
    const target = el('div', 'ra-target');
    const title = el('span', 'ra-label', `Siège ${ROMAN[siege.config.number]} · ${siege.config.name}`);
    title.id = 'ra-target-title';
    const meter = el('div', 'ra-meter ra-meter-citadel');
    meter.id = 'ra-citadel';
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-labelledby', 'ra-target-title');
    meter.setAttribute('aria-valuemin', '0');
    meter.append(el('i'), el('b'));
    target.append(title, meter);
    const timer = el('div', 'ra-stat');
    timer.append(el('span', 'ra-label', 'Temps'), Object.assign(el('strong'), { id: 'ra-time' }));
    const towers = el('div', 'ra-stat');
    towers.append(el('span', 'ra-label', 'Tours'), Object.assign(el('strong'), { id: 'ra-towers' }));
    const menu = el('button', 'ra-menu', 'PAUSE');
    menu.id = 'ra-menu';
    menu.setAttribute('aria-label', 'Mettre le siège en pause et ouvrir le menu');
    menu.addEventListener('click', () => openSiegeDialog(engine));
    top.append(target, timer, towers, menu);
    header.appendChild(top);

    const panel = el('div', 'ra-bar');
    panel.id = 'ra-bar';
    const essence = el('div', 'ra-meter ra-meter-essence');
    essence.id = 'ra-essence';
    essence.setAttribute('role', 'progressbar');
    essence.setAttribute('aria-label', PACK.resourceName);
    essence.setAttribute('aria-valuemin', '0');
    essence.setAttribute('aria-valuemax', String(ESSENCE.max));
    essence.append(el('i'), el('b'));
    const gates = el('div', 'ra-gates');
    gates.id = 'ra-gates';
    gates.setAttribute('role', 'group');
    gates.setAttribute('aria-label', 'Porte d’assaut, touches fléchées');
    engine.spawnRoutes.forEach(({ side }) => {
      const button = el('button', 'ra-gate');
      button.dataset.side = side;
      button.append(el('span', '', GATES[side]), el('small'));
      button.addEventListener('click', () => engine.selectReverseAssaultGate(side));
      gates.appendChild(button);
    });
    const squads = el('div', 'ra-squads');
    squads.id = 'ra-squads';
    squads.setAttribute('role', 'group');
    squads.setAttribute('aria-label', 'Escouades, touches 1 à 5');
    PACK.squadCards.forEach((card, index) => {
      const button = el('button', `ra-squad${card.role === 'boss' ? ' is-throne' : ''}`);
      button.dataset.card = card.id;
      const portrait = card.role === 'boss' && engine.getBossDefinition(siege.bossId)?.portrait;
      let icon = spriteIcon(card.role === 'boss' ? siege.bossId : SQUAD_UNITS[card.role]);
      if (portrait) {
        icon = Object.assign(el('img', 'ra-icon'), { src: portrait, alt: '' });
      }
      const cost = el('b', 'ra-cost', String(card.essenceCost));
      button.append(icon, el('span', 'ra-name'), cost, el('kbd', '', String(index + 1)));
      button.addEventListener('click', () => engine.deployReverseAssaultSquad(card.id));
      squads.appendChild(button);
    });
    panel.append(essence, gates, squads);
    bar.appendChild(panel);
    bindKeyboard(engine);
  }

  function unmountHud() {
    byId('ra-top')?.remove();
    byId('ra-bar')?.remove();
    document.body?.classList?.remove('is-reverse-assault');
  }

  function setMeter(id, value, max, text) {
    const meter = byId(id);
    if (!meter) return;
    meter.setAttribute('aria-valuemax', String(max));
    meter.setAttribute('aria-valuenow', String(Math.round(value)));
    meter.firstChild.style.width = `${Math.max(0, Math.min(100, (value / max) * 100))}%`;
    meter.lastChild.textContent = text;
  }

  function syncHud(engine) {
    const siege = active(engine);
    if (!siege || !byId('ra-bar')) return;
    const hp = Math.max(0, Math.ceil(engine.citadel.hp));
    const seconds = Math.ceil(siege.timeLeft);
    setMeter('ra-citadel', hp, engine.citadel.maxHp, `${hp} / ${engine.citadel.maxHp}`);
    setMeter('ra-essence', siege.essence, ESSENCE.max, `Essence ${Math.floor(siege.essence)} / ${ESSENCE.max}`);
    setText('ra-time', `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`);
    byId('ra-time').classList.toggle('is-urgent', seconds <= 30);
    setText('ra-towers', String(engine.placedTowers.length));
    [...byId('ra-gates').children].forEach(button => {
      const { side } = button.dataset;
      const count = towersAtGate(engine, side);
      button.setAttribute('aria-pressed', String(side === siege.gate));
      button.setAttribute('aria-label', `Porte ${GATES[side]}, ${count} ${count > 1 ? 'tours' : 'tour'}`);
      button.lastChild.textContent = `${count} ${count > 1 ? 'tours' : 'tour'}`;
    });
    PACK.squadCards.forEach((card, index) => {
      const button = byId('ra-squads').children[index];
      const { label, ready } = cardState(engine, card);
      // aria-disabled garde le focus clavier pendant que l’essence remonte.
      button.setAttribute('aria-disabled', String(!ready));
      button.setAttribute('aria-label', `${label}, ${card.essenceCost} essence, touche ${index + 1}`);
      const name = button.querySelector('.ra-name');
      if (name.textContent !== label) name.textContent = label;
    });
  }

  function openSiegeDialog(engine) {
    const siege = active(engine);
    const app = byId('app-container');
    if (!siege || !app) {
      if (siege) engine.isPaused = true;
      return;
    }
    let modal = byId('reverse-assault-modal');
    if (!modal) {
      modal = el('div', 'modal-overlay');
      modal.id = 'reverse-assault-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'ra-dialog-title');
      modal.setAttribute('aria-describedby', 'ra-dialog-copy');
      app.appendChild(modal);
    }
    const { phase, config } = siege;
    const box = el('div', 'modal-box ra-dialog');
    box.dataset.outcome = phase;
    const title = el('h2', 'modal-title', { running: 'SIÈGE SUSPENDU', won: 'BASTION RASÉ', lost: 'ASSAUT REPOUSSÉ' }[phase]);
    title.id = 'ra-dialog-title';
    const copy = el('p', 'modal-subtitle', {
      running: 'Le temps du siège est arrêté. Quitter abandonne seulement cette tentative.',
      won: siege.reward
        ? `Première conquête : +${siege.reward} ◆ Crédits Haven.`
        : 'Bastion déjà conquis : la victoire compte, sans nouvelle prime.',
      lost: 'Le temps est écoulé. Haven tient encore : visez la porte la moins gardée et déployez le Trône plus tôt.'
    }[phase]);
    copy.id = 'ra-dialog-copy';
    const facts = el('dl', 'ra-facts');
    [
      ['Citadelle', `${Math.max(0, Math.ceil((engine.citadel.hp / engine.citadel.maxHp) * 100))} %`],
      ['Temps restant', `${Math.ceil(siege.timeLeft)} s`],
      ['Tours détruites', String(siege.towersDestroyed)],
      ['Unités déployées', String(siege.unitsDeployed)]
    ].forEach(([term, value]) => {
      const row = el('div');
      row.append(el('dt', '', term), el('dd', '', value));
      facts.appendChild(row);
    });
    const actions = el('div', 'ra-actions');
    const action = (label, primary, callback) => {
      const button = el('button', primary ? 'btn-primary' : 'btn-secondary', label);
      button.addEventListener('click', callback);
      actions.appendChild(button);
    };
    if (phase === 'running') action('REPRENDRE LE SIÈGE', true, () => engine.closeModal(modal));
    const next = phase === 'won' && SIEGES.find(entry => entry.number === config.number + 1);
    if (next) action(`SIÈGE ${ROMAN[next.number]} · ${next.name.toUpperCase()}`, true, () => engine.startReverseAssault(siege.bossId, next.number));
    action(phase === 'won' ? 'REJOUER CE SIÈGE' : 'RECOMMENCER LE SIÈGE', phase === 'lost', () => engine.startReverseAssault(siege.bossId, config.number));
    action('RETOUR AU QG', false, () => engine.returnFromReverseAssault());
    box.append(
      el('p', 'section-eyebrow', `${bossName(engine, siege.bossId)} · Siège ${ROMAN[config.number]} · ${config.name}`),
      title, copy, facts, actions
    );
    modal.replaceChildren(box);
    engine.openModal(modal);
    engine.announce(`${title.textContent}. ${copy.textContent}`);
  }

  function bindKeyboard(engine) {
    if (engine.reverseAssaultKeysBound) return;
    engine.reverseAssaultKeysBound = true;
    root.addEventListener('keydown', event => {
      const siege = active(engine);
      if (!siege || event.ctrlKey || event.altKey || event.metaKey) return;
      const modal = engine.getTopOpenModal();
      let handled = true;
      if (event.key === 'Escape') {
        if (!modal) openSiegeDialog(engine);
        else if (modal.id === 'reverse-assault-modal' && siege.phase === 'running') engine.closeModal(modal);
        else handled = false;
      } else if (modal) handled = false;
      else if (GATE_KEYS[event.key]) engine.selectReverseAssaultGate(GATE_KEYS[event.key]);
      else {
        const card = PACK.squadCards[Number(/^(?:Digit|Numpad)([1-5])$/.exec(event.code || '')?.[1]) - 1];
        if (card && !event.repeat) engine.deployReverseAssaultSquad(card.id);
        handled = Boolean(card);
      }
      if (!handled) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
  }

  // Sélecteur affiché dans la carte du hub DLC.
  proto.renderReverseAssaultEntry = function renderReverseAssaultEntry(card) {
    const bosses = PACK.playableBosses;
    if (!bosses.includes(this.reverseAssaultBossId)) [this.reverseAssaultBossId] = bosses;
    const box = el('div', 'ra-entry');
    const label = el('label', 'ra-label', 'Trône à incarner');
    const select = el('select');
    select.id = 'ra-boss-select';
    label.htmlFor = select.id;
    bosses.forEach(bossId => {
      const option = el('option', '', bossName(this, bossId));
      option.value = bossId;
      option.selected = bossId === this.reverseAssaultBossId;
      select.appendChild(option);
    });
    const list = el('div', 'ra-siege-list');
    const renderSieges = () => {
      list.replaceChildren(...SIEGES.map(siege => {
        const done = cleanClears(this.dlcSiegesCleared).includes(clearKey(this.reverseAssaultBossId, siege.number));
        const button = el('button', done ? 'btn-secondary' : 'btn-primary');
        button.dataset.siege = String(siege.number);
        button.append(
          el('strong', '', `Siège ${ROMAN[siege.number]} · ${siege.name}`),
          el('small', '', done ? '✓ Conquis · rejouable sans prime' : `Première victoire : +${siege.reward} ◆`)
        );
        button.addEventListener('click', () => this.startReverseAssault(this.reverseAssaultBossId, siege.number));
        return button;
      }));
    };
    select.addEventListener('change', () => { this.reverseAssaultBossId = select.value; renderSieges(); });
    renderSieges();
    box.append(
      label, select, list,
      el('p', '', `Bastions conquis : ${cleanClears(this.dlcSiegesCleared).length} / ${VALID_CLEAR_KEYS.size} · Victoires : ${Number(this.dlcSiegesWon) || 0}`)
    );
    card.appendChild(box);
  };

  root.INFERNAL_CITY_REVERSE_ASSAULT = Object.freeze({ installed: true, sieges: SIEGES, essence: ESSENCE });
})(typeof window !== 'undefined' ? window : globalThis);
