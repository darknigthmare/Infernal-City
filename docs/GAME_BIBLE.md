# Infernal City: Valkyrie Sweeper — Bible Officielle du Jeu

> **Version du contrat logiciel :** `3.1.0` · **Langue principale :** Français · **Sources vérifiées :** extraction directe depuis le dépôt (`game.v9.js`, `characters.v1.js`, `expansion.v1.js`, `enemy-legions*.v1.js`, `gameplay-professional.v1.js`, `vn-*.v1.js`, `adult-scenes.v1.js`, `audio.v8.js`, `index.html`, `gameplay-pro.v1.css`).
>
> Les blocs `<!-- auto:… -->` des sections 1 à 14 sont produits depuis le code par `node scripts/build-bible-tables.cjs` ; `tests/bible.test.js` échoue dès qu’ils en divergent. Ne pas les modifier à la main.

---

## 1. Vision, Piliers & Contrat de Contenu (18+)

### 1.1 Identité du projet
- **Genre :** Hybride **Tower Defense tactique** + **Action / Survivant de Citadelle** + **Visual Novel adulte consensuel**.
- **Ton :** Cyber-gothique militaire, dramatique sur le front, intimiste et consensuel au Quartier Général.
- **Boucle centrale :** Défendre la **Citadelle Haven** au centre de l’arène face aux vagues convergentes des légions infernales, construire et spécialiser des tourelles, activer les compétences des Valkyries et les armes orbitales, puis débloquer chapitres narratifs, tenues et archives entre les assauts.

### 1.2 Contrat de contenu adulte (gelé & vérifié par tests)
Toutes les scènes narratives et archives adultes respectent un contrat strict, vérifié automatiquement par `tests/*.test.js` :
- **Âge minimum :** tous les personnages jouables et PNJ majeurs, compagnes des extensions comprises, sont des **adultes (27 ans et plus)**.
- **Consentement & révocabilité :** refus, pause et révocation immédiats à tout moment, sans pénalité ni perte de progression.
- **Non explicite / hors champ :** `loreChoicesAreNarrativeOnly: true`, aucune récompense militaire ou gameplay liée aux scènes intimes (boudoir, parenthèse privée, Éros Time, romances entre femmes).
<!-- auto:archives-adultes -->
- **Archives adultes (`adult-scenes.v1.js`) :** `60` routes corporelles individuelles, `224` scènes bonus, `10` couples de cinématiques d’introduction et de défaite des Trônes.
<!-- /auto -->

---

## 2. Univers, Lore & Chronologie de Campagne

### 2.1 Lieux & factions majeures
- **Infernal City :** mégapole côtière assiégée, fracturée entre les chaussées d’approche et le périmètre fortifié central.
- **Citadelle Haven :** bastion octogonal blindé protégé par un dôme bouclier Aegis géodésique et un cœur réacteur central. La Valkyrie commandante se tient sur la flèche de commandement.
- **Les Quatre Portes (Acte I) :** campagne de 15 vagues ; quatre quadrants d’invasion (nord, est, sud, ouest) convergent vers Haven et l’assaut culmine avec le Léviathan.
- **Les Dix Trônes (Acte II) :** campagne distincte de 20 vagues ; dix souveraines de guerre, une toutes les deux vagues, commandent dix légions (50 types d’ennemis).
- **Chute de l’Abîme (Acte III) :** vagues 21 à 30, ouvertes après les Dix Trônes. Les souveraines vaincues reviennent ensemble ; deux Trônes simultanés aux vagues 25 et 30, Astarra Infernale et Madame Noctis pour finir.
- **Cathédrale Astrale (DLC-01) :** campagne parallèle de 10 vagues, du Parvis Solaire à la Nef d’Horlogerie, contre la Carillonneuse Célestia (30 ans) puis l’Archonte Aurélia-X (41 ans).

### 2.2 Dépêches narratives de campagne (`CAMPAIGN_STORY_DISPATCHES`)
Muettes dans la Tour, le Défi quotidien, le mode sans fin et les chasses.

<!-- auto:depeches -->
| Campagne | Vague | Dépêche tactique |
|---|---:|---|
| Quatre Portes | **1** | Quatre Portes · Secteur 01 : les avant-gardes infernales sondent le périmètre d’Haven. Verrouillez les approches. |
| Quatre Portes | **3** | Relais de la Muraille : les meutes rapides contournent nos premiers bastions. Croisez les tirs de couverture. |
| Quatre Portes | **5** | Première brèche contenue : nos batteries tiennent, mais l’ennemi déploie déjà ses unités blindées sur les axes. |
| Quatre Portes | **8** | Alerte tactique Quatre Portes : signatures d’artillerie lourde repérées. Surveillez les tirs de siège longue portée. |
| Quatre Portes | **10** | Cœur du siège d’Haven : les lignes extérieures ploient sous la pression. Maintenez le réseau énergétique intact. |
| Quatre Portes | **12** | Assaut coordonné sur les quatre quadrants : aucune porte ne doit céder avant la relève de la garde. |
| Quatre Portes | **15** | Dernier assaut des Quatre Portes : le Léviathan approche. Toute la puissance d’Haven sur la brèche ! |
| Dix Trônes | **1** | Ouverture des Dix Trônes : au-delà des portes brisées, les seigneurs de guerre prennent personnellement le commandement. |
| Dix Trônes | **11** | Cinq Trônes repoussés, cinq encore debout. Les cours suivantes connaissent désormais nos lignes. |
| Dix Trônes | **18** | Protocole Dix Trônes : les régiments d’élite convergent vers la Citadelle. Optimisez chaque tourelle et chaque relais. |
| Dix Trônes | **20** | Assaut final des Dix Trônes : le dernier sceau vacille. Tenez Haven jusqu’à l’aube, Commandant. |
<!-- /auto -->

---

## 3. Personnages Jouables — Les Valkyries Adultes

La compétence active se lance par `E` ou son bouton (puis un point du terrain), l’ultime (Overdrive) par `F` ou son bouton quand la jauge est pleine.

### 3.1 Garde d’origine (6 héroïnes historiques)
<!-- auto:heroines-origine -->
| ID | Nom | Âge | Titre | Compétence active | Ultime | Passif | Arme de départ |
|---|---|---:|---|---|---|---|---|
| `aria` | **Commandante Aria** | 34 | Valkyrie Aegis | Interception Aegis (12 s) | Protocole Dernière Ligne | Discipline Aegis | `vulcan` |
| `kira` | **Kira l’Ombre** | 29 | Infiltratrice Fantôme | Hologramme d’Ombre (10 s) | Exécution Fantôme | Marquée dans l’Ombre | `railgun` |
| `rin` | **Rin** | 28 | Haute Prêtresse de Flamme | Vortex Enflammé (14 s) | Pacte du Phénix | Braises Sacrées | `flamethrower` |
| `selene` | **Sélène** | 31 | Oracle Cyber-Lunaire | Faisceau Lunaire (11 s) | Seconde Immobile | Prévision Lunaire | `plasma` |
| `vespera` | **Impératrice Vespera** | 146 | Souveraine Abyssale | Ordre Abyssal (16 s) | Décret de la Souveraine | Tribut Impérial | `plasma` |
| `carmilla` | **Reine Carmilla** | 312 | Impératrice de Sang | Pacte de Sang (13 s) | Requiem Écarlate | Intérêt Écarlate | `railgun` |
<!-- /auto -->

### 3.2 Extension Dix Trônes (10 héroïnes supplémentaires)
Atlas : `assets/characters/heroines/<slug>-atlas-v1.png`.

<!-- auto:heroines-extension -->
| ID | Nom | Âge | Titre | Compétence active | Ultime | Passif | Arme de départ |
|---|---|---:|---|---|---|---|---|
| `nyx` | **Nyx Circuit** | 30 | Ronin des Néons | Faille Chromatique (11 s) | Blackout de la Cité | Fantôme de Paquet | `railgun` |
| `aurelia` | **Aurelia Brassheart** | 36 | Maréchale des Engrenages | Chrono-Soupape (13 s) | La Minute Dorée | Maintenance Brassheart | `vulcan` |
| `maris` | **Capitaine Maris Blacktide** | 33 | Corsaire de la Marée Noire | Bordée Blacktide (14 s) | Armada Spectrale | Part de la Corsaire | `plasma` |
| `zahra` | **Zahra des Mille-Ciels** | 28 | Princesse des Dunes Stellaires | Mirage des Mille-Ciels (12 s) | Palais de l’Aube | Traces du Désert | `plasma` |
| `mircalla` | **Mircalla Dollheart** | 29 | Duchesse de Porcelaine Noire | Cour de Porcelaine (15 s) | Maison de Poupée Noire | Étiquette de Porcelaine | `railgun` |
| `isolde` | **Isolde Mourne** | 35 | Cantatrice du Dernier Deuil | Requiem Mourne (13 s) | Chœur des Dernières | Harmonie du Deuil | `flamethrower` |
| `hana` | **Hana Kurogane** | 32 | Shogun du Chrome Pourpre | Lune Kurogane (10 s) | Un Souffle, Sept Coupes | Fourreau Vide | `railgun` |
| `freyja` | **Freyja Rimeborne** | 38 | Jarl des Tempêtes Cryoniques | Serment du Blizzard (14 s) | Contre-Charge Fimbul | Serment du Givre | `vulcan` |
| `vega` | **Vega Solari** | 31 | Paladine de l’Héliosphère | Lance Héliosphérique (12 s) | Couronne Solari | Vigie Héliosphérique | `plasma` |
| `amara` | **Amara Verdigris** | 34 | Alchimiste des Jardins Toxiques | Floraison Verdigris (15 s) | Le Jardin après la Ruine | Jardin Symbiotique | `flamethrower` |
<!-- /auto -->

### 3.3 Cathédrale Astrale (2 héroïnes réservées au DLC-01)
<!-- auto:heroines-dlc -->
| ID | Nom | Âge | Titre | Compétence active | Ultime | Passif | Arme de départ |
|---|---|---:|---|---|---|---|---|
| `seraphine` | **Séraphine Vesper-Sol** | 29 | Garde du Méridien | Prisme Orbital (11 s) | Zénith d’Or | — | `seraphic_ray` |
| `beatrice` | **Béatrice Horologia** | 33 | Maîtresse des Rouages | Ralentissement Astral (13 s) | Minuit Solaire | — | `seraphic_ray` |
<!-- /auto -->

---

## 4. Antagonistes — Les Dix Trônes & Le Léviathan

- **Léviathan :** boss final de la campagne *Quatre Portes* (vague 15).
- **Les Dix Trônes :** chacune possède **3 phases distinctes** (seuils `66%` et `33%` PV) et une cinématique d’introduction et de défaite dédiée. Atlas : `assets/characters/villains/<slug>-atlas-v1.png`.
- **PV :** valeurs avant la hausse par vague et la difficulté. Dans la campagne, les quatre premiers Trônes sont affaiblis (facteur indiqué) parce qu’ils affrontent un arsenal naissant ; chasses et Défi quotidien gardent les PV pleins, l’Acte III applique ses propres réglages.
- **Salves :** dans la campagne des Dix Trônes, chaque projectile de Trône reçu par la Citadelle compte pour moitié, sa silhouette interceptant des éventails entiers.
- **Lisibilité :** le voile d’Umbrael retombe toujours quelques secondes entre deux disparitions ; les zones de boss superposées n’infligent qu’un seul dégât par battement à une même défense.

