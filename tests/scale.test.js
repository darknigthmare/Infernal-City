'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));

function load() {
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => []
  };
  const context = vm.createContext({
    window, document, audio: new Proxy({}, { get: () => () => {} }), console, navigator: {},
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext(
    '({ GameEngine, TOWER_TYPES, TOWER_SPRITE_DATA, ENEMY_SPRITE_DATA, SPAWN_GATE_WORLD_SIZE, MIN_HERO_SCREEN_SIZE, MIN_BOSS_SCREEN_SIZE })', context
  );
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  engine.updateHUD = () => {};
  return { ...globals, engine, window };
}

// Silhouette of a painted body, in world pixels, from the measured reference cell.
const measured = new Map(JSON.parse(read('docs/art-generation/completion-v1/draw-scales.json')).assets.map(asset => [asset.key, asset]));

test('scale: every map keeps Citadel > gate > boss, and never shrinks the Citadel', () => {
  const { engine, window, SPAWN_GATE_WORLD_SIZE } = load();
  const maps = Object.keys(window.INFERNAL_CITY_EXPANSION.worldLayouts);
  assert.ok(maps.length >= 8, `${maps.length} maps`);
  maps.forEach(id => {
    engine.applyWorldLayout(id, { force: true, repositionUnits: false });
    assert.ok(engine.citadel.radius * 2 >= 312, `${id}: citadel ${engine.citadel.radius}`);
    assert.ok(engine.citadel.radius * 2 > SPAWN_GATE_WORLD_SIZE * 2, id);
  });
});

test('scale: every unit family stays inside its band (cell, world pixels)', () => {
  const { engine, ENEMY_SPRITE_DATA, SPAWN_GATE_WORLD_SIZE, TOWER_SPRITE_DATA } = load();
  const drawn = (id, boss) => ENEMY_SPRITE_DATA[id].size * (boss ? 1 : engine.unitVisualScale);
  const band = (ids, low, high, boss = false) => ids.forEach(id => {
    const size = drawn(id, boss);
    assert.ok(size >= low && size <= high, `${id}: ${size.toFixed(1)} outside ${low}-${high}`);
  });
  const all = Object.keys(ENEMY_SPRITE_DATA);
  const starts = prefix => all.filter(id => id.startsWith(prefix));
  const legions = /^(bioforge|ossuary|void|infernal|shadow|plague|dreadtide|quantum|ash|nightmare)_/u;
  assert.equal(starts('lieutenant_').length, 4);
  assert.equal(starts('air_').length, 10);
  assert.equal(all.filter(id => legions.test(id)).length, 50);
  band(['leviathan'], 180, 190, true);
  band(['hellwarden', 'xyra', 'ossuary', 'nhalzara', 'astarra', 'umbrael', 'pestifera', 'vexara', 'kalix', 'malika', 'noctis'], 110, 156, true);
  band(starts('lieutenant_'), 86, 92);
  band(['breach_carrier'], 54, 60);
  band(starts('saboteur_'), 36, 56);
  band([...starts('air_'), 'flying'], 34, 40);
  band(['swarmer', 'runner', 'brute', 'bulwark', 'artillery', 'splitter', ...all.filter(id => legions.test(id))], 22, 62);
  Object.entries(TOWER_SPRITE_DATA).forEach(([id, data]) => {
    const size = data.size * engine.unitVisualScale;
    assert.ok(size >= 29 && size <= 44, `${id}: ${size.toFixed(1)}`);
  });
  assert.ok(SPAWN_GATE_WORLD_SIZE > drawn('lieutenant_glas'), 'a mini-boss fits through its gate');
});

test('scale: on small screens the commander stays below the boss floor', () => {
  const { MIN_HERO_SCREEN_SIZE, MIN_BOSS_SCREEN_SIZE } = load();
  assert.ok(MIN_HERO_SCREEN_SIZE < MIN_BOSS_SCREEN_SIZE * 0.8);
});

test('scale: defenses stand upright, mirror toward their target and sit on their hitbox', () => {
  const { engine, TOWER_SPRITE_DATA, window } = load();
  Object.entries(TOWER_SPRITE_DATA).forEach(([id, data]) => assert.notEqual(data.rotate, true, `${id} must not tumble`));
  assert.equal(engine.isTowerMirrored({ id: 'vulcan_turret', facingAngle: 0 }), true, 'the Vulcan is painted facing left');
  assert.equal(engine.isTowerMirrored({ id: 'cryo_cannon', facingAngle: 0 }), false);
  assert.equal(engine.isTowerMirrored({ id: 'cryo_cannon', facingAngle: Math.PI }), true);
  assert.equal(engine.isTowerMirrored({ id: 'tesla_spire', facingAngle: Math.PI }), false, 'a symmetric body never flips');
  const completion = window.INFERNAL_CITY_SPRITE_COMPLETION;
  [...measured.values()].filter(asset => /^(towers|enemies)\//u.test(asset.key)).forEach(asset => {
    assert.equal(asset.drawAnchor?.length, 4, `${asset.key} has a measured anchor`);
    assert.deepEqual([...completion.approved(asset.key).drawAnchor], asset.drawAnchor, asset.key);
  });
});
