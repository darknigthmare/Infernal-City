// Régénère les tableaux des sections 1 à 14 de docs/GAME_BIBLE.md depuis le code du jeu.
// node scripts/build-bible-tables.cjs          écrit le fichier
// node scripts/build-bible-tables.cjs --check  échoue si un tableau a dérivé
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.resolve(__dirname, '..');
const BIBLE = path.join(ROOT, 'docs/GAME_BIBLE.md');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');

function loadGame() {
  const window = { innerWidth: 1200, innerHeight: 800, addEventListener() {}, removeEventListener() {} };
  const context = vm.createContext({
    window, console, navigator: {},
    document: { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] },
    audio: new Proxy({}, { get: () => () => {} }),
    setTimeout: () => 0, clearTimeout() {}, requestAnimationFrame() {}, cancelAnimationFrame() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} }
  });
  [...read('index.html').matchAll(/<script src="([^"]+)"/gu)].map(match => match[1])
    .filter(name => !/^(audio|atmosphere-gl|graphics-runtime|pwa)/u.test(name))
    .forEach(name => vm.runInContext(read(name), context, { filename: name }));
  const globals = vm.runInContext(`({
    TOWER_TYPES, HERO_CLASSES, WEAPONS_DATA, DIFFICULTY_DATA, CAMPAIGN_STORY_DISPATCHES,
    COMPANION_FX_SPRITE_DATA, HAVEN_RADIO_IDS, engine: new GameEngine()
  })`, context);
  return { ...globals, window };
}

const cell = value => String(value ?? '—').replace(/\|/gu, '\\|').replace(/\s+/gu, ' ').trim();
const table = (heads, rows) => [
  `| ${heads.map(head => head.replace(/:$/u, '')).join(' | ')} |`,
  `|${heads.map(head => (head.endsWith(':') ? '---:' : '---')).join('|')}|`,
  ...rows.map(row => `| ${row.map(cell).join(' | ')} |`)
].join('\n');
const code = value => `\`${value}\``;
const bold = value => `**${value}**`;
const percent = value => `${Math.round((Number(value) || 0) * 100)} %`;

