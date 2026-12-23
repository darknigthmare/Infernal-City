const { test: base, expect } = require('@playwright/test');

const test = base.extend({
  page: async ({ page }, use) => {
    const runtimeFailures = [];
    page.on('pageerror', error => runtimeFailures.push(`pageerror: ${error.message}`));
    page.on('console', message => {
      if (message.type() === 'error') runtimeFailures.push(`console: ${message.text()}`);
    });
    await use(page);
    expect(runtimeFailures, 'aucune erreur JavaScript/console ne doit atteindre le joueur').toEqual([]);
  }
});

async function openBriefing(page) {
  await page.goto('/', { waitUntil: 'load' });
  await page.waitForFunction(() => (
    Boolean(window.__INFERNAL_CITY_GAME__)
    && !window.__infernalBootError
  ));
  const gate = page.locator('#adult-gate-modal');
  await expect(gate).toBeVisible();
  await expect(gate).toHaveClass(/active/);
  await page.locator('#btn-enter-adult').click();
  await expect(gate).not.toHaveClass(/active/);
  const briefing = page.locator('#mission-briefing-modal');
  await expect(briefing).toBeVisible();
  await expect(briefing).toHaveClass(/active/);
  return briefing;
}

async function beginCampaign(page) {
  await openBriefing(page);
  const tutorialToggle = page.locator('#guided-tutorial-toggle');
  if (await tutorialToggle.isChecked()) await tutorialToggle.uncheck();
  await page.locator('#btn-start-campaign').click();
  await expect(page.locator('#mission-briefing-modal')).not.toHaveClass(/active/);
  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT');
  await expect(page.locator('#game-canvas')).toBeVisible();
}

function parseCoins(text) {
  return Number(String(text).replace(/[^0-9]/g, ''));
}

async function placeDefenses(page, requestedCount = 1) {
  const canvas = page.locator('#game-canvas');
  const box = await canvas.boundingBox();
  expect(box, 'le champ de bataille doit avoir une surface interactive').not.toBeNull();
  const clearScreenPoints = await page.evaluate((count) => {
    const game = window.__INFERNAL_CITY_GAME__;
    const canvasNode = document.getElementById('game-canvas');
    const rect = canvasNode.getBoundingClientRect();
    const view = game.getBattlefieldView();
    const bounds = game.getDefensePlacementBounds(18);
    const points = [];
    const candidates = [
      [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8],
      [0.35, 0.3], [0.65, 0.3], [0.35, 0.7], [0.65, 0.7],
      [0.5, 0.25], [0.5, 0.75]
    ];
    for (const [xRatio, yRatio] of candidates) {
      const world = game.findValidDefensePlacement(
        bounds.minX + ((bounds.maxX - bounds.minX) * xRatio),
        bounds.minY + ((bounds.maxY - bounds.minY) * yRatio),
        { radius: 18, defenses: game.placedTowers }
      );
      if (!world) continue;
      const canvasX = view.screenCenterX + ((world.x - view.worldCenterX) * view.scale);
      const canvasY = view.screenCenterY + ((world.y - view.worldCenterY) * view.scale);
      const x = canvasX * (rect.width / canvasNode.width);
      const y = canvasY * (rect.height / canvasNode.height);
      if (x < 1 || x > rect.width - 1 || y < 1 || y > rect.height - 1) continue;
      const hit = document.elementFromPoint(rect.left + x, rect.top + y);
      if (hit === canvasNode) points.push({ x, y });
      if (points.length >= count + 4) break;
    }
    return points;
  }, requestedCount);
  expect(clearScreenPoints.length, 'une zone de construction visible doit rester accessible').toBeGreaterThanOrEqual(requestedCount);

  const cards = page.locator('.build-tower-card:not([disabled])');
  await expect(cards.first()).toBeVisible();
  await cards.first().click();

  let placed = 0;
  let coins = parseCoins(await page.locator('#hud-coins-txt').innerText());

  for (const position of clearScreenPoints) {
    if (placed >= requestedCount) break;
    await canvas.click({ position });
    await page.waitForTimeout(80);

    const managementModal = page.locator('#defense-management-modal.active');
    if (await managementModal.count()) {
      await managementModal.locator('.btn-close').click();
      continue;
    }

    const nextCoins = parseCoins(await page.locator('#hud-coins-txt').innerText());
    if (nextCoins < coins) {
      placed++;
      coins = nextCoins;
    }
  }

  expect(placed, 'au moins une défense doit pouvoir être placée par les interactions normales').toBeGreaterThanOrEqual(requestedCount);
  return placed;
}