<!-- auto:trones -->
| ID | Nom | Titre | Âge | Vague | PV | Signature | Phases |
|---|---|---|---:|---:|---:|---|---|
| `xyra` | **Xyra Bioforge** | Démone Biomécanique | 214 | 2 | 5100 × 0,5 | Reconstitution Bioforge | 1. Éveil de la Forge · 2. Mue d’Acier · 3. Apothéose Biomécanique |
| `ossuary` | **Lady Ossuary** | Maîtresse Squelette | 487 | 4 | 5900 × 0,6 | Rempart Ossuaire | 1. Valse des Os · 2. Cathédrale Blanche · 3. Trône Ossuaire |
| `nhalzara` | **Nhal’Zara** | Impératrice du Vide | 1200 | 6 | 6400 × 0,75 | Translation d’Horizon | 1. Couronne du Néant · 2. Horizon Brisé · 3. Zéro Absolu |
| `astarra` | **Astarra Infernale** | Reine des Enfers | 666 | 8 | 7200 × 0,9 | Aura du Trône Ardent | 1. Tribut de Braise · 2. Portes de Gehenne · 3. Règne Incandescent |
| `umbrael` | **Umbrael Shadow** | Maîtresse des Ombres | 308 | 10 | 6800 × 0,65 | Voile Vivant | 1. Voile Vivant · 2. Nuit Sans Bord · 3. Éclipse Dévorante |
| `pestifera` | **Pestifera** | Duchesse des Pestes | 531 | 12 | 7900 × 0,8 | Floraison Corrosive | 1. Premier Miasme · 2. Floraison Septique · 3. Jardin de la Fin |
| `vexara` | **Vexara Dreadtide** | Amirale de l’Abîme | 402 | 14 | 8500 × 0,5 | Bordée de l’Abîme | 1. Bordée Maudite · 2. Marée des Noyées · 3. Dernier Pavillon |
| `kalix` | **Kali-X** | Dominatrice Quantique | 289 | 16 | 8200 × 0,75 | Distorsion Kali | 1. Calcul de Chasse · 2. Temps Fractionné · 3. Singularité Kali |
| `malika` | **Malika Ash-Djinn** | Sultane des Cendres | 904 | 18 | 9100 × 0,7 | Palais des Mirages | 1. Mirage de Cendre · 2. Palais Incendié · 3. Souhait de Ruine |
| `noctis` | **Madame Noctis** | Tisseuse de Cauchemars | 777 | 20 | 10500 × 0,85 | Emprise Nocturne | 1. Premier Songe · 2. Sommeil de Haven · 3. Nuit Éternelle |
<!-- /auto -->

### 4.1 Déroulé des vingt vagues
<!-- auto:vagues-trones -->
| Vague | Nom | Carte | Composition |
|---:|---|---|---|
| 1 | **Les Forges de Xyra** | Le Mur Occidental | 7 Scarabée de la Bioforge, 3 Molosse Synaptique, 2 Sutureur Hémal |
| 2 | **Le Creuset de Xyra** | Le Mur Occidental | 1 Carapace Cathédrale, 1 Matriarche Incubatrice, 8 Scarabée de la Bioforge |
| 3 | **La Procession d’Ossuary** | La Veille du Sud | 10 Serf d’Os, 3 Archer Vertébral, 2 Chantresse Funéraire |
| 4 | **La Crypte d’Ossuary** | La Veille du Sud | 1 Chevalier-Sarcophage, 1 Architecte des Tombes, 11 Serf d’Os |
| 5 | **Les Voiles de Nhal’Zara** | Les Failles Jumelles | 13 Poussière du Vide, 4 Marche-Faille, 2 Nullificateur |
| 6 | **Le Néant de Nhal’Zara** | Les Failles Jumelles | 2 Gueule Gravitationnelle, 1 Oracle de l’Horizon, 14 Poussière du Vide |
| 7 | **Les Cendres d’Astarra** | La Convergence | 12 Diablotin de Braise, 4 Molosse de Scorie, 3 Flagellant du Brasier |
| 8 | **Le Brasier d’Astarra** | La Convergence | 1 Garde de Géhenne, 1 Mage du Soufre, 13 Diablotin de Braise |
| 9 | **Les Voiles d’Umbrael** | Le Mur Occidental | 13 Éclatin d’Ombre, 4 Blinkblade, 3 Spectre du Voile |
| 10 | **L’Éclipse d’Umbrael** | Le Mur Occidental | 2 Allumeur de Lampes Noires, 1 Tireuse de l’Éclipse, 14 Éclatin d’Ombre |
| 11 | **Les Miasmes de Pestifera** | La Veille du Sud | 22 Rat de Miasmes, 7 Porte-Pustule, 2 Chirurgien Septique |
| 12 | **La Cour de Pestifera** | La Veille du Sud | 2 Colosse Fongique, 1 Semeuse de Chancres, 22 Rat de Miasmes |
| 13 | **La Marée de Vexara** | Les Failles Jumelles | 16 Matelot Noyé, 5 Cutlass des Récifs, 3 Harponneur Abyssal |
| 14 | **Le Dernier Pavillon de Vexara** | Les Failles Jumelles | 2 Rempart Corallien, 1 Canonnier Fantôme, 17 Matelot Noyé |
| 15 | **Les Griffes de Kali-X** | La Convergence | 16 Drone Qubit, 6 Coureuse de Latence, 4 Brouilleur Chronal |
| 16 | **Le Duel de Kali-X** | La Convergence | 2 Sentinelle Intriquée, 1 Tireuse Paradoxe, 17 Drone Qubit |
| 17 | **La Cour de Malika** | Le Mur Occidental | 22 Feu-Follet de Cendre, 6 Derviche de Cendre, 4 Tisseuse de Mirages |
| 18 | **Le Verdict de Malika** | Le Mur Occidental | 3 Ifrit au Censoir, 2 Artilleuse des Souhaits, 22 Feu-Follet de Cendre |
| 19 | **Les Ombres de Noctis** | La Veille du Sud | 20 Griffe de Songe, 9 Somnambule Hurlant, 4 Tisseuse d’Hypnose |
| 20 | **La Nuit de Noctis** | La Veille du Sud | 3 Mange-Rêve, 2 Glas du Cauchemar, 22 Griffe de Songe |
<!-- /auto -->

---

## 5. Bestiaire

### 5.1 Types spécialistes historiques (`game.v9.js`)
- `flying` (aérien rapide), `bulwark` (bouclier frontal), `artillery` (siège longue portée), `splitter` (division à la mort).

### 5.2 Légions professionnelles (`enemy-legions.v1.js` — 10 factions × 5 rangs)
<!-- auto:legions -->
| Faction | Rang | ID | Nom | PV | Vitesse | Armure | Mécaniques |
|---|---:|---|---|---:|---:|---:|---|
| Couvée de la Bioforge | 1 | `bioforge_scarab` | **Scarabée de la Bioforge** | 88 | 92 | 4 % | `armor_shred` |
| Couvée de la Bioforge | 2 | `bioforge_hound` | **Molosse Synaptique** | 210 | 128 | 8 % | `gap_closer` |
| Couvée de la Bioforge | 3 | `bioforge_stitcher` | **Sutureur Hémal** | 330 | 54 | 12 % | `chain_heal` |
| Couvée de la Bioforge | 4 | `bioforge_carapace` | **Carapace Cathédrale** | 1450 | 34 | 46 % | `damage_redirect` |
| Couvée de la Bioforge | 5 | `bioforge_broodmother` | **Matriarche Incubatrice** | 2200 | 28 | 34 % | `summon` |
| Cour de l’Ossuaire | 1 | `ossuary_bone_thrall` | **Serf d’Os** | 105 | 70 | 8 % | `revive` |
| Cour de l’Ossuaire | 2 | `ossuary_spine_archer` | **Archer Vertébral** | 190 | 56 | 10 % | `pierce` |
| Cour de l’Ossuaire | 3 | `ossuary_funeral_chantress` | **Chantresse Funéraire** | 310 | 45 | 13 % | `revive_aura` |
| Cour de l’Ossuaire | 4 | `ossuary_sarcophagus_knight` | **Chevalier-Sarcophage** | 1680 | 31 | 50 % | `frontal_shield` |
| Cour de l’Ossuaire | 5 | `ossuary_grave_architect` | **Architecte des Tombes** | 2050 | 27 | 38 % | `deploy_barrier` |
| Conclave du Vide | 1 | `void_mote` | **Poussière du Vide** | 72 | 108 | 2 % | `evasion` |
| Conclave du Vide | 2 | `void_phasewalker` | **Marche-Faille** | 235 | 116 | 8 % | `path_skip` |
| Conclave du Vide | 3 | `void_nullifier` | **Nullificateur** | 390 | 47 | 18 % | `silence` |
| Conclave du Vide | 4 | `void_gravity_maw` | **Gueule Gravitationnelle** | 1180 | 30 | 35 % | `pull_field` |
| Conclave du Vide | 5 | `void_horizon_oracle` | **Oracle de l’Horizon** | 1860 | 29 | 30 % | `mark_execute` |
| Légion de Géhenne | 1 | `infernal_ember_imp` | **Diablotin de Braise** | 82 | 86 | 3 % | `burn` |
| Légion de Géhenne | 2 | `infernal_cinder_hound` | **Molosse de Scorie** | 245 | 122 | 10 % | `hazard_trail` |
| Légion de Géhenne | 3 | `infernal_brazier_flagellant` | **Flagellant du Brasier** | 420 | 49 | 16 % | `deploy_aura` |
| Légion de Géhenne | 4 | `infernal_gehenna_guard` | **Garde de Géhenne** | 1580 | 33 | 48 % | `retaliation` |
| Légion de Géhenne | 5 | `infernal_brimstone_magus` | **Mage du Soufre** | 1720 | 26 | 27 % | `siege_channel` |
| Maison de l’Éclipse | 1 | `shadow_shardling` | **Éclatin d’Ombre** | 76 | 96 | 2 % | `accuracy_debuff` |
| Maison de l’Éclipse | 2 | `shadow_blinkblade` | **Blinkblade** | 225 | 132 | 6 % | `teleport_strike` |
| Maison de l’Éclipse | 3 | `shadow_veil_specter` | **Spectre du Voile** | 340 | 58 | 14 % | `stealth_aura` |
| Maison de l’Éclipse | 4 | `shadow_black_lamplighter` | **Allumeur de Lampes Noires** | 910 | 38 | 30 % | `deploy_stealth` |
| Maison de l’Éclipse | 5 | `shadow_eclipse_sniper` | **Tireuse de l’Éclipse** | 1320 | 32 | 20 % | `charged_critical` |
| Consortium de la Peste | 1 | `plague_miasma_rat` | **Rat de Miasmes** | 68 | 118 | 1 % | `death_field` |
| Consortium de la Peste | 2 | `plague_pustule_bearer` | **Porte-Pustule** | 280 | 63 | 15 % | `death_burst` |
| Consortium de la Peste | 3 | `plague_septic_surgeon` | **Chirurgien Septique** | 375 | 46 | 17 % | `infection_splash` |
| Consortium de la Peste | 4 | `plague_fungal_colossus` | **Colosse Fongique** | 1760 | 29 | 43 % | `conditional_regeneration` |
| Consortium de la Peste | 5 | `plague_canker_sower` | **Semeuse de Chancres** | 1540 | 31 | 31 % | `deploy_hazard` |
| Flotte de la Marée Funeste | 1 | `dreadtide_drowned_deckhand` | **Matelot Noyé** | 115 | 74 | 9 % | `barrier_bonus` |
| Flotte de la Marée Funeste | 2 | `dreadtide_reef_cutlass` | **Cutlass des Récifs** | 265 | 101 | 13 % | `attack_combo` |
| Flotte de la Marée Funeste | 3 | `dreadtide_abyss_harpooner` | **Harponneur Abyssal** | 430 | 48 | 20 % | `tether` |
| Flotte de la Marée Funeste | 4 | `dreadtide_coral_bulwark` | **Rempart Corallien** | 1640 | 30 | 52 % | `deploy_cover` |
| Flotte de la Marée Funeste | 5 | `dreadtide_ghost_cannoneer` | **Canonnier Fantôme** | 1480 | 25 | 28 % | `siege_splash` |
| Essaim Quantique | 1 | `quantum_qubit_drone` | **Drone Qubit** | 92 | 94 | 5 % | `chain_damage` |
| Essaim Quantique | 2 | `quantum_lag_runner` | **Coureuse de Latence** | 205 | 142 | 5 % | `delayed_repeat` |
| Essaim Quantique | 3 | `quantum_chronal_jammer` | **Brouilleur Chronal** | 410 | 44 | 20 % | `deploy_slow` |
| Essaim Quantique | 4 | `quantum_entangled_sentinel` | **Sentinelle Intriquée** | 1510 | 35 | 45 % | `shared_health` |
| Essaim Quantique | 5 | `quantum_paradox_markswoman` | **Tireuse Paradoxe** | 1370 | 30 | 24 % | `position_rewind` |
| Caravane des Cendres | 1 | `ash_ember_wisp` | **Feu-Follet de Cendre** | 74 | 112 | 1 % | `evasion_aura` |
| Caravane des Cendres | 2 | `ash_cinder_dervish` | **Derviche de Cendre** | 285 | 96 | 12 % | `moving_area_attack` |
| Caravane des Cendres | 3 | `ash_mirage_weaver` | **Tisseuse de Mirages** | 365 | 52 | 14 % | `spawn_decoys` |
| Caravane des Cendres | 4 | `ash_censer_ifrit` | **Ifrit au Censoir** | 1320 | 34 | 40 % | `adaptive_resistance` |
| Caravane des Cendres | 5 | `ash_wish_artillerist` | **Artilleuse des Souhaits** | 1580 | 27 | 27 % | `scaling_barrage` |
| Cortège du Cauchemar | 1 | `nightmare_dream_claw` | **Griffe de Songe** | 86 | 105 | 3 % | `fear_stack` |
| Cortège du Cauchemar | 2 | `nightmare_screaming_sleepwalker` | **Somnambule Hurlant** | 255 | 98 | 9 % | `target_scramble` |
| Cortège du Cauchemar | 3 | `nightmare_hypnosis_weaver` | **Tisseuse d’Hypnose** | 385 | 43 | 16 % | `sleep_charm` |
| Cortège du Cauchemar | 4 | `nightmare_dream_eater` | **Mange-Rêve** | 1490 | 32 | 42 % | `consume_debuff` |
| Cortège du Cauchemar | 5 | `nightmare_bell_toll` | **Glas du Cauchemar** | 2380 | 25 | 36 % | `stacking_global_pulse` |
<!-- /auto -->

