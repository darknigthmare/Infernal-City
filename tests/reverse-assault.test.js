'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const SAVE_KEY = 'valkyrie_sweeper_save';
// L’ordre réel de la page : le module doit rester l’enveloppe la plus externe.
const SCRIPTS = [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)]
  .map(match => match[1])
  .filter(src => !/^(?:audio|atmosphere|pwa)/.test(src));
const plain = value => JSON.parse(JSON.stringify(value));

function element() {
  return {
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    dataset: {}, style: { setProperty() {} }, children: [],
    append() {}, appendChild: child => child, replaceChildren() {}, addEventListener() {}, setAttribute() {},
    getAttribute: () => null, hasAttribute: () => false, querySelector: () => null, querySelectorAll: () => [],
    focus() {}, getContext: () => null
  };
}

function createGame(save) {
  const storage = new Map(save ? [[SAVE_KEY, JSON.stringify(save)]] : []);
  const sandbox = {
    console,
    document: {
      readyState: 'loading', body: element(), addEventListener() {}, createElement: element,
      getElementById: () => null, querySelector: () => null, querySelectorAll: () => []
    },
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
      removeItem: key => storage.delete(key)
    },
    navigator: { getGamepads: () => [] },
    audio: new Proxy({}, { get: () => () => undefined }),
    requestAnimationFrame() {}, cancelAnimationFrame() {}, setTimeout: () => 0, clearTimeout() {},
    performance: { now: () => 0 }, addEventListener() {}, removeEventListener() {},
    innerWidth: 1200, innerHeight: 800,
    HTMLInputElement: class {}, HTMLSelectElement: class {}, HTMLTextAreaElement: class {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const context = vm.createContext(sandbox);
  SCRIPTS.forEach(src => vm.runInContext(fs.readFileSync(path.join(ROOT, src), 'utf8'), context, { filename: src }));
  const game = new (vm.runInContext('GameEngine', context))();
  game.canvas = {
    width: 1200, height: 800, getContext: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1200, height: 800 })
  };
  return { game, saved: () => JSON.parse(storage.get(SAVE_KEY) || 'null') };
}

function campaign(save) {
  const created = createGame(save);
  created.game.startNewGame({ silent: true });
  Object.assign(created.game, { coins: 777, wave: 7, score: 4321, frenzyMeter: 33 });
  created.game.citadel.hp = 321;
  return created;
}

const run = (game, seconds) => {
  for (let step = 0; step < Math.round(seconds * 60); step++) game.update(1 / 60);
};

test('un déploiement dépense l’essence, attaque la porte choisie et refuse le crédit', () => {
  const { game } = campaign();
  assert.equal(game.startReverseAssault('inconnu', 1), false);
  assert.equal(game.startReverseAssault('xyra', 4), false);
  assert.equal(game.startReverseAssault('xyra', 1), true);
  assert.ok(game.placedTowers.length >= 6, 'l’IA tient le bastion');
  assert.equal(game.selectReverseAssaultGate('west'), true);

  const start = game.reverseAssault.essence;
  assert.equal(game.deployReverseAssaultSquad('sq_vanguard'), true);
  assert.equal(game.reverseAssault.essence, start - 20);
  run(game, 2.2);
  assert.equal(game.enemies.length, 6);
  assert.ok(game.enemies.every(enemy => game.spawnRoutes[enemy.routeIndex].side === 'west'));

  game.reverseAssault.essence = 34;
  assert.equal(game.deployReverseAssaultSquad('sq_bulwark'), false);
  assert.equal(game.reverseAssault.essence, 34);
});

test('l’essence remonte avec le temps, à la chute d’une tour, et reste plafonnée', () => {
  const { game } = campaign();
  game.startReverseAssault('xyra', 1);
  game.reverseAssault.essence = 0;
  run(game, 4);
  assert.ok(Math.abs(game.reverseAssault.essence - 20) < 0.2);
  game.placedTowers.pop();
  run(game, 1 / 60);
  assert.ok(Math.abs(game.reverseAssault.essence - 35) < 0.3);
  assert.equal(game.reverseAssault.towersDestroyed, 1);
  run(game, 40);
  assert.equal(game.reverseAssault.essence, 150);
});

test('le Trône se déploie une fois puis monte de phase à la demande', () => {
  const { game } = campaign();
  game.startReverseAssault('leviathan', 1);
  game.reverseAssault.essence = 150;
  assert.equal(game.deployReverseAssaultSquad('sq_boss_phase'), true);
  game.reverseAssault.essence = 150;
  assert.equal(game.deployReverseAssaultSquad('sq_boss_phase'), false, 'encore en approche');
  run(game, 0.1);
  const { boss } = game.reverseAssault;
  assert.equal(boss.type, 'leviathan');
  [2, 3].forEach(phase => {
    game.reverseAssault.essence = 150;
    assert.equal(game.deployReverseAssaultSquad('sq_boss_phase'), true);
    assert.equal(boss.bossPhase, phase);
  });
  game.reverseAssault.essence = 150;
  assert.equal(game.deployReverseAssaultSquad('sq_boss_phase'), false);
});