async function dismissBlockingCombatModal(page) {
  const levelUp = page.locator('#level-up-modal.active');
  if (await levelUp.count()) {
    await levelUp.locator('.upgrade-card:not([disabled])').first().click();
    return true;
  }
  const cinematic = page.locator('#cinematic-modal.active');
  if (await cinematic.count()) {
    await page.locator('#btn-cinematic-continue').click();
    return true;
  }
  return false;
}

test('portail adulte → briefing → déploiement → combat, contrôles tactiques et QG', async ({ page }) => {
  await beginCampaign(page);

  const buildCards = page.locator('.build-tower-card');
  await expect(buildCards).toHaveCount(6);

  const zoomText = page.locator('#camera-zoom-txt');
  const initialZoom = await zoomText.innerText();
  await page.locator('#btn-camera-zoom-in').click();
  await expect(zoomText).not.toHaveText(initialZoom);

  await placeDefenses(page, 1);

  const pwaBanner = page.locator('#pwa-status-banner');
  await expect(pwaBanner).toBeVisible();
  await expect(pwaBanner).toHaveAttribute('data-actionable', 'false');
  await page.locator('#btn-open-hq').click();
  await expect(page.locator('#hq-menu-modal')).toHaveClass(/active/);
  await page.locator('#btn-resume-combat').click();
  await expect(page.locator('#hq-menu-modal')).not.toHaveClass(/active/);

  await page.locator('#btn-launch-wave').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('COMBAT');

  await page.locator('#btn-game-speed').click();
  await expect(page.locator('#btn-game-speed')).toHaveText('×2');
  await page.locator('#btn-game-speed').click();
  await expect(page.locator('#btn-game-speed')).toHaveText('×3');

  await page.locator('#btn-combat-pause').click();
  await expect(page.locator('#btn-combat-pause')).toHaveText('REPRENDRE');
  await expect(page.locator('#btn-combat-pause')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#btn-combat-pause').click();
  await expect(page.locator('#btn-combat-pause')).toHaveText('PAUSE');

  const layout = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    orientationBlocked: !document.getElementById('short-landscape-notice')?.hidden
  }));
  expect(layout.document).toBeLessThanOrEqual(layout.viewport + 1);
  expect(layout.orientationBlocked).toBe(false);
});

test('un checkpoint de vague survit au rechargement', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'parcours long exécuté une seule fois sur Chromium desktop');
  test.setTimeout(90_000);
  await beginCampaign(page);
  await placeDefenses(page, 3);
  await page.locator('#btn-launch-wave').click();
  await page.locator('#btn-game-speed').click();
  await page.locator('#btn-game-speed').click();

  const deadline = Date.now() + 55_000;
  while (Date.now() < deadline) {
    await dismissBlockingCombatModal(page);
    if ((await page.locator('#tactical-phase-txt').innerText()).includes('INTERMISSION')) break;
    await page.waitForTimeout(250);
  }
  await expect(page.locator('#tactical-phase-txt')).toContainText('INTERMISSION');

  const checkpoint = await page.evaluate(() => {
    const save = JSON.parse(localStorage.getItem('valkyrie_sweeper_save'));
    return save?.activeRun || null;
  });
  expect(checkpoint).toBeTruthy();
  expect(checkpoint.nextWave).toBeGreaterThanOrEqual(2);

  await page.reload();
  await page.locator('#btn-enter-adult').click();
  await expect(page.locator('#checkpoint-card')).toBeVisible();
  await page.locator('#btn-continue-run').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT');
  await expect(page.locator('#hud-wave-txt')).toHaveText(String(checkpoint.nextWave));
});

test('le Défi du jour impose un contrat déterministe et un deck de trois défenses', async ({ page }) => {
  await openBriefing(page);
  await expect(page.locator('#daily-challenge-date')).not.toHaveText('—');
  const date = await page.locator('#daily-challenge-date').innerText();
  const layout = await page.locator('#daily-challenge-layout').innerText();
  await page.locator('#btn-daily-challenge').click();

  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT');
  await expect(page.locator('.build-tower-card')).toHaveCount(3);
  await expect(page.locator('#hud-wave-txt')).toHaveText('1');

  await page.reload();
  await page.locator('#btn-enter-adult').click();
  await expect(page.locator('#daily-challenge-date')).toHaveText(date);
  await expect(page.locator('#daily-challenge-layout')).toHaveText(layout);
});

