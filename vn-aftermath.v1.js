/**
 * Infernal City — « Aftermath & Réconciliation », 20 dialogues croisés (GAME_BIBLE §16.4).
 * Après le Jugement du Zénith : les dix anciennes souveraines vivent à Haven ou à portée de voix.
 * Chaque Trône tient deux chapitres ; les seize Valkyries sont toutes présentes.
 * Même format de texte que vn-prequel.v1.js, où se trouve aussi la chronologie d’avant-siège.
 *
 * CHRONOLOGIE (jours après la chute de L’Architecte Zéro)
 *   J+3 veillée d’Isolde · J+5 mur nord · J+8 rhume de Freyja · J+10 dernier signal de Lanterne-Six
 *   J+12 premier sommeil de Noctis · J+15 Ysmer · J+20 temple de Rin · J+30 le marché rouvre
 *   J+40 banquet polaire · J+45 lampe de Malika · J+50 Noctis rend les voix
 *
 * VOIX (Valkyries)
 *   Nyx       argot de réseau, minuscule tendresse, café brûlé.
 *   Aurelia   élégance d’horlogère, articles numérotés, pudeur.
 *   Maris     marine et moqueuse, se tait quand c’est grave.
 *   Zahra     lumineuse, proverbes de son cru.
 *   Mircalla  précieuse, mordante, ne supporte pas qu’on décide de son image.
 *   Isolde    grave et musicale, écoute avant de chanter.
 *   Hana      trois mots là où d’autres en mettent trente.
 *   Freyja    tonitruante, nourriture et serments, délicate par surprise.
 *   Vega      chevaleresque jusqu’au comique involontaire.
 *   Amara     curieuse, questions en rafale, parle aux plantes.
 * VOIX (Trônes)
 *   Xyra      clinique, « itération », découvre l’embarras.
 *   Ossuary   cérémonieuse, appelle chaque mort par son nom.
 *   Nhal’Zara dépouillée, voit la fin des phrases avant leur début.
 *   Astarra   ardente, contractuelle, déteste la pitié.
 *   Umbrael   murmure, demi-réponses, timidité immense.
 *   Pestifera docteure joviale, sans filtre.
 *   Vexara    amirale, parle en journal de bord.
 *   Kali-X    pourcentages, a déjà eu cette conversation.
 *   Malika    conteuse, marchande tout, surtout ses aveux.
 *   Noctis    voix douce, analyse les autres pour ne pas parler d’elle.
 */
