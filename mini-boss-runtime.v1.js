(function installMiniBosses(root) {
  'use strict';

  const pack = root.INFERNAL_CITY_DLCS?.freeExpansions?.find(entry => entry.id === 'free_aerial_horizon');
  const waves = pack?.miniBossWaves;
  if (!Array.isArray(waves) || typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityMiniBossV1) return;

  const ART = 'assets/animations/enemy-legions/enemies/';
  // Throne waves already end on a major boss: the lieutenant is its lighter vanguard.
  const VANGUARD_HP = 0.85;
  const COMMAND_REDUCTION = 0.1;
  const COMMAND_RADIUS = 150;

  // hp is the wave-1 value: spawnEnemy adds +10 % per wave, difficulty and mutators.
  // A channel stops the lieutenant; a stun or `breakRatio` of max HP lost cancels it.
  const roster = [
    {
      id: 'lieutenant_egide', name: 'Brann, Porte-Égide', color: '#67e8f9', sprite: 'ossuary_sarcophagus_knight',
      stats: { hp: 480, speed: 58, damage: 30, reward: 40, attackCooldown: 1.3 },
      guard: { shieldRatio: 0.35, reduction: 0.45, staggerSeconds: 2.5 },
      lore: 'Il porte le cercueil de sa première garnison et refuse qu’elle tombe une seconde fois.',
      counterplay: 'Brisez son bouclier : la garde de ses troupes tombe et il reste étourdi.'
    },
    {
      id: 'lieutenant_brasier', name: 'Tysha, Bat-la-Charge', color: '#fb923c', sprite: 'infernal_brazier_flagellant',
      stats: { hp: 1200, speed: 48, damage: 34, reward: 52, attackCooldown: 1.2 },
      channel: { kind: 'haste', label: 'CHARGE', first: 1, cooldown: 7, windup: 1.8, duration: 4, radius: 190, speedMultiplier: 1.5, breakRatio: 0.35 },
      lore: 'Le brasier sur son dos rythme chaque assaut ; quand il rugit, la horde court.',
      counterplay: 'Étourdissez-la ou frappez fort pendant l’appel ; gelez les troupes déjà lancées.'
    },
    {
      id: 'lieutenant_glas', name: 'Orsk, le Glas Muet', color: '#e879f9', sprite: 'nightmare_bell_toll',
      stats: { hp: 1450, speed: 44, damage: 38, reward: 64, attackCooldown: 1.3 },
      channel: { kind: 'silence', label: 'GLAS', first: 1, cooldown: 7, windup: 2.4, duration: 2.5, radius: 200, breakRatio: 0.35 },
      lore: 'Une cloche fondue avec les alarmes de Haven : quand elle sonne, les tourelles se taisent.',
      counterplay: 'Étourdissez-le ou concentrez le feu avant le coup ; gardez des tourelles hors du cercle.'
    },
    {
      id: 'lieutenant_ossuaire', name: 'Veyr, Sonneur de Renforts', color: '#a3e635', sprite: 'ossuary_grave_architect',
      stats: { hp: 1600, speed: 42, damage: 42, reward: 72, attackCooldown: 1.3 },
      channel: { kind: 'reinforce', label: 'RENFORTS', first: 1, cooldown: 7, windup: 2.4, duration: 0, radius: 95, breakRatio: 0.35, calls: 3, units: ['brute', 'runner', 'runner'], hpMultiplier: 0.5 },
      lore: 'Il relève les morts des vagues précédentes pour ouvrir la route au dernier boss.',
      counterplay: 'Rompez l’appel par un étourdissement ou un tir concentré : trois appels au plus.'
    }
  ].slice(0, waves.length).map((entry, index) => Object.freeze({ ...entry, wave: waves[index] }));
  const byId = Object.fromEntries(roster.map(entry => [entry.id, entry]));

  roster.forEach(({ id, sprite }) => {
    ENEMY_SPRITE_DATA[id] = { src: `${ART}${sprite}.webp`, row: 0, rows: 1, columns: 4, size: 132, fps: 4, rotate: false };
    // Makes the existing "Élite / Boss" targeting policy select lieutenants.
    if (!SPECIALIST_ENEMY_TYPES.includes(id)) SPECIALIST_ENEMY_TYPES.push(id);
  });

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const commands = enemy => enemy.isMiniBoss && !enemy.dead && !(enemy.convertedTimer > 0);
  const isTroop = enemy => !enemy.dead && !enemy.isBoss && !enemy.isMiniBoss;

  function lieutenantForWave(engine, wave) {
    if (engine.isTowerMode || engine.endlessMode || engine.dailyChallenge || engine.activeBossHuntId
      || wave > engine.getCampaignFinalWave()) return null;
    return roster.find(entry => entry.wave === Number(wave)) || null;
  }

  // Runs after the Ten Thrones override, which rebuilds the queue itself.
  const baseConfigureWave = proto.configureWave;
  proto.configureWave = function configureMiniBossWave(number, options = {}) {
    const result = baseConfigureWave.call(this, number, options);
    const lieutenant = lieutenantForWave(this, this.wave);
    const queue = this.waveSpawnQueue;
    if (!lieutenant || !queue.length) return result;
    // A third of the way in, on the road of the troops it commands.
    const troops = queue.filter(entry => !entry.boss);
    const leader = troops[Math.floor(troops.length / 3)] || queue[0];
    queue.splice(queue.indexOf(leader) + 1, 0, { type: lieutenant.id, routeIndex: leader.routeIndex, atMs: leader.atMs });
    this.waveSpawnTarget = queue.length;
    if (this.hasEnteredAdultExperience) this.ensureEnemySprite(lieutenant.id);
    return result;
  };

  const baseDescribe = proto.describeProfessionalWave;
  if (typeof baseDescribe === 'function') proto.describeProfessionalWave = function describeMiniBossWave(number) {
    const text = baseDescribe.call(this, number);
    const lieutenant = lieutenantForWave(this, number);
    const hidden = this.getActiveRunMutators().some(mutator => mutator.modifiers?.hiddenWavePreview === true);
    return lieutenant && !hidden ? `${text} · Lieutenant : ${lieutenant.name}` : text;
  };

  const baseSpawnEnemy = proto.spawnEnemy;
  proto.spawnEnemy = function spawnMiniBoss(type, routeIndex, options) {
    const definition = byId[type];
    if (!definition) return baseSpawnEnemy.call(this, type, routeIndex, options);
    // Built on the brute so wave scaling, difficulty and heavy mutators all apply.
    const enemy = baseSpawnEnemy.call(this, 'brute', routeIndex, options);
    if (!enemy) return enemy;
    const brute = EXPANSION.enemyDefinitions.brute.stats;
    const { stats } = definition;
    const vanguard = this.waveSpawnQueue.some(entry => entry.boss) ? VANGUARD_HP : 1;
    const speedRatio = stats.speed / brute.speed;
    enemy.maxHp *= (stats.hp / brute.hp) * vanguard;
    enemy.hp = enemy.maxHp;
    enemy.speed *= speedRatio;
    enemy.baseSpeed *= speedRatio;
    enemy.damage *= stats.damage / brute.damage;
    Object.assign(enemy, {
      type, name: definition.name, color: definition.color, isMiniBoss: true,
      radius: 28, authoredReward: stats.reward, attackCooldown: stats.attackCooldown,
      legionArmor: 0.12,
      lieutenant: { cooldown: definition.channel?.first || 0, windup: 0, active: 0, calls: 0, pool: 0 }
    });
    if (definition.guard) {
      enemy.maxShield = Math.round(enemy.maxHp * definition.guard.shieldRatio);
      enemy.shield = enemy.maxShield;
    }
    if (this.hasEnteredAdultExperience) this.ensureEnemySprite(type);
    this.showTacticalBanner('LIEUTENANT EN APPROCHE', definition.name.toUpperCase(), definition.counterplay, 'danger', 4200);
    this.announce(`Lieutenant en approche : ${definition.name}. ${definition.counterplay}`);
    return enemy;
  };

  function pulseRing(engine, enemy, radius) {
    if (engine.prefersReducedMotion || engine.particles.length >= 220) return;
    engine.particles.push({
      type: 'gravity_ring', x: enemy.x, y: enemy.y, radius: 30, maxRadius: radius,
      life: 0.5, maxLife: 0.5, color: enemy.color
    });
  }

  function release(engine, enemy, channel) {
    const state = enemy.lieutenant;
    state.active = channel.duration;
    pulseRing(engine, enemy, channel.radius);
    if (channel.kind === 'silence') {
      engine.placedTowers.forEach(tower => {
        if (distance(tower, enemy) > channel.radius || tower.ultimateInvulnerableTimer > 0) return;
        if ((Number(tower.stunIgnoresRemaining) || 0) > 0) {
          tower.stunIgnoresRemaining--;
          return;
        }
        tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, channel.duration);
        engine.addFloatingText('SILENCE', tower.x, tower.y - 26, enemy.color);
      });
    } else if (channel.kind === 'reinforce') {
      state.calls++;
      channel.units.forEach((unit, index) => {
        const angle = (Math.PI * 2 * index) / channel.units.length;
        engine.spawnEnemy(unit, enemy.routeIndex, {
          x: enemy.x + Math.cos(angle) * 60, y: enemy.y + Math.sin(angle) * 60,
          waypointIndex: enemy.waypointIndex, hpMultiplier: channel.hpMultiplier, countForWave: false
        });
      });
    }
  }

  function updateChannel(engine, enemy, dt) {
    const { channel } = byId[enemy.type];
    const state = enemy.lieutenant;
    if (!channel) return;
    state.active = Math.max(0, state.active - dt);
    if (state.windup > 0) {
      const broken = enemy.stunTimer > 0 || !commands(enemy)
        || state.pool - enemy.hp >= enemy.maxHp * channel.breakRatio;
      if (broken) {
        state.windup = 0;
        state.cooldown = channel.cooldown;
        engine.addFloatingText('APPEL ROMPU', enemy.x, enemy.y - 58, '#fef08a');
        return;
      }
      state.windup = Math.max(0, state.windup - dt);
      enemy.attackAnimationTimer = 0.3;
      if (state.windup > 0) return;
      state.cooldown = channel.cooldown;
      release(engine, enemy, channel);
      return;
    }
    // A call only starts on the framed battlefield, where its telegraph can be
    // seen, and never without someone to affect inside its circle.
    const useful = channel.kind === 'haste'
      ? engine.enemies.some(ally => isTroop(ally) && distance(ally, enemy) <= channel.radius)
      : channel.kind !== 'silence' || engine.placedTowers.some(tower => distance(tower, enemy) <= channel.radius);
    const inArena = enemy.x >= 0 && enemy.x <= engine.worldWidth && enemy.y >= 0 && enemy.y <= engine.worldHeight;
    if (!inArena || !commands(enemy) || enemy.stunTimer > 0 || state.calls >= (channel.calls || Infinity)) return;
    state.cooldown -= dt;
    if (state.cooldown > 0 || !useful) return;
    state.windup = channel.windup;
    state.pool = enemy.hp;
    engine.addFloatingText(channel.label, enemy.x, enemy.y - 58, enemy.color);
  }

  const baseUpdateEnemies = proto.updateEnemies;
  proto.updateEnemies = function updateMiniBosses(dt) {
    const lieutenants = this.enemies.filter(enemy => enemy.isMiniBoss && !enemy.dead);
    if (!lieutenants.length || this.freezeTimer > 0) return baseUpdateEnemies.call(this, dt);
    // Speed is scaled only for this step: the legion runtimes own enemy.speed.
    const scaled = new Map();
    lieutenants.forEach(enemy => {
      updateChannel(this, enemy, dt);
      const { channel } = byId[enemy.type];
      if (enemy.lieutenant.windup > 0) scaled.set(enemy, 0);
      else if (channel?.kind === 'haste' && enemy.lieutenant.active > 0 && commands(enemy)) {
        this.enemies.forEach(ally => {
          if (isTroop(ally) && distance(ally, enemy) <= channel.radius) scaled.set(ally, channel.speedMultiplier);
        });
      }
    });
    const restore = [...scaled].map(([enemy, multiplier]) => {
      const { speed } = enemy;
      enemy.speed *= multiplier;
      return () => { enemy.speed = speed; };
    });
    try { return baseUpdateEnemies.call(this, dt); } finally { restore.forEach(undo => undo()); }
  };

  function guardReduction(engine, target) {
    if (!isTroop(target)) return 0;
    return engine.enemies.reduce((best, enemy) => {
      if (!commands(enemy) || distance(enemy, target) > COMMAND_RADIUS) return best;
      const { guard } = byId[enemy.type];
      return Math.max(best, guard && enemy.shield > 0 ? guard.reduction : COMMAND_REDUCTION);
    }, 0);
  }

  const baseDamageEnemy = proto.damageEnemy;
  proto.damageEnemy = function damageUnderCommand(enemy, amount, options) {
    if (!enemy || enemy.dead) return baseDamageEnemy.call(this, enemy, amount, options);
    const shielded = enemy.isMiniBoss && enemy.shield > 0;
    const result = baseDamageEnemy.call(this, enemy, amount * (1 - guardReduction(this, enemy)), options);
    if (shielded && enemy.shield <= 0 && !enemy.dead) {
      enemy.stunTimer = Math.max(Number(enemy.stunTimer) || 0, byId[enemy.type].guard.staggerSeconds);
      pulseRing(this, enemy, COMMAND_RADIUS);
      this.showFeedback(`Garde brisée · ${enemy.name} vacille`, enemy.color);
    }
    return result;
  };

  const baseKillEnemy = proto.killEnemy;
  proto.killEnemy = function killMiniBoss(enemy) {
    const falls = enemy?.isMiniBoss && !enemy.dead;
    const result = baseKillEnemy.call(this, enemy);
    if (falls && enemy.dead) this.showFeedback(`${enemy.name} vaincu · commandement rompu`, enemy.color);
    return result;
  };

  function strokeCircle(ctx, x, y, radius, width, dash = []) {
    ctx.beginPath();
    ctx.setLineDash(dash);
    ctx.lineWidth = width;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawGround(engine, enemy) {
    const { ctx } = engine;
    const { channel, guard } = byId[enemy.type];
    const { windup, active } = enemy.lieutenant;
    ctx.save();
    ctx.strokeStyle = enemy.color;
    ctx.fillStyle = enemy.color;
    if (commands(enemy)) {
      const guarding = guard && enemy.shield > 0;
      if (guarding) {
        ctx.globalAlpha = 0.1;
        ctx.beginPath();
        ctx.arc(enemy.x, enemy.y, COMMAND_RADIUS, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = guarding ? 0.8 : 0.35;
      strokeCircle(ctx, enemy.x, enemy.y, COMMAND_RADIUS, guarding ? 2.5 : 1.5, guarding ? [] : [6, 10]);
    }
    if (windup > 0) {
      // Danger zone at its real size; it fills as the call completes. Reduced
      // motion keeps the zone and the countdown but not the growing disc.
      const progress = engine.prefersReducedMotion ? 1 : 1 - (windup / channel.windup);
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, channel.radius * progress, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.95;
      strokeCircle(ctx, enemy.x, enemy.y, channel.radius, 3.5, [14, 8]);
    } else if (active > 0) {
      ctx.globalAlpha = 0.7;
      if (channel.kind === 'haste') strokeCircle(ctx, enemy.x, enemy.y, channel.radius, 3);
      else engine.placedTowers.forEach(tower => {
        if (tower.disabledTimer > 0) strokeCircle(ctx, tower.x, tower.y, 26, 3, [5, 4]);
      });
    }
    ctx.restore();
  }

  function drawPlate(engine, enemy) {
    const { ctx } = engine;
    const { channel, guard } = byId[enemy.type];
    const { windup, active } = enemy.lieutenant;
    const size = engine.getUnitVisualSize(ENEMY_SPRITE_DATA[enemy.type].size, 14);
    const unit = engine.getReadableWorldSize(1, 1);
    const width = Math.max(78, 64 * unit);
    const height = 6 * unit;
    const left = enemy.x - width / 2;
    // Covers the ordinary bar drawn at the same place by drawEnemy.
    const top = enemy.y - size / 2 - Math.max(12, 8 * unit);
    ctx.save();
    ctx.strokeStyle = enemy.color;
    ctx.globalAlpha = 0.9;
    strokeCircle(ctx, enemy.x, enemy.y, size * 0.52, 3, [size * 0.3, size * 0.11]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(2, 6, 15, 0.92)';
    ctx.fillRect(left - unit, top - unit, width + 2 * unit, height + 2 * unit);
    ctx.fillStyle = enemy.color;
    ctx.fillRect(left, top, width * Math.max(0, Math.min(1, enemy.hp / enemy.maxHp)), height);
    if (enemy.shield > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(left, top, width * Math.min(1, enemy.shield / enemy.maxShield), height * 0.4);
    }
    let status = '';
    if (enemy.stunTimer > 0) status = 'ÉTOURDI';
    else if (windup > 0) status = `${channel.label} · ${windup.toFixed(1)} s`;
    else if (guard && enemy.shield > 0) status = 'GARDE';
    else if (active > 0) status = `${channel.label} !`;
    ctx.font = `bold ${11 * unit}px Rajdhani, sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3 * unit;
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.9)';
    [[enemy.name, '#ffffff', top - 5 * unit], [status, enemy.color, top - 17 * unit]].forEach(([text, color, y]) => {
      if (!text) return;
      ctx.strokeText(text, enemy.x, y);
      ctx.fillStyle = color;
      ctx.fillText(text, enemy.x, y);
    });
    ctx.restore();
  }

  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawMiniBoss(enemy) {
    if (!enemy.isMiniBoss) return baseDrawEnemy.call(this, enemy);
    drawGround(this, enemy);
    const result = baseDrawEnemy.call(this, enemy);
    drawPlate(this, enemy);
    return result;
  };

  const baseCodex = proto.openAntagonistCodex;
  proto.openAntagonistCodex = function openMiniBossCodex() {
    const result = baseCodex.call(this);
    const grid = document.getElementById('antagonist-codex-grid');
    if (!grid || grid.querySelector('[data-mini-bosses]')) return result;
    const card = document.createElement('article');
    card.className = 'antagonist-card legion-codex-card';
    card.dataset.miniBosses = 'true';
    const body = document.createElement('div');
    body.className = 'antagonist-card-body';
    const title = document.createElement('h3');
    title.textContent = 'Lieutenants de siège';
    const list = document.createElement('ol');
    list.className = 'antagonist-phases';
    roster.forEach(entry => {
      const item = document.createElement('li');
      item.textContent = `Vague ${entry.wave} · ${entry.name} — ${entry.lore} Contre : ${entry.counterplay}`;
      list.appendChild(item);
    });
    body.append(title, list);
    card.append(body);
    grid.appendChild(card);
    return result;
  };

  Object.defineProperty(proto, '__infernalCityMiniBossV1', { value: true });
  root.INFERNAL_CITY_MINI_BOSSES = Object.freeze({ roster: Object.freeze(roster) });
})(typeof window !== 'undefined' ? window : globalThis);
