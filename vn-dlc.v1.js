/**
 * Infernal City — « Carnets des Extensions », 36 chapitres pour les 12 héroïnes des DLC (GAME_BIBLE §17, `vnPack`).
 * Données seules : vn-chronicles-runtime.v1.js les lit et les confie au lecteur VN existant.
 * Même format de texte que vn-prequel.v1.js : « voix@humeur texte », « ?1a texte », « ?chapitre.2b texte ».
 *
 * CHRONOLOGIE
 *   Le premier chapitre de chaque héroïne se passe pendant sa campagne, avant que l’issue soit connue.
 *   Les deux suivants se comptent en jours après la dernière vague de cette campagne (« J+n »).
 *   Cathédrale  J+2 clocher · J+6 sentence · J+20 premier soir · J+31 heure de trop
 *   Abysses     J+4 transcription · J+9 table bathyale · J+15 palier · J+26 cale sèche
 *   Jardin      J+3 vitrage · J+8 taille · J+18 banc · J+24 fleur de nuit
 *   Désert      J+5 doublure · J+11 puits · J+16 crête · J+22 fin d’histoire
 *   Bastion     J+6 chapelle · J+10 samovar · J+19 sources · J+27 chalet
 *   Palais      J+4 thé · J+7 clef · J+17 dirigeable · J+23 boîte à musique
 * Tout le monde a 27 ans ou plus. Les gestes tendres sont proposés, choisis, refusables ; le reste est hors champ.
 *
 * VOIX (héroïnes)
 *   Séraphine    solennelle, lit l’heure aux ombres, avoue comme on dépose une arme.
 *   Béatrice     minutes exactes, politesse coupante, ne dit jamais « bientôt ».
 *   Néréa        tout en sons, phrases qui remontent vite, rit la première.
 *   Thalassa     listes de contrôle, « vérifié », tendresse rangée dans la procédure.
 *   Sylva        vocabulaire de chantier, crayon derrière l’oreille, aucune patience.
 *   Ophélia      lente, moqueuse, noms latins, connaît la fin des orages.
 *   Shéhérazade  annonce ses mensonges, s’arrête toujours avant la fin.
 *   Daria        compte en gorgées, conseils à l’impératif, hospitalité têtue.
 *   Astrid       pince-sans-rire, « ça tient » ou « ça ne tient pas », parle à la glace.
 *   Katya        rapports de sentinelle, humour noir, tricote.
 *   Vivienne     jurons de chaudière, inventions trop nommées, titre un peu neuf.
 *   Clarisse     parle vite, entre parenthèses, écoute avec les doigts.
 * VOIX (souveraines vaincues)
 *   Célestia compte en battements · Aurélia-X rend des arrêts · Siréna traduit avant de parler
 *   Charybde immense et courtoise · Belladonna critique d’art · Noctiflora parle en saisons
 *   Miraj finit les gestes, pas les phrases · Ignis-Rah ordonne, puis se reprend
 *   Skadi pèse chaque mot, elle en a peu · Cryo-Valkyr gèle ce qu’elle aime · Valva mondaine en guerre
 *   Brass-Queen littérale, découvre le conditionnel
 */
