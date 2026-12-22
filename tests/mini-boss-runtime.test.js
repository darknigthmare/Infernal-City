'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const WAVES = [4, 8, 12, 14];
const SCRIPTS = ['expansion.v1.js', 'characters.v1.js', 'specialization-runtime.v1.js', 'enemy-legions.v1.js',
  'campaign-content.v1.js', 'dlc-packs.v1.js', 'aerial-legions.v1.js', 'game.v9.js', 'gameplay-professional.v1.js',
  'infinitum-runtime.v1.js', 'enemy-legions-runtime.v1.js', 'enemy-legions-professional.v1.js',
  'sprite-completion-approved.v1.js', 'sprite-completion.v1.js', 'aerial-legions-runtime.v1.js',
  'sprite-completion-runtime.v1.js', 'mini-boss-runtime.v1.js'];

// The real engine and the real runtime stack, in page order, without a DOM.
function load(campaignId = 'four_gates') {
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const audio = new Proxy({}, { get: () => () => {} });
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById() { return null; },
    querySelector() { return null; }, querySelectorAll() { return []; }
  };
  const context = vm.createContext({
    window, document, audio, console, navigator: {}, setTimeout, clearTimeout,
    localStorage: { getItem() { return null; }, setItem() {}, removeItem() {} },
    requestAnimationFrame() {}, cancelAnimationFrame() {}
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const { GameEngine, sprites } = vm.runInContext('({ GameEngine, sprites: ENEMY_SPRITE_DATA })', context);
  const engine = new GameEngine();
  engine.canvas = { width: 1200, height: 800 };
  engine.updateHUD = () => {};
  engine.saveProgress = () => {};
  engine.getRunRandom = () => 0.5;
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  engine.activeCampaignId = campaignId;
  return { engine, sprites, window, roster: window.INFERNAL_CITY_MINI_BOSSES.roster };
}

const lieutenants = queue => queue.filter(entry => entry.type.startsWith('lieutenant_'));

function field(engine, roster, index) {
  engine.configureWave(roster[index].wave);
  engine.waveSpawnQueue = [];
  engine.enemies = [];
  engine.placedTowers = [];
  return engine.spawnEnemy(roster[index].id, 0, { x: 300, y: 300 });
}

// Pins everyone in place so a long scenario never reaches the Citadel.
function pin(engine) {
  engine.citadel.radius = 0;
  engine.getEnemyRouteTarget = enemy => ({ x: enemy.x, y: enemy.y });
  engine.enemies.forEach(enemy => { enemy.speed = 0; });
}

function step(engine, seconds) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.1) engine.updateEnemies(0.1);
}

function untilWindup(engine, enemy) {
  for (let guard = 0; guard < 200 && enemy.lieutenant.windup <= 0; guard++) engine.updateEnemies(0.1);
  assert.ok(enemy.lieutenant.windup > 0);
}

test('the roster follows the DLC waves and reuses shipped art', () => {
  const { roster, sprites } = load();
  assert.deepEqual(Array.from(roster, entry => entry.wave), WAVES);
  assert.equal(new Set(Array.from(roster, entry => entry.name)).size, 4);
  roster.forEach(entry => {
    assert.ok(entry.lore && entry.counterplay);
    assert.ok(fs.existsSync(path.join(ROOT, sprites[entry.id].src)));
  });
});

for (const [campaignId, finalWave] of [['four_gates', 15], ['ten_thrones', 20]]) {
  test(`${campaignId}: one lieutenant on waves 4, 8, 12 and 14 only, and it is counted`, () => {
    const { engine, roster } = load(campaignId);
    for (let wave = 1; wave <= finalWave; wave++) {
      engine.configureWave(wave);
      const found = lieutenants(engine.waveSpawnQueue);
      const expected = roster.find(entry => entry.wave === wave);
      assert.deepEqual(Array.from(found, entry => entry.type), expected ? [expected.id] : [], `vague ${wave}`);
      assert.equal(engine.waveSpawnTarget, engine.waveSpawnQueue.length);
      const times = Array.from(engine.waveSpawnQueue, entry => entry.atMs);
      assert.deepEqual(times, [...times].sort((left, right) => left - right));
      if (!expected) continue;
      assert.ok(engine.describeProfessionalWave(wave).includes(expected.name));
      const boss = engine.waveSpawnQueue.find(entry => entry.boss);
      assert.equal(Boolean(boss), campaignId === 'ten_thrones');
      if (boss) assert.ok(found[0].atMs < boss.atMs, 'le lieutenant précède le Trône');
    }
  });
}

