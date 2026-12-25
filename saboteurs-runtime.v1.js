// Saboteurs EMP (cinq variantes) et Porteuses de Brèche — GAME_BIBLE §15.3.
(function installSaboteurs(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCitySaboteursV1) return;

  const ART = 'assets/animations/enemy-legions/';
  const TAU = Math.PI * 2;
  const OUTAGE = 3;
  // Discipline Aegis d’Aria : « résistent au premier étourdissement » de la vague.
  const WARDED_OUTAGE = 1.5;
  // Après le redémarrage, la même tourelle ne peut plus être visée pendant ce délai.
  const IMMUNITY = 9;
  // Une unité au sol ne quitte sa route que pour une tourelle proche.
  const SCENT = 240;
  // Champ de brouillage : une tourelle ne verrouille un saboteur qu’à cette distance,
  // sauf réglée sur « Élite / Boss prioritaire » (ou « Volant prioritaire » contre le drone). L’héroïne n’est pas concernée.
  const JAM = 190;
  const GUARD_TYPES = new Set(['barrier', 'mine', 'napalm', 'magnet', 'shrine']);

  // hp : valeur à la vague 1. spawnEnemy ajoute +10 % par vague, la difficulté et les mutateurs.
  // reach : distance de pose ; plant : télégraphe, rompu par un étourdissement et étiré par un ralentissement.
  const roster = [
    {
      id: 'saboteur_breaker', name: 'Coureuse Disjonctrice', faction: 'Essaim Quantique', color: '#22d3ee',
      sprite: 'quantum_lag_runner', size: 62, base: 'runner', pick: 'nearest', reach: 48, plant: 1, sprint: 1.35,
      stats: { hp: 360, speed: 128, damage: 24, reward: 6, radius: 15, armor: 0.05 },
      approach: 'Accélère dès qu’elle a verrouillé la tourelle la plus proche.',
      counterplay: 'Fragile : ralentissez-la ou étourdissez-la pendant le sprint.', short: 'ralentir'
    },
    {
      id: 'saboteur_drone', name: 'Drone Court-Circuit', faction: 'Essaim Quantique', color: '#f0abfc',
      sprite: 'quantum_qubit_drone', size: 56, base: 'flying', pick: 'costliest', reach: 40, plant: 1,
      stats: { hp: 460, speed: 132, damage: 24, reward: 7, radius: 15, armor: 0.05 },
      approach: 'Survole barrières et pièges, droit sur la tourelle la plus coûteuse.',
      counterplay: 'Abattez-le en vol : ciblage « Volant prioritaire » et armes antiaériennes.', short: 'antiaérien'
    },
    {
      id: 'saboteur_thief', name: 'Voleuse d’Éclipse', faction: 'Maison de l’Éclipse', color: '#a78bfa',
      sprite: 'shadow_blinkblade', size: 62, base: 'runner', pick: 'isolated', reach: 46, plant: 1.8, reveal: 150,
      stats: { hp: 480, speed: 104, damage: 28, reward: 7, radius: 16, armor: 0.06 },
      approach: 'Invisible tant qu’aucune défense n’est à 150 pas ; cherche la tourelle isolée.',
      counterplay: 'Groupez vos tourelles : elle se découvre à leur contact et pose lentement.', short: 'regrouper'
    },
    {
      id: 'saboteur_hound', name: 'Molosse Surtension', faction: 'Couvée de la Bioforge', color: '#fb7185',
      sprite: 'bioforge_hound', size: 66, base: 'runner', pick: 'weakest', reach: 175, plant: 1.1, leap: true,
      stats: { hp: 460, speed: 116, damage: 30, reward: 7, radius: 17, armor: 0.1 },
      approach: 'S’arrête à distance, puis bondit sur la tourelle la plus endommagée.',
      counterplay: 'Dressez une barrière sur la ligne du bond : il s’y brise.', short: 'barrière'
    },
    {
      id: 'saboteur_carapace', name: 'Carapace à Impulsion', faction: 'Couvée de la Bioforge', color: '#facc15',
      sprite: 'bioforge_carapace', size: 80, base: 'runner', pick: 'nearest', reach: 54, plant: 1.6, deadman: 120, heavy: true,
      stats: { hp: 1050, speed: 54, damage: 45, reward: 12, radius: 26, armor: 0.3 },
      approach: 'Lente et blindée ; sa charge part aussi à sa mort si une tourelle est dans le cercle.',
      counterplay: 'Abattez-la de loin, avant que son cercle ne touche une tourelle.', short: 'de loin'
    }
  ].map(entry => Object.freeze({ ...entry, stats: Object.freeze(entry.stats) }));

  const CARRIER = Object.freeze({
    id: 'breach_carrier', name: 'Porteuse de Brèche', faction: 'Conclave du Vide', color: '#c084fc',
    sprite: 'void_horizon_oracle', size: 84, base: 'brute', fuse: 8, heavy: true,
    stats: Object.freeze({ hp: 900, speed: 48, damage: 40, reward: 16, radius: 24, armor: 0.12 }),
    approach: 'Ouvre un mini-portail à mi-chemin, 8 s après son entrée sur le terrain.',
    counterplay: 'Tuez-la avant zéro ; un ralentissement freine le décompte, un étourdissement l’arrête.', short: 'moins de 8 s'
  });
  // Le portail est une entité ennemie : ciblable, capturé et restauré avec elles, et la vague attend sa fermeture.
  const PORTAL = Object.freeze({
    id: 'breach_portal', name: 'Mini-portail', color: '#c084fc', cap: 2, life: 10, hp: 300, reward: 5, radius: 26,
    pulses: Object.freeze([1.2, 4.2, 7.2]), units: Object.freeze(['void_phasewalker', 'void_mote', 'void_phasewalker']), hpMultiplier: 1, damageMultiplier: 2.5
  });
  const byId = Object.freeze(Object.fromEntries([...roster, CARRIER].map(entry => [entry.id, entry])));

  // [unité, effectif, moment dans la vague (0 à 1), écart en ms]
  const [BREAKER, DRONE, THIEF, HOUND, CARAPACE] = roster.map(entry => entry.id);
  const BREACH = CARRIER.id;
  const SIEGE = {
    6: [[BREAKER, 2, 0.4, 1600]],
    7: [[DRONE, 2, 0.4, 1800]],
    9: [[THIEF, 2, 0.4, 1800]],
    10: [[HOUND, 2, 0.4, 1800]],
    11: [[CARAPACE, 2, 0.3, 2400]],
    13: [[DRONE, 2, 0.3, 1400], [BREAKER, 2, 0.6, 1400]],
    15: [[HOUND, 2, 0.3, 1400], [THIEF, 2, 0.5, 1400], [CARAPACE, 1, 0.6, 0]]
  };
  const SCHEDULE = Object.freeze({
    four_gates: SIEGE,
    ten_thrones: {
      ...SIEGE,
      16: [[BREACH, 1, 0.35, 0], [BREAKER, 2, 0.6, 1200]],
      17: [[BREACH, 1, 0.35, 0], [DRONE, 3, 0.6, 1200]],
      18: [[BREACH, 1, 0.3, 0], [THIEF, 3, 0.6, 1200]],
      19: [[BREACH, 2, 0.3, 4000], [HOUND, 3, 0.6, 1200]],
      20: [[BREACH, 2, 0.3, 4000], [CARAPACE, 2, 0.5, 1800], [DRONE, 2, 0.7, 1200]]
    },
    abyss_fall: {
      21: [[BREAKER, 6, 0.3, 350], [BREACH, 2, 0.4, 900], [HOUND, 6, 0.65, 350]],
      22: [[CARAPACE, 3, 0.2, 900], [BREACH, 1, 0.4, 0], [HOUND, 6, 0.6, 300]],
      23: [[DRONE, 7, 0.35, 300], [BREACH, 2, 0.4, 1200], [BREAKER, 5, 0.75, 300]],
      24: [[THIEF, 6, 0.35, 350], [BREACH, 1, 0.45, 0], [CARAPACE, 2, 0.6, 900]],
      26: [[BREAKER, 3, 0.5, 800], [BREACH, 1, 0.4, 0]],
      27: [[THIEF, 8, 0.3, 350], [BREACH, 3, 0.4, 1200], [CARAPACE, 5, 0.45, 900], [HOUND, 6, 0.7, 300]],
      28: [[DRONE, 9, 0.3, 300], [BREACH, 3, 0.4, 1200], [BREAKER, 8, 0.65, 250]],
      29: [[HOUND, 3, 0.5, 900]]
    }
  });
  // L’arsenal grandit plus vite que les +10 % de PV par vague. L’Acte III multiplie déjà les PV de ses
  // troupes : ces unités y reçoivent un facteur fixe à la place, pour peser dès la vague 21.
  const toughness = (engine, isCarrier) => {
    if (engine.activeCampaignId === 'abyss_fall' && threatsFor(engine, engine.wave).length) return 2.2;
    return isCarrier ? 1 : 1 + (0.12 * Math.max(0, Math.min(9, engine.wave - 6)));
  };
  // Tour Infinitum : pas de file écrite, la porteuse prend la place d’une unité adaptative.
  const TOWER_FIRST_FLOOR = 12;

  [...roster, CARRIER].forEach(({ id, sprite, size }) => {
    ENEMY_SPRITE_DATA[id] = { src: `${ART}enemies/${sprite}.webp`, row: 0, rows: 1, columns: 4, size, fps: 7, rotate: false };
  });
  const RIFT = Object.freeze({ src: `${ART}effects/void_horizon_rift.webp`, row: 0, rows: 1, columns: 4, size: 118, fps: 5, rotate: false });
  ENEMY_SPRITE_DATA[PORTAL.id] = RIFT;
  // La priorité « Élites et boss » des tourelles les sélectionne.
  [...roster, CARRIER, PORTAL].forEach(({ id }) => {
    if (!SPECIALIST_ENEMY_TYPES.includes(id)) SPECIALIST_ENEMY_TYPES.push(id);
  });

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const inArena = (engine, point) => point.x >= 0 && point.x <= engine.worldWidth && point.y >= 0 && point.y <= engine.worldHeight;
  const acts = enemy => !enemy.dead && !(enemy.convertedTimer > 0);
  // Étourdissement : 0. Ralentissement : la pose et le décompte suivent la même allure que la marche.
  const tempo = enemy => (enemy.stunTimer > 0 ? 0 : (enemy.slowTimer > 0 ? (Number(enemy.slowSpeedMultiplier) || 0.45) : 1));

  // --- Vagues -------------------------------------------------------------

  function threatsFor(engine, number) {
    if (engine.isTowerMode || engine.endlessMode || engine.dailyChallenge || engine.activeBossHuntId
      || engine.reverseAssault || number > engine.getCampaignFinalWave()) return [];
    return SCHEDULE[engine.activeCampaignId]?.[number] || [];
  }

  const towerCarriers = floor => (floor < TOWER_FIRST_FLOOR || floor % 2 || floor % 5 === 0 ? 0 : (floor < 40 ? 1 : 2));

  function describeThreats(engine, number) {
    if (engine.getActiveRunMutators().some(mutator => mutator.modifiers?.hiddenWavePreview === true)) return '';
    const threats = engine.isTowerMode ? [[BREACH, towerCarriers(number)]] : threatsFor(engine, number);
    const text = threats.filter(([, count]) => count > 0)
      .map(([id, count]) => `${count} ${byId[id].name} (${byId[id].short})`).join(', ');
    return text ? `Sabotage : ${text}` : '';
  }

  const baseConfigureWave = proto.configureWave;
  proto.configureWave = function configureSabotagedWave(number, options = {}) {
    const result = baseConfigureWave.call(this, number, options);
    const queue = this.waveSpawnQueue;
    const threats = queue.length ? threatsFor(this, this.wave) : [];
    if (threats.length) {
      const last = queue.reduce((latest, entry) => (entry.boss ? latest : Math.max(latest, entry.atMs)), 0);
      let route = this.wave;
      threats.forEach(([type, count, moment, gapMs]) => {
        for (let index = 0; index < count; index++) {
          queue.push({ type, routeIndex: route++ % Math.max(1, this.spawnRoutes.length), atMs: (last * moment) + (index * gapMs) });
        }
      });
      queue.sort((left, right) => left.atMs - right.atMs);
      this.waveSpawnTarget = queue.length;
      if (this.hasEnteredAdultExperience) {
        threats.forEach(([type]) => this.ensureEnemySprite(type));
        if (threats.some(([type]) => type === BREACH)) this.ensureEnemySprite(PORTAL.id);
      }
    }
    // La Tour enchaîne ses étages sans phase de préparation : son annonce se fait ici.
    const preview = this.isTowerMode && document.getElementById('mission-next-wave-txt');
    const text = preview && describeThreats(this, this.wave);
    if (text) preview.textContent += ` · ${text}`;
    return result;
  };

  const baseDescribe = proto.describeProfessionalWave;
  if (typeof baseDescribe === 'function') proto.describeProfessionalWave = function describeSabotagedWave(number) {
    return [baseDescribe.call(this, number), describeThreats(this, Number(number))].filter(Boolean).join(' · ');
  };

  const baseSpawnMutant = proto.spawnMutant;
  proto.spawnMutant = function spawnTowerCarrier(spec = null) {
    const total = this.isTowerMode && !spec && !this.waveSpawnQueue.length ? towerCarriers(this.wave) : 0;
    const turn = [0.35, 0.6].slice(0, total).findIndex(moment => Math.floor(this.waveSpawnTarget * moment) === this.enemiesSpawnedThisWave);
    if (turn < 0) return baseSpawnMutant.call(this, spec);
    return baseSpawnMutant.call(this, { type: BREACH, routeIndex: this.nextSpawnGateIndex % Math.max(1, this.spawnRoutes.length) });
  };

  const baseCanTarget = proto.canDefenseTargetEnemy;
  proto.canDefenseTargetEnemy = function canTargetThroughJamming(defense, enemy) {
    if (enemy?.saboteur && Number.isFinite(defense?.x) && distance(defense, enemy) > JAM && defense.targetPolicy !== 'elite'
      && !(defense.targetPolicy === 'flying' && this.isEnemyFlying(enemy))) return false;
    return baseCanTarget.call(this, defense, enemy);
  };

  // --- Apparition ---------------------------------------------------------

  const baseFlying = proto.isEnemyFlying;
  proto.isEnemyFlying = function isSaboteurFlying(enemy) {
    return byId[enemy?.type]?.base === 'flying' || baseFlying.call(this, enemy);
  };

  const baseSpawnEnemy = proto.spawnEnemy;
  proto.spawnEnemy = function spawnSaboteur(type, routeIndex, options = {}) {
    const definition = byId[type];
    if (!definition) return baseSpawnEnemy.call(this, type, routeIndex, options);
    const factor = toughness(this, definition === CARRIER);
    const enemy = baseSpawnEnemy.call(this, definition.base, routeIndex, { ...options, hpMultiplier: factor });
    if (!enemy) return enemy;
    const base = EXPANSION.enemyDefinitions[definition.base].stats;
    const { stats } = definition;
    enemy.maxHp *= stats.hp / base.hp;
    enemy.hp = enemy.maxHp;
    enemy.speed *= stats.speed / base.speed;
    enemy.baseSpeed *= stats.speed / base.speed;
    enemy.damage *= stats.damage / base.damage;
    Object.assign(enemy, {
      type, name: definition.name, color: definition.color, radius: stats.radius, authoredReward: stats.reward,
      legionArmor: stats.armor
    });
    if (definition.heavy && !enemy.traits.includes('heavy')) enemy.traits.push('heavy');
    if (definition === CARRIER) enemy.breach = { fuse: CARRIER.fuse, anchor: null, opened: false, held: false, troopHp: factor };
    else enemy.saboteur = { target: null, plant: 0 };
    if (this.hasEnteredAdultExperience) {
      this.ensureEnemySprite(type);
      if (definition === CARRIER) this.ensureEnemySprite(PORTAL.id);
    }
    // Registre déjà remis à zéro par partie, suspendu et restauré par le moteur.
    if (!this.seenBossIntroIds.has(type)) {
      this.seenBossIntroIds.add(type);
      this.showTacticalBanner(definition === CARRIER ? 'BRÈCHE IMMINENTE' : 'SABOTEUR EMP', definition.name.toUpperCase(), definition.counterplay, 'danger', 4200);
      this.announce(`${definition.name} repérée. ${definition.approach} ${definition.counterplay}`);
    }
    return enemy;
  };

  // --- Sabotage -----------------------------------------------------------

  const canBeSabotaged = tower => tower.hp > 0 && !GUARD_TYPES.has(tower.type)
    && !(tower.disabledTimer > 0) && !(tower.sabotageImmuneTimer > 0) && !(tower.mindControlledTimer > 0);

  function pickTarget(engine, enemy) {
    const definition = byId[enemy.type];
    const flies = definition.base === 'flying';
    const candidates = engine.placedTowers.filter(tower => canBeSabotaged(tower)
      && (flies || distance(tower, enemy) <= SCENT)
      // Une seule tourelle par saboteur, et jamais à travers la Citadelle.
      && !engine.enemies.some(other => other !== enemy && !other.dead && other.saboteur?.target === tower)
      && engine.distToSegment(engine.citadel, enemy, tower) > engine.citadel.radius + enemy.radius);
    const neighbours = tower => engine.placedTowers.filter(other => other !== tower && distance(other, tower) <= 130).length;
    const score = {
      nearest: () => 0,
      costliest: tower => -(Number(tower.investedCost) || 0),
      isolated: neighbours,
      weakest: tower => tower.hp / Math.max(1, tower.maxHp)
    }[definition.pick];
    return candidates.map(tower => ({ tower, score: score(tower), reach: distance(tower, enemy) }))
      .sort((left, right) => (left.score - right.score) || (left.reach - right.reach))[0]?.tower || null;
  }

  function sabotage(engine, tower, enemy) {
    if (tower.ultimateInvulnerableTimer > 0) {
      engine.addFloatingText('AEGIS', tower.x, tower.y - 30, '#67e8f9');
      return;
    }
    const warded = (Number(tower.stunIgnoresRemaining) || 0) > 0;
    if (warded) tower.stunIgnoresRemaining--;
    const seconds = warded ? WARDED_OUTAGE : OUTAGE;
    tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, seconds);
    tower.sabotageTimer = seconds;
    tower.sabotageImmuneTimer = seconds + IMMUNITY;
    // « RELANCER » est déjà affiché au-dessus de la tourelle.
    if (warded) engine.addFloatingText('AEGIS · PANNE RÉDUITE', tower.x, tower.y + 58, '#67e8f9');
    audio.playShieldImpact?.();
    if (!engine.prefersReducedMotion && engine.particles.length < 220) {
      engine.particles.push({ type: 'gravity_ring', x: tower.x, y: tower.y, radius: 12, maxRadius: 74, life: 0.45, maxLife: 0.45, color: enemy.color });
    }
    // Une annonce au plus toutes les huit secondes : le terrain porte déjà le détail.
    if (!(Math.abs(engine.runElapsedSeconds - engine.sabotageAnnouncedAt) < 8)) {
      engine.sabotageAnnouncedAt = engine.runElapsedSeconds;
      engine.announce(`${tower.name} sabotée ${seconds.toLocaleString('fr-FR')} secondes. Touchez-la, ou validez dessus, pour la relancer.`);
    }
  }

  proto.reactivateDefense = function reactivateDefense(tower) {
    if (!(tower?.sabotageTimer > 0)) return false;
    // Un glas ou un sommeil plus long que la panne reste en place.
    if (tower.disabledTimer <= tower.sabotageTimer + 0.05) tower.disabledTimer = 0;
    tower.sabotageTimer = 0;
    this.addFloatingText('RELANCÉE', tower.x, tower.y - 30, '#34d399');
    this.announce(`${tower.name} relancée.`);
    audio.playTowerPlace?.();
    return true;
  };

  // Clic, toucher, Entrée et manette passent tous par ce panneau.
  const baseManage = proto.openDefenseManagementModal;
  proto.openDefenseManagementModal = function reactivateBeforeManaging(tower) {
    return !this.isPaused && this.reactivateDefense(tower) ? undefined : baseManage.call(this, tower);
  };

  const baseTowers = proto.updatePlacedTowers;
  proto.updatePlacedTowers = function updateSabotagedTowers(dt) {
    this.placedTowers.forEach(tower => {
      if (tower.sabotageTimer > 0) tower.sabotageTimer = Math.max(0, tower.sabotageTimer - dt);
      if (tower.sabotageImmuneTimer > 0) tower.sabotageImmuneTimer = Math.max(0, tower.sabotageImmuneTimer - dt);
    });
    const result = baseTowers.call(this, dt);
    // Le Noyau d’Égide raccourcit la panne : l’affichage et la relance suivent.
    this.placedTowers.forEach(tower => {
      if (tower.sabotageTimer > 0) tower.sabotageTimer = Math.min(tower.sabotageTimer, tower.disabledTimer);
    });
    return result;
  };

  function dismiss(engine, enemy) {
    enemy.dead = true;
    const index = engine.enemies.indexOf(enemy);
    if (index >= 0) engine.enemies.splice(index, 1);
  }

  // Une barrière sur la ligne du bond brise l’élan.
  const leapBlocker = (engine, enemy, target) => engine.placedTowers.find(tower => tower.type === 'barrier' && tower.hp > 0
    && engine.distToSegment(tower, enemy, target) <= tower.radius + 26);

  // Retourne le facteur de vitesse du pas en cours.
  function updateSaboteur(engine, enemy, dt) {
    const definition = byId[enemy.type];
    const state = enemy.saboteur;
    if (!acts(enemy) || !inArena(engine, enemy)) { state.target = null; state.plant = 0; return 1; }
    if (definition.reveal) {
      const seen = distance(enemy, engine.citadel) <= engine.citadel.radius + definition.reveal
        || engine.placedTowers.some(tower => distance(tower, enemy) <= definition.reveal);
      enemy.stealthTimer = seen ? 0 : 0.4;
    }
    if (!engine.placedTowers.includes(state.target) || !canBeSabotaged(state.target)) {
      state.target = pickTarget(engine, enemy);
      state.plant = 0;
    }
    const { target } = state;
    if (!target) return 1;
    if (enemy.stunTimer > 0) {
      if (state.plant > 0) engine.addFloatingText('POSE ROMPUE', enemy.x, enemy.y - 34, '#fef08a');
      state.plant = 0;
      return 1;
    }
    if (distance(enemy, target) > definition.reach + (state.plant > 0 ? 24 : 0)) {
      state.plant = 0;
      return definition.sprint || 1;
    }
    enemy.attackAnimationTimer = 0.3;
    state.plant += dt * tempo(enemy);
    if (state.plant < definition.plant) return 0;
    const blocker = definition.leap && leapBlocker(engine, enemy, target);
    if (blocker) {
      Object.assign(enemy, { x: blocker.x + ((enemy.x - blocker.x) * 0.35), y: blocker.y + ((enemy.y - blocker.y) * 0.35) });
      state.plant = 0;
      if (!(blocker.ultimateInvulnerableTimer > 0)) blocker.hp = Math.max(1, blocker.hp - enemy.damage);
      engine.addFloatingText('BOND BRISÉ', enemy.x, enemy.y - 34, '#67e8f9');
      enemy.stunTimer = Math.max(Number(enemy.stunTimer) || 0, 2.5);
      engine.damageEnemy(enemy, enemy.maxHp * 0.5);
      return 0;
    }
    sabotage(engine, target, enemy);
    dismiss(engine, enemy);
    return 0;
  }

  // --- Brèche -------------------------------------------------------------

  // Milieu du trajet restant entre l’entrée sur le terrain et le rempart.
  function halfwayPoint(engine, enemy) {
    const points = [{ x: enemy.x, y: enemy.y }, ...enemy.routePolyline.slice(enemy.waypointIndex)];
    const lengths = points.slice(1).map((point, index) => distance(point, points[index]));
    let left = Math.max(0, lengths.reduce((sum, length) => sum + length, 0) - engine.citadel.radius) / 2;
    for (let index = 0; index < lengths.length; index++) {
      if (left <= lengths[index]) {
        const ratio = left / Math.max(1, lengths[index]);
        const from = points[index];
        const to = points[index + 1];
        return { x: from.x + ((to.x - from.x) * ratio), y: from.y + ((to.y - from.y) * ratio), waypointIndex: enemy.waypointIndex + index };
      }
      left -= lengths[index];
    }
    return { x: enemy.x, y: enemy.y, waypointIndex: enemy.waypointIndex };
  }

  function openPortal(engine, enemy) {
    const { anchor, troopHp } = enemy.breach;
    const portal = baseSpawnEnemy.call(engine, 'swarmer', enemy.routeIndex, {
      x: anchor.x, y: anchor.y, waypointIndex: anchor.waypointIndex, countForWave: false, hpMultiplier: troopHp
    });
    portal.maxHp *= PORTAL.hp / EXPANSION.enemyDefinitions.swarmer.stats.hp;
    portal.hp = portal.maxHp;
    Object.assign(portal, {
      type: PORTAL.id, name: PORTAL.name, color: PORTAL.color, radius: PORTAL.radius, authoredReward: PORTAL.reward,
      speed: 0, baseSpeed: 0, damage: 0, stunTimer: Infinity, ccImmunityTimer: Infinity,
      portal: { age: 0, pulse: 0, anchor, troopHp }
    });
    engine.showFeedback(`Brèche ouverte · détruisez le portail`, PORTAL.color);
    audio.playBossAttack?.();
    return portal;
  }

  function updateCarrier(engine, enemy, dt) {
    const state = enemy.breach;
    if (state.opened || !acts(enemy) || !inArena(engine, enemy)) return 1;
    state.anchor ||= halfwayPoint(engine, enemy);
    state.fuse = Math.max(0, state.fuse - (dt * tempo(enemy)));
    if (distance(enemy, state.anchor) <= 14) state.held = true;
    // Au plafond, la brèche attend qu’un portail se referme.
    if (state.fuse <= 0 && enemy.stunTimer <= 0 && engine.enemies.filter(other => other.portal && !other.dead).length < PORTAL.cap) {
      state.opened = true;
      openPortal(engine, enemy);
      return 1;
    }
    if (!state.held) return 1;
    enemy.attackAnimationTimer = 0.3;
    return 0;
  }

  function updatePortal(engine, portal, dt) {
    const state = portal.portal;
    state.age += dt;
    // Ni marche, ni contact, ni déplacement : la boucle du moteur saute les unités étourdies.
    Object.assign(portal, { x: state.anchor.x, y: state.anchor.y, stunTimer: Infinity, ccImmunityTimer: Infinity });
    if (state.pulse < PORTAL.pulses.length && state.age >= PORTAL.pulses[state.pulse]) {
      state.pulse++;
      if (acts(portal)) PORTAL.units.forEach((type, index) => {
        const unit = engine.spawnEnemy(type, portal.routeIndex, {
          x: portal.x + ((index - 1) * 20), y: portal.y + ((index % 2) * 14), waypointIndex: state.anchor.waypointIndex,
          hpMultiplier: PORTAL.hpMultiplier * state.troopHp, countForWave: false
        });
        unit.damage *= PORTAL.damageMultiplier;
        // Laisser une brèche ouverte ne doit pas rapporter.
        unit.authoredReward = 1;
      });
    }
    if (state.age < PORTAL.life) return;
    engine.addFloatingText('BRÈCHE REFERMÉE', portal.x, portal.y - 40, '#94a3b8');
    dismiss(engine, portal);
  }

  const baseUpdateEnemies = proto.updateEnemies;
  proto.updateEnemies = function updateSaboteurs(dt) {
    const special = this.freezeTimer > 0 ? [] : this.enemies.filter(enemy => (enemy.saboteur || enemy.breach || enemy.portal) && !enemy.dead);
    if (!special.length) return baseUpdateEnemies.call(this, dt);
    // La vitesse n’est modifiée que pour ce pas, comme pour les lieutenants.
    const restore = [];
    special.forEach(enemy => {
      if (enemy.portal) { updatePortal(this, enemy, dt); return; }
      const factor = enemy.saboteur ? updateSaboteur(this, enemy, dt) : updateCarrier(this, enemy, dt);
      if (factor === 1 || enemy.dead) return;
      const { speed } = enemy;
      enemy.speed *= factor;
      restore.push(() => { enemy.speed = speed; });
    });
    try { return baseUpdateEnemies.call(this, dt); } finally { restore.forEach(undo => undo()); }
  };

  const baseRouteTarget = proto.getEnemyRouteTarget;
  proto.getEnemyRouteTarget = function getSaboteurTarget(enemy) {
    const target = enemy?.saboteur?.target;
    return target ? { x: target.x, y: target.y } : baseRouteTarget.call(this, enemy);
  };
  const baseAdvance = proto.advanceEnemyWaypoint;
  proto.advanceEnemyWaypoint = function advanceUnlessDiverted(enemy, threshold) {
    return enemy?.saboteur?.target ? false : baseAdvance.call(this, enemy, threshold);
  };

  const baseKillEnemy = proto.killEnemy;
  proto.killEnemy = function killSaboteur(enemy) {
    const falls = Boolean(enemy && !enemy.dead && (enemy.saboteur || enemy.breach || enemy.portal));
    const result = baseKillEnemy.call(this, enemy);
    if (!falls || !enemy.dead) return result;
    const { deadman } = byId[enemy.type] || {};
    if (deadman && !(enemy.convertedTimer > 0)) {
      const victim = this.placedTowers.filter(tower => canBeSabotaged(tower) && distance(tower, enemy) <= deadman)
        .sort((left, right) => distance(left, enemy) - distance(right, enemy))[0];
      if (victim) sabotage(this, victim, enemy);
    } else if (enemy.saboteur?.plant > 0) this.addFloatingText('SABOTAGE DÉJOUÉ', enemy.x, enemy.y - 34, '#34d399');
    if (enemy.portal) this.showFeedback('Portail détruit', '#34d399');
    if (enemy.breach?.anchor && !enemy.breach.opened) this.showFeedback('Brèche évitée', '#34d399');
    return result;
  };

  // --- Rendu --------------------------------------------------------------

  function ring(ctx, x, y, radius, width, dash = [], from = 0, to = TAU) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.arc(x, y, radius, from, to);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function label(engine, text, x, y, color) {
    const { ctx } = engine;
    const size = engine.getReadableWorldSize(12, 11);
    ctx.font = `bold ${size}px Rajdhani, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = size / 3.5;
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function drawSaboteurGround(engine, enemy) {
    const { ctx } = engine;
    const definition = byId[enemy.type];
    const { target, plant } = enemy.saboteur;
    const size = engine.getUnitVisualSize(definition.size, 14);
    const unit = engine.getReadableWorldSize(1, 1);
    ctx.save();
    ctx.strokeStyle = enemy.color;
    ctx.fillStyle = enemy.color;
    // Losange : aucune autre unité ne le porte, même en vision des couleurs réduite.
    const half = size * 0.62;
    ctx.globalAlpha = 0.95;
    ctx.lineWidth = 2.4 * unit;
    ctx.beginPath();
    ctx.moveTo(enemy.x, enemy.y - half);
    ctx.lineTo(enemy.x + half, enemy.y);
    ctx.lineTo(enemy.x, enemy.y + half);
    ctx.lineTo(enemy.x - half, enemy.y);
    ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 0.16;
    ctx.fill();
    if (definition.deadman) {
      ctx.globalAlpha = 0.08;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, definition.deadman, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.75;
      ring(ctx, enemy.x, enemy.y, definition.deadman, 2 * unit, [4, 9]);
    }
    if (target) {
      ctx.globalAlpha = plant > 0 ? 0.95 : 0.6;
      ctx.lineWidth = (plant > 0 ? 3 : 2) * unit;
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = engine.prefersReducedMotion ? 0 : -engine.animationClock * 46;
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(target.x, target.y);
      ctx.stroke();
      ctx.setLineDash([]);
      // Réticule de la tourelle visée ; l’arc plein mesure la pose.
      const radius = Math.max(target.radius + 12, 22 * unit);
      ctx.globalAlpha = 0.95;
      for (let corner = 0; corner < 4; corner++) {
        const middle = (Math.PI / 4) + (corner * Math.PI / 2);
        ring(ctx, target.x, target.y, radius, 3 * unit, [], middle - 0.36, middle + 0.36);
      }
      if (plant > 0) {
        ring(ctx, target.x, target.y, radius + (5 * unit), 4 * unit, [], -Math.PI / 2, (-Math.PI / 2) + (TAU * Math.min(1, plant / definition.plant)));
        label(engine, `SABOTAGE ${Math.max(0, definition.plant - plant).toFixed(1)} s`, target.x, target.y - radius - (12 * unit), enemy.color);
      }
    }
    ctx.restore();
  }

  function drawRift(engine, x, y, size, frame, alpha) {
    engine.drawAtlasFrame(engine.enemySpriteImages[PORTAL.id], RIFT, frame, x, y, size, { alpha, shadowColor: PORTAL.color, shadowBlur: 14 });
  }

  function drawBreachAnchor(engine, enemy) {
    const { ctx } = engine;
    const { anchor, fuse, opened } = enemy.breach;
    const unit = engine.getReadableWorldSize(1, 1);
    const size = engine.getUnitVisualSize(CARRIER.size, 18);
    ctx.save();
    ctx.strokeStyle = enemy.color;
    ctx.globalAlpha = 0.9;
    ring(ctx, enemy.x, enemy.y, size * 0.6, 2.5 * unit, [size * 0.2, size * 0.114]);
    if (anchor && !opened) {
      const progress = 1 - (fuse / CARRIER.fuse);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 2 * unit;
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(anchor.x, anchor.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.35;
      ring(ctx, anchor.x, anchor.y, 34, 2.5 * unit);
      ctx.globalAlpha = 1;
      ring(ctx, anchor.x, anchor.y, 34, 4 * unit, [], -Math.PI / 2, (-Math.PI / 2) + (TAU * progress));
      drawRift(engine, anchor.x, anchor.y, RIFT.size * 0.6, 0, 0.5 + (progress * 0.5));
      label(engine, `BRÈCHE ${fuse.toFixed(1)} s`, anchor.x, anchor.y + 34 + (13 * unit), fuse <= 3 ? '#fecaca' : '#e9d5ff');
    }
    ctx.restore();
  }

  function drawPortal(engine, portal) {
    const { ctx } = engine;
    const { age, pulse } = portal.portal;
    const unit = engine.getReadableWorldSize(1, 1);
    const left = Math.max(0, PORTAL.life - age);
    const size = engine.getReadableWorldSize(RIFT.size, 46);
    const spawning = pulse > 0 && age - PORTAL.pulses[pulse - 1] < 0.4;
    ctx.save();
    ctx.strokeStyle = PORTAL.color;
    ctx.globalAlpha = 0.9;
    ring(ctx, portal.x, portal.y, size * 0.52, 3 * unit, [], -Math.PI / 2, (-Math.PI / 2) + (TAU * (left / PORTAL.life)));
    drawRift(engine, portal.x, portal.y, size, age < 0.3 ? 0 : (left < 0.5 ? 3 : (spawning ? 2 : 1)), 1);
    ctx.globalAlpha = 1;
    const width = 56 * unit;
    const top = portal.y + (size * 0.52) + (5 * unit);
    ctx.fillStyle = 'rgba(2, 6, 15, 0.9)';
    ctx.fillRect(portal.x - (width / 2) - unit, top - unit, width + (2 * unit), 7 * unit);
    ctx.fillStyle = portal.hitFlashTimer > 0 ? '#ffffff' : PORTAL.color;
    ctx.fillRect(portal.x - (width / 2), top, width * Math.max(0, portal.hp / portal.maxHp), 5 * unit);
    label(engine, `PORTAIL ${Math.ceil(left)} s`, portal.x, top + (15 * unit), '#e9d5ff');
    ctx.restore();
  }

  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawSaboteur(enemy) {
    if (enemy.portal) return drawPortal(this, enemy);
    if (enemy.saboteur) drawSaboteurGround(this, enemy);
    else if (enemy.breach) drawBreachAnchor(this, enemy);
    return baseDrawEnemy.call(this, enemy);
  };

  const baseDrawTower = proto.drawTower;
  proto.drawTower = function drawSabotagedTower(tower, options = {}) {
    const result = baseDrawTower.call(this, tower, options);
    if (options.suppressLevel) return result;
    const { ctx } = this;
    const unit = this.getReadableWorldSize(1, 1);
    const radius = Math.max(tower.radius + 8, 19 * unit);
    if (tower.sabotageTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 15, 0.55)';
      ctx.beginPath();
      ctx.arc(tower.x, tower.y, radius, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#f87171';
      ring(ctx, tower.x, tower.y, radius, 3 * unit, [], -Math.PI / 2, (-Math.PI / 2) + (TAU * Math.min(1, tower.sabotageTimer / OUTAGE)));
      // Éclair barré : la panne se lit sans couleur.
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 3 * unit;
      ctx.beginPath();
      [[3, -11], [-5, 1], [4, 1], [-3, 12]].forEach(([x, y], index) => (index
        ? ctx.lineTo(tower.x + (x * unit), tower.y + (y * unit)) : ctx.moveTo(tower.x + (x * unit), tower.y + (y * unit))));
      ctx.stroke();
      label(this, `RELANCER · ${tower.sabotageTimer.toFixed(1)} s`, tower.x, tower.y - radius - (10 * unit), '#fef08a');
      ctx.restore();
    } else if (tower.sabotageImmuneTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#34d399';
      ctx.globalAlpha = 0.7;
      ring(ctx, tower.x, tower.y, radius, 2 * unit, [2, 6], -Math.PI / 2, (-Math.PI / 2) + (TAU * (tower.sabotageImmuneTimer / IMMUNITY)));
      ctx.restore();
    }
    return result;
  };

  // --- Codex --------------------------------------------------------------

  const baseCodex = proto.openAntagonistCodex;
  proto.openAntagonistCodex = function openSaboteurCodex() {
    const result = baseCodex.call(this);
    const grid = document.getElementById('antagonist-codex-grid');
    if (!grid || grid.querySelector('[data-saboteurs]')) return result;
    const card = document.createElement('article');
    card.className = 'antagonist-card legion-codex-card';
    card.dataset.saboteurs = 'true';
    const body = document.createElement('div');
    body.className = 'antagonist-card-body';
    const title = document.createElement('h3');
    title.textContent = 'Saboteurs EMP et brèches';
    const rule = document.createElement('p');
    rule.className = 'antagonist-signature';
    rule.textContent = `Chaque saboteur éteint une tourelle ${OUTAGE} s. Touchez-la pour la relancer ; elle reste ensuite protégée ${IMMUNITY} s. Leur brouillage les cache aux tourelles éloignées, sauf en ciblage « Élite / Boss prioritaire » (ou « Volant prioritaire » contre le drone).`;
    const list = document.createElement('ol');
    list.className = 'antagonist-phases';
    [...roster, CARRIER].forEach(entry => {
      const item = document.createElement('li');
      item.textContent = `${entry.name} · ${entry.faction} — ${entry.approach} Contre : ${entry.counterplay}`;
      list.appendChild(item);
    });
    body.append(title, rule, list);
    card.append(body);
    grid.appendChild(card);
    return result;
  };

  Object.defineProperty(proto, '__infernalCitySaboteursV1', { value: true });
  root.INFERNAL_CITY_SABOTEURS = Object.freeze({
    roster: Object.freeze(roster), carrier: CARRIER, portal: PORTAL, schedule: SCHEDULE, towerCarriers,
    rules: Object.freeze({ outage: OUTAGE, wardedOutage: WARDED_OUTAGE, immunity: IMMUNITY })
  });
})(typeof window !== 'undefined' ? window : globalThis);
