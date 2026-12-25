/* Valkyrie Sweeper: Dark Siege - Comprehensive Game Engine */

const CAMPAIGN_FINAL_WAVE = 15;
const SAVE_VERSION = 8;
const RUN_CHECKPOINT_VERSION = 1;
const CAMPAIGN_STORAGE_KEY = 'valkyrie_sweeper_save';
const NARRATIVE_STORAGE_KEY = 'infernalCity.vnExpansion.v1';
const DAILY_FIRST_CLEAR_META_REWARD = 150;
// The player explicitly needs a long read on incoming hordes. Keep the compact
// construction arena intact, but make its traversable approach belt five times
// deeper than the previous 64-unit framing on every side.
const BATTLEFIELD_APPROACH_MARGIN = 64 * 5;
const BATTLEFIELD_MAX_CAMERA_ZOOM = 3.5;
const BATTLEFIELD_WORLD_WIDTH = 1200;
const BATTLEFIELD_WORLD_HEIGHT = 800;
const BATTLEFIELD_SPAWN_VISUAL_GUTTER = 12;
const BATTLEFIELD_PROJECTILE_PADDING = 120;
const DEFENSE_MIN_SCREEN_HIT_DIAMETER = 44;
// Human-scale units against a city-scale Citadel. The logical arena is unchanged:
// sprites shrink and the default framing closes in by the same amount, so units
// keep their on-screen size while the Citadel and the terrain grow around them.
const UNIT_VISUAL_SCALE = 0.68;
const BATTLEFIELD_PLAY_ZOOM = 1.5;
// Weapon ranges and orbits were authored from the centre of a 76-unit Citadel.
const CITADEL_AUTHORED_RADIUS = 76;
const MIN_TOWER_SCREEN_SIZE = 30;
const MIN_ENEMY_SCREEN_SIZE = 14;
const MIN_BOSS_SCREEN_SIZE = 46;
// Below the boss floor: on a phone the commander must not outgrow the mini-bosses.
const MIN_HERO_SCREEN_SIZE = 34;
const SPAWN_GATE_WORLD_SIZE = 132;
const SPAWN_GATE_SECTORS = ['north', 'east', 'south', 'west'];
const GAMEPAD_DEADZONE = 0.18;
const GAMEPAD_CAMERA_SPEED = 520;
const GAMEPAD_CURSOR_SPEED = 280;
// Mortier Plasma, Piège Inferno and Drone Laser: the defenses that burn (TOWER_TYPES[].type).
const THERMAL_TOWER_TYPES = new Set(['plasma', 'fire', 'drone']);
const SPECIALIST_ENEMY_TYPES = ['flying', 'bulwark', 'artillery', 'splitter'];
const HAVEN_RADIO_IDS = [
  'synthwave', 'gothic', 'industrial', 'chillwave', 'heavy',
  'celestial', 'abyssal', 'flora', 'desert', 'arctic', 'brass'
];
const BOSS_PHASE_THRESHOLDS = [0.66, 0.33];
const LAYOUT_TERRAIN_SOURCES = {
  convergence: 'assets/environment/infernal-city-approach-terrain.webp',
  western_wall: 'assets/environment/map-western-wall.webp',
  southern_watch: 'assets/environment/map-southern-watch.webp',
  twin_rift: 'assets/environment/map-twin-rift.webp'
};

const CAMPAIGN_STORY_DISPATCHES = Object.freeze({ four_gates: Object.freeze({
  1: 'Quatre Portes · Secteur 01 : les avant-gardes infernales sondent le périmètre d’Haven. Verrouillez les approches.',
  3: 'Relais de la Muraille : les meutes rapides contournent nos premiers bastions. Croisez les tirs de couverture.',
  5: 'Première brèche contenue : nos batteries tiennent, mais l’ennemi déploie déjà ses unités blindées sur les axes.',
  8: 'Alerte tactique Quatre Portes : signatures d’artillerie lourde repérées. Surveillez les tirs de siège longue portée.',
  10: 'Cœur du siège d’Haven : les lignes extérieures ploient sous la pression. Maintenez le réseau énergétique intact.',
  12: 'Assaut coordonné sur les quatre quadrants : aucune porte ne doit céder avant la relève de la garde.',
  15: 'Dernier assaut des Quatre Portes : le Léviathan approche. Toute la puissance d’Haven sur la brèche !'
}), ten_thrones: Object.freeze({
  1: 'Ouverture des Dix Trônes : au-delà des portes brisées, les seigneurs de guerre prennent personnellement le commandement.',
  11: 'Cinq Trônes repoussés, cinq encore debout. Les cours suivantes connaissent désormais nos lignes.',
  18: 'Protocole Dix Trônes : les régiments d’élite convergent vers la Citadelle. Optimisez chaque tourelle et chaque relais.',
  20: 'Assaut final des Dix Trônes : le dernier sceau vacille. Tenez Haven jusqu’à l’aube, Commandant.'
}) });

// The expansion normally arrives from expansion.v1.js. This deliberately small
// contract keeps the engine bootable when that optional data pack is blocked,
// loaded late or omitted by an older cached HTML shell.
const EXPANSION_FALLBACK = Object.freeze({
  version: 'fallback',
  world: { width: BATTLEFIELD_WORLD_WIDTH, height: BATTLEFIELD_WORLD_HEIGHT },
  worldLayouts: {
    convergence: {
      id: 'convergence',
      world: { width: BATTLEFIELD_WORLD_WIDTH, height: BATTLEFIELD_WORLD_HEIGHT },
      citadel: { x: 600, y: 400, radius: 45 },
      approachBounds: { minX: -320, minY: -320, maxX: 1520, maxY: 1120 },
      buildBounds: { minX: 24, minY: 24, maxX: 1176, maxY: 776 },
      spawnRoutes: SPAWN_GATE_SECTORS.map((side, index) => {
        const spawns = [
          { x: 600, y: -300 },
          { x: 1500, y: 400 },
          { x: 600, y: 1100 },
          { x: -300, y: 400 }
        ];
        return {
          id: `fallback_${side}`,
          side,
          spawn: spawns[index],
          polyline: [spawns[index], { x: 600, y: 400 }],
          cadenceOffsetMs: index * 180
        };
      })
    }
  },
  enemyDefinitions: {},
  waveScripts: {},
  heroKits: {},
  defenseSpecializations: {},
  infinitumMutators: [],
  utils: {}
});
const EXPANSION = (
  (typeof window !== 'undefined' && window.INFERNAL_CITY_EXPANSION)
  || (typeof globalThis !== 'undefined' && globalThis.INFERNAL_CITY_EXPANSION)
  || EXPANSION_FALLBACK
);
const CHARACTER_EXPANSION_FALLBACK = Object.freeze({
  version: 'fallback',
  heroines: {},
  heroKits: {},
  bosses: {},
  bossDefinitions: {},
  campaigns: {}
});
const CHARACTER_EXPANSION = (
  (typeof window !== 'undefined' && window.INFERNAL_CITY_CHARACTERS)
  || (typeof globalThis !== 'undefined' && globalThis.INFERNAL_CITY_CHARACTERS)
  || CHARACTER_EXPANSION_FALLBACK
);
const ADULT_SCENES_FALLBACK = Object.freeze({
  contentVersion: 'fallback',
  bodyRouteDataVersion: 'fallback',
  villainCinematics: {},
  bodyRoutes: [],
  bonusScenes: [],
  categories: { all: 'Toutes les archives' }
});
const ADULT_SCENES = (
  (typeof window !== 'undefined' && window.INFERNAL_CITY_ADULT_SCENES)
  || (typeof globalThis !== 'undefined' && globalThis.INFERNAL_CITY_ADULT_SCENES)
  || ADULT_SCENES_FALLBACK
);
const DLC_PACKS = (
  (typeof window !== 'undefined' && window.INFERNAL_CITY_DLCS)
  || (typeof globalThis !== 'undefined' && globalThis.INFERNAL_CITY_DLCS)
  || { version: 'fallback', freeExpansions: [], paidDlcs: [], allPacks: [] }
);

const DIFFICULTY_DATA = {
  story: {
    id: 'story',
    name: 'Histoire sensuelle',
    enemyHp: 0.72,
    enemySpeed: 0.9,
    reward: 0.9,
    citadelHp: 1.2,
    desc: 'Pour découvrir Haven, ses alliances adultes et son histoire avec une pression modérée.'
  },
  standard: {
    id: 'standard',
    name: 'Siège standard',
    enemyHp: 1,
    enemySpeed: 1,
    reward: 1,
    citadelHp: 1,
    desc: 'L’expérience équilibrée prévue pour une première campagne complète.'
  },
  nightmare: {
    id: 'nightmare',
    name: 'Cauchemar néon',
    enemyHp: 1.35,
    enemySpeed: 1.12,
    reward: 1.2,
    citadelHp: 0.9,
    desc: 'Des hordes plus résistantes et rapides, avec davantage de Crédits Haven.'
  }
};

// 20 Deployable Defense Towers & Traps
const TOWER_TYPES = {
  vulcan_turret: { id: 'vulcan_turret', name: 'Tourelle Minigun', icon: '🔫', cost: 30, damage: 15, fireRate: 300, range: 275, type: 'bullet', desc: 'Tirs cinétiques rapides.' },
  plasma_mortar: { id: 'plasma_mortar', name: 'Mortier Plasma', icon: '🔮', cost: 60, damage: 40, fireRate: 900, range: 370, type: 'plasma', desc: 'Tirs d\'artillerie plasma à dégâts de zone.' },
  railgun_pylon: { id: 'railgun_pylon', name: 'Pylône Railgun', icon: '⚡', cost: 90, damage: 110, fireRate: 1600, range: 485, type: 'rail', desc: 'Faisceaux de particules transperçants à longue portée.' },
  flame_trap: { id: 'flame_trap', name: 'Piège Inferno', icon: '🔥', cost: 45, damage: 6, fireRate: 100, range: 205, type: 'fire', desc: 'Cône continu de flammes incandescentes.' },
  tesla_spire: { id: 'tesla_spire', name: 'Spire Tesla', icon: '⚡', cost: 75, damage: 35, fireRate: 700, range: 300, type: 'tesla', desc: 'Éclairs électriques se propageant entre démons.' },
  cryo_cannon: { id: 'cryo_cannon', name: 'Canon Cryo', icon: '❄️', cost: 50, damage: 12, fireRate: 500, range: 290, type: 'cryo', desc: 'Obus cryogéniques : cible ralentie de 55 % pendant 2,8 s.' },
  acid_trap: { id: 'acid_trap', name: 'Flaque d\'Acide', icon: '🧪', cost: 35, damage: 10, fireRate: 200, range: 170, type: 'acid', desc: 'Projette des flaques corrosives persistantes ; sans effet sur les volants.' },
  laser_drone: { id: 'laser_drone', name: 'Drone Laser', icon: '🛸', cost: 80, damage: 25, fireRate: 400, range: 345, type: 'drone', desc: 'Drone volant d\'attaque rapide.' },
  landmine: { id: 'landmine', name: 'Mine Explosive', icon: '💣', cost: 25, damage: 150, fireRate: 0, range: 40, type: 'mine', desc: 'Détonne au contact du premier démon.' },
  aegis_barrier: { id: 'aegis_barrier', name: 'Barrière Aegis', icon: '🛡️', cost: 40, damage: 0, fireRate: 0, range: 60, type: 'barrier', hp: 300, desc: 'Mur de force bloquant les vagues.' },
  gravity_well: { id: 'gravity_well', name: 'Puits de Gravité', icon: '🌀', cost: 100, damage: 20, fireRate: 800, range: 320, type: 'gravity', desc: 'Attire et compresse les monstres.' },
  missile_pod: { id: 'missile_pod', name: 'Pod de Missiles', icon: '🚀', cost: 110, damage: 85, fireRate: 1200, range: 435, type: 'missile', desc: 'Roquettes explosives à dégâts de zone.' },
  bio_siphon: { id: 'bio_siphon', name: 'Pique Siphon', icon: '💉', cost: 65, damage: 18, fireRate: 400, range: 230, type: 'siphon', desc: 'Vole la vie des monstres pour soigner la Citadelle.' },
  magnet_drone: { id: 'magnet_drone', name: 'Drone Aimant', icon: '🧲', cost: 50, damage: 0, fireRate: 0, range: 460, type: 'magnet', desc: 'Récupère les caisses et bonus tombés dans son rayon.' },
  sawblade_turret: { id: 'sawblade_turret', name: 'Lance-Lames', icon: '⚙️', cost: 70, damage: 45, fireRate: 600, range: 300, type: 'saw', desc: 'Projette des scies perforant deux cibles.' },
  emp_tower: { id: 'emp_tower', name: 'Tour EMP', icon: '📡', cost: 85, damage: 15, fireRate: 1400, range: 345, type: 'emp', desc: 'Onde de choc étourdissant les démons 2s.' },
  orbital_beam: { id: 'orbital_beam', name: 'Canon Orbital', icon: '🛰️', cost: 150, damage: 250, fireRate: 2500, range: 575, type: 'orbital', desc: 'Rayon laser dévastateur descendu des cieux.' },
  napalm_mine: { id: 'napalm_mine', name: 'Mine Napalm', icon: '💥', cost: 45, damage: 100, fireRate: 0, range: 70, type: 'napalm', desc: 'Laisse une zone de feu persistant.' },
  blood_shrine: { id: 'blood_shrine', name: 'Autel de Sang', icon: '🍷', cost: 95, damage: 30, fireRate: 500, range: 290, type: 'shrine', desc: 'Augmente les dégâts de la Valkyrie active.' },
  sonic_cannon: { id: 'sonic_cannon', name: 'Canon Sonique', icon: '📢', cost: 75, damage: 22, fireRate: 750, range: 255, type: 'sonic', desc: 'Onde sonique repoussant les monstres.' }
};

// Power-Up Drops
const POWERUP_TYPES = [
  { id: 'nuke', icon: '💣', name: 'BOMBE NUCLÉAIRE', color: '#ff2a5f' },
  { id: 'freeze', icon: '❄️', name: 'GEL CHRONO', color: '#00f0ff' },
  { id: 'quad', icon: '⚡', name: 'DÉGÂTS QUADRUPLES', color: '#f59e0b' },
  { id: 'magnet', icon: '🧲', name: 'AIMANT TOTAL', color: '#a855f7' },
  { id: 'invincible', icon: '🛡️', name: 'BOUCLIER TOTAL', color: '#10b981' },
  { id: 'frenzy', icon: '🔥', name: 'OVERDRIVE RECHARGÉ', color: '#ec4899' }
];

// Levels 4 and 5 are Prestige tiers, each unlocked by its own Bastion research.
const DEFENSE_MAX_LEVEL = 5;
const DEFENSE_PRESTIGE_MODULES = [
  { id: 'surcharge', name: 'Noyau Surchargé', description: '+18 % dégâts et puissance auxiliaire' },
  { id: 'egide', name: 'Noyau d’Égide', description: 'Répare 3 % de durabilité par seconde, neutralisations deux fois plus courtes' }
];
const DEFENSE_SELL_RATIO = 0.6;
const DEFENSE_PLACEMENT_CLEARANCE = 8;
const CITADEL_DEFENSE_CLEARANCE = 10;
const HORDE_ROUTE_CLEARANCE = 22;
const DEFENSE_PLACEMENT_SEARCH_STEP = 24;
const MAX_VISUAL_PARTICLES = 900;
const MAX_FLOATING_TEXTS = 240;
const DEFENSE_LEVEL_STATS = {
  1: { damage: 1, range: 1, fireRate: 1, hp: 1, effect: 1 },
  2: { damage: 1.55, range: 1.1, fireRate: 0.88, hp: 1.45, effect: 1.5 },
  3: { damage: 2.25, range: 1.2, fireRate: 0.76, hp: 2, effect: 2 },
  4: { damage: 2.9, range: 1.26, fireRate: 0.7, hp: 2.6, effect: 2.3 },
  5: { damage: 3.6, range: 1.32, fireRate: 0.65, hp: 3.2, effect: 2.6 }
};
const DEFENSE_UPGRADE_COST_MULTIPLIERS = { 1: 1.25, 2: 1.75, 3: 2.6, 4: 3.6 };
const LOOT_CONFIG = { maxCrates: 32, maxPowerups: 32, lifetime: 20 };
const SPRITE_ATLAS_COLUMNS = 4;
const SPRITE_ATLAS_ROWS = 4;
const FLOOR_TEXTURE_SRC = 'assets/environment/infernal-city-floor.webp';
const COASTLINE_IMAGE_SRC = 'assets/environment/infernal-city-coastline.webp';
const APPROACH_TERRAIN_IMAGE_SRC = 'assets/environment/infernal-city-approach-terrain.webp';
const SPAWN_GATE_ATLAS_SRC = 'assets/environment/infernal-city-spawn-gate-atlas.webp';

// Narrative CGs generated with OpenAI and anchored to each adult heroine's
// established portrait. They are loaded only when the player opens the VN.
const VN_NARRATIVE_CGS = {
  aria: 'assets/cg_aria_nightwatch.png',
  kira: 'assets/cg_kira_rooftop.png',
  rin: 'assets/cg_rin_embers.png',
  selene: 'assets/cg_selene_observatory.png',
  vespera: 'assets/cg_vespera_truce.png',
  carmilla: 'assets/cg_carmilla_library.png',
  ...Object.fromEntries(
    Object.values(CHARACTER_EXPANSION?.vn?.heroines || {})
      .map(heroine => [heroine.id, heroine.chapters?.[0]?.cgSrc || heroine.portrait])
  )
};

// OpenAI-authored defense atlases. Every row is one defense and every column
// is a gameplay phase: idle, charge, fire and recoil/cooldown.
// Defenses are painted in three-quarter view, standing on their base: they never
// spin. `aims` is the side the barrel points to in the artwork (1 right, -1 left).
const TOWER_SPRITE_DATA = {
  vulcan_turret: { src: 'assets/animations/towers/tower-atlas-01.png', row: 0, size: 56, rotate: false, aims: -1 },
  plasma_mortar: { src: 'assets/animations/towers/tower-atlas-01.png', row: 1, size: 58, rotate: false },
  railgun_pylon: { src: 'assets/animations/towers/tower-atlas-01.png', row: 2, size: 58, rotate: false, aims: 1 },
  flame_trap: { src: 'assets/animations/towers/tower-atlas-01.png', row: 3, size: 48, rotate: false },
  tesla_spire: { src: 'assets/animations/towers/tower-atlas-02.png', row: 0, size: 58, rotate: false, ambient: true },
  cryo_cannon: { src: 'assets/animations/towers/tower-atlas-02.png', row: 1, size: 58, rotate: false, aims: 1 },
  acid_trap: { src: 'assets/animations/towers/tower-atlas-02.png', row: 2, size: 48, rotate: false, ambient: true },
  laser_drone: { src: 'assets/animations/towers/tower-atlas-02.png', row: 3, size: 54, rotate: false, aims: 1 },
  landmine: { src: 'assets/animations/towers/tower-atlas-03.png', row: 0, size: 44, rotate: false },
  aegis_barrier: { src: 'assets/animations/towers/tower-atlas-03.png', row: 1, size: 64, rotate: false, ambient: true },
  gravity_well: { src: 'assets/animations/towers/tower-atlas-03.png', row: 2, size: 58, rotate: false, ambient: true },
  missile_pod: { src: 'assets/animations/towers/tower-atlas-03.png', row: 3, size: 58, rotate: false, aims: 1 },
  bio_siphon: { src: 'assets/animations/towers/tower-atlas-04.png', row: 0, size: 56, rotate: false },
  magnet_drone: { src: 'assets/animations/towers/tower-atlas-04.png', row: 1, size: 54, rotate: false, ambient: true },
  sawblade_turret: { src: 'assets/animations/towers/tower-atlas-04.png', row: 2, size: 58, rotate: false },
  emp_tower: { src: 'assets/animations/towers/tower-atlas-04.png', row: 3, size: 58, rotate: false, ambient: true },
  orbital_beam: { src: 'assets/animations/towers/tower-atlas-05.png', row: 0, size: 64, rotate: false },
  napalm_mine: { src: 'assets/animations/towers/tower-atlas-05.png', row: 1, size: 46, rotate: false },
  blood_shrine: { src: 'assets/animations/towers/tower-atlas-05.png', row: 2, size: 62, rotate: false, ambient: true },
  sonic_cannon: { src: 'assets/animations/towers/tower-atlas-05.png', row: 3, size: 58, rotate: false, aims: 1 }
};

// OpenAI-generated enemy animation rows. Collision radii remain gameplay-driven
// while visual sizes preserve each archetype's silhouette and boss hierarchy.
const ENEMY_SPRITE_DATA = {
  swarmer: { src: 'assets/animations/enemies/enemy-atlas-01.png', row: 0, size: 42, rotate: true, rotationOffset: 0, fps: 7 },
  runner: { src: 'assets/animations/enemies/enemy-atlas-01.png', row: 1, size: 34, rotate: true, rotationOffset: 0, fps: 10 },
  brute: { src: 'assets/animations/enemies/enemy-atlas-01.png', row: 2, size: 64, rotate: false, fps: 5 },
  hellwarden: { src: 'assets/animations/enemies/enemy-atlas-01.png', row: 3, size: 114, rotate: false, fps: 5 },
  flying: { src: 'assets/animations/enemies/enemy-specialist-atlas.png', row: 0, size: 54, rotate: false, fps: 9 },
  bulwark: { src: 'assets/animations/enemies/enemy-specialist-atlas.png', row: 1, size: 76, rotate: false, fps: 5 },
  artillery: { src: 'assets/animations/enemies/enemy-specialist-atlas.png', row: 2, size: 68, rotate: false, fps: 5 },
  splitter: { src: 'assets/animations/enemies/enemy-specialist-atlas.png', row: 3, size: 62, rotate: false, fps: 7 },
  vespera: { src: 'assets/animations/enemies/enemy-atlas-02.png', row: 0, size: 110, rotate: false, fps: 6 },
  carmilla: { src: 'assets/animations/enemies/enemy-atlas-02.png', row: 1, size: 124, rotate: false, fps: 6 },
  leviathan: { src: 'assets/animations/enemies/enemy-atlas-02.png', row: 2, size: 188, rotate: true, rotationOffset: 0, fps: 4 },
  ...Object.fromEntries(
    Object.values(CHARACTER_EXPANSION?.bossDefinitions || CHARACTER_EXPANSION?.bosses || {})
      .map(boss => [
        boss.id,
        {
          ...boss.spriteAtlas,
          row: 0,
          fps: 6,
          rotate: false,
          layout: 'state_rows'
        }
      ])
  )
};

// The selected adult hero is now a physical defender at the Citadel rather
// than a HUD portrait only. Columns: idle, command, attack, signature ability.
const HERO_SPRITE_DATA = {
  aria: { src: 'assets/animations/heroes/hero-atlas-01.png', row: 0, size: 94 },
  kira: { src: 'assets/animations/heroes/hero-atlas-01.png', row: 1, size: 92 },
  rin: { src: 'assets/animations/heroes/hero-atlas-01.png', row: 2, size: 94 },
  selene: { src: 'assets/animations/heroes/hero-atlas-01.png', row: 3, size: 96 },
  vespera: { src: 'assets/animations/heroes/hero-atlas-02.png', row: 0, size: 104 },
  carmilla: { src: 'assets/animations/heroes/hero-atlas-02.png', row: 1, size: 98 },
  ...Object.fromEntries(
    Object.values(CHARACTER_EXPANSION?.heroines || {})
      .map(hero => [
        hero.id,
        {
          ...hero.spriteAtlas,
          row: 0,
          fps: 7,
          layout: 'state_rows'
        }
      ])
  )
};

const COMPANION_FX_SPRITE_DATA = {
  merc_hunter: { src: 'assets/animations/companions/merc-hunter-atlas.png', columns: 8, rows: 2, size: 46, fps: 12 },
  pet_drone: { src: 'assets/animations/companions/pet-drone-atlas.png', columns: 8, rows: 2, size: 38, fps: 14 },
  loot_crate: { src: 'assets/animations/fx/loot-crates-atlas.png', columns: 8, rows: 2, size: 36, fps: 10 },
  combat_fx: { src: 'assets/animations/fx/combat-fx-atlas.png', columns: 8, rows: 4, size: 64, fps: 16 },
  citadel_core: { src: 'assets/animations/citadel/citadel-core-atlas.png', columns: 8, rows: 2, size: 104, fps: 10 },
  citadel_city: { src: 'assets/environment/citadel/haven-city.webp', columns: 1, rows: 1, size: 332, fps: 0 },
  citadel_city_ruined: { src: 'assets/environment/citadel/haven-city-ruined.webp', columns: 1, rows: 1, size: 332, fps: 0 },
  citadel_city_lights: { src: 'assets/environment/citadel/haven-city-lights.webp', columns: 1, rows: 1, size: 332, fps: 0 },
  citadel_bastion: { src: 'assets/animations/citadel/citadel-bastion-atlas.png', columns: 8, rows: 2, size: 230, fps: 8 },
  citadel_shield: { src: 'assets/animations/citadel/citadel-shield-atlas.png', columns: 8, rows: 2, size: 264, fps: 10 },
  powerups: { src: 'assets/animations/fx/powerups-atlas.png', columns: 8, rows: 6, size: 38, fps: 12 },
  projectiles: { src: 'assets/animations/fx/projectiles-atlas.png', columns: 8, rows: 4, size: 22, fps: 16 },
  env_props: { src: 'assets/animations/environment/props-atlas.png', columns: 4, rows: 1, size: 54, fps: 1 },
  env_props_anim: { src: 'assets/animations/environment/props-animated-atlas.png', columns: 8, rows: 4, size: 68, fps: 10 },
  outer_structures: { src: 'assets/animations/environment/outer-city-structures-atlas.png', columns: 4, rows: 2, size: 175, fps: 1 },
  dlc_biome_astral: { src: 'assets/dlc/biome-astral-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  dlc_biome_abyss: { src: 'assets/dlc/biome-abyss-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  dlc_biome_flora: { src: 'assets/dlc/biome-flora-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  dlc_biome_desert: { src: 'assets/dlc/biome-desert-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  dlc_biome_arctic: { src: 'assets/dlc/biome-arctic-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  dlc_biome_brass: { src: 'assets/dlc/biome-brass-atlas.png', columns: 4, rows: 1, size: 168, fps: 6 },
  state_poses: { src: 'assets/animations/smooth/character-states-fx-atlas.png', columns: 8, rows: 6, size: 120, fps: 12 }
};

const SMOOTH_ATLAS_OVERRIDES = {
  'assets/animations/towers/tower-atlas-01.png': { src: 'assets/animations/smooth/tower-smooth-01.png', columns: 16, rows: 4 },
  'assets/animations/towers/tower-atlas-02.png': { src: 'assets/animations/smooth/tower-smooth-02.png', columns: 16, rows: 4 },
  'assets/animations/towers/tower-atlas-03.png': { src: 'assets/animations/smooth/tower-smooth-03.png', columns: 16, rows: 4 },
  'assets/animations/towers/tower-atlas-04.png': { src: 'assets/animations/smooth/tower-smooth-04.png', columns: 16, rows: 4 },
  'assets/animations/towers/tower-atlas-05.png': { src: 'assets/animations/smooth/tower-smooth-05.png', columns: 16, rows: 4 },
  'assets/animations/heroes/hero-atlas-01.png': { src: 'assets/animations/smooth/hero-smooth-01.png', columns: 16, rows: 4 },
  'assets/animations/heroes/hero-atlas-02.png': { src: 'assets/animations/smooth/hero-smooth-02.png', columns: 16, rows: 4 },
  'assets/animations/enemies/enemy-atlas-01.png': { src: 'assets/animations/smooth/enemy-smooth-01.png', columns: 16, rows: 4 },
  'assets/animations/enemies/enemy-atlas-02.png': { src: 'assets/animations/smooth/enemy-smooth-02.png', columns: 16, rows: 4 },
  'assets/animations/enemies/enemy-specialist-atlas.png': { src: 'assets/animations/smooth/enemy-specialist-smooth.png', columns: 16, rows: 4 }
};

// Weapon Base Definitions
const WEAPONS_DATA = {
  vulcan: { id: 'vulcan', name: 'Vulcan Minigun', icon: '🔫', level: 0, maxLevel: 5, damage: 18, fireRate: 200, range: 280, type: 'ballistic', desc: 'Tirs cinétiques à haute cadence.', evolutionName: 'Vulcan Cerberus', evolutionDesc: 'Munitions surchargées capables de traverser trois cibles.' },
  plasma: { id: 'plasma', name: 'Mortier Plasma', icon: '🔮', level: 0, maxLevel: 5, damage: 45, fireRate: 800, range: 350, type: 'plasma', desc: 'Projectiles de plasma thermonucléaire de zone.', evolutionName: 'Nova Cataclysmique', evolutionDesc: 'Chaque impact déclenche une onde plasma de très grande portée.' },
  railgun: { id: 'railgun', name: 'Railgun à Particules', icon: '⚡', level: 0, maxLevel: 5, damage: 120, fireRate: 1500, range: 450, type: 'rail', desc: 'Faisceaux transperçant les rangs ennemis.', evolutionName: 'Lance d’Odin', evolutionDesc: 'Un rayon amplifié traverse tout le champ de bataille.' },
  flamethrower: { id: 'flamethrower', name: 'Lance-Flammes Inferno', icon: '🔥', level: 0, maxLevel: 5, damage: 8, fireRate: 80, range: 200, type: 'fire', desc: 'Cône continu de flammes rugissantes.', evolutionName: 'Souffle de Niflhel', evolutionDesc: 'Des flammes cryo-plasma couvrent un cône beaucoup plus large.' }
};

// Adult Valkyries. Relationship data is explicit so the mature mode never relies
// on visual age-coding or implied consent.
const HERO_CLASSES = {
  aria: {
    id: 'aria', name: 'Commandante Aria', title: 'Valkyrie Aegis', age: 34, isAdult: true,
    avatar: 'assets/cg_aria.jpg', altAvatar: 'assets/cg_aria_swimsuit.jpg', activeSkin: 'default',
    abilityName: 'Leurre Bouclier Aegis', abilityDesc: 'Déploie un leurre renforcé.', cooldown: 12, startingWeapon: 'vulcan',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false,
    boundary: 'Hors service, vous êtes d’égal à égal. Un refus ne change jamais son efficacité au combat.',
    loungeLines: [
      'Aria garde une distance professionnelle, mais vous accorde toute son attention.',
      'Elle accepte un verre après la relève et vous demande ce que vous attendez réellement.',
      'Sa voix baisse près de votre oreille ; la proximité est choisie, jamais présumée.',
      'Elle formule ses limites, écoute les vôtres et confirme que chacun peut arrêter à tout moment.',
      'Une invitation privée apparaît sur votre terminal. La porte ne s’ouvrira qu’à votre accord mutuel.'
    ]
  },
  kira: {
    id: 'kira', name: 'Kira l’Ombre', title: 'Infiltratrice Fantôme', age: 29, isAdult: true,
    avatar: 'assets/cg_kira.jpg', altAvatar: 'assets/cg_kira_lingerie.jpg', activeSkin: 'default',
    abilityName: 'Hologramme d’Ombre', abilityDesc: 'Déploie une illusion qui explose en plasma.', cooldown: 10, startingWeapon: 'railgun',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false,
    boundary: 'Kira contrôle le rythme et préfère les invitations directes, sans insistance.',
    loungeLines: [
      'Kira vous observe depuis la pénombre avant de vous offrir la place face à elle.',
      '« Approche quand je te ferai signe. » Son sourire confirme qu’elle joue selon ses propres règles.',
      'Elle réduit la distance, puis attend votre assentiment avant de poursuivre la conversation.',
      'Vos limites deviennent un code partagé, plus intime que n’importe quel secret militaire.',
      'Elle vous tend une clé cryptée pour une rencontre privée, révocable d’un simple geste.'
    ]
  },
  rin: {
    id: 'rin', name: 'Rin', title: 'Haute Prêtresse de Flamme', age: 28, isAdult: true,
    avatar: 'assets/cg_rin.jpg', altAvatar: 'assets/cg_rin_silk.jpg', activeSkin: 'default',
    abilityName: 'Vortex Enflammé', abilityDesc: 'Déploie un leurre qui embrase les monstres.', cooldown: 14, startingWeapon: 'flamethrower',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false,
    boundary: 'Rin aime la franchise et demande toujours une réponse claire avant de rapprocher les flammes.',
    loungeLines: [
      'Rin réchauffe deux coupes entre ses paumes et vous laisse choisir si vous restez.',
      'La soie de sa tenue capte les néons lorsqu’elle se rapproche pour partager une confidence.',
      'Elle pose une question directe, attend votre oui, puis laisse la tension s’installer sans la brusquer.',
      'Le rituel qu’elle propose commence par vos limites exprimées à voix haute.',
      'Les portes du sanctuaire se ferment sur un accord mutuel ; le récit se fond pudiquement au noir.'
    ]
  },
  selene: {
    id: 'selene', name: 'Sélène', title: 'Oracle Cyber-Lunaire', age: 31, isAdult: true,
    avatar: 'assets/cg_selene.jpg', altAvatar: 'assets/cg_selene_translucent.jpg', activeSkin: 'default',
    abilityName: 'Faisceau Lunaire', abilityDesc: 'Déploie un leurre lunaire à impulsions de zone.', cooldown: 11, startingWeapon: 'plasma',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false,
    boundary: 'Sélène privilégie la douceur, les mots précis et un consentement renouvelé à chaque étape.',
    loungeLines: [
      'Sélène vous invite à observer la lune artificielle, sans exiger que le silence soit comblé.',
      'Son reflet se mêle au vôtre dans la baie vitrée tandis qu’elle vérifie votre confort.',
      'Ses doigts restent à quelques centimètres des vôtres jusqu’à votre signe explicite.',
      'Elle nomme chaque limite avec calme ; l’anticipation gagne en intensité parce qu’elle reste sûre.',
      'La lumière lunaire baisse sur votre double invitation, puis l’archive choisit un fondu au noir.'
    ]
  },
  vespera: {
    id: 'vespera', name: 'Impératrice Vespera', title: 'Souveraine Abyssale', age: 146, isAdult: true,
    avatar: 'assets/cg_vespera.jpg', altAvatar: 'assets/cg_vespera.jpg', activeSkin: 'default',
    abilityName: 'Orbes Abyssales', abilityDesc: 'Déploie un orbe-leurre à puissantes impulsions abyssales.', cooldown: 10, startingWeapon: 'plasma',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false, unlocked: false, allied: false,
    allianceResponse: '« Je ne sers personne. Mais je choisis de défendre Haven à tes côtés. »',
    boundary: 'L’alliance militaire ne vaut jamais accord romantique. Vespera décide séparément de rejoindre le Salon.',
    loungeLines: [
      'Vespera accepte de négocier, sans céder un pouce de sa souveraineté.',
      'Elle choisit elle-même le lieu du rendez-vous et rappelle que l’alliance ne vous donne aucun droit sur elle.',
      'Son regard soutient le vôtre ; la tension vient de deux volontés aussi fortes.',
      'Elle transforme vos limites en pacte verbal, amendable ou annulable à tout instant.',
      'Le sceau abyssal s’illumine sur une invitation réciproque, avant un fondu au noir.'
    ]
  },
  carmilla: {
    id: 'carmilla', name: 'Reine Carmilla', title: 'Impératrice de Sang', age: 312, isAdult: true,
    avatar: 'assets/cg_carmilla.jpg', altAvatar: 'assets/cg_carmilla.jpg', activeSkin: 'default',
    abilityName: 'Vortex de Sang', abilityDesc: 'Déploie un leurre vampire absorbant la vie.', cooldown: 9, startingWeapon: 'railgun',
    affinityLvl: 1, relationshipXp: 0, romanceOptIn: false, privateMomentUnlocked: false, unlocked: false, allied: false,
    allianceResponse: '« Un pacte n’a de valeur que signé sans peur. J’accepte, selon mes propres termes. »',
    boundary: 'Carmilla exige des accords explicites et considère toute hésitation comme une pause immédiate.',
    loungeLines: [
      'Carmilla vous reçoit en souveraine alliée, non en conquête.',
      'Elle offre une coupe scellée et attend que vous décidiez librement de la partager.',
      'La conversation devient plus proche ; chaque silence est une question à laquelle vous pouvez répondre non.',
      'Votre pacte privé inscrit limites, signal d’arrêt et soin mutuel après toute rencontre.',
      'Elle ouvre les rideaux de velours sur une invitation réciproque ; la scène se fond au noir.'
    ]
  },
  ...Object.fromEntries(
    Object.values(CHARACTER_EXPANSION.heroines || {}).map(hero => [
      hero.id,
      {
        ...hero,
        relationship: { ...(hero.relationship || {}) },
        loungeLines: [...(hero.loungeLines || [])],
        unlockRule: { ...(hero.unlockRule || {}) }
      }
    ])
  )
};

// The founding six show the power their kit really fires, not an older decoy blurb.
Object.values(HERO_CLASSES).forEach(hero => {
  const active = EXPANSION?.heroKits?.[hero.id]?.active;
  if (!active) return;
  hero.abilityName = active.name || hero.abilityName;
  hero.abilityDesc = active.description || hero.abilityDesc;
  hero.cooldown = Number(active.cooldownMs) / 1000 || hero.cooldown;
});

const BOSS_PATTERN_LABELS = Object.freeze({
  aimed: 'tirs visés', summon: 'renforts', spiral: 'spirale de tirs',
  ring: 'anneau de tirs', hazard: 'zones dangereuses', teleport: 'téléportation'
});

// Achievement definitions
const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'Premier Sang', desc: 'Éliminer votre premier démon.', unlocked: false, reward: 50 },
  { id: 'wave_5', name: 'Garde du Rempart', desc: 'Survivre jusqu\'à la Vague 5.', unlocked: false, reward: 100 },
  { id: 'wave_10', name: 'Balayeur de Hordes', desc: 'Survivre jusqu\'à la Vague 10.', unlocked: false, reward: 200 },
  { id: 'wave_15', name: 'Tombeur de Titan', desc: 'Vaincre le Titan Léviathan à la Vague 15.', unlocked: false, reward: 500 },
  { id: 'frenzy_master', name: 'Frénésie Totale', desc: 'Activer le Mode Overdrive 3 fois.', unlocked: false, reward: 150 },
  { id: 'super_weapon', name: 'Arsenal Suprême', desc: 'Faire évoluer une arme en Super-Arme.', unlocked: false, reward: 250 },
  { id: 'builder', name: 'Architecte de Citadelle', desc: 'Construire 10 tourelles de défense.', unlocked: false, reward: 150 },
  { id: 'recruiter', name: 'Alliance Souveraine', desc: 'Conclure une trêve libre avec une ancienne adversaire.', unlocked: false, reward: 300 },
  { id: 'harem_lover', name: 'Confiance Nocturne', desc: 'Atteindre une affinité mutuelle de rang 2.', unlocked: false, reward: 200 },
  { id: 'campaign_clear', name: 'Aube sur Haven', desc: 'Terminer une campagne complète.', unlocked: false, reward: 350 },
  { id: 'tower_100', name: 'Maîtresse de l’Infinitum', desc: 'Sécuriser les 100 étages de la Tour Infinitum.', unlocked: false, reward: 750 }
];

// Secret Archives Gallery Items
const GALLERY_ITEMS = [
  { id: 'aria', age: 34, name: 'Commandante Aria', subtitle: 'Gardienne adulte de la Citadelle Haven', img: 'assets/cg_aria.jpg', altImg: 'assets/cg_aria_swimsuit.jpg', unlockReq: 'Survivre à la Vague 3', unlocked: false, quote: '"Hors service, nous sommes d’égal à égal. Reste seulement si tu le veux."', story: 'Commandante Aegis de 34 ans, Aria protège Haven par choix. Sa confiance se gagne au combat et ses invitations privées exigent un accord mutuel.', stats: { Âge: '34 ans', Puissance: 'S', Agilité: 'A', Armure: 'EX' } },
  { id: 'kira', age: 29, name: 'Kira l’Ombre', subtitle: 'Infiltratrice adulte des Forces Spéciales', img: 'assets/cg_kira.jpg', altImg: 'assets/cg_kira_lingerie.jpg', unlockReq: 'Déployer 3 leurres au cours d\'un combat', unlocked: false, quote: '"Approche quand je te ferai signe."', story: 'À 29 ans, Kira manie les illusions et fixe elle-même le rythme de chaque rapprochement.', stats: { Âge: '29 ans', Puissance: 'A', Agilité: 'EX', Armure: 'B' } },
  { id: 'rin', age: 28, name: 'Rin', subtitle: 'Haute Prêtresse adulte de Flamme', img: 'assets/cg_rin.jpg', altImg: 'assets/cg_rin_silk.jpg', unlockReq: 'Faire évoluer n\'importe quelle arme', unlocked: false, quote: '"Le feu sacré ne s’approche qu’après un oui clair."', story: 'Prêtresse de 28 ans, Rin consume les armées démoniaques et réserve ses rituels privés aux accords explicites.', stats: { Âge: '28 ans', Puissance: 'EX', Agilité: 'B', Armure: 'A' } },
  { id: 'vespera', age: 146, name: 'Impératrice Vespera', subtitle: 'Souveraine Abyssale adulte', img: 'assets/cg_vespera.jpg', unlockReq: 'Conclure une alliance libre avec Vespera (Vague 5)', unlocked: false, quote: '"Je ne sers personne. Mais je pourrais choisir de marcher à tes côtés."', story: 'Souveraine adulte de 146 ans, Vespera ne confond jamais alliance, désir et soumission.', stats: { Âge: '146 ans', Puissance: 'EX+', Agilité: 'S', Armure: 'S' } },
  { id: 'carmilla', age: 312, name: 'Reine Carmilla', subtitle: 'Impératrice gothique adulte', img: 'assets/cg_carmilla.jpg', unlockReq: 'Conclure une alliance libre avec Carmilla (Vague 10)', unlocked: false, quote: '"Un pacte n’a de valeur que signé sans peur."', story: 'Souveraine adulte de 312 ans, Carmilla protège sa liberté comme celle de ses partenaires.', stats: { Âge: '312 ans', Puissance: 'EX+', Agilité: 'S+', Armure: 'S' } },
  { id: 'selene', age: 31, name: 'Sélène', subtitle: 'Oracle Cyber-Lunaire adulte', img: 'assets/cg_selene.jpg', altImg: 'assets/cg_selene_translucent.jpg', unlockReq: 'Activer le Mode Overdrive', unlocked: false, quote: '"La lumière stellaire guidera notre victoire."', story: 'Oracle de 31 ans, Sélène canalise l\'énergie lunaire et renouvelle son consentement à chaque étape.', stats: { Âge: '31 ans', Puissance: 'S+', Agilité: 'A+', Armure: 'A' } },
  { id: 'nova', age: 27, name: 'Nova', subtitle: 'Ingénieure adulte de l’Armurerie', img: 'assets/cg_nova.jpg', unlockReq: 'Récolter 500 Bio-Coins', unlocked: false, quote: '"Systèmes au maximum de puissance !"', story: 'Ingénieure de 27 ans, Nova dirige l’armurerie et garde le plein contrôle de son image dans les archives.', stats: { Âge: '27 ans', Puissance: 'A', Agilité: 'S', Armure: 'A+' } },
  ...Object.values(CHARACTER_EXPANSION.heroines || {}).map(hero => ({
    id: hero.id,
    age: hero.age,
    name: hero.name,
    subtitle: `${hero.title} · héroïne adulte`,
    img: hero.avatar,
    altImg: hero.altAvatar,
    unlockReq: hero.unlockRule?.label || 'Progresser dans Les Dix Trônes.',
    unlocked: hero.unlockRule?.type === 'default',
    quote: `"${hero.boundary}"`,
    story: `${hero.name}, ${hero.age} ans, rejoint Haven avec un kit jouable consacré à ${CHARACTER_EXPANSION.heroKits?.[hero.id]?.role || 'la défense'}. Ses choix relationnels restent séparés de sa valeur militaire.`,
    stats: { Âge: `${hero.age} ans`, Puissance: 'S', Agilité: 'S', Armure: 'A+' }
  })),
  {
    id: 'ten_thrones_conclusion',
    age: 28,
    name: 'L’Aube après les Dix Trônes',
    subtitle: 'Conclusion de campagne · protagonistes adultes',
    img: 'assets/vn/cg/ten-thrones-conclusion-v1.webp',
    unlockReq: 'Achever les vingt vagues des Dix Trônes',
    unlocked: false,
    quote: '"Les Trônes sont tombés. Nos choix, eux, restent les nôtres."',
    story: 'La dernière archive rassemble les héroïnes adultes de Haven après la chute de Madame Noctis. Elle célèbre leur victoire sans confondre camaraderie, alliance et consentement romantique.',
    stats: { Âge: '28 ans et plus', Puissance: 'EX', Agilité: 'S', Armure: 'EX' }
  }
];

class GameEngine {
  constructor() {
    this.canvas = null;
    this.ctx = null;
    this.selectedHero = HERO_CLASSES.aria;
    this.selectedTowerToBuild = TOWER_TYPES.vulcan_turret;
    this.selectedPlacedDefense = null;
    this.lastFocusedElement = null;
    this.modalFocusStack = [];

    this.citadel = { x: 600, y: 400, radius: 45, hp: 500, maxHp: 500 };
    this.selectedLayoutId = 'convergence';
    this.activeCampaignId = 'four_gates';
    this.defeatedBossIds = [];
    this.activeBossHuntId = null;
    this.runMode = 'campaign';
    this.campaignStateBeforeBossHunt = null;
    this.campaignStateBeforeDaily = null;
    this.lastDailyChallenge = null;
    this.dailyRetryAvailable = false;
    this.seenBossIntroIds = new Set();
    this.seenBossDefeatIds = new Set();
    this.pendingCinematics = [];
    this.activeCinematic = null;
    this.activeAdultSceneFilter = 'all';
    this.activeBodyRouteParticipantFilter = 'all';
    this.worldLayout = null;
    this.spawnRoutes = [];
    this.mapRotation = [];
    this.mapRotationIndex = 0;
    this.rotationEnabled = false;

    this.wave = 1;
    this.towerFloor = 1;
    this.waveActive = true;
    this.waveIntermissionTimer = 0;
    this.enemiesSpawnedThisWave = 0;
    this.waveSpawnTarget = 10;
    this.bossSpawnedThisWave = false;
    this.waveRewardClaimed = false;
    this.isTowerMode = false;
    this.towerMutator = null;
    this.campaignStateBeforeTower = null;
    this.towerCompleted = false;
    this.towerCompletionPending = false;
    this.towerCompletionEarnedReward = 0;
    this.pendingTowerMutator = null;
    this.pendingTowerMutatorFloor = null;
    this.towerMutators = [];
    this.activeRunMutators = [];
    this.infinitumCanReturn = false;
    this.waveSpawnQueue = [];
    this.waveSpawnElapsedMs = 0;
    this.activeWaveDefinition = null;
    this.lastWaveStatusSecond = null;
    this.difficulty = 'standard';
    this.endlessMode = false;
    this.campaignVictory = false;
    this.campaignVictoryClaimed = false;
    this.runtimeError = null;
    this.lastPausedRenderTime = 0;
    this.accessibilityStatusTimer = 0;
    this.threatReadoutTimer = 0;
    this.runElapsedSeconds = 0;
    this.runMetaCoinsEarned = 0;
    this.activeRunCheckpoint = null;
    this.savedRunCheckpoint = null;
    this.bestScore = 0;
    this.bestWave = 0;
    this.campaignCompletions = 0;
    this.resumeWasOffered = false;
    this.hasEnteredAdultExperience = false;
    this.playableExperienceInitialized = false;
    this.saveLoadError = null;
    this.storageWriteBlocked = false;
    this.futureCampaignSaveRaw = null;
    this.futureCampaignSaveVersion = null;
    this.narrativeStorageWriteBlocked = false;
    this.narrativeStorageWriteFailed = false;
    this.futureNarrativeSaveRaw = null;
    this.narrativeSaveLoadError = null;
    this.cameraShake = 0;
    this.citadelShieldFlash = 0;
    this.lastLowHpAlertTime = 0;
    this.tacticalBannerTimeout = null;
    this.commsTimeout = null;
    this.preferredMusicEnabled = false;
    this.preferredCrtEnabled = true;
    this.musicVolume = 0.7;
    this.sfxVolume = 0.8;
    this.contrastMode = 'default';
    this.textSize = 'default';
    this.reducedMotionQuery = typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    this.prefersReducedMotion = Boolean(this.reducedMotionQuery?.matches);
    this.score = 0;
    this.combatCombo = 0;
    this.combatComboTimer = 0;
    this.coins = 400;
    this.metaCoins = 0;
    this.totalCoinsEarned = 0;
    this.decoysDeployedCount = 0;
    this.towersBuiltThisRun = 0;
    this.evolvedWeaponsCount = 0;
    this.mutantsKilled = 0;
    this.overdriveCount = 0;
    this.dailyChallenge = null;
    this.dailyRng = null;
    this.completedDailyChallengeIds = [];
    this.citadelUntouchedThisRun = true;
    this.defensesSoldThisRun = 0;
    this.runHistory = [];
    this.connectedGamepadIndex = null;
    this.lastGamepadStatusPoll = 0;
    this.gamepadButtonState = [];
    this.kiraMarkedRoutes = new Set();
    this.nyxExposedRoutes = new Set();
    this.carmillaStoredCharge = 0;
    this.mircallaRetaliationCharge = 0;
    this.hanaPassiveChargeTimer = 0;
    this.hanaPassiveReady = false;

    this.freezeTimer = 0;
    this.quadDamageTimer = 0;
    this.invincibleTimer = 0;
    this.frenzyMeter = 0;
    this.maxFrenzyMeter = 100;
    this.isOverdriveActive = false;
    this.overdriveTimer = 0;

    this.xp = 0;
    this.level = 1;
    this.nextLevelXp = 100;
    this.pendingLevelChoices = 0;
    this.affinityXp = 0;
    this.nextAffinityXp = 200;

    this.weapons = JSON.parse(JSON.stringify(WEAPONS_DATA));
    this.weaponTimers = {};
    this.placedTowers = [];
    this.towerAnimationGhosts = [];

    this.mercenaries = [];
    this.petDrones = [];

    this.enemies = [];
    this.enemySpriteImages = {};
    this.towerSpriteImages = {};
    this.heroSpriteImages = {};
    this.spriteAtlasImages = {};
    this.floorImage = null;
    this.floorPattern = null;
    this.coastlineImage = null;
    this.approachTerrainImage = null;
    this.spawnGateAtlasImage = null;
    this.spawnGatePulses = Object.fromEntries(SPAWN_GATE_SECTORS.map(side => [side, 0]));
    this.nextSpawnGateIndex = 0;
    this.battlefieldViewScale = 1;
    // Camera coordinates stay in the fixed logical world. Zoom 1 is the
    // responsive cover view, so the approach terrain fills the usable viewport
    // without being stretched.
    this.camera = {
      x: BATTLEFIELD_WORLD_WIDTH / 2,
      y: BATTLEFIELD_WORLD_HEIGHT / 2,
      zoom: 1
    };
    this.enemyBullets = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.decoys = [];
    this.crates = [];
    this.powerups = [];
    this.hazards = [];
    this.bossHazards = [];

    this.abilityCooldownTimer = 0;
    this.activeHeroTargeting = null;
    this.hostileProjectileFreezeTimer = 0;
    this.heroUltimateDefenseDamageTimer = 0;
    this.shopUpgrades = { hpBonus: 0, fireRateBonus: 0, magnetRange: 0 };
    this.buildCursor = { x: 720, y: 400, visible: false };

    this.isPaused = false;
    this.isGameOver = false;
    this.requiresPortraitOrientation = false;
    this.lastTime = 0;

    this.gridOffset = 0;
    this.animationClock = 0;
    this.heroAnimationState = 'idle';
    this.heroAnimationTimer = 0;
    this.heroFacingAngle = 0;
    this.vnSceneProgress = {
      dataVersion: '1.0.0',
      flags: [],
      chapterResults: {},
      appliedEffects: [],
      active: null
    };
    this.activeVnSession = null;
    this.bodyRouteProgress = {
      dataVersion: ADULT_SCENES.bodyRouteDataVersion || ADULT_SCENES.contentVersion,
      routes: {}
    };
    this.activeBodyRouteId = null;
    this.vnExpansionState = this.loadVnExpansionState();
    this.lastVnCallbackMessage = '';
    this.vnPreviousRadioStation = null;

    this.applyWorldLayout(this.selectedLayoutId, { force: true, repositionUnits: false });
    this.loadProgress();
  }

  init() {
    this.canvas = document.getElementById('game-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    this.setupModalAccessibility();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
    this.reducedMotionQuery?.addEventListener?.('change', event => {
      this.prefersReducedMotion = Boolean(event.matches);
      const crt = document.querySelector?.('.crt-overlay');
      crt?.classList.toggle('disabled', this.prefersReducedMotion || !this.preferredCrtEnabled);
      const crtButton = document.getElementById('btn-crt-toggle');
      if (crtButton) {
        crtButton.disabled = this.prefersReducedMotion;
        crtButton.setAttribute('aria-pressed', String(!this.prefersReducedMotion && this.preferredCrtEnabled));
        crtButton.setAttribute(
          'aria-label',
          this.prefersReducedMotion
            ? 'Effet CRT désactivé par la préférence système de mouvement réduit'
            : (this.preferredCrtEnabled ? 'Désactiver l’effet CRT' : 'Activer l’effet CRT')
        );
      }
    });
    const hudHeader = document.getElementById('hud-header');
    if (hudHeader && typeof ResizeObserver === 'function') {
      this.hudResizeObserver = new ResizeObserver(() => this.syncMissionStatusPosition());
      this.hudResizeObserver.observe(hudHeader);
    }
    requestAnimationFrame(() => this.syncMissionStatusPosition());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.wasPausedBeforeHidden = this.isPaused;
        this.isPaused = true;
        this.saveProgress();
        audio.suspendForVisibility?.();
      } else {
        audio.resumeFromVisibility?.();
        if (!this.wasPausedBeforeHidden && !this.getTopOpenModal() && !this.isGameOver && !this.campaignVictory) {
          this.isPaused = false;
        }
      }
    });
    window.addEventListener('pagehide', () => this.saveProgress());

    this.bindEvents();
    this.updateHUD();
    const adultGate = document.getElementById('adult-gate-modal');
    if (adultGate && adultGate.classList.contains('active')) {
      this.isPaused = true;
      requestAnimationFrame(() => document.getElementById('btn-enter-adult')?.focus());
    }

    requestAnimationFrame((t) => this.gameLoop(t));
  }

  getWorldLayout(layoutId = this.selectedLayoutId) {
    const layouts = EXPANSION?.worldLayouts || EXPANSION_FALLBACK.worldLayouts;
    return layouts[layoutId] || layouts.convergence || EXPANSION_FALLBACK.worldLayouts.convergence;
  }

  normalizeSpawnRoute(route, index = 0) {
    const citadel = this.worldLayout?.citadel || this.citadel || { x: 600, y: 400 };
    const spawn = route?.spawn || route?.polyline?.[0] || { x: 1500, y: 400 };
    const polyline = Array.isArray(route?.polyline) && route.polyline.length > 1
      ? route.polyline
      : [spawn, { x: citadel.x, y: citadel.y }];
    return {
      id: String(route?.id || `route_${index}`),
      side: SPAWN_GATE_SECTORS.includes(route?.side) ? route.side : 'east',
      spawn: { x: Number(spawn.x) || 0, y: Number(spawn.y) || 0 },
      polyline: polyline.map(point => ({
        x: Number(point?.x) || 0,
        y: Number(point?.y) || 0
      })),
      cadenceOffsetMs: Math.max(0, Number(route?.cadenceOffsetMs) || 0)
    };
  }

  getDefensePlacementBounds(radius = 18) {
    const footprint = Math.max(1, Number(radius) || 18);
    const source = this.worldLayout?.buildBounds || {
      minX: 24,
      minY: 24,
      maxX: (this.worldWidth || BATTLEFIELD_WORLD_WIDTH) - 24,
      maxY: (this.worldHeight || BATTLEFIELD_WORLD_HEIGHT) - 24
    };
    return {
      minX: (Number(source.minX) || 24) + footprint,
      minY: (Number(source.minY) || 24) + footprint,
      maxX: (Number(source.maxX) || ((this.worldWidth || BATTLEFIELD_WORLD_WIDTH) - 24)) - footprint,
      maxY: (Number(source.maxY) || ((this.worldHeight || BATTLEFIELD_WORLD_HEIGHT) - 24)) - footprint
    };
  }

  validateDefensePlacement(x, y, options = {}) {
    const point = { x: Number(x), y: Number(y) };
    const radius = Math.max(1, Number(options.radius) || 18);
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      return { ok: false, reason: 'bounds' };
    }
    const bounds = this.getDefensePlacementBounds(radius);
    if (
      point.x < bounds.minX
      || point.x > bounds.maxX
      || point.y < bounds.minY
      || point.y > bounds.maxY
    ) return { ok: false, reason: 'bounds' };

    const citadelRadius = Math.max(1, Number(this.citadel?.radius) || 45);
    if (
      Math.hypot((Number(this.citadel?.x) || 0) - point.x, (Number(this.citadel?.y) || 0) - point.y)
      < citadelRadius + radius + CITADEL_DEFENSE_CLEARANCE
    ) return { ok: false, reason: 'citadel' };

    const routeClearance = Math.max(0, Number(options.routeClearance) || HORDE_ROUTE_CLEARANCE);
    for (const route of this.spawnRoutes || []) {
      const polyline = Array.isArray(route?.polyline) ? route.polyline : [];
      for (let index = 1; index < polyline.length; index++) {
        if (
          this.distToSegment(point, polyline[index - 1], polyline[index])
          < radius + routeClearance
        ) return { ok: false, reason: 'route' };
      }
    }

    const defenses = Array.isArray(options.defenses) ? options.defenses : (this.placedTowers || []);
    const occupied = defenses.some(defense => {
      if (!defense || defense === options.ignoreDefense) return false;
      const otherRadius = Math.max(1, Number(defense.radius) || 18);
      return Math.hypot((Number(defense.x) || 0) - point.x, (Number(defense.y) || 0) - point.y)
        < radius + otherRadius + DEFENSE_PLACEMENT_CLEARANCE;
    });
    return occupied ? { ok: false, reason: 'occupied' } : { ok: true, reason: '' };
  }

  getDefensePlacementFailureMessage(reason) {
    if (reason === 'citadel') return 'Zone de Citadelle protégée.';
    if (reason === 'route') return 'La route de la horde doit rester dégagée.';
    if (reason === 'occupied') return 'Espace déjà occupé par une défense.';
    return 'Cette zone d’approche ne peut pas être fortifiée.';
  }

  findValidDefensePlacement(x, y, options = {}) {
    const radius = Math.max(1, Number(options.radius) || 18);
    const bounds = this.getDefensePlacementBounds(radius);
    if (bounds.minX > bounds.maxX || bounds.minY > bounds.maxY) return null;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, Number(value) || min));
    const origin = {
      x: clamp(x, bounds.minX, bounds.maxX),
      y: clamp(y, bounds.minY, bounds.maxY)
    };
    const validate = candidate => this.validateDefensePlacement(candidate.x, candidate.y, {
      ...options,
      radius
    }).ok;
    if (validate(origin)) return origin;

    const step = Math.max(DEFENSE_PLACEMENT_SEARCH_STEP, radius + DEFENSE_PLACEMENT_CLEARANCE);
    const maxRing = Math.ceil(Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY) / step) + 1;
    for (let ring = 1; ring <= maxRing; ring++) {
      for (let offsetY = -ring; offsetY <= ring; offsetY++) {
        for (let offsetX = -ring; offsetX <= ring; offsetX++) {
          if (Math.abs(offsetX) !== ring && Math.abs(offsetY) !== ring) continue;
          const candidate = {
            x: clamp(origin.x + (offsetX * step), bounds.minX, bounds.maxX),
            y: clamp(origin.y + (offsetY * step), bounds.minY, bounds.maxY)
          };
          if (validate(candidate)) return candidate;
        }
      }
    }
    return null;
  }

  repositionDefensesForCurrentLayout(defenses = this.placedTowers, options = {}) {
    const positioned = [];
    (Array.isArray(defenses) ? defenses : []).forEach(defense => {
      if (!defense) return;
      const position = this.findValidDefensePlacement(
        (Number(defense.x) || 0) + (Number(options.offsetX) || 0),
        (Number(defense.y) || 0) + (Number(options.offsetY) || 0),
        { radius: defense.radius, defenses: positioned }
      );
      if (!position) return;
      defense.x = position.x;
      defense.y = position.y;
      positioned.push(defense);
    });
    return positioned;
  }

  applyWorldLayout(layoutId = this.selectedLayoutId, options = {}) {
    const layout = this.getWorldLayout(layoutId);
    const requestedAsRotation = options.rotation === true;
    if (
      requestedAsRotation
      && !options.force
      && (this.waveActive || (this.enemies?.length || 0) > 0)
    ) {
      return { ok: false, reason: 'wave-active', layout: this.worldLayout };
    }

    if (options.clearBiome === true) this.activeDlcBiomeId = null;

    const previousCitadel = this.worldLayout?.citadel || this.citadel || { x: 600, y: 400 };
    const nextCitadel = layout.citadel || { x: 600, y: 400, radius: 45 };
    const world = layout.world || EXPANSION.world || EXPANSION_FALLBACK.world;
    const dx = (Number(nextCitadel.x) || 0) - (Number(previousCitadel.x) || 0);
    const dy = (Number(nextCitadel.y) || 0) - (Number(previousCitadel.y) || 0);

    this.selectedLayoutId = layout.id || layoutId || 'convergence';
    this.worldLayout = layout;
    this.worldWidth = Math.max(1, Number(world.width) || BATTLEFIELD_WORLD_WIDTH);
    this.worldHeight = Math.max(1, Number(world.height) || BATTLEFIELD_WORLD_HEIGHT);
    this.citadel.x = Number(nextCitadel.x) || (this.worldWidth / 2);
    this.citadel.y = Number(nextCitadel.y) || (this.worldHeight / 2);
    this.citadel.radius = Math.max(30, Number(nextCitadel.radius) || 45);
    this.spawnRoutes = (layout.spawnRoutes || []).map((route, index) => this.normalizeSpawnRoute(route, index));
    if (this.spawnRoutes.length === 0) {
      this.spawnRoutes = EXPANSION_FALLBACK.worldLayouts.convergence.spawnRoutes
        .map((route, index) => this.normalizeSpawnRoute(route, index));
    }

    if (options.repositionUnits !== false) {
      const buildBounds = layout.buildBounds || {
        minX: 24,
        minY: 24,
        maxX: this.worldWidth - 24,
        maxY: this.worldHeight - 24
      };
      this.placedTowers = this.repositionDefensesForCurrentLayout(this.placedTowers, {
        offsetX: dx,
        offsetY: dy
      });
      const translateAndClamp = entity => {
        if (!entity) return;
        entity.x = Math.max(
          Number(buildBounds.minX) || 24,
          Math.min(Number(buildBounds.maxX) || (this.worldWidth - 24), (Number(entity.x) || 0) + dx)
        );
        entity.y = Math.max(
          Number(buildBounds.minY) || 24,
          Math.min(Number(buildBounds.maxY) || (this.worldHeight - 24), (Number(entity.y) || 0) + dy)
        );
      };
      if (dx !== 0 || dy !== 0) {
        [
          ...(this.mercenaries || []),
          ...(this.petDrones || []),
          ...(this.decoys || [])
        ].forEach(translateAndClamp);
        translateAndClamp(this.buildCursor);
      }
    }

    if (this.camera) {
      this.camera.x = this.citadel.x;
      this.camera.y = this.citadel.y;
      this.constrainBattlefieldCamera();
    }
    const terrainSrc = LAYOUT_TERRAIN_SOURCES[this.selectedLayoutId] || layout.terrainSrc;
    if (terrainSrc && this.spriteAtlasImages && this.hasEnteredAdultExperience) {
      this.approachTerrainImage = this.preloadSpriteAsset(terrainSrc, 'Terrain tactique');
    }
    return { ok: true, layout };
  }

  setMapRotation(rotation = []) {
    const validIds = Array.isArray(rotation)
      ? rotation.filter(id => EXPANSION?.worldLayouts?.[id])
      : [];
    this.mapRotation = [...new Set(validIds)];
    this.rotationEnabled = this.mapRotation.length > 1;
    this.mapRotationIndex = Math.max(0, this.mapRotation.indexOf(this.selectedLayoutId));
    return this.mapRotation.slice();
  }

  rotateWorldLayoutBetweenWaves() {
    if (this.mapRotation.length < 2 || this.waveActive || this.enemies.length > 0) return false;
    this.mapRotationIndex = (this.mapRotationIndex + 1) % this.mapRotation.length;
    const nextLayoutId = this.mapRotation[this.mapRotationIndex];
    return this.applyWorldLayout(nextLayoutId, {
      rotation: true,
      clearBiome: this.getWorldLayout(nextLayoutId).clearBiomeOnSelect === true
    }).ok;
  }

  createFallbackSeededRng(seed) {
    let state = (Number(seed) >>> 0) || 0x6d2b79f5;
    return function seededRandom() {
      state = (state + 0x6d2b79f5) >>> 0;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  getRunRandom() {
    if (!this.dailyRng) return Math.random();
    const rng = this.dailyRng;
    return rng();
  }

  getActiveRunMutators() {
    return this.isTowerMode ? this.towerMutators : this.activeRunMutators;
  }

  getRunModifierProduct(key, fallback = 1) {
    return this.getActiveRunMutators().reduce((product, mutator) => {
      const value = Number(mutator?.modifiers?.[key]);
      return product * (Number.isFinite(value) && value > 0 ? value : 1);
    }, fallback);
  }

  getRunModifierMaximum(key, fallback = 0) {
    return this.getActiveRunMutators().reduce((maximum, mutator) => {
      const value = Number(mutator?.modifiers?.[key]);
      return Number.isFinite(value) ? Math.max(maximum, value) : maximum;
    }, fallback);
  }

  startDailyChallenge(value = new Date(), playerSalt = '') {
    const suspendedCampaignState = this.campaignStateBeforeDaily || this.captureGameplayState();
    const createChallenge = EXPANSION?.utils?.createDailyChallenge;
    let challenge;
    if (typeof createChallenge === 'function') {
      challenge = createChallenge(value, playerSalt);
    } else {
      const day = new Date(value).toISOString().slice(0, 10);
      let seed = 2166136261;
      for (const character of `${day}:${playerSalt}`) {
        seed ^= character.charCodeAt(0);
        seed = Math.imul(seed, 16777619);
      }
      challenge = {
        id: `daily-${day}-${(seed >>> 0).toString(16)}`,
        date: day,
        seed: seed >>> 0,
        layoutId: 'convergence',
        heroId: 'aria',
        startingDefenseIds: ['vulcan_turret', 'flame_trap', 'tesla_spire'],
        mutatorIds: [],
        rules: { startingCoins: 145, scoreMultiplier: 1 }
      };
    }
    this.dailyChallenge = challenge;
    this.lastDailyChallenge = challenge;
    this.dailyRetryAvailable = false;
    const createRng = EXPANSION?.utils?.createSeededRng;
    this.dailyRng = typeof createRng === 'function'
      ? createRng(challenge.seed)
      : this.createFallbackSeededRng(challenge.seed);
    this.selectedLayoutId = EXPANSION?.worldLayouts?.[challenge.layoutId]
      ? challenge.layoutId
      : 'convergence';
    this.setMapRotation([]);
    const dailyHero = HERO_CLASSES[challenge.heroId];
    if (dailyHero) this.selectedHero = dailyHero;
    this.activeRunMutators = (challenge.mutatorIds || [])
      .map(id => (EXPANSION.infinitumMutators || []).find(mutator => mutator.id === id))
      .filter(Boolean);
    this.startNewGame({
      layoutId: this.selectedLayoutId,
      campaignId: 'four_gates',
      difficulty: 'standard',
      dailyChallenge: challenge,
      preserveCheckpoint: true
    });
    this.campaignStateBeforeDaily = suspendedCampaignState;
    this.coins = Math.max(0, Number(challenge.rules?.startingCoins) || 0);
    const firstDailyDefenseId = this.getDailyDefenseDeckIds(challenge)[0];
    if (firstDailyDefenseId) this.selectedTowerToBuild = TOWER_TYPES[firstDailyDefenseId];
    this.renderBuildBar();
    this.updateHUD();
    return challenge;
  }

  retryDailyChallenge() {
    const challenge = this.dailyChallenge
      || (this.dailyRetryAvailable ? this.lastDailyChallenge : null);
    if (!challenge) return false;
    const suspendedCampaignState = this.campaignStateBeforeDaily || this.captureGameplayState();
    const createRng = EXPANSION?.utils?.createSeededRng;
    this.dailyRng = typeof createRng === 'function'
      ? createRng(challenge.seed)
      : this.createFallbackSeededRng(challenge.seed);
    if (HERO_CLASSES[challenge.heroId]) this.selectedHero = HERO_CLASSES[challenge.heroId];
    this.activeRunMutators = (challenge.mutatorIds || [])
      .map(id => (EXPANSION.infinitumMutators || []).find(mutator => mutator.id === id))
      .filter(Boolean);
    this.setMapRotation([]);
    this.dailyRetryAvailable = false;
    this.lastDailyChallenge = challenge;
    this.startNewGame({
      layoutId: challenge.layoutId,
      campaignId: 'four_gates',
      difficulty: 'standard',
      dailyChallenge: challenge,
      preserveCheckpoint: true
    });
    this.campaignStateBeforeDaily = suspendedCampaignState;
    this.coins = Math.max(0, Number(challenge.rules?.startingCoins) || 0);
    const firstDailyDefenseId = this.getDailyDefenseDeckIds(challenge)[0];
    if (firstDailyDefenseId) this.selectedTowerToBuild = TOWER_TYPES[firstDailyDefenseId];
    this.renderBuildBar();
    this.updateHUD();
    return true;
  }

  getDailyDefenseDeckIds(challenge = this.dailyChallenge) {
    if (!challenge || !Array.isArray(challenge.startingDefenseIds)) return [];
    return [...new Set(challenge.startingDefenseIds)]
      .filter(id => Boolean(TOWER_TYPES[id]))
      .slice(0, 3);
  }

  recordRunHistory(result = {}) {
    const entry = {
      id: String(result.id || `${Date.now()}-${this.runHistory.length}`),
      mode: result.mode || (this.dailyChallenge ? 'daily' : (this.isTowerMode ? 'infinitum' : (this.endlessMode ? 'endless' : this.runMode))),
      dailyId: this.dailyChallenge?.id || null,
      campaignId: this.activeCampaignId,
      difficulty: this.difficulty,
      seed: this.dailyChallenge?.seed ?? null,
      mutatorIds: this.getActiveRunMutators().map(mutator => mutator.id).slice(0, 16),
      date: result.date || new Date().toISOString(),
      layoutId: this.selectedLayoutId,
      heroId: this.selectedHero?.id || 'aria',
      wave: Math.max(1, Math.floor(Number(result.wave) || this.wave || 1)),
      score: Math.max(0, Math.floor(Number(result.score) || this.score || 0)),
      victory: result.victory === true,
      durationSeconds: Math.max(0, Math.floor(Number(result.durationSeconds) || this.runElapsedSeconds || 0))
    };
    this.runHistory.unshift(entry);
    this.runHistory = this.runHistory.slice(0, 10);
    if (result.deferSave !== true) this.saveProgress();
    return entry;
  }

  resizeCanvas() {
    if (!this.canvas) return;
    const newWidth = window.innerWidth || 1200;
    const newHeight = window.innerHeight || 800;
    const orientationNotice = document.getElementById('short-landscape-notice');
    // The battlefield supports both orientations. Compact landscape keeps the
    // same logical world and receives the responsive HUD instead of a blocker.
    this.requiresPortraitOrientation = false;
    if (orientationNotice) {
      orientationNotice.hidden = true;
      orientationNotice.inert = true;
      orientationNotice.setAttribute('aria-hidden', 'true');
    }
    // Canvas pixels are only a viewport. Gameplay always stays in a fixed
    // 1200×800 logical arena, so rotating/resizing cannot teleport a distant
    // horde toward the Citadel or distort projectile trajectories.
    // HiDPI screens get more canvas pixels; sizes and speeds expressed in screen
    // pixels are multiplied by this ratio wherever they meet canvas pixels.
    this.canvasPixelRatio = this.getCanvasPixelRatio?.() || 1;
    this.canvas.width = Math.round(newWidth * this.canvasPixelRatio);
    this.canvas.height = Math.round(newHeight * this.canvasPixelRatio);
    const layout = this.getWorldLayout();
    this.worldWidth = Number(layout.world?.width) || BATTLEFIELD_WORLD_WIDTH;
    this.worldHeight = Number(layout.world?.height) || BATTLEFIELD_WORLD_HEIGHT;
    this.citadel.x = Number(layout.citadel?.x) || (this.worldWidth / 2);
    this.citadel.y = Number(layout.citadel?.y) || (this.worldHeight / 2);
    if (!this.buildCursor.visible) {
      this.buildCursor.x = this.citadel.x + 120;
      this.buildCursor.y = this.citadel.y;
    }
    this.constrainBattlefieldCamera(this.canvas.width, this.canvas.height);
    this.updateBattlefieldCameraControls(this.canvas.width, this.canvas.height);
    requestAnimationFrame(() => this.syncMissionStatusPosition());
  }

  getBattlefieldCameraMetrics(width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const rect = this.canvas?.getBoundingClientRect?.() || {
      left: 0,
      top: 0,
      width,
      height
    };
    const cssWidth = Math.max(1, rect.width || width);
    const cssHeight = Math.max(1, rect.height || height);
    const cssToCanvasY = height / cssHeight;
    const headerRect = document.getElementById('hud-header')?.getBoundingClientRect?.();
    const missionStatusRect = document.getElementById('mission-status-panel')?.getBoundingClientRect?.();
    const buildBarRect = document.getElementById('hud-build-bar')?.getBoundingClientRect?.();
    const topObstructionBottom = Math.max(
      headerRect?.bottom ?? (rect.top + 76),
      missionStatusRect?.bottom ?? 0
    );
    const safeTop = Math.min(
      height - 1,
      Math.max(
        0,
        ((topObstructionBottom - rect.top) + 8) * cssToCanvasY
      )
    );
    const safeBottom = Math.max(
      safeTop + 1,
      Math.min(
        height,
        (((buildBarRect?.top ?? (rect.top + cssHeight - 170)) - rect.top) - 8) * cssToCanvasY
      )
    );
    const safeHeight = Math.max(1, safeBottom - safeTop);
    const worldWidth = this.worldWidth || BATTLEFIELD_WORLD_WIDTH;
    const worldHeight = this.worldHeight || BATTLEFIELD_WORLD_HEIGHT;
    const layoutBounds = this.worldLayout?.approachBounds;
    const approachLeft = Number.isFinite(layoutBounds?.minX) ? layoutBounds.minX : -BATTLEFIELD_APPROACH_MARGIN;
    const approachTop = Number.isFinite(layoutBounds?.minY) ? layoutBounds.minY : -BATTLEFIELD_APPROACH_MARGIN;
    const approachRight = Number.isFinite(layoutBounds?.maxX) ? layoutBounds.maxX : worldWidth + BATTLEFIELD_APPROACH_MARGIN;
    const approachBottom = Number.isFinite(layoutBounds?.maxY) ? layoutBounds.maxY : worldHeight + BATTLEFIELD_APPROACH_MARGIN;
    const approachWidth = approachRight - approachLeft;
    const approachHeight = approachBottom - approachTop;
    const fitScale = Math.min(
      width / approachWidth,
      safeHeight / approachHeight
    );
    // Zoom 100% is a uniform cover view. The authored terrain spans the full
    // width and usable height without stretching; the dynamic minimum exposes
    // all four distant approaches when the player asks to "Cadrer".
    const baseScale = Math.max(
      width / approachWidth,
      safeHeight / approachHeight
    );
    const minZoom = Math.min(1, fitScale / Math.max(0.0001, baseScale));

    return {
      width,
      height,
      safeTop,
      safeBottom,
      safeHeight,
      screenCenterX: width / 2,
      screenCenterY: safeTop + (safeHeight / 2),
      worldWidth,
      worldHeight,
      approachLeft,
      approachTop,
      approachRight,
      approachBottom,
      approachWidth,
      approachHeight,
      fitScale,
      baseScale,
      minZoom,
      maxZoom: BATTLEFIELD_MAX_CAMERA_ZOOM
    };
  }

  constrainBattlefieldCamera(width = this.canvas?.width || 1200, height = this.canvas?.height || 800, metrics = this.getBattlefieldCameraMetrics(width, height)) {
    if (!this.camera) {
      this.camera = {
        x: metrics.worldWidth / 2,
        y: metrics.worldHeight / 2,
        zoom: 1
      };
    }
    this.camera.zoom = Math.max(
      metrics.minZoom,
      Math.min(metrics.maxZoom, Number(this.camera.zoom) || 1)
    );
    const scale = Math.max(0.0001, metrics.baseScale * this.camera.zoom);
    const visibleWidth = width / scale;
    const visibleSafeHeight = metrics.safeHeight / scale;
    if (visibleWidth >= metrics.approachWidth) {
      this.camera.x = (metrics.approachLeft + metrics.approachRight) / 2;
    } else {
      this.camera.x = Math.max(
        metrics.approachLeft + (visibleWidth / 2),
        Math.min(metrics.approachRight - (visibleWidth / 2), Number(this.camera.x) || 0)
      );
    }
    if (visibleSafeHeight >= metrics.approachHeight) {
      this.camera.y = (metrics.approachTop + metrics.approachBottom) / 2;
    } else {
      this.camera.y = Math.max(
        metrics.approachTop + (visibleSafeHeight / 2),
        Math.min(metrics.approachBottom - (visibleSafeHeight / 2), Number(this.camera.y) || 0)
      );
    }
    return this.camera;
  }

  getBattlefieldView(width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const metrics = this.getBattlefieldCameraMetrics(width, height);
    const camera = this.constrainBattlefieldCamera(width, height, metrics);
    const scale = metrics.baseScale * camera.zoom;
    const screenCenterX = metrics.screenCenterX;
    const screenCenterY = metrics.screenCenterY;
    const worldCenterX = camera.x;
    const worldCenterY = camera.y;

    return {
      scale,
      baseScale: metrics.baseScale,
      fitScale: metrics.fitScale,
      minZoom: metrics.minZoom,
      maxZoom: metrics.maxZoom,
      zoom: camera.zoom,
      screenCenterX,
      screenCenterY,
      worldCenterX,
      worldCenterY,
      safeTop: metrics.safeTop,
      safeBottom: metrics.safeBottom,
      left: worldCenterX + ((0 - screenCenterX) / scale),
      top: worldCenterY + ((0 - screenCenterY) / scale),
      right: worldCenterX + ((width - screenCenterX) / scale),
      bottom: worldCenterY + ((height - screenCenterY) / scale)
    };
  }

  setBattlefieldCameraZoom(zoom, anchorX, anchorY, width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const beforeView = this.getBattlefieldView(width, height);
    const safeAnchorX = Number.isFinite(anchorX) ? anchorX : beforeView.screenCenterX;
    const safeAnchorY = Number.isFinite(anchorY) ? anchorY : beforeView.screenCenterY;
    const anchoredWorldPoint = this.screenToBattlefieldPoint(
      safeAnchorX,
      safeAnchorY,
      beforeView
    );
    const metrics = this.getBattlefieldCameraMetrics(width, height);
    this.camera.zoom = Math.max(
      metrics.minZoom,
      Math.min(metrics.maxZoom, Number(zoom) || 1)
    );
    const newScale = Math.max(0.0001, metrics.baseScale * this.camera.zoom);
    const worldAfterZoom = {
      x: this.camera.x + ((safeAnchorX - metrics.screenCenterX) / newScale),
      y: this.camera.y + ((safeAnchorY - metrics.screenCenterY) / newScale)
    };
    this.camera.x += anchoredWorldPoint.x - worldAfterZoom.x;
    this.camera.y += anchoredWorldPoint.y - worldAfterZoom.y;
    this.constrainBattlefieldCamera(width, height, metrics);
    this.updateBattlefieldCameraControls(width, height);
    return this.camera.zoom;
  }

  zoomBattlefieldCameraBy(factor, anchorX, anchorY, width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    return this.setBattlefieldCameraZoom(
      this.camera.zoom * Math.max(0.01, Number(factor) || 1),
      anchorX,
      anchorY,
      width,
      height
    );
  }

  panBattlefieldCameraBy(deltaScreenX, deltaScreenY, width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const view = this.getBattlefieldView(width, height);
    this.camera.x -= (Number(deltaScreenX) || 0) / Math.max(0.0001, view.scale);
    this.camera.y -= (Number(deltaScreenY) || 0) / Math.max(0.0001, view.scale);
    this.constrainBattlefieldCamera(width, height);
    this.updateBattlefieldCameraControls(width, height);
    return this.camera;
  }

  resetBattlefieldCamera(width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const metrics = this.getBattlefieldCameraMetrics(width, height);
    this.camera.x = this.citadel?.x ?? (metrics.worldWidth / 2);
    this.camera.y = this.citadel?.y ?? (metrics.worldHeight / 2);
    this.camera.zoom = BATTLEFIELD_PLAY_ZOOM;
    this.constrainBattlefieldCamera(width, height, metrics);
    this.updateBattlefieldCameraControls(width, height);
    return this.camera;
  }

  fitBattlefieldCamera(width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const metrics = this.getBattlefieldCameraMetrics(width, height);
    this.camera.x = (metrics.approachLeft + metrics.approachRight) / 2;
    this.camera.y = (metrics.approachTop + metrics.approachBottom) / 2;
    this.camera.zoom = metrics.minZoom;
    this.constrainBattlefieldCamera(width, height, metrics);
    this.updateBattlefieldCameraControls(width, height);
    return this.camera;
  }

  updateBattlefieldCameraControls(width = this.canvas?.width || 1200, height = this.canvas?.height || 800) {
    const metrics = this.getBattlefieldCameraMetrics(width, height);
    const zoom = Math.max(
      metrics.minZoom,
      Math.min(metrics.maxZoom, Number(this.camera?.zoom) || 1)
    );
    const label = `${Math.round(zoom * 100)} %`;
    const output = document.getElementById('camera-zoom-txt');
    if (output && output.textContent !== label) {
      output.textContent = label;
      output.value = label;
    }
    const zoomOut = document.getElementById('btn-camera-zoom-out');
    const zoomIn = document.getElementById('btn-camera-zoom-in');
    if (zoomOut) zoomOut.disabled = zoom <= metrics.minZoom + 0.0001;
    if (zoomIn) zoomIn.disabled = zoom >= metrics.maxZoom - 0.0001;
  }

  announceBattlefieldCameraZoom() {
    this.announce(`Zoom caméra ${Math.round((Number(this.camera?.zoom) || 1) * 100)} pour cent.`);
  }

  screenToBattlefieldPoint(screenX, screenY, view = this.getBattlefieldView()) {
    return {
      x: view.worldCenterX + ((screenX - view.screenCenterX) / view.scale),
      y: view.worldCenterY + ((screenY - view.screenCenterY) / view.scale)
    };
  }

  applyBattlefieldView(view) {
    let shakeX = 0;
    let shakeY = 0;
    if (!this.prefersReducedMotion && this.cameraShake > 0.1) {
      const shake = 2 * this.cameraShake * (this.canvasPixelRatio || 1);
      shakeX = (Math.random() - 0.5) * shake;
      shakeY = (Math.random() - 0.5) * shake;
    }
    this.ctx.translate(view.screenCenterX + shakeX, view.screenCenterY + shakeY);
    this.ctx.scale(view.scale, view.scale);
    this.ctx.translate(-view.worldCenterX, -view.worldCenterY);
  }

  getReadableWorldSize(baseWorldSize, minScreenSize, scale = this.battlefieldViewScale || 1) {
    const safeBaseSize = Math.max(0, Number(baseWorldSize) || 0);
    const safeScale = Math.max(0.01, Number(scale) || 1);
    return Math.max(safeBaseSize, Math.max(0, Number(minScreenSize) || 0) / safeScale);
  }

  get unitVisualScale() {
    return UNIT_VISUAL_SCALE;
  }

  getUnitVisualSize(baseWorldSize, minScreenSize, scale) {
    return this.getReadableWorldSize(baseWorldSize * UNIT_VISUAL_SCALE, minScreenSize, scale);
  }

  // Distance between the authored 76-unit Citadel and the current rampart.
  get citadelOutset() {
    return Math.max(0, (Number(this.citadel?.radius) || 0) - CITADEL_AUTHORED_RADIUS);
  }

  getDefenseHitRadius(defense, view = this.getBattlefieldView()) {
    const collisionRadius = Math.max(26, (Number(defense?.radius) || 18) + 8);
    const minScreenRadiusInWorld = (DEFENSE_MIN_SCREEN_HIT_DIAMETER / 2) * (this.canvasPixelRatio || 1)
      / Math.max(0.01, Number(view?.scale) || 1);
    return Math.max(collisionRadius, minScreenRadiusInWorld);
  }

  getApproachCullBounds(padding = 0) {
    const extra = Math.max(0, Number(padding) || 0);
    const metrics = this.getBattlefieldCameraMetrics();
    return {
      left: metrics.approachLeft - extra,
      top: metrics.approachTop - extra,
      right: metrics.approachRight + extra,
      bottom: metrics.approachBottom + extra
    };
  }

  getSpawnPosition(side, type, width = this.worldWidth || BATTLEFIELD_WORLD_WIDTH, height = this.worldHeight || BATTLEFIELD_WORLD_HEIGHT) {
    const isBossVisual = ['leviathan', 'vespera', 'carmilla', 'hellwarden'].includes(type);
    const baseVisualSize = ENEMY_SPRITE_DATA[type]?.size || 42;
    const spawnViewScale = this.getBattlefieldView(
      this.canvas?.width || width,
      this.canvas?.height || height
    ).scale / (this.canvasPixelRatio || 1);
    const spriteVisualRadius = this.getReadableWorldSize(
      baseVisualSize,
      isBossVisual ? MIN_BOSS_SCREEN_SIZE : MIN_ENEMY_SCREEN_SIZE,
      spawnViewScale
    ) / 2;
    // The complete silhouette, including the Leviathan, remains inside the
    // camera envelope from its first frame.
    const offset = Math.max(
      30,
      BATTLEFIELD_APPROACH_MARGIN - spriteVisualRadius - BATTLEFIELD_SPAWN_VISUAL_GUTTER
    );
    const lateralExtent = side === 'north' || side === 'south' ? width : height;
    const lateralJitter = isBossVisual
      ? 0
      : (Math.random() - 0.5) * Math.min(48, lateralExtent * 0.1);
    const centerX = width / 2;
    const centerY = height / 2;

    if (side === 'north') return { x: centerX + lateralJitter, y: -offset };
    if (side === 'east') return { x: width + offset, y: centerY + lateralJitter };
    if (side === 'south') return { x: centerX + lateralJitter, y: height + offset };
    return { x: -offset, y: centerY + lateralJitter };
  }

  getSpawnGatePosition(side, width = this.worldWidth || BATTLEFIELD_WORLD_WIDTH, height = this.worldHeight || BATTLEFIELD_WORLD_HEIGHT) {
    const offset = BATTLEFIELD_APPROACH_MARGIN - (SPAWN_GATE_WORLD_SIZE / 2) - 8;
    if (side === 'north') return { x: width / 2, y: -offset };
    if (side === 'east') return { x: width + offset, y: height / 2 };
    if (side === 'south') return { x: width / 2, y: height + offset };
    return { x: -offset, y: height / 2 };
  }

  // Terrain assombri dont les bords se fondent dans le décor extérieur au lieu
  // de s'arrêter net. Calculé une fois par carte.
  featherGroundPlate(image) {
    if (this.featheredPlate?.source === image) return this.featheredPlate.canvas;
    const width = image.naturalWidth || image.width;
    const height = image.naturalHeight || image.height;
    const canvas = document.createElement?.('canvas');
    const context = canvas?.getContext?.('2d');
    if (!context?.createLinearGradient) return image;
    canvas.width = width;
    canvas.height = height;
    context.drawImage(image, 0, 0, width, height);
    context.fillStyle = 'rgba(1, 4, 12, 0.28)';
    context.fillRect(0, 0, width, height);
    context.globalCompositeOperation = 'destination-in';
    [[width, 0, 0.07], [0, height, 0.07]].forEach(([x, y, edge]) => {
      const fade = context.createLinearGradient(0, 0, x, y);
      fade.addColorStop(0, 'rgba(0, 0, 0, 0)');
      fade.addColorStop(edge, '#000');
      fade.addColorStop(1 - edge, '#000');
      fade.addColorStop(1, 'rgba(0, 0, 0, 0)');
      context.fillStyle = fade;
      context.fillRect(0, 0, width, height);
    });
    this.featheredPlate = { source: image, canvas };
    return canvas;
  }

  syncMissionStatusPosition() {
    const header = document.getElementById('hud-header');
    const status = document.getElementById('mission-status-panel');
    if (!header || !status) return;
    const headerBottom = Math.ceil(header.getBoundingClientRect().bottom);
    const top = Math.max(76, headerBottom + 8);
    status.style.top = `${top}px`;
    const banner = document.getElementById('tactical-banner');
    if (banner) banner.style.top = `${top}px`;
    // La barre de boss se range sous les objectifs, jamais par-dessus.
    const bossBar = document.getElementById('boss-hud-bar');
    if (bossBar) bossBar.style.top = `${Math.max(top, Math.ceil(status.getBoundingClientRect().bottom) + 6)}px`;
  }

  preloadSpriteAsset(src, label) {
    if (typeof document?.createElement !== 'function') return;
    if (this.spriteAtlasImages[src]) return this.spriteAtlasImages[src];

    const image = document.createElement('img');
    image.decoding = 'async';
    image.addEventListener('error', () => {
      delete this.spriteAtlasImages[src];
      console.warn(`${label} indisponible : ${src}`);
    }, { once: true });
    image.src = src;
    this.spriteAtlasImages[src] = image;
    return image;
  }

  ensureSmoothAtlas(originalSrc) {
    const override = SMOOTH_ATLAS_OVERRIDES[originalSrc];
    if (!override) return null;
    this.smoothAtlasImages = this.smoothAtlasImages || {};
    if (!this.smoothAtlasImages[originalSrc]) {
      this.smoothAtlasImages[originalSrc] = this.preloadSpriteAsset(override.src, 'Planche fluide 16-frames');
    }
    return this.smoothAtlasImages[originalSrc];
  }

  ensureEnemySprite(type) {
    const spriteData = ENEMY_SPRITE_DATA[type];
    if (!spriteData) return null;
    const image = this.preloadSpriteAsset(spriteData.src, 'Planche ennemie');
    if (image) this.enemySpriteImages[type] = image;
    this.ensureSmoothAtlas(spriteData.src);
    return image || null;
  }

  ensureHeroSprite(heroId = this.selectedHero?.id) {
    const spriteData = HERO_SPRITE_DATA[heroId];
    if (!spriteData) return null;
    const image = this.preloadSpriteAsset(spriteData.src, 'Planche de héros');
    if (image) this.heroSpriteImages[heroId] = image;
    this.ensureSmoothAtlas(spriteData.src);
    return image || null;
  }

  ensureTowerSprite(towerId) {
    const spriteData = TOWER_SPRITE_DATA[towerId];
    if (!spriteData) return null;
    const image = this.preloadSpriteAsset(spriteData.src, 'Planche défense');
    if (image) this.towerSpriteImages[towerId] = image;
    this.ensureSmoothAtlas(spriteData.src);
    return image || null;
  }

  preloadEnemySprites() {
    ['swarmer'].forEach(type => this.ensureEnemySprite(type));
  }

  preloadWaveCharacterBosses(queue = this.waveSpawnQueue) {
    if (!this.hasEnteredAdultExperience || !Array.isArray(queue)) return [];
    const bossTypes = [...new Set(queue.map(entry => entry?.type).filter(Boolean))]
      .filter(type => this.getBossDefinition(type));
    bossTypes.forEach(type => this.ensureEnemySprite(type));
    return bossTypes;
  }

  preloadBattleSprites() {
    this.preloadEnemySprites();
    const starterIds = this.dailyChallenge?.startingDefenseIds || ['vulcan_turret', 'flame_trap'];
    Object.entries(TOWER_SPRITE_DATA).filter(([id]) => starterIds.includes(id)).forEach(([id, spriteData]) => {
      this.towerSpriteImages[id] = this.preloadSpriteAsset(spriteData.src, 'Planche de défense');
      this.ensureSmoothAtlas(spriteData.src);
    });
    Object.keys(HERO_SPRITE_DATA).filter(heroId => heroId === this.selectedHero?.id).forEach(heroId => {
      const isCharacterExpansionHero = Boolean(CHARACTER_EXPANSION?.heroines?.[heroId]);
      if (!isCharacterExpansionHero || heroId === this.selectedHero?.id) {
        this.ensureHeroSprite(heroId);
      }
    });

    this.floorImage = this.preloadSpriteAsset(FLOOR_TEXTURE_SRC, 'Texture de sol');
    this.coastlineImage = this.preloadSpriteAsset(COASTLINE_IMAGE_SRC, 'Côte infernale');
    const terrainSrc = LAYOUT_TERRAIN_SOURCES[this.selectedLayoutId]
      || this.worldLayout?.terrainSrc
      || APPROACH_TERRAIN_IMAGE_SRC;
    this.approachTerrainImage = this.preloadSpriteAsset(terrainSrc, 'Terrain d’approche');
    this.spawnGateAtlasImage = this.preloadSpriteAsset(SPAWN_GATE_ATLAS_SRC, 'Portails d’approche');
    this.companionFxImages = this.companionFxImages || {};
    Object.entries(COMPANION_FX_SPRITE_DATA).forEach(([key, data]) => {
      this.companionFxImages[key] = this.preloadSpriteAsset(data.src, `Animation ${key}`);
    });
    this.floorImage?.addEventListener('load', () => {
      // Recreate the pattern after late decoding or a context restoration.
      this.floorPattern = null;
    }, { once: true });
  }

  getEffectiveShopUpgrade(key) {
    if (this.dailyChallenge) return 0;
    return Math.max(0, Number(this.shopUpgrades?.[key]) || 0);
  }

  hasResearch(id) {
    return !this.dailyChallenge && Boolean(this.dlcResearchUnlocked?.includes(id));
  }

  purchaseResearch(id) {
    const node = (DLC_PACKS.freeExpansions || []).flatMap(pack => pack.researchTree || []).find(entry => entry.id === id);
    if (!Array.isArray(this.dlcResearchUnlocked)) this.dlcResearchUnlocked = [];
    if (!node || this.dlcResearchUnlocked.includes(id) || (this.metaCoins || 0) < node.cost
      || (node.requires && !this.dlcResearchUnlocked.includes(node.requires))) return false;
    this.metaCoins -= node.cost;
    this.dlcResearchUnlocked.push(id);
    if (id === 'res_wall_plating' && this.hasResearch(id) && this.citadel) {
      const boost = Math.round(this.citadel.maxHp * 0.1);
      this.citadel.maxHp += boost;
      this.citadel.hp += boost;
    }
    this.placedTowers.forEach(defense => this.applyDefenseLevelStats(defense, defense.level));
    audio.playTowerUpgrade?.();
    this.showFeedback(`Recherche débloquée : ${node.name}`, '#38bdf8');
    this.saveProgress?.();
    this.updateHUD();
    return true;
  }

  isSideModeForPermanentProgression() {
    return Boolean(
      this.dailyChallenge
      || this.isTowerMode
      || this.runMode === 'daily'
      || this.runMode === 'hunt'
      || this.runMode === 'hunt_complete'
    );
  }

  captureCharacterRuntimeProgress() {
    return Object.fromEntries(Object.values(HERO_CLASSES).map(hero => [hero.id, {
      activeSkin: hero.activeSkin,
      affinityLvl: hero.affinityLvl,
      relationshipXp: hero.relationshipXp,
      romanceOptIn: hero.romanceOptIn,
      privateMomentUnlocked: hero.privateMomentUnlocked,
      unlocked: hero.unlocked,
      allied: hero.allied
    }]));
  }

  restoreCharacterRuntimeProgress(progressByHero = {}) {
    Object.values(HERO_CLASSES).forEach(hero => {
      const progress = progressByHero[hero.id];
      if (!progress || typeof progress !== 'object') return;
      hero.activeSkin = progress.activeSkin;
      hero.affinityLvl = progress.affinityLvl;
      hero.relationshipXp = progress.relationshipXp;
      hero.romanceOptIn = progress.romanceOptIn;
      hero.privateMomentUnlocked = progress.privateMomentUnlocked;
      hero.unlocked = progress.unlocked;
      hero.allied = progress.allied;
    });
  }

  isGameplayInputBlocked() {
    return this.isPaused
      || this.isGameOver
      || this.requiresPortraitOrientation
      || this.campaignVictory
      || Boolean(this.getTopOpenModal?.());
  }

  captureGameplayState() {
    return {
      selectedHero: this.selectedHero,
      selectedHeroId: this.selectedHero?.id || 'aria',
      characterRuntimeProgress: this.captureCharacterRuntimeProgress(),
      selectedTowerToBuild: this.selectedTowerToBuild,
      selectedLayoutId: this.selectedLayoutId,
      activeCampaignId: this.activeCampaignId,
      worldLayout: this.worldLayout,
      spawnRoutes: this.spawnRoutes,
      worldWidth: this.worldWidth,
      worldHeight: this.worldHeight,
      mapRotation: this.mapRotation,
      mapRotationIndex: this.mapRotationIndex,
      rotationEnabled: this.rotationEnabled,
      citadel: { ...this.citadel },
      camera: { ...this.camera },
      wave: this.wave,
      waveActive: this.waveActive,
      waveIntermissionTimer: this.waveIntermissionTimer,
      enemiesSpawnedThisWave: this.enemiesSpawnedThisWave,
      waveSpawnTarget: this.waveSpawnTarget,
      bossSpawnedThisWave: this.bossSpawnedThisWave,
      waveRewardClaimed: this.waveRewardClaimed,
      spawnTimer: this.spawnTimer,
      waveSpawnQueue: this.waveSpawnQueue,
      waveSpawnElapsedMs: this.waveSpawnElapsedMs,
      activeWaveDefinition: this.activeWaveDefinition,
      lastWaveStatusSecond: this.lastWaveStatusSecond,
      difficulty: this.difficulty,
      runMode: this.runMode,
      endlessMode: this.endlessMode,
      campaignVictory: this.campaignVictory,
      campaignVictoryClaimed: this.campaignVictoryClaimed,
      score: this.score,
      coins: this.coins,
      metaCoins: this.metaCoins,
      totalCoinsEarned: this.totalCoinsEarned,
      bestScore: this.bestScore,
      bestWave: this.bestWave,
      shopUpgrades: { ...this.shopUpgrades },
      xp: this.xp,
      level: this.level,
      nextLevelXp: this.nextLevelXp,
      pendingLevelChoices: this.pendingLevelChoices,
      affinityXp: this.affinityXp,
      nextAffinityXp: this.nextAffinityXp,
      frenzyMeter: this.frenzyMeter,
      isOverdriveActive: this.isOverdriveActive,
      overdriveTimer: this.overdriveTimer,
      freezeTimer: this.freezeTimer,
      quadDamageTimer: this.quadDamageTimer,
      invincibleTimer: this.invincibleTimer,
      abilityCooldownTimer: this.abilityCooldownTimer,
      activeHeroTargeting: this.activeHeroTargeting,
      hostileProjectileFreezeTimer: this.hostileProjectileFreezeTimer,
      heroUltimateDefenseDamageTimer: this.heroUltimateDefenseDamageTimer,
      runElapsedSeconds: this.runElapsedSeconds,
      runMetaCoinsEarned: this.runMetaCoinsEarned,
      decoysDeployedCount: this.decoysDeployedCount,
      towersBuiltThisRun: this.towersBuiltThisRun,
      evolvedWeaponsCount: this.evolvedWeaponsCount,
      mutantsKilled: this.mutantsKilled,
      overdriveCount: this.overdriveCount,
      carmillaStoredCharge: this.carmillaStoredCharge,
      mircallaRetaliationCharge: this.mircallaRetaliationCharge,
      hanaPassiveChargeTimer: this.hanaPassiveChargeTimer,
      hanaPassiveReady: this.hanaPassiveReady,
      seenBossIntroIds: new Set(this.seenBossIntroIds || []),
      seenBossDefeatIds: new Set(this.seenBossDefeatIds || []),
      kiraMarkedRoutes: new Set(this.kiraMarkedRoutes || []),
      nyxExposedRoutes: new Set(this.nyxExposedRoutes || []),
      weapons: this.weapons,
      weaponTimers: this.weaponTimers,
      placedTowers: this.placedTowers,
      towerAnimationGhosts: this.towerAnimationGhosts,
      mercenaries: this.mercenaries,
      petDrones: this.petDrones,
      enemies: this.enemies,
      enemyBullets: this.enemyBullets,
      projectiles: this.projectiles,
      particles: this.particles,
      floatingTexts: this.floatingTexts,
      decoys: this.decoys,
      crates: this.crates,
      powerups: this.powerups,
      hazards: this.hazards,
      bossHazards: this.bossHazards,
      pendingCinematics: this.pendingCinematics,
      activeCinematic: this.activeCinematic,
      activeRunCheckpoint: this.activeRunCheckpoint,
      savedRunCheckpoint: this.savedRunCheckpoint,
      dailyChallenge: this.dailyChallenge,
      dailyRng: this.dailyRng,
      activeRunMutators: this.activeRunMutators,
      citadelUntouchedThisRun: this.citadelUntouchedThisRun,
      defensesSoldThisRun: this.defensesSoldThisRun,
      isPaused: this.isPaused,
      isGameOver: this.isGameOver
    };
  }

  restoreGameplayState(state) {
    if (!state || typeof state !== 'object') return false;
    const {
      selectedHeroId,
      characterRuntimeProgress,
      ...gameplayState
    } = state;
    Object.assign(this, gameplayState);
    this.citadel = { ...state.citadel };
    this.camera = { ...state.camera };
    this.shopUpgrades = { ...state.shopUpgrades };
    this.seenBossIntroIds = new Set(state.seenBossIntroIds || []);
    this.seenBossDefeatIds = new Set(state.seenBossDefeatIds || []);
    this.kiraMarkedRoutes = new Set(state.kiraMarkedRoutes || []);
    this.nyxExposedRoutes = new Set(state.nyxExposedRoutes || []);
    this.restoreCharacterRuntimeProgress(characterRuntimeProgress);
    this.selectedHero = HERO_CLASSES[selectedHeroId] || state.selectedHero || HERO_CLASSES.aria;
    this.selectedPlacedDefense = null;
    this.activeBossHuntId = null;
    this.campaignStateBeforeBossHunt = null;
    this.campaignStateBeforeDaily = null;
    this.campaignStateBeforeTower = null;
    this.isTowerMode = false;
    this.towerMutator = null;
    this.infinitumCanReturn = true;
    const terrainSrc = LAYOUT_TERRAIN_SOURCES[this.selectedLayoutId]
      || this.worldLayout?.terrainSrc
      || APPROACH_TERRAIN_IMAGE_SRC;
    if (this.spriteAtlasImages && this.hasEnteredAdultExperience) {
      this.approachTerrainImage = this.preloadSpriteAsset(terrainSrc, 'Terrain restauré');
    }
    this.updateWeaponsHUD();
    this.renderBuildBar();
    this.updateHeroPresentation();
    this.updateBattlefieldCameraControls?.();
    this.updateHUD();
    return true;
  }

  sanitizeRunCheckpoint(checkpoint) {
    if (!checkpoint || typeof checkpoint !== 'object') return null;
    if (Number(checkpoint.version) !== RUN_CHECKPOINT_VERSION) return null;
    if (!DIFFICULTY_DATA[checkpoint.difficulty]) return null;
    const nextWave = Math.floor(Number(checkpoint.nextWave));
    const checkpointCampaign = this.getCampaignDefinition(checkpoint.activeCampaignId ?? null);
    const checkpointFinalWave = Number(checkpointCampaign?.finalWave) || CAMPAIGN_FINAL_WAVE;
    if (!Number.isFinite(nextWave) || nextWave < 2 || nextWave > checkpointFinalWave) return null;
    if (!Array.isArray(checkpoint.placedTowers) || !checkpoint.weapons || typeof checkpoint.weapons !== 'object') return null;
    if (![checkpoint.citadelHp, checkpoint.coins, checkpoint.score].every(Number.isFinite)) return null;

    const clean = {
      ...checkpoint,
      nextWave,
      activeCampaignId: checkpointCampaign ? checkpoint.activeCampaignId : 'four_gates',
      selectedHeroId: HERO_CLASSES[checkpoint.selectedHeroId] ? checkpoint.selectedHeroId : 'aria',
      selectedLayoutId: EXPANSION?.worldLayouts?.[checkpoint.selectedLayoutId]
        ? checkpoint.selectedLayoutId
        : 'convergence',
      worldWidth: Math.max(320, Math.min(4000, Number(checkpoint.worldWidth) || 1200)),
      worldHeight: Math.max(320, Math.min(3000, Number(checkpoint.worldHeight) || 800)),
      citadelHp: Math.max(1, Math.min(100000, Number(checkpoint.citadelHp) || 1)),
      citadelMaxHp: Math.max(1, Math.min(100000, Number(checkpoint.citadelMaxHp) || 500)),
      coins: Math.max(0, Math.min(10000000, Math.floor(Number(checkpoint.coins) || 0))),
      score: Math.max(0, Math.min(1000000000, Math.floor(Number(checkpoint.score) || 0)))
    };

    clean.weapons = JSON.parse(JSON.stringify(WEAPONS_DATA));
    Object.entries(clean.weapons).forEach(([id, weapon]) => {
      const candidate = checkpoint.weapons[id];
      if (!candidate || typeof candidate !== 'object') return;
      weapon.level = Math.max(0, Math.min(weapon.maxLevel, Math.floor(Number(candidate.level) || 0)));
      weapon.isEvolved = candidate.isEvolved === true && weapon.level >= weapon.maxLevel;
      if (weapon.isEvolved) {
        weapon.name = weapon.evolutionName;
        weapon.damage *= 2.5;
      }
    });

    clean.placedTowers = checkpoint.placedTowers.slice(0, 120).flatMap(candidate => {
      const towerType = TOWER_TYPES[candidate?.id];
      if (!towerType) return [];
      const x = Math.max(24, Math.min(clean.worldWidth - 24, Number(candidate.x) || 24));
      const y = Math.max(24, Math.min(clean.worldHeight - 24, Number(candidate.y) || 24));
      const defense = this.createPlacedDefense(towerType, x, y, { starter: candidate.isStarter === true });
      const level = Math.max(1, Math.min(DEFENSE_MAX_LEVEL, Math.floor(Number(candidate.level) || 1)));
      const specialization = this.getDefenseSpecializationOptions(defense)
        .find(option => option.id === candidate.specializationId);
      if (specialization && level >= 2) defense.specializationId = specialization.id;
      if (level >= 5 && DEFENSE_PRESTIGE_MODULES.some(option => option.id === candidate.prestigeModule)) defense.prestigeModule = candidate.prestigeModule;
      this.applyDefenseLevelStats(defense, level);
      defense.investedCost = Math.max(defense.baseCost, Math.min(1000000, Math.floor(Number(candidate.investedCost) || defense.baseCost)));
      defense.hp = Math.max(1, Math.min(defense.maxHp, Number(candidate.hp) || defense.maxHp));
      return [defense];
    });
    clean.mercenaries = (Array.isArray(checkpoint.mercenaries) ? checkpoint.mercenaries : [])
      .filter(candidate => candidate && typeof candidate === 'object')
      .slice(0, 3)
      .map((candidate, index) => {
        const isRalliedSpecialist = candidate?.name !== 'Ray';
        return {
          x: clean.worldWidth / 2,
          y: clean.worldHeight / 2,
          angle: index * ((Math.PI * 2) / 3),
          damage: isRalliedSpecialist ? 30 : 20,
          fireRate: isRalliedSpecialist ? 520 : 430,
          range: isRalliedSpecialist ? 330 : 300,
          timer: 0,
          name: isRalliedSpecialist ? 'Spécialiste ralliée' : 'Ray'
        };
      });
    clean.petDrones = (Array.isArray(checkpoint.petDrones) ? checkpoint.petDrones : [])
      .filter(candidate => candidate && typeof candidate === 'object')
      .slice(0, 3)
      .map((candidate, index) => {
        const level = Math.max(1, Math.min(3, Math.floor(Number(candidate?.level) || 1)));
        return {
          x: clean.worldWidth / 2,
          y: clean.worldHeight / 2,
          angle: index * ((Math.PI * 2) / 3),
          timer: 0,
          level,
          damage: 25 * (1 + ((level - 1) * 0.55)),
          fireRate: 400 * (1 - ((level - 1) * 0.12)),
          name: 'Chiroptère IA'
        };
      });
    clean.counters = {
      decoysDeployedCount: Math.max(0, Math.min(100000, Math.floor(Number(checkpoint.counters?.decoysDeployedCount) || 0))),
      towersBuiltThisRun: Math.max(0, Math.min(100000, Math.floor(Number(checkpoint.counters?.towersBuiltThisRun) || 0))),
      evolvedWeaponsCount: Math.max(0, Math.min(WEAPONS_DATA.length || 20, Math.floor(Number(checkpoint.counters?.evolvedWeaponsCount) || 0))),
      mutantsKilled: Math.max(0, Math.min(10000000, Math.floor(Number(checkpoint.counters?.mutantsKilled) || 0))),
      overdriveCount: Math.max(0, Math.min(100000, Math.floor(Number(checkpoint.counters?.overdriveCount) || 0)))
    };
    return clean;
  }

  isValidRunCheckpoint(checkpoint) {
    return Boolean(this.sanitizeRunCheckpoint(checkpoint));
  }

  createRunCheckpoint() {
    if (
      this.isTowerMode
      || this.endlessMode
      || this.dailyChallenge
      || this.campaignVictory
      || this.wave >= this.getCampaignFinalWave()
    ) return null;
    return {
      version: RUN_CHECKPOINT_VERSION,
      nextWave: this.wave + 1,
      activeCampaignId: this.activeCampaignId,
      difficulty: this.difficulty,
      selectedHeroId: this.selectedHero.id,
      selectedLayoutId: this.selectedLayoutId,
      worldWidth: this.worldWidth || this.canvas?.width || 1200,
      worldHeight: this.worldHeight || this.canvas?.height || 800,
      citadelHp: Math.max(1, this.citadel.hp),
      citadelMaxHp: this.citadel.maxHp,
      score: this.score,
      coins: this.coins,
      xp: this.xp,
      level: this.level,
      nextLevelXp: this.nextLevelXp,
      pendingLevelChoices: this.pendingLevelChoices,
      frenzyMeter: this.frenzyMeter,
      abilityCooldownTimer: this.abilityCooldownTimer,
      carmillaStoredCharge: this.carmillaStoredCharge,
      runElapsedSeconds: this.runElapsedSeconds,
      runMetaCoinsEarned: this.runMetaCoinsEarned,
      weapons: JSON.parse(JSON.stringify(this.weapons)),
      placedTowers: JSON.parse(JSON.stringify(this.placedTowers)),
      mercenaries: JSON.parse(JSON.stringify(this.mercenaries)),
      petDrones: JSON.parse(JSON.stringify(this.petDrones)),
      counters: {
        decoysDeployedCount: this.decoysDeployedCount,
        towersBuiltThisRun: this.towersBuiltThisRun,
        evolvedWeaponsCount: this.evolvedWeaponsCount,
        mutantsKilled: this.mutantsKilled,
        overdriveCount: this.overdriveCount
      }
    };
  }

  saveRunCheckpoint() {
    const checkpoint = this.createRunCheckpoint();
    if (!checkpoint) return;
    this.activeRunCheckpoint = checkpoint;
    this.savedRunCheckpoint = checkpoint;
    this.saveProgress();
  }

  clearRunCheckpoint() {
    this.activeRunCheckpoint = null;
    this.savedRunCheckpoint = null;
  }

  restoreRunCheckpoint(checkpoint = this.savedRunCheckpoint) {
    checkpoint = this.sanitizeRunCheckpoint(checkpoint);
    if (!checkpoint) return false;
    const hero = HERO_CLASSES[checkpoint.selectedHeroId];
    if (hero && hero.unlocked !== false) this.selectedHero = hero;
    if (EXPANSION?.worldLayouts?.[checkpoint.selectedLayoutId]) {
      this.selectedLayoutId = checkpoint.selectedLayoutId;
    }
    this.startNewGame({
      difficulty: checkpoint.difficulty,
      campaignId: checkpoint.activeCampaignId || 'four_gates',
      layoutId: this.selectedLayoutId,
      preserveCheckpoint: true,
      silent: true
    });

    const scaleX = (this.worldWidth || 1200) / Math.max(1, Number(checkpoint.worldWidth) || 1200);
    const scaleY = (this.worldHeight || 800) / Math.max(1, Number(checkpoint.worldHeight) || 800);
    const scaleEntities = collection => collection.map(entity => {
      const restored = { ...entity };
      if (Number.isFinite(restored.x)) restored.x *= scaleX;
      if (Number.isFinite(restored.y)) restored.y *= scaleY;
      return restored;
    });

    this.citadel.hp = Math.min(this.citadel.maxHp, Math.max(1, Number(checkpoint.citadelHp) || this.citadel.maxHp));
    this.score = Math.max(0, Math.floor(Number(checkpoint.score) || 0));
    this.coins = Math.max(0, Math.floor(Number(checkpoint.coins) || 0));
    this.xp = Math.max(0, Math.floor(Number(checkpoint.xp) || 0));
    this.level = Math.max(1, Math.floor(Number(checkpoint.level) || 1));
    this.nextLevelXp = Math.max(1, Math.floor(Number(checkpoint.nextLevelXp) || 100));
    this.pendingLevelChoices = Math.max(0, Math.min(20, Math.floor(Number(checkpoint.pendingLevelChoices) || 0)));
    this.frenzyMeter = Math.max(0, Math.min(this.maxFrenzyMeter, Number(checkpoint.frenzyMeter) || 0));
    this.abilityCooldownTimer = Math.max(0, Math.min(3600, Number(checkpoint.abilityCooldownTimer) || 0));
    this.carmillaStoredCharge = Math.max(0, Math.min(35, Number(checkpoint.carmillaStoredCharge) || 0));
    this.runElapsedSeconds = Math.max(0, Number(checkpoint.runElapsedSeconds) || 0);
    this.runMetaCoinsEarned = Math.max(0, Math.floor(Number(checkpoint.runMetaCoinsEarned) || 0));
    this.weapons = JSON.parse(JSON.stringify(checkpoint.weapons));
    this.placedTowers = this.repositionDefensesForCurrentLayout(
      scaleEntities(JSON.parse(JSON.stringify(checkpoint.placedTowers)))
    );
    this.mercenaries = scaleEntities(JSON.parse(JSON.stringify(checkpoint.mercenaries || [])));
    this.petDrones = JSON.parse(JSON.stringify(checkpoint.petDrones || []));
    this.decoysDeployedCount = Math.max(0, Math.floor(Number(checkpoint.counters?.decoysDeployedCount) || 0));
    this.towersBuiltThisRun = Math.max(0, Math.floor(Number(checkpoint.counters?.towersBuiltThisRun) || 0));
    this.evolvedWeaponsCount = Math.max(0, Math.floor(Number(checkpoint.counters?.evolvedWeaponsCount) || 0));
    this.mutantsKilled = Math.max(0, Math.floor(Number(checkpoint.counters?.mutantsKilled) || 0));
    this.overdriveCount = Math.max(0, Math.floor(Number(checkpoint.counters?.overdriveCount) || 0));
    this.enemies = [];
    this.enemyBullets = [];
    this.projectiles = [];
    this.particles = [];
    this.floatingTexts = [];
    this.decoys = [];
    this.crates = [];
    this.powerups = [];
    this.hazards = [];
    this.bossHazards = [];
    this.activeRunCheckpoint = checkpoint;
    this.savedRunCheckpoint = checkpoint;
    this.configureWave(checkpoint.nextWave);
    this.updateWeaponsHUD();
    this.updateHeroPresentation();
    this.updateHUD();
    this.showFeedback(`Point de contrôle restauré · vague ${checkpoint.nextWave}`, '#10b981');
    this.announce(`Campagne restaurée à la vague ${checkpoint.nextWave}.`);
    return true;
  }

  loadProgress() {
    let saved = null;
    try {
      saved = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
      if (saved) {
        const data = JSON.parse(saved);
        const saveVersion = Math.max(1, Math.floor(Number(data.version) || 1));
        if (saveVersion > SAVE_VERSION) {
          this.storageWriteBlocked = true;
          this.futureCampaignSaveRaw = saved;
          this.futureCampaignSaveVersion = saveVersion;
          throw new Error(`Sauvegarde plus récente détectée (v${saveVersion}). Elle a été conservée sans modification.`);
        }
        const legacyMetaCoins = Number.isFinite(data.coins) ? data.coins : 0;
        this.metaCoins = Number.isFinite(data.metaCoins)
          ? Math.max(0, Math.floor(data.metaCoins))
          : Math.max(0, Math.floor(legacyMetaCoins));
        const savedTotalCoins = Number.isFinite(data.totalCoinsEarned) ? Math.max(0, Math.floor(data.totalCoinsEarned)) : 0;
        this.totalCoinsEarned = saveVersion >= 3 ? savedTotalCoins : Math.max(0, savedTotalCoins - 400);
        this.towerFloor = Number.isFinite(data.towerFloor) ? Math.max(1, Math.min(100, Math.floor(data.towerFloor))) : 1;
        this.towerCompleted = data.towerCompleted === true;
        if (EXPANSION?.worldLayouts?.[data.selectedLayoutId]) {
          this.selectedLayoutId = data.selectedLayoutId;
          this.applyWorldLayout(this.selectedLayoutId, { force: true, repositionUnits: false });
        }
        if (Array.isArray(data.mapRotation)) this.setMapRotation(data.mapRotation);
        this.activeCampaignId = this.getCampaignDefinition(data.activeCampaignId ?? null)
          ? data.activeCampaignId
          : 'four_gates';
        this.defeatedBossIds = Array.isArray(data.defeatedBossIds)
          ? [...new Set(data.defeatedBossIds.filter(id => this.getBossDefinition(id)))]
          : [];
        this.runHistory = Array.isArray(data.runHistory)
          ? data.runHistory.filter(entry => entry && typeof entry === 'object').slice(0, 10)
          : [];
        this.towerMutators = Array.isArray(data.towerMutatorIds)
          ? data.towerMutatorIds
            .map(id => (EXPANSION.infinitumMutators || []).find(mutator => mutator.id === id))
            .filter(Boolean)
          : [];
        this.bestScore = Math.max(0, Math.floor(Number(data.bestScore) || 0));
        this.bestWave = Math.max(0, Math.floor(Number(data.bestWave) || 0));
        this.campaignCompletions = Math.max(0, Math.floor(Number(data.campaignCompletions) || 0));
        this.completedDailyChallengeIds = Array.isArray(data.completedDailyChallengeIds)
          ? [...new Set(data.completedDailyChallengeIds.filter(id => /^daily-\d{4}-\d{2}-\d{2}-[a-f0-9]+$/i.test(id)))].slice(-30)
          : [];
        this.preferredMusicEnabled = data.musicEnabled === true;
        this.preferredCrtEnabled = data.crtEnabled !== false;
        this.musicVolume = Number.isFinite(Number(data.musicVolume))
          ? Math.max(0, Math.min(1, Number(data.musicVolume)))
          : this.musicVolume;
        this.sfxVolume = Number.isFinite(Number(data.sfxVolume))
          ? Math.max(0, Math.min(1, Number(data.sfxVolume)))
          : this.sfxVolume;
        this.contrastMode = ['default', 'high', 'mono'].includes(data.contrastMode)
          ? data.contrastMode
          : this.contrastMode;
        this.textSize = ['default', 'large', 'extra-large'].includes(data.textSize)
          ? data.textSize
          : this.textSize;
        const cleanCheckpoint = this.sanitizeRunCheckpoint(data.activeRun);
        if (cleanCheckpoint) {
          this.activeRunCheckpoint = cleanCheckpoint;
          this.savedRunCheckpoint = cleanCheckpoint;
        } else if (data.activeRun != null) {
          this.saveLoadError = new Error('Point de contrôle de campagne invalide.');
        }
        if (data.shopUpgrades && typeof data.shopUpgrades === 'object') {
          this.shopUpgrades = {
            hpBonus: Math.min(100, Math.max(0, Math.floor(Number(data.shopUpgrades.hpBonus) || 0))),
            fireRateBonus: Math.min(10, Math.max(0, Math.floor(Number(data.shopUpgrades.fireRateBonus) || 0))),
            magnetRange: Math.min(10, Math.max(0, Math.floor(Number(data.shopUpgrades.magnetRange) || 0)))
          };
        }
        if (Array.isArray(data.unlockedGallery)) {
          GALLERY_ITEMS.forEach(item => {
            if (data.unlockedGallery.includes(item.id)) item.unlocked = true;
          });
        }
        if (Array.isArray(data.recruitedBosses)) {
          data.recruitedBosses.forEach(bossId => {
            if (HERO_CLASSES[bossId]) {
              HERO_CLASSES[bossId].unlocked = true;
              HERO_CLASSES[bossId].allied = true;
            }
          });
        }
        if (Array.isArray(data.achievements)) {
          ACHIEVEMENTS.forEach(a => {
            if (data.achievements.includes(a.id)) a.unlocked = true;
          });
        }
        if (Array.isArray(data.unlockedHeroIds)) {
          data.unlockedHeroIds.forEach(heroId => {
            if (HERO_CLASSES[heroId]) HERO_CLASSES[heroId].unlocked = true;
          });
        }
        if (Array.isArray(data.dlcResearchUnlocked)) {
          this.dlcResearchUnlocked = data.dlcResearchUnlocked.filter(id => typeof id === 'string').slice(0, 16);
        }
        if (typeof data.activeDlcBiomeId === 'string' || data.activeDlcBiomeId === null) {
          this.activeDlcBiomeId = data.activeDlcBiomeId;
        }
        if (data.dlcMapSelections && typeof data.dlcMapSelections === 'object' && !Array.isArray(data.dlcMapSelections)) {
          this.dlcMapSelections = Object.fromEntries(Object.entries(data.dlcMapSelections)
            .filter(([packId, mapId]) => (DLC_PACKS.paidDlcs || []).some(pack => pack.id === packId)
              && typeof mapId === 'string' && /^[a-z0-9_]{1,80}$/.test(mapId)).slice(0, 6));
        }
        if (typeof data.activeDuoComboId === 'string' || data.activeDuoComboId === null) {
          this.activeDuoComboId = data.activeDuoComboId;
        }
        if (Number.isFinite(Number(data.dlcSiegesWon))) {
          this.dlcSiegesWon = Math.max(0, Math.floor(Number(data.dlcSiegesWon)));
        }
        if (data.characterProgress && typeof data.characterProgress === 'object') {
          Object.values(HERO_CLASSES).forEach(hero => {
            const progress = data.characterProgress[hero.id];
            if (!progress || typeof progress !== 'object') return;
            hero.activeSkin = progress.activeSkin === 'alt' ? 'alt' : 'default';
            hero.affinityLvl = Math.max(1, Math.min(5, Math.floor(Number(progress.affinityLvl) || 1)));
            hero.relationshipXp = Math.max(0, Math.floor(Number(progress.relationshipXp) || 0));
            hero.privateMomentUnlocked = progress.privateMomentUnlocked === true;
            if ((hero.unlocked !== false || hero.allied === true) && typeof progress.romanceOptIn === 'boolean') {
              hero.romanceOptIn = progress.romanceOptIn;
            }
          });
        }
        const loadedVnProgress = this.sanitizeLoadedVnProgress(data.vnSceneProgress);
        if (loadedVnProgress) this.vnSceneProgress = loadedVnProgress;
        this.bodyRouteProgress = this.sanitizeLoadedBodyRouteProgress(data.bodyRouteProgress);
        if (data.selectedHeroId && HERO_CLASSES[data.selectedHeroId] && HERO_CLASSES[data.selectedHeroId].unlocked !== false) {
          this.selectedHero = HERO_CLASSES[data.selectedHeroId];
        }
        if (HAVEN_RADIO_IDS.includes(data.radioStation)) {
          this.preferredRadioStation = data.radioStation;
        }
        audio.isMuted = data.sfxMuted === true;
      }
      audio.setMusicVolume?.(this.musicVolume);
      audio.setSfxVolume?.(this.sfxVolume);
      this.applyVisualPreferences();
    } catch (e) {
      this.saveLoadError = e;
      if (saved != null && !this.futureCampaignSaveRaw) {
        this.storageWriteBlocked = true;
        this.futureCampaignSaveRaw = saved;
      }
      console.warn('Failed to load save data:', e);
    }
  }

  createCampaignSaveData() {
      const unlockedIds = GALLERY_ITEMS.filter(i => i.unlocked).map(i => i.id);
      const recruitedBosses = Object.values(HERO_CLASSES).filter(h => h.allied).map(h => h.id);
      const achievements = ACHIEVEMENTS.filter(a => a.unlocked).map(a => a.id);
      const unlockedHeroIds = Object.values(HERO_CLASSES)
        .filter(hero => hero.unlocked !== false)
        .map(hero => hero.id);
      const characterProgress = {};
      Object.values(HERO_CLASSES).forEach(hero => {
        characterProgress[hero.id] = {
          activeSkin: hero.activeSkin,
          affinityLvl: hero.affinityLvl,
          relationshipXp: hero.relationshipXp,
          romanceOptIn: hero.romanceOptIn,
          privateMomentUnlocked: hero.privateMomentUnlocked
        };
      });
      const data = {
        version: SAVE_VERSION,
        metaCoins: this.metaCoins,
        totalCoinsEarned: this.totalCoinsEarned,
        shopUpgrades: this.shopUpgrades,
        towerFloor: this.towerFloor,
        towerCompleted: this.towerCompleted,
        towerMutatorIds: this.towerMutators.map(mutator => mutator.id),
        selectedLayoutId: this.selectedLayoutId,
        activeCampaignId: this.activeCampaignId,
        defeatedBossIds: this.defeatedBossIds.slice(0, 32),
        mapRotation: this.mapRotation.slice(),
        runHistory: this.runHistory.slice(0, 10),
        bestScore: this.bestScore,
        bestWave: this.bestWave,
        campaignCompletions: this.campaignCompletions,
        completedDailyChallengeIds: this.completedDailyChallengeIds.slice(-30),
        activeRun: this.activeRunCheckpoint,
        selectedHeroId: this.selectedHero.id,
        radioStation: audio.currentStation,
        musicEnabled: audio.isPlayingMusic === true,
        sfxMuted: audio.isMuted,
        musicVolume: this.musicVolume,
        sfxVolume: this.sfxVolume,
        contrastMode: this.contrastMode,
        textSize: this.textSize,
        crtEnabled: this.preferredCrtEnabled,
        unlockedGallery: unlockedIds,
        recruitedBosses,
        achievements,
        unlockedHeroIds,
        characterProgress,
        dlcResearchUnlocked: Array.isArray(this.dlcResearchUnlocked) ? this.dlcResearchUnlocked.slice(0, 16) : [],
        activeDlcBiomeId: this.activeDlcBiomeId || null,
        dlcMapSelections: { ...(this.dlcMapSelections || {}) },
        activeDuoComboId: this.activeDuoComboId || null,
        dlcSiegesWon: Math.max(0, Math.floor(Number(this.dlcSiegesWon) || 0)),
        vnSceneProgress: {
          dataVersion: this.vnSceneProgress.dataVersion,
          flags: [...this.vnSceneProgress.flags],
          chapterResults: { ...this.vnSceneProgress.chapterResults },
          appliedEffects: [...this.vnSceneProgress.appliedEffects],
          active: this.vnSceneProgress.active
        },
        bodyRouteProgress: this.sanitizeLoadedBodyRouteProgress(this.bodyRouteProgress)
      };
      return data;
  }

  saveProgress() {
    if (this.storageWriteBlocked) return false;
    try {
      const data = this.createCampaignSaveData();
      localStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(data));
      this.saveLoadError = null;
      return true;
    } catch (e) {
      this.saveLoadError = e;
      console.warn('Failed to save data:', e);
      this.setSettingsStatus?.('Progression non persistée : stockage indisponible.', true);
      return false;
    }
  }

  applyVisualPreferences() {
    const body = document.body;
    if (!body) return;
    body.dataset.contrast = this.contrastMode;
    body.dataset.textSize = this.textSize;
    ['contrast-high', 'contrast-mono'].forEach(className => body.classList.remove(className));
    ['text-large', 'text-extra-large'].forEach(className => body.classList.remove(className));
    if (this.contrastMode !== 'default') body.classList.add(`contrast-${this.contrastMode}`);
    if (this.textSize !== 'default') body.classList.add(`text-${this.textSize}`);
  }

  syncSettingsControls() {
    const music = document.getElementById('music-volume');
    const sfx = document.getElementById('sfx-volume');
    const contrast = document.getElementById('contrast-mode');
    const textSize = document.getElementById('text-size');
    const musicOutput = document.getElementById('music-volume-output');
    const sfxOutput = document.getElementById('sfx-volume-output');
    if (music) music.value = String(Math.round(this.musicVolume * 100));
    if (sfx) sfx.value = String(Math.round(this.sfxVolume * 100));
    if (contrast) contrast.value = this.contrastMode;
    if (textSize) textSize.value = this.textSize;
    if (musicOutput) musicOutput.textContent = `${Math.round(this.musicVolume * 100)} %`;
    if (sfxOutput) sfxOutput.textContent = `${Math.round(this.sfxVolume * 100)} %`;
  }

  initializeSettingsControls() {
    this.syncSettingsControls();
    const bindRange = (id, outputId, setter) => {
      const input = document.getElementById(id);
      const output = document.getElementById(outputId);
      input?.addEventListener('input', event => {
        const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
        if (output) output.textContent = `${Math.round(value)} %`;
        setter(value / 100);
      });
      input?.addEventListener('change', () => this.saveProgress());
    };
    bindRange('music-volume', 'music-volume-output', value => {
      this.musicVolume = audio.setMusicVolume?.(value) ?? value;
    });
    bindRange('sfx-volume', 'sfx-volume-output', value => {
      this.sfxVolume = audio.setSfxVolume?.(value) ?? value;
    });

    document.getElementById('contrast-mode')?.addEventListener('change', event => {
      this.contrastMode = ['default', 'high', 'mono'].includes(event.target.value)
        ? event.target.value
        : 'default';
      this.applyVisualPreferences();
      this.saveProgress();
    });
    document.getElementById('text-size')?.addEventListener('change', event => {
      this.textSize = ['default', 'large', 'extra-large'].includes(event.target.value)
        ? event.target.value
        : 'default';
      this.applyVisualPreferences();
      this.saveProgress();
    });
    document.getElementById('btn-export-save')?.addEventListener('click', () => this.exportPortableSave());
    document.getElementById('import-save-input')?.addEventListener('change', event => {
      const file = event.target.files?.[0];
      if (file) this.importPortableSaveFile(file);
      event.target.value = '';
    });

    window.addEventListener?.('gamepadconnected', event => {
      this.connectedGamepadIndex = event.gamepad?.index ?? null;
      this.refreshGamepadStatus(true);
    });
    window.addEventListener?.('gamepaddisconnected', event => {
      if (this.connectedGamepadIndex === event.gamepad?.index) this.connectedGamepadIndex = null;
      this.refreshGamepadStatus(true);
    });
    this.refreshGamepadStatus(true);
  }

  setSettingsStatus(message, isError = false) {
    const status = document.getElementById('settings-status');
    if (!status) return;
    status.textContent = message;
    status.dataset.state = isError ? 'error' : 'success';
  }

  createPortableSavePayload() {
    if (this.futureCampaignSaveRaw || this.futureNarrativeSaveRaw) {
      return {
        schema: 'infernal-city.raw-backup/1',
        exportedAt: new Date().toISOString(),
        reason: 'Données incompatibles conservées sans modification par une version antérieure du jeu.',
        campaignRaw: this.futureCampaignSaveRaw || localStorage.getItem(CAMPAIGN_STORAGE_KEY),
        narrativeRaw: this.futureNarrativeSaveRaw || localStorage.getItem(NARRATIVE_STORAGE_KEY)
      };
    }
    const campaignSave = this.createCampaignSaveData();
    const expansion = this.getVnExpansion();
    const narrativeState = expansion?.persistence?.sanitizeState
      ? expansion.persistence.sanitizeState(this.vnExpansionState)
      : this.vnExpansionState;
    return {
      schema: 'infernal-city.portable-save/1',
      exportedAt: new Date().toISOString(),
      campaign: campaignSave,
      narrative: narrativeState || null
    };
  }

  exportPortableSave() {
    try {
      const payload = this.createPortableSavePayload();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      const isRawBackup = payload.schema === 'infernal-city.raw-backup/1';
      anchor.download = `infernal-city-${isRawBackup ? 'raw-backup' : 'save'}-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove?.();
      URL.revokeObjectURL(objectUrl);
      this.setSettingsStatus(
        isRawBackup
          ? 'Backup brut exporté sans altérer les données incompatibles.'
          : 'Sauvegarde exportée. Conservez ce fichier dans un emplacement privé.'
      );
    } catch (error) {
      console.warn('Export de sauvegarde impossible :', error);
      this.setSettingsStatus('Échec de l’export. Vérifiez les autorisations de téléchargement.', true);
    }
  }

  importPortableSaveFile(file) {
    if (!file || Number(file.size) > 2 * 1024 * 1024 || typeof file.text !== 'function') {
      this.setSettingsStatus('Import refusé : fichier absent, illisible ou supérieur à 2 Mo.', true);
      return Promise.resolve(false);
    }
    return file.text().then(serialized => {
      const parsed = JSON.parse(serialized);
      const campaign = parsed?.schema === 'infernal-city.portable-save/1'
        ? parsed.campaign
        : parsed;
      if (!campaign || typeof campaign !== 'object' || Array.isArray(campaign)) {
        throw new Error('Sauvegarde de campagne absente.');
      }
      const version = Math.floor(Number(campaign.version));
      if (!Number.isFinite(version) || version < 1 || version > SAVE_VERSION) {
        throw new Error('Version de sauvegarde incompatible.');
      }

      const expansion = this.getVnExpansion();
      const narrative = parsed?.schema === 'infernal-city.portable-save/1'
        ? parsed.narrative
        : null;
      if (narrative != null) {
        if (!narrative || typeof narrative !== 'object' || Array.isArray(narrative)) {
          throw new Error('Progression narrative invalide.');
        }
        const narrativeVersion = Math.floor(Number(narrative.dataVersion));
        if (!Number.isFinite(narrativeVersion) || narrativeVersion < 1 || narrativeVersion > 1) {
          throw new Error('Version de progression narrative incompatible.');
        }
      }
      const cleanNarrative = narrative && expansion?.persistence?.sanitizeState
        ? expansion.persistence.sanitizeState(narrative, { throwOnIncompatible: true })
        : null;

      const narrativeKey = expansion?.storageKey || NARRATIVE_STORAGE_KEY;
      const previousCampaign = localStorage.getItem(CAMPAIGN_STORAGE_KEY);
      const previousNarrative = localStorage.getItem(narrativeKey);
      try {
        const serializedCampaign = JSON.stringify(campaign);
        localStorage.setItem(CAMPAIGN_STORAGE_KEY, serializedCampaign);
        if (localStorage.getItem(CAMPAIGN_STORAGE_KEY) !== serializedCampaign) {
          throw new Error('Le stockage de campagne n’a pas confirmé l’écriture.');
        }
        if (cleanNarrative && expansion?.persistence?.saveState) {
          this.vnExpansionState = expansion.persistence.saveState(
            cleanNarrative,
            localStorage,
            { throwOnError: true }
          );
          if (!localStorage.getItem(narrativeKey)) {
            throw new Error('Le stockage narratif n’a pas confirmé l’écriture.');
          }
        }
      } catch (error) {
        if (previousCampaign == null) localStorage.removeItem(CAMPAIGN_STORAGE_KEY);
        else localStorage.setItem(CAMPAIGN_STORAGE_KEY, previousCampaign);
        if (previousNarrative == null) localStorage.removeItem(narrativeKey);
        else localStorage.setItem(narrativeKey, previousNarrative);
        throw error;
      }
      this.setSettingsStatus('Progression importée et validée. Rechargement du jeu…');
      setTimeout(() => window.location?.reload?.(), 450);
      return true;
    }).catch(error => {
      console.warn('Import de sauvegarde refusé :', error);
      this.setSettingsStatus(`Import refusé : ${error.message || 'fichier invalide'}.`, true);
      return false;
    });
  }

  refreshGamepadStatus(force = false, timestamp = Date.now()) {
    if (!force && timestamp - this.lastGamepadStatusPoll < 1000) return;
    this.lastGamepadStatusPoll = timestamp;
    const getGamepads = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function'
      ? navigator.getGamepads.bind(navigator)
      : null;
    const pads = getGamepads ? Array.from(getGamepads() || []).filter(Boolean) : [];
    const gamepad = pads.find(pad => pad.connected !== false) || null;
    this.connectedGamepadIndex = gamepad?.index ?? null;
    const status = document.getElementById('gamepad-status');
    if (status) {
      status.textContent = gamepad
        ? `Manette détectée : ${gamepad.id || `port ${gamepad.index + 1}`}.`
        : 'Aucune manette détectée. Connectez-en une puis appuyez sur un bouton.';
      status.dataset.connected = String(Boolean(gamepad));
    }
    return gamepad;
  }

  getConnectedGamepad() {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return null;
    const pads = Array.from(navigator.getGamepads() || []).filter(Boolean);
    if (this.connectedGamepadIndex !== null) {
      const preferred = pads.find(pad => pad.index === this.connectedGamepadIndex && pad.connected !== false);
      if (preferred) return preferred;
    }
    return pads.find(pad => pad.connected !== false) || null;
  }

  cycleSelectedBuildTower(direction) {
    const towers = Object.values(TOWER_TYPES);
    if (!towers.length) return null;
    const currentIndex = Math.max(0, towers.findIndex(tower => tower.id === this.selectedTowerToBuild?.id));
    const nextIndex = (currentIndex + Math.sign(direction || 1) + towers.length) % towers.length;
    this.selectedTowerToBuild = towers[nextIndex];
    this.renderBuildBar();
    this.announce(`${this.selectedTowerToBuild.name} sélectionnée par la manette.`);
    return this.selectedTowerToBuild;
  }

  updateGamepadControls(dt) {
    const gamepad = this.getConnectedGamepad();
    if (!gamepad) {
      this.gamepadButtonState = [];
      return false;
    }

    const pressed = index => {
      const button = gamepad.buttons?.[index];
      return Boolean(button && (button.pressed || Number(button.value) > 0.5));
    };
    const edge = index => pressed(index) && !this.gamepadButtonState[index];
    const rememberButtons = () => {
      this.gamepadButtonState = Array.from(
        { length: gamepad.buttons?.length || 0 },
        (_, index) => pressed(index)
      );
    };

    const adultGate = document.getElementById('adult-gate-modal');
    const topModal = this.getTopOpenModal();
    if (adultGate?.classList.contains('active')) {
      const choices = [...adultGate.querySelectorAll('button:not([disabled])')];
      if ((edge(12) || edge(13) || edge(14) || edge(15)) && choices.length > 0) {
        const currentIndex = Math.max(0, choices.indexOf(document.activeElement));
        const direction = edge(12) || edge(14) ? -1 : 1;
        choices[(currentIndex + direction + choices.length) % choices.length]?.focus();
      } else if (edge(0)) {
        const focused = choices.find(choice => choice === document.activeElement);
        (focused || document.getElementById('btn-enter-adult'))?.click();
      }
      rememberButtons();
      return true;
    }
    if (topModal) {
      if (topModal.id === 'body-route-vn-modal') {
        const context = this.getActiveBodyRouteContext();
        if (edge(1)) {
          this.pauseBodyRouteToArchives();
        } else if (context?.node.kind === 'choice' && (edge(12) || edge(13) || edge(14) || edge(15))) {
          const options = [...topModal.querySelectorAll('.body-route-vn-choice')];
          const currentIndex = Math.max(0, options.indexOf(document.activeElement));
          const direction = edge(12) || edge(14) ? -1 : 1;
          options[(currentIndex + direction + options.length) % options.length]?.focus();
        } else if (edge(0)) {
          if (context?.node.kind === 'choice') {
            const focusedChoice = document.activeElement?.closest?.('.body-route-vn-choice');
            (focusedChoice || topModal.querySelector('.body-route-vn-choice'))?.click();
          } else {
            this.advanceBodyRouteDialogue();
          }
        }
        rememberButtons();
        return true;
      }
      const controls = [...topModal.querySelectorAll('button:not([disabled]), select:not([disabled]), [href]')];
      if ((edge(12) || edge(13) || edge(14) || edge(15)) && controls.length > 0) {
        const currentIndex = Math.max(0, controls.indexOf(document.activeElement));
        const direction = edge(12) || edge(14) ? -1 : 1;
        controls[(currentIndex + direction + controls.length) % controls.length]?.focus();
      } else if (edge(0)) {
        const focused = controls.find(control => control === document.activeElement);
        (focused || controls[0])?.click?.();
      } else if (edge(1) && topModal.querySelector?.('.btn-close')) {
        this.closeModal(topModal);
      }
      rememberButtons();
      return true;
    }

    if (this.requiresPortraitOrientation) {
      rememberButtons();
      return true;
    }

    const axis = index => {
      const value = Number(gamepad.axes?.[index]) || 0;
      if (Math.abs(value) <= GAMEPAD_DEADZONE) return 0;
      return Math.sign(value) * ((Math.abs(value) - GAMEPAD_DEADZONE) / (1 - GAMEPAD_DEADZONE));
    };
    const dpadX = (pressed(15) ? 1 : 0) - (pressed(14) ? 1 : 0);
    const dpadY = (pressed(13) ? 1 : 0) - (pressed(12) ? 1 : 0);
    const cameraX = Math.max(-1, Math.min(1, axis(0) + dpadX));
    const cameraY = Math.max(-1, Math.min(1, axis(1) + dpadY));
    if (cameraX || cameraY) {
      this.panBattlefieldCameraBy(
        -cameraX * GAMEPAD_CAMERA_SPEED * dt * (this.canvasPixelRatio || 1),
        -cameraY * GAMEPAD_CAMERA_SPEED * dt * (this.canvasPixelRatio || 1)
      );
    }

    const cursorX = axis(2);
    const cursorY = axis(3);
    if (cursorX || cursorY) {
      const view = this.getBattlefieldView();
      const buildBounds = this.worldLayout?.buildBounds || {
        minX: 25,
        minY: 25,
        maxX: this.worldWidth - 25,
        maxY: this.worldHeight - 25
      };
      this.buildCursor.x = Math.max(
        buildBounds.minX,
        Math.min(buildBounds.maxX, this.buildCursor.x + ((cursorX * GAMEPAD_CURSOR_SPEED * dt * (this.canvasPixelRatio || 1)) / view.scale))
      );
      this.buildCursor.y = Math.max(
        buildBounds.minY,
        Math.min(buildBounds.maxY, this.buildCursor.y + ((cursorY * GAMEPAD_CURSOR_SPEED * dt * (this.canvasPixelRatio || 1)) / view.scale))
      );
      this.buildCursor.visible = true;
    }

    const leftTrigger = Number(gamepad.buttons?.[6]?.value) || 0;
    const rightTrigger = Number(gamepad.buttons?.[7]?.value) || 0;
    const zoomAxis = rightTrigger - leftTrigger;
    if (Math.abs(zoomAxis) > 0.05) {
      const view = this.getBattlefieldView();
      this.zoomBattlefieldCameraBy(
        Math.exp(zoomAxis * 1.5 * dt),
        view.screenCenterX,
        view.screenCenterY
      );
    }

    if (edge(4)) this.cycleSelectedBuildTower(-1);
    if (edge(5)) this.cycleSelectedBuildTower(1);
    if (edge(2)) this.triggerHeroAbility();
    if (edge(3)) this.triggerOverdrive();
    if (edge(1)) {
      if (!this.cancelHeroAbilityTargeting()) this.fitBattlefieldCamera();
    }
    if (edge(0)) {
      if (this.activeHeroTargeting) {
        this.executeHeroAbilityAt(this.buildCursor.x, this.buildCursor.y);
      } else {
        const defense = this.findPlacedDefenseAt(this.buildCursor.x, this.buildCursor.y);
        if (defense) this.openDefenseManagementModal(defense);
        else this.buildSelectedTowerAt(this.buildCursor.x, this.buildCursor.y);
      }
    }
    if (edge(9)) document.getElementById('btn-open-hq')?.click();

    rememberButtons();
    return true;
  }

  openSettingsModal() {
    this.syncSettingsControls();
    this.refreshGamepadStatus(true);
    this.setSettingsStatus('Paramètres chargés. Les changements sont sauvegardés localement.');
    this.openModal('settings-modal');
  }

  renderRunHistory() {
    const list = document.getElementById('run-history-list');
    if (!list) return;
    list.innerHTML = '';
    if (this.runHistory.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'Aucune sortie archivée. Votre prochaine campagne apparaîtra ici.';
      list.appendChild(empty);
      return;
    }
    this.runHistory.slice(0, 10).forEach(entry => {
      const item = document.createElement('li');
      const date = new Date(entry.date);
      const dateText = Number.isNaN(date.getTime())
        ? 'Date inconnue'
        : date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const layout = EXPANSION?.worldLayouts?.[entry.layoutId];
      const result = entry.victory
        ? 'Victoire'
        : `${entry.mode === 'infinitum' ? 'Palier' : 'Vague'} ${entry.wave}`;
      [dateText, layout?.name || entry.layoutId || 'Convergence', result, String(entry.score || 0)]
        .forEach(value => {
          const cell = document.createElement('span');
          cell.textContent = value;
          item.appendChild(cell);
        });
      item.dataset.result = entry.victory ? 'victory' : 'defeat';
      list.appendChild(item);
    });
  }

  openRunHistoryModal() {
    this.renderRunHistory();
    this.openModal('run-history-modal');
  }

  setupModalAccessibility() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      if (!modal.hasAttribute('role')) modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      if (!modal.hasAttribute('aria-labelledby') && !modal.hasAttribute('aria-label')) {
        const title = modal.querySelector('.modal-title, h1, h2');
        if (title) {
          if (!title.id) title.id = `${modal.id}-title`;
          modal.setAttribute('aria-labelledby', title.id);
        } else {
          modal.setAttribute('aria-label', 'Fenêtre du jeu');
        }
      }
    });
    document.querySelectorAll('.btn-close').forEach(button => {
      button.type = 'button';
      if (!button.hasAttribute('aria-label')) {
        button.setAttribute('aria-label', 'Fermer cette fenêtre');
      }
    });
    this.syncModalAccessibility();
  }

  getTopOpenModal() {
    const gate = document.getElementById('adult-gate-modal');
    if (gate?.classList.contains('active')) return gate;
    const stacked = this.modalFocusStack
      .map(entry => entry.modal)
      .filter(modal => modal?.classList.contains('active'));
    if (stacked.length) return stacked[stacked.length - 1];
    const active = [...document.querySelectorAll('.modal-overlay.active')];
    return active.length ? active[active.length - 1] : null;
  }

  syncModalAccessibility() {
    const topModal = this.getTopOpenModal();
    document.querySelectorAll('.modal-overlay').forEach(modal => {
      const isTop = modal === topModal;
      modal.setAttribute('aria-hidden', isTop ? 'false' : 'true');
      modal.inert = !isTop;
    });

    const app = document.getElementById('app-container');
    if (app) {
      [...app.children].forEach(child => {
        if (child.id === 'short-landscape-notice') {
          const gateIsTop = topModal?.id === 'adult-gate-modal';
          const exposeToAssistiveTech = this.requiresPortraitOrientation && !gateIsTop;
          child.inert = !exposeToAssistiveTech;
          child.setAttribute('aria-hidden', exposeToAssistiveTech ? 'false' : 'true');
          return;
        }
        if (
          child.classList?.contains('modal-overlay')
          || child.id === 'game-announcer'
        ) return;
        child.inert = Boolean(topModal);
      });
    }
  }

  getFocusableControls(modal) {
    if (!modal) return [];
    return [...modal.querySelectorAll('button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
      .filter(element => {
        if (element.hidden || element.getAttribute('aria-hidden') === 'true') return false;
        const blockedAncestor = element.closest?.('[hidden], [inert], [aria-hidden="true"]');
        if (blockedAncestor && blockedAncestor !== modal) return false;
        if (typeof element.getClientRects === 'function' && element.getClientRects().length === 0) return false;
        if (typeof window.getComputedStyle !== 'function') return true;
        const style = window.getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });
  }

  trapModalFocus(event, modal) {
    if (event.key !== 'Tab' || !modal) return false;
    const controls = this.getFocusableControls(modal);
    if (!controls.length) {
      modal.tabIndex = -1;
      modal.focus();
      event.preventDefault();
      return true;
    }
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      last.focus();
      event.preventDefault();
      return true;
    }
    if (!event.shiftKey && document.activeElement === last) {
      first.focus();
      event.preventDefault();
      return true;
    }
    if (!modal.contains(document.activeElement)) {
      first.focus();
      event.preventDefault();
      return true;
    }
    return false;
  }

  openModal(modalOrId) {
    const modal = typeof modalOrId === 'string' ? document.getElementById(modalOrId) : modalOrId;
    if (!modal) return;
    const adultGate = document.getElementById('adult-gate-modal');
    if (adultGate?.classList.contains('active') && modal !== adultGate) return;
    const wasOpen = modal.classList.contains('active');
    if (!wasOpen) {
      this.modalFocusStack.push({ modal, returnTo: document.activeElement });
    }
    this.lastFocusedElement = document.activeElement;
    modal.classList.add('active');
    this.syncModalAccessibility();
    this.isPaused = true;
    if (!wasOpen && modal.id !== 'adult-gate-modal') audio.playModalOpen?.();
    if (!wasOpen) {
      const firstControl = this.getFocusableControls(modal)[0];
      if (firstControl) requestAnimationFrame(() => firstControl.focus());
    }
  }

  closeModal(modalOrId, restoreFocus = true) {
    const modal = typeof modalOrId === 'string' ? document.getElementById(modalOrId) : modalOrId;
    if (!modal || modal.id === 'adult-gate-modal') return;
    const wasOpen = modal.classList.contains('active');
    const focusEntryIndex = this.modalFocusStack.map(entry => entry.modal).lastIndexOf(modal);
    const focusEntry = focusEntryIndex >= 0 ? this.modalFocusStack[focusEntryIndex] : null;
    if (focusEntryIndex >= 0) this.modalFocusStack.splice(focusEntryIndex, 1);
    if (modal.id === 'visual-novel-modal') this.restoreVnMusicMood();
    modal.classList.remove('active');
    if (wasOpen) audio.playModalClose?.();
    this.syncModalAccessibility();
    this.isPaused = Boolean(this.getTopOpenModal());
    const returnTo = focusEntry?.returnTo || this.lastFocusedElement;
    if (restoreFocus && returnTo && typeof returnTo.focus === 'function') {
      requestAnimationFrame(() => returnTo.focus());
    }
    if (modal.id === 'cinematic-modal') this.activeCinematic = null;
    if (!this.getTopOpenModal()) this.processCinematicQueue();
  }

  closeAllGameplayModals(excludedIds = []) {
    const excluded = new Set(['adult-gate-modal', ...excludedIds]);
    if (!excluded.has('visual-novel-modal')) this.restoreVnMusicMood();
    document.querySelectorAll('.modal-overlay.active').forEach(modal => {
      if (!excluded.has(modal.id)) modal.classList.remove('active');
    });
    this.modalFocusStack = this.modalFocusStack.filter(entry => excluded.has(entry.modal?.id));
    this.syncModalAccessibility();
    this.isPaused = Boolean(this.getTopOpenModal());
  }

  syncMusicButtonState() {
    const button = document.getElementById('btn-music-toggle');
    if (!button) return;
    button.setAttribute('aria-pressed', String(audio.isPlayingMusic));
    button.setAttribute('aria-label', audio.isPlayingMusic ? 'Couper la musique' : 'Activer la musique');
  }

  announce(message) {
    const announcer = document.getElementById('game-announcer');
    if (announcer) announcer.textContent = message;
  }

  showFeedback(message, color = '#00f0ff') {
    this.addFloatingText(message, this.citadel.x, this.citadel.y - 70, color);
    this.announce(message.replace(/[^\p{L}\p{N}\s.,'’!?+-]/gu, '').trim());
  }

  addCameraShake(amount) {
    if (this.prefersReducedMotion) return;
    this.cameraShake = Math.min(18, Math.max(this.cameraShake || 0, Number(amount) || 0));
  }

  showTacticalBanner(eyebrow, title, subtitle = '', tone = 'cyan', durationMs = 2600) {
    const banner = document.getElementById('tactical-banner');
    if (!banner) return;
    const eyebrowNode = document.getElementById('tactical-banner-eyebrow');
    const titleNode = document.getElementById('tactical-banner-title');
    const subNode = document.getElementById('tactical-banner-sub');
    if (eyebrowNode) eyebrowNode.textContent = eyebrow || 'LIAISON TACTIQUE HAVEN';
    if (titleNode) titleNode.textContent = title || '';
    if (subNode) subNode.textContent = subtitle || '';
    banner.dataset.tone = tone || 'cyan';
    banner.hidden = false;
    banner.classList.remove('is-visible');
    void banner.offsetWidth;
    banner.classList.add('is-visible');
    if (this.tacticalBannerTimeout) clearTimeout(this.tacticalBannerTimeout);
    this.tacticalBannerTimeout = setTimeout(() => {
      banner.classList.remove('is-visible');
      setTimeout(() => {
        if (!banner.classList.contains('is-visible')) banner.hidden = true;
      }, 300);
    }, Math.max(900, durationMs));
  }

  showCommanderComms(eventKey, customLine = '') {
    const panel = document.getElementById('comms-transmission');
    if (!panel) return;
    // Téléphone : toujours au-dessus des commandes de combat, une ou deux rangées.
    const controls = document.getElementById('tactical-controls')?.getBoundingClientRect?.();
    const phone = window.innerWidth <= 640 && window.innerHeight > window.innerWidth;
    if (panel.style) panel.style.bottom = phone && controls?.height ? `${Math.round(window.innerHeight - controls.top + 6)}px` : '';
    const hero = this.selectedHero || HERO_CLASSES.aria;
    const heroVoices = {
      aria: { deploy: 'Boucliers Aegis synchronisés. Aucune brèche ne passera.', overdrive: 'Formation serrée ! Puissance maximale sur Haven !', wave_clear: 'Périmètre intact. Consolidons nos lignes.' },
      kira: { deploy: 'Capteurs furtifs actifs. Je couvre les angles morts.', overdrive: 'Dans l’ombre, la lame frappe deux fois plus vite.', wave_clear: 'Cibles neutralisées sans bavure.' },
      rin: { deploy: 'Le feu sacré d’Haven est prêt à purifier les approches.', overdrive: 'Que tout brûle dans les flammes de la Citadelle !', wave_clear: 'Il ne reste que des cendres sur le bitume.' },
      selene: { deploy: 'Télémétrie lunaire calibrée. Prête pour l’appui orbital.', overdrive: 'Alignement stellaire complet. Feu orbital !', wave_clear: 'Secteur apaisé sous la lueur lunaire.' },
      vespera: { deploy: 'Mon ancien Trône est derrière moi. Haven est ma cité.', overdrive: 'Goûtez à la fureur d’une Souveraine ralliée !', wave_clear: 'Un spectacle digne de notre alliance.' },
      carmilla: { deploy: 'Le sang écarlate veille sur ces remparts ce soir.', overdrive: 'Dévorez leurs rangs jusqu’à la dernière étincelle !', wave_clear: 'La nuit nous appartient encore.' },
      nyx: { deploy: 'Circuits ouverts. Je pirate leurs vecteurs d’approche.', overdrive: 'Surcharge du réseau tactique !', wave_clear: 'Flux hostiles coupés.' },
      aurelia: { deploy: 'Chaudières à pression nominale. Les tourelles tiendront.', overdrive: 'Plein régime sur tous les pistons du Bastion !', wave_clear: 'Réparations automatiques en cours.' },
      maris: { deploy: 'Marée montante sur le secteur. Prête à briser l’assaut.', overdrive: 'Que le raz-de-marée abyssal les emporte !', wave_clear: 'Les eaux se retirent, Haven tient bon.' },
      zahra: { deploy: 'Les Mille-Ciels guident nos tirs depuis la haute tour.', overdrive: 'Tempête solaire sur tout le périmètre !', wave_clear: 'L’horizon est dégagé.' },
      mircalla: { deploy: 'Mes sentinelles de porcelaine sont à leurs postes. Aucun tir ne passera.', overdrive: 'Que toute la maison de poupée s’éveille !', wave_clear: 'Le théâtre est silencieux.' },
      isolde: { deploy: 'Ma voix porte jusqu’aux portes. Que l’ennemi écoute son requiem.', overdrive: 'Que le dernier chœur les brise !', wave_clear: 'Le silence revient. Je garde la note pour nos morts.' },
      hana: { deploy: 'Lame Kurogane prête. J’attends l’ouverture.', overdrive: 'Frappe éclair sans retenue !', wave_clear: 'Travail propre.' },
      freyja: { deploy: 'Givre du Nord déployé sur les chaussées.', overdrive: 'Blizzard absolu sur Haven !', wave_clear: 'Le froid retombe sur le secteur.' },
      vega: { deploy: 'Balises solaires actives. Aucune ombre ne m’échappe.', overdrive: 'Supernova tactique déclenchée !', wave_clear: 'Visibilité totale rétablie.' },
      amara: { deploy: 'Racines bio-mécaniques ancrées dans le sol d’Haven.', overdrive: 'Floraison toxique sur les hordes !', wave_clear: 'Le jardin du Bastion respire.' }
    };
    const linesByEvent = {
      deploy: heroVoices[hero.id]?.deploy || 'Systèmes de Haven synchronisés. Périmètre prêt pour vos ordres, Commandant.',
      wave_start: 'Contacts multiples sur les approches. Verrouillage des tourelles actif !',
      wave_clear: heroVoices[hero.id]?.wave_clear || 'Secteur dégagé. Profitons de cette accalmie pour consolider nos lignes.',
      boss: 'Signature Souveraine détectée ! Concentrez la puissance de feu sur la menace.',
      low_hp: 'Boucliers de la Citadelle critiques ! Renforcez le périmètre central !',
      overdrive: heroVoices[hero.id]?.overdrive || 'Limiteurs désactivés. Toute la puissance d’Haven sur l’ennemi !'
    };
    const toneByEvent = {
      boss: 'danger',
      low_hp: 'danger',
      overdrive: 'amber',
      wave_clear: 'cyan',
      wave_start: 'cyan',
      deploy: 'cyan'
    };
    const avatar = document.getElementById('comms-avatar-img');
    const callsign = document.getElementById('comms-callsign');
    const lineNode = document.getElementById('comms-line-txt');
    if (avatar) {
      const src = hero.activeSkin === 'alt' && hero.altAvatar ? hero.altAvatar : hero.avatar;
      if (src) avatar.src = src;
    }
    // Story lines belong to one campaign: other modes and the endless tail stay generic.
    const tellsStory = !customLine && eventKey === 'wave_start'
      && !this.isTowerMode && !this.dailyChallenge && !this.endlessMode && !this.activeBossHuntId;
    const dispatchLine = (tellsStory && CAMPAIGN_STORY_DISPATCHES[this.activeCampaignId || 'four_gates']?.[this.wave]) || '';
    if (callsign) callsign.textContent = `${String(hero.name || 'VALKYRIE').toUpperCase()} // CANAL HAVEN`;
    if (lineNode) lineNode.textContent = customLine || dispatchLine || linesByEvent[eventKey] || linesByEvent.deploy;
    panel.dataset.tone = toneByEvent[eventKey] || 'cyan';
    panel.hidden = false;
    panel.classList.remove('is-visible');
    void panel.offsetWidth;
    panel.classList.add('is-visible');
    audio.playCommsBeep?.();
    if (this.commsTimeout) clearTimeout(this.commsTimeout);
    this.commsTimeout = setTimeout(() => {
      panel.classList.remove('is-visible');
      setTimeout(() => {
        if (!panel.classList.contains('is-visible')) panel.hidden = true;
      }, 280);
    }, 4200);
  }

  formatRunTime(seconds = this.runElapsedSeconds) {
    const totalSeconds = Math.max(0, Math.floor(Number(seconds) || 0));
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
  }

  getHeroKit(heroId = this.selectedHero?.id) {
    return CHARACTER_EXPANSION?.heroKits?.[heroId]
      || EXPANSION?.heroKits?.[heroId]
      || null;
  }

  getBossDefinition(type) {
    return CHARACTER_EXPANSION?.bossDefinitions?.[type]
      || CHARACTER_EXPANSION?.bosses?.[type]
      || null;
  }

  isEnemyFlying(enemy) {
    if (!enemy) return false;
    if (enemy.type === 'flying' || EXPANSION?.enemyDefinitions?.[enemy.type]?.baseType === 'flying') return true;
    if (!enemy.isBoss && enemy.traits?.includes('flying')) return true;
    const definition = this.getBossDefinition(enemy.bossDefinitionId || enemy.type);
    return definition?.traits?.includes('flying') === true;
  }

  getCampaignDefinition(campaignId = this.activeCampaignId) {
    return CHARACTER_EXPANSION?.campaigns?.[campaignId] || null;
  }

  getCampaignFinalWave() {
    return Number(this.getCampaignDefinition()?.finalWave) || CAMPAIGN_FINAL_WAVE;
  }

  getCampaignDisplayName() {
    return this.getCampaignDefinition()?.name || 'La Guerre des Quatre Portes';
  }

  openMissionBriefing() {
    const modal = document.getElementById('mission-briefing-modal');
    if (!modal) return;
    const checkpoint = this.isValidRunCheckpoint(this.savedRunCheckpoint) ? this.savedRunCheckpoint : null;
    const checkpointCard = document.getElementById('checkpoint-card');
    const continueButton = document.getElementById('btn-continue-run');
    const difficultySelect = document.getElementById('difficulty-select');
    const campaignSelect = document.getElementById('campaign-select');
    const layoutSelect = document.getElementById('layout-select');
    const saveWarning = document.getElementById('save-warning');
    const saveWarningMessage = document.getElementById('save-warning-message');
    const backupButton = document.getElementById('btn-backup-save');
    const selectedDifficulty = checkpoint?.difficulty || this.difficulty || 'standard';
    if (difficultySelect) difficultySelect.value = selectedDifficulty;
    if (campaignSelect) campaignSelect.value = checkpoint?.activeCampaignId
      || this.activeCampaignId
      || 'four_gates';
    if (layoutSelect) layoutSelect.value = this.rotationEnabled
      ? 'rotation'
      : (checkpoint?.selectedLayoutId || this.selectedLayoutId);
    const hasProtectedRawData = Boolean(this.futureCampaignSaveRaw || this.futureNarrativeSaveRaw);
    if (saveWarning) saveWarning.hidden = !(this.saveLoadError || this.narrativeSaveLoadError);
    if (backupButton) backupButton.hidden = !hasProtectedRawData;
    if (saveWarningMessage) {
      if (hasProtectedRawData) {
        const protectedAreas = [
          this.futureCampaignSaveRaw ? `campagne v${this.futureCampaignSaveVersion || 'inconnue'}` : null,
          this.futureNarrativeSaveRaw ? 'progression narrative incompatible' : null
        ].filter(Boolean).join(' et ');
        saveWarningMessage.textContent = `${protectedAreas} conservée sans modification. Exportez la copie de secours avant toute réinitialisation.`;
      } else {
        saveWarningMessage.textContent = 'La sauvegarde locale est partiellement invalide ou indisponible. Vous pouvez continuer sans point de contrôle ou la réinitialiser explicitement.';
      }
    }
    this.updateDifficultyDescription(selectedDifficulty);
    this.updateCampaignDescription(campaignSelect?.value || this.activeCampaignId);
    this.updateLayoutDescription(layoutSelect?.value || this.selectedLayoutId);

    if (checkpointCard) checkpointCard.hidden = !checkpoint;
    if (continueButton) continueButton.hidden = !checkpoint;
    if (checkpoint) {
      const summary = document.getElementById('checkpoint-summary');
      if (summary) {
        summary.textContent = `Vague ${checkpoint.nextWave} · Citadelle ${Math.ceil(checkpoint.citadelHp)} PV · ${this.formatRunTime(checkpoint.runElapsedSeconds)}`;
      }
    }
    this.resumeWasOffered = Boolean(checkpoint);
    this.openModal(modal);
  }

  updateDifficultyDescription(difficultyId) {
    const difficulty = DIFFICULTY_DATA[difficultyId] || DIFFICULTY_DATA.standard;
    const description = document.getElementById('difficulty-description');
    if (description) description.textContent = difficulty.desc;
  }

  updateCampaignDescription(campaignId) {
    const campaign = this.getCampaignDefinition(campaignId);
    const description = document.getElementById('campaign-description');
    const objective = document.getElementById('campaign-objective');
    if (description) {
      description.textContent = campaign?.description
        || 'La campagne historique mène au Léviathan en quinze vagues.';
    }
    if (objective) {
      objective.textContent = campaign
        ? `Vague ${campaign.finalWave} · ${campaign.finalBossName || 'Dixième Trône'}`
        : 'Vague 15 · Titan Léviathan';
    }
  }

  updateLayoutDescription(layoutId) {
    const layout = this.getWorldLayout(layoutId);
    const description = document.getElementById('layout-description');
    if (description) description.textContent = layout.description || layout.tacticalNote || '';
    const missionMap = document.getElementById('mission-map-txt');
    if (missionMap) missionMap.textContent = layout.name || layout.id || 'La Convergence';
  }

  beginNewCampaign() {
    const difficultyId = document.getElementById('difficulty-select')?.value || 'standard';
    const campaignId = document.getElementById('campaign-select')?.value || 'four_gates';
    const layoutId = document.getElementById('layout-select')?.value || this.selectedLayoutId;
    const rotation = layoutId === 'rotation' ? Object.keys(EXPANSION?.worldLayouts || {}) : [];
    this.selectedLayoutId = EXPANSION?.worldLayouts?.[layoutId] ? layoutId : 'convergence';
    this.closeModal('mission-briefing-modal', false);
    this.startNewGame({
      difficulty: difficultyId,
      campaignId,
      layoutId: this.selectedLayoutId,
      rotation
    });
    this.focusBattlefield();
    this.heroAnimationState = 'intro';
    this.heroAnimationTimer = 1.6;
    const layoutName = this.getWorldLayout(this.selectedLayoutId)?.name || 'Convergence';
    this.showTacticalBanner(
      'INSERTION TACTIQUE // HAVEN',
      layoutName.toUpperCase(),
      `${this.getCampaignDisplayName()} · Phase de déploiement`,
      'cyan',
      3000
    );
    this.showCommanderComms('deploy');
    this.announce(
      `Nouvelle campagne ${this.getCampaignDisplayName()} en difficulté ${DIFFICULTY_DATA[this.difficulty].name}. `
      + `Objectif : tenir ${this.getCampaignFinalWave()} vagues.`
    );
  }

  continueSavedCampaign() {
    if (!this.restoreRunCheckpoint()) {
      this.clearRunCheckpoint();
      this.saveProgress();
      this.updateDifficultyDescription(document.getElementById('difficulty-select')?.value || 'standard');
      this.announce('Le point de contrôle est invalide. Lancez une nouvelle campagne.');
      return;
    }
    this.closeModal('mission-briefing-modal', false);
    this.focusBattlefield();
  }

  focusBattlefield() {
    requestAnimationFrame(() => this.canvas?.focus({ preventScroll: true }));
  }

  returnToMissionBriefing() {
    document.querySelectorAll('.modal-overlay.active').forEach(modal => {
      if (modal.id !== 'adult-gate-modal' && modal.id !== 'mission-briefing-modal') {
        modal.classList.remove('active');
      }
    });
    this.modalFocusStack = [];
    this.syncModalAccessibility();
    this.isPaused = true;
    this.openMissionBriefing();
  }

  focusSelectedBuildCard() {
    const bar = document.getElementById('hud-build-bar');
    const selectedCard = bar?.querySelector('.build-tower-card[aria-pressed="true"]')
      || bar?.querySelector('.build-tower-card');
    if (!selectedCard) return false;

    bar.querySelectorAll('.build-tower-card').forEach(card => {
      card.tabIndex = card === selectedCard ? 0 : -1;
    });
    selectedCard.focus({ preventScroll: true });
    selectedCard.scrollIntoView?.({ block: 'nearest', inline: 'center' });
    const tower = TOWER_TYPES[selectedCard.dataset.towerId];
    this.announce(`Barre des défenses. ${tower?.name || 'Défense'} sélectionnée. Utilisez les flèches pour parcourir, puis Échap pour retourner au champ de bataille.`);
    return true;
  }

  enterAdultExperience() {
    const gate = document.getElementById('adult-gate-modal');
    if (!gate) return;
    gate.classList.remove('active');
    this.hasEnteredAdultExperience = true;
    if (!this.playableExperienceInitialized) {
      this.startNewGame({ preserveCheckpoint: true, silent: true });
      this.renderBuildBar();
      this.playableExperienceInitialized = true;
    }
    // Le préchauffage post-consentement reste volontairement ciblé, mais il
    // doit toujours inclure le terrain et la cité même si les starters ont
    // déjà demandé leurs propres atlas pendant l'initialisation de la partie.
    this.preloadBattleSprites();
    if (this.preferredMusicEnabled && !audio.isPlayingMusic) audio.startMusic();
    this.syncMusicButtonState();
    this.syncModalAccessibility();
    this.isPaused = true;
    this.announce('Accès adulte confirmé. Consultez le briefing avant de lancer la campagne.');
    this.openMissionBriefing();
  }

  declineAdultExperience() {
    const gate = document.getElementById('adult-gate-modal');
    if (!gate) return;
    gate.classList.add('declined');
    gate.querySelector('#adult-gate-title').textContent = 'ACCÈS AU JEU DÉSACTIVÉ';
    gate.querySelector('#adult-gate-description').textContent = 'Vous avez choisi de ne pas accéder à cette expérience réservée aux adultes. Vous pouvez fermer cet onglet en toute sécurité.';
    this.isPaused = true;
    this.announce('Accès au jeu désactivé.');
    gate.tabIndex = -1;
    gate.focus();
  }

  bindEvents() {
    if (this.canvas) {
      this.canvas.tabIndex = 0;
      this.canvas.setAttribute('role', 'application');
      this.canvas.setAttribute('aria-label', 'Champ de bataille. Faites glisser ou utilisez Z Q S D (ou W A S D selon le clavier choisi) pour déplacer la caméra. Utilisez la molette, un pincement, plus ou moins pour zoomer, et zéro pour tout cadrer. Un clic ou toucher bref construit ou gère une défense. Les flèches déplacent le curseur de construction.');
      this.canvas.setAttribute('aria-keyshortcuts', 'B W A S D + - 0');
      this.cameraPointers = new Map();
      this.cameraGesture = null;
      this.suppressNextBattlefieldClick = false;
      this.cameraClickSuppressionTimer = null;
      this.cameraZoomAnnouncementTimer = null;
      const toCanvasPoint = (clientX, clientY) => {
        const rect = this.canvas.getBoundingClientRect();
        return {
          x: (clientX - rect.left) * (this.canvas.width / Math.max(1, rect.width)),
          y: (clientY - rect.top) * (this.canvas.height / Math.max(1, rect.height))
        };
      };
      const beginSinglePointerPan = (pointerId, point, alreadyMoved = false) => {
        this.cameraGesture = {
          type: 'pan',
          pointerId,
          startX: point.x,
          startY: point.y,
          lastX: point.x,
          lastY: point.y,
          moved: alreadyMoved
        };
      };
      const updatePointerGesture = (e) => {
        if (!this.cameraPointers.has(e.pointerId)) return;
        const point = toCanvasPoint(e.clientX, e.clientY);
        this.cameraPointers.set(e.pointerId, point);
        const activePointers = [...this.cameraPointers.entries()];

        if (activePointers.length >= 2) {
          const [[, first], [, second]] = activePointers;
          const midpoint = {
            x: (first.x + second.x) / 2,
            y: (first.y + second.y) / 2
          };
          const distance = Math.max(1, Math.hypot(second.x - first.x, second.y - first.y));
          if (this.cameraGesture?.type !== 'pinch') {
            this.cameraGesture = {
              type: 'pinch',
              lastMidpoint: midpoint,
              lastDistance: distance,
              moved: true
            };
          } else {
            const factor = distance / Math.max(1, this.cameraGesture.lastDistance);
            // Preserve the world point under the previous midpoint, then move
            // it to the new midpoint. Anchoring on the new midpoint before
            // panning would make a translating pinch drift across the map.
            this.zoomBattlefieldCameraBy(
              factor,
              this.cameraGesture.lastMidpoint.x,
              this.cameraGesture.lastMidpoint.y
            );
            this.panBattlefieldCameraBy(
              midpoint.x - this.cameraGesture.lastMidpoint.x,
              midpoint.y - this.cameraGesture.lastMidpoint.y
            );
            this.cameraGesture.lastMidpoint = midpoint;
            this.cameraGesture.lastDistance = distance;
          }
          this.canvas.classList.add('is-panning');
          this.canvas.dataset.cameraDragging = 'true';
          e.preventDefault();
          return;
        }

        const gesture = this.cameraGesture;
        if (gesture?.type !== 'pan' || gesture.pointerId !== e.pointerId) return;
        const crossedDragThreshold = Math.hypot(
          point.x - gesture.startX,
          point.y - gesture.startY
        ) >= 6;
        if (!gesture.moved && crossedDragThreshold) {
          gesture.moved = true;
          this.panBattlefieldCameraBy(
            point.x - gesture.startX,
            point.y - gesture.startY
          );
        } else if (gesture.moved) {
          this.panBattlefieldCameraBy(
            point.x - gesture.lastX,
            point.y - gesture.lastY
          );
        }
        gesture.lastX = point.x;
        gesture.lastY = point.y;
        if (gesture.moved) {
          this.canvas.classList.add('is-panning');
          this.canvas.dataset.cameraDragging = 'true';
          e.preventDefault();
        }
      };
      const finishPointerGesture = (e, suppressClickAfterMovement = true) => {
        if (!this.cameraPointers.has(e.pointerId)) return;
        const gestureWasPinch = this.cameraGesture?.type === 'pinch';
        const gestureWasMoved = this.cameraGesture?.moved === true
          || gestureWasPinch;
        this.cameraPointers.delete(e.pointerId);
        if (this.canvas.hasPointerCapture?.(e.pointerId)) {
          this.canvas.releasePointerCapture(e.pointerId);
        }
        const remaining = [...this.cameraPointers.entries()];
        if (remaining.length === 1) {
          const [pointerId, point] = remaining[0];
          beginSinglePointerPan(pointerId, point, gestureWasMoved);
        } else if (remaining.length === 0) {
          this.cameraGesture = null;
          this.canvas.classList.remove('is-panning');
          delete this.canvas.dataset.cameraDragging;
        }
        // pointercancel never synthesizes a click. Arming suppression here
        // would incorrectly discard the player's next deliberate placement.
        if (gestureWasMoved && suppressClickAfterMovement) {
          this.suppressNextBattlefieldClick = true;
          clearTimeout(this.cameraClickSuppressionTimer);
          // Compatibility clicks follow pointerup immediately. Clear the guard
          // soon afterwards so a browser that emits no synthetic click cannot
          // make the next deliberate tap disappear.
          this.cameraClickSuppressionTimer = setTimeout(() => {
            this.suppressNextBattlefieldClick = false;
          }, 120);
        }
        if (gestureWasPinch) this.announceBattlefieldCameraZoom();
      };

      this.canvas.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        const point = toCanvasPoint(e.clientX, e.clientY);
        this.cameraPointers.set(e.pointerId, point);
        this.canvas.setPointerCapture?.(e.pointerId);
        if (this.cameraPointers.size === 1) {
          beginSinglePointerPan(e.pointerId, point);
        } else {
          // The first move initializes the pinch from the two live pointers.
          this.cameraGesture = null;
        }
      });
      this.canvas.addEventListener('pointermove', updatePointerGesture);
      this.canvas.addEventListener('pointerup', finishPointerGesture);
      this.canvas.addEventListener('pointercancel', e => finishPointerGesture(e, false));
      this.canvas.addEventListener('wheel', (e) => {
        const point = toCanvasPoint(e.clientX, e.clientY);
        const factor = Math.max(0.75, Math.min(1.25, Math.exp(-e.deltaY * 0.0015)));
        this.zoomBattlefieldCameraBy(factor, point.x, point.y);
        clearTimeout(this.cameraZoomAnnouncementTimer);
        this.cameraZoomAnnouncementTimer = setTimeout(
          () => this.announceBattlefieldCameraZoom(),
          250
        );
        e.preventDefault();
      }, { passive: false });
      this.canvas.addEventListener('click', (e) => {
        if (this.suppressNextBattlefieldClick) {
          this.suppressNextBattlefieldClick = false;
          return;
        }
        if (this.isGameplayInputBlocked()) return;
        const { x: screenX, y: screenY } = toCanvasPoint(e.clientX, e.clientY);
        const { x, y } = this.screenToBattlefieldPoint(screenX, screenY);
        this.buildCursor.x = x;
        this.buildCursor.y = y;
        if (this.activeHeroTargeting) {
          this.executeHeroAbilityAt(x, y);
          this.canvas.focus({ preventScroll: true });
          return;
        }
        const existingDefense = this.findPlacedDefenseAt(x, y);
        if (existingDefense) {
          this.canvas.focus({ preventScroll: true });
          this.openDefenseManagementModal(existingDefense);
          return;
        }
        this.buildSelectedTowerAt(x, y);
      });
      this.canvas.addEventListener('focus', () => { this.buildCursor.visible = true; });
      this.canvas.addEventListener('blur', () => { this.buildCursor.visible = false; });
    }

    const zoomCameraAtSafeCenter = factor => {
      const view = this.getBattlefieldView();
      this.zoomBattlefieldCameraBy(factor, view.screenCenterX, view.screenCenterY);
    };
    document.getElementById('btn-camera-zoom-out')?.addEventListener('click', () => {
      zoomCameraAtSafeCenter(1 / 1.2);
      this.announceBattlefieldCameraZoom();
    });
    document.getElementById('btn-camera-fit')?.addEventListener('click', () => {
      this.fitBattlefieldCamera();
      this.announceBattlefieldCameraZoom();
    });
    document.getElementById('btn-camera-zoom-in')?.addEventListener('click', () => {
      zoomCameraAtSafeCenter(1.2);
      this.announceBattlefieldCameraZoom();
    });
    this.updateBattlefieldCameraControls();

    document.getElementById('btn-enter-adult')?.addEventListener('click', () => this.enterAdultExperience());
    document.getElementById('btn-decline-adult')?.addEventListener('click', () => this.declineAdultExperience());
    document.getElementById('difficulty-select')?.addEventListener('change', event => {
      this.updateDifficultyDescription(event.target.value);
    });
    document.getElementById('campaign-select')?.addEventListener('change', event => {
      this.updateCampaignDescription(event.target.value);
    });
    document.getElementById('layout-select')?.addEventListener('change', event => {
      if (event.target.value === 'rotation') {
        this.setMapRotation(Object.keys(EXPANSION?.worldLayouts || {}));
        this.updateLayoutDescription(this.selectedLayoutId);
        return;
      }
      if (!EXPANSION?.worldLayouts?.[event.target.value]) return;
      this.setMapRotation([]);
      this.selectedLayoutId = event.target.value;
      if (this.getWorldLayout(this.selectedLayoutId).clearBiomeOnSelect === true) {
        this.activeDlcBiomeId = null;
        this.saveProgress();
      }
      this.updateLayoutDescription(this.selectedLayoutId);
    });
    document.getElementById('btn-start-campaign')?.addEventListener('click', () => this.beginNewCampaign());
    document.getElementById('btn-daily-challenge')?.addEventListener('click', () => {
      const challenge = this.startDailyChallenge(new Date());
      const dateText = document.getElementById('daily-challenge-date');
      const layoutText = document.getElementById('daily-challenge-layout');
      const mutatorText = document.getElementById('daily-challenge-mutators');
      if (dateText) dateText.textContent = challenge.date;
      if (layoutText) layoutText.textContent = this.getWorldLayout(challenge.layoutId).name || challenge.layoutId;
      if (mutatorText) {
        mutatorText.textContent = this.activeRunMutators.map(mutator => mutator.name).join(' · ') || 'Aucun mutateur';
      }
      this.closeModal('mission-briefing-modal', false);
      this.closeModal('hq-menu-modal', false);
      this.focusBattlefield();
    });
    document.getElementById('btn-continue-run')?.addEventListener('click', () => this.continueSavedCampaign());
    document.getElementById('btn-backup-save')?.addEventListener('click', () => this.exportPortableSave());
    document.getElementById('btn-reset-save')?.addEventListener('click', () => {
      if (!window.confirm?.('Effacer toute la progression de campagne et toutes les routes narratives ? Cette action est définitive.')) return;
      localStorage.removeItem(CAMPAIGN_STORAGE_KEY);
      localStorage.removeItem(NARRATIVE_STORAGE_KEY);
      window.location.reload();
    });
    document.getElementById('btn-new-campaign')?.addEventListener('click', () => {
      this.dailyRetryAvailable = false;
      this.closeModal('victory-modal', false);
      this.openMissionBriefing();
    });
    document.getElementById('btn-continue-endless')?.addEventListener('click', () => this.continueEndlessMode());
    document.getElementById('btn-close-tower-complete')?.addEventListener('click', () => {
      this.closeModal('tower-complete-modal', false);
      this.focusBattlefield();
    });
    document.getElementById('btn-gameover-hq')?.addEventListener('click', () => {
      this.returnToMissionBriefing();
    });
    document.getElementById('btn-reload-game')?.addEventListener('click', () => window.location.reload());
    document.getElementById('btn-dismiss-error')?.addEventListener('click', () => {
      this.returnToMissionBriefing();
    });

    const btnSkill = document.getElementById('btn-hero-skill');
    if (btnSkill) btnSkill.addEventListener('click', () => this.triggerHeroAbility());

    document.getElementById('btn-vn-continue')?.addEventListener('click', () => this.advanceVnDialogue());
    document.getElementById('btn-vn-chapters')?.addEventListener('click', () => this.pauseVnToChapterBrowser());
    document.getElementById('btn-vn-revoke')?.addEventListener('click', () => this.revokeActiveVnConsent());
    this.initializeSettingsControls();

    const btnOverdrive = document.getElementById('btn-overdrive');
    if (btnOverdrive) btnOverdrive.addEventListener('click', () => this.triggerOverdrive());

    window.addEventListener('keydown', (e) => {
      const activeModal = this.getTopOpenModal();
      if (activeModal && this.trapModalFocus(e, activeModal)) return;
      if (e.key === 'Escape' && this.activeHeroTargeting && !activeModal) {
        e.preventDefault();
        this.cancelHeroAbilityTargeting();
        return;
      }
      if (e.key === 'Escape' && activeModal?.id !== 'adult-gate-modal' && activeModal?.querySelector('.btn-close')) {
        e.preventDefault();
        if (activeModal.id === 'body-route-vn-modal') this.pauseBodyRouteToArchives();
        else this.closeModal(activeModal);
        return;
      }

      if (document.getElementById('adult-gate-modal')?.classList.contains('active')) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (!activeModal && (e.key === 'b' || e.key === 'B')) {
        if (this.focusSelectedBuildCard()) e.preventDefault();
        return;
      }
      if (!activeModal && (e.key === '+' || e.key === '=')) {
        e.preventDefault();
        zoomCameraAtSafeCenter(1.2);
        this.announceBattlefieldCameraZoom();
        return;
      }
      if (!activeModal && (e.key === '-' || e.key === '_')) {
        e.preventDefault();
        zoomCameraAtSafeCenter(1 / 1.2);
        this.announceBattlefieldCameraZoom();
        return;
      }
      if (!activeModal && e.key === '0') {
        e.preventDefault();
        this.fitBattlefieldCamera();
        this.announceBattlefieldCameraZoom();
        return;
      }
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        this.triggerOverdrive();
        return;
      }
      // E, not Q: the default ZQSD layout already pans the camera with Q.
      if (!activeModal && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === 'e' || e.key === 'E')) {
        e.preventDefault();
        if (this.activeHeroTargeting) this.cancelHeroAbilityTargeting();
        else {
          this.triggerHeroAbility();
          if (this.activeHeroTargeting) this.canvas?.focus?.({ preventScroll: true });
        }
        return;
      }

      if (!activeModal && document.activeElement === this.canvas) {
        if (e.key === 'u' || e.key === 'U') {
          const defense = this.findPlacedDefenseAt(this.buildCursor.x, this.buildCursor.y);
          if (defense) {
            e.preventDefault();
            this.selectedPlacedDefense = defense;
            this.handleDefenseUpgrade();
          }
          return;
        }
        if (e.key === 'x' || e.key === 'X') {
          const defense = this.findPlacedDefenseAt(this.buildCursor.x, this.buildCursor.y);
          if (defense) {
            e.preventDefault();
            this.selectedPlacedDefense = defense;
            this.handleDefenseSale();
          }
          return;
        }
      }

      if (document.activeElement === this.canvas) {
        const view = this.getBattlefieldView();
        const cameraStep = (e.shiftKey ? 140 : 70) * (this.canvasPixelRatio || 1);
        const cameraKey = e.key.toLowerCase();
        if (cameraKey === 'a') this.panBattlefieldCameraBy(cameraStep, 0);
        else if (cameraKey === 'd') this.panBattlefieldCameraBy(-cameraStep, 0);
        else if (cameraKey === 'w') this.panBattlefieldCameraBy(0, cameraStep);
        else if (cameraKey === 's') this.panBattlefieldCameraBy(0, -cameraStep);
        else {
          // Keep keyboard travel constant in screen pixels despite the long-range
          // tactical zoom used for the five-times-deeper approaches.
          const step = ((e.shiftKey ? 50 : 20) * (this.canvasPixelRatio || 1)) / Math.max(0.01, view.scale);
          if (e.key === 'ArrowLeft') this.buildCursor.x -= step;
          else if (e.key === 'ArrowRight') this.buildCursor.x += step;
          else if (e.key === 'ArrowUp') this.buildCursor.y -= step;
          else if (e.key === 'ArrowDown') this.buildCursor.y += step;
          else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (this.activeHeroTargeting) {
              this.executeHeroAbilityAt(this.buildCursor.x, this.buildCursor.y);
              return;
            }
            const existingDefense = this.findPlacedDefenseAt(this.buildCursor.x, this.buildCursor.y);
            if (existingDefense) {
              this.openDefenseManagementModal(existingDefense);
              return;
            }
            this.buildSelectedTowerAt(this.buildCursor.x, this.buildCursor.y);
            return;
          } else return;
          this.buildCursor.x = Math.max(25, Math.min(this.worldWidth - 25, this.buildCursor.x));
          this.buildCursor.y = Math.max(25, Math.min(this.worldHeight - 25, this.buildCursor.y));
        }
        e.preventDefault();
      }
    });

    const radioSel = document.getElementById('radio-station-select');
    if (radioSel) {
      radioSel.setAttribute('aria-label', 'Station de radio');
      if ([...radioSel.options].some(option => option.value === this.preferredRadioStation)) {
        radioSel.value = this.preferredRadioStation;
        audio.setStation(this.preferredRadioStation);
      }
      radioSel.addEventListener('change', (e) => {
        audio.setStation(e.target.value);
        if (audio.isPlayingMusic) {
          audio.stopMusic();
          audio.startMusic();
        }
        this.saveProgress();
      });
    }

    // HQ Central Hub Opener Button in HUD
    const btnOpenHQ = document.getElementById('btn-open-hq');
    if (btnOpenHQ) {
      btnOpenHQ.addEventListener('click', () => {
        this.openModal('hq-menu-modal');
      });
    }

    document.addEventListener('click', event => {
      const target = event.target?.closest?.('.hq-card, .build-tower-card, .tactical-control-btn, .camera-control-btn, .btn-icon');
      if (target && !target.disabled) audio.playUiClick?.();
    });

    // Sub-modal triggers from HQ Hub Menu
    document.querySelectorAll('.hq-card').forEach(card => {
      card.addEventListener('click', () => {
        const targetId = card.id;
        if (targetId === 'btn-harem-toggle') this.openHaremModal();
        else if (targetId === 'btn-roster-toggle') this.openRosterModal();
        else if (targetId === 'btn-antagonist-codex-toggle') this.openAntagonistCodex();
        else if (targetId === 'btn-wardrobe-toggle') this.openWardrobeModal();
        else if (targetId === 'btn-biolab-toggle') this.openBiolabModal();
        else if (targetId === 'btn-mercs-toggle') this.openMercenaryModal();
        else if (targetId === 'btn-tower-toggle') this.openTowerInfinitumModal();
        else if (targetId === 'btn-studio-toggle') this.openPhotoStudioModal();
        else if (targetId === 'btn-slot-toggle') this.openSlotMachineModal();
        else if (targetId === 'btn-shop-toggle') this.openShopModal();
        else if (targetId === 'btn-gallery-toggle') this.openGalleryModal();
        else if (targetId === 'btn-adult-scenes-toggle') this.openAdultScenesModal();
        else if (targetId === 'btn-achieve-toggle') this.openAchievementsModal();
        else if (targetId === 'btn-run-history-toggle') this.openRunHistoryModal();
        else if (targetId === 'btn-settings-toggle') this.openSettingsModal();
        else if (targetId === 'btn-dlc-hub-toggle') this.openDlcHubModal();
      });
    });

    document.getElementById('btn-resume-combat')?.addEventListener('click', () => this.closeModal('hq-menu-modal'));
    document.getElementById('btn-cinematic-continue')?.addEventListener('click', () => {
      this.closeModal('cinematic-modal');
    });
    document.getElementById('adult-scenes-filter-select')?.addEventListener('change', event => {
      this.activeAdultSceneFilter = event.target.value;
      this.renderAdultScenes(this.activeAdultSceneFilter);
    });
    document.getElementById('body-route-participant-select')?.addEventListener('change', event => {
      this.activeBodyRouteParticipantFilter = event.target.value;
      this.renderAdultScenes(this.activeAdultSceneFilter);
      this.announce(document.getElementById('body-route-progress-summary')?.textContent || 'Filtre des archives mis à jour.');
    });

    document.querySelectorAll('[data-studio-color]').forEach(button => {
      button.setAttribute('aria-pressed', 'false');
      button.addEventListener('click', () => {
        const color = button.dataset.studioColor;
        document.getElementById('studio-preview-img').style.filter = `drop-shadow(0 0 18px ${color})`;
        document.querySelectorAll('[data-studio-color]').forEach(filterButton => filterButton.setAttribute('aria-pressed', String(filterButton === button)));
      });
    });
    document.getElementById('studio-pose-select')?.addEventListener('change', () => this.updatePhotoStudioPreview());
    document.getElementById('studio-ambience-select')?.addEventListener('change', () => this.updatePhotoStudioPreview());
    document.getElementById('studio-maturity-select')?.addEventListener('change', event => {
      this.setStudioMaturity(event.target.value);
    });

    const btnCrt = document.getElementById('btn-crt-toggle');
    if (btnCrt) {
      const crt = document.querySelector('.crt-overlay');
      const crtEnabled = this.preferredCrtEnabled && !this.prefersReducedMotion;
      crt?.classList.toggle('disabled', !crtEnabled);
      btnCrt.disabled = this.prefersReducedMotion;
      btnCrt.setAttribute('aria-pressed', String(crtEnabled));
      btnCrt.setAttribute(
        'aria-label',
        this.prefersReducedMotion
          ? 'Effet CRT désactivé par la préférence système de mouvement réduit'
          : (crtEnabled ? 'Désactiver l’effet CRT' : 'Activer l’effet CRT')
      );
      btnCrt.addEventListener('click', () => {
        if (crt && !this.prefersReducedMotion) {
          crt.classList.toggle('disabled');
          const enabled = !crt.classList.contains('disabled');
          this.preferredCrtEnabled = enabled;
          btnCrt.setAttribute('aria-pressed', String(enabled));
          btnCrt.setAttribute('aria-label', enabled ? 'Désactiver l’effet CRT' : 'Activer l’effet CRT');
          this.saveProgress();
        }
      });
    }

    const btnMusic = document.getElementById('btn-music-toggle');
    if (btnMusic) {
      this.syncMusicButtonState();
      btnMusic.addEventListener('click', () => {
        audio.toggleMusic();
        this.syncMusicButtonState();
        this.saveProgress();
      });
    }

    const btnSfx = document.getElementById('btn-sfx-toggle');
    if (btnSfx) {
      const updateSfxState = () => {
        const enabled = !audio.isMuted;
        btnSfx.setAttribute('aria-pressed', String(enabled));
        btnSfx.setAttribute('aria-label', enabled ? 'Couper les effets sonores' : 'Activer les effets sonores');
        btnSfx.classList.toggle('is-muted', !enabled);
      };
      updateSfxState();
      btnSfx.addEventListener('click', () => {
        audio.toggleSfx();
        updateSfxState();
        this.saveProgress();
      });
    }

    document.querySelectorAll('.btn-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal-overlay');
        if (
          this.dailyRetryAvailable
          && (modal?.id === 'game-over-modal' || modal?.id === 'victory-modal')
        ) {
          this.dailyRetryAvailable = false;
        }
        if (modal?.id === 'body-route-vn-modal') this.pauseBodyRouteToArchives();
        else if (modal) this.closeModal(modal);
      });
    });

    document.getElementById('btn-defense-upgrade')?.addEventListener('click', () => {
      this.handleDefenseUpgrade();
    });
    document.getElementById('btn-defense-sell')?.addEventListener('click', () => {
      this.handleDefenseSale();
    });

    const btnRestart = document.getElementById('btn-restart');
    if (btnRestart) {
      btnRestart.addEventListener('click', () => {
        this.closeAllGameplayModals();
        if (!this.retryDailyChallenge()) this.startNewGame({ difficulty: this.difficulty });
        this.focusBattlefield();
      });
    }

    document.getElementById('btn-boss-release')?.addEventListener('click', () => {
      this.showFeedback('Aucune proposition n’est faite. Elle repart librement.', '#cbd5e1');
      this.closeModal('boss-recruit-modal', false);
      this.focusBattlefield();
    });
  }

  renderBuildBar() {
    const bar = document.getElementById('hud-build-bar');
    if (!bar) return;
    bar.innerHTML = '';
    bar.setAttribute('role', 'toolbar');
    bar.setAttribute('aria-label', 'Défenses à construire. Flèches gauche et droite pour parcourir, Échap pour retourner au champ de bataille.');
    bar.setAttribute('aria-orientation', 'horizontal');

    const dailyDeckIds = this.getDailyDefenseDeckIds();
    const buildableTowerTypes = dailyDeckIds.length > 0
      ? dailyDeckIds.map(id => TOWER_TYPES[id])
      : Object.values(TOWER_TYPES);

    buildableTowerTypes.forEach(t => {
      const card = document.createElement('button');
      const isSelected = this.selectedTowerToBuild.id === t.id;
      card.type = 'button';
      card.className = `build-tower-card ${isSelected ? 'selected' : ''}`;
      card.title = `${t.name} (${t.cost} 🪙) - ${t.desc}`;
      card.dataset.towerId = t.id;
      card.setAttribute('aria-label', `${t.name}, coût ${t.cost} Bio-Coins. ${t.desc}`);
      card.setAttribute('aria-pressed', String(isSelected));
      card.tabIndex = isSelected ? 0 : -1;
      const iconPath = t.iconSrc || ['assets', 'icons', 'towers', `${t.id}.png`].join('/');
      card.innerHTML = `<span class="icon" aria-hidden="true"><img src="${iconPath}" alt="" decoding="async"></span><span class="tower-name">${t.name}</span><span class="cost">${t.cost}🪙</span>`;
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        if (card.dataset.affordable === 'false') {
          this.announce(`${t.name} indisponible : ${t.cost} Bio-Coins requis, ${this.coins} disponibles.`);
          return;
        }
        bar.querySelectorAll('.build-tower-card').forEach(c => {
          c.classList.remove('selected');
          c.setAttribute('aria-pressed', 'false');
          c.tabIndex = c === card ? 0 : -1;
        });
        card.classList.add('selected');
        card.setAttribute('aria-pressed', 'true');
        this.selectedTowerToBuild = t;
        this.announce(`${t.name} sélectionnée. Coût ${t.cost} Bio-Coins.`);
      });
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          this.focusBattlefield();
          this.announce('Retour au champ de bataille.');
          return;
        }

        const cards = [...bar.querySelectorAll('.build-tower-card')];
        const currentIndex = cards.indexOf(card);
        let targetIndex = currentIndex;
        if (e.key === 'ArrowLeft') targetIndex = (currentIndex - 1 + cards.length) % cards.length;
        else if (e.key === 'ArrowRight') targetIndex = (currentIndex + 1) % cards.length;
        else if (e.key === 'Home') targetIndex = 0;
        else if (e.key === 'End') targetIndex = cards.length - 1;
        else return;

        e.preventDefault();
        e.stopPropagation();
        card.tabIndex = -1;
        const target = cards[targetIndex];
        target.tabIndex = 0;
        target.focus({ preventScroll: true });
        target.scrollIntoView?.({ block: 'nearest', inline: 'center' });
      });
      bar.appendChild(card);
    });
    this.updateBuildBarAffordability();
  }

  updateBuildBarAffordability() {
    document.querySelectorAll('.build-tower-card').forEach(card => {
      const tower = TOWER_TYPES[card.dataset.towerId];
      if (!tower) return;
      const affordable = this.coins >= tower.cost;
      card.classList.toggle('unaffordable', !affordable);
      card.dataset.affordable = String(affordable);
      card.setAttribute('aria-disabled', String(!affordable));
    });
  }

  createPlacedDefense(towerType, x, y, options = {}) {
    if (this.hasEnteredAdultExperience) this.ensureTowerSprite(towerType?.id);
    const ariaPassive = this.selectedHero?.id === 'aria'
      ? this.getHeroKit('aria')?.passive
      : null;
    const ariaModifiers = ariaPassive?.modifiers || {};
    const isInsideAriaAegis = ariaPassive
      && Math.hypot(x - this.citadel.x, y - this.citadel.y)
        <= (Number(ariaModifiers.radius) || 250) + this.citadelOutset;
    const baseHp = Math.round(
      (towerType.hp || 180)
        * (isInsideAriaAegis ? (Number(ariaModifiers.defenseHpMultiplier) || 1.16) : 1)
    );
    const defense = {
      id: towerType.id,
      x, y,
      level: 1,
      type: towerType.type,
      icon: towerType.icon,
      name: towerType.name,
      baseCost: towerType.cost,
      investedCost: towerType.cost,
      baseDamage: towerType.damage,
      baseFireRate: towerType.fireRate,
      baseRange: towerType.range,
      baseMaxHp: baseHp,
      baseRadius: 18,
      damage: towerType.damage,
      fireRate: towerType.fireRate,
      range: towerType.range,
      radius: 18,
      timer: 0,
      facingAngle: 0,
      animationTimer: 0,
      animationPhase: Math.random() * 4,
      hp: baseHp,
      maxHp: baseHp,
      stunIgnoresPerWave: isInsideAriaAegis
        ? Math.max(0, Math.floor(Number(ariaModifiers.stunIgnoresPerWave) || 0))
        : 0,
      stunIgnoresRemaining: isInsideAriaAegis
        ? Math.max(0, Math.floor(Number(ariaModifiers.stunIgnoresPerWave) || 0))
        : 0,
      disabledTimer: 0,
      effectPower: 1,
      isStarter: options.starter === true
    };
    return this.applyDefenseLevelStats(defense, 1);
  }

  getDefenseStatsAtLevel(defense, requestedLevel) {
    const typeData = TOWER_TYPES[defense?.id] || {};
    const level = Math.max(1, Math.min(DEFENSE_MAX_LEVEL, Math.floor(requestedLevel || 1)));
    const levelStats = DEFENSE_LEVEL_STATS[level];
    const baseDamage = Number.isFinite(defense?.baseDamage) ? defense.baseDamage : (Number(typeData.damage) || 0);
    const baseFireRate = Number.isFinite(defense?.baseFireRate) ? defense.baseFireRate : (Number(typeData.fireRate) || 0);
    const baseRange = Number.isFinite(defense?.baseRange) ? defense.baseRange : (Number(typeData.range) || 0);
    const baseMaxHp = Number.isFinite(defense?.baseMaxHp) ? defense.baseMaxHp : (Number(typeData.hp) || 180);
    const baseRadius = Number.isFinite(defense?.baseRadius) ? defense.baseRadius : 18;

    const specialization = this.getDefenseSpecializationOptions(defense)
      .find(option => option.id === defense?.specializationId);
    const modifiers = specialization?.modifiers || {};
    const surcharge = level >= 5 && defense?.prestigeModule === 'surcharge' ? 1.18 : 1;
    return {
      level,
      damage: Math.round(baseDamage * levelStats.damage * surcharge * (Number(modifiers.damageMultiplier) || 1) * (this.hasResearch('res_ballistics') ? 1.06 : 1) * 100) / 100,
      fireRate: baseFireRate > 0
        ? Math.max(70, Math.round(baseFireRate * levelStats.fireRate * (Number(modifiers.fireRateMultiplier) || 1) / (this.hasResearch('res_overclock') ? 1.06 : 1)))
        : 0,
      range: Math.round(baseRange * levelStats.range * (Number(modifiers.rangeMultiplier) || 1) * (this.hasResearch('res_optics') ? 1.06 : 1)),
      maxHp: Math.round(baseMaxHp * levelStats.hp * (Number(modifiers.hpMultiplier) || 1)),
      radius: Math.max(12, Math.round(baseRadius * (Number(modifiers.widthMultiplier) || 1))),
      effectPower: Math.round(levelStats.effect * surcharge * (Number(modifiers.effectMultiplier) || 1) * 100) / 100
    };
  }

  getDefenseSpecializationOptions(defense) {
    if (!defense?.id) return [];
    const options = EXPANSION?.defenseSpecializations?.[defense.id];
    return Array.isArray(options) ? options.slice(0, 2) : [];
  }

  getSpecializationTargetPriorities(specialization) {
    const traits = specialization?.traits || [];
    const priorities = [];
    traits.forEach(trait => {
      if (trait.includes('flying') || trait.includes('anti_air')) priorities.push('flying');
      if (trait.includes('artillery')) priorities.push('artillery');
      if (trait.includes('bulwark') || trait.includes('shield')) priorities.push('bulwark');
      if (trait.includes('splitter')) priorities.push('splitter');
      if (trait.includes('elite') || trait.includes('boss')) priorities.push('boss');
      if (trait.includes('heavy')) priorities.push('heavy');
      if (trait.includes('cluster') || trait.includes('swarm')) priorities.push('swarmer');
    });
    return [...new Set(priorities)];
  }

  chooseDefenseSpecialization(defense, specializationId) {
    if (!defense || defense.level < 2) return { ok: false, reason: 'level' };
    if (defense.specializationId) return { ok: false, reason: 'chosen' };
    const specialization = this.getDefenseSpecializationOptions(defense)
      .find(option => option.id === specializationId);
    if (!specialization) return { ok: false, reason: 'invalid' };
    defense.specializationId = specialization.id;
    defense.specializationName = specialization.name;
    defense.specializationTraits = (specialization.traits || []).slice();
    defense.targetPriorities = this.getSpecializationTargetPriorities(specialization);
    defense.pendingSpecialization = false;
    if (Number(specialization.modifiers?.mineCount) > 1) {
      defense.remainingCharges = Math.floor(Number(specialization.modifiers.mineCount));
    }
    this.applyDefenseLevelStats(defense, defense.level);
    return { ok: true, specialization, defense };
  }

  applyDefenseLevelStats(defense, requestedLevel) {
    if (!defense) return null;
    const typeData = TOWER_TYPES[defense.id] || {};
    const previousMaxHp = Math.max(1, Number(defense.maxHp) || Number(defense.baseMaxHp) || Number(typeData.hp) || 180);
    const previousHpRatio = Math.max(0, Math.min(1, (Number(defense.hp) || previousMaxHp) / previousMaxHp));
    const stats = this.getDefenseStatsAtLevel(defense, requestedLevel);

    defense.baseCost = Number.isFinite(defense.baseCost) ? Math.max(0, Math.floor(defense.baseCost)) : Math.max(0, Math.floor(Number(typeData.cost) || 0));
    defense.investedCost = Number.isFinite(defense.investedCost) ? Math.max(defense.baseCost, Math.floor(defense.investedCost)) : defense.baseCost;
    defense.baseDamage = Number.isFinite(defense.baseDamage) ? defense.baseDamage : (Number(typeData.damage) || 0);
    defense.baseFireRate = Number.isFinite(defense.baseFireRate) ? defense.baseFireRate : (Number(typeData.fireRate) || 0);
    defense.baseRange = Number.isFinite(defense.baseRange) ? defense.baseRange : (Number(typeData.range) || 0);
    defense.baseMaxHp = Number.isFinite(defense.baseMaxHp) ? defense.baseMaxHp : (Number(typeData.hp) || 180);
    defense.baseRadius = Number.isFinite(defense.baseRadius) ? defense.baseRadius : 18;
    defense.level = stats.level;
    defense.damage = stats.damage;
    defense.fireRate = stats.fireRate;
    defense.range = stats.range;
    defense.maxHp = stats.maxHp;
    defense.radius = stats.radius;
    defense.hp = Math.max(1, Math.round(stats.maxHp * previousHpRatio));
    defense.effectPower = stats.effectPower;
    return defense;
  }

  getDefenseMaxLevel() {
    return this.hasResearch('res_prestige_v') ? 5 : (this.hasResearch('res_prestige_iv') ? 4 : 3);
  }

  chooseDefensePrestigeModule(defense, moduleId) {
    const module = DEFENSE_PRESTIGE_MODULES.find(option => option.id === moduleId);
    if (!module || !defense || defense.level < 5 || defense.prestigeModule) return { ok: false };
    defense.prestigeModule = module.id;
    this.applyDefenseLevelStats(defense, defense.level);
    return { ok: true, module };
  }

  getDefenseUpgradeCost(defense) {
    if (!defense || defense.level >= this.getDefenseMaxLevel()) return null;
    const typeData = TOWER_TYPES[defense.id] || {};
    const baseCost = Number.isFinite(defense.baseCost) ? defense.baseCost : (Number(typeData.cost) || 0);
    return Math.ceil(baseCost * DEFENSE_UPGRADE_COST_MULTIPLIERS[defense.level] * (this.hasResearch('res_field_forge') ? 0.9 : 1));
  }

  getDefenseSellValue(defense) {
    if (!defense) return 0;
    const typeData = TOWER_TYPES[defense.id] || {};
    const baseCost = Number.isFinite(defense.baseCost) ? defense.baseCost : (Number(typeData.cost) || 0);
    const investedCost = Number.isFinite(defense.investedCost) ? Math.max(baseCost, defense.investedCost) : baseCost;
    return Math.floor(investedCost * (this.hasResearch('res_salvage') ? 0.7 : DEFENSE_SELL_RATIO));
  }

  upgradeDefense(defense) {
    if (!defense || !this.placedTowers.includes(defense)) return { ok: false, reason: 'missing' };
    const cost = this.getDefenseUpgradeCost(defense);
    if (cost === null) return { ok: false, reason: 'max' };
    if (this.coins < cost) return { ok: false, reason: 'coins', cost };

    this.coins -= cost;
    defense.investedCost = (Number.isFinite(defense.investedCost) ? defense.investedCost : defense.baseCost) + cost;
    this.applyDefenseLevelStats(defense, defense.level + 1);
    const specializationOptions = defense.level >= 2 && !defense.specializationId
      ? this.getDefenseSpecializationOptions(defense)
      : [];
    defense.pendingSpecialization = specializationOptions.length === 2;
    return {
      ok: true,
      cost,
      level: defense.level,
      requiresSpecialization: defense.pendingSpecialization,
      requiresModule: defense.level >= 5 && !defense.prestigeModule,
      specializationOptions
    };
  }

  sellDefense(defense) {
    const index = this.placedTowers.indexOf(defense);
    if (!defense || index < 0) return { ok: false, reason: 'missing', refund: 0 };
    const refund = this.getDefenseSellValue(defense);
    this.placedTowers.splice(index, 1);
    this.coins += refund;
    if (this.selectedPlacedDefense === defense) this.selectedPlacedDefense = null;
    return { ok: true, refund };
  }

  findPlacedDefenseAt(x, y) {
    let nearest = null;
    let nearestDistance = Infinity;
    const view = this.getBattlefieldView();
    this.placedTowers.forEach(defense => {
      const distance = Math.hypot(defense.x - x, defense.y - y);
      const hitRadius = this.getDefenseHitRadius(defense, view);
      if (distance <= hitRadius && distance < nearestDistance) {
        nearest = defense;
        nearestDistance = distance;
      }
    });
    return nearest;
  }

  renderDefenseManagementModal(defense) {
    const title = document.getElementById('defense-management-title');
    const levelText = document.getElementById('defense-management-level');
    const statsContainer = document.getElementById('defense-management-stats');
    const investmentText = document.getElementById('defense-management-investment');
    const status = document.getElementById('defense-management-status');
    const upgradeButton = document.getElementById('btn-defense-upgrade');
    const sellButton = document.getElementById('btn-defense-sell');
    if (!title || !levelText || !statsContainer || !investmentText || !status || !upgradeButton || !sellButton) return;

    const isPassive = ['barrier', 'magnet', 'shrine'].includes(defense.type);
    const cadence = !isPassive && defense.fireRate > 0 ? `${(1000 / defense.fireRate).toFixed(2)} tirs/s` : 'Effet passif';
    const durability = defense.type === 'barrier' ? `${Math.round(defense.hp)} / ${defense.maxHp} PV` : `${defense.maxHp} PV`;
    const stats = [
      ['Dégâts', !isPassive && defense.damage > 0 ? `${Math.round(defense.damage * 100) / 100}` : '—'],
      ['Cadence', cadence],
      ['Portée', `${defense.range} px`],
      ['Durabilité', durability],
      ['Puissance auxiliaire', `×${defense.effectPower}`]
    ];

    title.textContent = defense.name;
    levelText.textContent = `Niveau ${defense.level} / ${Math.max(defense.level, this.getDefenseMaxLevel())}${defense.isStarter ? ' · Défense initiale' : ''}`;
    statsContainer.replaceChildren();
    stats.forEach(([label, value]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      statsContainer.appendChild(row);
    });
    const specializationSection = document.getElementById('defense-specialization-section');
    const specializationOptions = document.getElementById('defense-specialization-options');
    if (specializationSection && specializationOptions) {
      const options = this.getDefenseSpecializationOptions(defense);
      specializationSection.hidden = !(defense.level >= 2 && options.length === 2);
      specializationOptions.replaceChildren();
      if (defense.specializationId) {
        const selected = options.find(option => option.id === defense.specializationId);
        const label = document.createElement('p');
        label.textContent = `${selected?.name || defense.specializationName} — ${selected?.description || ''}`;
        specializationOptions.appendChild(label);
      } else if (defense.level >= 2) {
        options.forEach(option => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'btn-secondary';
          button.textContent = option.name;
          button.setAttribute('aria-label', `Spécialiser ${defense.name} : ${option.name}`);
          button.addEventListener('click', () => {
            if (!this.chooseDefenseSpecialization(defense, option.id).ok) return;
            audio.playTowerUpgrade?.();
            if (!this.prefersReducedMotion && this.particles.length < 220) {
              this.particles.push({
                type: 'gravity_ring',
                x: defense.x,
                y: defense.y,
                radius: 16,
                maxRadius: 96,
                life: 0.45,
                maxLife: 0.45,
                color: '#a855f7'
              });
            }
            this.showFeedback(`${defense.name} · ${option.name}`, '#a855f7');
            this.renderDefenseManagementModal(defense);
            this.updateHUD();
          });
          specializationOptions.appendChild(button);
        });
      }
    }
    if (defense.level >= 5 && specializationOptions) {
      const heading = document.createElement('p');
      const selected = DEFENSE_PRESTIGE_MODULES.find(option => option.id === defense.prestigeModule);
      heading.textContent = selected ? `Module Prestige : ${selected.name} — ${selected.description}` : 'Choisissez un module Prestige :';
      specializationOptions.appendChild(heading);
      if (!selected) {
        DEFENSE_PRESTIGE_MODULES.forEach(option => {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'btn-secondary';
          button.dataset.prestigeModule = option.id;
          button.textContent = `${option.name} — ${option.description}`;
          button.addEventListener('click', () => {
            if (!this.chooseDefensePrestigeModule(defense, option.id).ok) return;
            audio.playTowerUpgrade?.();
            this.showFeedback(`${defense.name} · ${option.name}`, '#fbbf24');
            this.renderDefenseManagementModal(defense);
            this.updateHUD();
          });
          specializationOptions.appendChild(button);
        });
      }
    }
    investmentText.textContent = `Valeur investie : ${defense.investedCost} 🪙 · Revente : ${this.getDefenseSellValue(defense)} 🪙`;
    status.textContent = defense.level >= 3 && defense.level < DEFENSE_MAX_LEVEL && defense.level >= this.getDefenseMaxLevel() && !this.dailyChallenge
      ? `Niveau ${defense.level + 1} : recherche Prestige à débloquer dans les extensions du QG.`
      : '';

    const upgradeCost = this.getDefenseUpgradeCost(defense);
    upgradeButton.disabled = upgradeCost === null || this.coins < upgradeCost;
    upgradeButton.textContent = upgradeCost === null ? 'NIVEAU MAXIMUM' : `AMÉLIORER (${upgradeCost} 🪙)`;
    upgradeButton.setAttribute('aria-label', upgradeCost === null
      ? `${defense.name}, niveau maximum atteint`
      : `Améliorer ${defense.name} au niveau ${defense.level + 1}, coût ${upgradeCost} Bio-Coins`);
    sellButton.textContent = `VENDRE (+${this.getDefenseSellValue(defense)} 🪙)`;
    sellButton.setAttribute('aria-label', `Vendre ${defense.name} et récupérer ${this.getDefenseSellValue(defense)} Bio-Coins`);
  }

  openDefenseManagementModal(defense) {
    const modal = document.getElementById('defense-management-modal');
    if (!modal || !defense || !this.placedTowers.includes(defense)) return;
    this.selectedPlacedDefense = defense;
    this.buildCursor.x = defense.x;
    this.buildCursor.y = defense.y;
    this.renderDefenseManagementModal(defense);
    this.openModal(modal);
    const upgradeButton = document.getElementById('btn-defense-upgrade');
    const sellButton = document.getElementById('btn-defense-sell');
    requestAnimationFrame(() => (upgradeButton?.disabled ? sellButton : upgradeButton)?.focus());
  }

  focusCanvasAfterDefenseAction() {
    requestAnimationFrame(() => {
      this.canvas?.focus({ preventScroll: true });
    });
  }

  handleDefenseUpgrade() {
    const defense = this.selectedPlacedDefense;
    const status = document.getElementById('defense-management-status');
    const result = this.upgradeDefense(defense);
    if (!result.ok) {
      const message = result.reason === 'coins'
        ? `Bio-Coins insuffisants : ${result.cost} requis.`
        : result.reason === 'max' ? 'Cette défense a déjà atteint le niveau maximum.' : 'Cette défense n’est plus disponible.';
      if (status) status.textContent = message;
      this.announce(message);
      return;
    }

    audio.playTowerUpgrade?.();
    if (!this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'sprite_fx',
        row: 3,
        x: defense.x,
        y: defense.y,
        size: 78,
        life: 0.35,
        maxLife: 0.35,
        color: result.level >= 3 ? '#f59e0b' : '#10b981'
      });
    }
    this.showFeedback(`${defense.name} améliorée au niveau ${result.level}`, '#10b981');
    this.updateHUD();
    if (result.requiresSpecialization) {
      this.renderDefenseManagementModal(defense);
      this.announce(`Choisissez une spécialisation pour ${defense.name}.`);
      return;
    }
    if (result.requiresModule) {
      this.renderDefenseManagementModal(defense);
      this.announce(`Choisissez un module Prestige pour ${defense.name}.`);
      document.querySelector('[data-prestige-module]')?.focus?.();
      return;
    }
    this.closeModal('defense-management-modal', false);
    this.selectedPlacedDefense = null;
    this.focusCanvasAfterDefenseAction();
  }

  handleDefenseSale() {
    const defense = this.selectedPlacedDefense;
    const defenseName = defense?.name || 'Défense';
    const result = this.sellDefense(defense);
    if (!result.ok) {
      const status = document.getElementById('defense-management-status');
      if (status) status.textContent = 'Cette défense n’est plus disponible.';
      this.announce('Cette défense n’est plus disponible.');
      return;
    }

    audio.playPickup();
    this.defensesSoldThisRun++;
    if (!this.prefersReducedMotion && defense) {
      this.particles.push({
        type: 'gravity_ring',
        x: defense.x,
        y: defense.y,
        radius: Math.min(85, (Number(defense.range) || 120) * 0.45),
        life: 0.34,
        color: '#f59e0b'
      });
    }
    this.showFeedback(`${defenseName} vendue : +${result.refund} 🪙`, '#f59e0b');
    this.updateHUD();
    this.closeModal('defense-management-modal', false);
    this.focusCanvasAfterDefenseAction();
  }

  buildSelectedTowerAt(x, y) {
    if (this.isGameplayInputBlocked()) return;
    const towerType = this.selectedTowerToBuild;
    const dailyDeckIds = this.getDailyDefenseDeckIds();
    if (!towerType || (dailyDeckIds.length > 0 && !dailyDeckIds.includes(towerType.id))) {
      this.showFeedback('Cette défense ne fait pas partie du deck quotidien imposé.', '#ef4444');
      this.announce('Construction refusée : utilisez une défense du deck quotidien.');
      return;
    }
    const placement = this.validateDefensePlacement(x, y);
    if (!placement.ok) {
      this.showFeedback(this.getDefensePlacementFailureMessage(placement.reason), '#ef4444');
      return;
    }
    if (this.coins < towerType.cost) {
      audio.playHurtVoice();
      this.showFeedback(`Bio-Coins insuffisants : ${towerType.cost} requis.`, '#ef4444');
      return;
    }

    this.coins -= towerType.cost;
    audio.playTowerPlace?.();

    this.placedTowers.push(this.createPlacedDefense(towerType, x, y));
    if (!this.prefersReducedMotion) {
      this.particles.push({
        type: 'gravity_ring',
        x,
        y,
        radius: Math.min(85, towerType.range * 0.45),
        life: 0.32,
        color: '#00f0ff'
      });
    }

    this.towersBuiltThisRun++;
    if (this.towersBuiltThisRun >= 10) this.unlockAchievement('builder');
    this.addFloatingText(`+1 ${towerType.name}`, x, y - 20, '#00f0ff');
    this.announce(`${towerType.name} construite. ${this.coins} Bio-Coins restants.`);
    this.updateHUD();
  }

  initWeapons() {
    this.weapons = JSON.parse(JSON.stringify(WEAPONS_DATA));
    const startWp = this.selectedHero.startingWeapon;
    if (this.weapons[startWp]) {
      this.weapons[startWp].level = 1;
    }
    this.updateWeaponsHUD();
  }

  placeStarterDefenses() {
    const requestedIds = this.dailyChallenge?.startingDefenseIds;
    const defenseIds = Array.isArray(requestedIds) && requestedIds.length > 0
      ? requestedIds.slice(0, 3)
      : ['vulcan_turret', 'flame_trap'];
    const facingAngles = { east: 0, south: Math.PI / 2, west: Math.PI, north: -Math.PI / 2 };
    const baseAngle = facingAngles[this.worldLayout?.citadel?.facing] ?? 0;
    const offsets = defenseIds.length === 3 ? [-0.58, 0, 0.58] : [-0.48, 0.48];
    const distance = Math.max(135, (Number(this.citadel.radius) || 45) + 78);
    const bounds = this.worldLayout?.buildBounds || {
      minX: 35,
      minY: 35,
      maxX: this.worldWidth - 35,
      maxY: this.worldHeight - 35
    };
    defenseIds.forEach((id, index) => {
      const towerType = TOWER_TYPES[id];
      if (!towerType) return;
      const angle = baseAngle + (offsets[index] || 0);
      const x = Math.max(bounds.minX + 20, Math.min(bounds.maxX - 20, this.citadel.x + Math.cos(angle) * distance));
      const y = Math.max(bounds.minY + 20, Math.min(bounds.maxY - 20, this.citadel.y + Math.sin(angle) * distance));
      this.placedTowers.push(this.createPlacedDefense(towerType, x, y, { starter: true }));
    });
  }

  startNewGame(options = {}) {
    const requestedDifficulty = options.difficulty || this.difficulty || 'standard';
    this.difficulty = DIFFICULTY_DATA[requestedDifficulty] ? requestedDifficulty : 'standard';
    const requestedCampaignId = options.campaignId || this.activeCampaignId || 'four_gates';
    this.activeCampaignId = this.getCampaignDefinition(requestedCampaignId)
      ? requestedCampaignId
      : 'four_gates';
    if (!options.preserveCheckpoint) this.clearRunCheckpoint();
    const requestedLayoutId = options.layoutId || this.selectedLayoutId || 'convergence';
    this.selectedLayoutId = EXPANSION?.worldLayouts?.[requestedLayoutId]
      ? requestedLayoutId
      : 'convergence';
    this.applyWorldLayout(this.selectedLayoutId, { force: true, repositionUnits: false });
    if (Array.isArray(options.rotation)) this.setMapRotation(options.rotation);
    if (options.dailyChallenge) this.dailyChallenge = options.dailyChallenge;
    if (!options.dailyChallenge && options.keepDaily !== true) {
      this.dailyChallenge = null;
      this.dailyRng = null;
      this.activeRunMutators = [];
      this.dailyRetryAvailable = false;
    }
    this.resizeCanvas();
    this.resetBattlefieldCamera();
    this.citadel.maxHp = Math.round((500 + (this.getEffectiveShopUpgrade('hpBonus') * 50)) * DIFFICULTY_DATA[this.difficulty].citadelHp
      * (this.hasResearch('res_wall_plating') ? 1.1 : 1));
    this.citadel.hp = this.citadel.maxHp;

    this.endlessMode = false;
    this.campaignVictory = false;
    this.campaignVictoryClaimed = false;
    this.activeBossHuntId = null;
    this.runMode = this.dailyChallenge ? 'daily' : 'campaign';
    this.seenBossIntroIds = new Set();
    this.seenBossDefeatIds = new Set();
    this.pendingCinematics = [];
    this.activeCinematic = null;
    this.runtimeError = null;
    this.accessibilityStatusTimer = 0;
    this.threatReadoutTimer = 0;
    this.runElapsedSeconds = 0;
    this.runMetaCoinsEarned = 0;
    this.score = 0;
    this.combatCombo = 0;
    this.combatComboTimer = 0;
    this.coins = 400 + (this.hasResearch('res_supply_depot') ? 60 : 0);
    this.xp = 0;
    this.level = 1;
    this.nextLevelXp = 100;
    this.pendingLevelChoices = 0;
    this.affinityXp = this.selectedHero.relationshipXp || 0;
    this.nextAffinityXp = this.getAffinityThreshold(this.selectedHero);
    this.frenzyMeter = 0;
    this.isOverdriveActive = false;
    this.overdriveTimer = 0;
    this.freezeTimer = 0;
    this.quadDamageTimer = 0;
    this.invincibleTimer = 0;
    this.abilityCooldownTimer = 0;
    this.activeHeroTargeting = null;
    this.hostileProjectileFreezeTimer = 0;
    this.heroUltimateDefenseDamageTimer = 0;
    this.spawnTimer = 0;
    this.weaponTimers = {};
    this.decoysDeployedCount = 0;
    this.towersBuiltThisRun = 0;
    this.evolvedWeaponsCount = 0;
    this.mutantsKilled = 0;
    this.overdriveCount = 0;
    this.citadelUntouchedThisRun = true;
    this.defensesSoldThisRun = 0;
    this.kiraMarkedRoutes = new Set();
    this.nyxExposedRoutes = new Set();
    this.carmillaStoredCharge = 0;
    this.mircallaRetaliationCharge = 0;
    this.hanaPassiveChargeTimer = 0;
    this.hanaPassiveReady = false;
    this.lastTime = 0;
    this.animationClock = 0;
    this.heroAnimationState = 'idle';
    this.heroAnimationTimer = 0;
    this.heroFacingAngle = 0;
    this.isTowerMode = false;
    this.towerMutator = null;
    this.campaignStateBeforeTower = null;
    this.towerCompletionPending = false;
    this.towerCompletionEarnedReward = 0;
    this.pendingTowerMutator = null;
    this.pendingTowerMutatorFloor = null;
    this.selectedPlacedDefense = null;

    this.placedTowers = [];
    this.towerAnimationGhosts = [];
    this.mercenaries = [];
    this.petDrones = [];
    this.enemies = [];
    this.nextSpawnGateIndex = 0;
    SPAWN_GATE_SECTORS.forEach(side => { this.spawnGatePulses[side] = 0; });
    this.enemyBullets = [];
    this.projectiles = [];
    this.particles = [];
    this.decoys = [];
    this.crates = [];
    this.powerups = [];
    this.hazards = [];
    this.bossHazards = [];
    this.floatingTexts = [];

    this.configureWave(1);

    // A campaign starts with a compact pair; the daily contract lends its exact
    // three-defense deck, even if those defenses are not part of the player's meta build.
    this.placeStarterDefenses();

    for (let i = 0; i < 4; i++) {
      this.spawnMutant();
    }

    this.initWeapons();
    this.updateHeroPresentation();

    this.isGameOver = false;
    this.isPaused = options.silent === true;
    const skillButton = document.getElementById('btn-hero-skill');
    if (skillButton) skillButton.disabled = false;

    this.checkGalleryUnlocks();
    this.updateHUD();
    if (!options.preserveCheckpoint) this.saveProgress();
  }

  getAdjustedWaveGroupCount(group) {
    let count = Math.max(
      1,
      Math.round((Number(group?.count) || 1) * this.getRunModifierProduct('groupCountMultiplier'))
    );
    if (group?.type === 'artillery') {
      count = Math.max(
        1,
        Math.round(count * this.getRunModifierProduct('artilleryCountMultiplier'))
      );
    }
    return count;
  }

  configureWave(number, options = {}) {
    this.wave = Math.max(1, Math.floor(number));
    if (this.nyxExposedRoutes instanceof Set) this.nyxExposedRoutes.clear();
    this.waveActive = true;
    this.waveIntermissionTimer = 0;
    this.enemiesSpawnedThisWave = 0;
    this.bossSpawnedThisWave = false;
    this.waveRewardClaimed = false;
    this.spawnTimer = 0;
    this.waveSpawnElapsedMs = 0;
    this.lastWaveStatusSecond = null;
    this.placedTowers.forEach(defense => {
      defense.stunIgnoresRemaining = Math.max(
        0,
        Math.floor(Number(defense.stunIgnoresPerWave) || 0)
      );
      const specialization = this.getDefenseSpecializationOptions(defense)
        .find(option => option.id === defense.specializationId);
      if (Number(specialization?.modifiers?.rearmBetweenWaves) > 0) {
        defense.remainingCharges = Math.max(
          1,
          Math.floor(Number(specialization.modifiers.mineCount) || 1)
        );
        defense.rearmTimer = 0;
        defense.exhaustedUntilNextWave = false;
      }
    });
    this.isTowerMode = options.towerMode === true;
    if (this.isTowerMode) this.runMode = 'tower';
    this.towerMutator = options.mutator || null;
    if (this.isTowerMode) {
      this.towerMutators = Array.isArray(options.mutators)
        ? options.mutators.filter(Boolean)
        : (this.towerMutator ? [this.towerMutator] : this.towerMutators);
    }
    const baseTarget = 8 + (this.wave * 2);
    const hasSwarmMutator = this.getActiveRunMutators().some(mutator => ['swarm', 'long_march'].includes(mutator.id));
    this.waveSpawnTarget = Math.min(96, Math.round(baseTarget * (hasSwarmMutator ? 1.5 : 1)));
    this.waveSpawnQueue = this.buildWaveSpawnQueue(this.wave);
    this.preloadWaveCharacterBosses(this.waveSpawnQueue);
    if (this.waveSpawnQueue.length > 0) this.waveSpawnTarget = this.waveSpawnQueue.length;
    const nextWaveText = document.getElementById('mission-next-wave-txt');
    if (nextWaveText) {
      const groups = this.activeWaveDefinition?.groups || [];
      const previewHidden = this.getActiveRunMutators()
        .some(mutator => mutator.modifiers?.hiddenWavePreview === true);
      nextWaveText.textContent = previewHidden
        ? `Vague ${this.wave} · composition brouillée par le mutateur`
        : groups.length > 0
        ? `${this.activeWaveDefinition.name} · ${groups.map(group => `${this.getAdjustedWaveGroupCount(group)} ${EXPANSION.enemyDefinitions?.[group.type]?.name || group.type}`).join(' · ')}`
        : `Vague ${this.wave} · composition adaptative`;
    }
    this.updateLayoutDescription(this.selectedLayoutId);
    this.updateHUD();
  }

  buildWaveSpawnQueue(waveNumber = this.wave) {
    const finalWave = this.getCampaignFinalWave();
    if (this.isTowerMode || this.endlessMode || waveNumber > finalWave) {
      this.activeWaveDefinition = null;
      return [];
    }
    const waveScriptId = this.dailyChallenge?.waveScriptId
      || (this.activeCampaignId === 'ten_thrones' ? 'ten_thrones_20' : 'siege_15');
    const waveScript = EXPANSION?.waveScripts?.[waveScriptId] || EXPANSION?.waveScripts?.siege_15;
    const waveDefinition = waveScript?.waves?.find(candidate => candidate.number === waveNumber);
    this.activeWaveDefinition = waveDefinition || null;
    if (!waveDefinition?.groups) return [];
    const routeCount = Math.max(1, this.spawnRoutes.length);
    const queue = [];
    waveDefinition.groups.forEach((group, groupIndex) => {
      const pattern = Array.isArray(group.routePattern) && group.routePattern.length > 0
        ? group.routePattern
        : [groupIndex];
      const adjustedCount = this.getAdjustedWaveGroupCount(group);
      for (let index = 0; index < adjustedCount; index++) {
        const routeIndex = Math.abs(Number(pattern[index % pattern.length]) || 0) % routeCount;
        queue.push({
          type: group.type,
          routeIndex,
          atMs: Math.max(0, Number(group.delayMs) || 0)
            + (index * Math.max(1, Number(group.intervalMs) || 1))
            + (this.spawnRoutes[routeIndex]?.cadenceOffsetMs || 0)
        });
      }
    });
    const historicBossTypes = { 5: 'vespera', 10: 'carmilla', 15: 'leviathan' };
    const campaign = this.getCampaignDefinition();
    const bossSchedule = campaign?.bossSchedule;
    const scheduledBossEntry = Array.isArray(bossSchedule)
      ? bossSchedule.find(entry => Number(entry.wave) === Number(waveNumber))
      : null;
    const scheduledBoss = scheduledBossEntry?.bossId || bossSchedule?.[waveNumber];
    const bossType = campaign ? scheduledBoss : historicBossTypes[waveNumber];
    if (bossType) {
      const lastAtMs = queue.reduce((maximum, entry) => Math.max(maximum, entry.atMs), 0);
      const bossRouteIndex = scheduledBossEntry?.routePolicy === 'farthest'
        ? routeCount - 1
        : (waveNumber === 10 && !campaign ? Math.min(1, routeCount - 1) : 0);
      queue.push({
        type: bossType,
        routeIndex: bossRouteIndex,
        atMs: lastAtMs + 1600,
        boss: true
      });
    }
    return queue.sort((left, right) => left.atMs - right.atMs);
  }

  completeWave() {
    if (this.waveRewardClaimed || !this.waveActive) return;
    this.waveRewardClaimed = true;
    this.waveActive = false;
    const authoredIntermissionMs = Number(this.activeWaveDefinition?.intermissionMs);
    this.waveIntermissionTimer = Number.isFinite(authoredIntermissionMs)
      ? Math.max(0, authoredIntermissionMs) / 1000
      : 3.5;
    const rewardMultiplier = DIFFICULTY_DATA[this.difficulty]?.reward || 1;
    const isBossHunt = !this.isTowerMode && Boolean(this.activeBossHuntId);
    const isDailyRun = !this.isTowerMode && Boolean(this.dailyChallenge);
    const grantsPermanentWaveProgress = !this.isTowerMode && !isBossHunt && !isDailyRun;
    const authoredReward = Number(this.activeWaveDefinition?.reward);
    const runReward = isBossHunt
      ? 0
      : Math.round(
        (Number.isFinite(authoredReward) ? Math.max(0, authoredReward) : (25 + (this.wave * 5)))
        * rewardMultiplier
      );
    const metaReward = grantsPermanentWaveProgress
      ? Math.round((8 + (this.wave * 2)) * rewardMultiplier)
      : 0;
    this.coins += runReward;
    this.metaCoins += metaReward;
    this.runMetaCoinsEarned += metaReward;
    if (grantsPermanentWaveProgress) this.totalCoinsEarned += runReward;
    if (!isBossHunt) this.score += this.wave * 100;
    if (grantsPermanentWaveProgress) {
      this.bestWave = Math.max(this.bestWave, this.wave);
      this.bestScore = Math.max(this.bestScore, this.score);
    }
    this.showFeedback(
      isBossHunt
        ? `Chasse de la vague ${this.wave} sécurisée · seules les récompenses propres au Trône sont conservées`
        : (grantsPermanentWaveProgress
          ? `Vague ${this.wave} sécurisée : +${runReward} 🪙 et +${metaReward} ◆`
          : `Vague ${this.wave} sécurisée : +${runReward} 🪙 · économie permanente inchangée`),
      '#10b981'
    );
    audio.playWaveClear?.();
    if (this.hasResearch('res_repair_drones')) {
      this.healCitadel(8);
    }
    if (!this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'gravity_ring',
        x: this.citadel.x,
        y: this.citadel.y,
        radius: 40,
        maxRadius: 240 + this.citadelOutset,
        life: 0.55,
        maxLife: 0.55,
        color: '#10b981'
      });
    }
    this.heroAnimationState = 'victory';
    this.heroAnimationTimer = 2.2;
    this.showTacticalBanner(
      'SECTEUR SÉCURISÉ',
      `VAGUE ${String(this.wave).padStart(2, '0')} REPOUSSÉE`,
      grantsPermanentWaveProgress ? `+${runReward} Bio-Coins · +${metaReward} Crédits Haven` : `+${runReward} Bio-Coins`,
      'emerald',
      2400
    );
    this.showCommanderComms('wave_clear');
    if (grantsPermanentWaveProgress && this.wave >= 5) this.unlockAchievement('wave_5');
    if (grantsPermanentWaveProgress && this.wave >= 10) this.unlockAchievement('wave_10');
    if (grantsPermanentWaveProgress && this.activeCampaignId === 'ten_thrones') {
      Object.values(HERO_CLASSES).forEach(hero => {
        if (
          hero.unlocked === false
          && hero.unlockRule?.type === 'wave_cleared'
          && this.wave >= Number(hero.unlockRule.threshold)
        ) {
          hero.unlocked = true;
          this.unlockGalleryItem(hero.id);
          this.showFeedback(`${hero.name} rejoint la Salle de Commandement.`, '#00f0ff');
        }
      });
    }
    if (isBossHunt) {
      const huntedBoss = this.getBossDefinition(this.activeBossHuntId);
      const returnState = this.campaignStateBeforeBossHunt;
      this.activeBossHuntId = null;
      this.waveIntermissionTimer = 0;
      this.runMode = 'hunt_complete';
      if (returnState) this.restoreGameplayState(returnState);
      this.saveProgress();
      this.updateHUD();
      this.openAntagonistCodex();
      this.announce(
        `Chasse terminée contre ${huntedBoss?.name || 'le Trône'}. `
        + 'Aucune récompense de fin de campagne ni point de contrôle n’a été accordé.'
      );
      return;
    }
    if (this.isTowerMode) {
      if (this.towerFloor >= 100) {
        const towerAchievement = ACHIEVEMENTS.find(item => item.id === 'tower_100');
        this.towerCompletionEarnedReward = towerAchievement && !towerAchievement.unlocked
          ? towerAchievement.reward
          : 0;
        this.towerCompleted = true;
        this.towerCompletionPending = true;
        this.unlockAchievement('tower_100');
        this.showFeedback('Tour Infinitum maîtrisée : étage 100 sécurisé.', '#f59e0b');
      } else {
        this.towerFloor++;
      }
    }
    if (!this.isTowerMode && this.dailyChallenge && this.wave >= CAMPAIGN_FINAL_WAVE) {
      this.triggerDailyVictory();
      return;
    }
    if (!this.isTowerMode && !this.endlessMode && this.wave >= this.getCampaignFinalWave()) {
      this.triggerCampaignVictory();
      return;
    }
    if (!this.isTowerMode && !this.endlessMode && !this.dailyChallenge) this.saveRunCheckpoint();
    this.saveProgress();
    this.updateHUD();
  }

  advanceWave() {
    if (this.isTowerMode) {
      const completedFloor = this.wave;
      const reachedCheckpoint = completedFloor % 10 === 0 || completedFloor >= 100;
      if (!reachedCheckpoint) {
        const nextFloor = completedFloor + 1;
        this.infinitumCanReturn = false;
        this.configureWave(nextFloor, {
          towerMode: true,
          mutators: this.towerMutators
        });
        this.showFeedback(`Ascension continue · étage ${nextFloor}`, '#a855f7');
        this.updateInfinitumProgress();
        return;
      }

      const state = this.campaignStateBeforeTower;
      const returnWave = Math.max(1, state?.wave || 1);
      const towerCompletionPending = this.towerCompletionPending;
      const towerCompletionEarnedReward = this.towerCompletionEarnedReward;
      this.infinitumCanReturn = true;
      if (state) {
        this.restoreGameplayState(state);
      } else {
        this.configureWave(returnWave);
      }
      this.campaignStateBeforeTower = null;
      this.showFeedback(`Palier ${completedFloor} sécurisé. Retour au QG autorisé.`, '#a855f7');
      this.updateInfinitumProgress();
      if (towerCompletionPending) {
        this.towerCompletionPending = false;
        this.towerCompletionEarnedReward = towerCompletionEarnedReward;
        if (towerCompletionEarnedReward > 0 && state) {
          this.metaCoins += towerCompletionEarnedReward;
        }
        this.triggerTowerCompletion();
      }
      this.towerMutatorsBeforeAttempt = null;
      this.saveProgress();
      return;
    }
    const nextWave = this.wave + 1;
    this.rotateWorldLayoutBetweenWaves();
    this.configureWave(nextWave);
    audio.playWaveStart?.();
    this.showTacticalBanner(
      'ALERTE PÉRIMÈTRE',
      `VAGUE ${String(nextWave).padStart(2, '0')} ENGAGÉE`,
      this.activeWaveDefinition?.name || 'Hordes en approche sur les voies d’accès',
      'cyan',
      2500
    );
    this.showCommanderComms('wave_start');
    this.showFeedback(`Vague ${nextWave} engagée`, '#00f0ff');
  }

  triggerCampaignVictory() {
    if (this.campaignVictoryClaimed) return;
    this.campaignVictoryClaimed = true;
    this.campaignVictory = true;
    this.waveIntermissionTimer = 0;
    this.heroAnimationState = 'outro';
    this.heroAnimationTimer = 4.0;
    audio.playVictoryFanfare?.();
    this.clearRunCheckpoint();
    const campaignDefinition = this.getCampaignDefinition();
    const completionRewards = campaignDefinition?.completionRewards || {};
    this.score += Math.max(0, Math.floor(Number(completionRewards.score) || 0));
    const campaignMetaReward = Math.max(
      0,
      Math.floor(Number(completionRewards.metaCoins) || 0)
    );
    this.metaCoins += campaignMetaReward;
    this.runMetaCoinsEarned += campaignMetaReward;
    const conclusionGalleryId = typeof completionRewards.galleryItemId === 'string'
      ? completionRewards.galleryItemId
      : '';
    if (conclusionGalleryId) this.unlockGalleryItem(conclusionGalleryId);
    const finalScoreMultiplier = (Number(this.dailyChallenge?.rules?.scoreMultiplier) || 1)
      * this.getRunModifierProduct('completionScoreMultiplier');
    this.score = Math.max(0, Math.round(this.score * finalScoreMultiplier));
    this.bestScore = Math.max(this.bestScore, this.score);
    const finalWave = this.getCampaignFinalWave();
    this.bestWave = Math.max(this.bestWave, finalWave);
    this.campaignCompletions++;
    this.unlockAchievement('campaign_clear');

    const difficulty = DIFFICULTY_DATA[this.difficulty] || DIFFICULTY_DATA.standard;
    const setSummaryText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };
    setSummaryText('victory-wave-txt', `${finalWave} / ${finalWave}`);
    setSummaryText('victory-kills-txt', this.mutantsKilled);
    setSummaryText('victory-score-txt', this.score);
    setSummaryText('victory-time-txt', this.formatRunTime());
    setSummaryText('victory-meta-txt', `${this.runMetaCoinsEarned} ◆`);
    setSummaryText('victory-difficulty-txt', difficulty.name);
    const victoryTitle = document.getElementById('victory-title');
    const victoryDescription = document.getElementById('victory-description');
    if (victoryTitle) {
      victoryTitle.textContent = campaignDefinition
        ? `${campaignDefinition.finalBossName || 'LE DIXIÈME TRÔNE'} EST NEUTRALISÉE`
        : 'LE LÉVIATHAN EST NEUTRALISÉ';
    }
    if (victoryDescription) {
      victoryDescription.textContent = campaignDefinition
        ? `${campaignDefinition.name} est achevée. Les dix assauts ont été lus, contrés et consignés dans le Codex de Haven.`
        : 'La guerre des Quatre Portes est achevée. Haven survit au Titan Léviathan et reprend le contrôle de ses remparts.';
    }
    const endlessButton = document.getElementById('btn-continue-endless');
    if (endlessButton) {
      endlessButton.hidden = false;
      endlessButton.disabled = false;
    }
    const ending = document.getElementById('victory-ending-copy');
    if (ending) {
      ending.textContent = this.selectedHero.romanceOptIn && this.selectedHero.privateMomentUnlocked
        ? `${this.selectedHero.name} vous retrouve au sommet de Haven. Vos limites et votre signal d’arrêt sont confirmés une dernière fois ; la porte se referme sur un baiser choisi, puis l’épilogue se fond au noir.`
        : `${this.selectedHero.name} vous rejoint au sommet de Haven. Votre victoire scelle une confiance réciproque, sans transformer le pacte militaire en promesse romantique.`;
    }
    this.recordRunHistory({ victory: true });
    this.saveProgress();
    this.openModal('victory-modal');
    const finalBossName = campaignDefinition?.finalBossName || 'Titan Léviathan';
    this.announce(`Campagne ${this.getCampaignDisplayName()} terminée. Haven est sauvée et ${finalBossName} neutralisée.`);
  }

  triggerDailyVictory() {
    if (this.campaignVictoryClaimed || !this.dailyChallenge) return;
    const challenge = this.dailyChallenge;
    const suspendedCampaignState = this.campaignStateBeforeDaily;
    this.campaignVictoryClaimed = true;
    this.campaignVictory = true;
    this.waveIntermissionTimer = 0;
    this.heroAnimationState = 'victory';
    this.heroAnimationTimer = 4.0;
    audio.playVictoryFanfare?.();

    const scoreBonuses = challenge.rules?.scoreBonuses || {};
    const earnedBonuses = [];
    if (this.citadelUntouchedThisRun) {
      const value = Math.max(0, Math.floor(Number(scoreBonuses.citadelUntouched) || 0));
      this.score += value;
      if (value > 0) earnedBonuses.push(`Citadelle intacte +${value}`);
    }
    if (this.defensesSoldThisRun === 0) {
      const value = Math.max(0, Math.floor(Number(scoreBonuses.noDefenseSold) || 0));
      this.score += value;
      if (value > 0) earnedBonuses.push(`Aucune vente +${value}`);
    }
    const completionBonus = Math.max(0, Math.floor(Number(scoreBonuses.allWavesCleared) || 0));
    this.score += completionBonus;
    if (completionBonus > 0) earnedBonuses.push(`Contrat achevé +${completionBonus}`);
    const multiplier = (Number(challenge.rules?.scoreMultiplier) || 1)
      * this.getRunModifierProduct('completionScoreMultiplier');
    this.score = Math.max(0, Math.round(this.score * multiplier));

    const firstClear = !this.completedDailyChallengeIds.includes(challenge.id);
    if (firstClear) {
      this.completedDailyChallengeIds.push(challenge.id);
      this.completedDailyChallengeIds = this.completedDailyChallengeIds.slice(-30);
    }

    const dailySummary = {
      kills: this.mutantsKilled,
      score: this.score,
      time: this.formatRunTime(),
      permanentMetaReward: firstClear ? DAILY_FIRST_CLEAR_META_REWARD : 0
    };
    this.recordRunHistory({
      victory: true,
      mode: 'daily',
      id: `${challenge.id}-${Date.now()}`,
      deferSave: true
    });
    if (suspendedCampaignState) this.restoreGameplayState(suspendedCampaignState);
    this.campaignStateBeforeDaily = null;
    this.lastDailyChallenge = challenge;
    this.dailyRetryAvailable = true;
    if (dailySummary.permanentMetaReward > 0) {
      this.metaCoins += dailySummary.permanentMetaReward;
    }

    const setSummaryText = (id, value) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    };
    setSummaryText('victory-wave-txt', `${CAMPAIGN_FINAL_WAVE} / ${CAMPAIGN_FINAL_WAVE}`);
    setSummaryText('victory-kills-txt', dailySummary.kills);
    setSummaryText('victory-score-txt', dailySummary.score);
    setSummaryText('victory-time-txt', dailySummary.time);
    setSummaryText('victory-meta-txt', `${dailySummary.permanentMetaReward} ◆`);
    setSummaryText('victory-difficulty-txt', 'Contrat quotidien standard');
    setSummaryText('victory-title', 'DÉFI QUOTIDIEN ACCOMPLI');
    setSummaryText(
      'victory-description',
      `${challenge.date} · score final ${dailySummary.score}. ${earnedBonuses.join(' · ') || 'Contrat sécurisé.'}`
    );
    setSummaryText(
      'victory-ending-copy',
      firstClear
        ? `Première réussite du jour : +${DAILY_FIRST_CLEAR_META_REWARD} ◆. Les règles, le héros, le terrain et le deck étaient identiques pour ce contrat.`
        : 'Contrat rejoué : le score est enregistré, sans dupliquer la récompense permanente du jour.'
    );
    const endlessButton = document.getElementById('btn-continue-endless');
    if (endlessButton) {
      endlessButton.hidden = true;
      endlessButton.disabled = true;
    }
    this.saveProgress();
    this.openModal('victory-modal');
    this.announce(`Défi quotidien ${challenge.date} accompli. Score ${dailySummary.score}. Campagne suspendue restaurée.`);
  }

  continueEndlessMode() {
    if (!this.campaignVictory || this.dailyChallenge) return;
    this.endlessMode = true;
    this.runMode = 'endless';
    this.campaignVictory = false;
    this.closeModal('victory-modal', false);
    this.configureWave(this.getCampaignFinalWave() + 1);
    this.showFeedback('Mode infini engagé · les vagues n’ont plus de limite.', '#f59e0b');
    this.saveProgress();
    this.focusBattlefield();
  }

  triggerTowerCompletion() {
    const modal = document.getElementById('tower-complete-modal');
    if (!modal) return;
    const time = document.getElementById('tower-complete-time-txt');
    const score = document.getElementById('tower-complete-score-txt');
    const reward = document.getElementById('tower-complete-reward-txt');
    const description = document.getElementById('tower-complete-description');
    if (time) time.textContent = this.formatRunTime();
    if (score) score.textContent = this.score;
    if (reward) {
      reward.textContent = this.towerCompletionEarnedReward > 0
        ? `${this.towerCompletionEarnedReward} ◆`
        : 'Déjà obtenue';
    }
    if (description) {
      description.textContent = this.towerCompletionEarnedReward > 0
        ? 'La Tour reconnaît votre première maîtrise. Le mutateur final s’effondre et la récompense permanente rejoint l’Armurerie.'
        : 'Les cent étages sont de nouveau sécurisés. La prime de maîtrise est unique ; aucun Crédit Haven supplémentaire n’est attribué.';
    }
    this.openModal(modal);
    this.announce('Tour Infinitum terminée. Les cent étages sont sécurisés.');
  }

  getAffinityThreshold(hero = this.selectedHero) {
    if (!hero || hero.affinityLvl >= 5) return 1;
    return 40 + ((hero.affinityLvl - 1) * 30);
  }

  syncSelectedHeroAffinity() {
    this.affinityXp = this.selectedHero.relationshipXp || 0;
    this.nextAffinityXp = this.getAffinityThreshold(this.selectedHero);
  }

  gainAffinity(amount) {
    this.gainHeroAffinity(this.selectedHero, amount);
  }

  gainHeroAffinity(hero, amount) {
    if (!hero || hero.affinityLvl >= 5) return;
    hero.relationshipXp = (hero.relationshipXp || 0) + amount;
    let threshold = this.getAffinityThreshold(hero);
    let rankChanged = false;
    while (hero.relationshipXp >= threshold && hero.affinityLvl < 5) {
      hero.relationshipXp -= threshold;
      hero.affinityLvl++;
      rankChanged = true;
      audio.playRelationshipCue?.();
      this.showFeedback(`Confiance avec ${hero.name} : rang ${hero.affinityLvl}`, '#ec4899');
      if (hero.affinityLvl >= 2) this.unlockAchievement('harem_lover');
      threshold = this.getAffinityThreshold(hero);
    }
    if (hero === this.selectedHero) this.syncSelectedHeroAffinity();
    if (rankChanged) this.saveProgress();
  }

  gameLoop(timestamp) {
    try {
      if (this.runtimeError) return;
      if (!this.lastTime) this.lastTime = timestamp;
      const dt = Math.min((timestamp - this.lastTime) / 1000, 0.1);
      this.lastTime = timestamp;
      this.refreshGamepadStatus(false);
      this.updateGamepadControls(dt);

      const timeScale = this.isOverdriveActive ? 0.7 : 1.0;

      if (!this.isPaused && !this.requiresPortraitOrientation && !this.isGameOver && !this.campaignVictory) {
        this.update(dt * timeScale);
      }
      const shouldRender = !document.hidden
        && (!this.isPaused || (timestamp - this.lastPausedRenderTime) >= 250);
      if (shouldRender) {
        this.render();
        if (this.isPaused) this.lastPausedRenderTime = timestamp;
      }
    } catch (error) {
      this.handleRuntimeError(error);
    } finally {
      requestAnimationFrame((t) => this.gameLoop(t));
    }
  }

  update(dt) {
    this.runElapsedSeconds += dt;
    if (!this.prefersReducedMotion) this.animationClock += dt;
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - (dt * 28));
    if (this.citadelShieldFlash > 0) this.citadelShieldFlash = Math.max(0, this.citadelShieldFlash - (dt * 2.8));
    if (this.combatComboTimer > 0) {
      this.combatComboTimer = Math.max(0, this.combatComboTimer - dt);
      if (this.combatComboTimer <= 0) this.combatCombo = 0;
    }
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].hitFlashTimer > 0) {
        this.enemies[i].hitFlashTimer = Math.max(0, this.enemies[i].hitFlashTimer - dt);
      }
      if (this.enemies[i].poseTimer > 0) {
        this.enemies[i].poseTimer = Math.max(0, this.enemies[i].poseTimer - dt);
        if (this.enemies[i].poseTimer <= 0) this.enemies[i].poseState = null;
      }
    }
    const citadelDrain = this.getRunModifierMaximum('citadelHpDrainPerSecond');
    if (citadelDrain > 0 && this.invincibleTimer <= 0 && !this.isOverdriveActive) {
      this.damageCitadel(citadelDrain * dt);
    }
    if (this.heroAnimationTimer > 0) {
      this.heroAnimationTimer -= dt;
      if (this.heroAnimationTimer <= 0) {
        this.heroAnimationTimer = 0;
        this.heroAnimationState = 'idle';
      }
    }
    if (this.freezeTimer > 0) this.freezeTimer -= dt;
    if (this.quadDamageTimer > 0) this.quadDamageTimer -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;
    if (this.hostileProjectileFreezeTimer > 0) this.hostileProjectileFreezeTimer -= dt;
    if (this.heroUltimateDefenseDamageTimer > 0) this.heroUltimateDefenseDamageTimer -= dt;
    if (this.selectedHero?.id === 'hana') {
      const chargeMs = Number(this.getHeroKit('hana')?.passive?.modifiers?.idleChargeMs) || 2200;
      this.hanaPassiveChargeTimer += dt;
      if (this.hanaPassiveChargeTimer >= chargeMs / 1000) this.hanaPassiveReady = true;
    }
    if (this.selectedHero?.id === 'aurelia') {
      const modifiers = this.getHeroKit('aurelia')?.passive?.modifiers || {};
      const threshold = Number(modifiers.healthThreshold) || 0.7;
      const regeneration = Number(modifiers.regenerationPerSecond) || 4;
      this.placedTowers.forEach(defense => {
        if (defense.hp / Math.max(1, defense.maxHp) > threshold) return;
        defense.hp = Math.min(defense.maxHp, defense.hp + (regeneration * dt));
      });
    }
    if (this.selectedHero?.id === 'isolde') {
      const modifiers = this.getHeroKit('isolde')?.passive?.modifiers || {};
      this.enemies.forEach(enemy => {
        const isElite = enemy.isBoss || this.isSpecialistEnemy(enemy);
        if (!isElite || enemy.hp / Math.max(1, enemy.maxHp) > Number(modifiers.healthThreshold || 0.5)) return;
        enemy.damageDebuffMultiplier = Math.min(
          Number(enemy.damageDebuffMultiplier) || 1,
          Number(modifiers.enemyDamageMultiplier) || 0.78
        );
        enemy.damageDebuffTimer = Math.max(Number(enemy.damageDebuffTimer) || 0, 0.25);
      });
    }

    if (this.abilityCooldownTimer > 0) {
      this.abilityCooldownTimer -= dt * this.getWeatherAbilityRecharge();
      if (this.abilityCooldownTimer <= 0) {
        this.abilityCooldownTimer = 0;
        const btn = document.getElementById('btn-hero-skill');
        if (btn) {
          btn.disabled = false;
          btn.setAttribute('aria-label', `${this.selectedHero.abilityName}, prêt`);
        }
        this.announce(`${this.selectedHero.abilityName} est de nouveau prête.`);
      } else {
        const btn = document.getElementById('btn-hero-skill');
        if (btn) {
          btn.disabled = true;
          btn.setAttribute('aria-label', `${this.selectedHero.abilityName}, recharge ${Math.ceil(this.abilityCooldownTimer)} secondes`);
        }
      }
    }

    if (this.isOverdriveActive) {
      this.overdriveTimer -= dt;
      if (this.overdriveTimer <= 0) {
        this.isOverdriveActive = false;
        this.frenzyMeter = 0;
        this.updateHUD();
      }
    }

    this.updateTurrets(dt);
    this.updatePlacedTowers(dt);
    this.updateTowerAnimationGhosts(dt);
    this.updateMercenaries(dt);
    this.updatePetDrones(dt);
    this.updateSpawns(dt);
    this.updateProjectiles(dt);
    this.updateEnemyBullets(dt);
    this.updateEnemies(dt);
    this.updateDecoys(dt);
    this.updateHazards(dt);
    this.updateBossHazards(dt);
    this.updateParticles(dt);
    this.updateFloatingTexts(dt);
    this.updateCrates(dt);
    this.updatePowerups(dt);
    this.accessibilityStatusTimer -= dt;
    if (this.accessibilityStatusTimer <= 0) {
      this.updateAccessibleBattlefieldStatus();
      this.accessibilityStatusTimer = 4;
    }
    this.threatReadoutTimer -= dt;
    if (this.threatReadoutTimer <= 0) {
      this.updateThreatReadout();
      this.threatReadoutTimer = 1;
    }

    if (this.citadel.hp <= 0 && this.invincibleTimer <= 0) {
      this.triggerGameOver();
    }
  }

  updateAccessibleBattlefieldStatus() {
    const status = document.getElementById('battlefield-status');
    if (!status) return;
    if (!this.enemies.length) {
      const signature = `${this.wave}:${this.waveActive ? 'active-empty' : 'secured'}`;
      if (signature === this.lastAccessibleThreatSignature) return;
      this.lastAccessibleThreatSignature = signature;
      status.textContent = this.waveActive
        ? `Vague ${this.wave}. Aucune menace actuellement sur le champ.`
        : `Vague ${this.wave} sécurisée.`;
      return;
    }
    const nearest = this.enemies.reduce((closest, enemy) => {
      const distance = Math.hypot(enemy.x - this.citadel.x, enemy.y - this.citadel.y);
      return !closest || distance < closest.distance ? { enemy, distance } : closest;
    }, null);
    const angle = Math.atan2(nearest.enemy.y - this.citadel.y, nearest.enemy.x - this.citadel.x);
    const sectors = ['est', 'sud-est', 'sud', 'sud-ouest', 'ouest', 'nord-ouest', 'nord', 'nord-est'];
    const sectorIndex = Math.round(((angle + (Math.PI * 2)) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
    const bossWarning = nearest.enemy.isBoss ? ` Boss ${nearest.enemy.name}.` : '';
    const effectiveSpeed = nearest.enemy.speed
      * (nearest.enemy.slowTimer > 0 ? (nearest.enemy.slowSpeedMultiplier || 0.45) : 1);
    const remainingDistance = Math.max(0, nearest.distance - this.citadel.radius - nearest.enemy.radius);
    const eta = Math.ceil(remainingDistance / Math.max(1, effectiveSpeed));
    const etaBand = eta <= 5 ? 'imminent' : (eta <= 12 ? 'near' : (eta <= 25 ? 'approaching' : 'far'));
    const countBand = this.enemies.length <= 4 ? this.enemies.length : (this.enemies.length <= 12 ? '5-12' : '13+');
    const citadelBand = Math.max(0, Math.ceil((this.citadel.hp / Math.max(1, this.citadel.maxHp)) * 4));
    const signature = `${this.wave}:${countBand}:${sectorIndex}:${etaBand}:${nearest.enemy.isBoss ? nearest.enemy.type : 'mob'}:${citadelBand}`;
    if (signature === this.lastAccessibleThreatSignature) return;
    this.lastAccessibleThreatSignature = signature;
    status.textContent = `Vague ${this.wave}. ${this.enemies.length} menaces.${bossWarning} Contact estimé dans ${eta} secondes, secteur ${sectors[sectorIndex]}. Citadelle ${Math.max(0, Math.round(this.citadel.hp))} points de vie.`;
  }

  updateThreatReadout() {
    const readout = document.getElementById('mission-threat-txt');
    if (!readout) return;
    if (!this.enemies.length) {
      readout.textContent = this.waveActive ? 'Approches · en observation' : 'Approches · sécurisées';
      readout.dataset.state = 'calm';
      return;
    }

    const nearest = this.enemies.reduce((closest, enemy) => {
      const distance = Math.hypot(enemy.x - this.citadel.x, enemy.y - this.citadel.y);
      return !closest || distance < closest.distance ? { enemy, distance } : closest;
    }, null);
    const sectorLabels = { north: 'nord', east: 'est', south: 'sud', west: 'ouest' };
    const effectiveSpeed = nearest.enemy.speed
      * (nearest.enemy.slowTimer > 0 ? (nearest.enemy.slowSpeedMultiplier || 0.45) : 1);
    const remainingDistance = Math.max(
      0,
      nearest.distance - this.citadel.radius - nearest.enemy.radius
    );
    const eta = Math.ceil(remainingDistance / Math.max(1, effectiveSpeed));
    const sector = sectorLabels[nearest.enemy.spawnSide] || 'multiple';
    readout.textContent = `${nearest.enemy.isBoss ? 'BOSS' : 'Approche'} · ${this.enemies.length} · ${sector} · ${eta} s`;
    readout.dataset.state = nearest.enemy.isBoss ? 'boss' : 'approach';
  }

  updateMercenaries(dt) {
    this.mercenaries.forEach((m, index) => {
      const prevAngle = Number.isFinite(m.angle) ? m.angle : (index * ((Math.PI * 2) / 3));
      m.angle = prevAngle + (dt * 0.42);
      const patrolRadius = 125 + this.citadelOutset + (index * 22);
      m.x = this.citadel.x + Math.cos(m.angle) * patrolRadius;
      m.y = this.citadel.y + Math.sin(m.angle) * patrolRadius;
      if (m.attackAnimationTimer > 0) m.attackAnimationTimer = Math.max(0, m.attackAnimationTimer - dt);
      else m.facingAngle = m.angle + (Math.PI / 2);
      m.timer += dt * 1000;
      if (m.timer >= m.fireRate) {
        const target = this.findTarget(m.x, m.y, m.range);
        if (target) {
          audio.playShoot();
          const angle = Math.atan2(target.y - m.y, target.x - m.x);
          m.facingAngle = angle;
          m.attackAnimationTimer = 0.28;
          [-0.055, 0.055].forEach(spread => {
            this.projectiles.push({
              x: m.x, y: m.y,
              vx: Math.cos(angle + spread) * 700, vy: Math.sin(angle + spread) * 700,
              damage: m.damage, color: '#f59e0b', radius: 4, type: 'bullet'
            });
          });
          if (!this.prefersReducedMotion && this.particles.length < 220) {
            this.particles.push({
              type: 'sprite_fx',
              row: 0,
              x: m.x,
              y: m.y,
              size: 20,
              life: 0.14,
              maxLife: 0.14,
              color: '#f59e0b'
            });
          }
          m.timer -= m.fireRate;
        }
      }
    });
  }

  updatePetDrones(dt) {
    this.petDrones.forEach((d) => {
      d.angle += dt * 1.5;
      d.x = this.citadel.x + Math.cos(d.angle) * (90 + this.citadelOutset);
      d.y = this.citadel.y + Math.sin(d.angle) * (90 + this.citadelOutset);
      if (d.attackAnimationTimer > 0) d.attackAnimationTimer = Math.max(0, d.attackAnimationTimer - dt);

      d.timer += dt * 1000;
      const fireRate = Number(d.fireRate) || 400;
      if (d.timer >= fireRate) {
        const target = this.findTarget(d.x, d.y, 250);
        if (target) {
          audio.playPlasma();
          const angle = Math.atan2(target.y - d.y, target.x - d.x);
          d.attackAnimationTimer = 0.3;
          this.projectiles.push({
            x: d.x, y: d.y,
            vx: Math.cos(angle) * 550, vy: Math.sin(angle) * 550,
            damage: Number(d.damage) || 25, color: '#ec4899', radius: 5, type: 'bullet'
          });
          if (!this.prefersReducedMotion && this.particles.length < 220) {
            this.particles.push({
              type: 'sprite_fx',
              row: 0,
              x: d.x,
              y: d.y,
              size: 20,
              life: 0.14,
              maxLife: 0.14,
              color: '#ec4899'
            });
          }
          d.timer -= fireRate;
        }
      }
    });
  }

  updateTurrets(dt) {
    Object.values(this.weapons).forEach(wp => {
      if (wp.level <= 0) return;

      if (!this.weaponTimers[wp.id]) this.weaponTimers[wp.id] = 0;
      const fireMultiplier = (this.isOverdriveActive ? 3.0 : 1.0) * (this.quadDamageTimer > 0 ? 1.5 : 1.0);
      this.weaponTimers[wp.id] += dt * 1000 * fireMultiplier;

      const rateBonus = Math.min(0.65, this.getEffectiveShopUpgrade('fireRateBonus') * 0.05);
      const rate = Math.max(60, wp.fireRate * (1 - rateBonus));

      if (this.weaponTimers[wp.id] >= rate) {
        const target = this.findTarget(this.citadel.x, this.citadel.y, wp.range + this.citadelOutset);
        if (target) {
          this.fireWeapon(wp, target);
          this.weaponTimers[wp.id] = Math.max(0, this.weaponTimers[wp.id] - rate);
        } else {
          this.weaponTimers[wp.id] = rate;
        }
      }
    });
  }

  // Legion ranks carry their role in `traits`; the founding units carry it in their type.
  isSpecialistEnemy(enemy) {
    return SPECIALIST_ENEMY_TYPES.includes(enemy?.type)
      || Boolean(enemy?.traits?.includes('elite'))
      || (enemy?.type !== 'brute' && Boolean(this.isHeavyEnemy(enemy)));
  }

  isHeavyEnemy(enemy) {
    return enemy?.traits?.includes('heavy')
      || enemy?.traits?.includes('knockback_resistant')
      || ['brute', 'bulwark'].includes(enemy?.type);
  }

  getEnemyControlResistance(enemy, controlType = 'stun') {
    if (!enemy || enemy.dead) return 0;
    if (enemy.isBoss) return controlType === 'displacement' ? 0.15 : 0.25;
    if (this.isHeavyEnemy(enemy)) return controlType === 'displacement' ? 0.3 : 0.55;
    return 1;
  }

  canApplyEnemyControl(enemy) {
    return Boolean(enemy && !enemy.dead && (Number(enemy.ccImmunityTimer) || 0) <= 0);
  }

  applyEnemyStun(enemy, baseDurationSeconds) {
    if (!this.canApplyEnemyControl(enemy)) return 0;
    const duration = Math.max(0, Number(baseDurationSeconds) || 0)
      * this.getEnemyControlResistance(enemy, 'stun');
    if (duration <= 0) return 0;
    enemy.stunTimer = Math.max(Number(enemy.stunTimer) || 0, duration);
    if (enemy.isBoss) enemy.ccImmunityTimer = Math.max(2.4, duration + 1.5);
    return duration;
  }

  displaceEnemy(enemy, sourceX, sourceY, baseDistance, direction = 1) {
    if (!this.canApplyEnemyControl(enemy)) return 0;
    const distance = Math.max(0, Number(baseDistance) || 0)
      * this.getEnemyControlResistance(enemy, 'displacement');
    if (distance <= 0) return 0;
    const angle = Math.atan2((Number(enemy.y) || 0) - sourceY, (Number(enemy.x) || 0) - sourceX);
    enemy.x += Math.cos(angle) * distance * direction;
    enemy.y += Math.sin(angle) * distance * direction;
    return distance;
  }

  updatePlacedTowers(dt) {
    for (let i = this.placedTowers.length - 1; i >= 0; i--) {
      const t = this.placedTowers[i];
      if (t.ultimateInvulnerableTimer > 0) {
        t.ultimateInvulnerableTimer = Math.max(0, t.ultimateInvulnerableTimer - dt);
      }
      const specialization = this.getDefenseSpecializationOptions(t)
        .find(option => option.id === t.specializationId);
      const durabilityDrain = this.getRunModifierMaximum('defenseHpDrainPerSecond')
        + (Number(specialization?.modifiers?.selfDamagePerSecond) || 0);
      if (durabilityDrain > 0 && !(t.ultimateInvulnerableTimer > 0)) {
        t.hp -= durabilityDrain * dt;
        if (t.hp <= 0) {
          this.placedTowers.splice(i, 1);
          this.showFeedback(`${t.name} s’est désintégrée sous la surcharge.`, '#ef4444');
          continue;
        }
      }
      const regeneration = Number(specialization?.modifiers?.regenerationPerSecond) || 0;
      if (regeneration > 0 && t.hp < t.maxHp) {
        t.hp = Math.min(t.maxHp, t.hp + (regeneration * dt));
      }
      const auraSlowMultiplier = Number(specialization?.modifiers?.auraSlowMultiplier) || 0;
      if (auraSlowMultiplier > 0) {
        const auraRadius = t.range * (Number(specialization?.modifiers?.auraRadiusMultiplier) || 1);
        this.getEnemiesInRange(t.x, t.y, auraRadius, t).forEach(enemy => {
          enemy.slowTimer = Math.max(enemy.slowTimer || 0, 0.25);
          enemy.slowSpeedMultiplier = Math.min(
            Number(enemy.slowSpeedMultiplier) || 1,
            auraSlowMultiplier
          );
        });
      }
      const pulseCooldownMs = Number(specialization?.modifiers?.pulseCooldownMs) || 0;
      if (pulseCooldownMs > 0) {
        t.controlPulseTimer = Math.max(0, (Number(t.controlPulseTimer) || 0) - (dt * 1000));
        if (t.controlPulseTimer <= 0) {
          t.controlPulseTimer = pulseCooldownMs;
          const pushDistance = Number(specialization?.modifiers?.enemyPushDistance) || 0;
          this.getEnemiesInRange(t.x, t.y, t.range, t).forEach(enemy => {
            this.displaceEnemy(enemy, t.x, t.y, pushDistance);
          });
          const deflectChance = Number(specialization?.modifiers?.projectileDeflectChance) || 0;
          for (let bulletIndex = this.enemyBullets.length - 1; bulletIndex >= 0; bulletIndex--) {
            const bullet = this.enemyBullets[bulletIndex];
            if (
              Math.hypot(bullet.x - t.x, bullet.y - t.y) <= t.range
              && this.getRunRandom() < deflectChance
            ) {
              this.enemyBullets.splice(bulletIndex, 1);
            }
          }
          this.particles.push({
            type: 'gravity_ring',
            x: t.x,
            y: t.y,
            radius: t.range,
            life: 0.3,
            color: '#67e8f9'
          });
        }
      }
      if (t.abilityBuffTimer > 0) {
        t.abilityBuffTimer -= dt;
        if (t.abilityBuffTimer <= 0) {
          t.abilityBuffTimer = 0;
          this.applyDefenseLevelStats(t, t.level);
        }
      }
      if (t.imperialBuffTimer > 0) {
        t.imperialBuffTimer = Math.max(0, t.imperialBuffTimer - dt);
        if (t.imperialBuffTimer <= 0) t.imperialDamageMultiplier = 1;
      }
      if (t.mindControlledTimer > 0) {
        t.mindControlledTimer = Math.max(0, t.mindControlledTimer - dt);
        t.mindControlPulseTimer = Math.max(0, (Number(t.mindControlPulseTimer) || 0) - dt);
        if (t.mindControlPulseTimer <= 0) {
          t.mindControlPulseTimer = 0.8;
          const allyTarget = this.placedTowers
            .filter(candidate => candidate !== t)
            .sort((left, right) => (
              Math.hypot(left.x - t.x, left.y - t.y)
              - Math.hypot(right.x - t.x, right.y - t.y)
            ))[0];
          if (allyTarget && allyTarget.ultimateInvulnerableTimer <= 0) {
            const betrayalDamage = Math.max(8, Math.round((Number(t.damage) || 18) * 0.32));
            allyTarget.hp -= betrayalDamage;
            this.addFloatingText(`EMPRISE -${betrayalDamage}`, allyTarget.x, allyTarget.y - 28, '#a855f7');
            if (allyTarget.hp <= 0) {
              const allyIndex = this.placedTowers.indexOf(allyTarget);
              if (allyIndex >= 0) this.placedTowers.splice(allyIndex, 1);
              this.showFeedback(`${allyTarget.name} détruite sous l’emprise de Noctis.`, '#a855f7');
            }
          } else if (!this.isOverdriveActive && this.invincibleTimer <= 0) {
            this.damageCitadel(8);
            this.addFloatingText('EMPRISE -8', this.citadel.x, this.citadel.y - 30, '#a855f7');
          }
        }
        t.animationTimer = Math.max(t.animationTimer || 0, 0.12);
        continue;
      }
      const aegisCore = t.level >= 5 && t.prestigeModule === 'egide';
      if (aegisCore && t.hp > 0) t.hp = Math.min(t.maxHp, t.hp + t.maxHp * 0.03 * dt);
      if (t.disabledTimer > 0) {
        t.disabledTimer = Math.max(0, t.disabledTimer - dt * (aegisCore ? 2 : 1));
        t.animationTimer = Math.max(t.animationTimer || 0, 0.12);
        continue;
      }
      if (t.animationTimer > 0) t.animationTimer = Math.max(0, t.animationTimer - dt);
      if (t.type === 'mine' || t.type === 'napalm') {
        if (t.exhaustedUntilNextWave) continue;
        if (t.rearmTimer > 0) {
          t.rearmTimer = Math.max(0, t.rearmTimer - dt);
          continue;
        }
        if (!Number.isFinite(t.remainingCharges)) {
          t.remainingCharges = Math.max(1, Math.floor(Number(specialization?.modifiers?.mineCount) || 1));
        }
        const triggerRadius = t.range
          * (Number(specialization?.modifiers?.triggerRadiusMultiplier) || 1);
        const trigger = this.findTarget(t.x, t.y, triggerRadius, t);
        if (trigger) {
          audio.playExplosion();
          const explosionRadius = t.type === 'napalm'
            ? 90 * (Number(specialization?.modifiers?.fireRadiusMultiplier) || 1)
            : 65 * (Number(specialization?.modifiers?.splashRadiusMultiplier) || 1);
          if (t.type === 'napalm') {
            this.hazards.push({
              x: t.x,
              y: t.y,
              radius: explosionRadius,
              damage: 18 * (t.effectPower || 1),
              life: 5 * (Number(specialization?.modifiers?.burnDurationMultiplier) || 1),
              tickTimer: 0,
              color: '#f97316',
              sourceDefense: t
            });
          }
          // Gameplay resolves immediately; this short visual clone lets the
          // authored trigger and cooldown frames complete without double damage.
          this.towerAnimationGhosts.push({ ...t, animationTimer: 0.34, visualLife: 0.34 });
          this.createExplosion(t.x, t.y, explosionRadius, t.damage, {
            groundOnly: true,
            sourceDefense: t
          });
          const knockback = Number(specialization?.modifiers?.knockbackDistance) || 0;
          if (knockback > 0) {
            this.getEnemiesInRange(t.x, t.y, explosionRadius, t).forEach(enemy => {
              this.displaceEnemy(enemy, t.x, t.y, knockback);
            });
          }
          t.remainingCharges--;
          if (t.remainingCharges <= 0 && Number(specialization?.modifiers?.rearmBetweenWaves) > 0) {
            t.remainingCharges = 0;
            t.exhaustedUntilNextWave = true;
            t.rearmTimer = 0;
          } else if (t.remainingCharges <= 0) this.placedTowers.splice(i, 1);
          else t.rearmTimer = 0.9;
        }
        continue;
      }
      if (t.type === 'barrier' || t.type === 'magnet' || t.type === 'shrine') continue;

      t.timer += dt * 1000 * (this.quadDamageTimer > 0 ? 1.5 : 1);
      const rateBonus = Math.min(0.65, this.getEffectiveShopUpgrade('fireRateBonus') * 0.05);
      const effectiveRate = Math.max(
        70,
        t.fireRate
          * (1 - rateBonus)
          * this.getRunModifierProduct('defenseFireRateMultiplier')
          * this.getDefenseAuraModifiers(t).fireRateMultiplier
      );
      if (t.timer >= effectiveRate) {
        const target = this.findTarget(t.x, t.y, t.range, t);
        if (target) {
          this.fireTower(t, target);
          t.timer = Math.max(0, t.timer - effectiveRate);
        } else {
          t.timer = effectiveRate;
        }
      }
    }
  }

  updateTowerAnimationGhosts(dt) {
    for (let i = this.towerAnimationGhosts.length - 1; i >= 0; i--) {
      const ghost = this.towerAnimationGhosts[i];
      ghost.visualLife -= dt;
      ghost.animationTimer = Math.max(0, ghost.visualLife);
      if (ghost.visualLife <= 0) this.towerAnimationGhosts.splice(i, 1);
    }
  }

  handleRuntimeError(error) {
    this.runtimeError = error instanceof Error ? error : new Error(String(error));
    this.isPaused = true;
    const message = document.getElementById('runtime-error-message');
    if (message) message.textContent = `La partie a été mise en pause : ${this.runtimeError.message}`;
    console.error('Infernal City runtime error:', this.runtimeError);
    this.saveProgress();
    if (this.hasEnteredAdultExperience) this.openModal('runtime-error-modal');
    this.announce('Erreur du système de combat. La partie est en pause.');
  }

  fireTower(t, target) {
    const angle = Math.atan2(target.y - t.y, target.x - t.x);
    const specialization = this.getDefenseSpecializationOptions(t)
      .find(option => option.id === t.specializationId);
    const modifiers = specialization?.modifiers || {};
    const mult = (this.quadDamageTimer > 0 ? 4 : 1)
      * this.getRunModifierProduct('defenseDamageMultiplier')
      * this.getDefenseAuraModifiers(t).damageMultiplier
      * (this.heroUltimateDefenseDamageTimer > 0 ? 1.25 : 1)
      * (t.imperialBuffTimer > 0 ? (Number(t.imperialDamageMultiplier) || 1) : 1);
    const lifesteal = t.abilityBuffTimer > 0 ? (Number(t.abilityLifesteal) || 0) : 0;
    const projectileHeal = t.damage * mult * lifesteal;
    const applyDirectLifesteal = damage => {
      if (lifesteal <= 0) return;
      this.healCitadel(damage * lifesteal);
    };
    t.facingAngle = angle;
    t.animationTimer = 0.34;
    if (!this.prefersReducedMotion && this.particles.length < 220 && ['bullet', 'saw', 'plasma', 'missile', 'rail', 'orbital'].includes(t.type)) {
      this.particles.push({
        type: 'sprite_fx',
        row: 0,
        x: t.x + Math.cos(angle) * 18,
        y: t.y + Math.sin(angle) * 18,
        size: 32,
        life: 0.16,
        maxLife: 0.16,
        color: '#00f0ff'
      });
    }

    if (t.type === 'bullet' || t.type === 'saw') {
      audio.playShoot();
      const pierce = Math.max(
        t.type === 'saw' ? 1 : 0,
        specialization?.id === 'vulcan_cerberus'
          && Number(t.specializationHeat) >= 85 * (Number(modifiers.heatCapacityMultiplier) || 1)
          ? 1
          : 0,
        Math.floor(Number(modifiers.ricochetCount) || 0)
      );
      this.projectiles.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(angle) * 700,
        vy: Math.sin(angle) * 700,
        damage: t.damage * mult,
        color: '#00f0ff',
        radius: t.type === 'saw' ? 7 : 4,
        type: 'bullet',
        visualType: t.type === 'saw' ? 'saw' : undefined,
        pierce,
        ricochetRemaining: Math.max(0, Math.floor(Number(modifiers.ricochetCount) || 0)),
        ricochetDamageMultiplier: Number(modifiers.ricochetDamageMultiplier) || 1,
        returnToSource: Number(modifiers.returnDamageMultiplier) > 0,
        returnDamageMultiplier: Number(modifiers.returnDamageMultiplier) || 1,
        slow: Number(modifiers.slowMultiplier) > 0 ? 1.5 : 0,
        slowSpeedMultiplier: Number(modifiers.slowMultiplier) || undefined,
        heal: projectileHeal,
        sourceDefense: t
      });
    } else if (t.type === 'plasma' || t.type === 'missile') {
      audio.playPlasma();
      const projectileCount = Math.max(1, Math.floor(Number(modifiers.projectileCount) || 1));
      const targets = [target, ...this.getEnemiesInRange(t.x, t.y, t.range, t)
        .filter(enemy => enemy !== target)]
        .slice(0, projectileCount);
      for (let projectileIndex = 0; projectileIndex < projectileCount; projectileIndex++) {
        const projectileTarget = targets[projectileIndex % targets.length] || target;
        const spread = targets.length === 1
          ? (projectileIndex - ((projectileCount - 1) / 2)) * 0.055
          : 0;
        const projectileAngle = Math.atan2(projectileTarget.y - t.y, projectileTarget.x - t.x) + spread;
        const speed = specialization?.id === 'missile_bunker_buster' ? 330 : 450;
        this.projectiles.push({
          x: t.x,
          y: t.y,
          vx: Math.cos(projectileAngle) * speed,
          vy: Math.sin(projectileAngle) * speed,
          damage: t.damage * mult,
          color: '#a855f7',
          radius: 9,
          type: 'plasma_mortar',
          aoe: 70 * (Number(modifiers.splashRadiusMultiplier) || 1),
          heal: projectileHeal,
          sourceDefense: t
        });
      }
    } else if (t.type === 'rail' || t.type === 'orbital') {
      audio.playRailgun();
      const beamCount = Math.max(1, Math.floor(Number(modifiers.beamCount) || 1));
      const beamTargets = [target, ...this.getEnemiesInRange(t.x, t.y, t.range, t)
        .filter(enemy => enemy !== target)]
        .slice(0, beamCount);
      beamTargets.forEach(beamTarget => {
        const beamAngle = Math.atan2(beamTarget.y - t.y, beamTarget.x - t.x);
        const endX = t.x + Math.cos(beamAngle) * t.range;
        const endY = t.y + Math.sin(beamAngle) * t.range;
        this.particles.push({ type: 'rail_beam', x1: t.x, y1: t.y, x2: endX, y2: endY, life: 0.2, color: '#f59e0b' });
        [...this.enemies].forEach(e => {
          if (!this.canDefenseTargetEnemy(t, e)) return;
          if (this.distToSegment({ x: e.x, y: e.y }, { x: t.x, y: t.y }, { x: endX, y: endY }) < e.radius + (12 * (Number(modifiers.splashRadiusMultiplier) || 1))) {
            this.damageEnemyFromDefense(t, e, t.damage * mult);
            applyDirectLifesteal(t.damage * mult);
          }
        });
      });
    } else if (t.type === 'fire') {
      audio.playFlame();
      this.projectiles.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(angle) * 330,
        vy: Math.sin(angle) * 330,
        damage: t.damage * mult,
        color: '#ff2a5f',
        radius: 7,
        life: 0.65 * (Number(modifiers.burnDurationMultiplier) || 1),
        type: 'flame',
        slow: Number(modifiers.slowMultiplier) > 0 ? 2 : 0,
        slowSpeedMultiplier: Number(modifiers.slowMultiplier) || undefined,
        heal: projectileHeal,
        sourceDefense: t
      });
    } else if (t.type === 'tesla') {
      audio.playRailgun();
      const chainTargets = this.getEnemiesInRange(t.x, t.y, t.range, t)
        .sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y))
        .slice(0, 4 + Math.floor(Number(modifiers.chainCountBonus) || 0));
      let previous = { x: t.x, y: t.y };
      chainTargets.forEach((enemy, index) => {
        this.particles.push({ type: 'lightning_arc', x1: previous.x, y1: previous.y, x2: enemy.x, y2: enemy.y, life: 0.16, color: '#38bdf8' });
        const chainDamage = t.damage * mult * (1 - index * 0.14);
        this.damageEnemyFromDefense(t, enemy, chainDamage);
        applyDirectLifesteal(chainDamage);
        if (index === chainTargets.length - 1 && Number(modifiers.stunDurationMs) > 0) {
          this.applyEnemyStun(enemy, Number(modifiers.stunDurationMs) / 1000);
        }
        previous = enemy;
      });
    } else if (t.type === 'cryo') {
      audio.playFreeze();
      this.projectiles.push({ x: t.x, y: t.y, vx: Math.cos(angle) * 470, vy: Math.sin(angle) * 470, damage: t.damage * mult, color: '#67e8f9', radius: 7, type: 'bullet', slow: 2.8, slowSpeedMultiplier: 0.45, heal: projectileHeal, sourceDefense: t });
    } else if (t.type === 'acid') {
      audio.playPlasma();
      this.projectiles.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(angle) * 390,
        vy: Math.sin(angle) * 390,
        damage: t.damage * mult,
        color: '#84cc16',
        radius: 7,
        type: 'acid',
        aoe: 62,
        hazardDuration: 3.2 * (Number(modifiers.durationMultiplier) || 1),
        heal: projectileHeal,
        sourceDefense: t
      });
    } else if (t.type === 'drone') {
      audio.playShoot();
      this.projectiles.push({ x: t.x, y: t.y, vx: Math.cos(angle) * 820, vy: Math.sin(angle) * 820, damage: t.damage * mult, color: '#f0abfc', radius: 4, type: 'bullet', pierce: 1, heal: projectileHeal, sourceDefense: t });
    } else if (t.type === 'gravity') {
      audio.playAbility();
      this.getEnemiesInRange(t.x, t.y, t.range, t).forEach(enemy => {
        const pullDistance = 32 * (Number(modifiers.pullStrengthMultiplier) || 1);
        this.displaceEnemy(enemy, t.x, t.y, pullDistance, -1);
        enemy.gravityPulledUntil = this.runElapsedSeconds + 2.8;
        this.damageEnemyFromDefense(t, enemy, t.damage * mult);
        applyDirectLifesteal(t.damage * mult);
      });
      this.particles.push({ type: 'gravity_ring', x: t.x, y: t.y, radius: t.range, life: 0.35, color: '#a855f7' });
    } else if (t.type === 'siphon') {
      audio.playPlasma();
      const citadelHeal = Number(modifiers.citadelLifesteal) > 0
        ? t.damage * mult * Number(modifiers.citadelLifesteal)
        : 6 * (t.effectPower || 1);
      this.projectiles.push({
        x: t.x,
        y: t.y,
        vx: Math.cos(angle) * 500,
        vy: Math.sin(angle) * 500,
        damage: t.damage * mult,
        color: '#10b981',
        radius: 6,
        type: 'bullet',
        heal: citadelHeal + projectileHeal,
        allyHealRatio: Number(modifiers.allyHealRatio) || 0,
        allyHealRadius: t.range * (Number(modifiers.auraRadiusMultiplier) || 1),
        sourceDefense: t
      });
    } else if (t.type === 'emp') {
      audio.playAbility();
      const chainBonus = Math.floor(Number(modifiers.chainCountBonus) || 0);
      const pulseTargets = this.getEnemiesInRange(t.x, t.y, t.range, t);
      // A cascade jumps between a few close targets instead of pulsing the whole field.
      (chainBonus > 0
        ? pulseTargets.sort((a, b) => Math.hypot(a.x - t.x, a.y - t.y) - Math.hypot(b.x - t.x, b.y - t.y)).slice(0, 2 + chainBonus)
        : pulseTargets
      ).forEach(enemy => {
        this.applyEnemyStun(enemy, 2 * (Number(modifiers.disableDurationMultiplier) || 1));
        this.damageEnemyFromDefense(t, enemy, t.damage * mult);
        applyDirectLifesteal(t.damage * mult);
      });
      this.particles.push({ type: 'gravity_ring', x: t.x, y: t.y, radius: t.range, life: 0.28, color: '#00f0ff' });
      if (!this.prefersReducedMotion && this.particles.length < 220) {
        this.particles.push({ type: 'sprite_fx', row: 3, x: t.x, y: t.y, size: Math.min(180, t.range * 0.9), life: 0.34, maxLife: 0.34, color: '#00f0ff' });
      }
    } else if (t.type === 'sonic') {
      audio.playAbility();
      this.getEnemiesInRange(t.x, t.y, t.range, t).forEach(enemy => {
        const pushDistance = Number(modifiers.knockbackDistance)
          || 38 * (Number(modifiers.knockbackMultiplier) || 1);
        this.displaceEnemy(enemy, t.x, t.y, pushDistance);
        this.damageEnemyFromDefense(t, enemy, t.damage * mult);
        applyDirectLifesteal(t.damage * mult);
      });
      this.particles.push({ type: 'gravity_ring', x: t.x, y: t.y, radius: t.range, life: 0.25, color: '#f59e0b' });
      if (!this.prefersReducedMotion && this.particles.length < 220) {
        this.particles.push({ type: 'sprite_fx', row: 3, x: t.x, y: t.y, size: Math.min(160, t.range * 0.85), life: 0.3, maxLife: 0.3, color: '#f59e0b' });
      }
    }
  }

  canDefenseTargetEnemy(defense, enemy) {
    if (!enemy || enemy.dead) return false;
    if (
      this.isEnemyFlying(enemy)
      && ['mine', 'napalm', 'acid', 'fire', 'barrier'].includes(defense?.type)
    ) return false;
    if (
      enemy.stealthTimer > 0
      && enemy.markedTimer <= 0
      && !(
        this.selectedHero?.id === 'vega'
        && Math.hypot(enemy.x - this.citadel.x, enemy.y - this.citadel.y) <= 260 + this.citadelOutset
      )
    ) return false;
    return true;
  }

  getEnemyPriorityScore(defense, enemy) {
    const priorities = defense?.targetPriorities || [];
    let score = 0;
    priorities.forEach((priority, index) => {
      const weight = (priorities.length - index) * 1000;
      if (priority === enemy.type) score += weight;
      else if (priority === 'boss' && enemy.isBoss) score += weight;
      else if (priority === 'heavy' && this.isHeavyEnemy(enemy)) score += weight;
    });
    return score;
  }

  getEnemiesInRange(x, y, range, defense = null) {
    return this.enemies.filter(enemy => (
      this.canDefenseTargetEnemy(defense, enemy)
      && Math.hypot(enemy.x - x, enemy.y - y) <= range + enemy.radius
    ));
  }

  getDefenseAuraModifiers(defense) {
    let damageMultiplier = 1;
    let fireRateMultiplier = 1;
    this.placedTowers
      .filter(tower => tower !== defense && ['shrine', 'siphon'].includes(tower.type))
      .forEach(support => {
        const specialization = this.getDefenseSpecializationOptions(support)
          .find(option => option.id === support.specializationId);
        const radius = support.range * (Number(specialization?.modifiers?.auraRadiusMultiplier) || 1);
        if (Math.hypot(support.x - defense.x, support.y - defense.y) > radius) return;
        damageMultiplier = Math.max(
          damageMultiplier,
          Number(specialization?.modifiers?.auraDamageMultiplier) || 1
        );
        fireRateMultiplier = Math.min(
          fireRateMultiplier,
          Number(specialization?.modifiers?.auraFireRateMultiplier)
            || Number(specialization?.modifiers?.alliedFireRateMultiplier)
            || 1
        );
      });
    return { damageMultiplier, fireRateMultiplier };
  }

  getShrineDamageMultiplier() {
    return this.placedTowers
      .filter(tower => tower.type === 'shrine')
      .reduce((multiplier, shrine) => {
        const specialization = this.getDefenseSpecializationOptions(shrine)
          .find(option => option.id === shrine.specializationId);
        if (specialization?.id === 'shrine_war_chorus') return multiplier;
        const heroMultiplier = Number(specialization?.modifiers?.heroDamageMultiplier);
        return multiplier * (
          Number.isFinite(heroMultiplier)
            ? heroMultiplier
            : 1 + Math.min(0.8, (shrine.effectPower || 1) * 0.12)
        );
      }, 1);
  }

  getHeroCooldownMultiplier() {
    return this.placedTowers
      .filter(tower => tower.type === 'shrine')
      .reduce((multiplier, shrine) => {
        const specialization = this.getDefenseSpecializationOptions(shrine)
          .find(option => option.id === shrine.specializationId);
        return multiplier * (Number(specialization?.modifiers?.heroCooldownMultiplier) || 1);
      }, 1);
  }

  getSpatialEnemyCandidates() {
    return this.enemies;
  }

  findTarget(x, y, range, defense = null) {
    let nearest = null;
    const seleneRangeMultiplier = (
      defense
      && this.selectedHero?.id === 'selene'
    )
      ? (Number(this.getHeroKit('selene')?.passive?.modifiers?.rangeVsSlowedMultiplier) || 1.14)
      : 1;
    let minDist = range * seleneRangeMultiplier;
    let bestPriority = -1;
    this.enemies.forEach(e => {
      if (!this.canDefenseTargetEnemy(defense, e)) return;
      const dist = Math.hypot(e.x - x, e.y - y);
      const priority = this.getEnemyPriorityScore(defense, e);
      const effectiveRange = range * (e.slowTimer > 0 ? seleneRangeMultiplier : 1);
      if (dist < effectiveRange && (priority > bestPriority || (priority === bestPriority && dist < minDist))) {
        bestPriority = priority;
        minDist = dist;
        nearest = e;
      }
    });
    return nearest;
  }

  fireWeapon(wp, target) {
    const angle = Math.atan2(target.y - this.citadel.y, target.x - this.citadel.x);
    // Batteries fire from the rampart, not from the heart of the city.
    const muzzleX = this.citadel.x + Math.cos(angle) * this.citadelOutset;
    const muzzleY = this.citadel.y + Math.sin(angle) * this.citadelOutset;
    const damageMult = (this.quadDamageTimer > 0 ? 4 : 1) * this.getShrineDamageMultiplier();
    this.heroFacingAngle = angle;
    this.heroAnimationState = 'attack';
    this.heroAnimationTimer = 0.3;

    if (wp.id === 'vulcan') {
      audio.playShoot();
      this.projectiles.push({ x: muzzleX, y: muzzleY, vx: Math.cos(angle) * 750, vy: Math.sin(angle) * 750, damage: wp.damage * wp.level * damageMult, color: this.isOverdriveActive ? '#f59e0b' : '#00f0ff', radius: 4, type: 'bullet', pierce: wp.isEvolved ? 2 : 0 });
    } else if (wp.id === 'plasma') {
      audio.playPlasma();
      this.projectiles.push({ x: muzzleX, y: muzzleY, vx: Math.cos(angle) * 450, vy: Math.sin(angle) * 450, damage: wp.damage * wp.level * damageMult, color: '#a855f7', radius: 11, type: 'plasma_mortar', aoe: wp.isEvolved ? 150 : 85 });
    } else if (wp.id === 'railgun') {
      audio.playRailgun();
      // Odin's Lance really crosses the whole battlefield once a target is in range.
      const reach = wp.isEvolved ? 1600 : wp.range;
      const endX = muzzleX + Math.cos(angle) * reach;
      const endY = muzzleY + Math.sin(angle) * reach;
      this.particles.push({ type: 'rail_beam', x1: muzzleX, y1: muzzleY, x2: endX, y2: endY, life: 0.25, color: wp.isEvolved ? '#f59e0b' : '#00f0ff' });
      [...this.enemies].forEach(e => {
        if (this.distToSegment({ x: e.x, y: e.y }, { x: muzzleX, y: muzzleY }, { x: endX, y: endY }) < e.radius + 14) {
          this.damageEnemy(e, wp.damage * wp.level * damageMult);
        }
      });
    } else if (wp.id === 'flamethrower') {
      audio.playFlame();
      for (let i = 0; i < (wp.isEvolved ? 5 : 3); i++) {
        const spread = (this.getRunRandom() - 0.5) * (wp.isEvolved ? 0.8 : 0.4);
        this.projectiles.push({ x: muzzleX, y: muzzleY, vx: Math.cos(angle + spread) * 320, vy: Math.sin(angle + spread) * 320, damage: wp.damage * wp.level * damageMult, color: wp.isEvolved ? '#38bdf8' : '#ff2a5f', radius: 6, life: 0.5, type: 'flame' });
      }
    }
  }

  updateSpawns(dt) {
    SPAWN_GATE_SECTORS.forEach(side => {
      this.spawnGatePulses[side] = Math.max(0, (this.spawnGatePulses[side] || 0) - dt);
    });
    if (this.campaignVictory || this.runMode === 'hunt_complete') return;
    if (!this.waveActive) {
      this.waveIntermissionTimer -= dt;
      const statusSecond = Math.max(0, Math.ceil(this.waveIntermissionTimer));
      if (statusSecond !== this.lastWaveStatusSecond) {
        this.lastWaveStatusSecond = statusSecond;
        this.updateHUD();
      }
      if (this.waveIntermissionTimer <= 0) this.advanceWave();
      return;
    }

    if (this.enemiesSpawnedThisWave >= this.waveSpawnTarget) {
      if (this.enemies.length === 0) this.completeWave();
      return;
    }

    if (this.waveSpawnQueue.length > 0) {
      this.waveSpawnElapsedMs += dt * 1000;
      while (
        this.waveSpawnQueue.length > 0
        && this.waveSpawnQueue[0].atMs <= this.waveSpawnElapsedMs
      ) {
        this.spawnMutant(this.waveSpawnQueue.shift());
      }
      return;
    }

    this.spawnTimer += dt;
    const mutatorRate = this.getActiveRunMutators().some(mutator => ['swarm', 'long_march'].includes(mutator.id)) ? 0.68 : 1;
    const spawnInterval = Math.max(0.32, (2.0 - (this.wave * 0.09)) * mutatorRate);

    if (this.spawnTimer >= spawnInterval) {
      this.spawnTimer = Math.max(0, this.spawnTimer - spawnInterval);
      this.spawnMutant();
    }
  }

  chooseFallbackEnemyType() {
    const roll = this.getRunRandom();
    if (this.wave >= 12 && roll < 0.12) return 'artillery';
    if (this.wave >= 9 && roll < 0.24) return 'bulwark';
    if (this.wave >= 7 && roll < 0.38) return 'splitter';
    if (this.wave >= 4 && roll < 0.53) return 'flying';
    if (roll < 0.68) return 'runner';
    if (roll < 0.82) return 'brute';
    return 'swarmer';
  }

  spawnMutant(spawnSpec = null) {
    let spec = spawnSpec;
    if (!spec && this.waveSpawnQueue.length > 0) spec = this.waveSpawnQueue.shift();
    const bossDue = !spec
      && this.wave % 5 === 0
      && !this.bossSpawnedThisWave
      && this.enemiesSpawnedThisWave >= this.waveSpawnTarget - 1;
    if (!spec) {
      let type = this.chooseFallbackEnemyType();
      if (bossDue) {
        type = this.isTowerMode
          ? 'hellwarden'
          : (this.wave % 15 === 0 ? 'leviathan' : (this.wave % 10 === 0 ? 'carmilla' : 'vespera'));
      }
      spec = {
        type,
        routeIndex: this.nextSpawnGateIndex % Math.max(1, this.spawnRoutes.length),
        boss: bossDue
      };
    }
    if (['vespera', 'carmilla'].includes(spec.type) && HERO_CLASSES[spec.type]?.allied) {
      spec = { ...spec, type: 'hellwarden', boss: true };
    }
    return this.spawnEnemy(spec.type, spec.routeIndex, {
      isBoss: spec.boss,
      countForWave: true
    });
  }

  spawnEnemy(type = 'swarmer', routeIndex = 0, options = {}) {
    const routes = this.spawnRoutes.length > 0
      ? this.spawnRoutes
      : EXPANSION_FALLBACK.worldLayouts.convergence.spawnRoutes
        .map((route, index) => this.normalizeSpawnRoute(route, index));
    const normalizedRouteIndex = Math.abs(Math.floor(Number(routeIndex) || 0)) % routes.length;
    const route = routes[normalizedRouteIndex];
    const start = {
      x: Number.isFinite(options.x) ? options.x : route.polyline[0].x,
      y: Number.isFinite(options.y) ? options.y : route.polyline[0].y
    };
    const bossDefinition = this.getBossDefinition(type);
    if (this.hasEnteredAdultExperience) this.ensureEnemySprite(type);
    const definition = bossDefinition || EXPANSION?.enemyDefinitions?.[type];
    const isFlyingSpecialist = type === 'flying' || definition?.baseType === 'flying';
    const stats = definition?.stats || {};
    const scale = 1 + (Math.max(0, this.wave - 1) * 0.1);
    let hp = (Number(stats.hp) || 45) * scale;
    let speed = Number(stats.speed) || (90 + this.getRunRandom() * 30);
    let radius = Number(stats.radius) || 14;
    let damage = Number(stats.damage) || 8;
    let color = '#ff2a5f';
    let name = definition?.name || 'Démon d’essaim';
    const bossTypes = ['vespera', 'carmilla', 'leviathan', 'hellwarden'];
    const isBoss = options.isBoss === true || bossTypes.includes(type) || Boolean(bossDefinition);
    let recruitableBossId = null;

    if (type === 'leviathan') {
      audio.playDragonRoar();
      hp = 4500 + (this.wave * 800); speed = 35; radius = 75; damage = 80;
      color = '#ec4899'; name = 'MEGA-BOSS TITAN LÉVIATHAN';
    } else if (type === 'vespera') {
      hp = 900 + (this.wave * 350); speed = 45; radius = 42; damage = 40;
      color = '#f59e0b'; name = 'Boss Vespera'; recruitableBossId = 'vespera';
    } else if (type === 'carmilla') {
      hp = 1600 + (this.wave * 500); speed = 50; radius = 48; damage = 45;
      color = '#ff2a5f'; name = 'Reine Carmilla'; recruitableBossId = 'carmilla';
    } else if (type === 'hellwarden') {
      hp = 1100 + (this.wave * 420); speed = 52; radius = 44; damage = 45;
      color = '#f97316'; name = 'Gardienne Infernale';
    } else if (bossDefinition) {
      color = bossDefinition.color || '#ec4899';
      name = bossDefinition.name || bossDefinition.title || type;
      recruitableBossId = bossDefinition.recruitment?.available === true ? type : null;
    } else if (type === 'runner') color = '#00f0ff';
    else if (type === 'brute') color = '#a855f7';
    else if (isFlyingSpecialist) color = '#38bdf8';
    else if (type === 'bulwark') color = '#67e8f9';
    else if (type === 'artillery') color = '#f97316';
    else if (type === 'splitter') color = '#84cc16';

    const difficulty = DIFFICULTY_DATA[this.difficulty] || DIFFICULTY_DATA.standard;
    hp *= difficulty.enemyHp;
    speed *= difficulty.enemySpeed;
    this.getActiveRunMutators().forEach(mutator => {
      const modifiers = mutator.modifiers || {};
      if (mutator.id === 'armored') hp *= 1.65;
      if (mutator.id === 'haste') speed *= 1.35;
      hp *= Number(modifiers.enemyHpMultiplier) || 1;
      if (isFlyingSpecialist) {
        hp *= Number(modifiers.flyingHpMultiplier) || 1;
        speed *= Number(modifiers.flyingSpeedMultiplier) || 1;
      }
      if (this.dailyChallenge ? ['brute', 'bulwark'].includes(type) : this.isHeavyEnemy({ type, traits: definition?.traits })) {
        hp *= Number(modifiers.heavyHpMultiplier) || 1;
        speed *= Number(modifiers.heavySpeedMultiplier) || 1;
      }
    });
    // A longer route is represented as slower progress along the authored
    // polyline so enemies remain aligned with the visible portals and roads.
    speed /= this.getRunModifierProduct('routeLengthMultiplier');
    if (type === 'artillery') {
      damage *= this.getRunModifierProduct('artilleryDamageMultiplier');
    }
    if (Number.isFinite(options.hpMultiplier)) hp *= options.hpMultiplier;
    if (isBoss && !this.activeBossHuntId && !this.dailyChallenge && !this.isTowerMode && !this.endlessMode) {
      const scheduled = this.getCampaignDefinition()?.bossSchedule?.find?.(entry => entry.bossId === type && entry.wave === this.wave);
      hp *= Number(scheduled?.hpMultiplier) || 1;
    }
    const enemy = {
      x: start.x,
      y: start.y,
      hp,
      maxHp: hp,
      speed,
      baseSpeed: speed,
      damage,
      authoredReward: Math.max(0, Math.floor(Number(stats.reward) || 0)),
      radius,
      color,
      name,
      isBoss,
      isLeviathan: type === 'leviathan',
      type,
      traits: Array.isArray(definition?.traits) ? [...definition.traits] : [],
      bossDefinitionId: bossDefinition?.id || null,
      bossRewards: bossDefinition?.rewards ? { ...bossDefinition.rewards } : null,
      recruitableBossId,
      spawnSide: route.side,
      routeId: route.id,
      routeIndex: normalizedRouteIndex,
      routePolyline: route.polyline.map(point => ({ ...point })),
      waypointIndex: Number.isFinite(options.waypointIndex) ? options.waypointIndex : 1,
      facingAngle: Math.atan2(this.citadel.y - start.y, this.citadel.x - start.x),
      animationPhase: this.getRunRandom() * 8,
      attackAnimationTimer: 0,
      hitAnimationTimer: 0,
      bulletTimer: 0,
      contactTimer: 0,
      attackCooldown: Math.max(0.25, (Number(stats.attackCooldownMs) || 900) / 1000),
      stunTimer: 0,
      ccImmunityTimer: 0,
      slowTimer: 0,
      slowSpeedMultiplier: 1,
      markedTimer: 0,
      markedDamageTakenMultiplier: 1,
      armorBreakTimer: 0,
      armorBreakMultiplier: 1,
      resonanceStacks: 0,
      dead: false,
      bossPhase: isBoss ? 1 : 0,
      telegraphTimer: isBoss ? 0.8 : 0,
      patternIndex: 0,
      shield: type === 'bulwark' ? (Number(definition?.shield?.capacity) || 420) : 0,
      maxShield: type === 'bulwark' ? (Number(definition?.shield?.capacity) || 420) : 0,
      auraRadius: type === 'bulwark' ? (Number(definition?.aura?.radius) || 105) : 0,
      auraDamageReduction: type === 'bulwark'
        ? (Number(definition?.aura?.alliedDamageReduction) || 0.18)
        : 0,
      siegeTimer: 0,
      siegeDeployTimer: type === 'artillery'
        ? (Number(definition?.siege?.deploymentTimeMs) || 900) / 1000
        : 0
    };
    if (options.countForWave !== false) this.enemiesSpawnedThisWave++;
    if (isBoss) {
      this.bossSpawnedThisWave = true;
      enemy.poseState = 'intro';
      enemy.poseTimer = 1.6;
      audio.playBossAlert?.();
      this.addCameraShake(9);
      if (!this.prefersReducedMotion && this.particles.length < 220) {
        this.particles.push({
          type: 'gravity_ring',
          x: enemy.x,
          y: enemy.y,
          radius: 28,
          maxRadius: 190,
          life: 0.6,
          maxLife: 0.6,
          color: enemy.color || '#ff2a5f'
        });
      }
      this.showTacticalBanner(
        'ALERTE SOUVERAINE',
        String(enemy.name || 'MENACE MAJEURE').toUpperCase(),
        'Signature hostile détectée sur les approches',
        'danger',
        3200
      );
      this.showCommanderComms('boss');
    }
    this.nextSpawnGateIndex = (normalizedRouteIndex + 1) % routes.length;
    this.spawnGatePulses[route.side] = 0.82;
    this.enemies.push(enemy);
    if (enemy.bossDefinitionId && options.suppressCinematic !== true) {
      this.queueBossCinematic(enemy.bossDefinitionId, 'intro');
    }
    this.updateHUD();
    return enemy;
  }

  updateProjectiles(dt) {
    const cullBounds = this.getApproachCullBounds(BATTLEFIELD_PROJECTILE_PADDING);
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      if (p.type === 'flame') {
        p.life -= dt;
        if (!(p.hitEnemies instanceof Set)) p.hitEnemies = new Set();
        if (p.life <= 0) { this.projectiles.splice(i, 1); continue; }
      }

      if (p.x < cullBounds.left || p.x > cullBounds.right || p.y < cullBounds.top || p.y > cullBounds.bottom) {
        this.projectiles.splice(i, 1);
        continue;
      }

      const collisionCandidates = typeof this.getSpatialEnemyCandidates === 'function'
        ? this.getSpatialEnemyCandidates(
          p.x,
          p.y,
          Math.max(160, Number(p.radius) || 0)
        )
        : this.enemies;
      for (let j = collisionCandidates.length - 1; j >= 0; j--) {
        const e = collisionCandidates[j];
        if (e.dead) continue;
        if (p.type === 'flame' && p.hitEnemies.has(e)) continue;
        if (p.hitEnemies instanceof Set && p.hitEnemies.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
          if (p.type === 'flame') p.hitEnemies.add(e);
          this.emitTacticalProjectileImpact?.(p, e);
          this.damageEnemyFromDefense(p.sourceDefense, e, p.damage);
          if (p.type === 'flame') this.applyRinArmorBreak(e);
          if (p.slow) {
            e.slowTimer = Math.max(
              e.slowTimer || 0,
              p.slow * this.getRunModifierProduct('slowDurationMultiplier')
            );
            e.slowSpeedMultiplier = Math.min(
              Number(e.slowSpeedMultiplier) || 1,
              Number(p.slowSpeedMultiplier) || 0.45
            );
          }
          if (p.heal) {
            this.healCitadel(p.heal);
            this.updateHUD();
          }
          if (p.allyHealRatio > 0 && p.sourceDefense) {
            this.placedTowers.forEach(defense => {
              if (
                defense === p.sourceDefense
                || Math.hypot(defense.x - p.sourceDefense.x, defense.y - p.sourceDefense.y)
                  > (Number(p.allyHealRadius) || p.sourceDefense.range)
              ) return;
              defense.hp = Math.min(
                defense.maxHp,
                defense.hp + (p.damage * p.allyHealRatio)
              );
            });
          }

          if (p.type === 'plasma_mortar') {
            audio.playExplosion();
            this.createExplosion(p.x, p.y, p.aoe, p.damage * 0.7, {
              sourceDefense: p.sourceDefense
            });
            const plasmaSpec = this.getDefenseSpecializationOptions(p.sourceDefense)
              .find(option => option.id === p.sourceDefense?.specializationId);
            if (plasmaSpec?.id === 'plasma_nova') {
              this.hazards.push({
                x: p.x,
                y: p.y,
                radius: p.aoe * 0.82,
                initialRadius: p.aoe * 0.82,
                damage: Math.max(2, p.damage * 0.16 * (Number(plasmaSpec.modifiers?.burnDamageMultiplier) || 1)),
                life: 3.5,
                tickTimer: 0,
                color: '#c026d3',
                sourceDefense: p.sourceDefense
              });
            }
            this.projectiles.splice(i, 1);
            break;
          } else if (p.type === 'acid') {
            const matchingHazards = this.hazards
              .map((hazard, index) => ({ hazard, index }))
              .filter(entry => entry.hazard.sourceDefense === p.sourceDefense && entry.hazard.sourceDefense?.type === 'acid');
            while (matchingHazards.length >= 3) {
              const oldest = matchingHazards.shift();
              this.hazards.splice(oldest.index, 1);
              matchingHazards.forEach(entry => { if (entry.index > oldest.index) entry.index--; });
            }
            this.hazards.push({ x: p.x, y: p.y, radius: p.aoe, initialRadius: p.aoe, damage: Math.max(2, p.damage * 0.22), life: Number(p.hazardDuration) || 3.2, tickTimer: 0, color: '#84cc16', sourceDefense: p.sourceDefense });
            this.createExplosion(p.x, p.y, p.aoe, p.damage * 0.35, {
              sourceDefense: p.sourceDefense
            });
            this.projectiles.splice(i, 1);
            break;
          } else if (p.type === 'bullet') {
            if (p.ricochetRemaining > 0 && p.sourceDefense?.type === 'saw') {
              if (!(p.hitEnemies instanceof Set)) p.hitEnemies = new Set();
              p.hitEnemies.add(e);
              const nextTarget = this.enemies
                .filter(candidate => !candidate.dead && !p.hitEnemies.has(candidate))
                .sort((left, right) => (
                  Math.hypot(left.x - p.x, left.y - p.y)
                  - Math.hypot(right.x - p.x, right.y - p.y)
                ))[0];
              if (nextTarget) {
                const ricochetAngle = Math.atan2(nextTarget.y - p.y, nextTarget.x - p.x);
                const speed = Math.max(1, Math.hypot(p.vx, p.vy));
                p.vx = Math.cos(ricochetAngle) * speed;
                p.vy = Math.sin(ricochetAngle) * speed;
                p.damage *= Number(p.ricochetDamageMultiplier) || 1;
                p.ricochetRemaining--;
                break;
              }
            }
            if (p.returnToSource && !p.returning && p.sourceDefense) {
              const returnAngle = Math.atan2(p.sourceDefense.y - p.y, p.sourceDefense.x - p.x);
              const speed = Math.max(1, Math.hypot(p.vx, p.vy));
              p.vx = Math.cos(returnAngle) * speed;
              p.vy = Math.sin(returnAngle) * speed;
              p.damage *= Number(p.returnDamageMultiplier) || 1;
              p.returning = true;
              p.pierce = Math.max(1, Number(p.pierce) || 0);
              break;
            }
            if (p.pierce && p.pierce > 0) { p.pierce--; }
            else { this.projectiles.splice(i, 1); break; }
          }
        }
      }
    }
  }

  updateEnemyBullets(dt) {
    if (this.hostileProjectileFreezeTimer > 0) return;
    const cullBounds = this.getApproachCullBounds(BATTLEFIELD_PROJECTILE_PADDING);
    for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
      const b = this.enemyBullets[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      const interceptionField = this.decoys.find(decoy => (
        (decoy.shieldHp > 0 || decoy.projectileInterceptions > 0)
        && Math.hypot(decoy.x - b.x, decoy.y - b.y) <= decoy.radius + b.radius
      ));
      if (interceptionField) {
        if (interceptionField.projectileInterceptions > 0) {
          interceptionField.projectileInterceptions--;
          if (this.selectedHero?.id === 'mircalla') {
            const modifiers = this.getHeroKit('mircalla')?.passive?.modifiers || {};
            const maximumCharge = Number(modifiers.maximumCharge) || 40;
            this.mircallaRetaliationCharge = Math.min(
              maximumCharge,
              (Number(this.mircallaRetaliationCharge) || 0)
                + (Number(modifiers.chargePerIntercept) || 5)
            );
            if (this.mircallaRetaliationCharge >= maximumCharge) {
              const retaliationTarget = this.enemies
                .filter(enemy => !enemy.dead)
                .sort((left, right) => (
                  Math.hypot(left.x - interceptionField.x, left.y - interceptionField.y)
                  - Math.hypot(right.x - interceptionField.x, right.y - interceptionField.y)
                ))[0];
              if (retaliationTarget) {
                this.damageEnemy(
                  retaliationTarget,
                  maximumCharge * (Number(modifiers.retaliationDamagePerCharge) || 4)
                );
              }
              this.mircallaRetaliationCharge = 0;
            }
          }
        } else {
          interceptionField.shieldHp -= b.damage;
        }
        this.enemyBullets.splice(i, 1);
        continue;
      }

      const impactedDefense = this.placedTowers.find(defense => (
        Math.hypot(defense.x - b.x, defense.y - b.y) < defense.radius + b.radius
      ));
      if (impactedDefense) {
        if (impactedDefense.ultimateInvulnerableTimer > 0) {
          this.enemyBullets.splice(i, 1);
          continue;
        }
        const impactSpecialization = this.getDefenseSpecializationOptions(impactedDefense)
          .find(option => option.id === impactedDefense.specializationId);
        const reflectChance = Number(impactSpecialization?.modifiers?.projectileReflectChance) || 0;
        if (
          b.sourceType === 'artillery'
          && b.sourceEnemy
          && !b.sourceEnemy.dead
          && this.getRunRandom() < reflectChance
        ) {
          const reflectedDamage = b.damage
            * (Number(impactSpecialization?.modifiers?.reflectedDamageMultiplier) || 1);
          this.damageEnemy(b.sourceEnemy, reflectedDamage);
          this.showFeedback('Miroir Aegis · obus renvoyé', '#67e8f9');
          this.enemyBullets.splice(i, 1);
          continue;
        }

        const splashRadius = Math.max(0, Number(b.splashRadius) || 0);
        const affectedDefenses = splashRadius > 0
          ? this.placedTowers.filter(defense => (
            Math.hypot(defense.x - impactedDefense.x, defense.y - impactedDefense.y) <= splashRadius
          ))
          : [impactedDefense];
        affectedDefenses.forEach(defense => {
          const defenseSpecialization = this.getDefenseSpecializationOptions(defense)
            .find(option => option.id === defense.specializationId);
          const damageTakenMultiplier = Number(defenseSpecialization?.modifiers?.damageTakenMultiplier) || 1;
          const impactDamage = Math.max(1, Math.round(b.damage * damageTakenMultiplier));
          defense.hp -= impactDamage;
          const stunDuration = Math.max(0, Number(b.stunDuration) || 0);
          if (stunDuration > 0) {
            if ((Number(defense.stunIgnoresRemaining) || 0) > 0) {
              defense.stunIgnoresRemaining--;
              this.addFloatingText('AEGIS', defense.x, defense.y - 38, '#67e8f9');
            } else {
              defense.disabledTimer = Math.max(
                Number(defense.disabledTimer) || 0,
                stunDuration
              );
            }
          }
          this.addFloatingText(`-${Math.max(1, Math.round(impactDamage))}`, defense.x, defense.y - 24, '#fca5a5');
        });
        for (let defenseIndex = this.placedTowers.length - 1; defenseIndex >= 0; defenseIndex--) {
          const defense = this.placedTowers[defenseIndex];
          if (defense.hp > 0) continue;
          this.placedTowers.splice(defenseIndex, 1);
          this.showFeedback(`${defense.name} détruite par un bombardement.`, '#ef4444');
        }
        if (
          splashRadius > 0
          && Math.hypot(this.citadel.x - impactedDefense.x, this.citadel.y - impactedDefense.y)
            <= splashRadius + this.citadel.radius
          && !this.isOverdriveActive
          && this.invincibleTimer <= 0
        ) {
          this.damageCitadel(Math.round(b.damage * 0.65));
          this.updateHUD();
        }
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (Math.hypot(this.citadel.x - b.x, this.citadel.y - b.y) < this.citadel.radius + b.radius) {
        if (!this.isOverdriveActive && this.invincibleTimer <= 0) {
          const volleyMultiplier = Number.isFinite(b.bossPhase)
            ? (Number(this.getCampaignDefinition()?.citadelVolleyMultiplier) || 1)
            : 1;
          const impact = b.damage * volleyMultiplier;
          this.damageCitadel(impact);
          audio.playHurtVoice();
          this.addFloatingText(`-${Math.max(1, Math.round(impact))}`, this.citadel.x, this.citadel.y - 30, '#ff2a5f');
          this.updateHUD();
        }
        this.enemyBullets.splice(i, 1);
        continue;
      }

      if (b.x < cullBounds.left || b.x > cullBounds.right || b.y < cullBounds.top || b.y > cullBounds.bottom) {
        this.enemyBullets.splice(i, 1);
      }
    }
  }

  getEnemyRouteTarget(enemy) {
    const points = enemy?.routePolyline;
    if (!Array.isArray(points) || points.length === 0) {
      return { x: this.citadel.x, y: this.citadel.y };
    }
    const waypointIndex = Math.max(0, Math.min(points.length - 1, enemy.waypointIndex || 0));
    return points[waypointIndex] || { x: this.citadel.x, y: this.citadel.y };
  }

  advanceEnemyWaypoint(enemy, threshold = 12) {
    const points = enemy?.routePolyline;
    if (!Array.isArray(points) || points.length === 0) return false;
    let target = this.getEnemyRouteTarget(enemy);
    let advanced = false;
    while (
      enemy.waypointIndex < points.length - 1
      && Math.hypot(target.x - enemy.x, target.y - enemy.y) <= threshold + enemy.radius
    ) {
      enemy.waypointIndex++;
      target = this.getEnemyRouteTarget(enemy);
      advanced = true;
    }
    return advanced;
  }

  updateBossPhase(boss) {
    if (!boss?.isBoss || boss.dead) return 0;
    const hpRatio = Math.max(0, boss.hp / Math.max(1, boss.maxHp));
    const bossDefinition = this.getBossDefinition(boss.type);
    const authoredPhases = bossDefinition?.phases;
    const nextPhase = Array.isArray(authoredPhases)
      ? authoredPhases.reduce(
        (phaseNumber, phase) => (
          hpRatio <= Number(phase.threshold) ? Math.max(phaseNumber, phase.number) : phaseNumber
        ),
        1
      )
      : (hpRatio <= BOSS_PHASE_THRESHOLDS[1]
        ? 3
        : (hpRatio <= BOSS_PHASE_THRESHOLDS[0] ? 2 : 1));
    if (nextPhase > (boss.bossPhase || 1)) {
      boss.bossPhase = nextPhase;
      boss.poseState = 'phase_shift';
      boss.poseTimer = 1.5;
      boss.telegraphTimer = boss.type === 'leviathan' ? 1.35 : 0.9;
      boss.patternIndex = 0;
      const patternNames = {
        vespera: ['Couronne abyssale', 'Portes du vide', 'Éclipse impériale'],
        carmilla: ['Saigne-lune', 'Danse des lances', 'Banquet écarlate'],
        leviathan: ['Souffle du titan', 'Marée cataclysmique', 'Extinction']
      };
      const patternName = authoredPhases?.[nextPhase - 1]?.name
        || patternNames[boss.type]?.[nextPhase - 1]
        || `Phase ${nextPhase}`;
      this.showFeedback(`${boss.name} · ${patternName}`, boss.color);
      this.particles.push({
        type: 'gravity_ring',
        x: boss.x,
        y: boss.y,
        radius: boss.radius * (2 + nextPhase),
        life: boss.telegraphTimer,
        color: boss.color
      });
      if (nextPhase === 2 || nextPhase === 3) {
        this.addCameraShake(8);
        audio.playBossAlert?.();
        if (!this.prefersReducedMotion && this.particles.length < 220) {
          this.particles.push({
            type: 'sprite_fx',
            row: 3,
            x: boss.x,
            y: boss.y,
            size: Math.min(200, boss.radius * (2.2 + nextPhase * 0.4)),
            life: 0.36,
            maxLife: 0.36,
            color: boss.color
          });
        }
        this.showTacticalBanner(
          'ESCALADE SOUVERAINE',
          `${boss.name} · PHASE ${boss.bossPhase}`,
          'Intensification des motifs d’attaque',
          'danger',
          2400
        );
      }
      this.applyBossSignature(boss, bossDefinition, nextPhase, 'phase');
    }
    return boss.bossPhase;
  }

  applyBossSignature(boss, definition, phase = 1, trigger = 'pattern') {
    if (!boss || !definition) return null;
    const result = { mechanic: definition.signature?.mechanic || definition.id, affected: 0 };
    const selectInvestedDefenses = count => this.placedTowers
      .slice()
      .sort((left, right) => (right.investedCost || 0) - (left.investedCost || 0))
      .slice(0, count);

    if (definition.id === 'xyra' && trigger === 'phase') {
      const restored = Math.min(boss.maxHp * 0.09, Math.max(0, boss.maxHp - boss.hp));
      boss.hp += restored;
      boss.shield = Math.max(Number(boss.shield) || 0, boss.maxHp * (0.08 + (phase * 0.02)));
      boss.maxShield = Math.max(Number(boss.maxShield) || 0, boss.shield);
      result.affected = Math.round(restored + boss.shield);
    } else if (definition.id === 'ossuary' && trigger === 'phase') {
      const shield = boss.maxHp * (0.12 + (phase * 0.04));
      boss.shield = Math.max(Number(boss.shield) || 0, shield);
      boss.maxShield = Math.max(Number(boss.maxShield) || 0, shield);
      result.affected = Math.round(shield);
    } else if (definition.id === 'nhalzara' && trigger === 'phase') {
      const angle = (phase * 2.399) % (Math.PI * 2);
      boss.x = Math.max(50, Math.min(this.worldWidth - 50, this.citadel.x + Math.cos(angle) * (360 + this.citadelOutset)));
      boss.y = Math.max(50, Math.min(this.worldHeight - 50, this.citadel.y + Math.sin(angle) * (250 + this.citadelOutset)));
      boss.telegraphTimer = Math.max(Number(boss.telegraphTimer) || 0, 1.1);
      result.affected = 1;
    } else if (definition.id === 'astarra' && (trigger === 'phase' || boss.patternIndex % 2 === 0)) {
      this.bossHazards.push({
        x: boss.x,
        y: boss.y,
        radius: 105 + (phase * 18),
        damage: 12 + (phase * 5),
        life: 4.8,
        tickTimer: 0,
        color: boss.color,
        sourceType: boss.type,
        label: 'AURA DE BRAISE'
      });
      result.affected = 1;
    } else if (definition.id === 'umbrael' && (trigger === 'phase'
      || (boss.patternIndex % 2 === 1 && !(boss.stealthTimer > 0) && !(boss.veilCooldown > 0)))) {
      // The veil always lifts for a few seconds: she must stay hittable between two volleys.
      boss.veilCooldown = 3.4;
      boss.stealthTimer = Math.max(Number(boss.stealthTimer) || 0, 1.8 + (phase * 0.65));
      boss.markedTimer = 0;
      result.affected = 1;
    } else if (definition.id === 'pestifera' && (trigger === 'phase' || boss.patternIndex % 2 === 0)) {
      selectInvestedDefenses(Math.min(3, phase + 1)).forEach((defense, index) => {
        this.bossHazards.push({
          x: defense.x,
          y: defense.y,
          radius: 72 + (phase * 9),
          damage: 6 + (phase * 2),
          life: 5.5 + index,
          tickTimer: 0,
          color: boss.color,
          sourceType: boss.type,
          label: 'CORROSION'
        });
        result.affected++;
      });
    } else if (definition.id === 'vexara' && (trigger === 'phase' || boss.patternIndex % 2 === 0)) {
      const target = selectInvestedDefenses(1)[0];
      if (target) {
        const angle = Math.atan2(target.y - boss.y, target.x - boss.x);
        this.enemyBullets.push({
          x: boss.x,
          y: boss.y,
          vx: Math.cos(angle) * 230,
          vy: Math.sin(angle) * 230,
          damage: 22 + (phase * 6),
          radius: 11,
          splashRadius: 82 + (phase * 16),
          stunDuration: 0.6 + (phase * 0.25),
          color: boss.color,
          sourceType: boss.type,
          sourceEnemy: boss
        });
        result.affected = 1;
      }
    } else if (definition.id === 'kalix' && (trigger === 'phase' || boss.patternIndex % 2 === 1)) {
      selectInvestedDefenses(Math.min(3, phase)).forEach(defense => {
        defense.disabledTimer = Math.max(Number(defense.disabledTimer) || 0, 0.9 + (phase * 0.55));
        result.affected++;
      });
    } else if (definition.id === 'malika' && (trigger === 'phase' || boss.patternIndex % 2 === 0)) {
      const mirageCount = Math.min(4, phase + 1);
      for (let index = 0; index < mirageCount; index++) {
        const angle = (Math.PI * 2 * index) / mirageCount;
        const mirage = this.spawnEnemy(index % 2 === 0 ? 'runner' : 'swarmer', boss.routeIndex, {
          x: boss.x + Math.cos(angle) * (boss.radius + 48),
          y: boss.y + Math.sin(angle) * (boss.radius + 48),
          waypointIndex: boss.waypointIndex,
          hpMultiplier: 0.65 + (phase * 0.12),
          countForWave: false
        });
        if (mirage) {
          mirage.name = 'Mirage de Malika';
          mirage.color = boss.color;
          mirage.mirageSourceId = definition.id;
          result.affected++;
        }
      }
    } else if (definition.id === 'noctis' && (trigger === 'phase' || boss.patternIndex % 2 === 1)) {
      selectInvestedDefenses(Math.min(2, phase)).forEach(defense => {
        defense.mindControlledTimer = Math.max(
          Number(defense.mindControlledTimer) || 0,
          2.2 + (phase * 0.8)
        );
        defense.mindControlPulseTimer = 0;
        result.affected++;
      });
    }

    if (result.affected > 0) {
      const label = definition.signature?.name || definition.title || definition.name;
      this.showFeedback(`${definition.name} · ${label}`, definition.color || boss.color);
    }
    return result;
  }

  updateArtillerySiege(enemy, dt) {
    if (enemy.type !== 'artillery') return false;
    const definition = EXPANSION?.enemyDefinitions?.artillery;
    const maximumRange = Number(definition?.stats?.attackRange) || 330;
    const minimumRange = Number(definition?.siege?.minimumRange) || 115;
    const candidates = this.placedTowers
      .map(defense => ({
        defense,
        distance: Math.hypot(defense.x - enemy.x, defense.y - enemy.y)
      }))
      .filter(candidate => candidate.distance <= maximumRange && candidate.distance >= minimumRange)
      .sort((left, right) => {
        if (this.getActiveRunMutators().some(mutator => mutator.modifiers?.artilleryTargeting === 'highest_investment')) {
          return (right.defense.investedCost || 0) - (left.defense.investedCost || 0);
        }
        return left.distance - right.distance;
      });
    const target = candidates[0]?.defense;
    if (!target) {
      enemy.siegeTimer = 0;
      return false;
    }
    enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
    enemy.siegeDeployTimer = Math.max(0, (enemy.siegeDeployTimer || 0) - dt);
    if (enemy.siegeDeployTimer > 0) return true;
    enemy.siegeTimer += dt;
    const cooldown = (Number(definition?.stats?.attackCooldownMs) || 2400) / 1000;
    if (enemy.siegeTimer >= cooldown) {
      enemy.siegeTimer = Math.max(0, enemy.siegeTimer - cooldown);
      const velocity = 230;
      this.enemyBullets.push({
        x: enemy.x,
        y: enemy.y,
        vx: Math.cos(enemy.facingAngle) * velocity,
        vy: Math.sin(enemy.facingAngle) * velocity,
        damage: Math.round(enemy.damage),
        radius: 9,
        splashRadius: Number(definition?.siege?.splashRadius) || 62,
        stunDuration: (Number(definition?.siege?.stunDurationMs) || 0) / 1000,
        color: enemy.color,
        sourceType: 'artillery',
        sourceEnemy: enemy
      });
      enemy.attackAnimationTimer = 0.45;
    }
    return true;
  }

  updateEnemies(dt) {
    if (this.freezeTimer > 0) return;

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      if (e.dead) continue;
      if (e.attackAnimationTimer > 0) e.attackAnimationTimer = Math.max(0, e.attackAnimationTimer - dt);
      if (e.hitAnimationTimer > 0) e.hitAnimationTimer = Math.max(0, e.hitAnimationTimer - dt);
      if (e.markedTimer > 0) {
        e.markedTimer -= dt;
        if (e.markedTimer <= 0) e.markedDamageTakenMultiplier = 1;
      }
      if (e.armorBreakTimer > 0) {
        e.armorBreakTimer -= dt;
        if (e.armorBreakTimer <= 0) {
          e.armorBreakMultiplier = 1;
          e.rinEmberStacks = 0;
        }
      }
      if (e.damageDebuffTimer > 0) {
        e.damageDebuffTimer -= dt;
        if (e.damageDebuffTimer <= 0) e.damageDebuffMultiplier = 1;
      }
      if (e.stealthTimer > 0) {
        e.stealthTimer = Math.max(0, e.stealthTimer - dt);
      } else if (e.veilCooldown > 0) {
        e.veilCooldown = Math.max(0, e.veilCooldown - dt);
      }
      if (e.ccImmunityTimer > 0) e.ccImmunityTimer = Math.max(0, e.ccImmunityTimer - dt);
      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        continue;
      }
      if (e.slowTimer > 0) {
        e.slowTimer -= dt;
        if (e.slowTimer <= 0) e.slowSpeedMultiplier = 1;
      }
      if (e.isBoss) {
        this.updateBossPhase(e);
        e.telegraphTimer = Math.max(0, (e.telegraphTimer || 0) - dt);
      }
      if (e.convertedTimer > 0) {
        e.convertedTimer -= dt;
        e.convertedAttackTimer = Math.max(0, (e.convertedAttackTimer || 0) - dt);
        const hostile = this.enemies
          .filter(candidate => candidate !== e && !candidate.dead && !(candidate.convertedTimer > 0)
            && Math.hypot(candidate.x - e.x, candidate.y - e.y) <= 260)
          .sort((left, right) => (
            Math.hypot(left.x - e.x, left.y - e.y) - Math.hypot(right.x - e.x, right.y - e.y)
          ))[0];
        if (hostile) {
          e.facingAngle = Math.atan2(hostile.y - e.y, hostile.x - e.x);
          if (e.convertedAttackTimer <= 0) {
            this.damageEnemy(hostile, Math.max(18, e.damage * (e.convertedDamageMultiplier || 1.4)));
            e.convertedAttackTimer = 0.65;
          }
        }
        continue;
      }
      if (this.updateArtillerySiege(e, dt)) continue;

      let targetPos = this.getEnemyRouteTarget(e);
      let followsRoute = true;
      let closestDecoyDist = Math.hypot(targetPos.x - e.x, targetPos.y - e.y);
      let targetDecoy = null;
      let targetBarrier = null;

      this.decoys.forEach(d => {
        const dist = Math.hypot(d.x - e.x, d.y - e.y);
        if (dist < closestDecoyDist) {
          closestDecoyDist = dist;
          targetPos = { x: d.x, y: d.y };
          targetDecoy = d;
          followsRoute = false;
        }
      });
      this.placedTowers.forEach(tower => {
        if (tower.type !== 'barrier' || this.isEnemyFlying(e)) return;
        const dist = Math.hypot(tower.x - e.x, tower.y - e.y);
        // A barrier only intercepts its local lane. Distant barriers must not
        // pull enemies away from another route across the whole battlefield.
        if (dist > Math.max(140, (Number(tower.range) || 60) + 90)) return;
        if (dist < closestDecoyDist) {
          closestDecoyDist = dist;
          targetBarrier = tower;
          targetDecoy = null;
          targetPos = { x: tower.x, y: tower.y };
          followsRoute = false;
        }
      });
      if (targetDecoy && this.selectedHero?.id === 'zahra' && !this.isEnemyFlying(e)) {
        const modifiers = this.getHeroKit('zahra')?.passive?.modifiers || {};
        e.slowTimer = Math.max(
          Number(e.slowTimer) || 0,
          (Number(modifiers.revealDurationMs) || 8000) / 1000
        );
        e.slowSpeedMultiplier = Math.min(
          Number(e.slowSpeedMultiplier) || 1,
          Number(modifiers.slowMultiplier) || 0.8
        );
        e.markedDamageTakenMultiplier = Math.max(
          Number(e.markedDamageTakenMultiplier) || 1,
          Number(modifiers.redirectedDamageTakenMultiplier) || 1.12
        );
        e.markedTimer = Math.max(
          Number(e.markedTimer) || 0,
          (Number(modifiers.revealDurationMs) || 8000) / 1000
        );
      }

      const angle = Math.atan2(targetPos.y - e.y, targetPos.x - e.x);
      e.facingAngle = angle;
      const movementSpeed = e.speed * (e.slowTimer > 0 ? (e.slowSpeedMultiplier || 0.45) : 1);
      e.x += Math.cos(angle) * movementSpeed * dt;
      e.y += Math.sin(angle) * movementSpeed * dt;
      if (followsRoute) this.advanceEnemyWaypoint(e, movementSpeed * dt);

      const bossInsideCombatArena = e.x >= 0 && e.x <= this.worldWidth
        && e.y >= 0 && e.y <= this.worldHeight;
      if (e.isBoss && bossInsideCombatArena && e.telegraphTimer <= 0) {
        e.bulletTimer += dt;
        const phaseRate = 1 - ((Math.max(1, e.bossPhase) - 1) * 0.18);
        const authoredCooldown = Number(
          this.getBossDefinition(e.type)?.phases?.[(e.bossPhase || 1) - 1]?.pattern?.cooldownMs
        ) / 1000;
        const attackInterval = Number.isFinite(authoredCooldown) && authoredCooldown > 0
          ? authoredCooldown
          : ((e.isLeviathan ? 0.8 : 1.2) * phaseRate);
        if (e.bulletTimer >= attackInterval) {
          e.bulletTimer = Math.max(0, e.bulletTimer - attackInterval);
          this.fireBossPattern(e);
        }
      }

      if (targetBarrier && Math.hypot(targetBarrier.x - e.x, targetBarrier.y - e.y) < targetBarrier.radius + e.radius) {
        e.attackAnimationTimer = 0.28;
        e.contactTimer = Math.max(0, (e.contactTimer || 0) - dt);
        if (e.contactTimer > 0) {
          e.x -= Math.cos(angle) * 18;
          e.y -= Math.sin(angle) * 18;
          continue;
        }
        const barrierDamage = targetBarrier.ultimateInvulnerableTimer > 0
          ? 0
          : Math.round(
            (e.isBoss ? 90 : Math.max(8, e.damage || (e.type === 'brute' ? 45 : 24)))
            * (e.damageDebuffTimer > 0 ? (e.damageDebuffMultiplier || 1) : 1)
          );
        targetBarrier.hp -= barrierDamage;
        this.addFloatingText(
          barrierDamage > 0 ? `-${barrierDamage}` : 'AEGIS',
          targetBarrier.x,
          targetBarrier.y - 24,
          '#67e8f9'
        );
        this.createExplosion(e.x, e.y, 22, 0);
        e.contactTimer = e.isBoss ? 0.8 : (Number(e.attackCooldown) || 0.9);
        const reboundDistance = e.isBoss ? 70 : 30;
        e.x -= Math.cos(angle) * reboundDistance;
        e.y -= Math.sin(angle) * reboundDistance;
        if (targetBarrier.hp <= 0) {
          const barrierIndex = this.placedTowers.indexOf(targetBarrier);
          if (barrierIndex >= 0) this.placedTowers.splice(barrierIndex, 1);
          this.showFeedback('Une barrière Aegis a cédé.', '#ef4444');
        }
        continue;
      }

      if (Math.hypot(this.citadel.x - e.x, this.citadel.y - e.y) < this.citadel.radius + e.radius) {
        e.attackAnimationTimer = 0.3;
        if (e.isBoss) {
          e.contactTimer = Math.max(0, (e.contactTimer || 0) - dt);
          if (e.contactTimer <= 0) {
            if (!this.isOverdriveActive && this.invincibleTimer <= 0) {
              const dmg = Math.round(
                (e.damage || (e.isLeviathan ? 80 : 40))
                * (e.damageDebuffTimer > 0 ? (e.damageDebuffMultiplier || 1) : 1)
              );
              this.damageCitadel(dmg);
              audio.playHurtVoice();
              this.addFloatingText(`-${Math.max(1, Math.round(dmg))}`, this.citadel.x, this.citadel.y - 30, '#ff2a5f');
              this.updateHUD();
            }
            e.contactTimer = e.isLeviathan ? 0.65 : 0.9;
          }
          e.x -= Math.cos(angle) * 28;
          e.y -= Math.sin(angle) * 28;
          continue;
        }
        if (!this.isOverdriveActive && this.invincibleTimer <= 0) {
          const dmg = Math.round(
            (e.damage || (e.type === 'brute' ? 20 : 8))
            * (e.damageDebuffTimer > 0 ? (e.damageDebuffMultiplier || 1) : 1)
          );
          this.damageCitadel(dmg);
          audio.playHurtVoice();
          this.addFloatingText(`-${Math.max(1, Math.round(dmg))}`, this.citadel.x, this.citadel.y - 30, '#ff2a5f');
          this.updateHUD();
        }
        this.createExplosion(e.x, e.y, 25, 0);
        e.dead = true;
        this.enemies.splice(i, 1);
      }
    }
  }

  fireBossBulletRing(boss, options = {}) {
    boss.attackAnimationTimer = 0.34;
    const bulletsCount = options.count || (boss.isLeviathan ? 16 : (boss.type === 'carmilla' ? 12 : 8));
    const speed = options.speed || 200;
    const offset = Number(options.offset) || 0;
    for (let i = 0; i < bulletsCount; i++) {
      const angle = ((Math.PI * 2 / bulletsCount) * i) + offset;
      this.enemyBullets.push({
        x: boss.x, y: boss.y,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
        damage: (options.damage || 15)
          * (boss.damageDebuffTimer > 0 ? (boss.damageDebuffMultiplier || 1) : 1),
        radius: options.radius || 7, color: boss.color,
        sourceType: boss.type,
        bossPhase: boss.bossPhase
      });
    }
  }

  fireAimedBossVolley(boss, count = 3, spread = 0.18, speed = 245, damage = 18) {
    const centerAngle = Math.atan2(this.citadel.y - boss.y, this.citadel.x - boss.x);
    for (let index = 0; index < count; index++) {
      const offset = (index - ((count - 1) / 2)) * spread;
      const angle = centerAngle + offset;
      this.enemyBullets.push({
        x: boss.x,
        y: boss.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: damage * (boss.damageDebuffTimer > 0 ? (boss.damageDebuffMultiplier || 1) : 1),
        radius: 8,
        color: boss.color,
        sourceType: boss.type,
        bossPhase: boss.bossPhase,
        aimed: true
      });
    }
  }

  fireBossPattern(boss) {
    const phase = Math.max(1, boss.bossPhase || 1);
    boss.patternIndex = (boss.patternIndex || 0) + 1;
    const bossDefinition = this.getBossDefinition(boss.type);
    const authoredPattern = bossDefinition?.phases?.[phase - 1]?.pattern;
    if (authoredPattern) {
      const count = Math.max(4, Math.min(24, Number(authoredPattern.count) || 8));
      const speed = Math.max(140, Number(authoredPattern.speed) || 210);
      const damage = Math.max(8, Number(authoredPattern.damage) || 18);
      boss.attackAnimationTimer = 0.48;
      audio.playBossAttack?.();
      this.applyBossSignature(boss, bossDefinition, phase, 'pattern');
      if (authoredPattern.type === 'aimed') {
        this.fireAimedBossVolley(boss, Math.min(9, count), 0.12, speed, damage);
      } else if (authoredPattern.type === 'summon') {
        const summonCount = Math.max(2, Math.min(5, Math.round(count / 4)));
        for (let summonIndex = 0; summonIndex < summonCount; summonIndex++) {
          const angle = (Math.PI * 2 * summonIndex) / summonCount;
          this.spawnEnemy(summonIndex % 2 === 0 ? 'runner' : 'swarmer', boss.routeIndex, {
            x: boss.x + Math.cos(angle) * (boss.radius + 38),
            y: boss.y + Math.sin(angle) * (boss.radius + 38),
            waypointIndex: boss.waypointIndex,
            hpMultiplier: 1 + (phase * 0.25),
            countForWave: false
          });
        }
        this.fireAimedBossVolley(boss, 3, 0.16, speed, damage);
      } else if (authoredPattern.type === 'teleport') {
        const angle = (boss.patternIndex * 2.399) % (Math.PI * 2);
        const radius = 250 + this.citadelOutset + ((boss.patternIndex % 3) * 55);
        boss.x = Math.max(40, Math.min(this.worldWidth - 40, this.citadel.x + Math.cos(angle) * radius));
        boss.y = Math.max(40, Math.min(this.worldHeight - 40, this.citadel.y + Math.sin(angle) * radius));
        boss.telegraphTimer = 0.45;
        this.fireAimedBossVolley(boss, Math.min(7, count), 0.1, speed + 30, damage);
      } else if (authoredPattern.type === 'hazard') {
        const hazardTarget = this.placedTowers
          .slice()
          .sort((left, right) => (right.investedCost || 0) - (left.investedCost || 0))[0];
        const fallbackAngle = boss.patternIndex * 1.73;
        this.bossHazards.push({
          x: hazardTarget?.x || this.citadel.x + Math.cos(fallbackAngle) * (170 + this.citadelOutset),
          y: hazardTarget?.y || this.citadel.y + Math.sin(fallbackAngle) * (170 + this.citadelOutset),
          radius: 78 + (phase * 12),
          damage: Math.max(8, Math.round(damage * 0.55)),
          life: 4.2,
          tickTimer: 0,
          color: boss.color,
          sourceType: boss.type
        });
        this.fireBossBulletRing(boss, {
          count,
          speed: Math.max(120, speed * 0.72),
          damage,
          radius: 11,
          offset: boss.patternIndex * 0.21
        });
        this.fireAimedBossVolley(boss, 3, 0.2, speed, damage + 3);
      } else {
        this.fireBossBulletRing(boss, {
          count,
          speed,
          damage,
          offset: authoredPattern.type === 'spiral' ? boss.patternIndex * 0.31 : 0
        });
      }
      return;
    }
    if (boss.type === 'vespera') {
      if (phase === 1) this.fireBossBulletRing(boss, { count: 8, speed: 190 });
      else if (phase === 2) {
        this.fireBossBulletRing(boss, { count: 10, speed: 220, offset: boss.patternIndex * 0.17 });
        this.fireAimedBossVolley(boss, 2, 0.22, 270, 20);
      } else {
        this.fireBossBulletRing(boss, { count: 14, speed: 250, offset: boss.patternIndex * 0.23, damage: 22 });
        this.fireAimedBossVolley(boss, 5, 0.13, 300, 24);
      }
    } else if (boss.type === 'carmilla') {
      if (phase === 1) this.fireAimedBossVolley(boss, 5, 0.16, 230, 16);
      else if (phase === 2) {
        this.fireBossBulletRing(boss, { count: 12, speed: 210, offset: (boss.patternIndex % 2) * 0.26 });
        this.fireAimedBossVolley(boss, 3, 0.1, 285, 22);
      } else {
        this.fireBossBulletRing(boss, { count: 18, speed: 265, offset: boss.patternIndex * 0.12, damage: 25 });
        this.fireAimedBossVolley(boss, 7, 0.11, 315, 26);
        this.damageCitadel(4, { minimumHp: 1 });
      }
    } else if (boss.type === 'leviathan') {
      const count = phase === 1 ? 16 : (phase === 2 ? 20 : 28);
      this.fireBossBulletRing(boss, {
        count,
        speed: 185 + (phase * 40),
        offset: boss.patternIndex * (phase === 3 ? 0.19 : 0.08),
        damage: 18 + (phase * 5),
        radius: 8 + phase
      });
      if (phase >= 2) this.fireAimedBossVolley(boss, phase === 2 ? 3 : 7, 0.09, 290 + phase * 25, 25);
    } else {
      this.fireBossBulletRing(boss);
    }
  }

  updateDecoys(dt) {
    for (let i = this.decoys.length - 1; i >= 0; i--) {
      const d = this.decoys[i];
      d.life -= dt;

      if (!d.pulseTimer) d.pulseTimer = 0;
      d.pulseTimer += dt;

      if (d.pulseTimer >= 0.5) {
        d.pulseTimer = 0;
        [...this.enemies].forEach(e => {
          if (Math.hypot(e.x - d.x, e.y - d.y) < d.radius + (d.pulseRadius ?? 70)) {
            this.damageEnemy(e, d.pulseDamage ?? 30);
            if (d.healOnPulse) {
              this.healCitadel(d.healOnPulse);
            }
          }
        });
      }

      if (d.life <= 0) {
        this.createExplosion(d.x, d.y, d.explosionRadius || 110, d.explosionDamage ?? 90);
        this.decoys.splice(i, 1);
      }
    }
  }

  updateHazards(dt) {
    for (let i = this.hazards.length - 1; i >= 0; i--) {
      const hazard = this.hazards[i];
      hazard.life -= dt;
      hazard.tickTimer += dt;
      if (hazard.tickTimer >= 0.45) {
        hazard.tickTimer = 0;
        [...this.enemies].forEach(enemy => {
          if (this.isEnemyFlying(enemy) && hazard.ground !== false) return;
          if (Math.hypot(enemy.x - hazard.x, enemy.y - hazard.y) <= hazard.radius + enemy.radius) {
            if (Number(hazard.damage) > 0) {
              this.damageEnemyFromDefense(hazard.sourceDefense, enemy, hazard.damage);
            }
            if (Number(hazard.slowMultiplier) > 0) {
              enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, 0.8);
              enemy.slowSpeedMultiplier = Math.min(
                Number(enemy.slowSpeedMultiplier) || 1,
                Number(hazard.slowMultiplier)
              );
            }
            if (Number(hazard.damageTakenMultiplier) > 1) {
              enemy.markedDamageTakenMultiplier = Math.max(
                Number(enemy.markedDamageTakenMultiplier) || 1,
                Number(hazard.damageTakenMultiplier)
              );
              enemy.markedTimer = Math.max(Number(enemy.markedTimer) || 0, 0.9);
            }
            if (Number(hazard.armorReduction) > 0) {
              enemy.armorBreakMultiplier = Math.max(
                Number(enemy.armorBreakMultiplier) || 1,
                1 + Number(hazard.armorReduction)
              );
              enemy.armorBreakTimer = Math.max(Number(enemy.armorBreakTimer) || 0, 1);
            }
            if (
              hazard.heroId === 'rin'
              || ['flame', 'napalm'].includes(hazard.sourceDefense?.type)
            ) {
              this.applyRinArmorBreak(enemy);
            }
          }
        });
        if (Number(hazard.defenseHealPerTick) > 0) {
          this.placedTowers.forEach(defense => {
            if (Math.hypot(defense.x - hazard.x, defense.y - hazard.y) > hazard.radius) return;
            defense.hp = Math.min(
              defense.maxHp,
              defense.hp + Number(hazard.defenseHealPerTick)
            );
          });
        }
        if (this.selectedHero?.id === 'amara') {
          const passive = this.getHeroKit('amara')?.passive?.modifiers || {};
          const healingRadius = Number(passive.radius) || 125;
          const healing = Number(passive.healPerTick) || 3;
          this.placedTowers.forEach(defense => {
            if (Math.hypot(defense.x - hazard.x, defense.y - hazard.y) > healingRadius) return;
            defense.hp = Math.min(defense.maxHp, defense.hp + healing);
          });
        }
      }
      if (hazard.life <= 0) this.hazards.splice(i, 1);
    }
  }

  updateBossHazards(dt) {
    this.placedTowers.forEach(defense => {
      if (defense.hazardGraceTimer > 0) defense.hazardGraceTimer -= dt;
    });
    for (let index = this.bossHazards.length - 1; index >= 0; index--) {
      const hazard = this.bossHazards[index];
      hazard.life -= dt;
      hazard.tickTimer += dt;
      if (hazard.tickTimer >= 0.6) {
        hazard.tickTimer = 0;
        this.placedTowers.slice().forEach(defense => {
          if (Math.hypot(defense.x - hazard.x, defense.y - hazard.y) > hazard.radius + defense.radius) return;
          if (defense.ultimateInvulnerableTimer > 0) return;
          // Overlapping zones do not stack: a dense battery is worn down, not erased.
          if (defense.hazardGraceTimer > 0) return;
          defense.hazardGraceTimer = 0.55;
          defense.hp -= hazard.damage;
          this.addFloatingText(
            `${hazard.label || 'MIASME'} -${hazard.damage}`,
            defense.x,
            defense.y - 28,
            hazard.color
          );
          if (defense.hp <= 0) {
            const defenseIndex = this.placedTowers.indexOf(defense);
            if (defenseIndex >= 0) this.placedTowers.splice(defenseIndex, 1);
          }
        });
      }
      if (hazard.life <= 0) this.bossHazards.splice(index, 1);
    }
  }

  updateParticles(dt) {
    if (this.particles.length > MAX_VISUAL_PARTICLES) {
      this.particles.splice(0, this.particles.length - MAX_VISUAL_PARTICLES);
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.life -= dt;
      if (Number.isFinite(particle.vx)) particle.x += particle.vx * dt;
      if (Number.isFinite(particle.vy)) particle.y += particle.vy * dt;
      if (particle.life <= 0) this.particles.splice(i, 1);
    }
  }

  updateFloatingTexts(dt) {
    if (this.floatingTexts.length > MAX_FLOATING_TEXTS) {
      this.floatingTexts.splice(0, this.floatingTexts.length - MAX_FLOATING_TEXTS);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const text = this.floatingTexts[i];
      text.y -= 45 * dt;
      text.life -= dt;
      if (text.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  damageCitadel(amount, options = {}) {
    if (!this.citadel || !Number.isFinite(amount) || amount <= 0) return 0;
    const before = Math.max(0, Number(this.citadel.hp) || 0);
    const minimumHp = Number.isFinite(options.minimumHp) ? Math.max(0, options.minimumHp) : 0;
    const lastStand = this.hasResearch('res_last_bastion') && before < this.citadel.maxHp * 0.3;
    const effectiveAmount = amount * (this.hasResearch('res_aegis_capacitor') ? 0.85 : 1) * (lastStand ? 0.8 : 1);
    this.citadel.hp = Math.max(minimumHp, before - effectiveAmount);
    const damage = Math.max(0, before - this.citadel.hp);
    if (damage > 0) {
      this.citadelUntouchedThisRun = false;
      this.citadelShieldFlash = 1;
      if (damage >= 2) {
        this.addCameraShake(Math.min(10, 2.5 + (damage * 0.12)));
        audio.playShieldImpact?.();
      }
      const vignette = document.getElementById('citadel-danger-vignette');
      if (vignette && damage >= 3) {
        vignette.dataset.hit = 'true';
        setTimeout(() => { if (vignette) vignette.dataset.hit = 'false'; }, 180);
      }
      const hpRatio = this.citadel.hp / Math.max(1, this.citadel.maxHp);
      const now = Date.now();
      if (hpRatio > 0 && hpRatio <= 0.35 && (now - (this.lastLowHpAlertTime || 0)) > 12000) {
        this.lastLowHpAlertTime = now;
        this.showCommanderComms('low_hp');
      }
    }
    return damage;
  }

  healCitadel(amount) {
    if (!this.citadel || !Number.isFinite(amount) || amount <= 0) {
      return { healed: 0, overheal: 0, storedCharge: Number(this.carmillaStoredCharge) || 0 };
    }
    const before = Math.max(0, Number(this.citadel.hp) || 0);
    const maximum = Math.max(1, Number(this.citadel.maxHp) || 1);
    const healed = Math.min(amount, Math.max(0, maximum - before));
    const overheal = Math.max(0, amount - healed);
    this.citadel.hp = Math.min(maximum, before + healed);

    if (healed >= 5) {
      const healNow = Date.now();
      if ((healNow - (this.lastCitadelHealFxTime || 0)) > 600) {
        this.lastCitadelHealFxTime = healNow;
        audio.playCitadelHeal?.();
        this.addFloatingText?.(`+${Math.round(healed)} INTÉGRITÉ`, this.citadel.x, this.citadel.y - 84, '#34d399');
        if (!this.prefersReducedMotion && Array.isArray(this.particles) && this.particles.length < 220) {
          this.particles.push({
            type: 'gravity_ring',
            x: this.citadel.x,
            y: this.citadel.y,
            radius: 30,
            maxRadius: 150,
            life: 0.5,
            maxLife: 0.5,
            color: '#34d399'
          });
        }
      }
    }

    if (this.selectedHero?.id === 'carmilla' && overheal > 0) {
      const modifiers = this.getHeroKit('carmilla')?.passive?.modifiers || {};
      const maximumStoredCharge = Number(modifiers.maximumStoredCharge) || 35;
      this.carmillaStoredCharge = Math.min(
        maximumStoredCharge,
        (Number(this.carmillaStoredCharge) || 0)
          + (overheal * (Number(modifiers.overhealToChargeRatio) || 0.45))
      );
    }
    return {
      healed,
      overheal,
      storedCharge: Number(this.carmillaStoredCharge) || 0
    };
  }

  applyRinArmorBreak(enemy) {
    if (!enemy || enemy.dead || this.selectedHero?.id !== 'rin') return;
    const modifiers = this.getHeroKit('rin')?.passive?.modifiers || {};
    const reduction = Number(modifiers.armorReductionPerStack) || 0.035;
    const maximumStacks = Math.max(1, Math.floor(Number(modifiers.maxStacks) || 5));
    enemy.rinEmberStacks = Math.min(
      maximumStacks,
      Math.max(0, Math.floor(Number(enemy.rinEmberStacks) || 0)) + 1
    );
    enemy.armorBreakMultiplier = Math.max(
      Number(enemy.armorBreakMultiplier) || 1,
      1 + (enemy.rinEmberStacks * reduction)
    );
    enemy.armorBreakTimer = Math.max(
      Number(enemy.armorBreakTimer) || 0,
      (Number(modifiers.stackDurationMs) || 4500) / 1000
    );
  }

  getSynergyDamageMultiplier() {
    return this.hasResearch('res_synergy_amp') ? 1.1 : 1;
  }

  damageEnemyFromDefense(defense, enemy, amount) {
    if (!defense) {
      this.damageEnemy(enemy, amount);
      return;
    }
    const specialization = this.getDefenseSpecializationOptions(defense)
      .find(option => option.id === defense.specializationId);
    const modifiers = specialization?.modifiers || {};
    let adjustedDamage = amount;
    adjustedDamage *= 1 + Math.max(0, Number(defense.specializationRamp) || 0);
    if (
      specialization?.id === 'vulcan_cerberus'
      && Number(defense.specializationHeat) >= 85 * (Number(modifiers.heatCapacityMultiplier) || 1)
    ) {
      adjustedDamage *= 1.2;
    }
    if (specialization?.id === 'cryo_absolute_zero') {
      const threshold = Math.max(
        2,
        Math.ceil(4 * (Number(modifiers.freezeThresholdMultiplier) || 1))
      );
      enemy.cryoFreezeStacks = (Number(enemy.cryoFreezeStacks) || 0) + 1;
      if (enemy.cryoFreezeStacks >= threshold) {
        enemy.cryoFreezeStacks = 0;
        const frozenDuration = this.applyEnemyStun(enemy, 1.35);
        if (frozenDuration > 0 || Number(enemy.stunTimer) > 0) {
          adjustedDamage *= Number(modifiers.frozenDamageMultiplier) || 1;
        }
      }
    }
    if (defense.type === 'acid' && enemy.traits?.includes('acid_resistant')) adjustedDamage *= 0.55;
    if (this.isEnemyFlying(enemy)) adjustedDamage *= Number(modifiers.flyingDamageMultiplier) || 1;
    if (enemy.isBoss || this.isSpecialistEnemy(enemy)) adjustedDamage *= Number(modifiers.eliteDamageMultiplier) || 1;
    if (this.isHeavyEnemy(enemy)) {
      adjustedDamage *= Number(modifiers.heavyDamageMultiplier) || 1;
    }
    let ignoreShield = false;
    if (enemy.shield > 0 && enemy.type === 'bulwark') {
      const shieldArc = Number(EXPANSION?.enemyDefinitions?.bulwark?.shield?.frontalArcDegrees) || 150;
      const incomingAngle = Math.atan2(defense.y - enemy.y, defense.x - enemy.x);
      const facingAngle = Number(enemy.facingAngle) || 0;
      const delta = Math.atan2(
        Math.sin(incomingAngle - facingAngle),
        Math.cos(incomingAngle - facingAngle)
      );
      ignoreShield = Math.abs(delta) > (shieldArc * Math.PI / 360);
    }
    if (enemy.shield > 0 && !ignoreShield) {
      adjustedDamage *= Number(modifiers.shieldDamageMultiplier) || 1;
    }
    if (
      Number(modifiers.executeHealthThreshold) > 0
      && enemy.hp / Math.max(1, enemy.maxHp) <= Number(modifiers.executeHealthThreshold)
    ) {
      adjustedDamage = Math.max(adjustedDamage, enemy.hp + enemy.shield);
    }
    if (
      this.selectedHero?.id === 'vega'
      && ['plasma', 'orbital'].includes(defense.type)
      && (
        enemy.type === 'umbrael'
        || enemy.traits?.includes('shadow')
        || this.getBossDefinition(enemy.type)?.traits?.includes('shadow')
        || enemy.markedTimer > 0
      )
    ) {
      adjustedDamage *= Number(
        this.getHeroKit('vega')?.passive?.modifiers?.plasmaDamageMultiplier
      ) || 1.18;
    }

    const markMultiplier = Number(modifiers.markedDamageTakenMultiplier) || 0;
    if (markMultiplier > 1) {
      enemy.markedDamageTakenMultiplier = Math.max(
        Number(enemy.markedDamageTakenMultiplier) || 1,
        markMultiplier
      );
      enemy.markedTimer = Math.max(
        Number(enemy.markedTimer) || 0,
        (Number(modifiers.markDurationMs) || 5000) / 1000
      );
    }
    const corrosionPower = Number(modifiers.armorReductionMultiplier) || 0;
    if (corrosionPower > 0) {
      enemy.armorBreakMultiplier = Math.min(
        1.8,
        (Number(enemy.armorBreakMultiplier) || 1) + (0.05 * corrosionPower)
      );
      enemy.armorBreakTimer = 4;
    }

    // Elemental Tower Synergy Matrix (Choc Thermique, Tempête Magnétique, Embrasement Toxique).
    // Timed on the run clock: the animation clock stands still under reduced motion.
    const clock = this.runElapsedSeconds || 0;
    if (['acid', 'siphon'].includes(defense.type)) {
      enemy.bioCorrodedUntil = clock + 3.2;
    }
    const synergyReady = (clock - (enemy.lastSynergyTime ?? -9)) > 1.2;
    if (synergyReady) {
      // The daily contract keeps its original rules: only plasma reacted there.
      const isThermal = this.dailyChallenge ? defense.type === 'plasma' : THERMAL_TOWER_TYPES.has(defense.type);
      const isChilled = (enemy.slowTimer > 0) || (this.freezeTimer > 0);
      const isGravPulled = (enemy.gravityPulledUntil || 0) > clock;
      const isBioCorroded = (enemy.bioCorrodedUntil || 0) > clock;
      let synergyLabel = '';
      let synergyColor = '';
      let synergyId = '';

      if (isThermal && isChilled) {
        adjustedDamage *= 1.35;
        synergyLabel = 'CHOC THERMIQUE !';
        synergyColor = '#38bdf8';
        synergyId = 'choc_thermique';
      } else if (defense.type === 'tesla' && isGravPulled) {
        adjustedDamage *= 1.3;
        synergyLabel = 'TEMPÊTE MAGNÉTIQUE !';
        synergyColor = '#c084fc';
        synergyId = 'tempete_magnetique';
      } else if (isThermal && isBioCorroded) {
        adjustedDamage *= 1.25;
        synergyLabel = 'EMBRASEMENT TOXIQUE !';
        synergyColor = '#34d399';
        synergyId = 'embrasement_toxique';
      }

      if (synergyLabel) {
        adjustedDamage *= this.getSynergyDamageMultiplier();
        enemy.lastSynergyTime = clock;
        enemy.lastSynergyId = synergyId;
        audio.playSynergyCombo?.();
        if (Math.abs(clock - (this.lastSynergyBannerClock ?? -9)) > 1.4) {
          this.lastSynergyBannerClock = clock;
          this.addFloatingText?.(synergyLabel, enemy.x, enemy.y - 26, synergyColor);
        }
        if (!this.prefersReducedMotion && this.particles.length < 220) {
          this.particles.push({
            type: 'gravity_ring',
            synergyId,
            x: enemy.x,
            y: enemy.y,
            radius: 10,
            maxRadius: 56,
            life: 0.34,
            maxLife: 0.34,
            color: synergyColor
          });
        }
      }
    }

    this.damageEnemy(enemy, adjustedDamage, { ignoreShield });
    const defenseLifesteal = Math.max(0, Number(modifiers.defenseLifesteal) || 0);
    if (defenseLifesteal > 0 && Number(defense.maxHp) > 0 && Number(defense.hp) > 0) {
      defense.hp = Math.min(
        defense.maxHp,
        defense.hp + (adjustedDamage * defenseLifesteal)
      );
    }

    const resonanceThreshold = Math.floor(Number(modifiers.resonanceThreshold) || 0);
    if (resonanceThreshold > 0 && !enemy.dead) {
      enemy.resonanceStacks = (Number(enemy.resonanceStacks) || 0) + 1;
      if (enemy.resonanceStacks >= resonanceThreshold) {
        enemy.resonanceStacks = 0;
        this.damageEnemy(enemy, Number(modifiers.resonanceBurstDamage) || 0);
      }
    }
  }

  damageEnemy(enemy, amount, options = {}) {
    if (!enemy || enemy.dead || !Number.isFinite(amount) || amount <= 0) return;
    if (this.selectedHero?.id === 'nyx' && enemy.routeId) {
      if (!(this.nyxExposedRoutes instanceof Set)) this.nyxExposedRoutes = new Set();
      if (!this.nyxExposedRoutes.has(enemy.routeId)) {
        const reduction = Number(
          this.getHeroKit('nyx')?.passive?.modifiers?.resistanceReduction
        ) || 0.18;
        enemy.markedDamageTakenMultiplier = Math.max(
          Number(enemy.markedDamageTakenMultiplier) || 1,
          1 + reduction
        );
        enemy.markedTimer = Math.max(
          Number(enemy.markedTimer) || 0,
          (Number(this.getHeroKit('nyx')?.passive?.modifiers?.durationMs) || 7000) / 1000
        );
        this.nyxExposedRoutes.add(enemy.routeId);
      }
    }
    if (this.selectedHero?.id === 'kira' && enemy.routeId) {
      if (!(this.kiraMarkedRoutes instanceof Set)) this.kiraMarkedRoutes = new Set();
      if (!this.kiraMarkedRoutes.has(enemy.routeId)) {
        const modifiers = this.getHeroKit('kira')?.passive?.modifiers || {};
        enemy.markedDamageTakenMultiplier = Math.max(
          Number(enemy.markedDamageTakenMultiplier) || 1,
          Number(modifiers.markedDamageTakenMultiplier) || 1.22
        );
        enemy.markedTimer = Math.max(
          Number(enemy.markedTimer) || 0,
          (Number(modifiers.markDurationMs) || 8000) / 1000
        );
        this.kiraMarkedRoutes.add(enemy.routeId);
      }
    }
    let effectiveAmount = amount;
    if (this.selectedHero?.id === 'hana' && this.hanaPassiveReady) {
      effectiveAmount *= Number(
        this.getHeroKit('hana')?.passive?.modifiers?.damageMultiplier
      ) || 1.45;
      this.hanaPassiveReady = false;
      this.hanaPassiveChargeTimer = 0;
    } else if (this.selectedHero?.id === 'hana') {
      this.hanaPassiveChargeTimer = 0;
    }
    if (
      this.selectedHero?.id === 'freyja'
      && enemy.slowTimer > 0
      && this.isHeavyEnemy(enemy)
    ) {
      const modifiers = this.getHeroKit('freyja')?.passive?.modifiers || {};
      const maximumStacks = Number(modifiers.maximumStacks) || 4;
      enemy.freyjaRimeStacks = Math.min(
        maximumStacks,
        (Number(enemy.freyjaRimeStacks) || 0) + 1
      );
      enemy.armorBreakMultiplier = Math.max(
        Number(enemy.armorBreakMultiplier) || 1,
        1 + (enemy.freyjaRimeStacks * (Number(modifiers.stackReduction) || 0.12))
      );
      enemy.armorBreakTimer = Math.max(
        Number(enemy.armorBreakTimer) || 0,
        (Number(modifiers.stackDurationMs) || 5000) / 1000
      );
    }
    effectiveAmount *= Number(enemy.markedDamageTakenMultiplier) || 1;
    effectiveAmount *= Number(enemy.armorBreakMultiplier) || 1;
    if (enemy.slowTimer > 0) {
      effectiveAmount /= this.getRunModifierProduct('frozenArmorMultiplier');
    }
    const protectingBulwark = this.enemies.find(candidate => (
      candidate !== enemy
      && !candidate.dead
      && candidate.type === 'bulwark'
      && Math.hypot(candidate.x - enemy.x, candidate.y - enemy.y) <= candidate.auraRadius
    ));
    if (protectingBulwark) {
      effectiveAmount *= 1 - Math.max(0, Math.min(0.8, protectingBulwark.auraDamageReduction || 0.18));
    }
    if (enemy.shield > 0 && options.ignoreShield !== true) {
      const absorbed = Math.min(enemy.shield, effectiveAmount);
      enemy.shield -= absorbed;
      effectiveAmount -= absorbed;
      this.addFloatingText(`Bouclier -${Math.round(absorbed)}`, enemy.x, enemy.y - 24, '#67e8f9');
    }
    enemy.hp -= effectiveAmount;
    enemy.hitAnimationTimer = 0.16;
    enemy.hitFlashTimer = 0.08;
    if (!this.prefersReducedMotion && effectiveAmount > 0 && this.particles.length < 220) {
      for (let s = 0; s < 2; s++) {
        const sparkAngle = Math.random() * Math.PI * 2;
        const sparkSpeed = 75 + (Math.random() * 95);
        this.particles.push({
          x: enemy.x,
          y: enemy.y,
          vx: Math.cos(sparkAngle) * sparkSpeed,
          vy: Math.sin(sparkAngle) * sparkSpeed,
          radius: 2.2,
          color: '#ffffff',
          life: 0.18
        });
      }
    }
    if (effectiveAmount > 0) {
      this.addFloatingText(`${Math.round(effectiveAmount)}`, enemy.x, enemy.y - 15, enemy.color);
    }

    if (enemy.hp <= 0) {
      this.killEnemy(enemy);
    }
  }

  addBoundedLoot(kind, loot) {
    const isCrate = kind === 'crate';
    const collection = isCrate ? this.crates : this.powerups;
    const maxItems = isCrate ? LOOT_CONFIG.maxCrates : LOOT_CONFIG.maxPowerups;
    const item = { ...loot, life: LOOT_CONFIG.lifetime };
    collection.push(item);
    if (collection.length > maxItems) {
      collection.splice(0, collection.length - maxItems);
    }
    return item;
  }

  killEnemy(enemy) {
    if (!enemy || enemy.dead) return;
    const grantsPermanentProgress = !this.isSideModeForPermanentProgression();
    enemy.dead = true;
    const idx = this.enemies.indexOf(enemy);
    if (idx !== -1) {
      this.enemies.splice(idx, 1);
    }
    this.hazards.forEach(hazard => {
      if (
        !hazard.sourceDefense
        || Math.hypot(enemy.x - hazard.x, enemy.y - hazard.y) > hazard.radius + enemy.radius
      ) return;
      const specialization = this.getDefenseSpecializationOptions(hazard.sourceDefense)
        .find(option => option.id === hazard.sourceDefense.specializationId);
      const spreadChance = Number(specialization?.modifiers?.spreadBurnChance) || 0;
      if (
        spreadChance > 0
        && this.getRunRandom() < spreadChance
        && this.hazards.filter(candidate => candidate.spreadGeneration > 0).length < 18
      ) {
        this.hazards.push({
          x: enemy.x,
          y: enemy.y,
          radius: Math.max(36, hazard.radius * 0.58),
          initialRadius: Math.max(36, hazard.radius * 0.58),
          damage: Math.max(2, hazard.damage * 0.72),
          life: Math.min(4, hazard.life + 1),
          tickTimer: 0,
          color: hazard.color,
          sourceDefense: hazard.sourceDefense,
          spreadGeneration: (Number(hazard.spreadGeneration) || 0) + 1
        });
      }
      const growth = Number(specialization?.modifiers?.growthPerKill) || 0;
      const maximumMultiplier = Number(specialization?.modifiers?.maximumRadiusMultiplier) || 1;
      if (growth <= 0) return;
      hazard.radius = Math.min(
        (Number(hazard.initialRadius) || hazard.radius) * maximumMultiplier,
        hazard.radius + growth
      );
    });
    if (enemy.type === 'splitter') {
      const split = EXPANSION?.enemyDefinitions?.splitter?.split || {
        childType: 'swarmer',
        childCount: 3,
        childHpMultiplier: 0.8,
        spreadRadius: 34
      };
      for (let childIndex = 0; childIndex < (Number(split.childCount) || 3); childIndex++) {
        const angle = (Math.PI * 2 * childIndex) / (Number(split.childCount) || 3);
        this.spawnEnemy(split.childType || 'swarmer', enemy.routeIndex, {
          x: enemy.x + Math.cos(angle) * (Number(split.spreadRadius) || 34),
          y: enemy.y + Math.sin(angle) * (Number(split.spreadRadius) || 34),
          waypointIndex: enemy.waypointIndex,
          hpMultiplier: Number(split.childHpMultiplier) || 0.8,
          countForWave: false
        });
      }
    }
    this.getActiveRunMutators().forEach(mutator => {
      const chance = Number(mutator.modifiers?.splitOnDeathChance) || 0;
      if (!enemy.isBoss && enemy.type !== 'splitter' && this.getRunRandom() < chance) {
        const childCount = Math.max(1, Math.floor(Number(mutator.modifiers?.splitChildCount) || 1));
        for (let childIndex = 0; childIndex < childCount; childIndex++) {
          this.spawnEnemy(mutator.modifiers?.splitChildType || 'swarmer', enemy.routeIndex, {
            x: enemy.x + ((childIndex - ((childCount - 1) / 2)) * 16),
            y: enemy.y,
            waypointIndex: enemy.waypointIndex,
            countForWave: false
          });
        }
      }
    });

    this.mutantsKilled++;
    this.combatCombo++;
    this.combatComboTimer = 2.4;
    if ([10, 25, 50, 100].includes(this.combatCombo)) {
      this.addFloatingText(`×${this.combatCombo} FUREUR D'HAVEN !`, this.citadel.x, this.citadel.y - 95, '#f59e0b');
      this.score += this.combatCombo * 2;
    }
    const bossRewards = enemy.bossRewards || null;
    const authoredEnemyReward = Math.max(0, Math.floor(Number(enemy.authoredReward) || 0));
    this.score += bossRewards?.score
      ?? (enemy.isLeviathan
        ? 2000
        : (enemy.isBoss ? 600 : (authoredEnemyReward > 0 ? Math.max(20, authoredEnemyReward * 6) : 50)));

    if (grantsPermanentProgress && this.mutantsKilled >= 1) this.unlockAchievement('first_blood');
    if (grantsPermanentProgress && enemy.isLeviathan) this.unlockAchievement('wave_15');

    const isHeavy = this.isHeavyEnemy(enemy);
    const isElite = enemy.isBoss || isHeavy || this.isSpecialistEnemy(enemy);
    const vesperaPassive = this.selectedHero?.id === 'vespera'
      ? this.getHeroKit('vespera')?.passive
      : null;
    const vesperaModifiers = vesperaPassive?.modifiers || {};
    const rewardMultiplier = this.getRunModifierProduct('coinRewardMultiplier')
      * (isHeavy ? this.getRunModifierProduct('heavyRewardMultiplier') : 1)
      * (isElite ? (Number(vesperaModifiers.eliteRewardMultiplier) || 1) : 1)
      * this.getCoinValueMultiplier();
    const baseCoinReward = bossRewards?.coins
      ?? (enemy.isBoss
        ? 100
        : (authoredEnemyReward > 0 ? authoredEnemyReward : (this.getRunRandom() < 0.45 ? 10 : 0)));
    const coinValue = Math.round(baseCoinReward * rewardMultiplier);
    if (coinValue > 0) {
      this.coins += coinValue;
      if (grantsPermanentProgress) this.totalCoinsEarned += coinValue;
      this.addFloatingText(`+${coinValue} 🪙`, enemy.x, enemy.y, '#f59e0b');
    }
    if (this.selectedHero?.id === 'maris') {
      const modifiers = this.getHeroKit('maris')?.passive?.modifiers || {};
      const distance = Math.hypot(enemy.x - this.citadel.x, enemy.y - this.citadel.y);
      if (
        distance >= (Number(modifiers.minimumDistance) || 360) + this.citadelOutset
        && this.getRunRandom() < (Number(modifiers.coinChance) || 0.28)
      ) {
        const corsairShare = Number(modifiers.coinReward) || 4;
        this.coins += corsairShare;
        if (grantsPermanentProgress) this.totalCoinsEarned += corsairShare;
        this.addFloatingText(`PART +${corsairShare}`, enemy.x, enemy.y - 25, '#38bdf8');
      }
    }
    if (vesperaPassive && isElite) {
      const buffRadius = Number(vesperaModifiers.radius) || 180;
      const buffDuration = (Number(vesperaModifiers.buffDurationMs) || 6000) / 1000;
      const damageMultiplier = Number(vesperaModifiers.onEliteDeathDamageMultiplier) || 1.18;
      let buffedDefenses = 0;
      this.placedTowers.forEach(defense => {
        if (Math.hypot(defense.x - enemy.x, defense.y - enemy.y) > buffRadius) return;
        defense.imperialBuffTimer = Math.max(
          Number(defense.imperialBuffTimer) || 0,
          buffDuration
        );
        defense.imperialDamageMultiplier = Math.max(
          Number(defense.imperialDamageMultiplier) || 1,
          damageMultiplier
        );
        buffedDefenses++;
      });
      if (buffedDefenses > 0) {
        this.addFloatingText(
          `TRIBUT ×${buffedDefenses}`,
          enemy.x,
          enemy.y - 26,
          '#ec4899'
        );
      }
    }

    if (isElite && !this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'gravity_ring',
        x: enemy.x,
        y: enemy.y,
        radius: 10,
        maxRadius: enemy.isBoss ? 110 : 62,
        life: 0.42,
        maxLife: 0.42,
        color: enemy.isBoss ? '#ff3366' : '#f59e0b'
      });
    }

    this.gainFrenzy(enemy.isBoss ? 24 : 7);
    if (grantsPermanentProgress) this.gainAffinity(enemy.isBoss ? 14 : 2);

    if (this.getRunRandom() < 0.08) {
      const pType = POWERUP_TYPES[Math.floor(this.getRunRandom() * POWERUP_TYPES.length)];
      this.addBoundedLoot('powerup', { x: enemy.x, y: enemy.y, radius: 16, type: pType });
    }

    const guaranteedCrateInterval = Math.floor(
      this.getRunModifierMaximum('guaranteedCrateEveryKills')
    );
    const guaranteedCrate = guaranteedCrateInterval > 0
      && this.mutantsKilled % guaranteedCrateInterval === 0;
    if (enemy.isBoss || guaranteedCrate || this.getRunRandom() < 0.07) {
      const isRed = enemy.isBoss || this.getRunRandom() < 0.25;
      this.addBoundedLoot('crate', { x: enemy.x, y: enemy.y, type: isRed ? 'red' : 'blue', radius: 14 });
      audio.playPickup();
    }

    for (let i = 0; i < 8; i++) {
      this.particles.push({ x: enemy.x, y: enemy.y, vx: (Math.random() - 0.5) * 200, vy: (Math.random() - 0.5) * 200, radius: 3 + Math.random() * 4, color: enemy.color, life: 0.4 });
    }
    if (enemy.isBoss && !this.prefersReducedMotion) {
      if (this.particles.length < 220) {
        this.particles.push({
          type: 'sprite_fx',
          row: 1,
          x: enemy.x,
          y: enemy.y,
          size: 140,
          life: 0.45,
          maxLife: 0.45,
          color: enemy.color || '#ff2a5f'
        });
      }
      this.addCameraShake(11);
    }

    this.addXp(
      bossRewards?.xp
      ?? (enemy.isBoss ? 160 : (authoredEnemyReward > 0 ? Math.max(8, authoredEnemyReward * 2) : 20))
    );

    if (enemy.bossDefinitionId) {
      const firstDefeat = grantsPermanentProgress
        && !this.defeatedBossIds.includes(enemy.bossDefinitionId);
      if (firstDefeat) {
        this.defeatedBossIds.push(enemy.bossDefinitionId);
        const permanentReward = Math.max(0, Math.floor(Number(bossRewards?.metaCoins) || 0));
        this.metaCoins += permanentReward;
        this.runMetaCoinsEarned += permanentReward;
        Object.values(HERO_CLASSES).forEach(hero => {
          if (
            hero.unlocked === false
            && hero.unlockRule?.type === 'boss_defeated'
            && hero.unlockRule.bossId === enemy.bossDefinitionId
          ) {
            hero.unlocked = true;
            this.unlockGalleryItem(hero.id);
            this.showFeedback(`${hero.name} rejoint la Salle de Commandement.`, '#00f0ff');
          }
        });
      }
      const definition = this.getBossDefinition(enemy.bossDefinitionId);
      this.showFeedback(
        `${definition?.name || enemy.name} neutralisée${firstDefeat ? ' · nouveau Trône consigné' : ''}`,
        enemy.color
      );
      this.queueBossCinematic(enemy.bossDefinitionId, 'defeat');
      this.saveProgress();
    }

    if (grantsPermanentProgress && enemy.recruitableBossId) {
      this.triggerBossRecruitModal(enemy.recruitableBossId);
    }

    if (grantsPermanentProgress) this.checkGalleryUnlocks();
    this.updateHUD();
  }

  gainFrenzy(amount) {
    if (this.isOverdriveActive) return;
    const chargeMultiplier = this.placedTowers
      .filter(tower => tower.type === 'shrine')
      .reduce((multiplier, shrine) => {
        const specialization = this.getDefenseSpecializationOptions(shrine)
          .find(option => option.id === shrine.specializationId);
        return multiplier * (Number(specialization?.modifiers?.ultimateChargeMultiplier) || 1);
      }, 1);
    this.frenzyMeter = Math.min(this.maxFrenzyMeter, this.frenzyMeter + (amount * chargeMultiplier * (this.hasResearch('res_frenzy_core') ? 1.15 : 1)));
    if (this.frenzyMeter >= this.maxFrenzyMeter) {
      this.announce('Overdrive prêt. Appuyez sur F ou utilisez le bouton Overdrive.');
    }
  }

  updatePowerups(dt = 0) {
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.life = Number.isFinite(p.life) ? p.life - dt : LOOT_CONFIG.lifetime;
      if (p.life <= 0) {
        this.powerups.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.citadel.x - p.x, this.citadel.y - p.y) < this.citadel.radius + p.radius + (this.getEffectiveShopUpgrade('magnetRange') * 20) || this.isInsideMagnetField(p)) {
        this.activatePowerup(p.type);
        this.powerups.splice(i, 1);
      }
    }
  }

  activatePowerup(p) {
    audio.playPickup();
    this.addFloatingText(`BONUS · ${String(p.name || '').toUpperCase()}`, this.citadel.x, this.citadel.y - 60, p.color);
    if (!this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'gravity_ring',
        x: this.citadel.x,
        y: this.citadel.y,
        radius: 24,
        maxRadius: p.id === 'nuke' ? 420 : 180,
        life: p.id === 'nuke' ? 0.7 : 0.45,
        maxLife: p.id === 'nuke' ? 0.7 : 0.45,
        color: p.color || '#00f0ff'
      });
    }

    if (p.id === 'nuke') {
      this.addCameraShake(12);
      audio.playNuke();
      [...this.enemies].forEach(e => this.damageEnemy(e, 9999));
    } else if (p.id === 'freeze') {
      audio.playFreeze();
      this.freezeTimer = 5.0;
    } else if (p.id === 'quad') {
      this.quadDamageTimer = 8.0;
    } else if (p.id === 'magnet') {
      this.crates.forEach(c => { c.x = this.citadel.x; c.y = this.citadel.y; });
      this.powerups.forEach(powerup => { powerup.x = this.citadel.x; powerup.y = this.citadel.y; });
    } else if (p.id === 'invincible') {
      this.invincibleTimer = 6.0;
    } else if (p.id === 'frenzy') {
      this.frenzyMeter = this.maxFrenzyMeter;
    }
    this.updateHUD();
  }

  addXp(amount) {
    this.xp += amount;
    while (this.xp >= this.nextLevelXp) {
      this.xp -= this.nextLevelXp;
      this.level++;
      this.nextLevelXp = Math.round(this.nextLevelXp * 1.3);
      this.pendingLevelChoices++;
    }
    if (this.pendingLevelChoices > 0 && !document.getElementById('level-up-modal')?.classList.contains('active')) {
      audio.playPickup();
      this.triggerLevelUpModal();
    }
  }

  updateCrates(dt = 0) {
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      c.life = Number.isFinite(c.life) ? c.life - dt : LOOT_CONFIG.lifetime;
      if (c.life <= 0) {
        this.crates.splice(i, 1);
        continue;
      }
      if (Math.hypot(this.citadel.x - c.x, this.citadel.y - c.y) < this.citadel.radius + c.radius + (this.getEffectiveShopUpgrade('magnetRange') * 20) || this.isInsideMagnetField(c)) {
        audio.playPickup();
        if (!this.prefersReducedMotion && this.particles.length < 220) {
          this.particles.push({
            type: 'sprite_fx',
            row: 3,
            x: c.x,
            y: c.y,
            size: 64,
            life: 0.32,
            maxLife: 0.32,
            color: c.type === 'red' ? '#ff2a5f' : '#00f0ff'
          });
        }
        if (c.type === 'red') this.triggerEvolutionModal();
        else this.triggerLevelUpModal();
        this.crates.splice(i, 1);
        break;
      }
    }
  }

  isInsideMagnetField(item) {
    return this.placedTowers.some(tower => tower.type === 'magnet' && Math.hypot(tower.x - item.x, tower.y - item.y) <= tower.range);
  }

  getCoinValueMultiplier() {
    return this.placedTowers
      .filter(tower => tower.type === 'magnet')
      .reduce((multiplier, magnet) => {
        const specialization = this.getDefenseSpecializationOptions(magnet)
          .find(option => option.id === magnet.specializationId);
        return multiplier * (Number(specialization?.modifiers?.coinValueMultiplier) || 1);
      }, 1);
  }

  triggerHeroAbility() {
    if (this.abilityCooldownTimer > 0 || this.isPaused) return;
    return this.armHeroAbilityTargeting();
  }

  armHeroAbilityTargeting() {
    if (this.abilityCooldownTimer > 0 || this.isGameplayInputBlocked()) {
      return { ok: false, reason: 'unavailable' };
    }
    const kit = this.getHeroKit(this.selectedHero.id);
    this.activeHeroTargeting = {
      heroId: this.selectedHero.id,
      targeting: kit?.active?.targeting || 'ground_point',
      ability: kit?.active || null
    };
    if (this.canvas?.dataset) this.canvas.dataset.abilityTargeting = this.activeHeroTargeting.targeting;
    const button = document.getElementById('btn-hero-skill');
    button?.setAttribute('aria-pressed', 'true');
    this.showFeedback(`${this.selectedHero.abilityName} · choisissez une cible`, '#00f0ff');
    return { ok: true, targeting: this.activeHeroTargeting };
  }

  cancelHeroAbilityTargeting() {
    if (!this.activeHeroTargeting) return false;
    this.activeHeroTargeting = null;
    if (this.canvas?.dataset) delete this.canvas.dataset.abilityTargeting;
    document.getElementById('btn-hero-skill')?.setAttribute('aria-pressed', 'false');
    this.announce('Ciblage du pouvoir annulé.');
    return true;
  }

  executeHeroAbilityAt(x, y) {
    if (this.isGameplayInputBlocked()) return false;
    const targeting = this.activeHeroTargeting;
    if (!targeting || targeting.heroId !== this.selectedHero.id) {
      return { ok: false, reason: 'not-armed' };
    }
    const metrics = this.getBattlefieldCameraMetrics();
    const targetX = Math.max(metrics.approachLeft, Math.min(metrics.approachRight, Number(x) || 0));
    const targetY = Math.max(metrics.approachTop, Math.min(metrics.approachBottom, Number(y) || 0));
    const heroId = this.selectedHero.id;
    const effect = targeting.ability?.effect || {};
    let affected = 0;
    let color = '#00f0ff';

    if (heroId === 'aria') {
      this.decoys.push({
        x: targetX,
        y: targetY,
        radius: Number(effect.radius) || 125,
        life: (Number(effect.durationMs) || 6000) / 1000,
        shieldHp: Number(effect.shieldHp) || 850,
        pulseDamage: 0,
        pulseRadius: 0,
        explosionDamage: 0,
        explosionRadius: 0,
        color: '#67e8f9',
        heroId
      });
      color = '#67e8f9';
    } else if (heroId === 'kira') {
      this.decoys.push({
        x: targetX,
        y: targetY,
        radius: 24,
        life: (Number(effect.durationMs) || 5200) / 1000,
        pulseDamage: 0,
        pulseRadius: Number(effect.tauntRadius) || 150,
        explosionDamage: Number(effect.explosionDamage) || 260,
        explosionRadius: Number(effect.explosionRadius) || 105,
        color: '#a855f7',
        heroId
      });
      color = '#a855f7';
    } else if (heroId === 'rin') {
      this.hazards.push({
        x: targetX,
        y: targetY,
        radius: Number(effect.radius) || 145,
        damage: (Number(effect.damagePerSecond) || 72) * 0.45,
        life: (Number(effect.durationMs) || 6500) / 1000,
        tickTimer: 0,
        color: '#f97316',
        ground: false,
        heroId: 'rin',
        pullStrength: Number(effect.pullStrength) || 0.5
      });
      color = '#f97316';
    } else if (heroId === 'selene') {
      const angle = Math.atan2(targetY - this.citadel.y, targetX - this.citadel.x);
      const end = {
        x: this.citadel.x + Math.cos(angle) * ((Number(effect.length) || 560) + this.citadelOutset),
        y: this.citadel.y + Math.sin(angle) * ((Number(effect.length) || 560) + this.citadelOutset)
      };
      this.enemies.forEach(enemy => {
        if (this.distToSegment(enemy, this.citadel, end) <= enemy.radius + ((Number(effect.width) || 52) / 2)) {
          this.damageEnemy(enemy, Number(effect.damage) || 310);
          enemy.slowTimer = Math.max(enemy.slowTimer || 0, (Number(effect.slowDurationMs) || 5000) / 1000);
          enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, Number(effect.slowMultiplier) || 0.52);
          affected++;
        }
      });
      this.particles.push({
        type: 'rail_beam',
        x1: this.citadel.x,
        y1: this.citadel.y,
        x2: end.x,
        y2: end.y,
        life: 0.5,
        color: '#67e8f9'
      });
      color = '#67e8f9';
    } else if (heroId === 'vespera') {
      const enemy = this.enemies
        .filter(candidate => !candidate.isBoss && !candidate.dead)
        .sort((left, right) => (
          Math.hypot(left.x - targetX, left.y - targetY) - Math.hypot(right.x - targetX, right.y - targetY)
        ))[0];
      if (!enemy || Math.hypot(enemy.x - targetX, enemy.y - targetY) > 120) {
        return { ok: false, reason: 'invalid-target' };
      }
      enemy.convertedTimer = (Number(effect.durationMs) || 8500) / 1000;
      enemy.convertedDamageMultiplier = Number(effect.convertedDamageMultiplier) || 1.4;
      affected = 1;
      color = '#ec4899';
    } else if (heroId === 'carmilla') {
      const defense = this.placedTowers
        .slice()
        .sort((left, right) => (
          Math.hypot(left.x - targetX, left.y - targetY) - Math.hypot(right.x - targetX, right.y - targetY)
        ))[0];
      if (!defense || Math.hypot(defense.x - targetX, defense.y - targetY) > this.getDefenseHitRadius(defense) * 2) {
        return { ok: false, reason: 'invalid-target' };
      }
      const storedCharge = Math.max(0, Number(this.carmillaStoredCharge) || 0);
      const reserveDamageMultiplier = 1 + (storedCharge / 100);
      const reserveDurationMultiplier = 1 + (storedCharge / 200);
      defense.hp = Math.max(1, defense.hp * (1 - (Number(effect.defenseHpCostPercent) || 0.22)));
      defense.damage *= (Number(effect.damageMultiplier) || 1.75) * reserveDamageMultiplier;
      if (defense.fireRate > 0) defense.fireRate *= Number(effect.fireRateMultiplier) || 0.65;
      defense.abilityBuffTimer = (
        ((Number(effect.durationMs) || 7500) / 1000) * reserveDurationMultiplier
      );
      defense.abilityLifesteal = (Number(effect.lifesteal) || 0.18) + (storedCharge / 500);
      this.carmillaStoredCharge = 0;
      affected = 1;
      color = '#be123c';
    } else if (CHARACTER_EXPANSION?.heroKits?.[heroId]) {
      const mechanic = targeting.ability?.mechanic;
      if (mechanic === 'nyx_chromatic_breach') {
        this.hazards.push({
          x: targetX,
          y: targetY,
          radius: Number(effect.radius) || 135,
          damage: 1,
          life: (Number(effect.durationMs) || 6000) / 1000,
          tickTimer: 0,
          color: '#22d3ee',
          ground: false,
          heroId,
          slowMultiplier: Number(effect.slowMultiplier) || 0.62,
          damageTakenMultiplier: Number(effect.damageTakenMultiplier) || 1.2
        });
        affected = 1;
        color = '#22d3ee';
      } else if (mechanic === 'aurelia_chrono_valve') {
        this.placedTowers.forEach(defense => {
          if (Math.hypot(defense.x - targetX, defense.y - targetY) > Number(effect.radius || 170)) return;
          if (defense.fireRate > 0) {
            defense.fireRate *= Number(effect.fireRateMultiplier) || 0.72;
          }
          defense.timer += Number(effect.cooldownReductionMs) || 400;
          defense.abilityBuffTimer = Math.max(
            Number(defense.abilityBuffTimer) || 0,
            (Number(effect.durationMs) || 7000) / 1000
          );
          affected++;
        });
        color = '#f59e0b';
      } else if (mechanic === 'maris_blacktide_broadside') {
        const nearestEnemy = this.enemies
          .filter(enemy => !enemy.dead)
          .sort((left, right) => (
            Math.hypot(left.x - targetX, left.y - targetY)
            - Math.hypot(right.x - targetX, right.y - targetY)
          ))[0];
        const nearestRoute = this.spawnRoutes.find(route => route.id === nearestEnemy?.routeId)
          || this.spawnRoutes
          .map(route => ({
            route,
            distance: Math.min(
              ...(route.polyline || [route.spawn]).map(point => Math.hypot(point.x - targetX, point.y - targetY))
            )
          }))
          .sort((left, right) => left.distance - right.distance)[0]?.route;
        this.enemies
          .filter(enemy => !enemy.dead && enemy.routeId === nearestRoute?.id)
          .sort((left, right) => right.waypointIndex - left.waypointIndex)
          .slice(0, Number(effect.shellCount) || 7)
          .forEach(enemy => {
            this.createExplosion(
              enemy.x,
              enemy.y,
              Number(effect.blastRadius) || 72,
              Number(effect.damage) || 105
            );
            affected++;
          });
        color = '#38bdf8';
      } else if (mechanic === 'zahra_thousand_skies_mirage') {
        this.decoys.push({
          x: targetX,
          y: targetY,
          radius: Number(effect.radius) || 150,
          life: (Number(effect.durationMs) || 6500) / 1000,
          pulseDamage: (Number(effect.burnDamagePerSecond) || 38) * 0.5,
          pulseRadius: Number(effect.radius) || 150,
          explosionDamage: 0,
          color: '#fbbf24',
          heroId
        });
        affected = 1;
        color = '#fbbf24';
      } else if (mechanic === 'mircalla_porcelain_court') {
        this.decoys.push({
          x: targetX,
          y: targetY,
          radius: Number(effect.radius) || 145,
          life: (Number(effect.durationMs) || 7500) / 1000,
          pulseDamage: 0,
          pulseRadius: 0,
          explosionDamage: 0,
          projectileInterceptions: (Number(effect.sentinelCount) || 4)
            * (Number(effect.interceptsPerSentinel) || 3),
          color: '#f9a8d4',
          heroId
        });
        affected = 1;
        color = '#f9a8d4';
      } else if (mechanic === 'isolde_mourne_requiem') {
        this.enemies.forEach(enemy => {
          if (Math.hypot(enemy.x - targetX, enemy.y - targetY) > Number(effect.radius || 210)) return;
          enemy.damageDebuffMultiplier = Number(effect.enemyDamageMultiplier) || 0.72;
          enemy.damageDebuffTimer = (Number(effect.durationMs) || 6000) / 1000;
          affected++;
        });
        this.placedTowers
          .filter(defense => defense.type === 'barrier')
          .forEach(defense => {
            defense.hp = Math.min(
              defense.maxHp,
              defense.hp + (defense.maxHp * (Number(effect.barrierHealPercent) || 0.22))
            );
          });
        color = '#c084fc';
      } else if (['hana_kurogane_moon', 'vega_heliosphere_lance'].includes(mechanic)) {
        const angle = Math.atan2(targetY - this.citadel.y, targetX - this.citadel.x);
        const end = {
          x: this.citadel.x + Math.cos(angle) * ((Number(effect.length) || 640) + this.citadelOutset),
          y: this.citadel.y + Math.sin(angle) * ((Number(effect.length) || 640) + this.citadelOutset)
        };
        this.enemies.forEach(enemy => {
          if (this.distToSegment(enemy, this.citadel, end) > enemy.radius + ((Number(effect.width) || 46) / 2)) return;
          this.damageEnemy(enemy, Number(effect.damage) || 360, {
            ignoreShield: mechanic === 'vega_heliosphere_lance'
          });
          if (!enemy.dead && mechanic === 'hana_kurogane_moon') {
            enemy.markedDamageTakenMultiplier = Math.max(
              Number(enemy.markedDamageTakenMultiplier) || 1,
              1.2
            );
            enemy.markedTimer = (Number(effect.markDurationMs) || 5500) / 1000;
          }
          affected++;
        });
        this.particles.push({
          type: 'rail_beam',
          x1: this.citadel.x,
          y1: this.citadel.y,
          x2: end.x,
          y2: end.y,
          life: 0.5,
          color: mechanic === 'hana_kurogane_moon' ? '#fb7185' : '#fbbf24'
        });
        color = mechanic === 'hana_kurogane_moon' ? '#fb7185' : '#fbbf24';
      } else if (mechanic === 'freyja_blizzard_oath') {
        this.hazards.push({
          x: targetX,
          y: targetY,
          radius: Number(effect.radius) || 175,
          damage: 8,
          life: (Number(effect.durationMs) || 7000) / 1000,
          tickTimer: 0,
          color: '#67e8f9',
          ground: false,
          heroId,
          slowMultiplier: Number(effect.slowMultiplier) || 0.5
        });
        this.hostileProjectileFreezeTimer = Math.max(
          this.hostileProjectileFreezeTimer,
          (Number(effect.projectileFreezeMs) || 2500) / 1000
        );
        affected = 1;
        color = '#67e8f9';
      } else if (mechanic === 'amara_verdigris_bloom') {
        this.hazards.push({
          x: targetX,
          y: targetY,
          radius: Number(effect.radius) || 155,
          damage: (Number(effect.damagePerSecond) || 62) * 0.45,
          life: (Number(effect.durationMs) || 8500) / 1000,
          tickTimer: 0,
          color: '#34d399',
          ground: false,
          heroId,
          armorReduction: Number(effect.armorReduction) || 0.24,
          defenseHealPerTick: (Number(effect.defenseHealPerSecond) || 8) * 0.45
        });
        affected = 1;
        color = '#34d399';
      }
    }

    audio.playAbility();
    this.abilityCooldownTimer = (Number(targeting.ability?.cooldownMs)
      ? targeting.ability.cooldownMs / 1000
      : this.selectedHero.cooldown) * this.getHeroCooldownMultiplier();
    if (heroId === 'kira') this.decoysDeployedCount++;
    this.heroFacingAngle = Math.atan2(targetY - this.citadel.y, targetX - this.citadel.x);
    this.heroAnimationState = 'ability';
    this.heroAnimationTimer = 0.72;
    this.activeHeroTargeting = null;
    if (this.canvas?.dataset) delete this.canvas.dataset.abilityTargeting;
    document.getElementById('btn-hero-skill')?.setAttribute('aria-pressed', 'false');
    this.showFeedback(`${this.selectedHero.abilityName} déclenché${affected ? ` · ${affected}` : ''}`, color);
    this.checkGalleryUnlocks();
    return { ok: true, heroId, affected };
  }

  applySelectedHeroUltimate() {
    const heroId = this.selectedHero.id;
    const kit = this.getHeroKit(heroId);
    const effect = kit?.ultimate?.effect || {};

    if (heroId === 'aria') {
      this.healCitadel(
        this.citadel.maxHp * (Number(effect.citadelHealPercent) || 0.2)
      );
      const duration = (Number(effect.barrierInvulnerabilityMs) || 7000) / 1000;
      this.placedTowers
        .filter(defense => defense.type === 'barrier')
        .forEach(defense => {
          defense.ultimateInvulnerableTimer = Math.max(
            Number(defense.ultimateInvulnerableTimer) || 0,
            duration
          );
        });
      this.heroUltimateDefenseDamageTimer = duration;
    } else if (heroId === 'kira') {
      this.enemies
        .filter(enemy => !enemy.dead && !enemy.isBoss)
        .sort((left, right) => right.hp - left.hp)
        .slice(0, Number(effect.targetCount) || 6)
        .forEach(enemy => {
          this.damageEnemy(enemy, Number(effect.damage) || 620);
          if (!enemy.dead) {
            enemy.markedDamageTakenMultiplier = Math.max(
              Number(enemy.markedDamageTakenMultiplier) || 1,
              1.22
            );
            enemy.markedTimer = Math.max(Number(enemy.markedTimer) || 0, 8);
          }
        });
    } else if (heroId === 'rin') {
      const maximumStacks = Number(kit?.passive?.modifiers?.maxStacks) || 5;
      [...this.enemies]
        .filter(enemy => !enemy.dead && enemy.armorBreakTimer > 0 && (Number(enemy.rinEmberStacks) || 0) >= maximumStacks)
        .forEach(enemy => {
          enemy.rinEmberStacks = 0;
          this.createExplosion(enemy.x, enemy.y, 60, (Number(effect.routeDamagePerSecond) || 95) * 2);
        });
      this.spawnRoutes.forEach(route => {
        const points = route.polyline || [];
        const anchor = points[Math.max(0, Math.floor((points.length - 1) / 2))] || route.spawn;
        this.hazards.push({
          x: anchor.x,
          y: anchor.y,
          radius: 120,
          damage: (Number(effect.routeDamagePerSecond) || 95) * 0.45,
          life: (Number(effect.durationMs) || 5500) / 1000,
          tickTimer: 0,
          color: '#f97316',
          ground: false,
          heroId: 'rin'
        });
      });
    } else if (heroId === 'selene') {
      const duration = (Number(effect.enemyTimeStopMs) || 5000) / 1000;
      this.enemies.forEach(enemy => {
        this.applyEnemyStun(enemy, duration);
      });
      this.hostileProjectileFreezeTimer = Math.max(
        this.hostileProjectileFreezeTimer,
        (Number(effect.hostileProjectileTimeStopMs) || 5000) / 1000
      );
    } else if (heroId === 'vespera') {
      const fearDuration = (Number(effect.fearDurationMs) || 4200) / 1000;
      this.enemies
        .filter(enemy => !enemy.dead && !enemy.isBoss)
        .forEach(enemy => {
          enemy.stunTimer = Math.max(enemy.stunTimer || 0, fearDuration);
        });
      const threshold = Number(effect.permanentConvertHealthThreshold) || 0.2;
      const converted = this.enemies
        .filter(enemy => (
          !enemy.dead
          && !enemy.isBoss
          && this.isSpecialistEnemy(enemy)
          && enemy.hp / Math.max(1, enemy.maxHp) <= threshold
        ))
        .sort((left, right) => right.damage - left.damage)[0];
      if (converted) {
        const index = this.enemies.indexOf(converted);
        if (index >= 0) this.enemies.splice(index, 1);
        this.mercenaries.push({
          x: converted.x,
          y: converted.y,
          angle: this.mercenaries.length * ((Math.PI * 2) / 3),
          damage: Math.max(30, converted.damage * 1.4),
          fireRate: 520,
          range: 330,
          timer: 0,
          name: `${converted.name} ralliée`
        });
      }
    } else if (heroId === 'carmilla') {
      [...this.enemies].forEach(enemy => {
        this.damageEnemy(enemy, Number(effect.globalDamage) || 360);
      });
      this.placedTowers.forEach(defense => {
        defense.hp = Math.min(
          defense.maxHp,
          defense.hp + (defense.maxHp * (Number(effect.defenseHealPercent) || 0.35))
        );
      });
      this.invincibleTimer = Math.max(
        this.invincibleTimer,
        (Number(effect.durationMs) || 6000) / 1000
      );
    } else if (CHARACTER_EXPANSION?.heroKits?.[heroId]) {
      const mechanic = kit?.ultimate?.mechanic;
      if (mechanic === 'nyx_city_blackout') {
        const duration = (Number(effect.stunDurationMs) || 4200) / 1000;
        this.enemies.forEach(enemy => {
          this.applyEnemyStun(enemy, duration);
        });
        this.placedTowers
          .filter(defense => defense.id === 'railgun_pylon')
          .forEach(defense => {
            defense.damage *= Number(effect.railDamageMultiplier) || 1.35;
            defense.abilityBuffTimer = Math.max(
              Number(defense.abilityBuffTimer) || 0,
              (Number(effect.buffDurationMs) || 6500) / 1000
            );
          });
      } else if (mechanic === 'aurelia_golden_minute') {
        const freezeDuration = (Number(effect.enemyFreezeMs) || 4500) / 1000;
        this.enemies.forEach(enemy => {
          this.applyEnemyStun(enemy, freezeDuration);
        });
        this.placedTowers.forEach(defense => {
          if (defense.fireRate > 0) {
            defense.fireRate *= Number(effect.defenseFireRateMultiplier) || 0.62;
          }
          defense.abilityBuffTimer = Math.max(
            Number(defense.abilityBuffTimer) || 0,
            (Number(effect.defenseBuffMs) || 6000) / 1000
          );
        });
      } else if (mechanic === 'maris_spectral_armada') {
        const totalDamage = (Number(effect.volleys) || 3) * (Number(effect.damage) || 150);
        [...this.enemies].forEach(enemy => {
          this.damageEnemy(enemy, enemy.isBoss ? totalDamage * 0.55 : totalDamage);
        });
      } else if (mechanic === 'zahra_palace_of_dawn') {
        this.spawnRoutes.forEach(route => {
          const points = route.polyline || [];
          const anchor = points[Math.max(0, Math.floor((points.length - 1) / 2))] || route.spawn;
          this.decoys.push({
            x: anchor.x,
            y: anchor.y,
            radius: 120,
            life: (Number(effect.durationMs) || 8000) / 1000,
            shieldHp: Number(effect.decoyHpPerRoute) || 700,
            projectileInterceptions: Number(effect.projectileAbsorptions) || 12,
            pulseDamage: 0,
            pulseRadius: 0,
            explosionDamage: 0,
            color: '#fbbf24',
            heroId
          });
        });
      } else if (mechanic === 'mircalla_black_dollhouse') {
        this.enemies
          .filter(enemy => !enemy.isBoss && this.isSpecialistEnemy(enemy))
          .slice(0, Number(effect.targetLimit) || 8)
          .forEach(enemy => {
            enemy.stunTimer = Math.max(
              Number(enemy.stunTimer) || 0,
              (Number(effect.specialistStasisMs) || 5000) / 1000
            );
            this.damageEnemy(
              enemy,
              Math.max(80, enemy.damage * (Number(effect.reflectedDamageMultiplier) || 1.4))
            );
          });
      } else if (mechanic === 'isolde_choir_of_last') {
        const totalDamage = (Number(effect.pulseCount) || 5) * (Number(effect.pulseDamage) || 95);
        [...this.enemies].forEach(enemy => {
          this.damageEnemy(enemy, enemy.isBoss ? totalDamage * 0.45 : totalDamage);
          if (!enemy.dead && !enemy.isBoss) {
            enemy.stunTimer = Math.max(
              Number(enemy.stunTimer) || 0,
              (Number(effect.finalFearMs) || 3200) / 1000
            );
          }
        });
      } else if (mechanic === 'hana_seven_cuts') {
        const targets = this.enemies
          .filter(enemy => !enemy.dead)
          .sort((left, right) => (
            Math.hypot(left.x - this.citadel.x, left.y - this.citadel.y)
            - Math.hypot(right.x - this.citadel.x, right.y - this.citadel.y)
          ));
        const strikeCount = Math.max(1, Math.floor(Number(effect.strikeCount) || 7));
        for (let strikeIndex = 0; strikeIndex < strikeCount && targets.length > 0; strikeIndex++) {
          const enemy = targets[strikeIndex % targets.length];
          if (enemy.dead) {
            targets.splice(strikeIndex % targets.length, 1);
            strikeIndex--;
            continue;
          }
          const multiplier = enemy.isBoss ? (Number(effect.bossDamageMultiplier) || 0.3) : 1;
          this.damageEnemy(enemy, (Number(effect.strikeDamage) || 285) * multiplier);
        }
      } else if (mechanic === 'freyja_fimbul_countercharge') {
        [...this.enemies].forEach(enemy => {
          this.displaceEnemy(enemy, this.citadel.x, this.citadel.y, Number(effect.pushDistance) || 150);
          if (enemy.slowTimer > 0) {
            this.damageEnemy(enemy, Number(effect.frozenDamage) || 420);
            if (!enemy.dead) {
              enemy.armorBreakMultiplier = Math.max(
                Number(enemy.armorBreakMultiplier) || 1,
                1 + (Number(effect.armorBreak) || 0.3)
              );
              enemy.armorBreakTimer = (Number(effect.armorBreakMs) || 6500) / 1000;
            }
          }
        });
      } else if (mechanic === 'vega_solari_corona') {
        const totalDamage = (Number(effect.pulseCount) || 3) * (Number(effect.globalDamage) || 180);
        [...this.enemies].forEach(enemy => {
          this.damageEnemy(enemy, enemy.isBoss ? totalDamage * 0.6 : totalDamage);
        });
        this.enemyBullets = this.enemyBullets.filter(bullet => (
          Math.hypot(bullet.x - this.citadel.x, bullet.y - this.citadel.y)
          > (Number(effect.projectileClearRadius) || 1200)
        ));
      } else if (mechanic === 'amara_garden_after_ruin') {
        const anchors = this.enemies
          .filter(enemy => !enemy.dead)
          .slice(0, Number(effect.gardenCount) || 8)
          .map(enemy => ({ x: enemy.x, y: enemy.y }));
        while (anchors.length < Math.min(Number(effect.gardenCount) || 8, this.spawnRoutes.length)) {
          const route = this.spawnRoutes[anchors.length];
          const points = route.polyline || [];
          anchors.push(points[Math.max(0, Math.floor((points.length - 1) / 2))] || route.spawn);
        }
        anchors.forEach(anchor => {
          this.hazards.push({
            x: anchor.x,
            y: anchor.y,
            radius: Number(effect.radius) || 115,
            damage: (Number(effect.damagePerSecond) || 78) * 0.45,
            life: (Number(effect.durationMs) || 7000) / 1000,
            tickTimer: 0,
            color: '#34d399',
            ground: false,
            heroId
          });
        });
        this.healCitadel(this.citadel.maxHp * (Number(effect.citadelHealPercent) || 0.16));
      }
    }

    this.showFeedback(kit?.ultimate?.name || 'Ultime de Valkyrie', '#f59e0b');
    this.updateHUD();
  }

  triggerOverdrive() {
    if (this.isGameplayInputBlocked() || this.isOverdriveActive) return;
    if (this.frenzyMeter < this.maxFrenzyMeter) {
      this.announce(`Overdrive indisponible. Charge à ${Math.round(this.frenzyMeter)} pour cent.`);
      return;
    }

    audio.playOverdrive();
    this.isOverdriveActive = true;
    this.overdriveTimer = 6.0;
    this.overdriveCount++;
    this.heroAnimationState = 'ultimate';
    this.heroAnimationTimer = 0.95;
    this.addCameraShake(10);
    this.showTacticalBanner(
      'SURCHARGE VALKYRIE',
      'OVERDRIVE ACTIF',
      `${this.selectedHero?.name || 'Valkyrie'} · Limiteurs désactivés`,
      'amber',
      2600
    );
    this.showCommanderComms('overdrive');
    this.applySelectedHeroUltimate();

    // Citadel Aegis Shockwave pulse on Overdrive
    if (!this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'gravity_ring',
        x: this.citadel.x,
        y: this.citadel.y,
        radius: 36,
        maxRadius: 270 + this.citadelOutset,
        life: 0.55,
        maxLife: 0.55,
        color: '#f59e0b'
      });
      if (this.activeDuoComboId) {
        const pact = (DLC_PACKS.freeExpansions || []).find(e => e.id === 'free_eclipse_pact');
        const duo = pact?.duoCombos?.find(d => d.id === this.activeDuoComboId);
        if (duo) {
          this.particles.push({
            type: 'gravity_ring',
            dlcDuoId: duo.id,
            x: this.citadel.x,
            y: this.citadel.y,
            radius: 48,
            maxRadius: 340 + this.citadelOutset,
            life: 0.68,
            maxLife: 0.68,
            color: '#ec4899'
          });
          this.addFloatingText?.(`DUO · ${duo.name.toUpperCase()} !`, this.citadel.x, this.citadel.y - 102, '#ec4899');
        }
      }
    }
    this.enemies.forEach(enemy => {
      if (!enemy || enemy.hp <= 0) return;
      const dist = Math.hypot(enemy.x - this.citadel.x, enemy.y - this.citadel.y);
      if (dist <= 220 + this.citadelOutset) {
        enemy.slowTimer = Math.max(enemy.slowTimer || 0, 2.0);
      }
    });

    if (this.overdriveCount >= 3) this.unlockAchievement('frenzy_master');

    this.addFloatingText('OVERDRIVE FRÉNÉSIE ACTIVÉ !', this.citadel.x, this.citadel.y - 70, '#f59e0b');
    this.unlockGalleryItem('selene');
    this.updateHUD();
  }

  // --- Sub-Modals Handlers --- //

  openBiolabModal() {
    const modal = document.getElementById('biolab-modal');
    if (!modal) return;
    document.getElementById('biolab-coins-txt').textContent = `${this.coins} 🪙`;
    const buyButton = document.getElementById('btn-buy-pet-1');
    const upgradeButton = document.getElementById('btn-upgrade-pets');
    const petLevel = this.petDrones.length ? Math.max(...this.petDrones.map(drone => Math.max(1, Number(drone.level) || 1))) : 1;
    const activationCost = 150 + (this.petDrones.length * 50);
    const upgradeCost = 100 + (petLevel * 75);
    const status = document.getElementById('biolab-status-txt');
    if (status) status.textContent = `Escadrille : ${this.petDrones.length} / 3 · Niveau ${petLevel}`;
    buyButton.textContent = this.petDrones.length >= 3 ? 'ESCADRILLE COMPLÈTE' : `ACTIVER · ${activationCost} 🪙`;
    buyButton.disabled = this.petDrones.length >= 3 || this.coins < activationCost;
    upgradeButton.textContent = petLevel >= 3 ? 'NIVEAU MAXIMUM' : `AMÉLIORER · ${upgradeCost} 🪙`;
    upgradeButton.disabled = !this.petDrones.length || petLevel >= 3 || this.coins < upgradeCost;

    buyButton.onclick = () => {
      if (this.petDrones.length < 3 && this.coins >= activationCost) {
        this.coins -= activationCost;
        this.petDrones.push({
          angle: this.petDrones.length * ((Math.PI * 2) / 3),
          timer: 0,
          level: petLevel,
          damage: 25 * (1 + ((petLevel - 1) * 0.55)),
          fireRate: 400 * (1 - ((petLevel - 1) * 0.12)),
          name: 'Chiroptère IA'
        });
        audio.playPickup();
        this.showFeedback('Familier IA Chiroptère activé !', '#ec4899');
        this.openBiolabModal();
        this.updateHUD();
      }
    };
    upgradeButton.onclick = () => {
      if (!this.petDrones.length || petLevel >= 3 || this.coins < upgradeCost) return;
      this.coins -= upgradeCost;
      const nextLevel = petLevel + 1;
      this.petDrones.forEach(drone => {
        drone.level = nextLevel;
        drone.damage = 25 * (1 + ((nextLevel - 1) * 0.55));
        drone.fireRate = 400 * (1 - ((nextLevel - 1) * 0.12));
      });
      audio.playPickup();
      this.showFeedback(`Escadrille Chiroptère · niveau ${nextLevel}`, '#ec4899');
      this.openBiolabModal();
      this.updateHUD();
    };
    this.openModal(modal);
  }

  openTowerInfinitumModal() {
    if (this.dailyChallenge) {
      this.showFeedback('La Tour est fermée pendant le contrat quotidien standardisé.', '#f59e0b');
      this.announce('Tour indisponible pendant le défi quotidien.');
      return;
    }
    if (this.isTowerMode) {
      this.showFeedback('Un étage de la Tour est déjà en cours.', '#a855f7');
      return;
    }
    const modal = document.getElementById('tower-infinitum-modal');
    if (!modal) return;
    document.getElementById('tower-floor-txt').textContent = this.towerCompleted
      ? 'Tour maîtrisée · Étage 100 rejouable'
      : `Étage ${this.towerFloor} / 100`;
    const mutators = (EXPANSION.infinitumMutators || []).length > 0
      ? EXPANSION.infinitumMutators
      : [
        { id: 'armored', name: 'Carapace abyssale', description: '+65 % de santé ennemie.' },
        { id: 'haste', name: 'Pulsation accélérée', description: '+35 % de vitesse ennemie.' },
        { id: 'swarm', name: 'Marée démoniaque', description: '+50 % d’ennemis, cadence accrue.' }
      ];
    if (!this.pendingTowerMutator || this.pendingTowerMutatorFloor !== this.towerFloor) {
      const available = mutators.filter(mutator => !this.towerMutators.some(active => active.id === mutator.id));
      const candidates = available.length > 0 ? available : mutators;
      this.pendingTowerMutator = candidates[Math.floor(this.getRunRandom() * candidates.length)];
      this.pendingTowerMutatorFloor = this.towerFloor;
    }
    document.getElementById('tower-mutator-txt').textContent = `${this.pendingTowerMutator.name} — ${this.pendingTowerMutator.description || this.pendingTowerMutator.desc}`;
    this.updateInfinitumProgress();

    const startButton = document.getElementById('btn-start-floor');
    startButton.textContent = this.towerCompleted ? 'Rejouer l’Étage 100' : `Gravir l’Étage ${this.towerFloor}`;
    startButton.onclick = () => {
      this.towerMutatorsBeforeAttempt = this.towerMutators.slice();
      const floorMutator = this.pendingTowerMutator;
      if (!this.towerMutators.some(mutator => mutator.id === floorMutator.id)) {
        this.towerMutators.push(floorMutator);
      }
      const campaignState = this.captureGameplayState();
      this.startNewGame({
        difficulty: campaignState.difficulty,
        campaignId: campaignState.activeCampaignId,
        layoutId: campaignState.selectedLayoutId,
        preserveCheckpoint: true,
        silent: true
      });
      this.campaignStateBeforeTower = campaignState;
      this.runMode = 'tower';
      this.infinitumCanReturn = false;
      // startNewGame seeds four tutorial larvae for a normal campaign. They do
      // not belong to the authored Infinitum floor and must never leak into it.
      this.enemies = [];
      this.enemyBullets = [];
      this.projectiles = [];
      this.configureWave(this.towerFloor, {
        towerMode: true,
        mutator: floorMutator,
        mutators: this.towerMutators
      });
      this.pendingTowerMutator = null;
      this.pendingTowerMutatorFloor = null;
      this.isPaused = false;
      this.closeModal(modal, false);
      if (document.getElementById('hq-menu-modal')?.classList.contains('active')) {
        this.closeModal('hq-menu-modal', false);
      }
      this.showFeedback(`Étage ${this.towerFloor} : ${floorMutator.name}`, '#a855f7');
      this.updateInfinitumProgress();
      this.updateHUD();
      this.focusBattlefield();
    };
    this.openModal(modal);
  }

  canReturnFromInfinitum() {
    return !this.isTowerMode || this.infinitumCanReturn || this.wave % 10 === 0 || this.wave >= 100;
  }

  updateInfinitumProgress() {
    const segmentStart = Math.floor((Math.max(1, this.towerFloor) - 1) / 10) * 10 + 1;
    const segmentEnd = Math.min(100, segmentStart + 9);
    const completedInSegment = Math.max(0, Math.min(10, this.towerFloor - segmentStart));
    const progress = document.getElementById('infinitum-segment-progress');
    const text = document.getElementById('infinitum-segment-txt');
    const floorList = document.getElementById('infinitum-floor-list');
    const cumulative = document.getElementById('infinitum-cumulative-mutators');
    if (progress) {
      progress.max = 10;
      progress.value = completedInSegment;
      progress.setAttribute('aria-valuenow', String(completedInSegment));
    }
    if (text) text.textContent = `Segment ${segmentStart}–${segmentEnd} · ${completedInSegment}/10`;
    if (floorList) {
      floorList.textContent = Array.from(
        { length: segmentEnd - segmentStart + 1 },
        (_, index) => {
          const floor = segmentStart + index;
          return `${floor < this.towerFloor ? '✓' : (floor === this.towerFloor ? '●' : '○')} ${floor}`;
        }
      ).join(' · ');
    }
    if (cumulative) {
      cumulative.textContent = this.towerMutators.map(mutator => mutator.name).join(' · ') || 'Aucun mutateur cumulé';
    }
  }

  openMercenaryModal() {
    const modal = document.getElementById('mercenary-guild-modal');
    if (!modal) return;
    document.getElementById('mercs-coins-txt').textContent = `${this.coins} 🪙`;
    const hireButton = document.getElementById('btn-hire-ray');
    const hireCost = 120 + (this.mercenaries.length * 60);
    const status = document.getElementById('mercs-status-txt');
    if (status) status.textContent = `Escouade : ${this.mercenaries.length} / 3`;
    hireButton.textContent = this.mercenaries.length >= 3 ? 'ESCOUADE COMPLÈTE' : `ENGAGER · ${hireCost} 🪙`;
    hireButton.disabled = this.mercenaries.length >= 3 || this.coins < hireCost;

    hireButton.onclick = () => {
      if (this.mercenaries.length < 3 && this.coins >= hireCost) {
        this.coins -= hireCost;
        this.mercenaries.push({
          x: this.citadel.x + 130 + this.citadelOutset,
          y: this.citadel.y,
          angle: this.mercenaries.length * ((Math.PI * 2) / 3),
          damage: 20,
          fireRate: 430,
          range: 300,
          timer: 0,
          name: 'Ray'
        });
        audio.playPickup();
        this.addFloatingText('MERCENAIRE RAY ENGAGÉ !', this.citadel.x, this.citadel.y - 60, '#f59e0b');
        this.openMercenaryModal();
        this.updateHUD();
      }
    };
    this.openModal(modal);
  }

  openPhotoStudioModal() {
    const modal = document.getElementById('photo-studio-modal');
    if (!modal) return;

    const hero = this.selectedHero;
    this.syncVnExpansionConsent(hero.id, hero.romanceOptIn === true);
    const studioHeroine = this.getVnExpansion()?.studio?.heroines?.[hero.id];
    const poseSelect = document.getElementById('studio-pose-select');
    const ambienceSelect = document.getElementById('studio-ambience-select');
    const maturitySelect = document.getElementById('studio-maturity-select');
    const fillSelect = (select, options) => {
      if (!select) return;
      select.innerHTML = '';
      options.forEach(item => {
        const option = document.createElement('option');
        option.value = item.id;
        option.textContent = item.label;
        select.appendChild(option);
      });
    };
    fillSelect(poseSelect, this.getStudioPoseOptions(hero.id));
    fillSelect(ambienceSelect, studioHeroine?.ambiences || []);
    if (maturitySelect) maturitySelect.value = this.vnExpansionState?.maturity || 'suggestive';
    document.getElementById('studio-hero-title').textContent = hero.name;
    modal.dataset.heroId = hero.id;
    this.updatePhotoStudioPreview();
    this.renderStudioConclusionGallery();
    this.openModal(modal);
  }

  getBoudoirSceneForParticipant(participantId) {
    return (ADULT_SCENES?.bonusScenes || []).find(scene => (
      scene.kind === 'boudoir'
      && scene.participants?.length === 1
      && scene.participants[0] === participantId
    )) || null;
  }

  getStudioPoseOptions(heroId) {
    const studioHeroine = this.getVnExpansion()?.studio?.heroines?.[heroId];
    const poses = [...(studioHeroine?.poses || [])];
    const boudoirScene = this.getBoudoirSceneForParticipant(heroId);
    if (boudoirScene) {
      poses.push({
        id: 'boudoir-signature',
        label: 'Boudoir signature',
        previewSrc: boudoirScene.src
      });
    }
    return poses;
  }

  getStudioPreviewSource(heroId, poseId) {
    const expansion = this.getVnExpansion();
    const poses = this.getStudioPoseOptions(heroId);
    const poseIndex = Math.max(0, poses.findIndex(pose => pose.id === poseId));
    const pose = poses[poseIndex];
    const candidate = this.resolveVnExpansionAsset(pose?.previewSrc);
    if (candidate && !candidate.includes('/vn/studio/')) return candidate;
    const chapterId = expansion?.heroines?.[heroId]?.chapterIds?.[poseIndex];
    const chapterCg = this.resolveVnExpansionAsset(expansion?.getChapter?.(heroId, chapterId)?.cgSrc);
    const hero = HERO_CLASSES[heroId];
    return chapterCg || (hero?.activeSkin === 'alt' && hero.altAvatar ? hero.altAvatar : hero?.avatar);
  }

  updatePhotoStudioPreview() {
    const modal = document.getElementById('photo-studio-modal');
    const heroId = modal?.dataset.heroId || this.selectedHero?.id;
    const hero = HERO_CLASSES[heroId];
    const expansion = this.getVnExpansion();
    const studioHeroine = expansion?.studio?.heroines?.[heroId];
    const poseOptions = this.getStudioPoseOptions(heroId);
    const poseSelect = document.getElementById('studio-pose-select');
    const ambienceSelect = document.getElementById('studio-ambience-select');
    const preview = document.getElementById('studio-preview-img');
    if (!hero || !preview) return;
    const pose = poseOptions.find(item => item.id === poseSelect?.value)
      || poseOptions[0];
    const ambience = studioHeroine?.ambiences?.find(item => item.id === ambienceSelect?.value)
      || studioHeroine?.ambiences?.[0];
    const previewSrc = this.getStudioPreviewSource(heroId, pose?.id);
    preview.onerror = previewSrc
      ? () => {
        preview.onerror = null;
        preview.src = hero.activeSkin === 'alt' && hero.altAvatar ? hero.altAvatar : hero.avatar;
      }
      : null;
    preview.src = previewSrc;
    preview.alt = `${pose?.label || 'Portrait'} de ${hero.name}, adulte de ${hero.age} ans, mise en scène non nue et consentie`;
    const frame = preview.closest?.('.studio-preview-frame');
    if (frame) {
      const backdrop = this.resolveVnExpansionAsset(ambience?.backdropSrc);
      frame.style.backgroundImage = backdrop ? `url("${backdrop}")` : '';
      frame.dataset.ambience = ambience?.id || '';
    }
    const consent = this.getVnExpansionHeroineState(heroId)?.consent;
    const note = document.getElementById('studio-consent-note');
    if (note) {
      note.textContent = consent?.granted && !consent.revoked
        ? `Accord actif de ${hero.name}. Pose et ambiance restent modifiables ou révocables à tout moment.`
        : `Portrait public non nu de ${hero.name}. Le mode intimiste attend un accord actif et révocable.`;
    }
  }

  setStudioMaturity(mode) {
    if (!this.canWriteNarrativeProgress()) return;
    const modal = document.getElementById('photo-studio-modal');
    const heroId = modal?.dataset.heroId || this.selectedHero?.id;
    const consent = this.getVnExpansionHeroineState(heroId)?.consent;
    const select = document.getElementById('studio-maturity-select');
    const note = document.getElementById('studio-consent-note');
    const requested = mode === 'intense' ? 'intense' : 'suggestive';
    if (requested === 'intense' && (!consent?.granted || consent.revoked)) {
      if (select) select.value = 'suggestive';
      if (note) note.textContent = 'Mode intimiste refusé : un accord adulte actif est requis. Aucun autre réglage ni progression n’est modifié.';
      return;
    }
    const expansion = this.getVnExpansion();
    if (expansion?.persistence?.setMaturity) {
      try {
        this.vnExpansionState = expansion.persistence.setMaturity(
          this.vnExpansionState,
          requested,
          localStorage
        );
        this.narrativeStorageWriteFailed = false;
        this.narrativeSaveLoadError = null;
      } catch (error) {
        this.updatePhotoStudioPreview();
        this.renderStudioConclusionGallery();
        this.handleNarrativePersistenceFailure(error, note);
        return;
      }
    }
    if (note) {
      note.textContent = requested === 'intense'
        ? 'Mode intimiste actif : tension romantique et cadrage rapproché, sans contenu graphique, avec fondu au noir.'
        : 'Mode suggestif actif : portraits non nus et consentement révocable à tout moment.';
    }
    this.updatePhotoStudioPreview();
    this.renderStudioConclusionGallery();
  }

  getStudioConclusionUnlockState(conclusion) {
    const results = Object.values(this.vnSceneProgress.chapterResults || {});
    const completed = results.filter(result => String(result).startsWith('completed')).length;
    const heroineStates = Object.values(this.vnExpansionState?.heroines || {});
    const heroinesWithMemories = heroineStates.filter(state => (state.memories || []).length > 0).length;
    const expectedHeroineCount = Object.keys(this.getVnExpansion()?.heroines || {}).length;
    const expectedChapterCount = Object.keys(this.getVnExpansion()?.chapters || {}).length;
    const allConsenting = expectedHeroineCount > 0
      && heroineStates.length === expectedHeroineCount
      && heroineStates.every(state => (
      state.consent?.granted === true && state.consent?.revoked !== true
      ));
    if (conclusion.id === 'haven-lanterns') return completed >= 6;
    if (conclusion.id === 'six-free-voices') return heroinesWithMemories >= expectedHeroineCount;
    if (conclusion.id === 'chosen-night') {
      return completed >= expectedChapterCount
        && allConsenting
        && this.vnExpansionState?.maturity === 'intense';
    }
    return false;
  }

  renderStudioConclusionGallery() {
    const gallery = document.getElementById('studio-conclusion-gallery');
    const conclusions = this.getVnExpansion()?.studio?.conclusionCgs || [];
    if (!gallery) return;
    gallery.innerHTML = '';
    if (conclusions.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Les conclusions illustrées ne sont pas encore disponibles.';
      gallery.appendChild(empty);
      return;
    }
    conclusions.forEach(conclusion => {
      const unlocked = this.getStudioConclusionUnlockState(conclusion);
      const figure = document.createElement('figure');
      figure.className = 'studio-conclusion-card';
      figure.dataset.unlocked = String(unlocked);
      if (unlocked) {
        const image = document.createElement('img');
        image.src = this.resolveVnExpansionAsset(conclusion.cgSrc);
        image.alt = `${conclusion.title}, conclusion adulte consentie et non graphique`;
        figure.appendChild(image);
      } else {
        const lock = document.createElement('span');
        lock.className = 'studio-conclusion-lock';
        lock.setAttribute('aria-hidden', 'true');
        lock.textContent = '◇';
        figure.appendChild(lock);
      }
      const caption = document.createElement('figcaption');
      const title = document.createElement('strong');
      title.textContent = conclusion.title;
      const requirement = document.createElement('span');
      requirement.textContent = unlocked ? 'Déverrouillée' : conclusion.requirement;
      caption.append(title, requirement);
      figure.appendChild(caption);
      gallery.appendChild(figure);
    });
  }

  openHaremModal(focusRequest = null) {
    const modal = document.getElementById('harem-lounge-modal');
    const container = document.getElementById('harem-grid-container');
    if (!modal || !container) return;
    const wasOpen = modal.classList.contains('active');
    container.innerHTML = '';
    document.getElementById('lounge-meta-coins-txt').textContent = `${this.metaCoins} ◆`;

    Object.values(HERO_CLASSES).forEach(hero => {
      if (hero.unlocked === false) return;
      const card = document.createElement('article');
      card.className = 'harem-card';
      card.dataset.heroId = hero.id;
      const avatarSrc = hero.activeSkin === 'alt' && hero.altAvatar ? hero.altAvatar : hero.avatar;
      const relationshipStatus = hero.romanceOptIn ? 'Accord relationnel actif' : 'Alliance militaire uniquement';
      const currentLine = hero.lastLoungeMessage || hero.loungeLines[Math.max(0, Math.min(4, hero.affinityLvl - 1))];
      card.innerHTML = `
        <img src="${avatarSrc}" alt="Portrait adulte de ${hero.name}">
        <h3 style="color:#ec4899;">${hero.name}</h3>
        <div class="adult-profile-meta">
          <span>${hero.age} ans</span>
          <span>Confiance ${hero.affinityLvl}/5</span>
          <span>${relationshipStatus}</span>
        </div>
        <p class="relationship-copy">${currentLine}</p>
        <p class="relationship-boundary">${hero.boundary}</p>
        <div class="relationship-actions"></div>`;
      const actions = card.querySelector('.relationship-actions');

      if (this.getVnHeroine(hero.id)) {
        const unlockedChapters = this.getUnlockedVnChapterCount(hero);
        const totalChapters = this.getVnHeroine(hero.id).chapters.length;
        const vnButton = document.createElement('button');
        vnButton.type = 'button';
        vnButton.className = 'btn-secondary';
        vnButton.dataset.action = 'vn';
        vnButton.textContent = `HISTOIRE VN · ${unlockedChapters}/${totalChapters}`;
        vnButton.onclick = () => this.openVisualNovel(hero.id);
        actions.appendChild(vnButton);
      }

      if (hero.romanceOptIn) {
        const talkButton = document.createElement('button');
        talkButton.type = 'button';
        talkButton.className = 'btn-secondary';
        talkButton.dataset.action = 'talk';
        talkButton.textContent = 'PARLER';
        talkButton.onclick = () => {
          hero.lastLoungeMessage = hero.loungeLines[Math.max(0, Math.min(4, hero.affinityLvl - 1))];
          this.announceLoungeResult(hero, 'talk');
        };

        const giftButton = document.createElement('button');
        giftButton.type = 'button';
        giftButton.className = 'btn-secondary';
        giftButton.dataset.action = 'gift';
        giftButton.textContent = 'PRÉSENT (25 ◆)';
        giftButton.disabled = this.metaCoins < 25;
        giftButton.onclick = () => this.offerRespectfulGift(hero);

        const inviteButton = document.createElement('button');
        inviteButton.type = 'button';
        inviteButton.className = 'btn-primary';
        inviteButton.dataset.action = 'invite';
        inviteButton.textContent = hero.privateMomentUnlocked ? 'MOMENT PRIVÉ' : 'PROPOSER UN RENDEZ-VOUS';
        inviteButton.onclick = () => this.handlePrivateInvitation(hero);

        const pauseButton = document.createElement('button');
        pauseButton.type = 'button';
        pauseButton.className = 'btn-secondary';
        pauseButton.dataset.action = 'pause';
        pauseButton.textContent = 'PAS MAINTENANT';
        pauseButton.onclick = () => {
          hero.lastLoungeMessage = 'Vous remettez la conversation à plus tard. La confiance et les performances au combat restent intactes.';
          this.announceLoungeResult(hero, 'pause');
        };

        const revokeButton = document.createElement('button');
        revokeButton.type = 'button';
        revokeButton.className = 'btn-secondary';
        revokeButton.dataset.action = 'revoke';
        revokeButton.textContent = 'RÉVOQUER L’ACCORD';
        revokeButton.onclick = () => {
          hero.romanceOptIn = false;
          this.syncVnExpansionConsent(hero.id, false);
          this.redirectSavedVnSessionAfterRevocation(hero.id);
          hero.lastLoungeMessage = 'L’accord relationnel est révoqué immédiatement, sans perte de confiance ni impact militaire.';
          this.saveProgress();
          this.announceLoungeResult(hero, 'opt-in');
        };
        actions.append(talkButton, giftButton, inviteButton, pauseButton, revokeButton);
      } else {
        const optInButton = document.createElement('button');
        optInButton.type = 'button';
        optInButton.className = 'btn-primary';
        optInButton.dataset.action = 'opt-in';
        optInButton.textContent = 'PROPOSER DE REJOINDRE LE SALON';
        optInButton.onclick = () => this.requestRomanceOptIn(hero);
        actions.appendChild(optInButton);
      }
      container.appendChild(card);
    });
    this.openModal(modal);
    if (wasOpen && focusRequest) {
      requestAnimationFrame(() => {
        modal.querySelector(`[data-hero-id="${focusRequest.heroId}"] [data-action="${focusRequest.action}"]`)?.focus();
      });
    }
  }

  announceLoungeResult(hero, action) {
    this.announce(`Salon, ${hero.name} : ${hero.lastLoungeMessage}`);
    this.openHaremModal({ heroId: hero.id, action });
  }

  offerRespectfulGift(hero) {
    if (this.metaCoins < 25) {
      hero.lastLoungeMessage = 'Crédits Haven insuffisants. Elle ne vous en tient évidemment pas rigueur.';
      this.announceLoungeResult(hero, 'gift');
      return;
    }
    this.metaCoins -= 25;
    hero.lastLoungeMessage = 'Elle accepte le présent comme un geste attentionné. La confiance ne change pas : elle se construit par vos choix et vos actions partagées.';
    audio.playPickup();
    this.saveProgress();
    this.updateHUD();
    this.announceLoungeResult(hero, 'gift');
  }

  requestRomanceOptIn(hero) {
    if (hero.unlocked === false) return;
    if (hero.allied && hero.affinityLvl < 2) {
      this.syncVnExpansionConsent(hero.id, false);
      hero.lastLoungeMessage = 'Elle décline calmement pour le moment. Aucun crédit ni point de confiance n’est perdu.';
    } else {
      hero.romanceOptIn = true;
      this.syncVnExpansionConsent(hero.id, true);
      hero.lastLoungeMessage = 'Elle accepte librement de rejoindre le Salon, en rappelant que cet accord reste révocable.';
      audio.playAbility();
      this.saveProgress();
    }
    this.announceLoungeResult(hero, hero.romanceOptIn ? 'talk' : 'opt-in');
  }

  handlePrivateInvitation(hero) {
    if (!hero.romanceOptIn) return;
    if (hero.affinityLvl < 2) {
      hero.lastLoungeMessage = 'Elle préfère apprendre à mieux vous connaître. Son refus est définitif pour cette invitation, sans pénalité.';
    } else if (hero.affinityLvl < 4) {
      hero.lastLoungeMessage = 'Elle accepte un rendez-vous hors service. La soirée reste proche et chargée de sous-entendus, mais sans présumer de la suite.';
      audio.playAbility();
    } else {
      hero.privateMomentUnlocked = true;
      hero.lastLoungeMessage = 'Vous confirmez vos limites et votre signal d’arrêt. La lumière néon baisse sur un accord mutuel, puis le récit se fond au noir.';
      this.unlockGalleryItem(hero.id);
      audio.playAbility();
      this.saveProgress();
    }
    this.announceLoungeResult(hero, 'invite');
  }

  getVnExpansion() {
    const data = typeof window !== 'undefined' ? window.INFERNAL_VN_EXPANSION : null;
    return data?.schema === 'infernal-city.vn-expansion/1' ? data : null;
  }

  loadVnExpansionState() {
    const expansion = this.getVnExpansion();
    const storageKey = expansion?.storageKey || NARRATIVE_STORAGE_KEY;
    let serialized = null;
    try {
      serialized = typeof localStorage !== 'undefined'
        ? localStorage.getItem(storageKey)
        : null;
      return expansion?.persistence?.loadState
        ? expansion.persistence.loadState(typeof localStorage !== 'undefined' ? localStorage : null)
        : null;
    } catch (error) {
      console.warn('Progression narrative étendue indisponible :', error);
      const isFutureVersion = error?.code === 'NARRATIVE_VERSION_INCOMPATIBLE';
      this.narrativeStorageWriteBlocked = isFutureVersion;
      this.narrativeStorageWriteFailed = !isFutureVersion;
      this.futureNarrativeSaveRaw = isFutureVersion ? serialized : null;
      this.narrativeSaveLoadError = error;
      return expansion?.persistence?.createDefaultState?.() || null;
    }
  }

  handleNarrativePersistenceFailure(error, target = null) {
    if (error?.state) this.vnExpansionState = error.state;
    this.narrativeStorageWriteFailed = true;
    this.narrativeSaveLoadError = error;
    const message = 'Progression active pour cette session, mais non persistée. Exportez votre sauvegarde depuis les paramètres avant de quitter.';
    this.setSettingsStatus?.(message, true);
    if (target) target.textContent = message;
    this.announce(message);
    return message;
  }

  canWriteNarrativeProgress() {
    if (!this.narrativeStorageWriteBlocked) return true;
    this.setSettingsStatus?.(
      'Progression narrative protégée : exportez la copie de secours puis réinitialisez-la explicitement.',
      true
    );
    this.announce('Progression narrative incompatible conservée sans modification.');
    return false;
  }

  syncVnExpansionConsent(heroId, granted) {
    if (!this.canWriteNarrativeProgress()) return false;
    const expansion = this.getVnExpansion();
    const action = granted
      ? expansion?.persistence?.grantConsent
      : expansion?.persistence?.revokeConsent;
    if (!action) return false;
    try {
      this.vnExpansionState = action(this.vnExpansionState, heroId, localStorage);
      this.narrativeStorageWriteFailed = false;
      this.narrativeSaveLoadError = null;
      return true;
    } catch (error) {
      this.handleNarrativePersistenceFailure(error);
      return false;
    }
  }

  getVnExpansionChapter(heroId, chapterId) {
    return this.getVnExpansion()?.getChapter?.(heroId, chapterId) || null;
  }

  getVnExpansionHeroineState(heroId) {
    return this.vnExpansionState?.heroines?.[heroId] || null;
  }

  getVnPersistentCallbackSummary(heroId) {
    const state = this.getVnExpansionHeroineState(heroId);
    if (!state) return '';
    const traits = Object.entries(state.traits || {})
      .filter(([, count]) => Number(count) > 0)
      .map(([trait, count]) => `${trait} ${count}`);
    return traits.length > 0 ? `Mémoire persistante : ${traits.join(' · ')}` : '';
  }

  resolveVnExpansionAsset(src) {
    if (typeof src !== 'string') return '';
    // Runtime art is optimized as WebP. Accept the original manifest suffix so
    // older cached data modules remain compatible during the PWA transition.
    if (/^assets\/vn\/(?:cg\/chapters|cg\/conclusions|expressions)\/.+\.png$/u.test(src)) {
      return src.replace(/\.png$/u, '.webp');
    }
    return src;
  }

  applyVnMusicMood(mood = '') {
    const normalized = String(mood).toLowerCase();
    const station = /gothic|abyss|regal/u.test(normalized)
      ? 'gothic'
      : /industrial|flame|ritual/u.test(normalized)
        ? 'industrial'
        : /lunar|ambient|intimat|quiet/u.test(normalized)
          ? 'chillwave'
          : 'synthwave';
    if (this.vnPreviousRadioStation === null) {
      this.vnPreviousRadioStation = audio.currentStation || 'synthwave';
    }
    if (audio.currentStation === station) return;
    const wasPlaying = audio.isPlayingMusic === true;
    if (wasPlaying) audio.stopMusic?.();
    audio.setStation?.(station);
    if (wasPlaying) audio.startMusic?.();
  }

  restoreVnMusicMood() {
    if (this.vnPreviousRadioStation === null) return;
    const station = this.vnPreviousRadioStation;
    this.vnPreviousRadioStation = null;
    if (audio.currentStation === station) return;
    const wasPlaying = audio.isPlayingMusic === true;
    if (wasPlaying) audio.stopMusic?.();
    audio.setStation?.(station);
    if (wasPlaying) audio.startMusic?.();
  }

  setVnExpressionMood(heroId, mood = 'neutral', chapterId = '') {
    const portrait = document.getElementById('vn-expression-portrait');
    if (!portrait) return;
    const chapter = this.getVnExpansionChapter(heroId, chapterId);
    const sheet = this.resolveVnExpansionAsset(chapter?.expressionSheetSrc);
    if (!sheet) {
      portrait.hidden = true;
      return;
    }
    const normalizedMood = String(mood || 'neutral').toLowerCase();
    let cell = 0;
    if (/warm|soft|smil|relief|tender|playful|hope|joy/u.test(normalizedMood)) cell = 1;
    else if (/command|resolve|firm|regal|proud|focus/u.test(normalizedMood)) cell = 2;
    else if (/reflect|memory|sad|vulner|quiet|melanch/u.test(normalizedMood)) cell = 3;
    else if (/surpris|shock|alarm|tense|fear/u.test(normalizedMood)) cell = 4;
    else if (/ritual|ceremon|mystic|lunar|abyss/u.test(normalizedMood)) cell = 5;
    else if (/relax|calm|peace|safe/u.test(normalizedMood)) cell = 6;
    else if (/intimat|romantic|sensual|desire/u.test(normalizedMood)) cell = 7;
    else if (/teas|wink|amused|laugh/u.test(normalizedMood)) cell = 8;
    const column = cell % 3;
    const row = Math.floor(cell / 3);
    portrait.style.backgroundImage = `url("${sheet}")`;
    portrait.style.backgroundPosition = `${column * 50}% ${row * 50}%`;
    portrait.setAttribute('aria-label', `Expression ${normalizedMood} de ${HERO_CLASSES[heroId]?.name || 'l’héroïne'}`);
    portrait.hidden = false;
  }

  getVnData() {
    const data = typeof window !== 'undefined' ? window.INFERNAL_VN_SCENES : null;
    return data?.schema === 'infernal-city.vn-scenes/1' ? data : null;
  }

  getVnHeroine(heroId) {
    return this.getVnData()?.heroines?.[heroId] || null;
  }

  getVnChapter(heroId, chapterId) {
    return this.getVnHeroine(heroId)?.chapters?.find(chapter => chapter.id === chapterId) || null;
  }

  getVnChapterKey(heroId, chapterId) {
    return `${heroId}.${chapterId}`;
  }

  sanitizeLoadedVnProgress(savedProgress) {
    const data = this.getVnData();
    if (!data || !savedProgress || typeof savedProgress !== 'object') return null;
    if (savedProgress.dataVersion !== data.version) return null;

    const chapterKeys = new Set();
    const completionFlags = new Set();
    Object.values(data.heroines).forEach(heroine => {
      heroine.chapters.forEach(chapter => {
        chapterKeys.add(this.getVnChapterKey(heroine.id, chapter.id));
        chapter.beats.forEach(beat => {
          (beat.onEnterEffects?.setFlags || []).forEach(flag => completionFlags.add(flag));
        });
      });
    });

    const flags = Array.isArray(savedProgress.flags)
      ? [...new Set(savedProgress.flags.filter(flag => completionFlags.has(flag)))].slice(0, 512)
      : [];
    const chapterResults = {};
    if (savedProgress.chapterResults && typeof savedProgress.chapterResults === 'object') {
      Object.entries(savedProgress.chapterResults).forEach(([key, endState]) => {
        if (chapterKeys.has(key) && typeof endState === 'string') chapterResults[key] = endState;
      });
    }
    const appliedEffects = Array.isArray(savedProgress.appliedEffects)
      ? [...new Set(savedProgress.appliedEffects.filter(token => typeof token === 'string' && token.length <= 160))].slice(0, 512)
      : [];

    let active = null;
    const candidate = savedProgress.active;
    const chapter = candidate && this.getVnChapter(candidate.heroId, candidate.chapterId);
    const beat = chapter?.beats?.find(item => item.id === candidate.beatId);
    if (chapter && beat) {
      const lineIndex = Math.max(0, Math.floor(Number(candidate.lineIndex) || 0));
      const history = Array.isArray(candidate.history)
        ? candidate.history
          .filter(entry => entry && typeof entry.key === 'string' && typeof entry.text === 'string' && typeof entry.speaker === 'string')
          .slice(-80)
          .map(entry => ({ key: entry.key.slice(0, 180), speaker: entry.speaker.slice(0, 80), text: entry.text.slice(0, 1200) }))
        : [];
      active = {
        heroId: candidate.heroId,
        chapterId: candidate.chapterId,
        beatId: candidate.beatId,
        lineIndex: beat.kind === 'dialogue' ? Math.min(lineIndex, Math.max(0, beat.lines.length - 1)) : 0,
        history
      };
    }

    return {
      dataVersion: data.version,
      flags,
      chapterResults,
      appliedEffects,
      active
    };
  }

  getVnChapterLockReason(hero, chapter) {
    if (!hero || hero.unlocked === false) return 'Héroïne non disponible';
    const unlock = chapter.unlock || {};
    // Consent is checked before the replay exception: completing a romantic
    // chapter never turns a past agreement into permanent authorization.
    if (unlock.romanceOptIn === true && !hero.romanceOptIn) return 'Accord relationnel requis';
    const key = this.getVnChapterKey(hero.id, chapter.id);
    if (this.vnSceneProgress.chapterResults[key]?.startsWith('completed')) return '';
    if ((hero.affinityLvl || 1) < (unlock.affinityMin || 1)) {
      return `Confiance ${unlock.affinityMin}/5 requise`;
    }
    // A false value means "no prerequisite", never "must currently be false".
    if (unlock.alliedRequired === true && !hero.allied) return 'Alliance libre requise';
    if (unlock.privateMomentRequired === true && !hero.privateMomentUnlocked) return 'Moment privé requis';
    const missingFlag = (unlock.flags || []).find(flag => !this.vnSceneProgress.flags.includes(flag));
    if (missingFlag) return 'Chapitre précédent à terminer';
    return '';
  }

  canResumeVnChapter(hero, chapter) {
    const active = this.vnSceneProgress.active;
    if (!hero || !chapter || active?.heroId !== hero.id || active?.chapterId !== chapter.id) return false;
    const beat = chapter.beats.find(item => item.id === active.beatId);
    // A saved boundary acknowledgement must remain readable after revocation,
    // but no romantic dialogue can resume without current consent.
    if (beat?.end === true && ['revoked', 'paused'].includes(beat.endState)) return true;
    return !this.getVnChapterLockReason(hero, chapter);
  }

  redirectSavedVnSessionAfterRevocation(heroId) {
    const active = this.vnSceneProgress.active;
    if (active?.heroId !== heroId) return;
    const chapter = this.getVnChapter(heroId, active.chapterId);
    const revokeBeat = chapter?.beats?.find(beat => beat.id === 'revoke' && beat.end === true);
    this.vnSceneProgress.active = revokeBeat
      ? { ...active, beatId: revokeBeat.id, lineIndex: 0 }
      : null;
  }

  getUnlockedVnChapterCount(hero) {
    const heroine = this.getVnHeroine(hero?.id);
    if (!heroine) return 0;
    return heroine.chapters.filter(chapter => (
      this.canResumeVnChapter(hero, chapter) || !this.getVnChapterLockReason(hero, chapter)
    )).length;
  }

  setVnSceneImage(heroId, chapter = null) {
    const image = document.getElementById('vn-scene-img');
    const hero = HERO_CLASSES[heroId];
    if (!image || !hero) return;
    const expansionChapter = chapter?.id
      ? this.getVnExpansionChapter(heroId, chapter.id)
      : null;
    const fallback = VN_NARRATIVE_CGS[heroId] || chapter?.presentation?.portrait || hero.avatar;
    const narrativeCg = this.resolveVnExpansionAsset(expansionChapter?.cgSrc);
    image.onerror = narrativeCg
      ? () => {
        image.onerror = null;
        image.src = fallback;
      }
      : null;
    image.src = narrativeCg || fallback;
    image.alt = `${hero.name}, adulte de ${hero.age} ans, pendant une conversation privée à Haven`;
    image.dataset.musicMood = expansionChapter?.musicMood || 'haven-night';
    image.dataset.backdrop = expansionChapter?.backdropSrc || '';
    image.dataset.maturity = this.vnExpansionState?.maturity || 'suggestive';
    if (expansionChapter?.musicMood) this.applyVnMusicMood(expansionChapter.musicMood);
    else this.restoreVnMusicMood();
    const portrait = document.getElementById('vn-expression-portrait');
    if (portrait && !chapter) portrait.hidden = true;
  }

  openVisualNovel(heroId) {
    const modal = document.getElementById('visual-novel-modal');
    const data = this.getVnData();
    const hero = HERO_CLASSES[heroId];
    if (!modal || !data || !hero || hero.unlocked === false) {
      this.showFeedback('Scènes Visual Novel indisponibles.', '#ef4444');
      return;
    }
    this.vnSceneProgress.dataVersion = data.version;
    this.syncVnExpansionConsent(heroId, hero.romanceOptIn === true);
    this.activeVnSession = null;
    this.renderVnChapterBrowser(heroId);
    this.openModal(modal);
    requestAnimationFrame(() => {
      document.querySelector('#vn-chapter-list .vn-chapter-card:not([disabled])')?.focus();
    });
  }

  renderVnChapterBrowser(heroId, statusMessage = '') {
    const heroine = this.getVnHeroine(heroId);
    const hero = HERO_CLASSES[heroId];
    const browser = document.getElementById('vn-chapter-browser');
    const dialoguePanel = document.getElementById('vn-dialogue-panel');
    const list = document.getElementById('vn-chapter-list');
    if (!heroine || !hero || !browser || !dialoguePanel || !list) return;

    browser.hidden = false;
    dialoguePanel.hidden = true;
    document.getElementById('vn-hero-label').textContent = `${heroine.displayName} · ${heroine.age} ANS · ROMAN VISUEL`;
    document.getElementById('vn-modal-title').textContent = heroine.displayName;
    document.getElementById('vn-chapter-subtitle').textContent = `${heroine.title} · ${heroine.voice}`;
    document.getElementById('vn-boundary-copy').textContent = heroine.boundary;
    document.getElementById('vn-status').textContent = statusMessage
      || 'Choisissez un chapitre. Une relecture ne redonne jamais de progression.';
    this.setVnSceneImage(heroId);
    list.innerHTML = '';

    heroine.chapters.forEach(chapter => {
      const key = this.getVnChapterKey(heroId, chapter.id);
      const result = this.vnSceneProgress.chapterResults[key];
      const isResume = this.canResumeVnChapter(hero, chapter);
      const lockReason = isResume ? '' : this.getVnChapterLockReason(hero, chapter);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'vn-chapter-card';
      button.dataset.chapterId = chapter.id;
      button.disabled = Boolean(lockReason);

      const title = document.createElement('strong');
      title.textContent = chapter.title;
      const subtitle = document.createElement('span');
      subtitle.textContent = `${chapter.subtitle} · ${chapter.estimatedMinutes} min`;
      const summary = document.createElement('span');
      summary.textContent = chapter.summary;
      const state = document.createElement('span');
      state.className = 'vn-chapter-state';
      state.textContent = isResume
        ? 'Reprendre la conversation'
        : result?.startsWith('completed')
          ? 'Terminé · relire sans gain'
          : lockReason
            ? `Verrouillé · ${lockReason}`
            : 'Commencer';
      button.append(title, subtitle, summary, state);
      const narrativeState = this.getVnExpansionHeroineState(heroId);
      if ((narrativeState?.memories || []).some(memory => memory.startsWith(`${heroId}.${chapter.id}.`))) {
        const memory = document.createElement('span');
        memory.className = 'vn-chapter-memory';
        memory.textContent = 'Souvenir de lore actif · rappelé dans les échanges suivants';
        button.appendChild(memory);
      }
      button.onclick = () => this.startVnChapter(heroId, chapter.id);
      list.appendChild(button);
    });
  }

  startVnChapter(heroId, chapterId) {
    const chapter = this.getVnChapter(heroId, chapterId);
    const hero = HERO_CLASSES[heroId];
    if (!chapter || !hero) return;
    const resume = this.vnSceneProgress.active;
    const isResume = this.canResumeVnChapter(hero, chapter);
    const chapterResult = this.vnSceneProgress.chapterResults[this.getVnChapterKey(heroId, chapterId)];
    const isReplay = chapterResult?.startsWith('completed') === true;
    const lockReason = isResume ? '' : this.getVnChapterLockReason(hero, chapter);
    if (lockReason) {
      document.getElementById('vn-status').textContent = lockReason;
      return;
    }

    this.activeVnSession = isResume
      ? {
        heroId,
        chapterId,
        beatId: resume.beatId,
        lineIndex: resume.lineIndex,
        history: [...(resume.history || [])],
        isReplay
      }
      : {
        heroId,
        chapterId,
        beatId: chapter.entryBeat,
        lineIndex: 0,
        history: [],
        isReplay
      };
    document.getElementById('vn-chapter-browser').hidden = true;
    const dialoguePanel = document.getElementById('vn-dialogue-panel');
    dialoguePanel.hidden = false;
    document.getElementById('vn-modal-title').textContent = chapter.title;
    document.getElementById('vn-chapter-subtitle').textContent = chapter.subtitle;
    const maturity = this.vnExpansionState?.maturity || 'suggestive';
    if (dialoguePanel.dataset) dialoguePanel.dataset.maturity = maturity;
    else dialoguePanel.setAttribute?.('data-maturity', maturity);
    this.setVnSceneImage(heroId, chapter);
    this.renderActiveVnBeat({ focus: true });
  }

  getActiveVnContext() {
    const session = this.activeVnSession;
    if (!session) return null;
    const hero = HERO_CLASSES[session.heroId];
    const heroine = this.getVnHeroine(session.heroId);
    const chapter = this.getVnChapter(session.heroId, session.chapterId);
    const beat = chapter?.beats?.find(item => item.id === session.beatId);
    return hero && heroine && chapter && beat ? { session, hero, heroine, chapter, beat } : null;
  }

  getVnSpeakerName(speaker, heroine) {
    if (speaker === 'hero') return heroine.displayName;
    if (speaker === 'player') return 'Vous';
    return 'Narration';
  }

  recordVnHistory(key, speaker, text) {
    const session = this.activeVnSession;
    if (!session || session.history.some(entry => entry.key === key)) return;
    session.history.push({ key, speaker, text });
    if (session.history.length > 80) session.history.splice(0, session.history.length - 80);
  }

  renderVnHistory() {
    const list = document.getElementById('vn-history-list');
    if (!list || !this.activeVnSession) return;
    list.innerHTML = '';
    this.activeVnSession.history.forEach(entry => {
      const item = document.createElement('li');
      item.textContent = `${entry.speaker} — ${entry.text}`;
      list.appendChild(item);
    });
    if (list.parentElement?.open) list.scrollTop = list.scrollHeight;
  }

  renderVnLoreChoices(context = this.getActiveVnContext()) {
    const container = document.getElementById('vn-lore-container');
    const prompt = document.getElementById('vn-lore-prompt');
    if (!container) return;
    container.querySelectorAll('button').forEach(button => button.remove());
    const expansionChapter = context
      ? this.getVnExpansionChapter(context.session.heroId, context.session.chapterId)
      : null;
    const heroineState = context
      ? this.getVnExpansionHeroineState(context.session.heroId)
      : null;
    const choices = expansionChapter?.loreChoices || [];
    const consentActive = heroineState?.consent?.granted === true
      && heroineState?.consent?.revoked !== true;
    if (!context || context.beat.kind !== 'dialogue' || choices.length === 0 || !consentActive) {
      container.hidden = true;
      return;
    }

    const memoryPrefix = `${context.session.heroId}.${context.session.chapterId}.`;
    const selectedMemory = (heroineState.memories || []).find(memory => memory.startsWith(memoryPrefix));
    if (prompt) {
      prompt.textContent = selectedMemory
        ? 'Souvenir narratif enregistré — sans bonus ni pénalité de combat'
        : 'Choisissez une seule question personnelle — choix non sexuel et purement narratif';
    }
    choices.forEach(choice => {
      const memoryId = `${memoryPrefix}${choice.id}`;
      const selected = selectedMemory === memoryId;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'vn-lore-btn';
      button.dataset.loreChoiceId = choice.id;
      button.disabled = Boolean(selectedMemory);
      button.textContent = selected ? `✓ ${choice.label}` : choice.label;
      button.onclick = () => this.chooseVnLoreOption(choice);
      container.appendChild(button);
    });
    container.hidden = false;
  }

  chooseVnLoreOption(choice) {
    if (!this.canWriteNarrativeProgress()) return;
    const context = this.getActiveVnContext();
    const expansion = this.getVnExpansion();
    if (!context || !choice || !expansion?.persistence?.recordLoreChoice) return;
    const status = document.getElementById('vn-status');
    let result;
    try {
      result = expansion.persistence.recordLoreChoice(
        this.vnExpansionState,
        context.session.heroId,
        context.session.chapterId,
        choice.id,
        localStorage
      );
      this.narrativeStorageWriteFailed = false;
      this.narrativeSaveLoadError = null;
    } catch (error) {
      this.handleNarrativePersistenceFailure(error, status);
      result = {
        state: error?.state || this.vnExpansionState,
        applied: true,
        persisted: false,
        narrativeOnly: true
      };
    }
    if (!result.applied) {
      if (status) {
        status.textContent = result.reason === 'consent-required'
          ? 'Ce choix attend un accord actif. Vous pouvez arrêter ou revenir aux chapitres.'
          : 'Ce souvenir narratif n’a pas pu être enregistré.';
      }
      return;
    }
    this.vnExpansionState = result.state;
    this.lastVnCallbackMessage = result.persisted === false
      ? `Souvenir actif pour cette session, mais non persisté : ${choice.persistentTrait}. Exportez votre sauvegarde avant de quitter.`
      : `Souvenir conservé : ${choice.persistentTrait}. Il sera rappelé dans les prochains échanges.`;
    this.recordVnHistory(
      `lore.${context.session.chapterId}.${choice.id}`,
      'Mémoire partagée',
      choice.label
    );
    this.renderVnHistory();
    this.renderVnLoreChoices(context);
    this.persistActiveVnSession();
    if (status) status.textContent = this.lastVnCallbackMessage;
    this.announce(this.lastVnCallbackMessage);
  }

  persistActiveVnSession() {
    const session = this.activeVnSession;
    if (!session) return;
    this.vnSceneProgress.active = {
      heroId: session.heroId,
      chapterId: session.chapterId,
      beatId: session.beatId,
      lineIndex: session.lineIndex,
      history: session.history.slice(-80).map(entry => ({ ...entry }))
    };
    this.saveProgress();
  }

  renderActiveVnBeat({ focus = false } = {}) {
    const context = this.getActiveVnContext();
    if (!context) return;
    const { session, heroine, chapter, beat } = context;
    const speakerName = document.getElementById('vn-speaker-name');
    const progress = document.getElementById('vn-line-progress');
    const dialogueText = document.getElementById('vn-dialogue-text');
    const choiceContainer = document.getElementById('vn-choice-container');
    const choicePrompt = document.getElementById('vn-choice-prompt');
    const continueButton = document.getElementById('btn-vn-continue');
    const panel = document.getElementById('vn-dialogue-panel');
    const status = document.getElementById('vn-status');
    if (!speakerName || !progress || !dialogueText || !choiceContainer || !continueButton || !panel || !status) return;

    document.getElementById('vn-modal-title').textContent = chapter.title;
    document.getElementById('vn-chapter-subtitle').textContent = chapter.subtitle;
    choiceContainer.querySelectorAll('button').forEach(button => button.remove());
    this.renderVnLoreChoices(context);

    if (beat.kind === 'dialogue') {
      session.lineIndex = Math.max(0, Math.min(session.lineIndex, beat.lines.length - 1));
      const line = beat.lines[session.lineIndex];
      const resolvedSpeaker = this.getVnSpeakerName(line.speaker, heroine);
      speakerName.textContent = resolvedSpeaker;
      progress.textContent = `${session.lineIndex + 1} / ${beat.lines.length}`;
      dialogueText.textContent = line.text;
      panel.dataset.mood = line.mood || 'neutral';
      this.setVnExpressionMood(session.heroId, line.mood || 'neutral', session.chapterId);
      choiceContainer.hidden = true;
      continueButton.hidden = false;
      continueButton.textContent = beat.end && session.lineIndex === beat.lines.length - 1
        ? 'TERMINER LE CHAPITRE'
        : 'CONTINUER';
      this.recordVnHistory(`${beat.id}.${session.lineIndex}`, resolvedSpeaker, line.text);
      this.renderVnHistory();
      const callback = this.getVnPersistentCallbackSummary(session.heroId);
      status.textContent = callback
        ? `${callback}. ${resolvedSpeaker} : ${line.text}`
        : `${resolvedSpeaker} : ${line.text}`;
      this.persistActiveVnSession();
      if (focus) requestAnimationFrame(() => continueButton.focus());
      return;
    }

    speakerName.textContent = 'Décision réciproque';
    progress.textContent = 'CHOIX DE CONSENTEMENT';
    dialogueText.textContent = 'Aucune option n’est présélectionnée et aucun choix n’est chronométré.';
    this.setVnExpressionMood(session.heroId, 'reflective', session.chapterId);
    choicePrompt.textContent = beat.prompt;
    choiceContainer.hidden = false;
    continueButton.hidden = true;
    beat.options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'vn-choice-btn';
      button.dataset.consentAction = option.consentAction;
      button.textContent = option.label;
      button.onclick = () => this.chooseVnOption(option);
      choiceContainer.appendChild(button);
    });
    status.textContent = beat.prompt;
    this.persistActiveVnSession();
    if (focus) requestAnimationFrame(() => choiceContainer.querySelector('button')?.focus());
  }

  transitionVnBeat(nextBeatId, { focus = true } = {}) {
    const context = this.getActiveVnContext();
    const nextBeat = context?.chapter.beats.find(beat => beat.id === nextBeatId);
    if (!context || !nextBeat) {
      this.pauseVnToChapterBrowser('La scène a été interrompue sans modifier votre progression.');
      return;
    }
    context.session.beatId = nextBeatId;
    context.session.lineIndex = 0;
    this.renderActiveVnBeat({ focus });
  }

  advanceVnDialogue() {
    const context = this.getActiveVnContext();
    if (!context || context.beat.kind !== 'dialogue') return;
    const { session, beat } = context;
    if (session.lineIndex < beat.lines.length - 1) {
      session.lineIndex++;
      this.renderActiveVnBeat();
      return;
    }
    if (beat.end) {
      this.finishVnChapter(beat);
      return;
    }
    this.transitionVnBeat(beat.nextBeat);
  }

  chooseVnOption(option) {
    const context = this.getActiveVnContext();
    if (!context || context.beat.kind !== 'choice') return;
    const token = `${context.session.heroId}.${context.session.chapterId}.${context.beat.id}.option.${option.id}`;
    this.recordVnHistory(
      `choice.${context.beat.id}.${option.id}`,
      'Vous',
      option.label
    );
    this.applyVnEffects(option.effects, token, context.hero);
    this.transitionVnBeat(option.nextBeat);
  }

  applyVnEffects(effects, token, hero) {
    if (!effects || !hero) return;
    // Revocation remains immediate even during a replay of an already-seen path.
    if (typeof effects.romanceOptIn === 'boolean') {
      hero.romanceOptIn = effects.romanceOptIn;
      this.syncVnExpansionConsent(hero.id, effects.romanceOptIn);
    }
    // `onceEffects` applies to the whole completed chapter, not only to the
    // exact branch previously read. Alternate replays therefore cannot grant
    // fresh XP through a different option.
    if (this.activeVnSession?.isReplay) {
      this.saveProgress();
      return;
    }
    if (this.vnSceneProgress.appliedEffects.includes(token)) {
      this.saveProgress();
      return;
    }
    const relationshipXp = Math.max(0, Math.floor(Number(effects.relationshipXp) || 0));
    if (relationshipXp > 0) this.gainHeroAffinity(hero, relationshipXp);
    (effects.setFlags || []).forEach(flag => {
      if (!this.vnSceneProgress.flags.includes(flag)) this.vnSceneProgress.flags.push(flag);
    });
    this.vnSceneProgress.appliedEffects.push(token);
    this.saveProgress();
  }

  finishVnChapter(endBeat) {
    const context = this.getActiveVnContext();
    if (!context) return;
    const { session, hero, chapter } = context;
    const endToken = `${session.heroId}.${session.chapterId}.${endBeat.id}.end`;
    this.applyVnEffects(endBeat.onEnterEffects, endToken, hero);
    const key = this.getVnChapterKey(session.heroId, session.chapterId);
    const endState = endBeat.endState || 'completed';
    const previousResult = this.vnSceneProgress.chapterResults[key];
    // Completion is monotonic. A later replay may pause or revoke consent, but
    // it must not erase the fact that this chapter already granted its rewards.
    this.vnSceneProgress.chapterResults[key] = previousResult?.startsWith('completed')
      ? previousResult
      : endState;
    this.vnSceneProgress.active = null;
    this.activeVnSession = null;
    hero.lastLoungeMessage = endState === 'revoked'
      ? 'Votre accord romantique est retiré sans altérer votre confiance ni votre alliance.'
      : endState === 'paused'
        ? 'La conversation est mise en pause sans perte de confiance.'
        : `Vous avez terminé « ${chapter.title} ». Cette scène peut être relue sans nouveau gain.`;
    this.saveProgress();
    const message = endState.startsWith('completed')
      ? `Chapitre terminé : ${chapter.title}`
      : endState === 'revoked'
        ? 'Accord révoqué. Alliance et confiance préservées.'
        : 'Conversation terminée sans pénalité.';
    this.renderVnChapterBrowser(session.heroId, message);
    this.announce(message);
    requestAnimationFrame(() => {
      document.querySelector(`#vn-chapter-list [data-chapter-id="${session.chapterId}"]`)?.focus();
    });
  }

  pauseVnToChapterBrowser(statusMessage = 'Conversation mise en pause. Votre ligne actuelle est sauvegardée.') {
    const context = this.getActiveVnContext();
    if (!context) return;
    this.persistActiveVnSession();
    const heroId = context.session.heroId;
    this.activeVnSession = null;
    this.renderVnChapterBrowser(heroId, statusMessage);
    requestAnimationFrame(() => {
      document.querySelector(`#vn-chapter-list [data-chapter-id="${context.session.chapterId}"]`)?.focus();
    });
  }

  revokeActiveVnConsent() {
    const context = this.getActiveVnContext();
    if (!context) return;
    context.hero.romanceOptIn = false;
    this.syncVnExpansionConsent(context.hero.id, false);
    context.hero.lastLoungeMessage = 'L’accord relationnel est révoqué immédiatement. Confiance et alliance restent intactes.';
    this.saveProgress();
    if (context.chapter.beats.some(beat => beat.id === 'revoke')) {
      this.transitionVnBeat('revoke');
    } else {
      this.pauseVnToChapterBrowser('Accord révoqué sans pénalité.');
    }
  }

  openSlotMachineModal() {
    if (this.dailyChallenge) {
      this.showFeedback('La machine à sous est désactivée pour préserver le classement quotidien.', '#f59e0b');
      this.announce('Machine à sous indisponible pendant le défi quotidien.');
      return;
    }
    const modal = document.getElementById('slot-machine-modal');
    if (!modal) return;
    document.getElementById('slot-coins-txt').textContent = `${this.coins} 🪙`;
    const slotResult = document.getElementById('slot-res-txt');
    slotResult?.setAttribute('role', 'status');
    slotResult?.setAttribute('aria-live', 'polite');
    slotResult?.setAttribute('aria-atomic', 'true');

    const spinButton = document.getElementById('btn-spin-slot');
    spinButton.disabled = this.coins < 25;
    spinButton.onclick = () => {
      if (this.coins < 25) {
        audio.playHurtVoice();
        if (slotResult) slotResult.textContent = 'Bio-Coins insuffisants pour cette mise.';
        return;
      }
      this.coins -= 25;
      audio.playSlotSpin();
      const symbols = ['💣', '⚡', '🪙', '🔞', '🏆'];
      const s1 = symbols[Math.floor(Math.random() * symbols.length)];
      const s2 = symbols[Math.floor(Math.random() * symbols.length)];
      const s3 = symbols[Math.floor(Math.random() * symbols.length)];

      const w1 = document.getElementById('wheel-1');
      const w2 = document.getElementById('wheel-2');
      const w3 = document.getElementById('wheel-3');
      if (w1) w1.textContent = s1;
      if (w2) w2.textContent = s2;
      if (w3) w3.textContent = s3;
      if (!this.prefersReducedMotion) {
        [w1, w2, w3].forEach((wheel, idx) => {
          if (!wheel) return;
          wheel.classList.remove('is-rolling');
          void wheel.offsetWidth;
          setTimeout(() => {
            wheel.classList.add('is-rolling');
            setTimeout(() => wheel.classList.remove('is-rolling'), 260);
          }, idx * 75);
        });
      }

      if (s1 === s2 && s2 === s3) {
        this.coins += 350;
        audio.playPickup();
        if (slotResult) slotResult.textContent = `JACKPOT ! +350 Bio-Coins · solde ${this.coins}.`;
      } else if (s1 === s2 || s2 === s3 || s1 === s3) {
        this.coins += 15;
        if (slotResult) slotResult.textContent = `Une paire · +15 Bio-Coins · solde ${this.coins}.`;
      } else {
        if (slotResult) slotResult.textContent = `Aucun gain · solde ${this.coins} Bio-Coins.`;
      }
      document.getElementById('slot-coins-txt').textContent = `${this.coins} 🪙`;
      spinButton.disabled = this.coins < 25;
      this.updateHUD();
    };
    this.openModal(modal);
  }

  openAchievementsModal() {
    const modal = document.getElementById('achievements-modal');
    const container = document.getElementById('achievements-list-container');
    if (!modal || !container) return;
    container.innerHTML = '';

    ACHIEVEMENTS.forEach(a => {
      const card = document.createElement('div');
      card.className = `achieve-card ${a.unlocked ? 'unlocked' : ''}`;
      card.innerHTML = `<div><h3 style="color: ${a.unlocked ? '#f59e0b' : '#fff'};">${a.name} ${a.unlocked ? '🏆' : '🔒'}</h3><p style="font-size:0.8rem; color:#94a3b8;">${a.desc}</p></div><div class="meta-currency">+${a.reward} ◆</div>`;
      container.appendChild(card);
    });
    this.openModal(modal);
  }

  unlockAchievement(id) {
    const isLegitimateTowerCompletion = this.isTowerMode && id === 'tower_100';
    if (this.isSideModeForPermanentProgression() && !isLegitimateTowerCompletion) return false;
    const a = ACHIEVEMENTS.find(item => item.id === id);
    if (a && !a.unlocked) {
      a.unlocked = true;
      this.metaCoins += a.reward;
      this.runMetaCoinsEarned += a.reward;
      audio.playPickup();
      this.showFeedback(`Succès : ${a.name} (+${a.reward} ◆)`, '#f59e0b');
      this.saveProgress();
      this.updateHUD();
      return true;
    }
    return false;
  }

  triggerBossRecruitModal(bossId) {
    const modal = document.getElementById('boss-recruit-modal');
    if (!modal) return;
    const hero = HERO_CLASSES[bossId]; if (!hero) return;

    document.getElementById('recruit-boss-name').textContent = hero.name;
    document.getElementById('recruit-boss-img').src = hero.avatar;
    document.getElementById('recruit-boss-img').alt = `${hero.name}, adulte de ${hero.age} ans`;
    document.getElementById('recruit-boss-response').textContent = 'Cette proposition ne crée aucun droit romantique et peut être refusée.';

    document.getElementById('btn-recruit-yes').onclick = () => {
      hero.unlocked = true;
      hero.allied = true;
      hero.romanceOptIn = false;
      this.unlockGalleryItem(bossId);
      this.unlockAchievement('recruiter');
      this.saveProgress();
      audio.playAbility();
      this.showFeedback(hero.allianceResponse, '#ec4899');
      this.closeModal(modal, false);
      this.renderClassCards();
      this.focusBattlefield();
    };
    this.openModal(modal);
  }

  openWardrobeModal(focusHeroId = null, focusSkin = null) {
    const modal = document.getElementById('wardrobe-modal');
    const container = document.getElementById('skin-options-container');
    if (!modal || !container) return;
    const wasOpen = modal.classList.contains('active');
    container.innerHTML = '';

    Object.values(HERO_CLASSES).forEach(hero => {
      if (hero.unlocked === false) return;
      const cardDefault = document.createElement('button');
      cardDefault.type = 'button';
      cardDefault.className = `skin-card ${hero.activeSkin !== 'alt' ? 'active' : ''}`;
      cardDefault.dataset.heroId = hero.id;
      cardDefault.dataset.skin = 'default';
      cardDefault.setAttribute('aria-pressed', String(hero.activeSkin !== 'alt'));
      cardDefault.innerHTML = `<img src="${hero.avatar}" alt="${hero.name}, ${hero.age} ans"><h3>${hero.name} — Armure classique</h3>`;
      cardDefault.onclick = () => this.applyHeroSkin(hero, 'default');
      container.appendChild(cardDefault);

      if (hero.altAvatar) {
        const cardAlt = document.createElement('button');
        cardAlt.type = 'button';
        cardAlt.className = `skin-card ${hero.activeSkin === 'alt' ? 'active' : ''}`;
        cardAlt.dataset.heroId = hero.id;
        cardAlt.dataset.skin = 'alt';
        cardAlt.setAttribute('aria-pressed', String(hero.activeSkin === 'alt'));
        cardAlt.innerHTML = `<img src="${hero.altAvatar}" alt="${hero.name}, portrait nocturne adulte"><h3 style="color: #ec4899;">${hero.name} — Portrait nocturne 18+</h3>`;
        cardAlt.onclick = () => this.applyHeroSkin(hero, 'alt');
        container.appendChild(cardAlt);
      }
    });
    this.openModal(modal);
    if (wasOpen && focusHeroId && focusSkin) {
      requestAnimationFrame(() => {
        container.querySelector(`[data-hero-id="${focusHeroId}"][data-skin="${focusSkin}"]`)?.focus();
      });
    }
  }

  applyHeroSkin(hero, skin) {
    hero.activeSkin = skin === 'alt' ? 'alt' : 'default';
    this.saveProgress();
    this.updateHeroPresentation();
    this.renderGallery();
    this.openWardrobeModal(hero.id, hero.activeSkin);
    this.announce(`Présentation de ${hero.name} mise à jour sans relancer la partie.`);
  }

  openAntagonistCodex() {
    const grid = document.getElementById('antagonist-codex-grid');
    if (!grid) return;
    grid.replaceChildren();
    const bossDefinitions = Object.values(
      CHARACTER_EXPANSION?.bossDefinitions || CHARACTER_EXPANSION?.bosses || {}
    );
    bossDefinitions.forEach(definition => {
      const card = document.createElement('article');
      card.className = 'antagonist-card';
      card.style.setProperty('--boss-color', definition.color || '#ec4899');

      const preview = document.createElement('div');
      preview.className = 'antagonist-preview';
      const portraitSource = definition.portrait;
      const atlasSource = definition.atlas
        || definition.sprite?.src
        || definition.spriteAtlas?.src;
      const previewSource = portraitSource || atlasSource;
      if (previewSource) preview.style.backgroundImage = `url("${previewSource}")`;
      if (portraitSource) {
        preview.classList.add('uses-portrait');
      }
      preview.setAttribute('role', 'img');
      preview.setAttribute(
        'aria-label',
        `Aperçu de ${definition.name || definition.title || definition.id}`
      );

      const body = document.createElement('div');
      body.className = 'antagonist-card-body';
      const name = document.createElement('h3');
      name.textContent = definition.name || definition.title || definition.id;
      const title = document.createElement('p');
      title.className = 'antagonist-title';
      title.textContent = definition.title || definition.archetype || 'Souveraine hostile';
      const signature = document.createElement('p');
      signature.className = 'antagonist-signature';
      signature.textContent = definition.signature
        ? `${definition.signature.name} — ${definition.signature.description}`
        : 'Mécanique signature non consignée.';

      const phases = document.createElement('ol');
      phases.className = 'antagonist-phases';
      const phaseDefinitions = Array.isArray(definition.phases)
        ? definition.phases
        : Object.values(definition.phases || {});
      phaseDefinitions.forEach((phase, index) => {
        const item = document.createElement('li');
        const patternType = phase.pattern?.type || phase.pattern || phase.mechanic;
        const pattern = phase.pattern?.name
          || BOSS_PATTERN_LABELS[patternType]
          || 'motif évolutif';
        item.textContent = `${phase.name || `Phase ${index + 1}`} · ${pattern}`;
        phases.appendChild(item);
      });

      const counter = document.createElement('p');
      counter.className = 'antagonist-counter';
      const counterplay = Array.isArray(definition.counterplay)
        ? definition.counterplay
          .map(entry => typeof entry === 'string' ? entry : entry?.text || entry?.label)
          .filter(Boolean)
          .join(' · ')
        : definition.counterplay;
      counter.textContent = `Contre : ${counterplay || 'Lisez les télégraphes et gardez une voie de repli.'}`;

      const status = document.createElement('p');
      status.className = 'antagonist-status';
      const defeated = this.defeatedBossIds.includes(definition.id);
      status.textContent = defeated ? 'TRÔNE NEUTRALISÉ' : 'TRÔNE ACTIF';

      const cinematicActions = document.createElement('div');
      cinematicActions.className = 'antagonist-cinematic-actions';
      [
        ['intro', 'VOIR L’ENTRÉE'],
        ['defeat', 'VOIR LE RETRAIT']
      ].forEach(([moment, label]) => {
        const button = document.createElement('button');
        button.className = 'btn-secondary';
        button.type = 'button';
        button.disabled = !defeated;
        button.textContent = defeated ? label : 'CG VERROUILLÉE';
        button.addEventListener('click', () => {
          this.openBossCinematicArchive(definition.id, moment);
        });
        cinematicActions.appendChild(button);
      });

      const huntButton = document.createElement('button');
      huntButton.className = 'btn-secondary antagonist-hunt-btn';
      huntButton.type = 'button';
      huntButton.disabled = !defeated;
      huntButton.textContent = defeated ? 'REJOUER LA CHASSE' : 'CHASSE VERROUILLÉE';
      if (!defeated) {
        huntButton.title = 'Neutralisez d’abord ce Trône dans la campagne Les Dix Trônes.';
      }
      huntButton.addEventListener('click', () => this.startVillainHunt(definition.id));

      body.append(
        name,
        title,
        signature,
        phases,
        counter,
        status,
        cinematicActions,
        huntButton
      );
      card.append(preview, body);
      grid.appendChild(card);
    });
    this.closeModal('hq-menu-modal', false);
    this.openModal('antagonist-codex-modal');
  }

  startVillainHunt(bossId) {
    if (this.dailyChallenge || this.isTowerMode || this.endlessMode || this.campaignVictory) {
      this.announce('Terminez ou quittez le mode actuel avant de lancer une chasse du Codex.');
      return false;
    }
    const definition = this.getBossDefinition(bossId);
    const campaign = CHARACTER_EXPANSION?.campaigns?.ten_thrones;
    if (
      !definition
      || !campaign
      || !this.defeatedBossIds.includes(bossId)
    ) {
      this.announce('Cette chasse reste verrouillée jusqu’à la première neutralisation du Trône en campagne.');
      return false;
    }
    const scheduleEntry = Array.isArray(campaign.bossSchedule)
      ? campaign.bossSchedule.find(entry => entry.bossId === bossId)
      : Object.entries(campaign.bossSchedule || {})
        .map(([wave, scheduledBossId]) => ({ wave: Number(wave), bossId: scheduledBossId }))
        .find(entry => entry.bossId === bossId);
    const huntWave = Math.max(2, Number(scheduleEntry?.wave) || 2);
    this.closeModal('antagonist-codex-modal', false);
    this.closeModal('hq-menu-modal', false);
    const campaignState = this.captureGameplayState();
    this.startNewGame({
      campaignId: 'ten_thrones',
      difficulty: this.difficulty,
      layoutId: this.selectedLayoutId,
      preserveCheckpoint: true,
      silent: true
    });
    this.campaignStateBeforeBossHunt = campaignState;
    this.activeBossHuntId = bossId;
    this.runMode = 'hunt';
    // The hunt is a compact practice sortie: keep the starter defenses, discard
    // the wave-one demonstration horde, then load the authored throne wave.
    this.enemies = [];
    this.enemyBullets = [];
    this.projectiles = [];
    this.configureWave(huntWave);
    this.isPaused = false;
    this.showFeedback(`Chasse lancée · ${definition.name}`, definition.color || '#ec4899');
    this.announce(
      `Chasse de boss lancée contre ${definition.name}, vague ${huntWave}. `
      + 'Chaque changement de phase est annoncé.'
    );
    this.focusBattlefield();
    return true;
  }

  openRosterModal() {
    this.renderClassCards();
    this.openModal('roster-modal');
  }

  renderClassCards() {
    const grid = document.getElementById('hero-select-grid'); if (!grid) return;
    grid.innerHTML = '';

    Object.values(HERO_CLASSES).forEach(hero => {
      if (this.dailyChallenge && hero.id !== this.dailyChallenge.heroId) return;
      if (!this.dailyChallenge && hero.unlocked === false) return;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `class-card ${hero.id === this.selectedHero.id ? 'selected' : ''}`;
      card.dataset.hero = hero.id;
      card.disabled = Boolean(this.dailyChallenge);
      card.setAttribute('aria-pressed', String(hero.id === this.selectedHero.id));
      const avatarSrc = hero.activeSkin === 'alt' && hero.altAvatar ? hero.altAvatar : hero.avatar;
      card.innerHTML = `<img src="${avatarSrc}" alt="${hero.name}, adulte de ${hero.age} ans"><h3>${hero.name}</h3><p>${hero.title} · ${hero.age} ans</p><p>${hero.abilityDesc}</p>`;
      card.addEventListener('click', () => {
        if (this.dailyChallenge) {
          this.announce('Le commandement est imposé par le contrat quotidien.');
          return;
        }
        this.selectedHero = hero;
        this.syncSelectedHeroAffinity();
        this.updateWeaponsHUD();
        this.updateHeroPresentation();
        this.saveProgress();
        this.renderClassCards();
        requestAnimationFrame(() => grid.querySelector(`[data-hero="${hero.id}"]`)?.focus());
        this.announce(`${hero.name} prend le commandement. L’arsenal actif est conservé.`);
      });
      grid.appendChild(card);
    });
  }

  updateHeroPresentation() {
    if (this.hasEnteredAdultExperience) this.ensureHeroSprite(this.selectedHero?.id);
    const avatarImg = document.getElementById('hero-avatar-img');
    if (avatarImg) {
      avatarImg.src = this.selectedHero.activeSkin === 'alt' && this.selectedHero.altAvatar ? this.selectedHero.altAvatar : this.selectedHero.avatar;
      avatarImg.alt = `${this.selectedHero.name}, ${this.selectedHero.age} ans`;
    }
    const heroName = document.getElementById('hero-name-txt');
    if (heroName) heroName.textContent = this.selectedHero.name;
    const btnSkill = document.getElementById('btn-hero-skill');
    if (btnSkill) btnSkill.textContent = `[E] ${this.selectedHero.abilityName}`;
    this.updateHUD();
  }

  triggerLevelUpModal() {
    const modal = document.getElementById('level-up-modal');
    const container = document.getElementById('upgrade-options-container');
    if (!modal || !container) return;
    const wasOpen = modal.classList.contains('active');
    container.innerHTML = '';

    const available = [];
    Object.values(this.weapons).forEach(wp => {
      if (wp.level < wp.maxLevel) {
        available.push({ type: 'weapon', wp, title: wp.level === 0 ? `Débloquer ${wp.name}` : `Améliorer ${wp.name} (Niveau ${wp.level + 1})`, desc: wp.desc, icon: wp.icon });
      }
    });
    available.push({ type: 'heal', title: 'Réparation d\'Urgence', desc: 'Restaure 200 PV à la Citadelle.', icon: '🛠️' });

    const options = available
      .map(option => ({ option, order: this.getRunRandom() }))
      .sort((left, right) => left.order - right.order)
      .slice(0, 3)
      .map(entry => entry.option);
    options.forEach(opt => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'upgrade-card';
      const upgradeIconPath = opt.type === 'weapon'
        ? ['assets', 'icons', 'weapons', `${opt.wp.id}.png`].join('/')
        : ['assets', 'icons', 'hq', 'shop.png'].join('/');
      card.innerHTML = `<div class="upgrade-info"><div class="upgrade-icon"><img src="${upgradeIconPath}" alt="" style="width:36px;height:36px;object-fit:contain;" decoding="async"></div><div class="upgrade-text"><h3>${opt.title}</h3><p>${opt.desc}</p></div></div>`;
      card.addEventListener('click', () => {
        if (opt.type === 'weapon') { opt.wp.level++; this.updateWeaponsHUD(); }
        else if (opt.type === 'heal') { this.healCitadel(200); }
        if (this.pendingLevelChoices > 0) this.pendingLevelChoices--;
        if (this.pendingLevelChoices > 0) {
          this.triggerLevelUpModal();
        } else {
          this.closeModal(modal, false);
          this.focusBattlefield();
        }
        this.updateHUD();
      });
      container.appendChild(card);
    });
    this.openModal(modal);
    if (!wasOpen) audio.playLevelUp?.();
    if (wasOpen) requestAnimationFrame(() => container.querySelector('button')?.focus());
  }

  triggerEvolutionModal() {
    const modal = document.getElementById('level-up-modal');
    const container = document.getElementById('upgrade-options-container');
    if (!modal || !container) return;
    container.innerHTML = '';

    const evolvable = Object.values(this.weapons).filter(w => w.level >= w.maxLevel && !w.isEvolved);
    if (evolvable.length === 0) { this.triggerLevelUpModal(); return; }

    const targetWp = evolvable[0];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'upgrade-card evolution';
    const evoIconPath = ['assets', 'icons', 'weapons', `${targetWp.id}.png`].join('/');
    card.innerHTML = `<div class="upgrade-info"><div class="upgrade-icon"><img src="${evoIconPath}" alt="" style="width:40px;height:40px;object-fit:contain;filter:drop-shadow(0 0 10px #f59e0b);" decoding="async"></div><div class="upgrade-text"><h3 style="color: #f59e0b;">ÉVOLUTION SUPER-ARME : ${targetWp.evolutionName}</h3><p>${targetWp.evolutionDesc}</p></div></div>`;
    card.addEventListener('click', () => {
      targetWp.isEvolved = true; targetWp.name = targetWp.evolutionName; targetWp.damage *= 2.5;
      this.evolvedWeaponsCount++; this.unlockAchievement('super_weapon'); this.updateWeaponsHUD(); this.checkGalleryUnlocks();
      this.closeModal(modal, false);
      this.focusBattlefield();
    });

    container.appendChild(card);
    this.openModal(modal);
  }

  openShopModal() {
    if (this.isSideModeForPermanentProgression()) {
      this.showFeedback('Les achats permanents sont verrouillés pendant les modes secondaires.', '#f59e0b');
      this.announce('Armurerie méta indisponible pendant un défi, une chasse ou la Tour Infinitum.');
      return;
    }
    const modal = document.getElementById('shop-modal'); if (!modal) return;
    document.getElementById('shop-coins-txt').textContent = `${this.metaCoins} ◆`;
    const hpCost = 75 + (this.shopUpgrades.hpBonus * 50);
    const rateCost = 100 + (this.shopUpgrades.fireRateBonus * 75);
    const magnetCost = 75 + (this.shopUpgrades.magnetRange * 60);
    const hpButton = document.getElementById('buy-hp-btn');
    const rateButton = document.getElementById('buy-rate-btn');
    const magnetButton = document.getElementById('buy-magnet-btn');
    hpButton.textContent = this.shopUpgrades.hpBonus >= 100 ? 'MAX' : `${hpCost} ◆`;
    rateButton.textContent = this.shopUpgrades.fireRateBonus >= 10 ? 'MAX' : `${rateCost} ◆`;
    magnetButton.textContent = this.shopUpgrades.magnetRange >= 10 ? 'MAX' : `${magnetCost} ◆`;
    hpButton.disabled = this.metaCoins < hpCost || this.shopUpgrades.hpBonus >= 100;
    rateButton.disabled = this.metaCoins < rateCost || this.shopUpgrades.fireRateBonus >= 10;
    magnetButton.disabled = this.metaCoins < magnetCost || this.shopUpgrades.magnetRange >= 10;

    hpButton.onclick = () => {
      if (this.metaCoins >= hpCost && this.shopUpgrades.hpBonus < 100) {
        this.metaCoins -= hpCost;
        this.shopUpgrades.hpBonus++;
        this.citadel.maxHp += 50;
        this.citadel.hp += 50;
        this.saveProgress();
        this.updateHUD();
        this.openShopModal();
      }
    };
    rateButton.onclick = () => {
      if (this.metaCoins >= rateCost && this.shopUpgrades.fireRateBonus < 10) {
        this.metaCoins -= rateCost;
        this.shopUpgrades.fireRateBonus++;
        this.saveProgress();
        this.updateHUD();
        this.openShopModal();
      }
    };
    magnetButton.onclick = () => {
      if (this.metaCoins >= magnetCost && this.shopUpgrades.magnetRange < 10) {
        this.metaCoins -= magnetCost;
        this.shopUpgrades.magnetRange++;
        this.saveProgress();
        this.updateHUD();
        this.openShopModal();
      }
    };
    this.openModal(modal);
  }

  getBossCinematic(bossId, moment = 'intro') {
    const definition = ADULT_SCENES?.villainCinematics?.[bossId];
    if (!definition) return null;
    const isDefeat = moment === 'defeat';
    return {
      id: `${bossId}_${isDefeat ? 'defeat' : 'intro'}`,
      bossId,
      moment: isDefeat ? 'defeat' : 'intro',
      name: definition.name,
      eyebrow: isDefeat ? 'TRÔNE NEUTRALISÉ' : 'TRÔNE EN APPROCHE',
      title: isDefeat
        ? `${definition.name} · Retrait tactique`
        : `${definition.name} · ${definition.title}`,
      src: isDefeat ? definition.defeatSrc : definition.introSrc,
      alt: isDefeat ? definition.defeatAlt : definition.introAlt,
      description: isDefeat ? definition.defeatCopy : definition.introCopy
    };
  }

  openBossCinematicArchive(bossId, moment = 'intro') {
    if (!this.defeatedBossIds.includes(bossId)) return false;
    const cinematic = this.getBossCinematic(bossId, moment);
    if (!cinematic) return false;
    const definition = ADULT_SCENES.villainCinematics[bossId];
    this.openCgStoryViewer({
      id: cinematic.id,
      name: cinematic.title,
      subtitle: cinematic.eyebrow,
      img: cinematic.src,
      alt: cinematic.alt,
      ageLabel: `${definition.age} ans`,
      quote: moment === 'defeat'
        ? '« Mon Trône est tombé. Je retiens ton nom. »'
        : '« Haven verra venir chaque phase de mon règne. »',
      story: cinematic.description,
      stats: {
        Type: 'Cinématique de Trône',
        Adulte: `${definition.age} ans`,
        État: moment === 'defeat' ? 'Neutralisée' : 'Approche'
      }
    });
    return true;
  }

  queueBossCinematic(bossId, moment = 'intro') {
    if (!this.hasEnteredAdultExperience) return false;
    const cinematic = this.getBossCinematic(bossId, moment);
    if (!cinematic) return false;
    const seenSet = moment === 'defeat' ? this.seenBossDefeatIds : this.seenBossIntroIds;
    if (seenSet.has(bossId)) return false;
    seenSet.add(bossId);
    return this.queueCinematic(cinematic);
  }

  queueCinematic(cinematic) {
    if (!cinematic?.id || !cinematic?.src) return false;
    if (
      this.activeCinematic?.id === cinematic.id
      || this.pendingCinematics.some(item => item.id === cinematic.id)
    ) return false;
    this.pendingCinematics.push(cinematic);
    this.processCinematicQueue();
    return true;
  }

  processCinematicQueue() {
    if (
      this.activeCinematic
      || this.isGameOver
      || !this.hasEnteredAdultExperience
      || this.pendingCinematics.length === 0
    ) return false;
    const adultGate = document.getElementById('adult-gate-modal');
    if (adultGate?.classList.contains('active')) return false;
    const topModal = this.getTopOpenModal();
    if (topModal && topModal.id !== 'cinematic-modal') return false;

    const modal = document.getElementById('cinematic-modal');
    const image = document.getElementById('cinematic-img');
    const title = document.getElementById('cinematic-title');
    const eyebrow = document.getElementById('cinematic-eyebrow');
    const description = document.getElementById('cinematic-description');
    if (!modal || !image || !title || !eyebrow || !description) return false;

    const cinematic = this.pendingCinematics.shift();
    this.activeCinematic = cinematic;
    image.src = cinematic.src;
    image.alt = cinematic.alt || '';
    title.textContent = cinematic.title;
    eyebrow.textContent = cinematic.eyebrow;
    description.textContent = cinematic.description;
    this.openModal(modal);
    this.announce(`${cinematic.eyebrow}. ${cinematic.title}.`);
    return true;
  }

  getBodyRoute(routeId) {
    return (ADULT_SCENES?.bodyRoutes || []).find(route => route.id === routeId) || null;
  }

  getBodyRouteForScene(scene) {
    return scene?.bodyRouteId ? this.getBodyRoute(scene.bodyRouteId) : null;
  }

  getBodyRouteNode(route, nodeId) {
    return route?.nodes?.find(node => node.id === nodeId) || null;
  }

  createBodyRouteState(route) {
    return {
      status: 'new',
      nodeId: route?.initialNode || 'opening',
      lineIndex: 0,
      choicePath: [],
      completed: false
    };
  }

  sanitizeLoadedBodyRouteProgress(savedProgress) {
    const routeDataVersion = ADULT_SCENES.bodyRouteDataVersion || ADULT_SCENES.contentVersion;
    const clean = {
      dataVersion: routeDataVersion,
      routes: {}
    };
    if (
      !savedProgress
      || typeof savedProgress !== 'object'
      || savedProgress.dataVersion !== routeDataVersion
      || !savedProgress.routes
      || typeof savedProgress.routes !== 'object'
    ) return clean;

    const knownRoutes = new Map((ADULT_SCENES.bodyRoutes || []).map(route => [route.id, route]));
    Object.entries(savedProgress.routes)
      .filter(([routeId]) => knownRoutes.has(routeId))
      .slice(0, 60)
      .forEach(([routeId, candidate]) => {
      const route = knownRoutes.get(routeId);
      if (!route || !candidate || typeof candidate !== 'object') return;
      const fallback = this.createBodyRouteState(route);
      const node = this.getBodyRouteNode(route, candidate.nodeId) || this.getBodyRouteNode(route, fallback.nodeId);
      const knownChoiceIds = new Set(route.nodes
        .filter(item => item.kind === 'choice')
        .flatMap(item => item.options.map(option => option.id)));
      const choicePath = Array.isArray(candidate.choicePath)
        ? candidate.choicePath
          .filter(choiceId => typeof choiceId === 'string' && knownChoiceIds.has(choiceId))
          .slice(0, route.choicesRequired || 2)
        : [];
      const maxLineIndex = node?.kind === 'dialogue'
        ? Math.max(0, node.lines.length - 1)
        : 0;
      const completed = Boolean(
        candidate.completed === true
        && node?.end === true
        && choicePath.length >= (route.choicesRequired || 2)
      );
      clean.routes[routeId] = {
        status: completed
          ? 'completed'
          : candidate.status === 'in_progress'
            ? 'in_progress'
            : 'new',
        nodeId: node?.id || fallback.nodeId,
        lineIndex: Math.max(0, Math.min(maxLineIndex, Math.floor(Number(candidate.lineIndex) || 0))),
        choicePath,
        completed
      };
      });
    return clean;
  }

  getOrCreateBodyRouteState(route) {
    if (!route) return null;
    const routeDataVersion = ADULT_SCENES.bodyRouteDataVersion || ADULT_SCENES.contentVersion;
    if (!this.bodyRouteProgress || this.bodyRouteProgress.dataVersion !== routeDataVersion) {
      this.bodyRouteProgress = {
        dataVersion: routeDataVersion,
        routes: {}
      };
    }
    if (!this.bodyRouteProgress.routes[route.id]) {
      this.bodyRouteProgress.routes[route.id] = this.createBodyRouteState(route);
    }
    return this.bodyRouteProgress.routes[route.id];
  }

  isAdultUnlockRuleSatisfied(rule) {
    if (!rule) return false;
    if (rule.type === 'first_game_over') {
      return this.isGameOver || this.runHistory.some(entry => entry?.victory === false);
    }
    if (rule.type === 'heroes_unlocked') {
      return (rule.heroIds || []).every(heroId => {
        const hero = HERO_CLASSES[heroId];
        return Boolean(hero && hero.unlocked !== false);
      });
    }
    if (rule.type === 'boss_defeated') {
      return Boolean(rule.bossId && this.defeatedBossIds.includes(rule.bossId));
    }
    if (rule.type === 'body_route_completed') {
      return Boolean(rule.routeId && this.bodyRouteProgress?.routes?.[rule.routeId]?.completed === true);
    }
    return false;
  }

  isAdultBonusSceneUnlocked(scene) {
    return this.isAdultUnlockRuleSatisfied(scene?.unlockRule);
  }

  isBodyRouteAvailable(route) {
    return Boolean(route && this.isAdultUnlockRuleSatisfied(route.unlockRule));
  }

  getAdultBonusUnlockLabel(scene) {
    if (scene?.unlockRule?.type === 'body_route_completed') {
      const route = this.getBodyRoute(scene.unlockRule.routeId);
      return route ? `Terminer la route VN « ${route.title} ».` : 'Terminer cette route VN.';
    }
    if (scene?.unlockRule?.type === 'first_game_over') {
      return 'Subir un premier Game Over.';
    }
    if (scene?.unlockRule?.type === 'boss_defeated') {
      const bossName = this.getBossDefinition(scene.unlockRule.bossId)?.name;
      return `Neutraliser ${bossName || 'ce Trône'}.`;
    }
    const heroNames = (scene?.unlockRule?.heroIds || [])
      .map(heroId => HERO_CLASSES[heroId]?.name)
      .filter(Boolean);
    return heroNames.length > 1
      ? `Débloquer ${heroNames.join(' et ')}.`
      : `Débloquer ${heroNames[0] || 'cette héroïne'}.`;
  }

  getAdultSceneKindLabel(kind) {
    return ADULT_SCENES?.categories?.[kind] || kind || 'Archive adulte';
  }

  formatAdultSceneParticipants(scene) {
    return (scene?.participants || []).map(participantId => (
      HERO_CLASSES[participantId]?.name
      || this.getBossDefinition(participantId)?.name
      || participantId
    )).join(' · ');
  }

  openAdultScenesModal() {
    const select = document.getElementById('adult-scenes-filter-select');
    if (select) {
      select.innerHTML = '';
      Object.entries(ADULT_SCENES?.categories || {}).forEach(([value, label]) => {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = label;
        select.appendChild(option);
      });
      if ([...select.options].some(option => option.value === this.activeAdultSceneFilter)) {
        select.value = this.activeAdultSceneFilter;
      }
    }
    const participantSelect = document.getElementById('body-route-participant-select');
    if (participantSelect) {
      participantSelect.innerHTML = '';
      const allOption = document.createElement('option');
      allOption.value = 'all';
      allOption.textContent = 'Tous les personnages · 60 routes / 20 séquences Éros';
      participantSelect.appendChild(allOption);
      [
        ['heroines', 'Héroïnes'],
        ['villains', 'Trônes antagonistes']
      ].forEach(([groupId, groupLabel]) => {
        const group = document.createElement('optgroup');
        group.label = groupLabel;
        (ADULT_SCENES.bodyRoutes || [])
          .filter(route => route.participantGroup === groupId)
          .filter((route, index, routes) => routes.findIndex(item => item.participantId === route.participantId) === index)
          .forEach(route => {
            const option = document.createElement('option');
            option.value = route.participantId;
            option.textContent = `${route.participantName} · 3 routes / 1 séquence Éros`;
            group.appendChild(option);
          });
        participantSelect.appendChild(group);
      });
      const validParticipantFilter = [...participantSelect.options]
        .some(option => option.value === this.activeBodyRouteParticipantFilter)
        ? this.activeBodyRouteParticipantFilter
        : 'all';
      this.activeBodyRouteParticipantFilter = validParticipantFilter;
      participantSelect.value = validParticipantFilter;
    }
    this.renderAdultScenes();
    this.openModal('adult-scenes-modal');
  }

  syncBodyRouteParticipantControls(filter = this.activeAdultSceneFilter) {
    const controls = document.getElementById('body-route-participant-filter');
    const summary = document.getElementById('body-route-progress-summary');
    const visible = filter === 'body_variants' || filter === 'eros_time';
    if (controls) controls.hidden = !visible;
    if (summary) summary.hidden = !visible;
  }

  renderBodyRouteProgressSummary(filter = this.activeAdultSceneFilter) {
    this.syncBodyRouteParticipantControls(filter);
    const summary = document.getElementById('body-route-progress-summary');
    if (!summary) return;
    if (filter === 'eros_time') {
      const entries = (ADULT_SCENES.bonusScenes || [])
        .filter(scene => scene.kind === 'eros_time' && scene.listedInArchive === true)
        .filter(scene => (
          this.activeBodyRouteParticipantFilter === 'all'
          || scene.participants?.includes(this.activeBodyRouteParticipantFilter)
        ));
      const totalCg = entries.reduce((total, scene) => total + (scene.sequenceLength || 1), 0);
      const unlocked = entries.filter(scene => this.isAdultBonusSceneUnlocked(scene)).length;
      const selected = entries[0];
      summary.textContent = selected && this.activeBodyRouteParticipantFilter !== 'all'
        ? `${this.formatAdultSceneParticipants(selected)} · 1 séquence / ${totalCg} CG · ${selected.partnerGroup.count} hommes adultes de 28 ans et plus · consentement révocable · intimité hors champ.`
        : `${entries.length} séquences / ${totalCg} CG · 2 à 6 hommes adultes de 28 ans et plus · ${unlocked}/${entries.length} séquences accessibles · toute intimité reste hors champ.`;
      return;
    }
    if (filter !== 'body_variants') return;
    const routes = (ADULT_SCENES.bodyRoutes || [])
      .filter(route => (
        this.activeBodyRouteParticipantFilter === 'all'
        || route.participantId === this.activeBodyRouteParticipantFilter
      ));
    const completed = routes.filter(route => this.bodyRouteProgress?.routes?.[route.id]?.completed === true).length;
    const inProgress = routes.filter(route => (
      this.bodyRouteProgress?.routes?.[route.id]?.status === 'in_progress'
      && this.bodyRouteProgress?.routes?.[route.id]?.completed !== true
    )).length;
    const participantName = routes[0]?.participantName;
    summary.textContent = `${participantName && this.activeBodyRouteParticipantFilter !== 'all' ? `${participantName} · ` : ''}${completed}/${routes.length} routes terminées${inProgress ? ` · ${inProgress} à reprendre` : ''}. Chaque route est indépendante et sans effet gameplay.`;
  }

  renderAdultScenes(filter = this.activeAdultSceneFilter) {
    const grid = document.getElementById('adult-scenes-grid');
    if (!grid) return;
    grid.innerHTML = '';
    const scenes = (ADULT_SCENES?.bonusScenes || [])
      .filter(scene => filter === 'all' || scene.kind === filter)
      .filter(scene => scene.kind !== 'eros_time' || scene.listedInArchive === true)
      .filter(scene => (
        (filter !== 'body_variants' && filter !== 'eros_time')
        || this.activeBodyRouteParticipantFilter === 'all'
        || scene.participants?.includes(this.activeBodyRouteParticipantFilter)
      ));
    this.renderBodyRouteProgressSummary(filter);

    scenes.forEach(scene => {
      const unlocked = this.isAdultBonusSceneUnlocked(scene);
      const bodyRoute = this.getBodyRouteForScene(scene);
      const routeAvailable = !unlocked && this.isBodyRouteAvailable(bodyRoute);
      const routeState = bodyRoute ? this.getOrCreateBodyRouteState(bodyRoute) : null;
      const actionable = unlocked || routeAvailable;
      const card = document.createElement(actionable ? 'button' : 'div');
      if (actionable) card.type = 'button';
      card.dataset.adultSceneId = scene.id;
      if (bodyRoute) card.dataset.bodyRouteId = bodyRoute.id;
      if (scene.sequenceId) card.dataset.sequenceId = scene.sequenceId;
      card.className = `adult-scene-card ${scene.kind === 'eros_time' ? 'eros-time-card' : ''} ${unlocked ? 'unlocked' : 'locked'} ${routeAvailable ? 'route-available' : ''}`;
      const image = document.createElement('img');
      image.src = unlocked
        ? scene.src
        : routeAvailable
          ? bodyRoute.portraitSrc
          : 'assets/cover.jpg';
      image.alt = unlocked
        ? scene.alt
        : routeAvailable
          ? `${bodyRoute.participantName}, adulte de ${bodyRoute.participantAge} ans, avant la route VN`
          : '';
      image.loading = 'lazy';
      image.decoding = 'async';
      card.appendChild(image);

      const body = document.createElement('div');
      body.className = 'adult-scene-card-body';
      const kind = document.createElement('span');
      kind.className = 'adult-scene-kind';
      kind.textContent = this.getAdultSceneKindLabel(scene.kind);
      const title = document.createElement('h3');
      title.textContent = scene.title;
      const subtitle = document.createElement('p');
      subtitle.textContent = scene.subtitle;
      body.append(kind, title, subtitle);
      if (scene.kind === 'eros_time') {
        const sequenceStatus = document.createElement('span');
        sequenceStatus.className = 'adult-scene-route-status';
        sequenceStatus.textContent = `SÉQUENCE · ${scene.sequenceLength} CG · ${scene.partnerGroup.count} HOMMES ADULTES · HORS CHAMP`;
        body.appendChild(sequenceStatus);
      }
      if (routeAvailable && routeState) {
        const routeStatus = document.createElement('span');
        routeStatus.className = 'adult-scene-route-status';
        routeStatus.textContent = routeState.status === 'in_progress'
          ? `REPRENDRE LA ROUTE VN · ${routeState.choicePath.length}/2 CHOIX`
          : 'JOUER LA ROUTE VN · 29 RÉPLIQUES · 2 CHOIX';
        body.appendChild(routeStatus);
      }
      card.appendChild(body);

      if (unlocked) {
        card.setAttribute('aria-label', `Ouvrir ${scene.title}. ${scene.subtitle}`);
        card.addEventListener('click', () => this.openAdultSceneViewer(scene));
      } else if (routeAvailable) {
        card.setAttribute(
          'aria-label',
          `${routeState?.status === 'in_progress' ? 'Reprendre' : 'Commencer'} la route VN ${bodyRoute.title} de ${bodyRoute.participantName}. La CG ${scene.title} sera révélée à la fin.`
        );
        card.addEventListener('click', () => this.openBodyRouteVn(bodyRoute.id));
        const routeBadge = document.createElement('span');
        routeBadge.className = 'adult-scene-route-badge';
        routeBadge.textContent = routeState?.status === 'in_progress' ? 'VN · REPRISE' : 'VN · NOUVELLE ROUTE';
        card.appendChild(routeBadge);
      } else {
        const prerequisiteScene = scene.routeUnlockRule
          ? { unlockRule: scene.routeUnlockRule }
          : scene;
        const prerequisiteLabel = this.getAdultBonusUnlockLabel(prerequisiteScene);
        card.setAttribute('role', 'img');
        card.setAttribute('aria-label', `${scene.title}, route verrouillée. ${prerequisiteLabel}`);
        const lock = document.createElement('span');
        lock.className = 'adult-scene-lock';
        lock.textContent = `🔒 ${prerequisiteLabel}`;
        card.appendChild(lock);
      }
      grid.appendChild(card);
    });
  }

  openBodyRouteVn(routeId) {
    const route = this.getBodyRoute(routeId);
    const modal = document.getElementById('body-route-vn-modal');
    if (!route || !modal || !this.isBodyRouteAvailable(route)) {
      this.showFeedback('Cette route VN n’est pas encore disponible.', '#ef4444');
      return false;
    }
    const state = this.getOrCreateBodyRouteState(route);
    if (state.completed) {
      const scene = (ADULT_SCENES.bonusScenes || []).find(item => item.id === route.sceneId);
      return this.openAdultSceneViewer(scene);
    }
    state.status = 'in_progress';
    this.activeBodyRouteId = route.id;
    document.getElementById('body-route-vn-eyebrow').textContent = `${route.participantName} · ${route.participantAge} ANS`;
    document.getElementById('body-route-vn-title').textContent = route.title;
    document.getElementById('body-route-vn-subtitle').textContent = route.subtitle;
    document.getElementById('body-route-vn-summary').textContent = route.summary;
    const image = document.getElementById('body-route-vn-img');
    image.src = route.portraitSrc;
    image.alt = `${route.participantName}, adulte de ${route.participantAge} ans, dans la route VN ${route.title}`;
    document.getElementById('btn-body-route-pause').onclick = () => this.pauseBodyRouteToArchives();
    this.openModal(modal);
    this.renderActiveBodyRouteNode({ focus: true });
    return true;
  }

  getActiveBodyRouteContext() {
    const route = this.getBodyRoute(this.activeBodyRouteId);
    const state = route && this.getOrCreateBodyRouteState(route);
    const node = route && state && this.getBodyRouteNode(route, state.nodeId);
    return route && state && node ? { route, state, node } : null;
  }

  renderActiveBodyRouteNode({ focus = false } = {}) {
    const context = this.getActiveBodyRouteContext();
    if (!context) return;
    const { route, state, node } = context;
    const speaker = document.getElementById('body-route-vn-speaker');
    const progress = document.getElementById('body-route-vn-progress');
    const dialogue = document.getElementById('body-route-vn-dialogue');
    const choices = document.getElementById('body-route-vn-choices');
    const prompt = document.getElementById('body-route-vn-choice-prompt');
    const continueButton = document.getElementById('btn-body-route-continue');
    const status = document.getElementById('body-route-vn-status');
    if (!speaker || !progress || !dialogue || !choices || !prompt || !continueButton || !status) return;

    choices.querySelectorAll('button').forEach(button => button.remove());
    progress.textContent = `DÉCISIONS ${state.choicePath.length} / ${route.choicesRequired}`;
    status.textContent = `Route sauvegardée · ${state.choicePath.length}/${route.choicesRequired} choix · aucun effet en combat`;

    if (node.kind === 'dialogue') {
      state.lineIndex = Math.max(0, Math.min(state.lineIndex, node.lines.length - 1));
      const line = node.lines[state.lineIndex];
      speaker.textContent = line.speaker === 'hero'
        ? route.participantName
        : line.speaker === 'player'
          ? 'Vous'
          : 'Narration';
      progress.textContent += ` · RÉPLIQUE ${state.lineIndex + 1} / ${node.lines.length}`;
      dialogue.textContent = line.text;
      dialogue.dataset.mood = line.mood || 'neutral';
      choices.hidden = true;
      continueButton.hidden = false;
      continueButton.textContent = node.end && state.lineIndex === node.lines.length - 1
        ? 'RÉVÉLER LA CG'
        : 'CONTINUER';
      continueButton.onclick = () => this.advanceBodyRouteDialogue();
      this.saveProgress();
      if (focus) requestAnimationFrame(() => continueButton.focus());
      return;
    }

    speaker.textContent = 'Décision de route';
    dialogue.textContent = 'Aucune option n’est présélectionnée. Vous pouvez interrompre et reprendre cette route sans pénalité.';
    prompt.textContent = node.prompt;
    choices.hidden = false;
    continueButton.hidden = true;
    node.options.forEach(option => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'body-route-vn-choice';
      button.textContent = option.label;
      button.onclick = () => this.chooseBodyRouteOption(option);
      choices.appendChild(button);
    });
    this.saveProgress();
    if (focus) requestAnimationFrame(() => choices.querySelector('button')?.focus());
  }

  transitionBodyRouteNode(nextNodeId) {
    const context = this.getActiveBodyRouteContext();
    const nextNode = context && this.getBodyRouteNode(context.route, nextNodeId);
    if (!context || !nextNode) {
      this.pauseBodyRouteToArchives('Route interrompue sans perte de progression.');
      return;
    }
    context.state.nodeId = nextNode.id;
    context.state.lineIndex = 0;
    this.renderActiveBodyRouteNode({ focus: true });
  }

  advanceBodyRouteDialogue() {
    const context = this.getActiveBodyRouteContext();
    if (!context || context.node.kind !== 'dialogue') return;
    if (context.state.lineIndex < context.node.lines.length - 1) {
      context.state.lineIndex++;
      this.renderActiveBodyRouteNode();
      return;
    }
    if (context.node.end) {
      this.finishBodyRoute();
      return;
    }
    this.transitionBodyRouteNode(context.node.nextNode);
  }

  chooseBodyRouteOption(option) {
    const context = this.getActiveBodyRouteContext();
    if (!context || context.node.kind !== 'choice' || !context.node.options.includes(option)) return;
    if (!context.state.choicePath.includes(option.id)) {
      context.state.choicePath.push(option.id);
      context.state.choicePath = context.state.choicePath.slice(0, context.route.choicesRequired);
    }
    this.transitionBodyRouteNode(option.nextNode);
  }

  pauseBodyRouteToArchives(message = 'Route VN mise en pause. La réplique actuelle et les choix sont sauvegardés.') {
    const routeId = this.activeBodyRouteId;
    this.saveProgress();
    this.activeBodyRouteId = null;
    this.closeModal('body-route-vn-modal', false);
    this.renderAdultScenes(this.activeAdultSceneFilter);
    this.announce(message);
    requestAnimationFrame(() => {
      document.querySelector(`[data-body-route-id="${routeId}"]`)?.focus();
    });
  }

  finishBodyRoute() {
    const context = this.getActiveBodyRouteContext();
    if (
      !context
      || !context.node.end
      || context.state.choicePath.length < context.route.choicesRequired
    ) return false;
    const routeId = context.route.id;
    context.state.status = 'completed';
    context.state.completed = true;
    context.state.lineIndex = context.node.lines.length - 1;
    const scene = (ADULT_SCENES.bonusScenes || []).find(item => item.id === context.route.sceneId);
    const message = `Route VN terminée : ${context.route.participantName} · ${context.route.title}. CG déverrouillée.`;
    this.saveProgress();
    this.activeBodyRouteId = null;
    this.closeModal('body-route-vn-modal', false);
    this.renderAdultScenes(this.activeAdultSceneFilter);
    this.announce(message);
    if (scene) {
      requestAnimationFrame(() => {
        const returnTarget = document.querySelector(`[data-body-route-id="${routeId}"]`);
        returnTarget?.focus();
        this.openAdultSceneViewer(scene);
      });
    }
    return true;
  }

  openAdultSceneViewer(scene) {
    if (!scene || !this.isAdultBonusSceneUnlocked(scene)) return false;
    const participants = this.formatAdultSceneParticipants(scene);
    this.openCgStoryViewer({
      id: scene.id,
      adultSceneId: scene.id,
      name: scene.title,
      subtitle: scene.subtitle,
      img: scene.src,
      alt: scene.alt,
      ageLabel: scene.ageLabel,
      quote: scene.quote,
      story: scene.story,
      stats: {
        Type: this.getAdultSceneKindLabel(scene.kind),
        Adultes: scene.ageLabel,
        Personnages: participants,
        ...(scene.partnerGroup ? {
          Partenaires: `${scene.partnerGroup.count} hommes adultes indépendants`,
          'Âge minimum': `${scene.partnerGroup.minimumAge} ans`,
          Consentement: 'affirmé, révocable · sortie libre',
          Intimité: 'hors champ · aucun acte montré'
        } : {}),
        ...(scene.bodyRouteId ? { 'Route VN': 'Terminée · archive révélée' } : {}),
        ...(scene.sequenceId ? { Étape: `${scene.sequenceIndex + 1} / ${scene.sequenceLength} · ${scene.sequenceStageLabel}` } : {})
      }
    });
    return true;
  }

  selectGameOverTease() {
    const scenes = (ADULT_SCENES?.bonusScenes || [])
      .filter(scene => scene.kind === 'game_over');
    if (!scenes.length) return null;
    const selectedMatch = scenes.find(scene => scene.heroId === this.selectedHero?.id);
    if (selectedMatch) return selectedMatch;
    const seed = Math.max(0, this.wave + this.mutantsKilled + this.score);
    return scenes[seed % scenes.length];
  }

  applyGameOverTease() {
    const image = document.getElementById('game-over-tease-img');
    const caption = document.getElementById('game-over-tease-caption');
    if (!image || !caption) return null;
    const scene = this.selectGameOverTease();
    const figure = image.closest('.game-over-tease');
    if (!scene) {
      if (figure) figure.hidden = true;
      image.removeAttribute('src');
      image.alt = '';
      return null;
    }
    if (figure) figure.hidden = false;
    image.src = scene.src;
    image.alt = scene.alt;
    caption.textContent = scene.story;
    return scene;
  }

  openGalleryModal() {
    this.checkGalleryUnlocks();
    this.renderGallery();
    this.openModal('gallery-modal');
  }

  checkGalleryUnlocks() {
    if (this.isSideModeForPermanentProgression()) return;
    if (!this.isTowerMode && this.wave >= 3) this.unlockGalleryItem('aria');
    if (this.decoysDeployedCount >= 3) this.unlockGalleryItem('kira');
    if (this.evolvedWeaponsCount >= 1) this.unlockGalleryItem('rin');
    if (this.totalCoinsEarned >= 500) this.unlockGalleryItem('nova');
  }

  unlockGalleryItem(id) {
    if (this.isSideModeForPermanentProgression()) return false;
    const item = GALLERY_ITEMS.find(i => i.id === id);
    if (item && !item.unlocked) {
      item.unlocked = true;
      audio.playPickup();
      this.showFeedback(`Archive débloquée : ${item.name}`, '#f59e0b');
      this.saveProgress();
      return true;
    }
    return false;
  }

  renderGallery() {
    const grid = document.getElementById('gallery-grid-container'); if (!grid) return;
    grid.innerHTML = '';

    GALLERY_ITEMS.forEach(item => {
      const card = document.createElement(item.unlocked ? 'button' : 'div');
      if (item.unlocked) card.type = 'button';
      card.className = `gallery-card ${item.unlocked ? 'unlocked' : ''}`;
      const imgSrc = (HERO_CLASSES[item.id] && HERO_CLASSES[item.id].activeSkin === 'alt' && item.altImg) ? item.altImg : item.img;
      const displaySrc = item.unlocked ? imgSrc : 'assets/cover.jpg';
      const imageAlt = item.unlocked ? `${item.name}, ${item.age} ans` : '';
      card.innerHTML = `<img src="${displaySrc}" alt="${imageAlt}" loading="lazy" decoding="async"><div class="gallery-lock-overlay"><div style="font-size: 2rem;">🔒</div><div style="font-weight:700;">${item.name}</div><div style="font-size:0.75rem;">Déblocage : ${item.unlockReq}</div></div><div class="gallery-title-tag">${item.name} · ${item.age} ans</div>`;
      card.setAttribute('aria-label', item.unlocked ? `Ouvrir l’archive adulte de ${item.name}, ${item.age} ans` : `${item.name}, archive verrouillée. ${item.unlockReq}`);
      if (!item.unlocked) {
        card.setAttribute('role', 'img');
      }
      if (item.unlocked) { card.addEventListener('click', () => this.openCgStoryViewer(item)); }
      grid.appendChild(card);
    });
  }

  configureCgSequenceNavigation(item) {
    const navigation = document.getElementById('cg-sequence-nav');
    const previousButton = document.getElementById('btn-cg-sequence-prev');
    const nextButton = document.getElementById('btn-cg-sequence-next');
    const status = document.getElementById('cg-sequence-status');
    if (!navigation || !previousButton || !nextButton || !status) return;

    const currentScene = item?.adultSceneId
      ? (ADULT_SCENES?.bonusScenes || []).find(scene => scene.id === item.adultSceneId)
      : null;
    const sequence = currentScene?.sequenceId
      ? (ADULT_SCENES?.bonusScenes || [])
        .filter(scene => (
          scene.sequenceId === currentScene.sequenceId
          && this.isAdultBonusSceneUnlocked(scene)
        ))
        .sort((left, right) => left.sequenceIndex - right.sequenceIndex)
      : [];

    if (!currentScene || sequence.length < 2) {
      navigation.hidden = true;
      previousButton.onclick = null;
      nextButton.onclick = null;
      previousButton.setAttribute('aria-label', 'Aucune CG précédente');
      nextButton.setAttribute('aria-label', 'Aucune CG suivante');
      status.textContent = '';
      return;
    }

    const currentIndex = sequence.findIndex(scene => scene.id === currentScene.id);
    navigation.hidden = false;
    status.textContent = `CG ${currentIndex + 1} sur ${sequence.length} · ${currentScene.sequenceStageLabel}`;
    previousButton.disabled = currentIndex <= 0;
    nextButton.disabled = currentIndex < 0 || currentIndex >= sequence.length - 1;
    previousButton.setAttribute(
      'aria-label',
      currentIndex > 0
        ? `Afficher la CG ${currentIndex} sur ${sequence.length} · ${sequence[currentIndex - 1].sequenceStageLabel}`
        : 'Aucune CG précédente'
    );
    nextButton.setAttribute(
      'aria-label',
      currentIndex >= 0 && currentIndex < sequence.length - 1
        ? `Afficher la CG ${currentIndex + 2} sur ${sequence.length} · ${sequence[currentIndex + 1].sequenceStageLabel}`
        : 'Aucune CG suivante'
    );
    previousButton.onclick = currentIndex > 0
      ? () => this.openAdultSceneViewer(sequence[currentIndex - 1])
      : null;
    nextButton.onclick = currentIndex >= 0 && currentIndex < sequence.length - 1
      ? () => this.openAdultSceneViewer(sequence[currentIndex + 1])
      : null;
  }

  openCgStoryViewer(item) {
    const modal = document.getElementById('cg-viewer-modal'); if (!modal) return;
    modal.dataset.poseAura = (item?.category && ['erotique', 'eros_time', 'afterglow', 'boudoir', 'romance', 'private_interlude'].includes(item.category))
      ? 'intimate'
      : 'default';

    const imgSrc = (HERO_CLASSES[item.id] && HERO_CLASSES[item.id].activeSkin === 'alt' && item.altImg) ? item.altImg : item.img;
    document.getElementById('cg-viewer-img').src = imgSrc;
    document.getElementById('cg-viewer-img').alt = item.alt
      || `Archive illustrée de ${item.name}, adulte de ${item.ageLabel || `${item.age} ans`}`;
    document.getElementById('cg-story-title-txt').textContent = item.name;
    document.getElementById('cg-story-sub-txt').textContent = item.subtitle;
    document.getElementById('cg-story-quote-txt').textContent = item.quote || '';
    document.getElementById('cg-story-desc-txt').textContent = item.story || '';

    const statsGrid = document.getElementById('cg-stats-grid-container');
    if (statsGrid) {
      statsGrid.innerHTML = '';
      if (item.stats) {
        Object.entries(item.stats).forEach(([k, v]) => {
          const div = document.createElement('div');
          div.className = 'cg-stat-item';
          div.innerHTML = `${k}: <strong>${v}</strong>`;
          statsGrid.appendChild(div);
        });
      }
    }
    this.configureCgSequenceNavigation(item);
    this.openModal(modal);
  }

  triggerGameOver() {
    if (this.isGameOver) return;
    if (this.dailyChallenge && this.runMode === 'daily') {
      const challenge = this.dailyChallenge;
      const suspendedCampaignState = this.campaignStateBeforeDaily;
      const dailySummary = {
        wave: this.wave,
        kills: this.mutantsKilled,
        coins: this.coins,
        score: this.score,
        time: this.formatRunTime()
      };
      this.closeAllGameplayModals();
      this.recordRunHistory({
        victory: false,
        mode: 'daily',
        id: `${challenge.id}-defeat-${Date.now()}`,
        deferSave: true
      });
      if (suspendedCampaignState) this.restoreGameplayState(suspendedCampaignState);
      this.campaignStateBeforeDaily = null;
      this.lastDailyChallenge = challenge;
      this.dailyRetryAvailable = true;
      const setGameOverText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
      };
      setGameOverText('go-wave-txt', dailySummary.wave);
      setGameOverText('go-kills-txt', dailySummary.kills);
      setGameOverText('go-coins-txt', dailySummary.coins);
      setGameOverText('go-score-txt', dailySummary.score);
      setGameOverText('go-time-txt', dailySummary.time);
      setGameOverText('go-meta-txt', '0 ◆');
      setGameOverText('go-record-txt', `Défi quotidien · records campagne inchangés (${this.bestScore} / vague ${this.bestWave})`);
      this.applyGameOverTease();
      this.saveProgress();
      this.openModal('game-over-modal');
      this.announce(`Défi quotidien échoué à la vague ${dailySummary.wave}. Campagne suspendue restaurée.`);
      return;
    }
    if (this.runMode === 'hunt' && this.campaignStateBeforeBossHunt) {
      const huntedBoss = this.getBossDefinition(this.activeBossHuntId);
      const returnState = this.campaignStateBeforeBossHunt;
      this.closeAllGameplayModals();
      this.restoreGameplayState(returnState);
      this.showFeedback(`Chasse interrompue contre ${huntedBoss?.name || 'le Trône'} · campagne restaurée`, '#ef4444');
      this.saveProgress();
      this.openAntagonistCodex();
      this.announce('Chasse échouée. La campagne suspendue et son point de contrôle ont été restaurés sans perte.');
      return;
    }
    if (this.isTowerMode && this.campaignStateBeforeTower) {
      const failedFloor = this.wave;
      const returnState = this.campaignStateBeforeTower;
      const towerMutatorsBeforeAttempt = Array.isArray(this.towerMutatorsBeforeAttempt)
        ? this.towerMutatorsBeforeAttempt.slice()
        : this.towerMutators.slice(0, -1);
      this.closeAllGameplayModals();
      this.restoreGameplayState(returnState);
      this.towerMutators = towerMutatorsBeforeAttempt;
      this.towerMutatorsBeforeAttempt = null;
      this.showFeedback(`Étage ${failedFloor} échoué · campagne restaurée sans perte`, '#ef4444');
      this.saveProgress();
      this.openTowerInfinitumModal();
      this.announce(`Étage ${failedFloor} échoué. Retour à la campagne suspendue.`);
      return;
    }
    this.isGameOver = true;
    this.heroAnimationState = 'defeat';
    this.heroAnimationTimer = 3.0;
    audio.playDefeatStinger?.();
    this.pendingCinematics = [];
    this.activeCinematic = null;
    this.closeAllGameplayModals();
    this.bestScore = Math.max(this.bestScore, this.score);
    this.bestWave = Math.max(this.bestWave, this.wave);
    this.clearRunCheckpoint();
    document.getElementById('go-wave-txt').textContent = this.wave;
    document.getElementById('go-kills-txt').textContent = this.mutantsKilled;
    document.getElementById('go-coins-txt').textContent = this.coins;
    document.getElementById('go-score-txt').textContent = this.score;
    document.getElementById('go-time-txt').textContent = this.formatRunTime();
    document.getElementById('go-meta-txt').textContent = `${this.runMetaCoinsEarned} ◆`;
    document.getElementById('go-record-txt').textContent = `Records · score ${this.bestScore} · vague ${this.bestWave}`;
    this.applyGameOverTease();
    this.recordRunHistory({ victory: false });
    this.saveProgress();
    this.openModal('game-over-modal');
    this.announce(`La Citadelle est tombée à la vague ${this.wave}. Score ${this.score}.`);
  }

  // --- Rendering Canvas Engine --- //

  isSpriteReady(image) {
    return Boolean(image && image.complete && (image.naturalWidth || image.width));
  }

  drawAtlasFrame(image, spriteData, frame, x, y, size, options = {}) {
    let activeImage = image;
    let columns = Math.max(1, Math.round(Number(spriteData?.columns) || SPRITE_ATLAS_COLUMNS));
    let rows = Math.max(1, Math.round(Number(spriteData?.rows) || SPRITE_ATLAS_ROWS));
    let activeFrame = Number.isFinite(options.smoothFrame) ? options.smoothFrame : (Number(frame) || 0);

    const smoothOverride = spriteData?.src ? SMOOTH_ATLAS_OVERRIDES[spriteData.src] : null;
    const smoothImage = smoothOverride ? this.smoothAtlasImages?.[spriteData.src] : null;
    if (smoothOverride && options.allowSmooth !== false && this.isSpriteReady(smoothImage)) {
      activeImage = smoothImage;
      activeFrame = activeFrame * (smoothOverride.columns / columns);
      columns = smoothOverride.columns;
      rows = smoothOverride.rows;
    }

    if (!this.isSpriteReady(activeImage)) return false;
    activeImage = this.getSpriteLod?.(activeImage, (activeImage.naturalWidth || activeImage.width) / columns, size) || activeImage;
    const sourceWidth = activeImage.naturalWidth || activeImage.width;
    const sourceHeight = activeImage.naturalHeight || activeImage.height;
    const frameWidth = sourceWidth / columns;
    const frameHeight = sourceHeight / rows;
    const requestedRow = Number.isFinite(options.row) ? options.row : (spriteData.row || 0);
    const row = Math.max(0, Math.min(rows - 1, requestedRow));

    const wrappedFrame = ((activeFrame % columns) + columns) % columns;
    const colA = Math.max(0, Math.min(columns - 1, Math.floor(wrappedFrame)));
    const frac = wrappedFrame - colA;
    const colB = (colA + 1) % columns;
    const shouldCrossFade = !this.prefersReducedMotion && frac > 0.03 && frac < 0.97;
    const baseAlpha = Number.isFinite(options.alpha) ? options.alpha : 1;

    this.ctx.save();
    this.ctx.translate(x, y);
    if (Number.isFinite(options.rotation)) this.ctx.rotate(options.rotation);
    if (options.flipX) this.ctx.scale(-1, 1);
    if (options.shadowColor) {
      this.ctx.shadowColor = options.shadowColor;
      this.ctx.shadowBlur = options.shadowBlur || 0;
    }

    if (shouldCrossFade) {
      const smoothFrac = frac * frac * (3 - (2 * frac));
      this.ctx.globalAlpha = baseAlpha * (1 - smoothFrac);
      this.ctx.drawImage(
        activeImage,
        colA * frameWidth,
        row * frameHeight,
        frameWidth,
        frameHeight,
        -size / 2,
        -size / 2,
        size,
        size
      );
      this.ctx.globalAlpha = baseAlpha * smoothFrac;
      this.ctx.drawImage(
        activeImage,
        colB * frameWidth,
        row * frameHeight,
        frameWidth,
        frameHeight,
        -size / 2,
        -size / 2,
        size,
        size
      );
    } else {
      if (Number.isFinite(options.alpha)) this.ctx.globalAlpha = options.alpha;
      this.ctx.drawImage(
        activeImage,
        colA * frameWidth,
        row * frameHeight,
        frameWidth,
        frameHeight,
        -size / 2,
        -size / 2,
        size,
        size
      );
    }
    this.ctx.restore();
    return true;
  }

  getTowerAnimationFrame(tower, spriteData) {
    if (tower.animationTimer > 0) {
      const progress = 1 - (tower.animationTimer / 0.34);
      if (progress < 0.28) return 1;
      if (progress < 0.68) return 2;
      return 3;
    }
    if (spriteData.ambient) {
      return Math.floor((this.animationClock * 3) + (tower.animationPhase || 0)) % SPRITE_ATLAS_COLUMNS;
    }
    return 0;
  }

  getSmoothTowerFrame(tower, spriteData) {
    if (tower.animationTimer > 0) {
      const progress = Math.max(0, Math.min(1, 1 - (tower.animationTimer / 0.34)));
      return 1 + (progress * 3);
    }
    if (spriteData?.ambient) {
      return ((this.animationClock * 3.2) + (tower.animationPhase || 0)) % SPRITE_ATLAS_COLUMNS;
    }
    return ((this.animationClock * 0.65) + (tower.animationPhase || 0)) % 0.6;
  }

  getEnemyAnimationFrame(enemy, spriteData) {
    if (spriteData.layout === 'state_rows') {
      return Math.floor(
        (this.animationClock * (spriteData.fps || 6)) + (enemy.animationPhase || 0)
      ) % SPRITE_ATLAS_COLUMNS;
    }
    if (enemy.hitAnimationTimer > 0) return 3;
    if (enemy.attackAnimationTimer > 0) return 2;
    return Math.floor((this.animationClock * (spriteData.fps || 6)) + (enemy.animationPhase || 0)) % 2;
  }

  getSmoothEnemyFrame(enemy, spriteData) {
    if (spriteData.layout === 'state_rows') {
      return ((this.animationClock * (spriteData.fps || 7)) + (enemy.animationPhase || 0)) % SPRITE_ATLAS_COLUMNS;
    }
    if (enemy.hitAnimationTimer > 0) return 3;
    if (enemy.attackAnimationTimer > 0) return 2 + Math.max(0, 1 - (enemy.attackAnimationTimer / 0.3));
    return ((this.animationClock * (spriteData.fps || 6)) + (enemy.animationPhase || 0)) % 2;
  }

  getHeroAnimationFrame() {
    if (this.heroAnimationState === 'ability') return 3;
    if (this.heroAnimationState === 'attack') return 2;
    return Math.floor(this.animationClock * 1.4) % 7 === 6 ? 1 : 0;
  }

  getSmoothHeroFrame() {
    if (this.heroAnimationState === 'ability') return 3;
    if (this.heroAnimationState === 'attack') return 2;
    const cycle = (this.animationClock * 1.4) % 7;
    if (cycle > 5.5) return Math.min(1, (cycle - 5.5) * 2);
    return 0;
  }

  drawInfernalFloor(w, h, x = 0, y = 0) {
    this.ctx.fillStyle = '#070b14';
    this.ctx.fillRect(x, y, w, h);
    if (!this.isSpriteReady(this.floorImage)) return;

    if (!this.floorPattern && typeof this.ctx.createPattern === 'function') {
      this.floorPattern = this.ctx.createPattern(this.floorImage, 'repeat');
    }
    this.ctx.save();
    this.ctx.globalAlpha = 0.9;
    if (this.floorPattern) {
      this.ctx.fillStyle = this.floorPattern;
      this.ctx.fillRect(x, y, w, h);
    } else {
      this.ctx.drawImage(this.floorImage, x, y, w, h);
    }
    this.ctx.restore();

    // Maintain contrast for bullets, hazard telegraphs and small enemies.
    this.ctx.fillStyle = 'rgba(3, 7, 16, 0.38)';
    this.ctx.fillRect(x, y, w, h);
  }

  drawBattlefieldFloor(w, h, view) {
    if (!view) {
      this.drawInfernalFloor(w, h);
      return;
    }
    const viewWidth = view.right - view.left;
    const viewHeight = view.bottom - view.top;
    this.ctx.fillStyle = '#030710';
    this.ctx.fillRect(view.left, view.top, viewWidth, viewHeight);

    // Continuous outer-arena ("hors arène") coastline horizon across the entire viewport
    if (this.isSpriteReady(this.coastlineImage)) {
      const sourceWidth = this.coastlineImage.naturalWidth || this.coastlineImage.width;
      const sourceHeight = this.coastlineImage.naturalHeight || this.coastlineImage.height;
      const coverScale = Math.max(viewWidth / sourceWidth, viewHeight / sourceHeight);
      const cropWidth = viewWidth / coverScale;
      const cropHeight = viewHeight / coverScale;
      const sourceX = (sourceWidth - cropWidth) / 2;
      const sourceY = (sourceHeight - cropHeight) / 2;
      this.ctx.save();
      this.ctx.globalAlpha = 0.54;
      this.ctx.drawImage(
        this.coastlineImage,
        sourceX,
        sourceY,
        cropWidth,
        cropHeight,
        view.left,
        view.top,
        viewWidth,
        viewHeight
      );
      this.ctx.fillStyle = 'rgba(2, 6, 16, 0.52)';
      this.ctx.fillRect(view.left, view.top, viewWidth, viewHeight);
      this.ctx.restore();
    }

    const bounds = this.worldLayout?.approachBounds;
    const approachLeft = Number.isFinite(bounds?.minX) ? bounds.minX : -BATTLEFIELD_APPROACH_MARGIN;
    const approachTop = Number.isFinite(bounds?.minY) ? bounds.minY : -BATTLEFIELD_APPROACH_MARGIN;
    const approachRight = Number.isFinite(bounds?.maxX) ? bounds.maxX : w + BATTLEFIELD_APPROACH_MARGIN;
    const approachBottom = Number.isFinite(bounds?.maxY) ? bounds.maxY : h + BATTLEFIELD_APPROACH_MARGIN;
    const approachWidth = approachRight - approachLeft;
    const approachHeight = approachBottom - approachTop;

    if (this.isSpriteReady(this.approachTerrainImage)) {
      // Anchor the OpenAI-authored tactical plate to logical world bounds.
      // Its four roads therefore stay aligned on every device and resize.
      const plate = this.featherGroundPlate(this.approachTerrainImage);
      this.ctx.drawImage(
        plate,
        0,
        0,
        plate.naturalWidth || plate.width,
        plate.naturalHeight || plate.height,
        approachLeft,
        approachTop,
        approachWidth,
        approachHeight
      );
      this.groundPlate = {
        image: this.approachTerrainImage,
        rect: [approachLeft, approachTop, approachWidth, approachHeight]
      };
    }

    // Keep the authored layout visible inside the build rectangle. The former
    // opaque tile pass hid the Western Wall city and the asymmetric roads.
    // A restrained blend still differentiates the playable area without
    // replacing the generated tactical plate.
    if (this.isSpriteReady(this.approachTerrainImage)) {
      if (!this.floorPattern && this.isSpriteReady(this.floorImage) && typeof this.ctx.createPattern === 'function') {
        this.floorPattern = this.ctx.createPattern(this.floorImage, 'repeat');
      }
      this.ctx.save();
      this.ctx.globalAlpha = 0.16;
      if (this.floorPattern) {
        this.ctx.fillStyle = this.floorPattern;
        this.ctx.fillRect(0, 0, w, h);
      }
      this.ctx.fillStyle = '#020711';
      this.ctx.globalAlpha = 0.2;
      this.ctx.fillRect(0, 0, w, h);
      this.ctx.restore();
    } else {
      this.drawInfernalFloor(w, h);
    }
    this.ctx.save();
    // Segmented Armored Haven Perimeter Rampart
    this.ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    this.ctx.lineWidth = 10;
    this.ctx.strokeRect(0, 0, w, h);

    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.48)';
    this.ctx.lineWidth = 2.6;
    this.ctx.shadowColor = '#00f0ff';
    this.ctx.shadowBlur = 12;
    this.ctx.strokeRect(0, 0, w, h);

    // Tactical distance ticks along perimeter wall
    this.ctx.shadowBlur = 0;
    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.25)';
    this.ctx.lineWidth = 1.5;
    for (let tx = 120; tx < w; tx += 120) {
      this.ctx.beginPath();
      this.ctx.moveTo(tx, -6);
      this.ctx.lineTo(tx, 6);
      this.ctx.moveTo(tx, h - 6);
      this.ctx.lineTo(tx, h + 6);
      this.ctx.stroke();
    }
    for (let ty = 120; ty < h; ty += 120) {
      this.ctx.beginPath();
      this.ctx.moveTo(-6, ty);
      this.ctx.lineTo(6, ty);
      this.ctx.moveTo(w - 6, ty);
      this.ctx.lineTo(w + 6, ty);
      this.ctx.stroke();
    }

    // 4 Corner Perimeter Tactical Bastion Pads & Beacons
    const beaconPulse = this.prefersReducedMotion ? 0.65 : (0.45 + 0.45 * Math.sin(this.animationClock * 3.2));
    [[0, 0, 14, 14], [w, 0, w - 14, 14], [0, h, 14, h - 14], [w, h, w - 14, h - 14]].forEach(([cx, cy, bx, by]) => {
      this.ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.ctx.fillRect(cx - 12, cy - 12, 24, 24);
      this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.65)';
      this.ctx.lineWidth = 1.6;
      this.ctx.strokeRect(cx - 12, cy - 12, 24, 24);

      this.ctx.beginPath();
      this.ctx.arc(bx, by, 5, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(0, 240, 255, ${beaconPulse})`;
      this.ctx.fill();
      this.ctx.beginPath();
      this.ctx.arc(bx, by, 10, 0, Math.PI * 2);
      this.ctx.strokeStyle = `rgba(0, 240, 255, ${beaconPulse * 0.5})`;
      this.ctx.lineWidth = 1.5;
      this.ctx.stroke();
    });

    // Ambient drifting city embers / atmospheric motes
    if (!this.prefersReducedMotion) {
      const layoutId = this.selectedLayoutId || 'convergence';
      const moteColor = layoutId === 'twin_rift'
        ? 'rgba(255, 72, 110, 0.34)'
        : (layoutId === 'southern_watch' ? 'rgba(186, 230, 253, 0.32)' : 'rgba(0, 240, 255, 0.28)');
      this.ctx.fillStyle = moteColor;
      for (let i = 0; i < 18; i++) {
        const mx = ((i * 197 + this.animationClock * (14 + (i % 4) * 6)) % (w + 320)) - 160;
        const my = ((i * 131 + Math.sin(this.animationClock * 0.8 + i) * 28) % (h + 240)) - 120;
        this.ctx.beginPath();
        this.ctx.arc(mx, my, 1.5 + (i % 3) * 0.6, 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
    this.ctx.restore();

    // Approach Lane Continuity Lines connecting outer gates into Haven's perimeter
    if (Array.isArray(this.spawnRoutes) && this.spawnRoutes.length > 0) {
      this.ctx.save();
      this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.12)';
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([14, 18]);
      this.spawnRoutes.forEach(route => {
        if (!Array.isArray(route.polyline) || route.polyline.length < 2) return;
        this.ctx.beginPath();
        this.ctx.moveTo(route.polyline[0].x, route.polyline[0].y);
        for (let idx = 1; idx < route.polyline.length; idx++) {
          this.ctx.lineTo(route.polyline[idx].x, route.polyline[idx].y);
        }
        this.ctx.stroke();
      });
      this.ctx.setLineDash([]);
      this.ctx.restore();
    }

    // Outer-Arena ("Hors Arène") Skyline Bastions & Infernal Monoliths
    const outerData = COMPANION_FX_SPRITE_DATA.outer_structures;
    const outerImg = this.companionFxImages?.outer_structures;
    if (this.isSpriteReady(outerImg)) {
      const layoutId = this.selectedLayoutId || 'convergence';
      const outerSpots = layoutId === 'western_wall'
        ? [
          { x: -240, y: 120, col: 0, row: 0 },
          { x: -240, y: 680, col: 2, row: 0 },
          { x: w + 250, y: 140, col: 1, row: 1 },
          { x: w + 250, y: 660, col: 3, row: 1 },
          { x: w * 0.5, y: -230, col: 0, row: 1 },
          { x: w * 0.5, y: h + 230, col: 2, row: 1 }
        ]
        : layoutId === 'southern_watch'
          ? [
            { x: 180, y: -240, col: 1, row: 0 },
            { x: w - 180, y: -240, col: 3, row: 0 },
            { x: -230, y: h * 0.5, col: 0, row: 0 },
            { x: w + 230, y: h * 0.5, col: 2, row: 0 },
            { x: 200, y: h + 250, col: 0, row: 1 },
            { x: w - 200, y: h + 250, col: 2, row: 1 }
          ]
          : [
            { x: -230, y: -210, col: 0, row: 0 },
            { x: w + 230, y: -210, col: 1, row: 1 },
            { x: -230, y: h + 210, col: 2, row: 0 },
            { x: w + 230, y: h + 210, col: 3, row: 1 },
            { x: -250, y: h * 0.5, col: 3, row: 0 },
            { x: w + 250, y: h * 0.5, col: 2, row: 1 }
          ];
      const outerSize = this.getReadableWorldSize(outerData.size, 84);
      outerSpots.forEach(spot => {
        this.drawAtlasFrame(outerImg, outerData, spot.col, spot.x, spot.y, outerSize, {
          row: spot.row,
          allowSmooth: false,
          alpha: 0.84,
          shadowColor: spot.row === 1 ? '#ff2a5f' : '#00f0ff',
          shadowBlur: 14
        });
      });
    }

    // Animated Perimeter & Plaza Architectural Props (Braziers, Radars, Shield Obelisks, Searchlights)
    const animPropsData = COMPANION_FX_SPRITE_DATA.env_props_anim;
    const animPropsImg = this.companionFxImages?.env_props_anim;
    if (this.isSpriteReady(animPropsImg)) {
      const citX = this.citadel?.x || (w * 0.5);
      const citY = this.citadel?.y || (h * 0.5);
      const plazaOffset = ((this.citadel?.radius || CITADEL_AUTHORED_RADIUS) + 68) * Math.SQRT1_2;
      const propSpots = [
        { x: -38, y: -38, row: 1 },
        { x: w + 38, y: -38, row: 1 },
        { x: -38, y: h + 38, row: 1 },
        { x: w + 38, y: h + 38, row: 1 },
        { x: w * 0.25, y: -42, row: 0 },
        { x: w * 0.75, y: -42, row: 3 },
        { x: w * 0.25, y: h + 42, row: 3 },
        { x: w * 0.75, y: h + 42, row: 0 },
        { x: -42, y: h * 0.25, row: 3 },
        { x: -42, y: h * 0.75, row: 0 },
        { x: w + 42, y: h * 0.25, row: 0 },
        { x: w + 42, y: h * 0.75, row: 3 },
        { x: citX - plazaOffset, y: citY - plazaOffset, row: 2 },
        { x: citX + plazaOffset, y: citY + plazaOffset, row: 2 }
      ];
      const propSize = this.getUnitVisualSize(animPropsData.size, 36);
      propSpots.forEach((spot, idx) => {
        const frame = this.prefersReducedMotion
          ? 0
          : Math.floor((this.animationClock * animPropsData.fps) + idx) % animPropsData.columns;
        this.drawAtlasFrame(animPropsImg, animPropsData, frame, spot.x, spot.y, propSize, {
          row: spot.row,
          allowSmooth: false,
          shadowColor: spot.row === 0 ? '#ff552a' : (spot.row === 2 ? '#38bdf8' : '#00f0ff'),
          shadowBlur: 12
        });
      });
    } else {
      const propsData = COMPANION_FX_SPRITE_DATA.env_props;
      const propsImg = this.companionFxImages?.env_props;
      if (this.isSpriteReady(propsImg)) {
        const propSpots = [
          { x: -38, y: -38, col: 0 },
          { x: w + 38, y: -38, col: 2 },
          { x: -38, y: h + 38, col: 2 },
          { x: w + 38, y: h + 38, col: 0 },
          { x: w * 0.25, y: -42, col: 1 },
          { x: w * 0.75, y: h + 42, col: 1 },
          { x: -42, y: h * 0.75, col: 3 },
          { x: w + 42, y: h * 0.25, col: 3 }
        ];
        const propSize = this.getUnitVisualSize(propsData.size, 34);
        propSpots.forEach(spot => {
          this.drawAtlasFrame(propsImg, propsData, spot.col, spot.x, spot.y, propSize, {
            allowSmooth: false,
            shadowColor: spot.col === 1 ? '#ff552a' : '#00f0ff',
            shadowBlur: 10
          });
        });
      }
    }

    if (!this.prefersReducedMotion) {
      this.ctx.save();
      const layoutId = this.selectedLayoutId || 'convergence';
      if (layoutId === 'western_wall') {
        const sweepAngle = Math.sin(this.animationClock * 0.45) * 0.42;
        const coneHalf = 0.18;
        const beamLength = w * 1.15;
        const originX = 0;
        const originY = h * 0.5;
        this.ctx.fillStyle = 'rgba(0, 240, 255, 0.045)';
        this.ctx.beginPath();
        this.ctx.moveTo(originX, originY);
        this.ctx.lineTo(
          originX + Math.cos(sweepAngle - coneHalf) * beamLength,
          originY + Math.sin(sweepAngle - coneHalf) * beamLength
        );
        this.ctx.lineTo(
          originX + Math.cos(sweepAngle + coneHalf) * beamLength,
          originY + Math.sin(sweepAngle + coneHalf) * beamLength
        );
        this.ctx.closePath();
        this.ctx.fill();
      } else if (layoutId === 'southern_watch') {
        const radarAngle = (Math.PI * 0.5) + Math.sin(this.animationClock * 0.55) * 0.85;
        const radarRadius = Math.max(w, h) * 0.9;
        const originX = w * 0.5;
        const originY = 0;
        this.ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
        this.ctx.beginPath();
        this.ctx.moveTo(originX, originY);
        this.ctx.arc(originX, originY, radarRadius, radarAngle - 0.24, radarAngle + 0.24);
        this.ctx.closePath();
        this.ctx.fill();
      } else if (layoutId === 'twin_rift') {
        const riftPulse = 0.5 + 0.5 * Math.sin(this.animationClock * 2.4);
        this.ctx.strokeStyle = 'rgba(255, 42, 95, 0.14)';
        this.ctx.lineWidth = 2 + riftPulse * 1.6;
        [h * 0.3, h * 0.7].forEach(ry => {
          this.ctx.beginPath();
          this.ctx.moveTo(0, ry);
          this.ctx.lineTo(w, ry);
          this.ctx.stroke();
        });
      } else {
        const nexusPulse = 0.5 + 0.5 * Math.sin(this.animationClock * 2.1);
        const cx = w * 0.5;
        const cy = h * 0.5;
        this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.06)';
        this.ctx.lineWidth = 1.5 + nexusPulse * 1.2;
        this.ctx.beginPath();
        this.ctx.moveTo(cx, 0);
        this.ctx.lineTo(cx, h);
        this.ctx.moveTo(0, cy);
        this.ctx.lineTo(w, cy);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 70 + nexusPulse * 35, 0, Math.PI * 2);
        this.ctx.stroke();
      }
      this.ctx.restore();
    }
  }

  drawSpawnGates(w, h) {
    if (!this.isSpriteReady(this.spawnGateAtlasImage)) return;
    const warningRouteIndex = this.waveActive && this.enemiesSpawnedThisWave < this.waveSpawnTarget
      ? (this.waveSpawnQueue[0]?.routeIndex ?? this.nextSpawnGateIndex)
      : -1;
    const rotations = {
      north: 0,
      east: Math.PI / 2,
      south: Math.PI,
      west: -Math.PI / 2
    };
    const gateSize = this.getReadableWorldSize(SPAWN_GATE_WORLD_SIZE, 38);

    this.spawnRoutes.forEach((route, routeIndex) => {
      const side = route.side;
      const row = Math.max(0, SPAWN_GATE_SECTORS.indexOf(side));
      const pulse = this.spawnGatePulses[side] || 0;
      const frame = pulse > 0.5 ? 2 : (pulse > 0 ? 3 : (routeIndex === warningRouteIndex ? 1 : 0));
      const position = route.polyline[0] || route.spawn || this.getSpawnGatePosition(side, w, h);
      if (!this.prefersReducedMotion && (routeIndex === warningRouteIndex || pulse > 0)) {
        const ringRadius = gateSize * 0.58;
        const rot = this.animationClock * (pulse > 0 ? 3.2 : 1.6);
        this.ctx.save();
        this.ctx.translate(position.x, position.y);
        this.ctx.rotate(rot);
        this.ctx.strokeStyle = pulse > 0 ? 'rgba(255, 42, 175, 0.72)' : 'rgba(0, 240, 255, 0.55)';
        this.ctx.lineWidth = pulse > 0 ? 2.6 : 1.8;
        this.ctx.setLineDash([8, 6]);
        this.ctx.beginPath();
        this.ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.restore();
      }
      if ((this.gameplayPhase === 'preparation' || routeIndex === warningRouteIndex || pulse > 0) && route.polyline.length >= 2) {
        const nextPt = route.polyline[1];
        const dir = Math.atan2(nextPt.y - position.y, nextPt.x - position.x);
        const chevOffset = this.prefersReducedMotion ? 58 : (48 + ((this.animationClock * 55) % 44));
        const cx = position.x + Math.cos(dir) * chevOffset;
        const cy = position.y + Math.sin(dir) * chevOffset;
        this.ctx.save();
        this.ctx.translate(cx, cy);
        this.ctx.rotate(dir);
        this.ctx.strokeStyle = pulse > 0 ? 'rgba(255, 42, 95, 0.72)' : 'rgba(0, 240, 255, 0.45)';
        this.ctx.lineWidth = 2.2;
        this.ctx.beginPath();
        this.ctx.moveTo(-7, -7);
        this.ctx.lineTo(3, 0);
        this.ctx.lineTo(-7, 7);
        this.ctx.stroke();
        this.ctx.restore();
      }
      this.drawAtlasFrame(
        this.spawnGateAtlasImage,
        { row },
        frame,
        position.x,
        position.y,
        gateSize,
        {
          rotation: rotations[side],
          shadowColor: frame === 2 ? '#ff2aaf' : '#00f0ff',
          shadowBlur: frame === 2 ? 22 : 8
        }
      );
    });
  }

  isTowerMirrored(tower) {
    const aims = TOWER_SPRITE_DATA[tower?.id]?.aims;
    return Boolean(aims) && Math.cos(tower.facingAngle || 0) * aims < -0.02;
  }

  drawTower(tower, options = {}) {
    const spriteData = TOWER_SPRITE_DATA[tower.id];
    const sprite = this.towerSpriteImages[tower.id];
    const frame = spriteData ? this.getTowerAnimationFrame(tower, spriteData) : 0;
    const facingAngle = tower.facingAngle || 0;
    const visualSize = this.getUnitVisualSize(spriteData?.size || tower.radius * 2, MIN_TOWER_SCREEN_SIZE);
    const tierRadius = Math.max(tower.radius + 4, visualSize * 0.44);
    const recoilDist = (!this.prefersReducedMotion && tower.animationTimer > 0.16 && spriteData?.aims)
      ? Math.sin(((tower.animationTimer - 0.16) / 0.18) * Math.PI) * 3.5
      : 0;
    const drawX = tower.x - (Math.cos(facingAngle) * recoilDist);
    const drawY = tower.y - (Math.sin(facingAngle) * recoilDist);

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.ellipse(tower.x, tower.y + (visualSize * 0.28), visualSize * 0.34, visualSize * 0.16, 0, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    this.ctx.fill();
    this.ctx.restore();

    if (!options.suppressLevel && ((tower.level || 1) >= 2 || tower.specializationId)) {
      this.ctx.save();
      if (tower.specializationId) {
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tierRadius + 4, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(236, 72, 153, 0.72)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      }
      if ((tower.level || 1) >= 3) {
        const spin = this.prefersReducedMotion ? 0 : (this.animationClock * 1.4);
        if (tower.level >= 4) {
          // Prestige aura: solid gold at level 4, shifting hue at level 5.
          this.ctx.beginPath();
          this.ctx.arc(tower.x, tower.y, tierRadius + 8, 0, Math.PI * 2);
          this.ctx.fillStyle = 'rgba(251, 191, 36, 0.16)';
          this.ctx.fill();
          this.ctx.lineWidth = tower.level >= 5 ? 3 : 2;
          this.ctx.strokeStyle = tower.level >= 5
            ? `hsl(${this.prefersReducedMotion ? 45 : Math.round(this.animationClock * 70) % 360}, 95%, 66%)`
            : 'rgba(253, 224, 71, 0.9)';
          this.ctx.stroke();
        }
        this.ctx.strokeStyle = 'rgba(245, 158, 11, 0.82)';
        this.ctx.lineWidth = 2.2;
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tierRadius, spin, spin + Math.PI * 0.68);
        this.ctx.stroke();
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tierRadius, spin + Math.PI, spin + Math.PI * 1.68);
        this.ctx.stroke();
      } else if ((tower.level || 1) === 2) {
        this.ctx.beginPath();
        this.ctx.arc(tower.x, tower.y, tierRadius, -Math.PI * 0.35, Math.PI * 0.35);
        this.ctx.strokeStyle = 'rgba(16, 185, 129, 0.78)';
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
      }
      this.ctx.restore();
    }

    const drawn = spriteData && this.drawAtlasFrame(
      sprite,
      spriteData,
      frame,
      drawX,
      drawY,
      visualSize,
      {
        flipX: this.isTowerMirrored(tower),
        smoothFrame: this.getSmoothTowerFrame(tower, spriteData),
        shadowColor: tower.level >= 3 ? '#f59e0b' : '#00f0ff',
        shadowBlur: tower.level >= 3 ? 13 : 8
      }
    );

    if (!drawn) {
      this.ctx.beginPath();
      this.ctx.arc(tower.x, tower.y, Math.max(tower.radius, visualSize * 0.32), 0, Math.PI * 2);
      this.ctx.fillStyle = '#1e293b';
      this.ctx.fill();
      this.ctx.strokeStyle = '#00f0ff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.font = `${this.getReadableWorldSize(16, 14)}px sans-serif`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText(tower.icon, tower.x, tower.y);
    }

    if (!options.suppressLevel) {
      this.ctx.font = `bold ${this.getReadableWorldSize(9, 9)}px Rajdhani`;
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillStyle = tower.level >= 4 ? '#fde047' : '#67e8f9';
      this.ctx.fillText(`N${tower.level}`, tower.x + (visualSize * 0.3), tower.y + (visualSize * 0.3));
    }
  }

  drawCitadelCity(x, y, radius, hpRatio) {
    const draw = (key, options) => this.drawAtlasFrame(
      this.companionFxImages?.[key], COMPANION_FX_SPRITE_DATA[key], 0, x, y,
      radius * 2 / 0.94, // the rampart spans 94 % of the plate
      { allowSmooth: false, ...options }
    );
    if (!draw('citadel_city')) return false;
    // Districts fall into ruin progressively between 85 % and 25 % integrity.
    const ruin = Math.max(0, Math.min(1, (0.85 - hpRatio) / 0.6));
    if (ruin > 0) draw('citadel_city_ruined', { alpha: ruin });
    const flicker = this.prefersReducedMotion ? 1
      : 0.94 + (Math.sin(this.animationClock * 7.3) * Math.sin(this.animationClock * 3.1) * 0.06);
    this.ctx.save();
    this.ctx.globalCompositeOperation = 'lighter';
    draw('citadel_city_lights', { alpha: Math.min(1, (this.isOverdriveActive ? 1 : 0.85) * (1 - (ruin * 0.7)) * flicker) });
    this.ctx.restore();
    return true;
  }

  drawHero(x, y, options = {}) {
    const heroId = options.heroId || this.selectedHero.id;
    const spriteData = HERO_SPRITE_DATA[heroId];
    const sprite = this.heroSpriteImages[heroId];
    if (!spriteData) return false;
    const usesStateRows = spriteData.layout === 'state_rows';
    const stateRow = ['ability', 'ultimate'].includes(this.heroAnimationState)
      ? 3
      : (this.heroAnimationState === 'attack' ? 2 : 0);
    const frame = Number.isFinite(options.frame)
      ? options.frame
      : (usesStateRows
        ? Math.floor(this.animationClock * (spriteData.fps || 7)) % SPRITE_ATLAS_COLUMNS
        : this.getHeroAnimationFrame());
    const facingAngle = Number.isFinite(options.facingAngle) ? options.facingAngle : this.heroFacingAngle;
    const breathBob = this.prefersReducedMotion ? 0 : (Math.sin(this.animationClock * 3.1) * 2.4);
    const heroSize = this.getUnitVisualSize(options.size || spriteData.size, MIN_HERO_SCREEN_SIZE);
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + (heroSize * 0.32), heroSize * 0.28, heroSize * 0.12, 0, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    this.ctx.fill();
    this.ctx.restore();
    const statePoseRowMap = { intro: 0, ability: 1, ultimate: 1, victory: 3, outro: 3, defeat: 4 };
    const activePoseRow = !options.heroId && statePoseRowMap[this.heroAnimationState];
    const poseData = COMPANION_FX_SPRITE_DATA.state_poses;
    const poseImg = this.companionFxImages?.state_poses;
    if (Number.isInteger(activePoseRow) && this.isSpriteReady(poseImg)) {
      const poseFrame = Math.floor(this.animationClock * poseData.fps) % poseData.columns;
      this.drawAtlasFrame(poseImg, poseData, poseFrame, x, y, heroSize * 1.45, {
        row: activePoseRow,
        allowSmooth: false,
        alpha: 0.85,
        shadowColor: activePoseRow === 4 ? '#ef4444' : (activePoseRow === 0 ? '#00f0ff' : '#f59e0b'),
        shadowBlur: 18
      });
    }
    const poseYOffset = !options.heroId && !this.prefersReducedMotion
      ? (this.heroAnimationState === 'victory' || this.heroAnimationState === 'outro' ? -4 : (this.heroAnimationState === 'defeat' ? 5 : 0))
      : 0;
    return this.drawAtlasFrame(
      sprite,
      spriteData,
      frame,
      x,
      y + breathBob + poseYOffset,
      heroSize,
      {
        row: usesStateRows ? stateRow : undefined,
        smoothFrame: Number.isFinite(options.frame)
          ? options.frame
          : (usesStateRows
            ? ((this.animationClock * (spriteData.fps || 7)) % SPRITE_ATLAS_COLUMNS)
            : this.getSmoothHeroFrame()),
        flipX: Math.cos(facingAngle || 0) < 0,
        alpha: options.alpha,
        shadowColor: options.shadowColor || '#00f0ff',
        shadowBlur: options.shadowBlur || 12
      }
    );
  }

  drawEnemy(enemy) {
    const spriteData = ENEMY_SPRITE_DATA[enemy.type];
    const sprite = this.enemySpriteImages[enemy.type];
    const spriteReady = this.isSpriteReady(sprite);
    const visualSize = this.getReadableWorldSize(
      (spriteData?.size || enemy.radius * 2) * (enemy.isBoss ? 1 : UNIT_VISUAL_SCALE),
      enemy.isBoss ? MIN_BOSS_SCREEN_SIZE : MIN_ENEMY_SCREEN_SIZE
    );
    const visualRadius = spriteReady ? visualSize / 2 : enemy.radius;
    const walkBob = this.prefersReducedMotion ? 0 : (-Math.abs(Math.sin((this.animationClock * 8) + (enemy.animationPhase || 0))) * 2.5);

    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.ellipse(enemy.x, enemy.y + (visualRadius * 0.62), visualRadius * 0.68, visualRadius * 0.28, 0, 0, Math.PI * 2);
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    this.ctx.fill();
    this.ctx.restore();

    if (enemy.isBoss && enemy.poseState) {
      const bossPoseRowMap = { intro: 0, phase_shift: 2, defeat: 4 };
      const bPoseRow = bossPoseRowMap[enemy.poseState];
      const poseData = COMPANION_FX_SPRITE_DATA.state_poses;
      const poseImg = this.companionFxImages?.state_poses;
      if (Number.isInteger(bPoseRow) && this.isSpriteReady(poseImg)) {
        const poseFrame = Math.floor(this.animationClock * poseData.fps) % poseData.columns;
        this.drawAtlasFrame(poseImg, poseData, poseFrame, enemy.x, enemy.y, visualSize * 1.45, {
          row: bPoseRow,
          allowSmooth: false,
          alpha: 0.9,
          shadowColor: enemy.color,
          shadowBlur: 20
        });
      }
    }

    if (spriteReady) {
      // Low-profile creatures follow their target; upright bosses stay billboarded
      // so their readable combat pose never appears to tumble around the canvas.
      const facingAngle = Number.isFinite(enemy.facingAngle) ? enemy.facingAngle : 0;
      const usesStateRows = spriteData.layout === 'state_rows';
      const stateRow = enemy.attackAnimationTimer > 0
        ? (enemy.isBoss && enemy.bossPhase >= 3 ? 3 : 2)
        : 1;
      const drawBody = overrides => this.drawAtlasFrame(
        sprite,
        spriteData,
        this.getEnemyAnimationFrame(enemy, spriteData),
        enemy.x,
        enemy.y + walkBob,
        visualSize,
        {
          row: usesStateRows ? stateRow : undefined,
          smoothFrame: this.getSmoothEnemyFrame(enemy, spriteData),
          rotation: spriteData.rotate ? facingAngle + (spriteData.rotationOffset || 0) : undefined,
          flipX: !spriteData.rotate && Math.cos(facingAngle) < 0,
          alpha: enemy.stealthTimer > 0 ? 0.2 : 1,
          shadowColor: enemy.color,
          shadowBlur: enemy.isBoss ? 30 : 8,
          ...overrides
        }
      );
      drawBody();
      if (enemy.hitFlashTimer > 0 && !(enemy.stealthTimer > 0)) {
        // Light up the silhouette itself: a disc would hide a unit under sustained fire.
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'lighter';
        drawBody({ alpha: Math.min(0.6, enemy.hitFlashTimer * 7), shadowColor: null });
        this.ctx.restore();
      }
    } else {
      // Safe visual fallback while assets load or if an individual file fails.
      this.ctx.save();
      this.ctx.globalAlpha = enemy.stealthTimer > 0 ? 0.2 : 1;
      this.ctx.beginPath();
      this.ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = enemy.color;
      this.ctx.fill();
      this.ctx.restore();
    }

    this.ctx.save();
    if (!spriteReady && enemy.hitFlashTimer > 0) {
      this.ctx.beginPath();
      this.ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, enemy.hitFlashTimer * 6)})`;
      this.ctx.fill();
    }
    if (enemy.stunTimer > 0 || enemy.slowTimer > 0) {
      this.ctx.beginPath();
      this.ctx.arc(enemy.x, enemy.y, Math.max(enemy.radius + 3, visualSize * 0.4), 0, Math.PI * 2);
      this.ctx.strokeStyle = enemy.stunTimer > 0 ? '#fef08a' : '#67e8f9';
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
    }
    if (enemy.shield > 0) {
      const hexRadius = Math.max(enemy.radius + 5, visualRadius * 0.85);
      this.ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (Math.PI / 3) * i - (Math.PI / 6);
        const hx = enemy.x + Math.cos(angle) * hexRadius;
        const hy = enemy.y + Math.sin(angle) * hexRadius;
        if (i === 0) this.ctx.moveTo(hx, hy);
        else this.ctx.lineTo(hx, hy);
      }
      this.ctx.closePath();
      this.ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
    }
    if (enemy.siegeDeployTimer > 0 || enemy.type === 'artillery') {
      const tickInner = Math.max(enemy.radius + 4, visualRadius * 0.72);
      const tickOuter = tickInner + 6;
      this.ctx.strokeStyle = 'rgba(245, 158, 11, 0.78)';
      this.ctx.lineWidth = 1.6;
      this.ctx.beginPath();
      this.ctx.moveTo(enemy.x, enemy.y - tickOuter);
      this.ctx.lineTo(enemy.x, enemy.y - tickInner);
      this.ctx.moveTo(enemy.x + tickInner, enemy.y);
      this.ctx.lineTo(enemy.x + tickOuter, enemy.y);
      this.ctx.moveTo(enemy.x, enemy.y + tickInner);
      this.ctx.lineTo(enemy.x, enemy.y + tickOuter);
      this.ctx.moveTo(enemy.x - tickOuter, enemy.y);
      this.ctx.lineTo(enemy.x - tickInner, enemy.y);
      this.ctx.stroke();
    }

    if (enemy.hp < enemy.maxHp) {
      const healthWidth = this.getReadableWorldSize(
        enemy.isBoss ? Math.min(96, visualSize * 0.68) : Math.max(22, Math.min(44, visualSize * 0.8)),
        enemy.isBoss ? 72 : 22
      );
      const healthHeight = this.getReadableWorldSize(5, 4);
      const healthY = enemy.y - visualRadius - this.getReadableWorldSize(12, 8);
      this.ctx.fillStyle = 'rgba(0,0,0,0.72)';
      this.ctx.fillRect(enemy.x - healthWidth / 2, healthY, healthWidth, healthHeight);
      this.ctx.fillStyle = enemy.color;
      this.ctx.fillRect(enemy.x - healthWidth / 2, healthY, healthWidth * Math.max(0, enemy.hp / enemy.maxHp), healthHeight);
    }

    if (enemy.isBoss) {
      const bossRingRadius = Math.max(enemy.radius + 8, visualRadius * 0.92);
      const bossSpin = this.prefersReducedMotion ? 0 : (this.animationClock * (1.2 + ((enemy.bossPhase || 1) * 0.35)));
      this.ctx.strokeStyle = enemy.color;
      this.ctx.lineWidth = 2.4;
      this.ctx.beginPath();
      this.ctx.arc(enemy.x, enemy.y, bossRingRadius, bossSpin, bossSpin + Math.PI * 0.65);
      this.ctx.stroke();
      this.ctx.beginPath();
      this.ctx.arc(enemy.x, enemy.y, bossRingRadius, bossSpin + Math.PI, bossSpin + Math.PI * 1.65);
      this.ctx.stroke();

      const phaseTag = enemy.bossPhase >= 3 ? ' · PH III' : (enemy.bossPhase === 2 ? ' · PH II' : '');
      this.ctx.font = `bold ${this.getReadableWorldSize(11, 11)}px Rajdhani, sans-serif`;
      this.ctx.textAlign = 'center';
      this.ctx.lineWidth = 3;
      this.ctx.strokeStyle = 'rgba(2, 6, 15, 0.9)';
      this.ctx.strokeText(`${enemy.name}${phaseTag}`, enemy.x, enemy.y - visualRadius - this.getReadableWorldSize(18, 15));
      this.ctx.fillStyle = '#fff';
      this.ctx.fillText(`${enemy.name}${phaseTag}`, enemy.x, enemy.y - visualRadius - this.getReadableWorldSize(18, 15));
    }
    this.ctx.restore();
  }

  getWeatherAbilityRecharge() {
    return this.getActiveTacticalWeather() === 'ion_storm' ? 1.15 : 1;
  }

  getActiveTacticalWeather() {
    const wave = Math.max(1, Number(this.wave) || 1);
    if (wave < 3) return 'clear';
    const cycle = ['clear', 'acid_rain', 'ion_storm', 'infernal_fog'];
    return cycle[wave % cycle.length];
  }

  openDlcHubModal() {
    const modal = document.getElementById('dlc-hub-modal');
    const freeGrid = document.getElementById('dlc-free-grid');
    const paidGrid = document.getElementById('dlc-paid-grid');
    const status = document.getElementById('dlc-hub-status');
    const resetBtn = document.getElementById('btn-dlc-reset-biome');
    if (!modal || !freeGrid || !paidGrid) return;

    const activePaid = (DLC_PACKS.paidDlcs || []).find(d => d.id === this.activeDlcBiomeId);
    if (status) {
      status.textContent = activePaid
        ? `Théâtre visuel actif : ${activePaid.name} (${activePaid.visualDomain}) · Radio ${activePaid.radioLabel}.`
        : 'Théâtre visuel actif : Citadelle Haven (Standard) · 4 Extensions Gratuites & 6 Domaines Visuels disponibles.';
    }
    if (resetBtn) {
      resetBtn.onclick = () => {
        this.activeDlcBiomeId = null;
        this.showFeedback('Théâtre visuel rétabli sur Citadelle Haven (Standard).', '#00f0ff');
        this.openDlcHubModal();
      };
    }

    if (!Array.isArray(this.dlcResearchUnlocked)) this.dlcResearchUnlocked = [];

    freeGrid.innerHTML = '';
    (DLC_PACKS.freeExpansions || []).forEach(ext => {
      const card = document.createElement('article');
      card.className = 'dlc-card';
      const detail = ext.modeType === 'reverse_tower_defense'
        ? `${ext.playableBosses.length} Boss jouables · ${ext.totalSiegeMissions} sièges POV · ${ext.resourceName}`
        : (ext.superiorEnemyFaction
          ? `Épilogue, vagues ${ext.wavesRange[0]}–${ext.wavesRange[1]} · ${ext.duoCombos.length} Duos Valkyrie×Trône · ${ext.aftermathVnChapters} chapitres VN`
          : (ext.aerialLegionUnits
            ? `${ext.aerialLegionUnits.length} aériens de légion · ${ext.researchTree.length} recherches Bastion`
            : `${ext.operations.length} Opérations Mémoires · ${ext.synergies.length} synergies actives`));
      card.innerHTML = `<span class="dlc-badge">${ext.code} · GRATUIT</span><h3>${ext.name}</h3><p>${ext.tagline}</p><p style="color:#67e8f9;">${detail}</p>`;

      if (ext.researchTree) {
        const resWrap = document.createElement('div');
        resWrap.className = 'research-tree';
        [...new Set(ext.researchTree.map(node => node.branch))].forEach(branch => {
          const column = document.createElement('section');
          const title = document.createElement('h4');
          title.textContent = branch;
          column.appendChild(title);
          ext.researchTree.filter(node => node.branch === branch).forEach(node => {
            const owned = this.dlcResearchUnlocked.includes(node.id);
            const locked = !owned && node.requires && !this.dlcResearchUnlocked.includes(node.requires);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = owned ? 'btn-primary' : 'btn-secondary';
            btn.dataset.research = node.id;
            const required = ext.researchTree.find(entry => entry.id === node.requires)?.name;
            const status = owned ? '✓ Acquis' : (locked ? `Requiert ${required}` : `${node.cost} ◆`);
            [['strong', node.name], ['span', node.bonus], ['small', status]].forEach(([tag, text]) => {
              const line = document.createElement(tag);
              line.textContent = text;
              btn.appendChild(line);
            });
            btn.disabled = owned || locked || (this.metaCoins || 0) < node.cost;
            btn.onclick = () => {
              if (!this.purchaseResearch(node.id)) return;
              this.openDlcHubModal();
              document.querySelector('[data-research]:not(:disabled)')?.focus?.();
            };
            column.appendChild(btn);
          });
          resWrap.appendChild(column);
        });
        const note = document.createElement('p');
        note.textContent = 'Recherches permanentes, inactives pendant le défi quotidien.';
        card.appendChild(note);
        card.appendChild(resWrap);
      }

      if (ext.modeType === 'reverse_tower_defense') this.renderReverseAssaultEntry?.(card);

      if (ext.duoCombos) {
        const duoWrap = document.createElement('div');
        duoWrap.style.cssText = 'display:flex; flex-wrap:wrap; gap:5px;';
        ext.duoCombos.forEach(duo => {
          const active = this.activeDuoComboId === duo.id;
          const dBtn = document.createElement('button');
          dBtn.type = 'button';
          dBtn.className = active ? 'btn-primary' : 'btn-secondary';
          dBtn.dataset.duo = duo.id;
          dBtn.style.fontSize = '0.72rem';
          dBtn.textContent = active ? `✓ ${duo.name}` : `DUO · ${duo.name}`;
          dBtn.onclick = () => {
            this.activeDuoComboId = active ? null : duo.id;
            this.saveProgress?.();
            this.showFeedback(this.activeDuoComboId ? `Duo Overdrive actif : ${duo.name}` : 'Duo Overdrive désactivé.', '#ec4899');
            this.openDlcHubModal();
          };
          duoWrap.appendChild(dBtn);
        });
        card.appendChild(duoWrap);
      }
      freeGrid.appendChild(card);
    });

    paidGrid.innerHTML = '';
    (DLC_PACKS.paidDlcs || []).forEach(dlc => {
      const card = document.createElement('article');
      const isActive = this.activeDlcBiomeId === dlc.id;
      card.className = `dlc-card${isActive ? ' is-active' : ''}`;
      const heroNames = dlc.heroines.map(h => `${h.name} (${h.age} ans)`).join(' & ');
      const bossNames = (dlc.bosses || [dlc.boss]).map(b => `${b.name} (${b.age || 27} ans)`).join(' & ');
      card.innerHTML = `<span class="dlc-badge" style="color:${dlc.palette.primary};">${dlc.code} · ${dlc.radioLabel}</span><h3>${dlc.name}</h3><p>${dlc.visualDomain}</p><p style="color:#fde68a;">Valkyries (18+) : ${heroNames}</p><p style="color:#fda4af;">Boss (18+) : ${bossNames}</p><p style="color:#94a3b8;">Cartes : ${dlc.maps.join(' / ')} · Tourelles : ${dlc.towers.map(t => t.name).join(', ')}</p>`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = isActive ? 'btn-primary' : 'btn-secondary';
      btn.textContent = isActive ? 'THÉÂTRE VISUEL ACTIF' : 'ACTIVER CE DOMAINE VISUEL';
      btn.onclick = () => {
        this.activateDlcBiome(dlc.id);
        this.openDlcHubModal();
      };
      card.appendChild(btn);
      paidGrid.appendChild(card);
    });

    this.openModal(modal);
  }

  activateDlcBiome(dlcId) {
    const dlc = (DLC_PACKS.paidDlcs || []).find(d => d.id === dlcId);
    if (!dlc) return false;
    this.activeDlcBiomeId = dlc.id;
    const radioSel = document.getElementById('radio-station-select');
    if (radioSel && dlc.radioStation) {
      radioSel.value = dlc.radioStation;
      audio.currentStation = dlc.radioStation;
    }
    this.showTacticalBanner(
      dlc.code,
      dlc.name.toUpperCase(),
      `${dlc.visualDomain} · ${dlc.radioLabel}`,
      'amber',
      2800
    );
    this.showFeedback(`Domaine visuel activé : ${dlc.name}`, dlc.palette.primary);
    return true;
  }

  renderDlcBiomeOverlay(w, h, view) {
    if (!this.activeDlcBiomeId || !view) return;
    const dlc = (DLC_PACKS.paidDlcs || []).find(d => d.id === this.activeDlcBiomeId);
    if (!dlc) return;
    const viewW = view.right - view.left;
    const viewH = view.bottom - view.top;

    this.ctx.save();
    this.ctx.fillStyle = dlc.palette.bg;
    this.ctx.globalAlpha = 0.22;
    this.ctx.fillRect(view.left, view.top, viewW, viewH);

    // Render 4 biome-specific outer monoliths from its dedicated RGBA atlas
    const key = `dlc_biome_${dlc.biomeKey}`;
    const atlasData = COMPANION_FX_SPRITE_DATA[key];
    const atlasImg = this.companionFxImages?.[key];
    if (atlasData && this.isSpriteReady(atlasImg)) {
      const frame = this.prefersReducedMotion ? 0 : (Math.floor(this.animationClock * atlasData.fps) % atlasData.columns);
      const size = this.getReadableWorldSize(atlasData.size, 84);
      this.ctx.globalAlpha = 0.9;
      [[-150, -140], [w + 150, -140], [-150, h + 140], [w + 150, h + 140]].forEach(([bx, by]) => {
        this.drawAtlasFrame(atlasImg, atlasData, frame, bx, by, size, {
          allowSmooth: false,
          shadowColor: dlc.palette.primary,
          shadowBlur: 18
        });
      });
    }

    // Biome atmospheric particles (respecting prefersReducedMotion)
    if (!this.prefersReducedMotion) {
      this.ctx.globalAlpha = 0.36;
      this.ctx.fillStyle = dlc.palette.secondary;
      for (let i = 0; i < 16; i++) {
        const px = ((i * 211 + this.animationClock * (22 + (i % 3) * 10)) % (w + 300)) - 150;
        const py = ((i * 149 + Math.sin(this.animationClock * 1.1 + i) * 35) % (h + 240)) - 120;
        this.ctx.beginPath();
        this.ctx.arc(px, py, 2 + (i % 3), 0, Math.PI * 2);
        this.ctx.fill();
      }
    }
    this.ctx.restore();
  }

  render() {
    if (!this.ctx || !this.canvas) return;

    const viewportWidth = this.canvas.width || window.innerWidth || 1200;
    const viewportHeight = this.canvas.height || window.innerHeight || 800;
    const w = this.worldWidth || BATTLEFIELD_WORLD_WIDTH;
    const h = this.worldHeight || BATTLEFIELD_WORLD_HEIGHT;
    const view = this.getBattlefieldView(viewportWidth, viewportHeight);
    this.battlefieldDeviceScale = view.scale;
    this.battlefieldViewScale = view.scale / (this.canvasPixelRatio || 1);
    const viewWidth = view.right - view.left;
    const viewHeight = view.bottom - view.top;
    const isInView = (entity, margin) => entity.x > view.left - margin && entity.x < view.right + margin
      && entity.y > view.top - margin && entity.y < view.bottom + margin;

    this.ctx.save();
    this.applyBattlefieldView(view);

    // OpenAI-authored tileable street floor, with a dark fallback while loading.
    this.drawBattlefieldFloor(w, h, view);
    this.renderDlcBiomeOverlay(w, h, view);

    // Retain a restrained tactical grid above the authored floor.
    if (!this.prefersReducedMotion) this.gridOffset = (this.gridOffset + 0.4) % 40;
    this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.055)';
    this.ctx.lineWidth = 1;

    for (let x = this.gridOffset; x < w; x += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, h);
      this.ctx.stroke();
    }
    for (let y = this.gridOffset; y < h; y += 40) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(w, y);
      this.ctx.stroke();
    }

    // Four OpenAI-authored gates expose the next sector and pulse as each
    // round-robin horde enters the five-times-deeper causeways.
    this.drawSpawnGates(w, h);
    this.renderAtmosphereGround?.(view);

    if (this.isOverdriveActive) {
      const overdriveAlpha = this.prefersReducedMotion ? 0.08 : (0.08 + Math.sin(Date.now() * 0.01) * 0.04);
      this.ctx.fillStyle = `rgba(245, 158, 11, ${overdriveAlpha})`;
      this.ctx.fillRect(view.left, view.top, viewWidth, viewHeight);
    }

    // Render Mercenaries (8-frame animated Gunship Interceptor)
    this.mercenaries.forEach(m => {
      const mercData = COMPANION_FX_SPRITE_DATA.merc_hunter;
      const mercImg = this.companionFxImages?.merc_hunter;
      const mercFrame = Math.floor(this.animationClock * mercData.fps) % mercData.columns;
      const mercSize = this.getUnitVisualSize(mercData.size, 30);
      const drawn = this.drawAtlasFrame(
        mercImg,
        mercData,
        mercFrame,
        m.x,
        m.y,
        mercSize,
        {
          row: m.attackAnimationTimer > 0 ? 1 : 0,
          rotation: Number.isFinite(m.facingAngle) ? m.facingAngle : 0,
          shadowColor: '#f59e0b',
          shadowBlur: 10
        }
      );
      if (!drawn) {
        const mercRadius = this.getReadableWorldSize(14, 9);
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(m.x, m.y, mercRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#f59e0b';
        this.ctx.shadowColor = '#f59e0b';
        this.ctx.shadowBlur = 10;
        this.ctx.fill();
        this.ctx.restore();
      }
    });

    // Render Pet Drones (8-frame animated Bio-Lab Chiroptère)
    this.petDrones.forEach(d => {
      const droneData = COMPANION_FX_SPRITE_DATA.pet_drone;
      const droneImg = this.companionFxImages?.pet_drone;
      const droneFrame = Math.floor(this.animationClock * droneData.fps) % droneData.columns;
      const droneSize = this.getUnitVisualSize(droneData.size, 26);
      const drawn = this.drawAtlasFrame(
        droneImg,
        droneData,
        droneFrame,
        d.x,
        d.y,
        droneSize,
        {
          row: d.attackAnimationTimer > 0 ? 1 : 0,
          shadowColor: '#ec4899',
          shadowBlur: 12
        }
      );
      if (!drawn) {
        const droneRadius = this.getReadableWorldSize(10, 8);
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(d.x, d.y, droneRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = '#ec4899';
        this.ctx.shadowColor = '#ec4899';
        this.ctx.shadowBlur = 12;
        this.ctx.fill();
        this.ctx.restore();
      }
    });

    // Active Elemental Synergy Conduits between adjacent complementary towers
    if (this.placedTowers.length >= 2) {
      const thermalTypes = THERMAL_TOWER_TYPES;
      const bioTypes = new Set(['acid', 'siphon']);
      this.ctx.save();
      this.ctx.lineWidth = 1.6;
      this.ctx.setLineDash([5, 7]);
      for (let i = 0; i < this.placedTowers.length; i++) {
        const a = this.placedTowers[i];
        for (let j = i + 1; j < this.placedTowers.length; j++) {
          const b = this.placedTowers[j];
          if (Math.hypot(a.x - b.x, a.y - b.y) > 220) continue;
          let linkColor = '';
          if ((a.type === 'cryo' && thermalTypes.has(b.type)) || (b.type === 'cryo' && thermalTypes.has(a.type))) {
            linkColor = 'rgba(56, 189, 248, 0.32)';
          } else if ((a.type === 'tesla' && b.type === 'gravity') || (b.type === 'tesla' && a.type === 'gravity')) {
            linkColor = 'rgba(192, 132, 252, 0.34)';
          } else if ((bioTypes.has(a.type) && thermalTypes.has(b.type)) || (bioTypes.has(b.type) && thermalTypes.has(a.type))) {
            linkColor = 'rgba(52, 211, 153, 0.3)';
          }
          if (!linkColor) continue;
          this.ctx.strokeStyle = linkColor;
          this.ctx.beginPath();
          this.ctx.moveTo(a.x, a.y);
          this.ctx.lineTo(b.x, b.y);
          this.ctx.stroke();
        }
      }
      this.ctx.setLineDash([]);
      this.ctx.restore();
    }

    // Dynamic Tactical Weather Overlay (Acid Rain, Ion Storm, Infernal Fog)
    if (this.renderAtmosphereAir?.() !== true && !this.prefersReducedMotion && this.waveActive) {
      const weather = this.getActiveTacticalWeather();
      const authoredWeather = this.drawCompletedTacticalWeather?.(weather, view) === true;
      if (!authoredWeather && weather === 'acid_rain') {
        this.ctx.save();
        this.ctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
        this.ctx.lineWidth = 1.2;
        for (let r = 0; r < 24; r++) {
          const rx = ((r * 173 + this.animationClock * 160) % (w + 200)) - 100;
          const ry = ((r * 97 + this.animationClock * 380) % (h + 200)) - 100;
          this.ctx.beginPath();
          this.ctx.moveTo(rx, ry);
          this.ctx.lineTo(rx - 8, ry + 18);
          this.ctx.stroke();
        }
        this.ctx.restore();
      } else if (!authoredWeather && weather === 'ion_storm') {
        const flash = Math.pow(Math.max(0, Math.sin(this.animationClock * 2.3) * Math.sin(this.animationClock * 5.7)), 8);
        if (flash > 0.08) {
          this.ctx.save();
          this.ctx.fillStyle = `rgba(56, 189, 248, ${(flash * 0.12).toFixed(3)})`;
          this.ctx.fillRect(view.left, view.top, viewWidth, viewHeight);
          this.ctx.restore();
        }
      } else if (!authoredWeather && weather === 'infernal_fog') {
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(245, 158, 11, 0.045)';
        this.ctx.fillRect(view.left, view.top, viewWidth, viewHeight);
        this.ctx.restore();
      }
    }

    // Render Placed Towers
    this.placedTowers.forEach(t => {
      this.ctx.save();
      if (['gravity', 'magnet', 'shrine', 'barrier'].includes(t.type)) {
        this.ctx.beginPath();
        this.ctx.arc(t.x, t.y, Math.min(t.range, 85), 0, Math.PI * 2);
        this.ctx.fillStyle = t.type === 'shrine' ? 'rgba(236,72,153,0.07)' : 'rgba(0,240,255,0.05)';
        this.ctx.fill();
        this.ctx.strokeStyle = t.type === 'shrine' ? 'rgba(236,72,153,0.28)' : 'rgba(0,240,255,0.2)';
        this.ctx.setLineDash([4, 6]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
      }
      this.drawTower(t);
      if (t.type === 'barrier') {
        const hpRatio = Math.max(0, t.hp / t.maxHp);
        const hpWidth = this.getReadableWorldSize(40, 32);
        const hpHeight = this.getReadableWorldSize(4, 3);
        this.ctx.fillStyle = 'rgba(0,0,0,0.7)';
        this.ctx.fillRect(t.x - hpWidth / 2, t.y + 24, hpWidth, hpHeight);
        this.ctx.fillStyle = '#67e8f9';
        this.ctx.fillRect(t.x - hpWidth / 2, t.y + 24, hpWidth * hpRatio, hpHeight);
      }
      this.ctx.restore();
    });
    this.bossHazards.forEach(hazard => {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${hazard.color}30`;
      this.ctx.fill();
      this.ctx.setLineDash([12, 8]);
      this.ctx.strokeStyle = `${hazard.color}dd`;
      this.ctx.lineWidth = 3;
      this.ctx.stroke();
      this.ctx.restore();
    });

    // Contact traps keep their authored detonation frames briefly after their
    // gameplay entity has been consumed.
    this.towerAnimationGhosts.forEach(ghost => {
      this.ctx.save();
      this.drawTower(ghost, { suppressLevel: true });
      this.ctx.restore();
    });

    // Render Decoys
    this.decoys.forEach(d => {
      this.ctx.save();
      this.ctx.beginPath();
      const decoyPulse = this.prefersReducedMotion ? 0 : Math.sin(Date.now() * 0.01) * 4;
      this.ctx.arc(d.x, d.y, d.radius + decoyPulse, 0, Math.PI * 2);
      this.ctx.fillStyle = `${d.color || '#00f0ff'}33`;
      this.ctx.fill();
      this.ctx.strokeStyle = d.color || '#00f0ff';
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.restore();
      this.drawHero(d.x, d.y - 3, {
        heroId: d.heroId,
        frame: 3,
        size: d.radius * 3.1,
        alpha: 0.74,
        shadowColor: d.color || '#00f0ff',
        shadowBlur: 16
      });
    });

    // Render Enlarged Citadel Bastion, Core, Diegetic HP Arc & Animated Aegis Shield
    const citX = this.citadel.x || (w / 2);
    const citY = this.citadel.y || (h / 2);
    const citadelVisualRadius = this.getReadableWorldSize(this.citadel.radius, 52);
    const citadelHpRatio = Math.max(0, Math.min(1, (this.citadel.hp || 0) / Math.max(1, this.citadel.maxHp || 1)));

    const bastionData = COMPANION_FX_SPRITE_DATA.citadel_bastion;
    const bastionImg = this.companionFxImages?.citadel_bastion;
    const bastionSize = citadelVisualRadius * 2.5;
    const cityDrawn = this.drawCitadelCity(citX, citY, citadelVisualRadius, citadelHpRatio);
    // The city keeps a clear central plaza for the core and the commander.
    const coreScale = cityDrawn ? 0.48 : 1;
    if (!cityDrawn && this.isSpriteReady(bastionImg)) {
      const bastionFrame = this.prefersReducedMotion
        ? 0
        : Math.floor(this.animationClock * bastionData.fps) % bastionData.columns;
      this.drawAtlasFrame(
        bastionImg,
        bastionData,
        bastionFrame,
        citX,
        citY,
        bastionSize,
        {
          row: this.isOverdriveActive ? 1 : 0,
          shadowColor: this.isOverdriveActive ? '#f59e0b' : '#00f0ff',
          shadowBlur: 22
        }
      );
    }

    const citadelCoreData = COMPANION_FX_SPRITE_DATA.citadel_core;
    const citadelCoreImg = this.companionFxImages?.citadel_core;
    const citadelCoreFrame = this.prefersReducedMotion
      ? 0
      : Math.floor(this.animationClock * citadelCoreData.fps) % citadelCoreData.columns;
    const citadelDrawn = this.drawAtlasFrame(
      citadelCoreImg,
      citadelCoreData,
      citadelCoreFrame,
      citX,
      citY,
      citadelVisualRadius * 1.17 * coreScale,
      {
        row: this.isOverdriveActive ? 1 : 0,
        shadowColor: this.isOverdriveActive ? '#f59e0b' : '#00f0ff',
        shadowBlur: 18
      }
    );

    this.ctx.save();
    if (!citadelDrawn) {
      this.ctx.beginPath();
      this.ctx.arc(citX, citY, citadelVisualRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = '#121829';
      this.ctx.fill();
      this.ctx.strokeStyle = this.isOverdriveActive ? '#f59e0b' : '#ff2a5f';
      this.ctx.lineWidth = 4;
      this.ctx.shadowColor = this.isOverdriveActive ? '#f59e0b' : '#ff2a5f';
      this.ctx.shadowBlur = 20;
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.arc(citX, citY, this.getReadableWorldSize(18, 9), 0, Math.PI * 2);
      this.ctx.fillStyle = '#00f0ff';
      this.ctx.shadowColor = '#00f0ff';
      this.ctx.shadowBlur = 15;
      this.ctx.fill();
    }

    // Diegetic orbital tactical rings & world-space Citadel HP integrity arc
    const bastionRadius = bastionSize * 0.48;
    const ringSpin = this.prefersReducedMotion ? 0 : (this.animationClock * 0.85);
    this.ctx.strokeStyle = this.isOverdriveActive ? 'rgba(245, 158, 11, 0.55)' : 'rgba(0, 240, 255, 0.42)';
    this.ctx.lineWidth = 2;
    this.ctx.shadowBlur = 8;
    this.ctx.beginPath();
    this.ctx.arc(citX, citY, citadelVisualRadius * 0.6 * coreScale, ringSpin, ringSpin + Math.PI * 0.72);
    this.ctx.stroke();
    this.ctx.beginPath();
    this.ctx.arc(citX, citY, citadelVisualRadius * 0.6 * coreScale, ringSpin + Math.PI, ringSpin + Math.PI * 1.72);
    this.ctx.stroke();

    const hpArcRadius = bastionRadius + 6;
    const hpColor = citadelHpRatio > 0.6 ? 'rgba(0, 240, 255, 0.82)' : (citadelHpRatio > 0.3 ? 'rgba(245, 158, 11, 0.88)' : 'rgba(255, 42, 95, 0.94)');
    this.ctx.beginPath();
    this.ctx.arc(citX, citY, hpArcRadius, 0, Math.PI * 2);
    this.ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    this.ctx.lineWidth = 3.5;
    this.ctx.shadowBlur = 0;
    this.ctx.stroke();
    if (citadelHpRatio > 0) {
      this.ctx.beginPath();
      this.ctx.arc(citX, citY, hpArcRadius, -Math.PI / 2, (-Math.PI / 2) + (Math.PI * 2 * citadelHpRatio));
      this.ctx.strokeStyle = hpColor;
      this.ctx.lineWidth = 3.5;
      this.ctx.lineCap = 'round';
      this.ctx.shadowColor = hpColor;
      this.ctx.shadowBlur = 10;
      this.ctx.stroke();
    }

    if (!this.waveActive && this.waveIntermissionTimer > 0 && !this.isPaused) {
      const authoredIntermissionMs = Number(this.activeWaveDefinition?.intermissionMs);
      const intermissionTotal = Number.isFinite(authoredIntermissionMs)
        ? Math.max(0.1, authoredIntermissionMs / 1000)
        : 3.5;
      const progress = Math.max(0, Math.min(1, this.waveIntermissionTimer / intermissionTotal));
      const arcRadius = hpArcRadius + 8;
      const startAngle = -Math.PI / 2;
      this.ctx.beginPath();
      this.ctx.arc(citX, citY, arcRadius, 0, Math.PI * 2);
      this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.16)';
      this.ctx.lineWidth = 2.5;
      this.ctx.shadowBlur = 0;
      this.ctx.stroke();

      this.ctx.beginPath();
      this.ctx.arc(citX, citY, arcRadius, startAngle, startAngle + (Math.PI * 2 * progress));
      this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.88)';
      this.ctx.lineWidth = 3;
      this.ctx.lineCap = 'round';
      this.ctx.shadowColor = '#00f0ff';
      this.ctx.shadowBlur = 12;
      this.ctx.stroke();
    }

    if (this.citadelShieldFlash > 0) {
      this.ctx.beginPath();
      this.ctx.arc(citX, citY, hpArcRadius + 12, 0, Math.PI * 2);
      this.ctx.strokeStyle = `rgba(255, 42, 95, ${Math.min(0.92, this.citadelShieldFlash)})`;
      this.ctx.lineWidth = 4;
      this.ctx.shadowColor = '#ff2a5f';
      this.ctx.shadowBlur = 24;
      this.ctx.stroke();
    }
    this.ctx.restore();

    // Defending Valkyrie scaled coherently on the Citadel Spire Command Deck
    this.drawHero(citX, citY - 6, { size: 62 });

    // Animated Haven Aegis Energy Shield Dome enclosing the Citadel & Heroine
    const shieldData = COMPANION_FX_SPRITE_DATA.citadel_shield;
    const shieldImg = this.companionFxImages?.citadel_shield;
    if (this.isSpriteReady(shieldImg) && citadelHpRatio > 0) {
      const shieldFrame = this.prefersReducedMotion
        ? 0
        : Math.floor(this.animationClock * shieldData.fps) % shieldData.columns;
      const shieldSize = citadelVisualRadius * 2.65;
      const shieldAlert = this.citadelShieldFlash > 0 || this.isOverdriveActive || citadelHpRatio < 0.35;
      const shieldAlpha = this.citadelShieldFlash > 0
        ? Math.min(0.95, 0.55 + this.citadelShieldFlash * 0.4)
        : (0.42 + (citadelHpRatio * 0.42)) * (cityDrawn ? 0.7 : 1);
      this.drawAtlasFrame(
        shieldImg,
        shieldData,
        shieldFrame,
        citX,
        citY,
        shieldSize,
        {
          row: shieldAlert ? 1 : 0,
          alpha: shieldAlpha,
          shadowColor: shieldAlert ? '#ff2a5f' : '#00f0ff',
          shadowBlur: shieldAlert ? 22 : 14
        }
      );
    }

    // Render Crates (8-frame holographic supply pods)
    this.crates.forEach(c => {
      const crateData = COMPANION_FX_SPRITE_DATA.loot_crate;
      const crateImg = this.companionFxImages?.loot_crate;
      const crateFrame = Math.floor(this.animationClock * crateData.fps) % crateData.columns;
      const crateSize = this.getUnitVisualSize(crateData.size, 22);
      const drawn = this.drawAtlasFrame(
        crateImg,
        crateData,
        crateFrame,
        c.x,
        c.y,
        crateSize,
        {
          row: c.type === 'red' ? 1 : 0,
          shadowColor: c.type === 'red' ? '#ff2a5f' : '#00f0ff',
          shadowBlur: 12
        }
      );
      if (!drawn) {
        const crateRadius = this.getReadableWorldSize(c.radius, 7);
        this.ctx.save();
        this.ctx.fillStyle = c.type === 'red' ? '#ff2a5f' : '#00f0ff';
        this.ctx.shadowColor = c.type === 'red' ? '#ff2a5f' : '#00f0ff';
        this.ctx.shadowBlur = 10;
        this.ctx.fillRect(c.x - crateRadius, c.y - crateRadius, crateRadius * 2, crateRadius * 2);
        this.ctx.restore();
      }
    });

    // Render Powerups (8-frame holographic beacon sprites)
    const powerupRowMap = { nuke: 0, freeze: 1, quad: 2, magnet: 3, invincible: 4, frenzy: 5 };
    this.powerups.forEach((p, idx) => {
      const powerupData = COMPANION_FX_SPRITE_DATA.powerups;
      const powerupImg = this.companionFxImages?.powerups;
      const powerupFrame = Math.floor((this.animationClock * powerupData.fps) + idx) % powerupData.columns;
      const powerupSize = this.getUnitVisualSize(powerupData.size, 24);
      const bob = this.prefersReducedMotion ? 0 : Math.sin((this.animationClock * 4.5) + idx) * 3;
      const py = p.y + bob;
      const row = powerupRowMap[p.type?.id] ?? 0;
      const drawn = this.drawAtlasFrame(
        powerupImg,
        powerupData,
        powerupFrame,
        p.x,
        py,
        powerupSize,
        { row, shadowColor: p.type.color, shadowBlur: 16 }
      );
      if (!drawn) {
        const powerupRadius = this.getReadableWorldSize(p.radius, 9);
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(p.x, py, powerupRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(10, 15, 29, 0.92)';
        this.ctx.shadowColor = p.type.color;
        this.ctx.shadowBlur = 16;
        this.ctx.fill();
        this.ctx.strokeStyle = p.type.color;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
        this.ctx.font = `${this.getReadableWorldSize(14, 12)}px sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(p.type.icon, p.x, py);
        this.ctx.restore();
      }
    });

    // Render persistent acid and napalm zones.
    this.hazards.forEach(hazard => {
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(hazard.x, hazard.y, hazard.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `${hazard.color}22`;
      this.ctx.fill();
      this.ctx.strokeStyle = `${hazard.color}99`;
      this.ctx.lineWidth = 2;
      this.ctx.stroke();
      this.ctx.restore();
    });

    // Render Enemies
    this.enemies.forEach(enemy => { if (isInView(enemy, 260)) this.drawEnemy(enemy); });

    // Render Boss & Hostile Bullets (8-frame crimson energy orbs)
    this.enemyBullets.forEach((b, idx) => {
      if (!isInView(b, 80)) return;
      const projData = COMPANION_FX_SPRITE_DATA.projectiles;
      const projImg = this.companionFxImages?.projectiles;
      const frame = Math.floor((this.animationClock * projData.fps) + idx) % projData.columns;
      const bulletSize = this.getReadableWorldSize((b.radius || 7) * 3.2, 16);
      if (this.drawAtlasFrame(projImg, projData, frame, b.x, b.y, bulletSize, { row: 2, shadowColor: b.color, shadowBlur: 12 })) {
        return;
      }
      const bulletRadius = this.getReadableWorldSize(b.radius, 4);
      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(b.x, b.y, bulletRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = b.color;
      this.ctx.shadowColor = b.color;
      this.ctx.shadowBlur = 10;
      this.ctx.fill();
      this.ctx.restore();
    });

    // Render Projectiles with glowing motion trails & 8-frame animated energy bolts
    this.projectiles.forEach((p, idx) => {
      if (!isInView(p, 120)) return;
      if (this.drawCompletedEvolution?.(p)) return;
      if (p.type === 'flame') {
        const lifeRatio = Math.max(0.15, Math.min(1, (p.life || 0.3) / 0.5));
        const flameRadius = this.getReadableWorldSize((p.radius || 6) * (0.7 + lifeRatio * 0.8), 4);
        this.ctx.save();
        this.ctx.globalAlpha = Math.min(0.85, lifeRatio * 1.1);
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, flameRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color === '#38bdf8' ? '#38bdf8' : '#ff6b35';
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = 14;
        this.ctx.fill();
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, flameRadius * 0.45, 0, Math.PI * 2);
        this.ctx.fillStyle = '#fef08a';
        this.ctx.fill();
        this.ctx.restore();
        return;
      }
      if (p.type === 'saw' || p.visualType === 'saw') {
        const fxData = COMPANION_FX_SPRITE_DATA.combat_fx;
        const fxImg = this.companionFxImages?.combat_fx;
        const sawFrame = Math.floor(this.animationClock * 20) % fxData.columns;
        const sawSize = this.getReadableWorldSize(26, 16);
        if (this.drawAtlasFrame(fxImg, fxData, sawFrame, p.x, p.y, sawSize, { row: 2, shadowColor: '#00f0ff', shadowBlur: 10 })) {
          return;
        }
      }
      const projectileRadius = this.getReadableWorldSize(p.radius, 2.5);
      this.ctx.save();
      if (!this.prefersReducedMotion && (p.vx || p.vy)) {
        const speed = Math.hypot(p.vx, p.vy) || 1;
        const tailLen = Math.min(22, Math.max(8, speed * 0.025));
        const tx = p.x - ((p.vx / speed) * tailLen);
        const ty = p.y - ((p.vy / speed) * tailLen);
        this.ctx.beginPath();
        this.ctx.moveTo(tx, ty);
        this.ctx.lineTo(p.x, p.y);
        this.ctx.strokeStyle = p.color;
        this.ctx.lineWidth = Math.max(2, projectileRadius * 1.15);
        this.ctx.lineCap = 'round';
        this.ctx.globalAlpha = 0.55;
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
      }
      this.ctx.restore();

      const projData = COMPANION_FX_SPRITE_DATA.projectiles;
      const projImg = this.companionFxImages?.projectiles;
      const projRow = p.type === 'plasma_mortar' ? 1 : ((p.color === '#f59e0b' || p.color === '#ec4899') ? 3 : 0);
      const projFrame = Math.floor((this.animationClock * projData.fps) + idx) % projData.columns;
      const projSize = this.getReadableWorldSize((p.radius || 4) * 3.4, 11);
      if (this.drawAtlasFrame(projImg, projData, projFrame, p.x, p.y, projSize, { row: projRow, shadowColor: p.color, shadowBlur: 10 })) {
        return;
      }

      this.ctx.save();
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, projectileRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 12;
      this.ctx.fill();
      this.ctx.restore();
    });

    // Ambient drifting cyber-embers over Haven's battlefield
    if (!this.prefersReducedMotion) {
      this.ctx.save();
      for (let i = 0; i < 22; i++) {
        const ex = ((i * 197 + this.animationClock * (14 + (i % 5) * 4)) % (w + 80)) - 40;
        const ey = ((i * 131 + Math.sin(this.animationClock * 0.9 + i) * 32 + this.animationClock * (8 + (i % 3) * 3)) % (h + 80)) - 40;
        const alpha = 0.14 + 0.14 * Math.sin(this.animationClock * 2.5 + i);
        this.ctx.fillStyle = i % 3 === 0 ? `rgba(0, 240, 255, ${alpha})` : `rgba(255, 42, 95, ${alpha})`;
        this.ctx.fillRect(ex, ey, 2.2, 2.2);
      }
      this.ctx.restore();
    }

    // Render Particles
    (this.prefersReducedMotion ? [] : this.particles).forEach(p => {
      if (this.drawCompletedEvolution?.(p)) return;
      if (p.type === 'sprite_fx') {
        const fxData = COMPANION_FX_SPRITE_DATA.combat_fx;
        const fxImg = this.companionFxImages?.combat_fx;
        const maxLife = p.maxLife || 0.35;
        const progress = Math.max(0, Math.min(0.999, 1 - (p.life / maxLife)));
        const frame = Math.floor(progress * fxData.columns);
        this.drawAtlasFrame(fxImg, fxData, frame, p.x, p.y, p.size || 64, {
          row: p.row ?? 1,
          alpha: Math.min(1, p.life * 3.2),
          shadowColor: p.color || '#a855f7',
          shadowBlur: 14
        });
      } else if (p.type === 'lightning_arc') {
        this.ctx.save();
        const midX = ((p.x1 + p.x2) / 2) + ((Math.random() - 0.5) * 18);
        const midY = ((p.y1 + p.y2) / 2) + ((Math.random() - 0.5) * 18);
        this.ctx.beginPath();
        this.ctx.moveTo(p.x1, p.y1);
        this.ctx.lineTo(midX, midY);
        this.ctx.lineTo(p.x2, p.y2);
        this.ctx.strokeStyle = p.color || '#38bdf8';
        this.ctx.lineWidth = Math.max(2, p.life * 26);
        this.ctx.shadowColor = p.color || '#38bdf8';
        this.ctx.shadowBlur = 16;
        this.ctx.stroke();
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = Math.max(1, p.life * 10);
        this.ctx.stroke();
        this.ctx.restore();
      } else if (p.type === 'rail_beam') {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.moveTo(p.x1, p.y1);
        this.ctx.lineTo(p.x2, p.y2);
        this.ctx.strokeStyle = p.color;
        this.ctx.lineWidth = p.life * 24;
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = 22;
        this.ctx.stroke();
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = Math.max(1.5, p.life * 8);
        this.ctx.shadowBlur = 0;
        this.ctx.stroke();
        this.ctx.restore();
      } else if (p.type === 'gravity_ring') {
        this.ctx.save();
        this.ctx.beginPath();
        if (Number.isFinite(p.maxRadius) && Number.isFinite(p.maxLife) && p.maxLife > 0) {
          // Expanding shockwave: grows from radius to maxRadius and fades out.
          const progress = Math.max(0, Math.min(1, 1 - (p.life / p.maxLife)));
          const eased = 1 - Math.pow(1 - progress, 3);
          const ringRadius = p.radius + ((p.maxRadius - p.radius) * eased);
          this.ctx.arc(p.x, p.y, Math.max(4, ringRadius), 0, Math.PI * 2);
          this.ctx.strokeStyle = p.color;
          this.ctx.lineWidth = Math.max(1.2, 4.5 * (1 - progress));
          this.ctx.shadowColor = p.color;
          this.ctx.shadowBlur = 14;
          this.ctx.globalAlpha = Math.max(0, 1 - progress);
        } else {
          this.ctx.arc(p.x, p.y, Math.max(8, p.radius * (1 - Math.min(0.9, p.life))), 0, Math.PI * 2);
          this.ctx.strokeStyle = p.color;
          this.ctx.lineWidth = 3;
          this.ctx.globalAlpha = Math.min(1, p.life * 4);
        }
        this.ctx.stroke();
        this.ctx.restore();
      } else {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        this.ctx.fillStyle = p.color;
        this.ctx.fill();
        this.ctx.restore();
      }
    });

    // Render Floating Text with crisp dark outline
    this.floatingTexts.forEach(t => {
      this.ctx.save();
      this.ctx.font = `bold ${this.getReadableWorldSize(15, 12)}px Rajdhani`;
      this.ctx.lineWidth = 3;
      this.ctx.strokeStyle = 'rgba(2, 6, 15, 0.88)';
      this.ctx.strokeText(t.text, t.x, t.y);
      this.ctx.fillStyle = t.color;
      this.ctx.fillText(t.text, t.x, t.y);
      this.ctx.restore();
    });

    if (this.buildCursor.visible && !this.isPaused) {
      const selectedTower = this.selectedTowerToBuild;
      const existingAtCursor = this.findPlacedDefenseAt?.(this.buildCursor.x, this.buildCursor.y);
      this.ctx.save();
      if (selectedTower && !existingAtCursor && !this.activeHeroTargeting) {
        const placement = this.validateDefensePlacement?.(this.buildCursor.x, this.buildCursor.y);
        const affordable = this.coins >= selectedTower.cost;
        const canPlace = Boolean(placement?.ok) && affordable;
        const previewColor = canPlace ? '#00f0ff' : '#ff2a5f';
        const previewRange = Math.max(36, Number(selectedTower.range) || 120);

        this.ctx.beginPath();
        this.ctx.arc(this.buildCursor.x, this.buildCursor.y, previewRange, 0, Math.PI * 2);
        this.ctx.fillStyle = canPlace ? 'rgba(0, 240, 255, 0.06)' : 'rgba(255, 42, 95, 0.06)';
        this.ctx.fill();
        this.ctx.setLineDash([7, 6]);
        this.ctx.strokeStyle = canPlace ? 'rgba(0, 240, 255, 0.45)' : 'rgba(255, 42, 95, 0.55)';
        this.ctx.lineWidth = 1.6;
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        this.ctx.beginPath();
        this.ctx.arc(this.buildCursor.x, this.buildCursor.y, 20, 0, Math.PI * 2);
        this.ctx.fillStyle = canPlace ? 'rgba(0, 240, 255, 0.16)' : 'rgba(255, 42, 95, 0.18)';
        this.ctx.fill();
        this.ctx.strokeStyle = previewColor;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();

        const spriteData = TOWER_SPRITE_DATA[selectedTower.id];
        const sprite = this.towerSpriteImages?.[selectedTower.id];
        const previewSize = this.getUnitVisualSize(spriteData?.size || 46, MIN_TOWER_SCREEN_SIZE);
        const previewOptions = {
          alpha: canPlace ? 0.68 : 0.36,
          shadowColor: previewColor,
          shadowBlur: 14
        };
        const holoDrawn = this.drawCompletedTowerPreview?.(
          selectedTower.id, this.buildCursor.x, this.buildCursor.y, previewSize, previewOptions
        ) || (spriteData && this.drawAtlasFrame(
          sprite, spriteData, 0,
          this.buildCursor.x, this.buildCursor.y, previewSize, previewOptions
        ));
        if (!holoDrawn) {
          this.ctx.font = `${this.getReadableWorldSize(16, 14)}px sans-serif`;
          this.ctx.textAlign = 'center';
          this.ctx.textBaseline = 'middle';
          this.ctx.fillText(selectedTower.icon || '🔫', this.buildCursor.x, this.buildCursor.y);
        }

        this.ctx.font = `bold ${this.getReadableWorldSize(10, 10)}px Rajdhani, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = previewColor;
        const statusLabel = !placement?.ok ? 'ZONE BLOQUÉE' : (!affordable ? `${selectedTower.cost} 🪙 REQUIS` : `${selectedTower.cost} 🪙`);
        this.ctx.fillText(statusLabel, this.buildCursor.x, this.buildCursor.y + 32);
      } else if (existingAtCursor && !this.activeHeroTargeting) {
        const hoverRange = Math.max(36, Number(existingAtCursor.range) || 120);
        this.ctx.beginPath();
        this.ctx.arc(existingAtCursor.x, existingAtCursor.y, hoverRange, 0, Math.PI * 2);
        this.ctx.fillStyle = 'rgba(0, 240, 255, 0.05)';
        this.ctx.fill();
        this.ctx.setLineDash([6, 5]);
        this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.45)';
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();
        this.ctx.setLineDash([]);

        const distToCit = Math.hypot(existingAtCursor.x - (this.citadel?.x || 0), existingAtCursor.y - (this.citadel?.y || 0));
        if (distToCit <= 210 + this.citadelOutset) {
          this.ctx.beginPath();
          this.ctx.moveTo(this.citadel.x, this.citadel.y);
          this.ctx.lineTo(existingAtCursor.x, existingAtCursor.y);
          this.ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
          this.ctx.lineWidth = 1.6;
          this.ctx.stroke();
        }

        this.ctx.strokeStyle = '#67e8f9';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(existingAtCursor.x, existingAtCursor.y, (existingAtCursor.radius || 18) + 8, 0, Math.PI * 2);
        this.ctx.stroke();

        this.ctx.font = `bold ${this.getReadableWorldSize(10, 10)}px Rajdhani, sans-serif`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillStyle = '#67e8f9';
        this.ctx.fillText(`NIV ${existingAtCursor.level || 1} · [CLIC] GÉRER · [U] · [X]`, existingAtCursor.x, existingAtCursor.y + 34);
      } else {
        this.ctx.strokeStyle = '#fff';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.arc(this.buildCursor.x, this.buildCursor.y, 16, 0, Math.PI * 2);
        this.ctx.moveTo(this.buildCursor.x - 24, this.buildCursor.y);
        this.ctx.lineTo(this.buildCursor.x + 24, this.buildCursor.y);
        this.ctx.moveTo(this.buildCursor.x, this.buildCursor.y - 24);
        this.ctx.lineTo(this.buildCursor.x, this.buildCursor.y + 24);
        this.ctx.stroke();
      }
      this.ctx.restore();
    }
    this.ctx.restore();
  }

  createExplosion(x, y, radius, damage, options = {}) {
    this.addCameraShake(Math.min(8, 2 + (Number(radius) || 0) * 0.04));
    if (!this.prefersReducedMotion && this.particles.length < 220) {
      this.particles.push({
        type: 'sprite_fx',
        row: 1,
        x,
        y,
        size: Math.max(46, Math.min(140, (Number(radius) || 40) * 1.45)),
        life: 0.32,
        maxLife: 0.32,
        color: '#a855f7'
      });
    }
    const visualParticleCount = this.prefersReducedMotion ? 0 : 12;
    for (let i = 0; i < visualParticleCount; i++) {
      const angle = (Math.PI * 2 / visualParticleCount) * i;
      this.particles.push({ x, y, vx: Math.cos(angle) * radius * 3, vy: Math.sin(angle) * radius * 3, radius: 4, color: '#a855f7', life: 0.3 });
    }
    if (damage > 0) {
      [...this.enemies].forEach(e => {
        if (options.groundOnly && this.isEnemyFlying(e)) return;
        if (Math.hypot(e.x - x, e.y - y) <= radius + e.radius) {
          this.damageEnemyFromDefense(options.sourceDefense, e, damage);
        }
      });
    }
  }

  addFloatingText(text, x, y, color) {
    if (this.floatingTexts.length >= MAX_FLOATING_TEXTS) this.floatingTexts.shift();
    this.floatingTexts.push({ text, x, y, color, life: 0.8 });
  }

  distToSegment(p, v, w) {
    const l2 = (v.x - w.x) ** 2 + (v.y - w.y) ** 2;
    if (l2 === 0) return Math.hypot(p.x - v.x, p.y - v.y);
    let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p.x - (v.x + t * (w.x - v.x)), p.y - (v.y + t * (w.y - v.y)));
  }

  updateHUD() {
    const wave = document.getElementById('hud-wave-txt'); if (wave) wave.textContent = this.wave;
    const coins = document.getElementById('hud-coins-txt'); if (coins) coins.textContent = `${this.coins} 🪙`;
    const metaCoins = document.getElementById('hud-meta-coins-txt'); if (metaCoins) metaCoins.textContent = `${this.metaCoins} ◆`;
    const score = document.getElementById('hud-score-txt'); if (score) score.textContent = this.score;
    const weatherEl = document.getElementById('hud-weather-txt');
    if (weatherEl) {
      const wState = this.getActiveTacticalWeather?.() || 'clear';
      const wLabels = {
        clear: ['Nominal', '#38bdf8'],
        acid_rain: ['Pluie Acide', '#34d399'],
        ion_storm: ['Ionique · [E]+15%', '#67e8f9'],
        infernal_fog: ['Brume Infernale', '#f59e0b']
      };
      const [label, col] = wLabels[wState] || wLabels.clear;
      weatherEl.textContent = label;
      weatherEl.style.color = col;
    }
    const waveProgress = document.getElementById('hud-wave-progress-txt');
    if (waveProgress) {
      waveProgress.textContent = this.waveActive
        ? `${Math.min(this.enemiesSpawnedThisWave, this.waveSpawnTarget)} / ${this.waveSpawnTarget}`
        : `sécurisée · ${Math.max(0, Math.ceil(this.waveIntermissionTimer))} s`;
    }
    const missionObjective = document.getElementById('mission-objective-txt');
    if (missionObjective) {
      missionObjective.textContent = this.endlessMode
        ? `Mode infini · survivre à la vague ${this.wave}`
        : `Objectif · atteindre la vague ${this.getCampaignFinalWave()}`;
    }
    const missionLevel = document.getElementById('mission-level-txt');
    if (missionLevel) missionLevel.textContent = `Niveau ${this.level} · XP ${this.xp} / ${this.nextLevelXp}`;
    const missionDifficulty = document.getElementById('mission-difficulty-txt');
    if (missionDifficulty) missionDifficulty.textContent = DIFFICULTY_DATA[this.difficulty]?.name || DIFFICULTY_DATA.standard.name;

    const hpPct = Math.max(0, (this.citadel.hp / this.citadel.maxHp) * 100);
    const hpFill = document.getElementById('citadel-hp-fill');
    if (hpFill) {
      hpFill.style.width = `${hpPct}%`;
      hpFill.setAttribute('role', 'progressbar');
      hpFill.setAttribute('aria-label', 'Santé de la Citadelle');
      hpFill.setAttribute('aria-valuemin', '0');
      hpFill.setAttribute('aria-valuemax', String(this.citadel.maxHp));
      hpFill.setAttribute('aria-valuenow', String(Math.max(0, Math.round(this.citadel.hp))));
    }
    const hpTxt = document.getElementById('citadel-hp-txt'); if (hpTxt) hpTxt.textContent = `${Math.round(this.citadel.hp)} / ${this.citadel.maxHp}`;
    const dangerVignette = document.getElementById('citadel-danger-vignette');
    if (dangerVignette) {
      dangerVignette.dataset.level = hpPct <= 20 ? 'critical' : (hpPct <= 35 ? 'warning' : 'safe');
    }
    const bossHudBar = document.getElementById('boss-hud-bar');
    if (bossHudBar) {
      const activeBoss = this.enemies?.find(e => e.isBoss && !e.dead);
      if (activeBoss) {
        bossHudBar.hidden = false;
        this.syncMissionStatusPosition();
        const bossPhaseNode = document.getElementById('boss-hud-phase');
        const bossNameNode = document.getElementById('boss-hud-name');
        const bossFillNode = document.getElementById('boss-hud-fill');
        const phaseLabel = activeBoss.bossPhase >= 3 ? 'PHASE III' : (activeBoss.bossPhase === 2 ? 'PHASE II' : 'PHASE I');
        if (bossPhaseNode) bossPhaseNode.textContent = phaseLabel;
        if (bossNameNode) bossNameNode.textContent = activeBoss.name || 'MENACE SOUVERAINE';
        if (bossFillNode) bossFillNode.style.width = `${Math.max(0, Math.min(100, (activeBoss.hp / Math.max(1, activeBoss.maxHp)) * 100))}%`;
      } else {
        bossHudBar.hidden = true;
      }
    }

    const affinityPct = this.selectedHero.affinityLvl >= 5 ? 100 : Math.min(100, (this.affinityXp / Math.max(1, this.nextAffinityXp)) * 100);
    const affFill = document.getElementById('affinity-meter-fill');
    if (affFill) {
      affFill.style.width = `${affinityPct}%`;
      affFill.setAttribute('role', 'progressbar');
      affFill.setAttribute('aria-label', `Confiance avec ${this.selectedHero.name}`);
      affFill.setAttribute('aria-valuemin', '0');
      affFill.setAttribute('aria-valuemax', String(Math.max(1, this.nextAffinityXp)));
      affFill.setAttribute('aria-valuenow', String(Math.max(0, Math.round(this.affinityXp))));
    }
    const affLvl = document.getElementById('affinity-lvl-txt'); if (affLvl) affLvl.textContent = `Rang ${this.selectedHero.affinityLvl || 1}`;
    const heroSkillButton = document.getElementById('btn-hero-skill');
    if (heroSkillButton) {
      const reserve = this.selectedHero.id === 'carmilla'
        ? Math.round(Number(this.carmillaStoredCharge) || 0)
        : 0;
      heroSkillButton.textContent = `[E] ${this.selectedHero.abilityName}${reserve > 0 ? ` · RÉSERVE ${reserve}` : ''}`;
      heroSkillButton.classList.toggle('is-ready', this.abilityCooldownTimer <= 0);
      heroSkillButton.dataset.storedCharge = String(reserve);
      if (reserve > 0 && this.abilityCooldownTimer <= 0) {
        heroSkillButton.setAttribute(
          'aria-label',
          `${this.selectedHero.abilityName}, réserve écarlate ${reserve}, prêt`
        );
      }
    }
    const frenzyFill = document.getElementById('frenzy-meter-fill');
    if (frenzyFill) {
      frenzyFill.style.width = `${Math.min(100, (this.frenzyMeter / this.maxFrenzyMeter) * 100)}%`;
      frenzyFill.setAttribute('role', 'progressbar');
      frenzyFill.setAttribute('aria-label', 'Charge Overdrive');
      frenzyFill.setAttribute('aria-valuemin', '0');
      frenzyFill.setAttribute('aria-valuemax', String(this.maxFrenzyMeter));
      frenzyFill.setAttribute('aria-valuenow', String(Math.round(this.frenzyMeter)));
    }
    const overdriveButton = document.getElementById('btn-overdrive');
    if (overdriveButton) {
      const ready = this.frenzyMeter >= this.maxFrenzyMeter && !this.isOverdriveActive;
      overdriveButton.disabled = !ready;
      overdriveButton.setAttribute('aria-label', this.isOverdriveActive ? 'Overdrive actif' : ready ? 'Overdrive prêt, raccourci F' : `Overdrive chargé à ${Math.round(this.frenzyMeter)} pour cent`);
    }
    this.updateThreatReadout();
    this.updateBuildBarAffordability();
  }

  updateWeaponsHUD() {
    const container = document.getElementById('hud-weapons-container'); if (!container) return;
    container.innerHTML = '';
    container.setAttribute('role', 'list');
    container.setAttribute('aria-label', 'Arsenal actif');
    Object.values(this.weapons).forEach(wp => {
      if (wp.level > 0) {
        const card = document.createElement('div');
        card.className = `weapon-card active ${wp.isEvolved ? 'evolved' : ''}`;
        card.setAttribute('role', 'listitem');
        card.setAttribute('aria-label', `${wp.name}, ${wp.isEvolved ? 'évolution maximale' : `niveau ${wp.level}`}`);
        const icon = document.createElement('div');
        icon.className = 'icon';
        const iconImg = document.createElement('img');
        iconImg.src = WEAPONS_DATA[wp.id]?.iconSrc || ['assets', 'icons', 'weapons', `${wp.id}.png`].join('/');
        iconImg.alt = '';
        iconImg.decoding = 'async';
        icon.appendChild(iconImg);
        const level = document.createElement('div');
        level.className = 'lvl';
        level.textContent = wp.isEvolved ? 'MAX' : `N${wp.level}`;
        card.append(icon, level);
        container.appendChild(card);
      }
    });
  }
}

let game;

function activateBootErrorModal(errorModal) {
  if (!errorModal) return;
  document.querySelectorAll('.modal-overlay').forEach(modal => {
    modal.classList.remove('active');
    modal.inert = true;
    modal.setAttribute('aria-hidden', 'true');
  });
  errorModal.classList.add('active');
  errorModal.inert = false;
  errorModal.setAttribute('aria-hidden', 'false');

  const app = document.getElementById('app-container');
  if (app) {
    [...app.children].forEach(child => {
      if (child === errorModal || child.id === 'game-announcer') return;
      child.inert = true;
    });
  }

  const focusable = () => [...errorModal.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')];
  const trapFocus = event => {
    if (!errorModal.classList.contains('active') || event.key !== 'Tab') return;
    const controls = focusable();
    if (!controls.length) {
      errorModal.tabIndex = -1;
      errorModal.focus();
      event.preventDefault();
      return;
    }
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === first || !errorModal.contains(document.activeElement))) {
      last.focus();
      event.preventDefault();
    } else if (!event.shiftKey && (document.activeElement === last || !errorModal.contains(document.activeElement))) {
      first.focus();
      event.preventDefault();
    }
  };
  document.addEventListener('keydown', trapFocus);

  document.getElementById('btn-dismiss-error')?.addEventListener('click', () => {
    document.removeEventListener('keydown', trapFocus);
    if (game && typeof game.returnToMissionBriefing === 'function') {
      game.returnToMissionBriefing();
    } else {
      window.location.reload();
    }
  }, { once: true });

  requestAnimationFrame(() => {
    const firstControl = focusable()[0];
    if (firstControl) firstControl.focus();
    else {
      errorModal.tabIndex = -1;
      errorModal.focus();
    }
  });
}

function bootGame() {
  try {
    if (!game) {
      game = new GameEngine();
      window.game = game;
      game.init();
      // Exposed only as a diagnostic handle for automated release gates and
      // in-browser accessibility smoke tests; gameplay state remains private.
      window.__INFERNAL_CITY_GAME__ = game;

    }
  } catch (error) {
    console.error('Impossible de démarrer Infernal City.', error);
    window.__infernalBootError = error?.stack || String(error);
    const announcer = document.getElementById('game-announcer');
    if (announcer) announcer.textContent = 'Le moteur du jeu n’a pas pu démarrer. Rechargez la page ou consultez la console.';
    const errorModal = document.getElementById('runtime-error-modal');
    const errorMessage = document.getElementById('runtime-error-message');
    if (errorMessage) errorMessage.textContent = `Le moteur n’a pas pu démarrer : ${error?.message || String(error)}`;
    activateBootErrorModal(errorModal);
    document.getElementById('btn-reload-game')?.addEventListener('click', () => window.location.reload(), { once: true });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootGame);
} else {
  bootGame();
}