### 5.3 Légions aériennes (`aerial-legions.v1.js`)
<!-- auto:aeriens -->
| ID | Nom | PV | Vitesse | Dégâts | Contre-jeu |
|---|---|---:|---:|---:|---|
| `air_bioforge_wasp` | **Guêpe Bioforge** | 115 | 128 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_ossuary_crow` | **Corbeau d’Os** | 105 | 136 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_void_manta` | **Manta du Néant** | 130 | 120 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_infernal_harpy` | **Harpyie de Braise** | 125 | 132 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_shadow_owl` | **Chouette d’Éclipse** | 100 | 145 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_plague_locust` | **Criquet Miasmatique** | 120 | 124 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_dreadtide_albatross` | **Albatros Maudit** | 135 | 118 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_quantum_glider` | **Planeur Quantique** | 110 | 148 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_ash_ifrit` | **Ifrit de Cendre** | 140 | 126 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
| `air_nightmare_moth` | **Phalène Onirique** | 115 | 134 | 12 | Traverse les pièges au sol ; les drones, Tesla, railguns et missiles conservent leur verrouillage. |
<!-- /auto -->

### 5.4 Lieutenants (`mini-boss-runtime.v1.js`)
PV à la vague 1, avant la hausse de 10 % par vague.

<!-- auto:lieutenants -->
| Vague | ID | Nom | PV | Vitesse | Dégâts | Contre-jeu |
|---:|---|---|---:|---:|---:|---|
| 4 | `lieutenant_egide` | **Brann, Porte-Égide** | 480 | 58 | 30 | Brisez son bouclier : la garde de ses troupes tombe et il reste étourdi. |
| 8 | `lieutenant_brasier` | **Tysha, Bat-la-Charge** | 1200 | 48 | 34 | Étourdissez-la ou frappez fort pendant l’appel ; gelez les troupes déjà lancées. |
| 12 | `lieutenant_glas` | **Orsk, le Glas Muet** | 1450 | 44 | 38 | Étourdissez-le ou concentrez le feu avant le coup ; gardez des tourelles hors du cercle. |
| 14 | `lieutenant_ossuaire` | **Veyr, Sonneur de Renforts** | 1600 | 42 | 42 | Rompez l’appel par un étourdissement ou un tir concentré : trois appels au plus. |
<!-- /auto -->

### 5.5 Saboteurs EMP (`saboteurs-runtime.v1.js`)
PV à la vague 1. La Porteuse de Brèche, plus lourde, ouvre un portail si elle n’est pas interceptée.

<!-- auto:saboteurs -->
| ID | Nom | PV | Vitesse | Dégâts | Contre-jeu |
|---|---|---:|---:|---:|---|
| `saboteur_breaker` | **Coureuse Disjonctrice** | 360 | 128 | 24 | Fragile : ralentissez-la ou étourdissez-la pendant le sprint. |
| `saboteur_drone` | **Drone Court-Circuit** | 460 | 132 | 24 | Abattez-le en vol : ciblage « Volant prioritaire » et armes antiaériennes. |
| `saboteur_thief` | **Voleuse d’Éclipse** | 480 | 104 | 28 | Groupez vos tourelles : elle se découvre à leur contact et pose lentement. |
| `saboteur_hound` | **Molosse Surtension** | 460 | 116 | 30 | Dressez une barrière sur la ligne du bond : il s’y brise. |
| `saboteur_carapace` | **Carapace à Impulsion** | 1050 | 54 | 45 | Abattez-la de loin, avant que son cercle ne touche une tourelle. |
<!-- /auto -->

---

## 6. Arsenal, Tourelles, Armes & Compagnons

### 6.1 Tourelles constructibles (`TOWER_TYPES`)
Valeurs au niveau 1. Portée en pixels du monde ; cadence en millisecondes entre deux tirs. Cinq niveaux, dont les 4 et 5 (Prestige) s’ouvrent par la recherche.

<!-- auto:tourelles -->
| ID | Nom | Coût | Dégâts | Portée | Cadence (ms) | Rôle |
|---|---|---:|---:|---:|---:|---|
| `vulcan_turret` | **Tourelle Minigun** | 30 🪙 | 15 | 275 | 300 | Tirs cinétiques rapides. |
| `plasma_mortar` | **Mortier Plasma** | 60 🪙 | 40 | 370 | 900 | Tirs d'artillerie plasma à dégâts de zone. |
| `railgun_pylon` | **Pylône Railgun** | 90 🪙 | 110 | 485 | 1600 | Faisceaux de particules transperçants à longue portée. |
| `flame_trap` | **Piège Inferno** | 45 🪙 | 6 | 205 | 100 | Cône continu de flammes incandescentes. |
| `tesla_spire` | **Spire Tesla** | 75 🪙 | 35 | 300 | 700 | Éclairs électriques se propageant entre démons. |
| `cryo_cannon` | **Canon Cryo** | 50 🪙 | 12 | 290 | 500 | Obus cryogéniques : cible ralentie de 55 % pendant 2,8 s. |
| `acid_trap` | **Flaque d'Acide** | 35 🪙 | 10 | 170 | 200 | Projette des flaques corrosives persistantes ; sans effet sur les volants. |
| `laser_drone` | **Drone Laser** | 80 🪙 | 25 | 345 | 400 | Drone volant d'attaque rapide. |
| `landmine` | **Mine Explosive** | 25 🪙 | 150 | 40 | — | Détonne au contact du premier démon. |
| `aegis_barrier` | **Barrière Aegis** | 40 🪙 | 0 | 60 | — | Mur de force bloquant les vagues. |
| `gravity_well` | **Puits de Gravité** | 100 🪙 | 20 | 320 | 800 | Attire et compresse les monstres. |
| `missile_pod` | **Pod de Missiles** | 110 🪙 | 85 | 435 | 1200 | Roquettes explosives à dégâts de zone. |
| `bio_siphon` | **Pique Siphon** | 65 🪙 | 18 | 230 | 400 | Vole la vie des monstres pour soigner la Citadelle. |
| `magnet_drone` | **Drone Aimant** | 50 🪙 | 0 | 460 | — | Récupère les caisses et bonus tombés dans son rayon. |
| `sawblade_turret` | **Lance-Lames** | 70 🪙 | 45 | 300 | 600 | Projette des scies perforant deux cibles. |
| `emp_tower` | **Tour EMP** | 85 🪙 | 15 | 345 | 1400 | Onde de choc étourdissant les démons 2s. |
| `orbital_beam` | **Canon Orbital** | 150 🪙 | 250 | 575 | 2500 | Rayon laser dévastateur descendu des cieux. |
| `napalm_mine` | **Mine Napalm** | 45 🪙 | 100 | 70 | — | Laisse une zone de feu persistant. |
| `blood_shrine` | **Autel de Sang** | 95 🪙 | 30 | 290 | 500 | Augmente les dégâts de la Valkyrie active. |
| `sonic_cannon` | **Canon Sonique** | 75 🪙 | 22 | 255 | 750 | Onde sonique repoussant les monstres. |
<!-- /auto -->

Réservées à la Cathédrale Astrale :

<!-- auto:tourelles-dlc -->
| ID | Nom | Coût | Dégâts | Portée | Cadence (ms) | Rôle |
|---|---|---:|---:|---:|---:|---|
| `solar_organ` | **Orgue Solaire** | 110 🪙 | 42 | 320 | 200 | Rayon continu : ses dégâts montent tant qu’il garde la même cible. |
| `stasis_pendulum` | **Pendule Stase** | 95 🪙 | 85 | 230 | 2400 | Impulsion qui blesse et ralentit au sol comme en vol tout ce qui est à portée. |
<!-- /auto -->

