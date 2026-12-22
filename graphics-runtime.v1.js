// Graphics runtime: weather simulation, light gathering, quality governor and
// sprite LOD streaming. Visual only: it never writes gameplay state.
(function installGraphicsRuntime(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  const STORAGE_KEY = 'infernal_city_graphics_v1';
  const FLOATS = 7;
  const MAX_BODIES = 256;
  const DAY_SECONDS = 480;

  const TIERS = Object.freeze({
    low: Object.freeze({ atmosphere: false, glow: 0.5, pixelRatio: 1, lodBytes: 24e6 }),
    balanced: Object.freeze({
      atmosphere: true, glow: 0.65, pixelRatio: 1, lodBytes: 32e6, field: 192, skyScale: 1, outputScale: 0.4,
      traceSteps: 8, cloudSteps: 12, rainLayers: 4, bodies: 96
    }),
    high: Object.freeze({
      atmosphere: true, glow: 0.8, pixelRatio: 1.5, lodBytes: 64e6, field: 320, skyScale: 1.5, outputScale: 0.5,
      traceSteps: 12, cloudSteps: 22, rainLayers: 6, bodies: 176
    }),
    ultra: Object.freeze({
      atmosphere: true, glow: 0.8, pixelRatio: 2, lodBytes: 96e6, field: 448, skyScale: 2, outputScale: 0.75,
      traceSteps: 16, cloudSteps: 32, rainLayers: 8, bodies: MAX_BODIES
    })
  });
  const TIER_ORDER = Object.freeze(['low', 'balanced', 'high', 'ultra']);

  const WEATHER = Object.freeze({
    clear: { cover: 0.42, rain: 0, fog: 0.12, wind: 14, dim: 1, storm: 0, rainColor: [0.7, 0.85, 1], fogColor: [0.5, 0.55, 0.75] },
    acid_rain: { cover: 0.7, rain: 1, fog: 0.3, wind: 42, dim: 0.8, storm: 0, rainColor: [0.45, 1, 0.72], fogColor: [0.35, 0.75, 0.55] },
    ion_storm: { cover: 0.86, rain: 0.55, fog: 0.22, wind: 80, dim: 0.68, storm: 1, rainColor: [0.6, 0.82, 1], fogColor: [0.4, 0.55, 0.9] },
    infernal_fog: { cover: 0.52, rain: 0, fog: 1.5, wind: 10, dim: 0.86, storm: 0, rainColor: [1, 0.8, 0.6], fogColor: [1, 0.55, 0.3] }
  });

  // Four sky keys, evenly spaced. `height` is the vertical part of the light
  // direction; it never reaches the horizon so shadows keep a readable length.
  const SKY_KEYS = Object.freeze([
    { sun: [1.0, 0.62, 0.42], ambient: [0.46, 0.4, 0.56], height: 0.45 },
    { sun: [0.82, 0.8, 0.86], ambient: [0.62, 0.62, 0.74], height: 0.85 },
    { sun: [1.05, 0.46, 0.34], ambient: [0.44, 0.34, 0.52], height: 0.4 },
    { sun: [0.24, 0.32, 0.56], ambient: [0.44, 0.48, 0.72], height: 0.6 }
  ]);

  const TOWER_LIGHTS = Object.freeze({
    flame: '#ff7a2f', cryo: '#7ddcff', plasma: '#b06bff', tesla: '#6fb8ff', acid: '#54e08a',
    laser: '#ff4f86', drone: '#6fe0ff', shrine: '#ec4899', barrier: '#67e8f9', gravity: '#a855f7'
  });

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (a, b, t) => a + ((b - a) * t);
  const mixAll = (a, b, t) => a.map((value, index) => mix(value, b[index], t));

  function skyAt(seconds) {
    const phase = (((seconds / DAY_SECONDS) % 1) + 1) % 1;
    const position = phase * SKY_KEYS.length;
    const index = Math.floor(position) % SKY_KEYS.length;
    const t = position - Math.floor(position);
    const eased = t * t * (3 - (2 * t));
    const from = SKY_KEYS[index];
    const to = SKY_KEYS[(index + 1) % SKY_KEYS.length];
    const height = mix(from.height, to.height, eased);
    const azimuth = 0.7 + (phase * Math.PI * 2);
    const flat = Math.sqrt(1 - (height * height));
    return {
      sun: [Math.cos(azimuth) * flat, Math.sin(azimuth) * flat, height],
      sunColor: mixAll(from.sun, to.sun, eased),
      ambient: mixAll(from.ambient, to.ambient, eased)
    };
  }

  function createWeather() {
    const start = WEATHER.clear;
    return {
      cover: start.cover, rain: 0, fog: start.fog, windSpeed: start.wind, dim: 1, storm: 0,
      rainColor: start.rainColor, fogColor: start.fogColor,
      wetness: 0, wind: [0, 0], strike: [0, 0, 0], strikeSeed: 0, nextStrike: 3, seconds: 0
    };
  }

  function stepWeather(state, kind, dt, options = {}) {
    const target = WEATHER[kind] || WEATHER.clear;
    const ease = 1 - Math.exp(-dt / 3.5);
    ['cover', 'rain', 'fog', 'dim', 'storm'].forEach(key => { state[key] = mix(state[key], target[key], ease); });
    state.windSpeed = mix(state.windSpeed, target.wind, ease);
    state.rainColor = mixAll(state.rainColor, target.rainColor, ease);
    state.fogColor = mixAll(state.fogColor, target.fogColor, ease);
    // Streets soak in about ten seconds and take most of a minute to dry.
    state.wetness = clamp(state.wetness + (state.rain > 0.1 ? state.rain * dt / 10 : -dt / 45), 0, 1);
    if (options.still) {
      state.strike[2] = 0;
      return state;
    }
    state.seconds += dt;
    state.wind = [
      state.wind[0] + (state.windSpeed * dt),
      state.wind[1] + (state.windSpeed * 0.35 * dt)
    ];
    // One soft pulse per strike, never closer than five seconds apart: well
    // under the three-flashes-per-second photosensitivity threshold.
    state.strike[2] *= Math.exp(-dt * 3.2);
    if (state.strike[2] < 0.01) state.strike[2] = 0;
    state.nextStrike -= dt;
    if (state.nextStrike <= 0) {
      const random = options.random || Math.random;
      state.nextStrike = 5 + (random() * 6);
      if (state.storm > 0.5 && options.bounds) {
        const [left, top, right, bottom] = options.bounds;
        const side = random() < 0.5 ? 0.08 : 0.92;
        const along = 0.1 + (random() * 0.8);
        const horizontal = random() < 0.5;
        state.strike = [
          mix(left, right, horizontal ? along : side),
          mix(top, bottom, horizontal ? side : along), 1
        ];
        state.strikeSeed = Math.floor(random() * 1e6);
      }
    }
    return state;
  }

  // Steps down quickly on sustained slow frames, up rarely, and never returns
  // to a tier that already proved too heavy during this session.
  function createGovernor(initial = 'high') {
    let index = Math.max(0, TIER_ORDER.indexOf(initial));
    let ceiling = TIER_ORDER.length - 1;
    let average = 16;
    let slow = 0;
    let fast = 0;
    return {
      get tier() { return TIER_ORDER[index]; },
      sample(milliseconds) {
        if (!(milliseconds > 0) || milliseconds > 1000) return false;
        average += (milliseconds - average) * 0.08;
        slow = average > 23 ? slow + milliseconds : 0;
        fast = average < 17.4 ? fast + 1 : 0;
        if (slow >= 1500 && index > 0) {
          index -= 1;
          ceiling = index;
        } else if (fast >= 1200 && index < ceiling) {
          index += 1;
        } else {
          return false;
        }
        slow = 0;
        fast = 0;
        average = 16;
        return true;
      }
    };
  }

  const colorCache = new Map();
  function rgb(color) {
    if (colorCache.has(color)) return colorCache.get(color);
    const text = String(color || '');
    let result = [0.5, 0.8, 1];
    const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})/iu.exec(text)?.[1];
    if (hex) {
      const full = hex.length === 3 ? [...hex].map(digit => digit + digit).join('') : hex;
      result = [0, 2, 4].map(offset => parseInt(full.slice(offset, offset + 2), 16) / 255);
    } else {
      const channels = /^rgba?\(([^)]+)\)/iu.exec(text)?.[1].split(/[\s,/]+/u).slice(0, 3).map(Number);
      if (channels?.length === 3 && channels.every(Number.isFinite)) result = channels.map(value => value / 255);
    }
    // Squaring approximates linear light and keeps neon hues saturated.
    result = result.map(value => value * value);
    const luminance = (result[0] * 0.3) + (result[1] * 0.55) + (result[2] * 0.15);
    result = result.map(value => mix(value, luminance, 0.3));
    if (colorCache.size > 256) colorCache.clear();
    colorCache.set(color, result);
    return result;
  }

  // Fills `out` with x, y, radius, r, g, b, opacity. Ordered by importance so
  // the per-tier cap drops the least visible sources first.
  function gatherBodies(engine, out, limit, weather, bounds) {
    let count = 0;
    const [left, top, right, bottom] = bounds;
    const add = (x, y, radius, color, power, opacity = 0) => {
      if (count >= limit || !Number.isFinite(x) || !Number.isFinite(y)) return;
      if (x + radius < left || x - radius > right || y + radius < top || y - radius > bottom) return;
      const [r, g, b] = rgb(color);
      out.set([x, y, radius, r * power, g * power, b * power, opacity], count * FLOATS);
      count += 1;
    };
    const w = engine.worldWidth || 1200;
    const h = engine.worldHeight || 800;
    const clock = engine.animationClock || 0;
    const citadel = engine.citadel;
    if (citadel) {
      const critical = citadel.hp / Math.max(1, citadel.maxHp) < 0.3;
      const color = engine.isOverdriveActive ? '#f59e0b' : (critical ? '#ff2a5f' : '#5fe6ff');
      add(citadel.x, citadel.y, Math.max(130, citadel.radius || 0), color, 0.42, 0.02);
    }
    if (weather.strike[2] > 0.02) add(weather.strike[0], weather.strike[1], 34, '#bfe0ff', weather.strike[2] * 9);
    (engine.placedTowers || []).forEach(tower => {
      const firing = tower.animationTimer > 0 ? clamp(tower.animationTimer / 0.34, 0, 1) : 0;
      add(tower.x, tower.y, (tower.radius || 18) * 0.8, TOWER_LIGHTS[tower.type] || '#ffc27a', 0.42 + (firing * 1.4), 0.75);
    });
    (engine.enemies || []).forEach(enemy => {
      if (enemy.isBoss) add(enemy.x, enemy.y, (enemy.radius || 30) * 0.9, enemy.color, 0.7, 0.6);
    });
    (engine.particles || []).forEach(particle => {
      if (Number.isFinite(particle.x1)) {
        const power = clamp((particle.life || 0) * 9, 0, 2.2);
        for (let i = 0; i <= 4; i++) {
          add(mix(particle.x1, particle.x2, i / 4), mix(particle.y1, particle.y2, i / 4), 12, particle.color, power);
        }
      } else if (particle.type === 'gravity_ring' || particle.type === 'sprite_fx') {
        const fade = clamp((particle.life || 0) / (particle.maxLife || 0.35), 0, 1);
        add(particle.x, particle.y, clamp(particle.maxRadius || particle.size || particle.radius || 24, 12, 70) * 0.5, particle.color, fade * 1.3);
      }
    });
    (engine.spawnRoutes || []).forEach(route => {
      const pulse = engine.spawnGatePulses?.[route.side] || 0;
      add(route.spawn.x, route.spawn.y, 26, pulse > 0 ? '#ff2aaf' : '#2ac8ff', 0.4 + (pulse * 1.6));
    });
    // Same anchors as the perimeter braziers and obelisks in drawBattlefieldFloor.
    [[w * 0.25, -42], [w * 0.75, h + 42], [-42, h * 0.75], [w + 42, h * 0.25]].forEach(([x, y], index) => {
      add(x, y, 15, '#ff8a3c', 1.25 + (Math.sin((clock * 7.3) + (index * 2.1)) * Math.sin((clock * 11.7) + index) * 0.3), 0.2);
    });
    [[-38, -38], [w + 38, -38], [-38, h + 38], [w + 38, h + 38]].forEach(([x, y]) => add(x, y, 13, '#22d3ff', 0.55, 0.5));
    (engine.hazards || []).forEach(hazard => add(hazard.x, hazard.y, clamp(hazard.radius || 30, 10, 90), hazard.color, 0.12));
    (engine.powerups || []).forEach(item => add(item.x, item.y, 12, item.type?.color, 0.7));
    (engine.projectiles || []).forEach(shot => add(shot.x, shot.y, 9, shot.color, shot.type === 'flame' ? 0.8 : 1.1));
    (engine.enemyBullets || []).forEach(shot => add(shot.x, shot.y, 9, shot.color, 1));
    return count;
  }

  const lodLevel = (cellPixels, drawnPixels) => (cellPixels > 0 && drawnPixels > 0
    ? clamp(Math.floor(Math.log2(cellPixels / drawnPixels)), 0, 3) : 0);

  // Half-size atlas chain, built at most one level per frame and evicted by
  // least recent use once the tier's memory budget is exceeded.
  function createSpriteLod(createCanvas) {
    const chains = new Map();
    let bytes = 0;
    let frame = 0;
    let built = false;
    const release = (image, chain) => {
      chain.levels.forEach(level => {
        if (!level) return;
        bytes -= level.width * level.height * 4;
        level.width = 0;
        level.height = 0;
      });
      chains.delete(image);
    };
    return {
      get bytes() { return bytes; },
      beginFrame(budget) {
        frame += 1;
        built = false;
        for (const [image, chain] of chains) {
          if (bytes <= budget) break;
          if (chain.usedAt < frame - 1) release(image, chain);
        }
      },
      pick(image, cellPixels, drawnPixels) {
        const wanted = lodLevel(cellPixels, drawnPixels);
        if (wanted === 0) return image;
        const chain = chains.get(image) || { levels: [], usedAt: 0 };
        // Reinserting keeps Map order equal to recency.
        chains.delete(image);
        chains.set(image, chain);
        chain.usedAt = frame;
        if (!chain.levels[wanted] && !built) {
          built = true;
          let source = image;
          for (let level = wanted - 1; level > 0 && source === image; level--) source = chain.levels[level] || image;
          const canvas = createCanvas();
          canvas.width = Math.max(1, Math.round((image.naturalWidth || image.width) / (2 ** wanted)));
          canvas.height = Math.max(1, Math.round((image.naturalHeight || image.height) / (2 ** wanted)));
          const context = canvas.getContext('2d');
          if (!context) return image;
          context.imageSmoothingQuality = 'high';
          context.drawImage(source, 0, 0, canvas.width, canvas.height);
          canvas.src = image.src; // Provenance, for draw diagnostics.
          chain.levels[wanted] = canvas;
          bytes += canvas.width * canvas.height * 4;
        }
        for (let level = wanted; level > 0; level--) if (chain.levels[level]) return chain.levels[level];
        return image;
      }
    };
  }

  function loadPreference() {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return TIER_ORDER.includes(value) ? value : 'auto';
    } catch { return 'auto'; }
  }

  function initialTier() {
    const nav = typeof navigator === 'undefined' ? {} : navigator;
    const coarse = root.matchMedia?.('(pointer: coarse)')?.matches === true;
    return coarse || nav.deviceMemory <= 4 || nav.hardwareConcurrency <= 4 ? 'balanced' : 'high';
  }

  const states = new WeakMap();
  function stateFor(engine) {
    if (!states.has(engine)) {
      states.set(engine, {
        preference: loadPreference(), governor: createGovernor(initialTier()),
        weather: createWeather(), renderer: undefined, softwareTried: false,
        lod: createSpriteLod(() => document.createElement('canvas')),
        bodies: new Float32Array(MAX_BODIES * FLOATS), lastRun: 0, lastFrame: 0, frame: null
      });
    }
    return states.get(engine);
  }

  const tierName = state => (state.preference === 'auto' ? state.governor.tier : state.preference);

  proto.getGraphicsTier = function getGraphicsTier() { return tierName(stateFor(this)); };

  proto.getCanvasPixelRatio = function getCanvasPixelRatio() {
    return clamp(Number(root.devicePixelRatio) || 1, 1, TIERS[this.getGraphicsTier()].pixelRatio);
  };

  proto.setGraphicsPreference = function setGraphicsPreference(value) {
    const state = stateFor(this);
    state.preference = TIER_ORDER.includes(value) ? value : 'auto';
    try { localStorage.setItem(STORAGE_KEY, state.preference); } catch { /* Private mode: session only. */ }
    // An explicit choice may opt into a software WebGL context.
    if (state.preference !== 'auto' && !state.renderer && !state.softwareTried) state.renderer = undefined;
    this.resizeCanvas();
  };

  proto.getSpriteLod = function getSpriteLod(image, cellPixels, worldSize) {
    return stateFor(this).lod.pick(image, cellPixels, worldSize * (this.battlefieldDeviceScale || 1));
  };

  function rendererFor(state) {
    if (state.renderer !== undefined) return state.renderer;
    const allowSoftware = state.preference !== 'auto';
    state.softwareTried = allowSoftware;
    try {
      state.renderer = root.INFERNAL_CITY_ATMOSPHERE_GL?.createRenderer({ allowSoftware }) || null;
    } catch (error) {
      console.warn('Atmosphère WebGL indisponible, météo classique conservée.', error);
      state.renderer = null;
    }
    return state.renderer;
  }

  // Global illumination already supplies most of the halo, so canvas blurs (the
  // costliest 2D operation) shrink with the tier. Blur radii ignore transforms:
  // the pixel ratio keeps their apparent size stable on HiDPI screens.
  function installGlowControl(engine) {
    const ctx = engine.ctx;
    const native = ctx && Object.getOwnPropertyDescriptor(Object.getPrototypeOf(ctx), 'shadowBlur');
    if (!native?.set) return;
    Object.defineProperty(ctx, 'shadowBlur', {
      configurable: true,
      get() { return native.get.call(this); },
      set(value) { native.set.call(this, value * TIERS[engine.getGraphicsTier()].glow * (engine.canvasPixelRatio || 1)); }
    });
  }

  const baseInit = proto.init;
  proto.init = function initGraphics(...args) {
    const result = baseInit.apply(this, args);
    installGlowControl(this);
    const select = document.getElementById('graphics-quality');
    if (select) {
      select.value = stateFor(this).preference;
      select.addEventListener('change', event => this.setGraphicsPreference(event.target.value));
    }
    return result;
  };

  const baseRender = proto.render;
  proto.render = function renderWithGraphics(...args) {
    const state = stateFor(this);
    const now = typeof performance === 'undefined' ? 0 : performance.now();
    if (state.preference === 'auto' && !this.isPaused && state.governor.sample(now - state.lastFrame)) this.resizeCanvas();
    state.lastFrame = this.isPaused ? 0 : now;
    state.lod.beginFrame(TIERS[tierName(state)].lodBytes);
    state.frame = null;
    this.groundPlate = null;
    return baseRender.apply(this, args);
  };

  // Draws one third of the renderer canvas over the world rectangle it covers.
  function blit(engine, frame, index, operation) {
    const { canvas } = frame.renderer;
    const height = canvas.height / 3;
    const [left, top, right, bottom] = frame.view;
    const ctx = engine.ctx;
    ctx.save();
    ctx.globalCompositeOperation = operation;
    // Half-texel inset: bilinear upscaling must not read the neighbouring layer.
    ctx.drawImage(canvas, 0.5, (index * height) + 0.5, canvas.width - 1, height - 1, left, top, right - left, bottom - top);
    ctx.restore();
  }

  proto.renderAtmosphereGround = function renderAtmosphereGround(view) {
    const state = stateFor(this);
    const elapsed = clamp((this.runElapsedSeconds || 0) - state.lastRun, 0, 0.1);
    state.lastRun = this.runElapsedSeconds || 0;
    const { weather } = state;
    const kind = this.waveActive ? this.getActiveTacticalWeather() : 'clear';
    const w = this.worldWidth || 1200;
    const h = this.worldHeight || 800;
    stepWeather(weather, kind, elapsed, {
      still: this.prefersReducedMotion, bounds: [-180, -160, w + 180, h + 160]
    });

    const tier = TIERS[tierName(state)];
    // High-contrast modes keep the plain, evenly lit battlefield.
    if (!tier.atmosphere || !this.hasEnteredAdultExperience || (this.contrastMode || 'default') !== 'default') return false;
    const renderer = rendererFor(state);
    if (!renderer) return false;

    // Camera shake shifts the whole picture: overscan so no unlit edge shows.
    const pad = 2 + ((this.prefersReducedMotion ? 0 : this.cameraShake || 0) / view.scale);
    const bounds = [view.left - pad, view.top - pad, view.right + pad, view.bottom + pad];
    const reach = Math.max(bounds[2] - bounds[0], bounds[3] - bounds[1]) * 0.1;
    const bodyCount = gatherBodies(this, state.bodies, tier.bodies, weather,
      [bounds[0] - reach, bounds[1] - reach, bounds[2] + reach, bounds[3] + reach]);
    const sky = skyAt(this.runElapsedSeconds || 0);
    const grey = (1 - weather.dim) * 2;
    const dim = (value, _, color) => mix(value, (color[0] + color[1] + color[2]) / 3, grey) * weather.dim;
    const still = this.prefersReducedMotion;
    try {
      if (!renderer.render({
        quality: tier, view: bounds, width: this.canvas.width, height: this.canvas.height,
        bodies: state.bodies, bodyCount, arena: [0, 0, w, h], terrain: this.groundPlate,
        camera: [view.worldCenterX, view.worldCenterY], cameraHeight: (view.bottom - view.top) * 1.6,
        sky: {
          sun: sky.sun, sunColor: sky.sunColor.map(dim), ambient: sky.ambient.map(dim),
          fogColor: weather.fogColor, rainColor: weather.rainColor, wind: weather.wind,
          slant: [weather.windSpeed / 260, weather.windSpeed / 700], time: weather.seconds % 3600,
          cover: weather.cover, fog: weather.fog, rain: still ? 0 : weather.rain,
          wetness: weather.wetness, strike: weather.strike
        }
      })) return false;
    } catch (error) {
      console.warn('Atmosphère WebGL interrompue, météo classique conservée.', error);
      state.renderer = null;
      return false;
    }
    state.frame = { renderer, view: bounds };
    blit(this, state.frame, 0, 'multiply');
    blit(this, state.frame, 1, 'color-dodge');
    return true;
  };

  function drawBolt(engine, weather) {
    const [x, y, power] = weather.strike;
    if (power < 0.25) return;
    const ctx = engine.ctx;
    let seed = weather.strikeSeed || 1;
    const random = () => { seed = (seed * 16807) % 2147483647; return (seed / 2147483647) - 0.5; };
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let branch = 0; branch < 3; branch++) {
      let px = x;
      let py = y;
      const heading = (random() * 6.28) + (branch * 2.1);
      ctx.moveTo(px, py);
      for (let step = 0; step < 9; step++) {
        px += (Math.cos(heading) * 15) + (random() * 26);
        py += (Math.sin(heading) * 15) + (random() * 26);
        ctx.lineTo(px, py);
      }
    }
    ctx.strokeStyle = `rgba(96, 165, 250, ${(power * 0.4).toFixed(3)})`;
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = `rgba(224, 242, 254, ${(power * 0.9).toFixed(3)})`;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  }

  // Still below towers, targets, telegraphs and the HUD, like the older overlay.
  proto.renderAtmosphereAir = function renderAtmosphereAir() {
    const state = stateFor(this);
    if (!state.frame) return false;
    blit(this, state.frame, 2, 'source-over');
    drawBolt(this, state.weather);
    return true;
  };

  root.INFERNAL_CITY_GRAPHICS = Object.freeze({
    tiers: TIERS, tierOrder: TIER_ORDER, skyAt, createWeather, stepWeather, createGovernor,
    gatherBodies, lodLevel, createSpriteLod, rgb
  });
})(typeof window !== 'undefined' ? window : globalThis);