test('une panne de stockage déclenche une alerte persistante et actionnable', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'contrat de résilience indépendant du viewport');
  await page.addInitScript(() => {
    Storage.prototype.setItem = function blockedStorageWrite() {
      throw new DOMException('Quota intentionally unavailable in E2E', 'QuotaExceededError');
    };
  });
  await page.goto('/');
  await page.locator('#btn-enter-adult').click();
  await page.evaluate(() => window.__INFERNAL_CITY_GAME__.saveProgress());
  const banner = page.locator('#save-failure-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText(/stockage local|sauvegarde/i);
  await expect(page.locator('#btn-emergency-export')).toBeVisible();
});

test('les décors DLC se sélectionnent, les atlas s’animent à la demande et le choix persiste', async ({ page }, testInfo) => {
  const dlcRequests = [];
  page.on('request', request => {
    if (request.url().includes('/assets/dlc/illustrated-v1/')) dlcRequests.push(request.url());
  });
  await beginCampaign(page);
  expect(dlcRequests, 'aucun atlas DLC ne doit être chargé avant son utilisation').toEqual([]);

  await page.locator('#btn-open-hq').click();
  await page.locator('#btn-dlc-hub-toggle').click();
  const modal = page.locator('#dlc-hub-modal');
  await expect(modal).toHaveClass(/active/);
  await expect(modal.locator('.dlc-art-map')).toHaveCount(12);
  await expect(modal.locator('.dlc-art-sprite')).toHaveCount(0);
  expect(dlcRequests.every(url => url.includes('/maps/'))).toBe(true);

  const firstPack = page.locator('#dlc-paid-grid > .dlc-card').first();
  const secondMap = firstPack.locator('.dlc-art-map button').nth(1);
  const chosenName = await secondMap.innerText();
  await secondMap.click();
  await expect(firstPack.getByRole('button', { name: chosenName, exact: true })).toHaveAttribute('aria-pressed', 'true');
  const savedChoice = await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return { pack: game.activeDlcBiomeId, map: game.dlcMapSelections[game.activeDlcBiomeId] };
  });

  await firstPack.locator('.dlc-art-gallery summary').click();
  await expect(firstPack.locator('.dlc-art-sprite')).toHaveCount(12);
  const portrait = firstPack.locator('.dlc-art-sprite').first();
  await expect.poll(async () => portrait.evaluate(canvas => {
    const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    return pixels.some((value, index) => index % 4 === 3 && value > 24);
  }), { message: 'la galerie doit afficher un sprite décodé dans son canvas' }).toBe(true);
  const firstFrame = await portrait.evaluate(canvas => canvas.toDataURL());
  await expect.poll(() => portrait.evaluate(canvas => canvas.toDataURL()), {
    message: 'la galerie doit continuer son animation pendant la pause du QG'
  }).not.toBe(firstFrame);
  await testInfo.attach('galerie-dlc', { body: await page.screenshot(), contentType: 'image/png' });

  const lastPack = page.locator('#dlc-paid-grid > .dlc-card').last();
  await lastPack.locator('.dlc-art-map button').last().focus();
  await page.keyboard.press('Tab');
  await expect(lastPack.locator('.dlc-art-gallery summary')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(lastPack.locator('.dlc-art-gallery')).toHaveAttribute('open', '');
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport + 1);

  await page.reload();
  await page.locator('#btn-enter-adult').click();
  await expect.poll(() => page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return { pack: game.activeDlcBiomeId, map: game.dlcMapSelections[game.activeDlcBiomeId] };
  })).toEqual(savedChoice);
});