### 6.2 Spécialisations de défenses (dès le niveau 2)
<!-- auto:specialisations -->
| Défense | Branche A | Branche B |
|---|---|---|
| Tourelle Minigun | **Cerbère Rotatif** — Trois canons chauffent progressivement et percent une cible supplémentaire à plein régime. | **Doctrine Suppressive** — Des rafales larges ralentissent les cibles touchées au prix de dégâts directs. |
| Mortier Plasma | **Nova Cataclysmique** — Chaque obus crée deux détonations concentriques avec une zone brûlante résiduelle. | **Batterie à Sous-Munitions** — L’obus se divise pour saturer plusieurs routes proches. |
| Pylône Railgun | **Lance d’Odin** — Un rayon extrême traverse toute la colonne et brise les boucliers frontaux. | **Pylône Chasseur** — Verrouille les unités aériennes ou d’artillerie, tire plus vite et frappe plus fort élites et Trônes. |
| Piège Inferno | **Souffle de Niflhel** — Un plasma froid brûle et ralentit simultanément les cibles. | **Fournaise Vorace** — Une flamme étroite gagne en puissance tant qu’elle reste sur le même ennemi. |
| Spire Tesla | **Tempête Synaptique** — Les arcs se multiplient dans les hordes denses et étourdissent la dernière cible. | **Paratonnerre d’Exil** — Des impulsions rares frappent prioritairement les volants et les artilleurs. |
| Canon Cryo | **Zéro Absolu** — Accumule du gel jusqu’à immobiliser puis fracturer les unités lourdes. | **Brouillard Blanc** — Diffuse un brouillard permanent qui ralentit une vaste section de route. |
| Flaque d'Acide | **Solvant Royal** — Dissout rapidement armures et boucliers dans une flaque plus concentrée. | **Marée Corrosive** — La flaque s’étend lorsqu’un ennemi y meurt et couvre progressivement le couloir. |
| Drone Laser | **Intercepteur Séraphin** — Patrouille entre deux points et abat les unités aériennes en priorité. | **Désignateur Fantôme** — Sacrifie sa cadence pour marquer les cibles et amplifier les tirs alliés. |
| Mine Explosive | **Charge Creuse** — Une explosion directionnelle transperce les remparts et les brutes. | **Nid de Vipères** — Déploie quatre petites mines qui se réarment lentement entre les vagues. |
| Barrière Aegis | **Bastion Inébranlable** — Un mur compact doté d’une immense réserve de points de vie et d’une réparation autonome. | **Miroir Aegis** — Une barrière plus fragile renvoie les projectiles de siège vers leur source. |
| Puits de Gravité | **Singularité Affamée** — Compacte brutalement les unités légères et leur inflige des dégâts croissants. | **Anneau Orbital** — Un champ large dévie les volants et allonge toutes les routes affectées. |
| Pod de Missiles | **Hydre de Saturation** — Lance une salve de micro-missiles répartie entre toutes les cibles visibles. | **Brise-Forteresse** — Un missile guidé lent détruit les boucliers et frappe l’artillerie à très longue portée. |
| Pique Siphon | **Veine de la Citadelle** — Transfère l’essentiel du drain directement vers le noyau de la Citadelle. | **Sang Partagé** — Distribue les soins aux défenses proches et accélère leur cadence. |
| Drone Aimant | **Récupérateur Haven** — Collecte à grande distance et augmente légèrement la valeur des Bio-Coins. | **Polariseur de Guerre** — Renonce au bonus économique pour repousser les unités métalliques et les projectiles. |
| Lance-Lames | **Danse des Lames** — Les scies ricochent entre les ennemis et regagnent des dégâts à chaque rebond. | **Scie de l’Exécuteur** — Une lourde lame revient vers la tourelle et exécute les unités très affaiblies. |
| Tour EMP | **Black-out Total** — Une impulsion immense désactive durablement boucliers, auras et artilleries. | **Impulsion Cascade** — Des décharges rapides bondissent entre quelques cibles et interrompent leurs attaques. |
| Canon Orbital | **Jugement Zénithal** — Un rayon prolongé suit l’ennemi le plus dangereux et augmente continuellement ses dégâts. | **Grille Solaire** — Divise le rayon en trois frappes moins puissantes réparties sur les routes. |
| Mine Napalm | **Champ de Fournaise** — La détonation laisse un brasier très large qui se propage aux unités embrasées. | **Charge Thermobarique** — Une explosion unique concentre ses dégâts sur les unités lourdes et projette les survivants. |
| Autel de Sang | **Chœur de Guerre** — Amplifie les dégâts et la cadence des défenses dans son cercle rituel. | **Autel de la Valkyrie** — Concentre le rituel sur l’héroïne et accélère fortement la charge de son ultime. |
| Canon Sonique | **Onde Répulsive** — Une détonation large repousse fortement les unités légères et interrompt les lourdes. | **Résonance Fractale** — Chaque impact pose une résonance ; la troisième fait exploser l’armure de la cible. |
| Orgue Solaire | **Grand Jeu** — Le rayon se concentre deux fois plus vite et monte plus haut sur une seule cible. | **Plain-Chant** — Trois tuyaux chantent ensemble : trois cibles à la fois, chacune à 62 % des dégâts. |
| Pendule Stase | **Grande Sonnerie** — Un battement sur trois fige les ennemis pendant une seconde. | **Contretemps** — Les ennemis touchés subissent 20 % de dégâts en plus et la portée s’étend. |
<!-- /auto -->

### 6.3 Armes de l’héroïne & Évolutions (`WEAPONS_DATA`)
<!-- auto:armes -->
| ID | Arme | Dégâts | Cadence (ms) | Portée | Évolution |
|---|---|---:|---:|---:|---|
| `vulcan` | **Vulcan Minigun** | 18 | 200 | 280 | **Vulcan Cerberus** — Munitions surchargées capables de traverser trois cibles. |
| `plasma` | **Mortier Plasma** | 45 | 800 | 350 | **Nova Cataclysmique** — Chaque impact déclenche une onde plasma de très grande portée. |
| `railgun` | **Railgun à Particules** | 120 | 1500 | 450 | **Lance d’Odin** — Un rayon amplifié traverse tout le champ de bataille. |
| `flamethrower` | **Lance-Flammes Inferno** | 8 | 80 | 200 | **Souffle de Niflhel** — Des flammes cryo-plasma couvrent un cône beaucoup plus large. |
| `seraphic_ray` | **Rayon Séraphique** | 24 | 340 | 340 | **Chœur de Supernova** — Un tir sur trois éclate en supernova sur la cible. |
<!-- /auto -->

### 6.4 Bonus & Compagnons
| ID | Nom | Effet |
|---|---|---|
| `nuke` | **BOMBE NUCLÉAIRE** | 9 999 dégâts à tous les ennemis présents |
| `freeze` | **GEL CHRONO** | ennemis figés pendant 5 s |
| `quad` | **DÉGÂTS QUADRUPLES** | dégâts ×4 et cadence ×1,5 pendant 8 s |
| `magnet` | **AIMANT TOTAL** | ramène à la Citadelle toutes les caisses et tous les bonus au sol |
| `invincible` | **BOUCLIER TOTAL** | Citadelle invulnérable pendant 6 s |
| `frenzy` | **OVERDRIVE RECHARGÉ** | jauge d’ultime pleine |
- **Compagnons :** mercenaires (jusqu’à 3, `120 🪙` puis +60 par recrue) et drones du Bio-Lab (jusqu’à 3, `150 🪙` puis +50 par drone, niveaux 1 à 3).

---

## 7. Modes de Jeu, Difficultés & Progression

### 7.1 Modes disponibles
- **Les Quatre Portes :** 15 vagues, Léviathan final.
- **Les Dix Trônes :** 20 vagues déterministes, un Trône toutes les deux vagues ; s’ouvre après une victoire de campagne.
- **Acte III — Chute de l’Abîme :** vagues 21 à 30, après les Dix Trônes, avec arsenal de départ fourni.
- **Chasses :** affronter de nouveau, seule, une souveraine déjà vaincue.
- **Défi quotidien :** arsenal déterministe du jour garantissant les rôles direct, antiaérien et utilitaire.
- **Tour Infinitum :** 100 étages à mutateurs ; **mode sans fin** après une victoire de campagne.
- **Assaut Inversé :** le joueur commande les hordes contre trois bastions tenus par l’IA.
- **Cathédrale Astrale (DLC-01) :** 10 vagues, deux cartes, deux héroïnes et deux défenses dédiées.

### 7.2 Difficultés (`DIFFICULTY_DATA`)
Le Cauchemar néon s’ouvre après une victoire en Siège standard.

<!-- auto:difficultes -->
| ID | Nom | PV ennemis | Vitesse ennemie | Récompenses | PV Citadelle | Description |
|---|---|---:|---:|---:|---:|---|
| `story` | **Histoire sensuelle** | ×0,72 | ×0,9 | ×0,9 | ×1,2 | Pour découvrir Haven, ses alliances adultes et son histoire avec une pression modérée. |
| `standard` | **Siège standard** | ×1 | ×1 | ×1 | ×1 | L’expérience équilibrée prévue pour une première campagne complète. |
| `nightmare` | **Cauchemar néon** | ×1,35 | ×1,12 | ×1,2 | ×0,9 | Des hordes plus résistantes et rapides, avec davantage de Crédits Haven. |
<!-- /auto -->

### 7.3 Économie & Progression
- **Bio-Coins (`🪙`) :** monnaie de partie (construction, amélioration, vente à 60 %, Bio-Lab, mercenaires, machine à sous `25 🪙`).
- **Crédits Haven (`◆`) :** monnaie persistante (boutique permanente, recherches, déblocages).
- **Affinité Valkyrie :** rangs 1 à 5 gagnés en combat ; débloque chapitres et archives, sans effet militaire.

### 7.4 Mutateurs (`campaign-content.v1.js`)
<!-- auto:mutateurs -->
| ID | Mutateur | Effet |
|---|---|---|
| `iron_procession` | **Procession de Fer** | Les ennemis lourds sont plus résistants mais avancent plus lentement. |
| `razor_wind` | **Vent Rasoir** | Les volants accélèrent hors de portée d’une défense. |
| `scarce_salvage` | **Récupération Rare** | Les récompenses baissent, mais chaque dixième élimination produit un coffre garanti. |
| `volatile_core` | **Noyau Volatil** | La Citadelle perd lentement ses points de vie mais ses défenses frappent plus fort. |
| `split_decision` | **Décision Scissipare** | Toute unité non-boss a une chance de produire une Larve de Cendre à sa mort. |
| `blind_forecast` | **Prévision Aveugle** | La composition suivante reste cachée jusqu’au déclenchement de la vague. |
| `overclocked_grid` | **Réseau Surcadencé** | Toutes les défenses tirent plus vite mais perdent continuellement de la durabilité. |
| `long_march` | **La Longue Marche** | Les routes sont rallongées et les hordes plus nombreuses. |
| `siege_priority` | **Priorité au Siège** | Les bombardiers apparaissent davantage et ciblent toujours la défense la plus coûteuse. |
| `lunar_grace` | **Grâce Lunaire** | Les ralentissements durent plus longtemps, mais les ennemis gelés gagnent une armure temporaire. |
| `ashen_tax` | **Dîme de Cendre** | Les constructions coûtent plus cher, les objectifs secondaires rapportent davantage. |
| `glass_legion` | **Légion de Verre** | Les ennemis frappent plus fort mais possèdent moins de santé. |
| `black_tide` | **Marée Noire** | Les groupes sont plus nombreux et les troupes terrestres accélèrent. |
| `silent_sky` | **Ciel Silencieux** | Les volants entrent furtivement mais rapportent davantage de Bio-Coins. |
| `thorn_road` | **Route d’Épines** | Les routes ralentissent les ennemis mais drainent les barrières. |
| `royal_guard` | **Garde Royale** | Davantage de lourds escortent des spécialistes renforcés. |
| `broken_clock` | **Horloge Brisée** | Les ennemis attaquent plus vite, mais le score de fin augmente. |
| `blood_price` | **Prix du Sang** | La vente rembourse moins, les éliminations valent davantage. |
| `storm_cells` | **Cellules d’Orage** | Les spécialistes résistent au contrôle mais rapportent davantage. |
| `hollow_armor` | **Armure Creuse** | Les lourds résistent aux tirs directs mais craignent les zones. |
| `hungry_rift` | **Faille Affamée** | La Citadelle perd lentement des points de vie, les caisses sont plus fréquentes. |
| `queen_gambit` | **Gambit de la Reine** | Un objectif secondaire parfait multiplie le score. |
| `neon_fog` | **Brouillard Néon** | La portée des défenses baisse, les ennemis révélés subissent plus de dégâts. |
| `chain_reaction` | **Réaction en Chaîne** | Les scissipares se multiplient, les dégâts de zone augmentent. |
| `siege_moon` | **Lune de Siège** | L’artillerie tire plus vite, les projectiles hostiles sont plus lents. |
| `last_bastion` | **Dernier Bastion** | Les barrières sont renforcées, les autres défenses sont plus fragiles. |
| `wild_magic` | **Magie Sauvage** | Les effets de contrôle durent plus longtemps mais les boss récupèrent plus vite. |
| `coin_eclipse` | **Éclipse Monétaire** | Moins de Bio-Coins, davantage de Crédits aux paliers. |
| `acid_monsoon` | **Mousson Acide** | Pluie acide permanente : armures ennemies −15 %, vos défenses perdent 1 PV par seconde. |
| `ion_tempest` | **Tempête Captive** | Tempête ionique permanente : la foudre coupe une défense 2 s toutes les 9 s. |
| `pale_mist` | **Brume Pâle** | Brume infernale permanente : radar réduit, défenses courtes +15 %, volants −10 % de vitesse. |
| `storm_eye` | **Œil du Cyclone** | Le ciel ne se calme jamais et tous les effets de la météo sont doublés. |
| `dry_sky` | **Ciel d’Airain** | Aucune météo. Éliminations +12 % de Bio-Coins, troupes terrestres +6 % de vitesse. |
| `headwind` | **Vent Debout** | Vos projectiles volent 25 % moins vite, les volants 12 % moins vite. |
| `air_raid` | **Raid Aérien** | Un ennemi sur trois arrive par les airs. |
| `winged_legion` | **Légion Ailée** | Les volants ont 30 % de santé en plus et rapportent 40 % de plus. |
| `falling_embers` | **Chute de Braises** | Un volant abattu s’écrase : 18 dégâts aux défenses proches. |
| `jet_stream` | **Courant-Jet** | Les volants vont 22 % plus vite mais subissent 20 % de dégâts en plus. |
| `sky_wardens` | **Gardiens du Ciel** | Chaque volant entre avec un bouclier égal à 30 % de sa santé. |
| `bomber_wing` | **Escadre de Bombardiers** | Les volants larguent une bombe sur la défense qu’ils survolent toutes les 4 s. |
<!-- /auto -->

