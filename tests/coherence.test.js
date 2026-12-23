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
  const nodes = {};
  const document = {
    readyState: 'loading', addEventListener() {}, getElementById: id => nodes[id] || null, querySelector: () => null, querySelectorAll: () => []
  };
  const context = vm.createContext({
    window, document, audio: new Proxy({}, { get: () => () => {} }), console, navigator: {},
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, TOWER_TYPES, HERO_CLASSES })', context);
  const engine = new globals.GameEngine();
  engine.canvas = { width: 1200, height: 800, dataset: {} };
  engine.updateHUD = () => {};
  engine.saveProgress = () => {};
  engine.triggerLevelUpModal = () => {};
  engine.getRunRandom = () => 0.5;
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  return { ...globals, engine, window, nodes };
}

const unit = (over = {}) => ({
  type: 'runner', x: 0, y: 0, hp: 5000, maxHp: 5000, shield: 0, radius: 16, damage: 20, traits: [],
  stunTimer: 0, slowTimer: 0, markedTimer: 0, stealthTimer: 0, ...over
});

test('coherence: the ten throne waves are named after the Throne that closes them', () => {
  const { window } = load();
  const waves = window.INFERNAL_CITY_CAMPAIGN_CONTENT.tenThronesWaves;
  const names = {
    xyra: 'Xyra', ossuary: 'Ossuary', nhalzara: 'Nhal’Zara', astarra: 'Astarra', umbrael: 'Umbrael',
    pestifera: 'Pestifera', vexara: 'Vexara', kalix: 'Kali-X', malika: 'Malika', noctis: 'Noctis'
  };
  const schedule = Object.entries(window.INFERNAL_CITY_CHARACTERS.campaigns.ten_thrones.bossSchedule || {});
  const bosses = schedule.length === 10 ? schedule.map(([, id]) => id.bossId || id) : Object.keys(names);
  bosses.forEach((boss, index) => {
    [waves[index * 2], waves[(index * 2) + 1]].forEach(wave => assert.ok(wave.name.includes(names[boss]), `${wave.number} ${wave.name}`));
  });
});

test('coherence: the six founders present the power their kit fires', () => {
  const { HERO_CLASSES, window } = load();
  Object.entries(window.INFERNAL_CITY_EXPANSION.heroKits).forEach(([id, kit]) => {
    assert.equal(HERO_CLASSES[id].abilityName, kit.active.name);
    assert.equal(HERO_CLASSES[id].abilityDesc, kit.active.description);
    assert.equal(HERO_CLASSES[id].cooldown * 1000, kit.active.cooldownMs);
  });
});

test('coherence: legion ranks count as heavy, elite and flying for powers and specializations', () => {
  const { engine } = load();
  const heavy = unit({ type: 'bioforge_carapace', traits: ['ground', 'heavy'] });
  const elite = unit({ type: 'void_horizon_oracle', traits: ['floating', 'elite'] });
  assert.equal(engine.isHeavyEnemy(heavy), true);
  assert.equal(engine.isSpecialistEnemy(heavy), true);
  assert.equal(engine.isSpecialistEnemy(elite), true);
  assert.equal(engine.isSpecialistEnemy(unit({ type: 'brute' })), false);
  assert.equal(engine.isEnemyFlying(unit({ type: 'void_mote', traits: ['flying'] })), true);
  assert.equal(engine.isEnemyFlying(elite), false);
});

test('coherence: cascade, thermobaric charge and solar grid do what they announce', () => {
  const { engine, TOWER_TYPES } = load();
  const place = (id, specializationId) => {
    const defense = engine.createPlacedDefense(TOWER_TYPES[id], 300, 300);
    defense.level = 2; defense.specializationId = specializationId; defense.damage = 10; defense.effectPower = 1;
    return defense;
  };
  const emp = place('emp_tower', 'emp_chain_pulse');
  engine.placedTowers = [emp];
  engine.enemies = Array.from({ length: 9 }, (_, index) => unit({ x: 320 + (index * 10), y: 300 }));
  engine.fireTower(emp, engine.enemies[0]);
  assert.equal(engine.enemies.filter(enemy => enemy.stunTimer > 0).length, 5);

  const mine = place('napalm_mine', 'napalm_thermobaric');
  engine.placedTowers = [mine];
  engine.enemies = [unit({ x: 330, y: 300 })];
  engine.updatePlacedTowers(0.016);
  assert.ok(engine.enemies[0].x > 400, `survivor thrown to ${engine.enemies[0].x}`);

  const orbital = place('orbital_beam', 'orbital_solar_grid');
  engine.placedTowers = [orbital];
  engine.enemies = [unit({ x: 500, y: 300 }), unit({ x: 400, y: 330 })];
  engine.fireTower(orbital, engine.enemies[0]);
  assert.ok(engine.enemies[1].hp < 5000 || orbital.range < 100, 'the grid widens each beam');
});

test('coherence: Selene slows as written and Rin detonates full embers', () => {
  const { engine, HERO_CLASSES } = load();
  engine.selectedHero = HERO_CLASSES.rin;
  const burning = unit({ x: 60, y: 60, rinEmberStacks: 5, armorBreakTimer: 3 });
  const cool = unit({ x: 700, y: 60, rinEmberStacks: 1, armorBreakTimer: 3 });
  engine.enemies = [burning, cool];
  engine.applySelectedHeroUltimate();
  assert.ok(burning.hp < 5000);
  assert.equal(cool.hp, 5000);

  engine.selectedHero = HERO_CLASSES.selene;
  const target = unit({ x: engine.citadel.x + 300, y: engine.citadel.y });
  engine.enemies = [target];
  engine.isGameplayInputBlocked = () => false;
  engine.activeHeroTargeting = { heroId: 'selene', ability: engine.getHeroKit('selene').active };
  engine.executeHeroAbilityAt(target.x, target.y);
  assert.equal(target.slowSpeedMultiplier, 0.52);
});

