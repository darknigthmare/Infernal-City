// Opérations Mémoires (GAME_BIBLE §16.1) : cinq batailles d’avant la première vague, jouées hors campagne.
// Contient aussi le socle des sorties (campagne suspendue, puis rendue intacte), partagé avec la Ruée des Trônes.
(function installMemoryOps(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityMemoryOpsV1) return;
  Object.defineProperty(proto, '__infernalCityMemoryOpsV1', { value: true });

  const byNode = id => document.getElementById(id);
  const active = engine => engine.sortie || null;
  const modes = {};
  const modeOf = engine => (engine.sortie ? modes[engine.sortie.kind] : null);
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    // Espaces insécables : ni guillemet ni signe % seul en début de ligne.
    if (text !== undefined) node.textContent = String(text).replace(/ (?=[»%:;!?◆])|(?<=«) /gu, '\u00a0');
    if (tag === 'button') node.type = 'button';
    return node;
  }

  // --- Socle des sorties --------------------------------------------------

  // Champs que captureGameplayState ne couvre pas, ou que restoreGameplayState remet à zéro.
  const EXTRA_STATE = Object.freeze([
    'activeBossHuntId', 'campaignStateBeforeBossHunt', 'campaignStateBeforeDaily', 'campaignStateBeforeTower',
    'isTowerMode', 'towerMutator', 'infinitumCanReturn', 'dlcResearchUnlocked', 'combatCombo', 'combatComboTimer',
    'cameraShake', 'citadelShieldFlash', 'animationClock', 'heroAnimationState', 'heroAnimationTimer', 'heroFacingAngle',
    'nextSpawnGateIndex', 'spawnGatePulses', 'buildCursor', 'lastLowHpAlertTime', 'gameplayPhase',
    'professionalRunStarted', 'professionalRunHeroId', 'evolvedWeaponsCount'
  ]);
  const ALLOWED_MODALS = new Set(['sortie-modal', 'runtime-error-modal', 'defense-management-modal', 'level-up-modal']);

  // Un mode fournit : lancement, files de vagues, règles de fin et textes. Voir les Opérations plus bas.
  const registerSortieMode = (kind, mode) => { modes[kind] = mode; };

  function resetBattlefield(engine, sortie) {
    const setup = modes[sortie.kind].setup(engine, sortie);
    Object.assign(engine, {
      runMode: 'sortie', difficulty: sortie.difficulty, dailyChallenge: null, dailyRng: null, activeRunMutators: [],
      isTowerMode: false, towerMutator: null, activeBossHuntId: null, endlessMode: false, activeCampaignId: 'four_gates',
      campaignVictory: false, campaignVictoryClaimed: false, isGameOver: false, tutorialActive: false,
      selectedHero: HERO_CLASSES[sortie.heroId], selectedPlacedDefense: null, activeHeroTargeting: null,
      score: 0, coins: setup.coins, xp: 0, level: 1, nextLevelXp: 100, pendingLevelChoices: 0,
      runElapsedSeconds: 0, runMetaCoinsEarned: 0, mutantsKilled: 0, decoysDeployedCount: 0, towersBuiltThisRun: 0,
      evolvedWeaponsCount: 0, overdriveCount: 0, citadelUntouchedThisRun: true, defensesSoldThisRun: 0,
      frenzyMeter: 0, isOverdriveActive: false, overdriveTimer: 0, freezeTimer: 0, quadDamageTimer: 0, invincibleTimer: 0,
      abilityCooldownTimer: 0, hostileProjectileFreezeTimer: 0, heroUltimateDefenseDamageTimer: 0,
      carmillaStoredCharge: 0, mircallaRetaliationCharge: 0, hanaPassiveChargeTimer: 0, hanaPassiveReady: false,
      combatCombo: 0, combatComboTimer: 0, gameSpeed: 1, weaponTimers: {}, pendingCinematics: [], activeCinematic: null,
      enemies: [], enemyBullets: [], projectiles: [], particles: [], floatingTexts: [], decoys: [], crates: [], powerups: [],
      hazards: [], bossHazards: [], mercenaries: [], petDrones: [], placedTowers: [], towerAnimationGhosts: [],
      kiraMarkedRoutes: new Set(), nyxExposedRoutes: new Set(), waveRouteKills: new Set(), secondaryObjectiveResult: null,
      professionalRunStarted: true, professionalRunHeroId: sortie.heroId
    });
    // Une mémoire se rejoue avec les moyens de l’époque ; la Ruée garde la progression du joueur.
    if (setup.baseline) Object.assign(engine, { shopUpgrades: { hpBonus: 0, fireRateBonus: 0, magnetRange: 0 }, dlcResearchUnlocked: [] });
    if (engine.legionRuntime) Object.assign(engine.legionRuntime, { fields: [], delayed: [] });
    engine.applyWorldLayout(setup.layoutId, { force: true, repositionUnits: false });
    const difficulty = DIFFICULTY_DATA[sortie.difficulty];
    engine.citadel.maxHp = Math.round((500 + (engine.getEffectiveShopUpgrade('hpBonus') * 50)) * difficulty.citadelHp
      * (engine.hasResearch('res_wall_plating') ? 1.1 : 1) * (setup.citadelHp || 1));
    engine.citadel.hp = engine.citadel.maxHp;
    engine.initWeapons();
    engine.selectedTowerToBuild = TOWER_TYPES[engine.getUnlockedTowerIds()[0]];
    engine.configureWave(1);
    Object.assign(engine, { waveActive: false, waveIntermissionTimer: 0, gameplayPhase: 'preparation', waveStartCitadelHp: engine.citadel.hp });
    if (engine.hasEnteredAdultExperience) engine.ensureHeroSprite(sortie.heroId);
  }

  proto.startSortie = function startSortie(kind, options = {}) {
    if (!modes[kind]) return false;
    if (this.professionalTabConflict) {
      this.announce('Cette session reste verrouillée tant que l’autre partie est ouverte.');
      return false;
    }
    const previous = active(this);
    if (!previous && (this.dailyChallenge || this.isTowerMode || this.activeBossHuntId || this.reverseAssault)) {
      this.showFeedback('Terminez d’abord le mode en cours.', '#f59e0b');
      return false;
    }
    const state = previous?.state || this.captureGameplayState();
    const extra = previous?.extra || Object.fromEntries(EXTRA_STATE.map(key => [
      key, ['spawnGatePulses', 'buildCursor'].includes(key) ? { ...this[key] } : this[key]
    ]));
    const hero = HERO_CLASSES[options.heroId];
    this.closeAllGameplayModals();
    this.dlcRun = null;
    this.sortie = {
      kind, state, extra, id: options.id || kind, phase: 'brief', reward: 0, clock: 0,
      heroId: hero && hero.unlocked !== false ? hero.id : 'aria',
      difficulty: Object.hasOwn(DIFFICULTY_DATA, options.difficulty) ? options.difficulty : 'standard'
    };
    resetBattlefield(this, this.sortie);
    this.updateWeaponsHUD();
    this.updateHeroPresentation();
    this.renderBuildBar();
    this.syncTacticalControls();
    this.syncTutorialCoach();
    this.resetBattlefieldCamera();
    this.fitBattlefieldCamera();
    this.isPaused = false;
    this.lastTime = 0;
    this.updateHUD();
    if (options.silent) this.sortie.phase = 'running';
    else openDialog(this);
    return true;
  };

  // Rend le champ de bataille à la campagne suspendue, sans rien ouvrir.
  proto.endSortie = function endSortie() {
    const sortie = active(this);
    if (!sortie) return false;
    this.closeAllGameplayModals();
    this.sortie = null;
    this.restoreGameplayState(sortie.state);
    Object.assign(this, sortie.extra);
    // La capture date du QG ouvert : la pause appartenait à ce menu, qui la reposera s’il se rouvre.
    this.isPaused = false;
    this.lastTime = 0;
    this.renderBuildBar();
    this.updateBattlefieldCameraControls();
    this.syncTacticalControls();
    this.updateHUD();
    this.saveProgress();
    return true;
  };

  proto.returnFromSortie = function returnFromSortie() {
    const mode = modeOf(this);
    if (!this.endSortie()) return false;
    this.openModal('hq-menu-modal');
    mode.reopen(this);
    this.announce('Retour au quartier général. Votre campagne est exactement là où vous l’aviez laissée.');
    return true;
  };

  function finish(engine, victory) {
    const sortie = active(engine);
    if (!sortie || ['won', 'lost'].includes(sortie.phase)) return;
    sortie.phase = victory ? 'won' : 'lost';
    engine.waveActive = false;
    engine.waveSpawnQueue = [];
    sortie.reward = modes[sortie.kind].reward(engine, sortie, victory) || 0;
    // La campagne suspendue est la seule source écrite et restaurée.
    if (sortie.reward) {
      sortie.state.metaCoins = (Number(sortie.state.metaCoins) || 0) + sortie.reward;
      engine.metaCoins = sortie.state.metaCoins;
    }
    if (victory) audio.playVictoryFanfare?.(); else audio.playDefeatStinger?.();
    engine.syncWarJournal?.();
    engine.saveProgress();
    engine.updateHUD();
    openDialog(engine);
  }

  const baseSaveData = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createSaveDataOutsideSortie() {
    const memoryOps = cleanProgress(this.memoryOps);
    const serviceOutfits = [...(this.serviceOutfits || [])];
    const sortie = active(this);
    if (!sortie) return { ...baseSaveData.call(this), memoryOps, serviceOutfits };
    // Pendant une sortie, seule la campagne suspendue est écrite sur le disque.
    const suspended = { ...sortie.state, ...sortie.extra };
    const keys = Object.keys(suspended).filter(key => key in this);
    const live = Object.fromEntries(keys.map(key => [key, this[key]]));
    keys.forEach(key => { this[key] = suspended[key]; });
    try { return { ...baseSaveData.call(this), memoryOps, serviceOutfits }; } finally { Object.assign(this, live); }
  };

  const baseConfigureWave = proto.configureWave;
  proto.configureWave = function configureSortieWave(number, options = {}) {
    const sortie = active(this);
    if (!sortie) return baseConfigureWave.call(this, number, options);
    baseConfigureWave.call(this, number);
    // Remplace aussi ce que les lieutenants, saboteurs et campagnes ont inscrit dans la file.
    this.activeWaveDefinition = null;
    this.waveSpawnQueue = modes[sortie.kind].queue(this, sortie, this.wave).sort((left, right) => left.atMs - right.atMs);
    this.waveSpawnTarget = this.waveSpawnQueue.length;
    this.preloadWaveCharacterBosses(this.waveSpawnQueue);
    this.updateProfessionalWavePreview(this.wave, true);
    this.updateHUD();
    return undefined;
  };

  const baseDescribe = proto.describeProfessionalWave;
  proto.describeProfessionalWave = function describeSortieWave(number) {
    const sortie = active(this);
    return sortie ? modes[sortie.kind].describe(this, sortie, Number(number)) : baseDescribe.call(this, number);
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function completeSortieWave() {
    const sortie = active(this);
    if (!sortie) return baseComplete.call(this);
    if (this.waveRewardClaimed || !this.waveActive) return undefined;
    this.waveRewardClaimed = true;
    this.waveActive = false;
    const outcome = modes[sortie.kind].cleared(this, sortie, this.wave);
    if (outcome.done) { finish(this, true); return undefined; }
    this.coins += outcome.coins;
    this.waveIntermissionTimer = outcome.pause;
    this.gameplayPhase = 'intermission';
    audio.playWaveClear?.();
    this.showTacticalBanner('SECTEUR SÉCURISÉ', outcome.title, `+${outcome.coins} Bio-Coins · ${outcome.text}`, 'emerald', 3200);
    this.announce(`${outcome.title}. ${outcome.text}`);
    this.updateProfessionalWavePreview(this.wave + 1);
    this.syncTacticalControls();
    this.updateHUD();
    return undefined;
  };

  const baseAdvance = proto.advanceWave;
  proto.advanceWave = function advanceSortieWave() {
    if (!active(this)) return baseAdvance.call(this);
    this.configureWave(this.wave + 1);
    this.gameplayPhase = 'combat';
    this.waveStartCitadelHp = this.citadel.hp;
    audio.playWaveStart?.();
    this.syncTacticalControls();
    return undefined;
  };

  const baseUpdate = proto.update;
  proto.update = function updateSortie(dt) {
    const sortie = active(this);
    if (!sortie) return baseUpdate.call(this, dt);
    if (sortie.phase !== 'running') return undefined;
    const result = baseUpdate.call(this, dt);
    if (active(this) === sortie && sortie.phase === 'running' && this.waveActive) {
      sortie.clock += dt;
      modes[sortie.kind].tick?.(this, sortie, dt);
    }
    return result;
  };

  const baseGameOver = proto.triggerGameOver;
  proto.triggerGameOver = function triggerGameOverUnlessSortie() {
    return active(this) ? finish(this, false) : baseGameOver.call(this);
  };
  const baseSideMode = proto.isSideModeForPermanentProgression;
  proto.isSideModeForPermanentProgression = function isSideModeWithSortie() {
    return Boolean(active(this)) || baseSideMode.call(this);
  };
  const baseTowerIds = proto.getUnlockedTowerIds;
  proto.getUnlockedTowerIds = function getSortieTowerIds() {
    return modeOf(this)?.towers?.(this.sortie) || baseTowerIds.call(this);
  };
  const baseWeather = proto.getActiveTacticalWeather;
  proto.getActiveTacticalWeather = function getSortieWeather() {
    return active(this) ? modeOf(this).weather?.(this, this.sortie) || 'clear' : baseWeather.call(this);
  };
  const baseSpawnEnemy = proto.spawnEnemy;
  proto.spawnEnemy = function spawnSortieEnemy(type, routeIndex, options = {}) {
    const factor = modeOf(this)?.hpMultiplier?.(this, this.sortie, type);
    return baseSpawnEnemy.call(this, type, routeIndex, factor ? { ...options, hpMultiplier: (options.hpMultiplier || 1) * factor } : options);
  };
  const baseCinematic = proto.queueBossCinematic;
  proto.queueBossCinematic = function queueCinematicOutsideSortie(...args) {
    return active(this) ? undefined : baseCinematic.apply(this, args);
  };

  // Le QG et ses boutiques modifieraient un état suspendu : seul le menu de la sortie s’ouvre.
  const baseOpenModal = proto.openModal;
  proto.openModal = function openModalInSortie(modalOrId) {
    if (!active(this)) return baseOpenModal.call(this, modalOrId);
    const id = typeof modalOrId === 'string' ? modalOrId : modalOrId?.id;
    if (id === 'hq-menu-modal') return openDialog(this);
    return ALLOWED_MODALS.has(id) ? baseOpenModal.call(this, modalOrId) : undefined;
  };
  const baseCloseModal = proto.closeModal;
  proto.closeModal = function closeModalInSortie(modalOrId, restoreFocus = true) {
    const id = typeof modalOrId === 'string' ? modalOrId : modalOrId?.id;
    const sortie = active(this);
    // Une sortie terminée n’a plus de champ de bataille derrière sa fenêtre.
    if (sortie && id === 'sortie-modal' && ['won', 'lost'].includes(sortie.phase)) return this.returnFromSortie();
    if (sortie?.phase === 'brief' && id === 'sortie-modal') {
      sortie.phase = 'running';
      this.focusBattlefield();
    }
    return baseCloseModal.call(this, modalOrId, restoreFocus);
  };
  const baseBriefing = proto.returnToMissionBriefing;
  proto.returnToMissionBriefing = function returnToBriefingAfterSortie() {
    this.endSortie();
    return baseBriefing.call(this);
  };

  const baseHUD = proto.updateHUD;
  proto.updateHUD = function updateSortieHUD() {
    const result = baseHUD.call(this);
    const sortie = active(this);
    const objective = sortie && byNode('mission-objective-txt');
    if (objective) objective.textContent = modes[sortie.kind].objective(this, sortie);
    return result;
  };

  const baseRender = proto.render;
  proto.render = function renderSortie(...args) {
    const mode = modeOf(this);
    if (!mode?.draw && !mode?.hidesDome) return baseRender.apply(this, args);
    const fx = this.companionFxImages;
    const dome = fx?.citadel_shield;
    const hidden = dome && mode.hidesDome?.(this.sortie);
    if (hidden) fx.citadel_shield = null;
    let result;
    try { result = baseRender.apply(this, args); } finally { if (hidden) fx.citadel_shield = dome; }
    if (this.ctx && mode.draw) {
      this.ctx.save();
      this.applyBattlefieldView(this.getBattlefieldView(this.canvas.width, this.canvas.height));
      mode.draw(this, this.sortie, this.ctx);
      this.ctx.restore();
    }
    return result;
  };

  function openDialog(engine) {
    const sortie = active(engine);
    const app = byNode('app-container');
    if (!app) {
      if (sortie) engine.isPaused = true;
      return;
    }
    const mode = modes[sortie.kind];
    let modal = byNode('sortie-modal');
    if (!modal) {
      modal = el('div', 'modal-overlay');
      modal.id = 'sortie-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'sortie-title');
      modal.setAttribute('aria-describedby', 'sortie-copy');
      app.appendChild(modal);
    }
    const view = mode.dialog(engine, sortie);
    const box = el('div', 'modal-box sortie-dialog');
    box.dataset.outcome = sortie.phase;
    const title = el('h2', 'modal-title', view.title);
    title.id = 'sortie-title';
    const copy = el('div', 'sortie-copy');
    copy.id = 'sortie-copy';
    copy.append(...view.copy.map(text => el('p', '', text)));
    const facts = el('dl', 'sortie-facts');
    view.facts.forEach(([term, value]) => {
      const row = el('div');
      row.append(el('dt', '', term), el('dd', '', value));
      facts.appendChild(row);
    });
    const actions = el('div', 'sortie-actions');
    const action = (label, primary, callback) => {
      const button = el('button', primary ? 'btn-primary' : 'btn-secondary', label);
      button.addEventListener('click', callback);
      actions.appendChild(button);
    };
    const replay = { id: sortie.id, heroId: sortie.heroId, difficulty: sortie.difficulty };
    if (['brief', 'running'].includes(sortie.phase)) {
      action(sortie.phase === 'brief' ? 'PRENDRE POSITION' : 'REPRENDRE', true, () => engine.closeModal(modal));
    }
    (view.actions || []).forEach(([label, primary, callback]) => action(label, primary, callback));
    if (sortie.phase !== 'brief') {
      action(sortie.phase === 'won' ? 'REJOUER' : 'RECOMMENCER', sortie.phase === 'lost', () => engine.startSortie(sortie.kind, replay));
    }
    action('RETOUR AU QG', false, () => engine.returnFromSortie());
    box.append(el('p', 'section-eyebrow', view.eyebrow), title, copy, facts, actions);
    modal.replaceChildren(box);
    engine.openModal(modal);
    engine.announce(`${view.title}. ${view.copy[0]}`);
  }

  // --- Les cinq mémoires --------------------------------------------------

  const ORIGINALS = Object.freeze(['aria', 'kira', 'rin', 'selene', 'vespera', 'carmilla']);
  const PACK = (DLC_PACKS.freeExpansions || []).find(pack => Array.isArray(pack.operations));
  const LAST_TOWERS = ['vulcan_turret', 'plasma_mortar', 'flame_trap', 'cryo_cannon', 'laser_drone', 'tesla_spire'];

  // Groupes : [type, effectif, intervalle ms, délai ms, voies].
  const RULES = {
    op_outer_fall: {
      date: 'J-63', layoutId: 'western_wall', coins: 330, supply: 130, reward: 20, dome: false, hp: 4.7,
      rule: 'Arsenal d’époque', towers: ['vulcan_turret', 'flame_trap', 'landmine', 'sawblade_turret'],
      detail: 'Quatre défenses seulement : Minigun, Piège Inferno, Mine et Lance-Lames. Le dôme Aegis n’existe pas encore.',
      brief: 'Le District Extérieur brûle. Deux batteries de musée, des pièges empruntés aux fonderies et une rue à tenir le temps que les habitants passent le mur.',
      middle: 'La rue des Verriers cède. Les Molosses de Scorie ouvrent la route aux Brutes.',
      won: 'Neuf cents civils sont passés derrière le mur. Haven n’a plus de quartiers : il lui reste une citadelle.',
      lost: 'La rue a cédé avant la dernière porte. Croisez les flammes et les Minigun là où les trois colonnes se rejoignent.',
      feat: ['Garder au moins 70 % d’intégrité', engine => engine.citadel.hp >= engine.citadel.maxHp * 0.7],
      waves: [
        [['swarmer', 43, 230, 0, [0, 1, 2]], ['infernal_ember_imp', 22, 330, 4500, [1, 2]], ['runner', 22, 290, 9000, [0, 2]]],
        [['runner', 32, 220, 0, [0, 1, 2]], ['infernal_cinder_hound', 19, 480, 4000, [1, 0]], ['brute', 11, 950, 7000, [0, 2, 1]], ['swarmer', 38, 190, 12000, [2, 1, 0]]]
      ]
    },
    op_convoy_haven: {
      date: 'J-47', layoutId: 'southern_watch', coins: 380, supply: 140, reward: 25, dome: false, hp: 3.2,
      rule: 'Convoi à découvert', towers: LAST_TOWERS, citadelDamage: 1.5,
      detail: 'Quatre transports civils remontent les routes. Perdez-en trois et la mission échoue. Sans dôme, la Citadelle subit 50 % de dégâts en plus.',
      brief: 'Quatre transports, des familles, des vivres. Ils empruntent les mêmes routes que la horde, et rien ne les couvre à part vos tourelles.',
      middle: 'Les deux derniers transports s’engagent. Des harpies de braise tournent déjà au-dessus de la route.',
      won: 'Les phares s’éteignent un à un dans la cour. Quelqu’un, sur le rempart, a compté les transports à voix haute.',
      lost: 'La route est perdue. Couvrez les voies elles-mêmes, pas seulement les murs : un transport passe là où l’ennemi meurt tôt.',
      feat: ['Amener les quatre transports à bon port', (engine, sortie) => sortie.saved === 4],
      convoy: [[0, 0], [1, 9000]],
      waves: [
        [['swarmer', 25, 420, 0, [0, 1, 2]], ['runner', 14, 580, 3500, [0, 1]], ['infernal_cinder_hound', 6, 1330, 9000, [1, 0, 2]]],
        [['runner', 19, 440, 0, [1, 2, 0]], ['flying', 10, 780, 3500, [0, 1]], ['brute', 6, 1670, 6000, [0, 1, 2]], ['swarmer', 22, 360, 11000, [2, 1, 0]]]
      ]
    },
    op_relay_zero: {
      date: 'J-31', layoutId: 'twin_rift', coins: 460, supply: 190, reward: 30, dome: false, hp: 6.2,
      rule: 'Synergies amplifiées', towers: ['cryo_cannon', 'plasma_mortar', 'flame_trap', 'tesla_spire', 'gravity_well', 'bio_siphon', 'vulcan_turret'],
      direct: 0.8, synergy: 2,
      detail: 'Le Relais couple les batteries : les combos élémentaires frappent deux fois plus fort, les tirs isolés 20 % moins fort.',
      brief: 'Kira a rouvert un relais condamné depuis vingt ans. Une seule fréquence commande toutes les batteries : associez Cryo et Plasma ou Flammes, Gravité et Tesla, Siphon et Flammes.',
      middle: 'La liaison tient. Des Carapaces arrivent : seul un combo les ouvrira vite.',
      won: 'Le relais est remis sous scellés, les noms effacés. Officiellement, il n’a jamais servi.',
      lost: 'La liaison est rompue. Placez les tours complémentaires côte à côte et laissez le froid ou la gravité frapper en premier.',
      feat: ['Déclencher 200 combos élémentaires', (engine, sortie) => sortie.combos >= 200],
      waves: [
        [['ossuary_bone_thrall', 34, 310, 0, [0, 1]], ['runner', 21, 360, 5000, [1, 0]], ['brute', 8, 1300, 8000, [0, 1]]],
        [['ossuary_bone_thrall', 34, 260, 0, [1, 0]], ['shadow_blinkblade', 13, 690, 4000, [0, 1]], ['bioforge_carapace', 6, 2100, 7000, [0, 1]], ['runner', 25, 300, 13000, [1, 0]]]
      ]
    },
    op_aegis_birth: {
      date: 'J-9', layoutId: 'haven_inner_citadel', coins: 460, supply: 190, reward: 35, hp: 5.1,
      rule: 'Dôme surchargé', towers: [...LAST_TOWERS, 'aegis_barrier', 'sonic_cannon'],
      dome: { max: 320, regen: 7, period: 8, damage: 45, push: 46, reach: 190, restart: 6, backlash: 2.4 },
      detail: 'Le dôme s’éveille à mi-parcours. Il encaisse 320 dégâts et repousse l’ennemi toutes les 8 s ; s’il se rompt, son retour de charge coupe vos défenses proches.',
      brief: 'Tenez le temps que Nova charge le générateur. Elle a injecté deux fois et demie la puissance prévue : à l’allumage, tenez-vous aux rambardes.',
      middle: 'Le dôme s’éveille. Haven a un ciel.',
      won: 'Dix-neuf heures douze. Pour la première fois, la nuit s’arrête au bord du dôme.',
      lost: 'Le générateur s’est éteint avant l’heure. Gardez l’ennemi loin du cœur : chaque coup reçu vide le dôme.',
      feat: ['Ne jamais laisser le dôme se rompre', (engine, sortie) => !sortie.domeBroken],
      waves: [
        [['swarmer', 47, 210, 0, [0, 1, 2, 3]], ['infernal_brazier_flagellant', 10, 1040, 5000, [1, 3]], ['brute', 10, 1000, 8000, [0, 2]]],
        [['runner', 42, 200, 0, [0, 1, 2, 3]], ['infernal_gehenna_guard', 8, 1580, 5000, [0, 2, 1]], ['artillery', 5, 2000, 9000, [1, 3]], ['swarmer', 47, 180, 12000, [3, 2, 1, 0]]]
      ]
    },
    op_first_leviathan: {
      date: 'J-1', layoutId: 'haven_outer_port', coins: 560, supply: 260, reward: 50, hp: 4.1,
      rule: 'Ombre du Léviathan', towers: [...LAST_TOWERS, 'aegis_barrier', 'sonic_cannon', 'missile_pod', 'gravity_well', 'bio_siphon'],
      shadow: { radius: 300, period: 10, duration: 4.5, range: 0.6, retreat: 0.4, bossHp: 0.95 },
      detail: 'Le Léviathan jette son ombre par intervalles : les défenses qu’elle couvre perdent 40 % de portée. Blessez-le jusqu’à 40 % de ses PV et il se retire.',
      brief: 'La mer s’est retirée du quai. L’avant-garde arrive d’abord ; derrière elle, quelque chose de trop grand pour les cartes.',
      middle: 'L’eau se soulève. Ce n’est pas une vague.',
      won: 'Le Léviathan se retire sans hâte, comme on note une adresse. Demain, la première vague.',
      lost: 'Le quai est submergé. Répartissez vos batteries : l’ombre ne peut pas toutes les couvrir à la fois.',
      feat: ['Garder au moins 60 % d’intégrité', engine => engine.citadel.hp >= engine.citadel.maxHp * 0.6],
      waves: [
        [['dreadtide_drowned_deckhand', 34, 480, 0, [0, 1, 2, 3]], ['dreadtide_reef_cutlass', 14, 850, 6000, [1, 3, 0]], ['dreadtide_coral_bulwark', 4, 3200, 11000, [0, 2]]],
        [['leviathan', 1, 1, 1500, [2]], ['dreadtide_drowned_deckhand', 37, 390, 0, [0, 1, 3]], ['dreadtide_abyss_harpooner', 7, 1500, 9000, [1, 3]]]
      ]
    }
  };
  const OPERATIONS = Object.freeze((PACK?.operations || []).filter(entry => RULES[entry.id])
    .map((entry, index) => Object.freeze({ ...entry, ...RULES[entry.id], index })));
  const opById = Object.fromEntries(OPERATIONS.map(entry => [entry.id, entry]));
  const opOf = sortie => opById[sortie.id];

  const TRUCK = Object.freeze({ hp: 240, speed: 44, radius: 20, allowedLosses: 2 });

  function cleanProgress(value) {
    const list = key => [...new Set(Array.isArray(value?.[key]) ? value[key] : [])].filter(id => Object.hasOwn(opById, id));
    return { done: list('done'), feats: list('feats') };
  }
  const isUnlocked = (engine, operation) => operation.index === 0
    || cleanProgress(engine.memoryOps).done.includes(OPERATIONS[operation.index - 1].id);

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadProgressWithMemories() {
    const result = baseLoad.call(this);
    this.memoryOps = cleanProgress(null);
    this.serviceOutfits = [];
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null');
      this.memoryOps = cleanProgress(saved?.memoryOps);
      if (Array.isArray(saved?.serviceOutfits)) saved.serviceOutfits.forEach(id => this.wearServiceOutfit(id));
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    this.syncWarJournal?.(true);
    return result;
  };

  proto.startMemoryOperation = function startMemoryOperation(id, { heroId = 'aria', ...options } = {}) {
    const operation = Object.hasOwn(opById, id) ? opById[id] : null;
    if (!operation || !isUnlocked(this, operation) || !ORIGINALS.includes(heroId)) return false;
    return this.startSortie('memory', { id, heroId, ...options });
  };

  // --- Convoi -------------------------------------------------------------

  function tickConvoy(engine, sortie, dt) {
    const operation = opOf(sortie);
    sortie.pending = sortie.pending.filter(entry => {
      if (engine.waveSpawnElapsedMs < entry.atMs && engine.waveSpawnQueue.length) return true;
      const path = engine.spawnRoutes[entry.routeIndex % engine.spawnRoutes.length].polyline;
      sortie.trucks.push({ x: path[0].x, y: path[0].y, path, next: 1, hp: TRUCK.hp, angle: 0, hitFlash: 0 });
      engine.showFeedback('Un transport civil s’engage sur la route.', '#fde68a');
      return false;
    });
    sortie.trucks = sortie.trucks.filter(truck => {
      truck.hitFlash = Math.max(0, truck.hitFlash - dt);
      const target = truck.path[truck.next] || engine.citadel;
      truck.angle = Math.atan2(target.y - truck.y, target.x - truck.x);
      truck.x += Math.cos(truck.angle) * TRUCK.speed * dt;
      truck.y += Math.sin(truck.angle) * TRUCK.speed * dt;
      if (distance(truck, target) < 8 && truck.next < truck.path.length) truck.next++;
      if (distance(truck, engine.citadel) < engine.citadel.radius + TRUCK.radius) {
        sortie.saved++;
        engine.addFloatingText('TRANSPORT SAUVÉ', engine.citadel.x, engine.citadel.y - 70, '#6ee7b7');
        engine.announce(`Transport arrivé : ${sortie.saved} sur 4.`);
        engine.updateHUD();
        return false;
      }
      engine.enemies.forEach(enemy => {
        if (enemy.dead || distance(enemy, truck) > enemy.radius + TRUCK.radius + 6) return;
        enemy.convoyTimer = (enemy.convoyTimer || 0) - dt;
        if (enemy.convoyTimer > 0 || enemy.stunTimer > 0) return;
        enemy.convoyTimer = enemy.attackCooldown;
        enemy.attackAnimationTimer = 0.28;
        truck.hp -= enemy.damage;
        truck.hitFlash = 0.2;
        engine.addFloatingText(`-${Math.round(enemy.damage)}`, truck.x, truck.y - 22, '#fda4af');
      });
      if (truck.hp > 0) return true;
      sortie.lost++;
      engine.createExplosion(truck.x, truck.y, 46, 0);
      engine.showFeedback(`Transport perdu (${sortie.lost} / 4)`, '#ef4444');
      engine.updateHUD();
      return false;
    });
    if (sortie.lost > TRUCK.allowedLosses) finish(engine, false);
    return operation;
  }

  // Aucune vague ne se referme sur un transport encore en route.
  const baseSpawns = proto.updateSpawns;
  proto.updateSpawns = function updateSpawnsWithConvoy(dt) {
    const sortie = active(this);
    if (sortie?.trucks && this.waveActive && !this.enemies.length && !this.waveSpawnQueue.length
      && (sortie.trucks.length || sortie.pending.length)) return undefined;
    return baseSpawns.call(this, dt);
  };

  function drawTruck(engine, ctx, truck) {
    const size = engine.getReadableWorldSize(46, 30);
    ctx.save();
    ctx.translate(truck.x, truck.y);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.18, size * 0.56, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.rotate(truck.angle);
    const box = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x * size, y * size, w * size, h * size); };
    box(-0.42, -0.31, 0.18, 0.62, '#0f172a');
    box(0.16, -0.31, 0.16, 0.62, '#0f172a');
    box(-0.5, -0.25, 0.68, 0.5, truck.hitFlash > 0 ? '#fecaca' : '#d6c7a1');
    box(-0.44, -0.04, 0.56, 0.08, '#94794a');
    box(-0.26, -0.19, 0.05, 0.38, '#94794a');
    box(-0.02, -0.19, 0.05, 0.38, '#94794a');
    box(0.2, -0.21, 0.3, 0.42, '#38637c');
    box(0.34, -0.16, 0.08, 0.32, '#a5f3fc');
    box(0.49, -0.19, 0.05, 0.1, '#fef08a');
    box(0.49, 0.09, 0.05, 0.1, '#fef08a');
    ctx.restore();
    ctx.fillStyle = 'rgba(2, 6, 15, 0.8)';
    ctx.fillRect(-size * 0.5, -size * 0.62, size, 5);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(-size * 0.5, -size * 0.62, size * Math.max(0, truck.hp / TRUCK.hp), 5);
    ctx.restore();
  }

  // --- Dôme surchargé -----------------------------------------------------

  function tickDome(engine, sortie, dt) {
    const { dome } = opOf(sortie);
    const state = sortie.dome;
    if (engine.wave < 2) return;
    if (!state.on) {
      state.wait -= dt;
      if (state.wait > 0) return;
      Object.assign(state, { on: true, hp: state.broken ? dome.max / 2 : dome.max, timer: dome.period });
      engine.showTacticalBanner(state.broken ? 'DÔME RELANCÉ' : 'DÔME AEGIS', state.broken ? 'CHARGE PARTIELLE' : 'PREMIER ÉVEIL', 'Surcharge active : décharge toutes les 8 secondes', 'cyan', 2600);
      return;
    }
    state.hp = Math.min(dome.max, state.hp + (dome.regen * dt));
    state.timer -= dt;
    if (state.timer > 0) return;
    state.timer = dome.period;
    const { x, y, radius } = engine.citadel;
    [...engine.enemies].forEach(enemy => {
      if (distance(enemy, engine.citadel) > radius + dome.reach + enemy.radius) return;
      engine.displaceEnemy(enemy, x, y, dome.push);
      engine.damageEnemy(enemy, dome.damage);
    });
    if (engine.particles.length < 220) {
      engine.particles.push({ type: 'gravity_ring', x, y, radius: radius + 20, maxRadius: radius + dome.reach, life: 0.5, maxLife: 0.5, color: '#67e8f9' });
    }
    audio.playShieldImpact?.();
  }

  const baseDamageCitadel = proto.damageCitadel;
  proto.damageCitadel = function damageCitadelInMemory(amount, options) {
    const sortie = active(this);
    if (sortie?.kind !== 'memory' || !(amount > 0)) return baseDamageCitadel.call(this, amount, options);
    const operation = opOf(sortie);
    const state = sortie.dome;
    if (!state?.on) return baseDamageCitadel.call(this, amount * (operation.citadelDamage || 1), options);
    const absorbed = Math.min(state.hp, amount);
    state.hp -= absorbed;
    this.citadelShieldFlash = Math.max(this.citadelShieldFlash, 0.6);
    if (state.hp <= 0) {
      Object.assign(state, { on: false, broken: true, wait: operation.dome.restart });
      sortie.domeBroken = true;
      this.placedTowers.forEach(tower => {
        if (distance(tower, this.citadel) <= this.citadel.radius + 150) tower.disabledTimer = Math.max(tower.disabledTimer || 0, operation.dome.backlash);
      });
      this.showFeedback('Le dôme cède : retour de charge sur vos défenses !', '#ef4444');
      this.announce('Le dôme cède. Les défenses proches sont coupées un instant.');
    }
    return amount > absorbed ? baseDamageCitadel.call(this, amount - absorbed, options) : 0;
  };

  // --- Ombre du Léviathan -------------------------------------------------

  const leviathanOf = engine => engine.enemies.find(enemy => enemy.type === 'leviathan' && !enemy.dead);
  const shadowOn = sortie => sortie.shade > 0;

  function retreat(engine, sortie, leviathan) {
    leviathan.dead = true;
    engine.enemies.splice(engine.enemies.indexOf(leviathan), 1);
    engine.bossHazards = [];
    sortie.shade = 0;
    sortie.repelled = true;
    engine.addCameraShake(12);
    engine.createExplosion(leviathan.x, leviathan.y, 120, 0);
    engine.showTacticalBanner('LE LÉVIATHAN RECULE', 'IL REVIENDRA', 'Éliminez les noyés restés sur le quai', 'emerald', 3600);
    engine.announce('Le Léviathan se retire. Éliminez les derniers noyés.');
    engine.updateHUD();
  }

  function tickShadow(engine, sortie, dt) {
    const { shadow } = opOf(sortie);
    const leviathan = leviathanOf(engine);
    if (!leviathan) return;
    if (leviathan.hp <= leviathan.maxHp * shadow.retreat) { retreat(engine, sortie, leviathan); return; }
    if (sortie.shade > 0) { sortie.shade -= dt; return; }
    sortie.shadeWait -= dt;
    if (sortie.shadeWait > 0) return;
    sortie.shadeWait = shadow.period - shadow.duration;
    sortie.shade = shadow.duration;
    engine.showFeedback('L’ombre du Léviathan aveugle les défenses proches.', '#a78bfa');
  }

  const baseKill = proto.killEnemy;
  proto.killEnemy = function killInMemory(enemy) {
    const sortie = active(this);
    if (sortie?.kind === 'memory' && opOf(sortie).shadow && enemy?.type === 'leviathan' && !enemy.dead) return retreat(this, sortie, enemy);
    return baseKill.call(this, enemy);
  };
  const baseFindTarget = proto.findTarget;
  proto.findTarget = function findTargetInShadow(x, y, range, defense = null) {
    const sortie = active(this);
    const { shadow } = (defense && sortie?.kind === 'memory' && shadowOn(sortie) && opOf(sortie)) || {};
    const leviathan = shadow && leviathanOf(this);
    return baseFindTarget.call(this, x, y, leviathan && distance(leviathan, defense) <= shadow.radius ? range * shadow.range : range, defense);
  };

  // --- Relais Zéro --------------------------------------------------------

  const baseSynergy = proto.getSynergyDamageMultiplier;
  proto.getSynergyDamageMultiplier = function getMemorySynergy() {
    const sortie = active(this);
    const operation = sortie?.kind === 'memory' ? opOf(sortie) : null;
    if (!operation?.synergy) return baseSynergy.call(this);
    sortie.combos++;
    // La réduction des tirs isolés ne pèse pas sur les combos.
    return operation.synergy / operation.direct;
  };
  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function damageThroughRelay(defense, enemy, amount) {
    const sortie = active(this);
    const direct = defense && sortie?.kind === 'memory' ? opOf(sortie).direct : 0;
    return baseDefenseDamage.call(this, defense, enemy, direct ? amount * direct : amount);
  };

  // --- Le mode ------------------------------------------------------------

  const waveTitle = (operation, number) => `Mémoire ${number} / ${operation.waves.length}`;
  const hearts = engine => `${Math.max(0, Math.ceil((engine.citadel.hp / engine.citadel.maxHp) * 100))} %`;

  registerSortieMode('memory', {
    setup(engine, sortie) {
      const operation = opOf(sortie);
      Object.assign(sortie, { combos: 0, domeBroken: false });
      if (operation.convoy) Object.assign(sortie, { trucks: [], pending: [], saved: 0, lost: 0 });
      if (operation.dome) sortie.dome = { on: false, hp: 0, wait: 0, timer: 0, broken: false };
      if (operation.shadow) Object.assign(sortie, { shade: 0, shadeWait: 4, repelled: false });
      return { coins: operation.coins, layoutId: operation.layoutId, baseline: true };
    },
    towers: sortie => [...opOf(sortie).towers],
    hpMultiplier(engine, sortie, type) {
      const operation = opOf(sortie);
      return type === 'leviathan' ? operation.shadow.bossHp : operation.hp;
    },
    queue(engine, sortie, number) {
      const operation = opOf(sortie);
      const routes = engine.spawnRoutes.length;
      if (operation.convoy) {
        sortie.pending = operation.convoy.map(([route, atMs]) => ({ routeIndex: route + (number > 1 ? 1 : 0), atMs }));
      }
      return (operation.waves[number - 1] || []).flatMap(([type, count, interval, delay, pattern]) => (
        Array.from({ length: count }, (_, index) => ({
          type, routeIndex: pattern[index % pattern.length] % routes, atMs: delay + (index * interval), boss: type === 'leviathan'
        }))
      ));
    },
    describe(engine, sortie, number) {
      const operation = opOf(sortie);
      const groups = operation.waves[number - 1] || [];
      return `${waveTitle(operation, number)} · ${groups.map(([type, count]) => `${count} ${type === 'leviathan' ? 'Léviathan' : EXPANSION.enemyDefinitions[type].name}`).join(' · ')}`;
    },
    cleared(engine, sortie, number) {
      const operation = opOf(sortie);
      if (number >= operation.waves.length) return { done: true };
      return { coins: operation.supply, pause: 14, title: `${waveTitle(operation, number)} TENUE`.toUpperCase(), text: operation.middle };
    },
    reward(engine, sortie, victory) {
      if (!victory) return 0;
      const operation = opOf(sortie);
      const progress = cleanProgress(engine.memoryOps);
      sortie.featDone = operation.feat[1](engine, sortie);
      if (sortie.featDone && !progress.feats.includes(operation.id)) progress.feats.push(operation.id);
      const first = !progress.done.includes(operation.id);
      if (first) progress.done.push(operation.id);
      engine.memoryOps = progress;
      return first ? operation.reward : 0;
    },
    tick(engine, sortie, dt) {
      const operation = opOf(sortie);
      if (operation.convoy) tickConvoy(engine, sortie, dt);
      if (operation.dome) tickDome(engine, sortie, dt);
      if (operation.shadow) tickShadow(engine, sortie, dt);
    },
    objective(engine, sortie) {
      const operation = opOf(sortie);
      const head = `${operation.name} · ${Math.min(engine.wave, operation.waves.length)} / ${operation.waves.length}`;
      if (operation.convoy) return `${head} · transports sauvés ${sortie.saved} / 4, perdus ${sortie.lost}`;
      if (operation.synergy) return `${head} · combos ${sortie.combos}`;
      if (operation.dome) return `${head} · dôme ${sortie.dome.on ? `${Math.ceil((sortie.dome.hp / operation.dome.max) * 100)} %` : (sortie.dome.broken ? 'rompu' : 'en charge')}`;
      if (operation.shadow) return `${head} · ${sortie.repelled ? 'Léviathan repoussé' : 'repousser le Léviathan'}`;
      return `${head} · arsenal d’époque`;
    },
    hidesDome(sortie) {
      const { dome } = opOf(sortie);
      return dome === false || Boolean(sortie.dome && !sortie.dome.on);
    },
    draw(engine, sortie, ctx) {
      (sortie.trucks || []).forEach(truck => drawTruck(engine, ctx, truck));
      const { x, y, radius } = engine.citadel;
      if (sortie.dome?.on) {
        const { dome } = opOf(sortie);
        const ring = engine.getReadableWorldSize(radius, 52) * 1.42;
        ctx.lineWidth = engine.getReadableWorldSize(5, 3);
        ctx.strokeStyle = 'rgba(8, 47, 73, 0.7)';
        ctx.beginPath(); ctx.arc(x, y, ring, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#a5f3fc';
        ctx.beginPath(); ctx.arc(x, y, ring, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * (sortie.dome.hp / dome.max))); ctx.stroke();
      }
      const leviathan = sortie.shade > 0 && leviathanOf(engine);
      if (leviathan) {
        const { shadow } = opOf(sortie);
        ctx.fillStyle = 'rgba(24, 10, 48, 0.42)';
        ctx.strokeStyle = 'rgba(167, 139, 250, 0.8)';
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.arc(leviathan.x, leviathan.y, shadow.radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
    },
    dialog(engine, sortie) {
      const operation = opOf(sortie);
      const { phase } = sortie;
      const next = OPERATIONS[operation.index + 1];
      const outfits = SERVICE_OUTFITS.filter(outfit => outfit.operation === operation.id).map(outfit => HERO_CLASSES[outfit.heroId].name).join(' et ');
      return {
        eyebrow: `${operation.date} · Opération Mémoire ${operation.index + 1} / ${OPERATIONS.length}`,
        title: { brief: operation.name, running: 'MÉMOIRE SUSPENDUE', won: 'MÉMOIRE PRÉSERVÉE', lost: 'MÉMOIRE PERDUE' }[phase],
        copy: {
          brief: [operation.brief, `${operation.rule}. ${operation.detail}`],
          running: ['Le combat est arrêté. Quitter abandonne seulement cette tentative.', `${operation.rule}. ${operation.detail}`],
          won: [operation.won, sortie.reward
            ? `Première réussite : +${sortie.reward} ◆ et tenue de service pour ${outfits}.`
            : 'Mémoire déjà préservée : la victoire compte, sans nouvelle prime.'],
          lost: [operation.lost]
        }[phase],
        facts: [
          ['Citadelle', hearts(engine)],
          ['Valkyrie', HERO_CLASSES[sortie.heroId].name],
          ['Ennemis vaincus', String(engine.mutantsKilled)],
          ['Exploit', `${operation.feat[0]}${phase === 'won' ? (sortie.featDone ? ' : réussi' : ' : manqué') : ''}`]
        ],
        actions: phase === 'won' && next
          ? [[`MÉMOIRE SUIVANTE · ${next.name.toUpperCase()}`, true, () => engine.startMemoryOperation(next.id, { heroId: sortie.heroId, difficulty: sortie.difficulty })]]
          : []
      };
    },
    reopen: engine => engine.openDlcHubModal()
  });

  // --- Tenues de service --------------------------------------------------

  // Aucune image neuve : la planche et le portrait existants reçoivent la teinte d’étoffe de l’époque.
  const SERVICE_OUTFITS = Object.freeze([
    { heroId: 'aria', operation: 'op_outer_fall', name: 'Garde du District', filter: 'sepia(0.55) saturate(1.25) hue-rotate(-12deg)' },
    { heroId: 'rin', operation: 'op_convoy_haven', name: 'Escorte des Braises', filter: 'sepia(0.35) saturate(0.8) brightness(1.08)' },
    { heroId: 'kira', operation: 'op_relay_zero', name: 'Fréquence Zéro', filter: 'grayscale(0.7) contrast(1.12)' },
    { heroId: 'selene', operation: 'op_aegis_birth', name: 'Veille du Dôme', filter: 'saturate(0.7) hue-rotate(-18deg) brightness(1.1)' },
    { heroId: 'vespera', operation: 'op_first_leviathan', name: 'Manteau de Frontière', filter: 'saturate(0.6) contrast(1.15)' },
    { heroId: 'carmilla', operation: 'op_first_leviathan', name: 'Deuil de Velours', filter: 'grayscale(0.55) sepia(0.25) contrast(1.1)' }
  ].map(Object.freeze));

  const outfitOf = heroId => SERVICE_OUTFITS.find(outfit => outfit.heroId === heroId);
  const ownsOutfit = (engine, outfit) => cleanProgress(engine.memoryOps).done.includes(outfit.operation);
  const wornOutfit = (engine, heroId) => {
    const outfit = (engine.serviceOutfits || []).includes(heroId) ? outfitOf(heroId) : null;
    return outfit && ownsOutfit(engine, outfit) ? outfit : null;
  };

  proto.wearServiceOutfit = function wearServiceOutfit(heroId, worn = true) {
    const outfit = outfitOf(heroId);
    if (!outfit || (worn && !ownsOutfit(this, outfit))) return false;
    this.serviceOutfits = (this.serviceOutfits || []).filter(id => id !== heroId);
    if (worn) this.serviceOutfits.push(heroId);
    return true;
  };

  const baseApplySkin = proto.applyHeroSkin;
  proto.applyHeroSkin = function applyHeroSkinOrOutfit(hero, skin) {
    this.wearServiceOutfit(hero.id, skin === 'service');
    return baseApplySkin.call(this, hero, skin);
  };

  const baseWardrobe = proto.openWardrobeModal;
  proto.openWardrobeModal = function openWardrobeWithOutfits(...args) {
    const result = baseWardrobe.apply(this, args);
    const container = byNode('skin-options-container');
    if (!container) return result;
    SERVICE_OUTFITS.forEach(outfit => {
      const hero = HERO_CLASSES[outfit.heroId];
      if (!hero || hero.unlocked === false) return;
      const owned = ownsOutfit(this, outfit);
      const worn = Boolean(wornOutfit(this, hero.id));
      const card = el('button', `skin-card${worn ? ' active' : ''}`);
      Object.assign(card.dataset, { heroId: hero.id, skin: 'service' });
      card.disabled = !owned;
      card.setAttribute('aria-pressed', String(worn));
      const portrait = el('img');
      portrait.src = hero.avatar;
      portrait.alt = `${hero.name}, teinte ${outfit.name}`;
      portrait.style.filter = outfit.filter;
      card.append(portrait, el('h3', '', `${hero.name} — ${outfit.name}`), el('small', '', owned
        ? 'Tenue de service : teinte d’époque'
        : `Opération « ${opById[outfit.operation].name} »`));
      card.addEventListener('click', () => this.applyHeroSkin(hero, 'service'));
      const own = container.querySelectorAll(`[data-hero-id="${hero.id}"]`);
      if (worn) own.forEach(other => { other.classList.remove('active'); other.setAttribute('aria-pressed', 'false'); });
      if (own.length) own[own.length - 1].after(card); else container.appendChild(card);
    });
    return result;
  };

  const basePresentation = proto.updateHeroPresentation;
  proto.updateHeroPresentation = function updatePresentationWithOutfit() {
    const result = basePresentation.call(this);
    const portrait = byNode('hero-avatar-img');
    if (portrait) portrait.style.filter = wornOutfit(this, this.selectedHero.id)?.filter || '';
    return result;
  };

  // Un navigateur sans filtre de canevas garde le sprite d’origine ; le portrait, lui, reste teinté.
  const baseDrawHero = proto.drawHero;
  proto.drawHero = function drawHeroInOutfit(x, y, options = {}) {
    const outfit = wornOutfit(this, options.heroId || this.selectedHero.id);
    if (!outfit || !('filter' in this.ctx)) return baseDrawHero.call(this, x, y, options);
    this.ctx.save();
    this.ctx.filter = outfit.filter;
    try { return baseDrawHero.call(this, x, y, options); } finally { this.ctx.restore(); }
  };

  root.INFERNAL_CITY_SORTIES = Object.freeze({ register: registerSortieMode, finish, originals: ORIGINALS });

  // --- Accès --------------------------------------------------------------

  function renderEntry(engine, card) {
    const progress = cleanProgress(engine.memoryOps);
    const heroes = ORIGINALS.map(id => HERO_CLASSES[id]).filter(hero => hero && hero.unlocked !== false);
    if (!heroes.some(hero => hero.id === engine.memoryHeroId)) engine.memoryHeroId = heroes[0].id;
    engine.memoryDifficulty ||= 'standard';
    const box = el('div', 'mo-entry');
    const field = (label, id, options, value, change) => {
      const wrap = el('label', 'mo-field');
      const select = el('select');
      select.id = id;
      options.forEach(([key, text]) => {
        const option = el('option', '', text);
        option.value = key;
        option.selected = key === value;
        select.appendChild(option);
      });
      select.addEventListener('change', () => change(select.value));
      wrap.append(el('span', '', label), select);
      return wrap;
    };
    const fields = el('div', 'mo-fields');
    fields.append(
      field('Valkyrie d’origine', 'mo-hero', heroes.map(hero => [hero.id, `${hero.name}, ${hero.age} ans`]), engine.memoryHeroId, value => { engine.memoryHeroId = value; }),
      field('Difficulté', 'mo-difficulty', Object.values(DIFFICULTY_DATA).map(entry => [entry.id, entry.name]), engine.memoryDifficulty, value => { engine.memoryDifficulty = value; })
    );
    const list = el('div', 'mo-list');
    OPERATIONS.forEach(operation => {
      const open = isUnlocked(engine, operation);
      const done = progress.done.includes(operation.id);
      const button = el('button', done || !open ? 'btn-secondary' : 'btn-primary');
      button.dataset.operation = operation.id;
      button.disabled = !open;
      const status = !open
        ? `Terminez d’abord « ${OPERATIONS[operation.index - 1].name} »`
        : (done ? `✓ Préservée · exploit ${progress.feats.includes(operation.id) ? 'réussi' : 'à réussir'}` : `Première réussite : +${operation.reward} ◆`);
      button.append(
        el('strong', '', `${operation.index + 1}. ${operation.name}`),
        el('span', '', `${operation.date} · ${operation.waves.length} vagues · ${operation.rule}`),
        el('small', '', status)
      );
      button.addEventListener('click', () => engine.startMemoryOperation(operation.id, { heroId: engine.memoryHeroId, difficulty: engine.memoryDifficulty }));
      list.appendChild(button);
    });
    const journal = el('button', 'btn-secondary mo-journal');
    journal.id = 'btn-war-journal';
    const entries = root.INFERNAL_CITY_WAR_JOURNAL?.entries.length || 0;
    engine.syncWarJournal?.(true);
    journal.append(el('strong', '', 'Journal de Guerre & Codex d’Origine'), el('small', '', `${engine.warJournal?.unlocked.length || 0} / ${entries} archives ouvertes`));
    journal.addEventListener('click', () => engine.openWarJournal());
    box.append(fields, list, journal, el('p', '', 'Une mémoire se rejoue avec les moyens de l’époque : améliorations permanentes et recherches n’y comptent pas. Votre campagne reste intacte.'));
    card.classList.add('has-memories');
    card.appendChild(box);
  }

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openHubWithMemories() {
    const result = baseHub.call(this);
    const card = byNode('dlc-free-grid')?.children?.[DLC_PACKS.freeExpansions.indexOf(PACK)];
    if (card && !active(this)) renderEntry(this, card);
    return result;
  };

  root.INFERNAL_CITY_MEMORY_OPS = Object.freeze({ operations: OPERATIONS, outfits: SERVICE_OUTFITS, truck: TRUCK, clean: cleanProgress });
})(typeof window !== 'undefined' ? window : globalThis);
