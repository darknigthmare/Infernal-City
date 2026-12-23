// Voix de synthèse : répliques courtes lues par le navigateur, toujours sous-titrées — GAME_BIBLE §15.5.
// Aucun enregistrement d’actrice : sans voix française installée, il reste le sous-titre.
(function installVoices(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityVoicesV1) return;

  // tone : [hauteur, débit]. ability [E], overdrive [F], lounge et stop au Salon ;
  // arrive, phases II et III, fall pour les souveraines sur le champ de bataille.
  const CAST = {
    aria: {
      name: 'Commandante Aria', tone: [0.95, 1.02],
      ability: ['Leurre Aegis en place. Tenez la ligne !', 'Qu’elles frappent mon bouclier, pas Haven.'],
      overdrive: ['Formation serrée ! Puissance maximale sur Haven !', 'Toutes les batteries, avec moi !'],
      lounge: ['La relève est faite. Ce soir, pas de grade entre nous.', 'Dis-moi ce que tu veux vraiment. J’écoute.'],
      stop: ['Entendu. Au front, rien ne change entre nous.']
    },
    kira: {
      name: 'Kira l’Ombre', tone: [1.05, 1.12],
      ability: ['Elles chassent mon reflet. Parfait.', 'Hologramme lancé. Ne clignez pas des yeux.'],
      overdrive: ['Dans l’ombre, la lame frappe deux fois plus vite.', 'Elles ne verront que la dernière étincelle.'],
      lounge: ['Tu m’as trouvée. Donc je l’ai voulu.', 'Approche quand je te ferai signe.'],
      stop: ['Pas ce soir. Et je préfère que ce soit dit.']
    },
    rin: {
      name: 'Rin', tone: [1.12, 0.96],
      ability: ['Flamme sacrée, prends leur souffle !', 'Le vortex est allumé. Laissez-les venir.'],
      overdrive: ['Que tout brûle dans les flammes de la Citadelle !', 'Le brasier de Haven ne s’éteindra pas !'],
      lounge: ['Assieds-toi. Le feu est doux à cette heure.', 'Une question franche mérite une réponse franche.'],
      stop: ['Alors nous laissons la braise dormir. Merci de l’avoir dit.']
    },
    selene: {
      name: 'Sélène', tone: [1.18, 0.88],
      ability: ['La lune a choisi l’endroit.', 'Faisceau aligné. Regardez-le descendre.'],
      overdrive: ['Alignement stellaire complet. Feu orbital !', 'Toute la nuit bascule de notre côté.'],
      lounge: ['Reste, si le silence te convient.', 'La lune est artificielle. Pas ma joie de te voir.'],
      stop: ['Alors le silence. Il nous va bien aussi.']
    },
    vespera: {
      name: 'Impératrice Vespera', tone: [0.72, 0.88],
      ability: ['L’abîme répond encore à ma main.', 'Orbes, montrez-leur l’abîme.'],
      overdrive: ['Goûtez à la fureur d’une Souveraine ralliée !', 'Vous avez connu mon Trône. Voici ma colère.'],
      lounge: ['Je ne m’incline pas. Je m’assieds près de toi.', 'Négocions. J’aime quand tu tiens tête.'],
      stop: ['Refus entendu. Une souveraine sait s’arrêter.'],
      arrive: ['Haven, agenouille-toi devant l’abîme.'], phases: ['Les portes du vide s’ouvrent.', 'Que l’éclipse vous prenne tous !'],
      fall: ['Ma couronne se brise. Pas ma volonté.']
    },
    carmilla: {
      name: 'Reine Carmilla', tone: [0.8, 0.84],
      ability: ['Leur sang connaît déjà mon nom.', 'Un vortex écarlate, pour ouvrir le bal.'],
      overdrive: ['Dévorez leurs rangs jusqu’à la dernière étincelle !', 'La nuit a soif, et je la sers !'],
      lounge: ['Entre librement. C’est la seule façon d’entrer ici.', 'Une coupe scellée. À toi de décider.'],
      stop: ['Une hésitation est une pause. Je t’accorde la nuit.'],
      arrive: ['Quelle belle cité. Je la prendrai à petites gorgées.'], phases: ['Dansez, mes lances.', 'Que le banquet écarlate commence !'],
      fall: ['Trois siècles… et c’est vous qui me faites tomber.']
    },
    nyx: {
      name: 'Nyx Circuit', tone: [1.1, 1.2],
      ability: ['Faille ouverte. Elles rament.', 'Je suis dans leur réseau. Tirez !'],
      overdrive: ['Surcharge du réseau tactique !', 'Extinction générale. Bonne nuit, la horde.'],
      lounge: ['Implants coupés. C’est juste moi, là.', 'Parle net. Le silence, je ne le traduis pas.'],
      stop: ['Reçu. Je ferme le canal, sans rancune.']
    },
    aurelia: {
      name: 'Aurelia Brassheart', tone: [0.92, 0.94],
      ability: ['Chrono-Soupape ouverte. Accélérez la cadence !', 'Une seconde bien réglée vaut dix canons.'],
      overdrive: ['Plein régime sur tous les pistons du Bastion !', 'La minute dorée est à nous. Dépensez-la !'],
      lounge: ['J’ai arrêté l’horloge. Façon de parler.', 'Installe-toi. Le thé suit un protocole, pas nous.'],
      stop: ['Protocole suspendu. Aucune justification requise.']
    },
    maris: {
      name: 'Capitaine Maris Blacktide', tone: [0.78, 1.04],
      ability: ['Bordée Blacktide ! Balayez-moi cette route !', 'Sabords ouverts. Feu à volonté !'],
      overdrive: ['Toutes les batteries de bordée, feu !', 'L’Armada remonte des profondeurs. Pour Haven !'],
      lounge: ['Le pont est calme. Raconte-moi un horizon.', 'Monte à bord si tu veux. Personne ne te retient.'],
      stop: ['On jette l’ancre ici. Cap inchangé entre nous.']
    },
    zahra: {
      name: 'Zahra des Mille-Ciels', tone: [1.14, 0.98],
      ability: ['Suivez le palais, il n’existe pas !', 'Mille ciels, et pas un seul chemin vers Haven.'],
      overdrive: ['Que l’aube ouvre toutes ses portes !', 'Le désert se lève pour Haven !'],
      lounge: ['La sortie est là, les coussins sont ici. Choisis.', 'Assez de protocole. Fais-moi rire.'],
      stop: ['Un départ paisible honore la maison. Va.']
    },
    mircalla: {
      name: 'Mircalla Dollheart', tone: [1.2, 0.92],
      ability: ['Ma cour est dressée. Vos tirs sont refusés.', 'Porcelaine, en position.'],
      overdrive: ['Entrez dans ma maison. Vous n’en sortirez pas entières.', 'Admirez la fissure : c’est par là que je frappe.'],
      lounge: ['Regarde la femme, pas la vitrine.', 'Une invitation signée de ma main. Une seule.'],
      stop: ['La porte se ferme avec élégance. Bonne nuit.']
    },
    isolde: {
      name: 'Isolde Mourne', tone: [0.82, 0.82],
      ability: ['Un requiem pour leur élan.', 'Écoutez, et faiblissez.'],
      overdrive: ['Que le Chœur des Dernières se lève !', 'Pour chaque nom perdu, une note. Chantez !'],
      lounge: ['Reste sur le banc. Nous n’avons rien à combler.', 'Je chante plus bas quand tu es là.'],
      stop: ['Alors la scène s’éteint doucement. Merci.']
    },
    hana: {
      name: 'Hana Kurogane', tone: [0.88, 1.08],
      ability: ['Lune Kurogane. Une ligne suffit.', 'Lame tirée. Ligne tranchée.'],
      overdrive: ['Un souffle. Sept coupes.', 'Frappe éclair sans retenue !'],
      lounge: ['Le katana est verrouillé. Moi, un peu moins.', 'Ta présence est… acceptable. Reste.'],
      stop: ['Décision prise, décision respectée.']
    },
    freyja: {
      name: 'Freyja Rimeborne', tone: [0.76, 0.98],
      ability: ['Le blizzard tient son serment !', 'Sentez-vous le Nord sous vos pas ?'],
      overdrive: ['Blizzard absolu sur Haven !', 'Contre-charge Fimbul ! Brisez-moi cette glace !'],
      lounge: ['Le feu est allumé, la porte s’ouvre vers l’extérieur.', 'Bois, ris, ou tais-toi avec moi. Tout me va.'],
      stop: ['Tu hésites ? Alors on s’arrête. Serment de Jarl.']
    },
    vega: {
      name: 'Vega Solari', tone: [1.06, 1],
      ability: ['Lance Héliosphérique ! Percez l’ombre !', 'Que la lumière choisisse sa ligne.'],
      overdrive: ['La Couronne Solari se lève sur Haven !', 'Aucune ombre ne passera ce rempart !'],
      lounge: ['J’ai posé le halo à l’entrée. Il éblouit.', 'Je te le redemande : ce moment te convient ?'],
      stop: ['Bien reçu. Ma garde reste la même.']
    },
    amara: {
      name: 'Amara Verdigris', tone: [1.02, 0.9],
      ability: ['Fleuris, mon jardin. Ronge leurs armures.', 'Une spore pour elles, un baume pour nous.'],
      overdrive: ['Floraison toxique sur les hordes !', 'Après la ruine, le jardin !'],
      lounge: ['Touche seulement ce qui se tourne vers toi.', 'J’ai préparé deux infusions. Je te dirai tout ce qu’il y a dedans.'],
      stop: ['Expérience interrompue. C’est ainsi qu’elle reste belle.']
    },
    // Héroïnes de DLC : la réplique d’Overdrive écrite dans leur pack passe en tête (voir plus bas).
    seraphine: {
      name: 'Séraphine Vesper-Sol', tone: [0.98, 0.86],
      ability: ['Que l’allée s’éclaire. Toute l’allée.', 'Prisme aligné. Ne restez pas dans la lumière.'],
      overdrive: ['Zénith d’Or ! Que le soleil tombe sur eux !', 'Midi, une dernière fois !'],
      lounge: ['Viens. L’ombre est fraîche, de ce côté.', 'J’ai compté douze fenêtres allumées. Treize avec la tienne.'],
      stop: ['Entendu. Je garde la porte, pas la clef.']
    },
    beatrice: {
      name: 'Béatrice Horologia', tone: [0.86, 1.02],
      ability: ['Sept secondes. Elles sont à moi.', 'Vous êtes en avance. Corrigeons cela.'],
      overdrive: ['Minuit Solaire. Douze coups, et tout recommence.', 'Remettez-moi ce champ de bataille à l’heure.'],
      lounge: ['Vous êtes à l’heure. J’en suis ridiculement flattée.', 'Asseyez-vous. Je n’ai rien prévu, c’est très inconfortable.'],
      stop: ['Noté, à la seconde. Et sans rancune.']
    },
    nerea: {
      name: 'Néréa Kestrel', tone: [1.22, 1.16],
      ability: ['Onde ! Et maintenant, chut…', 'Je vous entends. Oui, toi aussi, au fond !'],
      overdrive: ['Maelström Bathyal ! Descendez avec moi !', 'Accrochez-vous, je retire le bouchon !'],
      lounge: ['Mets-toi à droite. Voilà. Maintenant, raconte.', 'Trois bruits, vite ! Le premier qui dit la pluie a perdu.'],
      stop: ['Paume levée, on s’arrête là. Tout va bien.']
    },
    thalassa: {
      name: 'Thalassa Vance', tone: [0.74, 0.94],
      ability: ['Harpon parti. Impact, vérifié.', 'Cible froide. Ligne suivante.'],
      overdrive: ['Décompression Souveraine. Ouvrez tout.', 'Tous les sas, maintenant. Tenez-vous aux rampes.'],
      lounge: ['Thé, deux tasses. Point quatorze : je vais bien.', 'La porte est fermée, la radio aussi. Repos.'],
      stop: ['Reçu. Procédure close, estime intacte.']
    },
    sylva: {
      name: 'Sylva Rosier', tone: [1.0, 1.18],
      ability: ['Un mur ici. Et il est porteur !', 'Passage fermé pour travaux.'],
      overdrive: ['Éclosion Écarlate ! Qu’elles fleurissent toutes !', 'Vous vouliez du décor ? En voilà, avec des épines !'],
      lounge: ['Ne bouge pas, tu es exactement d’aplomb.', 'J’ai rangé mes crayons. Tous. Profites-en.'],
      stop: ['Un trait en travers, j’ai compris. On garde le reste du plan.']
    },
    ophelia: {
      name: 'Ophélia Lierre', tone: [0.79, 0.8],
      ability: ['Respirez, mes chères. Lentement.', 'Pollen doré. Vous ne saurez plus qui vous étiez.'],
      overdrive: ['Canopée d’Émeraude. À couvert, toutes.', 'Que tout ce qui dort sous nos pieds se lève.'],
      lounge: ['Tilleul, miel, rien d’autre. Je le dis avant.', 'Restez. Il y a une fleur qui prend son temps.'],
      stop: ['Très bien. La tasse reste pleine, et moi, de bonne humeur.']
    },
    sheherazade: {
      name: 'Shéhérazade Solis', tone: [1.16, 0.92],
      ability: ['Regardez bien. Ce n’est pas là.', 'Il était une fois une cible… qui n’existait pas.'],
      overdrive: ['Soleil de Silice. Levez les yeux, puis plus rien.', 'Fin du chapitre. Fermez les yeux !'],
      lounge: ['Je te mens un peu, tu me corriges, d’accord ?', 'Assieds-toi. Celle-ci a une fin, promis.'],
      stop: ['« Vrai », as-tu dit. J’éteins tout.']
    },
    daria: {
      name: 'Daria Al-Qamar', tone: [0.8, 1.1],
      ability: ['Lance ! Ne marchez pas dans le verre.', 'Droit devant. C’est encore chaud.'],
      overdrive: ['Tempête d’Or ! Le désert reprend ce qu’il a prêté !', 'Couvrez-vous la bouche, le sable arrive !'],
      lounge: ['Bois. Ensuite tu me racontes.', 'Il y a de l’ombre et des dattes. Reste.'],
      stop: ['Compris. L’eau reste à toi.']
    },
    astrid: {
      name: 'Astrid Valen', tone: [0.7, 0.96],
      ability: ['Ça ne tient plus.', 'Un coup. Au milieu.'],
      overdrive: ['Faille Glaciaire ! Reculez de la ligne !', 'Elle grogne. Elle a raison. Ouvrez !'],
      lounge: ['J’ai sondé la chaise. Tu peux.', 'Je blague. Ma tête ne le sait pas encore.'],
      stop: ['Ça ne tient pas, donc on n’avance pas. C’est simple.']
    },
    katya: {
      name: 'Katya Moroz', tone: [0.75, 0.9],
      ability: ['Dôme levé. Personne ne sort, il fait froid.', 'Abri disponible. Essuyez vos bottes.'],
      overdrive: ['Nuit Polaire. Comptez jusqu’à six, puis fermez les yeux.', 'J’éteins. Rapport au matin, s’il reste quelqu’un.'],
      lounge: ['Rapport du soir : visite agréable. Tenez cette laine.', 'Vous avez toussé dans l’escalier. C’est délicat de votre part.'],
      stop: ['« Pas ce soir » : reçu. Rien à signaler.']
    },
    vivienne: {
      name: 'Lady Vivienne Gearhart', tone: [1.04, 1.22],
      ability: ['Pleine vapeur ! Ça va siffler, c’est normal !', 'Par mes rivets, plus vite, mes chéries !'],
      overdrive: ['Pressurisation Totale ! Fermez les soupapes… et reculez.', 'Aiguille dans le rouge ! C’est ma couleur !'],
      lounge: ['Enfin du monde ! Tenez ça. Non, l’autre bout.', 'Je baisse la voix. Regardez, j’y arrive presque.'],
      stop: ['Arrêt d’urgence ! Il marche, je suis très fière.']
    },
    clarisse: {
      name: 'Clarisse Pendule', tone: [1.24, 1.26],
      ability: ['Attrapés ! (C’est elle, pas moi.)', 'Hop, retour au début de l’allée !'],
      overdrive: ['Carillon de Cuivre ! On reprend tout depuis le début.', 'Quatre coups ! Et vous n’avez jamais existé ici !'],
      lounge: ['C’est ton pas, ça, je l’ai reconnu du couloir !', 'Attends. Je me tais. …Voilà. C’était bien, non ?'],
      stop: ['D’accord. (D’accord.) On referme le boîtier, tout doux.']
    },
    xyra: {
      name: 'Xyra Bioforge', tone: [0.62, 1.04],
      arrive: ['Haven… quelle belle matière première.'], phases: ['Ma chair se reforge. La vôtre, non.', 'Apothéose ! Que tout devienne machine !'],
      fall: ['Châssis perdu. Volonté… intacte.'],
      lounge: ['Je ne suis ni un châssis ni une commande. Parle-moi comme telle.'], stop: ['Arrêt demandé, arrêt accordé.']
    },
    ossuary: {
      name: 'Lady Ossuary', tone: [0.7, 0.78],
      arrive: ['Vos morts dansent déjà. Venez les rejoindre.'], phases: ['La Cathédrale Blanche se referme.', 'Mon Trône a faim de vos os !'],
      fall: ['Enfin… un peu de repos.'],
      lounge: ['Ici, même les os se reposent. Moi aussi, parfois.'], stop: ['Le repos n’attend aucune excuse.']
    },
    nhalzara: {
      name: 'Nhal’Zara', tone: [0.5, 0.74],
      arrive: ['Haven n’est qu’une lueur au bord du néant.'], phases: ['Votre horizon se brise.', 'Zéro absolu. Plus rien ne bouge.'],
      fall: ['Le Vide… recule d’un pas.'],
      lounge: ['Je choisis de ne pas engloutir cet instant.'], stop: ['Même le Vide connaît cette frontière.']
    },
    astarra: {
      name: 'Astarra Infernale', tone: [0.66, 0.92],
      arrive: ['Je viens chercher mon tribut de braise.'], phases: ['Portes de Gehenne, ouvrez-vous !', 'Brûle, Haven ! Brûle sous mon règne !'],
      fall: ['Ma flamme baisse. Elle ne meurt pas.'],
      lounge: ['Une loi règne ici : le refuge. C’est moi qui l’ai écrite.'], stop: ['Ta réponse a force de loi.']
    },
    umbrael: {
      name: 'Umbrael Shadow', tone: [0.6, 0.86],
      arrive: ['Vous me cherchez ? Je suis derrière vos remparts.'], phases: ['La nuit n’a plus de bord.', 'Éclipse, dévore leur dernière lampe !'],
      fall: ['Trop… de lumière.'],
      lounge: ['L’ombre s’écarte. C’est moi qui le décide.'], stop: ['Je m’efface. Sans une ombre au tableau.']
    },
    pestifera: {
      name: 'Pestifera', tone: [0.74, 0.8],
      arrive: ['Respirez bien, Haven. C’est la dernière fois.'], phases: ['Regardez comme vos tours fleurissent.', 'Voici mon jardin, et voici votre fin !'],
      fall: ['Fanée… avant la récolte.'],
      lounge: ['Avant les pestes, je préparais des remèdes. Tu restes ?'], stop: ['Aucun soin ne s’impose. Va en paix.']
    },
    vexara: {
      name: 'Vexara Dreadtide', tone: [0.64, 1],
      arrive: ['Bordée maudite ! Visez leur plus belle tour !'], phases: ['Debout, les noyées ! La marée monte !', 'Dernier pavillon hissé. Pas de quartier !'],
      fall: ['Mon équipage… regagnez la rive.'],
      lounge: ['J’ai ramené tout mon équipage. C’est ma seule médaille.'], stop: ['Bien. On rentre au port, ensemble.']
    },
    kalix: {
      name: 'Kali-X', tone: [0.84, 1.24],
      arrive: ['Probabilité de survie de Haven : négligeable.'], phases: ['Je divise votre temps. Il n’en reste guère.', 'Singularité atteinte. Fin du calcul.'],
      fall: ['Erreur. Vous étiez… la variable libre.'],
      lounge: ['Tu es imprévisible. C’est un compliment.'], stop: ['Variable respectée. Calcul arrêté.']
    },
    malika: {
      name: 'Malika Ash-Djinn', tone: [0.78, 0.9],
      arrive: ['Trois vœux pour Haven : cendre, cendre et cendre.'], phases: ['Laquelle de moi frapperez-vous ?', 'Votre dernier souhait est exaucé : la ruine !'],
      fall: ['Le vent… reprend ma cendre.'],
      lounge: ['Aucune lampe ici. Je viens quand je veux.'], stop: ['Pacte défait. Les voix restent libres.']
    },
    noctis: {
      name: 'Madame Noctis', tone: [0.68, 0.72],
      arrive: ['Chut. Haven rêve déjà de sa chute.'], phases: ['Dormez, tourelles. Et tirez pour moi.', 'Nuit éternelle, ferme leurs paupières !'],
      fall: ['Vous vous réveillez. Comme c’est… cruel.'],
      lounge: ['Tous mes rêves ont une porte. Je te la montre d’abord.'], stop: ['Réveille-toi doucement. C’est fini.']
    }
  };

  // Le pack fait foi : s’il récrit son Overdrive, c’est la version du pack qui est lue.
  (root.INFERNAL_CITY_DLC_CAMPAIGNS?.packs || []).forEach(pack => Object.entries(pack.heroes).forEach(([id, hero]) => {
    if (CAST[id] && hero.voice?.overdrive) CAST[id].overdrive[0] = hero.voice.overdrive;
  }));

  // --- Synthèse -------------------------------------------------------------

  const synth = root.speechSynthesis;
  const Utterance = root.SpeechSynthesisUtterance;
  const settings = { enabled: true, volume: 0.8 };
  const PRIORITY = { ability: 1, lounge: 2, overdrive: 2, boss: 3, phase: 4, fall: 5 };
  // Silence minimal après une réplique, et entre deux répliques de même nature.
  const REST_MS = 2000;
  const SAME_KIND_MS = { ability: 15000 };
  const FEMININE = /am[ée]lie|audrey|aur[ée]lie|c[ée]line|charlotte|denise|[ée]lo[iï]se|hortense|julie|marie|sylvie|virginie|vivienne|google fran/iu;

  let frenchVoice = null;
  let current = null;
  let restUntil = 0;
  const lastByKind = {};
  const turns = {};
  const clock = () => root.performance?.now?.() ?? Date.now();

  function pickVoice() {
    let voices = [];
    try { voices = [...(synth?.getVoices?.() || [])]; } catch (_) { /* Synthèse bloquée par le navigateur. */ }
    const score = voice => (/^fr[-_]FR/iu.test(voice.lang) ? 4 : 0) + (FEMININE.test(voice.name) ? 2 : 0) + (voice.localService ? 1 : 0);
    frenchVoice = voices.filter(voice => /^fr\b/iu.test(String(voice.lang).replace('_', '-'))).sort((a, b) => score(b) - score(a))[0] || null;
    syncControls();
  }

  const canSpeak = () => Boolean(settings.enabled && settings.volume > 0 && frenchVoice && Utterance && audio.isMuted !== true);

  function hideSubtitle() {
    document.getElementById('voice-subtitle')?.classList.remove('is-visible');
  }

  function finish(line) {
    if (current !== line) return;
    clearTimeout(line.timer);
    current = null;
    restUntil = clock() + REST_MS;
    hideSubtitle();
    if (line.utterance) audio.duckMusic?.(false);
  }

  function stop() {
    if (!current) return;
    const line = current;
    finish(line);
    if (line.utterance) synth.cancel();
  }

  // Une réponse attendue tout de suite : elle coupe la précédente et n’attend pas le silence.
  function interrupt() {
    stop();
    restUntil = 0;
  }

  // La radio du QG affiche déjà cette phrase : inutile de l’écrire deux fois.
  function alreadyOnComms(text) {
    const panel = document.getElementById('comms-transmission');
    return Boolean(panel && !panel.hidden && root.getComputedStyle?.(panel).display !== 'none'
      && document.getElementById('comms-line-txt')?.textContent === text);
  }

  function showSubtitle(name, text) {
    if (alreadyOnComms(text)) return hideSubtitle();
    const box = document.getElementById('voice-subtitle');
    if (!box) return undefined;
    box.querySelector('strong').textContent = name;
    box.querySelector('span').textContent = text;
    box.classList.add('is-visible');
    return undefined;
  }

  function say(speakerId, kind, text, name = '') {
    const cast = Object.hasOwn(CAST, speakerId) ? CAST[speakerId] : null;
    if (!text || document.hidden) return false;
    const now = clock();
    const priority = PRIORITY[kind];
    if (current && priority <= current.priority) return false;
    if (!current && now < restUntil && priority < PRIORITY.boss) return false;
    if (now - (lastByKind[kind] ?? -Infinity) < (SAME_KIND_MS[kind] || 0)) return false;
    stop();
    lastByKind[kind] = now;

    const reading = Math.max(2400, 900 + (text.length * 55));
    const line = { kind, priority, utterance: null, timer: 0 };
    current = line;
    showSubtitle(cast?.name || name, text);
    if (canSpeak()) {
      const utterance = new Utterance(text);
      utterance.voice = frenchVoice;
      utterance.lang = frenchVoice.lang;
      [utterance.pitch, utterance.rate] = cast?.tone || [1, 1];
      utterance.volume = settings.volume;
      line.utterance = utterance;
      // Le sous-titre reste au moins le temps de lire, même si la voix va plus vite.
      const done = () => {
        if (current !== line) return;
        clearTimeout(line.timer);
        line.timer = setTimeout(() => finish(line), Math.max(0, reading - (clock() - now)));
      };
      utterance.onend = done;
      utterance.onerror = done;
      audio.duckMusic?.(true);
      try { synth.speak(utterance); } catch (_) { done(); }
      // Certains navigateurs n’annoncent jamais la fin : la réplique expire d’elle-même.
      line.timer = setTimeout(() => { if (current === line) { synth.cancel(); finish(line); } }, 4000 + (text.length * 130));
    } else {
      line.timer = setTimeout(() => finish(line), reading);
    }
    return true;
  }

  // Une ponctuation double ne passe jamais seule à la ligne.
  const typeset = text => text.replace(/ (?=[!?:;])/gu, '\u202f');

  // Alterne les variantes sans toucher au tirage aléatoire de la partie.
  function lineOf(id, key) {
    const lines = Object.hasOwn(CAST, id) ? CAST[id][key] : null;
    if (!lines?.length) return '';
    const turn = `${id}.${key}`;
    turns[turn] = (turns[turn] ?? -1) + 1;
    return typeset(lines[turns[turn] % lines.length]);
  }

  // --- Occasions --------------------------------------------------------------

  const baseAbility = proto.executeHeroAbilityAt;
  proto.executeHeroAbilityAt = function executeVoicedAbility(...args) {
    const heroId = this.selectedHero?.id;
    const result = baseAbility.apply(this, args);
    if (result?.ok) say(heroId, 'ability', lineOf(heroId, 'ability'));
    return result;
  };

  const baseComms = proto.showCommanderComms;
  proto.showCommanderComms = function showVoicedComms(eventKey, customLine = '') {
    if (eventKey !== 'overdrive') return baseComms.call(this, eventKey, customLine);
    const heroId = this.selectedHero?.id;
    const written = customLine || lineOf(heroId, 'overdrive');
    const result = baseComms.call(this, eventKey, written);
    say(heroId, 'overdrive', written || document.getElementById('comms-line-txt')?.textContent, this.selectedHero?.name);
    return result;
  };

  const baseSpawn = proto.spawnEnemy;
  proto.spawnEnemy = function spawnVoicedEnemy(...args) {
    const enemy = baseSpawn.apply(this, args);
    if (enemy?.isBoss) say(enemy.type, 'boss', lineOf(enemy.type, 'arrive'));
    return enemy;
  };

  const baseSignature = proto.applyBossSignature;
  proto.applyBossSignature = function applyVoicedSignature(boss, definition, phase = 1, trigger = 'pattern') {
    const result = baseSignature.call(this, boss, definition, phase, trigger);
    if (trigger === 'phase') say(boss?.type, 'phase', typeset(CAST[boss?.type]?.phases?.[phase - 2] || ''));
    return result;
  };

  const baseKill = proto.killEnemy;
  proto.killEnemy = function killVoicedEnemy(enemy, ...rest) {
    const falls = enemy?.isBoss && !enemy.dead;
    const result = baseKill.call(this, enemy, ...rest);
    if (falls && enemy.dead) say(enemy.type, 'fall', lineOf(enemy.type, 'fall'));
    return result;
  };

  const baseLounge = proto.announceLoungeResult;
  proto.announceLoungeResult = function announceVoicedLounge(hero, action) {
    const result = baseLounge.call(this, hero, action);
    if (action === 'gift') return result;
    // Une invitée de DLC n’a pas d’accord relationnel à donner : seule la pause est un refus.
    const guest = Boolean(root.INFERNAL_VN_CHRONICLES?.guests?.[hero.id]);
    const declined = (!hero.romanceOptIn && !guest) || action === 'pause' || (action === 'invite' && hero.affinityLvl < 2);
    // Un refus ou une pause s’entend toujours, même au milieu d’une phrase.
    if (declined) interrupt();
    say(hero.id, 'lounge', lineOf(hero.id, declined ? 'stop' : 'lounge'));
    return result;
  };

  const baseRoute = proto.openBodyRouteVn;
  proto.openBodyRouteVn = function openVoicedRoute(routeId) {
    const opened = baseRoute.call(this, routeId);
    const speaker = this.activeBodyRouteId === routeId && this.getBodyRoute(routeId)?.participantId;
    if (opened && speaker) say(speaker, 'lounge', lineOf(speaker, 'lounge'));
    return opened;
  };

  // Quitter le Salon ou une scène : la voix ne suit pas le joueur au combat.
  const baseClose = proto.closeModal;
  proto.closeModal = function closeVoicedModal(...args) {
    if (current?.kind === 'lounge') stop();
    return baseClose.apply(this, args);
  };

  // --- Réglages ---------------------------------------------------------------

  function syncControls() {
    const mode = document.getElementById('voice-mode');
    const volume = document.getElementById('voice-volume');
    const output = document.getElementById('voice-volume-output');
    const status = document.getElementById('voice-status');
    if (mode) mode.value = settings.enabled ? 'on' : 'off';
    if (volume) volume.value = String(Math.round(settings.volume * 100));
    if (output) output.textContent = `${Math.round(settings.volume * 100)} %`;
    if (status) {
      status.textContent = frenchVoice
        ? 'Voix de l’appareil, sans doublage enregistré. Sous-titres toujours affichés ; muettes si les effets sonores sont coupés.'
        : 'Aucune voix française sur cet appareil : seuls les sous-titres s’affichent.';
    }
  }

  const baseSync = proto.syncSettingsControls;
  proto.syncSettingsControls = function syncVoiceSettings() {
    const result = baseSync.call(this);
    syncControls();
    return result;
  };

  const baseInitSettings = proto.initializeSettingsControls;
  proto.initializeSettingsControls = function initializeVoiceSettings() {
    const result = baseInitSettings.call(this);
    document.getElementById('voice-mode')?.addEventListener('change', event => {
      settings.enabled = event.target.value !== 'off';
      if (!settings.enabled) stop();
      this.saveProgress();
    });
    const volume = document.getElementById('voice-volume');
    volume?.addEventListener('input', event => {
      settings.volume = Math.max(0, Math.min(1, (Number(event.target.value) || 0) / 100));
      syncControls();
    });
    volume?.addEventListener('change', () => this.saveProgress());
    document.getElementById('btn-voice-test')?.addEventListener('click', () => {
      interrupt();
      const heroId = Object.hasOwn(CAST, this.selectedHero?.id) ? this.selectedHero.id : 'aria';
      say(heroId, 'overdrive', lineOf(heroId, 'overdrive'));
    });
    return result;
  };

  const baseSave = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createVoiceSaveData() {
    return { ...baseSave.call(this), voices: { ...settings } };
  };

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadVoiceSettings() {
    const result = baseLoad.call(this);
    try {
      const saved = JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null')?.voices;
      if (typeof saved?.enabled === 'boolean') settings.enabled = saved.enabled;
      if (Number.isFinite(saved?.volume)) settings.volume = Math.max(0, Math.min(1, saved.volume));
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };

  pickVoice();
  synth?.addEventListener?.('voiceschanged', pickVoice);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  root.addEventListener?.('pagehide', stop);

  Object.defineProperty(proto, '__infernalCityVoicesV1', { value: true });
  root.INFERNAL_CITY_VOICES = Object.freeze({ cast: CAST, settings, say, stop, isSpeaking: () => Boolean(current) });
})(typeof window !== 'undefined' ? window : globalThis);