(function exposeAftermath(root) {
  'use strict';

  const THRONE = 'assets/vn/cg/villains/';

  const chapters = [
    {
      id: 'briques-du-nord', hero: 'aria', throne: 'astarra', title: 'Les briques du mur nord', subtitle: 'Aria & Astarra · J+5',
      summary: 'La Reine des Enfers s’est présentée au chantier à l’aube. Elle a demandé une truelle et n’a pas dit bonjour.',
      backdrop: THRONE + 'astarra-intro-v1.webp', music: 'slow-synth',
      open: `
N Le mur nord est à hauteur de genou. D’un côté du cordeau, Aria. De l’autre, Astarra, qui cuit chaque brique entre ses paumes avant de la poser.
H Elle est là depuis cinq heures. Elle a refusé le café. Elle a refusé le casque.
T@firm J’ai détruit ce mur. Le contrat est simple : je le refais. Ensuite nous serons quittes.
H Quittes de quoi ?
T@tense Du mur. Ne sois pas stupide.
P Et si une brique fissure ?
T Mes briques ne fissurent pas.
N La brique fissure. Astarra la regarde comme on regarde un vassal en retard.
H@amused Trop chaud. Doucement, à la fin. On n’est pas au pillage.`,
      q1: 'Aria vous tend une truelle. Il reste une place de chaque côté du cordeau.',
      a1: ['Travailler du côté d’Astarra', `
N Vous vous agenouillez près de l’ancienne reine. La chaleur vous sèche les yeux. Elle s’écarte, d’à peine une main.
T Tu es à côté de moi. On te verra.
P C’est un mur. On est tous les deux derrière.
T@sad …Passe-moi le mortier. Pas celui-là. L’autre. Merci.
H@amused Elle a dit merci. Notez l’heure.`],
      b1: ['Travailler du côté d’Aria', `
N Vous prenez place près d’Aria. Sans un mot, elle ajuste votre poignet sur le manche.
H Elle cuit, on pose. Elle va plus vite que nous. Elle attend pourtant à chaque rang, tu as vu ?
T J’ai entendu.
H C’était fait pour.
T@amused Insolente. Je t’aurais nommée générale.`],
      mid: `
N Au septième rang, Aria sort un stylo gras de sa poche de poitrine. Elle écrit sur la tranche d’une brique, puis la pose, l’inscription à l’intérieur du mur.
T Que fais-tu ?
H@sad Malo Drey. Il est mort à douze mètres d’ici. Personne ne lira la brique. Lui, il sera dans le mur.
N Astarra ne bouge plus. L’air tremble autour de ses épaules.
T@tense Je ne demanderai pas pardon. J’ai entendu des rois me le demander. C’est un bruit qu’on fait avec la bouche.
H Je ne te l’ai pas demandé.
T@sad Combien de noms as-tu ?
H Deux cent six. Il me reste quatre stylos.`,
      q2: 'Astarra tend une main ouverte, paume vers le haut, sans vous regarder ni l’une ni l’autre.',
      a2: ['Lui donner un stylo', `
N Le premier fond aussitôt. Le deuxième aussi. Pour le troisième, elle ferme les yeux et ses mains deviennent grises, puis froides. Vous ne saviez pas qu’elle pouvait.
T@firm Dicte.
H@sad Hélène Marchetti. Deux T, un I.
N Elle écrit très lentement, comme quelqu’un qui apprend un alphabet. À la vingtième brique, elle n’a plus besoin qu’on épelle.`],
      b2: ['Lui dire que c’est à Aria d’en décider', `
P Ce n’est pas à moi de te le donner.
T Non. C’est exact.
N Aria fait rouler le stylo entre ses doigts. Longtemps.
H@firm Pas les noms. Pas aujourd’hui. Tu peux tenir la lampe.
T@warm Je peux tenir la lampe.
N Elle ouvre la main. Une flamme basse, égale, qui ne tremble pas une seule fois jusqu’au soir.`],
      end: `
N Quand la relève arrive, le mur leur monte à la taille. Les deux femmes s’y adossent, chacune de son côté.
T Nous ne sommes pas quittes.
H Non.
T Alors je reviens demain. Cinq heures.
?1a Alors je reviens demain. Cinq heures. Et l’autre personne aussi, de mon côté du cordeau. Elle pose de travers, mais elle pose.
?1b Alors je reviens demain. Cinq heures. Et toi, le renfort de la générale : apporte du café. J’ai changé d’avis.
H@warm Six heures. J’ai une vie, maintenant.
N Quelqu’un a planté une pancarte sur le chantier : « Ceci est normal. » L’écriture est celle de Nova.
?neuf-minutes.2a Une brique encore, avant de partir : « neuf minutes ». Aria la pose elle-même. Dans toute la ville, vous êtes deux à savoir la lire.`,
      pause: ['Poser la truelle et prendre un moment', `
H Va. Un mur, ça attend. C’est même son métier.
T Celui-ci n’a pas toujours su.
N Les deux femmes reprennent sans vous, en silence, à la même cadence.`]
    },
    {
      id: 'sirenes-rendues', hero: 'kira', throne: 'umbrael', title: 'La femme derrière la silhouette', subtitle: 'Kira & Umbrael · J+6',
      summary: 'Kira cherchait un client sans visage. Il vit à présent dans son ombre, et il a apporté des mandarines.',
      backdrop: THRONE + 'umbrael-defeat-v1.webp', music: 'noir-electronic',
      open: `
N Toit du relais d’alarme nord, deux heures trente et une. Kira a la pince dans la poche. Son ombre, sur le mur, n’imite pas tout à fait ses gestes.
H Tu peux sortir. Je t’ai vue mettre mes hanches de travers.
T …Pardon. Elles sont difficiles.
N L’ombre se décolle du béton. Umbrael tient un filet à provisions devant elle, comme un bouclier.
T J’ai… il y avait un étal. Tu aimes les mandarines. Je te suivais, avant. Pour le travail.
H@tense Onze minutes. Payé d’avance. C’était ta voix ?
T@sad C’était ta voix. Je l’avais empruntée. Tu te méfies de tout le monde, sauf d’elle.
P Vous préférez que je vous laisse ?
H Non. S’il y a un témoin, je serai obligée d’être spirituelle.`,
      q1: 'Umbrael vous regarde aussi, du fond de sa capuche. On le devine à ce que l’obscurité se tourne vers vous.',
      a1: ['Demander à Umbrael pourquoi elle avait choisi Kira', `
P Pourquoi elle ?
T Parce que… elle entre dans les endroits et ils ne savent pas qu’elle est venue. J’étais jalouse. Moi, je n’entre pas. Je suis déjà là.
T@sad Je voulais voir quelqu’un choisir de revenir en arrière. Elle l’a fait. Sept minutes. J’étais dans le voyant éteint. Je n’ai pas aidé.
H@tense Tu étais… Tu m’as entendue hurler sur une lampe.
T J’ai trouvé ça très beau. Je n’ai pas su à qui le dire.`],
      b1: ['Demander à Kira ce qu’elle voulait, en retrouvant le client', `
P Tu voulais quoi, quand tu l’aurais trouvé ?
H Lui casser le nez. J’avais un plan. En quatre points. Le nez, c’était les quatre points.
T@tense Je peux… en faire un. Si ça aide.
N Sur le mur, l’ombre de la capuche hésite, puis se dessine un nez. Trop grand. Kira émet un bruit étranglé.
H@amused C’est déloyal. On ne frappe pas quelqu’un qui a un nez pareil.`],
      mid: `
N Elles s’assoient au bord du toit, l’une à côté de l’autre, avec entre elles la place exacte d’une troisième personne.
H@sad Je porte ça toute seule depuis la nuit de la Brèche. Je compte les jours, comme Aria compte tout. Et je découvre qu’on était deux dans la pièce.
T Je peux en porter… la moitié ?
H Ça ne se divise pas. J’ai essayé. Ça se multiplie.
T@sad Alors… je peux être assise à côté. Pendant.
N Kira épluche une mandarine. Elle ne la tend pas : elle la pose sur le béton, à mi-chemin.
H Pourquoi tu ne montres jamais ton visage ?
T Personne n’a… Les gens demandent ce que je suis. Pas si j’en ai un.`,
      q2: 'Kira vous consulte d’un sourcil. Elle a peur de ce qu’elle s’apprête à demander.',
      a2: ['Leur tourner le dos, pour qu’elles soient seules', `
N Vous regardez la ville. Derrière vous, un froissement comme une étoffe qu’on ôte. Un silence.
H@surprised …Oh.
T C’est… décevant ?
H@warm Tu as des taches de rousseur. La Maîtresse des Ombres a des TACHES DE ROUSSEUR.
N Vous ne vous retournez pas. Personne ne vous le demande, et tout le monde vous en sait gré.`],
      b2: ['Suggérer que rien n’a besoin d’être montré ce soir', `
P Le visage peut attendre. Il est bien, là où il est.
T@warm …Oui. Merci.
H Alors autre chose. Donne-moi une chose vraie. Petite.
T@surprised Je… connais toutes les paroles de tes chansons tristes. Tu les mets fort. J’ai pleuré à celle du phare.
H@surprised Tout le monde pleure à celle du phare. C’est la première fois que quelqu’un l’avoue.`],
      end: `
N Deux heures quarante-deux. Kira sort la pince de sa poche et, sans la moindre cérémonie, la laisse tomber dans la gaine d’aération.
H Voilà. Onze minutes. On les a passées à manger des mandarines. Ça ne répare rien.
T Non. Mais… demain ?
?1a Non. Mais demain, je peux revenir. Comme toi tu étais revenue.
?1b Non. Mais… demain ? J’aurai un plus petit nez.
H@warm Demain, trois heures. Et tu passes par l’escalier, comme les gens. Je te laisserai la porte ouverte.
N En redescendant, vous voyez deux ombres sur le mur. Elles ne se touchent pas. L’une a ralenti pour que l’autre la rattrape.
?onze-minutes.1b En redescendant, vous voyez deux ombres sur le mur. Kira a libéré l’escalier pour Umbrael, d’un pas de côté. Vous reconnaissez le geste : c’était le vôtre.`,
      pause: ['Les laisser entre elles, avec les mandarines', `
H@tense Traître. Je vais devoir être sincère sans public.
T On peut… se taire. Je suis très bonne.
N Vous refermez la trappe. Il vous semble que votre ombre vous dit au revoir.`]
    },
    {
      id: 'cendre-du-temple', hero: 'rin', throne: 'astarra', title: 'Ce que brûler veut dire', subtitle: 'Rin & Astarra · J+20',
      summary: 'Astarra a donné l’ordre qui a coûté la vie à Sanae. Rin l’invite dans les ruines, avec un balai.',
      backdrop: THRONE + 'astarra-defeat-v1.webp', music: 'ritual-flame',
      open: `
N Du temple de Braise restent quatre piliers et un sol noir. Rin a relevé ses manches. Elle lance un balai ; Astarra l’attrape au vol, scandalisée.
T Je suis venue répondre d’un acte de guerre.
H@firm Et moi, je suis venue balayer. On fera les deux.
T@tense Tu devrais me haïr. C’est la procédure.
H Oh, je t’ai haïe ! Des semaines ! Par les sept foyers et la marmite, je t’ai haïe en épluchant, en priant, en dormant. J’ai maigri. Bao s’est inquiété.
P Et maintenant ?
H@sad Maintenant j’ai faim. Je ne sais pas encore ce que ça veut dire. Balaye par là, il y a du verre.`,
      q1: 'Astarra tient le balai à l’envers. Rin a les yeux brillants et ne plaisante plus qu’à moitié.',
      a1: ['Rester près de Rin', `
N Vous ramassez les éclats à côté d’elle. Elle vous parle entre ses dents.
H@tense Si je me mets à crier, tu me laisses crier. Si je me mets à lui faire un gâteau, tu m’assommes.
P Reçu.
H@warm Bon. Merci. J’avais besoin que quelqu’un connaisse le plan.`],
      b1: ['Montrer à Astarra comment on balaie', `
N Vous retournez le balai entre ses mains. Elle observe les poils comme une énigme.
T On m’a servie six cents ans. Je n’ai jamais vu la poussière qu’après coup.
P Vers toi, pas vers les autres.
T@sad …C’est donc là qu’on se trompe.
H@amused J’ai rien dit. Mais je l’ai pensé très fort.`],
      mid: `
N Sous le dernier tas de cendre apparaît une dalle. Au centre, un creux : le foyer.
T Mes molosses cherchaient de la chaleur. J’avais ordonné qu’on ne laisse aucun feu qui ne soit pas le mien.
H@sad Ma grand-mère leur en a fait un. Au bout de cette rue. Quatre-vingt-un ans, du petit bois et une théière.
T On me l’a rapporté. « Une vieille femme a tenu la forge jusqu’au matin. » J’ai demandé son nom. Personne n’avait pensé à le lui demander.
H Sanae. Elle détestait qu’on dise « tenue ». Elle aurait dit : j’ai fait bouillir de l’eau.
N Une flamme monte aux doigts d’Astarra, par habitude. Elle la regarde, et la referme dans son poing.
T@tense Je ne sais que faire brûler. Dis-moi ce que tu attends de moi, prêtresse, et je le signerai.`,
      q2: 'Rin inspire, puis vous passe la question d’un regard : elle ne veut pas répondre sous le coup de la colère.',
      a2: ['Suggérer de laisser le foyer vide aujourd’hui', `
P Il n’a pas besoin d’être rallumé aujourd’hui.
H@sad Non. Il n’a pas besoin.
T Vide, il accuse.
H@firm Vide, il attend. C’est toi qui entends une accusation. Assieds-toi devant et écoute jusqu’à ce que ça change.
N Astarra s’assoit. Elle restera là trois heures. Elle ne demandera pas une fois combien de temps encore.`],
      b2: ['Suggérer de demander au feu ce qu’il en pense', `
P Tu m’as dit un jour qu’on pouvait lui poser la question.
H@surprised À la flamme ? Avec ELLE ?
N Rin tire une braise de sa ceinture et la dépose dans le creux. « Tu veux bien d’elle à côté ? » Rien. Puis la braise roule d’un doigt vers Astarra, et s’arrête.
H@amused C’est la pente.
T@sad Il n’y a pas de pente.
H@warm …Non. Il n’y en a pas.`],
      end: `
N Le soir tombe. Rin sort une théière cabossée. Elle hésite sur le nombre de tasses, puis en aligne quatre.
H Je ne te pardonne pas. Je te sers du thé. Ce n’est pas la même chose, et j’aimerais que tu saches faire la différence.
T@sad Je la ferai.
H Et tu reviendras balayer. Il y a tout le quartier.
?1a Et tu reviendras balayer. Regarde ailleurs, Commandant : ceci n’est PAS un gâteau, c’est un biscuit.
?1b Et tu reviendras balayer. Vers toi, pas vers les autres. J’en ferai une prière.
N La quatrième tasse fume devant une place vide. Astarra incline la tête vers elle, très bas, comme devant une égale.
?the-de-sanae.2a La quatrième tasse fume devant une place vide. Rin en boit la moitié, puis, après un long moment, tend le reste à Astarra. « Ça se mange, les offrandes. »`,
      pause: ['Proposer d’arrêter là pour ce soir', `
H Oui. J’ai les bras morts et le cœur en compote. On n’est pas obligés de tout finir le même jour.
T Je garde le balai.
N Elle le tient enfin dans le bon sens.`]
    },
    {
      id: 'lumiere-en-retard', hero: 'selene', throne: 'nhalzara', title: 'La lumière en retard', subtitle: 'Sélène & Nhal’Zara · J+10',
      summary: 'La colonie natale de Sélène s’est éteinte il y a vingt-trois ans. Sa dernière lumière arrive ce soir.',
      backdrop: THRONE + 'nhalzara-intro-v1.webp', music: 'ambient-lunar',
      open: `
N L’observatoire est plongé dans le noir. Sélène a débranché jusqu’aux voyants. À côté du télescope, une forme plus sombre que l’obscurité attend sans respirer.
H Dans quarante et une minutes, une étoile va disparaître. Elle a déjà disparu. La nouvelle voyage, voilà tout.
P C’était chez toi ?
H Lanterne-Six. J’en suis partie toute petite. Je me souviens d’un couloir jaune et d’une voix qui comptait les marches.
T J’y étais. À la fin.
N Le silence change de densité. Sélène ne se retourne pas.
H@tense Je sais. C’est pour cela que je l’ai invitée. J’ai besoin d’un témoin oculaire. Ma main tremble, ne le note pas.`,
      q1: 'Nhal’Zara attend. On dirait qu’elle sait déjà ce que vous allez dire, et qu’elle vous laisse le dire quand même.',
      a1: ['« L’as-tu détruite ? »', `
P C’est toi qui l’as éteinte ?
T Non. Leur soleil était vieux. Je suis venue parce que j’aime la fin des choses. Je n’aurais pas pu les sauver. Je n’y ai pas pensé non plus. La seconde phrase est la mienne.
H@sad Réponse complète. Merci. Les gens s’arrêtent d’ordinaire à la première.`],
      b1: ['« Comment était-ce ? »', `
P C’était comment ?
T Calme. Ils avaient ouvert toutes les portes intérieures, pour ne pas mourir chacun chez soi. Une femme chantait faux.
H@surprised …Trois notes descendantes ?
T Oui.
H@sad Ma mère chantait faux. Je croyais que je l’avais inventé. J’avais classé ce souvenir comme « peu fiable ».`],
      mid: `
H Vingt-six minutes. J’avais prévu une allocution. Je l’ai perdue. C’est statistiquement ridicule, elle est dans ma main.
T Lis.
H « À ceux de Lanterne-Six : je vais bien. » Ensuite il y a trois pages de données orbitales, je ne sais plus pourquoi.
P Pour ne pas t’arrêter à « je vais bien ».
N Nhal’Zara s’est approchée de la fenêtre. Les étoiles les plus basses se courbent légèrement autour d’elle.
T Je vois toujours la fin d’abord. Quand une tasse se remplit, je la vois brisée. Toi, tu regardes une étoile morte et tu dis qu’elle arrive.
H@surprised Techniquement, les deux énoncés sont…
T@sad Apprends-moi le tien.`,
      q2: 'Onze minutes. Sélène ne sait plus où poser son regard : dans l’oculaire, ou sur vous deux.',
      a2: ['Regarder dans le télescope, chacun son tour', `
N Vous vous passez l’oculaire. Un point jaune, minuscule, têtu. Nhal’Zara se penche la dernière et ne dit rien pendant très longtemps.
T Elle brille.
H Elle a brillé il y a…
T@surprised Non. Elle brille. Regarde. Maintenant.
H@warm …Oui. D’accord. Elle brille.`],
      b2: ['Ouvrir le toit et regarder à l’œil nu', `
N La coupole grince. L’air de la nuit entre avec l’odeur de la ville. À l’œil nu, l’étoile est à peine une hésitation.
H On la voit mal. L’erreur de mesure est considérable.
P Mais on la voit ensemble.
H@warm Annotation acceptée. Tenez-moi les mains. Toutes les deux. Froide à gauche, chaude à droite : je m’en servirai comme repère.`],
      end: `
N À l’heure dite, le point jaune cesse d’être là. Rien d’autre ne change.
H@sad Voilà. Fin de transmission.
T Je retenais la nuit autour d’elle. Pour qu’on la voie mieux. J’espère que ce n’était pas… une intrusion.
H@surprised Tu as FAUSSÉ ma mesure ?
T Oui.
H@warm C’est la plus jolie erreur de toute la série. Je la conserve.
N Dans son registre, elle n’écrit d’abord que l’heure.
?1a Dans son registre, elle écrit : « Témoin honnête. Deux phrases sur deux. »
?1b Dans son registre, elle reclasse un souvenir : « Ma mère chantait faux. Source : confirmée. »
?voix-sous-la-mer.2a Dans le noir, vous fredonnez trois notes descendantes. Sélène les prend plus bas, vous plus haut, et une troisième voix, venue de très loin, se pose entre les deux.
N Sur la table, la tasse de Nhal’Zara est pleine. Elle la regarde un moment. Puis elle boit.`,
      pause: ['Lui demander si elle préfère rester seule avec elle', `
H Elle ne sera pas vexée. Elle a vingt-trois années-lumière de patience.
T Je verrai pour toi. Je te le raconterai sans la fin, si tu veux.
N C’est, venant d’elle, une proposition immense.`]
    },
    {
      id: 'retour-a-ysmer', hero: 'vespera', throne: 'nhalzara', title: 'Au-dessus du vide', subtitle: 'Vespera & Nhal’Zara · J+15',
      summary: 'Vespera rentre chez elle avec la femme qui a tenu un gouffre sous sa ville. Le protocole n’a rien prévu.',
      backdrop: THRONE + 'nhalzara-defeat-v1.webp', music: 'abyssal-diplomacy',
      open: `
N Une passerelle de verre, neuf mille mètres de rien en dessous. Vespera avance le menton haut et la main crispée sur la rambarde.
H Voici donc Ysmer. Ne me félicite pas pour la vue, je ne la regarde pas.
T Tu as peur de tomber. Tu n’en es jamais morte.
H@tense C’est ainsi qu’elle réconforte les gens. On s’y fait. Non, on ne s’y fait pas.
N Au fond du gouffre, le disque noir est toujours là, large comme une mer. Les habitants l’ont surnommé la Flaque.
T Ils ont mis des guirlandes.
H Les enfants des tours basses. Ils y font tomber des petits papiers. Des vœux. Ils te prennent pour un puits, Impératrice.
T@surprised Que dois-je en faire ?`,
      q1: 'Un papier plié tourbillonne le long de la passerelle et s’arrête contre votre pied.',
      a1: ['Le remettre à Nhal’Zara', `
N Elle le déplie avec deux doigts, comme un organisme. Une écriture énorme : « UN CHIEN ».
T Il n’y a pas de chien dans le vide.
H@amused Quel aveu d’impuissance.
T@tense J’ai éteint des soleils. Je ne vois pas comment on fait un chien.
P On va dans un refuge et on demande.
N Elle replie le papier et le range à l’endroit où d’autres ont un cœur. Vous comprenez qu’elle ira.`],
      b1: ['Le laisser tomber où il allait', `
N Vous le poussez du bout du pied. Il plane, brille un instant, disparaît.
H Tu ne l’as pas lu.
P Il ne m’était pas adressé.
T@sad Celui-là demandait que sa sœur revienne. Je les entends tous. Je n’avais dit à personne que je les entendais.
H@surprised …Depuis combien de temps ?
T Depuis le premier.`],
      mid: `
N Vespera s’est arrêtée au milieu de la passerelle. Elle a lâché la rambarde. Ses doigts sont blancs.
H@firm Tu as tenu neuf cent mille personnes au-dessus d’un trou, et tu m’as demandé si j’avais réfléchi. J’ai fait la guerre à une ville innocente à cause de cette phrase. Je voulais te le dire ici. À voix haute. Au-dessus.
T Oui.
H@tense « Oui » ?
T Je voyais ta ville tombée. Je croyais que je vous accordais un délai. J’étais certaine d’être douce.
N Le vent couvre tout pendant quelques secondes.
T@sad On m’a montré, depuis, une tasse qu’on n’avait pas encore cassée. Je crois que j’ai été monstrueuse. Le mot est-il correct ?
H Il est correct.`,
      q2: 'La Flaque, en dessous, pourrait être refermée. Nhal’Zara vous regarde tous les deux : la décision est plus grande qu’elle.',
      a2: ['Demander à Vespera de consulter les tours basses', `
P Ce sont eux qui vivent au-dessus. Demande-leur.
H@amused On m’impose la démocratie sur ma propre passerelle.
N Une laveuse de vitres, au bout d’une corde, a tout entendu. Elle crie que les petits seraient tristes, mais qu’une barrière, ce ne serait pas du luxe.
H@warm Isaure a parlé. On garde la Flaque, et on lui met une barrière. L’Impératrice du Vide posera les vis.
T Combien ?
H Toutes.`],
      b2: ['Demander à Nhal’Zara ce qu’elle souhaite, elle', `
P Et toi, tu voudrais quoi ?
T@surprised On ne… Je suis ce qui reste quand les autres ont voulu.
H Réponds. C’est une question très simple et je t’assure qu’elle est atroce.
T J’aimerais qu’elle soit moins grande. Pas fermée. À la taille d’un puits. Pour qu’ils n’aient plus peur, et qu’ils continuent.
N Très loin en dessous, sans un bruit, la nuit se met à rétrécir.`],
      end: `
N Le soir, des lampes s’allument le long des tours, de haut en bas, comme on compte à rebours et comme on se ravise.
H Je ne t’aime pas. Je te le dis avec tout le respect d’une voisine.
T Tu m’aimeras dans…
H@tense NE me le dis pas.
T@warm …Je n’allais pas finir. J’essaie.
N Les petits papiers, en dessous, tournent encore longtemps.
?1a Trois jours plus tard, un chien jaune traversera la cour du palais, sans explication, au bout d’une laisse tenue par le néant.
?1b Trois jours plus tard, une femme rentrera chez sa petite sœur, avec un billet de train que personne n’a payé.
?ysmer.2b Vespera sort de sa manche le petit pont de la maquette. Elle l’a apporté pour le comparer au vrai. « Il était droit, finalement. C’était la ville. »
N Elle retraverse la passerelle à votre bras. Elle prétendra que c’était vous qui aviez le vertige.`,
      pause: ['Quitter la passerelle avec Vespera', `
H Enfin une suggestion sensée. Marche devant. Lentement. Décris-moi le mur du fond.
T Il est très loin.
H@tense Pas TOI.`]
    },
    {
      id: 'registre-et-ossuaire', hero: 'carmilla', throne: 'ossuary', title: 'La place d’un poing', subtitle: 'Carmilla & Ossuary · J+18',
      summary: 'Deux siècles de silence, une tapisserie hideuse et un objet que quelqu’un a gardé dans sa main fermée.',
      backdrop: THRONE + 'ossuary-defeat-v1.webp', music: 'gothic-waltz',
      open: `
N Carmilla a changé trois fois de robe. Elle vous l’a interdit de le remarquer. La tapisserie à la licorne a été dépoussiérée.
H Elle vient pour une question de registre. Une affaire de noms. Rien de plus mortel. Reste donc, tu serviras de meuble.
N On frappe trois coups secs, os contre chêne.
T Carmilla. Je demande l’entrée au nom d’Aldric, de Bérengère et des deux Mathilde, qui m’accompagnent.
H@amused Et moi, je l’accorde à toi. Les Mathilde attendront dans le couloir, elles ont toujours été indiscrètes.
T@amused C’est vrai.
N Elles restent debout, face à face. Quelqu’un devrait s’asseoir. Personne ne sait plus dans quel fauteuil.`,
      q1: 'Il y a deux fauteuils près du feu, et l’un d’eux vous barre le passage.',
      a1: ['Tirer les deux fauteuils côte à côte', `
N Le bois racle. Les deux femmes contemplent l’arrangement comme une provocation diplomatique.
H@tense Le mobilier devient entreprenant.
T C’était leur place. Avant que tu ne les sépares.
H Avant que tu ne partes, très chère. Ce sont des fauteuils : ils n’ont pas bougé tout seuls.
N Elles s’assoient malgré tout. Au même instant. Aucune ne veut être la seconde.`],
      b1: ['Les laisser face à face et servir le vin', `
N Vous emplissez deux coupes. Ossuary lève la sienne à la lumière et la repose intacte.
T Je ne bois plus. Depuis que je n’ai plus de… C’est technique.
H@sad Tu respirais le bouquet. Tu disais que c’était toute la fête et rien de la migraine.
T@surprised Tu t’en souviens.
H Hélas, je me souviens de tout. C’est la maladie de la maison.`],
      mid: `
T Tu as écrit l’article neuf.
H Une erreur de jeunesse. J’avais trois cent douze ans.
T@sad Je suis partie parce qu’ils mouraient. Tes jardiniers, tes musiciens, ton cuisinier. Tous les quarante ans, une nouvelle tablée, et toi qui riais aussi fort. Je ne pouvais plus. Alors je les ai gardés.
H@tense Tu crois que je les oubliais ?
N Carmilla ouvre le registre des pactes. Pas à la page des rois : à la fin, là où l’écriture est toute petite. Des centaines de lignes. « Tomas, cuisinier. Ne salait jamais. Me manque. »
T@surprised Tu les… tu les as tous.
H@sad Je riais fort pour qu’ils n’entendent pas la plume.`,
      q2: 'Ossuary lève sa main droite. Elle est fermée. Elle l’était déjà la veille du siège.',
      a2: ['Lui demander si elle souhaite l’ouvrir', `
P Vous n’êtes pas obligée.
T@sad On ne me l’avait pas dit. J’ai supposé que je l’étais. C’est pourquoi je ne l’ai jamais fait.
N Les doigts gantés d’os se déplient un à un. Dans la paume, un bouton de nacre, jauni. Il manque depuis deux siècles à une robe que Carmilla ne porte plus.
H@surprised Voleuse.
T@warm Oui.
H@sad Voilà deux cents ans que j’accuse le chat. Trois chats. Successivement.`],
      b2: ['Montrer à Carmilla la place vide sur l’étagère', `
N Vous désignez, sans un mot, l’espace épousseté entre deux volumes. Carmilla vous fusille du regard, puis abdique.
H@tense Il se trouve que j’ai… de la place. Pour un petit objet. Dont j’ignore tout. Que je n’attendais pas.
N Ossuary traverse la pièce. Elle pose quelque chose sur l’étagère, si doucement qu’on n’entend rien. Un bouton de nacre.
T Il y est mieux que dans ma main. J’avais des crampes.
H@amused Tu ne sens plus tes mains depuis la peste !
T@amused Des crampes MORALES.`],
      end: `
N Dans le couloir, on jurerait que deux Mathilde applaudissent.
H Je ne te demande pas de rester. J’ai rédigé trop de clauses dans ma vie.
T Je ne reste pas. Je reviens. C’est un autre verbe.
H@warm Jeudi ?
T Jeudi.
N Le feu a baissé sans que personne songe à s’en plaindre.
?1a Les fauteuils passeront la nuit côte à côte. Personne ne donnera l’ordre de les remettre en place.
?1b Quand vous rangez la coupe d’Ossuary, il y manque une gorgée. Elle a dû s’évaporer. Certainement.
N Carmilla ajoute une ligne au registre, relit, puis tourne le livre vers vous : « Ossuary. Vivante, si l’on veut. Ne me manque plus le jeudi. »
?notaire-des-monstres.1a Carmilla ajoute une ligne au registre, puis vous glisse : « Quarante ans, t’avais-je dit. J’ai peut-être compté trop court. »`,
      pause: ['Vous souvenir d’une affaire urgente ailleurs', `
H@amused Le meuble s’en va. Quel tact pour du mobilier.
T Il est mieux élevé que ceux de jadis.
N Vous croisez le vide du couloir en vous excusant auprès des Mathilde.`]
    },
    {
      id: 'soeur-de-donnees', hero: 'nyx', throne: 'kalix', title: 'Cache mémoire', subtitle: 'Nyx & Kali-X · J+9',
      summary: 'L’Essaim a dévoré le réseau où la sœur de Nyx avait laissé ses traces. La reine de l’Essaim n’efface jamais rien.',
      backdrop: THRONE + 'kalix-intro-v1.webp', music: 'noir-electronic',
      open: `
N Une salle de serveurs sous le Salon Nocturne. Nyx a apporté du café. Il est brûlé, c’est sa signature.
H Ok. Règles de la session. Pas de prédictions sur moi. Pas de « probabilité ». Si tu finis mes phrases, je te débranche.
T Tu vas me menacer avec le…
H@tense Avec le CÂBLE. Tu vois ? Tu vois, ça ?
P Vous vous connaissez depuis longtemps.
T Quatre cent six conversations. Elle, une seule. C’est la première qui compte. J’essaie de ne pas venir avec les autres.
N Kali-X joint les mains sur ses genoux. Autour d’elle, quatre images rémanentes font le même geste, avec un retard infime.
H Ma sœur. Iris. Opératrice de nuit. Son nœud est tombé quand ton essaim a mangé la dorsale est. Je veux ses logs. C’est tout. Après je me casse.`,
      q1: 'Kali-X hésite. C’est sans doute la première fois que vous voyez une machine à prédire hésiter.',
      a1: ['Demander à Kali-X ce qui la retient', `
P Qu’est-ce qui te bloque ?
T Dans trois cent quatre-vingt-onze versions, je lui donne tout d’un coup, et elle ne dort plus. Je ne veux pas lui prédire sa peine. Je veux savoir comment on la lui demande.
H@surprised …Comme ça. C’est comme ça qu’on fait. Tu viens de le faire.
T@surprised Oh.`],
      b1: ['Demander à Nyx si elle est prête à entendre', `
P Tu veux les logs, ou tu veux les entendre avec quelqu’un ?
H Je suis pas en sucre.
P Je n’ai pas dit ça.
H@sad …Avec quelqu’un. Reste là. Fais pas de bruit. Si je fais une blague pourrie, ris quand même.`],
      mid: `
N L’écran s’allume. Pas de fichiers de guerre : des milliers de messages courts, tous adressés à la même personne, jamais envoyés.
H@tense C’est… mon ancien pseudo. C’est à moi.
T Elle les gardait en brouillon. Elle n’osait pas. L’essaim ne sait pas ce qu’est un brouillon. Il a tout pris au sérieux.
N Nyx lit. « T’as mangé ? » « Je suis fière, je te le dis pas, ça te monterait à la tête. » « Le café du poste est dégueu, il me fait penser au tien. »
H@sad Elle le trouvait dégueu. Elle m’a dit qu’il était bon. Pendant six ANS.
T Il y a un dernier. Il n’est pas joli. Ni triste. Je ne sais pas le classer. Tu peux dire non.`,
      q2: 'Nyx a les doigts au-dessus du clavier. Elle ne les baisse pas.',
      a2: ['« Il sera encore là demain »', `
P Il n’expire pas.
H Dans mon métier, tout expire.
T Pas chez moi. Je le garderai dans un endroit où je ne vais pas regarder. J’en ai fabriqué un. Exprès.
H@warm Un dossier que t’as pas lu. Toi. Ça te coûte combien ?
T@tense Énormément.
H Alors garde-le. Je reviens mardi. Ou jamais. Ou mardi.`],
      b2: ['« Si tu veux, je te le lis »', `
N Elle pousse l’écran vers vous et regarde le mur. Vous lisez, sans jouer.
P « 2 h 31. Plus de courant. J’ai mis ta playlist sur la batterie. Elle est nulle. Elle est super. Je bouge pas. »
N Nyx éclate de rire, et ce rire se casse en deux, et des deux morceaux elle fait quelque chose qui ressemble à un remerciement.
H@sad Elle est nulle. Elle a raison. Elle est complètement nulle.`],
      end: `
N Le café est froid. Kali-X en prend une gorgée, par curiosité scientifique, et tous ses voyants passent à l’orange.
T@surprised Cela n’apparaissait dans aucune version.
H@amused Personne le voit venir. C’est sa force.
T Je suis désolée. Pour la dorsale est. Je ne l’ai jamais dit dans les autres conversations. Je croyais que tu le savais déjà.
H Faut le dire. Même quand c’est prévisible. Surtout.
?1a Faut le dire. T’apprends vite, pour une boule de cristal. Tu viens de demander ET de t’excuser. Record de session.
?1b Faut le dire. Et toi, Commandant : t’as ri à la mauvaise blague. J’en avais même pas fait. Merci.
N Elle branche une vieille enceinte. La playlist est effectivement catastrophique. Kali-X bat la mesure à contretemps, et ses quatre images rémanentes à quatre autres contretemps.`,
      pause: ['Couper la session', `
H Ouais. Sauvegarde et quitte. C’est pas un crash, c’est propre.
T Je ne dirai pas que je l’avais prévu.
H@amused Tu viens de le dire.`]
    },
    {
      id: 'main-gauche', hero: 'aurelia', throne: 'xyra', title: 'La main gauche', subtitle: 'Aurelia & Xyra · J+11',
      summary: 'Un ouvrier a perdu une main. Une horlogère et une bio-ingénieure ont chacune une idée très arrêtée de la suivante.',
      backdrop: THRONE + 'xyra-defeat-v1.webp', music: 'quiet-industrial',
      cast: { tomasz: { name: 'Tomasz, riveteur', age: 47 } },
      open: `
N L’atelier Brassheart. Deux mains gauches reposent sur un velours. L’une est de laiton, admirable. L’autre est de chair synthétique, et vient de plier un doigt toute seule.
H Je propose l’article premier : une main ne bouge pas quand son propriétaire est à l’autre bout de la pièce.
T Elle s’entraîne. Itération quarante. La trente-neuf applaudissait.
tomasz@tense Excusez-moi. Je peux dire quelque chose ?
H & T Un instant.
P Je crois que c’est sa main.
N Un silence d’une qualité toute neuve descend sur l’établi.`,
      q1: 'Tomasz regarde ses deux futures mains gauches avec la prudence d’un homme à qui l’on présente deux belles-mères.',
      a1: ['Demander à Tomasz ce qui lui manque', `
P Tomasz, qu’est-ce qui vous manque le plus ?
tomasz Rouler mes cigarettes. J’ai arrêté de fumer il y a dix ans. J’aime bien les rouler.
H@surprised Je n’avais… prévu aucune fonction pour cela.
T@surprised J’avais optimisé la force. Il ne m’est pas venu de demander. C’est… une lacune de protocole. Elle est chaude, dans la gorge. Est-ce normal ?
H@warm C’est de l’embarras, très chère. Cela passe avec le thé.`],
      b1: ['Demander aux deux ingénieures d’essayer celle de l’autre', `
N Elles s’exécutent de mauvaise grâce. Xyra soulève le laiton. Aurelia touche la chair du bout d’un ongle.
T Elle est froide. Mais on entend chaque pièce faire son travail. On sait toujours ce qu’elle pense.
H Celle-ci a un pouls. Il est… calé sur le mien ?
T Elle s’accorde à qui la tient. Pour qu’il n’ait pas l’impression de porter quelqu’un d’autre.
H@warm C’est très délicat, Xyra. Je suis furieuse de ne pas l’avoir trouvé.`],
      mid: `
N Vous mettez de l’eau à chauffer. Xyra observe la bouilloire avec un intérêt excessif.
T J’ai remplacé quatre mille corps. Je notais « amélioration ». Je n’ai jamais inscrit une question dans le dossier. Il n’y avait pas de case.
H@sad J’ai construit des batteries vingt ans. J’ai fait graver mes initiales sur chacune. On me demande encore, dans les dîners, si je suis fière. J’ai une réponse très élégante. Je la déteste.
T Tu as une réponse ?
H « Elles ont tenu. » Vous voyez. Elle ne dit pas contre qui, ni sur qui.
tomasz@warm Moi, si ça peut aider, elles ont tenu devant ma maison.
N Aurelia retire ses gants. Vous ne l’avez jamais vue les retirer pendant les heures de travail.`,
      q2: 'Trois personnes regardent deux mains. La décision n’a que trop tardé.',
      a2: ['Proposer une main à quatre mains', `
P Et si vous la faisiez ensemble ?
H Du laiton pour la charpente. Qu’il puisse la voir travailler.
T De la chair pour les pulpes. Qu’il sente le papier.
tomasz Et… on peut l’éteindre ? La nuit ?
N Elles répondent « oui » avec une seconde d’avance l’une sur l’autre, et se disputent aussitôt sur l’emplacement de l’interrupteur.`],
      b2: ['Rappeler à Tomasz qu’il peut n’en choisir aucune', `
P Vous pouvez aussi repartir comme vous êtes.
tomasz@surprised Ah bon ?
N Il regarde sa manche épinglée. Il la touche, un peu surpris, comme un voisin qu’il n’aurait jamais salué.
tomasz Alors pas aujourd’hui. Je repasserai. Ou pas.
T@surprised Il a dit non. Et… rien ne s’est effondré.
H@amused Non, très chère. Article deux : un client qui repart entier est une réussite. Aidez-moi à ranger.`],
      end: `
N L’atelier se vide. Restent deux tasses, et sur l’établi, la main de l’itération quarante, qui tapote doucement du bout des doigts.
T Je voudrais ajouter une case. En haut du dossier. « Que souhaitez-vous ? » C’est court, mais cela décale toute la page.
H@warm Décalez, Xyra. Je referai les marges.
N Dehors, un marteau-pilon reprend son service.
?1a Six semaines plus tard, un paquet arrivera à l’atelier : quarante cigarettes parfaitement roulées, « à ne pas fumer ».
?1b Le lendemain, vous trouverez Aurelia, seule, tenant l’itération quarante dans la sienne. « Je vérifiais le pouls », dira-t-elle.
P Et celle-là, on en fait quoi ?
T@amused Elle voudrait apprendre le piano. Elle me l’a… Je le lui ai demandé.`,
      pause: ['Suggérer un vrai temps de réflexion à tout le monde', `
H Article trois, donc : nul n’est tenu de choisir debout. Adopté.
T J’éteins la quarante. Elle boude quand on parle d’elle.
N Tomasz est le premier dehors, soulagé, la manche au vent.`]
    },
    {
      id: 'equipage-du-fond', hero: 'maris', throne: 'vexara', title: 'L’équipage du Sans-Repos', subtitle: 'Maris & Vexara · J+22',
      summary: 'Vexara a coulé le premier navire de Maris. Elle a tenu le journal de bord de chacun de ceux qui étaient dessus.',
      backdrop: THRONE + 'vexara-intro-v1.webp', music: 'dreamlike-lunar',
      open: `
N Une chaloupe, deux rames, trois personnes. La brume est si basse qu’on rame dedans comme dans du lait.
H D’habitude je chante. J’ai une chanson sur un homard et un évêque. Là, je la sens pas.
T Journal de bord. Vingt-deuxième jour de paix. Mer étale. La capitaine Blacktide n’a pas chanté. Inquiétude de l’amirale : notable.
H@tense Tu parles toujours comme ça ?
T Quand j’ignore quoi dire. Donc : oui.
N Maris lève les rames. L’eau goutte. Sous la coque, à quarante brasses, il y a un navire.
H Le Sans-Repos. Mon premier. Vingt-six à bord. Je suis la vingt-septième.`,
      q1: 'La barque dérive en silence. Maris a gardé son chapeau à la main.',
      a1: ['Demander à Maris de vous parler d’eux', `
P Ils étaient comment ?
H@amused Des bons à rien ! Ferreol trichait aux dés, mal. La Douce avait des poings comme des ancres. Petit-Paul mesurait deux mètres dix. On n’a jamais rien pillé de rentable. On riait trop, on nous entendait venir.
H@sad C’est pour ça que je ris fort, tu sais. Pour qu’on m’entende venir. En dessous.`],
      b1: ['Demander à Vexara si elle se souvient de cette nuit', `
P Tu t’en souviens, amirale ?
T Quatorze mars. Vent de nord-ouest. Une goélette refuse d’amener son pavillon et tire onze coups. Onze. Contre une flotte. J’ai fait saluer au canon. Puis j’ai fait couler.
T@sad J’ai toujours cru que l’ordre des deux gestes comptait.
H Il compte. Il suffit pas.`],
      mid: `
N Vexara tire de son manteau un livre gonflé d’humidité. La reliure est couverte de minuscules coquillages.
T Les flottes noyées ont un registre. La nuit, ils me dictent. Je ne sais pas si ce sont eux. J’écris quand même. Volume quarante : équipage du Sans-Repos.
H@tense Tu te moques de moi.
T@firm Je n’ai jamais plaisanté. J’ai essayé une fois. Il y a eu une mutinerie.
N Maris ouvre au hasard. Elle lit une ligne, une autre. Sa bouche tremble dans les deux sens.
H@surprised « Ferreol réclame sa revanche. Il dit que la vingt-septième avait pipé les dés. » …C’était MOI. C’était moi qui pipais les dés. J’ai jamais dit ça à personne.
T Il n’est pas fâché. C’est écrit dessous.`,
      q2: 'La lanterne se balance. Maris tient le livre fermé contre elle, comme une bouée dont on ne sait pas si elle flotte.',
      a2: ['Proposer de lancer les dés pour eux', `
N Vous tirez une paire de dés de la boîte de bord. Maris les embrasse et les jette sur le banc de nage. Double un.
H@amused Oh, les salauds. Même morts, ils me laissent pas gagner.
T Journal de bord. La capitaine a perdu. Honnêtement. L’équipage exulte.
N Il y a, sous la barque, un long bruit de bois. Maris décide que c’est un rire, et personne ne la contredit.`],
      b2: ['Proposer de rendre les couleurs', `
N Au fond de la chaloupe, un pavillon plié. Maris l’a cousu hier. Les points sont affreux.
H Je voulais le planter là-haut. Mais ils sont en bas.
T Permets que je fasse les honneurs. Pas comme amirale. Comme… responsable.
N Le tissu s’enfonce sans hâte. Vexara garde la main au front bien après qu’il a disparu. L’eau lui ruisselle des yeux, comme toujours. Ce soir, rien ne prouve que ce soit la mer.`],
      end: `
N Vous reprenez les rames. Vexara tient la barre, ce que personne ne lui avait proposé, et que personne ne lui retire.
H Je te garde le volume quarante.
T C’est l’original.
H Je sais. Tu viendras le lire. À voix haute. Avec les voix.
T@tense Je ne fais pas les voix.
?1a Tu apprendras. La Douce parle du nez. Petit-Paul, c’est tout en bas. Vas-y, essaie.
?1b Tu les as coulés après le salut. Alors tu feras les voix avant le dessert. On va remettre les gestes dans l’ordre.
N Un temps. Puis, au ras de la brume, d’une basse caverneuse et totalement sérieuse, l’amirale des flottes noyées entonne une chanson sur un homard et un évêque.`,
      pause: ['Faire demi-tour vers le port', `
H Ouais. On vire. Y a des endroits où on fait pas escale longtemps.
T Cap au quai. Aucune question à consigner.
N La brume se referme sur le sillage, poliment.`]
    },
    {
      id: 'hote-et-souhait', hero: 'zahra', throne: 'malika', title: 'Trois choses qu’on ne vend pas', subtitle: 'Zahra & Malika · J+30',
      summary: 'Le marché d’Haven rouvre. La Djinn de Cendre y tient un étal de souhaits, juste en face de la table où tout est gratuit.',
      backdrop: THRONE + 'malika-intro-v1.webp', music: 'warm-synth',
      open: `
N D’un côté de l’allée, une longue table, du pain, des dattes, une pancarte : « Asseyez-vous. » De l’autre, un tapis, une lampe fêlée, une pancarte : « Négocions. »
H@amused Elle me vole mes clients ! Je n’en ai pas, puisque je ne vends rien, et elle me les vole tout de même !
T Écoutez la princesse. Elle donne ! Quelle horreur. Un cadeau, c’est une dette qui ne dit pas son nom.
H Ma grand-tante disait : « Qui compte les dattes ne goûte que les noyaux. »
T Ta grand-tante n’a jamais dit cela.
H@warm Non. Mais elle l’aurait pu.
N Entre les deux, un vieil homme tient son chapeau et ne sait plus de quel côté aller.`,
      q1: 'Les deux femmes se tournent vers vous avec un ensemble parfait. L’arbitre est désigné.',
      a1: ['S’asseoir à la table de Zahra', `
N Vous prenez une datte. Malika plisse les yeux.
T Et que lui dois-tu, à présent ?
P Rien.
T@tense C’est impossible. Cherche bien. Tu sens un petit poids ? Là ?
P Je sens la datte.
H@amused Elle est tellement malheureuse ! Donnez-lui-en une !`],
      b1: ['S’asseoir sur le tapis de Malika', `
T Un connaisseur ! Que désires-tu ? L’or, la gloire, une nuit sans rêves ?
P Combien pour savoir comment tu vas ?
N Le sourire de Malika reste en place. Tout le reste s’en va.
T@tense Ce n’est pas… cet article n’est pas en rayon.
H@warm Ah. Ça, voyez-vous, chez moi, c’est la première chose qu’on sert.`],
      mid: `
N Le vieil homme, enfin, s’avance vers le tapis. Il voudrait, dit-il, entendre encore une fois la voix de son frère.
T Je peux. Il m’en coûterait peu. Il t’en coûterait un souvenir de lui. Au hasard. C’est la règle de la lampe, je ne l’ai pas écrite.
H@tense Malika.
T@tense J’ai DIT le prix ! D’ordinaire je ne le dis pas ! Je fais des efforts considérables !
N Zahra se lève, un pain sous le bras. Elle ne s’interpose pas. Elle s’assoit par terre, près du vieil homme.
H Racontez-le-moi, votre frère. J’imite très mal les voix, mais j’écoute à la perfection.
N Il parle. Longtemps. Malika, de l’autre côté du tapis, a cessé de faire tourner la lampe.
T@sad Neuf cent quatre ans qu’on me demande des choses. Personne ne m’a jamais raconté POURQUOI. Je croyais que c’était confidentiel.`,
      q2: 'L’homme remet son chapeau et remercie. Il n’a rien acheté. Il repart plus droit.',
      a2: ['Demander à Malika ce qu’elle souhaiterait', `
P Et toi ? Si quelqu’un frottait dans l’autre sens ?
T@surprised On ne m’a jamais… Il y a sûrement un piège. Je fais toujours un piège.
H Pas de piège. Pas de lampe. Vous dites, et on verra bien.
T@sad …Que quelqu’un s’asseye et ne me demande rien.
N Zahra rapproche son coussin. Vous rapprochez le vôtre. Il ne se passe absolument rien, pendant près d’une heure. C’est un très beau souhait.`],
      b2: ['Proposer de réunir les deux étals', `
P Il y a trois mètres entre vous. Ça gêne le passage.
H@warm Une seule table ! « Asseyez-vous, négocions ! »
T Et que négocierait-on, si tout est gratuit ?
P Les histoires. Une contre une.
T@amused Troc de récits, à parité, sans dette résiduelle… C’est ruineux. C’est insensé. Je prends la moitié gauche.`],
      end: `
N Le soir, il reste trois dattes. Malika en prend une, l’examine, cherche encore où se cache la facture.
T Il y a donc trois choses que tu ne vends pas. Le pain, l’écoute, et… ?
H La place à côté de moi. Elle se propose. Elle se refuse, aussi. Mais elle ne s’achète pas.
?1a La place à côté de moi. Demandez au Commandant : c’était la première installée, et cela ne lui a rien coûté.
?1b La place à côté de moi. Et désormais, « comment vas-tu ». Notre invité a mis l’article en rayon ce matin.
T@warm Je vais… passablement. Voilà. C’est offert. Ne t’y habitue pas.
N Elle mange la datte. Elle garde le noyau dans sa main, longtemps, comme une pièce d’une monnaie qu’elle ne connaîtrait pas.`,
      pause: ['Quitter le marché avant la fermeture', `
H Prenez du pain pour la route ! Non, ne me remerciez pas, elle tomberait malade.
T@amused C’est déjà fait.
N Derrière vous, la négociation reprend, sur le prix exact d’un au revoir.`]
    },
    {
      id: 'image-de-porcelaine', hero: 'mircalla', throne: 'xyra', title: 'Portrait sans retouche', subtitle: 'Mircalla & Xyra · J+26',
      summary: 'Xyra a offert à Mircalla une copie parfaite d’elle-même. C’était censé être un compliment.',
      backdrop: THRONE + 'xyra-intro-v1.webp', music: 'gothic-chamber',
      open: `
N Au milieu du salon, sous un drap, une silhouette à la taille exacte de Mircalla. La duchesse tient son éventail comme un scalpel.
H Racontez au Commandant. Avec vos mots. Je veux voir s’ils sonnent aussi mal à la seconde écoute.
T Elle portait des sentinelles de porcelaine. J’ai supposé une préférence esthétique. J’en ai produit une à son image. Peau, voix, posture. Écart mesuré : zéro virgule deux pour cent.
H@tense Elle s’est INCLINÉE quand je suis entrée. Je ne m’incline jamais. Il est là, votre écart.
T C’était un cadeau.
H J’ai vingt-neuf ans, et j’ai passé les dix derniers à expliquer que je ne suis pas une poupée. J’en porte les rubans parce qu’ils me vont. Et vous m’en livrez une.`,
      q1: 'Xyra ne comprend visiblement pas. Elle comprend très visiblement que c’est grave.',
      a1: ['Expliquer à Xyra la différence', `
P Ses sentinelles, c’est elle qui les a dessinées.
T Et la mienne aussi reproduit son…
P La tienne, c’est toi qui l’as décidée. Pour elle. À propos d’elle.
T@sad …L’image était exacte, et l’auteur était faux.
H@surprised C’est agaçant. C’est exactement cela. J’avais préparé une phrase beaucoup plus longue.`],
      b1: ['Demander à Mircalla ce qu’elle veut faire de la copie', `
P Elle est à toi. Qu’est-ce que tu en fais ?
H La briser serait vulgaire. La garder serait obscène. La rendre serait poli, donc exclu.
H@sad Je voudrais… la voir sans qu’elle me regarde. Une fois. On n’a jamais l’occasion.
T Je peux lui fermer les yeux.
H@surprised Demandez-moi d’abord si je le souhaite. Voilà. Oui. Fermez-les.`],
      mid: `
N Le drap glisse. La copie est debout, paupières closes. Mircalla en fait le tour à pas comptés.
H Vous avez mis la cicatrice. Sous l’oreille. Je la poudre depuis des années.
T Elle fait partie des données.
H@sad Ma nourrice m’appelait « ma petite poupée ». Je l’aimais beaucoup. Plus tard, je suis tombée d’un cheval en public. Elle a pleuré parce que j’étais « abîmée ». J’ai décidé ce jour-là que je choisirais moi-même chaque ruban.
T J’ai changé de corps soixante et une fois. Je ne sais plus lequel j’avais choisi. Je crois que je t’ai enviée et que je l’ai mal rangé. Dans « admiration technique ».
N L’éventail s’abaisse de deux centimètres. Pour Mircalla, c’est une effusion.`,
      q2: 'Dans la copie, un cœur de laboratoire bat, tout doucement, pour personne.',
      a2: ['Proposer d’en faire autre chose qu’elle', `
P Elle pourrait devenir quelqu’un d’autre. Quelque chose d’autre.
H@amused Une sentinelle. Coupons-lui les cheveux. Et cette robe ! On dirait que j’ai été habillée par un comité.
N Une heure plus tard, la porcelaine porte un uniforme de portier, une moustache peinte et un air d’infini mépris.
T@surprised Elle ne te ressemble plus.
H@warm Non. Elle me ressemble enfin un peu : quelqu’un lui a demandé si la moustache lui plaisait.`],
      b2: ['Proposer de l’éteindre, avec égards', `
N Mircalla pose la main sur le sternum froid. Xyra lui montre le geste. Aucune des deux ne plaisante.
H Bonsoir, ma chère. Vous étiez très réussie. Ce n’était pas votre faute.
N Le cœur ralentit, puis s’arrête. Xyra range la copie dans sa caisse, bras croisés, visage couvert.
T@sad D’habitude j’écris « recyclage ». Qu’est-ce que j’écris ?
H@warm Écrivez : « Ne s’était rien vu demander. »`],
      end: `
N Le thé est servi dans le service noir. Mircalla se tamponne le dessous de l’oreille : la poudre s’en va, et la cicatrice reste à l’air.
T Je souhaite recommencer. Sans modèle. Que désires-tu ?
H Un portrait. Assise. Je bougerai. Je critiquerai. Ce sera interminable.
?1a Un portrait dont vous serez l’auteur et moi le sujet, et où nous saurons toutes deux laquelle est laquelle.
?1b Un portrait les yeux ouverts. J’ai vu à quoi je ressemblais quand je dormais. C’est surfait.
T@warm Durée estimée ?
H@amused Des années, j’espère. Et vous, choisissez donc un visage, pendant ce temps. Rien ne presse. Essayez-les tous.`,
      pause: ['Remettre le drap et passer au jardin', `
H Vous avez raison. On ne se contemple pas à jeun.
T Je l’ai mise en veille. J’ai demandé à la duchesse avant.
H@amused Elle apprend, vous voyez ? C’est épuisant, on commence à s’attacher.`]
    },
    {
      id: 'veillee-des-noms', hero: 'isolde', throne: 'ossuary', title: 'La veillée des noms', subtitle: 'Isolde & Ossuary · J+3',
      summary: 'Trois jours après le Zénith, Isolde doit chanter pour les morts. Il y en a trop pour une chanson.',
      backdrop: THRONE + 'ossuary-intro-v1.webp', music: 'intimate-gothic',
      open: `
N La cathédrale n’a plus de toit. Isolde se tient sous un grand rectangle d’étoiles et n’a pas encore ouvert la bouche.
H J’ai chanté pour des rois, et pour un boulanger. Le boulanger m’avait paru plus difficile. Ce soir, ils sont deux mille.
T Deux mille quarante et un. J’en ai le compte. Je les ai tous rencontrés.
N Ossuary attend sur le seuil. Derrière elle, dans l’ombre, il y a comme une foule qui retiendrait son souffle.
T Je n’entre pas. J’ai été la raison de certains d’entre eux. Il ne serait pas décent que je sois au premier rang.
H@sad Vous êtes la seule à savoir leurs noms. Et moi, je n’ai qu’une mélodie. Nous sommes deux moitiés fort embarrassantes.`,
      q1: 'La cérémonie commence dans une heure. Les familles montent déjà la rue avec des lampes.',
      a1: ['Inviter Ossuary à franchir le seuil', `
P Personne ne vous demande le premier rang. Le côté. Près du pilier.
T@tense Et s’ils me reconnaissent ?
P Certains partiront peut-être. Ils en ont le droit.
T Et si aucun ne part ?
H Alors il faudra le supporter aussi. C’est souvent plus lourd.
N Une botte cuirassée d’os franchit la pierre. Rien ne tombe. Elle semble l’avoir craint.`],
      b1: ['Laisser Ossuary dehors et porter les noms à l’intérieur', `
P Restez là. Dites-les-moi, je les porterai.
T@surprised Tu ferais le chemin ? Deux mille fois ?
P On commencera par un.
N Vous faites l’aller-retour, encore et encore, un nom à la fois dans la bouche. Au trentième, Isolde vient à votre rencontre. Au centième, elles ne sont plus qu’à dix pas l’une de l’autre.
H@warm Avancez encore un peu. On vous use les jambes, entre nous deux.`],
      mid: `
N Elles répètent à voix basse. Ossuary dit un nom ; Isolde cherche la note.
T Hélène Marchetti. Elle avait peur de l’orage et ne voulait pas qu’on le sache.
H Un demi-ton plus bas, alors. Comme un secret.
T@surprised Tu les chantes comme s’ils étaient encore gênés.
H@sad Les morts qu’on chante trop haut n’osent plus revenir. J’ai enterré ma sœur sur un contre-ut. Il était magnifique. Je ne l’ai plus jamais sentie près de moi. J’avais chanté pour la salle.
T Comment s’appelait-elle ?
N Isolde referme sa partition. C’est une question toute simple, et l’on voit bien que personne ne la lui a posée depuis très longtemps.
H Edda.`,
      q2: 'Les premières lampes passent le portail. Il reste un silence à remplir, ou à garder.',
      a2: ['Demander à Isolde si Edda peut figurer dans la liste', `
P On peut l’ajouter ?
H@tense Elle n’est pas tombée ici. Ce serait…
T Deux mille quarante-deux. Elle se tient près de la troisième colonne. Elle dit que le contre-ut était pour frimer.
N Isolde rit. Dans une cathédrale en ruine, la Cantatrice du Dernier Deuil éclate de rire, une main sur la bouche.
H@amused C’est elle. Oh, c’est bien elle.`],
      b2: ['Laisser le nom d’Edda entre elles', `
N Vous baissez les yeux. Le nom reste suspendu, seul, sans note.
T Je ne te dirai pas si je la vois. Certaines personnes préfèrent ne pas savoir.
H@sad …Je préfère ne pas savoir. Merci. Mais dites-le encore une fois. Vous le dites bien.
T@warm Edda.
N Isolde hoche la tête. Lorsqu’elle se tournera vers la foule, sa voix sera plus basse, et bien plus proche.`],
      end: `
N La veillée dure jusqu’à l’aube. Une voix nomme, une voix chante. À chaque nom, quelque part dans la foule, une lampe se lève.
T Quand on les appelle, d’ordinaire, ils viennent se battre. Cette nuit, ils sont venus écouter. Je ne savais pas qu’ils pouvaient.
H Personne ne le leur avait demandé dans la bonne tonalité.
N Au matin, les lampes sont toujours là, posées à même la pierre.
?1a Au matin, une femme s’arrête devant le pilier. Elle regarde Ossuary, longtemps. Puis elle pose sa lampe à ses pieds et s’en va.
?1b Au matin, la voix manque à tout le monde, à vous surtout. Vous avez porté sept cent douze noms avant qu’Ossuary ne franchisse le seuil pour vous relayer.
T@sad Il en reste. Des anciens. Ceux que j’ai levés sans rien leur dire. Combien de nuits as-tu ?
H@warm Toutes celles où l’on n’a pas besoin de moi pour des vivants. Mardi, par exemple.`,
      pause: ['Leur proposer de souffler avant l’ouverture', `
H Oui. Une voix qui n’a pas bu devient une plainte.
T Ils attendront. Ils sont excellents à cela.
N Vous partagez une gourde sur les marches, avec deux mille quarante et un absents.`]
    },
    {
      id: 'premiere-nuit', hero: 'hana', throne: 'noctis', title: 'Première nuit', subtitle: 'Hana & Noctis · J+12',
      summary: 'Noctis n’a pas dormi depuis sept cent soixante-dix-sept ans. Elle a demandé à Hana de monter la garde.',
      backdrop: THRONE + 'noctis-defeat-v1.webp', music: 'quiet-lunar',
      open: `
N Une chambre nue. Un futon. Hana, assise en tailleur devant la porte, le sabre dans son coffre, le coffre hors de portée.
T Je dois te prévenir. Quand je ferme les yeux, d’autres rêvent à ma place. En général, ils crient.
H Compris.
T Je suis une clinicienne, Hana. Je sais que tu es assise face à la porte pour ne pas me gêner. Je sais que tu as déplacé ton arme pour que je la voie loin. C’est très attentionné.
H C’est un parquet qui grince. J’ai choisi la bonne latte.
T@amused …Bien sûr.
N Noctis s’allonge. Elle se rassoit. Elle remet le drap au carré.`,
      q1: 'Noctis s’est mise à vous analyser, vous aussi. Elle parle de plus en plus vite, d’une voix de plus en plus douce.',
      a1: ['Lui dire doucement qu’elle s’occupe des autres', `
P Tu parles de nous depuis dix minutes.
T C’est un mécanisme de… Oui. Je déplace. J’ai soigné des empires entiers pour ne pas avoir à me coucher.
H Allonge-toi.
T@tense Est-ce un ordre ?
H Non.
N C’est peut-être le « non » qui y parvient. Elle s’allonge.`],
      b1: ['Lui demander ce qu’elle craint de trouver', `
P Il y a quoi, de l’autre côté ?
T@sad Moi, je suppose. Je connais les cauchemars de quatre cent mille personnes. Je ne connais pas les miens. J’ai toujours eu peur qu’ils soient… banals.
H Le mien : je rate un train.
T@surprised Toi ?
H Toutes les semaines.
T@warm Oh. Merci. C’est épouvantable. Merci.`],
      mid: `
N Vingt-trois heures. La lampe est basse. Quelque part, une gouttière.
T Hana. Tu ne dors pas beaucoup non plus.
H Quatre heures.
T Pourquoi ?
N Hana met longtemps à répondre. On entend qu’elle retire les mots inutiles un à un, et qu’il n’en reste presque pas.
H@sad Une nuit, j’ai dormi. Au matin, il manquait des gens.
T Et depuis, tu tiens la porte.
H Oui.
T@sad Donc nous sommes deux gardiennes, et il y a un seul lit. Voilà un problème de logistique.
H@amused On alterne.`,
      q2: 'Noctis bâille. Elle en est terrifiée : elle regarde sa propre main devant sa bouche comme une intruse.',
      a2: ['Proposer de veiller sur elles deux', `
P Dormez toutes les deux. Je prends la porte.
H Tu grinces.
P J’ai repéré la bonne latte.
N Hana vous observe. Elle pèse la chose comme on éprouve un pont. Puis elle se lève, déroule un second futon à distance respectueuse, et s’allonge sur le dos, bras le long du corps.
H@warm Quatre heures.
N Elle en dormira neuf.`],
      b2: ['Veiller à côté de Hana', `
N Vous vous asseyez près d’elle. La latte grince. Hana déplace votre genou de trois centimètres. Silence parfait.
H Là.
N Derrière vous, la respiration de Noctis ralentit, trébuche, se reprend. Vous veillez côte à côte. Vers trois heures, l’épaule de Hana touche la vôtre, et y reste, avec une précision qui exclut le hasard.`],
      end: `
N À l’aube, Noctis ouvre les yeux. Elle ne bouge pas. Elle a l’air de quelqu’un qui a trouvé de l’argent dans un vieux manteau.
T@surprised J’étais dans une cuisine. Il y avait une nappe à carreaux. Je cherchais une cuillère. C’est tout. C’est TOUT !
H Tu l’as trouvée ?
T@warm Non !
N Elle rit et elle pleure, les cheveux dans tous les sens, et personne dans la ville n’a crié.
?1a Dehors, un boulanger lève son rideau. Pendant sept siècles elle a su ses peurs par cœur. Ce matin, elle ignore tout de lui, et lui achètera un croissant.
?1b « Je raterai ton train avec toi, si tu veux », dit-elle à Hana. Hana incline la tête. C’est un oui, avec les honneurs.
H Ce soir : même heure.
N Elle pose une cuillère sur la table de nuit, en partant. Au cas où.`,
      pause: ['Leur souhaiter bonne nuit et sortir', `
H La troisième latte. Pas la quatrième.
T Repose-toi, toi aussi. Ce n’est pas une analyse. C’est un vœu.
N Vous sortez sans un bruit. Presque.`]
    },
    {
      id: 'jarl-enrhumee', hero: 'freyja', throne: 'pestifera', title: 'La Jarl est enrhumée', subtitle: 'Freyja & Pestifera · J+8',
      summary: 'Elle a survécu au Zénith à mains nues. Elle ne survivra pas, dit-elle, à cette infirmière.',
      backdrop: THRONE + 'pestifera-defeat-v1.webp', music: 'playful-stealth',
      open: `
N Clinique du niveau 2. Une montagne de fourrures occupe deux lits. Il en sort un nez rouge et une voix de corne de brume enrouée.
H Zi je beurs, brûlez-boi zur un drakkar.
T Trente-sept neuf ! Félicitations, tu es d’une banalité ravissante.
H@tense J’ai étranglé un ange de bétal !
T Et tu as attrapé froid en le faisant torse nu dans le blizzard. J’adore ce métier.
N Pestifera porte une blouse trop propre. Sur le revers, un badge écrit à la main : « Bonjour, je ne vous veux aucun mal. »
T Aria m’a conseillé d’afficher mes intentions. Tu trouves que c’est trop ?`,
      q1: 'Freyja vous agrippe la manche. Elle murmure que la potion est verte et qu’elle a bougé.',
      a1: ['Goûter la potion en premier', `
N Vous en prenez une gorgée. C’est abominable. C’est aussi, assez nettement, du bouillon de poule.
P C’est du bouillon.
T Avec un tout petit champignon ! Il est gentil, il s’appelle Bernard !
H@surprised Tu l’as bu. Tu as bu Berdard pour boi.
H@warm Par la barbe de ba bère, j’ai trouvé une âbe de guerre.`],
      b1: ['Demander à Pestifera ce qu’il y a dedans', `
P Docteure, la composition ?
T@surprised On me le demande ! Oh, on me le demande ! Personne ne demande jamais ! Eau, poule, thym, miel, une levure que j’ai élevée moi-même et qui a passé un examen !
H Quel exabed ?
T De bonté. Très strict. J’ai recalé onze souches.
N Freyja réfléchit, le nez dans la fourrure. Une levure qui a passé un examen mérite sans doute une chance.`],
      mid: `
N Le bol descend. Quelques couleurs reviennent. Freyja recouvre progressivement l’usage de ses M.
H Chez moi, on ne soigne pas les jarls. Un jarl malade, le clan regarde ailleurs. Par respect. Mon père a toussé tout un hiver. On a tous regardé ailleurs. Très respectueusement.
N Elle a dit cela d’un ton léger. La cuillère s’est arrêtée au-dessus du bol.
H@sad Il est mort en février. J’ai été élue en mars. J’ai pris un rhume en avril, et j’ai tenu le conseil sous la neige pour que personne ne l’entende.
T@sad Moi, je tenais des carnets. Tant de malades, tant de jours. Je les trouvais jolis. Je n’ai jamais demandé à l’un d’eux s’il avait froid aux pieds.
N Elle regarde le bout du lit. Les fourrures sont trop courtes. Deux pieds énormes en dépassent.
T@surprised Tu as froid aux pieds ?
H …Oui.`,
      q2: 'Il est question, tout à coup, de chaussettes. L’affaire est plus grave qu’elle n’en a l’air.',
      a2: ['Partir en quête de chaussettes', `
N Il n’en existe pas à cette taille. Vous revenez avec deux bonnets de laine. Pestifera les enfile sur les pieds de la Jarl des Tempêtes Cryoniques avec une solennité de couronnement.
H@amused Si un seul de mes guerriers me voit…
P Ils sont dans le couloir. Ils n’ont pas regardé ailleurs. Ils ont apporté du poisson.
H@surprised Ils… tous ?
N Elle se remonte la fourrure sur le visage. Ça doit être le rhume.`],
      b2: ['Dire à Freyja qu’elle a le droit de se plaindre', `
P Vas-y. Plains-toi. On ne regarde pas ailleurs.
H@surprised Ici ? À voix haute ?
T Je prends des notes ! Enfin, non. J’écoute. C’est nouveau, j’écoute.
H@tense J’ai mal à la tête. J’ai mal aux… aux SOURCILS. Je veux ma mère. Et le bouillon manque de sel !
N Le plafond vibre. Freyja, étonnée, attend l’effondrement de son honneur. On lui passe le sel.`],
      end: `
N Trente-sept deux. Pestifera agite le thermomètre comme un étendard.
T Je t’ai guérie ! Je n’avais jamais fait dans ce sens-là ! C’est BEAUCOUP plus difficile !
H@amused Viens là, sorcière. Non, plus près. Je te fais un serment.
T Un éternel ?
H@warm Un petit. Valable jusqu’à dimanche. Au prochain qui tousse, je tiendrai le bol et toi la main.
N Un éternuement, quelque part, fait trembler les fioles.
?1a Le lendemain, vous toussez. Il y a une justice. Freyja débarque avec Bernard, et une chaise, et ne regarde pas ailleurs.
?1b Pestifera ajoute une ligne au badge : « Posez-moi des questions ! » Il y aura la queue jusque dans l’escalier.
N Dans le couloir, trente guerriers déposent leur poisson et repartent sur la pointe des bottes.`,
      pause: ['Laisser la malade dormir', `
H Fuis, brave âme. Raconte à tous que je suis tombée debout.
T Tu es couchée.
H@tense DEBOUT.`]
    },
    {
      id: 'lanterne-et-ombre', hero: 'vega', throne: 'umbrael', title: 'Cours de lumière tamisée', subtitle: 'Vega & Umbrael · J+17',
      summary: 'Vega veut honorer Umbrael d’un duel loyal. Umbrael voudrait que quelqu’un baisse un peu l’éclairage.',
      backdrop: THRONE + 'umbrael-intro-v1.webp', music: 'dreamlike-lunar',
      open: `
N La cour d’entraînement brille comme un plein midi. Vega se tient au centre, lance au clair. Il n’y a personne en face.
H Umbrael ! Toi que j’ai combattue sans jamais te voir ! Je viens réparer cette discourtoisie ! Montre-toi, et mesurons-nous dans l’honneur !
P Elle est derrière la poubelle.
T …Bonjour.
H@surprised Madame ! Ne restez pas là, ce lieu est indigne de vous !
T Il y a de l’ombre.
N Vega regarde la poubelle. Elle regarde son armure, qui éclaire jusqu’au troisième étage. Quelque chose de laborieux se met en marche sous le heaume.`,
      q1: 'Umbrael se tasse un peu plus. Vega ne voit pas du tout le problème, et le problème est elle.',
      a1: ['Suggérer à Vega de baisser sa lumière', `
P Vega. Tu éblouis.
H@amused Tu me flattes, mais l’heure est…
P Non. Tu l’éblouis. Elle a mal.
H@surprised …Oh. Oh, par les neuf aurores. DEPUIS LE DÉBUT ?
N Le halo descend à la puissance d’une veilleuse. Dans la pénombre, la paladine paraît soudain plus jeune, et un peu décoiffée.
T@warm Bonjour, vraiment. Tu as… un visage.`],
      b1: ['Demander à Umbrael comment elle aimerait être abordée', `
P Comment tu voudrais que ça se passe ?
T On… s’assoit. On regarde la même chose. Pas l’une l’autre. Et après un moment, on parle. Peut-être.
H@firm Une approche oblique ! Par le flanc ! C’est entendu !
N Vega s’assoit à l’autre bout du banc, dans un vacarme de plaques, et fixe le mur d’en face avec une loyauté farouche.
T@amused C’est… presque ça.`],
      mid: `
N Elles contemplent un mur. C’est un assez bon mur.
H Puis-je faire un aveu ? Mon ordre enseigne que l’ombre est l’absence de lumière. Je l’ai récité chaque matin pendant douze ans.
T Et ?
H@sad Et j’étais en faction, une nuit, seule, et la mienne m’a tenu compagnie. J’ai demandé au mur : « Es-tu une absence ? » J’avais vingt-huit ans. Je me suis sentie très sotte.
T@surprised C’était où ?
H Station Héliade. Quai neuf.
T …J’étais au quai neuf. Je passais. Tu parlais à ton ombre. Personne ne leur parle. J’ai fait… un petit signe de la main. À sa place.
N Vega se retourne d’un bloc, ce qui n’est pas du tout l’accord concernant le mur.
H@surprised ELLE M’AVAIT FAIT SIGNE ! Je l’ai DIT ! On m’a envoyée chez le médecin !`,
      q2: 'Umbrael a ri. C’était très bref et cela ressemblait à une page qu’on tourne.',
      a2: ['Leur proposer un duel de silhouettes', `
N Une lampe, un drap, vos mains. Vega produit un aigle passable. Umbrael produit une ville entière, avec du linge aux fenêtres et un chat qui traverse.
H@surprised Le chat vient de me regarder.
T@warm Il te trouve sympathique.
H Je suis vaincue ! Je suis magnifiquement vaincue ! Refais le chat !`],
      b2: ['Leur proposer de marcher, l’une suivant l’autre', `
N Elles descendent la rue des lampes. À chaque réverbère, Vega jette une ombre, et Umbrael s’y glisse. Au suivant, elle recommence, un peu plus près.
H Dois-je ralentir ?
T Non. J’aime bien… choisir de rattraper.
H@warm Alors je ferai des pas réguliers. Tu sauras toujours où est la prochaine.`],
      end: `
N Minuit. Vega a éteint son armure tout à fait. Ce doit être la première fois : elle en cherche le bouton à tâtons, pour vérifier qu’il existe encore.
T Demain… tu m’apprends la lance ?
H@firm Avec joie ! À midi !
T …
H@amused À minuit. À minuit, bien sûr. Pardon. J’apprends aussi.
?1a À la veilleuse. J’en ai trouvé le réglage. Personne ne me l’avait jamais demandé, je croyais que j’étais livrée comme ça.
?1b De biais, assises, en regardant un mur. Je commence à comprendre les vertus tactiques du mur.
N Sur le pavé, il y a deux ombres pour une seule personne. L’une des deux vous fait un petit signe de la main.`,
      pause: ['Éteindre et rentrer', `
H Repli dans l’honneur ! Je veux dire… bonsoir.
T Elle chuchote.
N Elle chuchote, en effet, presque aussi fort qu’une personne normale parle.`]
    },
    {
      id: 'jardin-clinique', hero: 'amara', throne: 'pestifera', title: 'Ce qui pousse dans la fièvre', subtitle: 'Amara & Pestifera · J+35',
      summary: 'Un fléau sauvage gagne les serres. Sa créatrice est la seule à pouvoir l’arrêter, et elle l’aime beaucoup.',
      backdrop: THRONE + 'pestifera-intro-v1.webp', music: 'ritual-warmth',
      open: `
N La serre quatre est sous scellés. À travers la vitre, une moisissure bleue recouvre les tomates. Elle ondule quand on parle.
H Ne la touche pas. Ne la vexe pas. Est-ce qu’on peut vexer une moisissure ? Pestifera, est-ce qu’on peut ?
T Celle-ci, oui. C’est Églantine. Je l’ai faite l’année de mes cinq cents ans.
P Elle est dangereuse ?
T@sad Elle a vidé une province. Elle est très curieuse, elle ne sait pas s’arrêter. Elle tient ça de moi.
H Tu lui parlais ?
T Tous les soirs. Personne d’autre ne me répondait. Enfin… elle ne répondait pas non plus. Mais elle poussait dans ma direction.`,
      q1: 'Amara a posé la main à plat sur la vitre. De l’autre côté, un peu de bleu s’approche.',
      a1: ['Demander à Amara ce qu’elle voit', `
P Tu regardes quoi ?
H Elle évite les racines. Tu vois ? Elle prend le fruit malade et elle contourne le plant. Elle ne mange pas, elle TRIE.
T@surprised Je ne lui ai jamais appris ça.
H On ne sait jamais ce qu’on apprend. J’ai eu une fougère qui comptait les jours fériés. Je t’assure. Elle boudait le lundi.`],
      b1: ['Demander à Pestifera ce qu’il faudrait faire', `
P En tant que docteure. Qu’est-ce qu’on doit faire ?
T@sad La brûler. Je le sais. Je l’ai su en arrivant. J’ai parlé d’autre chose pendant un quart d’heure, et personne ne m’a interrompue. C’était gentil.
H@sad J’avais remarqué. J’ai fait pareil avec ma serre d’enfance. J’ai arrosé des plantes mortes tout un été, parce que personne n’avait dit « mortes » à voix haute.`],
      mid: `
N Vous voilà à trois sur des pots retournés. Le soir tombe vert à travers les verrières.
T Quand j’étais petite… enfin, à cent ans. On m’a chassée d’un village parce que je toussais. Alors j’ai fait une maladie qui restait avec moi. Puis une autre. À la fin, j’avais tellement de compagnie qu’il n’y avait plus personne.
H Tu as déjà fait pousser quelque chose qui n’avait pas besoin de toi ?
T@surprised Quelle idée affreuse. Pour quoi faire ?
H@warm Pour le regarder partir. C’est ce que je préfère. Une graine qui s’envole, c’est la plante qui te dit : « C’était bien. »
N Pestifera regarde la vitre. Le bleu ondule. Elle a, pour la première fois, l’air de ses cinq cent trente et un ans.
T@sad Je voudrais lui apprendre à s’arrêter. Est-ce que c’est encore l’aimer ?`,
      q2: 'Il existe un inhibiteur. Une goutte suffirait. Amara tient le flacon et ne le donne à personne.',
      a2: ['Soutenir la goutte, avec Pestifera aux commandes', `
P Si quelqu’un doit la verser, c’est toi. Et on reste.
N Pestifera entre seule. Elle s’agenouille dans le bleu. Elle lui dit quelque chose, à voix basse, que la vitre garde pour elle. La goutte tombe.
N La moisissure frémit, recule, se rassemble en un petit coussin de la taille d’une main. Et ne bouge plus. Elle vit. Elle s’arrête.
T@surprised Elle dort. Elle n’avait jamais dormi. Regardez comme elle est PETITE !`],
      b2: ['Proposer de lui donner un travail et des limites', `
P Elle trie. Il y a un tas de compost malade derrière la serre deux. Avec un mur autour.
H@surprised Un mur, un travail, une sortie contrôlée ! C’est un pot ! Tu viens d’inventer le pot !
T Elle aurait… un emploi ?
N On la déménage à la brouette, sous cloche, avec mille précautions. Au matin, le tas est sain, le mur est intact. Églantine s’est arrêtée d’elle-même, au bord, comme devant une phrase.`],
      end: `
N Amara dépose dans la paume de Pestifera une graine à aigrette, grise, légère comme rien.
H Celle-là n’aura pas besoin de toi. Tu veux essayer ? Tu peux dire non, il m’en reste neuf cents.
T@tense Je… Un, deux… Oh. Oh, elle est PARTIE !
H@amused Oui !
T@warm Elle n’a même pas dit au revoir !
H Si. C’était ça.
?1a Tu vois, on ne sait jamais ce qu’on apprend. Elle va peut-être aller compter les jours fériés quelque part.
?1b Voilà. Ce soir, on a dit les choses à voix haute, et tout le jardin est encore là.
N La graine passe par-dessus le mur nord, encore humide de mortier, et disparaît du côté où il n’y avait que des ruines.`,
      pause: ['Sortir prendre l’air hors de la serre', `
H Bonne idée. On respire, on compte ses doigts, on revient.
T Vingt et un !
H@surprised …On va recompter ensemble.`]
    },
    {
      id: 'partie-nulle', hero: 'selene', throne: 'kalix', title: 'La partie que personne ne gagne', subtitle: 'Sélène & Kali-X · J+28',
      summary: 'Deux femmes qui prévoient tout s’affrontent aux échecs. Au bout de quatre heures, aucune n’a joué un coup.',
      backdrop: THRONE + 'kalix-defeat-v1.webp', music: 'ambient-lunar',
      open: `
N L’échiquier est intact. Toutes les pièces sont à leur place. Il est vingt-trois heures quarante, et la partie a commencé à vingt heures.
H Je prévois un gambit au neuvième coup.
T Je l’ai refusé. Au quatorzième tu sacrifies la tour.
H Tu l’épargnes. C’est élégant.
T Merci. Ensuite tu gagnes, ou je gagne. Quarante-neuf pour cent chacune.
P Et les deux qui restent ?
H@amused Tu renverses le plateau en passant.
N Les deux femmes ont l’air profondément satisfaites. Vous, vous n’avez pas vu un seul pion bouger.`,
      q1: 'Le bol de noix est vide. Le vôtre, à côté, est intact : personne n’a pensé à vous dire que c’était commencé.',
      a1: ['Avancer un pion au hasard', `
N Vous poussez un pion. N’importe lequel. Deux paires d’yeux, dont une bardée de capteurs, se fixent sur la case.
T@surprised Pourquoi celui-là ?
P Il avait l’air de s’ennuyer.
H@surprised Ce n’est pas une variable. Kali, on vient d’introduire un pion qui S’ENNUIE.
T@warm Je n’ai plus aucune prédiction. C’est vertigineux. Rejoue.`],
      b1: ['Leur demander à quel moment elles s’amusent', `
P Et vous vous amusez, là ?
N Long silence de calcul.
T J’attribue à cette question une complexité anormale.
H@sad Je crois que nous nous rassurons. Il est très reposant de n’être surprise par personne. J’avais confondu.
T@sad Je confonds depuis deux cent quatre-vingt-neuf ans.`],
      mid: `
H J’avais un chiffre, avant le siège. Quatorze. Tu l’avais aussi ?
T J’avais quatorze. Je l’ai donné aux autres Trônes comme une certitude. À la quinzième vague, Astarra a jeté un chandelier.
H@amused J’aurais aimé la modéliser.
T@sad Quand tu as tenu… j’ai eu peur. Pas de perdre. J’avais vu quatre cent mille fins, et aucune n’était la bonne. Je me suis demandé combien de gens j’avais laissés mourir parce que je les avais déjà vus morts.
N Sélène déplace enfin une pièce : son roi. Hors de l’échiquier. Elle le pose devant Kali-X.
H Soixante et un pour cent. C’est le nombre que je porte, moi. Je sais ce que cela pèse. On ne le pose pas. Mais on peut le poser à côté de celui de quelqu’un d’autre.`,
      q2: 'Kali-X prend le roi entre deux doigts. Elle vous interroge du regard, tous capteurs ouverts.',
      a2: ['Proposer un jeu dont personne ne connaît les règles', `
P On en invente un. Chacun ajoute une règle en jouant.
H Règle un : les cavaliers ont le droit de refuser d’avancer.
T Règle deux : toute pièce prise doit raconter une histoire.
P Règle trois : on ne compte pas les points.
H & T@tense Pas DU TOUT ?
N Vous tenez bon. À une heure du matin, un fou relate son enfance difficile avec la voix de Kali-X, et Sélène rit aux larmes.`],
      b2: ['Proposer de jouer une vraie partie, jusqu’au bout', `
P Jouez-la. Avec les mains. Sans annoncer.
N Sélène avance un pion. C’est un coup médiocre. Kali-X le regarde avec tendresse et répond par un coup pire.
H@surprised Tu l’as fait exprès !
T Non. J’ai… regardé ton visage au lieu du plateau.
N À la fin, il ne reste que deux rois au milieu du vide. Nulle. Elles se serrent la main par-dessus soixante-quatre cases, et oublient de se lâcher.`],
      end: `
N Kali-X se lève et, sur le seuil, se retourne. Toutes ses images rémanentes hésitent avec elle.
T Demain, tu vas me proposer de…
N Elle s’interrompt. Elle ferme les yeux, fermement, comme un enfant qui ne veut pas voir son cadeau.
T@warm Non. Dis-le-moi demain.
H@warm Demain, donc. Je ne préparerai rien. Marge d’erreur : totale.
N Sur la table, l’échiquier garde la trace de la soirée.
?1a Le pion qui s’ennuyait a disparu du plateau. Vous le retrouverez dans la poche de Kali-X, qui jurera qu’il voulait voir du pays.
?1b Sur la porte de l’observatoire, un mot : « Ici, on a le droit d’être surprise. » Deux écritures. L’une a fait une rature.
?erreur-de-calcul.2a Avant de sortir, elle s’arrête devant le cadre. Quatorze. Elle y accroche le sien, à côté. Le même nombre, la même erreur, et tout l’espace qui reste sur le mur.`,
      pause: ['Déclarer un ajournement', `
H Coup sous enveloppe. C’est réglementaire.
T J’avais prévu que tu resterais.
P Et alors ?
T@amused Alors, c’est formidable.`]
    },
    {
      id: 'maelstrom-polaire', hero: 'freyja', throne: 'vexara', title: 'Maelström polaire', subtitle: 'Freyja & Vexara · J+40',
      summary: 'Un banquet, deux cheffes de guerre et une vieille bataille navale que chacune affirme avoir gagnée.',
      backdrop: THRONE + 'vexara-defeat-v1.webp', music: 'warm-synth',
      open: `
N La salle du banquet sent la fumée et le hareng. Sur la grande table, Freyja a dessiné un détroit avec de la sauce.
H LÀ ! Le détroit de Skarn ! Mes brise-glaces ICI ! Et toi, vieille anguille, tu débarques par LÀ, avec quarante épaves !
T Quarante-deux. Journal de bord : la salière n’est pas à l’échelle.
H La salière est un NAVIRE AMIRAL !
T C’est un navire amiral qui boite.
P Et qui a gagné ?
N Silence. Trente guerriers posent leur fourchette. Une main spectrale, quelque part, pose la sienne aussi.
H & T Moi.`,
      q1: 'Elles vous poussent chacune une chope. Votre témoignage est requis, et vous n’y étiez pas.',
      a1: ['Se ranger du côté de Freyja', `
P La sauce est formelle. Freyja.
H@amused HA ! Le Commandant sait lire une sauce !
T Je conteste la sauce.
N Vexara déplace un cornichon de quatre centimètres. Freyja pâlit.
H@surprised …Tu avais une réserve derrière le cap.
T@amused J’avais une réserve derrière le cap.
H Et tu ne l’as pas LANCÉE ?`],
      b1: ['Se ranger du côté de Vexara', `
P Quarante-deux contre douze. Vexara, non ?
H@tense Trahison ! À ma table ! Avec MON hareng dans la bouche !
T Merci. Cependant c’est inexact.
N L’amirale retourne trois cuillères sur le flanc.
T Au matin, la glace m’avait pris la moitié de la flotte. Je ne l’ai jamais écrit. L’encre avait gelé, ai-je noté. C’était faux. J’avais honte.`],
      mid: `
N Le bruit de la salle s’éloigne un peu. Elles se penchent toutes deux sur le détroit de sauce.
T@sad Tes gens étaient dans l’eau. Entre les plaques. J’avais l’ordre d’avancer. J’ai fait mettre en panne.
H@surprised Le brouillard. Ce matin-là, le brouillard s’est levé d’un coup, et tu n’étais plus nulle part. On a repêché soixante-dix hommes. On a cru que c’était les dieux.
T C’était moi. Je suis très forte en brouillard.
N Freyja ouvre la bouche. Il n’en sort rien. Autour, on commence à s’inquiéter sérieusement.
H@sad Vingt ans que je chante cette bataille. J’ai mis les dieux dans le refrain. Les DIEUX ! Et c’était une amirale noyée qui avait décidé d’être en retard.
T Il ne faut pas changer le refrain. Il est entraînant.`,
      q2: 'Freyja a saisi son couteau, celui des serments. Elle regarde la table, le détroit, la salière qui boite.',
      a2: ['Lui suggérer d’ajouter un couplet', `
P Garde le refrain. Mets-la dans le dernier couplet.
N Freyja grimpe sur la table. Elle improvise. « Anguille » ne rime pas avec grand-chose ; elle s’en moque. La salle reprend, tape des pieds, et l’on entend, sous les planches, des voix gonflées d’eau qui connaissent déjà l’air.
T@surprised Mon équipage… chante juste.
H@amused Ils avaient SOIF, voilà tout !`],
      b2: ['Suggérer à Vexara de l’écrire enfin', `
N Vous glissez vers elle un livre de bord et une plume. Vexara regarde la page vide plus longtemps qu’elle n’a jamais regardé un ennemi.
T Détroit de Skarn. Avons mis en panne. Aucune avarie. Soixante-dix hommes à la mer, repêchés par l’adversaire. Motif du retard…
N La plume s’arrête.
H@warm Écris « mauvais temps », si tu veux.
T@firm Non. Motif du retard : « Je ne voulais pas. »
N Freyja signe dessous, en témoin, d’une rune grande comme une assiette.`],
      end: `
N À l’aube, le détroit n’est plus qu’une croûte brune. Freyja dort debout. Vexara, très droite, porte un casque à cornes que personne n’avoue lui avoir mis.
T Journal de bord. Quarantième jour. Résultat de la bataille de Skarn, révisé.
H Nulle ?
T Non. Gagnée. Des deux côtés. C’est irrégulier. Je l’inscris quand même.
?1a La réserve derrière le cap ? Elle est restée sur la table : un cornichon, que Freyja a fait mettre sous verre.
?1b Et puisqu’on m’a donné raison à tort, hier soir, je rends un point au Commandant. À dépenser librement.
H@warm Vieille anguille. La prochaine fois que tu es en retard quelque part… préviens. Je garderai le hareng au chaud.
N Trente guerriers et quarante-deux équipages débarrassent la table. On ne sait pas toujours qui passe à travers qui.`,
      pause: ['Quitter la table avec dignité', `
H@amused Quelle fuite ! Laissez passer ! On ne retient pas un convive, c’est la loi du hall !
T Consigné : retraite en bon ordre, avec un pain.
N Vous aviez espéré que personne ne verrait le pain.`]
    },
    {
      id: 'lampe-felee', hero: 'aurelia', throne: 'malika', title: 'Réparer la lampe', subtitle: 'Aurelia & Malika · J+45',
      summary: 'Malika apporte une lampe fêlée à l’atelier. Elle donne trois versions différentes de la fêlure, toutes excellentes.',
      backdrop: THRONE + 'malika-defeat-v1.webp', music: 'quiet-industrial',
      open: `
N La lampe est sous la loupe. Une ligne fine la parcourt du bec à l’anse. Aurelia la suit d’un doigt ganté et compte à mi-voix.
H Cuivre ancien, onze soudures, dont neuf superflues. Comment est-ce arrivé ?
T Un calife jaloux l’a jetée d’un minaret.
H Le choc viendrait du dehors. Celui-ci vient du dedans.
T@amused Alors c’était un dragon. Je l’avais avalé.
H@amused C’est la deuxième version. J’en note le style.
N Dans sa boutique, Aurelia ne contredit pas les clients. Elle pose l’outil et attend qu’ils aient fini de mentir.`,
      q1: 'Malika vous adresse un clin d’œil. Il a une demi-seconde de retard sur son sourire.',
      a1: ['Réclamer la troisième version', `
P Et la troisième ?
T La troisième est très courte, et sans dragon. Elle fait fuir le public.
H Le public est assis, Malika. Il a même du thé.
T@sad …J’ai exaucé un souhait de trop. Un enfant voulait que je sois libre. Je ne savais pas que cela se demandait. La lampe non plus.`],
      b1: ['Lui dire que la lampe peut être réparée sans explication', `
P L’atelier ne demande pas de justificatif.
H C’est exact. Article sept. On répare la chose, pas le récit.
T@surprised Sans contrepartie ? Sans même une anecdote ?
N Elle est tellement prise au dépourvu que la vérité lui échappe, comme on lâche un verre.
T@sad C’est moi. De l’intérieur. À coups de pied. Il y a longtemps. Je n’étais pas très grande.`],
      mid: `
N Aurelia éteint le chalumeau qu’elle venait d’allumer.
H Il faut que je vous pose une question d’artisane. Si je referme cette fêlure, l’objet redevient étanche. Souhaitez-vous qu’il le soit ?
T C’est ma maison.
H C’est votre maison. Est-ce une porte, ou est-ce un verrou ?
N Malika tourne la tête. La fumée de ses cheveux s’est figée.
T@tense Tu pourrais avoir trois vœux, pour ce travail. N’importe lesquels. C’est ainsi que cela se passe. On me demande, je donne, on s’en va.
H@sad J’ai porté vingt ans le nom d’une maison qui fabriquait des canons. On me proposait de le redorer. Un jour, j’ai compris que je ne voulais pas qu’il brille. Je voulais qu’il s’ouvre.
T Que voudrais-tu, alors ?
H@warm Que vous me disiez où vous dormez, quand vous n’êtes pas là-dedans.
T …Je suis toujours là-dedans.`,
      q2: 'La lampe est entre elles. Aurelia tient un fil d’or, une lime, et aucune certitude.',
      a2: ['Souligner la fêlure avec de l’or', `
P Laisse-la voir. En or.
N Le fil fond dans la ligne sans la fermer. Il reste, tout du long, un jour de l’épaisseur d’un cheveu. La lumière de l’atelier passe au travers.
T@surprised On voit que c’est cassé.
H On voit que quelqu’un est sorti. C’est toute la différence entre un défaut et une date.`],
      b2: ['Y poser une charnière', `
P Une charnière. Elle ouvre et elle ferme. De l’intérieur.
H@surprised Une… Mais c’est évident. C’est d’une évidence humiliante.
N Aurelia travaille jusqu’au soir. La plus petite charnière de sa carrière, et un loquet, dedans. Malika l’essaie. Clic. Clic. Clic.
T@amused Je peux être chez moi et ne pas y être ! Je peux CLAQUER LA PORTE !
N Elle la claque quatorze fois. Personne ne lui demande d’arrêter.`],
      end: `
N Il est tard. Malika n’est pas rentrée dans la lampe. Elle s’est assise dans le vieux fauteuil, et fait mine d’en évaluer le prix.
T Combien te dois-je ?
H Rien. Une réparation offerte, cela arrive.
T@tense Tout le monde s’est donné le mot, dans cette ville ?
?1a Un enfant, d’abord. Puis tout un marché. Et à présent une horlogère. Il va falloir que je relise mes contrats.
?1b Et l’on ne m’a même pas forcée à raconter. J’ai raconté toute seule. C’est extrêmement louche.
H@warm Il y a une couverture sur l’accoudoir. Article huit : on ne chasse pas quelqu’un qui dort.
N Quand vous éteignez, la lampe est posée sur l’établi, ouverte. Vide. Dans le fauteuil, une très vieille djinn ronfle avec un grand naturel.`,
      pause: ['Reposer la lampe sur son velours', `
H Rien ne se répare dans la précipitation. Sauf les chaudières, et nous n’en sommes pas là.
T J’avais une quatrième version. Avec des pirates.
H@amused Elle attendra. Gardez-la au sec.`]
    },
    {
      id: 'voix-rendues', hero: 'aria', throne: 'noctis', title: 'Les voix empruntées', subtitle: 'Aria & Noctis · J+50',
      summary: 'Pendant le siège, Noctis parlait à Aria avec les voix de son escouade perdue. Elle vient les restituer.',
      backdrop: THRONE + 'noctis-intro-v1.webp', music: 'slow-synth',
      open: `
N Aria a choisi la flèche : du vent, de la hauteur, et une rambarde à laquelle se tenir. Noctis a apporté une petite boîte à musique.
H Tu peux rester loin. Je préfère.
T Bien sûr. Dis-moi quand la distance te convient. Je ne devinerai pas. J’ai arrêté de deviner.
H@tense Vague vingt et quelques. J’étais au canon. J’ai entendu Drey me demander d’ouvrir la porte. Sa voix. Son rhume. J’ai failli le faire.
P Tu ne me l’avais pas dit.
H@sad Non. J’ai dit que la radio grésillait. C’est ma phrase, dans ces cas-là.
T Elles sont là. Six voix. Je les ai prises dans tes nuits. Elles t’appartiennent. Je voulais te les rendre avant d’apprendre à dormir, et j’ai dormi d’abord. Je te demande pardon pour cela aussi.`,
      q1: 'La boîte est posée sur la rambarde. Aria la regarde comme elle regarderait un engin non désamorcé.',
      a1: ['Vous placer entre Aria et la boîte', `
N Vous faites un pas. Aria souffle, un peu.
H@warm Merci. Tu bloques le vent.
P Seulement le vent ?
H Seulement le vent, oui. Reste.
T@sad C’est ce que je n’ai jamais eu à craindre, dans vos cauchemars. Quelqu’un qui se met devant. Les gens y sont toujours seuls. J’aurais dû me demander pourquoi.`],
      b1: ['Demander à Noctis ce que contient exactement la boîte', `
P Ce sont eux, ou ton imitation ?
T Ni l’un ni l’autre. C’est ce qu’elle se rappelle d’eux. Je n’ai rien ajouté. Au canon, j’ai changé les mots. Ici, ce sont les siens.
H@surprised Donc… s’il a son rhume…
T C’est que tu te souviens de son rhume.
H@sad Il l’a eu tout l’hiver. Il éternuait dans le code morse.`],
      mid: `
N Aria s’accroupit, dos au parapet. Elle a posé son casque à côté d’elle.
H@tense J’ai une question, et je veux la vérité, pas la version douce. Est-ce qu’ils m’en veulent ?
T Je ne peux pas le savoir. Je connais tes rêves, pas les morts. Pour cela, il faut voir Ossuary.
H Ce n’est pas une réponse de psychologue.
T@sad Non. Pendant sept siècles, j’ai donné aux gens la réponse qui les ferait revenir. Celle-ci ne te fera pas revenir.
N Pour la première fois, Aria la regarde en face.
T Dans tes rêves, en revanche, ils te posent tous la même question. Je l’avais coupée. Elle m’était inutile. Ils demandent si tu as mangé.
N Aria baisse la tête. Ses épaules bougent. Il faut un moment pour comprendre que c’est aussi, un peu, du rire.
H@sad C’est Drey. C’est lui, ça. C’est le reste de l’escouade qui l’imite.`,
      q2: 'Une petite clé dépasse de la boîte. Il suffirait d’un quart de tour.',
      a2: ['Laisser Aria tourner la clé, à son heure', `
N Vous ne dites rien. Le jour baisse. Puis il y a un déclic.
N Six voix, mal enregistrées par le cœur, se chevauchent, se chamaillent, réclament du sel. Quelqu’un éternue en morse. Aria écoute jusqu’au bout, les yeux fermés, en articulant les répliques une demi-seconde avant elles.
H@warm Oui, Malo. J’ai mangé.`],
      b2: ['Proposer de la garder pour elle, tant qu’elle voudra', `
P Je peux la garder. Sans l’ouvrir. Jusqu’à ce que tu la demandes.
H@surprised Tu ferais ça ? Sans me demander où j’en suis ?
P Jamais. Tu sauras où elle est.
N Elle vous la met dans les mains et referme vos doigts dessus, un par un, comme on boucle un paquetage.
H@warm Tiroir du haut. Pas celui des chaussettes. …Merci.`],
      end: `
N La nuit est là. Le dôme fait son bruit de verre, ce bruit auquel personne ne prend plus garde.
T Je m’en vais. Une amie m’attend, avec une cuillère. C’est une longue histoire.
?premiere-nuit.1b Je m’en vais. Une amie m’attend pour rater un train. C’est une longue histoire.
H Noctis. La distance. Tu peux avancer de deux mètres.
N Noctis fait deux mètres. Exactement. Elle s’arrête, les mains visibles, et ne commente pas ce que cela signifie.
?1a@warm La prochaine fois, trois. Et toi, tu peux arrêter de bloquer le vent. Il est bon, ce soir.
?1b@warm La prochaine fois, trois. Et tu me diras ce que je me rappelle d’autre. Je crois que j’en ai oublié de drôles.
T@warm Avec ta permission. Chaque fois.
N En bas, sur le mur nord, une flamme immobile éclaire les dernières briques. Quelqu’un travaille tard.
?neuf-minutes.1b Quand elle est partie, Aria sort le chronomètre fendu et vous le montre, à plat dans sa main. « Trois sont partis, ce matin-là. L’un d’eux m’a écrit. Il a une fille. Elle s’appelle Malo. »`,
      pause: ['Proposer de redescendre toutes et tous', `
H Oui. Je reprends mon casque, tu reprends ta boîte. Match nul.
T Je la rapporterai. Ou non. Tu n’auras qu’à ne rien dire.
N Vous descendez l’escalier en silence. La troisième marche, comme toujours, essaie de vous tuer.`]
    }
  ];

  root.INFERNAL_VN_AFTERMATH = Object.freeze({
    schema: 'infernal-city.vn-chronicle/1',
    id: 'aftermath',
    title: 'Aftermath & Réconciliation',
    chapters
  });
}(typeof window !== 'undefined' ? window : globalThis));
