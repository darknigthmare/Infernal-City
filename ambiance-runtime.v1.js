// Ambiance : ce que joue la radio, et l’habillage d’interface des DLC — GAME_BIBLE §11, §15.5 et §17.
(function installAmbiance(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityAmbianceV1) return;

  const PACKS = root.INFERNAL_CITY_DLCS?.paidDlcs || [];
  const DEFAULT_STATION = 'synthwave';
  const STATIONS = new Set([
    DEFAULT_STATION, 'gothic', 'industrial', 'chillwave', 'heavy', ...PACKS.map(pack => pack.radioStation)
  ]);
  // Écrans de conversation : la musique y accompagne la scène au lieu de se mettre en retrait.
  const LOUNGE_MODALS = new Set(['harem-lounge-modal', 'visual-novel-modal', 'body-route-vn-modal']);
  const TICK_MS = 250;
  // Seuil de l’alerte rouge de la Citadelle ; la musique ne se calme qu’une fois la marge reprise.
  const DANGER = 0.35;
  const SAFE = 0.42;

  // Pack dont la campagne se joue en ce moment, d’après son identifiant dans dlc-packs.v1.js.
  function campaignPack(engine) {
    const running = engine.dlcRun?.pack;
    if (!running || engine.reverseAssault || engine.activeCampaignId !== running.campaign?.id) return null;
    return PACKS.find(pack => pack.id === running.id) || null;
  }

  // --- Musique ------------------------------------------------------------

  function describeMusic(engine, wasInDanger = false) {
    const siege = engine.reverseAssault;
    const modal = engine.isPaused ? engine.getTopOpenModal?.()?.id : '';
    if (LOUNGE_MODALS.has(modal)) return { scene: 'lounge' };
    if (siege ? siege.phase === 'lost' : engine.isGameOver) return { scene: 'defeat' };
    if (siege ? siege.phase === 'won' : engine.campaignVictory) return { scene: 'victory' };
    // La cinématique d’entrée d’un Trône suspend le combat, pas son thème.
    const paused = engine.isPaused === true && modal !== 'cinematic-modal';
    const boss = (engine.enemies || []).filter(enemy => enemy.isBoss && !enemy.dead)
      .sort((a, b) => (b.bossPhase || 1) - (a.bossPhase || 1))[0];
    const integrity = (Number(engine.citadel?.hp) || 0) / Math.max(1, Number(engine.citadel?.maxHp) || 1);
    // En Assaut Inversé, une Citadelle qui tombe est une bonne nouvelle.
    const danger = !siege && integrity <= (wasInDanger ? SAFE : DANGER);
    if (boss) return { scene: 'boss', boss: boss.bossDefinitionId || boss.type, phase: boss.bossPhase || 1, danger, paused };
    return { scene: siege || engine.waveActive ? 'wave' : 'calm', danger, paused };
  }

  // --- Radio : un pack propose, le joueur dispose --------------------------

  const proposingPack = engine => campaignPack(engine) || PACKS.find(pack => pack.id === engine.activeDlcBiomeId) || null;
  const stationFor = (engine, pack) => (pack
    ? engine.radioPackChoices?.[pack.id] || pack.radioStation
    : engine.preferredRadioStation || DEFAULT_STATION);

  function syncRadio(engine) {
    const pack = proposingPack(engine);
    const key = pack?.id || '';
    if (key === (engine.radioPackId || '')) return;
    engine.radioPackId = key;
    const station = stationFor(engine, pack);
    // Pendant une histoire, l’ambiance de la scène garde la main ; la station attend la fin.
    if (engine.vnPreviousRadioStation != null) engine.vnPreviousRadioStation = station;
    else audio.setStation?.(station);
    const select = document.getElementById('radio-station-select');
    if (select) select.value = station;
    if (pack && campaignPack(engine) && station === pack.radioStation) {
      engine.showFeedback?.(`♪ ${pack.radioLabel}`, pack.palette.secondary);
    }
  }

  const baseBind = proto.bindEvents;
  proto.bindEvents = function bindRadioChoice(...args) {
    const result = baseBind.apply(this, args);
    // En capture : le choix est noté avant que le jeu n’enregistre.
    document.getElementById('radio-station-select')?.addEventListener('change', event => {
      const station = event.target.value;
      if (!STATIONS.has(station)) return;
      const pack = proposingPack(this);
      if (pack) this.radioPackChoices = { ...this.radioPackChoices, [pack.id]: station };
      else this.preferredRadioStation = station;
    }, true);
    return result;
  };

  const baseSave = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createRadioSaveData() {
    // Ni l’ambiance d’une histoire ni la station d’un pack ne remplacent le choix du joueur.
    return {
      ...baseSave.call(this),
      radioStation: this.preferredRadioStation || DEFAULT_STATION,
      radioPackChoices: { ...this.radioPackChoices }
    };
  };

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadRadioChoices() {
    const result = baseLoad.call(this);
    this.radioPackChoices = {};
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null')?.radioPackChoices;
      PACKS.forEach(({ id }) => {
        if (saved && Object.hasOwn(saved, id) && STATIONS.has(saved[id])) this.radioPackChoices[id] = saved[id];
      });
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };

  // --- Habillage d’interface ------------------------------------------------

  function syncSkin(engine) {
    const { body } = document;
    if (!body?.dataset) return;
    const id = campaignPack(engine)?.id || '';
    if ((body.dataset.dlcSkin || '') === id) return;
    if (id) body.dataset.dlcSkin = id;
    else delete body.dataset.dlcSkin;
  }

  function skinPreview(pack) {
    const figure = document.createElement('figure');
    figure.className = 'dlc-skin-preview';
    figure.dataset.dlcSkin = pack.id;
    figure.innerHTML = '<div class="dlc-skin-sample" aria-hidden="true"><span><small>Vague</small><b>07</b></span>'
      + '<span><small>Citadelle</small><i></i></span><em>Quartier général</em></div>'
      + '<figcaption>Habillage d’interface, porté pendant la campagne de ce pack.</figcaption>';
    return figure;
  }

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openSkinnedDlcHub(...args) {
    const result = baseHub.apply(this, args);
    const grid = document.getElementById('dlc-paid-grid');
    PACKS.forEach((pack, index) => {
      const card = grid?.children?.[index];
      if (card && !card.querySelector('.dlc-skin-preview')) card.appendChild(skinPreview(pack));
    });
    return result;
  };

  // --- Horloge : la boucle de jeu tourne aussi en pause ---------------------

  function direct(engine) {
    syncRadio(engine);
    syncSkin(engine);
    const state = describeMusic(engine, engine.musicInDanger);
    engine.musicInDanger = state.danger === true;
    audio.setMusicState?.(state);
  }

  const baseLoop = proto.gameLoop;
  proto.gameLoop = function gameLoopWithAmbiance(timestamp) {
    baseLoop.call(this, timestamp);
    if (timestamp - (this.ambianceClock ?? -TICK_MS) < TICK_MS) return;
    this.ambianceClock = timestamp;
    direct(this);
  };

  Object.defineProperty(proto, '__infernalCityAmbianceV1', { value: true });
  root.INFERNAL_CITY_AMBIANCE = Object.freeze({ describeMusic, campaignPack, direct });
})(typeof window !== 'undefined' ? window : globalThis);
