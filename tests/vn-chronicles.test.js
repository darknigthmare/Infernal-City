'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const SAVE_KEY = 'valkyrie_sweeper_save';
const FILES = ['vn-prequel.v1.js', 'vn-aftermath.v1.js', 'vn-dlc.v1.js', 'vn-chronicles-runtime.v1.js'];
const SCRIPTS = [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
  .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name));

// Le vrai moteur et tous ses modules, sans page.
function load(saved = null) {
  const storage = new Map(saved ? [[SAVE_KEY, JSON.stringify(saved)]] : []);
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({
    window, console, navigator: {}, audio: new Proxy({}, { get: () => () => {} }),
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, String(value)), removeItem: key => storage.delete(key) }
  });
  SCRIPTS.forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const { GameEngine, HERO_CLASSES } = vm.runInContext('({ GameEngine, HERO_CLASSES })', context);
  const engine = new GameEngine();
  engine.updateHUD = () => {};
  return { engine, heroes: HERO_CLASSES, window, chapters: window.INFERNAL_VN_CHRONICLES.chapters, saved: () => JSON.parse(storage.get(SAVE_KEY)) };
}

const plain = value => JSON.parse(JSON.stringify(value));
const beatOf = (chapter, id) => chapter.beats.find(beat => beat.id === id);
const heroIdOf = (engine, chapter) => Object.values(engine.getVnData().heroines).find(heroine => heroine.chapters.includes(chapter)).id;
const route = (chapter, first, second) => ['open', `${first}1`, 'middle', `${second}2`, 'end'].map(id => beatOf(chapter, id));

// Joue par les méthodes du lecteur, comme le font les boutons.
function play(engine, heroId, chapter, picks) {
  engine.activeVnSession = { heroId, chapterId: chapter.id, beatId: chapter.entryBeat, lineIndex: 0, history: [], isReplay: false };
  const heard = [];
  for (let guard = 0; engine.activeVnSession && guard < 200; guard += 1) {
    const { beat, session } = engine.getActiveVnContext();
    if (beat.kind === 'choice') { const id = picks.shift(); engine.chooseVnOption(beat.options.find(option => option.id === id)); }
    else { heard.push(beat.lines[session.lineIndex].text); engine.advanceVnDialogue(); }
  }
  assert.equal(engine.activeVnSession, null);
  return heard;
}

test('eighteen prequels and twenty aftermaths cover the announced cast', () => {
  const { chapters, engine, window } = load();
  const prequel = chapters.filter(chapter => chapter.chronicle.book === 'prequel');
  const aftermath = chapters.filter(chapter => chapter.chronicle.book === 'aftermath');
  assert.equal(prequel.length, 18);
  assert.equal(aftermath.length, 20);
  const count = (list, key) => list.reduce((all, item) => ({ ...all, [key(item)]: (all[key(item)] || 0) + 1 }), {});
  assert.deepEqual(count(prequel, chapter => heroIdOf(engine, chapter)), { aria: 3, kira: 3, rin: 3, selene: 3, vespera: 3, carmilla: 3 });
  const thrones = count(aftermath, chapter => chapter.chronicle.throne);
  assert.deepEqual(Object.keys(thrones).sort(), Object.keys(window.INFERNAL_CITY_CHARACTERS.bosses).sort());
  assert.ok(Object.values(thrones).every(total => total === 2));
  assert.equal(new Set(aftermath.map(chapter => heroIdOf(engine, chapter))).size, 16);
  const every = Object.values(engine.getVnData().heroines).flatMap(heroine => plain(heroine.chapters.map(chapter => chapter.id)));
  chapters.forEach(chapter => assert.equal(every.filter(id => id === chapter.id).length, 1, chapter.id));
});

test('every graph is closed: two real choices, a pause at each, twelve spoken lines on every route', () => {
  load().chapters.forEach(chapter => {
    const ids = chapter.beats.map(beat => beat.id);
    const seen = new Set();
    const visit = id => {
      assert.ok(ids.includes(id), `${chapter.id} → ${id}`);
      if (seen.has(id)) return;
      seen.add(id);
      const beat = beatOf(chapter, id);
      if (beat.end) return;
      (beat.options || [beat]).forEach(next => visit(next.nextBeat));
    };
    visit(chapter.entryBeat);
    assert.equal(seen.size, ids.length, chapter.id);
    const choices = chapter.beats.filter(beat => beat.kind === 'choice');
    assert.equal(choices.length, 2);
    choices.forEach(beat => {
      assert.deepEqual(plain(beat.options.map(option => option.id)), ['a', 'b', 'pause']);
      assert.equal(new Set(beat.options.map(option => option.nextBeat)).size, 3);
      assert.ok(beat.options.every(option => !option.effects));
    });
    for (const first of 'ab') {
      for (const second of 'ab') {
        const spoken = route(chapter, first, second).flatMap(beat => beat.lines).filter(line => line.speaker !== 'narrator');
        assert.ok(spoken.length >= 12, `${chapter.id} ${first}${second} : ${spoken.length}`);
      }
    }
    assert.ok(chapter.beats.some(beat => beat.lines?.some(line => line.recalls?.some(recall => recall.flag.includes(`.${chapter.id}.`)))), `${chapter.id} rappelle un choix`);
  });
});