test('la victoire paie une seule fois par siège et ne déclenche pas le Game Over', () => {
  const { game, saved } = campaign({ metaCoins: 100, dlcSiegesWon: 4 });
  const win = siege => {
    assert.equal(game.startReverseAssault('noctis', siege), true);
    game.citadel.hp = 0;
    run(game, 1 / 60);
    assert.equal(game.reverseAssault.phase, 'won');
    assert.equal(game.isGameOver, false);
  };
  const before = game.metaCoins;
  win(1);
  assert.equal(game.metaCoins, before + 15);
  win(1);
  assert.equal(game.metaCoins, before + 15, 'rejouer ne rapporte rien');
  win(2);
  assert.equal(game.metaCoins, before + 40);
  game.endReverseAssault();
  assert.equal(game.metaCoins, before + 40, 'la prime survit au retour en campagne');
  assert.equal(saved().metaCoins, before + 40);
  assert.equal(saved().dlcSiegesWon, 7);
  assert.deepEqual(saved().dlcSiegesCleared, ['noctis:1', 'noctis:2']);

  const reloaded = createGame(saved()).game;
  assert.deepEqual(plain(reloaded.dlcSiegesCleared), ['noctis:1', 'noctis:2']);
});

test('le temps écoulé est une défaite sans récompense, relançable', () => {
  const { game } = campaign();
  const { metaCoins } = game;
  game.startReverseAssault('xyra', 3);
  run(game, 200.1);
  assert.equal(game.reverseAssault.phase, 'lost');
  assert.equal(game.metaCoins, metaCoins);
  assert.equal(game.startReverseAssault('xyra', 3), true);
  assert.equal(game.reverseAssault.phase, 'running');
  assert.equal(game.reverseAssault.timeLeft, 200);
  game.endReverseAssault();
  assert.equal(game.wave, 7);
});

test('une ancienne sauvegarde et des entrées corrompues restent lisibles', () => {
  assert.deepEqual(plain(createGame({ dlcSiegesWon: 9 }).game.dlcSiegesCleared), []);
  assert.equal(createGame({ dlcSiegesWon: 9 }).game.dlcSiegesWon, 9);
  assert.deepEqual(plain(createGame({ dlcSiegesCleared: 'xyra:1' }).game.dlcSiegesCleared), []);
  assert.deepEqual(
    plain(createGame({ dlcSiegesCleared: ['xyra:1', 'xyra:1', 'xyra:9', null, 'faux:1'] }).game.dlcSiegesCleared),
    ['xyra:1']
  );
});

test('quitter un siège rend la campagne intacte, et la sauvegarde en cours de siège aussi', () => {
  const { game, saved } = campaign();
  const saveOf = () => {
    const data = plain(game.createCampaignSaveData());
    // Le numéro de révision avance à chaque écriture, siège ou non.
    delete data.professionalProgression.saveRevision;
    return data;
  };
  const probe = () => plain({
    save: saveOf(),
    live: [
      game.coins, game.wave, game.score, game.frenzyMeter, game.citadel.hp, game.citadel.maxHp, game.xp,
      game.selectedHero.id, game.selectedLayoutId, game.runMode, game.waveActive, game.gameplayPhase,
      game.placedTowers.length, game.enemies.length, game.totalKills, game.difficulty, game.isTowerMode,
      game.activeBossHuntId, game.gameSpeed, game.weapons, game.dailyChallenge, game.dlcResearchUnlocked
    ]
  });
  const before = probe();
  game.startReverseAssault('pestifera', 2);
  assert.deepEqual(saveOf(), before.save, 'un onglet masqué en plein siège écrit la campagne suspendue');
  assert.equal(game.runMode, 'reverse_assault', 'l’écriture ne sort pas du siège');
  game.saveProgress();
  assert.doesNotMatch(JSON.stringify(saved()), /reverse_assault/);

  game.reverseAssault.essence = 150;
  game.deployReverseAssaultSquad('sq_boss_phase');
  run(game, 45);
  assert.ok(game.reverseAssault.towersDestroyed > 0 || game.citadel.hp < game.citadel.maxHp);
  game.endReverseAssault();
  assert.equal(game.reverseAssault, null);
  assert.deepEqual(probe(), before);
});

test('le premier siège se gagne avec le Trône puis des vagues sur la porte faible', () => {
  const { game } = campaign();
  game.startReverseAssault('xyra', 1);
  const orders = ['sq_boss_phase', 'sq_bulwark', 'sq_vanguard'];
  for (let step = 0, index = 0; step < 180 * 60 && game.reverseAssault.phase === 'running'; step++) {
    const gate = ['north', 'east', 'south', 'west']
      .map(side => [side, game.placedTowers.filter(tower => tower.reverseAssaultGate === side).length])
      .sort((a, b) => a[1] - b[1])[0][0];
    const order = orders[index === 0 ? 0 : 1 + (index % 2)];
    const cost = { sq_boss_phase: 90, sq_bulwark: 35, sq_vanguard: 20 }[order];
    if (game.reverseAssault.essence >= cost) {
      game.selectReverseAssaultGate(gate);
      if (game.deployReverseAssaultSquad(order)) index++;
    }
    game.update(1 / 60);
  }
  assert.equal(game.reverseAssault.phase, 'won');
});