test('un terrain Haven, une unité aérienne et les effets tactiques utilisent leurs PNG en combat', async ({ page }, testInfo) => {
  await openBriefing(page);
  const layouts = page.locator('#layout-select');
  for (const id of ['haven_outer_port', 'haven_sunken_cathedral', 'haven_abyssal_reactor', 'haven_inner_citadel']) {
    await expect(layouts.locator(`option[value="${id}"]`)).toHaveCount(1);
  }
  await layouts.selectOption('haven_abyssal_reactor');
  const tutorial = page.locator('#guided-tutorial-toggle');
  if (await tutorial.isChecked()) await tutorial.uncheck();
  await page.locator('#btn-start-campaign').click();
  await expect.poll(() => page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    const image = game.approachTerrainImage;
    return game.isSpriteReady(image) && image.src.endsWith('/haven_abyssal_reactor.png');
  })).toBe(true);

  await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    game.isPaused = true;
    window.__tacticalDrawProof = new Set();
    const original = game.ctx.drawImage.bind(game.ctx);
    game.ctx.drawImage = (image, ...args) => {
      if (image.src) window.__tacticalDrawProof.add(image.src.split('/').at(-1));
      return original(image, ...args);
    };
    const enemy = game.spawnEnemy('air_bioforge_wasp', 0, { suppressCinematic: true });
    Object.assign(enemy, { x: 640, y: 250, facingAngle: 0 });
    game.projectiles.push(
      { type: 'bullet', sourceDefense: { type: 'cryo' }, x: 490, y: 300, vx: 200, vy: 0, radius: 7 },
      { type: 'plasma_mortar', sourceDefense: { type: 'missile' }, x: 700, y: 380, vx: 200, vy: 0, radius: 8 }
    );
    game.particles.push({ type: 'gravity_ring', synergyId: 'choc_thermique', x: 680, y: 520,
      radius: 10, maxRadius: 56, life: 0.16, maxLife: 0.34 });
  });
  await expect.poll(() => page.evaluate(() => {
    return ['air_bioforge_wasp.png', 'cryo_shard.png', 'siege_missile.png', 'choc_thermique.png']
      .every(name => window.__tacticalDrawProof.has(name));
  }), { timeout: 15_000, message: 'les nouveaux atlas doivent être décodés et réellement dessinés' }).toBe(true);
  const geometry = await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    const bounds = game.worldLayout.approachBounds;
    return { image: game.approachTerrainImage.naturalWidth / game.approachTerrainImage.naturalHeight,
      world: bounds.width / bounds.height, selected: game.selectedLayoutId };
  });
  expect(geometry.image).toBe(1.5);
  expect(geometry.world).toBe(geometry.image);
  expect(geometry.selected).toBe('haven_abyssal_reactor');
  await testInfo.attach('haven-aerien-effets-tactiques', { body: await page.screenshot(), contentType: 'image/png' });
});

test('le moteur atmosphérique compile ses shaders et survit à une perte de contexte', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('infernal_city_graphics_v1', 'balanced'));
  await openBriefing(page);
  const supported = await page.evaluate(() => Boolean(
    document.createElement('canvas').getContext('webgl2')?.getExtension('EXT_color_buffer_float')
  ));
  test.skip(!supported, 'WebGL2 flottant absent de ce navigateur');
  const result = await page.evaluate(async () => {
    const game = window.__INFERNAL_CITY_GAME__;
    const api = window.INFERNAL_CITY_ATMOSPHERE_GL;
    const renderer = api.createRenderer({ allowSoftware: true });
    const extension = renderer.canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    const frame = {
      quality: window.INFERNAL_CITY_GRAPHICS.tiers.balanced, view: [0, 0, 1200, 800], width: 300, height: 200,
      bodies: new Float32Array([600, 400, 60, 0, 1, 0, 0]), bodyCount: 1, arena: [0, 0, 1200, 800],
      camera: [600, 400], cameraHeight: 1300, terrain: null,
      sky: {
        sun: [0.6, 0, 0.8], sunColor: [0.2, 0.2, 0.2], ambient: [0.2, 0.2, 0.2], fogColor: [1, 1, 1],
        rainColor: [1, 1, 1], wind: [0, 0], slant: [0, 0], time: 1, cover: 0, fog: 0, rain: 0, wetness: 0, strike: [0, 0, 0]
      }
    };
    const pixels = () => {
      renderer.render(frame);
      const copy = document.createElement('canvas');
      copy.width = renderer.canvas.width;
      copy.height = renderer.canvas.height / 3;
      const ctx = copy.getContext('2d');
      ctx.drawImage(renderer.canvas, 0, 0);
      const at = (x, y) => [...ctx.getImageData(Math.floor(copy.width * x), Math.floor(copy.height * y), 1, 1).data];
      return { near: at(0.5, 0.4), far: at(0.03, 0.05) };
    };
    const first = pixels();
    const wait = name => new Promise(resolve => renderer.canvas.addEventListener(name, resolve, { once: true }));
    let event = wait('webglcontextlost');
    extension.loseContext();
    await event;
    const whileLost = renderer.render(frame);
    // The browser accepts a restore only once the loss event has finished.
    await new Promise(resolve => setTimeout(resolve, 50));
    event = wait('webglcontextrestored');
    extension.restoreContext();
    await event;
    return { first, whileLost, second: pixels(), live: game.renderAtmosphereGround(game.getBattlefieldView()) };
  });
  expect(result.first.near[1], 'la source verte éclaire son voisinage').toBeGreaterThan(result.first.far[1] + 20);
  expect(result.first.near[1]).toBeGreaterThan(result.first.near[0] + 20);
  expect(result.whileLost).toBe(false);
  expect(result.second).toEqual(result.first);
  expect(result.live, 'le jeu utilise bien le moteur').toBe(true);
});

