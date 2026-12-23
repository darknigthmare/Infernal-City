// Journal de Guerre & Codex d’Origine (GAME_BIBLE §16.1) : 24 archives, chacune ouverte par un objectif tactique affiché.
(function installWarJournal(root) {
  'use strict';

  if (typeof GameEngine !== 'function') return;
  const proto = GameEngine.prototype;
  if (proto.__infernalCityWarJournalV1) return;
  Object.defineProperty(proto, '__infernalCityWarJournalV1', { value: true });

  // La chronologie compte les jours avant la première vague des Quatre Portes (J-1 : la veille).
  const COUNTERS = Object.freeze({
    choc_thermique: 'Chocs Thermiques', tempete_magnetique: 'Tempêtes Magnétiques', embrasement_toxique: 'Embrasements Toxiques',
    acid_rain: 'Vagues tenues sous la pluie acide', ion_storm: 'Vagues tenues sous la tempête ionique', infernal_fog: 'Vagues tenues dans la brume',
    flying: 'Ennemis volants abattus', lieutenants: 'Lieutenants vaincus', saboteurs: 'Saboteurs éliminés',
    untouched: 'Vagues sans dégât à la Citadelle'
  });
  const count = (id, goal) => ({ goal, value: engine => engine.warJournal.stats[id] || 0, objective: `${COUNTERS[id]} : ${goal}` });
  const once = (objective, done) => ({ goal: 1, value: engine => (done(engine) ? 1 : 0), objective });
  const operation = (id, name) => once(`Terminer l’Opération Mémoire « ${name} »`, engine => (engine.memoryOps?.done || []).includes(id));
  const feat = (id, objective) => once(objective, engine => (engine.memoryOps?.feats || []).includes(id));

  const ENTRIES = Object.freeze([
    {
      id: 'aria_first_night', part: 'Chute', date: 'J-63', author: 'Aria', title: 'La première nuit',
      ...operation('op_outer_fall', 'Chute du District Extérieur'),
      text: 'Le District Extérieur a tenu trois heures et quarante minutes. J’avais demandé six batteries ; on m’en avait accordé deux, des Minigun de musée et des pièges à flammes empruntés aux fonderies. Quand la rue des Verriers a cédé, j’ai donné l’ordre de reculer maison par maison, en comptant les portes à voix haute pour que personne ne coure. Nous avons ramené neuf cents civils derrière le mur. Je n’écrirai pas le nombre de ceux que nous n’avons pas ramenés : il est gravé dans la salle de garde, et je le salue chaque matin. Ce soir, Haven n’est plus une ville entourée de quartiers. C’est une citadelle entourée de ruines.'
    },
    {
      id: 'foundry_inventory', part: 'Chute', date: 'J-63', author: 'Nova', title: 'Inventaire des fonderies',
      ...feat('op_outer_fall', '« Chute du District Extérieur » : garder au moins 70 % d’intégrité'),
      text: 'Reçu à l’armurerie : quatorze canons rotatifs sans chargeur, trente lames de scierie, un camion de mines agricoles et une caisse étiquetée « divers, ne pas secouer ». J’ai secoué. C’était de la vaisselle. En une nuit, les ouvriers des fonderies ont monté des affûts sur des châssis de tramway, et le premier Lance-Lames a craché ses scies à quatre heures du matin. Il vibre, il hurle, il dévie d’un doigt vers la gauche ; je l’ai donc orienté d’un doigt vers la droite. On m’a demandé le nom officiel du modèle. J’ai répondu « ce qui reste ». Commandante Aria a souri pour la première fois depuis la rue des Verriers. Je garde le nom.'
    },
    {
      id: 'rin_embers', part: 'Chute', date: 'J-61', author: 'Rin', title: 'Le feu demande la permission',
      ...count('untouched', 5),
      text: 'Le temple brûlait, et ce n’était pas notre feu. J’ai appris ce soir-là qu’une flamme peut mentir : celle de la Légion de Géhenne ne réchauffe rien, elle réclame. J’ai sorti le brasier de ma grand-mère dans une marmite de cuisine, seul récipient assez laid pour qu’aucun démon ne le croie sacré. Dans la rue, des familles attendaient qu’on leur dise où aller. Je leur ai demandé, à chacune, si je pouvais allumer une torche devant leur porte. Toutes ont dit oui, sauf une vieille femme qui préférait l’obscurité ; nous l’avons escortée dans le noir. La garde d’un feu commence là : savoir pour qui on l’allume, et accepter qu’on n’en veuille pas.'
    },
    {
      id: 'stolen_bells', part: 'Chute', date: 'J-58', author: 'Kira', title: 'Les cloches volées',
      ...count('lieutenants', 4),
      text: 'Reconnaissance, vingt-trois heures. Le District Extérieur est vide, mais il n’est pas silencieux. Ils démontent nos alarmes. Pas pour nous rendre sourds : ils les fondent. J’ai vu une forme énorme, le dos courbé, choisir les cloches une par une et les écouter avant de les jeter au creuset. Derrière elle, un porteur traînait un cercueil de fer où l’on devinait encore l’écusson d’une garnison. Des officiers, donc. Une horde qui se dote d’officiers ne cherche plus à manger, elle cherche à gagner. J’ai rapporté un battant de cloche, le seul que j’aie pu dissimuler. S’ils font sonner leur machine un jour, je veux pouvoir répondre dans la même note.'
    },
    {
      id: 'convoy_ledger', part: 'Exode', date: 'J-47', author: 'Aria', title: 'Registre des quatre convois',
      ...operation('op_convoy_haven', 'Escorte Civile d’Haven'),
      text: 'Quatre transports, onze enfants assis sur des caisses de farine, une sage-femme, deux chèvres dont personne n’assume la présence. Aucun dôme au-dessus d’eux, aucun bouclier devant : seulement nos tourelles, et la vitesse d’un moteur fatigué. J’avais toujours cru que commander consistait à choisir où frapper. Cette route m’a appris l’inverse. On choisit d’abord ce qu’on refuse de perdre, puis on dispose le reste autour. Le chauffeur du troisième transport m’a demandé s’il devait accélérer. Je lui ai dit de rouler droit et de nous laisser le soin d’être en avance. Il a hoché la tête, puis il a mis la radio. Une vieille chanson de Haven, très lente. J’ai failli danser.'
    },
    {
      id: 'driver_song', part: 'Exode', date: 'J-47', author: 'Chauffeur du transport 3', title: 'La chanson du transport trois',
      ...feat('op_convoy_haven', '« Escorte Civile d’Haven » : amener les quatre transports à bon port'),
      text: 'On me demande un témoignage pour les archives, alors voici. Je livrais du pain. Je connaissais la route par cœur, ce qui ne sert à rien quand la route est pleine de choses avec des dents. La Commandante m’a dit de rouler droit. J’ai roulé droit. À ma gauche, une tourelle tirait si près que mes rétroviseurs tremblaient ; à ma droite, un gamin m’expliquait que les démons ont peur des chèvres. Je n’ai pas vérifié. Les quatre camions sont entrés l’un derrière l’autre, phares allumés, et quelqu’un sur le rempart a compté tout haut jusqu’à quatre. Depuis, quand je n’arrive pas à dormir, je compte jusqu’à quatre. Ça suffit presque toujours.'
    },
    {
      id: 'empty_sky', part: 'Exode', date: 'J-44', author: 'Sélène', title: 'Un ciel sans oiseaux',
      ...count('flying', 60),
      text: 'Observation du matin : aucun oiseau depuis onze jours. Les courants ascendants du réacteur en attiraient des centaines ; ils ont cédé la place à des silhouettes qui ne battent pas des ailes au bon rythme. Je tiens leur registre comme ma mère tenait celui des étoiles filantes. Corbeau d’os, à l’aube, solitaire. Phalène pâle, minuit, attirée par nos lampes. Une manta sans ombre qui n’apparaît dans aucun miroir. Elles ne nous attaquent pas encore. Elles apprennent la forme de nos toits. J’ai transmis au commandement une recommandation simple : cesser de regarder seulement les routes. Quelqu’un a répondu que le ciel n’était pas un front. Je lui ai offert mon registre et ma place près de la fenêtre.'
    },
    {
      id: 'relay_zero', part: 'Relais', date: 'J-31', author: 'Kira', title: 'Relais Zéro',
      ...operation('op_relay_zero', 'Relais Zéro'),
      text: 'Il existe sous le Salon Nocturne un relais radio condamné depuis vingt ans. Aucun plan ne le mentionne, ce qui en faisait l’adresse idéale pour quelqu’un comme moi. Aujourd’hui, je l’ai prêté. Depuis cette pièce, une seule fréquence commande toutes les batteries à la fois : le Cryo parle au Plasma, le Puits de Gravité prévient la Tesla, et la ville entière tire comme une seule personne. Nous avons tenu tant que la liaison a tenu. Ensuite, j’ai remis les scellés, effacé les noms et rangé la clé. Officiellement, le Relais Zéro reste condamné. Si vous lisez ceci, vous savez où je vais quand je ne veux pas être trouvée. Frappez deux fois, et acceptez que je ne réponde pas.'
    },
    {
      id: 'thermal_theorem', part: 'Relais', date: 'J-31', author: 'Nova', title: 'Théorème de la tasse',
      ...count('choc_thermique', 25),
      text: 'Expérience : verser du thé brûlant dans une tasse sortie du congélateur. Résultat : plus de tasse. Conclusion : si une tasse refuse de passer du froid extrême au chaud extrême, une carapace démoniaque devrait refuser aussi. J’ai couplé un Canon Cryo à un Mortier Plasma, réglé le retard à l’oreille, et la première cible s’est ouverte comme une porcelaine. Trente-cinq pour cent de dégâts supplémentaires, mesurés sur trois essais, sans changer un seul boulon. Rin prétend que son temple connaît le principe depuis des siècles et que les flammes fonctionnent aussi. Elle a raison, j’ai vérifié sur une deuxième tasse. Le mess m’a retiré l’accès au placard. La science progresse toujours contre l’avis du mess.'
    },
    {
      id: 'magnetic_choir', part: 'Relais', date: 'J-30', author: 'Sélène', title: 'Le chœur magnétique',
      ...count('tempete_magnetique', 15),
      text: 'Quand le Puits de Gravité tourne, j’entends une note tenue, très grave, à la limite de ce que le corps accepte d’appeler un son. Quand la Spire Tesla frappe au même endroit, la note se brise en accord. Les techniciens parlent de densité de charge et de trajectoires resserrées. C’est exact. Je préfère dire que la gravité rassemble et que la foudre conclut. J’ai demandé à écouter douze nuits de suite, sans intervenir, pour ne pas confondre ce que je perçois avec ce que j’espère. Douze fois, l’accord était juste. C’est la première prédiction que je signe sans marge d’erreur : ce qui est tenu ensemble peut être frappé ensemble. Cela vaut aussi, je le crains, pour nous.'
    },
    {
      id: 'green_flame', part: 'Relais', date: 'J-29', author: 'Rin', title: 'La flamme verte',
      ...count('embrasement_toxique', 15),
      text: 'Les Siphons de Nova laissent derrière eux une chair molle, saturée de corrosion. Les jeunes gardes détournent les yeux ; moi, j’ai pensé à l’huile qui imbibe une mèche. J’ai soufflé une seule braise, et le feu a pris en vert. Une couleur que mes maîtres réservaient aux funérailles. J’ai hésité avant de l’écrire ici. Une arme née d’un rite de deuil mérite qu’on se souvienne du deuil. Alors voici la règle que j’ai obtenue : chaque fois qu’une équipe apprend cet embrasement, elle apprend aussi le nom de la personne qu’elle voudrait qu’on brûle dignement, un jour lointain. Personne ne plaisante pendant cette partie de la formation. Ensuite, oui, on recommence à plaisanter.'
    },
    {
      id: 'saboteur_glove', part: 'Relais', date: 'J-26', author: 'Kira', title: 'Le gant sous la batterie quatre',
      ...count('saboteurs', 10),
      text: 'Batterie quatre, coupée net à trois heures. Pas une trace d’impact, pas une alarme. Sous l’affût, j’ai trouvé un gant à six doigts et une charge collée au câble principal, posée proprement, presque avec respect. J’ai reconnu la méthode, puisque c’est la mienne. On n’envoie pas la foule contre une porte quand on peut envoyer quelqu’un contre la serrure. J’ai donc écrit une consigne que tout le monde trouve paranoïaque : ne regardez pas l’ennemi qui crie, cherchez celui qui marche. Gardez une tourelle réglée sur les élites, une barrière sur la ligne du bond, et méfiez-vous du calme. J’ai gardé le gant. Il me rappelle que quelqu’un, en face, travaille aussi soigneusement que moi.'
    },
    {
      id: 'eight_walls', part: 'Fondation', date: 'J-20', author: 'Nova', title: 'Pourquoi huit côtés',
      ...once('Repousser la vague 10 d’une campagne', engine => (Number(engine.bestWave) || 0) >= 10),
      text: 'On me demande souvent pourquoi la Citadelle a huit côtés. La réponse poétique parle de rose des vents et d’équilibre. La réponse exacte tient en une ligne : c’était un réservoir. Un réservoir d’eau octogonal, si solide que personne n’avait jamais réussi à le démolir. Nous avons coulé le réacteur au centre, posé les batteries sur le bord et ouvert quatre portes, parce que les réfugiés arrivaient de quatre directions. Voilà la fondation de Haven : pas un plan, une série de décisions raisonnables prises par des gens épuisés. Je préfère cette version. Un palais se défend par orgueil. Un réservoir, on le défend parce que tout le monde boit dedans.'
    },
    {
      id: 'aegis_birth', part: 'Fondation', date: 'J-9', author: 'Aria', title: 'Éveil du dôme',
      ...operation('op_aegis_birth', 'Éveil du Dôme Aegis'),
      text: 'Le dôme s’est levé à dix-neuf heures douze. Avant lui, « Aegis » désignait un bouclier au bout d’un bras, le mien ou celui de ma voisine. Maintenant c’est un ciel. Nova l’avait surchargé, par prudence affirme-t-elle ; à chaque pulsation, l’air claquait et les assaillants reculaient d’un pas. Des enfants ont touché la lumière depuis les remparts et ont demandé si elle pouvait tomber. J’ai répondu la vérité : oui, si nous cessons de l’entretenir. Un dôme n’est pas une promesse que le monde nous fait, c’est un travail que nous nous partageons. J’ai inscrit les premiers tours de garde. Le mien commence à minuit. Je crois que personne n’a dormi, et que personne ne s’en est plaint.'
    },
    {
      id: 'aegis_margin', part: 'Fondation', date: 'J-9', author: 'Nova', title: 'Marge de sécurité',
      ...feat('op_aegis_birth', '« Éveil du Dôme Aegis » : ne jamais laisser le dôme se rompre'),
      text: 'Note technique, à lire avant de me crier dessus. Oui, j’ai injecté deux fois et demie la puissance nominale. Oui, je savais que l’excédent partirait en décharges. C’était l’idée. Un générateur neuf cache ses défauts ; un générateur surchargé les avoue tout de suite, pendant que l’équipe est debout et que les outils sont sortis. Trois joints ont fondu, un seul comptait. Depuis, le dôme tourne sous sa limite et je dors enfin. J’ai fait graver sur le socle : « Marge de sécurité : les gens autour ». Aria m’a demandé si c’était une norme. J’ai dit que ça le deviendrait. À vingt-sept ans, on m’a confié une armurerie ; à la fin de la semaine, j’avais un ciel sur les bras.'
    },
    {
      id: 'acid_almanac', part: 'Siège du ciel', date: 'J-17', author: 'Sélène', title: 'Almanach des pluies',
      ...count('acid_rain', 3),
      text: 'La pluie acide n’est pas née avec la guerre, mais la guerre l’a rendue régulière. Elle tombe quand les fumées de la Bioforge rencontrent l’air froid du réacteur. J’ai placé des plaques d’acier sur le toit de l’observatoire et mesuré leur usure au matin : les armures ennemies perdent environ quinze pour cent de leur épaisseur utile sous l’averse. Les nôtres sont vernies par Nova ; les leurs ne le sont pas. C’est la seule fois où le ciel prend parti. Dans mon enfance, il pleuvait toujours dans la cour, et ma mère prétendait que l’eau rendait les murs honnêtes. J’écris donc ma recommandation comme elle l’aurait dite : quand il pleut vert, frappez les lourds.'
    },
    {
      id: 'ion_letters', part: 'Siège du ciel', date: 'J-15', author: 'Kira', title: 'Lettres dans la foudre',
      ...count('ion_storm', 3),
      text: 'Pendant une tempête ionique, toutes les fréquences se mélangent. J’ai entendu une recette de soupe, un ordre de tir, et ma propre voix enregistrée des années plus tôt sous un nom que je ne porte plus. Le brouillage raccourcit la vue des batteries lointaines d’un bon dixième : Railgun, missiles et canon orbital tirent dans du coton. En échange, tout ce qui se recharge près du réacteur se recharge plus vite, nous comprises. J’ai recousu mon hologramme en deux fois moins de gestes que d’habitude. Conseil aux nouvelles : les nuits d’orage, ne comptez pas sur le loin. Comptez sur vos mains, sur la personne à côté de vous, et sur le pouvoir qui revient plus tôt que prévu.'
    },
    {
      id: 'fog_vigil', part: 'Siège du ciel', date: 'J-13', author: 'Rin', title: 'Veillée dans la brume',
      ...count('infernal_fog', 3),
      text: 'La brume infernale sent le bois mouillé et le cuivre. Elle avale les radars à cent pas des portes, si bien que les veilleurs annoncent des nombres faux avec une voix très sûre. J’ai renvoyé tout le monde à ce qui ne ment pas : la chaleur sur le visage, le bruit des graviers, le poids d’une main sur une épaule. Dans la brume, les armes courtes sont les meilleures, parce que l’ennemi arrive déjà près et déjà surpris. Nous avons tenu la porte sud avec des pièges à flammes, des lames et beaucoup de silence. À l’aube, une recrue m’a demandé comment j’avais su où tirer. Je n’ai pas su. J’ai attendu que la brume me réponde.'
    },
    {
      id: 'leviathan_shadow', part: 'Veille', date: 'J-1', author: 'Aria', title: 'L’ombre au bout du quai',
      ...operation('op_first_leviathan', 'Ombre du Premier Léviathan'),
      text: 'Il n’est pas sorti de l’eau : c’est l’eau qui s’est retirée de lui. D’abord les batteries du quai ont perdu leurs cibles, une par une, à mesure que son ombre les recouvrait. Ensuite nous l’avons vu, et chacun a compris pourquoi les vieilles cartes laissent cet endroit en blanc. Nous ne l’avons pas tué. Nous l’avons blessé assez pour qu’il doute, et il est reparti sans hâte, comme on note une adresse. J’ai fait doubler les gardes et vérifier les quatre portes. Il reviendra quand il aura rassemblé ce qui marche, rampe et vole. Demain, sans doute, la première vague. Je dépose ce carnet aux archives ; j’en ouvrirai un neuf si nous sommes encore là pour l’écrire.'
    },
    {
      id: 'harbour_silence', part: 'Veille', date: 'J-1', author: 'Kira', title: 'Ce que le port a tu',
      ...feat('op_first_leviathan', '« Ombre du Premier Léviathan » : garder au moins 60 % d’intégrité'),
      text: 'Rapport non transmis. Après le retrait du Léviathan, je suis descendue seule au bout du quai. Il avait laissé une écaille grande comme une porte, encore tiède. Dessous, quelqu’un avait gravé des signes, dix marques disposées en cercle, chacune différente. Pas des griffures : des sceaux. Une bête ne porte pas de sceaux. On les lui pose. J’en conclus que cette chose obéit, ou qu’elle a obéi, à dix volontés qui se partagent nos ruines comme des sièges autour d’une table. J’aurais dû le dire à Aria ce soir. Elle avait enfin fermé les yeux, assise contre un affût. J’ai décidé que dix ennemies pouvaient attendre le matin. Je dépose l’écaille ici, avec mes excuses et le croquis.'
    },
    {
      id: 'vespera_refusal', part: 'De l’autre côté', date: 'J-40', author: 'Vespera', title: 'Refus d’hommage',
      ...once('Conclure une alliance libre avec Vespera', () => HERO_CLASSES.vespera?.allied === true),
      text: 'À celles qui m’ont écrit pour réclamer mon hommage : je n’en rends pas. En cent quarante-six ans, j’ai vu passer assez de couronnes pour savoir qu’elles pèsent surtout sur celles qui s’agenouillent. Vous m’annoncez la chute d’une cité de réfugiés comme on annonce un bal. J’irai la voir de mes yeux, avec mes armes et sous ma propre bannière, puisque vos troupes encombrent déjà ma frontière. Si ses défenseurs plient, je prendrai ce qui reste avant vous. S’ils tiennent, je saurai qu’il existe enfin, de ce côté du monde, quelqu’un avec qui parler debout. Ne prenez pas ma curiosité pour de la loyauté. Je ne sers personne, et surtout pas une table où l’on m’assigne une chaise.'
    },
    {
      id: 'carmilla_burnt_page', part: 'De l’autre côté', date: 'J-36', author: 'Carmilla', title: 'La page brûlée',
      ...once('Conclure une alliance libre avec Carmilla', () => HERO_CLASSES.carmilla?.allied === true),
      text: 'J’ai brûlé une page ce soir. Elle portait la promesse, faite il y a deux siècles, de prêter mes lances à quiconque marcherait sur les terres du nord. Je l’avais signée dans la crainte, et un pacte signé dans la crainte n’est qu’une chaîne avec une belle écriture. Le messager des Trônes m’a rappelé l’usage. Je lui ai rappelé que j’étais plus vieille que l’usage. J’irai pourtant à Haven, car mes gens ont faim et que je préfère demander moi-même le prix du passage plutôt que de l’envoyer prendre. S’ils me combattent sans me haïr, nous aurons quelque chose à nous dire. J’emporte le registre, une plume et une coupe scellée. On ne sait jamais qui, au bout du siège, saura attendre avant de boire.'
    },
    {
      id: 'tower_doorstep', part: 'De l’autre côté', date: 'Sans date', author: 'Sélène', title: 'Le seuil de l’Infinitum',
      ...once('Sécuriser l’étage 10 de la Tour Infinitum', engine => (Number(engine.towerFloor) || 1) > 10 || engine.towerCompleted === true),
      text: 'La Tour n’était pas là hier, et le registre du cadastre affirme qu’elle y est depuis toujours. Chaque étage pose une question différente avec les mêmes monstres. J’ai voulu la prédire ; elle a changé de règle pendant que j’écrivais. J’y ai vu des créatures plus anciennes que leurs légions, au bouclier qui cicatrise, à la peau qui s’efface, au corps qui refuse de mourir en une seule fois. Je les appelle Apex, faute d’un mot plus humble. Elles n’apparaissent qu’en hauteur, là où il ne reste plus de ville à protéger, seulement la volonté de continuer. Je note l’adresse de la porte sans la juger. Certaines viennent y chercher une récompense. D’autres vérifient qu’elles savent encore redescendre.'
    },
    {
      id: 'ten_seats', part: 'De l’autre côté', date: 'Sans date', author: 'Archives de Haven', title: 'Dix sièges, une table',
      ...once('Neutraliser cinq Trônes dans une même Ruée des Trônes', engine => (engine.bossRush?.bestRound || 0) >= 5),
      text: 'Synthèse des pièces versées au Codex : le croquis de Kira, le refus de Vespera, la page brûlée de Carmilla. Toutes décrivent la même table et les mêmes dix sièges. Bioforge, Ossuaire, Vide, Géhenne, Éclipse, Peste, Marée, Essaim, Cendre, Cauchemar : dix légions, dix souveraines, et aucune amitié entre elles. Elles ne nous assiègent pas ensemble, elles se surveillent en nous assiégeant. C’est sans doute la seule raison pour laquelle Haven a survécu à sa première semaine. La Ruée des Trônes a été conçue à partir de ces documents, comme un exercice : que se passerait-il si elles cessaient de se méfier les unes des autres ? L’exercice n’a pas de fin prévue. La question non plus.'
    }
  ].map(Object.freeze));

  const byId = Object.fromEntries(ENTRIES.map(entry => [entry.id, entry]));
  const clean = value => {
    const source = value && typeof value === 'object' ? value : {};
    const list = key => [...new Set(Array.isArray(source[key]) ? source[key] : [])].filter(id => Object.hasOwn(byId, id));
    const stats = Object.fromEntries(Object.keys(COUNTERS).map(id => [
      id, Math.max(0, Math.min(1e6, Math.floor(Number(source.stats?.[id])) || 0))
    ]));
    return { unlocked: list('unlocked'), read: list('read'), stats };
  };
  const ensure = engine => { engine.warJournal ||= clean(null); return engine.warJournal; };

  // --- Progression --------------------------------------------------------

  // Pendant l’Assaut Inversé, le joueur commande la horde : rien n’y compte pour Haven.
  proto.recordWarJournal = function recordWarJournal(id, amount = 1) {
    if (this.reverseAssault) return;
    const { stats } = ensure(this);
    if (Object.hasOwn(COUNTERS, id)) stats[id] = Math.min(1e6, (stats[id] || 0) + amount);
  };

  // Une archive ouverte le reste, même si la partie qui l’a gagnée est abandonnée.
  proto.syncWarJournal = function syncWarJournal(quiet = false) {
    const journal = ensure(this);
    const fresh = ENTRIES.filter(entry => !journal.unlocked.includes(entry.id) && entry.value(this) >= entry.goal);
    fresh.forEach(entry => journal.unlocked.push(entry.id));
    if (fresh.length && !quiet) {
      const text = fresh.length === 1 ? `Journal de Guerre : « ${fresh[0].title} »` : `Journal de Guerre : ${fresh.length} archives ouvertes`;
      this.showFeedback(text, '#fbbf24');
      this.announce?.(text);
    }
    return fresh;
  };

  const baseLoad = proto.loadProgress;
  proto.loadProgress = function loadProgressWithJournal() {
    const result = baseLoad.call(this);
    this.warJournal = clean(null);
    try {
      this.warJournal = clean(JSON.parse(localStorage.getItem(CAMPAIGN_STORAGE_KEY) || 'null')?.warJournal);
    } catch (_) { /* La lecture de base a déjà signalé une sauvegarde illisible. */ }
    return result;
  };
  const baseSaveData = proto.createCampaignSaveData;
  proto.createCampaignSaveData = function createSaveDataWithJournal() {
    return { ...baseSaveData.call(this), warJournal: clean(ensure(this)) };
  };

  const baseDefenseDamage = proto.damageEnemyFromDefense;
  proto.damageEnemyFromDefense = function countSynergies(defense, enemy, amount) {
    const before = enemy?.lastSynergyTime;
    const result = baseDefenseDamage.call(this, defense, enemy, amount);
    if (enemy && enemy.lastSynergyTime !== before) this.recordWarJournal(enemy.lastSynergyId);
    return result;
  };

  const baseKill = proto.killEnemy;
  proto.killEnemy = function countKills(enemy) {
    const alive = enemy && !enemy.dead;
    const result = baseKill.call(this, enemy);
    if (!alive) return result;
    if (this.isEnemyFlying(enemy)) this.recordWarJournal('flying');
    if (enemy.isMiniBoss) this.recordWarJournal('lieutenants');
    if (enemy.saboteur) this.recordWarJournal('saboteurs');
    return result;
  };

  const baseComplete = proto.completeWave;
  proto.completeWave = function countWaves() {
    const secured = this.waveActive && !this.waveRewardClaimed;
    const weather = this.getActiveTacticalWeather();
    const untouched = this.citadel.hp >= (Number(this.waveStartCitadelHp) || this.citadel.maxHp);
    const result = baseComplete.call(this);
    if (!secured) return result;
    this.recordWarJournal(weather);
    if (untouched) this.recordWarJournal('untouched');
    this.syncWarJournal();
    this.saveProgress();
    return result;
  };

  // --- Lecture ------------------------------------------------------------

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    // Espaces insécables : ni guillemet ni signe % seul en début de ligne.
    if (text !== undefined) node.textContent = String(text).replace(/ (?=[»%:;!?◆])|(?<=«) /gu, '\u00a0');
    if (tag === 'button') node.type = 'button';
    return node;
  }

  function progressText(engine, entry) {
    const value = Math.min(entry.goal, entry.value(engine));
    return entry.goal > 1 ? `${entry.objective} (${value} / ${entry.goal})` : entry.objective;
  }

  proto.openWarJournal = function openWarJournal(selectedId = null) {
    const app = document.getElementById('app-container');
    if (!app) return false;
    this.syncWarJournal(true);
    const journal = ensure(this);
    let modal = document.getElementById('war-journal-modal');
    if (!modal) {
      modal = el('div', 'modal-overlay');
      modal.id = 'war-journal-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'war-journal-title');
      app.appendChild(modal);
    }
    const box = el('div', 'modal-box wj-box');
    const close = el('button', 'btn-close', '×');
    close.setAttribute('aria-label', 'Fermer le Journal de Guerre');
    close.addEventListener('click', () => this.closeModal(modal));
    const title = el('h2', 'modal-title', 'JOURNAL DE GUERRE & CODEX D’ORIGINE');
    title.id = 'war-journal-title';
    const summary = el('p', 'modal-subtitle', `${journal.unlocked.length} / ${ENTRIES.length} archives ouvertes. Les dates comptent les jours avant la première vague des Quatre Portes.`);
    const layout = el('div', 'wj-layout');
    const index = el('nav', 'wj-index');
    index.setAttribute('aria-label', 'Archives');
    const page = el('article', 'wj-page');
    page.tabIndex = -1;
    page.setAttribute('aria-live', 'polite');

    const show = entry => {
      const open = journal.unlocked.includes(entry.id);
      index.querySelectorAll('button').forEach(button => {
        const current = button.dataset.entry === entry.id;
        if (current) button.setAttribute('aria-current', 'true'); else button.removeAttribute('aria-current');
        if (current && open) button.classList.remove('is-new');
      });
      page.dataset.state = open ? 'open' : 'locked';
      page.replaceChildren(
        el('p', 'wj-meta', open ? `${entry.date} · ${entry.author} · ${entry.part}` : `${entry.part} · archive scellée`),
        el('h3', '', open ? entry.title : 'Archive scellée'),
        el('p', 'wj-text', open ? entry.text : 'Cette page se lira une fois l’objectif accompli.'),
        el('p', 'wj-goal', `${open ? 'Objectif accompli' : 'Objectif'} : ${progressText(this, entry)}`)
      );
      page.scrollTop = 0;
      if (open && !journal.read.includes(entry.id)) {
        journal.read.push(entry.id);
        this.saveProgress();
      }
    };

    [...new Set(ENTRIES.map(entry => entry.part))].forEach(part => {
      index.appendChild(el('h3', '', part));
      ENTRIES.filter(entry => entry.part === part).forEach(entry => {
        const open = journal.unlocked.includes(entry.id);
        const button = el('button', `wj-link${open ? '' : ' is-locked'}${open && !journal.read.includes(entry.id) ? ' is-new' : ''}`);
        button.dataset.entry = entry.id;
        button.append(el('strong', '', open ? entry.title : 'Archive scellée'), el('small', '', open ? `${entry.date} · ${entry.author}` : progressText(this, entry)));
        button.addEventListener('click', () => {
          show(entry);
          if (page.offsetTop > index.offsetTop) page.scrollIntoView({ block: 'nearest', behavior: this.prefersReducedMotion ? 'auto' : 'smooth' });
        });
        index.appendChild(button);
      });
    });
    layout.append(index, page);
    box.append(close, title, summary, layout);
    modal.replaceChildren(box);
    show(byId[selectedId]
      || ENTRIES.find(entry => journal.unlocked.includes(entry.id) && !journal.read.includes(entry.id))
      || ENTRIES.find(entry => journal.unlocked.includes(entry.id)) || ENTRIES[0]);
    this.openModal(modal);
    return true;
  };

  root.INFERNAL_CITY_WAR_JOURNAL = Object.freeze({ entries: ENTRIES, counters: COUNTERS, clean });
})(typeof window !== 'undefined' ? window : globalThis);