---

## 8. Cartes, Dimensions & Hors-Arène

- **Dimensions logiques de la zone constructible :** `1200 × 800` px.
- **Ceinture d’approche (`BATTLEFIELD_APPROACH_MARGIN`) :** `320` unités de chaque côté (`-320..1520` × `-320..1120`).
- **Citadelle :** diamètre de jeu de 312 à 320 px selon la carte ; échelle complète en §13.
- **Hors-arène & décors :** horizon côtier continu, structures architecturales `outer-city-structures-atlas.png`, décors animés `props-animated-atlas.png`, rempart blindé segmenté.

<!-- auto:cartes -->
| ID | Nom | Citadelle `(x, y)` | Provenance des vagues | Décor |
|---|---|---|---|---|
| `convergence` | **La Convergence** | (600, 400) | nord, est, sud, ouest (4 routes) | `assets/environment/infernal-city-approach-terrain.webp` |
| `western_wall` | **Le Mur Occidental** | (140, 400) | est (3 routes) | `assets/environment/map-western-wall.webp` |
| `southern_watch` | **La Veille du Sud** | (600, 125) | sud (3 routes) | `assets/environment/map-southern-watch.webp` |
| `twin_rift` | **Les Failles Jumelles** | (165, 400) | est (2 routes) | `assets/environment/map-twin-rift.webp` |
| `haven_outer_port` | **Port Extérieur d’Haven** | (600, 400) | nord, est, sud, ouest (4 routes) | `assets/dlc/illustrated-v1/maps/haven_outer_port.png` |
| `haven_sunken_cathedral` | **Cathédrale Engloutie** | (600, 400) | nord, est, sud, ouest (4 routes) | `assets/dlc/illustrated-v1/maps/haven_sunken_cathedral.png` |
| `haven_abyssal_reactor` | **Réacteur Abyssal** | (600, 400) | nord, est, sud, ouest (4 routes) | `assets/dlc/illustrated-v1/maps/haven_abyssal_reactor.png` |
| `haven_inner_citadel` | **Citadelle Intérieure (Dernier Carré)** | (600, 400) | nord, est, sud, ouest (4 routes) | `assets/dlc/illustrated-v1/maps/haven_inner_citadel.png` |
| `astral_parvis_solaire` | **Parvis Solaire** (DLC-01) | (600, 400) | Vagues jusqu’à 5 · miroirs concentrateurs | atlas du DLC |
| `astral_nef_d_horlogerie` | **Nef d’Horlogerie** (DLC-01) | (600, 400) | Vagues jusqu’à 10 · grand engrenage | atlas du DLC |
<!-- /auto -->

---

## 9. Interface Diégétique, Modales & Contrôles

### 9.1 Raccourcis clavier & accessibilité
- `E` : armer ou annuler la compétence active, puis `Entrée` ou un clic pour viser. `Q` reste à la caméra en ZQSD.
- `F` : déclencher l’ultime (Overdrive).
- `P` : pause.
- `B` : aller à la carte de défense sélectionnée.
- `Z Q S D` (ou `W A S D`, ou flèches selon le réglage) : déplacer la caméra quand le champ de bataille a le focus ; `+`, `-` et `0` : zoom et recadrage.
- Flèches puis `Entrée` : viser, construire ou ouvrir une défense. `U` / `X` : améliorer / vendre celle sous le curseur.
- `Échap` : annuler un ciblage ou fermer la fenêtre.
- **Cibles tactiles :** `44 × 44` px minimum · mouvements réduits respectés (`prefers-reduced-motion`) · manette prise en charge.

### 9.2 Modales & Consoles du Bastion (`index.html`)
Titres au chargement ; plusieurs sont remplacés selon le contexte (victoire, défense, route de roman visuel).

<!-- auto:modales -->
| ID HTML | Titre |
|---|---|
| `#adult-gate-modal` | Valkyrie Sweeper |
| `#mission-briefing-modal` | BRIEFING DE CAMPAGNE |
| `#hq-menu-modal` | QUARTIER GÉNÉRAL DE LA CITADELLE |
| `#dlc-hub-modal` | EXTENSIONS & THÉÂTRES DLC |
| `#antagonist-codex-modal` | CODEX DES DIX TRÔNES |
| `#biolab-modal` | BIO-LABORATOIRE & DRONES COMPAGNONS |
| `#tower-infinitum-modal` | TOUR INFINITUM |
| `#mercenary-guild-modal` | GUILDE DES MERCENAIRES CYBERPUNK |
| `#photo-studio-modal` | STUDIO BOUDOIR NÉON |
| `#harem-lounge-modal` | SALON NOCTURNE — RELATIONS ADULTES |
| `#slot-machine-modal` | MACHINE À SOUS CYBERPUNK |
| `#achievements-modal` | HAUTS FAITS & SUCCÈS |
| `#wardrobe-modal` | GARDE-ROBE & PORTRAITS ALTERNATIFS (+18) |
| `#boss-recruit-modal` | TRÊVE APRÈS LE DUEL |
| `#visual-novel-modal` | Conversations de Haven |
| `#tower-complete-modal` | LES CENT ÉTAGES SONT SÉCURISÉS |
| `#roster-modal` | SALLE DE COMMANDEMENT |
| `#level-up-modal` | NIVEAU SUPÉRIEUR / ARSENAL |
| `#shop-modal` | ARMURERIE & MÉTA-BOUTIQUE |
| `#gallery-modal` | ARCHIVES NOCTURNES (CODEX ADULTE) |
| `#cg-viewer-modal` | — |
| `#adult-scenes-modal` | ARCHIVES SENSUELLES |
| `#body-route-vn-modal` | Route VN |
| `#cinematic-modal` | Antagoniste |
| `#defense-management-modal` | Défense |
| `#settings-modal` | PARAMÈTRES & SAUVEGARDE |
| `#run-history-modal` | HISTORIQUE DES PARTIES |
| `#victory-modal` | LE LÉVIATHAN EST NEUTRALISÉ |
| `#game-over-modal` | LA CITADELLE EST TOMBÉE ! |
| `#runtime-error-modal` | LE SYSTÈME DE COMBAT A RENCONTRÉ UNE ERREUR |
<!-- /auto -->

---

## 10. Direction Artistique, Palette & Atlas

### 10.1 Variables CSS & Palette (`styles.v8.css`)
<!-- auto:variables-css -->
| Variable | Valeur |
|---|---|
| `--bg-dark` | `#07090e` |
| `--bg-panel` | `rgba(13, 17, 28, 0.9)` |
| `--bg-card` | `rgba(22, 28, 45, 0.94)` |
| `--border-neon` | `rgba(255, 42, 95, 0.3)` |
| `--border-cyan` | `rgba(0, 240, 255, 0.3)` |
| `--color-primary` | `#ff2a5f` |
| `--color-primary-glow` | `rgba(255, 42, 95, 0.6)` |
| `--color-cyan` | `#00f0ff` |
| `--color-cyan-glow` | `rgba(0, 240, 255, 0.6)` |
| `--color-purple` | `#a855f7` |
| `--color-amber` | `#f59e0b` |
| `--color-green` | `#10b981` |
| `--color-danger` | `#ef4444` |
| `--color-pink` | `#ec4899` |
| `--text-main` | `#f8fafc` |
| `--text-muted` | `#94a3b8` |
| `--font-main` | `'Outfit', sans-serif` |
| `--font-tech` | `'Rajdhani', sans-serif` |
<!-- /auto -->

### 10.2 Atlas & VFX (`COMPANION_FX_SPRITE_DATA`)
<!-- auto:atlas -->
| Clé | Grille | Taille (px) | FPS | Chemin |
|---|---|---:|---:|---|
| `merc_hunter` | 8×2 | 46 | 12 | `assets/animations/companions/merc-hunter-atlas.png` |
| `pet_drone` | 8×2 | 38 | 14 | `assets/animations/companions/pet-drone-atlas.png` |
| `loot_crate` | 8×2 | 36 | 10 | `assets/animations/fx/loot-crates-atlas.png` |
| `combat_fx` | 8×4 | 64 | 16 | `assets/animations/fx/combat-fx-atlas.png` |
| `citadel_core` | 8×2 | 104 | 10 | `assets/animations/citadel/citadel-core-atlas.png` |
| `citadel_city` | 1×1 | 332 | 0 | `assets/environment/citadel/haven-city.webp` |
| `citadel_city_ruined` | 1×1 | 332 | 0 | `assets/environment/citadel/haven-city-ruined.webp` |
| `citadel_city_lights` | 1×1 | 332 | 0 | `assets/environment/citadel/haven-city-lights.webp` |
| `citadel_bastion` | 8×2 | 230 | 8 | `assets/animations/citadel/citadel-bastion-atlas.png` |
| `citadel_shield` | 8×2 | 264 | 10 | `assets/animations/citadel/citadel-shield-atlas.png` |
| `powerups` | 8×6 | 38 | 12 | `assets/animations/fx/powerups-atlas.png` |
| `projectiles` | 8×4 | 22 | 16 | `assets/animations/fx/projectiles-atlas.png` |
| `env_props` | 4×1 | 54 | 1 | `assets/animations/environment/props-atlas.png` |
| `env_props_anim` | 8×4 | 68 | 10 | `assets/animations/environment/props-animated-atlas.png` |
| `outer_structures` | 4×2 | 175 | 1 | `assets/animations/environment/outer-city-structures-atlas.png` |
| `dlc_biome_astral` | 4×1 | 168 | 6 | `assets/dlc/biome-astral-atlas.png` |
| `dlc_biome_abyss` | 4×1 | 168 | 6 | `assets/dlc/biome-abyss-atlas.png` |
| `dlc_biome_flora` | 4×1 | 168 | 6 | `assets/dlc/biome-flora-atlas.png` |
| `dlc_biome_desert` | 4×1 | 168 | 6 | `assets/dlc/biome-desert-atlas.png` |
| `dlc_biome_arctic` | 4×1 | 168 | 6 | `assets/dlc/biome-arctic-atlas.png` |
| `dlc_biome_brass` | 4×1 | 168 | 6 | `assets/dlc/biome-brass-atlas.png` |
| `state_poses` | 8×6 | 120 | 12 | `assets/animations/smooth/character-states-fx-atlas.png` |
<!-- /auto -->
- **Types de particules gérés :** `sprite_fx`, `gravity_ring` (ondes et implosions), `rail_beam`, `lightning_arc`.

---

## 11. Audio Synthétique & Radio Haven (`audio.v8.js`)

<!-- auto:radio -->
| ID | Station |
|---|---|
| `synthwave` | CH-01 · Synthwave |
| `gothic` | CH-02 · Gothic Metal |
| `industrial` | CH-03 · Cyber Industrial |
| `chillwave` | CH-04 · Chillwave |
| `heavy` | CH-05 · Heavy Electro |
| `celestial` | CH-06 · Celestial Organ |
| `abyssal` | CH-07 · Abyssal Pulse |
| `flora` | CH-08 · Velvet Flora |
| `desert` | CH-09 · Desert Synthwave |
| `arctic` | CH-10 · Arctic Ambient |
| `brass` | CH-11 · Brass Electro-Swing |
<!-- /auto -->

