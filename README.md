# Infernal City: Valkyrie Sweeper

## Épilogue, six DLC, Opérations et cohérence — 23 décembre 2026

- **Épilogue — Le Jugement du Zénith** (`eclipse-pact-runtime.v1.js`) : vagues 31 à 45 après l'Acte III et le ralliement des dix Trônes. Douze unités, trois Générales, L'Architecte Zéro en quatre phases, souveraines postées et légions en renfort (touches R et T).
- **Les six DLC sont jouables** : dix vagues, deux cartes à mécanique propre, deux héroïnes, huit ennemis, deux boss, deux tourelles et une arme chacun. Socle commun : `dlc-campaign-core.v1.js` (mode d'emploi en tête de fichier) ; un fichier `dlc-<nom>-runtime.v1.js` par campagne. Équilibrage : `node scripts/simulate-dlc.cjs <campagne> 40`.
- **Chapitres de DLC** (`vn-dlc.v1.js`, `vn-guests-runtime.v1.js`) : 36 chapitres, 24 tenues (teintes du sprite existant) et 12 ambiances de Studio, gagnés en campagne.
- **Tour Infinitum** : dès l'étage 21, chaque étage franchi répare les tours et le rempart.
- **Opérations Mémoires, Journal de Guerre, Apex et Ruée des Trônes** (`memory-ops-runtime.v1.js`, `war-journal-runtime.v1.js`, `horizon-runtime.v1.js`).
- **Récit** : 18 chapitres d'avant-siège et 20 chapitres Aftermath (`vn-prequel.v1.js`, `vn-aftermath.v1.js`), non explicites et sans effet militaire.
- **Audio** : musique à couches suivant le combat, onze radios distinctes, voix de synthèse du navigateur sous-titrées (réglables dans les Paramètres).
- **Compétence active : touche E**, puis Entrée pour viser (Q déplace la caméra).
- **Les Dix Trônes** : 400 Bio-Coins supplémentaires au départ, salves de boss réduites, Citadelle réparée de 25 % après chaque Trône.
- Les tableaux de la bible (§1 à 14) sont générés par `node scripts/build-bible-tables.cjs` ; `tests/bible.test.js` signale toute dérive.

## Niveaux Prestige, saboteurs et Cathédrale Astrale — 23 décembre 2026

- **Tourelles niveaux 4 et 5** : débloqués par deux recherches Prestige (300 puis 500 crédits Haven) ; le niveau 5 ajoute un module passif au choix. Plafond au niveau 3 pendant le défi quotidien et l'Assaut Inversé.
- **Saboteurs et brèches** (`saboteurs-runtime.v1.js`) : cinq saboteurs EMP qui éteignent une tourelle 3 s (la toucher la relance) et une Porteuse de Brèche qui ouvre un mini-portail au bout de 8 s. Absents du défi quotidien, des chasses, de l'Assaut Inversé et du mode sans fin.
- **DLC-01 Cathédrale Astrale** (`dlc-astral-runtime.v1.js`) : campagne de 10 vagues lancée depuis les extensions du QG, avec deux cartes, deux héroïnes, deux tourelles, une arme, quatre ennemis et deux boss réservés à cette campagne. Point de contrôle et progression séparés. Chapitres VN, station radio et habillage du HUD de ce pack ne sont pas réalisés.

## Acte III, cartes Haven et recherche du Bastion — 22 décembre 2026

- **Acte III — Chute de l'Abîme** (`act-three-runtime.v1.js`) : campagne des vagues 21 à 30, débloquée par Les Dix Trônes, avec dotation de départ et double Trône aux vagues 25 et 30.
- **Cartes Haven** (`haven-maps-runtime.v1.js`) : ponts du Port, piliers de la Cathédrale, anneaux du Réacteur, remparts de la Citadelle Intérieure. Mécaniques inactives pendant l'Assaut Inversé. Ce module se charge avant `reverse-assault-runtime.v1.js`.
- **Recherche du Bastion** : améliorations permanentes en branches (`researchTree` dans `dlc-packs.v1.js`), neutres pendant le défi quotidien.

## Cité, lieutenants et Assaut Inversé — 22 décembre 2026

- **Cité** : `scripts/generate_citadel_city.py` (numpy, Pillow) produit la ville vue du dessus, sa version en ruine et ses lumières dans `assets/environment/citadel/`. La ruine apparaît entre 85 % et 25 % d'intégrité ; l'ancien bastion sert de repli.
- **Lieutenants** (`mini-boss-runtime.v1.js`) : Brann, Tysha, Orsk et Veyr aux vagues 4, 8, 12 et 14 des deux campagnes, chacun avec une aura et une mécanique annoncée et contrable. Absents du défi quotidien, de la Tour, du mode infini et des chasses.
- **Assaut Inversé** (`reverse-assault-runtime.v1.js`) : depuis le centre DLC, 11 Trônes × 3 sièges joués sur le vrai champ de bataille. La campagne est suspendue puis restaurée ; la prime est versée une seule fois par siège (`dlcSiegesCleared`).

## Échelle du champ de bataille — 22 décembre 2026

- La Citadelle passe de 76–80 à 156–160 unités de rayon ; son visuel, sa collision et son arc d'intégrité suivent ce seul rayon.
- Les unités, tourelles, drones et accessoires sont affichés à 68 % (`UNIT_VISUAL_SCALE`) ; les boss gardent leur taille. Une partie s'ouvre à 150 % (`BATTLEFIELD_PLAY_ZOOM`) ; « Cadrer » montre toujours toute la carte.
- Le monde logique reste en 1200 × 800 : routes, terrains et sauvegardes sont inchangés. Une défense sauvegardée sous la nouvelle emprise est déplacée au point valide le plus proche.
- Les armes et orbites de la Citadelle partent du rempart (`citadelOutset`). Les défenses de 150 unités de portée ou plus gagnent environ 15 % pour compenser le tour de cité plus large.

## Moteur atmosphérique — 22 décembre 2026

Le champ de bataille reste un Canvas 2D sans dépendance ; un moteur WebGL2
(`atmosphere-gl.v1.js`) calcule la lumière et la météo, `graphics-runtime.v1.js`
les relie au jeu. Rendu uniquement : aucune règle, sauvegarde ou collision ne change.

- **Illumination globale** : radiance cascades 2D avec occlusion et rebond.
  Citadelle, portails, tirs, tourelles, brasiers, explosions et foudre éclairent
  le relief du terrain. C’est l’équivalent 2D de Lumen, qui n’existe que dans Unreal.
- **Ciel** : cycle de huit minutes de jeu (aube, jour, crépuscule, nuit lunaire).
- **Nuages volumétriques** : lancer de rayons dans un bruit 3D. Le même champ de
  densité produit les nuages et leurs ombres au sol ; le vent déplace les deux.
- **Météo** : transitions progressives, pluie en perspective, impacts, flaques qui
  sèchent lentement, brume éclairée par les sources, foudre espacée d’au moins cinq
  secondes. Les unités, cibles et télégraphes restent dessinés au-dessus.
- **Streaming et LOD** : relief chargé en asynchrone avec mipmaps, atlas réduits à la
  demande (un niveau par image, budget mémoire LRU), entités hors champ non dessinées.
- **HiDPI** : le canvas suit la densité de l’écran, jusqu’à ×2 en Ultra.

Réglage dans Paramètres → **Qualité graphique** (propre à l’appareil, hors sauvegarde).
« Automatique » baisse d’un niveau si la fluidité chute. Sans WebGL2 matériel, en
« Performance » ou en contraste renforcé, la météo d’origine est utilisée. Le
mouvement réduit fige nuages et vent et supprime pluie et foudre.

## Sprites intégrés et domaines illustrés — 24 novembre 2026

- `completion-v1` contient maintenant 124 atlas PNG natifs, soit 4 616 cellules :
  111 atlas de combat et 13 ressources de présentation intégrées. Les unités
  historiques Swarmer, Runner, Brute, Hellwarden et les versions boss de Vespera
  et Carmilla rejoignent le pack.
- Les dix portraits animés sont disponibles dans le Studio et pour les expressions
  VN neutres ; pluie acide, orage ionique et débris de recyclage utilisent leurs
  séquences dédiées. Les tailles des silhouettes, rotations et aperçus de
  construction sont conservés.
- `illustrated-v1` contient 107 ressources : 91 atlas et 16 décors. Les six domaines
  ont deux cartes sélectionnables, un monument animé et une galerie de personnages
  et d’arsenal. Les quatre duos et le brouillard possèdent leurs effets propres.
  Le choix de carte persiste après rechargement. Quatre terrains d’Haven nommés
  dans la Bible rejoignent aussi le sélecteur tactique avec leurs routes.
- Les dix unités aériennes rejoignent les emplacements aériens des vagues et
  d’Infinitum, avec leurs PV/vitesses déjà déclarés et leurs quatre états animés.
  Six projectiles et trois réactions élémentaires ont maintenant des effets
  distincts en combat, avec impacts et variantes Overdrive.
- Douze ennemis premium nommés dans la Bible rejoignent la galerie de leurs
  trois domaines. Ces ennemis, les personnages et les arsenaux DLC encore sans
  contrat de combat restent des ressources de catalogue. Ils constituent les
  premiers designs des entrées nommées du catalogue. Les visuels existants servent
  de références d’identité seulement pour les personnages déjà illustrés.
- Les images natives sont chargées à la demande après l’entrée dans le jeu, avec
  rendu de secours et respect du mouvement réduit. Elles ne sont pas précachées
  en bloc par la PWA.
- [Inventaire du jeu principal](docs/SPRITE_COMPLETION.md),
  [pack DLC illustré et validation](docs/DLC_ILLUSTRATED_ASSETS.md),
  [suite des manquants et intégration](docs/SPRITE_CONTINUATION_20261124.md),
  [audit des besoins](docs/ASSET_GAPS_20261124.md) ;
  [lecteur des sprites](docs/sprite-completion-review.html) à ouvrir depuis un
  serveur HTTP local.

## Mise à jour 2.11 — Passe professionnelle

- Campagne, chasses du Codex et Tour Infinitum utilisent désormais des états
  de partie isolés. Une victoire ou une défaite secondaire restaure la vague,
  les défenses, l'économie et le checkpoint de campagne sans les altérer.
- Le défi quotidien impose son héroïne, son terrain, ses trois défenses, ses
  mutateurs et sa graine. Une nouvelle tentative reconstruit le même contrat
  et la récompense permanente n'est accordée qu'une fois par jour.
- Les vagues 16 à 20 des Dix Trônes sont entièrement composées et progressives.
  Le runtime applique les récompenses, temps d'intermission, traits et escorts
  définis dans les scripts de campagne.
- Les checkpoints importés sont canonisés et bornés, l'import portable est
  transactionnel, la remise à zéro couvre campagne et VN, et une sauvegarde
  provenant d'une version future est préservée plutôt qu'écrasée.
- Le portail 18+ ne déclenche plus le téléchargement des terrains, atlas et CG.
  Après consentement, seuls le terrain et les sprites utiles sont préchauffés ;
  le reste est chargé à la demande dans un cache média LRU.
- Les sept décors OpenAI conservent leurs masters PNG et utilisent des dérivés
  WebP déterministes en jeu, réduisant leur poids cumulé d'environ 18,5 à
  2,7 Mio sans modifier la direction artistique.
- Le briefing garde son action principale dans la zone visible, le champ de
  bataille accepte portrait et paysage, les entrées clavier/manette respectent
  toutes les modales, et le canvas suit la préférence système de mouvement
  réduit.
- La livraison ajoute audit statique et tests sous GitHub Actions, en-têtes de
  sécurité Vercel, métadonnées sociales, `robots.txt` et `sitemap.xml`.

## Mise à jour 2.10 — Éros Time hors champ

- Les dix héroïnes et les dix Trônes possèdent maintenant une séquence Éros
  Time de trois CG OpenAI indépendantes : prélude sensuel, ellipse dans une
  pièce entièrement vide, puis retour au calme couvert.
- Chaque prélude réunit la femme et un groupe cohérent de deux à six hommes,
  tous adultes de 28 ans ou plus, autonomes et hors de sa chaîne de
  commandement. Le consentement est affirmé, révocable et chacun conserve une
  sortie libre.
- Toute relation intime reste hors champ. Les images ne montrent ni nudité,
  acte sexuel, fluide, contrainte ou accessoire explicite ; l’ellipse ne
  contient aucune personne, silhouette ou réflexion.
- La grille affiche une carte par personnage, soit vingt entrées, puis le
  lecteur navigue entre les trois fichiers 16:9 sans les recadrer. Un filtre
  permet d’isoler chaque séquence et rappelle le nombre de partenaires.
- Ces archives suivent les déblocages existants et ne modifient ni romance,
  confiance, sauvegarde, monnaie, statistiques ou progression militaire.

## Mise à jour 2.9 — Routes de vies alternatives

- Les soixante CG corporelles ne sont plus des images ouvertes par un simple
  jalon militaire. Chacune conclut maintenant une route Visual Novel
  indépendante : « Se choisir entière » pour la chronologie chubby,
  « L’avenir protégé » pour la maternité et un flash-back de premières
  missions ou premier règne.
- Les dix héroïnes et les dix Trônes disposent de trois routes chacune. Une
  héroïne devient disponible avec son déblocage normal ; un Trône exige sa
  première neutralisation. La CG finale reste cachée jusqu’à la conclusion de
  sa propre route.
- Chaque parcours contient exactement vingt-neuf répliques, deux décisions et trois
  branches à chaque carrefour. Réplique, branche et progression sont
  sauvegardées séparément afin de permettre une reprise précise.
- Les trois chronologies sont parallèles : chubby n’est jamais une étape vers
  la grossesse, et aucune apparence n’est présentée comme supérieure. Ces
  routes individuelles ne requièrent aucun accord romantique et ne modifient
  ni la confiance, ni la monnaie, ni les statistiques ou l’efficacité militaire.
- Les flash-backs « jeunes années » sont explicitement datés après 27 ans
  révolus. Ils montrent des débuts de carrière adultes, non sexuels, et jamais
  une adolescente ou une version « tout juste majeure ».
- Le filtre « Routes corporelles VN » possède un sélecteur de participante et
  un résumé accessible des routes terminées ou à reprendre.

## Mise à jour 2.8 — Parenthèses privées

- Les dix héroïnes et les dix antagonistes disposent chacune d’une séquence
  narrative en trois CG OpenAI indépendantes : anticipation, ellipse abstraite
  dans une pièce entièrement vide, puis retour au calme.
- Les soixante images conservent l’identité et la palette des portraits boudoir.
  Elles montrent au plus une femme clairement adulte, toujours vêtue d’une
  tenue opaque et couvrante, sans nudité, acte, jouet sexuel ou fluide.
- Le nouveau filtre « Parenthèses privées » les range par personnage et par
  étape. Le lecteur CG possède des commandes précédente/suivante, un indicateur
  1/3 à 3/3 et désactive les directions impossibles.
- L’ellipse ne raconte aucun acte sexuel : le personnage quitte le cadre et les
  rideaux, le quasi-noir et les impulsions lumineuses indiquent seulement que
  du temps passe. Le retour montre une détente personnelle réussie.
- Les règles de déblocage existantes restent inchangées et ces archives
  n’accordent aucune monnaie, statistique ou récompense de combat.

Roguelite de défense cyber-gothique en HTML, CSS et JavaScript natifs.

## Mise à jour 2.7 — Boudoirs individuels

- Les dix héroïnes et les dix antagonistes possèdent chacune une CG boudoir
  OpenAI indépendante, plein cadre et cohérente avec son visage, sa coiffure,
  son espèce, sa palette et son archétype.
- Les vingt portraits montrent une seule femme clairement adulte dans une
  tenue opaque et couvrante. Ils restent sensuels mais non nus, sans acte,
  accessoire sexuel explicite, fluide ou cadrage anatomique insistant.
- Une nouvelle catégorie « Boudoirs individuels » les regroupe dans les
  Archives Sensuelles. L’héroïne active reçoit aussi une pose « Boudoir
  signature » dans le Studio, sans remplacer ses trois compositions existantes.
- Les héroïnes suivent leur déblocage normal et les souveraines exigent la
  neutralisation de leur Trône. Ces images n’accordent aucun avantage de combat.

## Mise à jour 2.6 — Trois vies adultes

- Les dix héroïnes et les dix antagonistes disposent chacune de trois nouvelles
  CG indépendantes et plein cadre : variante chubby respectueuse, maternité
  enceinte dans une scène calme hors-combat, puis débuts de carrière ou premier
  règne. Aucun montage ou triptyque ne mélange les trois chronologies.
- Le troisième volet conserve des traits et proportions clairement adultes avec
  un âge minimum de 27 ans. Il ne s’agit jamais d’une version adolescente ou
  « tout juste majeure » sexualisée.
- Les soixante archives préservent visage, coiffure, espèce, palette et costume à
  partir des portraits et atlas OpenAI existants. Elles restent entièrement
  vêtues, non explicites et sans fétichisation de la morphologie ou de la
  grossesse.
- Les CG d’héroïne suivent leur déblocage normal ; celles d’antagoniste exigent
  d’avoir neutralisé le Trône correspondant. Aucune archive n’accorde de
  monnaie, récompense ou avantage de combat.

## Mise à jour 2.5 — Archives Sensuelles

- Les dix Trônes possèdent désormais deux CG cinématiques chacune :
  introduction lors de leur première apparition de la sortie et retrait après
  leur neutralisation. Une file dédiée évite toute superposition avec les choix
  de niveau, le QG ou le Game Over.
- Une nouvelle surface du QG regroupe dix escales en maillot, cinq romances
  femme-femme et cinq scènes après-intimité entre adultes consentantes. Les
  rapprochements restent non nus ; l’acte intime demeure hors champ, au fondu
  noir, puis la narration reprend dans un moment couvert et calme.
- Quatre Game Over coquins montrent une antagoniste victorieuse taquinant une
  héroïne adulte, entièrement vêtue et indemne. Ils ne comportent ni contact
  sexuel forcé ni violence graphique et ne modifient aucune récompense.
- Les 44 nouvelles CG OpenAI sont chargées et mises en cache à la demande. Les
  archives se débloquent avec les mêmes jalons que les héroïnes ou après un
  premier Game Over, sans coût et sans conséquence militaire.

## Mise à jour 2.4 — Les Dix Trônes

- Dix nouvelles héroïnes adultes et originales rejoignent les six commandantes
  historiques : Nyx Circuit, Aurelia Brassheart, Maris Blacktide, Zahra des
  Mille-Ciels, Mircalla Dollheart, Isolde Mourne, Hana Kurogane, Freyja
  Rimeborne, Vega Solari et Amara Verdigris. Leur direction va du cyberpunk au
  steampunk, de la corsaire abyssale à la noblesse gothique, sans reprendre
  l’apparence d’un personnage sous licence.
- Chaque nouvelle héroïne possède un kit complet et mesurable : passif,
  compétence active ciblée, ultime chargé, règle de déblocage, rôle tactique et
  affinités de défenses.
- Dix antagonistes adultes et originales occupent les Trônes : Xyra Bioforge,
  Lady Ossuary, Nhal’Zara, Astarra Infernale, Umbrael Shadow, Pestifera, Vexara
  Dreadtide, Kali-X, Malika Ash-Djinn et Madame Noctis. Chaque combat de boss
  comporte trois phases télégraphiées, des motifs distincts, un contre-jeu et
  des récompenses propres.
- La campagne « Les Dix Trônes » déroule vingt vagues et introduit un nouveau
  boss toutes les deux vagues. Elle cohabite avec la Guerre des Quatre Portes
  et conserve sa progression dans la sauvegarde.
- Le Codex des antagonistes rassemble profils, phases et conseils ; chaque
  chasse devient rejouable après la première neutralisation du Trône concerné.
- Le Salon Nocturne reçoit trente chapitres VN supplémentaires, soit trois
  longues conversations par nouvelle héroïne, avec embranchements de lore,
  limites explicites et consentement révocable sans pénalité militaire.
- Les atlas 4×4, portraits, expressions et CG cohérentes proviennent d’assets
  OpenAI originaux. Après le portail adulte, seuls les atlas nécessaires à la
  première sortie sont préchauffés ; héroïnes non sélectionnées, Trônes, portraits
  et CG sont téléchargés puis mis en cache à leur sélection ou à leur apparition.

## Fondations 2.3 — La Guerre des Quatre Portes

- Quatre théâtres tactiques sur un monde fixe de 1 200 × 800 : Convergence,
  Muraille occidentale, Veille du Sud et Double Faille. La rotation de campagne
  alterne ces configurations sans déplacer artificiellement les unités.
- Les terrains asymétriques changent réellement les lignes d’arrivée :
  Citadelle à gauche avec hordes venant de droite, défense nord contre assaut
  du sud, ou double voie parallèle.
- Quinze vagues déterministes de la campagne historique annoncent leur prochaine composition. Les unités
  volantes, protectrices, diviseuses et d’artillerie demandent chacune une
  réponse différente.
- Chaque défense possède deux spécialisations définitives, et les six héroïnes
  ont désormais un pouvoir ciblable propre.
- Défi quotidien déterministe, historique local des runs et Tour Infinitum
  poursuivie par segments de dix étages à mutateurs cumulés.
- Studio 2.10 : pose, ambiance, intensité artistique suggestive ou intimiste et
  galerie des conclusions. Tous les modèles sont adultes et chaque séance
  reste facultative, consentie et révocable.
- Paramètres centralisés pour volumes, contraste, taille du texte, détection de
  manette et sauvegarde portable JSON.

## Boucles de jeu

- Campagne historique complète de 15 vagues avec boss aux vagues 5, 10 et 15,
  plus Les Dix Trônes en 20 vagues avec dix boss ; chacune possède son écran de
  victoire, son épilogue et un mode infini optionnel.
- Trois difficultés qui modifient réellement la Citadelle, les ennemis et les
  récompenses.
- Tour Infinitum de 100 étages avec mutateur verrouillé par étage et conclusion
  dédiée.
- Checkpoint automatique au début de la vague suivante, records locaux et
  métaprogression.
- Vingt défenses améliorables jusqu’au niveau 3 et revendables à 60 % de la
  valeur investie.
- Monde logique fixe 1200 × 800, indépendant de l’écran, entouré de quatre
  couloirs d’arrivée de 320 unités — exactement cinq fois l’ancienne profondeur.
  La caméra tactique les cadre entre les HUD sur bureau et mobile, sans
  téléporter les hordes lors d’une rotation.
- Sol, terrain d’approche et quatre portails cyber-infernaux, vingt défenses,
  sept archétypes ennemis, six héros historiques et les vingt personnages de
  l’extension animés à partir d’assets OpenAI.
- Quartier Général : commandantes, escadrille de familiers améliorable,
  mercenaires en patrouille, boutique, archives, Salon Nocturne et mini-jeu.
- Visual novel relationnel : 18 chapitres historiques et 30 nouveaux chapitres
  pour les dix héroïnes adultes, plus 60 routes individuelles de vies
  alternatives pour héroïnes et Trônes, avec reprise et choix persistants.

## Contenu adulte

Le jeu est réservé aux personnes majeures. Tous les personnages relationnels et
les antagonistes sont explicitement adultes ; les personnages relationnels ont
au moins 27 ans. Les romances sont facultatives, séparées des alliances
militaires et reposent sur un consentement libre et révocable. Les scènes
intimes restent suggestives et se terminent par un fondu au noir.
Les choix VN ne sont ni chronométrés ni présélectionnés. Pause, limite et
révocation préservent toujours la confiance et l’efficacité militaire.

## Lancer le jeu

```powershell
py -m http.server 4173 --bind 127.0.0.1
```

Ouvrir ensuite `http://127.0.0.1:4173/`.

## Vérifier

```powershell
npm.cmd run check
```

Le projet ne requiert aucune dépendance ni étape de compilation.

## Installation et mode hors ligne

Le jeu enregistre un service worker sur `localhost` ou depuis une origine HTTPS.
Après une première visite en ligne, le shell, les scripts essentiels — dont le
registre des personnages — et les icônes sont précachés. Les terrains, atlas
de combat, personnages, portraits, expressions et CG
narratives, grands terrains asymétriques et compositions du Studio 2.10
rejoignent un cache média séparé à leur première consultation. Le service
worker les sert ensuite en priorité depuis ce cache. Cela conserve une
installation initiale sous le budget de 20 Mio sans sacrifier leur disponibilité
hors ligne après découverte. Le manifeste 2.11 et les icônes PNG 192/512
permettent de proposer l’installation en application autonome.

Les actifs cœur portent un nom de version et le code utilise le réseau en
priorité lorsqu’il est disponible, puis le cache hors ligne en secours. Le
cache actif reste versionné dans `sw.js`.

## Direction visuelle OpenAI

La texture raccordable de l’arène, le terrain orthographique d’approche et les
dix planches historiques 4×4 ont été générés avec l’outil ImageGen intégré
d’OpenAI. Vingt nouvelles planches 4×4 donnent à chacune des dix héroïnes et des
dix antagonistes ses états de veille, déplacement, attaque et compétence ou
phase ultime. Les portraits, expressions et trente CG de chapitre conservent
les mêmes silhouettes, palettes et costumes originaux. La passe 2.5 ajoute
vingt cinématiques de Trône et vingt-quatre archives adultes non graphiques ;
la passe 2.6 ajoute soixante CG indépendantes de diversité corporelle et
chronologique ; la passe 2.7 complète le roster avec vingt boudoirs
individuels ; les passes 2.8 et 2.9 ajoutent soixante parenthèses privées puis
soixante routes VN ; la passe 2.10 apporte soixante CG Éros Time entièrement
hors champ pour les vingt femmes du roster.

Les neuf planches de combat historiques couvrent les vingt défenses, les sept
archétypes ennemis et les six héros de départ. Le canvas choisit les frames
selon les états réels : charge/tir/recul, locomotion/attaque/impact et
attaque/compétence héroïque. Le héros choisi est rendu physiquement sur la
Citadelle et ses leurres utilisent aussi sa planche.

La dixième planche anime les quatre portes lointaines (veille, avertissement,
ouverture, fermeture). Les vagues tournent entre nord, est, sud et ouest ; le
HUD affiche le secteur et l’ETA de la menace la plus proche.

La côte panoramique et six CG de conversations ont également été générées avec
ImageGen à partir des portraits établis. Leurs ancres d’identité, compositions
et prompts finaux sont documentés dans `assets/CG_PROMPTS.md`.

Les chemins, lignes, colonnes et résumés des prompts sont documentés dans
`assets/animations/atlas-manifest.json`.

## Contrôles

- Souris ou tactile : sélectionner puis placer une défense ; toucher une
  défense existante pour l’améliorer ou la vendre.
- Clavier sur le champ de bataille : flèches pour déplacer le curseur,
  `Entrée` ou `Espace` pour construire ou gérer la défense visée.
- `B` : focaliser la barre de défenses ; flèches gauche/droite pour choisir,
  `Échap` pour revenir au champ de bataille.
- `F` : activer Overdrive lorsqu’il est chargé.
- Quartier Général : mettre le combat en pause et gérer l’équipe.
- Salon Nocturne : ouvrir « Histoire VN », lire ligne par ligne, consulter
  l’historique ou reprendre plus tard exactement au même beat.