test('coherence: story dispatches stay inside their own campaign', () => {
  const { engine, nodes } = load();
  const node = () => ({ classList: { add() {}, remove() {}, contains: () => false }, dataset: {}, offsetWidth: 0, textContent: '' });
  ['comms-transmission', 'comms-callsign', 'comms-line-txt'].forEach(id => { nodes[id] = node(); });
  const line = (over = {}) => {
    Object.assign(engine, { wave: 1, activeCampaignId: null, isTowerMode: false, dailyChallenge: null, endlessMode: false, activeBossHuntId: null }, over);
    engine.showCommanderComms('wave_start');
    return nodes['comms-line-txt'].textContent;
  };
  assert.match(line(), /^Quatre Portes/u);
  assert.match(line({ activeCampaignId: 'ten_thrones' }), /^Ouverture des Dix Trônes/u);
  [{ dailyChallenge: {} }, { endlessMode: true }, { isTowerMode: true }, { activeBossHuntId: 'xyra' }]
    .forEach(mode => assert.doesNotMatch(line(mode), /Quatre Portes|Dix Trônes/u));
});

test('coherence: the shell speaks French and never shows HP or build jargon', () => {
  const html = read('index.html').replace(/<!--[\s\S]*?-->/gu, '').replace(/<script[\s\S]*?<\/script>/gu, '');
  const text = html.replace(/<[^>]+>/gu, ' ');
  [/\bHP\b/u, /\bruns?\b/iu, /backup/iu, /gameplay/iu].forEach(term => assert.doesNotMatch(text, term));
});

test('balance: Umbrael always stays hittable between two veils', () => {
  const { engine } = load();
  const definition = engine.getBossDefinition('umbrael');
  const boss = unit({ type: 'umbrael', isBoss: true, patternIndex: 0 });
  let visible = 0;
  for (let time = 0; time < 40; time += 0.1) {
    if (Math.round(time * 10) % 11 === 0) { boss.patternIndex++; engine.applyBossSignature(boss, definition, 3, 'pattern'); }
    if (boss.stealthTimer > 0) boss.stealthTimer = Math.max(0, boss.stealthTimer - 0.1);
    else { visible += 0.1; boss.veilCooldown = Math.max(0, (boss.veilCooldown || 0) - 0.1); }
  }
  assert.ok(visible > 14, `visible ${visible.toFixed(1)} s out of 40`);
});

test('balance: overlapping boss zones wear a defense down once per tick', () => {
  const { engine, TOWER_TYPES } = load();
  const defense = engine.createPlacedDefense(TOWER_TYPES.vulcan_turret, 300, 300);
  engine.placedTowers = [defense];
  const before = defense.hp;
  engine.bossHazards = Array.from({ length: 4 }, () => ({ x: 300, y: 300, radius: 80, damage: 10, life: 5, tickTimer: 0.6, color: '#fff' }));
  engine.updateBossHazards(0.016);
  assert.equal(defense.hp, before - 10);
});

test('balance: Dix Trônes softens boss volleys and its first Thrones, other campaigns do not', () => {
  const { engine } = load();
  const hit = campaignId => {
    engine.activeCampaignId = campaignId;
    engine.citadel.hp = engine.citadel.maxHp = 500;
    engine.enemyBullets = [{ x: engine.citadel.x, y: engine.citadel.y, vx: 0, vy: 0, damage: 20, radius: 8, bossPhase: 1, color: '#fff' }];
    engine.updateEnemyBullets(0.016);
    return 500 - engine.citadel.hp;
  };
  assert.ok(Math.abs(hit('ten_thrones') - (hit(null) * 0.24)) < 1e-6);
  const ramp = engine.getCampaignDefinition('ten_thrones').bossSchedule.map(entry => entry.hpMultiplier);
  assert.deepEqual([...ramp], [0.5, 0.6, 0.75, 0.9, 0.65, 0.8, 0.5, 0.75, 0.7, 0.85]);

  engine.startNewGame({ campaignId: 'ten_thrones' });
  assert.equal(engine.coins, 620);
  engine.wave = 2;
  engine.waveActive = true;
  engine.citadel.hp = 100;
  engine.completeWave();
  assert.ok(engine.citadel.hp >= 100 + (engine.citadel.maxHp * 0.25));
  engine.startNewGame({ campaignId: 'four_gates' });
  assert.equal(engine.coins, 220);
});

test('coherence: the skill button advertises a key that really arms the skill', () => {
  const game = read('game.v9.js');
  const advertised = [...`${game}${read('index.html')}`.matchAll(/\[([A-Z])\](?: \$\{this\.selectedHero|\+| Interception)/gu)].map(match => match[1]);
  assert.ok(advertised.length >= 4);
  assert.deepEqual([...new Set(advertised)], ['E']);
  assert.match(game, /e\.key === 'e' \|\| e\.key === 'E'\)\) \{[\s\S]{0,200}this\.triggerHeroAbility\(\)/u);
});
