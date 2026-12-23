(function installActThree(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityActThreeV1) return;

  const ID = 'abyss_fall';
  const FIRST_WAVE = 21;
  const FINAL_WAVE = 30;
  const TURNING_WAVE = 25;
  const LOCK_TEXT = 'Terminez d’abord Les Dix Trônes';
  // Remplace ce qu’une partie menée depuis la vague 1 aurait accumulé.
  const LOADOUT = Object.freeze({ coins: 1350, level: 12, heroWeaponLevel: 5, otherWeaponLevel: 3, citadelHp: 1.5 });
  // La seconde souveraine entre pendant que la première occupe encore les défenses.
  const SECOND_THRONE_DELAY_MS = 3000;

  // [type, effectif, cadence ms, délai ms, routes]
  const wave = (number, name, story, reward, troopHp, groups, extra = {}) => Object.freeze({
    number, name, story, reward,
    intermissionMs: extra.thrones ? 8000 : 6000,
    bosses: extra.thrones || [],
    troopHp,
    throneHp: extra.throneHp || 1,
    lieutenant: extra.lieutenant || null,
    groups: groups.map(([type, count, intervalMs, delayMs, routePattern]) => (
      Object.freeze({ type, count, intervalMs, delayMs, routePattern })
    ))
  });

  const WAVES = Object.freeze([
    wave(21, 'Le Pacte des Vaincues',
      'Bioforge et Ossuaire sous un même étendard : les Trônes ont signé un pacte. Haven, l’aube est finie.', 290, 1.05, [
        ['bioforge_scarab', 26, 440, 0, [0, 2]],
        ['ossuary_bone_thrall', 24, 460, 900, [1, 3]],
        ['bioforge_hound', 10, 900, 4200, [2, 0]],
        ['ossuary_funeral_chantress', 4, 1800, 5200, [1, 3]]
      ]),
    wave(22, 'La Herse d’Os',
      'Brann mène la colonne. Son bouclier couvre les archers : brisez-le avant de viser la seconde ligne.', 300, 1.2, [
        ['ossuary_bone_thrall', 24, 420, 0, [0, 1]],
        ['ossuary_spine_archer', 14, 760, 1200, [1, 0]],
        ['bioforge_carapace', 4, 2200, 3000, [2, 3]],
        ['air_ossuary_crow', 16, 480, 4500, [3, 2]]
      ], { lieutenant: 'lieutenant_egide' }),
    wave(23, 'L’Horizon en Feu',
      'Le Vide ouvre des failles, Géhenne y jette ses molosses. Ils arrivent plus vite que nos relevés.', 310, 1.3, [
        ['void_mote', 34, 320, 0, [0, 1, 2, 3]],
        ['infernal_cinder_hound', 16, 680, 1800, [2, 0]],
        ['void_phasewalker', 14, 740, 3600, [1, 3]],
        ['void_nullifier', 5, 1600, 5000, [0, 2]],
        ['infernal_gehenna_guard', 5, 2200, 6200, [3, 1]]
      ]),
    wave(24, 'Noces de Peste et d’Ombre',
      'La peste avance à découvert pour que l’ombre passe derrière. Tysha bat la charge : faites-la taire.', 320, 1.45, [
        ['plague_miasma_rat', 40, 280, 0, [0, 2, 1, 3]],
        ['plague_pustule_bearer', 16, 640, 1600, [1, 3]],
        ['shadow_blinkblade', 16, 700, 3200, [2, 0]],
        ['plague_fungal_colossus', 5, 2200, 4600, [0, 3]],
        ['air_shadow_owl', 18, 440, 6400, [3, 1]]
      ], { lieutenant: 'lieutenant_brasier' }),
    wave(25, 'Le Pavillon du Vide',
      'Deux signatures souveraines. Vexara pilonne la route, Nhal’Zara se translate par les airs : tenez les deux fronts.', 420, 1.1, [
        ['dreadtide_drowned_deckhand', 18, 540, 0, [0, 1]],
        ['void_mote', 18, 460, 1400, [3, 2]],
        ['dreadtide_coral_bulwark', 2, 3000, 3600, [0, 1]],
        ['void_phasewalker', 8, 820, 5200, [2, 3]]
      ], { thrones: ['vexara', 'nhalzara'], throneHp: 0.55 }),
    wave(26, 'La Première Ancre',
      'À nous d’avancer. L’ancre de cendre brûle derrière leurs artilleuses : tenez pendant que la sape progresse.', 340, 1.35, [
        ['ash_ember_wisp', 40, 280, 0, [0, 2, 1, 3]],
        ['ash_cinder_dervish', 18, 620, 1600, [1, 3]],
        ['void_gravity_maw', 5, 1900, 3400, [2, 0]],
        ['ash_wish_artillerist', 5, 2000, 5200, [3, 1]],
        ['air_ash_ifrit', 18, 440, 6400, [0, 2]]
      ]),
    wave(27, 'Le Glas des Dormeuses',
      'Orsk sonne pour couvrir l’ancre de cauchemar. Quand la cloche se tait, frappez.', 350, 1.55, [
        ['nightmare_dream_claw', 38, 300, 0, [0, 1, 2, 3]],
        ['nightmare_screaming_sleepwalker', 18, 600, 1600, [2, 0]],
        ['nightmare_hypnosis_weaver', 6, 1500, 3400, [1, 3]],
        ['ossuary_sarcophagus_knight', 6, 1900, 5000, [0, 2]],
        ['air_nightmare_moth', 18, 440, 6600, [3, 1]]
      ], { lieutenant: 'lieutenant_glas' }),
    wave(28, 'Le Ciel se Ferme',
      'Plus une étoile : elles jettent tout ce qui vole pour ralentir la sape. Levez les canons.', 360, 1.85, [
        ['air_infernal_harpy', 26, 340, 0, [0, 2]],
        ['air_quantum_glider', 26, 340, 2200, [1, 3]],
        ['quantum_chronal_jammer', 8, 1300, 3200, [2, 0]],
        ['quantum_entangled_sentinel', 7, 1800, 4600, [0, 1]],
        ['air_void_manta', 26, 340, 5200, [3, 1]],
        ['air_dreadtide_albatross', 26, 340, 8000, [2, 0]]
      ]),
    wave(29, 'La Dernière Marche',
      'La seconde ancre cède. Leur garde remonte vers nous parce qu’elle n’a plus d’Abîme où redescendre.', 370, 1.55, [
        ['ossuary_bone_thrall', 36, 300, 0, [0, 1, 2, 3]],
        ['infernal_gehenna_guard', 7, 1700, 1800, [0, 2]],
        ['plague_fungal_colossus', 7, 1700, 3000, [1, 3]],
        ['shadow_eclipse_sniper', 5, 1900, 4600, [2, 0]],
        ['dreadtide_reef_cutlass', 22, 520, 5600, [3, 1]],
        ['bioforge_broodmother', 4, 2400, 7000, [1, 2]]
      ], { lieutenant: 'lieutenant_ossuaire' }),
    wave(30, 'Chute de l’Abîme',
      'Astarra nourrit la brèche, Noctis la rêve. Faites tomber les deux, et l’Abîme tombe avec elles.', 500, 1, [
        ['infernal_ember_imp', 26, 380, 0, [0, 1]],
        ['nightmare_dream_claw', 26, 380, 1200, [3, 2]],
        ['infernal_brazier_flagellant', 5, 1600, 3400, [0, 1]],
        ['nightmare_dream_eater', 4, 2200, 5000, [3, 2]],
        ['air_infernal_harpy', 14, 480, 6600, [1, 2]],
        ['nightmare_bell_toll', 1, 2400, 8600, [2, 3]]
      ], { thrones: ['astarra', 'noctis'], throneHp: 0.43 })
  ]);
  const waveByNumber = new Map(WAVES.map(entry => [entry.number, entry]));

  const CAMPAIGN = Object.freeze({
    id: ID,
    name: 'Acte III — Chute de l’Abîme',
    description: 'Vaincues une à une, les souveraines des Dix Trônes reviennent ensemble. '
      + `Départ à la vague ${FIRST_WAVE} avec ${LOADOUT.coins} Bio-Coins, une Citadelle blindée (+50 %), un arsenal de niveau ${LOADOUT.level} et toutes les défenses de Haven. `
      + 'Deux Trônes simultanés aux vagues 25 et 30.',
    firstWave: FIRST_WAVE,
    finalWave: FINAL_WAVE,
    finalBossName: 'Astarra Infernale et Madame Noctis',
    completionRewards: Object.freeze({ score: 9000, metaCoins: 350 })
  });

  const STORY = Object.freeze({
    briefing: {
      id: 'act_three_briefing',
      src: 'assets/vn/cg/ten-thrones-conclusion-v1.webp',
      alt: 'Les dix souveraines vaincues, dans l’ombre, surplombent les Valkyries adultes de Haven.',
      eyebrow: 'ACTE III · BRIEFING',
      title: 'Chute de l’Abîme',
      description: 'L’aube a duré trois nuits. Repoussées une par une, les souveraines des Dix Trônes ont trouvé dans '
        + 'l’Abîme ce que la guerre leur refusait : une raison de marcher ensemble. Leurs légions remontent mêlées, sous un '
        + `seul pacte. Haven vous confie sa réserve — ${LOADOUT.coins} Bio-Coins, un blindage de siège et des armes déjà rodées. Bâtissez avant de sonner l’alerte.`
    },
    turning: {
      id: 'act_three_turning',
      src: 'assets/vn/cg/villains/noctis-intro-v1.webp',
      alt: 'Madame Noctis, antagoniste adulte, devant le cercle qui maintient la brèche ouverte.',
      eyebrow: 'VAGUE 25 · LE SIÈGE SE RETOURNE',
      title: 'La carte de Vexara',
      description: 'Dans l’épave du pavillon amiral, une carte : l’Abîme n’est pas un royaume, c’est une porte. Deux ancres la '
        + 'gardent ouverte, Astarra qui la nourrit et Noctis qui la rêve. Haven ne tiendra plus seulement ses murs : cinq vagues '
        + 'pour briser les ancres et forcer les deux souveraines à venir elles-mêmes.'
    },
    endingTitle: 'L’ABÎME EST TOMBÉ',
    ending: 'Privée de ses deux ancres, la porte s’est refermée sur elle-même. Astarra et Noctis ont quitté le champ de '
      + 'bataille vivantes, sans trône et sans pacte. Il reste dix femmes libres de choisir la suite, une ville debout, et '
      + 'pour la première fois depuis les Quatre Portes, aucune alerte au tableau.'
  });

  const isUnlocked = engine => Boolean(
    engine.completedCampaignIds?.has('ten_thrones')
    || engine.completedCampaignIds?.has(ID)
    // Les sauvegardes antérieures au registre des campagnes ne gardent que cette archive de fin.
    || GALLERY_ITEMS.find(item => item.id === 'ten_thrones_conclusion')?.unlocked
  );
  // Aucun état propre : tout se déduit de champs déjà capturés, restaurés et sauvegardés par le moteur.
  const inAct = engine => engine.activeCampaignId === ID
    && engine.runMode === 'campaign'
    && !engine.isTowerMode
    && !engine.endlessMode
    && !engine.dailyChallenge
    && !engine.activeBossHuntId;

  const baseDefinition = proto.getCampaignDefinition;
  proto.getCampaignDefinition = function getActThreeDefinition(...args) {
    const id = args.length ? args[0] : this.activeCampaignId;
    return id === ID ? CAMPAIGN : baseDefinition.apply(this, args);
  };

  // --- Vagues -------------------------------------------------------------

  const baseConfigureWave = proto.configureWave;
  proto.configureWave = function configureActThreeWave(number, options = {}) {
    const first = inAct(this) && !options.towerMode ? FIRST_WAVE : 1;
    return baseConfigureWave.call(this, Math.max(first, number), options);
  };

  const baseQueue = proto.buildWaveSpawnQueue;
  proto.buildWaveSpawnQueue = function buildActThreeQueue(waveNumber = this.wave) {
    const definition = inAct(this) ? waveByNumber.get(Number(waveNumber)) : null;
    if (!definition) return baseQueue.call(this, waveNumber);
    this.activeWaveDefinition = definition;
    const routeCount = Math.max(1, this.spawnRoutes.length);
    const queue = definition.groups.flatMap(group => (
      Array.from({ length: this.getAdjustedWaveGroupCount(group) }, (_, index) => {
        const routeIndex = group.routePattern[index % group.routePattern.length] % routeCount;
        return {
          type: group.type,
          routeIndex,
          atMs: group.delayMs + (index * group.intervalMs) + (this.spawnRoutes[routeIndex]?.cadenceOffsetMs || 0)
        };
      })
    )).sort((left, right) => left.atMs - right.atMs);
    const lastAtMs = queue[queue.length - 1].atMs;
    if (definition.lieutenant && root.INFERNAL_CITY_MINI_BOSSES) {
      const leader = queue[Math.floor(queue.length / 3)];
      queue.splice(queue.indexOf(leader) + 1, 0, { ...leader, type: definition.lieutenant });
    }
    definition.bosses.forEach((type, index) => queue.push({
      type,
      routeIndex: index === 0 ? 0 : routeCount - 1,
      atMs: lastAtMs + 1400 + (index * SECOND_THRONE_DELAY_MS),
      boss: true
    }));
    return queue;
  };

  // Les troupes s’endurcissent d’une vague à l’autre ; à deux, chaque souveraine n’engage qu’une part de ses forces.
  const baseSpawn = proto.spawnEnemy;
  proto.spawnEnemy = function spawnActThreeEnemy(type, routeIndex, options = {}) {
    const definition = options.countForWave && inAct(this) ? waveByNumber.get(this.wave) : null;
    return baseSpawn.call(this, type, routeIndex, definition
      ? { ...options, hpMultiplier: options.isBoss ? definition.throneHp : definition.troopHp }
      : options);
  };

  const baseWaveDefinition = proto.getProfessionalWaveDefinition;
  proto.getProfessionalWaveDefinition = function getActThreeWaveDefinition(number) {
    return inAct(this) ? waveByNumber.get(Number(number)) || null : baseWaveDefinition.call(this, number);
  };

  const baseDescribe = proto.describeProfessionalWave;
  proto.describeProfessionalWave = function describeActThreeWave(number) {
    if (!inAct(this)) return baseDescribe.call(this, number);
    const target = Math.max(FIRST_WAVE, Number(number) || FIRST_WAVE);
    const definition = waveByNumber.get(target);
    const lieutenant = root.INFERNAL_CITY_MINI_BOSSES?.roster.find(entry => entry.id === definition?.lieutenant);
    const thrones = (definition?.bosses || []).map(id => this.getBossDefinition(id)?.name || id);
    return [
      baseDescribe.call(this, target),
      lieutenant ? `Lieutenant : ${lieutenant.name}` : '',
      thrones.length ? `Double Trône : ${thrones.join(' et ')}` : ''
    ].filter(Boolean).join(' · ');
  };

  // --- Départ, récit et victoire ------------------------------------------

  const baseStart = proto.startNewGame;
  proto.startNewGame = function startActThree(options = {}) {
    const result = baseStart.call(this, options);
    // Une reprise écrase ensuite cette dotation par celle du point de contrôle.
    if (!inAct(this)) return result;
    this.coins = LOADOUT.coins + (this.hasResearch('res_supply_depot') ? 60 : 0);
    this.citadel.maxHp = Math.round(this.citadel.maxHp * LOADOUT.citadelHp);
    this.citadel.hp = this.citadel.maxHp;
    this.waveStartCitadelHp = this.citadel.hp;
    this.level = LOADOUT.level;
    this.nextLevelXp = 100;
    for (let level = 1; level < LOADOUT.level; level++) this.nextLevelXp = Math.round(this.nextLevelXp * 1.3);
    Object.values(this.weapons).forEach(weapon => {
      weapon.level = weapon.id === this.selectedHero.startingWeapon ? LOADOUT.heroWeaponLevel : LOADOUT.otherWeaponLevel;
    });
    this.updateWeaponsHUD();
    this.updateHUD();
    if (!options.preserveCheckpoint) this.saveProgress();
    return result;
  };

  const tell = (engine, scene) => {
    if (engine.hasEnteredAdultExperience) engine.queueCinematic(scene);
  };

  const baseBegin = proto.beginNewCampaign;
  proto.beginNewCampaign = function beginActThree() {
    const select = document.getElementById('campaign-select');
    if (select?.value === ID && !isUnlocked(this)) {
      select.value = 'four_gates';
      this.showFeedback(`Acte III verrouillé · ${LOCK_TEXT}.`, '#f59e0b');
    }
    const result = baseBegin.call(this);
    if (inAct(this)) tell(this, STORY.briefing);
    return result;
  };

  const baseComms = proto.showCommanderComms;
  proto.showCommanderComms = function showActThreeComms(eventKey, customLine = '') {
    const line = !customLine && eventKey === 'wave_start' && inAct(this) ? waveByNumber.get(this.wave)?.story : '';
    return baseComms.call(this, eventKey, line || customLine);
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function completeActThreeWave() {
    const turning = inAct(this) && this.wave === TURNING_WAVE && this.waveActive && !this.waveRewardClaimed;
    const result = baseComplete.call(this);
    if (turning) tell(this, STORY.turning);
    return result;
  };

  const baseVictory = proto.triggerCampaignVictory;
  proto.triggerCampaignVictory = function triggerActThreeVictory() {
    const wasUnlocked = isUnlocked(this);
    const act = inAct(this);
    const result = baseVictory.call(this);
    if (act) {
      const title = document.getElementById('victory-title');
      const description = document.getElementById('victory-description');
      if (title) title.textContent = STORY.endingTitle;
      if (description) description.textContent = STORY.ending;
    } else if (!wasUnlocked && isUnlocked(this)) {
      this.showFeedback('Acte III débloqué · Chute de l’Abîme', '#a855f7');
      this.announce('Nouvelle campagne disponible : Acte III, Chute de l’Abîme.');
    }
    return result;
  };

  // --- Interface ----------------------------------------------------------

  const baseBriefing = proto.syncProgressionBriefing;
  proto.syncProgressionBriefing = function syncActThreeBriefing() {
    const result = baseBriefing.call(this);
    const unlocked = isUnlocked(this);
    const select = document.getElementById('campaign-select');
    const option = select?.querySelector?.(`option[value="${ID}"]`);
    if (option) {
      option.disabled = !unlocked;
      option.textContent = unlocked
        ? `Acte III — Chute de l’Abîme · ${WAVES.length} vagues`
        : `🔒 Acte III — Chute de l’Abîme · ${LOCK_TEXT}`;
      if (select.value === ID && !unlocked) {
        select.value = 'four_gates';
        this.updateCampaignDescription(select.value);
      }
    }
    const summary = document.getElementById('progression-lock-summary');
    if (summary) summary.textContent += unlocked ? ' · Acte III débloqué' : ' · Acte III après les Dix Trônes';
    return result;
  };

  // La barre d’origine suit la première souveraine en vie ; la seconde ligne montre l’autre.
  const baseHud = proto.updateHUD;
  proto.updateHUD = function updateActThreeHud() {
    const result = baseHud.call(this);
    const bar = document.getElementById('boss-hud-bar');
    if (!bar) return result;
    const second = inAct(this) ? this.enemies.filter(enemy => enemy.isBoss && !enemy.dead)[1] : null;
    let row = document.getElementById('boss-hud-second');
    if (!row && second) {
      bar.insertAdjacentHTML('beforeend', '<div id="boss-hud-second" style="margin-top:7px">'
        + '<div class="boss-hud-header"><span class="boss-hud-eyebrow"></span><strong class="boss-hud-name"></strong></div>'
        + '<div class="boss-hud-track"><div class="boss-hud-fill"></div></div></div>');
      row = document.getElementById('boss-hud-second');
    }
    if (!row) return result;
    row.hidden = !second;
    if (second) {
      row.querySelector('.boss-hud-eyebrow').textContent = `PHASE ${['I', 'I', 'II', 'III'][second.bossPhase] || 'III'}`;
      row.querySelector('.boss-hud-name').textContent = second.name;
      row.querySelector('.boss-hud-fill').style.width = `${Math.max(0, Math.min(100, (second.hp / second.maxHp) * 100))}%`;
    }
    return result;
  };

  Object.defineProperty(proto, '__infernalCityActThreeV1', { value: true });
  root.INFERNAL_CITY_ACT_THREE = Object.freeze({ campaign: CAMPAIGN, waves: WAVES, loadout: LOADOUT, story: STORY, isUnlocked });
})(typeof window !== 'undefined' ? window : globalThis);