<!-- auto:bruitages -->
- **Bruitages :** `playShoot()`, `playPlasma()`, `playRailgun()`, `playFlame()`, `playExplosion()`, `playPickup()`, `playAbility()`, `playOverdrive()`, `playNuke()`, `playFreeze()`, `playSlotSpin()`, `playDragonRoar()`, `playHurtVoice()`, `playRelationshipCue()`, `playUiClick()`, `playModalOpen()`, `playModalClose()`, `playTowerPlace()`, `playWaveStart()`, `playWaveClear()`, `playBossAlert()`, `playCommsBeep()`, `playTowerUpgrade()`, `playLevelUp()`, `playVictoryFanfare()`, `playDefeatStinger()`, `playShieldImpact()`, `playCitadelHeal()`, `playBossAttack()`, `playSynergyCombo()`, `playMusicNote()`, `playMusicDrum()`.
<!-- /auto -->

---

## 12. Visual Novel & Romances

<!-- auto:romans -->
- **Corpus :** 86 longs chapitres, soit trois pour chacune des 16 héroïnes de Haven, avec expressions, illustrations dédiées et souvenirs persistants sans effet en combat.
<!-- /auto -->
- **Révocation & pause :** disponibles à tout moment sur chaque graphe narratif.

---

## 13. Glossaire & Règles de Cohérence

- **Haven :** nom de la Citadelle et de l’organisation humaine.
- **Bio-Coins (`🪙`) :** monnaie tactique de partie uniquement.
- **Crédits Haven (`◆`) :** méta-monnaie persistante.
- **Règle d’échelle visuelle** (pixels du monde ; « silhouette » = plus grand côté réellement peint, mesuré au navigateur en 1440 × 900 ; verrouillée par `tests/scale.test.js`). La Citadelle n’est jamais réduite.

| Élément | Cellule | Silhouette |
|:---|:---:|:---:|
| Citadelle (dix cartes) | 312–320 de diamètre de jeu | ~332 |
| Porte de spawn | 132 | — |
| Léviathan | 188 | 136 |
| Dix Trônes, Hellwarden | 114–154 | 86–121 |
| Mini-boss (lieutenants) | 90 | 72–81 |
| Porteuse de brèche | 57 | 57 |
| Rangs lourds de légion | 50–61 | 38–58 |
| Tourelles, niveaux 1 à 5 | 30–44 | 19–39 |
| Héroïne sur le parvis | 42 | 32–36 |
| Saboteurs | 38–54 | 22–44 |
| Aériens | 37 | 29–32 |
| Ennemis légers et standards | 23–52 | 13–43 |

  Sur téléphone, des tailles minimales de lisibilité agrandissent les petites unités (tourelles 39–73, ennemis 20–58) ; l’héroïne y reste sous la taille d’un mini-boss.
- **Règle d’orientation :** les défenses sont peintes de trois quarts et posées sur leur socle : elles ne pivotent jamais, elles se retournent vers leur cible. Seuls le Swarmer, le Runner et le Léviathan, vus de dessus, tournent.
- **Règle 18+ :** toute nouvelle héroïne ou scène doit afficher explicitement un âge adulte (`27+`) et rester strictement optionnelle, consensuelle et sans effet gameplay.

---

## 14. Annexe — Points de vigilance & Détails techniques

- Deux boutons statiques HTML (`#btn-defense-specialization-a` / `#btn-defense-specialization-b`) restent présents dans le DOM d’`index.html` mais sont remplacés dynamiquement à l’ouverture de `#defense-management-modal` par `renderDefenseManagementModal()`.
- `npm run check` enchaîne la vérification syntaxique des modules, l’audit statique et tous les tests unitaires ; les totaux sont affichés en fin d’exécution et ne sont pas recopiés ici. Les tests Playwright (`npm run test:e2e`) demandent `playwright` et un navigateur.

---

## 15. Cahier des Charges des Manques & Feuille de Route Complète (Tous Domaines)

> **État au 23 décembre 2026.** Jouable : §15.3, §15.4 et §15.5 en entier, les quatre extensions du §16 et les campagnes du §17 (chapitres, tenues et ambiances compris). Restent ouverts :
> - §15.2 : volontairement non produit dans ce dépôt, qui garde son contrat non explicite.
> - Doublage : voix de synthèse du navigateur, sans comédien enregistré.
> - Images : les ennemis de DLC marqués `borrowsArt` et ceux du Zénith utilisent une planche de légion teintée ou un dessin canvas ; les tenues sont des teintes du sprite existant.
> - Vérifications humaines : écoute du mixage, manette réelle, appareils physiques et parties complètes jouées à la main.
>
> Cette section recense de manière structurée tout ce qui restait à produire ou étendre pour passer du socle actuel (`v3.1.0`) à la version finale complète, y compris les spécifications destinées à d’autres IA spécialisées (animation, contenu adulte, bestiaire, level design).

### 15.1 Animations de sprites — Suivi de production

> **Mise à jour du 24 novembre 2026 :** `completion-v1` contient 124 atlas natifs et 4 616 cellules : 111 atlas de combat, 10 portraits animés intégrés au Studio/VN et 3 effets d’environnement raccordés à la météo et au recyclage. Le pack `illustrated-v1` ajoute 82 ressources pour les entrées DLC nommées : 70 atlas et 12 décors. Les cartes, monuments, quatre duos et le brouillard sont reliés aux systèmes existants ; les nouveaux personnages et arsenaux disposent d’une galerie, sans être déclarés jouables. [Inventaire principal](SPRITE_COMPLETION.md), [couverture DLC et limites](DLC_ILLUSTRATED_ASSETS.md). Le tableau conserve les besoins et formats cibles de référence ; les héroïnes historiques sont livrées avec huit poses dessinées par état, et non seize poses interpolées. Nova est un personnage de galerie, pas une septième Valkyrie historique jouable.

| Catégorie | État actuel | Animations manquantes à produire | Format cible recommandé |
|---|---|---|---|
| **6 Valkyries historiques** (`aria`, `kira`, `rin`, `selene`, `vespera`, `carmilla`) | Planches `hero-atlas-01/02` + lissage 16 frames + `character-states-fx-atlas.png` (auras de pose) | Planches dédiées par état : `intro` (atterrissage/salut), `idle_respiration`, `attack` (tir/frappe arme), `ability` (`[E]`), `ultimate` (Overdrive), `victory`, `defeat` (genou à terre/armure fissurée), `outro` | PNG RGBA `16×8` (`2048×1024`, 128×128/cellule) avec ligne par état |
| **10 Valkyries Dix Trônes** | Déjà structurées en `state_rows` (`idle`, `move`, `attack`, `ultimate`) | Lignes dédiées `intro`, `victory`, `defeat`, `outro` et poses portrait animées pour le Studio & VN | Extension des atlas `*-atlas-v1.png` à 8 lignes |
| **10 Antagonistes (Dix Trônes) + Léviathan** | `state_rows` (idle/walk/attack/ultimate) + anneaux de phase (`bossPhase` 1–3) | Animations distinctes de **changement de phase** (`phase_shift_2`, `phase_shift_3`), **intro théâtrale**, **télégraphe d’attaque lourde** et **animation de défaite / reddition** | PNG RGBA `8×6` par boss, 256×256/cellule pour lisibilité AAA |
| **50 Ennemis des Légions + 4 Spécialistes** | 4 frames WebP (marche/idle) + rotation/bobbing procédural | Animations dédiées `attack`, `death_dissolve` (désintégration spécifique par faction : cendre, os, néant, acide), `shield_break` | 4 états × 8 frames par unité |
| **20 Tourelles & Spécialisations** | 16 frames lissées + recul procédural | Visuels distincts de **Niv 1 / Niv 2 / Niv 3** et **variante visuelle pour chaque spécialisation A/B** + animation de déploiement/construction et de recyclage | 2 variantes de skin par tourelle + VFX de construction |
| **VFX & Environnement** | `combat-fx-atlas`, `projectiles-atlas`, `citadel-bastion/shield`, `props-animated` | Projectiles animés spécifiques aux 4 évolutions d’armes (`Vulcan Cerberus`, `Nova Cataclysmique`, `Lance d’Odin`, `Souffle de Niflhel`), pluie/orage dynamique sur carte, débris persistants temporaires | PNG/WebP RGBA 8–16 frames |

### 15.2 Spécification Handoff — Partie Adulte Explicite (Pour IA / Studio spécialisé)
> **Avertissement contractuel :** Le dépôt actuel (`v3.1.0`) gèle un contrat **non explicite / hors champ** vérifié par `tests/*.test.js`. Toute implémentation explicite ultérieure devra vivre dans un module/pack séparé ou mettre à jour explicitement ce contrat, **tout en conservant impérativement les garde-fous suivants** :
- **Garde-fous absolus :**
  1. **Âge strictement adulte (27+)** vérifié sur 100 % des personnages (`age >= 27`, `isAdult: true`).
  2. **Consentement explicite, préalable et révocable à tout instant** (`romanceOptIn`, bouton de pause/retrait sans pénalité).
  3. **Zéro impact gameplay / militaire** (`loreChoicesAreNarrativeOnly: true`) : aucune statistique de combat ne dépend des scènes privées.
- **Architecture de contenu à produire par l’IA spécialisée (par héroïne & par antagoniste recrutée — 16 + 10 personnages) :**
  - **3 paliers d’intimité progressifs :**
    1. *Palier I — Rapprochement (Rang 2) :* dialogue long en Salon Nocturne + CG/animation boucle douce (habillée / détente).
    2. *Palier II — Parenthèse Privée / Boudoir (Rang 3–4) :* choix d’ambiance (`néon`, `chandelle`, `observatoire`), tenue (`garde-robe`), 3 scènes séquentielles (*avant / pendant / afterglow*) avec variantes F/F.
    3. *Palier III — Scène Intime Explicite Complète (Rang 5, opt-in confirmé) :* script narratif multi-embranchements (rythme, posture, dialogue réactif), **boucles d’animation sprite/Live2D-like 60fps** (3 vitesses : *lent / soutenu / climax* + *afterglow*), couche d’expressions faciales synchronisées (6 expressions : *désir, douceur, surprise, extase, souffle, repos*), et design sonore ASMR/voix optionnel.
- **Spécification technique d’intégration :**
  - Format visuel : planches PNG/WebP RGBA multi-calques (`base_corps`, `tenue_amovible`, `tête_expressions`, `fx_lumière`) à `1024×1024` ou `1536×1024` par frame pour supporter le mode Studio Boudoir et le lecteur CG plein écran.
  - Schéma JSON cible : `{ id, characterId, ageVerified: true, consentRequired: true, intensityTier, poses: [...], loops: { slow, medium, climax, afterglow }, branches: [...], audioCues: [...] }`.

### 15.3 Unités ennemies manquantes & Extensions du Bestiaire
| Manque identifié | Rôle tactique proposé | Faction / Contexte |
|---|---|---|
| **Unités aériennes dédiées par légion (10 unités)** | Ennemis volants ignorant les barrières au sol, forçant l’usage des tourelles anti-air / Tesla / Railgun | 1 volant par faction (ex. *Harpyie de Cendre*, *Drone Bioforge*, *Spectre du Vide*) |
| **Sapeurs / Saboteurs EMP (5 unités)** | Désactivent temporairement une tourelle pendant 3 s s’ils atteignent le périmètre | Légions *Quantum*, *Shadow*, *Bioforge* |
| **Mini-Boss intermédiaires (Vagues 4, 8, 12, 14)** | Lieutenants blindés avec 1 mécanique de garde ou d’aura avant l’arrivée du boss majeur | Campagnes *Quatre Portes* et *Dix Trônes* |
| **Porteurs de Brèche / Invocateurs de Portails** | Ouvrent un mini-portail temporaire à mi-chemin si non éliminés en < 8 s | *Vagues 16–20* & *Infinitum* |
| **Variantes Apex / Mutées Infinitum** | Modificateurs visuels et de stats (bouclier régénératif, division explosive, camouflage) | Mode *Infinitum* au-delà de la vague 20 |

