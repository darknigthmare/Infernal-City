'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SAVE_KEY = 'valkyrie_sweeper_save';
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));
const CAMPAIGNS = ['astral_cathedral', 'bioluminescent_abyss', 'ashen_garden', 'glass_desert', 'cryo_bastion', 'brass_palace'];

function load(saved = null) {
  const storage = new Map(saved ? [[SAVE_KEY, typeof saved === 'string' ? saved : JSON.stringify(saved)]] : []);
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({
    window, console: { ...console, warn() {}, error() {} }, navigator: {}, audio: new Proxy({}, { get: () => () => {} }),
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const { GameEngine, HERO_CLASSES, DLC_PACKS } = vm.runInContext('({ GameEngine, HERO_CLASSES, DLC_PACKS })', context);
  const engine = new GameEngine();
  engine.updateHUD = () => {};
  engine.updateHeroPresentation = () => {};
  return {
    engine, heroes: HERO_CLASSES, packs: DLC_PACKS.paidDlcs, data: window.INFERNAL_VN_DLC, chronicles: window.INFERNAL_VN_CHRONICLES,
    salon: window.INFERNAL_CITY_DLC_SALON, voices: window.INFERNAL_CITY_VOICES, saved: () => JSON.parse(storage.get(SAVE_KEY))
  };
}
const plain = value => JSON.parse(JSON.stringify(value));

test('six packs: 36 chapters, 3 for each of the 12 heroines, both sovereigns appear', () => {
  const { packs, data, chronicles } = load();
  assert.deepEqual(plain(data.packs.map(pack => pack.campaign)), CAMPAIGNS);
  assert.deepEqual(plain(data.packs.map(pack => pack.id)), plain(packs.map(pack => pack.id)));
  assert.equal(data.chapters.length, 36);
  packs.forEach(pack => {
    const heroines = pack.heroines.map(hero => hero.id);
    const chapters = data.chapters.filter(chapter => heroines.includes(chapter.hero));
    assert.equal(chapters.length, pack.vnPack.chapters);
    heroines.forEach(id => assert.equal(chronicles.guests[id].chapters.length, 3));
    const bosses = chapters.flatMap(chapter => Object.values(chapter.cast || {}).map(member => member.boss)).filter(Boolean);
    assert.deepEqual(plain(bosses.sort()), plain(pack.bosses.map(boss => boss.id).sort()));
    // Deux cadrages identiques se verraient : chaque chapitre a le sien.
    assert.equal(new Set(chapters.map(chapter => `${chapter.map}/${chapter.view}`)).size, 6, pack.id);
  });
});

test('4 outfits and 2 Studio ambiences per pack, matching the announced counters and real files', () => {
  const { packs, data, salon } = load();
  packs.forEach((pack, index) => {
    const outfits = pack.heroines.flatMap(hero => data.outfits[hero.id]);
    assert.equal(outfits.length, pack.vnPack.skins);
    const mine = salon.ambiences.filter(entry => entry.campaign === CAMPAIGNS[index]);
    assert.equal(mine.length, 2);
    mine.forEach(entry => assert.ok(fs.existsSync(path.join(ROOT, entry.src)), entry.src));
  });
  const every = Object.values(data.outfits).flat();
  assert.equal(new Set(every.map(([name]) => name)).size, 24);
  assert.equal(new Set(every.map(([, filter]) => filter)).size, 24);
});

test('locks name the campaign: first chapter on the first run, the others on victory', () => {
  const { engine, chronicles } = load();
  engine.loadProgress();
  Object.values(chronicles.guests).forEach(guest => {
    const reason = index => engine.getVnChapterLockReason({ id: guest.id }, guest.chapters[index]);
    engine.dlcCampaignsStarted = [];
    engine.dlcCampaignsCompleted = [];
    assert.match(reason(0), /^Lancez une première partie de « .+ »$/u);
    assert.match(reason(1), /^Terminez la campagne « .+ »$/u);
    engine.dlcCampaignsStarted = [guest.dlc.campaign];
    assert.equal(reason(0), '');
    assert.match(reason(2), /^Terminez/u);
    engine.dlcCampaignsStarted = [];
    engine.dlcCampaignsCompleted = [guest.dlc.campaign];
    assert.deepEqual([0, 1, 2].map(reason), ['', '', '']);
  });
});

test('starting a campaign is remembered, and the save survives absent or corrupt fields', () => {
  const first = load();
  first.engine.loadProgress();
  // Seul le registre compte ici : le départ réel est joué dans tests/dlc-*-runtime.test.js.
  first.engine.dlcCampaignsStarted = ['astral_cathedral'];
  first.engine.dlcCampaignsCompleted = ['astral_cathedral'];
  assert.equal(first.engine.wearDlcOutfit('seraphine', 1), true);
  assert.equal(first.engine.wearDlcOutfit('nerea', 0), false, 'campaign not won');
  assert.equal(first.engine.wearDlcOutfit('seraphine', 7), false);
  assert.equal(first.engine.wearDlcOutfit('aria', 0), false);
  const saved = first.saved();
  assert.deepEqual(saved.dlcOutfits, { seraphine: 1 });
  const again = load(saved);
  again.engine.loadProgress();
  assert.deepEqual(plain(again.engine.dlcCampaignsStarted), ['astral_cathedral']);
  assert.deepEqual(plain(again.engine.dlcOutfits), { seraphine: 1 });
  again.engine.wearDlcOutfit('seraphine');
  assert.deepEqual(plain(again.engine.dlcOutfits), {});

  for (const broken of [{}, { dlcCampaignsStarted: 'oui', dlcOutfits: [3] }, { dlcCampaignsStarted: ['inconnue', null], dlcOutfits: { seraphine: 9, aria: 0, nerea: '1' } }, '{']) {
    const { engine } = load(broken);
    engine.loadProgress();
    assert.deepEqual(plain(engine.dlcCampaignsStarted), []);
    assert.deepEqual(plain(engine.dlcOutfits), {});
  }
});

test('an outfit tints only its owner on the battlefield and leaves the canvas as it was', () => {
  const { engine, data } = load();
  engine.loadProgress();
  engine.dlcCampaignsCompleted = ['astral_cathedral'];
  engine.wearDlcOutfit('seraphine', 0);
  const seen = [];
  const stack = [];
  const ctx = new Proxy({ filter: 'none' }, {
    get(target, key) {
      if (key === 'save') return () => stack.push(target.filter);
      if (key === 'restore') return () => { target.filter = stack.pop(); };
      return key in target ? target[key] : () => ({ addColorStop() {} });
    }
  });
  engine.ctx = ctx;
  engine.isSpriteReady = () => true;
  engine.drawAtlasFrame = () => { seen.push(ctx.filter); return true; };
  engine.drawHero(0, 0, { heroId: 'seraphine' });
  engine.drawHero(0, 0, { heroId: 'beatrice' });
  assert.equal(ctx.filter, 'none');
  assert.deepEqual(seen, [data.outfits.seraphine[0][1], 'none']);
});

test('chapters give nothing: no affinity, currency or relationship flag moves', () => {
  const { engine, heroes, chronicles } = load();
  engine.loadProgress();
  engine.dlcCampaignsCompleted = ['astral_cathedral'];
  const before = [engine.coins, engine.metaCoins, heroes.seraphine.affinityLvl, heroes.seraphine.relationshipXp, heroes.seraphine.romanceOptIn];
  chronicles.guests.seraphine.chapters.forEach(chapter => {
    engine.activeVnSession = { heroId: 'seraphine', chapterId: chapter.id, beatId: chapter.entryBeat, lineIndex: 0, history: [], isReplay: false };
    for (let guard = 0; engine.activeVnSession && guard < 200; guard += 1) {
      const { beat } = engine.getActiveVnContext();
      if (beat.kind === 'choice') engine.chooseVnOption(beat.options[0]); else engine.advanceVnDialogue();
    }
    assert.equal(engine.vnSceneProgress.chapterResults[`seraphine.${chapter.id}`], 'completed');
  });
  assert.deepEqual([engine.coins, engine.metaCoins, heroes.seraphine.affinityLvl, heroes.seraphine.relationshipXp, heroes.seraphine.romanceOptIn], before);
});

test('every DLC guest speaks under her own name, and an Overdrive line written in a pack leads', () => {
  const { voices, chronicles, engine, heroes } = load();
  Object.values(chronicles.guests).forEach(guest => assert.equal(voices.cast[guest.id].name, guest.displayName));
  assert.equal(voices.cast.seraphine.overdrive[0], 'Zénith d’Or ! Que le soleil tombe sur eux !');
  heroes.nerea.lastLoungeMessage = '…';
  engine.openHaremModal = () => {};
  assert.doesNotThrow(() => ['talk', 'pause'].forEach(action => engine.announceLoungeResult(heroes.nerea, action)));
});

test('module, data and stylesheet are wired everywhere', () => {
  const [html, sw, pkg] = ['index.html', 'sw.js', 'package.json'].map(read);
  assert.ok(html.includes('<script src="vn-guests-runtime.v1.js"></script>') && html.includes('href="vn-guests.v1.css"'));
  assert.ok(sw.includes("'./vn-guests-runtime.v1.js'") && sw.includes("'./vn-guests.v1.css'"));
  assert.ok(pkg.includes('node --check vn-guests-runtime.v1.js'));
});
