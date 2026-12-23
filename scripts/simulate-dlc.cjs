'use strict';
// Joueur automatique des campagnes DLC : mesure le taux de victoire par difficulté.
//   node scripts/simulate-dlc.cjs <campaignId> [parties=40] [graine=1] [difficultés=story,standard,nightmare]
// Il pose des tours près des routes, les améliore jusqu’au niveau 3, lance pouvoir et ultime, choisit ses
// montées de niveau. Une règle à jouer à la main (sas, vannes…) se décrit dans scripts/dlc-pilots/<campaignId>.cjs :
//   module.exports = (engine, run) => { … }   appelé deux fois par seconde pendant les vagues.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = process.env.DLC_SIM_ROOT || path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const DT = 1 / 30;
const MAX_LEVEL = 3;
const POOL = ['vulcan_turret', 'plasma_mortar', 'railgun_pylon', 'tesla_spire', 'missile_pod', 'cryo_cannon', 'sawblade_turret', 'orbital_beam',
  'flame_trap', 'acid_trap', 'bio_siphon', 'emp_tower', 'sonic_cannon', 'gravity_well', 'laser_drone'];
// Un joueur moyen, pas un optimiseur : emplacements corrects sans plus, réflexes d’environ deux secondes.
const SPOTS = Number(process.env.SPOTS || 60);
const REFLEX = Number(process.env.REFLEX || 0.25);