test('Assaut Inversé : lancer un siège depuis le hub, déployer une escouade puis revenir au QG', async ({ page }) => {
  await beginCampaign(page);
  const campaignState = () => page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return [game.coins, game.wave, game.citadel.hp, game.citadel.maxHp, game.selectedLayoutId, game.runMode, game.gameplayPhase];
  });
  const before = await campaignState();
  await page.locator('#btn-open-hq').click();
  await page.locator('#btn-dlc-hub-toggle').click();
  await page.locator('#ra-boss-select').selectOption('vexara');
  await page.locator('.ra-siege-list [data-siege="1"]').click();

  await expect(page.locator('#ra-bar')).toBeVisible();
  await expect(page.locator('#ra-citadel')).toHaveAttribute('role', 'progressbar');
  await expect(page.locator('.build-tower-card').first()).toBeHidden();
  await page.locator('.ra-gate[data-side="west"]').click();
  await expect(page.locator('.ra-gate[data-side="west"]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('.ra-squad[data-card="sq_vanguard"]').click();
  await expect.poll(() => page.evaluate(() => window.__INFERNAL_CITY_GAME__.enemies.length)).toBeGreaterThan(0);

  await page.keyboard.press('Escape');
  const menu = page.locator('#reverse-assault-modal');
  await expect(menu).toHaveClass(/active/);
  await menu.getByRole('button', { name: 'RETOUR AU QG' }).click();
  await expect(page.locator('#dlc-hub-modal')).toHaveClass(/active/);
  await expect(page.locator('#ra-bar')).toHaveCount(0);
  await page.locator('#dlc-hub-modal .btn-close').click();
  await page.locator('#hq-menu-modal .btn-close').first().click();
  await expect(page.locator('.tactical-controls')).toContainText('PAUSE');
  expect(await campaignState()).toEqual(before);
});

test('Acte III : verrouillé par défaut, puis lancé à la vague 21 après les Dix Trônes', async ({ page }) => {
  await openBriefing(page);
  const option = page.locator('#campaign-select option[value="abyss_fall"]');
  await expect(option).toHaveJSProperty('disabled', true);
  await expect(option).toContainText('Terminez d’abord Les Dix Trônes');

  await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    game.completedCampaignIds.add('four_gates').add('ten_thrones');
    game.saveProgress();
  });
  await openBriefing(page);
  await expect(option).toHaveJSProperty('disabled', false);
  await page.locator('#guided-tutorial-toggle').uncheck();
  await page.locator('#campaign-select').selectOption('abyss_fall');
  await expect(page.locator('#campaign-objective')).toContainText('Vague 30');
  await page.locator('#btn-start-campaign').click();

  await expect(page.locator('#cinematic-title')).toHaveText('Chute de l’Abîme');
  await page.locator('#btn-cinematic-continue').click();
  await expect(page.locator('#cinematic-modal')).not.toHaveClass(/active/);
  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT · VAGUE 21');
  await placeDefenses(page, 1);
  await page.locator('#btn-launch-wave').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('COMBAT · VAGUE 21');
  await expect(page.locator('#comms-line-txt')).toContainText('les Trônes ont signé un pacte');
  await expect.poll(() => page.evaluate(() => window.__INFERNAL_CITY_GAME__.enemies.length)).toBeGreaterThan(0);
});