function buildTables() {
  const { window, engine, ...game } = loadGame();
  const expansion = window.INFERNAL_CITY_EXPANSION;
  const characters = window.INFERNAL_CITY_CHARACTERS;
  const legions = window.INFERNAL_CITY_ENEMY_LEGIONS;
  const adult = window.INFERNAL_CITY_ADULT_SCENES;
  const astral = window.INFERNAL_CITY_DLC_ASTRAL.PACKS[0];
  const html = read('index.html');
  const heroRow = hero => {
    const kit = engine.getHeroKit(hero.id) || {};
    return [
      code(hero.id), bold(hero.name), hero.age, hero.title,
      `${kit.active?.name || hero.abilityName} (${hero.cooldown} s)`, kit.ultimate?.name, kit.passive?.name, code(hero.startingWeapon)
    ];
  };
  const heroHeads = ['ID', 'Nom', 'Âge:', 'Titre', 'Compétence active', 'Ultime', 'Passif', 'Arme de départ'];
  const heroIds = Object.keys(game.HERO_CLASSES);
  const extensionIds = Object.values(characters.heroines).map(hero => hero.id);
  const astralHeroIds = Object.keys(astral.heroes);
  const heroTable = ids => table(heroHeads, ids.map(id => heroRow(game.HERO_CLASSES[id])));
  const towerRow = tower => [
    code(tower.id), bold(tower.name), `${tower.cost} 🪙`, tower.damage, tower.range, tower.fireRate || '—', tower.desc
  ];
  const towerHeads = ['ID', 'Nom', 'Coût:', 'Dégâts:', 'Portée:', 'Cadence (ms):', 'Rôle'];
  const unitHeads = ['ID', 'Nom', 'PV:', 'Vitesse:', 'Dégâts:', 'Contre-jeu'];
  const unitRow = unit => [code(unit.id), bold(unit.name), unit.stats.hp, unit.stats.speed, unit.stats.damage, unit.counterplay];
  const specializations = { ...expansion.defenseSpecializations };
  Object.entries(astral.towers).forEach(([id, tower]) => { specializations[id] = tower.specializations; });
  const sides = { north: 'nord', east: 'est', south: 'sud', west: 'ouest' };
  const waves = window.INFERNAL_CITY_CAMPAIGN_CONTENT.tenThronesWaves;

  return {
    'archives-adultes': `- **Archives adultes (\`adult-scenes.v1.js\`) :** \`${adult.bodyRoutes.length}\` routes corporelles individuelles, `
      + `\`${adult.bonusScenes.length}\` scènes bonus, \`${Object.keys(adult.villainCinematics).length}\` couples de cinématiques d’introduction et de défaite des Trônes.`,
    depeches: table(['Campagne', 'Vague:', 'Dépêche tactique'], [['four_gates', 'Quatre Portes'], ['ten_thrones', 'Dix Trônes']]
      .flatMap(([id, name]) => Object.entries(game.CAMPAIGN_STORY_DISPATCHES[id]).map(([wave, text]) => [name, bold(wave), text]))),
    'heroines-origine': heroTable(heroIds.filter(id => !extensionIds.includes(id) && !astralHeroIds.includes(id))),
    'heroines-extension': heroTable(extensionIds),
    'heroines-dlc': heroTable(astralHeroIds),
    trones: table(
      ['ID', 'Nom', 'Titre', 'Âge:', 'Vague:', 'PV:', 'Signature', 'Phases'],
      characters.campaigns.ten_thrones.bossSchedule.map(({ wave, bossId, hpMultiplier = 1 }) => {
        const boss = characters.bosses[bossId];
        return [
          code(boss.id), bold(boss.name), boss.title, boss.age, wave,
          hpMultiplier === 1 ? boss.stats.hp : `${boss.stats.hp} × ${String(hpMultiplier).replace('.', ',')}`,
          boss.signature.name, boss.phases.map(phase => `${phase.number}. ${phase.name}`).join(' · ')
        ];
      })
    ),
    'vagues-trones': table(['Vague:', 'Nom', 'Carte', 'Composition'], waves.map(wave => [
      wave.number, bold(wave.name), expansion.worldLayouts[wave.layoutPolicy]?.name || wave.layoutPolicy,
      wave.groups.map(group => `${group.count} ${legions.enemies[group.type]?.name || group.type}`).join(', ')
    ])),
    legions: table(
      ['Faction', 'Rang:', 'ID', 'Nom', 'PV:', 'Vitesse:', 'Armure:', 'Mécaniques'],
      Object.values(legions.enemies).map(unit => [
        legions.factions[unit.factionId].name, unit.tier, code(unit.id), bold(unit.name), unit.stats.hp, unit.stats.speed,
        percent(unit.stats.armor), unit.mechanics.map(mechanic => code(mechanic.type)).join(', ')
      ])
    ),
    aeriens: table(unitHeads, Object.values(window.INFERNAL_CITY_AERIAL_LEGIONS.enemies).map(unitRow)),
    lieutenants: table(['Vague:', ...unitHeads], window.INFERNAL_CITY_MINI_BOSSES.roster.map(unit => [unit.wave, ...unitRow(unit)])),
    saboteurs: table(unitHeads, window.INFERNAL_CITY_SABOTEURS.roster.map(unitRow)),
    tourelles: table(towerHeads, Object.values(game.TOWER_TYPES).map(towerRow)),
    'tourelles-dlc': table(towerHeads, Object.keys(astral.towers).map(id => towerRow(game.TOWER_TYPES[id]))),
    specialisations: table(['Défense', 'Branche A', 'Branche B'], Object.entries(specializations).map(([id, branches]) => [
      game.TOWER_TYPES[id].name, ...branches.map(branch => `${bold(branch.name)} — ${branch.description}`)
    ])),
    armes: table(
      ['ID', 'Arme', 'Dégâts:', 'Cadence (ms):', 'Portée:', 'Évolution'],
      [...Object.values(game.WEAPONS_DATA), game.WEAPONS_DATA[astral.weapon.id]]
        .filter((weapon, index, list) => list.indexOf(weapon) === index)
        .map(weapon => [
          code(weapon.id), bold(weapon.name), weapon.damage, weapon.fireRate, weapon.range,
          `${bold(weapon.evolutionName)} — ${weapon.evolutionDesc}`
        ])
    ),
    difficultes: table(
      ['ID', 'Nom', 'PV ennemis:', 'Vitesse ennemie:', 'Récompenses:', 'PV Citadelle:', 'Description'],
      Object.values(game.DIFFICULTY_DATA).map(entry => [
        code(entry.id), bold(entry.name),
        ...[entry.enemyHp, entry.enemySpeed, entry.reward, entry.citadelHp].map(value => `×${String(value).replace('.', ',')}`), entry.desc
      ])
    ),
    mutateurs: table(['ID', 'Mutateur', 'Effet'], window.INFERNAL_CITY_CAMPAIGN_CONTENT.infinitumMutators.map(entry => [code(entry.id), bold(entry.name), entry.description])),
    cartes: table(
      ['ID', 'Nom', 'Citadelle `(x, y)`', 'Provenance des vagues', 'Décor'],
      [
        ...Object.values(expansion.worldLayouts).map(layout => {
          const from = [...new Set(layout.spawnRoutes.map(route => sides[route.side] || route.side))].join(', ');
          return [
            code(layout.id), bold(layout.name), `(${layout.citadel.x}, ${layout.citadel.y})`,
            `${from} (${layout.spawnRoutes.length} routes)`, layout.terrainSrc ? code(layout.terrainSrc) : 'peint par le moteur'
          ];
        }),
        ...astral.maps.map(map => [
          code(map.id), `${bold(map.name)} (DLC-01)`, '(600, 400)', `Vagues jusqu’à ${map.untilWave} · ${map.ruleTitle.toLowerCase()}`, 'atlas du DLC'
        ])
      ]
    ),
    modales: table(['ID HTML', 'Titre'], html.split(/(?=<div class="modal-overlay)/u).slice(1).map(block => {
      const id = /id="([^"]+)"/u.exec(block)[1];
      const heading = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/u.exec(block)?.[1] || '';
      return [code(`#${id}`), heading.replace(/<[^>]+>/gu, '').trim() || '—'];
    })),
    'variables-css': table(['Variable', 'Valeur'], [...(/:root\s*\{([\s\S]*?)\}/u.exec(read('styles.v8.css'))?.[1] || '')
      .matchAll(/(--[\w-]+)\s*:\s*([^;]+);/gu)].map(([, name, value]) => [code(name), code(value.trim())])),
    atlas: table(['Clé', 'Grille', 'Taille (px):', 'FPS:', 'Chemin'], Object.entries(game.COMPANION_FX_SPRITE_DATA).map(([id, sprite]) => [
      code(id), `${sprite.columns}×${sprite.rows}`, sprite.size, sprite.fps, code(sprite.src)
    ])),
    // Les invitées de DLC (`dlc`) ont leurs propres chapitres, décrits au §17.
    romans: `- **Corpus :** ${Object.values(window.INFERNAL_VN_SCENES.heroines).filter(hero => !hero.dlc).reduce((sum, hero) => sum + hero.chapters.length, 0)} longs chapitres, `
      + `soit trois pour chacune des ${Object.values(window.INFERNAL_VN_SCENES.heroines).filter(hero => !hero.dlc).length} héroïnes de Haven, avec expressions, illustrations dédiées et souvenirs persistants sans effet en combat.`,
    bruitages: `- **Bruitages :** ${[...read('audio.v8.js').matchAll(/^ {2}(play[A-Z]\w*)\(/gmu)].map(match => code(`${match[1]}()`)).join(', ')}.`,
    radio: table(['ID', 'Station'], [...game.HAVEN_RADIO_IDS].map(id => [
      code(id), new RegExp(`<option value="${id}">([^<]+)<`, 'u').exec(html)?.[1]
    ]))
  };
}

function render(source) {
  const tables = buildTables();
  const used = new Set();
  const output = source.replace(/(<!-- auto:([\w-]+) -->\n)[\s\S]*?(\n<!-- \/auto -->)/gu, (match, open, name, close) => {
    if (!tables[name]) throw new Error(`Tableau inconnu dans la bible : ${name}`);
    used.add(name);
    return `${open}${tables[name]}${close}`;
  });
  const missing = Object.keys(tables).filter(name => !used.has(name));
  if (missing.length) throw new Error(`Tableaux absents de la bible : ${missing.join(', ')}`);
  return output;
}

module.exports = { BIBLE, buildTables, render };

if (require.main === module) {
  const source = fs.readFileSync(BIBLE, 'utf8');
  const output = render(source);
  if (process.argv.includes('--check')) {
    if (output !== source) {
      console.error('GAME_BIBLE.md a dérivé du code : node scripts/build-bible-tables.cjs');
      process.exit(1);
    }
  } else fs.writeFileSync(BIBLE, output);
}