function mulberry(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function load() {
  const scripts = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
    .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({
    window, console, navigator: {}, audio: new Proxy({}, { get: () => () => {} }),
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  });
  scripts.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext('({ GameEngine, TOWER_TYPES, Math })', context);
  return { ...globals, window, seed: value => { globals.Math.random = mulberry(value); } };
}

const world = load();

function samplesOf(engine) {
  return engine.spawnRoutes.flatMap(({ polyline }) => polyline.slice(1).flatMap((to, index) => {
    const from = polyline[index];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    return Array.from({ length: Math.ceil(length / 24) }, (_, step) => ({
      x: from.x + ((to.x - from.x) * step * 24) / length, y: from.y + ((to.y - from.y) * step * 24) / length
    }));
  })).filter(point => point.x > -60 && point.x < 1260 && point.y > -60 && point.y < 860);
}

function spotFor(engine, type, random) {
  const road = samplesOf(engine);
  const spots = [];
  for (let x = 110; x <= 1090; x += 34) {
    for (let y = 85; y <= 715; y += 34) {
      if (!engine.validateDefensePlacement(x, y).ok) continue;
      const near = engine.placedTowers.filter(tower => Math.hypot(tower.x - x, tower.y - y) < 120).length;
      spots.push({ x, y, score: road.filter(point => Math.hypot(point.x - x, point.y - y) <= type.range).length - (near * 2) });
    }
  }
  spots.sort((left, right) => right.score - left.score);
  return spots[Math.floor(random() * Math.min(SPOTS, spots.length))];
}

function spend(engine, bot, random) {
  for (let guard = 0; guard < 30; guard++) {
    if (!bot.goal) {
      const upgradable = engine.placedTowers.filter(tower => tower.level < MAX_LEVEL);
      const own = Object.keys(engine.dlcRun.pack.towers);
      const pick = list => list[Math.floor(random() * list.length)];
      bot.goal = engine.placedTowers.length >= 4 + engine.wave && upgradable.length || (upgradable.length > 3 && random() < 0.5)
        ? { upgrade: upgradable.sort((left, right) => (right.level - left.level) || (right.investedCost - left.investedCost))[Math.floor(random() * Math.min(3, upgradable.length))] }
        : { build: world.TOWER_TYPES[random() < 0.35 ? pick(own) : pick(POOL)] };
    }
    const { build, upgrade } = bot.goal;
    if (upgrade) {
      if (!engine.placedTowers.includes(upgrade)) { bot.goal = null; continue; }
      if (engine.coins < engine.getDefenseUpgradeCost(upgrade)) return;
      const result = engine.upgradeDefense(upgrade);
      if (result?.requiresSpecialization) {
        const options = result.specializationOptions;
        engine.chooseDefenseSpecialization(upgrade, options[Math.floor(random() * options.length)].id);
        engine.upgradeDefense(upgrade);
      }
      bot.goal = null;
      continue;
    }
    if (engine.coins < build.cost) return;
    const spot = spotFor(engine, build, random);
    if (!spot) { bot.goal = null; return; }
    engine.selectedTowerToBuild = build;
    engine.buildSelectedTowerAt(spot.x, spot.y);
    bot.goal = null;
  }
}

function densest(engine) {
  const inside = engine.enemies.filter(enemy => !enemy.dead && enemy.x > 0 && enemy.x < 1200 && enemy.y > 0 && enemy.y < 800);
  const score = enemy => inside.filter(other => Math.hypot(other.x - enemy.x, other.y - enemy.y) < 150).length + (enemy.isBoss ? 6 : 0);
  return inside.map(enemy => ({ enemy, score: score(enemy) })).sort((left, right) => right.score - left.score)[0] || null;
}

function play(campaignId, heroId, difficulty, seed, onStep = null) {
  world.seed(seed);
  const random = mulberry(seed ^ 0x9E3779B9);
  const engine = new world.GameEngine();
  Object.assign(engine, { canvas: { width: 1200, height: 800, dataset: {} }, prefersReducedMotion: true, updateHUD() {}, triggerEvolutionModal() {}, triggerGameOver() { this.isGameOver = true; } });
  engine.triggerLevelUpModal = () => {
    while (engine.pendingLevelChoices > 0) {
      engine.pendingLevelChoices--;
      const weapons = Object.values(engine.weapons).filter(weapon => weapon.level < weapon.maxLevel)
        .sort(() => random() - 0.5).slice(0, 3);
      const weapon = weapons[0];
      if (!weapon || engine.citadel.hp < engine.citadel.maxHp * 0.5) engine.healCitadel(200);
      else weapon.level++;
      const ripe = Object.values(engine.weapons).find(entry => entry.level >= entry.maxLevel && !entry.isEvolved);
      if (ripe && random() < 0.35) { ripe.isEvolved = true; ripe.damage *= 2.5; }
    }
  };
  engine.applyWorldLayout('convergence', { force: true, repositionUnits: false });
  if (!engine.startDlcCampaign(campaignId, heroId, difficulty)) throw new Error(`campagne refusée : ${campaignId}`);
  const pilotFile = path.join(ROOT, 'scripts', 'dlc-pilots', `${campaignId}.cjs`);
  const pilot = fs.existsSync(pilotFile) ? require(pilotFile) : null;
  const bot = { goal: null };
  spend(engine, bot, random);
  engine.isPaused = false;
  engine.launchPreparedWave();
  const waves = [];
  let time = 0;
  for (let step = 0; step < 30 * 60 * 40 && !engine.isGameOver && !engine.campaignVictory; step++) {
    engine.isPaused = false;
    const { wave } = engine;
    engine.update(DT);
    time += DT;
    if (engine.wave !== wave) waves.push(Math.round(engine.citadel.hp));
    onStep?.(engine, time);
    if (step % 15) continue;
    spend(engine, bot, random);
    if (!engine.waveActive) continue;
    pilot?.(engine, engine.dlcRun);
    const focus = densest(engine);
    if (focus && focus.score >= 3 && random() < REFLEX) {
      if (engine.abilityCooldownTimer <= 0 && engine.triggerHeroAbility()?.ok) engine.executeHeroAbilityAt(focus.enemy.x, focus.enemy.y);
      if (engine.frenzyMeter >= engine.maxFrenzyMeter && focus.score >= 5) engine.triggerOverdrive();
    }
  }
  return { won: engine.campaignVictory, wave: engine.wave, hp: Math.round(engine.citadel.hp), time: Math.round(time), waves, towers: engine.placedTowers.length, score: engine.score };
}

const heroesOf = campaignId => {
  const pack = (world.window.INFERNAL_CITY_DLC_CAMPAIGNS?.packs || world.window.INFERNAL_CITY_DLC_ASTRAL.PACKS).find(entry => entry.campaign.id === campaignId);
  if (!pack) throw new Error(`campagne inconnue : ${campaignId}`);
  return Object.keys(pack.heroes);
};

module.exports = { play, world, heroesOf };

if (require.main === module) {
  const [campaignId, games = '40', seed = '1', levels = 'story,standard,nightmare'] = process.argv.slice(2);
  const heroes = heroesOf(campaignId);
  levels.split(',').forEach(difficulty => {
    const runs = Array.from({ length: Number(games) }, (_, index) => play(campaignId, heroes[index % heroes.length], difficulty, Number(seed) + index));
    const won = runs.filter(run => run.won);
    const lost = {};
    runs.filter(run => !run.won).forEach(run => { lost[run.wave] = (lost[run.wave] || 0) + 1; });
    const byHero = heroes.map((hero, id) => {
      const mine = runs.filter((_, index) => index % heroes.length === id);
      return `${hero} ${mine.filter(run => run.won).length}/${mine.length}`;
    });
    const mean = list => (list.length ? Math.round(list.reduce((sum, value) => sum + value, 0) / list.length) : 0);
    console.log(`${difficulty.padEnd(9)} ${won.length}/${runs.length} = ${Math.round((100 * won.length) / runs.length)} % · ${byHero.join(', ')} · défaites par vague ${JSON.stringify(lost)} · PV restants ${mean(won.map(run => run.hp))} · ${mean(won.map(run => run.time))} s`);
  });
}
