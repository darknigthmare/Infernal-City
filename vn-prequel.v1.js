/**
 * Infernal City — « Mémoires d’Avant-Siège », 18 chapitres (GAME_BIBLE §12, §16.1).
 * Données seules : vn-chronicles-runtime.v1.js les lit et les confie au lecteur VN existant.
 *
 * CHRONOLOGIE (avant la vague 1)
 *   (« J-n » : jours avant la vague 1, même calendrier que le Journal de Guerre)
 *   J-93  Sélène dépose le rapport des 61 % ; J-80 les Trônes prennent Ysmer en otage.
 *   J-66  Vespera envoie quatre mots à Haven.
 *   J-63  Première Brèche : onze minutes sans sirènes, le District Extérieur tombe.
 *   J-60  Kira en cellule ; J-58 Rin nourrit les réfugiés du niveau 3.
 *   J-45  Élia repart vers le sud, deux jours après le Convoi des quatre.
 *   J-42  Carmilla rédige le pacte des Trônes ; J-38 Vespera le signe debout.
 *   J-31  Kira prête le Relais Zéro.
 *   J-24  Première voix du Léviathan sous la mer.
 *   J-12  Essai du dôme Aegis : quarante secondes ; J-9 il se lève pour de bon.
 *   J-7   Le modèle des quatorze vagues ; J-1 la veille.
 * Tout le monde a 27 ans ou plus, y compris dans les souvenirs : Rin et Nova venaient d’en avoir 27.
 *
 * VOIX
 *   Aria      phrases brèves, comptes exacts, se moque d’elle-même à voix basse.
 *   Kira      esquive par l’ironie, repère les sorties, avoue de biais.
 *   Rin       franche, gourmande, jure en liturgie, rit avant de pleurer.
 *   Sélène    nombres précis, se corrige, tendresse déguisée en marge d’erreur.
 *   Vespera   maximes tranchantes, « je » impérial, ne demande jamais pardon deux fois.
 *   Carmilla  périodes longues, commérages de trois siècles, élégance jusque dans l’aveu.
 *
 * FORMAT D’UN TEXTE : une réplique par ligne, « voix@humeur texte ».
 *   N narration · H héroïne · P joueur · T Trône · tout autre nom : voir `cast`.
 *   « ?1a texte » remplace la réplique du dessus si le choix 1 fut A ;
 *   « ?chapitre.2b texte » fait de même avec un choix d’un autre chapitre.
 */
