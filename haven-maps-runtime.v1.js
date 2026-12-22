// Mécaniques signature des quatre théâtres d’Haven (GAME_BIBLE §15.4).
(function installHavenMaps(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityHavenMapsV1) return;

  const TAU = Math.PI * 2;
  const CENTER = Object.freeze({ x: 600, y: 400 });
  const CYAN = '#67e8f9';
  const AMBER = '#fbbf24';
  const RED = '#fb7185';
  const GREEN = '#6ee7b7';

  const RULES = Object.freeze({
    haven_outer_port: {
      title: 'PONTS DU PORT',
      short: 'Pont intact : +4 🪙 par vague. Pont rompu : gué lent, +40 % dégâts. Touchez un pont pour agir.',
      text: 'Quatre ponts portent les voies. Intact, un pont rapporte 4 Bio-Coins en fin de vague mais s’use sous les pas. Rompu, il force les troupes au sol à passer à gué : quatre fois plus lentes, elles subissent 40 % de dégâts de plus. Touchez un pont deux fois pour le saboter, une fois pour le réparer (20 Bio-Coins).'
    },
    haven_sunken_cathedral: {
      title: 'PILIERS DE LA NEF',
      short: 'Les piliers masquent les tirs directs. Mortier, missiles, Tesla et flammes les ignorent.',
      text: 'Huit piliers coupent la vue des tirs directs : Minigun, Railgun, Cryo, Laser, Siphon et Lance-Lames. Mortier, missiles, Tesla, flammes et armes de zone les ignorent. L’ombre des piliers s’affiche avant l’achat.'
    },
    haven_abyssal_reactor: {
      title: 'ANNEAUX EN SURCHAUFFE',
      short: 'Tour dans une zone orange : +25 % dégâts, −15 % portée. Les anneaux pivotent toutes les 8 s.',
      text: 'Deux anneaux contrarotatifs portent des zones de surchauffe : une tour à l’intérieur gagne 25 % de dégâts et perd 15 % de portée. Ils pivotent d’un cran toutes les 8 secondes d’assaut ; la position suivante s’affiche 3 secondes avant.'
    },
    haven_inner_citadel: {
      title: 'TROIS REMPARTS',
      short: 'Même niveau que l’ennemi : +30 % dégâts. Ennemi hors les murs : −10 %. Chaque mur ralentit le sol.',
      text: 'Trois remparts entourent le cœur. Une tour frappe 30 % plus fort un ennemi au même niveau qu’elle et 10 % moins fort un ennemi encore hors les murs. Les troupes au sol ralentissent à chaque rempart franchi.'
    }
  });

  // --- Géométrie ----------------------------------------------------------

  const BRIDGE = Object.freeze({
    hp: 100, halfLength: 45, halfWidth: 38, repairCost: 20, supply: 4, wade: 0.25, exposed: 1.4, stun: 1.2,
    wear: { light: 6, heavy: 25, boss: 100 }
  });
  // `angle` is the road axis: every span sits on its cardinal route, clear of the Citadel.
  const BRIDGES = Object.freeze([
    { side: 'north', name: 'nord', x: 600, y: 160, angle: Math.PI / 2 },
    { side: 'east', name: 'est', x: 930, y: 400, angle: 0 },
    { side: 'south', name: 'sud', x: 600, y: 640, angle: Math.PI / 2 },
    { side: 'west', name: 'ouest', x: 270, y: 400, angle: 0 }
  ]);

  const PILLAR_RADIUS = 22;
  const PILLARS = Object.freeze([
    [518, 172], [700, 160], [500, 640], [682, 628],
    [330, 318], [270, 482], [870, 482], [930, 318]
  ].map(([x, y]) => Object.freeze({ x, y })));
  const DIRECT_FIRE = new Set(['bullet', 'saw', 'rail', 'cryo', 'drone', 'siphon']);

  const REACTOR = Object.freeze({
    period: 8, warning: 3, step: Math.PI / 6, arc: Math.PI / 3, zones: 3, damage: 1.25, range: 0.85,
    rings: [{ from: 176, to: 258, turn: 1, phase: 0 }, { from: 264, to: 372, turn: -1, phase: Math.PI / 3 }]
  });

  const RAMPARTS = Object.freeze({ radii: [365, 295, 225], thickness: 18, climb: 0.35, melee: 1.3, outside: 0.9 });

  // --- État ---------------------------------------------------------------

  const num = (value, min, max, fallback) => (
    Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback
  );

  // Also the sanitizer: anything unreadable or from another map restarts fresh.
  function cleanState(saved, layoutId) {
    if (!RULES[layoutId]) return null;
    const source = saved && saved.layoutId === layoutId ? saved : {};
    const state = { layoutId, briefed: source.briefed === true };
    if (layoutId === 'haven_outer_port') {
      state.bridges = Object.fromEntries(BRIDGES.map(({ side }) => [
        side, num(source.bridges?.[side], 0, BRIDGE.hp, BRIDGE.hp)
      ]));
    }
    if (layoutId === 'haven_abyssal_reactor') state.clock = num(source.clock, 0, 1e6, 0);
    return state;
  }

  // Null everywhere the mechanics must stay silent: other maps and sieges,
  // whose garrisons were balanced on bare terrain.
  function stateFor(engine, layoutId) {
    const id = engine.worldLayout?.id;
    if (!RULES[id] || (layoutId && id !== layoutId) || engine.reverseAssault) return null;
    if (engine.havenMap?.layoutId !== id) engine.havenMap = cleanState(null, id);
    return engine.havenMap;
  }

  function brief(engine) {
    const state = stateFor(engine);
    if (!state || state.briefed || engine.isTowerMode || engine.activeBossHuntId) return;
    state.briefed = true;
    const rule = RULES[state.layoutId];
    engine.showTacticalBanner(engine.worldLayout.name, rule.title, rule.short, 'amber', 9000);
    engine.announce(`${engine.worldLayout.name}. ${rule.text}`);
  }

  const baseStart = proto.startNewGame;
  proto.startNewGame = function startHavenRun(options) {
    this.havenMap = null;
    this.havenPrompt = null;
    const result = baseStart.call(this, options);
    brief(this);
    return result;
  };

  // The briefing screen shows its own insertion banner after the run starts.
  const baseBegin = proto.beginNewCampaign;
  proto.beginNewCampaign = function beginHavenCampaign() {
    const result = baseBegin.call(this);
    const state = stateFor(this);
    if (state) state.briefed = false;
    brief(this);
    return result;
  };

  const baseLaunch = proto.launchPreparedWave;
  if (typeof baseLaunch === 'function') proto.launchPreparedWave = function launchHavenWave() {
    const opening = this.gameplayPhase === 'preparation' && this.wave === 1;
    const result = baseLaunch.call(this);
    const state = result && opening && stateFor(this);
    if (state) this.showTacticalBanner('VAGUE 01 ENGAGÉE', RULES[state.layoutId].title, RULES[state.layoutId].short, 'amber', 6000);
    return result;
  };

  const baseDescription = proto.updateLayoutDescription;
  proto.updateLayoutDescription = function describeHavenLayout(layoutId) {
    const result = baseDescription.call(this, layoutId);
    const rule = RULES[this.getWorldLayout(layoutId)?.id];
    const node = document.getElementById('layout-description');
    if (rule && node) node.textContent += ` ${rule.text}`;
    return result;
  };

  const clone = state => (state ? JSON.parse(JSON.stringify(state)) : null);

  const baseCapture = proto.captureGameplayState;
  proto.captureGameplayState = function captureHavenState() {
    return { ...baseCapture.call(this), havenMap: clone(this.havenMap) };
  };

  const baseRestore = proto.restoreGameplayState;
  proto.restoreGameplayState = function restoreHavenState(saved) {
    const result = baseRestore.call(this, saved);
    if (result) {
      this.havenMap = cleanState(saved.havenMap, this.worldLayout?.id);
      this.havenPrompt = null;
    }
    return result;
  };

  const baseCheckpoint = proto.createRunCheckpoint;
  proto.createRunCheckpoint = function createHavenCheckpoint() {
    const checkpoint = baseCheckpoint.call(this);
    const state = checkpoint && stateFor(this);
    if (state) checkpoint.havenMap = clone(state);
    return checkpoint;
  };

  const baseSanitize = proto.sanitizeRunCheckpoint;
  proto.sanitizeRunCheckpoint = function sanitizeHavenCheckpoint(checkpoint) {
    const clean = baseSanitize.call(this, checkpoint);
    if (!clean) return clean;
    delete clean.havenMap;
    const state = cleanState(checkpoint.havenMap, clean.selectedLayoutId);
    if (state) clean.havenMap = state;
    return clean;
  };

  const baseRestoreCheckpoint = proto.restoreRunCheckpoint;
  proto.restoreRunCheckpoint = function restoreHavenCheckpoint(checkpoint) {
    const result = baseRestoreCheckpoint.call(this, checkpoint);
    const saved = result && this.activeRunCheckpoint?.havenMap;
    if (saved && stateFor(this)) this.havenMap = { ...cleanState(saved, this.worldLayout.id), briefed: true };
    return result;
  };

  // --- Port : ponts -------------------------------------------------------

  function onSpan(bridge, point, margin = 0) {
    const dx = Math.abs(point.x - bridge.x);
    const dy = Math.abs(point.y - bridge.y);
    const [along, across] = bridge.angle ? [dy, dx] : [dx, dy];
    return along <= BRIDGE.halfLength + margin && across <= BRIDGE.halfWidth + margin;
  }

  const fordAt = (state, point) => BRIDGES.some(bridge => state.bridges[bridge.side] <= 0 && onSpan(bridge, point));

  function breakBridge(engine, state, bridge) {
    state.bridges[bridge.side] = 0;
    engine.enemies.forEach(enemy => {
      if (!enemy.dead && !engine.isEnemyFlying(enemy) && onSpan(bridge, enemy)) engine.applyEnemyStun(enemy, BRIDGE.stun);
    });
    engine.addFloatingText('PONT ROMPU', bridge.x, bridge.y - 46, RED);
    engine.announce(`Pont ${bridge.name} rompu : les troupes au sol passent à gué, lentes et exposées. Réparation : ${BRIDGE.repairCost} Bio-Coins.`);
    audio.playExplosion?.();
  }

  function useBridge(engine, state, bridge) {
    if (state.bridges[bridge.side] > 0) {
      if (engine.havenPrompt !== bridge.side) {
        engine.havenPrompt = bridge.side;
        engine.announce(`Pont ${bridge.name} intact. Validez de nouveau pour le saboter : vous perdrez ${BRIDGE.supply} Bio-Coins par vague.`);
        return;
      }
      engine.havenPrompt = null;
      breakBridge(engine, state, bridge);
      return;
    }
    if (engine.coins < BRIDGE.repairCost) {
      engine.showFeedback(`Bio-Coins insuffisants : ${BRIDGE.repairCost} requis.`, '#ef4444');
      return;
    }
    engine.coins -= BRIDGE.repairCost;
    state.bridges[bridge.side] = BRIDGE.hp;
    engine.addFloatingText('PONT RÉPARÉ', bridge.x, bridge.y - 46, GREEN);
    engine.announce(`Pont ${bridge.name} réparé. ${engine.coins} Bio-Coins restants.`);
    audio.playTowerPlace?.();
    engine.updateHUD();
  }

  // --- Cathédrale : ligne de vue ------------------------------------------

  function pillarBetween(engine, from, to) {
    return PILLARS.some(pillar => engine.distToSegment(pillar, from, to) < PILLAR_RADIUS);
  }

  // Road samples inside the range, with the ones a pillar hides.
  function roadView(engine, x, y, range) {
    const samples = [];
    engine.spawnRoutes.forEach(({ polyline }) => polyline.slice(1).forEach((to, index) => {
      const from = polyline[index];
      const length = Math.hypot(to.x - from.x, to.y - from.y);
      for (let travelled = 0; travelled < length; travelled += 12) {
        const point = {
          x: from.x + (((to.x - from.x) * travelled) / length),
          y: from.y + (((to.y - from.y) * travelled) / length)
        };
        if (Math.hypot(point.x - x, point.y - y) > range) continue;
        if (Math.hypot(point.x - CENTER.x, point.y - CENTER.y) < engine.citadel.radius) continue;
        samples.push({ ...point, hidden: pillarBetween(engine, { x, y }, point) });
      }
    }));
    const hidden = samples.filter(sample => sample.hidden).length;
    return { samples, hiddenRatio: samples.length ? hidden / samples.length : 0 };
  }

  const baseCanTarget = proto.canDefenseTargetEnemy;
  proto.canDefenseTargetEnemy = function canTargetPastPillars(defense, enemy) {
    if (!baseCanTarget.call(this, defense, enemy)) return false;
    if (!DIRECT_FIRE.has(defense?.type) || !stateFor(this, 'haven_sunken_cathedral')) return true;
    return !pillarBetween(this, defense, enemy);
  };

  const baseValidate = proto.validateDefensePlacement;
  proto.validateDefensePlacement = function validateBesidePillars(x, y, options = {}) {
    const result = baseValidate.call(this, x, y, options);
    if (!result.ok || !stateFor(this, 'haven_sunken_cathedral')) return result;
    const reach = PILLAR_RADIUS + Math.max(1, Number(options.radius) || 18) + 4;
    return PILLARS.some(pillar => Math.hypot(pillar.x - x, pillar.y - y) < reach)
      ? { ok: false, reason: 'pillar' }
      : result;
  };

  const baseFailure = proto.getDefensePlacementFailureMessage;
  proto.getDefensePlacementFailureMessage = function explainHavenPlacement(reason) {
    if (reason === 'pillar') return 'Un pilier occupe cet emplacement.';
    const state = reason === 'route' && stateFor(this, 'haven_outer_port');
    const bridge = state && BRIDGES.find(entry => onSpan(entry, this.buildCursor));
    if (bridge) return bridgeHint(this, state, bridge);
    return baseFailure.call(this, reason);
  };

  function bridgeHint(engine, state, bridge) {
    if (state.bridges[bridge.side] <= 0) return `Réparer le pont ${bridge.name} · ${BRIDGE.repairCost} 🪙`;
    return engine.havenPrompt === bridge.side ? 'Valider encore : SABOTER' : `Pont ${bridge.name} · saboter ?`;
  }

  // Every pointer, keyboard and gamepad build goes through this method.
  const baseBuild = proto.buildSelectedTowerAt;
  proto.buildSelectedTowerAt = function buildOnHavenMap(x, y) {
    const state = stateFor(this);
    if (!state || this.isGameplayInputBlocked()) return baseBuild.call(this, x, y);
    if (state.bridges) {
      const bridge = BRIDGES.find(entry => onSpan(entry, { x, y }, 10));
      if (bridge && !this.validateDefensePlacement(x, y).ok) return useBridge(this, state, bridge);
    }
    const tower = this.selectedTowerToBuild;
    const key = `${tower?.id}`;
    const previous = this.havenPrompt;
    this.havenPrompt = null;
    if (state.layoutId === 'haven_sunken_cathedral' && DIRECT_FIRE.has(tower?.type)
      && this.coins >= tower.cost && this.validateDefensePlacement(x, y).ok) {
      const { hiddenRatio } = roadView(this, x, y, tower.range);
      const confirmed = previous?.key === key && Math.hypot(previous.x - x, previous.y - y) <= 24;
      if (hiddenRatio > 0 && !confirmed) {
        // First validation only shows the shadow; nothing is spent yet.
        this.havenPrompt = { key, x, y };
        Object.assign(this.buildCursor, { x, y, visible: true });
        this.announce(`${tower.name} : ${Math.round(hiddenRatio * 100)} % des voies à portée masquées par les piliers. Validez de nouveau pour construire.`);
        return undefined;
      }
      if (confirmed) return baseBuild.call(this, previous.x, previous.y);
    }
    return baseBuild.call(this, x, y);
  };

  // --- Réacteur : surchauffe ----------------------------------------------

  const reactorStep = state => Math.floor(state.clock / REACTOR.period);
  const zoneAngle = (ring, step, zone) => ring.phase + (ring.turn * step * REACTOR.step) + ((TAU / REACTOR.zones) * zone);

  function isHot(state, point, step = reactorStep(state)) {
    const radius = Math.hypot(point.x - CENTER.x, point.y - CENTER.y);
    const ring = REACTOR.rings.find(entry => radius >= entry.from && radius <= entry.to);
    if (!ring) return false;
    const angle = Math.atan2(point.y - CENTER.y, point.x - CENTER.x) - zoneAngle(ring, step, 0);
    const period = TAU / REACTOR.zones;
    const offset = ((angle % period) + period) % period;
    return Math.min(offset, period - offset) <= REACTOR.arc / 2;
  }

  const baseUpdate = proto.update;
  proto.update = function updateHavenMap(dt) {
    const state = this.waveActive && stateFor(this, 'haven_abyssal_reactor');
    if (state) state.clock += dt;
    return baseUpdate.call(this, dt);
  };

  const baseTowers = proto.updatePlacedTowers;
  proto.updatePlacedTowers = function updateOverheatedTowers(dt) {
    const state = stateFor(this, 'haven_abyssal_reactor');
    if (!state) return baseTowers.call(this, dt);
    // Boosted for this step only: levels, saves and sale prices keep the real stats.
    const boosted = this.placedTowers.filter(tower => isHot(state, tower)).map(tower => {
      const { damage, range } = tower;
      tower.damage *= REACTOR.damage;
      tower.range *= REACTOR.range;
      return { tower, damage, range, hotDamage: tower.damage, hotRange: tower.range };
    });
    try { return baseTowers.call(this, dt); } finally {
      boosted.forEach(({ tower, damage, range, hotDamage, hotRange }) => {
        if (tower.damage === hotDamage) tower.damage = damage;
        if (tower.range === hotRange) tower.range = range;
      });
    }
  };

  // --- Citadelle : remparts -----------------------------------------------

  // 0 outside the walls, then 1 (outer) to 3 (at the foot of the core).
  function rampartLevel(point) {
    const radius = Math.hypot(point.x - CENTER.x, point.y - CENTER.y);
    return RAMPARTS.radii.filter(wall => radius <= wall).length;
  }

  function terrainDamage(engine, state, defense, enemy) {
    if (state.bridges) return !engine.isEnemyFlying(enemy) && fordAt(state, enemy) ? BRIDGE.exposed : 1;
    if (state.layoutId !== 'haven_inner_citadel') return 1;
    const level = rampartLevel(enemy);
    if (level === 0) return RAMPARTS.outside;
    return level === rampartLevel(defense) ? RAMPARTS.melee : 1;
  }

  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function damageOnHavenTerrain(defense, enemy, amount) {
    const state = defense && enemy && stateFor(this);
    return baseDefenseDamage.call(this, defense, enemy, state ? amount * terrainDamage(this, state, defense, enemy) : amount);
  };

  // --- Déplacement et fin de vague ----------------------------------------

  // Never zero: whatever the terrain does, a horde keeps moving and a wave ends.
  function terrainSpeed(state, enemy) {
    if (state.bridges) return fordAt(state, enemy) ? BRIDGE.wade : 1;
    const radius = Math.hypot(enemy.x - CENTER.x, enemy.y - CENTER.y);
    return RAMPARTS.radii.some(wall => Math.abs(radius - wall) <= RAMPARTS.thickness) ? RAMPARTS.climb : 1;
  }

  function wearBridges(engine, state) {
    engine.enemies.forEach(enemy => {
      if (enemy.dead || enemy.havenCrossed || engine.isEnemyFlying(enemy)) return;
      const bridge = BRIDGES.find(entry => onSpan(entry, enemy));
      if (!bridge) return;
      enemy.havenCrossed = true;
      if (state.bridges[bridge.side] <= 0) return;
      const { light, heavy, boss } = BRIDGE.wear;
      const wear = enemy.isBoss ? boss : (enemy.isMiniBoss || engine.isHeavyEnemy(enemy) ? heavy : light);
      state.bridges[bridge.side] = Math.max(0, state.bridges[bridge.side] - wear);
      if (state.bridges[bridge.side] <= 0) breakBridge(engine, state, bridge);
    });
  }

  const baseEnemies = proto.updateEnemies;
  proto.updateEnemies = function updateEnemiesOnHavenTerrain(dt) {
    const state = stateFor(this);
    if (!state || !(state.bridges || state.layoutId === 'haven_inner_citadel') || this.freezeTimer > 0) {
      return baseEnemies.call(this, dt);
    }
    if (state.bridges) wearBridges(this, state);
    // Speed is scaled for this step only: the legion runtimes own enemy.speed.
    const slowed = this.enemies.filter(enemy => !enemy.dead && !this.isEnemyFlying(enemy) && terrainSpeed(state, enemy) < 1)
      .map(enemy => {
        const { speed } = enemy;
        enemy.speed *= terrainSpeed(state, enemy);
        return { enemy, speed };
      });
    try { return baseEnemies.call(this, dt); } finally {
      slowed.forEach(({ enemy, speed }) => { enemy.speed = speed; });
    }
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function completeHavenWave() {
    const state = this.waveActive && !this.waveRewardClaimed && stateFor(this, 'haven_outer_port');
    if (state && !this.activeBossHuntId) {
      // Paid first so the checkpoint written by the base method includes it.
      BRIDGES.filter(({ side }) => state.bridges[side] > 0).forEach(bridge => {
        this.coins += BRIDGE.supply;
        this.addFloatingText(`+${BRIDGE.supply} 🪙`, bridge.x, bridge.y - 20, GREEN);
      });
    }
    const result = baseComplete.call(this);
    // Campaign rotation swaps the terrain here: explain the new one.
    if (!this.campaignVictory && !this.isGameOver) brief(this);
    return result;
  };

  // --- Rendu --------------------------------------------------------------

  function circle(ctx, x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
  }

  function label(engine, text, x, y, color, size = 12) {
    const { ctx } = engine;
    ctx.font = `bold ${engine.getReadableWorldSize(size, 10)}px Rajdhani, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = engine.getReadableWorldSize(3, 2.5);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function drawBridge(ctx, bridge, hp) {
    const { halfLength: length, halfWidth: width } = BRIDGE;
    ctx.save();
    ctx.translate(bridge.x, bridge.y);
    ctx.rotate(bridge.angle);
    // Harbour basin, always visible beneath the deck.
    ctx.fillStyle = '#061824';
    ctx.fillRect(-length, -width - 6, length * 2, (width + 6) * 2);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    for (let row = -3; row <= 3; row++) {
      ctx.beginPath();
      ctx.moveTo(-length + 8 + (Math.abs(row) * 5), row * 12);
      ctx.quadraticCurveTo(0, (row * 12) + (row % 2 ? 7 : -7), length - 8 - (Math.abs(row) * 5), row * 12);
      ctx.stroke();
    }
    ctx.strokeStyle = '#4b5563';
    ctx.lineWidth = 5;
    ctx.strokeRect(-length, -width - 6, length * 2, (width + 6) * 2);
    const planks = 9;
    const pitch = (length * 2) / planks;
    for (let index = 0; index < planks; index++) {
      const edge = Math.min(index, planks - 1 - index);
      const x = -length + (index * pitch);
      if (hp <= 0 && edge > 1) continue;
      // Boards go missing as the deck wears out, before it gives way.
      const lost = hp > 0 && hp < 70 && (index * 7) % planks > 3 + (hp / 10);
      ctx.fillStyle = index % 2 ? '#5b4636' : '#6b5442';
      ctx.fillRect(x + 1, -width, pitch - 2, lost ? width * 0.9 : width * 2);
    }
    if (hp <= 0) {
      ctx.fillStyle = '#4a3a2e';
      [[-14, -14, 0.5], [10, 12, -0.7], [2, -28, 1.1]].forEach(([x, y, angle]) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillRect(-13, -4, 26, 8);
        ctx.restore();
      });
    } else {
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      [-width, width].forEach(y => {
        ctx.beginPath();
        ctx.moveTo(-length, y);
        ctx.lineTo(length, y);
        ctx.stroke();
      });
    }
    ctx.fillStyle = hp > 0 ? AMBER : RED;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
      circle(ctx, sx * length, sy * (width + 4), 5);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawPillar(ctx, { x, y }) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 10, PILLAR_RADIUS + 6, PILLAR_RADIUS + 2, 0.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#3b3a4a';
    ctx.strokeStyle = '#1b1a26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let corner = 0; corner < 8; corner++) {
      const angle = (TAU * (corner + 0.5)) / 8;
      ctx.lineTo(x + (Math.cos(angle) * (PILLAR_RADIUS + 3)), y + (Math.sin(angle) * (PILLAR_RADIUS + 3)));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    for (let lobe = 0; lobe < 4; lobe++) {
      const angle = (TAU * lobe) / 4;
      circle(ctx, x + (Math.cos(angle) * 10), y + (Math.sin(angle) * 10), 8);
      ctx.fillStyle = '#6d6a80';
      ctx.fill();
      ctx.stroke();
    }
    circle(ctx, x - 2, y - 3, 11);
    ctx.fillStyle = '#8f8ba6';
    ctx.fill();
    circle(ctx, x - 2, y - 3, 4);
    ctx.fillStyle = '#c084fc';
    ctx.fill();
  }

  function sector(ctx, from, to, start, end) {
    ctx.beginPath();
    ctx.arc(CENTER.x, CENTER.y, to, start, end);
    ctx.arc(CENTER.x, CENTER.y, from, end, start, true);
    ctx.closePath();
  }

  function drawReactor(engine, state) {
    const { ctx } = engine;
    const step = reactorStep(state);
    const inStep = state.clock - (step * REACTOR.period);
    // The rule flips at once; the drawn ring catches up in half a second.
    const lag = engine.prefersReducedMotion || step === 0 ? 0 : Math.max(0, 1 - (inStep / 0.5));
    REACTOR.rings.forEach(ring => {
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.4)';
      ctx.lineWidth = 2;
      [ring.from, ring.to].forEach(radius => { circle(ctx, CENTER.x, CENTER.y, radius); ctx.stroke(); });
      for (let zone = 0; zone < REACTOR.zones; zone++) {
        const middle = zoneAngle(ring, step, zone) - (ring.turn * REACTOR.step * lag);
        sector(ctx, ring.from, ring.to, middle - (REACTOR.arc / 2), middle + (REACTOR.arc / 2));
        ctx.fillStyle = 'rgba(249, 115, 22, 0.24)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(253, 186, 116, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Chevrons tell which way the ring turns.
        const radius = (ring.from + ring.to) / 2;
        ctx.strokeStyle = 'rgba(254, 215, 170, 0.75)';
        ctx.lineWidth = 3;
        [-0.12, 0, 0.12].forEach(offset => {
          const tip = middle + offset + (ring.turn * 0.04);
          const tail = middle + offset;
          ctx.beginPath();
          ctx.moveTo(CENTER.x + (Math.cos(tail) * (radius - 9)), CENTER.y + (Math.sin(tail) * (radius - 9)));
          ctx.lineTo(CENTER.x + (Math.cos(tip) * radius), CENTER.y + (Math.sin(tip) * radius));
          ctx.lineTo(CENTER.x + (Math.cos(tail) * (radius + 9)), CENTER.y + (Math.sin(tail) * (radius + 9)));
          ctx.stroke();
        });
        if (inStep < REACTOR.period - REACTOR.warning) continue;
        const next = zoneAngle(ring, step + 1, zone);
        sector(ctx, ring.from, ring.to, next - (REACTOR.arc / 2), next + (REACTOR.arc / 2));
        ctx.setLineDash([10, 8]);
        ctx.strokeStyle = '#fef08a';
        ctx.stroke();
        ctx.setLineDash([]);
      }
    });
  }

  function drawRamparts(ctx) {
    RAMPARTS.radii.forEach((radius, index) => {
      const ring = (offset, width, color) => {
        circle(ctx, CENTER.x, CENTER.y, radius + offset);
        ctx.lineWidth = width;
        ctx.strokeStyle = color;
        ctx.stroke();
      };
      ring(-3, 20, 'rgba(2, 6, 15, 0.5)');
      ring(0, 13, '#3a3633');
      ring(-2, 6, ['#57534e', '#69635e', '#7c766f'][index]);
      // Merlons along the outer edge.
      ctx.setLineDash([9, 7]);
      ring(5, 5, '#a8a29e');
      ctx.setLineDash([]);
      // Steps where the four roads climb the wall, as wide as the slowed band.
      for (let side = 0; side < 4; side++) {
        ctx.save();
        ctx.translate(CENTER.x, CENTER.y);
        ctx.rotate((TAU * side) / 4);
        ctx.fillStyle = '#292524';
        ctx.fillRect(radius - RAMPARTS.thickness, -26, RAMPARTS.thickness * 2, 52);
        ctx.fillStyle = 'rgba(214, 167, 74, 0.7)';
        for (let tread = 0; tread < 4; tread++) ctx.fillRect(radius - 14 + (tread * 9), -22, 2.5, 44);
        ctx.restore();
      }
    });
  }

  const baseGates = proto.drawSpawnGates;
  proto.drawSpawnGates = function drawHavenGround(...args) {
    const result = baseGates.apply(this, args);
    const state = stateFor(this);
    if (!state) return result;
    const { ctx } = this;
    ctx.save();
    if (state.bridges) BRIDGES.forEach(bridge => drawBridge(ctx, bridge, state.bridges[bridge.side]));
    else if (state.layoutId === 'haven_sunken_cathedral') PILLARS.forEach(pillar => drawPillar(ctx, pillar));
    else if (state.layoutId === 'haven_abyssal_reactor') drawReactor(this, state);
    else drawRamparts(ctx);
    ctx.restore();
    return result;
  };

  function drawSightlines(engine, x, y, range) {
    const { ctx } = engine;
    ctx.save();
    circle(ctx, x, y, range);
    ctx.clip();
    PILLARS.forEach(pillar => {
      const distance = Math.hypot(pillar.x - x, pillar.y - y);
      if (distance <= PILLAR_RADIUS || distance > range + PILLAR_RADIUS) return;
      const angle = Math.atan2(pillar.y - y, pillar.x - x);
      const half = Math.asin(PILLAR_RADIUS / distance);
      const near = Math.sqrt((distance ** 2) - (PILLAR_RADIUS ** 2));
      ctx.beginPath();
      ctx.moveTo(x + (Math.cos(angle - half) * near), y + (Math.sin(angle - half) * near));
      ctx.arc(x, y, range, angle - half, angle + half);
      ctx.lineTo(x + (Math.cos(angle + half) * near), y + (Math.sin(angle + half) * near));
      ctx.closePath();
      ctx.fillStyle = 'rgba(159, 18, 57, 0.42)';
      ctx.fill();
      ctx.strokeStyle = RED;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
    ctx.restore();
    const view = roadView(engine, x, y, range);
    view.samples.forEach(sample => {
      ctx.fillStyle = sample.hidden ? RED : GREEN;
      if (sample.hidden) ctx.fillRect(sample.x - 4, sample.y - 4, 8, 8);
      else { circle(ctx, sample.x, sample.y, 3); ctx.fill(); }
    });
    return view.hiddenRatio;
  }

  // What the terrain does to the tower under the cursor, bought or not.
  function drawCursorHint(engine, state) {
    const { ctx, buildCursor } = engine;
    if (!buildCursor.visible || engine.isPaused || engine.activeHeroTargeting) return;
    const placed = engine.findPlacedDefenseAt(buildCursor.x, buildCursor.y);
    const tower = placed || engine.selectedTowerToBuild;
    if (!tower) return;
    const { x, y } = placed || buildCursor;
    if (!placed && !engine.validateDefensePlacement(x, y).ok) return;
    let text = '';
    let color = AMBER;
    if (state.layoutId === 'haven_sunken_cathedral') {
      if (DIRECT_FIRE.has(tower.type)) {
        const hidden = Math.round(drawSightlines(engine, x, y, tower.range) * 100);
        text = hidden ? `VOIES MASQUÉES ${hidden} %` : 'VUE DÉGAGÉE';
        color = hidden ? RED : GREEN;
        if (hidden && engine.havenPrompt?.key === tower.id && !placed) text += ' · VALIDER ENCORE';
      } else {
        text = 'IGNORE LES PILIERS';
        color = GREEN;
      }
    } else if (state.layoutId === 'haven_abyssal_reactor' && isHot(state, { x, y })) {
      text = 'SURCHAUFFE · +25 % DÉGÂTS · −15 % PORTÉE';
      circle(ctx, x, y, tower.range * REACTOR.range);
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    } else if (state.layoutId === 'haven_inner_citadel') {
      const level = rampartLevel({ x, y });
      text = level ? `NIVEAU ${'I'.repeat(level)} · +30 % SUR CE NIVEAU` : 'HORS LES MURS · AUCUN BONUS';
      if (level) {
        ctx.save();
        circle(ctx, x, y, tower.range);
        ctx.clip();
        sector(ctx, RAMPARTS.radii[level] || engine.citadel.radius, RAMPARTS.radii[level - 1], 0, TAU);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
        ctx.fill('evenodd');
        ctx.restore();
      }
    }
    if (text) label(engine, text, x, y + engine.getReadableWorldSize(50, 34), color, 13);
  }

  const baseRender = proto.render;
  proto.render = function renderHavenMap(...args) {
    const result = baseRender.apply(this, args);
    const state = stateFor(this);
    if (!state || !this.ctx || !this.canvas) return result;
    const { ctx } = this;
    ctx.save();
    this.applyBattlefieldView(this.getBattlefieldView(this.canvas.width, this.canvas.height));
    if (state.bridges) {
      BRIDGES.forEach(bridge => {
        const hp = state.bridges[bridge.side];
        const armed = this.havenPrompt === bridge.side;
        // Beside the vertical spans and towards the Citadel, clear of the HUD bars.
        const y = bridge.y + (bridge.angle ? Math.sign(CENTER.y - bridge.y) * 20 : BRIDGE.halfWidth + 20);
        const x = bridge.x + (bridge.angle ? this.getReadableWorldSize(100, 72) : 0);
        const gap = this.getReadableWorldSize(13, 11);
        label(this, hp > 0 ? `PONT ${Math.ceil(hp)} %` : 'PONT ROMPU', x, y, hp > 0 ? '#e2e8f0' : RED);
        label(this, armed ? 'SABOTER ?' : (hp > 0 ? `+${BRIDGE.supply} 🪙 / VAGUE` : `RÉPARER ${BRIDGE.repairCost} 🪙`), x, y + gap,
          armed ? RED : (hp > 0 ? GREEN : AMBER));
      });
    } else if (state.layoutId === 'haven_abyssal_reactor') {
      this.placedTowers.filter(tower => isHot(state, tower)).forEach(tower => {
        circle(ctx, tower.x, tower.y, 25);
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 3;
        ctx.stroke();
      });
    } else if (state.layoutId === 'haven_inner_citadel') {
      RAMPARTS.radii.forEach((radius, index) => {
        const bandInner = RAMPARTS.radii[index + 1] || this.citadel.radius;
        const middle = (radius + bandInner) / 2;
        label(this, ['I', 'II', 'III'][index], CENTER.x + (middle * Math.cos(0.6)), CENTER.y - (middle * Math.sin(0.6)), 'rgba(253, 230, 138, 0.9)', 18);
      });
    }
    drawCursorHint(this, state);
    ctx.restore();
    return result;
  };

  Object.defineProperty(proto, '__infernalCityHavenMapsV1', { value: true });
  root.INFERNAL_CITY_HAVEN_MAPS = Object.freeze({
    RULES, BRIDGE, BRIDGES, PILLARS, PILLAR_RADIUS, REACTOR, RAMPARTS, isHot, rampartLevel, roadView
  });
})(typeof window !== 'undefined' ? window : globalThis);
