'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');

function load({ stored = null, devicePixelRatio = 1, renderer = null } = {}) {
  const storage = new Map(stored ? [['infernal_city_graphics_v1', stored]] : []);
  const requests = [];
  const window = {
    devicePixelRatio, addEventListener() {}, removeEventListener() {},
    INFERNAL_CITY_ATMOSPHERE_GL: { createRenderer(options) { requests.push(options); return renderer; } }
  };
  const context = vm.createContext({
    window, console, navigator: { hardwareConcurrency: 8 }, performance,
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
    document: { readyState: 'loading', addEventListener() {}, getElementById() { return null; }, createElement() { return {}; } },
    requestAnimationFrame() {}, audio: new Proxy({}, { get() { return () => {}; } })
  });
  vm.runInContext(`${read('game.v9.js')}\n;globalThis.testGame = GameEngine;`, context);
  vm.runInContext(read('graphics-runtime.v1.js'), context);
  const engine = Object.create(context.testGame.prototype);
  return { api: window.INFERNAL_CITY_GRAPHICS, engine, storage, requests };
}

function run(api, state, kind, seconds, options) {
  for (let i = 0; i < seconds * 20; i++) api.stepWeather(state, kind, 0.05, options);
}

test('la météo évolue par transitions, mouille puis sèche les rues', () => {
  const { api } = load();
  const state = api.createWeather();
  api.stepWeather(state, 'acid_rain', 0.05);
  assert.ok(state.rain < 0.05, 'aucun changement brutal');
  run(api, state, 'acid_rain', 25);
  assert.ok(state.rain > 0.95);
  assert.equal(state.wetness, 1);
  run(api, state, 'clear', 20);
  assert.ok(state.rain < 0.05);
  assert.ok(state.wetness > 0.3, 'les flaques survivent à l’averse');
  run(api, state, 'clear', 60);
  assert.equal(state.wetness, 0);
});

test('la foudre respecte cinq secondes d’intervalle et disparaît en mouvement réduit', () => {
  const { api } = load();
  const state = api.createWeather();
  const options = { bounds: [0, 0, 100, 100], random: () => 0 };
  run(api, state, 'ion_storm', 10, options);
  const strikes = [];
  let before = 0;
  for (let i = 0; i < 1200; i++) {
    api.stepWeather(state, 'ion_storm', 0.05, options);
    if (state.strike[2] > before) strikes.push(i * 0.05);
    before = state.strike[2];
  }
  assert.ok(strikes.length >= 5);
  strikes.slice(1).forEach((time, index) => assert.ok(time - strikes[index] >= 4.9));

  const still = api.createWeather();
  run(api, still, 'ion_storm', 30, { ...options, still: true });
  assert.equal(still.strike[2], 0);
  assert.deepEqual([...still.wind], [0, 0]);
});

test('le cycle du ciel est continu et garde une direction de lumière normalisée', () => {
  const { api } = load();
  let previous = api.skyAt(0);
  for (let time = 1; time <= 480; time++) {
    const sky = api.skyAt(time);
    assert.ok(Math.abs(Math.hypot(...sky.sun) - 1) < 1e-9);
    assert.ok(sky.sun[2] >= 0.39);
    sky.ambient.forEach((value, index) => assert.ok(Math.abs(value - previous.ambient[index]) < 0.02));
    previous = sky;
  }
});

test('le régulateur baisse vite, remonte lentement et n’oscille pas', () => {
  const { api } = load();
  const governor = api.createGovernor('high');
  const feed = (milliseconds, frames) => { for (let i = 0; i < frames; i++) governor.sample(milliseconds); };
  feed(5000, 200);
  assert.equal(governor.tier, 'high', 'un onglet suspendu n’est pas une lenteur');
  feed(40, 60);
  assert.equal(governor.tier, 'balanced');
  feed(16.6, 5000);
  assert.equal(governor.tier, 'balanced', 'un niveau déjà trop lourd n’est pas retenté');
  feed(600, 6);
  assert.equal(governor.tier, 'low', 'une machine très lente descend aussi');
  const fast = api.createGovernor('high');
  for (let i = 0; i < 1300; i++) fast.sample(8);
  assert.equal(fast.tier, 'ultra');
});