test('daily, tower, endless and boss-hunt waves never receive a lieutenant', () => {
  const modes = {
    daily: engine => { engine.dailyChallenge = { id: 'daily', waveScriptId: 'siege_15' }; },
    endless: engine => { engine.endlessMode = true; },
    hunt: engine => { engine.activeCampaignId = 'ten_thrones'; engine.activeBossHuntId = 'ossuary'; },
    tower: () => {}
  };
  Object.entries(modes).forEach(([mode, setup]) => {
    const { engine } = load();
    setup(engine);
    WAVES.forEach(wave => {
      engine.configureWave(wave, mode === 'tower' ? { towerMode: true } : {});
      assert.equal(lieutenants(engine.waveSpawnQueue).length, 0, `${mode} ${wave}`);
    });
  });
});

test('the lieutenant is not a boss, scales with the wave and is lighter beside a Throne', () => {
  const { engine, roster } = load();
  const enemy = field(engine, roster, 0);
  assert.equal(enemy.isBoss, false);
  assert.equal(enemy.isMiniBoss, true);
  assert.equal(engine.bossSpawnedThisWave, false);
  assert.ok(Math.abs(enemy.maxHp - roster[0].stats.hp * 1.3) < 0.01);
  engine.waveSpawnQueue = [{ type: 'ossuary', boss: true, atMs: 1 }];
  const vanguard = engine.spawnEnemy(roster[0].id, 0);
  assert.ok(Math.abs(vanguard.maxHp - enemy.maxHp * 0.85) < 0.01);
  const coins = engine.coins;
  engine.killEnemy(enemy);
  assert.ok(engine.coins > coins);
  assert.deepEqual(Array.from(engine.defeatedBossIds), []);
});

test('Brann guards nearby troops until his shield breaks, then staggers', () => {
  const { engine, roster } = load();
  const brann = field(engine, roster, 0);
  const hit = (x, options) => {
    const ally = engine.spawnEnemy('swarmer', 0, { x, y: 300, hpMultiplier: 20, ...options });
    const before = ally.hp;
    engine.damageEnemy(ally, 100);
    return Math.round(before - ally.hp);
  };
  assert.equal(hit(350), 55);
  assert.equal(hit(700), 100, 'hors de l’aura');
  assert.equal(hit(350, { isBoss: true }), 100, 'un boss n’est jamais protégé');
  engine.damageEnemy(brann, brann.shield + 40);
  assert.equal(brann.shield, 0);
  assert.ok(brann.stunTimer >= 2.5);
  assert.equal(hit(350), 90, 'seul le commandement subsiste');
  engine.killEnemy(brann);
  assert.equal(hit(350), 100);
});

test('Tysha stops to call, then hastens only nearby troops without touching their base speed', () => {
  const { engine, roster } = load();
  const tysha = field(engine, roster, 1);
  step(engine, 2);
  assert.equal(tysha.lieutenant.windup, 0, 'aucun appel sans troupe à lancer');
  engine.spawnEnemy('brute', 0, { x: tysha.x, y: tysha.y });
  untilWindup(engine, tysha);
  const { x, y } = tysha;
  const speed = tysha.speed;
  engine.updateEnemies(0.1);
  assert.deepEqual([tysha.x, tysha.y, tysha.speed], [x, y, speed]);
  step(engine, 1.8);
  assert.ok(tysha.lieutenant.active > 0);
  const near = engine.spawnEnemy('swarmer', 0, { x: tysha.x + 20, y: tysha.y });
  const far = engine.spawnEnemy('swarmer', 0, { x: tysha.x + 400, y: tysha.y });
  const origins = [near, far].map(enemy => ({ enemy, x: enemy.x, y: enemy.y, speed: enemy.speed }));
  engine.updateEnemies(0.1);
  const [nearMove, farMove] = origins.map(entry => Math.hypot(entry.enemy.x - entry.x, entry.enemy.y - entry.y) / entry.speed);
  assert.ok(Math.abs(nearMove / farMove - 1.5) < 0.001);
  origins.forEach(entry => assert.equal(entry.enemy.speed, entry.speed));
});

