/**
 * Infernal City — Chroniques VN : « Mémoires d’Avant-Siège » et « Aftermath & Réconciliation »
 * et « Carnets des Extensions » (12 héroïnes de DLC).
 * Traduit vn-prequel.v1.js, vn-aftermath.v1.js et vn-dlc.v1.js en chapitres du lecteur VN existant, puis lui apprend
 * trois choses : les voix d’invités, les choix non romantiques gardés en mémoire, et les déblocages.
 * Aucun effet militaire, aucune affinité gagnée : seuls des drapeaux narratifs sont enregistrés.
 */
(function installVnChronicles(root) {
  'use strict';

  const scenes = root.INFERNAL_VN_SCENES;
  const extensions = root.INFERNAL_VN_DLC;
  const books = [root.INFERNAL_VN_PREQUEL, root.INFERNAL_VN_AFTERMATH, extensions].filter(Boolean);
  if (typeof GameEngine !== 'function' || !scenes?.heroines || books.length === 0) return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityVnChroniclesV1) return;
  Object.defineProperty(proto, '__infernalCityVnChroniclesV1', { value: true });

  const BOSSES = root.INFERNAL_CITY_CHARACTERS?.bosses || {};
  const THRONE_NAMES = {
    xyra: 'Xyra', ossuary: 'Ossuary', nhalzara: 'Nhal’Zara', astarra: 'Astarra', umbrael: 'Umbrael',
    pestifera: 'Pestifera', vexara: 'Vexara', kalix: 'Kali-X', malika: 'Malika', noctis: 'Noctis'
  };
  // Centre du visage dans les portraits en pied, en fraction de l’image.
  const FACES = {
    astarra: [0.61, 0.28], kalix: [0.38, 0.17], ossuary: [0.53, 0.28], noctis: [0.48, 0.18], malika: [0.55, 0.2],
    nhalzara: [0.59, 0.27], pestifera: [0.54, 0.28], umbrael: [0.56, 0.27], vexara: [0.53, 0.33], xyra: [0.57, 0.27]
  };
  const NOVA_FACE = [0.46, 0.19];
  const FREE_ALLIES = ['vespera', 'carmilla'];
  const EPILOGUE = 'zenith_judgement';
  const PREQUEL_STEPS = [
    { trust: 2, campaign: 'four_gates', name: 'La Guerre des Quatre Portes' },
    { trust: 3, campaign: 'ten_thrones', name: 'Les Dix Trônes' },
    { trust: 4, campaign: 'abyss_fall', name: 'Chute de l’Abîme' }
  ];

  // Héroïnes et souveraines des DLC : identité dans dlc-packs.v1.js, buste découpé dans leur planche de combat.
  const dlcPeople = {};
  const guestHeroines = {};
  (extensions?.packs || []).forEach(pack => {
    const source = (DLC_PACKS.paidDlcs || []).find(entry => entry.id === pack.id);
    if (!source) return;
    const sheet = (kind, id, rows, row) => ({ src: `assets/dlc/illustrated-v1/${kind}/${id}.png`, columns: 8, rows, row, bust: extensions.busts[id] });
    source.bosses.forEach(boss => { dlcPeople[boss.id] = { boss: boss.id, name: boss.name, age: boss.age, sheet: sheet('bosses', boss.id, 6, 0) }; });
    source.heroines.forEach(hero => {
      dlcPeople[hero.id] = { hero: hero.id, name: hero.name, age: hero.age, sheet: sheet('heroes', hero.id, 8, 1) };
      guestHeroines[hero.id] = {
        id: hero.id, displayName: hero.name, age: hero.age, isAdult: true, title: hero.title,
        voice: extensions.heroines[hero.id].voice, boundary: extensions.heroines[hero.id].boundary, chapters: [],
        dlc: { ...pack, name: source.name, salon: source.vnPack.name, palette: source.palette }
      };
    });
  });
  const mapSrc = (pack, index) => `assets/dlc/illustrated-v1/maps/${pack.maps[index]}.png`;

  // Peint le buste (ou la case entière) d’une planche de DLC sur un élément, sans charger d’image de plus.
  function paintSheet(element, { src, columns, rows, row, bust }, whole = false) {
    const [x, y, side] = whole ? [0.5, 0.5, 1] : bust;
    const place = (cell, center, count) => `${(100 * (cell + center - side / 2) / (count - side)).toFixed(2)}%`;
    element.style.backgroundImage = `url("${src}")`;
    element.style.backgroundSize = `${(100 * columns / side).toFixed(1)}% ${(100 * rows / side).toFixed(1)}%`;
    element.style.backgroundPosition = `${place(0, x, columns)} ${place(row, y, rows)}`;
  }

  // --- Du texte aux répliques ---------------------------------------------

  const LINE = /^(H & T|[A-Za-z]+)(?:@([a-z]+))? (.+)$/u;
  const RECALL = /^\?(?:([a-z0-9-]+)\.)?([12])([ab])(?:@([a-z]+))? (.+)$/u;
  const SPEAKERS = { N: 'narrator', H: 'hero', P: 'player', T: 'throne', 'H & T': 'duet' };
  const quote = (speaker, text) => (speaker === 'narrator'
    ? text
    : `« ${text.replace(/« ?/gu, '“').replace(/ ?»/gu, '”')} »`);
  const heroOf = new Map(books.flatMap(book => book.chapters.map(chapter => [chapter.id, chapter.hero])));
  const memoryFlag = (chapterId, choice, option) => `vn.${heroOf.get(chapterId)}.${chapterId}.choice${choice}.${option}`;

  function parse(chapterId, text) {
    const lines = [];
    text.trim().split('\n').forEach(raw => {
      const recall = RECALL.exec(raw);
      if (recall) {
        const line = lines.at(-1);
        (line.recalls ||= []).push({
          flag: memoryFlag(recall[1] || chapterId, recall[2], recall[3]),
          mood: recall[4] || line.mood,
          text: quote(line.speaker, recall[5])
        });
        return;
      }
      const match = LINE.exec(raw);
      if (!match) throw new Error(`Chronique ${chapterId} : réplique illisible « ${raw} »`);
      const speaker = SPEAKERS[match[1]] || match[1];
      lines.push({ speaker, mood: match[2] || 'neutral', text: quote(speaker, match[3]) });
    });
    return lines;
  }

  function castOf(entry) {
    const cast = { ...(entry.cast || {}) };
    if (entry.throne) cast.throne = { throne: entry.throne };
    return Object.fromEntries(Object.entries(cast).map(([key, member]) => {
      if (member.boss) return [key, dlcPeople[member.boss]];
      if (member.hero) {
        const { displayName, age } = scenes.heroines[member.hero];
        return [key, { hero: member.hero, name: displayName, age }];
      }
      if (member.throne) {
        const boss = BOSSES[member.throne] || {};
        return [key, {
          throne: member.throne, name: THRONE_NAMES[member.throne], age: boss.age,
          portrait: boss.portrait, face: FACES[member.throne], ratio: 640 / 512
        }];
      }
      return [key, member.portrait ? { ...member, face: NOVA_FACE, ratio: 1200 / 896 } : { ...member }];
    }));
  }

  function build(book, entry, step) {
    const dialogue = (id, text, rest) => ({ id, kind: 'dialogue', lines: parse(entry.id, text), ...rest });
    const choice = number => ({
      id: `choice-${number}`, kind: 'choice', narrativeOnly: true, prompt: entry[`q${number}`],
      options: [
        ...['a', 'b'].map(side => ({
          id: side, label: entry[`${side}${number}`][0], nextBeat: `${side}${number}`,
          consentAction: 'narrative', memoryFlag: memoryFlag(entry.id, number, side)
        })),
        { id: 'pause', label: entry.pause[0], nextBeat: 'pause', consentAction: 'pause' }
      ]
    });
    const branch = (side, number, nextBeat) => dialogue(`${side}${number}`, entry[`${side}${number}`][1], {
      nextBeat, onEnterEffects: { setFlags: [memoryFlag(entry.id, number, side)] }
    });
    const beats = [
      dialogue('open', entry.open, { nextBeat: 'choice-1' }), choice(1),
      branch('a', 1, 'middle'), branch('b', 1, 'middle'),
      dialogue('middle', entry.mid, { nextBeat: 'choice-2' }), choice(2),
      branch('a', 2, 'end'), branch('b', 2, 'end'),
      dialogue('end', entry.end, {
        end: true, endState: 'completed', onEnterEffects: { setFlags: [`vn.${entry.hero}.${entry.id}.complete`] }
      }),
      dialogue('pause', entry.pause[1], { end: true, endState: 'paused' })
    ];
    const words = beats.flatMap(beat => beat.lines || []).reduce((sum, line) => sum + line.text.split(/\s+/u).length, 0);
    return {
      id: entry.id, title: entry.title, subtitle: entry.subtitle, summary: entry.summary,
      estimatedMinutes: Math.max(2, Math.round(words / 150)), entryBeat: 'open', beats,
      chronicle: {
        book: book.id, step, throne: entry.throne || null, previous: null, cast: castOf(entry), music: entry.music,
        backdrop: entry.backdrop || mapSrc(guestHeroines[entry.hero].dlc, entry.map), view: entry.view || null
      }
    };
  }

  const chronicles = new Map();
  const heroines = { ...scenes.heroines, ...guestHeroines };
  books.forEach(book => {
    const last = {};
    book.chapters.forEach(entry => {
      const heroine = heroines[entry.hero];
      if (!heroine) return;
      const previous = last[entry.hero];
      const chapter = build(book, entry, previous ? previous.chronicle.step + 1 : 0);
      if (book.id === 'prequel' && previous) chapter.chronicle.previous = previous.id;
      last[entry.hero] = chapter;
      chronicles.set(chapter.id, chapter);
      heroines[entry.hero] = { ...heroine, chapters: [...heroine.chapters, chapter] };
    });
  });
  scenes.heroines = heroines;
  Object.keys(guestHeroines).forEach(id => { guestHeroines[id] = heroines[id]; });

  const sheetOf = heroId => dlcPeople[heroId]?.sheet.src || `assets/vn/expressions/${heroId}-expressions-v1.webp`;
  const of = chapterId => chronicles.get(chapterId)?.chronicle || null;

  // --- Déblocages : toujours formulés, jamais devinés ---------------------

  const campaignName = pack => root.INFERNAL_CITY_DLC_CAMPAIGNS?.packs
    .find(entry => entry.campaign.id === pack.campaign)?.campaign.name || pack.name;

  function lockReason(engine, hero, chapter) {
    if (!hero || hero.unlocked === false) return 'Héroïne non disponible';
    if (engine.vnSceneProgress.chapterResults[engine.getVnChapterKey(hero.id, chapter.id)]?.startsWith('completed')) return '';
    if (FREE_ALLIES.includes(hero.id) && !hero.allied) return 'Alliance libre requise';
    const { book, step, throne, previous } = chapter.chronicle;
    if (book === 'dlc') {
      const { dlc } = guestHeroines[hero.id];
      if (engine.dlcCampaignsCompleted?.includes(dlc.campaign)) return '';
      if (step > 0) return `Terminez la campagne « ${campaignName(dlc)} »`;
      return engine.dlcCampaignsStarted?.includes(dlc.campaign) ? '' : `Lancez une première partie de « ${campaignName(dlc)} »`;
    }
    const finished = id => engine.completedCampaignIds?.has(id) === true;
    if (book === 'prequel') {
      const { trust, campaign, name } = PREQUEL_STEPS[step];
      if ((hero.affinityLvl || 1) < trust && !finished(campaign)) return `Confiance ${trust}/5 ou campagne « ${name} » terminée`;
      const done = !previous || engine.vnSceneProgress.chapterResults[engine.getVnChapterKey(hero.id, previous)]?.startsWith('completed');
      return done ? '' : `Terminez d’abord « ${chronicles.get(previous).title} »`;
    }
    // L’Aftermath suit l’Épilogue ; sans cette extension, il suit la fin de l’Acte III.
    const allies = Array.isArray(engine.alliedThrones) ? engine.alliedThrones : null;
    const missing = [];
    if (!(allies || engine.defeatedBossIds || []).includes(throne)) {
      missing.push(`${allies ? 'ralliez' : 'repoussez'} ${THRONE_NAMES[throne]}`);
    }
    const epilogue = engine.getCampaignDefinition(EPILOGUE)?.id === EPILOGUE;
    if (!finished(epilogue ? EPILOGUE : 'abyss_fall')) {
      missing.push(`terminez « ${epilogue ? 'Le Jugement du Zénith' : 'Chute de l’Abîme'} »`);
    }
    const text = missing.join(' et ');
    return text && text[0].toUpperCase() + text.slice(1);
  }

  const baseLock = proto.getVnChapterLockReason;
  proto.getVnChapterLockReason = function getChronicleLockReason(hero, chapter) {
    return chapter?.chronicle ? lockReason(this, hero, chapter) : baseLock.call(this, hero, chapter);
  };

  // Ces chapitres ne reposent sur aucun accord romantique : le retirer ne les interrompt pas.
  const baseRedirect = proto.redirectSavedVnSessionAfterRevocation;
  proto.redirectSavedVnSessionAfterRevocation = function keepChronicleSession(heroId) {
    return of(this.vnSceneProgress.active?.chapterId) ? undefined : baseRedirect.call(this, heroId);
  };

  // Les CG de conclusion du Studio comptent les chapitres relationnels, pas les chroniques.
  const baseConclusion = proto.getStudioConclusionUnlockState;
  proto.getStudioConclusionUnlockState = function getConclusionWithoutChronicles(conclusion) {
    const progress = this.vnSceneProgress;
    const chapterResults = Object.fromEntries(Object.entries(progress.chapterResults || {})
      .filter(([key]) => !of(key.slice(key.indexOf('.') + 1))));
    this.vnSceneProgress = { ...progress, chapterResults };
    try {
      return baseConclusion.call(this, conclusion);
    } finally {
      this.vnSceneProgress = progress;
    }
  };

  // --- Lecture ------------------------------------------------------------

  const baseExpansion = proto.getVnExpansionChapter;
  proto.getVnExpansionChapter = function getChroniclePresentation(heroId, chapterId) {
    const chronicle = of(chapterId);
    if (!chronicle) return baseExpansion.call(this, heroId, chapterId);
    return {
      id: chapterId, cgSrc: chronicle.backdrop, backdropSrc: chronicle.backdrop, musicMood: chronicle.music,
      expressionSheetSrc: sheetOf(heroId), loreChoices: []
    };
  };

  const baseContext = proto.getActiveVnContext;
  proto.getActiveVnContext = function getContextWithRecalls() {
    const context = baseContext.call(this);
    if (!context?.chapter.chronicle || context.beat.kind !== 'dialogue') return context;
    const lines = context.beat.lines.map(line => {
      const recall = line.recalls?.findLast(entry => this.vnSceneProgress.flags.includes(entry.flag));
      return recall ? { ...line, text: recall.text, mood: recall.mood } : line;
    });
    return { ...context, beat: { ...context.beat, lines } };
  };

  const baseSpeaker = proto.getVnSpeakerName;
  proto.getVnSpeakerName = function getChronicleSpeaker(speaker, heroine) {
    const cast = of(this.activeVnSession?.chapterId)?.cast;
    if (speaker === 'duet' && cast) return `${heroine.displayName} et ${cast.throne.name}`;
    return cast?.[speaker]?.name || baseSpeaker.call(this, speaker, heroine);
  };

  const baseExpression = proto.setVnExpressionMood;
  proto.setVnExpressionMood = function setSpeakerPortrait(heroId, mood, chapterId) {
    const portrait = document.getElementById('vn-expression-portrait');
    const cast = of(chapterId)?.cast;
    if (portrait) {
      portrait.style.backgroundSize = '';
      delete portrait.dataset.cover;
    }
    const context = cast && this.getActiveVnContext();
    const spoken = context?.beat.lines?.slice(0, context.session.lineIndex + 1)
      .findLast(line => line.speaker === 'hero' || cast[line.speaker]);
    const guest = cast?.[spoken?.speaker] || (guestHeroines[heroId] && dlcPeople[heroId]);
    if (!guest) return baseExpression.call(this, heroId, mood, chapterId);
    if (guest.sheet) {
      baseExpression.call(this, heroId, 'quiet', chapterId);
      if (portrait) {
        paintSheet(portrait, guest.sheet);
        portrait.hidden = false;
        portrait.dataset.cover = 'guest';
        portrait.setAttribute('aria-label', `Portrait de ${guest.name}, ${guest.age} ans`);
      }
      return undefined;
    }
    if (guest.hero) return baseExpression.call(this, guest.hero, mood, chapterId);
    // L’appel d’origine arrête d’abord l’animation du portrait de l’héroïne.
    baseExpression.call(this, heroId, 'quiet', chapterId);
    if (!portrait) return undefined;
    portrait.hidden = !guest.portrait;
    if (!guest.portrait) return undefined;
    const zoom = 2.8;
    const [x, y] = guest.face;
    const place = (center, size) => `${Math.max(0, Math.min(100, 100 * (center * size - 0.5) / (size - 1))).toFixed(1)}%`;
    portrait.style.backgroundImage = `url("${guest.portrait}")`;
    portrait.style.backgroundSize = `${zoom * 100}% auto`;
    portrait.style.backgroundPosition = `${place(x, zoom)} ${place(y, zoom * guest.ratio)}`;
    portrait.setAttribute('aria-label', `Portrait de ${guest.name}, ${guest.age} ans`);
    return undefined;
  };

  const baseImage = proto.setVnSceneImage;
  proto.setVnSceneImage = function setChronicleImage(heroId, chapter = null) {
    const result = baseImage.call(this, heroId, chapter);
    const image = document.getElementById('vn-scene-img');
    if (!image) return result;
    if (chapter?.chronicle) image.alt = `Illustration du chapitre « ${chapter.title} »`;
    const dlc = guestHeroines[heroId]?.dlc;
    const [x, y, zoom] = chapter?.chronicle?.view || (dlc ? [50, 0, 1.4] : []);
    // Une carte de combat vue de haut : on en cadre un coin d’architecture, jamais le même.
    image.style.objectPosition = zoom ? `${x}% ${y}%` : '';
    image.style.transformOrigin = zoom ? `${x}% ${y}%` : '';
    image.style.transform = zoom ? `scale(${zoom})` : '';
    // Assombrie pour que les titres restent lisibles ; le dernier chapitre se passe toujours le soir.
    image.style.filter = zoom ? `brightness(${chapter?.chronicle.step === 2 ? 0.6 : 0.78}) saturate(1.15)` : '';
    if (dlc && !chapter) {
      image.src = mapSrc(dlc, 0);
      image.alt = `Décor de « ${dlc.salon} »`;
      const portrait = document.getElementById('vn-expression-portrait');
      if (portrait) {
        paintSheet(portrait, dlcPeople[heroId].sheet);
        portrait.hidden = false;
        portrait.dataset.cover = 'guest';
        portrait.setAttribute('aria-label', `Portrait de ${dlcPeople[heroId].name}, ${dlcPeople[heroId].age} ans`);
      }
    }
    return result;
  };

  const baseRender = proto.renderActiveVnBeat;
  proto.renderActiveVnBeat = function renderChronicleBeat(options) {
    const result = baseRender.call(this, options);
    const context = this.getActiveVnContext();
    const revoke = document.getElementById('btn-vn-revoke');
    // Rien à révoquer dans un récit qui ne demande aucun accord romantique.
    if (revoke) revoke.hidden = Boolean(context?.chapter.chronicle) && !context.hero.romanceOptIn;
    if (context?.beat.narrativeOnly) {
      const set = (id, text) => { const node = document.getElementById(id); if (node) node.textContent = text; };
      set('vn-speaker-name', 'Votre réponse');
      set('vn-line-progress', 'CHOIX NARRATIF');
      set('vn-dialogue-text', 'Ce choix sera rappelé plus tard. Il n’a aucun effet militaire et n’est pas chronométré.');
    }
    return result;
  };

  // Une relecture peut changer d’avis : le dernier choix remplace l’ancien, il ne s’y ajoute pas.
  const baseChoose = proto.chooseVnOption;
  proto.chooseVnOption = function chooseChronicleOption(option) {
    const beat = this.getActiveVnContext()?.beat;
    if (beat?.narrativeOnly && option.memoryFlag) {
      const siblings = beat.options.map(entry => entry.memoryFlag);
      this.vnSceneProgress.flags = [...this.vnSceneProgress.flags.filter(flag => !siblings.includes(flag)), option.memoryFlag];
    }
    return baseChoose.call(this, option);
  };

  // --- Liste des chapitres ------------------------------------------------

  const baseBrowser = proto.renderVnChapterBrowser;
  proto.renderVnChapterBrowser = function renderChronicleBrowser(heroId, ...args) {
    const result = baseBrowser.call(this, heroId, ...args);
    const list = document.getElementById('vn-chapter-list');
    const mine = (this.getVnHeroine(heroId)?.chapters || []).filter(chapter => chapter.chronicle);
    if (!list?.querySelector) return result;
    const line = (tag, className, text) => Object.assign(document.createElement(tag), { className, textContent: text });
    books.forEach(book => {
      const chapters = mine.filter(chapter => chapter.chronicle.book === book.id);
      const first = chapters.length && list.querySelector(`[data-chapter-id="${chapters[0].id}"]`);
      if (!first) return;
      const read = chapters.filter(chapter => (
        this.vnSceneProgress.chapterResults[this.getVnChapterKey(heroId, chapter.id)]?.startsWith('completed')
      )).length;
      first.before(line('h3', 'vn-chronicle-heading', `${guestHeroines[heroId]?.dlc.salon || book.title} · ${read}/${chapters.length} lus`));
      chapters.forEach(chapter => {
        const card = list.querySelector(`[data-chapter-id="${chapter.id}"]`);
        const guests = Object.values(chapter.chronicle.cast);
        const state = card.querySelector('.vn-chapter-state');
        if (guests.length) state.before(line('span', '', `Avec ${guests.map(guest => `${guest.name}, ${guest.age} ans`).join(' · ')}`));
        const kept = chapter.beats.flatMap(beat => beat.options || [])
          .filter(option => this.vnSceneProgress.flags.includes(option.memoryFlag)).map(option => option.label);
        if (kept.length) card.append(line('span', 'vn-chapter-memory', `Souvenir gardé : ${kept.join(' · ')}`));
      });
    });
    return result;
  };

  root.INFERNAL_VN_CHRONICLES = Object.freeze({ chapters: [...chronicles.values()], throneNames: THRONE_NAMES, guests: guestHeroines, people: dlcPeople, paintSheet, mapSrc, campaignName });
}(typeof window !== 'undefined' ? window : globalThis));