(function exposePrequel(root) {
  'use strict';

  const CG = 'assets/vn/cg/chapters/';
  const ENV = 'assets/environment/';
  const NOVA = { name: 'Nova', age: 27, portrait: 'assets/cg_nova.jpg' };
  const ELIA = { name: 'Élia', age: 37 };

  const chapters = [
    // ------------------------------------------------------------------ ARIA
    {
      id: 'neuf-minutes', hero: 'aria', title: 'Neuf minutes sur le viaduc', subtitle: 'J-63 · la Première Brèche',
      summary: 'La nuit où le District Extérieur est tombé, Aria a reçu l’ordre de fermer la porte nord. Elle a répondu en retard.',
      backdrop: CG + 'aria-midnight-relief.webp', music: 'quiet-industrial',
      cast: { drey: { name: 'Sergent Drey', age: 52 } },
      open: `
N Aria pose un chronomètre de campagne sur la table. Le verre est fendu, l’aiguille arrêtée sur neuf.
H Tu m’as demandé pourquoi je le garde. Réponse courte : pour ne pas arrondir.
P J’ai le temps pour la longue.
H@sad Soixante-trois jours avant ta première vague. Six heures du matin. La rue des Verriers venait de céder, et on n’avait pas eu une seule sirène. Je le précise parce que tout le monde croit s’en souvenir.
N Le viaduc nord, cette nuit-là : trois files de camions, des gens à pied entre les roues, et derrière eux un quartier entier qui change de couleur.
drey@tense Commandante, l’état-major répète : fermeture immédiate. Ils ont vu la même chose que nous, mais sur un écran.
H J’avais quarante hommes et femmes, une porte de soixante tonnes et un ordre parfaitement raisonnable.
drey On dit quoi ?
H@firm J’ai dit : « Dites-leur que la radio grésille. »`,
      q1: 'Aria retourne le chronomètre entre ses doigts et attend votre question.',
      a1: ['Lui demander ce qu’elle voyait depuis la porte', `
P Qu’est-ce que tu voyais, de là-haut ?
H Un autobus scolaire vide, qu’une conductrice avait rempli de vieillards. Il calait tous les vingt mètres. Elle redémarrait. Je me suis dit : tant qu’elle redémarre, je tiens la porte.
H@sad On ne se bat pas pour une ville, tu sais. On se bat pour un autobus.`],
      b1: ['Lui demander ce que risquait son escouade', `
P Et tes quarante, derrière la porte ouverte ?
H@firm Bonne question. La seule que l’enquête ait vraiment posée.
H Je leur ai dit la vérité : chaque minute de plus était à moi, pas à eux. Ceux qui voulaient descendre pouvaient descendre. Trois sont partis. Je ne donne pas leurs noms, et je ne leur en veux pas.`],
      mid: `
N Elle appuie sur le remontoir. L’aiguille ne bouge pas.
drey Neuf minutes, commandante. Le dernier camion est passé. Reste que le treuil ne descend plus tout seul.
H@sad Le treuil se débraye de l’extérieur. Drey le savait avant moi. Il avait déjà enlevé son casque, parce qu’il tenait mal chaud.
drey@amused Vous compterez les autres. Vous comptez très bien.
N Soixante tonnes d’acier font un bruit sourd quand elles touchent le sol. Aria ne l’imite pas. Elle laisse sa main descendre jusqu’à la table.
H Dans mon carnet de guerre, j’ai écrit neuf cents civils. J’avais arrondi. C’était neuf cent six. Et un sergent resté dehors.`,
      q2: 'Le rapport officiel attribue les neuf minutes à une panne de radio. Elle vous le tend.',
      a2: ['Dire que son nom à lui devrait y figurer', `
P Il manque un nom dans ce rapport.
H@warm Je sais. Je l’ai écrit au dos. Lis-le à voix haute, s’il te plaît. Moi, je connais déjà le son que ça fait quand c’est moi.
N Vous lisez : Malo Drey, cinquante-deux ans, sergent, débrayeur de treuil. La ligne suivante est vide.`],
      b2: ['Dire que son mensonge à elle devrait y figurer aussi', `
P Une panne de radio. C’est toi, la panne.
H@amused Toute une commission d’enquête en deux syllabes. Merci.
H@firm Tu as raison. Le jour où quelqu’un voudra commander à ma place, il devra savoir que son prédécesseur a désobéi, et combien ça a coûté. Je corrigerai la ligne demain.`],
      end: `
N Aria range le chronomètre dans sa poche de poitrine, du côté où l’armure est la plus épaisse.
H Je l’ai racontée deux fois, cette histoire. À ma sœur, et maintenant.
?1a Je l’ai racontée deux fois, cette histoire. Et tu es la première personne à avoir voulu voir l’autobus.
?1b Je l’ai racontée deux fois, cette histoire. Et tu es la première personne à avoir demandé pour les trois qui sont partis.
P Merci de ne pas avoir arrondi.
H@warm Neuf minutes. Neuf cent six. Un. Voilà. Maintenant on est deux à savoir compter.`,
      pause: ['Lui dire que le reste peut attendre', `
H Reçu. Le chronomètre est arrêté depuis cette nuit-là, il ne va pas nous presser.
N Elle le recouvre de sa paume et vous parle de la relève de demain, comme si la table n’avait rien porté d’autre.`]
    },
    {
      id: 'veste-elia', hero: 'aria', title: 'La veste d’Élia', subtitle: 'J-45 · hangar des convois',
      summary: 'La sœur d’Aria repart chercher du monde au sud. Elle emporte une dispute et laisse un vêtement.',
      backdrop: 'assets/cg_aria_nightwatch.png', music: 'slow-synth', cast: { elia: ELIA },
      open: `
N La vieille veste de pilote est posée sur vos genoux. Aria vous l’a lancée sans prévenir, en guise d’introduction.
H Sens la doublure. Cambouis, tabac froid, réglisse. Des mois, et ça tient toujours. Ma sœur est une arme chimique.
P Élia. Celle qui dit que tu danses mal.
H@amused Elle le dit à des inconnus. Elle l’a dit à un ministre.
N Hangar des convois, à l’aube. Élia vérifie ses pneus à coups de pied, seule méthode en laquelle elle ait foi.
elia@firm J’ai une place à l’avant. Pas pour la commandante. Pour toi.
H Elle conduisait cet autobus, sur le viaduc. Je ne l’ai su que le lendemain. J’avais tenu la porte pour ma propre sœur sans le savoir.
elia Tu as fait ta part. Quarante personnes te l’ont dit, et une ne peut plus te le dire. Monte.`,
      q1: 'Aria cherche ses mots, puis vous demande ce que vous auriez répondu à Élia.',
      a1: ['« J’aurais eu envie de monter »', `
P J’aurais eu envie de monter.
H@warm Merci. Tout le monde me répond « le devoir ». Moi, j’avais déjà la main sur la portière.
H Il y avait un thermos sur le tableau de bord. Deux gobelets. Elle avait prévu deux gobelets. C’est ça qui m’a presque eue.`],
      b1: ['« Je lui aurais demandé de rester »', `
P Je lui aurais demandé de rester, elle.
H@amused J’ai essayé. J’ai dit : « Haven a besoin de conducteurs. » Elle a dit : « Le sud aussi, et là-bas ils disent s’il te plaît. »
H@sad Je n’avais pas dit s’il te plaît. J’ai remarqué ça vers midi. Elle était partie à sept heures.`],
      mid: `
elia@tense Tu sais ce qui va se passer ? Ils vont te donner toute la ville à tenir. Et tu vas dire oui, parce que tu ne sais pas dire autre chose à quelqu’un qui a peur.
H Je lui ai répondu une horreur. Que certaines d’entre nous ne savaient que conduire dans l’autre sens.
N Aria regarde ailleurs. Elle laisse passer exactement le silence qu’Élia avait laissé passer.
elia Elle est jolie, celle-là. Garde-la pour les démons.
H@sad Elle a retiré sa veste, elle me l’a mise sur les épaules, et elle a fermé la fermeture jusqu’en haut. Comme on fait à une petite. J’avais trente-quatre ans et une médaille.`,
      q2: 'Une radio longue portée dort sur l’étagère. Elle capte le sud les nuits claires.',
      a2: ['Proposer d’appeler Élia ce soir', `
P Le ciel est dégagé. Tu pourrais appeler.
H@tense Pour dire quoi ? « Allô, tu avais raison, ils m’ont donné la ville » ?
N Elle tourne quand même le bouton. Du souffle, puis une voix pâteuse : « Qui est mort ? — Personne. — Alors pourquoi tu appelles ? — Pour rien. » Un très long silence. « Attends, je fais du café. »`],
      b2: ['Proposer de lui écrire, sans rien exiger d’elle-même ce soir', `
P Écris-lui. Même mal.
H Je sais rédiger un ordre de repli, un acte de décès et une liste de munitions.
N Elle s’y met pourtant, sur une feuille de réquisition. Une demi-heure plus tard, il y a trois lignes : « Élia. S’il te plaît, reste où tu es. S’il te plaît, reviens. » Elle vous laisse constater la contradiction, puis plie la feuille.`],
      end: `
N Aria reprend la veste et l’enfile par-dessus l’armure. Elle ne ferme pas : les plaques sont trop larges.
H Tu as tenu un vêtement, pas un secret d’État. Tu peux le raconter à qui tu veux.
?1a Deux gobelets. Je n’avais jamais raconté les deux gobelets. Garde-les.
?1b S’il te plaît. Tu vois, j’apprends. Garde cette histoire pour toi, s’il te plaît.
P Et elle avait raison ? Pour la danse ?
H@amused Affirmatif. C’est la seule information de ce récit que je classe secret.`,
      pause: ['Lui rendre la veste et en rester là', `
H@warm Prends ton temps. Elle a survécu à Élia, elle survivra à une pause.
N Aria la raccroche à la patère. La doublure laisse derrière elle une odeur de réglisse.`]
    },
    {
      id: 'quarante-secondes', hero: 'aria', title: 'Quarante secondes de ciel', subtitle: 'J-12 · premier essai du dôme Aegis',
      summary: 'Une ingénieure insolente, un générateur qui fuit et la première fois qu’Aria a levé la tête.',
      backdrop: CG + 'aria-shield-dance.webp', music: 'aegis-ambient', cast: { nova: NOVA },
      open: `
N Aria vous a fait monter sur la flèche. Le dôme respire au-dessus de vous, si familier que personne ne le regarde plus.
H La première fois, il a duré quarante secondes. J’en ai passé trente-huit à croire que c’était un sabotage.
N Douze jours avant le siège, même endroit. Des câbles partout, et des bottes qui dépassent d’une trappe.
nova Passe-moi la clé de douze. Non, pas ça, ça c’est une fourchette. Qui m’a envoyé quelqu’un qui apporte une fourchette ?
H Moi. Je m’étais envoyée. J’avais aussi apporté le dîner.
nova@tense Oh. Capitaine. Je suis Nova, j’ai vingt-sept ans depuis mardi et je suis responsable de tout ce qui fume.
P Et ça fumait beaucoup ?
H@amused Elle avait mis une pancarte : « Ceci est normal. » Elle la déplaçait au fur et à mesure.`,
      q1: 'Aria s’assoit au bord de la trappe. Qu’aimeriez-vous qu’elle raconte ?',
      a1: ['L’instant où le dôme s’est allumé', `
P Raconte-moi l’allumage.
H D’abord un bruit de verre qu’on frotte. Puis plus de vent. On oublie qu’il y a toujours du vent, jusqu’à ce qu’il s’arrête.
H@warm Et là-dessous, dans les rues, des gens qui sortent en chaussettes pour regarder. Personne n’a crié. J’attendais des cris. Je ne savais pas quoi faire de ce silence-là.`],
      b1: ['Ce que Nova et elle se sont dit avant', `
P Et avant ? Vous avez parlé de quoi, avec ta fourchette ?
H Des pâtes. Elle trouvait qu’elles manquaient de sel. Elle avait passé trente et une heures debout et elle voulait parler de sel.
H@sad Ensuite, sans changer de ton, elle m’a demandé combien de gens mourraient si elle s’était trompée d’une décimale. J’ai répondu : « Mange. » C’est l’ordre dont je suis la plus fière.`],
      mid: `
nova@firm Quarante secondes ! Quarante ! Vous vous rendez compte ? Hier c’était zéro !
H Le bouclier est tombé, et tous les plombs de l’étage avec. Dans le noir, elle riait. Et moi, je calculais. Quarante secondes, c’est le temps d’une salve. On pouvait tenir une salve.
nova Ça ne marchera que si quelqu’un reste là-haut pour l’accorder. Une personne, sur la flèche, tout le temps. Une cible, en gros.
N Aria frotte du pouce une marque de brûlure sur la rambarde. La forme d’une main, plus petite que la sienne.
H L’état-major cherchait un nom pour ce poste. Il m’en restait un que je n’avais pas utilisé depuis le viaduc : volontaire.`,
      q2: 'Elle ne vous demande pas si elle a bien fait. Elle attend tout de même.',
      a2: ['« Tu pensais que tu devais payer pour Drey »', `
P Volontaire, ou en dette ?
H@sad …En dette. Toutes les premières semaines. Je montais ici comme on se présente à une convocation.
H@warm Et puis une nuit j’ai oublié d’y penser. J’écoutais juste le dôme. J’ai eu honte pendant deux jours, et après j’ai dormi.`],
      b2: ['« Tu voulais voir la suite des quarante secondes »', `
P Tu voulais savoir ce qu’il y aurait à la quarante et unième.
H@amused Ne le répète pas. On m’a décorée pour le sens du sacrifice.
H@warm Je n’avais rien voulu voir de beau depuis la rue des Verriers. Et cette insolente en salopette m’avait rallumé le ciel avec une fourchette. Bien sûr que je voulais la suite.`],
      end: `
N Une patrouille passe en contrebas. Quelqu’un salue la flèche par habitude, sans savoir qui s’y trouve.
H Trois jours après, à dix-neuf heures douze, il s’est levé pour de bon. Personne n’a dormi. Nova a gardé la pancarte. Elle est dans l’armurerie, au-dessus de son lit.
?1a Tu sais ce que je fais, les nuits calmes ? J’écoute le vent qui n’est pas là. Maintenant tu l’entends aussi.
?1b Je lui apporte encore à dîner le mardi. Elle trouve toujours que ça manque de sel.
P Ceci est normal ?
?veste-elia.2a Ceci est normal ? Tu pourrais le montrer à Élia, un jour.
H@warm Non. Mais ça tient.
?veste-elia.2a@amused Elle dira que ça manque de réglisse. …Oui. J’aimerais bien.`,
      pause: ['Redescendre avant qu’elle n’en dise plus', `
H On redescend. Attention à la troisième marche, Nova l’a « améliorée ».
N Le dôme continue sans vous deux, ce qui est exactement sa fonction.`]
    },

    // ------------------------------------------------------------------ KIRA
    {
      id: 'onze-minutes', hero: 'kira', title: 'Onze minutes sans sirènes', subtitle: 'J-63 · relais d’alarme nord',
      summary: 'Kira sait pourquoi les alarmes n’ont pas sonné la nuit de la Première Brèche. Elle tenait la pince.',
      backdrop: 'assets/cg_kira_rooftop.png', music: 'noir-electronic',
      cast: { client: { name: 'Le client sans visage', age: 40 } },
      open: `
N Kira a choisi le toit, la pluie et un muret d’où l’on voit quatre escaliers. Elle vous les a désignés avant de dire bonsoir.
H Règle du jeu : je raconte une histoire à la troisième personne, et tu fais semblant de ne pas comprendre de qui je parle.
P Il était une fois quelqu’un que je ne connais pas.
H@amused Voilà. Une contrebandière. Très douée. Cheveux magnifiques. On lui propose un travail idiot : couper un relais d’alarme pendant onze minutes. De quoi faire passer trois caisses de café.
client Onze minutes, pas une de plus. Payé d’avance.
H Payé d’avance. À ce moment-là, une contrebandière intelligente se lève et s’en va. Mais elle avait repéré un appartement. Avec des fenêtres.
N L’eau dégouline le long de l’antenne. En bas, une enseigne grésille sur trois lettres.
H@sad À deux heures trente et une, elle coupe. À deux heures trente-quatre, elle entend le premier immeuble tomber. Le café, ça ne fait pas ce bruit.`,
      q1: 'Kira compte les escaliers du regard. L’un d’eux est juste derrière vous.',
      a1: ['« Et elle, elle a fait quoi à deux heures trente-cinq ? »', `
P À deux heures trente-cinq, elle a fait quoi ?
H Elle a remis les fils. Avec les doigts, elle avait lâché la pince. Il fallait sept minutes de réamorçage. Elle est restée sept minutes devant un voyant rouge, à lui crier dessus.
H@sad Personne ne m’a jamais demandé pour les sept minutes. On me demande toujours pour la première.`],
      b1: ['Ne rien demander et changer de place pour libérer l’escalier', `
N Vous vous décalez d’un mètre. L’escalier est dégagé. Kira vous regarde faire, longuement.
H Tu viens de m’ouvrir une sortie au milieu d’un aveu.
P Tu réfléchis mieux avec une sortie.
H@warm Je déteste être lue comme une affiche. …Je reste. Note bien que je reste alors que c’est ouvert.`],
      mid: `
H Bon. La troisième personne me fatigue. C’était moi.
H Aria te dira onze minutes comme on dit la météo. Elle ne sait pas mentir, alors elle sait tout le poids d’un chiffre. Rin, elle, ne dit rien, et c’est pire. Sa grand-mère habitait sous ce relais.
P Tu l’as dit à Rin ?
H@tense Je lui ai offert des mandarines. Des mois de mandarines. Elle croit que j’ai un fournisseur.
N Un éclair blanchit la ville. Pendant une seconde, Kira n’a plus aucune ombre où se mettre.
H Le client, je l’ai cherché. Pas de nom, pas de visage. Quand j’essaie de m’en souvenir, je revois ma propre silhouette, debout en face de moi. Pratique, hein ?`,
      q2: 'Elle roule une mandarine sur le muret, d’une main à l’autre.',
      a2: ['L’encourager à le dire à Rin, sans l’y pousser', `
P Rin mérite de choisir ce qu’elle fait des mandarines.
H@tense Et si elle choisit de me brûler les sourcils ?
P Alors tu auras des sourcils brûlés et plus de secret.
H@sad Pas ce soir. Mais je vais arrêter d’en acheter. On verra bien qui craque la première.`],
      b2: ['Lui dire que ce moment lui appartient', `
P Ce n’est pas moi que ça regarde, ni quand, ni comment.
H Tu refuses de me donner un ordre ? J’avais préparé trois excuses pour désobéir.
H@warm Garde le silence, pas le secret. Il y a une différence : le silence, je peux le reprendre quand je veux.`],
      end: `
N La pluie faiblit. Kira épluche la mandarine d’une seule spirale et vous en tend la moitié.
H Onze minutes. J’ai la mémoire précise pour une voleuse.
?1a Quatre minutes de crime et sept à genoux devant un voyant. Tu es la première personne à faire l’addition complète.
?1b Tu peux revenir devant l’escalier, maintenant. J’ai fini d’en avoir besoin.
P Elle est bonne, cette mandarine.
H@amused Elle est volée. Je suis repentie, pas ruinée.`,
      pause: ['Lui laisser le toit pour elle seule', `
H@amused Tu pars au meilleur moment. J’approuve la technique.
N Quand vous vous retournez, il ne reste sur le muret qu’une mandarine et un escalier de moins à surveiller.`]
    },
    {
      id: 'cellule-fenetre', hero: 'kira', title: 'La cellule avec vue', subtitle: 'J-60 · prison du niveau 2',
      summary: 'Kira s’est rendue. C’est du moins sa version. Aria en a une autre, et un trousseau de clés.',
      backdrop: CG + 'kira-dead-channel.webp', music: 'playful-stealth', cast: { aria: { hero: 'aria' } },
      open: `
H@amused Contrairement à ce que prétend un certain rapport, je ne me suis pas fait attraper. Je me suis rendue avec élégance.
P Le rapport dit que tu dormais dans le coffre d’un camion de patates.
H Avec élégance.
N Prison du niveau 2, trois jours après la Brèche. Quatre murs, une ampoule, une détenue assise dos à la porte. Aria entre avec une chaise et sans garde.
aria Relais d’alarme nord. Une empreinte sur la pince. Vous l’avez oubliée exprès ?
H J’ai répondu que je n’oubliais rien exprès. Et puis j’ai demandé une fenêtre. Je supporte tout, sauf les pièces sans fenêtre. J’ai grandi dans un silo de triage, on en reparlera jamais.
aria Il n’y a pas de fenêtre. On est sous terre.
H@sad J’ai dit : « Alors faites vite. » C’était la première chose honnête que je disais depuis trois jours.`,
      q1: 'Kira imite très bien la mâchoire serrée d’Aria. Elle attend votre pronostic.',
      a1: ['« Elle t’a crié dessus »', `
P Elle t’a crié dessus.
H Pire. Elle m’a lu une liste. Des noms, des âges, une rue après l’autre. Voix plate. Au bout de deux cents, je lui ai demandé d’arrêter.
H@sad Elle a dit : « Il en reste. » Elle est allée jusqu’au bout. Je crois qu’elle ne me la lisait pas à moi.`],
      b1: ['« Elle t’a apporté quelque chose »', `
P Elle est revenue avec quelque chose.
H@amused Comment tu… Oui. Un vieil écran de surveillance. Elle l’a vissé au mur elle-même, de travers. La caméra du toit. En direct.
H@warm Une fenêtre, quoi. Sur un parking. Il y avait un pigeon. Je l’ai appelé Procureur.`],
      mid: `
aria Il me faut des yeux dehors. Et un endroit d’où parler à toutes nos batteries à la fois. Vous connaissez les gaines mieux que mes plans.
H Et là, elle fait le truc le plus stupide de sa carrière. Elle pose les clés de ma cellule sur la chaise, et elle sort. Porte ouverte.
P Un test ?
H Je l’ai cru. J’ai attendu trois heures le piège. Il n’y avait pas de piège. Elle était allée dormir. Elle n’avait pas dormi depuis le viaduc.
aria@firm Si vous partez, je n’aurai pas le temps de vous courir après. Si vous restez, vous ne travaillez pas pour moi. Vous travaillez pour la liste.
N Kira fait tinter une clé contre l’ongle de son pouce. Elle ne l’a jamais rendue.`,
      q2: 'Pourquoi est-elle restée ? Elle vous laisse proposer une réponse.',
      a2: ['« Pour la liste »', `
P Pour la liste.
H@sad J’aimerais bien. Ça ferait de moi quelqu’un de propre.
H En vrai, la liste, c’est venu après. Le premier jour, je suis restée parce que quelqu’un avait dormi à trente mètres de moi sans fermer à clé. Ça m’avait vexée. Et puis ça m’a tenue debout.`],
      b2: ['« Parce que partir était trop facile »', `
P Une porte ouverte, ça ne t’amuse pas.
H@amused Rien de plus humiliant. Aucune serrure à respecter.
H@warm Je suis ressortie, d’ailleurs. J’ai fait le tour du pâté de maisons. J’ai acheté des mandarines. Et je suis rentrée dans ma cellule. Essaie d’expliquer ça au gardien.`],
      end: `
N Deux nuits plus tard, Kira partait en reconnaissance écouter l’ennemi fondre les cloches. Un mois après, elle prêtait à Haven sa seule cachette : le Relais Zéro, sous le Salon Nocturne.
H Je n’ai jamais demandé pardon à Aria. Elle ne me l’a jamais réclamé. On s’en veut très poliment.
?1a Elle relit la liste une fois par an. Cette année, je lui ai pris la moitié des pages. On a fini avant l’aube.
?1b L’écran est toujours dans mon refuge. Procureur a eu des petits. Ne le dis à personne.
P Et la clé ?
H@warm Elle ouvre une cellule vide. J’aime bien savoir où je ne suis plus.`,
      pause: ['Lever les mains : « Je plaide l’interruption »', `
H@amused Accordée. La défense en profite pour s’éclipser.
N Kira remet la clé dans sa manche. La suite du procès est reportée à une date que vous choisirez.`]
    },
    {
      id: 'cartes-de-personne', hero: 'kira', title: 'Cartes postales de personne', subtitle: 'J-1 · gare du sud',
      summary: 'Un faux passeport, un dernier train et six cartes postales signées par des femmes qui n’existent pas.',
      backdrop: CG + 'kira-shadow-game.webp', music: 'quiet-noir',
      cast: { guichet: { name: 'Mme Orsini, guichetière', age: 63 } },
      open: `
N Sur le lit du refuge, Kira étale des cartes postales. Le recto montre des plages. Le verso est signé Ingrid, Maddalena, Docteur Ferreira.
H Mes veuves, mes cousines, ma dentiste. Toutes disparues dans de tragiques changements de papiers.
P Tu t’écris à toi-même ?
H Elles m’écrivent. Nuance. Quand on quitte une identité, on lui doit bien une carte de vacances.
N Une seule est vierge. Un quai de gare, sous la neige. Elle la garde sous son index.
H@sad Celle-là date de la veille de ta vague 1. Je rentrais du port, j’avais vu ce qui nageait. Dernier train vers le sud. J’avais le billet, le passeport et une perruque épouvantable.
guichet Aller simple, ma petite dame ? C’est quel nom ?
H Et moi, qui en avais préparé quatre, j’ai eu un blanc.`,
      q1: 'La carte vierge n’a pas de signature. Kira vous tend un stylo sans rien expliquer.',
      a1: ['Lui rendre le stylo : c’est à elle de signer', `
N Vous reposez le stylo dans sa paume.
H De la frousse… ou de la finesse. Je n’arrive jamais à décider, avec toi.
H@warm Tu as raison. Si c’est toi qui l’écris, je pourrai encore dire que c’est un faux.`],
      b1: ['Écrire l’adresse du refuge, et rien d’autre', `
N Vous écrivez l’adresse exacte. Le relais, l’escalier condamné, la porte sans poignée. Kira lit par-dessus votre épaule.
H@tense C’est la première fois que je vois cette adresse écrite. J’ai envie de manger la carte.
H@warm …Laisse. Quelqu’un pourrait m’y envoyer du courrier. Quelle idée.`],
      mid: `
guichet Je ferme dans dix minutes. Après moi, il n’y a plus de train, et si vous voulez mon avis, plus de gare.
H Je lui ai demandé pourquoi elle ne le prenait pas, elle. Elle m’a dit : « Quelqu’un doit bien vendre le dernier billet. »
P Et toi, tu as pensé à quoi ?
H À un voyant rouge. À une voix plate qui dit : « Il en reste. » Au fait que le pigeon n’aurait plus personne à juger.
N Elle retourne la carte entre deux doigts, tour de magie sans public.
H@sad J’ai déchiré le passeport. Pas par courage. J’en avais assez que la seule personne à qui je manque soit une dentiste imaginaire.`,
      q2: 'Il reste de la place au dos de la carte pour une phrase.',
      a2: ['Suggérer qu’elle s’écrive à elle-même, vraiment', `
P Écris à Kira. Pas à une cousine.
N Elle mâchonne le stylo, puis trace, très vite : « Tu es restée. C’était idiot. Continue. »
H@amused Aucun style. Docteur Ferreira écrivait beaucoup mieux.`],
      b2: ['Suggérer qu’elle écrive à la guichetière', `
P Écris à Mme Orsini.
H@tense Je ne sais même pas si elle…
N Elle écrit quand même : « Le dernier billet n’a pas servi. Remboursez-vous un café. » Trois semaines plus tard, une réponse arrivera, d’une écriture penchée : « Nom toujours pas communiqué. Dossier incomplet. »
?1b Elle écrit quand même : « Le dernier billet n’a pas servi. Remboursez-vous un café. » Trois semaines plus tard, une réponse arrivera à l’adresse que vous avez notée : « Enfin une adresse. Manque le nom. »`],
      end: `
N Kira épingle la carte au mur, côté texte. C’est la seule qu’on puisse lire depuis la porte.
H Voilà. Avant toi, avant la guerre, il y avait une fille devant un guichet, incapable de dire son nom.
P Et maintenant ?
H@warm Kira. Ça s’écrit comme ça se prononce.
?1a@warm Kira. J’ai signé moi-même, tu es témoin.
N Quelque part sous vos pieds, les basses du Salon Nocturne reprennent. Elle baisse la lampe sans l’éteindre.
?onze-minutes.2a Une assiette attend sur l’étagère, avec une seule mandarine et un mot de Rin : « Je sais depuis longtemps. Viens manger. »`,
      pause: ['Lui dire que ces courriers peuvent rester privés', `
H Très juste. On ne lit pas le courrier d’une dentiste.
N Elle rassemble les cartes en paquet et glisse la vierge au milieu, là où elle pourra la retrouver.`]
    },

    // ------------------------------------------------------------------ RIN
    {
      id: 'the-de-sanae', hero: 'rin', title: 'Le dernier thé de Sanae', subtitle: 'J-63 · temple du District Extérieur',
      summary: 'Pour sauver ceux qui se cachent au temple, il faut éteindre le feu sacré. Pour les sauver vraiment, il faut le rallumer ailleurs.',
      backdrop: 'assets/cg_rin_embers.png', music: 'ritual-warmth',
      cast: { sanae: { name: 'Sanae, sa grand-mère', age: 81 } },
      open: `
N Rin pose trois tasses. Elle en remplit deux, puis la troisième, et ne dit pas pour qui.
H Cannelle, écorce d’orange, et le truc électrique que personne ne devine. C’est du poivre de grille. On le ramassait sur les transformateurs. Ma grand-mère était une criminelle.
P La recette qui réveille les morts sans les vexer.
H@warm Tu as retenu ! Bon. Alors tu as droit au reste.
N Temple de Braise, District Extérieur, deux heures quarante-trois. Trois cent quarante personnes sous une charpente en bois, et au milieu un feu que, officiellement, nul n’a éteint depuis deux siècles.
sanae Les molosses voient la chaleur. Souffle-moi ça.
H@tense Le feu SACRÉ, mamie.
sanae@amused Il est sacré, il comprendra.`,
      q1: 'Rin regarde la flamme de la bougie, entre vous deux.',
      a1: ['Lui demander ce que cela fait, d’éteindre un dieu', `
P Ça fait quoi, d’éteindre un dieu ?
H Rien. C’est ça, le blasphème. Pff. Un peu de fumée. Une dame a éternué.
H@sad Je l’avais fait une fois, seule, en cachette, pour voir les étoiles. J’en avais tremblé des mois. Et là, devant tout le monde, c’était comme moucher une bougie d’anniversaire. Après, dans le noir, j’ai compris que tout le monde respirait encore. Alors j’ai recommencé à croire, mais à autre chose.`],
      b1: ['Souffler la bougie, pour voir le noir avec elle', `
N Vous soufflez. Le sanctuaire disparaît. Pendant un instant, il ne reste que l’odeur du thé et sa respiration.
H Oui. C’était exactement ça. Trois cent quarante personnes, et on n’entendait que les tasses. Mamie avait servi le thé avant.
H@warm …Par les saints calcinés, tu aurais pu prévenir. Merci. Laisse encore un peu.`],
      mid: `
N Les griffes ont fait le tour du temple. Deux fois. Puis elles ont trouvé la porte de derrière.
sanae Il leur faut du chaud. On va leur en donner. L’ancienne forge, au bout de la rue. Je rallume, tu les emmènes par le canal.
H@sad J’ai dit : j’y vais. Elle m’a dit : « Toi, tu cours vite et tu cuisines mal. C’est le contraire qu’il faut pour rester. »
P Elle plaisantait ?
H Toujours. C’était sa manière de fermer une discussion. Elle m’a donné une braise dans une boîte à thé. Elle m’a dit de ne pas la secouer.
sanae Et ne les laisse pas dire que je suis partie en héroïne. Je pars faire bouillir de l’eau.
N La troisième tasse fume toujours. Rin tourne l’anse vers la porte.`,
      q2: 'Elle vous demande, très simplement, ce que vous voulez faire de la troisième tasse.',
      a2: ['La boire ensemble, moitié-moitié', `
N Vous la partagez. Elle est trop forte. Rin tousse la première et jure en langue liturgique.
H@amused Elle adorerait. Une offrande, ça se mange, sinon c’est du gaspillage. Elle volait les gâteaux des morts, tu sais. « Ils m’ont dit que je pouvais. »`],
      b2: ['La laisser pleine jusqu’à ce qu’elle refroidisse', `
N Vous ne touchez à rien. La vapeur s’amincit, hésite, s’arrête.
H@sad Voilà. C’est ce temps-là. Le temps que ça met à refroidir. On me disait « sois forte », et moi je voulais juste qu’on attende avec moi que ça refroidisse.`],
      end: `
N Dans une niche, derrière elle, brûle une petite flamme sans décor. À côté, une boîte à thé cabossée.
H Trois cent quarante sont arrivés au canal. Je les ai recomptés trois fois. La forge a brillé jusqu’à l’aube, on la voyait de partout.
P Elle a fait bouillir beaucoup d’eau.
H@warm Oh oui. Pour tout un quartier de démons.
?1a@warm Oh oui. Et si on me redemande ce que ça fait, d’éteindre un dieu : c’était Sanae, le dieu. Et elle ne s’est pas éteinte.
?1b@warm Oh oui. La prochaine fois que tu souffleras une bougie chez moi, je saurai que tu demandes de ses nouvelles.`,
      pause: ['Reposer votre tasse et demander une pause', `
H@warm Bien sûr. Mamie disait qu’un thé trop long devient de la soupe.
N Elle couvre la troisième tasse d’une soucoupe. Elle ne sera pas vidée ce soir.`]
    },
    {
      id: 'trois-cent-quarante-bols', hero: 'rin', title: 'Trois cent quarante bols', subtitle: 'J-58 · réfectoire du niveau 3',
      summary: 'Une prêtresse sans temple, une cantine sans sel et la pire soupe de l’histoire d’Haven.',
      backdrop: CG + 'rin-two-ember-cups.webp', music: 'warm-synth',
      cast: { bao: { name: 'Bao, cantinier', age: 58 }, veuve: { name: 'Mme Halloran', age: 70 } },
      open: `
H Interdiction de rire avant la fin.
P Je n’ai rien dit.
H Tu as regardé ma louche.
N Réfectoire du niveau 3. Les réfugiés du District Extérieur attendent en file. Rin, robe brûlée et manches nouées, remue une marmite de cent litres.
bao Prêtresse. C’est de quelle couleur, normalement, un navet ?
H@tense Je n’avais jamais cuisiné pour plus de deux. J’avais multiplié la recette par cent soixante-dix. Y compris le poivre de grille.
bao Ma langue fait de la lumière.
H@amused Trois cent quarante bols. La première rangée a pleuré. J’ai cru que c’était l’émotion.`,
      q1: 'Elle vous sert un bol. C’est la même recette. Elle vous observe.',
      a1: ['Le manger jusqu’au fond', `
N La première cuillerée est une agression. La troisième, étrangement, est une conversation. Vous reposez un bol vide.
H@tense Tu… rien ne t’obligeait à aller au bout.
P Rien, non. J’en avais envie.
H@warm C’est ce qu’a dit la vieille dame du premier rang. Mot pour mot. Attends, j’y viens.`],
      b1: ['Lui dire franchement que c’est immangeable', `
P Rin. C’est immangeable.
H@amused MERCI. Des mois que des gens me disent « original » ! Une seule autre personne a eu ce courage, et elle avait soixante-dix ans et plus rien à perdre.
H La franchise, c’est de l’affection qui ne s’est pas coiffée.`],
      mid: `
veuve C’est infect, ma fille. Mon Declan faisait la même. Vous en avez encore ?
H Elle s’appelait Halloran. Elle n’avait pas prononcé un mot depuis le canal. Pas un. Et la voilà qui se dispute avec Bao sur les navets.
N Le bruit gagne la salle. Quelqu’un réclame du sel. Quelqu’un d’autre raconte sa propre catastrophe culinaire. On entend, pour la première fois, des gens qui se coupent la parole.
H@sad Le matin même, un ancien du temple m’avait demandé quand je rallumerais le feu. J’avais répondu : jamais. Je ne voulais plus être celle qui tient la lumière. C’est elle qui était morte, celle qui savait la tenir.
bao@amused En attendant, prêtresse, la marmite déborde.
H Et je me suis retrouvée à genoux devant un brûleur, à souffler sur la braise de la boîte à thé, celle que j’avais promenée de porte en porte dans cette même marmite, parce que Bao n’avait plus d’allumettes.`,
      q2: 'Rin gratte le fond de la marmite. Que voyez-vous dans cette histoire ?',
      a2: ['« Tu avais rallumé le feu sans t’en apercevoir »', `
P Tu avais rallumé le feu sacré. Sous une soupe.
H Le grand conseil du temple en a fait une syncope. J’ai proposé que ce soit désormais le rite officiel.
H@warm Tu sais ce qu’il a de sacré, ce feu ? Il était là quand les gens ont eu faim. C’est tout. C’est énorme.`],
      b2: ['« Tu avais le droit de dire jamais »', `
P Tu avais le droit, pour le « jamais ».
H@sad On ne me l’a pas souvent dit. Les gens veulent bien que la prêtresse doute, à condition qu’elle ait fini avant l’office.
H@warm Je le garde, ce jamais. Il est dans un tiroir, tout propre. Je me lève chaque matin en sachant que je peux le mettre. Et je mets mon tablier.`],
      end: `
N Rin note quelque chose sur un carnet taché : une date, votre nom, et la mention « a survécu ».
H Mme Halloran tient maintenant la cantine. Elle a banni le poivre de grille par décret.
?1a Tu es au même rang qu’elle dans mon carnet : « bol vide ». Vous êtes deux. Bao a triché, il l’a donné au chat.
?1b Dans mon carnet, il y a une colonne pour les menteurs polis. Tu n’y figures pas. C’est un honneur, il n’y a que deux exemptés.
P Et la vraie recette ? Celle de Sanae ?
?the-de-sanae.2a Et la tasse de l’autre soir, c’était quel dosage ?
H@amused Une pincée. Une. PINCÉE. Je l’ai retrouvée écrite en gros sur le couvercle de la boîte.`,
      pause: ['Repousser le bol et proposer de reprendre plus tard', `
H@amused La fuite devant la soupe est un droit fondamental à Haven.
N Elle met un couvercle sur la marmite, avec un poids dessus, par prudence.`]
    },
    {
      id: 'braise-pretee', hero: 'rin', title: 'La braise prêtée', subtitle: 'J-12 · chambre du générateur',
      summary: 'Le dôme a besoin d’une flamme qui ne s’éteint pas. Le temple en possède une, et un règlement.',
      backdrop: CG + 'rin-spoken-limits.webp', music: 'ritual-flame',
      cast: { nova: NOVA, anselme: { name: 'Doyen Anselme', age: 74 } },
      open: `
N La chaleur du générateur monte à travers le plancher du sanctuaire. Rin tape du talon trois fois ; quelque chose, en dessous, répond.
H Tu vois ? Il me dit bonsoir. Officiellement, c’est de la dilatation.
P C’est ta flamme, là-dessous.
H Celle de la boîte à thé, oui. Et j’ai failli déclencher un schisme pour l’y mettre.
N Douze jours avant le siège. Nova arrive au sanctuaire avec un bidon, un casque de travers et aucune notion du protocole.
nova Bonjour, il me faudrait votre dieu, environ deux litres.
anselme@tense La Flamme n’est pas un combustible, mademoiselle !
nova Non, justement ! Les combustibles, ils s’éteignent !
H@amused J’ai dû sortir. Je riais dans le couloir, une manche dans la bouche.`,
      q1: 'Un dieu dans un moteur : elle guette votre réaction.',
      a1: ['« Le doyen avait un argument »', `
P Il avait peut-être un argument, ton doyen.
H Il en avait un vrai. Il disait : ce qu’on branche à une arme devient une arme. Je n’ai jamais trouvé de réponse.
H@firm Alors j’ai posé une condition. Ma flamme alimente un bouclier, jamais un canon. Nova a signé. Elle a aussi dessiné un petit cochon à côté, mais elle a signé.`],
      b1: ['« Sanae aurait déjà rempli le bidon »', `
P Sanae aurait rempli le bidon.
H@warm Et facturé la livraison !
H@sad C’est ce que j’ai dit au doyen. Il a baissé la tête. Il l’avait demandée en mariage, en l’an de grâce de je ne sais plus quoi. Elle avait dit : « Repassez. » Il a dit : « Prenez la flamme, mon enfant. Elle, elle repasse. »`],
      mid: `
N Elles sont descendues toutes les deux à la chambre du générateur. Rin tenait la boîte. Nova tenait la lampe et, sans s’en rendre compte, la manche de Rin.
nova@tense Si ça explose, je tiens à préciser que c’était une très bonne idée.
H J’ai demandé à la flamme. À voix haute, comme une cinglée. « Tu veux bien ? » On m’avait appris à la servir. Personne ne m’avait appris à lui poser une question.
P Et elle a répondu ?
H Elle est passée au bleu. Nova dit que c’est l’oxygène. Moi, je dis que Nova a pleuré dans son casque, et qu’il y avait donc deux témoins.
N Le dôme a tenu quarante secondes. Dans le noir qui a suivi, la flamme éclairait encore, toute seule, au fond de la cuve.`,
      q2: 'Rin vous montre la boîte à thé. Elle est vide, désormais.',
      a2: ['Lui demander si elle ne regrette pas de l’avoir donnée', `
P Tu ne regrettes pas ? C’était tout ce qui te restait d’elle.
H@sad Je l’ai cru. Une nuit entière. J’ai gratté le fond de la boîte pour voir s’il restait une poussière chaude.
H@warm Et puis on m’a apporté le petit-déjeuner, et j’ai entendu ronfler le dôme. Elle ronflait pareil. Je ne l’ai pas donnée. Je l’ai mise à l’endroit où tout le monde dort.`],
      b2: ['Lui offrir quelque chose à mettre dedans', `
N Vous fouillez vos poches. Un bouton d’uniforme, un ticket de cantine, une vis. Vous déposez la vis.
H@amused Une vis. Dans la relique.
P Ça vient de l’étage du dôme. Je crois que Nova la cherche.
H@warm …Je vais la garder et ne rien lui dire. Voilà, elle n’est plus vide. Tu es impossible.`],
      end: `
N Elle frappe encore du talon. Le plancher répond, un ton plus bas.
H Quand le dôme prend un coup, je le sens là, sous les côtes. On me demande si ça fait mal. Ça fait compagnie.
?1a La clause tient toujours, d’ailleurs. Bouclier, pas canon. Le petit cochon fait foi.
?1b Le doyen descend parfois lui parler. Il lui dit : « Je repasserai. » Je fais semblant de ne pas entendre.
P Bonsoir, Sanae.
N Trois coups, sous vos pieds. C’est certainement de la dilatation.`,
      pause: ['Remonter à l’air frais', `
H Oui, montons. Ici on finit toujours par transpirer ou par confesser quelque chose.
N En partant, elle pose deux doigts sur le plancher, comme on ferme une porte sans la claquer.`]
    },

    // ------------------------------------------------------------------ SÉLÈNE
    {
      id: 'soixante-et-un', hero: 'selene', title: 'Soixante et un pour cent', subtitle: 'J-93 · bureau des prévisions',
      summary: 'Sélène avait prévu la Première Brèche. Elle l’avait même imprimée en trois exemplaires.',
      backdrop: 'assets/cg_selene_observatory.png', music: 'ambient-lunar',
      cast: { vautrin: { name: 'Directeur Vautrin', age: 55 } },
      open: `
N Sélène dépose devant vous un document de quarante pages. Une tasse de café a laissé un cercle sur la couverture.
H Le cercle n’est pas de moi. C’est la seule preuve que quelqu’un l’a eu entre les mains.
P « Probabilité de rupture sous le District Extérieur dans les trente jours : soixante et un pour cent. »
H Soixante et un virgule quatre. J’avais arrondi pour ne pas paraître prétentieuse.
N Bureau des prévisions, trois mois avant le siège. Un homme fatigué repose le rapport sans dépasser le résumé.
vautrin Mademoiselle, à quatre-vingt-dix, j’évacue. À vingt, je classe. À soixante et un, je fais quoi ? Je déplace soixante mille personnes aux deux tiers ?
H@sad Il ne se moquait pas. C’est ce que j’ai mis le plus longtemps à lui pardonner : c’était une vraie question.`,
      q1: 'Elle aligne le document au bord de la table, au millimètre.',
      a1: ['Lui demander ce qu’elle a répondu au directeur', `
P Qu’est-ce que tu lui as répondu ?
H « Je l’ignore, monsieur. Je calcule, je ne décide pas. » Une phrase propre. Grammaticalement irréprochable.
H@sad Je me la suis répétée mille neuf cent fois depuis. J’ai compté. Je compte quand j’ai honte.`],
      b1: ['Lui demander ce qu’elle aurait voulu répondre', `
P Et si tu y retournais, tu lui dirais quoi ?
H@tense « Venez avec moi. » C’est tout. Je l’aurais emmené rue des Fondeurs, un jour de marché. Il y a là-bas une dame qui vend des oignons et qui insulte ses clients en vers.
H Personne n’évacue un pourcentage. On évacue une marchande d’oignons. Je n’avais pas mis d’oignons dans mon rapport.`],
      mid: `
N Elle tourne la dernière page. Une annexe, ajoutée à la main, trois jours avant la catastrophe.
H Une transmission sur une fréquence morte. Quatre mots, aucun code, aucun indicatif : « Videz la rive nord. »
P Quelqu’un d’autre savait.
H Quelqu’un du dehors. L’accent du signal était abyssal. J’ai mis à jour : soixante et onze pour cent. J’ai couru. J’ai perdu une chaussure dans l’escalier, ce détail est vérifiable.
vautrin@sad Soixante et onze… Laissez-moi appeler. Laissez-moi jusqu’à demain matin.
H@sad C’était un homme prudent. La Brèche s’est ouverte à deux heures trente et une. Il est retourné chercher sa mère, rue des Fondeurs. Je n’ai donc personne à détester. C’est très inconfortable.`,
      q2: 'Le cercle de café, sur la couverture, n’a jamais séché droit.',
      a2: ['« Tu n’étais pas chargée de décider »', `
P Tu avais raison sur un point : ce n’était pas à toi de décider.
H Énoncé exact. Consolation : douze pour cent environ.
H@warm …Dix-neuf. Je révise. Le fait que ce soit toi qui le dises a une valeur que mon modèle n’avait pas.`],
      b2: ['« Alors, maintenant, mets les oignons »', `
P Alors mets les oignons. Dans chaque rapport.
N Elle vous considère, puis ouvre le relevé de la nuit et écrit en marge, d’une écriture minuscule : « Secteur 4. M. Pell y nourrit onze chats. »
H@warm Coût : une ligne. Je ne comprends pas comment aucun protocole n’y avait pensé.`],
      end: `
N Dehors, la ville que vous défendez est un semis de points jaunes. Sélène les regarde un par un.
H J’ai gardé une habitude de ce mois-là. Quand je donne un chiffre, je cours aussi.
?1a J’ai changé de phrase, depuis. « Je calcule, et je viens avec vous. » Elle est moins propre. Je la préfère.
?1b La marchande d’oignons s’appelait Rosalba. Elle est au niveau 3. Elle m’insulte en alexandrins et je lui achète des oignons dont je ne fais rien.
P Quelle probabilité qu’on dorme cette nuit ?
H@amused Soixante et un pour cent. Arrondis comme tu voudras.`,
      pause: ['Refermer le rapport avec elle', `
H Fermeture acceptée. Le document restera exact demain, c’est son principal défaut.
N Elle pose dessus une tasse vide, parfaitement dans le cercle.`]
    },
    {
      id: 'voix-sous-la-mer', hero: 'selene', title: 'La voix sous la mer', subtitle: 'J-24 · station d’écoute côtière',
      summary: 'Quelque chose chante au large, très bas. Sélène est la seule à trouver cela beau, et cela l’inquiète.',
      backdrop: ENV + 'infernal-city-coastline.webp', music: 'dreamlike-lunar', cast: { nova: NOVA },
      open: `
N La station d’écoute n’est qu’une cabane au bord de la falaise. Sélène vous pose un casque sur les oreilles, puis règle le volume au plus bas.
H Ne monte pas le son. Pas par danger. Par politesse.
N Un grondement. Puis, sous le grondement, une ligne. Trois notes qui descendent et n’arrivent jamais.
P C’est magnifique.
H@sad Oui. C’est le problème. C’est le Léviathan.
N Vingt-quatre jours avant le siège, dans cette même cabane. Nova grelotte sous une couverture et partage ses biscuits avec le magnétophone.
nova Une baleine ? Dis-moi que c’est une baleine.
H Une baleine de deux cents mètres, avec une température interne de mille degrés. J’ai répondu « non », par souci de concision.`,
      q1: 'Le ruban tourne. Elle hésite entre deux bobines.',
      a1: ['Écouter la bobine étiquetée « tactique »', `
P La tactique.
H Sage. Voici son rythme respiratoire : dix-neuf secondes. Il inspire avant de cracher. Nova a réglé la réserve du dôme là-dessus. Tu as survécu à ta quinzième vague, si tu y parviens, grâce à une respiration.
H Je l’avais apprise par cœur. Je respirais avec, la nuit. Cela ne figure dans aucun rapport.`],
      b1: ['Écouter la bobine sans étiquette', `
P Celle qui n’a pas d’étiquette.
N Le même chant, mais à la fin, très loin, une deuxième voix : humaine, un peu fausse, qui essaie les trois notes.
H@tense C’est moi. J’ai… répondu. Une fois. À une menace de classe souveraine. Avec une justesse approximative.
H@warm Tu es la première personne à qui je fais entendre cela. Nova dormait. Enfin, je l’espère.`],
      mid: `
nova@sad Tu crois qu’il est tout seul ?
H Je lui ai dit que la question n’était pas pertinente. J’ai menti. C’était la seule que je me posais.
H J’ai comparé avec toutes les archives marines. Ces trois notes, c’est un appel. L’espèce attendait une réponse, dans un océan qui n’en contenait plus.
P Et les Trônes l’ont lancé sur nous.
H@firm Ils ont trouvé une créature qui appelait dans le vide et lui ont donné une cible. Cela m’a mise en colère. Je note la date : je suis rarement en colère.
N Le vent secoue la cabane. Sur l’étagère, un paquet de biscuits vide, daté au feutre, a été conservé comme une pièce à conviction.`,
      q2: 'Elle a la main sur l’interrupteur du haut-parleur extérieur, celui qui porte jusqu’au large.',
      a2: ['Lui proposer de chanter encore, à deux', `
N Vous essayez. Vous êtes trop haut, elle trop bas ; cela fait, par accident, un accord. Il part sur l’eau noire.
H@amused Je tiens à signaler que c’était mauvais.
H@warm Et que je n’ai aucune explication au silence qui a suivi. Le bruit de fond a baissé de deux décibels. Partout.`],
      b2: ['Lui proposer d’écouter, simplement, sans répondre', `
N Vous laissez l’interrupteur. Le casque passe de l’un à l’autre, une oreille chacun, tempe contre tempe.
H Nous n’aidons personne. Nous n’obtenons aucune donnée. L’opération est parfaitement inutile.
H@warm Ne bouge pas, s’il te plaît. J’aimerais qu’elle soit inutile encore quelques minutes.`],
      end: `
N Au retour, le sentier est étroit. Sélène marche devant et décrit chaque pierre dangereuse avant que vous l’atteigniez.
H On m’a demandé si j’avais de la peine pour un ennemi. Le formulaire proposait oui ou non.
?1a J’ai écrit : « Dix-neuf secondes. » Personne n’a compris. Toi, tu respires avec moi depuis tout à l’heure, je l’entends.
?1b J’ai écrit : « Voir bobine sans étiquette. » Maintenant il existe quelqu’un qui sait où la trouver.
P Et tu as coché ?
H@warm J’ai ajouté une case.`,
      pause: ['Retirer le casque', `
H Bien sûr. Il chante depuis des siècles, il ne prendra pas ton départ pour une impolitesse.
N Elle coupe le ruban. Dans le silence, la mer a l’air de chercher ses mots.`]
    },
    {
      id: 'erreur-de-calcul', hero: 'selene', title: 'Quatorze vagues', subtitle: 'J-7 · observatoire',
      summary: 'Le modèle de Sélène prédit la chute d’Haven. Elle doit choisir à qui le dire, et comment.',
      backdrop: CG + 'selene-artificial-moon.webp', music: 'quiet-lunar', cast: { aria: { hero: 'aria' }, nova: NOVA },
      open: `
N Une feuille est encadrée au mur de l’observatoire, entre deux cartes du ciel. Un seul nombre y figure : 14.
P La pointure de quelqu’un ?
H@amused Le nombre de vagues auxquelles Haven devait survivre. D’après moi. Mon meilleur modèle.
P On en a tenu…
H@warm Oui. D’où le cadre. C’est la plus belle erreur de ma carrière.
N Une semaine avant le siège, vingt-trois heures. La même feuille sort de l’imprimante. Sélène la lit debout. Elle relance le calcul. Elle obtient quatorze.
nova T’as une tête de courant coupé. C’est grave comment ?
H@tense J’ai répondu : « Je vérifie une constante. » Et je me suis enfermée dans les toilettes avec les résultats.`,
      q1: 'Qu’aurait-elle dû faire de ce nombre ? Elle vous laisse chercher.',
      a1: ['« Le dire à tout le monde »', `
P Le dire. À tout le monde.
H J’y ai pensé. J’ai modélisé l’annonce. La ville tombait en neuf vagues au lieu de quatorze. La peur est une variable lourde.
H@sad Mais je n’aimais pas la femme qui calculait cela dans des toilettes pour épargner la vérité aux autres. Je l’ai donc dit à une seule personne. La plus mal élevée face aux mauvaises nouvelles.`],
      b1: ['« Le garder pour toi »', `
P Tu aurais pu le garder.
H Soixante-douze heures. Je l’ai porté soixante-douze heures. Je disais bonjour aux gens et je pensais : quatorze. Le boulanger m’a offert un croissant. Quatorze.
H@sad Ce n’était pas de la prudence. C’était de l’orgueil. Je croyais être la seule assez solide pour savoir. À la troisième nuit, je n’arrivais plus à boutonner ma veste.`],
      mid: `
N Elle est montée sur la flèche. Aria réglait le dôme. Sélène a tendu la feuille à bout de bras.
aria Quatorze. Pas treize ?
H Quatorze.
aria@firm Bien. Ça nous laisse le temps d’en fabriquer une quinzième.
H@amused Je lui ai expliqué que ce n’était pas ainsi que fonctionnait un modèle prédictif. Elle m’a demandé ce que mon modèle savait de Nova, de Rin, d’une voleuse qui déteste les murs. J’ai dit : leurs états de service.
aria Donc il ne les connaît pas.
N Sélène redresse le cadre, qui n’était pas de travers.
H@warm Trente et un ans de certitudes démontés par une femme qui mangeait des pâtes froides.`,
      q2: 'Sous le cadre, un tiroir. Il contient la dernière prévision, pliée. Personne ne l’a lue.',
      a2: ['Lui proposer de la lire ensemble', `
N Elle déplie. Vous vous penchez. La ligne « issue probable » est vide.
H Je l’ai laissée ainsi. Le modèle réclamait un paramètre : « volonté des personnes concernées ». J’ai tapé « demander aux personnes concernées ». Il a planté.
H@amused Je suis très fière de ce plantage.`],
      b2: ['Lui proposer de la laisser pliée', `
P Laisse-la pliée.
H@tense Je connais son contenu. Tu m’obliges à le porter seule ?
P Non. Je te propose de le poser. Il est dans un tiroir.
H@warm …C’est la fonction d’un tiroir. Je n’y avais jamais songé. Je les utilisais pour ranger.`],
      end: `
N L’aube rosit la lune artificielle, qui n’a pas été programmée pour cela.
H Le lendemain de la vague 15, j’ai encadré le quatorze. Nova voulait l’accrocher dans les toilettes. Pour l’histoire.
?1a Et chaque nouvelle recrue a droit au récit complet. Tu avais raison sur un point : tout le monde peut l’entendre, quand quelqu’un reste dans la pièce.
?1b Et si jamais je dis « je vérifie une constante », tu as l’ordre de frapper à la porte. Soixante-douze heures, plus jamais.
P Tu refais des prévisions, maintenant ?
H Chaque matin. Et chaque matin, je note en bas : « sauf si quelqu’un s’en mêle ».
?soixante-et-un.2b Chaque matin. Avec des oignons. Et en bas : « sauf si quelqu’un s’en mêle ».`,
      pause: ['Laisser le nombre à son cadre', `
H Interruption notée. Je n’en déduis rien. J’ai appris.
N Elle éteint la lune d’un geste. Le 14 reste visible un instant de plus que le reste.`]
    },

    // ------------------------------------------------------------------ VESPERA
    {
      id: 'ysmer', hero: 'vespera', title: 'Ysmer sous l’horizon', subtitle: 'J-80 · empire abyssal',
      summary: 'Avant de marcher sur Haven, Vespera avait une ville suspendue, un peuple et un pistolet sur la tempe.',
      backdrop: CG + 'vespera-table-without-throne.webp', music: 'abyssal-diplomacy',
      cast: { ondrec: { name: 'Ondrec, son chancelier', age: 88 }, nhalzara: { throne: 'nhalzara' } },
      open: `
N Vespera a fait apporter une maquette. Des tours fines pendent la tête en bas, comme des stalactites habitées.
H Ysmer. Neuf cent mille âmes. On y naît avec le vertige, et on le perd vers six ans. Je l’ai gardé. Je le cache.
P Tu gouvernes une ville suspendue, et tu as le vertige.
H Une souveraine qui n’a peur de rien est une imbécile dangereuse. Note cela quelque part.
N Quatre-vingts jours avant le siège. Sous la plus basse des tours, un disque noir s’est ouvert. Il ne monte pas. Il attend.
ondrec@tense Majesté, l’Impératrice du Vide demande si nous avons réfléchi.
nhalzara Votre ville est déjà tombée. Je ne fais que retenir le moment.
H@firm Voilà comment on m’a invitée à rejoindre les Dix Trônes. Il y avait un vin d’honneur.`,
      q1: 'Elle fait tourner la maquette d’un doigt. Une tour se détache ; elle la remet en place.',
      a1: ['« Tu aurais pu te battre »', `
P Tu aurais pu te battre.
H Naturellement. J’aurais gagné neuf chansons et perdu neuf cent mille personnes. Les chansons auraient été superbes.
H@sad J’ai fait la guerre pour sortir d’une geôle, jadis. Je l’aurais refaite avec joie. Mais je n’étais plus seule dans la cellule. C’est cela, régner. Le reste est de la couture.`],
      b1: ['« Qui as-tu consulté ? »', `
P Tu as demandé son avis à qui ?
H À mon conseil, qui a tremblé. À mes généraux, qui ont bombé le torse. Et à la femme qui nettoie les vitres de la tour basse. C’est elle qui voyait le trou.
H Elle m’a dit : « Majesté, moi, tant que ça ne monte pas, je continue les carreaux. » J’ai pris ma décision sur cette phrase. L’Histoire l’attribuera à mes ancêtres.`],
      mid: `
nhalzara Marchez avec nous, et l’horizon reste en bas. Refusez, et je cesse simplement de le tenir.
H Elle disait cela sans menace. Comme on donne l’heure. J’ai haï beaucoup de gens, avec soin. Elle, je n’y arrivais pas : il n’y avait pas de prise.
ondrec Que dois-je répondre ?
H@firm « Que l’Impératrice Vespera est honorée. » J’ai ensuite brisé une chaise. En privé. Une très bonne chaise.
N Elle rit, un seul souffle par le nez, et le regrette aussitôt.
P Pourtant ta lettre aux Trônes dit que tu ne sers personne.
H@sad Elle est splendide, cette lettre. Relis-la : j’y marche quand même sur ta ville. J’ai cédé. Prononce-le, personne n’ose. J’ai plié le genou une seconde fois dans ma vie, et il faisait le même bruit que la première.`,
      q2: 'La première fois, elle était prisonnière. Elle ne l’a mentionné qu’en passant.',
      a2: ['Lui demander ce que faisait le premier genou', `
P Et la première fois ?
H J’avais trente ans. Une mine. On me demandait de remercier le contremaître pour l’eau. J’ai remercié. Et j’ai retenu où il rangeait les clés.
H@firm Un genou à terre est un excellent endroit pour regarder les serrures. Je l’ai dit à Ondrec, en sortant : « Bien. Maintenant, trouvons les clés. »`],
      b2: ['Ne pas creuser et regarder la maquette', `
N Vous vous taisez et vous redressez une tour minuscule qui penchait.
H Tu as vu que je laissais une porte entrouverte, et tu ne l’as pas poussée.
H@warm Peu de gens savent faire cela. La plupart entrent en s’excusant. Remets donc aussi le petit pont. Il est de travers depuis un siècle, et je n’osais pas l’avouer à l’artisan.`],
      end: `
N La maquette tourne encore un peu, portée par son élan, puis s’immobilise au-dessus de la table.
H Tu voulais savoir pourquoi j’ai combattu ta ville. Ce n’est pas une excuse. Une excuse demande quelque chose en retour.
?1a Tu m’as dit que j’aurais pu me battre. Tu avais raison, et je le referais. Les deux tiennent ensemble. C’est très lourd, tiens-en un bout.
?1b La laveuse de vitres s’appelle Isaure. Elle m’écrit au nouvel an. Elle signe : « Toujours propre. »
P Et le disque noir ?
H@firm Il est toujours en dessous. Mais plus personne ne le tient au-dessus de ma tête.`,
      pause: ['Reposer la tour et demander un répit', `
H L’audience est suspendue. Contrairement à la ville, elle ne craint rien.
N Elle recouvre la maquette d’une étoffe, avec le geste qu’on a pour une cage à oiseaux.`]
    },
    {
      id: 'sans-sceau', hero: 'vespera', title: 'Un message sans sceau', subtitle: 'J-66 · trois nuits avant la Brèche',
      summary: 'Quatre mots envoyés à l’ennemi. Une trahison mal chiffrée, un chancelier trop fidèle.',
      backdrop: 'assets/cg_vespera_truce.png', music: 'quiet-abyssal',
      cast: { ondrec: { name: 'Ondrec, son chancelier', age: 88 } },
      open: `
H Je vais te confier la chose la plus sotte que j’aie faite en cent quarante-six ans. Assieds-toi. Non, plus loin : je gesticule.
N Trois nuits avant la Première Brèche. Cabine de transmission du palais. Une impératrice en robe de nuit cherche le bouton « émettre ».
P Tu ne savais pas te servir de la radio.
H@tense On a des gens pour cela ! Or je ne pouvais réveiller personne, puisque je commettais une haute trahison !
H J’avais rédigé onze pages. Le plan des Trônes, les effectifs, l’heure. Un chef-d’œuvre. L’appareil acceptait vingt-cinq signes.
N Elle les compte sur ses doigts, comme cette nuit-là.
H@sad « Videz la rive nord. » Dix-neuf, avec le point. J’ai gardé le point. On a sa dignité.`,
      q1: 'Elle ne sait pas si vous allez rire. Elle a l’air prête aux deux.',
      a1: ['Rire', `
N Vous riez. Elle lève un sourcil souverain, tient deux secondes, et cède à son tour.
H@amused En pantoufles ! La Terreur des Profondeurs, en pantoufles, à taper d’un seul doigt !
H@sad …Il fallait bien que quelqu’un en rie un jour. Cela faisait des mois que c’était seulement affreux.`],
      b1: ['Lui dire que ces quatre mots sont arrivés', `
P Ils sont arrivés. Sélène les a reçus. Elle a couru.
N Vespera ne bouge plus. Un orbe s’allume malgré elle au-dessus de son épaule, puis s’éteint.
H@sad On ne m’avait rien dit. Je croyais avoir parlé dans un puits.
H Elle a couru… Combien ?
P Elle a perdu une chaussure.
H@warm Je lui en ferai porter une paire.`],
      mid: `
ondrec@tense Majesté. Il est quatre heures. Vous êtes dans la cabine radio. Avec une plume.
H Ondrec me sert depuis soixante ans. Il a vu le cadran, la fréquence, mon visage. Il a tout compris. Et par serment, il devait me dénoncer au pacte.
ondrec Je vois que Sa Majesté marche dans son sommeil.
H Je lui ai dit : « Je ne dors pas. » Il a insisté. « Sa Majesté dort profondément. Je la raccompagne. »
P Il t’a couverte.
H@sad Puis il a brûlé le journal des transmissions, a pris la place de l’opérateur, et a signé une fausse faute de service. On l’a mis aux arrêts. À quatre-vingts ans passés. Il m’a demandé des mots croisés.`,
      q2: 'Quatre mots n’ont pas suffi à sauver le District. Elle le sait. Elle regarde vos mains.',
      a2: ['« Ce n’était pas assez »', `
P Ce n’était pas assez.
H@firm Non. Merci. On me flatte tant que j’avais fini par craindre d’être la seule à le savoir.
H Je n’ai pas envoyé ces mots pour être pardonnée. Je les ai envoyés parce qu’à trois heures du matin, j’étais incapable de rester quelqu’un qui ne les aurait pas envoyés.`],
      b2: ['« C’était plus que n’importe qui d’autre »', `
P Personne d’autre n’a rien envoyé.
H L’indulgence me va mal, Commandant. Elle me serre aux épaules.
H@sad Mais je la prends. J’ai connu des hivers où l’on se couvrait avec ce qu’on trouvait.`],
      end: `
N Elle vous montre un cadre minuscule : une grille de mots croisés, remplie à l’encre, tachée de thé.
H Ondrec est libre. Il préside mon ambassade ici et triche au whist. Le sept horizontal, regarde.
P « Preuve de courage, en quatre lettres. » Il a mis… « Mots » ?
H@amused La réponse attendue était « cran ». Il n’en démord pas.
?1a@amused La réponse attendue était « cran ». Il refuse de corriger. Et si tu répètes l’épisode des pantoufles, je déclare la guerre.
?1b@warm La réponse attendue était « cran ». Je lui dirai qu’on les a reçus. Il en renversera sa tasse.`,
      pause: ['Lui rendre son secret, intact', `
H Bien. J’ai survécu des mois sans auditoire, je tiendrai jusqu’à demain.
N Elle remet le cadre face au mur. Au dos, quelqu’un a noté : « Sa Majesté dort. »`]
    },
    {
      id: 'encre-et-laisse', hero: 'vespera', title: 'L’encre et la laisse', subtitle: 'J-38 · salle des signatures',
      summary: 'Dix chaises, un pacte et une notaire vampire. Vespera signe tout, sauf la dernière ligne.',
      backdrop: CG + 'vespera-amendable-pact.webp', music: 'regal-abyss', cast: { carmilla: { hero: 'carmilla' }, astarra: { throne: 'astarra' } },
      open: `
N Vespera trace une ligne d’encre au bas d’une feuille blanche, puis la contemple avec dégoût.
H Ma signature. Quarante ans pour la dessiner. Et le jour où elle a compté, j’aurais voulu m’appeler autrement.
N Salle des signatures, trente-huit jours avant le siège. Dix sièges pour les Trônes, une chaise pour l’invitée. Vespera est restée debout. Carmilla tient la plume, droite comme un cierge et presque aussi gaie.
astarra@firm Vespera ouvrira la cinquième vague. Carmilla la dixième. Nous vous faisons l’honneur de mourir les premières.
H J’ai remercié Astarra pour sa franchise. Elle a cru à un compliment.
carmilla Article neuf. Je dois vous en faire lecture, il est assez long, il ne concerne personne, je vous prie d’excuser mon style.
H Elle a lu très vite. Et moi, qui n’écoute jamais les notaires, j’ai écouté.
N « Toute signataire à qui l’on proposera la paix sans la contraindre pourra l’accepter, et sera quitte. »`,
      q1: 'Elle se tait pour vous laisser peser la phrase.',
      a1: ['« Carmilla avait ouvert une porte »', `
P Une porte de sortie. En pleine salle des Trônes.
H Cachée dans l’article le plus ennuyeux jamais rédigé. Astarra bâillait. Noctis, qui ne dort jamais, a fermé les yeux !
H@warm Carmilla n’a pas relevé la tête. Elle a simplement tourné la page un peu plus lentement que les autres. C’est la plus grande déclaration d’amitié que j’aie reçue.`],
      b1: ['« Il fallait quelqu’un pour proposer cette paix »', `
P Encore fallait-il que quelqu’un te la propose.
H Exactement. La clause ne valait rien sans une personne assez folle pour tendre la main à une armée. J’ai regardé la carte. Votre petite ville. Votre petit commandement.
H@amused J’ai pensé : ils tireront d’abord. J’avais raison. Ensuite, tu as parlé. J’avais tort. Je déteste te devoir un « j’avais tort ».`],
      mid: `
astarra@tense Pourquoi hésitez-vous ?
H La plume bavait. Voilà ce que j’ai dit. En vérité, je lisais mon propre nom et je me demandais qui l’avait mis en laisse.
P Et tu as signé.
H@firm J’ai signé. En laissant un espace avant la dernière lettre. Dans l’ancien droit abyssal, un nom interrompu signifie : « sous la menace ». Personne ne lit plus l’ancien droit abyssal.
carmilla Un détail charmant, cette graphie. Je la consigne telle quelle.
H Personne, sauf elle.
N Vespera reprend la feuille et refait sa signature d’un trait, sans coupure, d’un bout à l’autre.`,
      q2: 'Elle fait glisser vers vous la feuille et la plume.',
      a2: ['Signer à côté, avec un espace au milieu', `
N Vous écrivez votre nom, interrompu avant la fin. Elle lit, et fronce les sourcils.
H@tense « Sous la menace » ? Qui te menace ?
P L’habitude. Le grade. Les gens qui veulent que je sois toujours d’attaque.
H@warm Alors ta plainte est enregistrée par une cour impériale. Je n’ai aucun pouvoir à ce sujet. Mais elle est enregistrée.`],
      b2: ['Plier la feuille sans rien y mettre', `
N Vous pliez la feuille en deux, puis en quatre, et vous la lui rendez.
H Tu refuses de signer avec moi ?
P Il n’y a rien à signer. On est à la même table.
H@amused Dix souveraines n’ont pas trouvé cette formule en trois siècles de diplomatie. Je la vole.`],
      end: `
N Dehors, les orbes violets de l’ambassade s’allument l’un après l’autre, comme des réverbères dans une ville à l’endroit.
H Quelques semaines après cette salle, je me tenais devant tes canons. La suite, tu la connais, tu étais en face.
P Vague cinq. Tu visais mal.
H@amused Je visais remarquablement bien. À côté.
?1a@amused Je visais remarquablement bien. À côté. Et j’ai fait livrer à Carmilla douze chandelles et un mot : « Style exécrable. Merci. »
?1b@amused Je visais remarquablement bien. À côté. Il fallait te laisser le temps de penser à parler. Tu as été d’une lenteur effroyable.`,
      pause: ['Reboucher l’encrier', `
H Soit. Une signature qui peut attendre est la seule qui vaille.
N Elle essuie la plume avec un soin de chirurgienne et la couche à côté de la feuille blanche.`]
    },

    // ------------------------------------------------------------------ CARMILLA
    {
      id: 'notaire-des-monstres', hero: 'carmilla', title: 'La notaire des monstres', subtitle: 'J-42 · château de Carmilla',
      summary: 'Dix Trônes veulent un pacte. Une seule personne au monde sait encore en rédiger. Elle est de très mauvaise humeur.',
      backdrop: 'assets/cg_carmilla_library.png', music: 'gothic-chamber',
      cast: { ossuary: { throne: 'ossuary' }, kalix: { throne: 'kalix' } },
      open: `
H On imagine que les armées de l’Enfer se forment dans le sang et le tonnerre. Mon enfant, elles se forment dans la paperasse, autour d’une table trop petite, avec quelqu’un qui a froid.
P Toi ?
H Moi. Je suis morte à trente-trois ans, un hiver ; cela en fait deux cent soixante-dix-neuf que j’ai froid, et j’avais prié tout le monde de fermer la porte.
N Quarante-deux jours avant le siège. Dix souveraines occupent la bibliothèque. L’une goutte. L’autre brûle. Une troisième est assise au plafond.
kalix J’ai déjà lu ce contrat dans six futurs. Tu fais une faute à l’article quatre dans cinq d’entre eux.
H@amused Je l’ai regardée, j’ai fait la faute, et j’ai dit : « Voilà. Te sens-tu mieux ? »
ossuary Carmilla. Tu n’as pas changé la tapisserie.
H@sad Ossuary. Elle n’était pas revenue depuis deux siècles. Il a fallu une apocalypse pour qu’elle remarque la tapisserie.`,
      q1: 'Il y a, dans la façon dont elle prononce ce nom, un tiroir mal fermé.',
      a1: ['Demander pour le nom', `
P Ossuary et toi ?
H Quelle question indécente. Quarante ans. Elle dansait divinement, et elle nommait les constellations d’après ses morts. Puis elle a préféré leur compagnie à la mienne. On ne rivalise pas avec des gens aussi disponibles.
H@amused Ne prends pas cet air. À mon âge, tout le monde est un ancien quelque chose.`],
      b1: ['Demander pour la tapisserie', `
P Qu’est-ce qu’elle a, cette tapisserie ?
H@amused Tu es d’un tact exquis. Elle est hideuse. Une chasse à la licorne où la licorne a l’air d’un notaire. Je la garde parce que quelqu’un l’a choisie, autrefois, en riant.
N Elle ne dit pas qui. Vous avez entendu.`],
      mid: `
H Bref. Elles voulaient un serment éternel. Un sang, un trône, une seule volonté. J’ai rédigé. J’ai le sens du client.
ossuary Il manque la clause de rupture.
H Dix têtes se sont tournées vers elle. La Maîtresse Squelette, réclamer une sortie ! J’ai répondu très froidement que l’éternité n’en comportait pas.
ossuary Tout ce que j’ai aimé d’éternel m’a été rendu en morceaux. Mets une clause.
H@sad Elle regardait la tapisserie. Pas moi. Alors j’ai écrit l’article neuf. Je l’ai noyé de subjonctifs. Je l’ai rendu si laid qu’aucune d’elles ne le lirait jusqu’au bout.
N Carmilla souffle la poussière d’un volume qui n’en avait pas.
H J’ai signé aussi, bien sûr. On ne laisse pas repartir la notaire. Et voilà la faille dans l’armée des ténèbres, celle dont tes historiens feront sûrement un trait de génie : une vieille querelle d’amoureuses, et un imparfait du subjonctif.`,
      q2: 'Elle affecte de vérifier l’heure. L’horloge de la bibliothèque est arrêtée depuis toujours.',
      a2: ['« Tu aurais pu refuser de l’écrire »', `
P Tu pouvais refuser ce pacte tout entier.
H Et elles auraient trouvé un scribe. Un vrai. Un homme sérieux, sans remords, avec de la clause à chaque ligne.
H@firm J’ai prêté ma main à une horreur pour y glisser une épingle. Les gens vertueux trouveront cela sale. Je les invite à relire l’article neuf.`],
      b2: ['« Tu l’as écrit pour elle »', `
P Tu ne l’as pas écrit pour nous. Tu l’as écrit pour elle.
H@tense …
H@sad Il est extrêmement désagréable de vivre trois cent douze ans pour se faire lire en une soirée. Oui. Pour qu’elle ait une porte. Que Vespera l’ait empruntée la première, c’est une histoire de courants d’air.`],
      end: `
N La cire d’une bougie électrique ne coule pas. Carmilla a fini par en peindre de fausses larmes.
H Le pacte brûle très bien, soit dit en passant. J’ai conservé l’article neuf.
P Encadré ?
H@amused Vulgaire. Il me sert de marque-page.
?1a@amused Vulgaire. Il me sert de marque-page. Dans un roman sentimental. Que je n’ai jamais terminé. Tais-toi.
?1b@amused Vulgaire. Je l’ai épinglé derrière la licorne. Elles se tiennent compagnie.`,
      pause: ['Prétexter un courant d’air et vous retirer', `
H@amused La porte ! On finira par m’enterrer pour de bon.
N Mais elle vous tient elle-même le battant, et le referme sans bruit derrière vous.`]
    },
    {
      id: 'chat-rideau', hero: 'carmilla', title: 'Le chat, le rideau et l’ambassadeur', subtitle: '60 ans avant le siège · version intégrale',
      summary: 'L’histoire que Carmilla interdit de répéter, racontée par Carmilla, avec les passages qu’elle coupe d’habitude.',
      backdrop: CG + 'carmilla-velvet-ball.webp', music: 'gothic-waltz',
      cast: { ambassadeur: { name: 'L’ambassadeur Lindqvist', age: 61 } },
      open: `
H Puisque des versions circulent, et que l’une d’elles comporte un second chat, je préfère établir la vérité.
P Je prends des notes ?
H Prends-en, je les brûlerai.
N Soixante ans avant le siège. Haven envoie son premier ambassadeur au château. Il est grand, courageux, et superstitieux au point de contourner les échelles dans les tableaux.
ambassadeur@tense On m’avait dit que Votre Majesté dormait dans un cercueil.
H J’ai dit : « Seulement en voyage. » C’était de l’humour. Il l’a noté.
N Elle se lève pour jouer la scène. Le rideau, ici. La porte, là. Vous héritez du rôle du chat.
H Il s’appelait Monseigneur. Onze kilos. Il avait la même opinion que moi sur les visites.`,
      q1: 'Vous êtes le chat. L’ambassadeur approche du rideau. Que fait Monseigneur ?',
      a1: ['Il bondit', `
N Vous bondissez, dans les limites de votre dignité. Carmilla applaudit d’un seul doigt.
H@amused Presque ! Onze kilos de velours noir, du haut de la tringle, sur un homme qui croyait aux vampires ! Il a brandi un crucifix, un oignon et une fourchette à escargots !
H Il a tiré sur le rideau. Le rideau est venu. Avec la tringle. Avec une partie du mur.`],
      b1: ['Il dort, et refuse de participer', `
N Vous fermez les yeux. Carmilla se fige, main sur le cœur.
H@amused Mais c’est exactement cela ! Il DORMAIT ! Dans les plis ! L’ambassadeur s’est appuyé sur le rideau d’un air dégagé, et le rideau a poussé un hurlement !
H Ils sont tombés ensemble. Trois minutes de lutte. J’ignore lequel des deux miaulait.`],
      mid: `
N Elle se rassoit. Elle rit encore, mais son éventail s’est arrêté.
H D’ordinaire, je termine là. L’assistance s’essuie les yeux, et je sers le vin.
P Et la version intégrale ?
ambassadeur@sad Il saigne. Votre chat. C’est moi, avec la fourchette. Pardon. Pardon. Avez-vous de l’eau propre ?
H@sad Cet homme mourait de peur. Il était à genoux sur un tapis, chez un monstre, et il pansait Monseigneur avec sa cravate diplomatique. Les mains tremblantes. Il ne me regardait même plus.
H J’avais deux cent cinquante ans. On m’avait offert des villes. Personne n’avait jamais eu peur de moi ET demandé de l’eau pour mon chat.
N Dans le registre des pactes, à cette date, il n’y a pas de texte. Juste une empreinte de patte, à l’encre rouge.`,
      q2: 'Carmilla joue avec l’éventail. Elle attend la question que personne ne pose, puisque tout le monde rit.',
      a2: ['« Qu’est-il devenu ? »', `
P Qu’est devenu Lindqvist ?
H@sad Il est revenu chaque automne pendant vingt-deux ans. Avec du hareng. Puis un automne, c’est une lettre qui est venue. Sa famille avait trouvé dans son testament une ligne qu’elle n’osait pas comprendre : « Le hareng de Monseigneur. »
H@warm On me l’a livré. Une tonne et demie. J’ai pleuré dans une odeur que je ne te décrirai pas.`],
      b2: ['« C’est pour lui que tu as épargné Haven ? »', `
P C’est à lui que tu pensais, devant nos murs ?
H Voyons. Une reine ne fonde pas sa politique étrangère sur une cravate.
H@sad …Une reine, un soir de dixième vague, voit une ville qui tremble et qui tient quand même. Et elle pense à un homme à genoux sur un tapis. Ce n’est pas de la politique. C’est de la mémoire. C’est bien plus dangereux.`],
      end: `
N Un carton à chapeau trône en haut de la bibliothèque. Il en dépasse un bout de cravate rayée, griffée, soigneusement repassée.
H Tu comprends pourquoi l’on n’a pas le droit de la répéter. On n’en retient que le rideau.
?1a Tu comprends pourquoi l’on n’a pas le droit de la répéter. Et ton bond était honorable, bien que Monseigneur eût plus de coffre.
?1b Tu comprends pourquoi l’on n’a pas le droit de la répéter. Et tu dors très bien. Lui aussi faisait cela : il laissait les gens tomber tout seuls.
P Et le second chat ?
H@amused Calomnie. C’était un ambassadeur.`,
      pause: ['Rendre le rôle du chat', `
H@amused Tu quittes la scène ? Monseigneur aurait au moins renversé quelque chose.
N Elle salue une salle vide, replie l’éventail et remet le décor en place.`]
    },
    {
      id: 'clause-sans-peur', hero: 'carmilla', title: 'La clause sans peur', subtitle: 'J-1 · crypte ouest',
      summary: 'Carmilla a écrit une porte de sortie pour les autres. Il lui reste une nuit pour savoir si elle osera s’en servir.',
      backdrop: CG + 'carmilla-sealed-cup.webp', music: 'intimate-gothic',
      cast: { ossuary: { throne: 'ossuary' } },
      open: `
N Une lettre cachetée est posée sur la table. Le destinataire en est Carmilla. L’écriture aussi.
H Avant une bataille, j’ai coutume de m’écrire une lettre. Si je meurs, elle me renseigne sur mes regrets. Si je survis, elle m’embarrasse. C’est un excellent système.
P Celle-ci n’a jamais été ouverte.
H Celle-ci date de la veille du siège. J’avais terminé les ordres, congédié les domestiques et couvert les miroirs, ce qui ne sert à rien mais fait très bien.
N Crypte ouest, minuit. Des pas secs sur la pierre, un léger cliquetis à chaque marche. On ne peut pas faire plus discret, quand on est cuirassée d’os.
ossuary On me dit que tu marches à la dixième vague. J’ai demandé à la première qu’on te garde une place parmi mes gens.
H@sad C’était son idée d’une attention délicate. Une concession à perpétuité.`,
      q1: 'Que voulez-vous savoir de cette visite ?',
      a1: ['Ce que Carmilla a répondu', `
P Tu as accepté ?
H « Je suis touchée, mais j’ai déjà été enterrée une fois, et je n’ai pas aimé le quartier. »
H Elle n’a pas ri. Elle a dit : « Alors ne meurs pas. » Très bas. On aurait dit que c’était moi qui portais plainte et elle qui plaidait coupable.`],
      b1: ['Ce qu’Ossuary n’a pas dit', `
P Elle n’était pas venue pour ça.
H Non. Elle tenait quelque chose dans son poing. Elle l’a gardé fermé pendant toute la conversation. Nous avons parlé du gel, de la mousse sur les voûtes, d’un cousin décédé.
H@sad Au bout d’une heure, elle est repartie avec. J’ai passé des nuits à imaginer ce poing. J’ai mené une guerre moins longue que certaines de ces nuits.`],
      mid: `
ossuary Ton article neuf. Je l’ai lu jusqu’au bout.
H@tense La panique m’a rendu dix ans de jeunesse. J’ai demandé si elle comptait en parler aux autres.
ossuary Il y a une faute d’accord. À la fin. « Quitte », au féminin, ne prend rien.
H Elle avait TOUT compris. Et elle me parlait d’orthographe.
P C’était une manière de se taire.
H@sad C’était une manière de me dire : je sais où est la porte, et je sais que tu l’as faite à ma taille. Puis elle est remontée. Et moi, je suis restée devant ma propre clause, à me demander qui aurait le courage de me la proposer, à moi.
N La lettre, sur la table, porte en guise de sceau une simple goutte de cire. Pas de blason.`,
      q2: 'Elle pousse la lettre vers le milieu de la table.',
      a2: ['L’ouvrir avec son accord', `
P Tu veux bien ?
H Je ne le voudrai pas deux fois.
N Une ligne. « Si quelqu’un te tend la main, ma vieille, ne regarde pas s’il tremble. » Carmilla la lit, la relit, et vous regarde.
H@warm Tu tremblais. À la dixième vague. Comme une feuille. J’ai trouvé cela du dernier convenable.`],
      b2: ['La laisser fermée', `
P Celle qui l’a écrite croyait mourir. Tu n’es pas obligée de la lire.
H Une lettre qu’on n’ouvre pas… Mais alors comment saurai-je ce que je regrettais ?
P Tu as survécu dix vagues et tout le reste. Demande-toi ce que tu regrettes ce soir.
H@amused De ne pas avoir de hareng. …Range-la. Je suis d’humeur à me surprendre.`],
      end: `
N Elle souffle les bougies une à une, bien qu’elles soient électriques, et qu’il faille donc les éteindre au bouton juste après.
H J’ai signé ta paix sans peur. C’est écrit dans les chroniques. C’est faux d’un cheveu.
P Tu avais peur ?
H@warm Horriblement. Mais plus de toi.
?notaire-des-monstres.2b@warm Horriblement. Et tu es la seule personne à savoir pour qui, au départ, j’avais fait la porte.
N Au fond de la pièce, l’horloge arrêtée fait tac. Une fois. D’un regard, vous convenez de n’en rien dire.
?1b Sur l’étagère, il y a une place vide, de la taille d’un poing. Elle ne la commente pas. Elle l’a époussetée.`,
      pause: ['La laisser à sa correspondance', `
H Tu as raison. On ne lit pas par-dessus l’épaule d’une morte, fût-elle en excellente santé.
N La lettre retourne dans le registre, entre deux pactes brûlés.`]
    }
  ];

  root.INFERNAL_VN_PREQUEL = Object.freeze({
    schema: 'infernal-city.vn-chronicle/1',
    id: 'prequel',
    title: 'Mémoires d’Avant-Siège',
    chapters
  });
}(typeof window !== 'undefined' ? window : globalThis));