test('Épilogue : verrouillé, puis les dix Trônes ralliés ouvrent la vague 31, ses souveraines et ses renforts', async ({ page }) => {
  await openBriefing(page);
  const option = page.locator('#campaign-select option[value="zenith_judgement"]');
  await expect(option).toHaveJSProperty('disabled', true);
  await expect(option).toContainText('Terminez l’Acte III');

  await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    game.completedCampaignIds.add('four_gates').add('ten_thrones').add('abyss_fall');
    ['ossuary', 'nhalzara', 'astarra', 'umbrael', 'pestifera', 'vexara', 'kalix', 'malika', 'noctis'].forEach(id => game.rallyThrone(id));
    game.saveProgress();
  });
  await openBriefing(page);
  await expect(option).toContainText('9/10');
  await page.locator('#btn-briefing-eclipse').click();
  await page.locator('[data-throne="xyra"]').click();
  await page.locator('#btn-recruit-yes').click();
  const table = page.locator('#eclipse-table-modal');
  await expect(table).toHaveClass(/active/);
  await expect(table.locator('.eclipse-throne[aria-pressed="true"]')).toHaveCount(2);
  await page.keyboard.press('Escape');
  await expect(table).not.toHaveClass(/active/);
  await expect(option).toHaveJSProperty('disabled', false);

  await page.locator('#guided-tutorial-toggle').uncheck();
  await page.locator('#campaign-select').selectOption('zenith_judgement');
  await expect(page.locator('#campaign-objective')).toContainText('Vague 45');
  await page.locator('#btn-start-campaign').click();
  await expect(page.locator('#cinematic-title')).toHaveText('Le Jugement du Zénith');
  await page.locator('#btn-cinematic-continue').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT · VAGUE 31');
  await page.locator('#btn-launch-wave').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('COMBAT · VAGUE 31');
  const call = page.locator('#btn-eclipse-call');
  await expect(call).toHaveAttribute('aria-disabled', 'false', { timeout: 20000 });
  const box = await call.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  await call.click();
  expect(await page.evaluate(() => {
    const { eclipseRun } = window.__INFERNAL_CITY_GAME__;
    return [eclipseRun.sovereigns.length, eclipseRun.squads.length > 0, eclipseRun.cooldown > 30];
  })).toEqual([2, true, true]);
});

test('DLC Cathédrale Astrale : lancer la campagne depuis le hub, poser ses tours et combattre', async ({ page }) => {
  await beginCampaign(page);
  await page.locator('#btn-open-hq').click();
  await page.locator('#btn-dlc-hub-toggle').click();
  const panel = page.locator('[data-dlc-campaign="astral_cathedral"]');
  await expect(panel).toContainText('Réservés à cette campagne');
  await panel.getByRole('radio', { name: /Béatrice/u }).check();
  await panel.getByRole('button', { name: 'LANCER LA CAMPAGNE' }).click();

  await expect(page.locator('#cinematic-title')).toHaveText('La Cathédrale qui sonne midi');
  await page.locator('#btn-cinematic-continue').click();
  await expect(page.locator('#cinematic-modal')).not.toHaveClass(/active/);
  await expect(page.locator('#tactical-phase-txt')).toContainText('DÉPLOIEMENT · VAGUE 1');
  await expect(page.locator('.build-tower-card')).toHaveCount(22);
  await expect(page.locator('#hero-avatar-img')).toHaveAttribute('src', /^data:image\/png/u);
  // Le premier message radio garde son portrait, même s’il part avant la planche.
  await expect(page.locator('#comms-avatar-img')).toHaveAttribute('src', /^data:image\/png/u);
  await page.locator('.build-tower-card[data-tower-id="solar_organ"]').click();
  await placeDefenses(page, 1);
  await page.locator('#btn-launch-wave').click();
  await expect(page.locator('#tactical-phase-txt')).toContainText('COMBAT · VAGUE 1');
  await expect(page.locator('#comms-line-txt')).toContainText('Les cloches sonnent');
  await expect.poll(() => page.evaluate(() => window.__INFERNAL_CITY_GAME__.enemies.length)).toBeGreaterThan(0);
  expect(await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return [game.selectedHero.id, game.worldLayout.id, game.placedTowers[0].id];
  })).toEqual(['beatrice', 'astral_parvis_solaire', 'solar_organ']);

  // Quitter le pack rend la campagne principale telle qu’elle était.
  await page.evaluate(() => window.__INFERNAL_CITY_GAME__.openMissionBriefing());
  expect(await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return [game.activeCampaignId, game.selectedHero.id, game.dlcRun];
  })).toEqual(['four_gates', 'aria', null]);
});

