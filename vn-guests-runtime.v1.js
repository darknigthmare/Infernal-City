/**
 * Infernal City — les douze héroïnes de DLC hors du champ de bataille (GAME_BIBLE §17, `vnPack`).
 * Salon, tenues et ambiances de Studio ; leurs chapitres sont lus par vn-chronicles-runtime.v1.js.
 * Données dans vn-dlc.v1.js. Aucun effet militaire, aucune affinité, aucun présent.
 */
(function installDlcSalon(root) {
  'use strict';

  const data = root.INFERNAL_VN_DLC;
  const chronicles = root.INFERNAL_VN_CHRONICLES;
  if (typeof GameEngine !== 'function' || !data || !chronicles?.guests) return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityDlcSalonV1) return;
  Object.defineProperty(proto, '__infernalCityDlcSalonV1', { value: true });

  const { guests, people, paintSheet, mapSrc, campaignName } = chronicles;
  const campaignIds = data.packs.map(pack => pack.campaign);
  const guestOf = id => (Object.hasOwn(guests, id) ? guests[id] : null);
  // Une héroïne n’existe dans le moteur que lorsque la campagne de son DLC est installée.
  const presentHeroes = pack => Object.values(guests)
    .filter(guest => guest.dlc.campaign === pack.campaign && HERO_CLASSES[guest.id]).map(guest => HERO_CLASSES[guest.id]);
  const completed = (engine, campaign) => engine.dlcCampaignsCompleted?.includes(campaign) === true;
  const started = (engine, campaign) => completed(engine, campaign) || engine.dlcCampaignsStarted?.includes(campaign) === true;

  const byNode = id => document.getElementById(id);
  function el(tag, className = '', text = '') {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }
  function bust(heroId, filter = '') {
    const node = el('span', 'dlc-bust');
    node.setAttribute('role', 'img');
    node.setAttribute('aria-label', `Portrait de ${people[heroId].name}, ${people[heroId].age} ans`);
    paintSheet(node, people[heroId].sheet);
    node.style.filter = filter;
    return node;
  }
  function button(className, action, text, onClick) {
    const node = el('button', className, text);
    node.dataset.action = action;
    node.addEventListener('click', onClick);
    return node;
  }

  // --- Sauvegarde ---------------------------------------------------------

  const baseSave = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createDlcSalonData() {
    return {
      ...baseSave.call(this),
      dlcCampaignsStarted: (this.dlcCampaignsStarted || []).slice(),
      dlcOutfits: { ...this.dlcOutfits }
    };
  };

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadDlcSalon() {
    const result = baseLoad.call(this);
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null'); } catch (_) { /* Déjà signalé par la lecture de base. */ }
    const known = Array.isArray(saved?.dlcCampaignsStarted) ? saved.dlcCampaignsStarted : [];
    // Une partie déjà en cours avant ce module compte comme lancée.
    const running = [this.dlcCheckpoint?.activeCampaignId, ...Object.keys(this.dlcSavedRuns || {})];
    this.dlcCampaignsStarted = campaignIds.filter(id => known.includes(id) || running.includes(id));
    this.dlcOutfits = {};
    Object.keys(data.outfits).forEach(heroId => {
      const index = saved?.dlcOutfits?.[heroId];
      if (Number.isInteger(index) && data.outfits[heroId][index]) this.dlcOutfits[heroId] = index;
    });
    return result;
  };

  ['startDlcCampaign', 'resumeDlcCampaign'].forEach(method => {
    const base = proto[method];
    if (typeof base !== 'function') return;
    proto[method] = function rememberDlcCampaign(campaignId, ...args) {
      const result = base.call(this, campaignId, ...args);
      if (result && !this.dlcCampaignsStarted?.includes(campaignId)) {
        this.dlcCampaignsStarted = [...(this.dlcCampaignsStarted || []), campaignId];
        this.saveProgress();
      }
      return result;
    };
  });

  // --- Salon --------------------------------------------------------------

  function guestCard(engine, hero) {
    const guest = guestOf(hero.id);
    const card = el('article', 'harem-card dlc-guest-card');
    card.dataset.heroId = hero.id;
    const meta = el('div', 'adult-profile-meta');
    meta.append(el('span', '', `${guest.age} ans`), el('span', '', guest.title));
    const actions = el('div', 'relationship-actions');
    const answer = (action, message) => () => {
      hero.lastLoungeMessage = message;
      engine.announceLoungeResult(hero, action);
    };
    actions.append(
      button('btn-secondary', 'vn', `HISTOIRE VN · ${engine.getUnlockedVnChapterCount(hero)}/${guest.chapters.length}`, () => engine.openVisualNovel(hero.id)),
      button('btn-secondary', 'talk', 'PARLER', answer('talk', data.heroines[hero.id].lounge)),
      button('btn-secondary', 'pause', 'PAS MAINTENANT', answer('pause', 'Vous remettez la conversation à plus tard. Rien ne change entre vous.'))
    );
    if (completed(engine, guest.dlc.campaign)) {
      actions.append(button('btn-secondary', 'studio', 'POSER AU STUDIO', () => engine.openDlcStudio(hero.id)));
    }
    card.append(bust(hero.id, wornFilter(engine, hero.id)), el('h3', '', guest.displayName), meta,
      el('p', 'relationship-copy', hero.lastLoungeMessage || `Voix : ${guest.voice}.`), el('p', 'relationship-boundary', guest.boundary), actions);
    return card;
  }

  const baseSalon = proto.openHaremModal;
  proto.openHaremModal = function openSalonWithGuests(focusRequest = null) {
    const wasOpen = byNode('harem-lounge-modal')?.classList.contains('active');
    const result = baseSalon.call(this, focusRequest);
    const grid = byNode('harem-grid-container');
    const packs = data.packs.filter(pack => presentHeroes(pack).length);
    if (!grid || !packs.length) return result;
    grid.append(el('h3', 'dlc-guest-heading', 'Invitées des extensions'));
    packs.filter(pack => started(this, pack.campaign)).forEach(pack => presentHeroes(pack).forEach(hero => grid.append(guestCard(this, hero))));
    const away = packs.filter(pack => !started(this, pack.campaign));
    if (away.length) {
      grid.append(el('p', 'dlc-guest-note', `Lancez leur campagne depuis « Extensions » pour les recevoir ici : ${
        away.map(pack => `${presentHeroes(pack).map(hero => hero.name).join(' et ')} (${campaignName(guestOf(presentHeroes(pack)[0].id).dlc)})`).join(', ')}.`));
    }
    if (wasOpen && guestOf(focusRequest?.heroId)) {
      grid.querySelector(`[data-hero-id="${focusRequest.heroId}"] [data-action="${focusRequest.action}"]`)?.focus({ preventScroll: true });
    }
    return result;
  };

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openHubWithStories(...args) {
    const result = baseHub.apply(this, args);
    data.packs.forEach(pack => {
      const panel = byNode('dlc-paid-grid')?.querySelector(`[data-dlc-campaign="${pack.campaign}"]`);
      if (!panel) return;
      const heroes = presentHeroes(pack);
      const { salon } = guestOf(heroes[0].id).dlc;
      const row = el('div', 'dlc-campaign-stories');
      row.append(el('p', '', `${salon} · 6 chapitres (le premier de chacune dès la première partie, les autres après la victoire), 4 tenues et 2 ambiances de Studio à la victoire.`));
      heroes.forEach(hero => row.append(button('btn-secondary', 'dlc-story',
        `HISTOIRE DE ${hero.name.replace('Lady ', '').split(' ')[0].toUpperCase()} · ${this.getUnlockedVnChapterCount(hero)}/3`, () => this.openVisualNovel(hero.id))));
      panel.append(row);
    });
    return result;
  };

  // --- Tenues -------------------------------------------------------------

  const wornIndex = (engine, heroId) => {
    const index = engine.dlcOutfits?.[heroId];
    return guestOf(heroId) && data.outfits[heroId][index] && completed(engine, guestOf(heroId).dlc.campaign) ? index : -1;
  };
  const wornFilter = (engine, heroId) => data.outfits[heroId]?.[wornIndex(engine, heroId)]?.[1] || '';

  proto.wearDlcOutfit = function wearDlcOutfit(heroId, index = null) {
    const guest = guestOf(heroId);
    if (!guest || (index !== null && (!data.outfits[heroId][index] || !completed(this, guest.dlc.campaign)))) return false;
    this.dlcOutfits = { ...this.dlcOutfits };
    if (index === null) delete this.dlcOutfits[heroId];
    else this.dlcOutfits[heroId] = index;
    this.saveProgress();
    this.updateHeroPresentation();
    return true;
  };

  const baseWardrobe = proto.openWardrobeModal;
  proto.openWardrobeModal = function openWardrobeWithDlc(...args) {
    const result = baseWardrobe.apply(this, args);
    const container = byNode('skin-options-container');
    if (!container) return result;
    data.packs.forEach(pack => {
      const heroes = presentHeroes(pack);
      if (!heroes.length) return;
      const { dlc } = guestOf(heroes[0].id);
      const owned = completed(this, pack.campaign);
      container.append(el('h3', 'dlc-guest-heading', dlc.salon));
      heroes.forEach(hero => data.outfits[hero.id].forEach(([name, filter], index) => {
        const worn = wornIndex(this, hero.id) === index;
        const card = el('button', `skin-card${worn ? ' active' : ''}`);
        Object.assign(card.dataset, { heroId: hero.id, skin: `dlc-${index}` });
        card.disabled = !owned;
        card.setAttribute('aria-pressed', String(worn));
        card.append(bust(hero.id, filter), el('h3', '', `${hero.name} — ${name}`), el('small', '', owned
          ? `Teinte de sa tenue de campagne${worn ? ' · portée, touchez pour l’ôter' : ''}`
          : `Terminez la campagne « ${campaignName(dlc)} »`));
        card.addEventListener('click', () => {
          this.wearDlcOutfit(hero.id, worn ? null : index);
          this.openWardrobeModal(...args);
          container.querySelector(`[data-hero-id="${hero.id}"][data-skin="dlc-${index}"]`)?.focus({ preventScroll: true });
          this.announce(`${hero.name} : ${worn ? 'tenue de campagne' : name}.`);
        });
        container.append(card);
      }));
    });
    return result;
  };

  const basePresentation = proto.updateHeroPresentation;
  proto.updateHeroPresentation = function updateDlcPresentation() {
    const result = basePresentation.call(this);
    const portrait = byNode('hero-avatar-img');
    if (portrait && guestOf(this.selectedHero?.id)) portrait.style.filter = wornFilter(this, this.selectedHero.id);
    return result;
  };

  const baseDrawHero = proto.drawHero;
  proto.drawHero = function drawHeroInDlcOutfit(x, y, options = {}) {
    const filter = wornFilter(this, options.heroId || this.selectedHero?.id);
    if (!filter || !('filter' in this.ctx)) return baseDrawHero.call(this, x, y, options);
    this.ctx.save();
    this.ctx.filter = filter;
    try { return baseDrawHero.call(this, x, y, options); } finally { this.ctx.restore(); }
  };

  // --- Studio -------------------------------------------------------------

  const ambiences = data.packs.flatMap(pack => pack.ambiences.map(([label, view], index) => {
    const { palette } = Object.values(guests).find(guest => guest.dlc.campaign === pack.campaign).dlc;
    return { id: `dlc-${pack.campaign}-${index}`, label, view, src: mapSrc(pack, index), campaign: pack.campaign, palette };
  }));

  // Une invitée pose avec les mêmes réglages que les autres ; le Studio lit `selectedHero` à l’ouverture seulement.
  proto.openDlcStudio = function openDlcStudio(heroId) {
    const guest = guestOf(heroId);
    if (!guest || !HERO_CLASSES[heroId] || !completed(this, guest.dlc.campaign)) return false;
    const own = this.selectedHero;
    this.selectedHero = HERO_CLASSES[heroId];
    try { this.openPhotoStudioModal(); } finally { this.selectedHero = own; }
    return true;
  };

  const baseStudio = proto.openPhotoStudioModal;
  proto.openPhotoStudioModal = function openStudioWithDlc(...args) {
    const result = baseStudio.apply(this, args);
    const select = byNode('studio-ambience-select');
    if (!select) return result;
    const campaign = guestOf(byNode('photo-studio-modal').dataset.heroId)?.dlc.campaign;
    // Chez elle d’abord, puis les autres décors gagnés.
    const mine = ambiences.filter(entry => completed(this, entry.campaign))
      .sort((left, right) => Number(right.campaign === campaign) - Number(left.campaign === campaign));
    mine.forEach(entry => {
      const option = el('option', '', entry.label);
      option.value = entry.id;
      select.append(option);
    });
    if (campaign) this.updatePhotoStudioPreview();
    return result;
  };

  const basePoses = proto.getStudioPoseOptions;
  proto.getStudioPoseOptions = function getDlcPoses(heroId) {
    const guest = guestOf(heroId);
    if (!guest) return basePoses.call(this, heroId);
    return [{ id: 'dlc-campaign', label: 'Tenue de campagne' },
      ...(completed(this, guest.dlc.campaign) ? data.outfits[heroId].map(([label], index) => ({ id: `dlc-outfit-${index}`, label })) : [])];
  };

  const basePreviewSource = proto.getStudioPreviewSource;
  proto.getStudioPreviewSource = function getDlcPreviewSource(heroId, poseId) {
    return guestOf(heroId) ? HERO_CLASSES[heroId]?.avatar || '' : basePreviewSource.call(this, heroId, poseId);
  };

  const basePreview = proto.updatePhotoStudioPreview;
  proto.updatePhotoStudioPreview = function updateDlcPreview(...args) {
    const result = basePreview.apply(this, args);
    const preview = byNode('studio-preview-img');
    const frame = preview?.closest?.('.studio-preview-frame');
    if (!frame) return result;
    const heroId = byNode('photo-studio-modal')?.dataset.heroId;
    const ambience = ambiences.find(entry => entry.id === byNode('studio-ambience-select')?.value && completed(this, entry.campaign));
    Object.assign(frame.style, { backgroundSize: '', backgroundPosition: '' });
    if (ambience) {
      const { palette: { bg, primary, glow }, view: [x, y, zoom] } = ambience;
      frame.dataset.ambience = ambience.id;
      frame.style.backgroundImage = `radial-gradient(circle at 50% 38%, ${glow}33, transparent 60%), `
        + `linear-gradient(180deg, ${primary}22, ${bg}cc), url("${ambience.src}")`;
      frame.style.backgroundSize = `auto, auto, ${Math.round(zoom * 150)}% auto`;
      frame.style.backgroundPosition = `0 0, 0 0, ${x}% ${y}%`;
    }
    let model = frame.querySelector('.dlc-studio-model');
    const guest = guestOf(heroId);
    if (!model && guest) {
      model = el('div', 'dlc-studio-model');
      model.setAttribute('role', 'img');
      frame.append(model);
    }
    if (model) model.hidden = !guest;
    preview.classList.toggle('dlc-studio-hidden', Boolean(guest));
    if (guest) {
      const pose = byNode('studio-pose-select')?.value || '';
      paintSheet(model, people[heroId].sheet, true);
      model.style.filter = data.outfits[heroId][Number(/^dlc-outfit-(\d)$/u.exec(pose)?.[1] ?? NaN)]?.[1] || '';
      model.setAttribute('aria-label', `${guest.displayName}, adulte de ${guest.age} ans, ${ambience ? `décor « ${ambience.label} »` : 'fond neutre'}`);
    }
    return result;
  };

  root.INFERNAL_CITY_DLC_SALON = Object.freeze({ ambiences, outfits: data.outfits });
}(typeof window !== 'undefined' ? window : globalThis));