### 15.4 Niveaux, Cartes & Progression manquants
- **Acte III — Campagne « Chute de l’Abîme » (Vagues 21 à 30) :** assaut coordonné multi-Trônes avec double boss en vague 25 et vague 30.
- **4 Nouveaux Théâtres d’Opération (Cartes 5 à 8) :**
  1. *Port Extérieur d’Haven* : jetées maritimes étroites, ponts destructibles/réparables, attaques navales & aériennes.
  2. *Cathédrale Engloutie* : labyrinthe gothique à piliers bloquant la ligne de vue (avantage mortier/Tesla/flammes).
  3. *Réacteur Abyssal* : arène circulaire à anneaux rotatifs et zones de surchauffe (+25 % dégâts, -15 % portée).
  4. *Citadelle Intérieure (Dernier Carré)* : combat rapproché sur 3 niveaux de remparts autour du cœur central.
- **Niveaux de maîtrise des tourelles (Niv 4 & Niv 5 Prestige) :** déblocables via Crédits Haven, avec aura visuelle dorée/chromatique.
- **Arbre de Recherche du Bastion (QG) :** améliorations tactiques persistantes (armure du rempart, capacité du bouclier Aegis, drones de réparation).

### 15.5 Gameplay, Audio, UI/Diégétique & Technique manquants
- **Synergies élémentaires inter-tourelles :** *Cryo + Plasma* (Choc thermique +35 % dégâts), *Tesla + Gravité* (Tempête magnétique de zone), *Lance-flammes + Pique Siphon* (Embrasement toxique).
- **Météo dynamique tactique :** *Pluie acide* (affaiblit armure ennemie), *Tempête ionique* (recharge compétences `[E]` +20 %, perturbe visée longue portée), *Brouillard infernal*.
- **Audio & Doublage (VO) :** répliques vocales courtes françaises lors de l’activation `[E]`, Overdrive `[F]`, alerte boss et Salon Nocturne pour les 16 Valkyries et 10 Trônes ; thèmes musicaux adaptatifs par phase de boss.
- **Tests & Outillage :** installation et exécution complète de la suite E2E Playwright (`npm run test:e2e`) en intégration continue sur navigateur réel (Chrome/WebKit) pour valider visuellement chaque carte, modale et shader/canvas.

---

## 16. Extensions Gratuites de Contenu (4 Extensions : Lore, Endgame, POV Boss & Aftermath)

> Quatre extensions gratuites majeures pour approfondir le lore, combler le bestiaire, retourner le gameplay côté Boss et conclure l’arc narratif global d’Infernal City.

### 16.1 Extension Gratuite I — « Archives de la Première Brèche » (Lore, Origines & Synergies)
- **Pitch & Thème :** Préquelle narrative explorant la chute du District Extérieur, la fondation de la Citadelle Haven et le passé des 6 Valkyries d’origine (`Aria`, `Kira`, `Rin`, `Sélène`, `Vespera`, `Carmilla`).
- **Contenu Campagne & Missions :**
  - **5 Opérations Mémoires (10 vagues scénarisées)** jouables depuis les *Archives du Bastion*, avec modificateurs historiques (arsenal restreint d’époque, défense de convois civils avant l’érection du dôme Aegis).
  - **Journal de Guerre & Codex d’Origine :** 24 entrées audio/texte débloquées par objectifs tactiques.
- **Nouvelles Mécaniques de Gameplay :**
  - **Matrice de Synergies Élémentaires inter-tourelles :** *Choc Thermique* (`Cryo` + `Plasma`/`Flamme`, +35 %), *Tempête Magnétique* (`Tesla` + `Gravité`), *Embrasement Toxique* (`Pique Siphon` + `Flamme`).
  - **Niveaux 4 & 5 Prestige des Tourelles :** aura dorée/chromatique et second module passif déblocable via Crédits Haven.
- **Narratif, VFX & Récompenses gratuites :** **18 chapitres VN « Mémoires d’Avant-Siège »** (27+ adultes, consentement révocable, zéro bonus militaire), **6 tenues de service historiques** gratuites, liaisons énergétiques entre tourelles synergiques.

### 16.2 Extension Gratuite II — « Horizon Aérien & Météo de Siège » (Bestiaire Aérien, Mini-Boss & Infinitum 2.0)
- **Pitch & Thème :** Escalade tactique de la guerre de siège : l’ennemi contourne les remparts par les airs et des phénomènes météorologiques frappent Haven.
- **Nouvelles Unités Ennemies (14 ajouts) :**
  - **10 Unités Aériennes de Légion** (1 par faction, ex. *Harpyie de Cendre*, *Drone Bioforge*, *Spectre du Vide*) ignorant les barrières au sol et ciblant la spire centrale.
  - **4 Mini-Boss Lieutenants** apparaissant aux vagues **4, 8, 12 et 14** (avec aura de commandement et mécanique de garde unique).
- **Mécaniques Tactiques & Progression :**
  - **Météo Tactique Dynamique :** *Pluie Acide* (-15 % armure ennemie), *Tempête Ionique* (+20 % recharge `[E]`, portée longue -10 %), *Brouillard Infernal* (radar réduit, bonus courte portée).
  - **Arbre de Recherche du Bastion (QG) :** 12 nœuds persistants achetables en Crédits Haven (blindage du rempart, absorption bouclier Aegis, drones de réparation).
  - **Mode Endless Boss Rush & 12 nouveaux Mutateurs Infinitum** liés à la météo et aux vagues aériennes.

### 16.3 Extension Gratuite III — « Règne des Trônes : Assaut Inversé » (Gameplay POV Boss)
- **Pitch & Concept :** Retournement complet du Tower Defense : le joueur incarne tour à tour chacun des **10 Trônes** (ainsi que le **Léviathan** en siège spécial) pour **commander les hordes et faire tomber les citadelles humaines d’Haven**.
- **Boucle de Gameplay Inversée :**
  - **Jauge d’Essence Abyssale :** ressource régénérée dans le temps et par la destruction de tourelles adverses, servant à déployer les escouades sur les 4 portes.
  - **Contrôle des Hordes (50 unités jouables) :** composition de vagues tactiques par légion (avant-garde rapide en tête, `bulwark`/blindés pour absorber les tirs, sapeurs/artillerie pour neutraliser les batteries d’Haven).
  - **Incarnation du Boss (3 Phases actives) :** le joueur pilote l’entrée sur le champ de bataille de son Trône, déclenche ses patterns signature (`aimed`, `summon`, téléportation, aura de corruption) et passe manuellement en Phase II / Phase III pour briser le dôme Aegis ennemi.
- **Structure étendue à tous les Boss :**
  - **11 Campagnes d’Assaut (10 Trônes et le Léviathan × 3 bastions à raser = 33 missions POV)** face à des défenses IA évolutives (tourelles spécialisées, pièges et Valkyries en défense centrale).
- **Narratif, UI Diégétique, VFX & Audio :**
  - **Point de vue inédit :** monologues intérieurs et conseils de guerre vus du côté des légions infernales.
  - **HUD Inversé « Souveraineté » :** palette pourpre/or, carte tactique des portes d’entrée, barre d’intégrité du bouclier de la cité cible, SFX de cor de siège et de brèche.

### 16.4 Extension Gratuite IV — « Pacte de l’Éclipse : L’Ennemi Supérieur » (Aftermath & Alliance Totale)
- **Pitch & Condition de Déblocage :** Histoire post-campagne (*Aftermath*) déclenchée lorsque **tous les 10 Trônes ont été vaincus et ralliés** à la cause d’Haven. Face à l’émergence d’une force cosmique supérieure (**« L’Architecture Zéro / Les Veilleurs du Zénith »**) décidée à effacer humains et légions, **tous les effectifs du jeu doivent s’unir**.
- **Gameplay d’Alliance Totale (Valkyries + Trônes + Légions) :**
  - **Double Commandement :** le joueur déploie sa **Valkyrie (16 choix)** sur la spire centrale ET assigne **1 à 2 Trônes alliées** en tant que **Commandantes de Secteur / Tourelles Souveraines** sur les bastions avancés.
  - **Renforts de Légion Alliés :** appel ponctuel d’escouades des 10 factions (ex. squelettes d’`Lady Ossuary` ou drones quantiques de `Kali-X`) pour intercepter les assauts du Zénith.
  - **Attaques Combinées « Duo Valkyrie × Trône » :** ultimes synchronisés (ex. *Aria × Astarra* « Rempart de Braise », *Nyx × Kali-X* « Faille Temporelle », *Carmilla × Lady Ossuary* « Cour Écarlate »).
- **Contenu, Ennemis & Progression :**
  - **Épilogue — « Le Jugement du Zénith » (Vagues 31 à 45, après l’Acte III) :** 15 vagues épiques contre une nouvelle faction blanche/or/antimatière (**12 unités du Zénith** + **3 Généraux** + **L’Architecte Zéro** en 4 phases).
  - **20 Chapitres VN *Aftermath & Réconciliation* :** dialogues croisés entre Valkyries et anciens Trônes (27+ adultes, consentement libre, zéro bonus militaire sur le mode privé).
  - **Météo Tactique & Arbre de Recherche du Bastion :** tempêtes ioniques, pluie acide et 12 nœuds d’amélioration persistants en Crédits Haven.

---

## 17. Extensions Payantes de Contenu (6 Domaines Visuels Inédits)

> Extensions premium conçues chacune autour d’une **direction artistique totalement inédite** (en rupture visuelle avec la cité côtière cyber-gothique sombre du jeu de base), avec cartes, héroïnes adultes (27+), antagonistes, bestiaire, arsenal, radio et contenu narratif complet.

### 17.1 Extension Payante I — « Cathédrale Astrale & Nécropole Solaire »
- **Domaine Visuel Inédit :** **Gothique Sacré Doré, Marbre Blanc & Horlogerie Céleste** (au-dessus de la couche nuageuse, baignée de lumière astrale chaude — rupture totale avec l’asphalte nocturne néon).
  - **Palette :** Marbre `#f8fafc`, Or astral `#f59e0b` / `#fef3c7`, Indigo céleste `#312e81`, Cyan stellaire `#38bdf8`.
  - **Props & Hors-Arène :** vitraux géants flottants, rouages d’astrolabe en rotation lente, arches de marbre suspendues, nuages dorés en parallaxe.
- **Cartes (2 nouveaux théâtres d’opération) :**
  1. *Parvis Solaire* : esplanade symétrique à miroirs concentrateurs augmentant la portée des tourelles alignées.
  2. *Nef d’Horlogerie* : couloirs rythmés par des engrenages rotatifs modifiant périodiquement les lignes de tir.
- **Personnages (2 Valkyries adultes 27+ & 1 Archonte Boss) :**
  - **Séraphine Vesper-Sol (29 ans)** — *Garde du Méridien* : `[E]` *Prisme Orbital* (rayon solaire balayant une allée), Ultime *Zénith d’Or* (invulnérabilité brève + pluie de lances lumineuses).
  - **Béatrice Horologia (33 ans)** — *Maîtresse des Rouages* : `[E]` *Ralentissement Astral* (zone temporelle -55 % vitesse ennemie), Ultime *Minuit Solaire* (réinitialise les temps de recharge des tourelles proches).
  - **Antagoniste — Archonte Aurélia-X (Boss 3 phases)** : *Ph.1 Jugement de Verre*, *Ph.2 Éclipse Dorée*, *Ph.3 Effondrement d’Astrolabe*.
