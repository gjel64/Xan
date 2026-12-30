/* murs.js — les catégories : un mur pour chacune, et l'accueil qui montre un objet par mur.
   Pour ajouter une pièce : la décrire dans pieces.js, puis mettre son nom ici, dans pieces et dans large.
   Unité : 1 = 10 cm. x = 0 au milieu du mur, y = 0 sous la poutre du plafond. Sur ordinateur, on voit x de -10 à 10 et y de 0 à -10,8.
   places   : pièces suspendues ou fixées au mur, [x, y du bas de la pièce, échelle]
   planches : [gauche, droite, hauteur, pièces, échelle], les pièces se répartissent toutes seules
   legende  : le nom en plus court ou coupé autrement, pour l'accueil et les titres sur téléphone
   Sur téléphone, les murs se rangent tout seuls ; seul l'accueil a sa disposition à lui (etroit). */
BOIS.MURS = [
  { id: 'petits-abat-jour', nom: 'Petits abat-jour', titre: ['Petits', 'abat-jour'], embleme: 'goutte',
    pieces: ['goutte', 'clochette', 'cornet', 'noisette', 'grelot'],
    large: { places: { goutte: [-1.5, -4.3], clochette: [1.1, -2.9], cornet: [3.5, -5.7], noisette: [5.9, -3.6], grelot: [8.2, -6.4] } } },
  { id: 'grands-abat-jour', nom: 'Grands abat-jour', titre: ['Grands', 'abat-jour'], embleme: 'grandecloche',
    pieces: ['grandecloche', 'parasol', 'ruche'],
    large: { places: { grandecloche: [-.8, -6.5], parasol: [3.5, -3.5], ruche: [7.1, -7.3] } } },
  { id: 'accessoires', nom: 'Accessoires d’abat-jour', titre: ['Accessoires', 'd’abat-jour'], legende: ['Accessoires', 'd’abat-jour'], embleme: 'cables',
    pieces: ['douille', 'cables', 'rosaces', 'pieds', 'supports', 'bagues'],
    large: { places: { douille: [-1.7, -4.2], cables: [2.2, -4.3], rosaces: [6.8, -4.2] }, planches: [[-3.2, 9, -8.7, ['pieds', 'supports', 'bagues']]] } },
  { id: 'appliques', nom: 'Appliques murales', titre: ['Appliques', 'murales'], embleme: 'potence',
    pieces: ['potence', 'lune', 'jumelles', 'torche'],
    large: { places: { potence: [-.9, -4.6], lune: [3.2, -7.6], jumelles: [7.1, -4.1], torche: [7.1, -9] } } },
  { id: 'lampes', nom: 'Lampes de table et de chevet', titre: ['Lampes', 'de table', 'et de chevet'], legende: ['Lampes de table', 'et de chevet'], embleme: 'champignon',
    pieces: ['chevet', 'champignon', 'noeud', 'lanterne', 'galet'],
    large: { planches: [[1.4, 9.2, -4.5, ['lanterne', 'galet']], [-3.4, 7, -8.7, ['chevet', 'champignon', 'noeud']]] } },
  { id: 'autres', nom: 'Autres', titre: ['Autres'], embleme: 'ecorce',
    pieces: ['vase', 'soliflore', 'bougeoirs', 'boite', 'toupies', 'cepes', 'plat', 'moulins', 'bol', 'ecorce', 'coupe'],
    large: { planches: [[-3.4, 9.2, -4.5, ['vase', 'soliflore', 'bougeoirs', 'boite', 'toupies', 'cepes']], [-9, 7.2, -8.7, ['plat', 'moulins', 'bol', 'ecorce', 'coupe']]] } },
];
BOIS.ACCUEIL = { id: '', nom: 'ERNAIART – Xan Ducasse, tourneur sur bois', titre: ['ERNAIART', ['Xan Ducasse,', .4], ['tourneur sur bois', .4]], legende: ['ERNAIART', ['Xan Ducasse, tourneur sur bois', .3]], pieces: BOIS.MURS.map(m => m.embleme),
  large: { places: { goutte: [-1.1, -2.85, .95], grandecloche: [3.1, -3.35, .76], cables: [7.4, -3.45, .8], potence: [-1.1, -8.05, .78] }, planches: [[1.3, 9.2, -8, ['champignon', 'ecorce'], .8]], legendes: [-4.45, -9.25] },
  etroit: { places: { goutte: [-1.7, -2.7, .92], grandecloche: [1.55, -3, .68], cables: [-1.65, -7.2, .82], potence: [1.6, -7.15, .82] }, planches: [[-3.1, 3.1, -11.35, ['champignon', 'ecorce'], .8]], legendes: [-4.1, -8, -12.5], bas: -13.5 } };