test('Orsk silences towers inside the announced circle; a stun or focused fire cancels it', () => {
  const { engine, roster } = load();
  const orsk = field(engine, roster, 2);
  pin(engine);
  const tower = (dx, extra) => ({ x: orsk.x + dx, y: orsk.y, hp: 100, maxHp: 100, disabledTimer: 0, ...extra });
  const inside = tower(100), outside = tower(300), warded = tower(60, { stunIgnoresRemaining: 1 });
  engine.placedTowers = [outside];
  step(engine, 3);
  assert.equal(orsk.lieutenant.windup, 0, 'aucun glas sans tourelle à portée');
  engine.placedTowers.push(inside, warded);
  untilWindup(engine, orsk);
  assert.equal(inside.disabledTimer, 0, 'aucun effet pendant le télégraphe');
  step(engine, 2.6);
  assert.equal(inside.disabledTimer, 2.5);
  assert.equal(outside.disabledTimer, 0);
  assert.equal(warded.disabledTimer, 0);
  assert.equal(warded.stunIgnoresRemaining, 0);

  inside.disabledTimer = 0;
  untilWindup(engine, orsk);
  engine.applyEnemyStun(orsk, 1);
  engine.updateEnemies(0.1);
  assert.equal(orsk.lieutenant.windup, 0);
  untilWindup(engine, orsk);
  engine.damageEnemy(orsk, orsk.maxHp * 0.45);
  step(engine, 3);
  assert.equal(inside.disabledTimer, 0);
});

test('Veyr calls at most three groups, none of which count toward the wave target', () => {
  const { engine, roster } = load();
  const veyr = field(engine, roster, 3);
  pin(engine);
  const counted = engine.enemiesSpawnedThisWave;
  step(engine, 80);
  assert.equal(veyr.lieutenant.calls, 3);
  assert.equal(engine.enemies.length, 1 + 9);
  assert.equal(engine.enemiesSpawnedThisWave, counted);
});

test('time freeze holds the channel and conversion ends the command', () => {
  const { engine, roster } = load();
  const orsk = field(engine, roster, 2);
  engine.placedTowers = [{ x: orsk.x, y: orsk.y, hp: 100, maxHp: 100 }];
  untilWindup(engine, orsk);
  const { windup } = orsk.lieutenant;
  engine.freezeTimer = 5;
  engine.updateEnemies(0.5);
  assert.equal(orsk.lieutenant.windup, windup);
  engine.freezeTimer = 0;
  orsk.convertedTimer = 5;
  engine.updateEnemies(0.1);
  assert.equal(orsk.lieutenant.windup, 0);
});

test('every lieutenant wave completes once, after the lieutenant falls', () => {
  for (const campaignId of ['four_gates', 'ten_thrones']) {
    for (const wave of WAVES) {
      const { engine } = load(campaignId);
      let completions = 0;
      engine.completeWave = function complete() { completions++; this.waveActive = false; this.waveIntermissionTimer = 99; };
      engine.configureWave(wave);
      let lieutenant = null;
      for (let guard = 0; guard < 4000 && engine.waveActive; guard++) {
        engine.updateSpawns(0.1);
        lieutenant ||= engine.enemies.find(enemy => enemy.isMiniBoss);
        engine.enemies.filter(enemy => enemy !== lieutenant).forEach(enemy => { enemy.legionRevived = true; engine.killEnemy(enemy); });
        if (engine.waveSpawnQueue.length === 0 && engine.enemies.length === 1 && engine.enemies[0] === lieutenant) {
          engine.updateSpawns(0.1);
          assert.equal(completions, 0, 'la vague attend le lieutenant');
          engine.killEnemy(lieutenant);
        }
      }
      assert.ok(lieutenant);
      assert.equal(completions, 1, `${campaignId} ${wave}`);
    }
  }
});

test('resuming a checkpoint before a lieutenant wave brings the lieutenant back', () => {
  const { engine } = load();
  engine.configureWave(3);
  const checkpoint = engine.createRunCheckpoint();
  assert.equal(checkpoint.nextWave, 4);
  assert.equal(engine.restoreRunCheckpoint(JSON.parse(JSON.stringify(checkpoint))), true);
  assert.equal(engine.wave, 4);
  assert.equal(lieutenants(engine.waveSpawnQueue).length, 1);
  assert.equal(engine.waveSpawnTarget, engine.waveSpawnQueue.length);
});

test('the runtime is shipped by the page, the service worker and the syntax check', () => {
  const html = read('index.html');
  const at = name => html.indexOf(`src="${name}"`);
  assert.ok(at('mini-boss-runtime.v1.js') > at('enemy-legions-professional.v1.js'));
  assert.ok(at('pwa.v4.js') > at('mini-boss-runtime.v1.js'));
  assert.ok(read('sw.js').includes("'./mini-boss-runtime.v1.js'"));
  assert.ok(read('package.json').includes('node --check mini-boss-runtime.v1.js'));
});
