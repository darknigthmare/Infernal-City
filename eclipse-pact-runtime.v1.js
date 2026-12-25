// Extension gratuite IV, « Pacte de l’Éclipse » : ralliement des dix Trônes, épilogue de quinze vagues,
// double commandement, renforts de légion et ultimes de duo.
(function installEclipsePact(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityEclipsePactV1) return;

  const ART = root.INFERNAL_CITY_ECLIPSE_ART;
  const PACK = DLC_PACKS.freeExpansions.find(pack => pack.id === 'free_eclipse_pact');
  const ID = 'zenith_judgement';
  const [FIRST_WAVE, FINAL_WAVE] = PACK.wavesRange;
  const TURNING_WAVE = 38;
  const ALLY_GATE = 'abyss_fall';
  const TAU = Math.PI * 2;
  const GOLD = '#fbbf24';
  const PALE = '#fff7c2';
  const RED = '#fb7185';
  // Tenir quatre portes demande deux fois plus de tours que tenir un seul côté.
  const LOADOUT = Object.freeze({ coins: 1500, fourFrontsCoins: 450, level: 18, heroWeaponLevel: 6, otherWeaponLevel: 4, citadelHp: 1.5 });

  // --- Les dix Trônes, alliées --------------------------------------------

  // cooldown et range en secondes et en unités de terrain ; response : sa réponse à la proposition.
  const THRONES = Object.freeze([
    { id: 'xyra', legion: 'bioforge', attack: 'Couvée Assimilante', text: 'Trois larves chercheuses ; leurs cibles subissent +20 % de dégâts.', cooldown: 1.5, range: 340,
      response: '« Vous m’avez démontée sans me jeter. Je veux voir ce que vous bâtissez avec le reste. J’accepte, et je garde mes outils. »' },
    { id: 'ossuary', legion: 'ossuary', attack: 'Levée d’Os', text: 'Relève un garde squelette qui retient l’ennemi sur la route.', cooldown: 5, range: 380,
      response: '« Mes morts ont assez marché contre des vivants. Ils tiendront votre mur, si leurs noms y sont gravés. »' },
    { id: 'nhalzara', legion: 'void', attack: 'Pli du Vide', text: 'Renvoie l’ennemi le plus avancé en arrière, deux fois au plus.', cooldown: 3.2, range: 330,
      response: '« J’ai vu ce qui descend du Zénith. Même le Vide a besoin de quelque chose à entourer. Je viens. »' },
    { id: 'astarra', legion: 'infernal', attack: 'Aura de Braise', text: 'Embrase le sol sous la troupe pendant quatre secondes.', cooldown: 4.2, range: 340,
      response: '« On ne m’offre pas une place. On m’en laisse une, et je la chauffe. Marché conclu, égale à égale. »' },
    { id: 'umbrael', legion: 'shadow', attack: 'Exécution d’Éclipse', text: 'Frappe la cible la plus robuste ; achève les troupes sous 25 % de vie.', cooldown: 2.4, range: 360,
      response: '« Leur lumière ne laisse aucune ombre. Cela me concerne. Je serai là, ne me cherchez pas. »' },
    { id: 'pestifera', legion: 'plague', attack: 'Contagion', text: 'Un poison qui saute sur la voisine à chaque mort.', cooldown: 2.6, range: 340,
      response: '« Un monde stérile, voilà leur projet. Je le prends comme une insulte. Où dois-je semer ? »' },
    { id: 'vexara', legion: 'dreadtide', attack: 'Bordée Dreadtide', text: 'Un obus lourd sur le groupe le plus dense.', cooldown: 3.4, range: 430,
      response: '« Mon pavillon à côté du vôtre, pas dessous. Donnez-moi un secteur et un angle de tir. »' },
    { id: 'kalix', legion: 'quantum', attack: 'Surcharge Quantique', text: 'Un arc qui rebondit sur six ennemis et les fige un instant.', cooldown: 2.4, range: 330,
      response: '« J’ai simulé mon refus. Vous perdez, et moi aussi. J’ai préféré l’autre branche. »' },
    { id: 'malika', legion: 'ash', attack: 'Mirages de Sable', text: 'Un mirage posé sur la route attire l’ennemi et explose.', cooldown: 7, range: 360,
      response: '« Vous ne m’avez rien promis. C’est la première offre honnête depuis neuf siècles. J’accepte. »' },
    { id: 'noctis', legion: 'nightmare', attack: 'Berceuse Noire', text: 'Endort les trois troupes les plus avancées.', cooldown: 4.4, range: 340,
      response: '« Le Zénith ne rêve pas. J’ai essayé d’entrer : il n’y a rien. Gardons un monde où l’on dort. »' }
  ].map(Object.freeze));
  const throneById = Object.fromEntries(THRONES.map(entry => [entry.id, entry]));

  // Une escouade par légion : effectif, résistance, coup, vitesse, et un trait qui la distingue.
  const LEGIONS = Object.freeze([
    { id: 'bioforge', name: 'Bioforge', units: ['bioforge_hound', 'bioforge_scarab'], count: 5, hp: 420, damage: 90, speed: 130, trait: 'se soigne en frappant' },
    { id: 'ossuary', name: 'Ossuaire', units: ['ossuary_bone_thrall', 'ossuary_sarcophagus_knight'], count: 5, hp: 460, damage: 80, speed: 105, trait: 'se relève une fois' },
    { id: 'void', name: 'Vide', units: ['void_phasewalker', 'void_mote'], count: 5, hp: 380, damage: 85, speed: 135, trait: 'ralentit ce qu’elle touche' },
    { id: 'infernal', name: 'Géhenne', units: ['infernal_gehenna_guard', 'infernal_cinder_hound'], count: 4, hp: 560, damage: 105, speed: 120, trait: 'frappe plus fort blessée' },
    { id: 'shadow', name: 'Ombre', units: ['shadow_blinkblade', 'shadow_shardling'], count: 5, hp: 330, damage: 85, speed: 170, trait: 'premier coup quadruplé' },
    { id: 'plague', name: 'Peste', units: ['plague_pustule_bearer', 'plague_miasma_rat'], count: 6, hp: 370, damage: 60, speed: 115, trait: 'empoisonne' },
    { id: 'dreadtide', name: 'Dreadtide', units: ['dreadtide_abyss_harpooner', 'dreadtide_reef_cutlass'], count: 5, hp: 360, damage: 95, speed: 110, reach: 190, trait: 'tire à distance' },
    { id: 'quantum', name: 'Quantique', units: ['quantum_qubit_drone', 'quantum_lag_runner'], count: 6, hp: 280, damage: 70, speed: 190, trait: 'frappe deux cibles' },
    { id: 'ash', name: 'Cendre', units: ['ash_cinder_dervish', 'ash_ember_wisp'], count: 5, hp: 380, damage: 75, speed: 140, trait: 'éclabousse de braise' },
    { id: 'nightmare', name: 'Cauchemar', units: ['nightmare_dream_claw', 'nightmare_screaming_sleepwalker'], count: 5, hp: 390, damage: 80, speed: 125, trait: 'endort au premier contact' }
  ].map(Object.freeze));
  const legionById = Object.fromEntries(LEGIONS.map(entry => [entry.id, entry]));
  const CALL = Object.freeze({ cooldown: 38, first: 6, life: 22, engage: 460 });

  // --- L’Architecture Zéro ------------------------------------------------

  // base : l’unité du jeu dont elle hérite l’échelle de vague, la difficulté et les mutateurs.
  const UNITS = Object.freeze([
    { id: 'zenith_drone', name: 'Prisme Veilleur', base: 'swarmer', role: 'link', size: 62, stats: { hp: 300, speed: 78, damage: 6, reward: 1, radius: 13 },
      behaviour: 'Relié à deux voisins, il encaisse 35 % de moins.', counter: 'Dispersez l’essaim : dégâts de zone, recul.' },
    { id: 'zenith_lancer', name: 'Lancière d’Aube', base: 'runner', role: 'charge', size: 72, stats: { hp: 640, speed: 88, damage: 14, reward: 2, radius: 15 },
      behaviour: 'S’arrête, vise, puis charge en ligne.', counter: 'Un étourdissement pendant la visée annule la charge.' },
    { id: 'zenith_bastion', name: 'Rempart d’Ivoire', base: 'brute', role: 'guard', size: 80, radius: 115, stats: { hp: 3155, speed: 40, damage: 32, reward: 8, radius: 25 },
      behaviour: 'Prend sur lui la moitié des dégâts de la troupe proche.', counter: 'Tuez-le d’abord, ou étourdissez-le.' },
    { id: 'zenith_weaver', name: 'Tisseuse de Lumière', base: 'brute', role: 'heal', size: 76, stats: { hp: 1655, speed: 46, damage: 14, reward: 6, radius: 20 },
      cast: { first: 2, cooldown: 3.2, windup: 1.1, range: 230, heal: 0.24 },
      behaviour: 'Recoud l’alliée la plus blessée à portée.', counter: 'Coupez le fil : un étourdissement rompt le soin.' },
    { id: 'zenith_eraser', name: 'Effaceuse', base: 'brute', role: 'silence', size: 80, stats: { hp: 1500, speed: 48, damage: 18, reward: 7, radius: 18 },
      cast: { first: 1.5, cooldown: 5.4, windup: 1.5, range: 300, radius: 58, disable: 2.8 },
      behaviour: 'Annonce un cercle, puis éteint les tours prises dedans.', counter: 'Étourdissez-la pendant le cercle.' },
    { id: 'zenith_fractal', name: 'Fractale', base: 'brute', role: 'split', size: 78, stats: { hp: 1810, speed: 56, damage: 20, reward: 6, radius: 21 },
      behaviour: 'Se brise en trois Prismes à sa mort.', counter: 'Gardez une défense de zone derrière la première ligne.' },
    { id: 'zenith_phaser', name: 'Pèlerine Blanche', base: 'runner', role: 'phase', size: 72, stats: { hp: 810, speed: 104, damage: 13, reward: 3, radius: 15 },
      cast: { cooldown: 2.2, seconds: 1.1 },
      behaviour: 'Disparaît une seconde sur trois : les tours la perdent.', counter: 'Zones au sol, gardes alliées et tirs rapides à sa sortie.' },
    { id: 'zenith_mortar', name: 'Obusier Céleste', base: 'brute', role: 'siege', size: 82, stats: { hp: 2000, speed: 44, damage: 24, reward: 9, radius: 22 },
      cast: { first: 1, cooldown: 4, windup: 1.6, range: 400, radius: 62, damage: 46, citadel: 13, halt: 400, shots: 3, step: 95 },
      behaviour: 'S’ancre au loin et bombarde ; avance tous les trois tirs.', counter: 'Longue portée, renforts de légion, capacité d’héroïne.' },
    { id: 'zenith_vigil', name: 'Vigie Ailée', base: 'flying', role: 'fury', size: 74, stats: { hp: 825, speed: 96, damage: 13, reward: 4, radius: 17 },
      behaviour: 'Vole ; sous la moitié de sa vie, elle fonce.', counter: 'Achevez-la d’une salve plutôt qu’à petit feu.' },
    { id: 'zenith_anchor', name: 'Ancre des Heures', base: 'brute', role: 'haste', size: 78, radius: 150, stats: { hp: 2310, speed: 44, damage: 18, reward: 8, radius: 23 },
      behaviour: 'Presse la marche de la troupe dans son anneau (+40 %).', counter: 'Éloignez-la de sa colonne, ou étourdissez-la.' },
    { id: 'zenith_charge', name: 'Charge d’Antimatière', base: 'runner', role: 'bomb', size: 72, stats: { hp: 965, speed: 74, damage: 26, reward: 3, radius: 17 },
      cast: { windup: 0.8, radius: 96, damage: 44, disable: 1.2, share: 0.9 },
      behaviour: 'Explose après sa mort et blesse tout le monde.', counter: 'Abattez-la au milieu des siens, loin de vos tours.' },
    { id: 'zenith_mirror', name: 'Miroir Blanc', base: 'brute', role: 'mirror', size: 78, stats: { hp: 2155, speed: 42, damage: 20, reward: 8, radius: 21 },
      cast: { first: 1.5, cooldown: 4.6, seconds: 1.8, range: 330, radius: 52, windup: 0.8 },
      behaviour: 'Lève sa glace : absorbe tout, puis renvoie sur une tour.', counter: 'Un étourdissement brise la glace et annule le renvoi.' }
  ].map(Object.freeze));
  const unitById = Object.fromEntries(UNITS.map(entry => [entry.id, entry]));

  const pattern = (type, count, speed, damage, cooldownMs) => Object.freeze({ type, count, speed, damage, cooldownMs });
  const boss = (id, name, title, age, color, stats, rewards, signatureName, counterplay, phases) => Object.freeze({
    id, name, title, age, isAdult: true, color, traits: ['boss', 'zenith'],
    stats: Object.freeze(stats), rewards: Object.freeze(rewards), counterplay,
    signature: Object.freeze({ mechanic: 'zenith_signature', name: signatureName }),
    recruitment: Object.freeze({ available: false }),
    phases: Object.freeze(phases.map(([phaseName, threshold, shots, cast], index) => Object.freeze({
      number: index + 1, threshold, name: phaseName, pattern: shots, cast: Object.freeze(cast)
    })))
  });
  const BOSSES = Object.freeze([
    boss('general_equerre', 'Générale Équerre', 'Première Générale · La Mesure', 44, '#fde68a',
      { hp: 30950, speed: 40, damage: 60, reward: 70, radius: 40 }, { score: 2600, coins: 70, xp: 420, metaCoins: 20 }, 'Tracé Régulateur',
      'Ses traits visent vos tours les plus chères : gardez de quoi réparer et étourdir.', [
        ['Premier Trait', 1, pattern('aimed', 4, 220, 14, 2200), { kind: 'lattice', cooldown: 6, windup: 1.7, count: 1, width: 24, damage: 40, disable: 1.2 }],
        ['Trait Croisé', 0.66, pattern('aimed', 5, 230, 15, 2100), { kind: 'lattice', cooldown: 6, windup: 1.7, count: 2, width: 24, damage: 42, disable: 1.4 }],
        ['Épure', 0.33, pattern('spiral', 9, 190, 14, 2000), { kind: 'lattice', cooldown: 5.4, windup: 1.6, count: 3, width: 22, damage: 44, disable: 1.4 }]
      ]),
    boss('general_solstice', 'Générale Solstice', 'Deuxième Générale · L’Heure', 51, '#fdba74',
      { hp: 33850, speed: 38, damage: 64, reward: 80, radius: 42 }, { score: 3000, coins: 75, xp: 460, metaCoins: 24 }, 'Heure Rendue',
      'Elle rappelle les mortes là où elles sont tombées : nettoyez ces halos avant la fin du décompte.', [
        ['Midi', 1, pattern('ring', 9, 185, 14, 2300), { kind: 'recall', cooldown: 8, windup: 2, count: 4, hp: 0.5 }],
        ['Heure Rendue', 0.66, pattern('aimed', 5, 225, 16, 2200), { kind: 'recall', cooldown: 8, windup: 2, count: 6, hp: 0.5 }],
        ['Minuit Blanc', 0.33, pattern('spiral', 10, 195, 15, 2000), { kind: 'recall', cooldown: 7, windup: 1.8, count: 7, hp: 0.6 }]
      ]),
    boss('general_nadir', 'Générale Nadir', 'Troisième Générale · Le Contre-Jour', 38, '#c4b5fd',
      { hp: 36000, speed: 42, damage: 68, reward: 90, radius: 42 }, { score: 3400, coins: 85, xp: 500, metaCoins: 28 }, 'Gardes Liées',
      'Tant qu’une garde liée tient, Nadir encaisse à peine. Coupez les liens d’abord.', [
        ['Pénombre', 1, pattern('aimed', 5, 230, 16, 2200), { kind: 'ward', cooldown: 15, windup: 1.2, units: ['zenith_mirror', 'zenith_mirror'] }],
        ['Contre-Jour', 0.66, pattern('ring', 11, 195, 16, 2200), { kind: 'eclipse', cooldown: 7, windup: 1.8, count: 3, radius: 78, damage: 40, disable: 1.8 }],
        ['Totalité', 0.33, pattern('spiral', 11, 200, 16, 2000), { kind: 'ward', cooldown: 14, windup: 1.2, units: ['zenith_bastion', 'zenith_mirror'] }]
      ]),
    boss('architect_zero', PACK.superiorEnemyFaction.finalBoss.name, 'Conscience du Zénith', 60, '#fef3c7',
      { hp: 70550, speed: 40, damage: 90, reward: 160, radius: 44 }, { score: 6000, coins: 160, xp: 700, metaCoins: 60 }, 'Page Blanche',
      'Quatre phases, quatre réponses : réparer, répartir vos tours, couper les liens, puis tout donner contre le décompte.', [
        ['Le Plan', 1, pattern('aimed', 5, 230, 16, 2200), { kind: 'lattice', cooldown: 6, windup: 1.7, count: 2, width: 26, damage: 44, disable: 1.4 }],
        ['L’Effacement', 0.75, pattern('ring', 12, 195, 16, 2300), { kind: 'sector', cooldown: 8, windup: 2.6, radius: 470, damage: 22, disable: 3 }],
        ['La Symétrie', 0.5, pattern('spiral', 12, 200, 17, 2200), { kind: 'ward', cooldown: 15, windup: 1.3, units: ['zenith_bastion', 'zenith_bastion'] }],
        ['Page Blanche', 0.25, pattern('aimed', 7, 240, 17, 2300), { kind: 'reset', cooldown: 7, windup: 9, share: 0.07, citadel: 0.2, disable: 2 }]
      ])
  ]);
  const bossById = Object.fromEntries(BOSSES.map(entry => [entry.id, entry]));

  // [type, effectif, cadence ms, délai ms, routes]
  const wave = (number, name, story, reward, troopHp, groups, bossId = null) => Object.freeze({
    number, name, story, reward, troopHp,
    intermissionMs: bossId ? 9000 : 7000,
    bosses: Object.freeze(bossId ? [bossId] : []),
    groups: Object.freeze(groups.map(([type, count, intervalMs, delayMs, routePattern]) => (
      Object.freeze({ type: `zenith_${type}`, count, intervalMs, delayMs, routePattern })
    )))
  });
  const WAVES = Object.freeze([
    wave(31, 'Le Ciel se Mesure', 'Des prismes descendent en silence et relèvent la ville comme un plan. Personne n’a tiré le premier.', 120, 0.9, [
      ['drone', 44, 300, 0, [0, 2]], ['drone', 26, 370, 5000, [1, 3]]
    ]),
    wave(32, 'La Ligne Droite', 'Elles ne contournent rien. Une lancière vise, s’arrête, puis traverse. Étourdissez-la pendant la visée.', 125, 1.0, [
      ['drone', 39, 300, 0, [1, 3]], ['lancer', 23, 660, 2500, [0, 2]]
    ]),
    wave(33, 'Murs Contre Murs', 'Un mur blanc marche devant la troupe et souffre à sa place. Astarra propose de le chauffer.', 130, 1.1, [
      ['bastion', 6, 2260, 0, [0, 1]], ['drone', 44, 280, 1200, [0, 1]], ['vigil', 18, 490, 6000, [3, 2]]
    ]),
    wave(34, 'Première Générale', 'Équerre trace un trait entre elle et ce que vous avez bâti de plus cher. Le trait coupe.', 175, 1.15, [
      ['lancer', 18, 700, 0, [1, 3]], ['drone', 39, 300, 1500, [0, 2]], ['fractal', 6, 1740, 4000, [2, 3]]
    ], 'general_equerre'),
    wave(35, 'Points de Suture', 'Les tisseuses recousent ce que nous déchirons. Pestifera demande qu’on les lui laisse.', 135, 1.26, [
      ['weaver', 8, 1740, 1500, [0, 2]], ['fractal', 12, 1130, 0, [0, 2]], ['drone', 39, 300, 5000, [1, 3]]
    ]),
    wave(36, 'Le Silence des Tours', 'Un cercle, une seconde et demie, puis plus rien. Les effaceuses n’aiment pas le bruit de vos canons.', 140, 1.38, [
      ['eraser', 9, 1650, 1500, [1, 3]], ['lancer', 23, 610, 0, [0, 2]], ['drone', 42, 280, 4500, [1, 3]]
    ]),
    wave(37, 'Pèlerines', 'Elles entrent et sortent de nos relevés. Umbrael les suit à l’oreille, amusée pour la première fois.', 145, 1.49, [
      ['phaser', 34, 450, 0, [0, 1, 2, 3]], ['vigil', 23, 450, 3500, [2, 0]], ['bastion', 6, 1910, 5500, [1, 3]]
    ]),
    wave(38, 'Deuxième Générale', 'Solstice tient l’heure de chaque mort. Quand elle la rend, ils se relèvent. Kali-X veut sa montre.', 185, 1.49, [
      ['fractal', 10, 1300, 0, [0, 2]], ['drone', 42, 280, 1500, [1, 3]], ['weaver', 5, 2090, 4500, [1, 3]]
    ], 'general_solstice'),
    wave(39, 'L’Heure Pressée', 'Leurs ancres tirent le temps par la manche. Toute la colonne court, sauf ce que Nhal’Zara replie.', 150, 1.68, [
      ['anchor', 8, 1830, 0, [0, 2]], ['lancer', 26, 560, 800, [0, 2]], ['drone', 44, 260, 4500, [1, 3]]
    ]),
    wave(40, 'Astronomie de Siège', 'Des trépieds se plantent hors de portée et corrigent leur tir. Vexara, vexée, appelle cela du plagiat.', 155, 1.81, [
      ['mortar', 9, 1740, 0, [1, 3]], ['bastion', 6, 2000, 1500, [1, 3]], ['phaser', 29, 490, 4000, [0, 2]]
    ]),
    wave(41, 'Antimatière', 'Elles envoient des bombes au milieu des leurs. Laissez-les faire, puis tirez au bon moment.', 160, 1.95, [
      ['charge', 23, 710, 0, [0, 1, 2, 3]], ['drone', 57, 230, 800, [0, 1, 2, 3]], ['fractal', 10, 1300, 6000, [2, 0]]
    ]),
    wave(42, 'Troisième Générale', 'Nadir ne projette pas d’ombre, elle la porte. Coupez les liens de ses gardes : elle cessera d’être un mur.', 195, 1.86, [
      ['phaser', 23, 540, 0, [0, 2]], ['charge', 13, 960, 1500, [1, 3]], ['vigil', 23, 450, 4000, [3, 1]]
    ], 'general_nadir'),
    wave(43, 'Galerie des Glaces', 'Vos obus reviennent. Malika rit : elle sait depuis longtemps qu’un reflet se trompe.', 170, 2.16, [
      ['mirror', 10, 1480, 0, [0, 2]], ['eraser', 8, 1740, 2000, [1, 3]], ['lancer', 29, 520, 3500, [0, 1, 2, 3]]
    ]),
    wave(44, 'Tout le Plan', 'Le Zénith cesse de mesurer et envoie tout ce qu’il a tracé. Les dix légions se tiennent devant la porte.', 175, 2.23, [
      ['drone', 52, 230, 0, [0, 1, 2, 3]], ['bastion', 8, 1830, 1000, [0, 2]], ['anchor', 5, 2260, 2000, [1, 3]],
      ['weaver', 6, 1910, 3000, [0, 2]], ['mortar', 5, 2260, 4500, [1, 3]], ['vigil', 26, 400, 7000, [2, 0]]
    ]),
    wave(45, 'Le Jugement du Zénith', 'L’Architecte vient en personne effacer la page. Haven et l’Abîme y ont signé ensemble : qu’il essaie.', 240, 1.96, [
      ['drone', 42, 300, 0, [0, 2]], ['fractal', 9, 1480, 1500, [1, 3]], ['charge', 10, 1130, 3500, [0, 2]], ['eraser', 5, 2260, 5000, [1, 3]]
    ], 'architect_zero')
  ]);
  const waveByNumber = new Map(WAVES.map(entry => [entry.number, entry]));

  const CAMPAIGN = Object.freeze({
    id: ID,
    name: PACK.actName,
    description: 'Les dix Trônes ralliés et Haven contre L’Architecture Zéro : quinze vagues, trois Générales, puis l’Architecte en quatre phases. '
      + `Départ à la vague ${FIRST_WAVE} avec ${LOADOUT.coins} Bio-Coins (+${LOADOUT.fourFrontsCoins} sur une carte à quatre fronts), une Citadelle blindée (+50 %) et un arsenal de niveau ${LOADOUT.level}. `
      + 'Placez une ou deux souveraines, puis appelez leurs légions en renfort.',
    firstWave: FIRST_WAVE,
    finalWave: FINAL_WAVE,
    finalBossName: PACK.superiorEnemyFaction.finalBoss.name,
    completionRewards: Object.freeze({ score: 15000, metaCoins: 500 })
  });
  const CG = 'assets/vn/cg/';
  const STORY = Object.freeze({
    briefing: {
      id: 'zenith_briefing', src: `${CG}ten-thrones-conclusion-v1.webp`,
      alt: 'Les dix souveraines et les Valkyries adultes de Haven, réunies sous le même ciel.',
      eyebrow: 'ÉPILOGUE · BRIEFING', title: 'Le Jugement du Zénith',
      description: 'La porte de l’Abîme s’est refermée, et quelque chose l’a remarqué. Au-dessus des nuages, L’Architecture Zéro '
        + 'relève les villes, les légions et les tombes, puis les efface pour repartir d’une page propre. Elle ne fait aucune différence entre '
        + 'Haven et ses anciennes ennemies. Les dix Trônes non plus, désormais. Choisissez vos Commandantes de Secteur et bâtissez avant l’alerte.'
    },
    turning: {
      id: 'zenith_turning', src: `${CG}villains/kalix-intro-v1.webp`,
      alt: 'Kali-X, souveraine quantique adulte, devant ses calculs.',
      eyebrow: `VAGUE ${TURNING_WAVE} · LA MONTRE DE SOLSTICE`, title: 'Le défaut du plan',
      description: 'Kali-X a ouvert la montre de la Générale. Le Zénith efface ce qui se répète, jamais ce qui change d’avis : il n’a pas de '
        + 'case pour dix ennemies devenues alliées. Voilà pourquoi il se presse. Encore sept vagues, et il devra descendre lui-même.'
    },
    endingTitle: 'LA PAGE RESTE ÉCRITE',
    ending: 'L’Architecte Zéro a reposé son compas. Il ne s’est pas rendu : il a simplement cessé de comprendre ce qu’il mesurait. '
      + 'Les prismes remontent, éteints, et le ciel redevient un ciel. Sur le mur de Haven, dix noms sont gravés à côté des vôtres. '
      + 'Aucune n’a juré fidélité. Toutes sont encore là ce matin.'
  });

  // --- Accès et état ------------------------------------------------------

  const alliesOf = engine => (Array.isArray(engine.alliedThrones) ? engine.alliedThrones : []);
  const isAllied = (engine, id) => alliesOf(engine).includes(id);
  const canRally = engine => Boolean(engine.completedCampaignIds?.has(ALLY_GATE));
  const isUnlocked = engine => THRONES.every(({ id }) => isAllied(engine, id));
  const lockText = engine => (canRally(engine)
    ? `Ralliez les dix Trônes (${alliesOf(engine).length}/${THRONES.length})`
    : 'Terminez l’Acte III, puis ralliez les dix Trônes');

  // Le commandement survit à la victoire : le mode sans fin garde souveraines et renforts.
  const commanding = engine => engine.activeCampaignId === ID
    && (engine.runMode === 'campaign' || engine.runMode === 'endless')
    && !engine.isTowerMode && !engine.dailyChallenge && !engine.activeBossHuntId;
  const inEpilogue = engine => commanding(engine) && engine.runMode === 'campaign' && !engine.endlessMode;
  // Les duos valent en campagne ; défi quotidien, Tour, traques et Assaut Inversé restent tels quels.
  const duoAllowed = engine => ['campaign', 'endless'].includes(engine.runMode)
    && !engine.isTowerMode && !engine.dailyChallenge && !engine.activeBossHuntId && !engine.dlcRun;

  const freshRun = () => ({ sovereigns: [], posted: '', squads: [], strikes: [], fallen: [], fx: [], cooldown: CALL.first, duo: null, clock: 0, seen: {} });
  const runOf = engine => {
    if (!engine.eclipseRun) engine.eclipseRun = freshRun();
    return engine.eclipseRun;
  };

  // Tolère une sauvegarde absente, ancienne ou abîmée.
  function cleanCommand(value, allied) {
    const source = value && typeof value === 'object' ? value : {};
    const seen = new Set();
    const posts = (Array.isArray(source.posts) ? source.posts : []).flatMap(post => {
      if (!throneById[post?.id] || !allied.includes(post.id) || seen.has(post.id)) return [];
      seen.add(post.id);
      return [{ id: post.id, sector: Math.max(0, Math.min(3, Math.floor(Number(post.sector)) || 0)) }];
    }).slice(0, 2);
    return { posts, legion: Object.hasOwn(legionById, source.legion) ? source.legion : LEGIONS[0].id };
  }
  const commandOf = engine => {
    if (!engine.eclipseCommand) engine.eclipseCommand = cleanCommand(null, []);
    return engine.eclipseCommand;
  };

  const baseSave = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createEclipseSaveData() {
    const data = baseSave.call(this);
    return {
      ...data,
      recruitedBosses: [...new Set([...(data.recruitedBosses || []), ...alliesOf(this)])],
      eclipseCommand: cleanCommand(commandOf(this), alliesOf(this))
    };
  };
  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadEclipseProgress() {
    this.alliedThrones = [];
    this.eclipseCommand = null;
    const result = baseLoad.call(this);
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null');
      const recruited = Array.isArray(saved?.recruitedBosses) ? saved.recruitedBosses : [];
      this.alliedThrones = THRONES.map(({ id }) => id).filter(id => recruited.includes(id));
      this.eclipseCommand = cleanCommand(saved?.eclipseCommand, this.alliedThrones);
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };

  const baseCapture = proto.captureGameplayState;
  proto.captureGameplayState = function captureEclipseState() {
    return { ...baseCapture.call(this), eclipseRun: this.eclipseRun || null };
  };
  const baseRestoreState = proto.restoreGameplayState;
  proto.restoreGameplayState = function restoreEclipseState(state) {
    const result = baseRestoreState.call(this, state);
    if (result) this.eclipseRun = state.eclipseRun || null;
    return result;
  };

  const baseDefinition = proto.getCampaignDefinition;
  proto.getCampaignDefinition = function getEclipseDefinition(...args) {
    const id = args.length ? args[0] : this.activeCampaignId;
    return id === ID ? CAMPAIGN : baseDefinition.apply(this, args);
  };
  const baseBoss = proto.getBossDefinition;
  proto.getBossDefinition = function getEclipseBoss(type) {
    return Object.hasOwn(bossById, type) ? bossById[type] : baseBoss.call(this, type);
  };
  const baseFlying = proto.isEnemyFlying;
  proto.isEnemyFlying = function isEclipseFlying(enemy) {
    return enemy?.eclipseRole === 'fury' || baseFlying.call(this, enemy);
  };

  // --- Ralliement ---------------------------------------------------------

  const baseRecruit = proto.triggerBossRecruitModal;
  proto.triggerBossRecruitModal = function proposeThroneAlliance(bossId) {
    const throne = Object.hasOwn(throneById, bossId) ? throneById[bossId] : null;
    if (!throne) return baseRecruit.call(this, bossId);
    if (!canRally(this) || isAllied(this, bossId)) return undefined;
    const definition = this.getBossDefinition(bossId);
    const set = (id, values) => Object.assign(document.getElementById(id) || {}, values);
    set('recruit-boss-name', { textContent: `${definition.name} · ${definition.title}` });
    set('recruit-boss-img', { src: definition.portrait, alt: `${definition.name}, souveraine adulte de ${definition.age} ans` });
    set('recruit-boss-response', { textContent: 'Une alliance militaire entre égales, sans droit romantique. Elle garde son nom, sa légion et sa liberté de partir.' });
    set('btn-recruit-yes', {
      onclick: () => {
        this.rallyThrone(bossId);
        this.closeModal('boss-recruit-modal', false);
        if (document.getElementById('eclipse-table-modal')?.classList.contains('active')) this.openEclipseTable(throne.response);
        else this.focusBattlefield();
      }
    });
    this.openModal('boss-recruit-modal');
    return undefined;
  };

  proto.rallyThrone = function rallyThrone(id) {
    if (!Object.hasOwn(throneById, id) || !canRally(this) || isAllied(this, id)) return false;
    this.alliedThrones = [...alliesOf(this), id];
    const { posts } = commandOf(this);
    // Les deux premières ralliées prennent un poste ; tout reste modifiable à la Table.
    if (posts.length < 2) posts.push({ id, sector: posts.length ? 2 : 0 });
    this.unlockAchievement('recruiter');
    // Rafraîchir la liste des campagnes sans toucher au choix de tutoriel déjà fait.
    const tutorial = document.getElementById('guided-tutorial-toggle');
    const guided = tutorial?.checked;
    this.syncProgressionBriefing?.();
    if (tutorial) tutorial.checked = guided;
    this.saveProgress();
    audio.playAbility();
    this.showFeedback(throneById[id].response, GOLD);
    if (isUnlocked(this)) this.announce(`Les dix Trônes sont ralliés. ${CAMPAIGN.name} est disponible.`);
    return true;
  };

  // --- Vagues -------------------------------------------------------------

  const baseConfigure = proto.configureWave;
  proto.configureWave = function configureEclipseWave(number, options = {}) {
    const first = inEpilogue(this) && !options.towerMode ? FIRST_WAVE : 1;
    return baseConfigure.call(this, Math.max(first, number), options);
  };

  const baseQueue = proto.buildWaveSpawnQueue;
  proto.buildWaveSpawnQueue = function buildEclipseQueue(waveNumber = this.wave) {
    const definition = inEpilogue(this) ? waveByNumber.get(Number(waveNumber)) : null;
    if (!definition) return baseQueue.call(this, waveNumber);
    this.activeWaveDefinition = definition;
    const routeCount = Math.max(1, this.spawnRoutes.length);
    const queue = definition.groups.flatMap(group => (
      Array.from({ length: this.getAdjustedWaveGroupCount(group) }, (_, index) => {
        const routeIndex = group.routePattern[index % group.routePattern.length] % routeCount;
        return {
          type: group.type, routeIndex,
          atMs: group.delayMs + (index * group.intervalMs) + (this.spawnRoutes[routeIndex]?.cadenceOffsetMs || 0)
        };
      })
    )).sort((left, right) => left.atMs - right.atMs);
    // Elle entre au milieu de sa troupe : les défenses ne peuvent pas l’attendre à vide.
    const middle = queue[Math.floor(queue.length / 2)].atMs;
    definition.bosses.forEach(type => queue.push({ type, routeIndex: 0, atMs: middle, boss: true }));
    return queue.sort((left, right) => left.atMs - right.atMs);
  };

  const baseWaveDefinition = proto.getProfessionalWaveDefinition;
  proto.getProfessionalWaveDefinition = function getEclipseWaveDefinition(number) {
    return inEpilogue(this) ? waveByNumber.get(Number(number)) || null : baseWaveDefinition.call(this, number);
  };
  const baseDescribe = proto.describeProfessionalWave;
  proto.describeProfessionalWave = function describeEclipseWave(number) {
    if (!inEpilogue(this)) return baseDescribe.call(this, number);
    const target = Math.max(FIRST_WAVE, Number(number) || FIRST_WAVE);
    const definition = waveByNumber.get(target);
    if (!definition || this.getActiveRunMutators().some(mutator => mutator.modifiers?.hiddenWavePreview === true)) return baseDescribe.call(this, target);
    const totals = new Map();
    definition.groups.forEach(group => totals.set(group.type, (totals.get(group.type) || 0) + this.getAdjustedWaveGroupCount(group)));
    const troops = [...totals].map(([type, count]) => `${count} ${unitById[type].name}`);
    const leader = definition.bosses.map(id => bossById[id].name);
    return `Vague ${target} · ${definition.name} · ${[...troops, ...leader].join(', ')}`;
  };

  const baseSpawn = proto.spawnEnemy;
  proto.spawnEnemy = function spawnEclipseEnemy(type, routeIndex, options = {}) {
    const unit = Object.hasOwn(unitById, type) ? unitById[type] : null;
    const lord = Object.hasOwn(bossById, type);
    if (!unit && !lord) return baseSpawn.call(this, type, routeIndex, options);
    const definition = inEpilogue(this) ? waveByNumber.get(this.wave) : null;
    if (lord) {
      const enemy = baseSpawn.call(this, type, routeIndex, options);
      if (enemy) enemy.eclipseBoss = { cooldown: 2, windup: 0, total: 1, hold: 0, reset: null };
      return enemy;
    }
    const enemy = baseSpawn.call(this, unit.base, routeIndex, {
      ...options, hpMultiplier: (Number(options.hpMultiplier) || 1) * (definition?.troopHp || 1)
    });
    if (!enemy) return enemy;
    const base = EXPANSION.enemyDefinitions[unit.base].stats;
    enemy.maxHp *= unit.stats.hp / base.hp;
    enemy.hp = enemy.maxHp;
    enemy.speed *= unit.stats.speed / base.speed;
    enemy.baseSpeed *= unit.stats.speed / base.speed;
    enemy.damage *= unit.stats.damage / base.damage;
    Object.assign(enemy, {
      type, name: unit.name, color: '#fde68a', radius: unit.stats.radius, authoredReward: unit.stats.reward, traits: ['zenith'],
      eclipseRole: unit.role, eclipseCast: { cooldown: unit.cast?.first ?? unit.cast?.cooldown ?? 1.2, windup: 0, active: 0, stock: 0, shots: 0, target: null }
    });
    if (this.hasEnteredAdultExperience) this.ensureEnemySprite(type);
    const run = runOf(this);
    if (!run.seen[type] && definition) {
      run.seen[type] = true;
      this.showTacticalBanner('SIGNATURE DU ZÉNITH', unit.name.toUpperCase(), `${unit.behaviour} ${unit.counter}`, 'amber', 5200);
    }
    return enemy;
  };

  // --- Frappes annoncées --------------------------------------------------

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const inArena = (engine, point) => point.x >= 0 && point.x <= engine.worldWidth && point.y >= 0 && point.y <= engine.worldHeight;
  const living = engine => engine.enemies.filter(enemy => !enemy.dead);
  const hostile = enemy => !enemy.dead && !(enemy.convertedTimer > 0);
  const priciest = engine => engine.placedTowers.slice().sort((a, b) => (b.investedCost || 0) - (a.investedCost || 0));
  const angleGap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

  function strike(run, options) { run.strikes.push({ total: options.delay, ...options }); }
  function strikeHits(engine, zone, point, margin = 0) {
    if (zone.wedge !== undefined) {
      return distance(zone, point) <= zone.radius + margin
        && angleGap(Math.atan2(point.y - zone.y, point.x - zone.x), zone.wedge) <= Math.PI / 4;
    }
    return zone.x2 === undefined
      ? distance(zone, point) <= zone.radius + margin
      : engine.distToSegment(point, zone, { x: zone.x2, y: zone.y2 }) <= zone.width + margin;
  }
  function hurtTower(engine, tower, damage, disable) {
    if (tower.ultimateInvulnerableTimer > 0) return;
    if (disable > 0) tower.disabledTimer = Math.max(Number(tower.disabledTimer) || 0, disable);
    if (!(damage > 0)) return;
    tower.hp -= damage;
    engine.addFloatingText(`-${Math.round(damage)}`, tower.x, tower.y - 24, '#fca5a5');
    if (tower.hp > 0) return;
    engine.placedTowers = engine.placedTowers.filter(entry => entry !== tower);
    engine.showFeedback(`${tower.name} détruite.`, '#ef4444');
  }
  function hurtCitadel(engine, damage) {
    if (damage > 0 && !engine.isOverdriveActive && engine.invincibleTimer <= 0) engine.damageCitadel(Math.round(damage));
  }
  function fx(run, entry) {
    if (run.fx.length > 60) run.fx.shift();
    run.fx.push({ total: entry.life, ...entry });
  }
  function resolveStrike(engine, run, zone) {
    if (zone.recall) {
      const enemy = engine.spawnEnemy(zone.recall.type, zone.recall.routeIndex, {
        x: zone.x, y: zone.y, waypointIndex: zone.recall.waypointIndex, hpMultiplier: zone.hp, countForWave: false
      });
      if (enemy) enemy.eclipseRecalled = true;
      return;
    }
    if (zone.friendly || zone.share) {
      living(engine).forEach(enemy => {
        if (strikeHits(engine, zone, enemy, enemy.radius)) engine.damageEnemy(enemy, zone.friendly ? zone.damage : zone.share);
      });
    }
    if (!zone.friendly) {
      engine.placedTowers.slice().forEach(tower => {
        if (strikeHits(engine, zone, tower)) hurtTower(engine, tower, zone.damage, zone.disable);
      });
      // Une souveraine ne tombe pas : la frappe la fait taire un moment.
      run.sovereigns.forEach(queen => {
        if (strikeHits(engine, zone, queen, 16)) queen.silenced = Math.max(queen.silenced, 1.5 + ((zone.disable || 0) * 0.5));
      });
      if (zone.citadel && strikeHits(engine, zone, engine.citadel, engine.citadel.radius)) hurtCitadel(engine, zone.citadel);
    }
    if (zone.wedge === undefined) {
      fx(run, { kind: 'ring', x: zone.x2 === undefined ? zone.x : (zone.x + zone.x2) / 2, y: zone.y2 === undefined ? zone.y : (zone.y + zone.y2) / 2, radius: zone.radius || 60, color: zone.color, life: 0.35 });
    }
    audio.playExplosion?.();
  }
  function updateStrikes(engine, run, dt) {
    const due = [];
    run.strikes = run.strikes.filter(zone => {
      if (zone.source && (zone.source.dead || (zone.breakable && zone.source.stunTimer > 0))) return false;
      zone.delay -= dt;
      if (zone.delay > 0) return true;
      due.push(zone);
      return false;
    });
    due.forEach(zone => resolveStrike(engine, run, zone));
  }

  // --- Rôles du Zénith ----------------------------------------------------

  // Chaque rôle rend le facteur de vitesse de l’unité pour ce pas.
  const ROLES = {
    link: () => 1,
    guard: () => 1,
    split: () => 1,
    bomb: () => 1,
    haste: () => 1,
    fury: (engine, run, enemy) => (enemy.hp < enemy.maxHp / 2 ? 1.8 : 1),
    charge(engine, run, enemy, state, dt) {
      if (state.active > 0) { state.active -= dt; return 4.2; }
      if (state.windup > 0) {
        if (enemy.stunTimer > 0) { state.windup = 0; state.cooldown = 3; return 1; }
        state.windup -= dt;
        enemy.attackAnimationTimer = 0.2;
        if (state.windup <= 0) { state.active = 0.6; state.cooldown = 3.6; }
        return 0;
      }
      state.cooldown -= dt;
      if (state.cooldown <= 0 && !(enemy.stunTimer > 0) && inArena(engine, enemy)) { state.windup = 0.8; return 0; }
      return 1;
    },
    heal(engine, run, enemy, state, dt, { cast }) {
      if (state.windup > 0) {
        if (enemy.stunTimer > 0 || state.target?.dead) {
          if (enemy.stunTimer > 0) engine.addFloatingText('FIL ROMPU', enemy.x, enemy.y - 40, PALE);
          Object.assign(state, { windup: 0, cooldown: cast.cooldown, target: null });
          return 1;
        }
        state.windup -= dt;
        enemy.attackAnimationTimer = 0.2;
        if (state.windup > 0) return 0;
        const { target } = state;
        const healed = Math.min(target.maxHp - target.hp, target.maxHp * cast.heal);
        target.hp += healed;
        engine.addFloatingText(`+${Math.round(healed)}`, target.x, target.y - 22, '#6ee7b7');
        Object.assign(state, { cooldown: cast.cooldown, target: null });
        return 1;
      }
      state.cooldown -= dt;
      if (state.cooldown > 0 || enemy.stunTimer > 0) return 1;
      const target = living(engine).filter(ally => ally !== enemy && !ally.isBoss && ally.hp < ally.maxHp * 0.9 && distance(ally, enemy) <= cast.range)
        .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
      if (!target) return 1;
      Object.assign(state, { target, windup: cast.windup });
      return 0;
    },
    silence(engine, run, enemy, state, dt, { cast }) {
      if (state.windup > 0) {
        state.windup = enemy.stunTimer > 0 ? 0 : state.windup - dt;
        enemy.attackAnimationTimer = 0.2;
        return 0;
      }
      state.cooldown -= dt;
      if (state.cooldown > 0 || enemy.stunTimer > 0 || !inArena(engine, enemy)) return 1;
      const target = priciest(engine).find(tower => distance(tower, enemy) <= cast.range && !(tower.disabledTimer > 0));
      if (!target) return 1;
      Object.assign(state, { windup: cast.windup, cooldown: cast.cooldown });
      strike(run, { x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: 0, disable: cast.disable, color: '#a78bfa', label: 'EFFACEMENT', source: enemy, breakable: true });
      return 0;
    },
    phase(engine, run, enemy, state, dt, { cast }) {
      state.cooldown -= dt;
      if (state.cooldown <= 0 && !(enemy.stunTimer > 0)) {
        state.cooldown = cast.cooldown + cast.seconds;
        enemy.stealthTimer = Math.max(Number(enemy.stealthTimer) || 0, cast.seconds);
      }
      return 1;
    },
    siege(engine, run, enemy, state, dt, { cast }) {
      if (distance(enemy, engine.citadel) > cast.halt - (state.shots * cast.step / cast.shots) || !inArena(engine, enemy)) return 1;
      state.windup = Math.max(0, state.windup - dt);
      state.cooldown -= dt;
      if (state.cooldown > 0 || enemy.stunTimer > 0) return 0;
      const target = priciest(engine).find(tower => distance(tower, enemy) <= cast.range) || engine.citadel;
      enemy.facingAngle = Math.atan2(target.y - enemy.y, target.x - enemy.x);
      enemy.attackAnimationTimer = 0.4;
      // Elle recule son point d’ancrage d’un pas tous les trois tirs : jamais de siège sans fin.
      state.fired = (state.fired || 0) + 1;
      if (state.fired % cast.shots === 0) state.shots += cast.shots;
      Object.assign(state, { cooldown: cast.cooldown, windup: cast.windup });
      strike(run, { x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, citadel: cast.citadel, color: '#f59e0b', label: 'OBUS', source: enemy });
      return 0;
    },
    mirror(engine, run, enemy, state, dt, { cast }) {
      if (state.active > 0) {
        if (enemy.stunTimer > 0) {
          Object.assign(state, { active: 0, stock: 0, cooldown: cast.cooldown });
          engine.addFloatingText('GLACE BRISÉE', enemy.x, enemy.y - 40, PALE);
          return 1;
        }
        state.active -= dt;
        enemy.attackAnimationTimer = 0.2;
        if (state.active > 0) return 0.35;
        const target = priciest(engine).find(tower => distance(tower, enemy) <= cast.range);
        if (target && state.stock > 0) {
          strike(run, { x: target.x, y: target.y, radius: cast.radius, delay: cast.windup, damage: Math.min(70, 18 + (state.stock * 0.012)), color: '#93c5fd', label: 'RENVOI', source: enemy, breakable: true });
        }
        Object.assign(state, { stock: 0, cooldown: cast.cooldown });
        return 1;
      }
      state.cooldown -= dt;
      if (state.cooldown <= 0 && !(enemy.stunTimer > 0) && inArena(engine, enemy)) state.active = cast.seconds;
      return 1;
    }
  };

  // Le Zénith s’adapte : une unité qui sort d’un étourdissement y échappe un temps. Sans cela, une Tour EMP la fige pour toujours.
  const STUN_RESPITE = 2.6;
  const baseStun = proto.applyEnemyStun;
  proto.applyEnemyStun = function stunEclipseEnemy(enemy, seconds) {
    const duration = baseStun.call(this, enemy, seconds);
    if (duration > 0 && enemy.eclipseRole) enemy.ccImmunityTimer = Math.max(Number(enemy.ccImmunityTimer) || 0, duration + STUN_RESPITE);
    return duration;
  };

  // --- Générales et Architecte --------------------------------------------

  const STANDOFF = 270;
  const ENTRY_PACE = 2.2;
  const GUARD = 0.25;
  const wardsOf = (engine, lord) => engine.enemies.filter(enemy => enemy.eclipseWard === lord && !enemy.dead);

  function castSignature(engine, run, lord, cast) {
    const state = lord.eclipseBoss;
    const zone = { delay: cast.windup, damage: cast.damage || 0, disable: cast.disable, color: lord.color, source: lord };
    Object.assign(state, { windup: cast.windup, total: cast.windup, hold: cast.windup });
    if (cast.kind === 'lattice') {
      priciest(engine).filter(tower => distance(tower, lord) <= 620).slice(0, cast.count).forEach(tower => {
        const angle = Math.atan2(tower.y - lord.y, tower.x - lord.x);
        const reach = Math.min(660, distance(tower, lord) + 150);
        strike(run, { ...zone, x: lord.x, y: lord.y, x2: lord.x + (Math.cos(angle) * reach), y2: lord.y + (Math.sin(angle) * reach), width: cast.width, label: 'TRAIT' });
      });
    } else if (cast.kind === 'recall') {
      run.fallen.splice(-cast.count).forEach(soul => strike(run, { ...zone, x: soul.x, y: soul.y, radius: 26, recall: soul, hp: cast.hp, label: 'RAPPEL' }));
    } else if (cast.kind === 'eclipse') {
      priciest(engine).slice(0, cast.count).forEach(tower => strike(run, { ...zone, color: '#8b5cf6', x: tower.x, y: tower.y, radius: cast.radius, label: 'ÉCLIPSE' }));
    } else if (cast.kind === 'ward') {
      if (wardsOf(engine, lord).length) return;
      cast.units.forEach((type, index) => {
        const side = index ? 1 : -1;
        const guard = engine.spawnEnemy(type, lord.routeIndex, {
          x: lord.x + (side * 74), y: lord.y + (side * 46), waypointIndex: lord.waypointIndex, countForWave: false
        });
        if (guard) guard.eclipseWard = lord;
      });
      engine.showFeedback(`${lord.name} · gardes liées : coupez les liens`, lord.color);
    } else if (cast.kind === 'sector') {
      // Le quart de cercle le plus investi : répartir ses tours est la réponse.
      const { citadel } = engine;
      const weight = angle => engine.placedTowers.reduce((sum, tower) => (
        sum + (angleGap(Math.atan2(tower.y - citadel.y, tower.x - citadel.x), angle) <= Math.PI / 4 ? tower.investedCost || 1 : 0)), 0);
      const wedge = [0, 1, 2, 3].map(index => index * Math.PI / 2).sort((a, b) => weight(b) - weight(a))[0];
      strike(run, { ...zone, x: citadel.x, y: citadel.y, wedge, radius: cast.radius, label: 'EFFACEMENT DU SECTEUR' });
    } else {
      state.reset = { goal: lord.hp - (lord.maxHp * cast.share), start: lord.hp };
      state.hold = 0;
      engine.showTacticalBanner('PAGE BLANCHE', `REMISE À ZÉRO DANS ${cast.windup} S`, 'Infligez-lui assez de dégâts pour rompre le décompte', 'danger', 3600);
    }
    audio.playBossAttack?.();
  }

  function updateBoss(engine, run, lord, dt) {
    const state = lord.eclipseBoss;
    const phases = bossById[lord.type].phases;
    const phase = Math.max(1, lord.bossPhase || 1);
    const { cast } = phases[phase - 1];
    state.hold = Math.max(0, state.hold - dt);
    const wounded = lord.stunTimer > 0 || lord.poseState === 'phase_shift';
    if (state.reset) {
      state.windup -= dt;
      if (lord.hp <= state.reset.goal) {
        Object.assign(state, { reset: null, windup: 0, cooldown: cast.cooldown });
        engine.applyEnemyStun(lord, 2);
        engine.showFeedback('Décompte rompu · l’Architecte vacille', GOLD);
      } else if (state.windup <= 0) {
        Object.assign(state, { reset: null, windup: 0, cooldown: cast.cooldown });
        hurtCitadel(engine, engine.citadel.maxHp * cast.citadel);
        engine.placedTowers.forEach(tower => hurtTower(engine, tower, 0, cast.disable));
        fx(run, { kind: 'ring', x: lord.x, y: lord.y, radius: 700, color: '#ffffff', life: 0.7 });
        engine.addCameraShake(12);
        engine.showFeedback('Remise à zéro · la Citadelle encaisse', RED);
      }
    } else {
      state.windup = Math.max(0, state.windup - dt);
    }
    if (!inArena(engine, lord)) return ENTRY_PACE;
    if (!wounded && !state.reset) {
      state.cooldown -= dt;
      if (state.cooldown <= 0) {
        state.cooldown = cast.cooldown + cast.windup;
        castSignature(engine, run, lord, cast);
      }
    }
    // Elle officie à distance, puis marche sur la Citadelle dans sa dernière phase.
    if (state.hold > 0) return 0;
    return phase < phases.length && distance(lord, engine.citadel) <= STANDOFF ? 0 : 1;
  }

  const baseEnemies = proto.updateEnemies;
  proto.updateEnemies = function updateEclipseEnemies(dt) {
    const run = this.eclipseRun;
    if (!run || this.freezeTimer > 0) return baseEnemies.call(this, dt);
    updatePoison(this, dt);
    const held = new Set(run.squads.map(ally => ally.hold).filter(Boolean));
    const anchors = this.enemies.filter(enemy => enemy.eclipseRole === 'haste' && hostile(enemy) && !(enemy.stunTimer > 0));
    // Vitesse modifiée pour ce pas seulement : les autres modules restent maîtres d’enemy.speed.
    const changed = [];
    this.enemies.slice().forEach(enemy => {
      if (enemy.dead) return;
      let factor = 1;
      if (enemy.eclipseRole) factor = ROLES[enemy.eclipseRole](this, run, enemy, enemy.eclipseCast, dt, unitById[enemy.type]);
      else if (enemy.eclipseBoss) factor = updateBoss(this, run, enemy, dt);
      if (held.has(enemy)) factor = 0;
      else if (!enemy.isBoss && anchors.some(anchor => anchor !== enemy && distance(anchor, enemy) <= unitById.zenith_anchor.radius)) factor *= 1.4;
      if (factor === 1) return;
      changed.push([enemy, enemy.speed]);
      enemy.speed *= factor;
    });
    try { return baseEnemies.call(this, dt); } finally { changed.forEach(([enemy, speed]) => { enemy.speed = speed; }); }
  };

  const LINK_RADIUS = 95;
  const baseDamage = proto.damageEnemy;
  proto.damageEnemy = function damageEclipseEnemy(enemy, amount, options) {
    if (!enemy || enemy.dead || !this.eclipseRun || !(amount > 0)) return baseDamage.call(this, enemy, amount, options);
    let dealt = amount;
    if (enemy.eclipseBoss) {
      // Hors du terrain, en mue ou derrière ses gardes, elle encaisse à peine : chaque phase est jouée.
      if (!inArena(this, enemy) || enemy.poseState === 'phase_shift' || wardsOf(this, enemy).length) dealt *= GUARD;
    } else if (enemy.eclipseRole) {
      const state = enemy.eclipseCast;
      if (enemy.eclipseRole === 'mirror' && state.active > 0) {
        state.stock += dealt;
        dealt *= 0.12;
      } else if (enemy.eclipseRole === 'link') {
        let near = 0;
        for (const other of this.enemies) {
          if (other !== enemy && other.eclipseRole === 'link' && !other.dead && distance(other, enemy) <= LINK_RADIUS && ++near === 2) break;
        }
        if (near === 2) dealt *= 0.65;
      }
      if (enemy.eclipseRole !== 'guard') {
        const guard = this.enemies.find(other => other.eclipseRole === 'guard' && hostile(other) && !(other.stunTimer > 0)
          && distance(other, enemy) <= unitById.zenith_bastion.radius);
        if (guard) {
          dealt *= 0.5;
          baseDamage.call(this, guard, dealt);
        }
      }
    }
    return baseDamage.call(this, enemy, dealt, options);
  };

  const baseKill = proto.killEnemy;
  proto.killEnemy = function killEclipseEnemy(enemy) {
    const fresh = enemy && !enemy.dead;
    const poison = enemy?.eclipsePoison;
    const result = baseKill.call(this, enemy);
    const run = this.eclipseRun;
    if (!fresh || !run || !enemy.dead) return result;
    if (poison) spreadPoison(this, run, enemy, poison);
    if (enemy.eclipseBoss) {
      run.strikes = run.strikes.filter(zone => zone.source !== enemy);
      fx(run, { kind: 'fall', type: enemy.type, x: enemy.x, y: enemy.y, life: 1.5 });
      return result;
    }
    if (!enemy.eclipseRole) return result;
    if (!enemy.eclipseRecalled && !enemy.eclipseWard && !enemy.eclipseShard) {
      run.fallen.push({ type: enemy.type, routeIndex: enemy.routeIndex, waypointIndex: enemy.waypointIndex, x: enemy.x, y: enemy.y });
      if (run.fallen.length > 10) run.fallen.shift();
    }
    if (enemy.eclipseRole === 'split') {
      for (let index = 0; index < 3; index++) {
        const angle = (TAU * index) / 3;
        const shard = this.spawnEnemy('zenith_drone', enemy.routeIndex, {
          x: enemy.x + (Math.cos(angle) * 28), y: enemy.y + (Math.sin(angle) * 28), waypointIndex: enemy.waypointIndex, hpMultiplier: 0.8, countForWave: false
        });
        if (shard) shard.eclipseShard = true;
      }
    } else if (enemy.eclipseRole === 'bomb') {
      const { cast } = unitById[enemy.type];
      strike(run, { x: enemy.x, y: enemy.y, radius: cast.radius, delay: cast.windup, damage: cast.damage, disable: cast.disable, share: enemy.maxHp * cast.share, color: '#8b5cf6', label: 'ANTIMATIÈRE' });
    }
    return result;
  };

  // --- Souveraines de secteur ---------------------------------------------

  const SIDES = { north: 'nord', east: 'est', south: 'sud', west: 'ouest' };
  function sectorName(engine, index) {
    const routes = engine.spawnRoutes || [];
    const route = routes[index % Math.max(1, routes.length)];
    const twins = routes.filter(entry => entry.side === route?.side);
    const rank = twins.length > 1 ? ` ${['I', 'II', 'III', 'IV'][twins.indexOf(route)]}` : '';
    return `Secteur ${SIDES[route?.side] || index + 1}${rank}`;
  }

  // Le point d’une route à une distance donnée de son arrivée, et sa direction de marche.
  function roadPoint(engine, routeIndex, reach) {
    const line = engine.spawnRoutes[routeIndex % engine.spawnRoutes.length].polyline;
    let left = reach;
    for (let index = line.length - 1; index > 0; index--) {
      const from = line[index];
      const to = line[index - 1];
      const length = distance(from, to);
      if (length >= left || index === 1) {
        const ratio = length ? Math.min(1, left / length) : 0;
        return { x: from.x + ((to.x - from.x) * ratio), y: from.y + ((to.y - from.y) * ratio), angle: Math.atan2(from.y - to.y, from.x - to.x) };
      }
      left -= length;
    }
    return { ...line[0], angle: 0 };
  }

  const POST_RADIUS = 30;
  function postSovereigns(engine, run) {
    const { posts } = commandOf(engine);
    const key = `${engine.selectedLayoutId}|${engine.spawnRoutes.length}|${engine.worldWidth}|${posts.map(post => `${post.id}${post.sector}`).join()}`;
    if (run.posted === key) return;
    run.posted = key;
    run.sovereigns = [];
    posts.forEach((post, order) => {
      const road = roadPoint(engine, post.sector, engine.citadel.radius + 62);
      const side = order ? -1 : 1;
      const spot = engine.findValidDefensePlacement(road.x - (Math.sin(road.angle) * side * 74), road.y + (Math.cos(road.angle) * side * 74), {
        radius: POST_RADIUS, defenses: [...engine.placedTowers, ...run.sovereigns]
      });
      if (!spot) return;
      run.sovereigns.push({ ...spot, id: post.id, sector: post.sector, radius: POST_RADIUS, cooldown: 1 + order, silenced: 0, attack: 0, flip: Math.cos(road.angle) > 0 });
      if (engine.hasEnteredAdultExperience) engine.ensureEnemySprite(post.id);
    });
  }

  const basePlacement = proto.validateDefensePlacement;
  proto.validateDefensePlacement = function validateAroundSovereigns(x, y, options = {}) {
    const result = basePlacement.call(this, x, y, options);
    if (!result.ok || !commanding(this) || !this.eclipseRun) return result;
    const radius = Math.max(1, Number(options.radius) || 18);
    return this.eclipseRun.sovereigns.some(queen => distance(queen, { x: Number(x), y: Number(y) }) < radius + queen.radius + 4)
      ? { ok: false, reason: 'occupied' } : result;
  };

  // La puissance suit la montée des vagues, comme les points de vie ennemis.
  const power = engine => 3 + (Math.max(0, engine.wave - FIRST_WAVE) * 0.15);
  const progressOf = (engine, enemy) => distance(enemy, engine.citadel);
  const bolt = (run, from, to, color, width = 4) => fx(run, { kind: 'bolt', x: from.x, y: from.y, x2: to.x, y2: to.y, color, width, life: 0.26 });
  const mark = (enemy, ratio, seconds) => {
    enemy.markedDamageTakenMultiplier = Math.max(Number(enemy.markedDamageTakenMultiplier) || 1, ratio);
    enemy.markedTimer = Math.max(Number(enemy.markedTimer) || 0, seconds);
  };
  function poison(enemy, damage, jumps) {
    const current = enemy.eclipsePoison;
    enemy.eclipsePoison = { left: 4, tick: current?.tick ?? 0.5, damage: Math.max(damage, current?.damage || 0), jumps: Math.max(jumps, current?.jumps || 0) };
  }
  function updatePoison(engine, dt) {
    engine.enemies.slice().forEach(enemy => {
      const state = enemy.eclipsePoison;
      if (!state || enemy.dead) return;
      state.left -= dt;
      state.tick -= dt;
      if (state.left <= 0) { enemy.eclipsePoison = null; return; }
      if (state.tick > 0) return;
      state.tick += 0.5;
      engine.damageEnemy(enemy, state.damage);
    });
  }
  function spreadPoison(engine, run, from, state) {
    if (state.jumps <= 0) return;
    const next = living(engine).filter(enemy => !enemy.eclipsePoison && distance(enemy, from) <= 150).sort((a, b) => distance(a, from) - distance(b, from))[0];
    if (!next) return;
    poison(next, state.damage, state.jumps - 1);
    bolt(run, from, next, '#84cc16', 3);
  }
  const densest = (targets, radius) => targets.slice(0, 40).map(enemy => ({ enemy, count: targets.filter(other => distance(other, enemy) <= radius).length }))
    .sort((a, b) => b.count - a.count)[0]?.enemy;

  // targets : ennemis à portée, le plus avancé d’abord. Rend false si l’attaque n’a pas d’objet.
  const SOVEREIGN_ATTACKS = {
    xyra(engine, run, queen, targets, might) {
      targets.slice(0, 3).forEach(enemy => {
        bolt(run, queen, enemy, '#ff4d8d');
        mark(enemy, 1.2, 4);
        engine.damageEnemy(enemy, 95 * might);
      });
      return true;
    },
    ossuary(engine, run, queen, targets) {
      if (run.squads.filter(ally => ally.owner === 'ossuary').length >= 3) return false;
      const ally = enlist(engine, run, legionById.ossuary, queen, 0, 16);
      ally.owner = 'ossuary';
      fx(run, { kind: 'ring', x: queen.x, y: queen.y, radius: 46, color: '#e7e5e4', life: 0.4 });
      return targets.length > 0;
    },
    nhalzara(engine, run, queen, targets, might) {
      // Deux plis par ennemi : au-delà, il a appris le chemin.
      const enemy = targets.find(candidate => (candidate.eclipseFolds || 0) < 2) || targets[0];
      const fold = (enemy.eclipseFolds || 0) < 2;
      enemy.eclipseFolds = (enemy.eclipseFolds || 0) + 1;
      const back = Math.max(1, (enemy.waypointIndex || 1) - 1);
      const goal = enemy.routePolyline[back - 1] || enemy.routePolyline[0];
      const gap = distance(goal, enemy);
      const step = fold ? Math.min(gap, enemy.isBoss ? 30 : 190) : 0;
      const from = { x: enemy.x, y: enemy.y };
      if (step > 0) { enemy.x += ((goal.x - enemy.x) / gap) * step; enemy.y += ((goal.y - enemy.y) / gap) * step; enemy.waypointIndex = back; }
      fx(run, { kind: 'ring', ...from, radius: 40, color: '#a855f7', life: 0.4 });
      bolt(run, from, enemy, '#c084fc', 6);
      engine.damageEnemy(enemy, 260 * might);
      return true;
    },
    astarra(engine, run, queen, targets, might) {
      const enemy = densest(targets, 95);
      engine.hazards.push({ x: enemy.x, y: enemy.y, radius: 92, damage: 40 * might, life: 4, tickTimer: 0, color: '#f97316', ground: false });
      bolt(run, queen, enemy, '#f97316', 6);
      return true;
    },
    umbrael(engine, run, queen, targets, might) {
      const weak = targets.find(enemy => !enemy.isBoss && enemy.hp <= enemy.maxHp * 0.25);
      const enemy = weak || targets.slice().sort((a, b) => b.hp - a.hp)[0];
      bolt(run, queen, enemy, '#818cf8', 5);
      if (weak) engine.addFloatingText('EXÉCUTION', enemy.x, enemy.y - 30, '#a5b4fc');
      engine.damageEnemy(enemy, weak ? enemy.maxHp * 4 : 430 * might);
      return true;
    },
    pestifera(engine, run, queen, targets, might) {
      const enemy = targets.find(candidate => !candidate.eclipsePoison) || targets[0];
      bolt(run, queen, enemy, '#84cc16');
      poison(enemy, 42 * might, 4);
      return true;
    },
    vexara(engine, run, queen, targets, might) {
      const enemy = densest(targets, 105);
      strike(run, { x: enemy.x, y: enemy.y, radius: 105, delay: 0.7, damage: 230 * might, color: '#06b6d4', friendly: true, label: '' });
      return true;
    },
    kalix(engine, run, queen, targets, might) {
      let from = queen;
      const hit = new Set();
      for (let index = 0; index < 6; index++) {
        const next = living(engine).filter(enemy => !hit.has(enemy) && distance(enemy, from) <= (index ? 150 : 330)).sort((a, b) => distance(a, from) - distance(b, from))[0];
        if (!next) break;
        hit.add(next);
        bolt(run, from, next, '#f472b6');
        from = { x: next.x, y: next.y };
        if (!next.isBoss) engine.applyEnemyStun(next, 0.45);
        engine.damageEnemy(next, 85 * might);
      }
      return true;
    },
    malika(engine, run, queen, targets, might) {
      const enemy = targets[0];
      const goal = engine.getEnemyRouteTarget(enemy);
      const gap = Math.max(1, distance(goal, enemy));
      const step = Math.min(gap, 60);
      engine.decoys.push({
        x: enemy.x + (((goal.x - enemy.x) / gap) * step), y: enemy.y + (((goal.y - enemy.y) / gap) * step), radius: 26, life: 3.5,
        pulseRadius: 80, pulseDamage: 26 * might, explosionRadius: 110, explosionDamage: 190 * might, color: '#f59e0b'
      });
      return true;
    },
    noctis(engine, run, queen, targets, might) {
      const sleepers = targets.filter(enemy => !enemy.isBoss && !(enemy.stunTimer > 0)).slice(0, 3);
      sleepers.forEach(enemy => {
        engine.applyEnemyStun(enemy, 2.2);
        mark(enemy, 1.15, 2.2);
        bolt(run, queen, enemy, '#7c3aed', 3);
        engine.damageEnemy(enemy, 60 * might);
      });
      return sleepers.length > 0;
    }
  };

  function updateSovereigns(engine, run, dt) {
    postSovereigns(engine, run);
    const might = power(engine);
    run.sovereigns.forEach(queen => {
      queen.attack = Math.max(0, queen.attack - dt);
      queen.silenced = Math.max(0, queen.silenced - dt);
      queen.cooldown -= dt;
      if (queen.silenced > 0 || queen.cooldown > 0) return;
      const throne = throneById[queen.id];
      const targets = living(engine).filter(enemy => distance(enemy, queen) <= throne.range && !(enemy.stealthTimer > 0))
        .sort((a, b) => progressOf(engine, a) - progressOf(engine, b));
      if (!targets.length || !SOVEREIGN_ATTACKS[queen.id](engine, run, queen, targets, might)) { queen.cooldown = 0.25; return; }
      Object.assign(queen, { cooldown: throne.cooldown, attack: 0.5, flip: targets[0].x < queen.x });
    });
  }

  // --- Renforts de légion -------------------------------------------------

  function enlist(engine, run, legion, at, index, life = CALL.life) {
    const might = power(engine);
    const type = legion.units[index % legion.units.length];
    if (engine.hasEnteredAdultExperience) engine.ensureEnemySprite(type);
    const hp = legion.hp * (might / 3);
    const ally = {
      legion: legion.id, type, x: at.x + ((index % 3) - 1) * 26, y: at.y + (Math.floor(index / 3) * 26) - 12,
      hp, maxHp: hp, damage: legion.damage * might, speed: legion.speed, reach: legion.reach || 0, life, cooldown: 0, struck: 0, risen: false, hold: null, flip: false
    };
    run.squads.push(ally);
    return ally;
  }

  proto.callLegionReinforcement = function callLegionReinforcement() {
    if (!commanding(this) || this.isGameplayInputBlocked()) return false;
    const run = runOf(this);
    const legion = legionById[commandOf(this).legion];
    if (!this.waveActive || run.cooldown > 0) {
      this.announce(this.waveActive ? `Renforts en recharge : ${Math.ceil(run.cooldown)} secondes.` : 'Les renforts s’appellent pendant une vague.');
      return false;
    }
    const front = living(this).filter(enemy => !this.isEnemyFlying(enemy)).sort((a, b) => progressOf(this, a) - progressOf(this, b))[0] || living(this)[0];
    const gate = roadPoint(this, front?.routeIndex || 0, this.citadel.radius + 30);
    for (let index = 0; index < legion.count; index++) enlist(this, run, legion, gate, index);
    run.cooldown = CALL.cooldown;
    fx(run, { kind: 'ring', x: gate.x, y: gate.y, radius: 90, color: GOLD, life: 0.5 });
    this.showTacticalBanner('RENFORTS DE LÉGION', legion.name.toUpperCase(), `${legion.count} alliées, ${sectorName(this, front?.routeIndex || 0).toLowerCase()} · ${legion.trait}`, 'emerald', 2600);
    audio.playAbility();
    syncControls(this);
    return true;
  };

  proto.cycleLegion = function cycleLegion(step = 1) {
    if (!commanding(this)) return false;
    const command = commandOf(this);
    const index = LEGIONS.findIndex(entry => entry.id === command.legion);
    command.legion = LEGIONS[(index + step + LEGIONS.length) % LEGIONS.length].id;
    const legion = legionById[command.legion];
    this.announce(`Légion choisie : ${legion.name}, ${legion.trait}.`);
    this.saveProgress();
    syncControls(this);
    return true;
  };

  function hitWith(engine, run, ally, enemy) {
    let { damage } = ally;
    const first = ally.struck++ === 0;
    if (ally.legion === 'infernal') damage *= 2 - (ally.hp / ally.maxHp);
    if (ally.legion === 'shadow' && first) damage *= 4;
    if (ally.legion === 'nightmare' && first && !enemy.isBoss) engine.applyEnemyStun(enemy, 1.8);
    if (ally.legion === 'plague') poison(enemy, damage * 0.3, 1);
    if (ally.legion === 'void') {
      enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, 1.5);
      enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, 0.5);
    }
    if (ally.legion === 'bioforge') ally.hp = Math.min(ally.maxHp, ally.hp + (damage * 0.5));
    if (ally.reach) bolt(run, ally, enemy, '#67e8f9', 3);
    const splash = ally.legion === 'ash' ? 60 : (ally.legion === 'quantum' ? 90 : 0);
    if (splash) {
      living(engine).filter(other => other !== enemy && distance(other, enemy) <= splash).slice(0, ally.legion === 'quantum' ? 1 : 5)
        .forEach(other => engine.damageEnemy(other, damage * (ally.legion === 'quantum' ? 1 : 0.45)));
    }
    engine.damageEnemy(enemy, damage);
  }

  function updateSquads(engine, run, dt) {
    const taken = new Set();
    run.squads = run.squads.filter(ally => {
      ally.life -= dt;
      ally.cooldown = Math.max(0, ally.cooldown - dt);
      if (ally.life <= 0) return false;
      const flying = enemy => engine.isEnemyFlying(enemy);
      const target = living(engine).filter(enemy => inArena(engine, enemy) && distance(enemy, engine.citadel) <= CALL.engage && !(enemy.stealthTimer > 0) && (ally.reach || !flying(enemy)))
        .map(enemy => ({ enemy, gap: distance(enemy, ally) + (taken.has(enemy) ? 90 : 0) })).sort((a, b) => a.gap - b.gap)[0]?.enemy;
      ally.hold = null;
      if (!target) return true;
      taken.add(target);
      const gap = distance(target, ally);
      // Coude à coude, jamais l’une sur l’autre.
      const crowd = run.squads.find(other => other !== ally && distance(other, ally) < 24);
      if (crowd) {
        const away = distance(crowd, ally) < 1 ? run.squads.indexOf(ally) : Math.atan2(ally.y - crowd.y, ally.x - crowd.x);
        ally.x += Math.cos(away) * 30 * dt;
        ally.y += Math.sin(away) * 30 * dt;
      }
      ally.flip = target.x < ally.x;
      const contact = target.radius + 18;
      if (gap > Math.max(contact, ally.reach)) {
        ally.x += ((target.x - ally.x) / gap) * ally.speed * dt;
        ally.y += ((target.y - ally.y) / gap) * ally.speed * dt;
        return true;
      }
      const touching = gap <= contact + 4;
      if (touching && !target.isBoss) ally.hold = target;
      if (ally.cooldown <= 0) { ally.cooldown = 0.6; hitWith(engine, run, ally, target); }
      if (touching && !(target.stunTimer > 0) && !target.dead) {
        ally.hp -= target.damage * (target.isBoss ? 1.6 : 1.1) * dt / Math.max(0.5, Number(target.attackCooldown) || 0.9);
        target.attackAnimationTimer = Math.max(Number(target.attackAnimationTimer) || 0, 0.2);
      }
      if (ally.hp > 0) return true;
      if (ally.legion === 'ossuary' && !ally.risen) {
        Object.assign(ally, { risen: true, hp: ally.maxHp * 0.6 });
        engine.addFloatingText('RELEVÉE', ally.x, ally.y - 26, '#e7e5e4');
        return true;
      }
      fx(run, { kind: 'ring', x: ally.x, y: ally.y, radius: 24, color: '#94a3b8', life: 0.3 });
      return false;
    });
  }

  // --- Ultimes de duo -----------------------------------------------------

  const DUOS = Object.freeze({
    duo_aria_astarra: { seconds: 6, color: '#f97316', text: 'Un anneau de feu ceint la Citadelle : tours invulnérables, assaillantes brûlées et repoussées.' },
    duo_nyx_kalix: { seconds: 5, color: '#f472b6', text: 'Le temps s’arrête 2,5 s, puis reprend au ralenti ; la capacité de l’héroïne est rechargée.' },
    duo_carmilla_ossuary: { seconds: 6, color: '#fb7185', text: 'La Citadelle boit la vie des plus proches et trois gardes d’os se lèvent.' },
    duo_freyja_vexara: { seconds: 4, color: '#67e8f9', text: 'Un tourbillon aspire la horde la plus dense, la gèle, puis éclate.' }
  });
  const duoById = Object.fromEntries(PACK.duoCombos.map(duo => [duo.id, duo]));

  // Le duo exige sa souveraine ; sa Valkyrie au poste le prolonge de moitié.
  const duoReady = (engine, id) => Boolean(duoById[id]) && duoAllowed(engine) && isAllied(engine, duoById[id].pair[1]);

  function startDuo(engine, id) {
    const run = runOf(engine);
    const boost = engine.selectedHero?.id === duoById[id].pair[0] ? 1.5 : 1;
    const seconds = DUOS[id].seconds * boost;
    run.duo = { id, left: seconds, total: seconds, tick: 0, boost, might: commanding(engine) ? 2.5 * (1 + (engine.wave * 0.1)) : 1 + (engine.wave * 0.1), x: engine.citadel.x, y: engine.citadel.y };
    if (id === 'duo_aria_astarra') {
      engine.placedTowers.forEach(tower => { tower.ultimateInvulnerableTimer = Math.max(Number(tower.ultimateInvulnerableTimer) || 0, seconds); });
    } else if (id === 'duo_nyx_kalix') {
      engine.freezeTimer = Math.max(engine.freezeTimer, 2.5 * boost);
      engine.abilityCooldownTimer = Math.min(engine.abilityCooldownTimer, 0.01);
    } else if (id === 'duo_carmilla_ossuary') {
      for (let index = 0; index < 3; index++) enlist(engine, run, legionById.ossuary, roadPoint(engine, index, engine.citadel.radius + 30), index, 14 * boost);
    } else {
      const heart = densest(living(engine).filter(enemy => inArena(engine, enemy)), 170);
      if (heart) Object.assign(run.duo, { x: heart.x, y: heart.y });
    }
    engine.showFeedback(`Duo · ${duoById[id].name}`, DUOS[id].color);
  }

  const RAMPART = 95;
  function updateDuo(engine, run, dt) {
    const { duo } = run;
    if (!duo) return;
    duo.left -= dt;
    duo.tick -= dt;
    const { citadel } = engine;
    const foes = living(engine);
    if (duo.id === 'duo_freyja_vexara') {
      foes.forEach(enemy => {
        const gap = distance(enemy, duo);
        if (gap > 210 || gap < 24) return;
        const pull = (enemy.isBoss ? 12 : 95) * dt;
        enemy.x += ((duo.x - enemy.x) / gap) * pull;
        enemy.y += ((duo.y - enemy.y) / gap) * pull;
        enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, 0.4);
        enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, 0.3);
      });
    }
    if (duo.tick <= 0) {
      duo.tick = 0.5;
      if (duo.id === 'duo_aria_astarra') {
        foes.filter(enemy => distance(enemy, citadel) <= citadel.radius + RAMPART + enemy.radius).forEach(enemy => {
          if (!enemy.isBoss) engine.displaceEnemy(enemy, citadel.x, citadel.y, 34);
          engine.damageEnemy(enemy, 26 * duo.might);
        });
      } else if (duo.id === 'duo_nyx_kalix') {
        foes.forEach(enemy => {
          enemy.slowTimer = Math.max(Number(enemy.slowTimer) || 0, 0.7);
          enemy.slowSpeedMultiplier = Math.min(Number(enemy.slowSpeedMultiplier) || 1, 0.5);
          mark(enemy, 1.15, 0.7);
        });
      } else if (duo.id === 'duo_carmilla_ossuary') {
        foes.filter(enemy => distance(enemy, citadel) <= citadel.radius + 260).sort((a, b) => progressOf(engine, a) - progressOf(engine, b)).slice(0, 6).forEach(enemy => {
          bolt(run, enemy, citadel, '#fb7185', 3);
          engine.damageEnemy(enemy, 17 * duo.might);
          engine.healCitadel(2);
        });
      }
    }
    if (duo.left > 0) return;
    if (duo.id === 'duo_freyja_vexara') {
      foes.filter(enemy => distance(enemy, duo) <= 170).forEach(enemy => {
        engine.applyEnemyStun(enemy, 1.6);
        engine.damageEnemy(enemy, 85 * duo.might);
      });
      fx(run, { kind: 'ring', x: duo.x, y: duo.y, radius: 190, color: '#67e8f9', life: 0.6 });
    }
    run.duo = null;
  }

  const baseOverdrive = proto.triggerOverdrive;
  proto.triggerOverdrive = function triggerDuoOverdrive() {
    const before = this.overdriveCount;
    const result = baseOverdrive.call(this);
    if (this.overdriveCount > before && duoReady(this, this.activeDuoComboId)) startDuo(this, this.activeDuoComboId);
    return result;
  };

  // --- Boucle -------------------------------------------------------------

  const baseTowers = proto.updatePlacedTowers;
  proto.updatePlacedTowers = function updateEclipseTowers(dt) {
    const result = baseTowers.call(this, dt);
    const command = commanding(this);
    if (!command && !duoAllowed(this)) return result;
    const run = command ? runOf(this) : this.eclipseRun;
    if (!run) return result;
    run.clock += dt;
    if (command) {
      if (this.waveActive) run.cooldown = Math.max(0, run.cooldown - dt);
      updateSovereigns(this, run, dt);
    }
    updateStrikes(this, run, dt);
    updateSquads(this, run, dt);
    updateDuo(this, run, dt);
    run.fx = run.fx.filter(entry => { entry.life -= dt; return entry.life > 0; });
    const second = `${Math.ceil(run.cooldown)}|${this.waveActive}`;
    if (command && second !== run.shown) { run.shown = second; syncControls(this); }
    return result;
  };

  // --- Départ, récit et victoire ------------------------------------------

  const baseStart = proto.startNewGame;
  proto.startNewGame = function startEclipse(options = {}) {
    this.eclipseRun = null;
    const result = baseStart.call(this, options);
    this.eclipseRun = null;
    syncControls(this);
    if (!inEpilogue(this)) return result;
    postSovereigns(this, runOf(this));
    // Une reprise écrase ensuite cette dotation par celle du point de contrôle.
    this.coins = LOADOUT.coins + (new Set(this.spawnRoutes.map(route => route.side)).size >= 4 ? LOADOUT.fourFrontsCoins : 0)
      + (this.hasResearch('res_supply_depot') ? 60 : 0);
    this.citadel.maxHp = Math.round(this.citadel.maxHp * LOADOUT.citadelHp);
    this.citadel.hp = this.citadel.maxHp;
    this.waveStartCitadelHp = this.citadel.hp;
    this.level = LOADOUT.level;
    this.nextLevelXp = 100;
    for (let level = 1; level < LOADOUT.level; level++) this.nextLevelXp = Math.round(this.nextLevelXp * 1.3);
    Object.values(this.weapons).forEach(weapon => {
      weapon.level = weapon.id === this.selectedHero.startingWeapon ? LOADOUT.heroWeaponLevel : LOADOUT.otherWeaponLevel;
    });
    this.updateWeaponsHUD();
    this.updateHUD();
    if (!options.preserveCheckpoint) this.saveProgress();
    return result;
  };

  const tell = (engine, scene) => { if (engine.hasEnteredAdultExperience) engine.queueCinematic(scene); };

  const baseBegin = proto.beginNewCampaign;
  proto.beginNewCampaign = function beginEclipse() {
    const select = document.getElementById('campaign-select');
    if (select?.value === ID && !isUnlocked(this)) {
      select.value = 'four_gates';
      this.showFeedback(`Épilogue verrouillé · ${lockText(this)}.`, '#f59e0b');
    }
    const result = baseBegin.call(this);
    if (inEpilogue(this)) tell(this, STORY.briefing);
    return result;
  };

  const baseComms = proto.showCommanderComms;
  proto.showCommanderComms = function showEclipseComms(eventKey, customLine = '') {
    const line = !customLine && eventKey === 'wave_start' && inEpilogue(this) ? waveByNumber.get(this.wave)?.story : '';
    return baseComms.call(this, eventKey, line || customLine);
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function completeEclipseWave() {
    const claiming = inEpilogue(this) && this.waveActive && !this.waveRewardClaimed;
    const turning = claiming && this.wave === TURNING_WAVE;
    const result = baseComplete.call(this);
    // Une vague close efface ses menaces en suspens ; les morts d’hier ne reviennent pas demain.
    if (claiming && this.eclipseRun) Object.assign(this.eclipseRun, { strikes: [], fallen: [] });
    if (turning) tell(this, STORY.turning);
    return result;
  };

  const baseVictory = proto.triggerCampaignVictory;
  proto.triggerCampaignVictory = function triggerEclipseVictory() {
    const couldRally = canRally(this);
    const epilogue = inEpilogue(this);
    const result = baseVictory.call(this);
    if (epilogue) {
      const title = document.getElementById('victory-title');
      const description = document.getElementById('victory-description');
      if (title) title.textContent = STORY.endingTitle;
      if (description) description.textContent = STORY.ending;
    } else if (!couldRally && canRally(this)) {
      this.showFeedback('Table de l’Éclipse ouverte · les dix Trônes vous écoutent', GOLD);
      this.announce('Les dix Trônes peuvent être ralliés à la Table de l’Éclipse, depuis le briefing ou les Extensions.');
    }
    return result;
  };

  // --- Interface ----------------------------------------------------------

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function syncControls(engine) {
    const host = document.getElementById('tactical-controls');
    if (!host?.appendChild || typeof document.createElement !== 'function') return;
    let group = document.getElementById('eclipse-controls');
    const show = commanding(engine);
    if (!group) {
      if (!show) return;
      group = el('div', 'eclipse-controls');
      group.id = 'eclipse-controls';
      const call = el('button', 'tactical-control-btn eclipse-call');
      call.id = 'btn-eclipse-call';
      call.addEventListener('click', () => engine.callLegionReinforcement());
      const swap = el('button', 'tactical-control-btn');
      swap.id = 'btn-eclipse-legion';
      swap.addEventListener('click', () => engine.cycleLegion());
      const table = el('button', 'tactical-control-btn', 'SOUVERAINES');
      table.id = 'btn-eclipse-table';
      table.addEventListener('click', () => engine.openEclipseTable());
      group.append(call, swap, table);
      host.appendChild(group);
    }
    group.hidden = !show;
    if (!show) return;
    const { cooldown } = runOf(engine);
    const legion = legionById[commandOf(engine).legion];
    const ready = engine.waveActive && cooldown <= 0;
    const call = document.getElementById('btn-eclipse-call');
    call.textContent = ready ? 'RENFORTS [R]' : (cooldown > 0 ? `RENFORTS ${Math.ceil(cooldown)} S` : 'RENFORTS');
    call.classList.toggle('is-ready', ready);
    call.setAttribute('aria-disabled', String(!ready));
    call.setAttribute('aria-label', `Appeler les renforts, légion ${legion.name}${ready ? ', prêts' : (cooldown > 0 ? `, recharge ${Math.ceil(cooldown)} secondes` : ', pendant une vague')}`);
    const swap = document.getElementById('btn-eclipse-legion');
    swap.textContent = `${legion.name.toUpperCase()} ▸`;
    swap.title = `Légion ${legion.name} : ${legion.trait}. Changer [T]`;
    swap.setAttribute('aria-label', `Légion ${legion.name}, ${legion.trait}. Changer de légion`);
  }

  function tableModal(engine) {
    let modal = document.getElementById('eclipse-table-modal');
    if (modal) return modal;
    modal = el('div', 'modal-overlay');
    modal.id = 'eclipse-table-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'eclipse-table-title');
    const box = el('div', 'modal-box eclipse-table');
    const close = el('button', 'btn-close', '×');
    close.setAttribute('aria-label', 'Fermer la Table de l’Éclipse');
    close.addEventListener('click', () => engine.closeModal(modal));
    const title = el('h2', 'modal-title', 'Table de l’Éclipse');
    title.id = 'eclipse-table-title';
    const body = el('div');
    body.id = 'eclipse-table-body';
    box.append(close, title, body);
    modal.appendChild(box);
    // Avant la proposition d’alliance : celle-ci s’ouvre par-dessus.
    const recruit = document.getElementById('boss-recruit-modal');
    recruit.parentNode.insertBefore(modal, recruit);
    return modal;
  }

  function assign(engine, id) {
    const command = commandOf(engine);
    const index = command.posts.findIndex(post => post.id === id);
    if (index >= 0) command.posts.splice(index, 1);
    else {
      if (command.posts.length >= 2) command.posts.shift();
      const taken = command.posts[0]?.sector;
      command.posts.push({ id, sector: taken === undefined ? 0 : (taken + 2) % 4 });
    }
    engine.saveProgress();
  }

  proto.openEclipseTable = function openEclipseTable(message = '', focusId = '') {
    const modal = tableModal(this);
    const body = document.getElementById('eclipse-table-body');
    const command = commandOf(this);
    const rally = canRally(this);
    const fighting = commanding(this) && this.waveActive;
    const reopen = (text, id) => this.openEclipseTable(text, id);
    const intro = el('p', 'modal-subtitle', isUnlocked(this)
      ? 'Les dix Trônes sont ralliés. Choisissez une ou deux Commandantes de Secteur : elles tiennent un bastion pendant tout l’Épilogue.'
      : (rally ? `${alliesOf(this).length}/10 Trônes ralliés. Adressez une proposition à chacune ; l’Épilogue s’ouvre à la dixième.`
        : 'Les souveraines combattent encore Haven. Terminez l’Acte III — Chute de l’Abîme pour leur parler.'));
    const status = el('p', 'eclipse-status', message || (fighting ? 'Vague en cours : les postes se changent entre deux vagues.' : ''));
    status.setAttribute('role', 'status');
    const grid = el('div', 'eclipse-thrones');
    THRONES.forEach(throne => {
      const definition = this.getBossDefinition(throne.id);
      const allied = isAllied(this, throne.id);
      const posted = command.posts.some(post => post.id === throne.id);
      const tile = el('button', `eclipse-throne${posted ? ' is-posted' : ''}${allied ? '' : ' is-foe'}`);
      tile.dataset.throne = throne.id;
      tile.disabled = !rally || (allied && fighting);
      if (allied) tile.setAttribute('aria-pressed', String(posted));
      const image = el('img');
      Object.assign(image, { src: definition.portrait, alt: '', loading: 'lazy', decoding: 'async' });
      const text = el('span');
      text.append(el('strong', '', definition.name), el('b', '', throne.attack), el('small', '', throne.text),
        el('em', '', posted ? '✓ Commandante de Secteur' : (allied ? 'Ralliée · lui confier un secteur' : (rally ? 'Proposer une alliance' : '🔒 Hostile'))));
      tile.append(image, text);
      tile.addEventListener('click', () => {
        if (!allied) { this.triggerBossRecruitModal(throne.id); return; }
        assign(this, throne.id);
        reopen('', throne.id);
      });
      grid.appendChild(tile);
    });
    const orders = el('div', 'eclipse-orders');
    const field = (labelText, options, value, disabled, onChange, key) => {
      const label = el('label', '', labelText);
      const select = el('select');
      select.dataset.order = key;
      options.forEach(([id, text]) => { const option = el('option', '', text); option.value = id; select.appendChild(option); });
      select.value = String(value);
      select.disabled = disabled;
      select.addEventListener('change', () => { onChange(select.value); this.saveProgress(); syncControls(this); });
      label.appendChild(select);
      orders.appendChild(label);
    };
    command.posts.forEach((post, index) => field(this.getBossDefinition(post.id).name,
      [0, 1, 2, 3].slice(0, Math.max(1, this.spawnRoutes?.length || 4)).map(sector => [String(sector), sectorName(this, sector)]),
      post.sector % Math.max(1, this.spawnRoutes?.length || 4), fighting, value => { command.posts[index].sector = Number(value); }, post.id));
    if (alliesOf(this).length) {
      field('Renforts', LEGIONS.map(legion => [legion.id, `${legion.name} · ${legion.trait}`]), command.legion, false, value => { command.legion = value; }, 'legion');
    }
    const actions = el('div', 'eclipse-actions');
    const back = el('button', 'btn-primary', 'VALIDER');
    back.addEventListener('click', () => this.closeModal(modal));
    actions.appendChild(back);
    body.replaceChildren(intro, status, grid, orders, actions);
    this.openModal(modal);
    if (focusId) body.querySelector(`[data-throne="${focusId}"]`)?.focus();
    return true;
  };

  // Fermée entre deux vagues, la Table applique aussitôt les nouveaux postes.
  const baseClose = proto.closeModal;
  proto.closeModal = function closeEclipseTable(modalOrId, restoreFocus) {
    const result = baseClose.call(this, modalOrId, restoreFocus);
    if ((modalOrId?.id || modalOrId) === 'eclipse-table-modal' && commanding(this)) postSovereigns(this, runOf(this));
    return result;
  };

  const baseBriefing = proto.syncProgressionBriefing;
  proto.syncProgressionBriefing = function syncEclipseBriefing() {
    const result = baseBriefing.call(this);
    const unlocked = isUnlocked(this);
    const select = document.getElementById('campaign-select');
    const option = select?.querySelector?.(`option[value="${ID}"]`);
    if (option) {
      option.disabled = !unlocked;
      option.textContent = unlocked ? `${CAMPAIGN.name} · ${WAVES.length} vagues` : `🔒 ${CAMPAIGN.name} · ${lockText(this)}`;
      if (select.value === ID && !unlocked) {
        select.value = 'four_gates';
        this.updateCampaignDescription(select.value);
      }
    }
    const summary = document.getElementById('progression-lock-summary');
    if (summary) summary.textContent += unlocked ? ' · Épilogue débloqué' : ' · Épilogue après le ralliement des dix Trônes';
    const field = select?.closest?.('label');
    let open = document.getElementById('btn-briefing-eclipse');
    if (!open && field?.after) {
      open = el('button', 'btn-secondary eclipse-open');
      open.id = 'btn-briefing-eclipse';
      open.addEventListener('click', () => this.openEclipseTable());
      field.after(open);
    }
    if (open) {
      open.hidden = !canRally(this);
      open.textContent = `TABLE DE L’ÉCLIPSE · ${alliesOf(this).length}/10`;
    }
    return result;
  };

  const baseHub = proto.openDlcHubModal;
  proto.openDlcHubModal = function openEclipseHub(...args) {
    const result = baseHub.apply(this, args);
    const card = document.getElementById('dlc-free-grid')?.children?.[DLC_PACKS.freeExpansions.indexOf(PACK)];
    if (!card?.querySelector || card.querySelector('.eclipse-open')) return result;
    card.querySelectorAll('[data-duo]').forEach(button => {
      const id = button.dataset.duo;
      const name = this.getBossDefinition(duoById[id].pair[1])?.name;
      const allied = isAllied(this, duoById[id].pair[1]);
      button.classList.add('eclipse-duo');
      button.append(el('small', '', allied ? DUOS[id].text : `Ralliez ${name} pour l’éveiller.`));
      if (!allied && this.activeDuoComboId !== id) button.disabled = true;
    });
    const open = el('button', 'btn-primary eclipse-open', `TABLE DE L’ÉCLIPSE · ${alliesOf(this).length}/10`);
    open.addEventListener('click', () => this.openEclipseTable());
    const note = el('p', 'eclipse-note', isUnlocked(this)
      ? 'Épilogue débloqué : choisissez-le comme campagne au briefing.'
      : `Épilogue verrouillé · ${lockText(this)}.`);
    card.insertBefore(open, card.children[3] || null);
    card.insertBefore(note, open);
    card.insertBefore(el('p', 'eclipse-note', 'L’ultime de duo part avec l’Overdrive, hors défi quotidien et Tour ; la Valkyrie du duo le prolonge de moitié.'), open.nextSibling);
    return result;
  };

  const baseCodex = proto.openAntagonistCodex;
  proto.openAntagonistCodex = function openEclipseCodex() {
    const result = baseCodex.call(this);
    const grid = document.getElementById('antagonist-codex-grid');
    if (!grid || grid.querySelector('[data-zenith]')) return result;
    const card = el('article', 'antagonist-card legion-codex-card zenith-codex');
    card.dataset.zenith = 'true';
    const body = el('div', 'antagonist-card-body');
    body.append(el('h3', '', PACK.superiorEnemyFaction.name),
      el('p', 'antagonist-signature', `Épilogue, vagues ${FIRST_WAVE} à ${FINAL_WAVE}. Ivoire, or et antimatière : chaque silhouette annonce son rôle.`));
    const list = el('ul', 'zenith-roster');
    [...UNITS, ...BOSSES].forEach(entry => {
      const item = el('li');
      const sheet = ART.atlas(entry.id);
      if (sheet) {
        const canvas = el('canvas');
        canvas.width = 96; canvas.height = 96;
        canvas.setAttribute('aria-hidden', 'true');
        canvas.getContext('2d')?.drawImage(sheet, 0, ART.CELL, ART.CELL, ART.CELL, 0, 0, 96, 96);
        item.appendChild(canvas);
      } else item.appendChild(el('span', 'zenith-atlas'));
      const text = el('div');
      text.append(el('strong', '', entry.title ? `${entry.name} · ${entry.title}` : entry.name),
        el('p', '', entry.behaviour ? `${entry.behaviour} Contre : ${entry.counter}` : `${entry.phases.map((phase, index) => `Ph.${index + 1} ${phase.name}`).join(' · ')}. ${entry.counterplay}`));
      item.appendChild(text);
      list.appendChild(item);
    });
    body.appendChild(list);
    card.appendChild(body);
    grid.appendChild(card);
    return result;
  };

  const baseHud = proto.updateHUD;
  proto.updateHUD = function updateEclipseHud() {
    const result = baseHud.call(this);
    const lord = this.enemies?.find(enemy => enemy.isBoss && !enemy.dead);
    if (lord?.eclipseBoss && lord.bossPhase >= 4) {
      const node = document.getElementById('boss-hud-phase');
      if (node) node.textContent = 'PHASE IV';
    }
    return result;
  };

  root.addEventListener?.('keydown', event => {
    const engine = root.game;
    if (!engine || event.ctrlKey || event.metaKey || event.altKey || !commanding(engine) || engine.isGameplayInputBlocked()) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/u.test(event.target?.tagName || '')) return;
    const key = String(event.key).toLowerCase();
    if (key === 'r') engine.callLegionReinforcement();
    else if (key === 't') engine.cycleLegion();
    else return;
    event.preventDefault();
  });
  const baseGamepad = proto.updateGamepadControls;
  proto.updateGamepadControls = function updateEclipseGamepad(dt) {
    const pad = commanding(this) && !this.isGameplayInputBlocked() ? this.getConnectedGamepad() : null;
    // Select appelle les renforts ; un clic de stick change de légion.
    const edge = index => Boolean(pad?.buttons?.[index]?.pressed) && !this.gamepadButtonState?.[index];
    const [call, next, previous] = [edge(8), edge(11), edge(10)];
    const result = baseGamepad.call(this, dt);
    if (call) this.callLegionReinforcement();
    if (next || previous) this.cycleLegion(next ? 1 : -1);
    return result;
  };

  // --- Dessin -------------------------------------------------------------

  const register = (id, value) => Object.defineProperty(ENEMY_SPRITE_DATA, id, { value: Object.freeze(value), enumerable: false });
  UNITS.forEach(unit => register(unit.id, { src: `canvas:${unit.id}`, layout: 'state_rows', columns: 4, rows: 4, size: unit.size, fps: 6, rotate: unit.role === 'fury', eclipse: true }));
  BOSSES.forEach(entry => register(entry.id, entry.id === 'architect_zero'
    ? { src: 'assets/dlc/illustrated-v1/bosses/architect_zero.png', layout: 'state_rows', columns: 8, rows: 8, size: 126, fps: 8, rotate: false, eclipse: true }
    : { src: `canvas:${entry.id}`, layout: 'state_rows', columns: 4, rows: 4, size: 90, fps: 5, rotate: false, eclipse: true }));

  const baseEnsure = proto.ensureEnemySprite;
  proto.ensureEnemySprite = function ensureEclipseSprite(type) {
    if (!ART.ids.includes(type)) return baseEnsure.call(this, type);
    const sheet = ART.atlas(type);
    if (sheet && this.enemySpriteImages) this.enemySpriteImages[type] = sheet;
    return sheet;
  };

  // L’Architecte a huit rangées de poses ; la base ne connaît que marche et attaque.
  const once = (left, total) => Math.max(0, Math.min(7, Math.floor((1 - (left / total)) * 8)));
  function architectPose(engine, enemy) {
    const state = enemy.eclipseBoss;
    if (enemy.poseState === 'intro') return [0, once(enemy.poseTimer, 1.6)];
    if (enemy.poseState === 'phase_shift') return [Math.max(1, Math.min(3, enemy.bossPhase - 1)), once(enemy.poseTimer, 1.5)];
    if (state.windup > 0) return [4, once(state.windup, state.total)];
    if (enemy.attackAnimationTimer > 0) return [5, once(enemy.attackAnimationTimer, 0.48)];
    return [7, engine.prefersReducedMotion ? 0 : Math.floor(engine.animationClock * 6) % 8];
  }
  const baseAtlas = proto.drawAtlasFrame;
  proto.drawAtlasFrame = function drawEclipseAtlas(image, data, frame, x, y, size, options = {}) {
    const pose = data?.eclipse ? this.eclipsePose : null;
    return pose
      ? baseAtlas.call(this, image, data, pose[1], x, y, size, { ...options, row: pose[0], smoothFrame: pose[1] })
      : baseAtlas.call(this, image, data, frame, x, y, size, options);
  };
  const baseDrawEnemy = proto.drawEnemy;
  proto.drawEnemy = function drawEclipseEnemy(enemy) {
    if (!enemy.eclipseRole && !enemy.eclipseBoss) return baseDrawEnemy.call(this, enemy);
    this.eclipsePose = enemy.type === 'architect_zero' ? architectPose(this, enemy) : null;
    // L’étiquette de base s’arrête à la phase III.
    const { name } = enemy;
    if (enemy.bossPhase >= 4) enemy.name = `${name} · PH IV`;
    const phase = enemy.bossPhase;
    if (phase >= 4) enemy.bossPhase = 1;
    try { return baseDrawEnemy.call(this, enemy); } finally { Object.assign(enemy, { name, bossPhase: phase }); this.eclipsePose = null; }
  };

  function circle(ctx, x, y, radius, from = 0, to = TAU) { ctx.beginPath(); ctx.arc(x, y, radius, from, to); }
  function line(ctx, from, to) { ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke(); }
  function label(engine, text, x, y, color, size = 12) {
    const { ctx } = engine;
    ctx.font = `bold ${engine.getReadableWorldSize(size, 10)}px Rajdhani, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = engine.getReadableWorldSize(3, 2.5);
    ctx.strokeStyle = 'rgba(2, 6, 15, 0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function drawZone(engine, zone) {
    const { ctx } = engine;
    // Mouvement réduit : la zone est pleine d’emblée, sans disque qui grandit.
    const progress = engine.prefersReducedMotion ? 1 : 1 - (zone.delay / zone.total);
    ctx.fillStyle = zone.color;
    ctx.strokeStyle = zone.friendly ? zone.color : (zone.recall ? '#fde68a' : RED);
    ctx.lineWidth = 3;
    const outline = () => { ctx.globalAlpha = 0.95; ctx.setLineDash(zone.friendly ? [] : [12, 7]); ctx.stroke(); ctx.setLineDash([]); };
    if (zone.x2 !== undefined) {
      ctx.save();
      ctx.translate(zone.x, zone.y);
      ctx.rotate(Math.atan2(zone.y2 - zone.y, zone.x2 - zone.x));
      const length = distance(zone, { x: zone.x2, y: zone.y2 });
      ctx.globalAlpha = 0.34;
      ctx.fillRect(0, -zone.width * progress, length, zone.width * 2 * progress);
      ctx.beginPath(); ctx.rect(0, -zone.width, length, zone.width * 2);
      outline();
      ctx.restore();
      return;
    }
    const sector = radius => {
      ctx.beginPath();
      if (zone.wedge === undefined) { ctx.arc(zone.x, zone.y, radius, 0, TAU); return; }
      ctx.moveTo(zone.x, zone.y);
      ctx.arc(zone.x, zone.y, radius, zone.wedge - (Math.PI / 4), zone.wedge + (Math.PI / 4));
      ctx.closePath();
    };
    ctx.globalAlpha = zone.wedge === undefined ? 0.32 : 0.2;
    sector(zone.radius * progress);
    ctx.fill();
    sector(zone.radius);
    outline();
  }

  // Au sol, sous les unités : auras, liens, zones annoncées.
  const baseGates = proto.drawSpawnGates;
  proto.drawSpawnGates = function drawEclipseGround(...args) {
    const result = baseGates.apply(this, args);
    const run = this.eclipseRun;
    if (!run || !this.ctx || !duoAllowed(this)) return result;
    const { ctx } = this;
    ctx.save();
    this.enemies.forEach(enemy => {
      if (enemy.dead) return;
      const unit = unitById[enemy.type];
      if (unit?.radius) {
        const guard = enemy.eclipseRole === 'guard';
        ctx.globalAlpha = enemy.stunTimer > 0 ? 0.15 : 0.1;
        ctx.fillStyle = guard ? '#fbf7ea' : GOLD;
        circle(ctx, enemy.x, enemy.y, unit.radius);
        ctx.fill();
        ctx.globalAlpha = enemy.stunTimer > 0 ? 0.2 : 0.65;
        ctx.strokeStyle = guard ? '#fbf7ea' : GOLD;
        ctx.lineWidth = 2;
        ctx.setLineDash(guard ? [] : [3, 9]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (enemy.eclipseRole === 'charge' && enemy.eclipseCast.windup > 0) {
        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = RED;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 6]);
        line(ctx, enemy, { x: enemy.x + (Math.cos(enemy.facingAngle) * 190), y: enemy.y + (Math.sin(enemy.facingAngle) * 190) });
        ctx.setLineDash([]);
      }
    });
    run.strikes.forEach(zone => drawZone(this, zone));
    const { duo } = run;
    if (duo) {
      const pulse = this.prefersReducedMotion ? 0 : Math.sin(run.clock * 9) * 5;
      ctx.strokeStyle = DUOS[duo.id].color;
      ctx.fillStyle = DUOS[duo.id].color;
      if (duo.id === 'duo_aria_astarra') {
        ctx.globalAlpha = 0.45; ctx.lineWidth = 26;
        circle(ctx, this.citadel.x, this.citadel.y, this.citadel.radius + RAMPART - 14 + pulse); ctx.stroke();
        ctx.globalAlpha = 0.9; ctx.lineWidth = 5; ctx.strokeStyle = '#fde68a';
        circle(ctx, this.citadel.x, this.citadel.y, this.citadel.radius + RAMPART + pulse); ctx.stroke();
      } else if (duo.id === 'duo_freyja_vexara') {
        ctx.globalAlpha = 0.22; circle(ctx, duo.x, duo.y, 190); ctx.fill();
        ctx.globalAlpha = 0.85; ctx.lineWidth = 6;
        [60, 115, 170].forEach((radius, index) => {
          const spin = this.prefersReducedMotion ? index : (run.clock * (4 - index)) + index;
          circle(ctx, duo.x, duo.y, radius, spin, spin + 4); ctx.stroke();
        });
      } else {
        ctx.globalAlpha = 0.5; ctx.lineWidth = 8;
        circle(ctx, this.citadel.x, this.citadel.y, this.citadel.radius + 40 + pulse); ctx.stroke();
      }
    }
    ctx.restore();
    run.sovereigns.forEach(queen => { if (commanding(this)) drawSovereign(this, queen); });
    return result;
  };

  function drawSprite(engine, type, row, x, y, size, options = {}) {
    const image = engine.enemySpriteImages?.[type];
    const data = ENEMY_SPRITE_DATA[type];
    if (!engine.isSpriteReady(image)) return false;
    const frame = engine.prefersReducedMotion ? 0 : (engine.animationClock * (data.fps || 5)) % (data.columns || 4);
    return engine.drawAtlasFrame(image, data, frame, x, y, size, { row: data.layout === 'state_rows' ? row : undefined, ...options });
  }

  function drawSovereign(engine, queen) {
    const { ctx } = engine;
    const { color } = engine.getBossDefinition(queen.id);
    ctx.save();
    // Le bastion : une dalle d’or, distincte des socles de tours.
    ctx.beginPath();
    for (let index = 0; index < 8; index++) ctx.lineTo(queen.x + (Math.cos((index + 0.5) * Math.PI / 4) * 36), queen.y + 20 + (Math.sin((index + 0.5) * Math.PI / 4) * 20));
    ctx.closePath();
    ctx.fillStyle = 'rgba(18, 12, 26, 0.92)'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = queen.silenced > 0 ? '#64748b' : GOLD; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = color; ctx.globalAlpha = 0.8;
    ctx.beginPath(); ctx.ellipse(queen.x, queen.y + 20, 25, 13, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    drawSprite(engine, queen.id, queen.attack > 0 ? 2 : 0, queen.x, queen.y - 12, 88, {
      flipX: queen.flip, alpha: queen.silenced > 0 ? 0.45 : 1, shadowColor: color, shadowBlur: queen.attack > 0 ? 18 : 8
    });
  }

  function drawAir(engine, run) {
    const { ctx } = engine;
    const small = engine.getReadableWorldSize(4, 3);
    run.squads.forEach(ally => {
      // Un socle d’or : au premier regard, celle-ci est des nôtres.
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(ally.x, ally.y + 12, 14, 6, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
      if (!drawSprite(engine, ally.type, 0, ally.x, ally.y, engine.getUnitVisualSize(Math.min(60, (ENEMY_SPRITE_DATA[ally.type]?.size || 40) * 1.45), 24), { flipX: ally.flip, shadowColor: GOLD, shadowBlur: 6, alpha: Math.min(1, ally.life) })) {
        ctx.fillStyle = GOLD; circle(ctx, ally.x, ally.y, 11); ctx.fill();
      }
      if (ally.hp < ally.maxHp) {
        ctx.fillStyle = 'rgba(0,0,0,0.72)'; ctx.fillRect(ally.x - 15, ally.y - 27, 30, small);
        ctx.fillStyle = '#4ade80'; ctx.fillRect(ally.x - 15, ally.y - 27, 30 * Math.max(0, ally.hp / ally.maxHp), small);
      }
    });
    engine.enemies.forEach(enemy => {
      if (enemy.dead) return;
      const state = enemy.eclipseCast;
      if (enemy.eclipseRole === 'heal' && state.windup > 0 && state.target) {
        ctx.globalAlpha = 0.9; ctx.strokeStyle = '#6ee7b7'; ctx.lineWidth = 4;
        line(ctx, enemy, state.target);
      } else if (enemy.eclipseRole === 'mirror' && state.active > 0) {
        ctx.globalAlpha = 0.3; ctx.fillStyle = '#bfdbfe';
        circle(ctx, enemy.x, enemy.y, 32); ctx.fill();
        ctx.globalAlpha = 1; ctx.strokeStyle = '#eff6ff'; ctx.lineWidth = 4; ctx.stroke();
      }
      if (enemy.eclipseWard && !enemy.eclipseWard.dead) {
        ctx.globalAlpha = 0.85; ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 5;
        line(ctx, enemy, enemy.eclipseWard);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
        line(ctx, enemy, enemy.eclipseWard);
      }
      if (enemy.eclipsePoison) {
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#a3e635';
        [-7, 0, 7].forEach(offset => { circle(ctx, enemy.x + offset, enemy.y - enemy.radius - 6, 2.6); ctx.fill(); });
      }
      const reset = enemy.eclipseBoss?.reset;
      if (reset) {
        const { windup, total } = enemy.eclipseBoss;
        ctx.globalAlpha = 0.25; ctx.strokeStyle = '#fff'; ctx.lineWidth = 10;
        circle(ctx, enemy.x, enemy.y, 74); ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = GOLD;
        circle(ctx, enemy.x, enemy.y, 74, -Math.PI / 2, (-Math.PI / 2) + (TAU * Math.max(0, windup / total))); ctx.stroke();
        const done = Math.max(0, Math.min(1, (reset.start - enemy.hp) / Math.max(1, reset.start - reset.goal)));
        label(engine, `REMISE À ZÉRO ${Math.ceil(windup)} · RUPTURE ${Math.round(done * 100)} %`, enemy.x, enemy.y + 94, PALE, 15);
      }
    });
    run.fx.forEach(entry => {
      const left = Math.max(0, entry.life / entry.total);
      ctx.strokeStyle = entry.color || GOLD;
      if (entry.kind === 'bolt') {
        ctx.globalAlpha = left; ctx.lineCap = 'round';
        ctx.lineWidth = entry.width + 3; line(ctx, entry, { x: entry.x2, y: entry.y2 });
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.5, entry.width / 2); line(ctx, entry, { x: entry.x2, y: entry.y2 });
      } else if (entry.kind === 'ring') {
        ctx.globalAlpha = left; ctx.lineWidth = 5;
        circle(ctx, entry.x, entry.y, entry.radius * (engine.prefersReducedMotion ? 1 : 1 - (left * 0.6))); ctx.stroke();
      } else if (entry.type === 'architect_zero') {
        engine.eclipsePose = [6, once(entry.life, entry.total)];
        drawSprite(engine, entry.type, 6, entry.x, entry.y, 126, { alpha: Math.min(1, left * 2) });
        engine.eclipsePose = null;
      } else drawSprite(engine, entry.type, 1, entry.x, entry.y, 90, { alpha: left });
    });
    ctx.globalAlpha = 1;
    run.strikes.forEach(zone => {
      if (!zone.label) return;
      const far = zone.wedge === undefined ? 0 : 300;
      label(engine, zone.label, zone.x2 === undefined ? zone.x + (Math.cos(zone.wedge || 0) * far) : (zone.x + zone.x2) / 2,
        zone.y2 === undefined ? zone.y + (Math.sin(zone.wedge || 0) * far) - (far ? 0 : zone.radius + 10) : (zone.y + zone.y2) / 2, '#fff', far ? 16 : 12);
    });
    if (commanding(engine)) {
      run.sovereigns.forEach(queen => {
        const { name } = engine.getBossDefinition(queen.id);
        label(engine, queen.silenced > 0 ? `RÉDUITE AU SILENCE ${Math.ceil(queen.silenced)}` : name.toUpperCase(), queen.x, queen.y + 48, queen.silenced > 0 ? '#cbd5e1' : '#fde68a', 11);
      });
    }
  }

  const baseRender = proto.render;
  proto.render = function renderEclipse(...args) {
    const result = baseRender.apply(this, args);
    const run = this.ctx && this.canvas && duoAllowed(this) ? this.eclipseRun : null;
    if (!run) return result;
    this.ctx.save();
    this.applyBattlefieldView(this.getBattlefieldView(this.canvas.width, this.canvas.height));
    drawAir(this, run);
    this.ctx.restore();
    return result;
  };

  Object.defineProperty(proto, '__infernalCityEclipsePactV1', { value: true });
  root.INFERNAL_CITY_ECLIPSE_PACT = Object.freeze({
    campaign: CAMPAIGN, waves: WAVES, loadout: LOADOUT, story: STORY, units: UNITS, bosses: BOSSES, thrones: THRONES, legions: LEGIONS, duos: DUOS, call: CALL,
    isUnlocked, isAllied, canRally, alliesOf, lockText, commanding, roadPoint
  });
})(typeof window !== 'undefined' ? window : globalThis);