test('everyone is a known adult, every picture exists, no military or explicit content', () => {
  const { chapters, engine } = load();
  chapters.forEach(chapter => {
    const { cast, backdrop } = chapter.chronicle;
    const known = new Set(['narrator', 'hero', 'player', ...Object.keys(cast), ...(cast.throne ? ['duet'] : [])]);
    chapter.beats.flatMap(beat => beat.lines || []).forEach(line => assert.ok(known.has(line.speaker), `${chapter.id} : ${line.speaker}`));
    Object.entries(cast).forEach(([key, member]) => {
      assert.ok(member.name && member.age >= 27, `${chapter.id} : ${key}`);
      assert.ok(chapter.beats.some(beat => beat.lines?.some(line => line.speaker === key)), `${chapter.id} : ${key} est muet`);
      if (member.portrait) assert.ok(fs.existsSync(path.join(ROOT, member.portrait)), member.portrait);
      if (member.throne) assert.ok(member.portrait);
      if (member.hero) assert.ok(fs.existsSync(path.join(ROOT, engine.getVnExpansionChapter(member.hero, chapter.id).expressionSheetSrc)));
    });
    assert.ok(engine.getVnHeroine(heroIdOf(engine, chapter)).age >= 27);
    assert.ok(fs.existsSync(path.join(ROOT, backdrop)), backdrop);
    const effects = chapter.beats.map(beat => beat.onEnterEffects).filter(Boolean);
    assert.ok(effects.every(effect => Object.keys(effect).join() === 'setFlags'));
    assert.doesNotMatch(JSON.stringify(chapter), /\b(?:sexuel|orgasme|seins)/iu);
  });
});

test('no line, label, title or summary is written twice', () => {
  const texts = load().chapters.flatMap(chapter => [
    chapter.title, chapter.summary,
    ...chapter.beats.flatMap(beat => [
      // La pause garde le même libellé aux deux choix d’un chapitre : comptée une fois.
      ...(beat.prompt ? [beat.prompt, ...beat.options.filter(option => option.id !== 'pause' || beat.id === 'choice-1').map(option => option.label)] : []),
      ...(beat.lines || []).flatMap(line => [line.text, ...(line.recalls || []).map(recall => recall.text)])
    ])
  ]).filter(text => text.split(/\s+/u).length > 5);
  const seen = new Set();
  const twice = texts.filter(text => seen.size === seen.add(text).size);
  assert.deepEqual(plain(twice), []);
});

test('each recall names a choice that exists', () => {
  const { chapters } = load();
  const flags = new Set(chapters.flatMap(chapter => chapter.beats.flatMap(beat => (beat.options || []).map(option => option.memoryFlag))));
  const recalls = chapters.flatMap(chapter => chapter.beats.flatMap(beat => (beat.lines || []).flatMap(line => line.recalls || [])));
  recalls.forEach(recall => assert.ok(flags.has(recall.flag), recall.flag));
});

test('choices change the route, survive a reload and are recalled in a later chapter', () => {
  const first = load();
  const { engine, heroes } = first;
  const pick = id => first.chapters.find(chapter => chapter.id === id);
  const before = { xp: heroes.rin.relationshipXp, coins: engine.coins, meta: engine.metaCoins };
  const shared = play(engine, 'rin', pick('the-de-sanae'), ['a', 'a']);
  const untouched = play(load().engine, 'rin', pick('the-de-sanae'), ['b', 'b']);
  assert.notDeepEqual(shared, untouched);
  assert.equal(engine.vnSceneProgress.chapterResults['rin.the-de-sanae'], 'completed');
  assert.deepEqual({ xp: heroes.rin.relationshipXp, coins: engine.coins, meta: engine.metaCoins }, before);

  const again = load(first.saved());
  assert.ok(again.engine.vnSceneProgress.flags.includes('vn.rin.the-de-sanae.choice2.a'));
  const later = play(again.engine, 'rin', again.chapters.find(chapter => chapter.id === 'trois-cent-quarante-bols'), ['b', 'a']);
  assert.ok(later.some(text => text.includes('la tasse de l’autre soir')));
  // Relire et répondre autrement remplace le souvenir.
  play(again.engine, 'rin', again.chapters.find(chapter => chapter.id === 'the-de-sanae'), ['a', 'b']);
  assert.ok(!again.engine.vnSceneProgress.flags.includes('vn.rin.the-de-sanae.choice2.a'));
  assert.ok(again.engine.vnSceneProgress.flags.includes('vn.rin.the-de-sanae.choice2.b'));
});

