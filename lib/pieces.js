/* pieces.js — les pièces d'exemple, et de quoi les poser sur une planche, les suspendre
   ou les fixer au mur : ampoules, câbles, lumière arrêtée par l'abat-jour et la planche.
   Tout est inventé (formes, noms, dimensions, prix) en attendant les vraies pièces. */
(() => {
  const T = THREE, B = BOIS, { FORMES, materiau, tourner } = B;

  /* parties : [forme, bois, options du bois, { x, y, z, e: échelle, rx, ry, rz, abat: vrai si c'est l'abat-jour }]
     (à la place d'une forme, une fonction fabrique ce qui ne sort pas du tour : câble, tige, ampoule)
     prix : un nombre d'euros (140), ou un texte s'il faut préciser ('70 € la paire')
     pose : 'planche' (posée), 'fil' (suspendue au plafond) ou 'mur' (fixée au mur ; z = distance de son axe au mur)
     dim : [demi-largeur, hauteur], à donner quand la mesure automatique ne suffit pas */
  const c = (id, nom, larg, txt, bois, taille, prix, parts, o = {}) => ({ id, nom, larg, txt, bois, taille, prix: typeof prix === 'number' ? prix + ' €' : prix, parts, pose: 'planche', ...o });

  const matiere = (P, o) => { const m = new T.MeshStandardMaterial(o); P.mats.push(m); return m; };
  const poser = (h, geo, m, y = 0) => { const o = new T.Mesh(geo, m); o.position.y = y; o.castShadow = o.receiveShadow = true; h.add(o); return o; };
  const tige = (r, L, o = { color: '#1b1714', roughness: .6 }) => (h, P) => poser(h, new T.CylinderGeometry(r, r, L, 14), matiere(P, o), L / 2);
  const LAITON = { color: '#c9a261', metalness: 1, roughness: .34 };
  const ampoule = r => (h, P) => { const m = matiere(P, { color: '#e6dcc6', roughness: .18, emissive: '#fff' }); poser(h, new T.SphereGeometry(r, 28, 20), m); poser(h, new T.CylinderGeometry(r * .42, r * .62, r * .7, 20), m, r * .98); P.lampes.push({ amp: { material: m }, ou: h, nue: true }); };
  const echeveau = (couleur, R = .78, tours = 9) => (h, P) => { // un câble textile enroulé, retenu par deux tours au milieu
    const pts = [], n = tours * 26, al = i => Math.sin(i * 12.9898) * .5; for (let i = 0; i <= n; i++) { const a = i / 26 * Math.PI * 2 + Math.PI / 2, k = Math.floor(i / 26), r = R + al(k + 3) * .13 + .02 * Math.sin(a * 3 + k); pts.push(new T.Vector3(Math.cos(a) * r * .86, Math.sin(a) * r, al(k + 9) * .16 + .03 * Math.sin(a * 2 + k))); }
    pts.push(new T.Vector3(.2, R * .6, .1), new T.Vector3(.32, -.1, .16), new T.Vector3(.26, -R - .35, .1), new T.Vector3(.34, -R - .8, .06));
    const m = matiere(P, { color: couleur, roughness: .95 }); poser(h, new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 3, .042, 7), m);
    for (const d of [-.05, .05]) { const l = poser(h, new T.TorusGeometry(.17, .04, 8, 24), m, -R); l.rotation.y = Math.PI / 2; l.position.x = d; l.scale.set(1, 1, 1); }
    poser(h, new T.CylinderGeometry(.05, .035, .22, 12), matiere(P, LAITON), -R - .88).position.x = .345;
  };

  const sortie = couleur => (h, P) => { const m = matiere(P, { color: couleur, roughness: .9 }), V = (x, y, z) => new T.Vector3(x, y, z); poser(h, new T.TubeGeometry(new T.CatmullRomCurve3([V(0, 0, -.1), V(0, 0, .14), V(.01, -.12, .22), V(0, -.4, .2), V(.02, -.62, .18)]), 24, .035, 8), m); }; // le câble qui sort d'une rosace
  const DEBOUT = Math.PI / 2; // rx d'une pièce tournée dont le dos est contre le mur
  const PIECES = [
    /* petits abat-jour */
    c('goutte', 'Goutte', 2.6, 'À suspendre au-dessus d’une petite table. Le nœud fait partie du dessin.', 'Peuplier', '20 × 18 cm', 140, [['goutte', 'peuplier', { graine: 3.1, axe: [1, .12, .2], moelle: [.5, 0, 1.9], noeudsA: [[.66, .74, 1.05, .15, 0], [-.75, 1.42, .5, .13, 0]], freq: 9, contraste: .7, stries: .95, transpa: .62 }, { e: .74, abat: 1 }]], { pose: 'fil' }),
    c('clochette', 'Clochette', 2.4, 'La plus petite. Par deux ou trois, elle suffit à une cuisine.', 'Cerisier', '17 × 13 cm', 95, [['cloche', 'cerisier', { graine: 4.6, axe: [1, .1, .3], moelle: [.4, 0, 1.6], transpa: .95 }, { e: .62, abat: 1 }]], { pose: 'fil' }),
    c('cornet', 'Cornet', 2.4, 'Une ligne droite, rien de plus.', 'Frêne', '17 × 14 cm', 95, [['cone', 'frene', { graine: 2.9, axe: [.15, 1, .1], moelle: [1.1, 0, .4], freq: 9, transpa: .7 }, { e: .66, abat: 1 }]], { pose: 'fil' }),
    c('noisette', 'Noisette', 2.4, 'Le bois est sombre : presque toute la lumière descend.', 'Noyer', '17 × 14 cm', 110, [['noisette', 'noyer', { graine: 7.3, axe: [1, .2, 0], moelle: [.2, 0, 1.4], rAubier: 2.25, transpa: .3 }, { e: .74, abat: 1 }]], { pose: 'fil' }),
    c('grelot', 'Grelot', 2.4, 'Rond comme un fruit, ouvert juste assez pour changer l’ampoule.', 'Olivier', '17 × 14 cm', 120, [['grelot', 'olivier', { graine: 5.2, axe: [1, .1, .4], moelle: [.3, 0, 1.3], transpa: 1 }, { e: .68, abat: 1 }]], { pose: 'fil' }),
    /* grands abat-jour */
    c('grandecloche', 'Grande cloche', 4.6, 'Pour une grande table. Le tronc faisait un demi-mètre.', 'Peuplier', '41 × 32 cm', 320, [['cloche', 'peuplier', { graine: 8.4, axe: [.9, .1, .5], moelle: [1.4, 0, .8], noeudsA: [[-.5, .75, 1.05, .16, 0]], stries: .9, transpa: .7 }, { e: 1.5, abat: 1 }]], { pose: 'fil' }),
    c('parasol', 'Parasol', 4.8, 'Large et plat. Il éclaire toute la table et laisse le plafond tranquille.', 'Frêne', '45 × 17 cm', 340, [['parasol', 'frene', { graine: 1.6, axe: [1, .05, .2], moelle: [.3, 0, -1.2], freq: 7, transpa: .75 }, { abat: 1 }]], { pose: 'fil' }),
    c('ruche', 'Ruche', 4.2, 'Les anneaux gardent la marque de l’outil.', 'Cerisier', '39 × 31 cm', 310, [['ruche', 'cerisier', { graine: 3.8, axe: [.2, 1, .1], moelle: [1.3, 0, .6], freq: 8, transpa: 1 }, { e: 1.2, abat: 1 }]], { pose: 'fil' }),
    /* accessoires d'abat-jour */
    c('douille', 'Douille', 1.8, 'Une douille habillée de noyer, avec son câble. Pour une ampoule nue ou un abat-jour.', 'Noyer', '6 × 8 cm', 35, [['douille', 'noyer', { graine: 2.1, moelle: [.3, 0, .2] }, { y: .98 }], [ampoule(.4), , , { y: .42 }]], { pose: 'fil', tete: 1.74, couleurFil: '#c08a2c', dim: [.42, 1.76] }),
    c('cables', 'Câbles', 3.2, 'Du câble textile, au mètre, ocre ou brique.', 'Coton tressé', 'Coupé à la demande', '9 € le mètre', [['patere', 'hetre', { graine: 3, moelle: [.2, 0, .1] }, { x: -.82, y: 2.6, z: -.36, rx: DEBOUT }], ['patere', 'hetre', { graine: 6, moelle: [.2, 0, .1] }, { x: .82, y: 2.6, z: -.36, rx: DEBOUT }], [echeveau('#c08a2c'), , , { x: -.82, y: 1.86, z: -.02 }], [echeveau('#a5452f', .72, 8), , , { x: .82, y: 1.92, z: -.02 }]], { pose: 'mur', z: .36, dim: [1.6, 2.8], quoi: 'Matière' }),
    c('rosaces', 'Rosaces', 3.4, 'Elles cachent le branchement au plafond. Percées au centre, ou à côté si vous préférez.', 'Olivier, frêne, noyer', '9 à 18 cm', '25 à 45 €', [['rosace', 'olivier', { graine: 4.4, axe: [1, 0, .1], moelle: [0, 2.4, .5] }, { x: -.7, y: 1.72, z: -.2, rx: DEBOUT }], [sortie('#1b1714'), , , { x: -.7, y: 1.72, z: .1 }], ['cloque', 'frene', { graine: 6.1, axe: [1, .1, .1], moelle: [0, 2.8, .4] }, { x: .86, y: 2.0, z: -.2, rx: DEBOUT }], [sortie('#c08a2c'), , , { x: .86, y: 2.0, z: .05 }], ['rosace', 'noyer', { graine: 2.2, axe: [.2, 0, 1], moelle: [2.2, .4, 0] }, { x: .62, y: .72, z: -.2, rx: DEBOUT, e: .7 }], [sortie('#a5452f'), , , { x: .62, y: .72, z: .02 }]], { pose: 'mur', z: .2, dim: [1.62, 2.62] }),
    c('pieds', 'Pieds de lampe', 4.4, 'Tournés seuls, prêts à recevoir l’abat-jour que vous avez déjà.', 'Noyer, frêne, hêtre', '23 à 27 cm', '60 à 75 €', [['pied', 'noyer', { graine: 2, moelle: [.9, 0, .2] }, { x: -1.4 }], ['piedBoules', 'frene', { graine: 5, moelle: [.8, 0, .3] }, { x: .15, z: .25 }], ['piedFuseau', 'hetre', { graine: 8, moelle: [.5, 0, .3] }, { x: 1.5 }], [tige(.06, .3, LAITON), , , { x: -1.4, y: 1.88 }], [tige(.06, .3, LAITON), , , { x: .15, y: 2.28, z: .25 }], [tige(.06, .3, LAITON), , , { x: 1.5, y: 2.68 }]], { dim: [2.15, 3] }),
    c('bagues', 'Bagues', 3.0, 'L’anneau qui serre l’abat-jour sur sa douille.', 'Buis, prunier, noyer', '8 à 11 cm', '8 à 12 €', [['anneau', 'noyer', { graine: 3, moelle: [.6, 0, .1] }, { x: -.5 }], ['anneau', 'buis', { graine: 5, moelle: [.6, 0, .1] }, { x: -.46, y: .28, z: .03, e: .94 }], ['anneau', 'prunier', { graine: 7, moelle: [.6, 0, .1] }, { x: -.54, y: .54, e: .86 }], ['anneau', 'hetre', { graine: 2, moelle: [.6, 0, .1] }, { x: .62, y: .5, z: .12, rx: 1.28, e: .92 }], ['anneau', 'olivier', { graine: 9, moelle: [.6, 0, .1] }, { x: 1.02, z: .72, e: .8 }]], { dim: [1.5, 1.05] }),
    c('supports', 'Supports', 2.6, 'À visser sur le pied : l’abat-jour se pose dessus, et il ne bouge plus.', 'Cerisier, hêtre', '13 × 12 cm', '18 à 22 €', [['support', 'cerisier', { graine: 4, moelle: [.5, 0, .2] }, { x: -.6 }], ['support', 'hetre', { graine: 6, moelle: [.4, 0, .2] }, { x: .66, z: .3, e: .82 }], [tige(.07, .34, LAITON), , , { x: -.6, y: .84 }], [tige(.06, .28, LAITON), , , { x: .66, y: .69, z: .3 }]], { dim: [1.25, 1.2] }),
    /* appliques murales */
    c('potence', 'Potence', 3.4, 'Le bras pivote. On la tire vers soi pour lire, on la repousse après.', 'Noyer et peuplier', '32 × 26 cm', 230, [['rosace', 'noyer', { graine: 3.3, axe: [1, 0, .1], moelle: [0, 2.4, .4] }, { x: -1.16, y: 2.35, z: -1.2, rx: DEBOUT, e: .62 }], ['bras', 'noyer', { graine: 6, moelle: [.3, 0, .2] }, { x: -1.16, y: 2.35, z: -.55, rz: -DEBOUT, ry: -.24 }], ['bras', 'noyer', { graine: 7, moelle: [.3, 0, .2] }, { x: -1.16, y: 2.35, z: -1.1, rx: DEBOUT, e: [1.1, .33, 1.1] }], [tige(.022, .62), , , { x: .5, y: 1.66, z: -.1 }], ['cone', 'peuplier', { graine: 6.4, axe: [1, .1, .2], moelle: [.5, 0, 1.6], stries: .7, transpa: .68 }, { x: .5, z: -.1, e: .78, abat: 1 }]], { pose: 'mur', z: 1.2, dim: [1.72, 2.9] }),
    c('lune', 'Lune', 3.4, 'Une feuille de frêne de trois millimètres. Le jour, on ne sait pas que c’est une lampe.', 'Frêne', '29 cm', 180, [['lune', 'frene', { graine: 5.7, axe: [1, 0, .1], moelle: [.4, 0, -1.7], freq: 10, transpa: .85 }, { y: 1.46, z: -.3, e: [.9, .66, .9], rx: DEBOUT, abat: 1 }]], { pose: 'mur', z: .55, dim: [1.46, 2.92], halo: 3.4 }),
    c('torche', 'Torche', 2.4, 'Pour un couloir ou le haut d’un escalier.', 'Hêtre et cerisier', '17 × 30 cm', 190, [['cloque', 'hetre', { graine: 2.4, axe: [1, 0, .1], moelle: [0, 2.6, .4] }, { y: .98, z: -.92, rx: DEBOUT, e: .86 }], ['bras', 'hetre', { graine: 4, moelle: [.3, 0, .2] }, { y: .98, z: -.8, rx: DEBOUT, e: [.9, .36, .9] }], ['pilon', 'hetre', { graine: 7, moelle: [.4, 0, .2] }, { z: -.08, e: [1.15, 1.2, 1.15] }], ['cloche', 'cerisier', { graine: 7.1, axe: [.1, 1, 0], moelle: [1.2, 0, .5], transpa: 1 }, { y: 1.52, z: -.08, e: .62, abat: 1 }]], { pose: 'mur', z: .95, dim: [.9, 2.86] }),
    c('jumelles', 'Jumelles', 3.6, 'Deux clochettes prises dans la même planche. À mettre au-dessus d’un miroir.', 'Olivier et noyer', '36 × 20 cm', 290, [['bras', 'noyer', { graine: 8, moelle: [.3, 0, .2] }, { x: -1.0, y: 1.75, z: -.5, rz: -DEBOUT }], ['rosace', 'noyer', { graine: 1.8, axe: [1, 0, .1], moelle: [0, 2.4, .4] }, { y: 1.75, z: -1.0, rx: DEBOUT, e: .6 }], ['bras', 'noyer', { graine: 5, moelle: [.3, 0, .2] }, { y: 1.75, z: -.9, rx: DEBOUT, e: [1, .22, 1] }], [tige(.05, .42, LAITON), , , { x: -.92, y: 1.3, z: -.5 }], [tige(.05, .42, LAITON), , , { x: .92, y: 1.3, z: -.5 }], ['cloche', 'olivier', { graine: 2.2, axe: [1, .05, .3], moelle: [.2, 0, 1.2], transpa: 1 }, { x: -.92, z: -.5, e: .62, abat: 1 }], ['cloche', 'olivier', { graine: 2.9, axe: [1, .05, .3], moelle: [.3, 0, 1.3], transpa: 1 }, { x: .92, z: -.5, e: .62, abat: 1 }]], { pose: 'mur', z: 1.0, dim: [1.78, 2.2] }),
    /* lampes de table et de chevet */
    c('chevet', 'Chevet', 2.5, 'Pied en noyer, abat-jour en peuplier. Assez bas pour lire sans éblouir.', 'Noyer et peuplier', '20 × 36 cm', 190, [['pied', 'noyer', { graine: 2, moelle: [.9, 0, .2] }, {}], ['cloche', 'peuplier', { graine: 8.4, axe: [.9, .1, .5], moelle: [1.4, 0, .8], noeudsA: [[-.5, .75, 1.05, .16, 0]], stries: .9, transpa: .7 }, { y: 1.75, e: .78, abat: 1 }]]),
    c('champignon', 'Champignon', 3.1, 'Deux pièces seulement, emboîtées à sec.', 'Frêne et olivier', '28 × 27 cm', 240, [['pied', 'frene', { graine: 5, moelle: [1.2, 0, .3] }, { e: .95 }], ['dome', 'olivier', { graine: 2.2, axe: [1, .05, .3], moelle: [.2, 0, 1.2], transpa: 1.0 }, { y: 1.45, e: .72, abat: 1 }]]),
    c('lanterne', 'Lanterne', 2.1, 'Haute et fine, pour un coin sombre.', 'Cerisier', '18 × 31 cm', 170, [['bougeoir', 'brule', { graine: 1 }, { e: [1, .28, 1] }], ['lanterne', 'cerisier', { graine: 6.1, axe: [.1, 1, .05], moelle: [.9, 0, .5], freq: 12, contraste: .8, transpa: .85 }, { y: .42, e: .86, abat: 1 }]]),
    c('noeud', 'Le nœud', 2.8, 'Une branche partait d’ici. En séchant, son cœur est tombé et la fenêtre est restée.', 'Noyer et frêne', '23 × 34 cm', 220, [['pied', 'noyer', { graine: 9, moelle: [1.1, 0, .4] }, { e: [.8, .84, .8] }], ['cone', 'frene', { graine: 5.7, axe: [1, 0, .1], moelle: [.4, 0, -1.7], freq: 10, stries: .5, noeudsA: [[.42, .82, 1.02, .4, .56]], transpa: .68 }, { y: 1.46, e: .88, abat: 1 }]], { face: -.65 }),
    c('galet', 'Galet', 3.0, 'Une veilleuse à poser. Elle éclaire surtout ce qu’il y a dessous.', 'Frêne', '29 × 16 cm', 160, [['galet', 'frene', { graine: 5.7, axe: [1, 0, .1], moelle: [.4, 0, -1.7], freq: 10, transpa: .75 }, { e: .86, y: .03, abat: 1 }]]),
    /* autres */
    c('bol', 'Bol du matin', 2.9, 'Celui qu’on prend sans y penser.', 'Noyer', '28 × 12 cm', 75, [['bol', 'noyer', { graine: 1.2, axe: [1, 0, .1], moelle: [0, 0, -.6], rAubier: 1.75 }, { e: .92 }]]),
    c('ecorce', 'Bord d’écorce', 3.5, 'La lèvre suit le contour du tronc. Elle n’est jamais plate, et c’est voulu.', 'If', '32 × 17 cm', 110, [['bolNaturel', 'iff', { graine: 4.4, axe: [1, 0, 0], moelle: [0, .9, 0], rAubier: 1.55 }, { e: .92 }]]),
    c('plat', 'Grand plat', 3.9, 'Pour le fruit ou pour le pain. Se nettoie à l’eau, vite, puis on essuie.', 'Cerisier', '39 cm', 140, [['plat', 'cerisier', { graine: 7.7, axe: [1, .15, 0], moelle: [0, -1.4, .3], freq: 7, contraste: .75, stries: .4 }, { e: .83 }]], { debout: 1 }),
    c('coupe', 'Coupe', 2.8, 'Le pied et la coupe sont dans le même morceau.', 'Prunier', '26 × 15 cm', 95, [['coupe', 'prunier', { graine: 3.3, axe: [1, 0, .2], moelle: [0, -.5, .5], rAubier: 1.9 }, { e: .92 }]]),
    c('moulins', 'Moulins', 1.9, 'Poivre et sel. Le mécanisme se remplace, le bois reste.', 'Noyer, hêtre', '7 × 25 cm', '65 € pièce', [['moulin', 'noyer', { graine: 6, moelle: [.5, 0, .2] }, { x: -.42 }], ['moulin', 'hetre', { graine: 8, moelle: [.6, 0, .3] }, { x: .42, z: .12, e: .86 }]]),
    c('vase', 'Vase noir', 2.2, 'Brûlé, brossé, huilé. Pour des branches sèches.', 'Frêne brûlé', '20 × 31 cm', 120, [['vase', 'brule', { graine: 2.7, moelle: [.4, 0, .6], relief: 4 }, { e: .9 }]]),
    c('soliflore', 'Soliflore', 1.4, 'Une seule fleur, c’est assez.', 'Olivier', '12 × 26 cm', 45, [['soliflore', 'olivier', { graine: 9.1, axe: [.2, 1, 0], moelle: [.5, 0, .2] }, {}]]),
    c('bougeoirs', 'Bougeoirs', 2.0, 'Une paire, presque jumelle.', 'Hêtre, cerisier', '12 × 17 cm', '70 € la paire', [['bougeoir', 'cerisier', { graine: 3, moelle: [.6, 0, .4] }, { x: -.46, e: [1, 1.3, 1] }], ['bougeoir', 'hetre', { graine: 5, moelle: [.7, 0, .1] }, { x: .46, z: .22, e: .92 }]]),
    c('boite', 'Boîte', 1.8, 'Le couvercle tient par frottement. Il fait un petit bruit en se fermant.', 'Buis', '16 × 16 cm', 60, [['boite', 'buis', { graine: 4, moelle: [.3, 0, .1] }, {}]]),
    c('toupies', 'Toupies', 2.6, 'Faites avec les chutes. Les enfants en repartent toujours avec une.', 'Ce qui reste', '6 à 11 cm', '8 à 15 €', [['toupie', 'prunier', { graine: 3 }, { x: -.35, rz: .73 }], ['toupie', 'buis', { graine: 5 }, { x: -.12, z: .62, e: .6, rz: -.73 }], ['toupie', 'noyer', { graine: 6 }, { x: .45, z: -.1, e: .86, rz: -.73 }]]),
    c('cepes', 'Deux cèpes', 1.9, 'Personne n’en a besoin. Tout le monde les prend en main.', 'If, hêtre', '10 à 14 cm', '18 et 28 €', [['champignon', 'iff', { graine: 2, moelle: [.2, 0, 0], rAubier: .55 }, { x: -.3, e: 1.05 }], ['champignon', 'hetre', { graine: 7, moelle: [.1, 0, .2] }, { x: .55, z: .3, e: .68 }]]),
  ];
  const parId = Object.fromEntries(PIECES.map(p => [p.id, p]));

  /* Une ampoule dans un abat-jour posé sur une planche : le bas éclaire franchement, la paroi
     laisse passer un peu d'orange, et la planche arrête le reste. three.js ne connaît pas ça :
     on remplace le calcul de ses lumières ponctuelles. « distance » = hauteur libre au-dessus
     de l'ampoule, « decay » = hauteur de l'ampoule au-dessus de la planche. */
  T.ShaderChunk.lights_pars_begin = T.ShaderChunk.lights_pars_begin.replace(/void getPointLightInfo\([\s\S]*?\n\t?\}/, `
  void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
    vec3 lVector = pointLight.position - geometryPosition; float d2 = dot( lVector, lVector );
    light.direction = lVector / sqrt( d2 ); float ax = light.direction.y;
    float bas = smoothstep( .38, .86, ax ), col = smoothstep( .95, .99, -ax ) * .3;
    vec3 teinte = vec3( 1., .47, .19 ) * .34 * ( 1. - bas ) + vec3( 1., .72, .43 ) * ( bas + col );
    float flou = .2 + .6 * max( length( lVector.xz ) - 1.6, 0. );
    float arret = ( 1. - smoothstep( pointLight.decay, pointLight.decay + flou, lVector.y ) ) * ( 1. - smoothstep( pointLight.distance - .5 - flou, pointLight.distance, -lVector.y ) );
    light.color = pointLight.color * teinte * arret / ( d2 + .55 );
    light.visible = ( light.color != vec3( 0.0 ) );
  }`);

  let ombreTex; // ombre de contact sous chaque pièce
  const contact = () => ombreTex ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const g = k.getContext('2d'), d = g.createRadialGradient(64, 64, 20, 64, 64, 64); d.addColorStop(0, 'rgba(0,0,0,.6)'); d.addColorStop(.55, 'rgba(0,0,0,.28)'); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(k); })();

  let haloTex; // lumière d'une ampoule qui baigne le mur tout autour
  const halo = () => haloTex ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 256; const g = k.getContext('2d'), d = g.createRadialGradient(128, 128, 0, 128, 128, 128); for (let i = 0; i <= 10; i++) { const x = i / 10; d.addColorStop(x, `rgba(255,255,255,${(Math.pow(1 - x, 2.1) * .9).toFixed(3)})`); } g.fillStyle = d; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(k); })();

  /* pièce du catalogue → objet en bois. env : reflets au repos ; envMain : reflets en main */
  function monter(p, { env, envMain, q = .55, tours = 80 } = {}) {
    const g = new T.Group(), tour = new T.Group();
    const P = { ...p, g, tour, mats: [], reliefs: [], lampes: [], on: 0, ech: 1 }; g.add(tour);
    p.parts.forEach(([f, b, o, t]) => {
      const e = t.e ?? 1, h = new T.Group(); h.position.set(t.x || 0, t.y || 0, t.z || 0); h.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); Array.isArray(e) ? h.scale.set(...e) : h.scale.setScalar(e); tour.add(h);
      if (typeof f === 'function') return f(h, P);
      const m = materiau(b, { ...o, side: t.abat ? T.DoubleSide : T.FrontSide }), geo = tourner(FORMES[f], { q, tours }), me = new T.Mesh(geo, m);
      me.castShadow = me.receiveShadow = true; h.add(me); P.mats.push(m); P.reliefs.push([m.userData.u.uRelief, o.relief ?? 1]);
      if (t.abat) {
        const H = geo.userData.haut, y = H * .45; m.userData.u.uAmpoule.value.set(0, y, 0);
        const amp = new T.Mesh(new T.SphereGeometry(.2, 20, 14), matiere(P, { color: '#cfc3ae', roughness: .3, emissive: '#fff' })); amp.position.y = y; h.add(amp);
        P.lampes.push({ amp, ou: amp, u: m.userData.u }); P.tete ??= (t.y || 0) + H * e;
      }
    });
    if (p.pose === 'fil') { // le câble part de la tête de la lampe ; P.fil(L) règle sa longueur
      const m = matiere(P, { color: p.couleurFil || '#1b1714', roughness: .8 }), fil = new T.Mesh(new T.CylinderGeometry(.024, .024, 1, 8), m); fil.castShadow = true; tour.add(fil); P.fil = L => { fil.scale.y = L; fil.position.y = P.tete + L / 2; };
      if (P.lampes[0]?.u) poser(tour, new T.CylinderGeometry(.06, .13, .14, 20), matiere(P, { color: '#1b1714', roughness: .6 }), P.tete + .05);
    }
    P.mats.forEach(m => m.envMap = env);
    mesurer(P);
    if (p.pose === 'planche' && !p.debout) { P.sol = new T.Mesh(new T.PlaneGeometry(P.demi * 2.5, 1.9), new T.MeshBasicMaterial({ map: contact(), transparent: true, depthWrite: false })); P.sol.rotation.x = -Math.PI / 2; P.sol.position.y = .012; g.add(P.sol); }
    if (p.halo) { P.lueur = new T.Mesh(new T.PlaneGeometry(p.halo * 2, p.halo * 2), new T.MeshBasicMaterial({ map: halo(), color: '#ff9f4d', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending })); P.lueur.position.set(0, P.haut / 2, .03 - P.z); g.add(P.lueur); }
    // reflet(k, f) : k = en main (0…1), f = force de l'ambiance au repos
    P.reflet = (k, f) => { for (const m of P.mats) { m.envMap = k > .35 ? envMain || env : env; m.envMapIntensity = k > .35 ? B.mel(.25, 1, (k - .35) / .65) : B.mel(f, .25, k / .35); } if (P.sol) P.sol.material.opacity = 1 - k; for (const r of P.reliefs) r[0].value = r[1] * B.mel(.3, 1, k); }; // de loin, un relief plus doux : sinon il scintille
    P.allumer = v => { P.on = v; for (const L of P.lampes) { if (L.u) L.u.uAllume.value = v; L.amp.material.emissive.setRGB(7 * v, 4.8 * v, 2.4 * v); } };
    P.allumer(0);
    return P;
  }
  function mesurer(P) { // encombrement, sans le fil
    let demi = 0, haut = 0; const formes = P.parts.filter(q => typeof q[0] === 'string');
    if (P.dim) [demi, haut] = P.dim;
    else formes.forEach(([f, , , t]) => { const F = FORMES[f], e = t.e ?? 1, ex = Array.isArray(e) ? e[0] : e, ey = Array.isArray(e) ? e[1] : e, r = Math.max(...F.ext.map(q => q[0])), h = Math.max(...F.ext.map(q => q[1])); demi = Math.max(demi, Math.abs(t.x || 0) + (t.rz ? h * .75 : r) * ex); haut = Math.max(haut, (t.y || 0) + (t.rz ? r * 1.4 : h) * ey); });
    if (P.debout) haut = demi * 2; P.demi = demi; P.haut = haut;
    const r = Math.max(...formes.map(([f, , , t]) => { const e = t.e ?? 1; return Math.max(...FORMES[f].ext.map(q => q[0])) * (Array.isArray(e) ? e[0] : e) - (t.z || 0); }));
    P.z ??= P.debout ? .42 : Math.max(P.pose === 'fil' ? 1.4 : 1.1, r + .12); // assez loin du mur pour ne pas y rentrer
  }

  /* planche : dessus à y = 0, fond contre le mur à z = 0, arête avant arrondie de rayon r */
  function planche(L, ep, prof, r = .04, n = 5) {
    const pr = [[0, 0, 0, 1]]; // z, y, nz, ny
    for (let i = 0; i <= n; i++) { const a = Math.PI / 2 * (1 - i / n); pr.push([prof - r + r * Math.cos(a), -r + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 * i / n; pr.push([prof - r + r * Math.cos(a), -ep + r + r * Math.sin(a), Math.cos(a), Math.sin(a)]); }
    pr.push([0, -ep, 0, -1]);
    const P = [], N = [], I = [], x = L / 2;
    pr.forEach(([z, y, nz, ny]) => { P.push(-x, y, z, x, y, z); N.push(0, ny, nz, 0, ny, nz); });
    for (let i = 0; i < pr.length - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    for (const s of [1, -1]) { const b = P.length / 3; P.push(s * x, -ep / 2, prof / 2); N.push(s, 0, 0); pr.forEach(([z, y]) => { P.push(s * x, y, z); N.push(s, 0, 0); }); for (let i = 1; i <= pr.length; i++) { const j = i % pr.length + 1; s > 0 ? I.push(b, b + i, b + j) : I.push(b, b + j, b + i); } }
    const g = new T.BufferGeometry(), k = P.length / 3;
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
    g.setAttribute('aPeau', new T.BufferAttribute(new Float32Array(k), 1)); g.setAttribute('aEp', new T.BufferAttribute(new Float32Array(k).fill(1), 1));
    g.setIndex(I); return g;
  }

  /* répartir des pièces sur une longueur, avec le même vide entre elles */
  function repartir(ps, x0, x1) { const tot = ps.reduce((s, p) => s + p.larg, 0), jeu = (x1 - x0 - tot) / ps.length; let x = x0; for (const p of ps) { p.x = x + (p.larg + jeu) / 2; x += p.larg + jeu; } }
  /* couper une liste en étagères étroites (téléphone) */
  function couper(ps, max) { const out = []; let r = [], w = 0; for (const p of ps) { if (r.length && w + p.larg > max) { out.push(r); r = []; w = 0; } r.push(p); w += p.larg; } if (r.length) out.push(r); return out; }

  Object.assign(BOIS, { PIECES, parId, monter, mesurer, planche, repartir, couper });
})();
