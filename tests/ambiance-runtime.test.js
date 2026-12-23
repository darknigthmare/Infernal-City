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
const plain = value => JSON.parse(JSON.stringify(value));

function load(save = null) {
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const body = { dataset: {}, classList: { add() {}, remove() {}, toggle() {} } };
  const heard = { stations: [], states: [] };
  let onRadio = null;
  const select = { value: 'synthwave', options: [], setAttribute() {}, addEventListener: (type, run, capture) => { if (capture) onRadio = run; } };
  const context = vm.createContext({
    window, console, navigator: {},
    document: {
      body, readyState: 'loading', addEventListener() {}, querySelector: () => null, querySelectorAll: () => [],
      getElementById: () => null
    },
    audio: new Proxy({}, {
      get: (_, key) => (key === 'setStation' ? id => heard.stations.push(id)
        : key === 'setMusicState' ? state => heard.states.push(plain(state)) : () => {})
    }),
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: key => (key === 'valkyrie_sweeper_save' ? save : null), setItem() {}, removeItem() {} }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const engine = new (vm.runInContext('GameEngine', context))();
  engine.showFeedback = () => {};
  const pack = window.INFERNAL_CITY_DLCS.paidDlcs[0];
  const running = window.INFERNAL_CITY_DLC_ASTRAL.PACKS[0];
  return {
    engine, window, body, heard, pack, api: window.INFERNAL_CITY_AMBIANCE,
    enter() { Object.assign(engine, { dlcRun: { pack: running, home: { heroId: 'aria', layoutId: 'convergence', campaignId: 'four_gates', rotation: [], checkpoint: null } }, activeCampaignId: running.campaign.id }); },
    leave() { Object.assign(engine, { dlcRun: null, activeCampaignId: 'four_gates' }); },
    // Le vrai branchement du sélecteur, dans une page dont tous les autres éléments sont muets.
    pick(station) {
      const { document } = context;
      const mute = new Proxy(function silent() {}, { get: (_, key) => (key === Symbol.toPrimitive ? () => '' : mute), apply: () => mute, set: () => true });
      document.getElementById = id => (id === 'radio-station-select' ? select : mute);
      engine.canvas = mute;
      engine.bindEvents();
      document.getElementById = () => null;
      onRadio({ target: { value: station } });
    }
  };
}

test('music follows the battle: calm, wave, danger, the strongest boss, then the outcome', () => {
  const { api } = load();
  const base = { citadel: { hp: 500, maxHp: 500 }, enemies: [], waveActive: false };
  const music = (extra, danger) => plain(api.describeMusic({ ...base, ...extra }, danger));
  assert.deepEqual(music({}), { scene: 'calm', danger: false, paused: false });
  assert.equal(music({ waveActive: true }).scene, 'wave');
  assert.equal(music({ waveActive: true, citadel: { hp: 175, maxHp: 500 } }).danger, true);
  assert.equal(music({ citadel: { hp: 200, maxHp: 500 } }, true).danger, true, 'no flicker around the threshold');
  assert.equal(music({ citadel: { hp: 200, maxHp: 500 } }, false).danger, false);
  const enemies = [{ isBoss: true, type: 'xyra', bossPhase: 1 }, { isBoss: true, type: 'noctis', bossPhase: 3 }, { isBoss: true, type: 'malika', bossPhase: 4, dead: true }];
  assert.deepEqual([music({ enemies }).boss, music({ enemies }).phase], ['noctis', 3]);
  assert.equal(music({ isGameOver: true, enemies }).scene, 'defeat');
  assert.equal(music({ campaignVictory: true }).scene, 'victory');
});

test('pause softens the music, except in the Salon and during a Throne entrance', () => {
  const { api } = load();
  const paused = id => plain(api.describeMusic({ isPaused: true, enemies: [], citadel: { hp: 1, maxHp: 1 }, getTopOpenModal: () => ({ id }) }));
  assert.equal(paused('settings-modal').paused, true);
  assert.equal(paused('cinematic-modal').paused, false);
  assert.equal(paused('harem-lounge-modal').scene, 'lounge');
});

test('in the reverse assault the wounded Citadel is not a danger', () => {
  const { api } = load();
  const siege = phase => plain(api.describeMusic({ reverseAssault: { phase }, enemies: [], citadel: { hp: 1, maxHp: 500 } }));
  assert.deepEqual(siege('assault'), { scene: 'wave', danger: false, paused: false });
  assert.equal(siege('won').scene, 'victory');
  assert.equal(siege('lost').scene, 'defeat');
});

test('a DLC campaign proposes its station and skin, then gives the player choice back', () => {
  const { engine, api, heard, body, pack, enter, leave } = load();
  engine.preferredRadioStation = 'gothic';
  enter();
  api.direct(engine);
  api.direct(engine);
  assert.deepEqual(heard.stations, [pack.radioStation], 'proposed once');
  assert.equal(body.dataset.dlcSkin, pack.id);
  assert.equal(engine.createCampaignSaveData().radioStation, 'gothic');
  leave();
  api.direct(engine);
  assert.equal(heard.stations.at(-1), 'gothic');
  assert.equal('dlcSkin' in body.dataset, false);
});

test('a station chosen during the campaign is kept for that campaign only', () => {
  const first = load();
  first.engine.preferredRadioStation = 'gothic';
  first.enter();
  first.api.direct(first.engine);
  first.pick('heavy');
  const save = first.engine.createCampaignSaveData();
  assert.equal(save.radioStation, 'gothic');
  assert.deepEqual(plain(save.radioPackChoices), { [first.pack.id]: 'heavy' });

  const second = load(JSON.stringify({ version: save.version, radioStation: 'gothic', radioPackChoices: save.radioPackChoices }));
  second.engine.loadProgress();
  second.enter();
  second.api.direct(second.engine);
  assert.equal(second.heard.stations.at(-1), 'heavy');
});

test('corrupt radio choices are ignored', () => {
  const packId = 'dlc_astral_cathedral';
  ['{', 'null', '{"radioPackChoices":7}', `{"radioPackChoices":{"${packId}":"polka","intrus":"heavy"}}`].forEach(save => {
    const { engine } = load(save);
    engine.loadProgress();
    assert.deepEqual(plain(engine.radioPackChoices), {}, save);
  });
});

test('every paid pack has a skin whose texts stay readable on its panel', () => {
  const css = read('dlc-hud-skins.v1.css');
  const { window } = load();
  const luminance = hex => {
    const [r, g, b] = [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return (0.2126 * r) + (0.7152 * g) + (0.0722 * b);
  };
  const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
  const toHex = rgb => `#${rgb.split(',').slice(0, 3).map(v => Number(v).toString(16).padStart(2, '0')).join('')}`;
  window.INFERNAL_CITY_DLCS.paidDlcs.forEach(({ id }) => {
    const block = css.match(new RegExp(`\\[data-dlc-skin="${id}"\\] \\{([^}]+)\\}`, 'u'))?.[1];
    assert.ok(block, id);
    const value = name => block.match(new RegExp(`--skin-${name}: ([^;]+);`, 'u'))[1];
    const panels = [...value('panel').matchAll(/rgba\(([^)]+)\)/gu)].map(match => toHex(match[1]));
    assert.equal(panels.length, 2, id);
    [...panels, value('solid')].forEach(panel => ['#cbd5e1', value('accent'), value('second')]
      .forEach(ink => assert.ok(contrast(ink, panel) >= 4.5, `${id}: ${ink} on ${panel}`)));
    value('button').match(/#[0-9a-f]{6}/gu).forEach(fill => assert.ok(contrast(value('button-ink'), fill) >= 4.5, `${id}: button ${fill}`));
  });
  assert.match(css, /body\[data-dlc-skin\]:not\(\.contrast-high, \.contrast-mono/u);
});

test('the ambiance layer is wired into the page, the offline shell and the check', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('ambiance-runtime.v1.js') > html.indexOf('dlc-astral-runtime.v1.js'));
  assert.match(html, /href="dlc-hud-skins\.v1\.css"/u);
  const worker = read('sw.js');
  ['ambiance-runtime.v1.js', 'dlc-hud-skins.v1.css'].forEach(name => assert.ok(worker.includes(`'./${name}'`), name));
  assert.match(read('package.json'), /node --check ambiance-runtime\.v1\.js/u);
});