- **Bestiaire & Arsenal :**
  - **8 Ennemis Célestes/Horlogerie** (*Chérubin Automaton*, *Porte-Encensoir*, *Golem d’Albâtre*, *Pendulier de Siège*, *Pénitent de Vitrail*, *Coureur des Heures*, *Porte-Cierge*, *Gargouille Dorée*).
  - **2 Tourelles :** *Orgue Solaire* (rayon continu focalisé) & *Pendule Stase* (impulsion chrono-ralentissante).
  - **1 Arme Héroïne :** *Rayon Séraphique* (évolution : *Chœur de Supernova*).
- **Audio, HUD & Contenu 18+ :**
  - **Station Radio `CH-06 · Celestial Organ` :** orgue synthétique baroque + chœurs éthérés.
  - **Skin HUD Doré Diégétique :** bordures filigranées or & marbre dans les modales.
  - **Pack VN & Studio Boudoir « Sanctuaire Solaire » :** 6 chapitres longs, 2 décors de boudoir dorés, 4 tenues soie/or (strictement adultes 27+, consensuel).

### 17.2 Extension Payante II — « Abysses Bioluminescents »
- **Domaine Visuel Inédit :** **Sous-Marin Abyssal, Récifs Coralliens Mécaniques & Bioluminescence Organique** (station bathyscaphe sous la côte d’Haven, ambiance aquatique profonde et caustiques lumineuses).
  - **Palette :** Bleu abyssal `#042f2e` / `#091526`, Turquoise bioluminescent `#2dd4bf`, Violet médusaire `#a855f7`, Corail néon `#fb7185`.
  - **Props & Hors-Arène :** fosses océaniques sombres, bancs de méduses lumineuses dérivantes, épaves de sous-marins, caustiques d’eau animées en superposition.
- **Cartes (2 nouveaux théâtres d’opération) :**
  1. *Fosse de Corail* : récifs organiques créant des goulots sinueux + geysers thermaux repoussant les ennemis.
  2. *Dôme Bathyal* : station pressurisée circulaire à sas étanches activables tactiquement.
- **Personnages (2 Valkyries adultes 27+ & 1 Impératrice Abyssale Boss) :**
  - **Néréa Kestrel (28 ans)** — *Plongeuse Pression* : `[E]` *Onde Sonar* (révèle les unités furtives et étourdit 1,8 s), Ultime *Maelström Bathyal*.
  - **Thalassa Vance (35 ans)** — *Commandante du Bathyscaphe* : `[E]` *Harpon Cryo-Pression*, Ultime *Décompression Souveraine*.
  - **Antagoniste — Léviathane Abyssale Charybde (Boss 3 phases)** : *Ph.1 Courant Noir*, *Ph.2 Essaim Médusaire*, *Ph.3 Pression Critique*.
- **Bestiaire & Arsenal :**
  - **8 Ennemis Abyssaux** (*Nautile Blindé*, *Méduse EMP*, *Raie Furtive*, *Crabe Foreur*, *Anguille Voltaïque*, *Oursin-Mine*, *Baudroie au Leurre*, *Crevette-Pistolet*).
  - **2 Tourelles :** *Tour Sonar* (détection furtive + onde de choc) & *Harpon Pression* (perforation lourde anti-armure).
  - **1 Arme Héroïne :** *Torpille à Cavitation* (évolution : *Vortex Abyssal*).
- **Audio, VFX & Contenu 18+ :**
  - **Station Radio `CH-07 · Abyssal Pulse` :** deep-ambient, basses sous-marines filtrées et impulsions sonar.
  - **VFX dédiés :** bulles de cavitation, ondes sonar concentriques, traînées bioluminescentes.
  - **Pack VN & Studio Boudoir « Observatoire Sous-Marin » :** 6 chapitres longs, 2 ambiances aquatiques nocturnes, 4 tenues néoprène tactique / soie nacrée (27+, consensuel).

### 17.3 Extension Payante III — « Jardin de Cendre & Verrière Art Nouveau »
- **Domaine Visuel Inédit :** **Botanique Mutante, Fer Forgé Art Nouveau & Serres de Cristal Émeraude/Pourpre** (mégastructure végétale ayant repris ses droits sur d’anciens quartiers industriels, lumière filtrée à travers des verrières brisées).
  - **Palette :** Émeraude profond `#064e3b`, Vert sève lumineux `#34d399`, Rose ronce `#e11d48`, Ambre pollen `#fbbf24`.
  - **Props & Hors-Arène :** arches de fer forgé Art Nouveau couvertes de lianes luminescentes, bassins de sève, pétales géants et spores flottantes en continu.
- **Cartes (2 nouveaux théâtres d’opération) :**
  1. *Grande Serre* : allées vitrées traversées par des ronces rétractables ralentissant naturellement l’ennemi.
  2. *Racines du Cœur* : arène organique où des bourgeons d’énergie soignent légèrement les tourelles adjacentes.
- **Personnages (2 Valkyries adultes 27+ & 1 Souveraine Florale Boss) :**
  - **Sylva Rosier (31 ans)** — *Architecte Botanique* : `[E]` *Mur de Ronces Cristallines*, Ultime *Éclosion Écarlate* (poison + soin léger de la Citadelle).
  - **Ophélia Lierre (37 ans)** — *Maîtresse des Serres* : `[E]` *Nuage de Spores Dorées* (confusion/ralentissement), Ultime *Canopée d’Émeraude*.
  - **Antagoniste — Reine Noctiflora (Boss 3 phases)** : *Ph.1 Pollen Hallucinogène*, *Ph.2 Lianes Étrangleuses*, *Ph.3 Floraison Finale*.
- **Bestiaire & Arsenal :**
  - **8 Ennemis Bio-Botaniques** (*Guêpe Cristalline*, *Tréant d’Acier*, *Fleur Mortier*, *Rampeur de Lierre*, *Gui Vampire*, *Népenthès Goulue*, *Amadouvier Revenant*, *Limace à Sève*).
  - **2 Tourelles :** *Ruche de Spores* (essaims autonomes) & *Prisme Botanique* (laser réfracté multi-cibles).
  - **1 Arme Héroïne :** *Liane Plasma* (évolution : *Couronne d’Épines*).
- **Audio, VFX & Contenu 18+ :**
  - **Station Radio `CH-08 · Velvet Flora` :** trip-hop organique, nappes analogiques chaudes et percussions boisées.
  - **VFX dédiés :** pluie de pétales cristallins, pollen lumineux, éclats de verre Art Nouveau.
  - **Pack VN & Studio Boudoir « Serre Privée au Clair de Lune » :** 6 chapitres longs, 2 ambiances verrière nocturne/pluie sur vitre, 4 tenues dentelle botanique / soie émeraude (27+, consensuel).

### 17.4 Extension Payante IV — « Mirage Chromatique & Cité des Sables de Verre »
- **Domaine Visuel Inédit :** **Désert Solarpunk & Architecture Néo-Perse** (dunes de silice vitrifiée par d’anciens tirs orbitaux, palais d’obsidienne et d’or sous un soleil zénithal aveuglant).
  - **Palette :** Sable vitrifié `#fde68a`, Terracotta ardent `#ea580c`, Lapis-lazuli `#1d4ed8`, Obsidienne `#0f172a`.
  - **Props & Hors-Arène :** obélisques miroirs solaires, dunes animées par le vent, aqueducs de plasma doré, distorsion thermique à l’horizon.
- **Cartes (2 théâtres) :** *Oasis Vitrifiée* (miroirs solaires renvoyant le tir des tourelles laser vers une seconde route) & *Canyon des Miroirs* (tempêtes de sable périodiques réduisant la visibilité).
- **Personnages (2 Valkyries 27+ & 1 Boss) :** **Shéhérazade Solis (30 ans)** (`[E]` *Mirage Réfractaire*), **Daria Al-Qamar (34 ans)** (`[E]` *Lance de Verre Fondu*), Boss **Sultane Ignis-Rah** (3 phases).
- **Bestiaire, Arsenal, Audio & 18+ :** 8 ennemis nomades/automates de sable (*Scarabée de Quartz*, *Lévrier de Sel*, *Pyramidion Flottant*, *Garde d’Obsidienne*, *Derviche des Dunes*, *Colporteur de Reflets*, *Porteur de Midi*, *Bombardier au Naphte*), 2 tourelles (*Tour Miroir Hélios*, *Mortier Silice*), arme *Sabre Solaire*, radio `CH-09 · Desert Synthwave`, pack VN/Boudoir « Pavillon des Sables » (27+, consensuel).

### 17.5 Extension Payante V — « Bastion Cryo-Brutaliste & Aurores Boréales »
- **Domaine Visuel Inédit :** **Polaire Brutaliste & Glace Cristalline** (monolithes de béton glacé au milieu d’un océan arctique gelé sous des aurores boréales vert/magenta en mouvement continu).
  - **Palette :** Glace pure `#e0f2fe`, Vert aurore `#4ade80`, Magenta boréal `#e879f9`, Béton arctique `#334155`.
  - **Props & Hors-Arène :** brise-glaces nucléaires immobilisés, crevasses lumineuses, rideaux d’aurores boréales animées, cristaux de givre en suspension.
- **Cartes (2 théâtres) :** *Banquise Fracturée* (plaques de glace mouvantes ouvrant/fermant des raccourcis) & *Centrale Polaire* (conduits thermiques protégeant les tourelles du gel).
- **Personnages (2 Valkyries 27+ & 1 Boss) :** **Astrid Valen (32 ans)** (`[E]` *Bris de Banquise*), **Katya Moroz (36 ans)** (`[E]` *Dôme Boréal*), Boss **Tsarine Cryo-Valkyr** (3 phases).
- **Bestiaire, Arsenal, Audio & 18+ :** 8 ennemis cryoniques/blindés arctiques (*Molosse de Givre*, *Bélier Brise-Glace*, *Drone Givreur*, *Sapeur Thermique*, *Gisant des Glaces*, *Obusier Glaciaire*, *Phalène d’Aurore*, *Monolithe Marcheur*), 2 tourelles (*Canon Brise-Glace*, *Balise Boréale*), arme *Faisceau Cryo-Laser*, radio `CH-10 · Arctic Ambient`, pack VN/Boudoir « Chalet Boréal & Sources Chaudes » (27+, consensuel).

### 17.6 Extension Payante VI — « Palais Mécanique & Horlogerie de Cuivre »
- **Domaine Visuel Inédit :** **Steampunk Impérial & Rétro-Ingénierie Victorienne** (usine-palais gigantesque en laiton, cuivre brossé, acajou et velours pourpre baignée de vapeur dorée).
  - **Palette :** Cuivre `#d97706`, Laiton `#fbbf24`, Velours pourpre `#881337`, Acier fumé `#1e293b`.
  - **Props & Hors-Arène :** pistons géants en mouvement, dirigeables amarrés hors-arène, soupapes crachant de la vapeur animée, horloges monumentales.
- **Cartes (2 théâtres) :** *Fonderie Impériale* (chaudières dont la pression renforce les tours, à purger sur la route avant l’explosion) & *Pont des Dirigeables* (passerelles étroites multi-niveaux).
- **Personnages (2 Valkyries 27+ & 1 Boss) :** **Lady Vivienne Gearhart (33 ans)** (`[E]` *Surcharge Vapeur*), **Clarisse Pendule (29 ans)** (`[E]` *Griffe Mécanique*), Boss **Automate Souveraine Brass-Queen** (3 phases).
- **Bestiaire, Arsenal, Audio & 18+ :** 8 automates à vapeur/cuirassés (*Fantassin à Clé*, *Grande Remonteuse*, *Colosse-Chaudière*, *Porte-Pavois*, *Ornithoptère Bombardier*, *Paratonnerre Ambulant*, *Ferrailleuse*, *Gyrocycle à Vapeur*), 2 tourelles (*Gatling à Vapeur*, *Bobine Tesla Cuivre*), arme *Mousquet Voltaïque*, radio `CH-11 · Brass Electro-Swing`, pack VN/Boudoir « Salon Privé de l’Horlogère » (27+, consensuel).
