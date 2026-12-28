/* pieces.js — les pièces d'exemple, communes aux trois démos, et de quoi les poser
   sur une étagère : planches, ampoules, lumière arrêtée par l'abat-jour et la planche.
   Tout est inventé (formes, noms, dimensions) en attendant les vraies pièces. */
(() => {
  const T = THREE, B = BOIS, { FORMES, materiau, tourner } = B;

  // parties : [forme, bois, options du bois, { x, y, z, e: échelle, rz, abat: vrai si c'est l'abat-jour }]
  const c = (id, nom, larg, txt, bois, taille, parts, o = {}) => ({ id, nom, larg, txt, bois, taille, parts, ...o });
  const PIECES = [
    c('chevet', 'Chevet', 2.5, 'Pied en noyer, abat-jour en peuplier. Assez bas pour lire sans éblouir.', 'Noyer et peuplier', '20 × 36 cm', [['pied', 'noyer', { graine: 2, moelle: [.9, 0, .2] }, {}], ['cloche', 'peuplier', { graine: 8.4, axe: [.9, .1, .5], moelle: [1.4, 0, .8], noeudsA: [[-.5, .75, 1.05, .16, 0]], stries: .9, transpa: .7 }, { y: 1.75, e: .78, abat: 1 }]]),
    c('champignon', 'Champignon', 3.1, 'Deux pièces seulement, emboîtées à sec.', 'Frêne et olivier', '28 × 27 cm', [['pied', 'frene', { graine: 5, moelle: [1.2, 0, .3] }, { e: .95 }], ['dome', 'olivier', { graine: 2.2, axe: [1, .05, .3], moelle: [.2, 0, 1.2], transpa: 1.0 }, { y: 1.45, e: .72, abat: 1 }]]),
    c('goutte', 'Goutte', 3.0, 'À suspendre au-dessus d’une petite table. Le nœud fait partie du dessin.', 'Peuplier', '27 × 24 cm', [['goutte', 'peuplier', { graine: 3.1, axe: [1, .12, .2], moelle: [.5, 0, 1.9], noeudsA: [[.66, .74, 1.05, .15, 0], [-.75, 1.42, .5, .13, 0]], freq: 9, contraste: .7, stries: .95, transpa: .62 }, { abat: 1 }]], { pend: 1.05 }),
    c('lanterne', 'Lanterne', 2.1, 'Haute et fine, pour un coin sombre.', 'Cerisier', '18 × 31 cm', [['bougeoir', 'brule', { graine: 1 }, { e: [1, .28, 1] }], ['lanterne', 'cerisier', { graine: 6.1, axe: [.1, 1, .05], moelle: [.9, 0, .5], freq: 12, contraste: .8, transpa: .85 }, { y: .42, e: .86, abat: 1 }]]),
    c('noeud', 'Le nœud', 2.8, 'Une branche partait d’ici. En séchant, son cœur est tombé et la fenêtre est restée.', 'Noyer et frêne', '23 × 34 cm', [['pied', 'noyer', { graine: 9, moelle: [1.1, 0, .4] }, { e: [.8, .84, .8] }], ['cone', 'frene', { graine: 5.7, axe: [1, 0, .1], moelle: [.4, 0, -1.7], freq: 10, stries: .5, noeudsA: [[.42, .82, 1.02, .4, .56]], transpa: .68 }, { y: 1.46, e: .88, abat: 1 }]], { face: -.65 }),
    c('galet', 'Galet', 3.0, 'Une veilleuse à poser. Elle éclaire surtout ce qu’il y a dessous.', 'Frêne', '29 × 16 cm', [['galet', 'frene', { graine: 5.7, axe: [1, 0, .1], moelle: [.4, 0, -1.7], freq: 10, transpa: .75 }, { e: .86, y: .03, abat: 1 }]]),
    c('bol', 'Bol du matin', 2.9, 'Celui qu’on prend sans y penser.', 'Noyer', '28 × 12 cm', [['bol', 'noyer', { graine: 1.2, axe: [1, 0, .1], moelle: [0, 0, -.6], rAubier: 1.75 }, { e: .92 }]]),
    c('ecorce', 'Bord d’écorce', 3.5, 'La lèvre suit le contour du tronc. Elle n’est jamais plate, et c’est voulu.', 'If', '32 × 17 cm', [['bolNaturel', 'iff', { graine: 4.4, axe: [1, 0, 0], moelle: [0, .9, 0], rAubier: 1.55 }, { e: .92 }]]),
    c('plat', 'Grand plat', 3.9, 'Pour le fruit ou pour le pain. Se nettoie à l’eau, vite, puis on essuie.', 'Cerisier', '39 cm', [['plat', 'cerisier', { graine: 7.7, axe: [1, .15, 0], moelle: [0, -1.4, .3], freq: 7, contraste: .75, stries: .4 }, { e: .83 }]], { debout: 1 }),
    c('coupe', 'Coupe', 2.8, 'Le pied et la coupe sont dans le même morceau.', 'Prunier', '26 × 15 cm', [['coupe', 'prunier', { graine: 3.3, axe: [1, 0, .2], moelle: [0, -.5, .5], rAubier: 1.9 }, { e: .92 }]]),
    c('moulins', 'Moulins', 1.9, 'Poivre et sel. Le mécanisme se remplace, le bois reste.', 'Noyer, hêtre', '7 × 25 cm', [['moulin', 'noyer', { graine: 6, moelle: [.5, 0, .2] }, { x: -.42 }], ['moulin', 'hetre', { graine: 8, moelle: [.6, 0, .3] }, { x: .42, z: .12, e: .86 }]]),
    c('vase', 'Vase noir', 2.2, 'Brûlé, brossé, huilé. Pour des branches sèches.', 'Frêne brûlé', '20 × 31 cm', [['vase', 'brule', { graine: 2.7, moelle: [.4, 0, .6], relief: 4 }, { e: .9 }]]),
    c('soliflore', 'Soliflore', 1.4, 'Une seule fleur, c’est assez.', 'Olivier', '12 × 26 cm', [['soliflore', 'olivier', { graine: 9.1, axe: [.2, 1, 0], moelle: [.5, 0, .2] }, {}]]),
    c('bougeoirs', 'Bougeoirs', 2.0, 'Une paire, presque jumelle.', 'Hêtre, cerisier', '12 × 17 cm', [['bougeoir', 'cerisier', { graine: 3, moelle: [.6, 0, .4] }, { x: -.46, e: [1, 1.3, 1] }], ['bougeoir', 'hetre', { graine: 5, moelle: [.7, 0, .1] }, { x: .46, z: .22, e: .92 }]]),
    c('boite', 'Boîte', 1.8, 'Le couvercle tient par frottement. Il fait un petit bruit en se fermant.', 'Buis', '16 × 16 cm', [['boite', 'buis', { graine: 4, moelle: [.3, 0, .1] }, {}]]),
    c('toupies', 'Toupies', 2.6, 'Faites avec les chutes. Les enfants en repartent toujours avec une.', 'Ce qui reste', '6 à 11 cm', [['toupie', 'prunier', { graine: 3 }, { x: -.35, rz: .73 }], ['toupie', 'buis', { graine: 5 }, { x: -.12, z: .62, e: .6, rz: -.73 }], ['toupie', 'noyer', { graine: 6 }, { x: .45, z: -.1, e: .86, rz: -.73 }]]),
    c('cepes', 'Deux cèpes', 1.9, 'Personne n’en a besoin. Tout le monde les prend en main.', 'If, hêtre', '10 à 14 cm', [['champignon', 'iff', { graine: 2, moelle: [.2, 0, 0], rAubier: .55 }, { x: -.3, e: 1.05 }], ['champignon', 'hetre', { graine: 7, moelle: [.1, 0, .2] }, { x: .55, z: .3, e: .68 }]]),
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

  /* pièce du catalogue → objet en bois. env : reflets au repos ; envMain : reflets en main */
  function monter(p, { env, envMain, plafond = 4.2, q = .55, tours = 80 } = {}) {
    const g = new T.Group(), tour = new T.Group(), noir = new T.MeshStandardMaterial({ color: '#1b1714', roughness: .6 });
    const P = { ...p, g, tour, mats: [], reliefs: [], lampe: null }; g.add(tour);
    p.parts.forEach(([f, b, o, t]) => {
      const e = t.e ?? 1, m = materiau(b, { ...o, side: t.abat ? T.DoubleSide : T.FrontSide }), geo = tourner(FORMES[f], { q, tours }), me = new T.Mesh(geo, m);
      const h = new T.Group(); h.position.set(t.x || 0, t.y || 0, t.z || 0); h.rotation.z = t.rz || 0; Array.isArray(e) ? h.scale.set(...e) : h.scale.setScalar(e);
      me.castShadow = me.receiveShadow = true; h.add(me); tour.add(h); P.mats.push(m); P.reliefs.push([m.userData.u.uRelief, o.relief ?? 1]);
      if (t.abat) {
        const H = geo.userData.haut, y = H * .45, haut = (t.y || 0) + y * e + (p.pend || 0);
        m.userData.u.uAmpoule.value.set(0, y, 0);
        const amp = new T.Mesh(new T.SphereGeometry(.2, 20, 14), new T.MeshStandardMaterial({ color: '#cfc3ae', roughness: .3, emissive: '#fff', envMap: env })); P.mats.push(amp.material); amp.position.y = y; h.add(amp);
        const pt = new T.PointLight('#fff', 0, plafond - haut, haut + .02); pt.position.y = y; h.add(pt);
        P.lampe = { m, amp, pt, on: 0, u: m.userData.u };
        if (p.pend) { const fil = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 8), noir); fil.castShadow = true; h.add(fil); P.fil = L => { fil.scale.y = L; fil.position.y = H + L / 2; };
          const bague = new T.Mesh(new T.CylinderGeometry(.08, .16, .16, 20), noir); bague.position.y = H + .06; h.add(bague); P.fil(30); }
      }
    });
    noir.envMap = env; P.mats.push(noir);
    mesurer(P);
    if (!p.pend && !p.debout) { P.sol = new T.Mesh(new T.PlaneGeometry(P.demi * 2.5, 1.9), new T.MeshBasicMaterial({ map: contact(), transparent: true, depthWrite: false })); P.sol.rotation.x = -Math.PI / 2; P.sol.position.y = .012; g.add(P.sol); }
    // reflet(k, f) : k = en main (0…1), f = force de l'ambiance au repos
    P.reflet = (k, f) => { for (const m of P.mats) { m.envMap = k > .35 ? envMain || env : env; m.envMapIntensity = k > .35 ? B.mel(.25, 1, (k - .35) / .65) : B.mel(f, .25, k / .35); } if (P.sol) P.sol.material.opacity = 1 - k; for (const r of P.reliefs) r[0].value = r[1] * B.mel(.3, 1, k); }; // de loin, un relief plus doux : sinon il scintille
    P.allumer = v => { const L = P.lampe; if (!L) return; L.on = v; L.u.uAllume.value = v; L.amp.material.emissive.setRGB(7 * v, 4.8 * v, 2.4 * v); };
    P.allumer(0);
    return P;
  }
  function mesurer(P) { // encombrement, sans le fil
    let demi = 0, haut = 0;
    P.parts.forEach(([f, , , t]) => { const F = FORMES[f], e = t.e ?? 1, ex = Array.isArray(e) ? e[0] : e, ey = Array.isArray(e) ? e[1] : e, r = Math.max(...F.ext.map(q => q[0])), h = Math.max(...F.ext.map(q => q[1])); demi = Math.max(demi, Math.abs(t.x || 0) + (t.rz ? h * .75 : r) * ex); haut = Math.max(haut, (t.y || 0) + (t.rz ? r * 1.4 : h) * ey); });
    if (P.debout) haut = demi * 2; P.demi = demi; P.haut = haut;
    const r = Math.max(...P.parts.map(([f, , , t]) => { const e = t.e ?? 1; return Math.max(...FORMES[f].ext.map(q => q[0])) * (Array.isArray(e) ? e[0] : e) - (t.z || 0); }));
    P.z = P.debout ? .42 : Math.max(1.1, r + .12); // assez loin du mur pour ne pas y rentrer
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