test('le LOD construit un niveau par image, le réutilise et respecte son budget', () => {
  const { api } = load();
  assert.deepEqual([256, 100, 64, 10].map(size => api.lodLevel(256, size)), [0, 1, 2, 3]);
  let created = 0;
  const lod = api.createSpriteLod(() => { created += 1; return { getContext: () => ({ drawImage() {} }) }; });
  const a = { naturalWidth: 1024, naturalHeight: 256 };
  const b = { naturalWidth: 1024, naturalHeight: 256 };
  lod.beginFrame(1e9);
  assert.equal(lod.pick(a, 256, 256), a);
  const half = lod.pick(a, 256, 128);
  assert.equal(half.width, 512);
  assert.equal(lod.pick(b, 256, 128), b, 'une seule construction par image affichée');
  lod.beginFrame(1e9);
  assert.equal(lod.pick(a, 256, 128), half);
  assert.equal(lod.pick(b, 256, 128).width, 512);
  assert.equal(created, 2);
  assert.equal(lod.bytes, 2 * 512 * 128 * 4);
  lod.beginFrame(0);
  assert.ok(lod.bytes > 0, 'les niveaux de l’image précédente restent disponibles');
  lod.beginFrame(0);
  assert.equal(lod.bytes, 0);
});

test('les sources lumineuses lisent l’état de jeu sans le modifier et respectent la limite', () => {
  const { api } = load();
  const engine = {
    worldWidth: 1200, worldHeight: 800, animationClock: 1, citadel: { x: 600, y: 400, hp: 100, maxHp: 500 },
    placedTowers: [{ x: 300, y: 300, radius: 18, type: 'flame', animationTimer: 0.3 }],
    projectiles: Array.from({ length: 400 }, (_, i) => ({ x: i, y: 10, color: '#0ff' })),
    particles: [{ x1: 0, y1: 0, x2: 100, y2: 0, life: 0.2, color: 'rgba(255, 0, 0, 0.5)' }],
    enemies: [{ x: 5, y: 5, color: '#ffffff' }, { x: 9000, y: 5, isBoss: true, color: '#ffffff' }]
  };
  const before = JSON.stringify(engine);
  const bodies = new Float32Array(96 * 7);
  assert.equal(api.gatherBodies(engine, bodies, 96, api.createWeather(), [-300, -200, 1500, 1000]), 96);
  assert.equal(JSON.stringify(engine), before);
  assert.ok(bodies.every(value => Number.isFinite(value) && value >= -300));
  assert.ok(bodies[3] > bodies[5], 'la citadelle critique éclaire en rouge');
});

test('la préférence graphique est validée, locale à l’appareil et règle la densité du canvas', () => {
  const { engine, storage } = load({ stored: 'nimporte', devicePixelRatio: 3 });
  engine.resizeCanvas = () => {};
  assert.equal(engine.getGraphicsTier(), 'high');
  assert.equal(engine.getCanvasPixelRatio(), 1.5);
  engine.setGraphicsPreference('ultra');
  assert.equal(engine.getCanvasPixelRatio(), 2);
  assert.equal(storage.get('infernal_city_graphics_v1'), 'ultra');
  engine.setGraphicsPreference('pirate');
  assert.equal(storage.get('infernal_city_graphics_v1'), 'auto');
});

test('sans WebGL ou en contraste renforcé, la météo classique reprend la main', () => {
  const view = { left: 0, top: 0, right: 1200, bottom: 800, scale: 1, worldCenterX: 600, worldCenterY: 400 };
  const { engine, requests } = load();
  Object.assign(engine, { hasEnteredAdultExperience: true, canvas: { width: 1200, height: 800 } });
  assert.equal(engine.renderAtmosphereGround(view), false);
  assert.equal(engine.renderAtmosphereAir(), false);
  assert.equal(engine.renderAtmosphereGround(view), false);
  assert.equal(requests.length, 1, 'un échec n’est pas retenté à chaque image');
  assert.equal(requests[0].allowSoftware, false);

  const contrasted = load({ renderer: { render() { throw new Error('ne doit pas dessiner'); } } });
  Object.assign(contrasted.engine, { hasEnteredAdultExperience: true, contrastMode: 'high', canvas: {} });
  assert.equal(contrasted.engine.renderAtmosphereGround(view), false);
  assert.equal(contrasted.requests.length, 0);
});

test('le moteur graphique est chargé après le jeu et disponible hors ligne', () => {
  const html = read('index.html');
  const order = ['game.v9.js', 'atmosphere-gl.v1.js', 'graphics-runtime.v1.js', 'pwa.v4.js'].map(name => html.indexOf(`src="${name}"`));
  assert.deepEqual(order, [...order].sort((a, b) => a - b));
  assert.ok(order.every(position => position > 0));
  ['./atmosphere-gl.v1.js', './graphics-runtime.v1.js'].forEach(name => assert.ok(read('sw.js').includes(`'${name}'`)));
});