(function exposeDlcNotebooks(root) {
  'use strict';

  // Ce que le Salon et le lecteur affichent de chaque héroïne ; nom, âge et titre viennent de dlc-packs.v1.js.
  const heroines = {
    seraphine: {
      voice: 'Solennelle, lit l’heure aux ombres',
      boundary: 'Demandez avant d’éteindre une lampe. Pour le reste, elle répond franchement, oui comme non.',
      lounge: 'Assieds-toi du côté où la lumière baisse. J’apprends à aimer ce côté-là.'
    },
    beatrice: {
      voice: 'Minutes exactes, politesse coupante',
      boundary: 'Ne touchez pas sa montre sans qu’elle vous la tende. Un retard se dit, un refus aussi.',
      lounge: 'Tu as quatre minutes d’avance. Je les note comme un compliment.'
    },
    nerea: {
      voice: 'Tout en sons, rit la première',
      boundary: 'Placez-vous à sa droite pour lui parler. Si elle lève la paume, on remonte d’un palier.',
      lounge: 'Chut. Ta chaise a un accent. Rassieds-toi, pour voir.'
    },
    thalassa: {
      voice: 'Listes de contrôle, tendresse rangée',
      boundary: 'Elle annonce ce qu’elle veut et attend votre « reçu ». Sans lui, rien ne s’ouvre.',
      lounge: 'Porte fermée, thé chaud, commandante assise. Trois points vérifiés sur trois.'
    },
    sylva: {
      voice: 'Vocabulaire de chantier, aucune patience',
      boundary: 'Ses plans se discutent, ses mains se demandent. Un non se dessine en travers, et c’est réglé.',
      lounge: 'Cette table penche. Ne bouge pas, c’est toi qui la tiens droite.'
    },
    ophelia: {
      voice: 'Lente, moqueuse, noms latins',
      boundary: 'Elle vous dira toujours ce qu’il y a dans la tasse. Rien ne se cueille sans avoir demandé.',
      lounge: 'Installez-vous. Rien ne pousse plus vite quand on le regarde, mais c’est plus agréable.'
    },
    sheherazade: {
      voice: 'Annonce ses mensonges, s’arrête avant la fin',
      boundary: 'Le mot « vrai », dit à voix basse, arrête tous ses mirages. Elle aussi peut s’en servir.',
      lounge: 'Je vais te mentir trois minutes, puis te demander ton avis. D’accord ?'
    },
    daria: {
      voice: 'Compte en gorgées, conseille à l’impératif',
      boundary: 'Elle partage son eau sans condition. Sa lance, sa tente et son épaule se demandent.',
      lounge: 'Bois d’abord. Parle ensuite. Ou bois seulement, ça me va.'
    },
    astrid: {
      voice: 'Pince-sans-rire, parle à la glace',
      boundary: 'Dites « ça ne tient pas » et tout s’arrête, même au milieu d’une phrase. Elle le dira aussi.',
      lounge: 'J’ai sondé le canapé. Ça tient. Tu peux venir.'
    },
    katya: {
      voice: 'Rapports de sentinelle, humour noir',
      boundary: 'Annoncez-vous avant d’entrer dans son dos. Un « pas ce soir » clôt le rapport, sans annexe.',
      lounge: 'Rapport du Salon : rien à signaler, une place libre, laine à démêler.'
    },
    vivienne: {
      voice: 'Jurons de chaudière, titre un peu neuf',
      boundary: 'Toute machine a son arrêt d’urgence, elle aussi. Le vôtre vaut le sien.',
      lounge: 'Par mes soupapes, enfin du monde ! Ne t’assieds pas là, ça siffle.'
    },
    clarisse: {
      voice: 'Parle vite, écoute avec les doigts',
      boundary: 'Le gant reste ou s’enlève quand elle le dit. Demandez-lui de ralentir, elle ne le prendra pas mal.',
      lounge: 'Ah, c’est toi (je reconnais le pas, le gauche traîne). Tu tiens cette vis ?'
    }
  };

  // Décors : les deux cartes illustrées de chaque campagne. `view` = [x %, y %, zoom] du cadrage dans l’image ;
  // les ambiances du Studio reprennent ces décors et la palette du pack.
  const packs = [
    {
      id: 'dlc_astral_cathedral', campaign: 'astral_cathedral', maps: ['astral_parvis_solaire', 'astral_nef_d_horlogerie'],
      ambiences: [['Parvis au couchant', [0, 100, 2]], ['Verrière de la Nef', [100, 0, 2.1]]]
    },
    {
      id: 'dlc_bioluminescent_abyss', campaign: 'bioluminescent_abyss', maps: ['abyss_fosse_de_corail', 'abyss_dome_bathyal'],
      ambiences: [['Lueurs de la Fosse', [100, 0, 2]], ['Hublots du Dôme', [0, 0, 2.1]]]
    },
    {
      id: 'dlc_art_nouveau_garden', campaign: 'ashen_garden', maps: ['flora_grande_serre', 'flora_racines_du_c_ur'],
      ambiences: [['Serre au clair de lune', [0, 0, 2]], ['Roseraie des Racines', [100, 100, 2.1]]]
    },
    {
      id: 'dlc_glass_desert', campaign: 'glass_desert', maps: ['desert_oasis_vitrifiee', 'desert_canyon_des_miroirs'],
      ambiences: [['Bassins de l’Oasis', [100, 0, 2]], ['Braises du Canyon', [0, 0, 2.1]]]
    },
    {
      id: 'dlc_cryo_brutalist', campaign: 'cryo_bastion', maps: ['arctic_banquise_fracturee', 'arctic_centrale_polaire'],
      ambiences: [['Aurore sur la Banquise', [0, 100, 2]], ['Vapeurs de la Centrale', [100, 0, 2.1]]]
    },
    {
      id: 'dlc_brass_palace', campaign: 'brass_palace', maps: ['brass_fonderie_imperiale', 'brass_pont_des_dirigeables'],
      ambiences: [['Fourneaux de la Fonderie', [0, 0, 2]], ['Pont des Dirigeables', [100, 0, 2.1]]]
    }
  ];

  // Buste sur la pose de repos de chaque planche : [centre x, centre y, côté], en fraction de case.
  const busts = {
    seraphine: [0.56, 0.45, 0.46], beatrice: [0.52, 0.43, 0.46], nerea: [0.62, 0.46, 0.42], thalassa: [0.62, 0.47, 0.42],
    sylva: [0.58, 0.32, 0.46], ophelia: [0.53, 0.4, 0.42], sheherazade: [0.61, 0.58, 0.38], daria: [0.53, 0.41, 0.42],
    astrid: [0.67, 0.45, 0.46], katya: [0.58, 0.46, 0.44], vivienne: [0.58, 0.28, 0.5], clarisse: [0.58, 0.45, 0.42],
    celestia_bell: [0.55, 0.32, 0.46], archon_aurelien: [0.53, 0.43, 0.46], sirena_nautilus: [0.62, 0.46, 0.42], charybde: [0.54, 0.3, 0.46],
    belladonna_glass: [0.75, 0.48, 0.36], noctiflora: [0.6, 0.33, 0.46], miraj_obsidian: [0.56, 0.36, 0.4], ignis_rah: [0.62, 0.4, 0.42],
    skadi_prism: [0.6, 0.46, 0.38], cryo_valkyr: [0.62, 0.28, 0.48], duchess_valva: [0.56, 0.28, 0.48], brass_queen: [0.57, 0.34, 0.46]
  };

  // Tenues : [nom, teinte]. Aucune image neuve, la planche existante reçoit un filtre, et l’écran le dit.
  const outfits = {
    seraphine: [['Soie de Vêpres', 'saturate(0.55) hue-rotate(-14deg) brightness(1.08)'], ['Or de Midi', 'sepia(0.45) saturate(1.7) brightness(1.06)']],
    beatrice: [['Velours de Minuit', 'saturate(0.55) hue-rotate(-10deg) brightness(0.94) contrast(1.12)'], ['Soie d’Ambre', 'sepia(0.55) saturate(1.45) hue-rotate(-10deg)']],
    nerea: [['Néoprène Noir', 'grayscale(0.65) brightness(0.8) contrast(1.25)'], ['Récif Vif', 'saturate(1.75) brightness(1.12)']],
    thalassa: [['Grand Uniforme', 'saturate(1.4) hue-rotate(12deg) contrast(1.12)'], ['Soie Nacrée', 'grayscale(0.35) sepia(0.18) brightness(1.24)']],
    sylva: [['Bleu de Chantier', 'saturate(0.7) hue-rotate(22deg) brightness(1.04)'], ['Dentelle Botanique', 'sepia(0.32) saturate(0.8) brightness(1.2)']],
    ophelia: [['Soie d’Émeraude', 'saturate(1.6) hue-rotate(14deg)'], ['Deuil Fané', 'grayscale(0.6) sepia(0.22) contrast(1.1)']],
    sheherazade: [['Encre de Conteuse', 'saturate(0.6) brightness(0.84) contrast(1.2)'], ['Safran du Soir', 'saturate(1.55) hue-rotate(10deg) brightness(1.06)']],
    daria: [['Lin des Puits', 'grayscale(0.4) sepia(0.3) brightness(1.2)'], ['Laine de Crête', 'saturate(1.3) hue-rotate(-16deg) brightness(0.9)']],
    astrid: [['Laine de Bord', 'sepia(0.5) saturate(1.1) brightness(1.02)'], ['Givre Bleu', 'saturate(1.35) hue-rotate(-18deg) brightness(1.08)']],
    katya: [['Permission', 'sepia(0.38) saturate(1.3) brightness(1.1)'], ['Nuit de Balise', 'saturate(1.2) brightness(0.74) contrast(1.22)']],
    vivienne: [['Combinaison Cogg', 'grayscale(0.55) sepia(0.28) contrast(1.08)'], ['Soie Worthing', 'saturate(1.45) hue-rotate(-14deg) brightness(1.08)']],
    clarisse: [['Tablier d’Établi', 'saturate(0.62) sepia(0.25) brightness(1.1)'], ['Velours Prune', 'saturate(1.15) hue-rotate(-24deg) brightness(0.88)']]
  };

  const chapters = [
    // ========================================================= CATHÉDRALE ASTRALE
    // --------------------------------------------------------------- SÉRAPHINE
    {
      id: 'ombre-a-midi', hero: 'seraphine', title: 'La seule ombre du parvis', subtitle: 'Pendant la campagne · Parvis Solaire',
      summary: 'Le soleil de la cathédrale ne descend plus. Séraphine garde une cachette qu’aucun règlement ne prévoit.',
      map: 0, view: [0, 100, 1.9], music: 'aegis-ambient',
      open: `
N Midi. Il était déjà midi hier soir. Le marbre du parvis renvoie une lumière sans bord, et Séraphine marche dessus comme sur une scène dont on aurait oublié de baisser le rideau.
H Je t’emmène voir une chose qui n’existe pas. Ne l’écris pas dans ton rapport.
P Une chose dangereuse ?
H@amused Très. C’est une ombre.
N Derrière un miroir fêlé, contre le socle, il reste un triangle gris grand comme une nappe. Quelqu’un y a posé un coussin de selle, une pêche et un livre retourné.
H La Garde du Méridien ne s’assied pas en service. L’article est gravé au-dessus de la porte. Or le service finit au coucher du soleil.
P Et il ne se couche plus.
H@sad Dix-neuf jours. J’ai compté aux cloches. J’ai prêté serment à la lumière, Commandant, et je viens manger mes fruits dans la seule tache qu’elle n’atteint pas.`,
      q1: 'Le triangle est étroit. Une personne et demie, en se serrant.',
      a1: ['Vous asseoir dans la demi-place', `
N Vous prenez la demie. L’armure est brûlante à l’épaule ; elle s’écarte pour ne pas vous marquer, et n’a nulle part où s’écarter.
H Je n’avais pas prévu qu’on pouvait être deux à désobéir.
P C’est plus frais à deux ?
H@warm Physiquement, non.
N Elle coupe la pêche avec le plat d’une lame faite pour les archanges. Vous avez la moitié sans le noyau. Elle a vérifié.`],
      b1: ['Pousser le miroir pour agrandir l’ombre', `
N Vous calez votre dos contre le cadre et vous poussez. Le socle grince. Le triangle devient une nappe de banquet.
H@surprised Tu viens de déplacer un miroir consacré.
P De trente centimètres.
H@amused Trente-deux. Ils serviront de blasphème et de salle à manger.
N Elle s’étend de tout son long, bras en croix, avec un soupir qui fait fuir deux moineaux.`],
      mid: `
N Une cloche sonne. Personne n’est au clocher. Séraphine ne lève même pas la tête.
H Enfant, on m’a appris l’heure avec un bâton planté dans le sable. L’ombre est longue : tu peux jouer. L’ombre est courte : tu travailles. J’étais très douée pour travailler.
H Quand j’ai pris la garde, l’archonte m’a dit : « Tu seras le bâton. » Je l’ai trouvé beau. J’avais vingt-sept ans, et j’étais flattée d’être un bout de bois.
P Et maintenant ?
H@tense Maintenant il n’y a plus d’ombre du tout. Un bâton sans ombre ne dit plus rien. Il est juste debout.
N Elle regarde ses gantelets. Le cuir a cuit aux jointures.
H Je n’ai pas dormi, tu sais. Je ferme les yeux et c’est orange. Tout le monde me salue, et moi je pense à une cave.`,
      q2: 'La relève est dans une heure. Elle ne vous demande rien : elle plie le coussin, déjà.',
      a2: ['Prendre son tour de garde', `
P Donne-moi la lance. Une heure.
H Tu ne tiendras pas cette lance.
P Alors je tiendrai l’air d’être à côté.
N Elle hésite si longtemps que la cloche a le temps de se tromper encore. Puis elle rabat sa cape sur ses yeux.
H@quiet Si quelque chose arrive par l’est, dis mon nom. Pas le titre. Le nom.
N Rien n’arrive par l’est. Elle ronfle, très légèrement, en la mineur.`],
      b2: ['Lui trouver du vrai noir, sous les dalles', `
P Il y a une crypte. On est passés devant ce matin.
H Elle est pleine de défunts.
P Ils sont calmes ?
H@amused Ce sont mes supérieurs. Oui, pour une fois.
N Vous descendez onze marches. Le noir vous tombe dessus comme de l’eau fraîche. Séraphine pose son front contre la pierre et ne dit plus rien pendant dix minutes, ce qui, chez elle, est une prière entière.`],
      end: `
N Quand elle se relève, il y a un pli de tissu imprimé sur sa joue. Elle le touche, surprise, comme une médaille.
H Je ferai mon devoir. Ne va pas croire que j’ai changé d’avis.
P Je n’ai rien cru.
H Mais si nous abattons ce midi, j’aimerais voir ce qu’il y a après. Je n’ai jamais demandé.
?1a Mais si nous abattons ce midi, j’aimerais que l’ombre soit assez grande pour deux. Je suis lasse des demi-places.
?1b Mais si nous abattons ce midi, remets le miroir. Trente-deux centimètres. Je ne voudrais pas que tu deviennes une légende de sacristie.
N Elle glisse le noyau de pêche dans sa ceinture, du côté de l’épée. On ne sait pas laquelle des deux armes elle compte planter.
H@warm Va. Tu as une heure de retard sur ta propre guerre.
?2a@warm Et merci pour l’heure. C’était la première que quelqu’un me rendait.`,
      pause: ['La laisser à son coin d’ombre', `
H Bien. L’ombre ne bougera pas, c’est même le problème.
N Elle reprend le livre retourné. Vous partez en plein soleil, un peu plus lourdement qu’à l’aller.`]
    },
    {
      id: 'quarante-nuits', hero: 'seraphine', title: 'Quarante fois « vent »', subtitle: 'J+2 · au clocher, avec Célestia',
      summary: 'La Carillonneuse appelait à l’aide. La garde l’a notée au registre, chaque nuit, d’un seul mot.',
      map: 1, view: [100, 0, 1.8], music: 'gothic-chamber', cast: { celestia: { boss: 'celestia_bell' } },
      open: `
N Deux cent douze marches. Célestia les monte sans toucher la rampe. Séraphine les monte en portant un registre, comme on porte un pli que l’on préférerait perdre.
celestia Attention à la cent quarantième. Elle est creuse. Un… deux… voilà.
H Je te présente mes excuses une fois en haut. Pas dans l’escalier. L’escalier, c’est de l’essoufflement.
celestia@amused Alors je prendrai mon temps.
N Sous la charpente, la grande cloche pend, muette. Une fissure neuve court du bord à l’anse. Séraphine ouvre le registre sur le marbre et y pose le doigt.
H « Première nuit : cloche sonnée hors service. Cause : vent. » C’est mon écriture.
celestia Trois coups longs, un court. C’était : « Venez. »
H@sad Deuxième nuit : vent. Troisième : vent. J’ai écrit « vent » quarante fois. Il n’y a pas de vent au-dessus des nuages, Célestia. Je l’ai toujours su.`,
      q1: 'La Carillonneuse suit la colonne du bout de l’ongle. Quarante lignes identiques.',
      a1: ['Demander à Séraphine pourquoi « vent »', `
P Pourquoi ce mot ?
H Parce qu’il ne se punit pas. Si j’avais écrit « appel », il fallait monter. Si je montais, je trouvais quelqu’un. Et si je trouvais quelqu’un, je désobéissais à l’archonte.
H@tense J’ai choisi le mot qui me laissait en bas.
celestia C’est un mot bien choisi. Je l’ai haï. Mais il est bien choisi.`],
      b1: ['Demander à Célestia comment elle a tenu quarante nuits', `
P Tu as continué. Quarante nuits.
celestia La main fait un, l’oreille fait deux. Tant qu’on attend le deux, on n’est pas tout à fait seule.
celestia Vers la vingtième, j’ai cessé d’appeler. Je faisais semblant que quelqu’un répondait, très en retard.
H@sad …J’étais en dessous. J’avais la réponse dans la bouche.`],
      mid: `
N Célestia passe sa paume sur la fissure. La cloche émet un son bas, vexé, qui met longtemps à renoncer.
celestia Elle sonnait en ré. Elle sonne à côté, maintenant. Je l’ai frappée trop fort quand vous êtes venus. J’étais… contente. Cela sort ainsi, chez moi.
H Tu as fait trembler tout mon parvis de contentement ?
celestia Trois phases.
N Séraphine a un rire bref, horrifié, qu’elle cache dans son gantelet. Puis elle le retire, et le garde à la main.
H@firm Je ne demande pas à être pardonnée. Je demande ce qui serait juste.
celestia Juste ? Je ne sais pas. Je sais accorder. On ne remet pas une cloche fendue à sa note. On écoute celle qu’elle a, et l’on déplace les autres autour.`,
      q2: 'Il reste une page blanche au registre. Célestia tend le marteau, manche en avant, à qui voudra.',
      a2: ['Proposer que Séraphine sonne la réponse', `
N Elle prend le marteau à deux mains, comme elle prendrait un enfant qui n’est pas à elle.
H Que répond-on à trois longs et un court ?
celestia Deux courts. « J’arrive. »
N Le premier coup est timide. Le second fait lever tous les pigeons de la nef. En bas, quelqu’un ouvre une fenêtre. Célestia a fermé les yeux ; ses doigts comptent contre sa robe, et pour une fois le deux tombe à l’heure.
celestia@warm Voilà. Quarante et une nuits. Tu vois, tu n’étais pas si loin.`],
      b2: ['Proposer de corriger le registre, ligne à ligne', `
N Vous débouchez l’encre. Séraphine raye, réécrit. « Appel. » « Appel. » Vers la quinzième, Célestia prend la plume à son tour.
celestia Celle-ci, ce n’était pas un appel. Je m’ennuyais. J’ai joué une valse.
H@surprised La dix-septième ! Je l’ai entendue ! J’ai… j’ai dansé un pas. Dans la guérite. Seule.
N Elles restent plume en l’air, toutes les deux, devant cette nuit où elles ont fait la même chose à deux cents marches d’écart. Personne ne la raye.`],
      end: `
N Le jour baisse. C’est encore assez nouveau pour qu’on s’arrête de parler.
celestia Je redescendrai peut-être, un soir. Il paraît qu’il y a des gens, en bas.
H Annonce-toi. Trois longs, un court.
?1a Annonce-toi. Je n’écrirai plus jamais ce mot-là, même les jours de tempête.
?1b Annonce-toi. Je serai en dessous, et cette fois j’ouvrirai la bouche.
celestia@amused Et si c’est vraiment du vent ?
H@warm Je monterai quand même.
N Vous comptez les marches en descendant. À la cent quarantième, creuse, quelqu’un a déposé une pêche.
?ombre-a-midi.1a À la cent quarantième, creuse, quelqu’un a déposé une pêche, coupée en deux. Séraphine la voit, vous regarde, et décide que vous n’avez rien vu.`,
      pause: ['Leur laisser le clocher et le temps', `
celestia Il n’y a pas de mal. Un silence, c’est une note qu’on tient.
N Vous redescendez. Au-dessus de vous, deux voix se remettent à compter, pas tout à fait ensemble.`]
    },
    {
      id: 'premier-soir', hero: 'seraphine', title: 'Le soir, mode d’emploi', subtitle: 'J+20 · toits de Haven',
      summary: 'Séraphine demande votre aide pour une opération délicate : regarder le soleil se coucher jusqu’au bout.',
      map: 0, view: [100, 100, 2.1], music: 'quiet-lunar',
      open: `
N Elle est venue sans armure. C’est la première chose que vous remarquez ; la deuxième, c’est qu’elle a tout de même apporté la lance.
H Au cas où.
P Au cas où le soleil résiste ?
H@amused Il l’a déjà fait. Je le garde à l’œil.
N Un toit plat du quartier nord, deux chaises dépareillées, une lanterne éteinte. Haven s’étale en dessous avec son linge et ses antennes. La Cathédrale n’est plus, là-haut, qu’un nuage aux bords trop droits.
H Depuis vingt jours, j’assiste au début. Je vois le rouge. Puis je rentre. Je prétexte une ronde.
P Tu n’as jamais vu la suite ?
H@tense Je n’ai jamais vécu en bas. Là-haut, le soir était un article de règlement. « La lumière se retire. » Personne n’avait précisé qu’elle emportait les choses avec elle.`,
      q1: 'Le soleil touche la mer. Ses doigts à elle se sont refermés sur le bord de la chaise.',
      a1: ['Lui demander ce qui l’effraie, précisément', `
P C’est quoi, le pire ? Le noir ?
H Non. Le moment d’avant. Quand les couleurs s’en vont une par une et qu’on ne sait pas laquelle sera la dernière. J’ai l’impression d’être la dernière à surveiller la porte, et que la maison se vide derrière moi.
P C’est le bleu.
H@surprised Pardon ?
P La dernière. C’est toujours le bleu. Tu peux t’appuyer dessus.
N Elle cherche le bleu, entre deux cheminées. Ses doigts se desserrent d’un cran.`],
      b1: ['Commenter le coucher du soleil comme une manœuvre', `
P Ennemi à l’ouest. Il perd de l’altitude.
H@amused …Vitesse constante. Aucune escorte.
P Il abandonne le rouge. Repli sur l’orange.
H Tir de couverture mauve, au sud. Lâche. Élégant, mais lâche.
N Elle rapporte les pertes d’une voix parfaitement militaire. Quand le bord disparaît, elle annonce : « Objectif à terre », et s’aperçoit seulement ensuite qu’elle a regardé jusqu’au bout.`],
      mid: `
N Et c’est là. Ni une chute, ni un gouffre. Une fenêtre s’allume en face, puis une autre. Quelqu’un appelle un chat.
H@surprised Ils ont… Chacun a la sienne. J’avais toujours cru que la lumière venait d’en haut.
H J’ai défendu une seule très grande lampe pendant deux ans. J’ignorais que tout le monde en avait une petite dans sa cuisine.
P Tu l’aurais gardée quand même.
H@sad Oui. C’est ce qui m’inquiète : j’étais très heureuse d’être utile, et je n’ai pas demandé à quoi.
N Il fait assez sombre, maintenant, pour qu’on devine sa voix avant son visage. Elle ne s’est pas levée. Vous entendez qu’elle cherche une phrase, qu’elle la pèse, qu’elle la dépose.
H Je n’ai pas proposé ce toit uniquement pour le soleil. Je préfère te le dire pendant que tu ne me vois pas rougir.`,
      q2: 'Elle tend la main dans le noir, paume ouverte, et la laisse là. « Tu peux aussi ne rien en faire », ajoute-t-elle.',
      a2: ['Prendre sa main', `
N Elle est chaude, plus calleuse qu’on ne l’imagine, et parfaitement immobile, comme si un mouvement risquait d’alerter quelqu’un.
P Tu peux bouger.
H@warm Je monte la garde.
P Autour de quoi ?
H De ça.
N Elle finit par appuyer son épaule contre la vôtre. La lanterne reste éteinte longtemps. Ce que deux personnes se disent sur un toit, quand il n’y a plus de témoin que des antennes, n’appartient pas à ce carnet.`],
      b2: ['Y déposer la lanterne', `
N Vous posez l’anse de la lanterne dans sa paume, et vous refermez ses doigts dessus.
P Je préfère qu’on en reste là. Mais je ne veux pas que tu gardes la main vide.
H@quiet …C’est une très belle façon de dire non.
P C’en est un quand même.
H@warm Je l’avais reçu comme tel. Merci de ne pas l’avoir laissé dans le noir.
N Elle allume. La flamme est minuscule et tient bon. Vous comptez les fenêtres jusqu’à cent douze, côte à côte, sans que rien ne manque.`],
      end: `
N Une heure plus tard, le ciel a fini de tomber et tout est encore à sa place.
H Demain, je monterai prévenir Célestia que cela se termine bien.
P Tu vas écrire quoi, au registre ?
H@amused « Nuit. Cause : normale. »
?1a@amused « Nuit. Dernière couleur : bleu. Vérifié. »
?1b@amused « Soleil abattu à dix-neuf heures quarante. Aucun survivant. Très beau. »
N En se levant, elle oublie la lance contre la cheminée. Vous le lui dites. Elle hausse les épaules.
H Laisse. Elle a droit à une soirée, elle aussi.
?ombre-a-midi.2a Laisse. Tu l’as gardée une heure, un jour où j’en avais besoin. Elle te connaît.`,
      pause: ['Proposer d’en rester au rouge pour ce soir', `
H Au rouge, oui. C’est la partie que je connais.
N Elle rentre par l’échelle, prétexte une ronde, et sourit de s’entendre le faire.`]
    },

    // ---------------------------------------------------------------- BÉATRICE
    {
      id: 'sept-secondes', hero: 'beatrice', title: 'Sept secondes d’avance', subtitle: 'Pendant la campagne · atelier de la Nef',
      summary: 'La montre de Béatrice n’est pas juste. Elle est la seule à le savoir, et vous venez de le remarquer.',
      map: 1, view: [0, 0, 2], music: 'quiet-industrial',
      open: `
N L’établi occupe l’intérieur d’un pilier. Il y a là quarante-deux cadrans, tous d’accord. Le quarante-troisième est au poignet de Béatrice, et il ne l’est pas.
H Vous êtes à l’heure. Asseyez-vous, touchez à ce que vous voulez, sauf à ce qui tourne.
P Tout tourne.
H Je vous laisse donc le tabouret.
N Le grand engrenage passe derrière la cloison avec un bruit de meule. Elle lève un doigt, attend, le baisse. Au même instant, toutes les horloges sonnent. Vous avez vu : le doigt est parti trop tôt.
P Votre montre avance.
H@tense Je vous demande pardon ?
P De quelques secondes. Vous annoncez les choses avant qu’elles n’arrivent.
N Elle repose une pince. Elle la réaligne. Puis elle ferme la porte du pilier, ce qui, dans cette cathédrale, équivaut à baisser la voix.
H Sept. Elle avance de sept secondes. Depuis six ans. Vous êtes la première personne à l’entendre, et je ne suis pas certaine d’en être ravie.`,
      q1: 'Elle attend votre question en remontant une horloge déjà remontée.',
      a1: ['« Que s’est-il passé il y a six ans ? »', `
P Il y a six ans, qu’est-ce qui a eu sept secondes de retard ?
H Moi. Une porte qui se fermait, avec quelqu’un derrière. Pas une catastrophe, rassurez-vous : un train. Il est parti. Elle était dedans, elle avait dit qu’elle attendrait jusqu’à la dernière minute, et elle l’a fait.
H@sad J’étais sur le quai. J’avais raison à la minute près. C’est la fois de ma vie où j’ai eu le plus exactement raison.`],
      b1: ['« Et que faites-vous de ces sept secondes ? »', `
P Qu’est-ce que vous en faites, de l’avance ?
H@surprised On ne m’a jamais… Je m’en sers pour arranger mon visage.
P Pour ?
H Quand quelqu’un entre, je l’ai su sept secondes plus tôt. J’ai le temps d’avoir l’air de m’y attendre. Vous n’imaginez pas le confort. Je n’ai pas été prise au dépourvu depuis six ans.
H@amused Jusqu’à il y a deux minutes et quatorze secondes.`],
      mid: `
N Une secousse descend du plafond. L’engrenage a changé de cran. Béatrice consulte son poignet, puis, exprès, une autre horloge.
H L’archonte exige que tout, ici, soit simultané. Elle appelle cela la justice. Une seule heure pour tous, et qui n’arrive pas à temps est coupable.
H J’ai réglé quatre cents mécanismes sur cette idée. Le quatre cent unième, je l’ai faussé, un soir, sous la table, avec une lime à ongles. C’est mon seul acte de rébellion. Il tient dans une poche de gousset.
P C’est un bel acte.
H Il est ridicule. Je trahis l’éternité à raison de sept secondes.
N Elle défait le bracelet. Son poignet, dessous, est très blanc. Elle pose la montre entre vous, sur un carré de feutre.
H@tense Vous commandez cette bataille. Si vous me dites que cela gêne vos tirs, je la remets à l’heure. Tout de suite. Sans discuter.`,
      q2: 'La lime à ongles est là, dans la rainure de l’établi. Elle n’a jamais été rangée.',
      a2: ['Lui dire de garder son avance', `
P Gardez-la. J’aime autant que quelqu’un soit prévenu avant moi.
H Cela vous coûtera un préavis de sept secondes à chacune de nos conversations.
P Je n’ai rien contre le suspense.
N Elle remet la montre. La boucle fait un clic net. Son visage, lui, n’a pas été arrangé à temps : il y passe quelque chose de très jeune, et elle ne le rattrape pas.
H@warm …Vous voyez. Il suffit d’un instant d’inattention.`],
      b2: ['Décaler votre propre montre d’autant', `
N Vous sortez la vôtre et vous poussez l’aiguille. Sept, à l’œil. Elle vous l’arrache des mains.
H@tense Six et demie ! Donnez. On ne sabote pas à l’à-peu-près.
N Elle l’ouvre, souffle, corrige, referme. Le tout en moins de temps qu’il n’en faut pour être remerciée.
H@amused Voilà. Nous sommes désormais deux à vivre légèrement avant tout le monde. Ne vous en vantez pas, c’est un club très petit.`],
      end: `
N Les quarante-deux cadrans sonnent la demie. Vous l’attendiez.
H Retournez à vos tours. L’attaque commence à et trente-quatre.
P Et trente-quatre, la vôtre, ou la leur ?
H@amused Excellente question. Il vous reste sept secondes pour y répondre.
?1a@quiet La mienne. Je n’aime plus que l’on parte sans que j’aie eu le temps de courir.
?1b@amused La mienne. Celle où j’ai encore le temps de me recomposer.
N Quand vous poussez la porte, elle a déjà dit au revoir.
?2b Quand vous poussez la porte, vous dites au revoir ensemble, sept secondes trop tôt. Dans le couloir, un sacristain se retourne vers personne.`,
      pause: ['Rendre le tabouret et la discrétion', `
H Raisonnable. Une confidence n’est pas périssable, je l’ai vérifié.
N Elle rouvre la porte du pilier. Toutes les horloges reprennent leur air innocent.`]
    },
    {
      id: 'sentence-aurelia', hero: 'beatrice', title: 'L’accusée demande une chaise', subtitle: 'J+6 · tribunal de la Nef, avec Aurélia-X',
      summary: 'L’Archonte exige d’être jugée dans les formes. Elle a préparé le dossier, la sentence et la balance.',
      map: 1, view: [0, 100, 1.7], music: 'gothic-chamber', cast: { aurelia: { boss: 'archon_aurelien' } },
      open: `
N Le tribunal compte une estrade, une balance haute de trois mètres et cent vingt sièges vides. Aurélia-X se tient à la barre des accusés. Elle l’a époussetée elle-même.
aurelia La séance est ouverte. L’accusée comparaît libre, ce qui est irrégulier. Je le relève.
H Aurélia, il est quatorze heures onze et personne ne vous a convoquée.
aurelia@firm Raison pour laquelle je l’ai fait. Chef d’accusation : avoir arrêté le soleil. Peine requise : à perpétuité. J’ai rédigé les deux côtés, vous n’avez qu’à lire.
N Elle tend deux liasses, de même épaisseur au feuillet près. Béatrice ne les prend pas. Elle regarde la balance.
H Savez-vous que c’est moi qui l’ai réparée ? Après votre arrêt contre moi. Trois jours aux fers, pour avoir laissé la nef s’endormir une nuit entière.
aurelia Vous aviez débrayé le grand engrenage. Volontairement.
H@tense Les gens étaient fatigués.`,
      q1: 'Les deux femmes se tournent vers l’estrade. Il y a un siège de juge. Il est à votre taille, ce qui n’a rien de rassurant.',
      a1: ['Monter vous asseoir et ouvrir le dossier', `
N Le fauteuil est glacé. Vous ouvrez la première liasse. Vous ouvrez la seconde. Elles disent la même chose.
P La défense plaide coupable. Avec les mêmes mots que l’accusation.
aurelia Il n’y a qu’une vérité. J’ai économisé l’encre.
P Alors ce n’est pas un procès. C’est quelqu’un qui parle seul.
N La balance grince, sans que personne l’ait touchée. Béatrice vous adresse un hochement de tête d’un demi-degré : l’équivalent, chez elle, d’une ovation.`],
      b1: ['Refuser le siège et rester en bas', `
P Non. Je ne monte pas.
aurelia@tense Il faut un juge.
P Vous en cherchez un depuis six jours. Il n’y a que nous trois, et j’ai tiré sur vous. Je serais très mauvais.
H L’argument est recevable.
N Aurélia-X considère le siège vide. Elle l’a occupé vingt ans. On dirait qu’elle voit pour la première fois qu’il n’a pas d’accoudoirs : rien n’avait été prévu pour qu’on s’y repose.`],
      mid: `
aurelia Laissez-moi vous exposer la faute, puisque nul ne la formule. J’avais remarqué que les gens craignaient le soir. J’ai donc supprimé le soir. C’était logique. C’était bon.
aurelia Au bout de neuf jours, ils ne dormaient plus. J’ai estimé qu’ils manquaient de gratitude.
H@sad Vous m’avez demandé un rapport. J’ai écrit : « Les mécanismes sont parfaits. » Je n’ai pas menti. Je l’ai écrit parce que c’était exact, et je savais que vous vous arrêteriez à « parfaits ».
aurelia@surprised Vous saviez ?
H À la seconde près. J’étais complice, Archonte. En excellente calligraphie.
N L’astrolabe déposé au pied de la barre ne tourne plus. C’est un grand objet doré, compliqué, dont tout le monde s’écarte un peu, comme d’un chien qui a mordu.
aurelia Dans ce cas, il faut deux barres.`,
      q2: 'Un plateau de la balance est vide. L’autre aussi. Aurélia-X attend un arrêt, n’importe lequel, comme on attend un train.',
      a2: ['Prononcer une peine : apprendre à se coucher', `
P Une peine, alors. Ce soir, à vingt-deux heures, l’accusée ira au lit.
aurelia C’est dérisoire.
P Et demain. Et tous les soirs, au même moment que les gens d’ici.
N Un très long calcul passe sur le visage de l’Archonte. Quelque part vers la fin, il se dérègle.
aurelia@sad Je ne sais pas comment on fait. J’ai toujours eu quelque chose à éclairer.
H@warm On éteint. On s’allonge. On n’est plus responsable de rien. Je vous préviens, les premières minutes sont abominables. J’apporterai un réveil sans aiguilles.`],
      b2: ['Prononcer l’ajournement, sans date', `
P L’affaire est renvoyée.
aurelia À quelle date ?
P Il n’y en a pas.
aurelia@tense Mais que fait l’accusée, en attendant ?
P Elle attend. Comme tous ceux que vous avez laissés dans votre lumière.
N Elle encaisse. On voit le mot entrer. Puis Béatrice traverse la salle, prend une chaise parmi les cent vingt, et la porte jusqu’à la barre.
H Cela peut être long. Asseyez-vous donc.
N Et Aurélia-X, qui a fait se lever des foules, regarde la chaise, demande si l’on est sûr, et s’assied.`],
      end: `
N Il est quinze heures trois. Personne n’a frappé du marteau.
aurelia Je conteste votre méthode. Elle est imprécise, indulgente et sans jurisprudence.
H Vous pouvez faire appel. Tous les jours, de seize heures à seize heures cinq.
?1a Vous pouvez faire appel. Mais il vous faudra un dossier de défense qui ne soit pas la photocopie de l’autre.
?1b Vous pouvez faire appel. Le siège du juge sera vide, je l’ai mis à réparer. Il lui manque des accoudoirs.
aurelia@quiet Et vous, Horologia ? Qui statue sur votre cas ?
N Béatrice réfléchit. Sa montre dit une chose, les horloges de la salle en disent une autre.
H@warm J’ai débrayé un engrenage, une nuit, pour que l’on dorme. J’aurais dû le refaire le lendemain. Voilà mon arrêt. J’ai l’intention de le purger.
N Elle range la balance sous sa housse, sans se presser, et vous sourit par-dessus le plateau.
?sept-secondes.2a Elle range la balance sous sa housse. Puis elle vous regarde, sept secondes avant de sourire. Cette fois, vous l’avez vue venir.`,
      pause: ['Demander une suspension d’audience', `
aurelia La suspension est de droit. J’attendrai debout.
H Vous attendrez comme tout le monde, avec un café.
N Vous sortez pendant qu’elles débattent du nombre réglementaire de sucres.`]
    },
    {
      id: 'heure-de-trop', hero: 'beatrice', title: 'L’heure qui n’est à personne', subtitle: 'J+31 · Nef d’Horlogerie, la nuit',
      summary: 'Une fois l’an, les horloges reculent d’une heure. Béatrice a décidé de ne pas la rendre.',
      map: 1, view: [100, 100, 2.2], music: 'intimate-gothic',
      open: `
N L’invitation tenait sur une carte : « Trois heures du matin. La première des deux. »
H Vous avez compris. Je craignais d’avoir été obscure.
P La nuit du changement d’heure. À trois heures, il est deux heures.
H@amused Donc, entre deux et trois, il y a une heure en double. On la vit une fois pour rien. Dans mon métier, on appelle cela un reliquat. Je le comptabilise chaque année. Cette année, je l’ai mis de côté.
N La nef est éteinte. Seules les verrières laissent passer un peu de lune, en losanges. Au centre du grand engrenage arrêté, sur l’axe même, elle a installé une table, deux verres et un gramophone.
H Il ne tourne plus depuis minuit. Je l’ai débrayé. J’ai prévenu tout le monde, cette fois ; Séraphine m’a répondu par une page entière de points d’exclamation.
P Et qu’est-ce qu’on fait, dans une heure qui n’existe pas ?
H@tense Voilà le point sur lequel mon plan s’arrête. J’avais prévu l’heure. Je n’ai rien prévu dedans.`,
      q1: 'Elle dit cela d’un ton de rapport d’incident. Ses mains sont vides, et elle ne sait visiblement pas où on les range.',
      a1: ['Remonter le gramophone', `
N Vous tournez la manivelle. Un air de bal grésille, un peu trop lent.
H Soixante-douze tours. Il devrait y en avoir soixante-dix-huit.
P Tu veux le corriger ?
N Vous l’avez tutoyée sans y penser. Elle le note : on le voit à l’imperceptible arrêt.
H …Non. Laisse-le être en retard. Il a l’air de bien s’amuser.
N Elle esquisse un pas, un seul, sur l’acier de l’engrenage, et prétend qu’elle vérifiait l’aplomb.`],
      b1: ['S’allonger sur le grand engrenage et regarder les verrières', `
N Vous vous couchez sur le métal, entre deux dents. Il garde encore la tiédeur de la journée. Au bout d’un moment, un froissement d’étoffe : elle s’est allongée aussi, à distance réglementaire.
H Je n’ai jamais vu ce plafond.
P Tu travailles dessous depuis des années.
H@surprised Je savais qu’il existait. J’avais vu les plans.
N Un losange de lune traverse la voûte. Vous le regardez passer, à sa vitesse, sans que personne n’ait eu besoin de le remonter.`],
      mid: `
N Les verres sont pleins. Aucun de vous ne sait quelle heure il est, ce qui était le but.
H Je dois te dire une chose sur la personne du train. Elle m’a écrit, une fois. Deux lignes. « Tu es arrivée exactement à l’heure. J’aurais voulu que tu arrives trop tôt. »
H@sad J’ai mis des années à comprendre que ce n’était pas un reproche technique.
P C’est pour cela, les sept secondes ?
H C’est pour cela. J’ai cru qu’elle parlait de l’horloge. Elle parlait de l’envie.
N Elle défait sa montre. Pas avec le geste du soir à l’établi : lentement, comme on retire une bague trop ancienne. Elle la pose cadran contre table.
H@firm Je suis en avance, ce soir. J’étais ici à une heure. J’ai eu deux heures pour arranger mon visage, et je constate que je n’y ai pas pensé.`,
      q2: 'Elle ne vous a pas quitté des yeux. « Je voudrais t’inviter à danser. Un refus prendrait une seconde, et ne serait inscrit nulle part. »',
      a2: ['Accepter la danse', `
N Il n’y a pas beaucoup de place, sur un axe. Vous tournez donc très peu, l’une des mains à sa taille, l’autre dans la sienne, au centre exact d’une machine qui, pour une fois, vous regarde faire.
H@warm Nous sommes à contretemps.
P De combien ?
H J’ai cessé de compter.
N C’est un mensonge, et c’est aussi la chose la plus tendre qu’elle ait jamais dite. La lune passe un losange, puis un autre. La suite de l’heure ne figure dans aucun registre ; elle y a veillé.`],
      b2: ['Décliner, et rester pour la conversation', `
P Je préfère ne pas danser. Mais je n’ai aucune envie de partir.
N Une seconde. Elle l’avait dit.
H@quiet Reçu. Merci de ne pas avoir attendu la fin du disque.
P Ça va ?
H Je crois que oui. C’est curieux. J’avais prévu ce cas, j’avais préparé une phrase très digne, et elle ne me sert à rien. Restons donc.
N Vous parlez jusqu’à ce que le gramophone s’essouffle : de trains, de colle à bois, d’une tante qui remontait ses poules. Elle rit deux fois. Elle ne regarde pas son poignet.`],
      end: `
N Quelque part au-dessus de vous, une horloge que personne n’a pensé à débrayer sonne trois heures. La deuxième fois.
H Voilà. Le monde nous a rattrapés.
P On la rend, cette heure ?
H@amused Jamais de la vie. Je la porterai en pertes. « Usure normale. »
?1a@amused Jamais de la vie. Je la porterai en pertes : « Un gramophone, trop lent. À ne réparer sous aucun prétexte. »
?1b@amused Jamais de la vie. Je la porterai aux plans : « Plafond. Existe. Très supérieur au dessin. »
N Elle remet sa montre, la consulte, fronce les sourcils. Elle vous la montre.
H@surprised Elle est à l’heure. Elle s’est arrêtée sept secondes, et elle est repartie. Je n’y ai pas touché.
?sept-secondes.2b@surprised La tienne aussi ? Montre. …Oui. Toutes les deux. À la même seconde que tout le monde. Quelle vulgarité. Quel bonheur.`,
      pause: ['Lui laisser son heure entière', `
H Elle est assez grande pour une personne. J’en ai l’habitude.
P Une autre année, peut-être.
H Dans trois cent soixante-cinq jours. Je ne dirai pas « bientôt », ce serait inexact.`]
    },
    // ======================================================== ABYSSES BIOLUMINESCENTS
    // ------------------------------------------------------------------- NÉRÉA
    {
      id: 'oreille-gauche', hero: 'nerea', title: 'Du bon côté', subtitle: 'Pendant la campagne · bord de la Fosse',
      summary: 'Néréa vous a changé de place trois fois depuis hier. Ce n’est pas de la superstition.',
      map: 0, view: [0, 0, 2], music: 'dreamlike-lunar',
      open: `
H Non, l’autre côté. Voilà. Maintenant, chut.
N Elle a éteint les phares. Le hublot devient noir, puis vert, puis plein. Au fond de la fosse, le corail pulse, doucement, comme s’il cherchait un rythme.
H À toi. Dis-moi trois bruits.
P La pompe. L’eau contre la coque. Et… une goutte ?
H@amused La goutte, c’est ma tasse. Deux sur trois ! À mon tour. La pompe a un roulement qui boite. Thalassa marche au-dessus, elle est contrariée, elle pose les talons. Et il y a un banc de poissons plats, là, qui frotte la roche. Ça fait « frrsh ».
P Tu entends des poissons plats.
H@warm Je les entends mieux que les gens. Les gens parlent tous en même temps que leur visage.
N C’est la troisième fois qu’elle vous fait passer à sa droite. Au réfectoire. Dans le sas. Ici.`,
      q1: 'La remarque est sur le bout de votre langue. Elle vous voit l’avoir.',
      a1: ['Lui demander ce qu’a l’oreille gauche', `
P Tu me mets toujours à droite. L’autre n’entend pas ?
H@tense Wahou. Direct au fond, sans palier.
N Elle fait claquer ses doigts près de sa tempe gauche. Son œil ne bouge pas.
H Rien. Du coton. J’ai remonté trop vite, un jour. Vingt-sept ans, première plongée en solo, et j’avais entendu un truc si beau en bas que je voulais le raconter avant de l’oublier.
H@sad J’ai oublié. Et je l’ai payé une oreille.`],
      b1: ['Passer à sa gauche et ne rien dire', `
N Vous changez de côté. Vous bougez les lèvres, sans un son. Elle vous regarde, l’air de rien, et répond : « Oui, très bon, le café. »
P Ma tasse est vide. Je bougeais les lèvres.
N Un temps. Puis elle éclate de rire, et ce rire a l’air d’avoir attendu longtemps derrière une porte.
H@surprised Tu m’as piégée ! Personne ne m’a jamais piégée ! J’ai répondu « café » à un amiral qui me demandait si j’étais mariée !`],
      mid: `
N Le corail s’éteint d’un coup. Se rallume. Trois pulsations, une pause. Trois pulsations.
H Tu vois ? Ça, je te jure que c’est quelqu’un. Je l’ai dit au quartier général. On m’a demandé un audiogramme.
P Tu leur as dit, pour l’oreille ?
H@tense Non. Une plongeuse sonar à moitié sourde, tu imagines la blague. Thalassa le sait. Elle n’a rien dit. Elle a juste déplacé ma couchette contre la cloison de droite, un matin, « pour l’équilibre du bâtiment ».
N Au-dessus de vos têtes, les talons s’arrêtent, comme s’ils avaient entendu leur nom.
H Le sonar, ce n’est pas des oreilles. C’est de la patience. Tu cries, tu te tais, et tu crois ce qui revient. Moi j’ai un seul côté pour y croire, alors je me tais deux fois plus longtemps. Pour une bavarde, c’est du sport.`,
      q2: 'Trois pulsations. Une pause. La main de Néréa est posée sur la commande de l’émetteur, et n’appuie pas.',
      a2: ['L’encourager à répondre au corail', `
P Réponds-lui.
H Et si c’est un piège ? Demain, des choses avec des dents vont sortir de ce trou.
P Alors tu leur auras dit bonsoir.
N Elle envoie trois notes. Toutes petites. Le vert, dehors, retient son souffle. Puis il recommence, un peu plus vite, comme quelqu’un qui se redresse sur un lit.
H@surprised …Il a changé. Tu as vu ? Il a CHANGÉ.
N Elle s’est agrippée à votre manche. Elle ne le remarque que bien plus tard.`],
      b2: ['Lui proposer d’écouter à votre tour, à sa gauche', `
P Garde ta droite pour lui. Je prends l’autre côté. Je te dirai.
H@quiet Tu… ferais l’oreille ?
P Je ferai une très mauvaise oreille. Je confonds les tasses avec la mer.
N Vous vous installez dos contre dos, joue vers la vitre. Vous murmurez ce qui vient : un craquement, un souffle, un pas. Elle hoche la tête, le reste du monde bien rangé derrière elle.
H@warm C’est ridicule, comme c’est grand, quand il y a deux côtés.`],
      end: `
N La relève frappe au panneau. Elle rallume les phares, et la fosse redevient de la roche.
H Bon. On va se battre. Je crie « Onde ! », tu bouches tes oreilles, on gagne.
?1a Bon. On va se battre. Et si je ne te réponds pas, ne te vexe pas : tu étais du mauvais côté. Personne d’autre ne le sait. Garde-le au sec.
?1b Bon. On va se battre. Et si je te réponds « café », répète plus fort.
P Néréa. Pour ce que tu as entendu, en bas, la première fois.
H Oui ?
P C’était peut-être ça.
N Elle s’arrête, une botte dans l’échelle. Elle écoute. Il n’y a que la pompe et son roulement qui boite.
H@warm …Si c’est ça, je remonterai doucement. Promis.`,
      pause: ['Laisser le silence faire son travail', `
H@amused Tu as compris le jeu : le premier qui parle a perdu.
N Vous sortez sur la pointe des pieds. Derrière vous, elle murmure : « Troisième marche, un caillou sous la semelle. »`]
    },
    {
      id: 'dictionnaire-de-sirena', hero: 'nerea', title: 'Petit dictionnaire de la fosse', subtitle: 'J+4 · avec Siréna Nautilus',
      summary: 'Siréna appelait à l’aide dans une langue sans mots. Néréa entreprend de l’écrire, avec des fautes.',
      map: 0, view: [100, 0, 1.7], music: 'ambient-lunar', cast: { sirena: { boss: 'sirena_nautilus' } },
      open: `
N Le cahier est étanche. Sur la couverture, au gros feutre : « SIRÉNA → GENS ». La première page ne contient qu’une ligne, raturée six fois.
H On reprend. Tu fais le son, je propose, tu dis oui ou non.
N Siréna Nautilus est assise au bord du bassin, le bas de sa robe dans l’eau. Elle penche la tête. Elle chante deux notes, l’une posée sur l’autre.
H Faim ?
sirena Non… Plus loin que faim. C’est quand on a faim et que… la table est dressée pour d’autres.
P Envie ?
sirena@surprised Oui. Envie. C’est tout petit, chez vous.
H@amused Page un : ENVIE ! On avance ! Plus que toutes les autres.
N Elle parle bas et traduit chaque phrase avant de la lâcher : on voit ses lèvres essayer le mot à vide. Onze ans qu’elle n’avait plus eu besoin d’en finir un.`,
      q1: 'Le cahier circule. C’est votre tour de demander un mot.',
      a1: ['Demander comment on dit « au secours »', `
P Comment dit-on « au secours » ?
N Trois pulsations. Une pause. Trois pulsations. Néréa a cessé d’écrire.
sirena Vous l’avez entendu. Longtemps. Je croyais que je l’avais mal prononcé.
H@sad Non. Tu prononçais très bien. C’est nous qui avions l’accent.
sirena La brume, les raies, le… mal que j’ai fait. C’était le même mot, plus fort. Quand personne ne vient, on ne change pas de mot. On crie.`],
      b1: ['Demander comment on dit « bonjour »', `
P Et « bonjour » ?
N Siréna ouvre la bouche. La referme. Ses doigts fouillent l’eau.
sirena@sad Il n’y en a pas. En bas, on ne se rencontrait pas. On… se savait là. Puis on ne se savait plus.
H Alors on l’invente. Vas-y. Fais-moi un bonjour.
N Cela donne une note courte et ronde, un peu bête, qui rebondit dans le bassin. Néréa la refait, trop grave. Elles se disent bonjour onze fois de suite.`],
      mid: `
sirena Pourquoi changez-vous toujours de côté ?
N Néréa rougit jusqu’à la racine des cheveux. Elle tapote sa tempe gauche.
H Panne. J’entends d’un seul bord. Je n’en parle pas, normalement.
sirena Moi non plus, je n’entends pas tout. Quand la grande est venue sous moi, Charybde… J’ai cessé d’entendre les petites choses. Les crevettes. Mon propre nom. Il ne restait que sa faim, partout.
H@tense C’était elle qui te poussait.
sirena On ne m’a pas poussée. On a pris toute la place. J’ai suivi le bord.
N Elle prend le cahier avec des précautions immenses, comme un animal vivant. Elle y pose la pointe du feutre et l’encre fait un pâté.
sirena@amused C’est du silence, ceci. Je suis très forte en silence. Je vous en écris une page ?`,
      q2: 'Il reste à choisir le premier mot qui sera chanté là-haut, à la radio de Haven, par une voix qui n’a jamais parlé à personne.',
      a2: ['Suggérer « me voici »', `
P Pas une excuse. Pas une demande. Juste : « me voici ».
N Siréna l’essaie. C’est une phrase très simple, trois notes ascendantes. À la dernière, sa voix se dérobe.
sirena Celle-là me fait peur. On peut répondre non, à « me voici ».
H On peut. Moi j’ai pas répondu pendant des semaines. Et regarde, je suis devant toi avec un cahier.
N Le soir même, la radio passera entre deux avis de marée une chose que personne ne comprendra. On téléphonera beaucoup pour demander si elle repasse.`],
      b2: ['Suggérer que Néréa chante avec elle', `
H@surprised MOI ? Je chante comme un treuil !
sirena Oui. J’ai entendu. C’est… très courageux.
N Elles répètent. Siréna glisse dessous, tient la note, attend. Néréa s’y pose de travers. Entre les deux, à force, il se forme une troisième voix qui n’est à personne.
H Tu l’entends ? Celle du milieu ?
sirena@warm De quel côté ?
N Néréa porte la main à son oreille gauche, celle qui ne sert à rien. Elle ne répond pas tout de suite.`],
      end: `
N À minuit, le dictionnaire compte vingt-trois mots, dont quatre jurons que vous n’avez pas fournis.
H Demain, on attaque les verbes. Il paraît qu’il y en a un seul et qu’il veut dire « remuer ».
sirena Et vous ? Avez-vous… appris quelque chose de moi ?
?1a Page deux. « Au secours : voir AMIS. » J’ai fait un renvoi. Dans un vrai dictionnaire, on a le droit.
?1b Et toi, tu diras bonjour aux gens, d’accord ? Le rond, un peu bête. Il est à nous, celui-là.
N Siréna souffle sur l’encre pour la sécher. Elle recopie, tout au bas de la page, un signe que personne n’a dicté.
sirena@warm Celui-ci, c’est votre nom. Avec la panne dedans. Il est plus joli comme cela.
?oreille-gauche.2a@warm Celui-ci, c’est trois petites notes. Vous me les aviez envoyées, un soir, avant la bataille. Je les avais gardées. Je croyais que c’était un rêve.`,
      pause: ['Refermer le cahier pour cette nuit', `
sirena Oui. Mes mots sont… mouillés.
H@amused Pause syndicale ! On reprend à la lettre B. On n’a pas de lettre B.
N Siréna glisse dans le bassin. L’eau dit quelque chose. Vous ne savez pas encore quoi.`]
    },
    {
      id: 'trois-heures-de-palier', hero: 'nerea', title: 'Trois heures de palier', subtitle: 'J+15 · chambre de décompression',
      summary: 'On ne remonte pas d’un trait. Vous êtes deux dans une boîte de deux mètres, avec trois heures et une banquette.',
      map: 1, view: [0, 0, 2.2], music: 'intimate-gothic',
      open: `
N Le panneau se visse. Un voyant s’allume : 02 h 58. La chambre de décompression contient une banquette, un seau et une gravure représentant une montagne, dont personne ne sait qui l’a accrochée.
H Bon. Règlement du palier : interdit de courir, interdit de fumer, interdit de se plaindre du goût de l’air.
P Il a un goût ?
H@amused Pile de neuf volts et chaussette. Tu t’y feras vers la deuxième heure.
N Elle s’assoit à votre gauche. Réfléchit. Se relève, vous enjambe, et s’assoit de l’autre.
H Pardon. Trois heures, je ne vais pas les passer à dire « café ».
P Tu fais ça souvent ?
H Seule, d’habitude. Je chante, je dors, je me dispute avec la montagne. À deux, je n’ai jamais essayé. On m’a dit que c’était un très bon moyen de se fâcher.`,
      q1: '02 h 51. Elle sort de sa poche un paquet de cartes auquel il manque visiblement quelque chose.',
      a1: ['Jouer aux cartes selon ses règles', `
N Il manque les piques. Elle a donc remplacé les piques par des promesses : qui devrait poser un pique promet quelque chose à la place.
P Je n’ai pas de carreau.
H Alors promesse !
P Je… promets de goûter ta cuisine.
H@amused Je n’en ai pas ! J’en ai une à inventer, maintenant ! Tu triches, c’est moi qui suis punie !
N En vingt minutes vous vous devez un gâteau, une leçon de nage, deux excuses et le nom de votre premier chagrin.`],
      b1: ['Lui demander pourquoi elle remonte lentement, à présent', `
P Avant, tu remontais trop vite.
H Avant, j’avais quelque chose à dire et personne qui attendait. Ça donne envie de sprinter.
P Et maintenant ?
N Elle gratte la peinture de la banquette. Il y a dessous une autre peinture, et une autre encore.
H@quiet Maintenant, je crois que ce que j’ai à dire peut tenir trois heures. J’avais peur que ça s’évapore, avant. Les trucs beaux. Je pensais qu’il fallait les livrer chauds.`],
      mid: `
N 01 h 34. La pression baisse d’un cran. Vos oreilles claquent ; la sienne aussi, la bonne. Elle grimace et rit en même temps.
H À ce palier-ci, je suis toujours triste. C’est mécanique, il paraît. L’azote. Ça passe à quarante mètres.
P Tu veux qu’on parle d’autre chose ?
H@sad Non, laisse-la. Elle est polie, elle ne reste pas. Tu sais ce qui est bizarre, là-haut ? C’est le bruit de tout le monde. En bas, un son, c’est quelqu’un. En haut, c’est du temps qu’il fait.
H Je me demande comment on fait pour garder une personne nette, dans tout ça.
N La montagne de la gravure penche. Elle la redresse du bout de la botte, puis laisse sa jambe contre la vôtre, un peu trop longtemps pour que ce soit la faute de la place.
H@tense …Bon. Je lève la paume, comme en plongée. Ça veut dire : je m’arrête là, et j’attends que tu me dises si on monte, si on descend, ou si on reste.`,
      q2: '01 h 12. La paume est levée. En langage de plongée, les trois réponses se valent.',
      a2: ['Poser votre paume contre la sienne', `
N Paume contre paume. Le signe n’existe pas dans le manuel.
H@surprised Ça, ça veut dire quoi ?
P Même profondeur.
N Elle rit tout bas, du rire qu’elle garde pour les choses qui marchent. Puis elle pose sa tête au creux de votre épaule, l’oreille morte vers le monde, l’autre contre vous.
H@warm J’entends ton cœur. Il est net. Il fait « tu-doum, café ».
N Il reste une heure et dix minutes. Le voyant compte à l’envers ; pour ce qui est du reste, le hublot est embué.`],
      b2: ['Faire le signe « on reste à ce palier »', `
N Main à plat, qui oscille doucement : on reste. Elle connaît le geste, elle le rend.
H Reçu. Palier d’amis.
P C’est un bon palier.
H@amused C’est celui où il y a le plus de poissons.
N Elle laisse retomber sa main. Elle expire, longuement, par le nez, et l’on dirait qu’un petit manomètre redescend.
H@quiet J’avais préparé une blague au cas où. Elle est nulle. Je te la raconte quand même ?
N Elle est effectivement très nulle. Elle dure onze minutes. Vous en pleurez de rire, elle aussi, bien avant la chute.`],
      end: `
N 00 h 00. Le panneau siffle. L’air du dehors entre d’un coup, énorme, avec du gasoil, du sel et une radio.
H Le premier truc qu’on entend. Vite. Avant que ça devienne le temps qu’il fait.
P Une mouette.
H Moi, toi. Tu as dit « une mouette ».
?1a Moi, toi. Tu me dois un gâteau. Non, je TE dois un gâteau. Je déteste ces règles.
?1b Moi, toi. Tu vois. Trois heures, et ça ne s’est pas évaporé.
N Dehors, un marin crie quelque chose à sa gauche. Elle répond « café ! », avec un grand sourire, et continue de marcher à votre droite.
?dictionnaire-de-sirena.1b Au bout du quai, elle s’arrête devant l’eau et lance une note courte, ronde, un peu bête. Très loin, très bas, la même lui revient.`,
      pause: ['Proposer de finir le palier en silence', `
H@amused Silence ? Moi ? Pari tenu.
N Elle tient quatorze minutes. C’est un record homologué par la montagne.`]
    },

    // ---------------------------------------------------------------- THALASSA
    {
      id: 'point-quatorze', hero: 'thalassa', title: 'Le point quatorze', subtitle: 'Pendant la campagne · poste de commande',
      summary: 'La liste de plongée compte vingt points. Thalassa en saute un, chaque fois, sans lever les yeux.',
      map: 1, view: [100, 0, 1.9], music: 'quiet-industrial',
      open: `
H Joints de panneau ?
P Vérifiés.
H Ballast deux ?
P Vérifié.
H Commandement dehors, thé dedans. Point sept, c’est une plaisanterie. Vous avez le droit de sourire, cela compte aussi comme une vérification.
N La lampe rouge du poste dessine deux silhouettes. Thalassa Vance coche au crayon, d’un trait court, sans jamais ralentir. Douze. Treize. Quinze.
P Vous avez sauté le quatorze.
H Lumières de coursive ?
P Commandante.
N Le crayon s’arrête. C’est un très petit bruit, un crayon qui s’arrête, et pourtant on l’entend par-dessus les pompes.`,
      q1: 'Elle tient la feuille de façon que vous ne puissiez pas la lire. Elle la tient aussi de façon que vous puissiez la prendre.',
      a1: ['Lire le point quatorze à voix haute', `
N Vous prenez la feuille. L’encre a pâli à force d’être évitée.
P « Quatorze. État de la commandante. »
H@tense Une fantaisie de mon prédécesseur. Il jugeait utile de demander à quelqu’un, avant chaque plongée, comment j’allais.
P Et ?
H Et il a pris sa retraite. Personne d’autre n’a le grade pour poser la question. J’ai donc considéré le point comme sans objet. Trois cent huit plongées.`],
      b1: ['Lui dire qu’on peut le garder pour la fin', `
P On y reviendra. Quinze : coursive, vérifiée.
N Elle vous regarde par-dessus la feuille, le temps de réviser un jugement.
H Vous ne forcez pas les écoutilles. C’est rare, chez les gens qui remarquent qu’elles sont fermées.
P Seize ?
H@amused Seize, extincteurs. Ne me ménagez pas trop non plus, Commandant. J’ai horreur qu’on soit délicat avec moi, je m’en aperçois toujours deux jours après, et je dois être reconnaissante.`],
      mid: `
N Une plainte longue parcourt la coque. Néréa, quelque part en dessous, crie que ce n’est rien, que c’est « juste la mer qui s’étire ».
H Vous savez pourquoi je fais des listes ? On croit que j’aime l’ordre. J’ai une peur bleue. La liste, c’est la rampe de l’escalier.
H Il y a quatre ans, j’avais une équipe de six dans un bathyscaphe moins bon que celui-ci. Un joint a lâché à onze cents mètres. J’ai lu la procédure à voix haute, du premier au dernier point, pendant qu’ils travaillaient. Ils m’ont dit après que c’était ma voix qui les avait tenus.
P Tout le monde est remonté ?
H Tous les six. Ils m’envoient des cartes.
H@sad Ce que je n’ai dit à aucun d’eux, c’est que je lisais parce que j’étais incapable de faire quoi que ce soit d’autre. J’avais les mains ouvertes comme deux poissons. Depuis, quand on me félicite pour mon calme, je vérifie un joint.`,
      q2: 'Elle vous tend le crayon. C’est peut-être pour que vous signiez. C’est peut-être pour autre chose.',
      a2: ['Poser la question du point quatorze', `
P Quatorze. Commandante, état ?
N Elle ouvre la bouche pour répondre « vérifié ». Rien ne sort. Elle consulte la feuille, comme si la réponse y figurait.
H …Fatiguée. Inquiète pour la petite. Contente de ne pas être seule à compter ce soir. Une tasse de thé en retard.
P Je note tout ?
H@warm Notez le thé.
N Vous cochez. C’est la première croix de la case. Elle tranche, à côté des trois cent huit vides, comme une fenêtre allumée.`],
      b2: ['Répondre d’abord pour vous-même', `
P Quatorze. État du commandement de Haven : j’ai peur depuis la vague un, et j’ai mangé un biscuit pour tout dîner.
N Quelque chose se relâche dans les épaules de Thalassa. Une bretelle invisible.
H C’est une réponse réglementaire ?
P C’est une réponse exacte.
H@amused Alors je la contresigne. « Idem. » Biscuit compris.
N Elle ouvre un tiroir marqué PIÈCES DE RECHANGE. Il contient deux gamelles, encore tièdes. Elle avait prévu.`],
      end: `
H Vingt. Moral de l’équipage ?
P Vérifié.
H La procédure est close. Les vagues commencent à l’heure pleine. Vous tenez le pont, je tiens la coque.
?1a La procédure est close. Je vais faire retirer la mention « grade requis », au quatorze. N’importe qui pourra demander.
?1b La procédure est close. Et merci de ne pas avoir forcé. J’aurais ouvert de toute façon, vous savez. Vers le dix-neuf.
N Elle punaise la feuille au tableau. D’ordinaire, elle la détruit.
?2a Elle punaise la feuille au tableau, croix du quatorze bien en vue. Deux mécaniciens qui passent font semblant de ne pas regarder, et sourient dans le couloir.`,
      pause: ['Rendre la liste et aller voir la coursive', `
H Bien. La mer nous attend, elle n’a jamais été connue pour s’impatienter.
N Elle reprend au quinze, seule, à voix haute. On l’entend depuis l’échelle. C’est vrai que cela tient debout.`]
    },
    {
      id: 'table-de-charybde', hero: 'thalassa', title: 'Dîner sous neuf cents mètres', subtitle: 'J+9 · Dôme Bathyal, avec Charybde',
      summary: 'Charybde a consenti à parler. Elle a posé une condition : que ce soit à table, et qu’on lui explique les fenêtres.',
      map: 1, view: [0, 100, 1.8], music: 'abyssal-diplomacy', cast: { charybde: { boss: 'charybde' } },
      open: `
N Thalassa a fait dresser la nappe contre la grande vitre du dôme. Il a fallu trois personnes pour choisir les assiettes. Aucun manuel de bord n’indique ce que mange une impératrice.
H Couverts : vérifiés. Sel : vérifié. Harpons : retirés de la pièce. Je l’ai fait devant elle, qu’elle le sache.
charybde Je l’ai vu, Commandante. Je vous en remercie. J’ai laissé ma marée au vestiaire.
N Elle est assise très droite, et l’eau, derrière la vitre, se tient droite aussi. Lorsqu’elle prend son verre, on sent bouger une masse qui n’est pas dans la salle.
charybde Avant toute chose. Pourquoi avez-vous percé des trous dans votre maison, si c’est pour y mettre du verre ?
H@surprised Des fenêtres ? Pour… voir dehors.
charybde Dehors, c’était moi. Vous m’éclairiez la nuit avec des lampes. Onze lampes. Je croyais que c’était une insulte.`,
      q1: 'Le plan de table vous met au milieu. C’est une position stratégique, ou une erreur grave.',
      a1: ['Expliquer que les gens ont peur du noir', `
P On n’éclairait pas pour vous provoquer. On éclairait parce qu’on avait peur.
charybde De quoi ?
P De ce qu’on ne voyait pas.
N L’impératrice pose sa fourchette. Elle regarde l’eau, longuement, là où la lumière du dôme s’arrête.
charybde@sad C’est curieux. C’était précisément pour ne pas vous effrayer que je restais dans le noir.`],
      b1: ['Demander ce que faisait la lumière, en bas', `
P Elles vous faisaient mal, ces lampes ?
charybde On ne m’avait jamais posé la question. Oui. Imaginez que quelqu’un, au-dessus de votre lit, ouvre une porte. Toutes les nuits. Et la referme sans entrer.
H@tense Nous avions des relevés. « Agitation nocturne de la fosse. » J’ai signé la demande d’éclairage supplémentaire.
charybde J’en ai compté onze. Je les ai prises pour des yeux.`],
      mid: `
N Le poisson est servi. Personne ne l’a commandé. Charybde l’examine, puis Thalassa, puis le poisson.
charybde Je le connaissais.
N Un silence d’une horreur parfaite.
charybde@amused C’est de l’humour. La petite Siréna m’a dit que cela détendait.
H Vous avez… Point de procédure, Majesté : prévenez, la prochaine fois. J’ai failli déclencher l’évacuation.
N Pourtant elle rit, Thalassa, avec un léger hoquet, une main devant la bouche, l’air de quelqu’un dont un joint vient de lâcher et qui découvre que c’était agréable.
charybde J’ai serré votre dôme de toutes mes forces. Il n’a pas cédé. Pourquoi ?
H Parce que je connais chaque boulon. J’ai passé quatre heures à les nommer, dans l’ordre, pendant que vous serriez.
charybde@surprised Vous parliez aux boulons ? Je vous entendais. Je croyais que c’était une prière.
H@quiet C’en était peut-être une. Je n’ai jamais bien su faire la différence.`,
      q2: 'Le traité tient sur une serviette. Il lui manque une clause, la seule importante, et toutes deux vous regardent.',
      a2: ['Proposer qu’une lampe sur onze reste allumée', `
P Dix éteintes. Une allumée. Toujours la même. Comme ça, vous saurez que c’est nous, et nous saurons où regarder.
charybde Une veilleuse.
H Pour qui, la veilleuse ? Pour elle, ou pour nous ?
P Oui.
N Thalassa écrit « lampe n° 4, tribord », souligne deux fois. Charybde trempe son doigt dans le sel et signe. Le papier gondole. Dehors, dix lumières meurent l’une après l’autre, et la nuit qui revient n’a, étrangement, rien d’hostile.`],
      b2: ['Proposer que Charybde frappe avant d’approcher', `
P Frappez. Avant de venir. Deux coups sur la coque.
charybde Deux coups de moi feraient trois brèches.
H Alors un doigt. Du bout de l’ongle.
N Elles essaient. L’impératrice se lève et pose un ongle contre la vitre, avec une délicatesse à fendre le cœur. Toc. Les verres tremblent à peine. Quelque part, une alarme se demande si elle doit.
H@warm Entrez, Majesté.
N Charybde reste debout un moment, le doigt en l’air. Personne, en quarante-trois ans, ne lui avait dit ce mot.`],
      end: `
N Le dessert est une gelée. Elle tremble toute seule. Charybde lui adresse un signe de connivence.
charybde Vous reviendrez ? Je n’ai pas de table. J’ai une très belle épave.
H Nous reviendrons. J’amènerai les chaises.
?1a Nous reviendrons. Sans projecteurs. On s’habituera au noir, si vous nous dites où poser les pieds.
?1b Nous reviendrons. Et je ferai annuler ma signature, sur l’éclairage. J’aurais dû aller demander qui dormait là.
charybde@warm Qu’est-ce que cela signifie, « vérifié » ? Vous le dites tout le temps.
N Thalassa plie la serviette en quatre. Elle cherche, elle est honnête.
H Cela veut dire que quelqu’un est passé, et qu’il a regardé si tout allait bien.
?point-quatorze.2a Cela veut dire que quelqu’un a demandé, et qu’on lui a répondu autre chose que « vérifié ». C’est assez récent, comme définition.
charybde@quiet Alors oui. Ce soir : vérifié.`,
      pause: ['Suspendre les pourparlers au fromage', `
H Suspension accordée. Il y a des négociations qui se gagnent en digérant.
charybde Je ne bougerai pas. C’est ma spécialité.
N Derrière la vitre, une nuit entière attend la suite avec une patience d’océan.`]
    },
    {
      id: 'cale-seche', hero: 'thalassa', title: 'Le bruit qui manque', subtitle: 'J+26 · bathyscaphe en cale sèche',
      summary: 'Le bâtiment est à terre pour six semaines. Sa commandante aussi, et elle ne dort plus.',
      map: 0, view: [100, 100, 2.1], music: 'quiet-lunar',
      open: `
N Trois heures du matin, hangar douze. Le bathyscaphe repose sur ses cales comme une baleine au dentiste. Il y a de la lumière au hublot arrière.
H Vous n’êtes pas en infraction. Je le suis. Entrez, attention à la troisième marche, elle n’a pas été vérifiée.
P Tu dors ici ?
H@tense Je suis allongée ici. Dormir, je n’y arrive plus. J’ai une chambre très convenable. Elle a un papier peint avec des oiseaux.
N Thalassa Vance porte un pull informe et des chaussettes dépareillées. Hors du service, elle a l’air d’avoir été dessinée avec un crayon plus doux.
H Dix-huit ans que je m’endors avec une pompe, un ballast et la mer qui appuie. Là-haut, il n’y a rien. On entend les oiseaux ne pas bouger.
P Et ici ?
H Ici non plus. Les machines sont coupées. Mais au moins, je sais ce qui me manque.`,
      q1: 'La couchette grince quand elle se rassoit. Elle tend l’oreille, pleine d’espoir, et le grincement n’a pas de suite.',
      a1: ['Imiter le bruit de la pompe', `
P Pouf… tchic. Pouf… tchic.
N Elle vous fixe avec l’expression d’un officier témoin d’une mutinerie extrêmement stupide.
H Le « tchic » est trop tôt.
P Pouf. …Tchic ?
H@amused Il y a un roulement qui boite. Demandez à Néréa. Pouf, tchic-ic.
N Vous faites la pompe. Au bout d’une minute, d’une toute petite voix de gorge, sans vous regarder, la commandante fait le ballast.`],
      b1: ['Lui demander ce qu’il y avait sous les bruits', `
P Qu’est-ce qu’ils te disaient, ces bruits ?
H Que ça tenait. Chaque bruit, c’était quelqu’un ou quelque chose en train de faire son travail pendant que je fermais les yeux.
H@sad À terre, tout tient tout seul. Les murs n’ont pas besoin de moi. C’est très reposant pour tout le monde. J’ai passé six nuits à surveiller un plafond qui n’avait pas l’intention de tomber.`],
      mid: `
N Elle vous fait une place contre la cloison. Le métal est froid. Par le hublot, on ne voit que le hangar, un seau, un balai.
H J’ai rédigé une liste, pour la vie à terre. Tenez. Ne riez pas.
P « Un : acheter du pain. Deux : dire bonjour à la boulangère. Trois : ne pas inspecter le four. »
H Je l’ai inspecté. Il était très bien.
P « Neuf : inviter le Commandement de Haven à… » C’est barré.
H@tense C’est une erreur de copie.
P Le dix aussi. « Inviter le Commandement… » Et le onze.
N Elle récupère la feuille. Elle la lisse sur son genou, longuement, jusqu’à ce qu’il n’y ait plus un pli dedans.
H@firm Bien. Annonce. Je vais dire une chose, vous direz « reçu », ou autre chose. Je préférerais que tu restes. Cette nuit. Près de moi. Le bruit n’est pas la raison, c’était le prétexte. Je ne ferai rien sans ton reçu.`,
      q2: 'Elle se tient au garde-à-vous, en chaussettes. Une jaune, une rayée.',
      a2: ['« Reçu »', `
P Reçu.
H@surprised …Sans question complémentaire ?
P Une seule. État de la commandante ?
N Elle rit, et ce rire la désarme complètement ; le garde-à-vous fond par les épaules, puis par les genoux. Elle s’allonge contre vous dans une couchette prévue pour un marin et demi.
H@warm Une oreille contre quelqu’un qui respire. Voilà. C’était ce bruit-là qui manquait à la liste.
N La lampe s’éteint. Le hangar garde ses secrets, un seau, un balai.`],
      b2: ['Répondre que vous resterez, sur l’autre couchette', `
P Pas comme ça. Mais je reste. Il y a une deuxième couchette.
N Elle hoche la tête, une fois, comme on enregistre un relevé.
H Reçu. C’est une réponse complète. Merci de l’avoir détaillée.
P Ça va aller ?
H@quiet J’ai affronté pire que d’être entendue. …Couverture dans le coffre. Celle du dessous, elle gratte moins.
N Vous vous allongez, tête-bêche, à deux mètres. Vous respirez un peu plus fort que nécessaire, exprès. Au bout d’un quart d’heure, la commandante dort, la bouche ouverte, en pleine infraction.`],
      end: `
N Au matin, un pigeon marche sur la coque. Tac, tac, tac. Thalassa ouvre un œil, terriblement attentive, puis le referme.
H Pigeon. Un seul. Il tient.
P Tu as dormi ?
H Cinq heures. Je le consigne.
?1a Cinq heures. Et tu as fait la pompe en dormant. Le « tchic » est toujours trop tôt.
?1b Cinq heures. Le plafond a tenu. Je n’y suis pour rien, et je crois que je vais m’en remettre.
N Elle sort la liste, un crayon. Au neuf, au dix et au onze, elle écrit le même mot dans la marge : « Vérifié. »
?table-de-charybde.2b Trois coups légers sonnent contre la coque. Ce n’est pas l’impératrice, seulement un mécanicien. Mais Thalassa répond « entrez » avec un sourire que lui, le pauvre, ne méritait pas.
H@amused Point douze : petit déjeuner. Avec la boulangère. Et tu m’empêches d’approcher du four.`,
      pause: ['L’accompagner jusqu’à la porte du hangar', `
H Vous avez raison. À trois heures du matin, on ne devrait prendre que des décisions de plomberie.
N Elle referme le panneau derrière vous, doucement. Le verrou fait un bruit. Vous espérez qu’il lui suffira.`]
    },
    // ============================================================== JARDIN DE CENDRE
    // ------------------------------------------------------------------- SYLVA
    {
      id: 'arche-qui-penche', hero: 'sylva', title: 'Onze degrés vers la gauche', subtitle: 'Pendant la campagne · Grande Serre',
      summary: 'Une arche menace de tomber sur votre route. Sylva refuse qu’on la redresse, et refuse de dire pourquoi.',
      map: 0, view: [0, 0, 1.9], music: 'quiet-industrial',
      open: `
H Reculez. Non, pas là, là c’est pire. LÀ. Bien. Ne respirez pas trop fort.
N L’arche de fer forgé traverse l’allée centrale, haute comme trois hommes, couverte de lianes. Elle penche. On ne remarque qu’elle.
P Elle va tomber ?
H Elle penche de onze degrés vers la gauche depuis quatorze ans. Si elle devait tomber, elle aurait eu la politesse de le faire avant que je sois en retard.
N Sylva Rosier a un crayon derrière chaque oreille et un troisième dans les cheveux, qu’elle cherche. Le génie de Haven attend, treuil en main. Les convois passeraient mieux dessous si elle était droite.
P Mes sapeurs peuvent la redresser en dix minutes.
H@firm Personne n’y touche.`,
      q1: 'Le chef du génie regarde l’heure. Sylva regarde l’arche, comme on regarde un parent qui mange salement.',
      a1: ['Renvoyer le génie et demander l’histoire', `
P Laissez-nous. On passera par le côté.
N Le treuil s’éloigne. Sylva attend que le bruit ait disparu.
H Merci. Vous venez de perdre onze minutes de logistique pour une bonne femme et un bout de ferraille.
P J’aimerais savoir laquelle des deux est tordue.
H@amused Oh. Vous mordez. Tant mieux, j’avais peur de devoir être aimable.`],
      b1: ['Lui demander un argument technique', `
P Donnez-moi une raison d’ingénieur, et je les renvoie.
H Facile. Elle travaille en torsion. La liane tire à droite, le fer pousse à gauche. Redressez-la, vous rompez l’équilibre, elle tombe, et vos sapeurs aussi.
P C’est vrai ?
H Entièrement. Je l’ai calculé une bonne centaine de fois.
P Pourquoi une centaine ?
N Elle retrouve le troisième crayon. Elle le remet exactement où il était.
H@tense Parce que j’espérais tomber sur un autre résultat.`],
      mid: `
N Elle pose sa main à plat contre le montant. Une liane s’enroule à son poignet, sans serrer. Elle la laisse faire.
H Première commande de ma vie. J’avais dix-sept ans, un oncle bien placé et une opinion sur tout. J’ai dessiné l’arche. J’ai oublié la plante.
P Oublié ?
H J’ai dessiné du fer, comme si la serre était une boîte à fer. On l’a posée un mardi. Le vendredi, le lierre l’avait mise de travers. Devant tout le conseil. On a ri. Il y a un monsieur qui a ri en applaudissant.
H@sad J’ai voulu la faire démonter. La jardinière en chef m’a répondu : « Votre arche va très bien. C’est votre dessin qui était faux. »
P Ophélia.
H Ophélia Lierre. Elle avait vingt-trois ans, et déjà ce sourire insupportable. Je ne lui ai pas adressé la parole pendant deux ans. Je suis devenue architecte botanique pour lui donner tort.`,
      q2: 'Un grondement approche au bout des allées. Il reste quelques minutes, et elle vous tend le crayon.',
      a2: ['Corriger le plan d’origine plutôt que l’arche', `
N Elle déroule un plan jauni. Vous tracez, d’un trait mal assuré, l’inclinaison réelle. Onze degrés.
H Votre ligne tremble.
P Elle est vivante.
H@surprised …C’est exactement ce qu’elle m’aurait dit, l’autre. En latin.
N Elle signe sous votre trait et inscrit la date du jour. L’arche est, pour la première fois, conforme.`],
      b2: ['Faire passer le convoi dessous, à la main', `
N Vous donnez l’ordre. On pousse les chariots un par un, tête baissée. Au passage, chaque soldat touche le fer du bout des doigts, comme on touche du bois.
H Qu’est-ce qu’ils font ?
P Ils la saluent, je crois.
H@warm C’est mon pire ouvrage.
P C’est le seul que tout le monde salue.
N Le dernier chariot passe à deux doigts du montant. Sylva compte les deux doigts à voix haute, comme une mère.`],
      end: `
N Les premières ronces se déplient dans l’allée. Elle dégaine un crayon, s’en rend compte, dégaine le reste.
H Allez. On défend ce taudis. Je vous préviens, si quelqu’un tire dans mes vitrages, je facture.
?1a Allez. On défend ce taudis. Onze minutes de logistique, je vous les rendrai en ronces.
?1b Allez. On défend ce taudis. Et si on vous demande, l’argument technique suffit.
P Et si l’arche tombe ?
H@amused Quatorze ans de plus, à onze degrés. Pariez contre elle, je vous en prie, j’ai besoin d’argent.`,
      pause: ['Accepter le mystère et contourner', `
H Voilà quelqu’un qui comprend la notion de périmètre.
N Elle dessine sur le sol une flèche de déviation. Elle est très belle. Elle penche.`]
    },
    {
      id: 'fleurs-de-verre', hero: 'sylva', title: 'Exposition de fleurs mortes', subtitle: 'J+3 · avec Dame Belladonna',
      summary: 'Les vitres de la serre ont volé en éclats. Belladonna refuse qu’on les balaie : elle fait une exposition.',
      map: 1, view: [100, 0, 1.8], music: 'gothic-waltz', cast: { belladonna: { boss: 'belladonna_glass' } },
      open: `
N Deux mille éclats de verre sont disposés sur des draps noirs, étiquetés, éclairés un par un. Au bout de la galerie, une femme en robe rouge recule de trois pas, revient, déplace un tesson d’un centimètre.
H@tense C’est mon plafond.
belladonna C’était votre plafond. À présent c’est la salle deux. Bonsoir, ma chère. Vous êtes venue en bottes. C’est un choix.
H Il pleut dans mes semis, je dois revitrer avant la nuit, et vous avez mis des ÉTIQUETTES.
P « Numéro 88. Rosace, morte jeune. »
belladonna Une de mes préférées. Voyez la ligne de fracture. On dirait qu’elle a hésité.
N Dame Belladonna parle d’un ton de vernissage. Elle a perdu la bataille voilà trois jours et en garde un bandage de soie, noué comme un accessoire.`,
      q1: 'Le balai est entre les deux femmes. Aucune n’y touche. Chacune sait où est la main de l’autre.',
      a1: ['Visiter l’exposition sérieusement', `
N Vous prenez le parcours par la gauche, mains dans le dos. Vous vous arrêtez devant chaque pièce. Belladonna vous suit à distance, sans respirer.
P Celui-ci est seul sur son drap.
belladonna Vous l’avez vu. Tout le monde le manque. C’est l’éclat par lequel je suis entrée. Je l’ai cassé moi-même, et j’ai eu honte aussitôt, si vous voulez tout savoir : il était parfaitement coupé.
H@surprised …C’est moi qui coupe les miens. À la main.
belladonna Je sais. Je l’ai lu sur la tranche.`],
      b1: ['Prendre le balai et le poser contre le mur', `
P Personne ne balaie. Et personne n’accroche rien tant que les semis prennent l’eau. Une bâche, d’abord. Tout le monde.
belladonna Tout le monde ?
P Vous avez deux mains.
N Il s’avère que Dame Belladonna sait nouer une bâche. Elle le fait avec une expression de martyre et des nœuds irréprochables. Sylva regarde ces nœuds beaucoup trop longtemps.
H Où avez-vous appris ça ?
belladonna@quiet J’ai grandi sous une toile, ma chère. Avant les robes.`],
      mid: `
N Il pleut maintenant sur la bâche et c’est presque confortable. Belladonna allume une cigarette, se souvient des plantes, l’éteint sur sa propre étiquette.
belladonna Vous me jugez. J’aime les fleurs mortes, cela ne se fait pas. Sachez que je ne les tue jamais. J’arrive après. J’ai toujours eu ce talent d’arriver après.
H Vous êtes arrivée avec une armée.
belladonna@sad On me l’avait prêtée. Je voulais fermer les portes, pour que plus personne ne meure ici. Un jardin clos, où rien ne fane. J’ai cru que cela me plairait. Savez-vous ce que c’est, une rose qui ne fane pas ? C’est du papier peint.
N Sylva ramasse un tesson. Le tourne dans la lumière. Vous voyez le moment précis où l’architecte prend le pas sur la propriétaire.
H@surprised Il est irisé.
belladonna La chaleur. C’est nouveau, cette teinte ; elle n’existait pas avant la bataille.
H On ne peut pas l’obtenir au four, celle-là. J’ai essayé six ans.`,
      q2: 'Les deux regards se rencontrent au-dessus du tesson. Il y a une idée dans l’air, elle a peur de vexer quelqu’un.',
      a2: ['Proposer de revitrer la serre avec les éclats', `
P Un vitrail. Avec tout ça.
belladonna Rapiécer ?
H Assembler. Du plomb entre les morceaux. On verrait chaque cassure.
belladonna@surprised Et la lumière passerait… dans les cicatrices.
N Elles se mettent à parler en même temps. En moins d’une heure, il y a des plans par terre, trois crayons de moins, et une dispute superbe sur le numéro 88, que l’une veut au centre et l’autre dans le coin où l’on ne s’y attend pas.`],
      b2: ['Proposer de garder un trou dans le toit', `
P Revitrez tout. Sauf un carreau.
H@tense Un trou ? Dans MON toit ? Pour quoi faire ?
P Pour que quelque chose entre. Une abeille. La pluie. Quelqu’un.
belladonna C’est la seule remarque de critique que j’aie entendue de la journée.
N Sylva fait les cent pas dessous, furieuse, la tête levée. Au dixième passage, une goutte lui tombe exactement sur le nez. Elle s’arrête. Elle éclate de rire.
H D’accord. Un carreau. Et un seau dessous, un beau.`],
      end: `
N Tard, Belladonna décroche ses étiquettes une à une, et les range dans une boîte à gants. Elle en garde une.
belladonna Je vous laisse les murs. J’accroche mal les choses vivantes.
H Vous nouez bien les bâches. J’embauche. C’est mal payé, il fait humide, la patronne hurle.
?1a Vous lisez la tranche d’un verre comme personne. J’embauche. C’est mal payé, et on ne met pas d’étiquettes.
?1b Quelqu’un qui a grandi sous une toile sait ce que c’est, un toit. J’embauche. Je ne le redirai pas.
belladonna@warm Permettez que je m’évanouisse ? Non ? Alors j’accepte.
N Sur l’étiquette qu’elle a gardée, on lit : « Numéro 2001. Architecte. Vivante. »
?arche-qui-penche.2a Sur l’étiquette qu’elle a gardée, on lit : « Arche, onze degrés, plan corrigé à la main. Chef-d’œuvre. » Sylva fait semblant d’avoir une poussière dans l’œil.`,
      pause: ['Les laisser se disputer entre spécialistes', `
belladonna Partez sans crainte. Nous ne nous battons pas, nous comparons.
H NE TOUCHEZ PAS AU 88 !
N La porte se referme sur un bruit de verre qu’on déplace, au centimètre.`]
    },
    {
      id: 'banc-pour-deux', hero: 'sylva', title: 'Cahier des charges d’un banc', subtitle: 'J+18 · jardin d’hiver, au clair de lune',
      summary: 'Sylva a dessiné quarante bancs publics. Celui-ci est privé, et le client ignore qu’il en est un.',
      map: 0, view: [100, 100, 2.1], music: 'warm-synth',
      open: `
N « Présence requise à vingt et une heures. Apporter son dos. S. R. » Le mot était plié dans une équerre.
H Asseyez-vous. Pas de question, je mesure.
N C’est une planche sur deux caisses. Autour, la serre a retrouvé un toit, et la lune descend par le nouveau vitrage en flaques de couleur. Sylva tourne autour de vous avec un mètre ruban. Elle prend la hauteur de vos genoux, l’angle de votre nuque, et des notes.
P C’est pour quoi ?
H Un banc.
P Il y a déjà des bancs.
H@tense Ils sont publics. Un banc public, ça se dessine pour des gens qu’on ne connaît pas. Quarante-trois centimètres de haut, dossier à cent cinq degrés, tout le monde est moyennement bien. J’en ai fait quarante. Je n’en ai jamais fait un pour quelqu’un.`,
      q1: 'Le ruban s’arrête. Elle a noté « largeur », et rien en face.',
      a1: ['Demander pour combien de personnes', `
P Il est prévu pour combien ?
H C’est la question technique.
P Je t’écoute.
N Le tutoiement a glissé tout seul. Elle fait tomber un crayon, le premier de sa carrière.
H@tense Un, c’est un fauteuil. Trois, c’est un arrêt de tram. Je pensais à un nombre intermédiaire.`],
      b1: ['Lui faire essayer la planche d’abord', `
P Et le dos de l’architecte, on l’a mesuré ?
H L’architecte ne s’assied pas.
P Jamais ?
H@surprised …J’ai fait quarante bancs. Je les ai tous testés avec un sac de terreau.
N Vous tapotez la planche. Elle s’assoit du bout des fesses, raide, prête à être rappelée sur un chantier. Au bout d’une minute, ses épaules descendent d’un étage.
H C’est… c’est à ça que ça sert ?`],
      mid: `
N Une fleur s’ouvre, quelque part, avec un tout petit bruit de papier. Sylva ne s’est pas relevée.
H J’ai une maladie professionnelle. Quand une chose me plaît, je la dessine, et une fois dessinée je n’ose plus m’en servir. J’ai une maison, tu sais. Avec une terrasse. Je dors dans la cabane de chantier.
P Pourquoi ?
H Dans la maison, il n’y a plus rien à corriger.
H@sad Je sais très bien m’occuper de ce qui penche. Ce qui tient tout seul, je ne sais pas quoi en faire. Alors les gens qui tiennent tout seuls…
N Elle fait un geste vague qui vous englobe des bottes au front, plus la lune.
H Tu as tenu dix vagues sans me demander une seule fois si tu faisais bien. C’est très agaçant. J’ai redessiné la serre deux fois pour ne plus y penser.`,
      q2: 'Elle tend le mètre ruban. À l’endroit de la largeur, son pouce hésite entre deux chiffres. « Un mètre dix, on se touche. Un mètre soixante, on discute. Les deux sont de bons bancs. »',
      a2: ['« Un mètre dix »', `
P Un mètre dix.
H@warm C’est serré.
P C’est toi, l’architecte.
H Alors je valide.
N Elle inscrit le chiffre, souligne, et range enfin tous ses crayons dans la même poche. Puis elle vérifie la cote en vraie grandeur. Vous confirmez : on se touche. La lune change de carreau. Ce qui suit relève du second œuvre, et le second œuvre se fait à huis clos.`],
      b2: ['« Un mètre soixante »', `
P Un soixante. J’aime bien discuter avec toi.
N Elle note. Sa main ne tremble pas : c’est une professionnelle, et une réponse claire est une réponse claire.
H Bien. Avec accoudoir au milieu, pour les tasses ?
P Avec accoudoir.
H@quiet Ça me va. Vraiment. Je préfère savoir avant de couler les fondations. …Les gens ne disent jamais les cotes.
N Vous dessinez l’accoudoir à deux. Il y a une longue controverse sur le diamètre des tasses, que vous perdez.`],
      end: `
N Elle signe le plan, puis le retourne. Au dos, il n’y a pas de client : la ligne est vide.
H Il faut un nom pour la commande.
P Mets le tien. Tu n’en as jamais eu un à toi.
H@surprised …Commanditaire : Rosier, S. Quel monstre. Elle va être infernale.
?1a@amused …Commanditaire : « un nombre intermédiaire ». Tu vois ? C’est contractuel.
?1b@amused …Commanditaire : Rosier, S. Testé sans terreau. C’est une première mondiale.
N Trois jours plus tard, le banc est posé sous le vieil arc de l’allée centrale. Il est d’aplomb. L’arche non. Ils vont très bien ensemble.
?fleurs-de-verre.2b Trois jours plus tard, le banc est posé juste sous le carreau manquant. Quand il pleut, il y a une place au sec et une place au seau. Elle appelle cela « le débat ».`,
      pause: ['Dire que votre dos demande un délai', `
H Un dos a le droit d’être en retard. Je garde les mesures, elles ne se périment pas.
N Elle laisse la planche sur ses caisses. Au crayon, dessus : « réservé, sans urgence ».`]
    },

    // ----------------------------------------------------------------- OPHÉLIA
    {
      id: 'infusion-du-soir', hero: 'ophelia', title: 'Ce qu’il y a dans la tasse', subtitle: 'Pendant la campagne · officine de la serre',
      summary: 'Ophélia sert à boire à tous ceux qui montent au front. Les trois quarts refusent. Elle connaît leurs raisons.',
      map: 1, view: [0, 0, 2.1], music: 'quiet-noir',
      open: `
N L’officine sent la terre chaude et le citron. Une étagère entière porte des étiquettes à tête de mort ; quelqu’un leur a dessiné des moustaches.
H Valeriana, passiflora, une cuillère de miel. Je le dis avant que vous demandiez. Asseyez-vous ou restez près de la porte, les deux conviennent.
P On me laisse le choix de la porte ?
H Tout le monde le prend. La réputation, voyez-vous. « Lierre l’empoisonneuse. » Votre artilleur a juré que mes tasses fument violet.
N Elle verse. Ça fume gris. Ses gestes ont une lenteur d’algue, et vous comprenez au bout d’un moment que ce n’est pas de la lenteur : elle laisse à chacun le temps de changer d’avis.
P Et elle vient d’où, la réputation ?
H@amused De mon troisième mari.`,
      q1: 'La tasse est devant vous. Elle en remplit une deuxième, exactement pareille, et ne la touche pas.',
      a1: ['Boire', `
N C’est amer, puis très doux. Rien ne se passe. Ophélia lève un sourcil, comme quelqu’un à qui l’on a rendu un objet prêté il y a longtemps.
H Vous n’avez même pas regardé si je buvais.
P Vous m’avez dit ce qu’il y avait dedans.
H@warm Oui. C’est tout ce que je fais, d’habitude, et d’habitude ce n’est pas assez.`],
      b1: ['Dire que vous préférez ne pas boire', `
P Non merci.
N Elle incline la tête. Pas une ombre de vexation. Elle reprend la tasse, la vide dans un pot de fougère, qui frissonne de plaisir.
H Très bien.
P C’est tout ?
H Qu’espériez-vous ? Que j’insiste ? On n’insiste pas avec un liquide. Celui qui insiste, avec un liquide, c’est toujours un empoisonneur. Retenez-le, c’est ma seule morale.`],
      mid: `
P Le troisième mari, donc.
H Il avait une toux, un notaire et une maîtresse. Il est mort de la toux. Cela n’a intéressé personne. On a retourné mon jardin pendant deux semaines. On y a trouvé de la digitale.
P Et ?
H Et tous les jardins en ont. La digitale soigne le cœur à une goutte et l’arrête à dix. J’ai répondu au juge que je n’avais jamais su compter jusqu’à dix en présence de mon mari, qu’il était trop bavard. C’était de l’humour. J’ai eu tort.
H@sad Acquittée. On n’imagine pas ce que c’est, un acquittement. Tout le monde vous raccompagne en souriant, et plus personne ne dîne chez vous.
N Une trompe de guerre sonne au loin. Ophélia lisse une feuille entre deux doigts pour la calmer, ou se calmer.
H Alors j’ai cultivé. Une plante ne se demande pas ce que vous avez fait du précédent.`,
      q2: 'Dans le couloir, une file de soldats attend sans oser entrer. On voit des bottes sous la porte.',
      a2: ['Ouvrir la porte et poser la carte des tisanes dehors', `
N Vous recopiez la liste au dos d’un ordre de mission : plante, dose, effet, goût. Vous l’accrochez dehors. Les bottes s’approchent. On épelle.
H Vous avez écrit « amer mais honnête ».
P Pour la valériane.
H@amused Je pensais que vous parliez de moi.
N Le premier à entrer est l’artilleur. Il demande celle qui fume violet. Elle lui répond qu’elle n’existe pas, voit sa déception, et ajoute trois pétales de mauve.`],
      b2: ['Lui proposer de servir dans la cour, à la vue de tous', `
H En public ?
P Une grande marmite. Tout le monde voit ce qui entre dedans.
N Elle réfléchit à la vitesse d’un arbre. Puis elle remonte ses manches et vous tend l’autre anse.
H Attention, c’est lourd, une bonne réputation.
N Dans la cour, elle nomme chaque plante à voix haute avant de la lâcher. Au quatrième nom latin, un soldat répète. Au sixième, ils sont vingt à scander « Passi-flora », et Ophélia Lierre, trente-sept ans, acquittée, tient sa louche comme un sceptre et ne sait plus où regarder.`],
      end: `
N L’alerte passe à l’orange. Elle éteint sous le chaudron, d’un souffle, à trente centimètres.
H Ma spécialité, ce soir, sera la spore dorée. Elle embrouille et ralentit. Les vôtres porteront un mouchoir. Je le dis avant.
?1a Ma spécialité, ce soir, sera la spore dorée. Pour vous, qui buvez sans regarder : mouchoir. Je ne peux pas avoir confiance pour deux.
?1b Ma spécialité, ce soir, sera la spore dorée. Vous pouvez refuser de la respirer, cela aussi je le respecterai.
P Et votre propre tasse ?
N Elle considère la deuxième, restée pleine. Elle la boit d’un trait, froide, en vous regardant par-dessus le bord.
H@amused Trop de miel.`,
      pause: ['Rester près de la porte', `
H La porte est une excellente place. On y sent les courants d’air, et l’on n’y doit rien à personne.
N Elle vous y apporte une chaise. Elle pose dessus un citron, avec la peau, fermé.`]
    },
    {
      id: 'lecon-de-taille', hero: 'ophelia', title: 'Leçon de taille', subtitle: 'J+8 · roseraie, avec la Reine Noctiflora',
      summary: 'La Reine vaincue ne sait faire qu’une chose : pousser. Ophélia lui met un sécateur dans la main.',
      map: 0, view: [0, 100, 1.8], music: 'regal-abyss', cast: { noctiflora: { boss: 'noctiflora' } },
      open: `
N La Reine Noctiflora occupe le milieu de la roseraie, et un peu du reste. Des tiges sortent de ses manches, gagnent le gravier, tâtent vos lacets.
noctiflora Pardon. C’est le printemps, chez moi. Cela fait longtemps que c’est le printemps.
H Majesté, votre rosier vient de manger mon arrosoir.
noctiflora@sad Il a cru que c’était l’automne, et qu’il fallait faire des réserves. Je ne sais pas les arrêter. Je n’ai jamais appris le mot.
N Ophélia sort de sa poche un petit sécateur, usé, à poignée de buis. Elle le pose sur un banc à mi-chemin entre elles deux, puis recule.
H Personne ne vous taillera, je le dis d’abord. C’est vous qui le tiendrez, ou bien nous prendrons le thé. La leçon existe dans les deux cas.
noctiflora@tense Couper. C’est ce que font les hivers.`,
      q1: 'Toutes les roses se sont tournées vers vous. C’est très joli et assez inquiétant.',
      a1: ['Montrer sur vous-même', `
N Vous prenez le sécateur et vous coupez une mèche de vos cheveux, sur la tempe. Elle tombe. Vous êtes toujours là. Trente fleurs se penchent pour la voir.
noctiflora@surprised Cela ne crie pas ?
P Non. Ça repousse.
noctiflora Vous… l’avez laissée partir, et il y en aura encore ?
H@amused Commandant, c’était atroce comme coupe. Mais pédagogiquement, je n’ai rien à redire.`],
      b1: ['Lui demander ce qu’elle a peur de perdre', `
P Si vous coupez une branche, vous perdez quoi ?
N La réponse met une saison entière à venir.
noctiflora Un visage. Chaque tige se souvient de quelqu’un. Celle-ci d’une enfant qui jouait à la marchande avec mes graines. Celle-là d’un homme qui avait froid. J’ai tout gardé. J’ai cru que régner, c’était garder tout.
H Et cela pèse ?
noctiflora@sad Je ne vois plus le ciel, madame Lierre. Il y a trop de gens dedans.`],
      mid: `
N Ophélia s’est accroupie. Elle écarte les feuilles d’un pied très ancien, montre du bout de l’ongle un bourgeon gros comme un grain de riz.
H Regardez-le bien. Il attend depuis deux ans. Il ne lui manque ni eau ni soleil. Il lui manque que la grosse branche, là, veuille bien cesser d’avoir besoin de tout.
noctiflora La grosse branche, c’est moi.
H C’est souvent quelqu’un. J’ai été la grosse branche de deux maris et d’une sœur.
P Et le troisième ?
H@amused Le troisième était du chiendent, ne mélangeons pas.
N La Reine rit, et la pelouse fleurit d’un coup sur dix mètres. Elle plaque ses mains sur sa bouche, horrifiée. Une marguerite lui sort entre les doigts.
noctiflora Vingt ans que je garde ce jardin contre un feu éteint. J’y ai mis de la peur, et de la joie aussi, que je ne savais pas finir.`,
      q2: 'Elle prend enfin le sécateur. Ses mains sont immenses. Elle regarde le premier rameau, puis vous.',
      a2: ['Proposer de garder les branches coupées en bouquet', `
P On ne jette rien. On fait un bouquet.
noctiflora Il fanera.
P Oui. Et on l’aura regardé.
N Clac. Le bruit est minuscule. Une tige tombe dans le tablier d’Ophélia ; c’est l’homme qui avait froid. La Reine dit son nom, tout haut, et le nom tient dans l’air le temps d’un merci.
H@warm Voilà. C’est ainsi que l’on taille. On remercie, on coupe au-dessus du bourgeon, et l’on ne se retourne pas trop vite.
N Au neuvième nom, un morceau de ciel apparaît.`],
      b2: ['Proposer de bouturer ailleurs, chez les gens', `
P Coupez-en un, et plantez-le chez quelqu’un.
noctiflora@surprised Je serais… dans plusieurs maisons ?
H En petit pot. Avec un trou dessous. C’est très important, le trou dessous.
N Clac. Ophélia pique la tige dans un godet et vous le tend. Il porte une feuille. La Reine le regarde partir vers votre poche, éperdue, telle une mère sur un quai de gare.
noctiflora Il faudra lui parler. Pas trop. Il croit tout ce qu’on lui dit.
N Dans la semaine, il y aura des godets sur la moitié des fenêtres du quartier. Aucun n’essaiera de prendre la mairie.`],
      end: `
N Le soir tombe sur une roseraie où l’on circule. Noctiflora s’est assise sur le banc : elle y tient, maintenant.
noctiflora On sent l’air. Je l’avais oublié. Il passe, et il ne reste pas. C’est… reposant, une chose qui ne reste pas.
H Demain, l’hiver. Vous verrez, c’est surtout beaucoup de thé.
?1a Demain, l’hiver. Et vous, Commandant, demain le coiffeur. Je ne plaisante pas.
?1b Demain, l’hiver. On y dort, et les visages qu’on aime attendent très bien sous la terre.
noctiflora Vous prendrez une tasse avec moi ? Je n’ai jamais été invitée. On m’a toujours… contournée.
N Ophélia s’immobilise. Elle répond trop lentement, même pour elle.
H@quiet Je vais vous dire ce qu’il y aura dedans. Et puis nous boirons toutes les deux.
?infusion-du-soir.2b@quiet Dans la cour, alors. À la grande marmite. Vous apprendrez la chanson, il y a un couplet en latin.`,
      pause: ['Remettre la leçon à une autre saison', `
noctiflora Oh oui. Une autre. J’en ai tellement.
H Ne lui dites pas cela, elle va en faire pousser une tout de suite.
N Un crocus perce le gravier, l’air coupable. Vous le contournez.`]
    },
    {
      id: 'fleur-d-une-nuit', hero: 'ophelia', title: 'Selenicereus', subtitle: 'J+24 · Serre Privée, au clair de lune',
      summary: 'Elle s’ouvre une nuit par an et meurt à l’aube. Ophélia l’a toujours regardée seule.',
      map: 1, view: [0, 100, 2.2], music: 'dreamlike-lunar',
      open: `
H Vous marchez sur la pointe des pieds. C’est inutile, elle n’a pas d’oreilles. C’est charmant, continuez.
N La Serre Privée est la plus petite de toutes, et la seule fermée à clef. Un bassin, un tapis râpé, une lampe voilée d’un foulard. Au centre, un cactus d’une laideur sans remède. À son flanc pend un bouton long comme une main.
P C’est elle ?
H Selenicereus grandiflorus. Onze mois et trente jours de laideur, une nuit de gloire. Elle a commencé il y a dix minutes. Ne clignez pas, elle bouge.
N Elle bouge en effet, à la vitesse où l’on change d’avis. Un sépale se décolle. Puis rien. Puis un autre.
H@quiet Je la regarde depuis quatorze ans. Vous êtes la première personne à qui je dis la date.`,
      q1: 'Il n’y a qu’un tapis. Elle a cependant préparé deux coussins, et feint d’être surprise de les voir.',
      a1: ['Demander pourquoi personne avant vous', `
P Pourquoi seule, si longtemps ?
H Parce que cela dure une nuit, et que les gens disent des choses. « Comme c’est triste. » « Quel dommage. » Il y a toujours quelqu’un pour apporter le matin avant l’heure.
P Je n’ai pas trouvé ça triste.
H Vous n’avez encore rien dit. C’est ce que j’ai relevé en premier, chez vous. Vous attendez que la chose ait fini.`],
      b1: ['Lui faire remarquer les deux coussins', `
P C’est quelqu’un d’autre qui a mis le deuxième coussin ?
H Le vent.
P Dans une serre fermée à clef.
H@amused Un vent très bien élevé. Il a même repassé la housse.
N Elle s’assoit, étend ses jambes avec un craquement de genou qu’elle ne commente pas, et vous présente le coussin du vent comme une place au premier rang.`],
      mid: `
N Une heure. Le bouton est devenu une étoile. L’odeur arrive d’un coup : vanille, peau, orage. Vous tournez la tête en même temps, et vous riez de vous surprendre.
H Cela sent si fort parce que c’est pressé. Elle n’a que cette nuit pour être trouvée. Les fleurs de jour sont beaucoup plus discrètes, elles ont le temps de faire des manières.
P Et toi ?
H Moi, j’ai trente-sept ans, trois alliances dans un pot de graines, et je fais des manières depuis dix jours.
N Elle a passé au « tu » comme on enlève un gant.
H@tense J’ai pris l’habitude d’énoncer ce qu’il y a dans la tasse. Voici donc. Il y a de l’envie. Une bonne dose. Un peu de peur, pour le goût. Aucune promesse : je n’en fais plus, elles ne supportent pas mon climat. Rien d’autre. Rien de caché.`,
      q2: 'Elle a posé sa main sur le tapis, entre vous, comme elle pose une tasse. Elle ne la poussera pas.',
      a2: ['Boire à cette tasse-là', `
N Vous prenez sa main. Vous la portez à vos lèvres, et vous sentez le pouls, sous la peau, qui n’a rien de lent.
P Trop de miel.
H@surprised …Oh, vous êtes terrible.
P On se tutoyait.
H@warm Tu es terrible.
N Le foulard glisse de la lampe. Aucun de vous ne le ramasse. À trois heures du matin, la fleur est ouverte tout entière, et personne, dans la pièce, ne peut jurer l’avoir vue finir.`],
      b2: ['La remercier et laisser la tasse pleine', `
P Merci de m’avoir dit la composition. Je ne vais pas boire.
N Elle hoche la tête. La main se retire comme elle est venue, sans hâte, et se pose sur son propre genou.
H Très bien.
P C’est tout ?
H@warm On n’insiste pas avec un liquide. Regarde plutôt : quatrième pétale.
N Vous regardez. Au bout d’un moment, sa tête à elle se balance, s’incline ; elle s’est endormie assise, au premier rang. Vous veillez sur la fleur pour deux. À trois heures, vous dites son nom latin, tout bas, à peu près correctement.`],
      end: `
N L’aube est grise, sans méchanceté. La fleur s’est refermée ; elle pend comme un mouchoir.
H Voilà. Je me lève, d’ordinaire, juste avant ce moment-là. Je ne l’avais jamais regardé.
P Et alors ?
H Elle n’a pas l’air morte. Elle a l’air d’avoir dansé.
?1a Et tu n’as toujours pas dit que c’était dommage.
?1b Dis au vent qu’il peut laisser le coussin. Il risque de resservir.
N Elle coupe la tige, dit merci, la noue d’un brin de raphia. Puis elle décroche de son cou la clef de la serre, et la pend à un clou, bas, à côté de la porte. À la hauteur de tout le monde.
?lecon-de-taille.2b Elle coupe un segment du cactus hideux, le pique dans un petit pot percé, et vous le donne. « Onze mois et trente jours de patience, prévient-elle. Il faut lui parler. Pas trop. »`,
      pause: ['La laisser avec sa fleur, comme les autres années', `
H Une autre année. Elle est ponctuelle, et moi je m’améliore.
N Vous refermez doucement. Derrière la vitre embuée, un sépale se décolle, et vous l’avez vu.`]
    },
    // ============================================================== DÉSERT DE VERRE
    // --------------------------------------------------------------- SHÉHÉRAZADE
    {
      id: 'trois-mensonges', hero: 'sheherazade', title: 'Trois mensonges et une porte', subtitle: 'Pendant la campagne · Oasis Vitrifiée',
      summary: 'Pour entrer chez Shéhérazade, il faut traverser quatre portes. Une seule est là.',
      map: 0, view: [0, 0, 2], music: 'dreamlike-lunar',
      open: `
N Quatre arches bleues se dressent dans la lumière. Trois tremblent un peu sur les bords. La quatrième aussi, ce qui n’aide pas.
H Bienvenue. Je vais te mentir trois fois. Ensuite, tu me diras où est la porte. C’est un jeu très ancien, je l’ai inventé ce matin.
P Et si je me trompe ?
H@amused Du sable dans les bottes. Tu survivras, on survit très bien au ridicule. Premier mensonge : je n’ai pas peur de la bataille qui vient.
N Sa voix ne se trouve pas tout à fait là où est sa bouche. Elle se tient sur le bassin, ses pieds ne le rident pas. Elle est donc ailleurs.
H Deuxième mensonge : j’ai hérité de ce don d’une princesse. Troisième mensonge : tout ce que je t’ai dit jusqu’ici était faux.`,
      q1: 'Un lézard traverse la première arche sans changer de couleur. La troisième sent la menthe. L’image sourit, patiente.',
      a1: ['Suivre l’odeur de menthe', `
N Vous passez la troisième. De l’ombre, un tapis, un plateau, une vraie femme assise en tailleur, une natte jusqu’à la taille et une théière à la main.
H@surprised Tu as triché. Tu as utilisé ton nez.
P Tu n’as pas menti sur le thé.
H Non. Je ne sais pas imiter la menthe. C’est ma grande faiblesse stratégique, je te prie de ne pas l’ébruiter.`],
      b1: ['Lui demander tout simplement laquelle est la bonne', `
P C’est laquelle ?
N L’image cligne des yeux.
H Tu… me le demandes ? À moi ? Je viens de te dire que je mentais.
P Trois fois. Tu as fini. C’est ton tour de dire vrai.
N Un silence. Les trois fausses portes s’éteignent, une par une, comme on range des cartes. Derrière la dernière, la vraie Shéhérazade tient une théière, et son air de magicienne vient de tomber dedans.
H@quiet La troisième. Personne ne demande jamais.`],
      mid: `
N Le thé est brûlant. De près, elle a des taches d’encre aux doigts et un œil un peu plus grave que l’autre.
H Veux-tu savoir d’où cela vient, vraiment ? Un verrier. Mon père soufflait des lentilles. Il m’a appris que voir, c’est de la lumière qu’on a pliée quelque part, et qu’il suffit de choisir où.
P Ce n’est pas une princesse.
H C’est mieux payé, une princesse. Quand les caravanes passaient, j’allais m’asseoir à leur feu et je racontais. On me gardait jusqu’à la fin de l’histoire. J’ai vite appris à ne pas finir. On me donnait la soupe, la couverture, puis le petit déjeuner.
H@sad C’est un excellent métier. Le seul ennui, c’est qu’au bout de quinze ans, on ne t’a jamais demandé la fin. Alors tu commences à te demander si tu en as une.`,
      q2: 'Dehors, l’air se met à onduler, et cette fois ce n’est pas elle. Elle repose sa tasse à côté du plateau, sans regarder.',
      a2: ['Lui demander le mot qui arrête les mirages', `
P S’il y a un problème, comment je sais que c’est toi ?
N Elle réfléchit. Pour une fois, on voit la réflexion.
H Un mot. Pas compliqué. Si l’un de nous le dit à voix basse, j’éteins tout. Même au milieu du feu.
P « Vrai » ?
H@surprised …Il est tout nu, ce mot-là.
P C’est l’idée.
H@warm D’accord. « Vrai ». Je ne l’ai jamais donné à personne, c’est affreux, j’ai l’impression de t’avoir prêté mes chaussures.`],
      b2: ['Lui réclamer la fin d’une histoire, une seule', `
P Une histoire courte. Avec une fin.
H Tout de suite ? Avant la bataille ?
P Surtout avant.
N Elle prend une inspiration de plongeuse.
H Il était une fois un lézard qui voulait devenir une pierre pour qu’on lui fiche la paix. Il est resté immobile cent ans. Un jour, un enfant s’est assis dessus, et le lézard a trouvé ça agréable. …Fin.
N Elle a rougi. Elle vérifie que la tente est toujours debout.
H Ce n’est pas très bon.
P C’est fini, en tout cas.
H@amused Oui. C’est très étrange. Il y a de la place, après.`],
      end: `
N Les cors de Daria sonnent sur la dune : deux appels, puis un juron. Shéhérazade se lève, et trois Shéhérazade se lèvent avec elle.
H Va. Je mettrai des tours où il n’y en a pas, et l’ennemi leur tirera dessus avec beaucoup de conviction.
?1a Va. Et si tu me perds dans la mêlée, cherche la menthe.
?1b Va. Et si tu doutes de ce que tu vois, demande-moi. Il paraît que ça marche.
P Le premier mensonge. Tu as peur, donc.
N Les trois autres sourient. La vraie, non.
H@quiet Bois ton thé, Commandant. Il est vrai, lui.`,
      pause: ['Dire que vous reviendrez par l’entrée de service', `
H@amused Il n’y a pas d’entrée de service. …Il y a une entrée de service. Comment l’as-tu su ?
N Derrière les quatre arches, une bâche se soulève au vent, toute bête. Vous sortez par là.`]
    },
    {
      id: 'doublure', hero: 'sheherazade', title: 'Répétition pour deux ombres', subtitle: 'J+5 · avec la Danseuse Miraj',
      summary: 'Miraj danse avec quatre reflets depuis toujours. Elle voudrait répéter une fois sans eux.',
      map: 1, view: [100, 0, 1.8], music: 'playful-stealth', cast: { miraj: { boss: 'miraj_obsidian' } },
      open: `
N Entre deux parois de verre noir, le canyon fait une scène longue et étroite. On y voit cinq danseuses. L’une d’elles a mal au genou gauche.
miraj Voilà. Je tourne, elles tournent, et là d’habitude je…
N Elle termine d’un geste : la lame passe, le reflet disparaît, le public applaudit. Il n’y a pas de public.
H Magnifique. Laquelle étais-tu ?
miraj C’est ce que je voulais te… Enfin, toi, tu dois savoir. Tu fais pareil.
H@tense Je fais pareil avec des portes, moi. Et des tours. Jamais avec mon genou.
N Miraj s’assoit sur le sable vitrifié. Quatre reflets s’assoient en retard. Elle leur jette un regard d’épouse fatiguée.
miraj Tout à l’heure, je me suis cognée. Et j’ai attendu de voir laquelle de nous allait…`,
      q1: 'Elle ne finit pas. Les deux femmes vous regardent, et avec les reflets cela fait beaucoup d’yeux.',
      a1: ['Finir la phrase pour elle', `
P …avoir mal.
miraj Oui.
N Elle pose la main sur son genou. Une seule des cinq a posé la main au bon endroit. Vous la voyez : c’est la troisième, un peu à droite, celle dont la sueur brille.
P Vous êtes là.
miraj@surprised Tu m’as… Personne ne m’a jamais…
H Ce nez-là, je t’en avais parlé. Pour moi, c’était la menthe. Pour toi, c’est le genou.`],
      b1: ['Attendre qu’elle la finisse elle-même', `
N Vous attendez. Shéhérazade attend. Le vent attend. C’est très long, une phrase, quand personne ne vous la prend des mains.
miraj …laquelle de nous allait avoir mal. Et c’était moi. Et j’ai été… contente. C’est idiot.
H@quiet Non.
miraj C’est la première phrase que je finis depuis… un bout de temps.
N Elle a l’air un peu essoufflée. Elle la répète tout bas, pour voir si elle tient.`],
      mid: `
N Shéhérazade ôte ses chaussures. Elle entre sur la scène et une copie d’elle entre de l’autre côté, impeccable, mieux coiffée.
H Mon problème à moi, c’est celle-là. Elle raconte mieux que moi. Elle ne transpire pas. Les gens l’adorent. Je l’envoie aux dîners.
miraj Tu envoies ton… Et toi, tu manges où ?
H Debout, dans la cuisine. Avec du fromage.
N Miraj éclate d’un rire qui se casse sur les parois et revient par morceaux.
miraj La Sultane m’avait engagée pour cela. « Sois partout, qu’ils ne sachent jamais où frapper. » J’ai trouvé ça beau. J’ai mis deux ans à comprendre que les amis non plus…
H Ne savaient pas où frapper.
miraj@sad À quelle porte. Oui.`,
      q2: 'Une répétition générale est prévue. Cinq danseuses, deux conteuses, et vous pour tout public. Elles vous demandent la consigne.',
      a2: ['« Dansez sans reflets, l’une après l’autre »', `
N Les images s’éteignent. Le canyon paraît soudain immense et le corps de Miraj, tout petit, extraordinairement précis. Elle danse. Elle rate une réception. Elle continue.
H Elle a raté.
P Oui.
H@warm C’était le plus beau moment.
N Puis vient le tour de la conteuse. Sans double, sans décor, pieds nus sur le verre tiède, elle fait trois pas de danse affreux, et les salue tous les trois.`],
      b2: ['« Dansez chacune avec le reflet de l’autre »', `
miraj Avec le sien ?
H@surprised Tu veux que je lui prête la bien coiffée ?
P Et elle te prête la troisième. Celle au genou.
N C’est un désordre splendide. Le double parfait de Shéhérazade ne sait pas danser et s’excuse. Le reflet de Miraj, face à la conteuse, ne connaît qu’un tour, et le refait, le refait, jusqu’à ce qu’elle tourne avec lui. À la fin il n’y a plus que deux femmes par terre, hors d’haleine, et quatre images vexées.`],
      end: `
N Le verre noir garde encore un moment vos silhouettes. C’est une propriété de l’obsidienne, paraît-il, ou de la fin d’après-midi.
miraj Demain, je danse à l’Oasis. Une seule fois. Une seule moi. Vous viendrez, ou bien…
H Finis.
miraj@amused …ou bien vous viendrez.
?1a Nous serons au premier rang. S’il te manque un mot, ne regarde pas les reflets, regarde par ici.
?1b Nous serons au premier rang. Prends ton temps avec les phrases, on a apporté à manger.
N Shéhérazade ramasse ses chaussures. Vous remarquez que son image, restée debout contre la paroi, lui fait un petit signe d’adieu. Elle ne le lui rend pas ; elle vous prend le bras.
?trois-mensonges.2a Au moment de partir, elle dit un mot, à voix très basse. La copie bien coiffée s’éteint. « Je voulais voir si je pouvais m’en servir pour moi », explique-t-elle.`,
      pause: ['Applaudir et laisser la suite aux artistes', `
miraj Déjà ? On n’a même pas…
H On se reverra. On n’a pas donné la fin.
N Cinq danseuses vous saluent. Vous répondez à la troisième, au jugé.`]
    },
    {
      id: 'mille-et-deux', hero: 'sheherazade', title: 'La mille et deuxième', subtitle: 'J+22 · Pavillon des Sables',
      summary: 'Elle vous a promis une histoire avec sa fin. Elle la raconte depuis trois soirs, et l’on approche.',
      map: 0, view: [100, 100, 2.1], music: 'slow-synth',
      open: `
N Troisième soir. Les coussins ont pris la forme de vos deux dos. La tente laisse passer le bruit du bassin et, par le haut, onze étoiles que vous avez fini par reconnaître.
H Où en étions-nous ?
P La voyageuse avait trouvé la ville de verre. Tout le monde y voyait à travers tout le monde. Elle était la seule à projeter une ombre.
H Tu retiens tout. C’est terrible. Avant, je pouvais changer le nom du chameau.
P Farouk.
H@amused Farouk. Un détail sans importance, mis là pour gagner du temps.
N Elle tourne sa bague. Depuis trois jours elle raconte sans mirage. Seulement la voix et les mains. Il lui arrive de s’arrêter à cause d’une vraie quinte de toux, qui l’étonne chaque fois.`,
      q1: 'Elle s’est tue. Ce n’est pas une pause de conteuse. C’est quelqu’un au bord d’un plongeoir.',
      a1: ['Lui demander ce que la voyageuse voulait', `
P Qu’est-ce qu’elle cherchait, dans cette ville ?
H@quiet La question que je n’ai pas préparée. Bravo.
H Elle cherchait… un endroit où l’on ne lui demanderait pas d’être intéressante. Elle avait entendu dire que cela existait. Quelqu’un s’assoit, tu t’assois, et si tu ne dis rien, il ne s’en va pas.
P Et ça existait ?
H Je suis en train de me renseigner.`],
      b1: ['Demander des nouvelles du chameau', `
P Et Farouk ?
H Farouk va bien.
P Il a dîné ?
H@amused Il a… Tu te moques de moi. C’est la scène la plus grave !
P J’aime les seconds rôles.
N Elle improvise un dîner pour Farouk, puis un amour contrarié, puis une dette de jeu. Quand elle a fini, elle rit tant qu’elle a oublié d’avoir peur, et la suite de l’histoire est restée là, tranquillement, à attendre.`],
      mid: `
H Alors. La voyageuse s’installe. On lui donne une maison transparente. Le premier soir, elle met des rideaux.
H Le deuxième soir, quelqu’un frappe. Il a vu les rideaux. Il ne demande pas ce qu’il y a derrière. Il demande si elle a assez de tissu.
N Sa voix a baissé. La bague ne tourne plus.
P Et le troisième soir ?
H@tense Le troisième soir, c’est ce soir. Voilà. J’ai fait très attention pour que tu ne t’en rendes pas compte, et puis je me suis dit que ce serait dommage.
H Je peux te donner deux fins. Je les ai toutes les deux, pour de bon, je les ai écrites, regarde, il y a des ratures. Dans l’une, elle écarte le rideau. Dans l’autre, ils boivent du thé sur le pas de la porte, tous les soirs, très longtemps, et c’est un ami. Aucune n’est la fin triste.`,
      q2: 'Deux feuillets. Son écriture penche, les ratures sont authentiques. Elle les pose à plat sur le tapis et retire ses mains.',
      a2: ['Choisir la fin au rideau', `
N Vous prenez le premier feuillet. Elle ne respire plus du tout.
P Lis-la-moi.
H « Elle écarte le rideau, et… » C’est tout. Je n’ai pas su écrire la suite, je n’ai jamais eu besoin d’une suite.
P Vrai ?
N Le mot est dit tout bas. Il n’y a rien à éteindre : pas une image, pas un reflet, rien que la lampe et elle.
H@warm Vrai.
N Elle vous embrasse, ou c’est vous. Le vent rabat la porte de la tente. Farouk, qui a du savoir-vivre, regarde ailleurs.`],
      b2: ['Choisir la fin sur le pas de la porte', `
N Vous prenez le second. Elle le reconnaît à la tache de thé, dans le coin, et quelque chose dans son visage s’assoit doucement.
H Celle-là, je l’ai réécrite quatre fois. Tu vois, là, je leur avais mis trop peu de sucre.
P Ça te convient ? Vraiment ?
H@quiet J’aurais lu l’autre. Mais celle-ci n’est pas un lot de consolation, tu sais. J’ai eu beaucoup d’amoureux de passage. Un voisin, jamais.
N Elle lit. Il ne se passe presque rien. Il y a une théière, deux tabourets, une lune, un chameau. C’est la plus longue histoire qu’on vous ait jamais lue, et vous n’avez pas envie qu’elle s’arrête.`],
      end: `
N Tard, elle prend une plume, tire un trait sous la dernière ligne et reste le bras en l’air.
H Il faut écrire le mot.
P Vas-y.
N Trois lettres. Elle souffle dessus. Rien ne s’écroule. Le bassin continue de faire son bruit de bassin.
H@surprised Je suis encore là.
P Moi aussi.
?1a@warm Je suis encore là. Je n’ai rien dit depuis une minute entière, et toi non plus tu n’es pas parti. Je me suis renseignée : ça existe.
?1b@amused Je suis encore là. Et Farouk demande s’il y aura un deuxième tome.
H Demain, je t’en commence une autre. Pas pour gagner du temps. Pour le dépenser.
?doublure.2a Au dos du feuillet, elle a dessiné deux silhouettes qui dansent très mal, avec une légende : « Sans reflets. »`,
      pause: ['Demander de garder la fin pour plus tard', `
H Garder la fin pour plus tard. Tu me parles dans ma langue maternelle.
N Elle retourne les deux feuillets, face contre tapis, et pose la théière dessus. « Elles ne s’échapperont pas », assure-t-elle.`]
    },

    // -------------------------------------------------------------------- DARIA
    {
      id: 'comptabilite-de-l-eau', hero: 'daria', title: 'Comptabilité de l’eau', subtitle: 'Pendant la campagne · camp de la dune',
      summary: 'Vingt-six soldats, une citerne, trois jours. Daria sait exactement combien de gorgées il reste.',
      map: 1, view: [0, 100, 1.9], music: 'quiet-industrial',
      open: `
H Bois.
P Je n’ai pas soif.
H C’est ce qu’il a dit aussi, celui-là. Regarde-le.
N « Celui-là » est un caporal allongé à l’ombre d’un canon, très rouge, qui salue le mauvais officier. Daria vous met la gourde dans la main. Elle ne la lâche que lorsque vous l’avez portée à la bouche.
H Quatre gorgées. Tu en as pris trois et demie. Finis.
N Elle porte ses cheveux courts et une lance dont la pointe a dû être un jour autre chose qu’une arme. Au manche, des encoches. Des centaines.
P Tes ennemis ?
H@amused Mes bidons. Un trait par plein. On m’a déjà fait le coup de la question, avec des yeux ronds.
H Cent quarante litres. Vingt-six bouches. Trois jours si personne ne fait le malin. Il y a toujours quelqu’un qui fait le malin.`,
      q1: 'Elle vous tend le registre de l’eau. Il manque douze litres, et elle attend que vous le voyiez.',
      a1: ['Demander où sont passés les douze litres', `
P Il en manque douze.
H Bien. Tu sais lire. Derrière la dune, une famille. Quatre, dont un petit. Ils ne sont pas à nous, ils ne sont à personne. Ils ont bu hier.
P Tu ne l’as signalé à aucun officier.
H@firm Je te le signale. Tu peux me le reprocher. Je les ai déjà versés, note bien, et l’eau, ça ne se reverse pas.`],
      b1: ['Verser votre ration dans la citerne', `
N Vous débouchez votre propre bidon et vous le videz par l’ouverture. Le bruit est splendide. Trois têtes se lèvent sous les bâches.
H@tense Qu’est-ce que tu fabriques ?
P Je bouche un trou. Tu ne me diras pas lequel, j’imagine.
N Elle vous étudie avec une attention désagréable. Puis elle sort son couteau et grave une encoche, plus petite que les autres, un peu à l’écart.
H Celle-là, elle est à toi. Il manquera huit litres, maintenant. Derrière la dune, il y a un petit de six ans qui te doit un arrosoir.`],
      mid: `
N Le soleil s’appuie sur la toile. Personne ne parle. On entend, très loin, le sable siffler contre le verre.
H Je tiens ça de ma grand-mère. Elle avait un puits. Le seul à trois jours de marche. Elle aurait pu être reine, tu comprends ? Elle a mis un seau, une corde, et elle s’est assise à côté. Toute sa vie.
P Elle faisait payer ?
H Un proverbe. N’importe lequel. Elle disait que ceux qui n’en avaient pas en inventaient un, et que c’étaient les meilleurs.
H@sad Le puits a fondu. Le premier tir orbital. Tout ce sable, là, tu marches dessus, c’était de la dune. Maintenant c’est une vitre. L’eau est toujours dessous. On la voit briller, certains soirs. On ne peut plus la toucher.
N Elle frappe le sol du talon de sa lance. Il rend une note très pure.
H Ma lance, c’est le tuyau de la pompe. Voilà. Tu voulais savoir.`,
      q2: 'L’attaque sera là dans une heure. Elle remplit vingt-six gourdes au gobelet, ras bord, au millilitre.',
      a2: ['Lui payer votre eau d’un proverbe', `
P « Quand la gourde est vide, elle fait un excellent oreiller. »
N Le gobelet reste suspendu.
H C’est de qui ?
P De moi. À l’instant.
H@surprised C’est très mauvais. …Elle l’aurait adoré. Elle l’aurait répété à tout le monde pendant une semaine.
N Elle verse. Il y a dans votre gourde cinq gorgées au lieu de quatre. Vous comptez, elle regarde ailleurs avec ostentation.`],
      b2: ['Remplir la sienne en premier', `
N Vous prenez le gobelet, puis sa gourde. Elle est sèche. Pas vide : sèche. Le bouchon grince.
P Quand as-tu bu pour la dernière fois ?
H@tense Je me surveille.
P Non. Tu surveilles tous les autres.
N Vous la lui remplissez et vous la lui mettez dans la main, sans la lâcher. Elle a un rire enroué, vaincu.
H Quatre gorgées ?
P Finis.
N Elle finit. Une couleur lui revient aux joues. Vingt-cinq soldats, sous leurs bâches, font très attention à ne pas applaudir.`],
      end: `
N Shéhérazade allume au loin deux soleils supplémentaires pour égarer les éclaireurs. Daria crache du sable.
H Elle exagère. Bon. À ton poste. À l’ombre. Et si quelqu’un te crie de courir, tu marches.
?1a À ton poste. Et pour les douze litres : merci de ne pas avoir fait de phrases.
?1b À ton poste. Et ne vide plus jamais ton bidon sans me prévenir, j’ai failli te demander en mariage devant la troupe.
P Après, il y aura de l’eau ?
H Après, il y a toujours de l’eau. C’est avant, qu’il en manque.
N Elle s’arrête, l’air contrarié.
H@amused …Ça ferait un proverbe, ça. Mince.`,
      pause: ['Boire vos quatre gorgées et rejoindre l’ombre', `
H Voilà. Le bon sens. C’est ce qu’il y a de plus rare ici, après la salade.
N Elle grave un trait. Votre nom, à vous aussi, tient maintenant sur le manche d’une lance.`]
    },
    {
      id: 'puits-de-la-sultane', hero: 'daria', title: 'La Sultane porte un seau', subtitle: 'J+11 · avec Ignis-Rah',
      summary: 'Sous la vitre du désert, il y a encore de l’eau. Une seule personne sait faire fondre le verre proprement.',
      map: 1, view: [0, 0, 1.7], music: 'ritual-flame', cast: { ignisrah: { boss: 'ignis_rah' } },
      open: `
N Daria a tracé un cercle à la craie sur le sable vitrifié. Un mètre de large. Il est dix heures et l’on pourrait y cuire un œuf ; quelqu’un l’a fait.
H C’est là. Le puits de ma grand-mère. Six mètres de verre, et dessous elle est encore froide.
ignisrah@firm Que l’on dégage le périmètre. Que l’on m’apporte… Pardon. Pourrait-on dégager le périmètre ?
N Ignis-Rah, Sultane d’un soleil qui n’obéit plus à personne, porte une robe de travail empruntée et sa couronne. Elle ne sait pas comment on retourne une manche.
H Vous avez gardé ce désert au four.
ignisrah Le tir venait de vos satellites. J’ai seulement empêché que cela refroidisse. J’ai longtemps été fière de ce « seulement ».
H@tense Fondez-moi ce trou. Doucement. Pas comme une sultane. Comme quelqu’un qui a soif.`,
      q1: 'La couronne chauffe déjà. À un mètre, la craie fume. Ignis-Rah vous demande des yeux un ordre, puisqu’elle a promis de ne plus en donner.',
      a1: ['Lui demander de poser la couronne', `
P Sans la couronne.
ignisrah@surprised Elle dirige la chaleur.
P Elle la dirige vers tout le monde.
N Elle la retire. Dessous, il y a la marque rouge d’un métal porté vingt ans. Elle cherche où la mettre ; il n’y a pas de coussin, dans un chantier. Daria tend le bras et l’accroche à la pointe de sa lance.
H Portemanteau. Allez-y à mains nues.`],
      b1: ['Lui faire toucher le verre d’abord', `
P Touchez. Avant de chauffer.
N Elle s’agenouille. C’est un mouvement qu’elle n’a manifestement jamais fait dans ce sens-là. Elle pose la paume. Il s’écoule un moment.
ignisrah Il y a quelque chose qui bouge, dessous.
H C’est l’eau.
ignisrah@sad Elle bougeait déjà quand j’ai… ? On m’avait dit : du sable. On m’avait dit qu’il n’y avait que du sable.
H Vous aviez demandé à qui ?`],
      mid: `
N Le verre rougit, s’affaisse, coule en collier sur les bords. Pas une étincelle. Elle fond comme on pèle un fruit pour un enfant. Il faut deux heures. Daria ne quitte pas ses mains des yeux.
ignisrah Lorsque j’avais dix ans, ma cour avait soif. J’ai ordonné au soleil de rester, pour que les puits ne gèlent pas la nuit. J’étais… On m’a félicitée. On m’a félicitée chaque jour. Personne n’a osé me dire qu’il n’y avait plus de puits.
H Combien de temps ?
ignisrah Trente-deux ans. Un règne entier de gens qui me remerciaient, la langue sèche.
N Daria allait répondre quelque chose de dur. On le voit monter, arriver aux dents. Et le fond du trou devient noir, et le noir se met à briller.
H@surprised …Elle est là.
ignisrah Que l’on apporte un seau ! …S’il vous plaît. Qui a un seau ?`,
      q2: 'Il y a un seau. Un seul, avec une corde neuve. Selon l’usage, celui qui tire la première eau la donne.',
      a2: ['Tendre la corde à Ignis-Rah', `
N Elle tire mal. Elle renverse la moitié. Elle remonte enfin un seau à demi plein, à bout de souffle, les paumes brûlées par du simple chanvre, et reste là, trempée, ne sachant pas à qui on doit obéir.
ignisrah Pour qui ?
H Pour qui vous voulez. C’est ça, le truc, avec un puits.
N La Sultane traverse le chantier. Elle s’arrête devant un gamin de six ans, assis sur une caisse, qui regarde depuis le début.
ignisrah As-tu soif ? …Il faut me le dire. On ne me le dit jamais.
N L’enfant fait oui de la tête, très vite, de peur que la question ne s’en aille.
N Elle verse. Daria s’est retournée vers la dune ; elle vérifie longuement qu’elle est toujours en place.`],
      b2: ['Tendre la corde à Daria', `
N Daria tire. Trois mouvements d’épaule, le geste de quelqu’un d’autre, on dirait que des mains plus vieilles tiennent les siennes. Le seau arrive plein à ras.
H@quiet Elle disait toujours : la première, c’est pour celui qui s’est trompé de chemin.
N Elle regarde la Sultane un long moment. Puis elle lui tend le seau.
ignisrah@surprised À moi ? Après…
H Trente-deux ans. Vous devez avoir une de ces soifs.
N Ignis-Rah boit à même le bord. L’eau lui coule au menton, sur la robe prêtée. Elle boit comme on demande pardon, sans s’arrêter pour respirer.`],
      end: `
N Au soir, il y a une file. Daria a posé une planche en travers du trou et s’est assise à côté, sans s’en apercevoir.
ignisrah Que doivent-ils payer ?
H Un proverbe. N’importe lequel.
ignisrah J’en connais un. « Le soleil appartient à qui le commande. »
H Il est faux.
ignisrah@amused Oui. Je l’ai essayé. Dois-je en trouver un autre ?
?1a Prenez votre temps. Votre couronne tient chaud à ma lance, je ne suis pas pressée de vous la rendre.
?1b Prenez votre temps. Demandez autour de vous. Cette fois, les gens vous répondront.
N La Sultane se place au bout de la file, derrière un marchand d’oignons, et réfléchit très sérieusement.
?comptabilite-de-l-eau.2a La Sultane se place au bout de la file. Quand vient son tour, Daria lui souffle quelque chose. « La gourde vide, récite-t-elle avec majesté, fait un excellent oreiller. » On lui remplit sa cruche.`,
      pause: ['Déclarer la pause de midi, à l’ombre', `
H Midi. Rien de bon ne se creuse à midi. Même elle, elle le sait.
ignisrah Je l’ignorais. Il était toujours midi.
N On tend une bâche. Il y a de la place pour trois et une couronne.`]
    },
    {
      id: 'crete-du-matin', hero: 'daria', title: 'Marcher avant la chaleur', subtitle: 'J+16 · dunes du nord',
      summary: 'Départ à quatre heures, deux gourdes, aucune explication. Daria veut vous montrer quelque chose à pied.',
      map: 0, view: [0, 100, 2.2], music: 'ambient-lunar',
      open: `
H Lève-toi. Mets deux paires de chaussettes. Ne pose pas de question, tu en poseras en haut.
N Il fait un froid de couteau. Le sable vitrifié craque sous vos semelles comme une croûte de pain. Devant, la lance de Daria marque le pas : tac, deux pas, tac.
P On va loin ?
H C’était une question.
N Une heure passe ainsi. On apprend beaucoup, sur quelqu’un, à lui marcher derrière. Elle ralentit avant les pentes, pas après. Elle vous laisse le côté sans vent. Elle ne se retourne jamais, mais ses pas à elle se règlent sur les vôtres, à la seconde où vous fatiguez.
H Gorgée.
P Je n’ai pas…
H@amused Tu vas finir cette phrase ?
N Vous buvez.`,
      q1: 'À mi-pente, elle s’arrête et vous tend la lance. Le tuyau de la pompe, avec toutes ses encoches.',
      a1: ['La prendre et ouvrir la marche', `
P C’est moi qui mène ?
H Tu mènes toute la journée. Je veux voir comment tu fais quand personne ne tire.
N Vous plantez la lance. Vous choisissez une ligne. Elle est mauvaise ; au bout de vingt mètres vous glissez, vous jurez, vous corrigez. Dans votre dos, pas un mot.
P Tu aurais pu me prévenir.
H J’aurais pu. Tu as trouvé sans aide, en râlant. C’est exactement ce que je voulais savoir.`],
      b1: ['Vous en servir comme d’une rampe, à deux', `
N Vous prenez une extrémité. Elle garde l’autre. Vous montez de front, la lance entre vous comme une barre d’appui.
H Ce n’est pas réglementaire.
P On s’en fiche ?
H@surprised …Je n’ai jamais monté cette dune à côté de quelqu’un. Toujours devant. On voit plus de choses, à côté.
P Quoi, par exemple ?
H Toi. Tu souffles par la bouche. Arrête, tu perds de l’eau.`],
      mid: `
N En haut, elle vous assied sans douceur, face à l’est, et pose une couverture sur vos épaules avec le geste d’une personne qui bâche un canon.
H Maintenant, regarde et tais-toi.
N Le soleil arrive. Pas d’un coup : il entre d’abord dans le verre. Le désert s’allume par en dessous. Des kilomètres de vitre passent du noir au bleu, du bleu à l’or, et au fond, tout au fond, on voit bouger de l’eau.
H@quiet Ça dure deux minutes. Après, c’est un désert, il fait chaud, les gens se plaignent. Je viens chaque semaine. J’ai détesté ce verre comme je n’ai jamais détesté quelqu’un. Et tous les matins il fait ça.
H Je n’y ai emmené personne. Je me disais : quand j’aurai pardonné. Et puis j’ai arrêté d’attendre d’avoir pardonné. J’avais plutôt envie que tu le voies.`,
      q2: 'Il reste une minute de lumière. Daria ouvre le bras, un pan de couverture au bout. « Il fait froid. C’est vrai, et c’est aussi une excuse. Tu fais comme tu veux. »',
      a2: ['Venir sous la couverture', `
N Vous vous glissez là. Elle sent la laine, le métal et le savon noir. Son bras se referme, hésite, puis cesse d’hésiter.
P Tu trembles.
H Trois degrés.
P C’est tout ?
H@warm Non.
N Elle a dit cela en regardant droit devant elle, avec un courage de lancière. Quand vous tournez son visage vers vous, l’or est passé et ni l’un ni l’autre ne l’a vu partir. La dune est haute, le chemin désert, la couverture large. On vous attendait pour huit heures, vous rentrerez à dix.`],
      b2: ['Rapprocher votre propre couverture de la sienne', `
N Vous vous asseyez tout près, épaule à épaule, chacun dans sa laine.
P Comme ça, moi.
N Elle rabat son pan, sans hâte. Elle hoche la tête, le genre de hochement qu’on a pour une piste sûre.
H Bien. Clair. Il y a de la place.
P J’aime bien être ici.
H@warm Je sais. Tu as arrêté de souffler par la bouche.
N Elle sort de sa besace deux dattes, un œuf dur, du sel dans un papier. Elle coupe l’œuf avec un soin de joaillier et vous donne la moitié où le jaune est le plus gros.`],
      end: `
N Il fait jour pour de bon. Redescendre est plus long, parce que personne ne se presse.
H Je vais te dire un proverbe de ma grand-mère. Un vrai. « On n’est pas perdu quand on marche avec quelqu’un, on est en promenade. »
?1a Je vais te dire un proverbe tout neuf. « Laisse l’autre se tromper de vingt mètres, tu gagneras dix ans. »
?1b Je vais te dire un proverbe tout neuf. « Devant, on voit la route ; à côté, on voit pourquoi. »
P Il est bon, celui-là.
H@amused Je me perfectionne. Gorgée.
N Au bas de la pente, elle reprend la lance et sort son couteau. Elle grave un trait, tout en haut, là où il n’y en avait aucun. Ce n’est pas un bidon. Elle ne dit pas ce que c’est.
?puits-de-la-sultane.2b Au bas de la pente, une femme en robe de travail tire de l’eau pour une file de voyageurs, et leur demande à chacun s’ils ont soif. « Elle s’améliore aussi », dit Daria.`,
      pause: ['Reconnaître que vos jambes ont assez marché', `
H Ce n’est pas une honte. La dune sera encore là. C’est même son principal défaut.
N Elle fait demi-tour sans un regard pour le sommet, et règle son pas sur le vôtre.`]
    },
    // ============================================================= BASTION CRYO-BRUTALISTE
    // ------------------------------------------------------------------- ASTRID
    {
      id: 'conversation-avec-la-glace', hero: 'astrid', title: 'Ce que dit la plaque', subtitle: 'Pendant la campagne · banquise',
      summary: 'Le brise-glace d’Astrid est pris dans la banquise. Chaque soir, elle va discuter avec ce qui le tient.',
      map: 0, view: [0, 0, 2], music: 'aegis-ambient',
      open: `
N Elle frappe. Le marteau rebondit. Elle écoute. Elle avance d’un pas, frappe.
H Ça tient. Ça tient. Ça ne tient pas, ne mets pas le pied là. Ça tient.
P Tu fais ça tous les soirs ?
H Faut bien que quelqu’un lui parle. Elle est vexée. Un océan qu’on arrête d’un coup, tu serais comment ?
N Au bout de la passe, il y a un navire. Il est penché de côté, mangé par le givre jusqu’aux hublots ; on dirait un gros animal qui a renoncé à se relever. Astrid pose sa paume sur la coque, sans gant, trois secondes. Pas quatre : à quatre, la peau reste.
H Le « Têtu ». Seize mille tonnes. Il a cassé de la glace pendant vingt-deux hivers, et c’est moi qui étais à la barre quand elle l’a eu.
P Ton équipage ?
H Débarqué. Vingt-neuf, à pied, avec des skis de fortune et une oie. Tout le monde va bien. L’oie aussi. Je suis la seule à revenir.`,
      q1: 'Elle remet son gant doigt par doigt. Elle attend la phrase qu’on lui sert d’habitude : « Ce n’était pas ta faute. »',
      a1: ['Ne pas la dire, demander ce qui s’est passé', `
P Raconte la manœuvre.
H@surprised …La manœuvre ?
P Pas l’excuse. La manœuvre.
N Elle s’accroupit, dessine avec le manche du marteau. Un cap, un vent, un chenal.
H J’ai vu une ombre dans la glace. Béton. Ça n’avait rien à faire là. J’ai voulu contourner par bâbord au lieu de reculer. J’ai cru qu’il passerait. Il passe toujours.
H Voilà. Bâbord. Personne ne m’avait jamais demandé de quel côté.`],
      b1: ['Taper à votre tour sur la coque', `
N Vous ôtez votre gant. Vous toquez, deux coups, comme à une porte. Quelque part dans la coque, un tuyau répond « tonk ».
P Il a dit quelque chose.
H C’est la dilatation.
P Il a dit quoi, la dilatation ?
H@amused Il a dit : « Encore un touriste. »
N Elle toque aussi. Tonk. Le coin de sa bouche bouge de deux millimètres. C’est, pour Astrid Valen, un éclat de rire de gala.`],
      mid: `
N L’aurore s’allume, verte d’un bord, magenta de l’autre. Elle éclaire assez pour qu’on voie, au loin, les murs qui ont poussé là sans maçon.
H Ma mère était phoniatre. Elle apprenait aux gens à reparler. Moi, à six ans, je ne disais rien. Elle ne s’est pas affolée. Elle m’a emmenée sur le lac et elle m’a dit : « Écoute, elle parle bas aussi. »
H La glace neuve, elle siffle. La vieille, elle grogne. Celle qui va casser, elle se tait. C’est la seule chose à savoir, dans ce métier. Et avec les gens aussi, je crois.
P Et celle-ci ?
N Astrid appuie son oreille contre le fer du marteau, le marteau contre la plaque. Longtemps.
H@tense Elle ne dit rien depuis ce matin.`,
      q2: 'Au sud, une fusée éclairante : Katya, deux minutes d’avance. Astrid ne quitte pas le navire des yeux.',
      a2: ['Lui promettre de ne pas lui dire qu’on le sauvera', `
P Je ne vais pas te promettre qu’on le sortira de là.
H Merci.
P Je te promets qu’on se battra autour.
N Elle réfléchit, elle éprouve la phrase du pied, elle y met tout son poids.
H@warm Ça tient.
N Elle décroche de la rambarde un grelot de cuivre, gelé, et le met dans votre poche. « Pour l’entendre s’il bouge. » Il pèse presque autant qu’une promesse.`],
      b2: ['Laisser un mot à l’intérieur du navire', `
N Vous montez à l’échelle de coupée. La timonerie est un salon de givre. Sur la vitre, du bout du doigt, vous écrivez : « ON REVIENT. » Astrid lit par-dessus votre épaule, corrige.
P « ON EST À CÔTÉ » ?
H C’est plus exact. Il n’aime pas les grandes déclarations.
N En redescendant, elle caresse la barre du dos de la main, très vite, comme on fait à un cheval quand il y a du monde.`],
      end: `
N La plaque lâche une note basse. Astrid relève la tête, et tout son visage se met au travail.
H Elle a parlé.
P Elle a dit quoi ?
H « Ils arrivent. »
?1a « Ils arrivent. » Et cette fois, on ne contourne pas. On recule d’un pas, on tape au milieu.
?1b « Ils arrivent. » Ou bien c’est la dilatation. Dans le doute, je prends le marteau.
N Elle vous montre où marcher, plaque par plaque. Vous mettez vos bottes dans les siennes.
H@amused Pas celle-là. Elle boude.`,
      pause: ['Rentrer avant que l’aurore ne retombe', `
H Va. Marche dans mes traces, dans l’autre sens. Elles tiennent.
N Vous entendez longtemps le marteau, derrière. Un coup, un silence. Un coup, un silence. On dirait qu’on lui répond.`]
    },
    {
      id: 'bougies-de-skadi', hero: 'astrid', title: 'Trente et un mots par jour', subtitle: 'J+6 · chapelle de glace, avec Skadi',
      summary: 'On avait pris à Skadi sa lumière. Elle a gardé l’habitude d’économiser aussi ses mots.',
      map: 0, view: [100, 0, 1.8], music: 'ambient-lunar', cast: { skadi: { boss: 'skadi_prism' } },
      open: `
N Dans la chapelle, trente et un trous sont creusés dans un mur de glace. Au fond de chacun, une bougie. Vingt-six sont éteintes. Il est dix heures du matin.
skadi Bonjour.
N Une bougie de moins. Elle l’a mouchée entre deux doigts.
H Elle en a trente et un par jour. Des mots. Quand il n’y a plus de bougie, elle se tait. Je l’ai appris hier, en l’invitant à dîner. Elle a dit « Merci non fatiguée demain » et elle s’est assise dans le noir.
P Qui t’a donné ce nombre-là ?
N Skadi lève les yeux vers l’endroit du plafond où, longtemps, un tuyau de lumière partait vers le bastion.
skadi Elle.
H@tense La Tsarine. Trente et un, c’était ce qu’elle lui laissait de lumière pour la journée. Il y a six jours qu’elle ne lui prend plus rien. Et elle compte encore.`,
      q1: 'Il reste vingt-quatre mots pour toute la journée. Skadi vous en offrirait volontiers, on le devine, si vous demandiez la bonne chose.',
      a1: ['Poser une question à laquelle on répond d’un geste', `
P Vous avez faim ? Un doigt pour oui.
N Skadi considère son doigt. Elle le lève, stupéfaite. Aucune bougie ne s’éteint.
H@surprised Attends, attends. Tu préfères la soupe ? Le poisson ? Tape du pied.
N Le pied tape deux fois. En trois minutes, sans une syllabe, on apprend qu’elle aime le poisson, déteste le chou, a un frère, et trouve le bonnet d’Astrid affreux. La prêtresse du Solstice se tient les côtes, dans un silence complet.`],
      b1: ['Vous taire aussi, tous les trois', `
N Vous vous asseyez sur la glace. Astrid s’assoit. Il n’y a plus que le bruit des mèches. Vous découvrez que le silence d’Astrid et celui de Skadi ne sont pas les mêmes : l’un écoute, l’autre attend une permission.
N Au bout de vingt minutes, ils commencent à se ressembler.
skadi Bien.
N La bougie s’éteint. Elle la regarde faire avec, pour la première fois, l’air de penser que cela valait la dépense.`],
      mid: `
N Astrid fourrage dans son sac. Elle en tire un paquet de papier gras, le défait, le pose sur l’autel sans cérémonie. Ce sont des bougies. De grosses, tordues, jaunes.
H Suif de phoque. Je les coule moi-même. Ça pue et ça dure. Il y en a quarante. Avec les tiennes, ça fait soixante et onze.
skadi@tense Trop.
H Je m’en doutais. J’étais pareille, petite. Ma mère disait : le silence, c’est une maison, on y est bien. Mais il faut que tu aies la clef, toi. Sinon c’est une cave.
N Skadi touche l’une des bougies. Elle la renifle, fait une grimace d’une sincérité bouleversante. Vous attendez qu’elle éteigne quelque chose pour répondre. Elle ne trouve pas quoi.
skadi Si je dis tout… il restera quoi ?
N Sept mots. Elle a oublié de compter. Astrid, elle, a compté. Elle ne le dit pas.`,
      q2: 'Skadi tient une allumette. Il y a trente et un trous dans le mur, et quarante bougies sans place.',
      a2: ['Creuser d’autres trous', `
H Pousse-toi.
N Le marteau. Un seul coup, et le mur se piquette d’étoiles. Astrid termine au couteau, vous à la cuillère. Il y en a des grands, des ratés, un en forme de poire. Skadi allume la première, dans la poire.
skadi Mon frère s’appelle Oddvar. Il pêche très mal. Je crois qu’il me cherche.
N Rien ne s’éteint. Elle a parlé à côté du compte. Elle porte la main à sa gorge, vérifie, continue, et sa voix rouille et chauffe à mesure, comme un moteur en avril.`],
      b2: ['Éteindre les anciennes, toutes', `
P Et si on les soufflait ? Celles d’avant.
skadi@tense Il fera noir.
H Une seconde. Je suis là. Il y a aussi l’autre, là, qui respire fort.
N Vous soufflez à trois. Noir. Du vrai. On entend la glace travailler. Puis, dehors, sans que personne l’ait appelée, une nappe verte glisse sur la vitre du fond et toute la chapelle s’allume, sans une seule flamme.
skadi@surprised C’est moi. C’est moi qui fais ça, chaque nuit, pour tout le monde. Je ne l’avais jamais… laissée entrer.
N Personne ne compte.`],
      end: `
N À midi, Skadi a raconté le frère, le chou, un phoque nommé Évêque et une opinion détaillée sur les bonnets.
H Elle est plutôt bavarde, en fait.
skadi@amused Elle est là.
?1a@amused Elle est là. Elle a un pied pour répondre, et elle sait s’en servir.
?1b@amused Elle est là. Vous vous taisez très bien, tous les deux. C’est confortable. Je vous le dis parce que je peux.
N Astrid ramasse son marteau. À la porte, une main de fourrure blanche la retient par la manche.
skadi Demain ? Pour rien. Pour parler.
H@warm Ça tient.
?conversation-avec-la-glace.1a@warm Ça tient. Je te dirai de quel côté il faut barrer, avec l’oie de l’équipage. C’est toute une histoire. Bâbord.`,
      pause: ['Offrir vos mots du jour et sortir', `
skadi Merci.
H Ça lui a coûté une bougie, ça. Prends-le bien.
N Vous fermez la porte avec soin. La flamme voisine vacille, et tient.`]
    },
    {
      id: 'sources-chaudes', hero: 'astrid', title: 'Trente-neuf degrés', subtitle: 'J+19 · sources chaudes, sous l’aurore',
      summary: 'L’eau est à trente-neuf degrés, l’air à moins vingt-deux. Astrid ne sait pas quoi faire de quelque chose de tiède.',
      map: 1, view: [100, 100, 2.1], music: 'warm-synth',
      open: `
N La vapeur monte tout droit, puis gèle et retombe en poussière sur vos cheveux. On distingue une épaule, un bonnet, un regard méfiant.
H Je suis dedans depuis quatre minutes. Je n’aime pas ça.
P Tu as l’air d’aimer.
H C’est ça que je n’aime pas.
N Vous êtes de part et d’autre d’un bassin creusé dans la roche noire, de l’eau jusqu’au menton, en longs maillots de laine réglementaires, d’une laideur qui décourage la poésie. Le chalet fume derrière les congères. Le « Têtu », au loin, balance ses feux ; il flotte, il est bête et heureux.
H Dans la glace, tu sais toujours où tu en es. Tu tapes, elle répond. Là, je tape…
N Elle donne une claque à la surface. Ça fait « plouf ».
H@tense …et voilà. Aucune information.`,
      q1: 'Le marteau est resté au bord, à portée de main. Elle vérifie qu’il est toujours là toutes les deux phrases.',
      a1: ['Lui apprendre à flotter', `
P Allonge-toi. Sur le dos.
H Je dirige un brise-glace. Je sais flotter.
P Montre.
N Elle coule. Elle réapparaît, le bonnet sur le nez, digne comme un phare.
H Le navire flotte. Moi, je suis dedans. C’est différent.
N Vous passez une main sous son dos, après avoir demandé. « Ça tient ? — Ça tient. » Petit à petit, il y a de moins en moins de poids sur votre paume. Elle regarde le ciel, les oreilles sous l’eau, et sa bouche s’entrouvre.`],
      b1: ['Jouer à tenir le plus longtemps sans marteau', `
P Je parie que tu ne tiens pas dix minutes sans le regarder.
H Quoi donc ?
P Tu viens de le regarder.
H@amused C’était pour lui dire au revoir.
N Elle perd à trente secondes, puis à deux minutes, puis à cinq. À la quatrième manche, vous oubliez tous les deux de compter ; c’est une corneille qui vous le rappelle en se posant sur le manche. Astrid ne tourne pas la tête.`],
      mid: `
N La vapeur s’ouvre et se referme. Par moments vous ne la voyez plus : il ne reste que sa voix, plus basse que dans le froid.
H Tu sais pourquoi je fais des blagues avec une tête d’enterrement ? Parce que comme ça, si personne ne rit, je peux dire que c’était sérieux.
P Je les ai toutes repérées.
H@surprised Toutes ?
P « Elle boude. » « Débarqué, avec une oie. » « J’ai sondé la soupe. »
H L’oie, c’était vrai.
N Un silence. Une plaque craque, quelque part, sans conviction.
H@sad Ma mère m’a dit un jour : « Tu parles à la glace parce qu’elle ne te quittera pas. » Je lui ai répondu qu’elle fondait, la glace. Elle m’a dit : « Justement, tu n’auras pas à demander qui est parti. »
H Là, il y a quelqu’un dans l’eau et je n’entends pas de craquement. Alors je suis obligée de demander. Je n’ai pas l’habitude. Est-ce que… ça tient ? Toi et moi. Pas tactiquement.`,
      q2: 'Elle a retiré son bonnet. Ses cheveux gèlent debout. C’est la question la plus sérieuse qu’on vous ait posée avec une tête pareille.',
      a2: ['« Ça tient »', `
P Ça tient.
H Tu n’as pas sondé.
P Vas-y. Sonde.
N Elle traverse le bassin : trois brasses inutiles, on y a pied. Elle pose ses deux doigts sur votre sternum, toc, toc, et colle son oreille à la place. Vous ne répondez de rien, côté cœur, à ce moment-là, mais elle hoche la tête.
H@warm Plein. Épais. Pas une fissure.
N Le baiser a un goût de neige fondue et de soufre, ce dont vous rirez plus tard. La vapeur se referme. L’aurore, qui est une amie, passe au magenta et ne raconte rien.`],
      b2: ['« Ça tient, mais autrement »', `
P Ça tient. Comme des amis. Pas plus loin.
N Vous ne la voyez pas, dans la vapeur. Vous entendez l’eau. Puis :
H Épaisseur ?
P Quarante centimètres. On peut y faire passer un camion.
H@quiet C’est beaucoup. Je connais des mariages à douze.
N Elle remet son bonnet. Quand la brume se lève, elle est assise à côté de vous, une fesse sur la même pierre, et vous tend un quignon de pain qu’elle tenait à l’abri, on préfère ne pas savoir comment.
H@amused Merci de m’avoir dit où était le bord. C’est toujours là qu’on se noie.`],
      end: `
N La sortie est un drame en trois actes : moins vingt-deux, pieds nus, une serviette gelée comme une planche. Astrid court. On ne l’avait jamais vue courir.
H PORTE ! PORTE PORTE PORTE !
N Devant le poêle, elle enfile quatre chandails et retrouve son visage d’enterrement.
H Rapport : l’eau tiède n’est pas un ennemi.
?1a Rapport : je flotte. Ne l’écris pas. Mais je flotte.
?1b Rapport : le marteau a survécu sans moi. C’est un peu vexant pour tout le monde.
P On y retourne ?
H@warm Demain. Je laisserai le bonnet.
?bougies-de-skadi.2b Par la fenêtre, le ciel fait un pli vert, inutile et superbe. « Elle nous dit bonsoir », traduit Astrid. Vous lui demandez comment elle le sait. « Elle est très bavarde. »`,
      pause: ['Sortir de l’eau avant la question suivante', `
H Bien vu. Au bout de vingt minutes, on ramollit et on dit des vérités.
N Elle vous lance la serviette. Elle vous touche en plein front, avec un bruit de vaisselle.`]
    },

    // -------------------------------------------------------------------- KATYA
    {
      id: 'rapport-de-nuit', hero: 'katya', title: 'Rapport de nuit nº 412', subtitle: 'Pendant la campagne · balise nord',
      summary: 'Katya émet un rapport toutes les nuits depuis plus d’un an. Personne ne lui a dit que la fréquence était morte.',
      map: 1, view: [0, 0, 2], music: 'quiet-noir',
      open: `
H Ici balise nord. Rapport quatre cent douze. Température : moins trente et un. Visibilité : on voit le noir très bien. Moral : j’ai fini la deuxième manche.
N Elle relâche le bouton. L’émetteur grésille, puis rien. Katya Moroz attend une minute, montre en main, avant de reposer le micro et de reprendre son tricot.
H Entrez. Vous avez toussé dans l’escalier, sinon je vous tuais. C’est une expression. En partie.
P À qui parles-tu ?
H Au quartier général d’Anadyr. Ils n’accusent pas réception. Ils n’ont jamais été très chaleureux.
N Il fait bon, dans la balise : trois mètres sur trois, une lampe verte et magenta, un lit fait au carré. Des écharpes pendent partout. Une vingtaine, peut-être.
N Vous savez, vous. C’était dans le dossier : Anadyr a fermé. Cela fait treize mois.`,
      q1: 'Le micro pend à son crochet. Elle vous tend un bout de laine à tenir, sans vous demander votre avis.',
      a1: ['Lui dire la vérité sur Anadyr', `
P Katya. Le quartier général est fermé. Depuis treize mois. Il n’y a plus personne.
N Les aiguilles ne ralentissent pas. Un rang. Puis un autre.
H Je sais.
P Tu sais ?
H Au rapport deux, ils répondaient. Au rapport trois, plus. J’ai de l’instruction, j’ai tiré les conclusions.
H@quiet Merci de l’avoir dit. Les trois inspecteurs avant vous sont restés dîner et ont regardé leurs chaussures.`],
      b1: ['Prendre le micro et répondre', `
N Vous pressez le bouton. Vous parlez vers le mur, à deux mètres d’elle, d’une voix d’administration.
P Ici Haven. Rapport quatre cent douze bien reçu. Beau travail pour la manche.
N Les aiguilles s’arrêtent. Dans l’appareil, il n’y a que votre propre souffle, avec un léger écho. Katya regarde le poste. Elle ne vous regarde surtout pas, vous.
H Haven. Répétez la dernière phrase. Friture sur la ligne.
P Beau travail pour la manche.
H@warm …Reçu.`],
      mid: `
N Elle vous sert quelque chose dans un couvercle. C’est chaud. L’identité du liquide relève du secret militaire.
H On me croit folle. Je ne le suis pas. Je vais vous expliquer la sentinelle. C’est un métier où il ne se passe rien, et où il faut que quelqu’un puisse le dire. « Rien à signaler. » Si personne ne le dit, alors il ne s’est pas passé rien. Il s’est passé… un trou.
H Mes camarades sont partis par le dernier avion. Il y avait onze places. Nous étions douze. On a tiré à la courte paille. J’ai tenu les pailles.
P Tu as triché.
H@amused J’ai fait mon devoir avec dextérité.
N Les écharpes, au plafond, remuent dans l’air chaud. Vous comptez enfin. Vingt-deux. Deux par personne, avec des initiales.
H@sad Pour quand ils reviendront. Au cas où ils en perdraient une.`,
      q2: 'La lampe tremble : quelque chose de lourd marche sur la glace, dehors. Elle range ses aiguilles, bout à bout, dans l’étui du fusil.',
      a2: ['Demander à entendre le premier rapport', `
P Le numéro un disait quoi ?
H Pourquoi ?
P Parce que celui de demain, je l’écouterai. J’aimerais prendre depuis le début.
N Elle le sait par cœur. Elle le récite debout, au garde-à-vous, devant la porte : la température, le vent, et une phrase qui n’avait rien à faire dans un rapport, où il était question du bruit d’un avion et de la façon dont il devient petit.
H Voilà. Rapport un. Classé sans suite.
P Reçu.`],
      b2: ['Demander où est l’écharpe de la douzième', `
P Vingt-deux. Il en manque deux. Les tiennes.
H Je ne perds jamais rien.
P Tu en as une ?
N Elle ouvre la bouche. Elle regarde son cou dans la vitre noire : un col militaire, râpé, rien d’autre.
H@surprised …Voilà qui est embarrassant pour l’intendance.
N Vous prenez la laine qu’on vous a donnée à tenir. Vous montez les mailles, de travers. Elle vous corrige avec horreur jusqu’à l’alerte. Il y a quatre rangs. Elle les met dans sa poche de poitrine.`],
      end: `
N Dehors, le blizzard a une forme. Katya arme sa balise et enfonce sa chapka jusqu’aux sourcils.
H Consigne. S’il m’arrive quelque chose, vous dites : « rien à signaler ». J’y tiens.
P Il ne t’arrivera rien.
H@amused Alors c’est ce que nous signalerons.
?1a@amused Et vous le direz sans regarder vos chaussures. Je sais que vous en êtes capable.
?1b@amused Et vous le direz sur cette fréquence. Haven me paraît un correspondant sérieux.
N Avant d’ouvrir la porte, elle décroche une écharpe et vous la noue, trop serrée. Les initiales ne sont pas les vôtres.
H C’est un prêt. L’homme qui l’attend a le même nez que vous, en plus réussi.`,
      pause: ['Saluer et redescendre sans rien relever', `
H Compris. Discrétion. Attention à la sixième marche, elle me sert d’alarme.
N Vous évitez la sixième marche. En bas, à travers le plancher : « Complément au rapport quatre cent douze. Visite. Correcte. »`]
    },
    {
      id: 'samovar-de-la-tsarine', hero: 'katya', title: 'La Tsarine apprend le thé', subtitle: 'J+10 · Centrale Polaire, avec Cryo-Valkyr',
      summary: 'Tout ce que touche Cryo-Valkyr gèle, y compris le thé. Katya a décidé que c’était un problème d’intendance.',
      map: 1, view: [0, 100, 1.8], music: 'gothic-waltz', cast: { valkyr: { boss: 'cryo_valkyr' } },
      open: `
N Quatorzième tasse. Cryo-Valkyr la prend par l’anse, avec un luxe de précautions. Un petit bruit sec. Le thé est devenu un galet brun, d’une forme ravissante.
valkyr Encore.
H Rapport : quatorze tasses, quatorze pertes. L’ennemi ne montre aucun signe de fatigue.
valkyr@tense Vous vous moquez de moi, sentinelle ?
H Oui, Majesté. C’est inclus avec le thé.
N La Tsarine a posé son épée au vestiaire il y a dix jours. Elle a gardé la couronne de glace : on a essayé, elle ne s’enlève pas. La salle des conduits est devenue le salon le moins confortable du monde, et la souveraine du bastion s’y tient assise, genoux joints, au milieu de treize galets.
valkyr Je ne le fais pas exprès. On me donne une chose. Je me dis : « elle est chaude, elle va partir. » Et je la retiens.`,
      q1: 'Katya remplit la quinzième. Elle la pose devant vous, pas devant elle.',
      a1: ['Boire en décrivant le goût', `
N Vous buvez, à voix haute.
P Fumé. Un peu de confiture au fond. Ça brûle la langue, et ensuite ça descend, et… voilà. C’est fini.
valkyr@surprised Vous l’avez laissé finir.
P C’est là qu’il est bon.
valkyr Je n’ai jamais vu le fond d’une tasse. J’en possède neuf mille.
H Neuf mille tasses PLEINES ? Majesté, c’est une crise du logement.`],
      b1: ['Demander à la Tsarine la plus ancienne chose qu’elle ait gelée', `
P C’était quoi, la première ?
N L’air perd deux degrés. Katya pose une main sur le conduit, par réflexe.
valkyr@sad Un chien. Il était vieux. Il respirait mal. On m’a dit : « Il s’en va, il faut le laisser. » J’avais neuf ans, et j’ai répondu : « Non. »
valkyr Il est toujours dans la salle du fond. Il a l’air de dormir. Je lui apporte des nouvelles.
H …Comment s’appelle-t-il ?
valkyr@surprised Personne ne me l’a jamais demandé. Duc.`],
      mid: `
N Katya a sorti son tricot. C’est mauvais signe pour les gens et bon signe pour la conversation.
H Je vais vous parler franchement, il y a prescription. J’ai gardé une balise pour onze personnes qui n’étaient plus là. J’ai tricoté leurs écharpes en double. Je disais « au cas où ».
H En vérité je ne voulais pas qu’ils soient partis. Je voulais qu’ils soient en retard. C’est votre méthode, Majesté. Vous avez de plus gros moyens.
valkyr J’ai gelé un océan.
H@amused J’ai fait vingt-deux écharpes. Chacun son budget.
N Il y a un son. Aucun de vous ne le reconnaît d’abord : on dirait un glacier qui cherche ses clefs. La Tsarine rit. De la buée sort de sa bouche ; elle la regarde s’en aller, tend la main pour la reprendre… et la laisse.
valkyr@surprised Elle est partie.
H Oui.
valkyr Et je suis encore assise.`,
      q2: 'Il y a, au centre de la table, le samovar : cuivre, bouillant, vivant. Elle n’a encore jamais osé en approcher les mains.',
      a2: ['L’inviter à poser les mains sur le samovar', `
N Elle avance les paumes. Le cuivre gémit, se couvre de fleurs blanches. Katya ouvre le tirage à fond. Le givre recule, revient, recule. Trois minutes de guerre civile sur vingt centimètres de métal.
H Ne tirez pas. Ne poussez pas. Laissez-le être chaud, c’est son métier.
N Et cela tient : une main bleue, un ventre de cuivre, une goutte qui roule, ni glace ni vapeur.
valkyr@quiet Il ne me quitte pas parce que je le serre. Il reste parce que… il a du charbon.
H C’est exactement cela, Majesté. Donnez du charbon. Les gens, c’est pareil.`],
      b2: ['Proposer qu’on aille dire au revoir à quelqu’un', `
P Il y a peut-être quelqu’un, dans la salle du fond, qu’on pourrait laisser partir. Quand vous voudrez. Pas forcément aujourd’hui.
N Un très long moment. Un conduit ronfle.
valkyr Aujourd’hui.
N Vous y allez à trois. Katya porte la lampe. Il est couché sur un coussin de velours, le museau blanc. La Tsarine s’agenouille, dit quelque chose, ouvre la main. Il n’y a presque rien : un soupir, une oreille qui retombe comme il faut.
N Katya dénoue l’écharpe de son propre cou et la dépose sur lui. Puis elle se met au garde-à-vous. « Duc, dit-elle. Rien à signaler. »`],
      end: `
N La seizième tasse arrive. La Tsarine la prend à deux mains. On entend l’horloge. Personne ne regarde, tout le monde regarde.
N Elle boit. Une gorgée, liquide, tiède, vraie. Elle avale de travers. Elle tousse comme une fille de ferme.
valkyr@surprised C’est AMER !
H@amused Voilà pourquoi il y a de la confiture. Rapport : l’ennemi a bu.
?1a@amused Voilà pourquoi il y a de la confiture. Finissez. Il y a un fond, on m’a dit que c’était le meilleur endroit.
?1b@amused Voilà pourquoi il y a de la confiture. Mon premier chien aussi détestait l’amertume. Je vous raconterai.
valkyr Reviendrez-vous demain ? Je ne vous retiens pas. Je… demande.
H Demain, seize heures. Et si je suis en retard, Majesté, ce sera seulement un retard.
?rapport-de-nuit.1b Sur le chemin du retour, Katya s’arrête, la main sur votre bras. « Haven. Message personnel. La manche était très bien, mais l’écho, dans la pièce, je l’avais reconnu. Merci d’avoir gardé votre sérieux. »`,
      pause: ['Reposer votre tasse, encore chaude', `
valkyr Vous partez. …Bien. Très bien. Je m’exerce.
H Elle s’exerce, Commandant. Ne vous retournez pas trop vite, ça l’aide.
N Vous comptez jusqu’à dix avant la porte. À sept, un petit bruit sec. « Dix-sept », soupire Katya.`]
    },
    {
      id: 'chalet-boreal', hero: 'katya', title: 'La permission', subtitle: 'J+27 · Chalet Boréal',
      summary: 'Première permission de Katya en six ans. Elle a établi un planning, dont vous occupez une case.',
      map: 0, view: [0, 100, 2.1], music: 'intimate-gothic',
      open: `
N Planning affiché sur la porte du chalet, au crayon : « 08 h : lever. 08 h 10 : s’ennuyer. 12 h : soupe. 12 h 30 : s’ennuyer (bis). 19 h : le Commandement. »
H Vous avez deux minutes de retard. J’ai failli m’amuser sans vous.
P Tu as fait quoi, de ta journée ?
H J’ai surveillé un écureuil. Il n’a rien tenté.
N Elle est en gros chandail et pantoufles de feutre. Les bottes sont près de la porte, lacées, pointes vers la sortie. Au-dessus du poêle, une petite radio de campagne, éteinte. Vous remarquez surtout qu’il n’y a plus d’écharpes nulle part.
P Elles sont où ?
H Postées. Vingt-deux colis. J’ai trouvé les adresses, ce n’était pas bien difficile. Il suffisait de vouloir. Neuf ont répondu.
H@quiet Le plus jeune a deux enfants. Il m’a écrit : « Nous savions, pour les pailles. »`,
      q1: 'La neige ferme les fenêtres une à une. Sur le planning, après dix-neuf heures, il n’y a rien. Pas même « s’ennuyer ».',
      a1: ['Compléter le planning avec elle', `
N Vous prenez le crayon.
P « 19 h 05 : dîner. »
H Il y a du hareng. « 19 h 06 : regretter le hareng. »
P « 20 h : cartes. »
H « 20 h 10 : la sentinelle gagne. 20 h 11 : contestations. »
N La feuille se remplit. Arrivé à minuit, le crayon ralentit. Vous le posez. Elle le range dans son chignon sans quitter la case des yeux, avec un air d’état-major devant une carte incomplète.`],
      b1: ['Tourner ses bottes dans l’autre sens', `
N Sans un mot, vous allez jusqu’à la porte. Vous prenez les bottes, vous les faites pivoter : pointes vers le poêle.
N Katya n’a pas bougé. Il y a, dans la pièce, un silence de démineur.
H Six ans que je dors les bottes vers la porte.
P Je peux les remettre.
H@surprised …Non. Attendez. Je regarde quel effet cela fait.
N Cela fait l’effet de deux bottes un peu bêtes, qui auraient froid aux semelles. Elle se met à rire, d’abord sans bruit.`],
      mid: `
N On a mangé le hareng, et regretté le hareng. Le poêle craque. Dehors, l’aurore passe et repasse, l’air de chercher une rue.
H J’ai un aveu professionnel. Je ne sais pas parler la nuit sans appuyer sur un bouton.
P Tu parles, là.
H Je tiens la salière.
N C’est exact. Elle tient la salière à hauteur de la bouche, le pouce sur le bouchon. Elle s’en rend compte, elle ne la repose pas.
H@tense Alors, avec votre permission. Ici chalet boréal. Rapport numéro un. Température : trop chaude. Visibilité : excellente, malheureusement. J’ai devant moi quelqu’un qui répond quand j’émets. J’avais pris l’habitude du contraire, c’était triste mais simple.
H La sentinelle signale… un mouvement. Dans sa poitrine. Non identifié. Identifié. Elle demande des instructions. Elle précise que « pas ce soir » est une instruction parfaitement claire. Terminé.
N Elle relâche le bouchon. Une minute, montre en main. Il tombe un peu de sel.`,
      q2: 'Il y a une poivrière. Elle est à portée de votre main.',
      a2: ['Prendre la poivrière : « Autorisation d’approcher »', `
P Ici Haven. Mouvement confirmé de ce côté aussi. Autorisation d’approcher. Terminé.
H@surprised …Répétez. Friture.
P Il n’y a pas de friture.
H@warm Non. Je voulais l’entendre deux fois.
N Elle pose la salière, puis la montre à côté, cadran vers le bois. Elle contourne la table au pas, très droite, et les deux derniers mètres ne sont plus réglementaires du tout. Le planning tombe du mur ; il paraît qu’on l’a retrouvé au matin, sous une pantoufle.
N Extinction des feux. Le reste du rapport est classé.`],
      b2: ['Prendre la poivrière : « Pas ce soir, mais restez à l’écoute »', `
P Ici Haven. Rapport reçu et compris. Pas ce soir. Pas de cette façon. Mais la fréquence reste ouverte, toutes les nuits. Terminé.
N La minute passe. Elle hoche la tête, très lentement, et vous voyez ses épaules redescendre au niveau du chandail.
H Reçu, Haven. « Toutes les nuits. » Je le note en gros.
P Déçue ?
H@amused Une réponse claire en moins d’une minute ? J’ai attendu Anadyr treize mois. C’est la plus belle liaison de ma carrière.
N Elle vous passe le dernier hareng, qu’elle cachait. C’est une preuve d’amitié, ou bien une vengeance.`],
      end: `
N Le matin met du bleu dans le givre des vitres. Katya chausse ses pantoufles et se plante devant la radio de campagne. Elle l’allume. Elle prend le vrai micro.
H Ici Katya Moroz. Rapport quatre cent quarante-huit. C’est le dernier.
N Elle cherche ses mots. L’écureuil, dehors, ne tente rien.
H@quiet Il s’est passé quelque chose. Terminé.
?1a@quiet Il s’est passé quelque chose. Ce n’était pas au planning. Terminé.
?1b@quiet Il s’est passé quelque chose. Mes bottes regardent le poêle. Terminé.
N Clic. Puis, parce que la vie est mal faite, ou très bien, l’appareil grésille. Une voix d’homme, lointaine, avec des enfants derrière : « Balise nord ? On vous reçoit. L’écharpe gratte. »
?samovar-de-la-tsarine.2a À seize heures, on frappe. C’est la Tsarine, un seau de charbon au bras, l’air intimidé. « Je n’ai rien gelé en chemin, annonce-t-elle. J’ai apporté de quoi rester. »`,
      pause: ['Inscrire « bonne nuit » sur le planning et rentrer', `
H « 21 h : bonne nuit. » C’est précis. J’apprécie la précision.
N Elle vous éclaire jusqu’au sentier. Verte, magenta, verte. Vous mettez un moment à comprendre qu’elle vous dit au revoir en morse.`]
    },
    // ================================================================ PALAIS MÉCANIQUE
    // ------------------------------------------------------------------ VIVIENNE
    {
      id: 'soupape-de-sincerite', hero: 'vivienne', title: 'Soupape de Sincérité, modèle II', subtitle: 'Pendant la campagne · Fonderie Impériale',
      summary: 'Lady Gearhart vous présente son invention la plus gênante : elle siffle quand on ment.',
      map: 0, view: [0, 0, 1.9], music: 'quiet-industrial',
      open: `
H Par mes boulons, c’est vous ! Reculez, avancez, tenez ça, ne tenez surtout pas ça.
N Le bureau de Lady Vivienne Gearhart est un ancien monte-charge. Elle l’a retrouvé tel qu’elle l’avait laissé, le jour où elle a claqué la porte du palais, hamac compris. Au centre, sur une nappe en dentelle trouée par les acides, siège un appareil de cuivre avec une trompe et deux poignées.
H Soupape de Sincérité, modèle deux. On tient les poignées, la pression sanguine fait le reste. Si vous mentez, elle siffle.
P Et le modèle un ?
H@tense Il a explosé pendant un dîner. Mon éditeur venait de me féliciter.
N Elle dit cela en s’essuyant les mains sur une robe qui a coûté une maison. Le titre est neuf : la plaque sur la porte a encore son papier de protection.
H La Duchesse prétendait qu’on ne peut pas tenir la fonderie sans espions. Je lui répondrai avec ceci. Je vous demande une minute, le temps d’un essai loyal.`,
      q1: 'Les poignées sont tièdes. La trompe vous regarde. Vous avez soudain le sentiment d’avoir beaucoup menti dans votre vie.',
      a1: ['Prendre les poignées', `
P Je n’ai pas peur de cette machine.
N Fiiiiiiit.
H@amused Splendide ! Continuez !
P Votre bureau est très bien rangé.
N FIIIIIIIIT. Une ampoule éclate.
P J’ai confiance en vous.
N Rien. La trompe reste muette. On entend goutter un robinet. Vivienne tapote le manomètre, une fois, deux fois.
H@surprised Elle est bloquée ? …Elle n’est pas bloquée.`],
      b1: ['Lui proposer de passer en premier', `
P L’inventrice d’abord.
H C’est un usage barbare. Bon. Je m’appelle Vivienne Gearhart.
N Fiiit.
N Elle devient de la couleur de son manteau. Vous attendez. Elle ne lâche pas les poignées, par orgueil d’ingénieur.
H@tense Vivienne Cogg. Ma mère décrassait les chaudières, ici, deux étages plus bas. « Gearhart » était écrit sur la cuve. J’ai trouvé que ça sonnait.
N Silence de la trompe. Un silence de haute précision.`],
      mid: `
N Le plancher vibre : on teste les pistons du grand hall. Elle ne s’en aperçoit pas plus que d’un battement de cœur.
H On m’a faite Lady l’an dernier. Pour la turbine. Le jour de la cérémonie, on m’a demandé d’entrer par la grande porte. Je ne savais pas où elle était. J’avais travaillé ici quinze ans.
H@sad J’en ai conçu un certain style. Des phrases avec des bras. Les gens aiment beaucoup. Ils viennent, je fais siffler des choses, ils applaudissent. Et le soir je descends voir la cuve, je lui dis « bonsoir, maman », parce que c’est encore elle qui a la meilleure conversation.
P Elle est…
H Vivante ! Par la vapeur, oui ! Elle tient une pension à la mer. Elle dit simplement qu’elle ne remettra pas les pieds dans un endroit où l’on entre par devant.
N La trompe émet un son bizarre. Ni un sifflement, ni un silence : une sorte de soupir.
H@surprised Je ne l’ai pas conçue pour faire ça.`,
      q2: 'On frappe : un contremaître annonce les premiers automates sur la passerelle. Vivienne regarde sa robe, puis la combinaison pendue au clou.',
      a2: ['Décrocher la combinaison et la lui tendre', `
N Vous la lui lancez. Elle l’attrape comme on attrape une amie sur un quai. Vous vous tournez vers le mur pendant qu’elle se bat avec les boutons ; on entend « corbleu », « fichu busc », puis une fermeture éclair.
H Alors ?
P La machine va siffler si je dis que la robe vous allait mieux.
H@warm Alors ne dites rien, elle adore ça.
N Sur la poche de poitrine, au fil rouge usé, on lit : COGG.`],
      b2: ['Lui dire de garder la robe et de retrousser les manches', `
P Gardez la robe. Déchirez les manches.
H@surprised Elle est de chez Worthing !
P Et vous êtes d’en bas. Qu’ils voient les deux.
N Crac. Crac. Elle l’a fait. Ses bras sont ceux de quelqu’un qui a serré des écrous avant d’apprendre à lire. Elle passe une ceinture d’outils par-dessus la soie.
H@amused Par ma mère. Je me ressemble. C’est très désagréable, j’adore.`],
      end: `
N Dans le hall, une alarme de cuivre entonne une marche. Vivienne prend son canon à vapeur sous le bras, la soupape sous l’autre.
P Vous l’emportez au combat ?
H Bien entendu ! Si la Duchesse nous propose une trêve, je veux l’entendre siffler.
?1a Bien entendu ! C’est la première machine qui m’ait dit une chose agréable. « Je vous fais confiance. » Et pas un souffle.
?1b Bien entendu ! Elle sait mon vrai nom. On ne laisse pas traîner un témoin pareil.
N Dernier essai, sur le seuil. Elle empoigne une poignée, et vous regarde.
H Je suis absolument certaine que nous allons gagner.
N Fiiiiit.
H@amused …Allons-y quand même.`,
      pause: ['Lâcher les poignées avant la question suivante', `
H Droit au silence ! Inscrit au mode d’emploi, page une. Je l’ai écrit moi-même après le dîner.
N Elle recouvre la trompe d’un mouchoir. Dessous, très bas, l’appareil fait un petit bruit satisfait.`]
    },
    {
      id: 'the-chez-valva', hero: 'vivienne', title: 'Guerre froide au buffet', subtitle: 'J+4 · avec la Duchesse Valva',
      summary: 'La Duchesse vaincue invite Vivienne à un thé. L’étiquette compte cent seize règles, et toutes peuvent tuer.',
      map: 0, view: [100, 0, 1.8], music: 'gothic-waltz', cast: { valva: { boss: 'duchess_valva' } },
      open: `
N Cent seize couverts ont été dressés pour trois personnes. La Duchesse Valva préside, gants de cuir jusqu’au coude ; sous le cuir, on entend respirer deux pistons.
valva Ma chère Gearhart. Vous avez trouvé la porte. Par devant, cette fois. Quel progrès.
H Votre Grâce. Vous avez trouvé une chaise. Après votre chute, je craignais que vous n’en brisiez une.
N Votre place est au milieu. Quelqu’un vous a servi une assiette vide, avec trois fourchettes. L’une des trois est un piège.
valva Du lait ?
H Après l’eau.
valva@surprised Tiens. Qui vous a appris cela ?
H@tense Une femme qui lavait vos tasses.`,
      q1: 'Le sucrier avance vers vous, poussé par un doigt ganté. C’est à vous de jouer, et vous n’avez pas lu les cent seize règles.',
      a1: ['Prendre la mauvaise fourchette, exprès', `
N Vous prenez la plus petite. Vous remuez votre thé avec. Un domestique mécanique tombe en panne d’émotion.
valva Commandant… C’est la fourchette à escargots.
P Elle remue bien.
N Le cuir craque. On croit d’abord que la Duchesse va broyer la table. En fait elle est secouée, sans un bruit, par un fou rire, et elle lutte contre comme on lutte contre un sanglier.
valva@amused Vingt ans ! Vingt ans que je rêve que quelqu’un le fasse !`],
      b1: ['Demander à quoi servent cent seize règles', `
P Cent seize, c’est beaucoup. À quoi elles servent ?
valva À savoir qui n’en connaît que cent quinze.
N C’est sorti trop vite. C’est vrai, et c’est laid, et elle l’entend aussitôt.
valva@tense …Mon mari les avait affichées dans ma chambre. J’étais fille de maréchal-ferrant. Il m’interrogeait au petit déjeuner.
H@surprised De maréchal-ferrant ?
valva Les pistons, ma chère. D’où croyez-vous que je les tienne ? J’ai forgé avant de danser.`],
      mid: `
N Le thé refroidit, la guerre aussi. Valva ôte un gant. L’avant-bras est de laiton, magnifiquement gravé ; il y a de la suie au creux du poignet, une vieille, une qui ne part pas.
valva On m’avait faite Maîtresse de Forge pour le titre. Le jour, je posais. La nuit, je redescendais nourrir les fours, gantée, afin que nul ne le sache. Je croyais servir une Reine, j’entretenais un ressort. Et vous êtes venue. Je vous ai trouvée vulgaire, Gearhart. Votre canon. Vos cris.
H Et moi, je vous ai trouvée parfaite. J’aurais voulu vous pousser dans un bac de graisse.
valva Vous m’avez poussée dans un bac de graisse.
H@amused Oui. C’était très bien.
N Un temps. Valva fait tourner sa tasse, juste assez pour qu’on voie qu’elle est ébréchée. Toutes les tasses du palais le sont, du côté qu’on tourne vers soi.
valva@sad Vous savez ce que j’ai pensé, dans la graisse ? « Personne ne regarde. » J’y suis restée un moment de plus que nécessaire.`,
      q2: 'Il reste un éclair au chocolat. Un seul. Aux termes de la règle 77, il désigne le vainqueur.',
      a2: ['Couper l’éclair en trois avec la fourchette à escargots', `
N Le résultat est un carnage. Chacune reçoit un tiers informe, dans une assiette pour cent seize.
valva La règle 77…
P Elle est morte. Mangez.
N On mange. On a de la crème au menton. À la fin, c’est Valva qui, la première, se lèche le pouce ; il rend un petit son de cloche.
H@warm Bienvenue en bas, Votre Grâce.
valva Je connais le chemin. J’y suis née. C’est juste que l’escalier était long à redescendre.`],
      b2: ['Donner l’éclair au domestique mécanique', `
N Vous vous levez, vous le portez à l’automate en livrée. Il le prend. Ses optiques cliquettent. Il n’a pas de bouche.
valva Il ne peut pas le manger.
P Il l’a servi pendant combien de temps ?
valva Onze ans.
N L’automate tient l’éclair devant lui, à deux mains, comme une décoration. Lorsqu’on lui demande s’il désire autre chose, il répond : « Le regarder encore un peu. »
H@quiet …Votre Grâce, j’aurais besoin d’une forgeronne. Pour lui faire une bouche. Vous auriez un nom à me recommander ?
valva@surprised J’aurais… oui. Oui, je crois.`],
      end: `
N On se quitte sur le perron. L’étiquette voudrait trois révérences. Valva tend la main nue, celle de laiton. Vivienne la serre ; toutes deux forcent un peu, par principe, puis beaucoup.
valva Lundi, je rallume la petite forge. On y entre par la cour.
H J’apporterai le bac de graisse.
?1a J’apporterai la fourchette à escargots. Elle a fait ses preuves comme outil diplomatique.
?1b J’apporterai du charbon. Et si vous récitez une règle, une seule, je siffle.
valva@amused Gearhart. Vous avez de la crème sur le titre.
N Elle s’essuie d’un revers de manche, devant tout le monde.
?soupape-de-sincerite.1b « Cogg, corrige-t-elle. Ma mère lavait vos tasses, elle s’appelait Cogg. » La Duchesse s’incline alors, pour de bon, plus bas que pour n’importe quelle reine. « Elle rinçait très bien », dit-elle. Et c’est, on le voit, le plus grand compliment qu’elle connaisse.`,
      pause: ['Invoquer la règle qui permet de quitter la table', `
valva La règle 12. Vous l’avez apprise ?
P Je l’ai devinée.
H Emmenez-moi ! …Non. Restons. J’ai encore deux insultes, et elles sont prêtes.
N Vous sortez à reculons. C’est la règle 13, paraît-il.`]
    },
    {
      id: 'grande-porte', hero: 'vivienne', title: 'Monte-charge pour deux', subtitle: 'J+17 · entre deux étages du Palais',
      summary: 'Vivienne vous invite au bal de l’Empire. Le monte-charge s’arrête à mi-chemin, et elle jure que c’est un hasard.',
      map: 1, view: [100, 100, 2], music: 'warm-synth',
      open: `
N Clonk.
H Oh. Flûte. Nous voilà coincés.
P Tu as tiré sur un levier.
H Absolument pas.
N Au mur, sous un drap, quelque chose fait : fiiiiit.
H@tense …Je l’avais mise là pour décorer.
N Entre deux étages, par la grille, on voit d’un côté le grand escalier, les robes, les lustres ; de l’autre, par en dessous, la chaufferie, trois ouvriers et un chat. On entend les deux musiques à la fois. Elles sont presque dans le même ton.
H Très bien. J’ai saboté mon propre monte-charge. Voici l’invitation : « Lady Gearhart et son cavalier ou sa cavalière. » Par la grande porte. On va nous annoncer. J’en ai des sueurs de chaudière.`,
      q1: 'Elle porte la robe de chez Worthing. Quelqu’un a recousu les manches, avec du fil rouge et de l’amour, mais sans le moindre talent.',
      a1: ['Soulever le drap et poser vos mains sur la soupape', `
N Vous prenez une poignée. Vous lui tendez l’autre.
P Tu n’es pas obligée d’y aller.
N Silence de cuivre.
P Tu y serais magnifique.
N Silence.
P Je danse très bien.
N FIIIIIIIIIIIT.
H@amused Ah ! Ah ! Merci. J’avais besoin de cela. Par tous mes joints, j’ai cru que tu n’avais aucun défaut, j’allais descendre à pied.`],
      b1: ['L’interroger sur les coutures', `
P C’est toi, les manches ?
H C’est maman.
P Je croyais qu’elle ne remettrait jamais les pieds ici.
H@warm Elle est venue par la chaufferie. Elle a dit : « Je ne rentre pas, je livre. » Elle a cousu ça debout, en m’expliquant que la soie, c’est comme les gens, ça ne pardonne pas mais ça s’arrange.
N Elle caresse le fil rouge du pouce. Il y a un nœud énorme près du coude. Elle l’a sûrement montré à tous ses ingénieurs.`],
      mid: `
N En haut, un huissier appelle des noms avec des « de ». En bas, le chat a trouvé une saucisse.
H Voilà où j’habite, tu sais. Pile ici. Trop haut pour eux, trop bas pour les autres. J’ai passé un an à faire l’aller-retour en criant pour qu’on ne remarque pas l’ascenseur.
H@quiet Je n’ai pas crié depuis cinq minutes. Tu as remarqué ?
P Oui.
H D’ordinaire, quand j’arrête, les gens regardent l’heure.
N Elle s’adosse à la paroi. Sans les grands gestes, elle prend moins de place et on la voit davantage. Elle a une brûlure ancienne au poignet, en forme de virgule.
H@tense Je vais te dire une chose, et je vais la dire les mains sur cet engin, afin qu’il y ait un témoin. J’ai bien coincé ce monte-charge parce que j’ai peur du bal. Mais aussi parce que j’avais envie d’être quelque part avec toi où personne ne nous annonce.
N La trompe ne dit rien. Elle ne dit rien avec une insistance presque indiscrète.`,
      q2: 'Deux leviers. Le rouge monte, le noir descend. Elle n’a posé la main sur aucun. « Et il y a l’arrêt d’urgence, ajoute-t-elle. Il marche dans tous les sens. »',
      a2: ['Ne toucher à aucun levier', `
P On n’est pas si mal, entre deux étages.
N Fiiit ? Non. Rien.
H@surprised Tu l’as entendue ? Elle n’a rien dit !
P J’ai entendu.
H@warm Alors je t’en prie, embrasse-moi avant que je me remette à parler, je sens que ça revient, j’ai une théorie sur les…
N La théorie est perdue pour la science. Le drap retombe sur la trompe ; par délicatesse, sans doute. La valse d’en haut et l’accordéon d’en bas finissent par s’accorder, et le monte-charge oscille un peu, sans aller nulle part.`],
      b2: ['L’accompagner au bal, et rien de plus', `
P Je t’accompagne au bal avec joie. En toute amitié. Je préfère te le dire tenue comprise.
N Vous l’avez dit une main sur la poignée. La trompe se tait. Vivienne regarde l’appareil, puis vous, et souffle par le nez, longuement : une bonne grosse purge, de celles qui sauvent les chaudières.
H Reçu cinq sur cinq. Pas de sifflet. Tu n’imagines pas le luxe, un non qui ne siffle pas.
P Ça va ?
H Très bien !
N Fiit.
H@amused …Assez bien. Ça ira tout à fait bien vers le deuxième buffet.
N Silence.`],
      end: `
N Elle finit par actionner un levier. Le rouge. Puis, une seconde plus tard, le noir. Le monte-charge se met à vibrer d’indécision.
H J’ai une idée. Elle est très mauvaise.
N L’idée consiste à ouvrir les deux grilles. Ce soir-là, l’Empire danse sur le grand escalier, et la chaufferie aussi. On annonce d’abord, à la porte de devant, « Madame Cogg mère », qui ne voulait pas entrer et que huit chauffeurs portent sur une chaise.
H@warm Et Lady Gearhart, avec la personne qu’elle a coincée exprès. Fais-le crier par l’huissier. Mot pour mot.
?1a@warm Et Lady Gearhart, avec quelqu’un qui danse très mal, c’est prouvé par la mécanique. Fais-le crier.
?1b@warm Et ces manches ! Annoncez les manches ! Elles sont de chez Maman !
?the-chez-valva.2b Près du buffet, un domestique d’acier mord pour la première fois dans un éclair au chocolat. Une Duchesse en tablier surveille les soudures. Il mâche. Il réfléchit. Il en reprend.`,
      pause: ['Actionner l’arrêt d’urgence, pour souffler', `
H Tu vois ? Dans tous les sens. C’est ma plus belle pièce.
N Le monte-charge se pose en douceur à la chaufferie. Quelqu’un vous sert un bouillon. Le bal, là-haut, commence en retard, comme toujours.`]
    },

    // ------------------------------------------------------------------ CLARISSE
    {
      id: 'gant-gauche', hero: 'clarisse', title: 'Le gant qui a de l’avance', subtitle: 'Pendant la campagne · établi des passerelles',
      summary: 'La main mécanique de Clarisse répare des choses toute seule. Ce matin, elle a réparé votre montre sans prévenir.',
      map: 1, view: [0, 0, 2.1], music: 'playful-stealth',
      open: `
H Rends-la. Rends-la tout de suite. (Pardon, pas toi. Elle.)
N « Elle », c’est la main. Une griffe de laiton à cinq doigts et onze articulations, fixée au bras gauche de Clarisse. Elle tient votre montre, la retourne, l’ouvre. Clarisse, à l’autre bout du bras, a l’air de promener un chien trop fort.
P Elle fait ça souvent ?
H Quand elle s’ennuie. Ou quand je m’ennuie (c’est difficile à dire, on partage). Ta trotteuse accroche, elle l’a entendue quand tu as passé la porte… enfin, l’endroit de la porte, enfin, entendue. Tu veux que je lui dise d’arrêter ? Elle arrêtera. Si je le dis fort.
N Tac. Tac. Tac. La griffe referme le boîtier, le fait briller contre son épaule et vous le rend, à plat, avec délicatesse.
H@amused Elle t’aime bien. Elle a cassé celle du général.`,
      q1: 'Elle n’a pas arrêté de parler depuis que vous êtes là. La main, elle, vous examine de près. Un doigt tapote.',
      a1: ['Serrer la main de laiton', `
P Bonjour. On ne nous a pas présentés, je crois. Merci pour la montre.
N Vous tendez la vôtre. La griffe marque un temps, puis se referme autour, millimètre par millimètre, comme si vous étiez une coquille d’œuf.
H@surprised Personne ne lui serre la… Les gens me serrent l’autre. Ils font le tour.
N Elle a cessé de parler. Cela dure bien deux secondes, et il semble que ce soit une première.`],
      b1: ['Demander à Clarisse comment elle va, elle', `
P Et toi ? Comment ça va ?
H Moi ? Ça va, elle est graissée, le ressort trois fait un peu…
P Pas la main.
H@surprised Ah. (Attends.) …Ah. J’ai froid aux pieds, je n’ai pas mangé, et j’ai peur du boucan que ça va faire tout à l’heure. Tiens. C’est drôle. J’avais la liste complète, elle attendait juste derrière.`],
      mid: `
N Sur les étagères il y a des centaines de petites choses qui bougent. Elle passe devant, touche l’une, l’autre, sans regarder. Chacune change de ton.
H J’entends avec les doigts. C’est idiot à expliquer. Une horloge qui va mal, c’est comme quelqu’un qui sourit trop. J’ai appris chez un maître qui ne parlait pas. Il me donnait une montre, il montrait une chaise. Je restais là jusqu’à ce que je comprenne. Une fois ça a duré deux jours. (J’avais onze ans, ce n’est pas une histoire triste, il y avait des tartines.)
H@quiet L’accident, c’était une presse. C’est moi qui avais dit que tout allait bien. Je parlais. Je parlais tellement que je ne l’ai pas entendue grincer.
N La griffe s’est posée sur l’établi. Elle ne tapote plus.
H Je me suis fait celle-ci toute seule, avec la droite. Elle est plus maligne que moi. Elle entend ce que je n’écoute pas. Alors quand elle prend une montre sans demander… en général, elle a raison. C’est très vexant.`,
      q2: 'La main vient de saisir quelque chose dans la caisse des obus. Un détonateur. Elle le tend vers Clarisse. Clarisse rit et veut le remettre.',
      a2: ['Lui dire d’écouter la main', `
P Attends. Elle ne joue pas.
N Clarisse s’arrête. Vraiment. On voit la parole refluer, comme la mer. Elle approche le détonateur de sa joue, ferme les yeux.
H …Il est monté à l’envers. Toute la caisse. Quelqu’un du bastion nous les a montés à l’envers.
N Un long frisson. Quarante obus. Elle passe le reste de l’heure à les corriger, en silence, à deux mains, et l’on ne sait plus du tout laquelle guide l’autre.`],
      b2: ['Prendre le détonateur et le lui faire écouter', `
N Vous le tenez contre son oreille, l’autre paume sur son épaule.
P Ne dis rien. Qu’est-ce qu’il raconte ?
H Il ne racont… Oh. OH. Oh, le petit menteur.
N Elle vous attrape le poignet, elle vous le colle contre le métal. Vous ne sentez d’abord que du froid. Puis, tout au fond, un tremblement minuscule, à contre-sens.
H@warm Tu l’as ? Tu l’as ! Tu entends avec les doigts ! (Je le savais, tu as une bonne peau pour ça.) Aide-moi. Il y en a trente-neuf autres.`],
      end: `
N Le premier carillon de guerre. Clarisse enfile sa veste, le mauvais bras d’abord. La griffe remet le col en place, avec une patience de mère.
H Bon. J’y vais, on y va, tu y vas. Si je parle trop en combat, coupe-moi.
?1a Bon. J’y vais. Et serre-lui la main encore, tout à l’heure, quoi qu’il arrive. Elle y pense, je le sens dans l’épaule.
?1b Bon. J’y vais. Et repose-moi la question, ce soir. Celle de comment je vais. J’aurai changé la liste.
N Vous regardez votre montre. Elle marche mieux que jamais. À l’intérieur du boîtier, quelque chose a été gravé, tout petit, dont ni l’une ni l’autre ne veut se dire coupable.
P « Vérifié. Cl. »
H@amused C’est elle.`,
      pause: ['Laisser la montre à la main, elle a l’air occupée', `
H Tu la reprendras demain. (Elle voulait dire merci.) (Moi aussi, d’ailleurs.)
N En partant, vous entendez deux voix, dont une qui fait clic.`]
    },
    {
      id: 'conditionnel', hero: 'clarisse', title: 'Leçon de conditionnel', subtitle: 'J+7 · atelier, avec Brass-Queen',
      summary: 'La Souveraine automate accepte qu’on la remonte le matin, si elle le demande. C’est le « si » qui la tracasse.',
      map: 0, view: [0, 100, 1.7], music: 'gothic-chamber', cast: { brass: { boss: 'brass_queen' } },
      open: `
N Elle a frappé. C’est la porte qui est tombée, mais elle a frappé. Brass-Queen se tient dans l’encadrement, couronne de cuivre, un mètre quatre-vingt-dix de dignité et une clef énorme à la main.
brass Bonjour. Je viens porter plainte contre un mot.
H Euh. Bonjour. (Ma porte.) Entrez. (Vous êtes entrée.)
brass Voici ma clef. Elle se place dans mon dos. Longtemps, d’autres l’ont tournée, et je régnais. Puis je l’ai tournée moi-même, en me démontant un bras. Vous étiez présente. Vous avez claqué la porte.
H@tense Je… oui. Ça faisait un bruit affreux. (La clef. Pas la porte.)
brass Depuis sept jours, une main me remonte le matin, si je le demande. Le soir, je m’arrête. Il me reste onze minutes. Le mot « si ». À quoi sert-il ?`,
      q1: 'La clef est posée sur l’établi, entre les tournevis. La main de laiton de Clarisse s’en est approchée d’elle-même, puis s’est retirée, comme on se retient.',
      a1: ['Lui donner un exemple de « si »', `
P « Si » sert à parler de ce qui n’est pas arrivé.
brass Ce qui n’est pas arrivé n’existe pas.
P Si vous n’aviez pas été reine, qu’est-ce que vous auriez fait ?
N Le mécanisme ralentit. On entend, sous le corset de cuivre, une roue chercher longtemps ses dents.
brass J’aurais… Je ne trouve pas la pièce. J’aurais. J’AURAIS. Oh, c’est vertigineux. Il y a un balcon.
H@amused C’est le conditionnel. Tout le monde a le vertige, au début. Tenez-vous au verbe.`],
      b1: ['Demander qui tournait la clef, avant', `
P Et avant, qui vous remontait ?
brass Un baron. Puis son fils. Puis un comité. Ils disaient : « Votre Majesté désire ? » Puis ils tournaient, et je désirais ce qui était prévu.
brass Alors j’ai tourné seule, et j’ai désiré tout, très fort, jusqu’à la casse.
H@tense Et si vous désiriez quelque chose de petit ?
brass C’est la seconde occurrence du mot. Vous l’avez employé avec naturel. Je vous envie. Je viens de découvrir que je vous envie. C’est un sentiment très mal ajusté, il frotte.`],
      mid: `
N Clarisse tourne autour d’elle, la joue à deux centimètres du métal. Elle a demandé avant. Brass-Queen a dit « oui », a trouvé le mot curieux, et l’a redit pour le plaisir.
H Il y a… oh. C’est beau. C’est beau, là-dedans. Vous avez deux barillets. (Tout le monde n’en a qu’un.) Le second n’a jamais servi. Il est neuf. Quelqu’un l’a mis là exprès, et l’a caché derrière un blason.
brass Pour quoi faire ?
H Pour que le premier remonte le second. Quand vous marchez. Quand vous levez les bras. Vous pourriez dormir et repartir toute seule ! Ou avec quelqu’un, le matin, parce que ça vous plaît. Les deux marchent ! Vous n’avez JAMAIS eu besoin de vous démonter un bras ! La personne qui vous a construite l’avait prévu, elle l’a écrit au burin, regarde, regardez : « Quand elle le demandera. »
N Il y a un silence. La Souveraine a quarante-cinq ans. On voit chacun d’eux passer.
brass@sad Je n’ai pas demandé. Je ne savais pas qu’il y avait une question.`,
      q2: 'Un simple cran à déplacer. Clarisse a déjà l’outil. Elle le regarde, elle regarde la reine, et, pour une fois, elle attend.',
      a2: ['Laisser la reine le faire, avec un miroir', `
P C’est elle qui doit le faire.
H@surprised Dans le dos ? Elle ne peut pas l’att… (Le miroir ! Deux miroirs !) Ne bougez pas !
N On installe la chose. Brass-Queen se voit de dos pour la première fois. Elle trouve qu’elle a l’air fatiguée. Elle prend l’outil à l’envers, tâtonne, manque, recommence. La sueur, chez elle, est une goutte d’huile.
N Clic.
brass Est-ce moi qui ai fait ce bruit ?
H@warm C’est vous.
brass Je voudrais. Je voudrais. Je vais m’asseoir et en essayer d’autres.`],
      b2: ['Demander à la reine si elle veut que Clarisse le fasse', `
P Demandez-lui. Elle dira oui ou non.
H Majesté. Est-ce que vous voulez que je déplace ce cran ? Je peux. Je peux aussi ne pas. On peut manger d’abord. On peut aussi parler d’autre chose. Je parle beaucoup, il paraît, vous me…
brass Je voudrais que ce soit vous. Je voudrais tenir votre main, l’autre, pendant ce temps.
N La griffe, au bout du bras, se tend. Cuivre dans cuivre : ni l’une ni l’autre ne serre trop. De la main droite, sans un mot, Clarisse déplace la chose.
N Clic. Dans la poitrine de la Souveraine, un second tic-tac répond au premier.`],
      end: `
N L’heure où elle aurait dû s’arrêter arrive. Elle passe. On l’entend passer. Brass-Queen reste debout, une tasse vide à la main, l’air de quelqu’un à qui l’on a oublié de dire « assise ».
brass Il est l’heure et je suis là. Que fait-on, en général, après ?
H Ce qu’on veut. (C’est l’horreur. Vous verrez.)
?1a Ce qu’on voudrait. Vous avez un balcon, maintenant. Allez voir ce qu’il y a dessous.
?1b Ce qu’on veut. Et si ça frotte, c’est normal, c’est neuf.
brass Et la clef ? Elle n’ordonne plus rien.
N Clarisse la pèse dans sa paume. Elle la plante dans l’encadrement, à l’endroit où il y avait une porte, et y accroche son manteau.
brass@amused Un portemanteau. Si j’étais une clef, je trouverais cela très reposant.
?gant-gauche.1a En partant, elle vous tend la main la première. Vous la serrez. « On m’avait dit que vous le faisiez, déclare-t-elle. Votre réputation est exacte. »`,
      pause: ['Proposer de reprendre demain, après le remontage', `
brass Il me reste dix minutes et six secondes. Je pourrais attendre. JE POURRAIS. Avez-vous entendu ?
H Je n’ai entendu que ça ! Je reste avec elle. (Prends du pain en revenant.)
N Vous enjambez la porte. Derrière vous, on conjugue.`]
    },
    {
      id: 'boite-a-musique', hero: 'clarisse', title: 'La boîte qui ne joue rien', subtitle: 'J+23 · Salon Privé de l’Horlogère',
      summary: 'Clarisse a fabriqué une boîte à musique sans musique. Il lui a fallu seize nuits, et elle n’a pas parlé.',
      map: 1, view: [0, 100, 2.2], music: 'intimate-gothic',
      open: `
N Le velours étouffe les pas. Il y a deux fauteuils, une lampe sous un abat-jour prune, et sur le guéridon une boîte de noyer grande comme une paume. Clarisse est assise devant, les deux mains à plat sur les genoux. Elle ne dit rien.
P Clarisse ?
N Elle met un doigt sur sa bouche. Le vrai. Puis, avec l’autre main, elle pousse la boîte vers vous.
N Vous l’ouvrez. Le cylindre tourne, on voit les picots passer devant les lames. Pas un son. Seulement, contre le bois, une vibration.
H@quiet …Voilà. J’ai tenu quatre minutes. (Tu as entendu ? Non. Justement.)
H C’est du silence. Mais réglé. J’ai mis seize nuits. J’ai limé toutes les notes, une à une, jusqu’à ce qu’elles ne fassent plus que… le geste.`,
      q1: 'La boîte ronronne dans votre main, presque rien, un petit animal qui rêve.',
      a1: ['Fermer les yeux et l’écouter avec les doigts', `
N Vous posez la pulpe des doigts sur le couvercle. Au bout d’un moment, le ronron se découpe. Il y a une phrase. Elle monte, elle hésite, elle redescend. Elle recommence.
P C’est… un pas ?
H@surprised Tu l’as !
P Quelqu’un qui marche. Le gauche traîne.
N Clarisse a les yeux qui brillent très fort et parle au guéridon.
H C’est toi. Dans mon couloir. C’est le bruit que tu fais quand tu arrives. Je ne savais pas comment te dire que je le connaissais par cœur.`],
      b1: ['Lui demander ce qu’elle entend, elle, quand elle ne parle pas', `
P Quatre minutes de silence. Qu’est-ce que tu as entendu ?
H Oh, c’était PLEIN. Le tuyau, la lampe, mon ventre. Et puis après, quand tout ça a fini de se présenter, il y avait… (c’est gênant) …j’entendais que j’attendais. Ça fait un bruit, attendre. C’est comme un ressort armé.
P Tu attendais quoi ?
N Elle ouvre la bouche, la ferme, et la griffe, à côté, montre du doigt. Vous. Sans la moindre discrétion.`],
      mid: `
N La lampe baisse d’un cran. Clarisse a replié ses jambes sous elle. Elle parle, mais avec des blancs, maintenant, et ne cherche pas à les reboucher.
H Je parle vite parce que, si je ralentis, je m’entends. Le jour de la presse… après, on m’a mise dans une chambre très calme. J’ai cru que c’était ça, le calme. Un endroit où l’on t’annonce ce que tu n’as plus.
H@sad Seize nuits, à limer. J’ai eu peur les trois premières. La quatrième, j’ai remarqué que rien ne s’était passé. C’était juste une chambre.
N Elle défait une boucle, à son avant-bras gauche. Puis une autre. Elle vous regarde pour s’assurer que vous regardez.
H@tense D’habitude, je l’enlève pour dormir, toute seule, la porte fermée. Je voudrais l’enlever, là. Ce n’est pas une… C’est seulement moi, en moins bruyant. Tu peux dire que tu n’es pas à l’aise.
P Tu veux de l’aide ?
H Tiens juste la lampe.
N La griffe se pose sur le guéridon. Ses doigts s’ouvrent, se détendent, un par un. On dirait qu’elle aussi attendait sa permission.`,
      q2: 'Il n’y a plus qu’une main, un bras plus court, et une femme de vingt-neuf ans qui se tait. Elle a posé la main qui reste au bord de votre fauteuil. « Oui, non, plus tard, tout est réglé pareil », murmure-t-elle.',
      a2: ['Couvrir sa main de la vôtre', `
N Vous n’entendez rien : vous sentez. Un tic-tac précipité, au creux de son poignet, qui ralentit à mesure, et finit par trouver le vôtre.
H@warm On est synchrones. (Presque. Laisse.)
P Tu entends quoi ?
H Rien. Rien du tout. C’est merveilleux.
N Elle s’approche. Elle s’arrête à un souffle ; vous faites le reste du chemin, qui n’est pas long. Quand la lampe s’éteint, faute d’huile, aucun de vous ne se lève. Dans le noir, la petite boîte marche encore, dans son couloir, vers une porte ouverte.`],
      b2: ['Lui dire que votre réponse est non, et que vous restez', `
P C’est non, pour ça. Et je n’ai pas envie de partir.
N La main ne se retire pas d’un coup. Elle tapote deux fois l’accoudoir, comme on referme le boîtier d’une montre qui marche bien.
H@quiet D’accord. (D’accord.) Tu l’as dit juste. Pas trop fort, pas trop tard.
P Ça va ?
H J’écoute. …Oui. Il y a un petit grincement. Rien de monté à l’envers.
N Elle va chercher une couverture, s’y emmitoufle, la moitié du bras à l’air, tranquille. Vous remontez la boîte à tour de rôle. À la fin, elle dort, la joue sur le velours, au beau milieu d’une phrase qui n’avait pas besoin de finir.`],
      end: `
N Au matin, la griffe a changé de place sur le guéridon. Elle tient la boîte. Personne ne sait depuis quand.
H Tu vois. Elle fait ça.
P Elle veut la garder ?
H Non, elle te la donne. (Je crois.) (Oui.)
?1a Elle te la donne. Comme ça, si un jour tu ne sais plus où tu vas, tu poseras les doigts dessus, tu entendras que tu arrives.
?1b Elle te la donne. Il y a tout le bruit que je fais quand j’attends, dedans. C’est plié très petit.
N Elle remet le gant, une boucle, deux boucles. Elle recommence à parler vers la deuxième. Mais entre deux phrases, il y a maintenant un petit espace, tout juste de quoi y passer un doigt.
?conditionnel.2b Une grande silhouette passe la tête à l’endroit de la porte. « Si je n’étais pas polie, dit Brass-Queen, j’entrerais. » Un temps. « Je suis polie. Je repasserai. » Et elle s’en va, ravie, avec ses deux tic-tac.`,
      pause: ['Rendre la boîte jusqu’à une autre nuit', `
H Oui. (Oui.) Elle se remonte quand on veut, elle n’est pas susceptible.
N Elle rabat le couvercle. Le ronron s’arrête, et le silence qui suit est d’une qualité remarquable.`]
    }
  ];

  root.INFERNAL_VN_DLC = Object.freeze({
    schema: 'infernal-city.vn-chronicle/1',
    id: 'dlc',
    title: 'Carnets des Extensions',
    heroines,
    packs,
    busts,
    outfits,
    chapters
  });
}(typeof window !== 'undefined' ? window : globalThis));