test('a complete reading of the whole game fits in the save', () => {
  const first = load();
  Object.values(first.engine.getVnData().heroines).forEach(heroine => heroine.chapters.forEach(chapter => {
    const flags = chapter.beats.flatMap(beat => [...(beat.onEnterEffects?.setFlags || [])]).filter(flag => !/choice\d\.b$/u.test(flag));
    first.engine.vnSceneProgress.flags.push(...flags);
    first.engine.vnSceneProgress.chapterResults[`${heroine.id}.${chapter.id}`] = 'completed';
  }));
  first.engine.saveProgress();
  const { flags, chapterResults } = load(first.saved()).engine.vnSceneProgress;
  assert.equal(flags.length, new Set(first.engine.vnSceneProgress.flags).size);
  assert.equal(Object.keys(chapterResults).length, 122);
});

test('locks are worded, and open on trust, campaigns and allied Thrones', () => {
  const { engine, heroes, chapters } = load();
  const reason = (hero, id) => engine.getVnChapterLockReason(heroes[hero], chapters.find(chapter => chapter.id === id));
  heroes.aria.affinityLvl = 1;
  assert.match(reason('aria', 'neuf-minutes'), /^Confiance 2\/5 ou campagne « La Guerre des Quatre Portes » terminée$/u);
  heroes.aria.affinityLvl = 5;
  assert.equal(reason('aria', 'neuf-minutes'), '');
  assert.match(reason('aria', 'veste-elia'), /Terminez d’abord « Neuf minutes/u);
  engine.vnSceneProgress.chapterResults['aria.neuf-minutes'] = 'completed';
  assert.equal(reason('aria', 'veste-elia'), '');
  assert.match(reason('vespera', 'ysmer'), /Héroïne non disponible|Alliance libre/u);

  delete engine.alliedThrones;
  engine.getCampaignDefinition = id => (id === 'abyss_fall' ? { id } : null);
  engine.defeatedBossIds = [];
  engine.completedCampaignIds = new Set();
  assert.equal(reason('aria', 'briques-du-nord'), 'Repoussez Astarra et terminez « Chute de l’Abîme »');
  engine.defeatedBossIds = ['astarra'];
  engine.completedCampaignIds.add('abyss_fall');
  assert.equal(reason('aria', 'briques-du-nord'), '');
  // Avec l’Épilogue installé, il faut le ralliement et le jugement.
  engine.alliedThrones = [];
  engine.getCampaignDefinition = id => ({ id });
  assert.equal(reason('aria', 'briques-du-nord'), 'Ralliez Astarra et terminez « Le Jugement du Zénith »');
  engine.alliedThrones = ['astarra'];
  engine.completedCampaignIds.add('zenith_judgement');
  assert.equal(reason('aria', 'briques-du-nord'), '');
});

test('pausing keeps the chapter replayable, and withdrawing romance never erases a chronicle', () => {
  const { engine, heroes, chapters } = load();
  const chapter = chapters.find(item => item.id === 'onze-minutes');
  heroes.kira.affinityLvl = 5;
  play(engine, 'kira', chapter, ['pause']);
  assert.equal(engine.vnSceneProgress.chapterResults['kira.onze-minutes'], 'paused');
  assert.equal(engine.getVnChapterLockReason(heroes.kira, chapter), '');
  engine.vnSceneProgress.active = { heroId: 'kira', chapterId: 'onze-minutes', beatId: 'middle', lineIndex: 2, history: [] };
  engine.redirectSavedVnSessionAfterRevocation('kira');
  assert.equal(engine.vnSceneProgress.active.beatId, 'middle');
});

test('chronicles do not count toward the relationship conclusions', () => {
  const { engine, chapters } = load();
  chapters.forEach(chapter => { engine.vnSceneProgress.chapterResults[`${heroIdOf(engine, chapter)}.${chapter.id}`] = 'completed'; });
  assert.equal(engine.getStudioConclusionUnlockState({ id: 'haven-lanterns' }), false);
  assert.equal(Object.keys(engine.vnSceneProgress.chapterResults).length, 74);
});

test('the four files are wired everywhere the other modules are', () => {
  FILES.forEach(name => {
    assert.ok(read('index.html').includes(`<script src="${name}"></script>`));
    assert.ok(read('sw.js').includes(`'./${name}'`));
    assert.ok(read('package.json').includes(`node --check ${name}`));
  });
});
