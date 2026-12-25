'use strict';
// Charge le jeu entier hors navigateur et pilote une campagne DLC. Partagé par les tests de chaque pack.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', '..', name), 'utf8');
const SAVE_KEY = 'valkyrie_sweeper_save';
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));

function load({ saved = null, without = [] } = {}) {
  const storage = new Map(saved ? [[SAVE_KEY, JSON.stringify(saved)]] : []);
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({
    window, audio: new Proxy({}, { get: () => () => {} }), console, navigator: {},
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: {
      getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key)
    }
  });
  SCRIPTS.filter(name => !without.includes(name)).forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, HERO_CLASSES, TOWER_TYPES, WEAPONS_DATA, ENEMY_SPRITE_DATA, TOWER_SPRITE_DATA, HERO_SPRITE_DATA, EXPANSION })', context);
  const engine = new globals.GameEngine();
  Object.assign(engine, { canvas: { width: 1200, height: 800, dataset: {} }, updateHUD() {}, triggerLevelUpModal() {}, triggerEvolutionModal() {} });
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  return { ...globals, engine, window, storage, core: window.INFERNAL_CITY_DLC_CAMPAIGNS };
}

function start(campaignId, { hero, wave = 1, launch = false, ...options } = {}) {
  const loaded = load(options);
  const { engine, core } = loaded;
  const pack = core.packs.find(entry => entry.campaign.id === campaignId);
  assert.equal(engine.startDlcCampaign(campaignId, hero || Object.keys(pack.heroes)[0]), true);
  if (wave > 1) {
    assert.equal(engine.restoreRunCheckpoint({ ...engine.createRunCheckpoint(), nextWave: wave, completedWave: wave - 1 }), true);
  }
  engine.isPaused = false;
  if (launch) {
    engine.launchPreparedWave();
    engine.waveSpawnQueue = [];
  }
  return { ...loaded, pack };
}

function build({ engine, TOWER_TYPES }, id, x, y, level = 1, choice = 0) {
  engine.coins = 1e6;
  engine.selectedTowerToBuild = TOWER_TYPES[id];
  const before = engine.placedTowers.length;
  engine.buildSelectedTowerAt(x, y);
  assert.equal(engine.placedTowers.length, before + 1, `${id} se pose en ${x},${y}`);
  const tower = engine.placedTowers[before];
  while (tower.level < level) {
    const result = engine.upgradeDefense(tower);
    if (result.requiresSpecialization) engine.chooseDefenseSpecialization(tower, result.specializationOptions[choice].id);
  }
  return tower;
}

const plain = value => JSON.parse(JSON.stringify(value));
const spawn = (engine, type, x, y) => engine.spawnEnemy(type, 1, { x, y, waypointIndex: 2, countForWave: false });
function step(engine, seconds) {
  for (let index = 0; index < Math.round(seconds * 60); index++) {
    engine.isPaused = false;
    engine.update(1 / 60);
  }
}
function finishWave(engine) {
  engine.enemies = [];
  engine.waveSpawnQueue = [];
  engine.completeWave();
}

module.exports = { read, SAVE_KEY, SCRIPTS, load, start, build, plain, spawn, step, finishWave };