test('DLC Abysses : lancer la campagne, poser la Tour Sonar, puis fermer un sas du doigt', async ({ page }) => {
  await beginCampaign(page);
  await page.locator('#btn-open-hq').click();
  await page.locator('#btn-dlc-hub-toggle').click();
  const panel = page.locator('[data-dlc-campaign="bioluminescent_abyss"]');
  await panel.getByRole('radio', { name: /Thalassa/u }).check();
  await panel.getByRole('button', { name: 'LANCER LA CAMPAGNE' }).click();
  await expect(page.locator('#cinematic-title')).toHaveText('Le chant sous la coque');
  await page.locator('#btn-cinematic-continue').click();
  await expect(page.locator('#comms-avatar-img')).toHaveAttribute('src', /^data:image\/png/u);
  await page.locator('.build-tower-card[data-tower-id="sonar_tower"]').click();
  await placeDefenses(page, 1);
  await page.locator('#btn-launch-wave').click();
  await expect(page.locator('#comms-line-txt')).toContainText('La coque grince');
  expect(await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    return [game.selectedHero.id, game.worldLayout.id, game.placedTowers[0].id];
  })).toEqual(['thalassa', 'abyss_fosse_de_corail', 'sonar_tower']);

  const lock = await page.evaluate(() => {
    const game = window.__INFERNAL_CITY_GAME__;
    game.restoreRunCheckpoint({ ...game.createRunCheckpoint(), nextWave: 6, completedWave: 5 });
    game.isPaused = false;
    game.launchPreparedWave();
    const { x, y } = game.dlcRun.pack.maps[1].locks[1];
    const view = game.getBattlefieldView(game.canvas.width, game.canvas.height);
    const box = game.canvas.getBoundingClientRect();
    return {
      x: box.x + (((view.screenCenterX + ((x - view.worldCenterX) * view.scale)) * box.width) / game.canvas.width),
      y: box.y + (((view.screenCenterY + ((y - view.worldCenterY) * view.scale)) * box.height) / game.canvas.height)
    };
  });
  await page.mouse.click(lock.x, lock.y);
  await expect.poll(() => page.evaluate(() => window.__INFERNAL_CITY_GAME__.dlcRun.locks[1].closed)).toBeGreaterThan(0);
});

test('DLC Jardin, Désert, Arctique et Palais : chaque campagne se lance et ses deux cartes tournent', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await beginCampaign(page);
  for (const id of ['ashen_garden', 'glass_desert', 'cryo_bastion', 'brass_palace']) {
    await page.locator('#btn-open-hq').click();
    const panel = page.locator(`[data-dlc-campaign="${id}"]`);
    if (!await panel.isVisible()) await page.locator('#btn-dlc-hub-toggle').click();
    await panel.getByRole('button', { name: /^LANCER LA CAMPAGNE/u }).click();
    await page.locator('#btn-cinematic-continue').click();
    await page.locator('#btn-launch-wave').click();
    const first = await page.evaluate(() => window.__INFERNAL_CITY_GAME__.worldLayout.id);
    const state = await page.evaluate(async () => {
      const game = window.__INFERNAL_CITY_GAME__;
      game.restoreRunCheckpoint({ ...game.createRunCheckpoint(), nextWave: 10, completedWave: 9 });
      game.isPaused = false;
      game.launchPreparedWave();
      await new Promise(resolve => setTimeout(resolve, 2500));
      return { campaign: game.activeCampaignId, wave: game.wave, layout: game.worldLayout.id, enemies: game.enemies.length, clock: game.runElapsedSeconds };
    });
    expect(state).toMatchObject({ campaign: id, wave: 10 });
    expect(state.layout).not.toBe(first);
    expect(state.enemies).toBeGreaterThan(0);
  }
  expect(errors).toEqual([]);
});

test('Tutoriel : le panneau reste compact et laisse les commandes accessibles', async ({ page }) => {
  await page.goto('/');
  await page.locator('#btn-enter-adult').click();
  await page.locator('#guided-tutorial-toggle').check();
  await page.locator('#btn-start-campaign').click();
  const coach = page.locator('#tutorial-coach');
  await expect(coach).toBeVisible();
  const box = await coach.boundingBox();
  expect(box.height).toBeLessThan(150);
  const deck = await page.locator('#hud-build-bar').boundingBox();
  expect(box.y + box.height).toBeLessThanOrEqual(deck.y);
});
