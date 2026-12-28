/* tirette.js — le fil d'interrupteur qui pend sous une lampe suspendue. On le tire (souris ou
   doigt), on le touche, ou on appuie sur Entrée : dans tous les cas, agir() est appelé une fois.
   Comme sur une vraie tirette, ça s'enclenche pendant qu'on tire, pas quand on lâche. */
BOIS.tirette = (th, p, { env, agir, montrer }) => {
  const T = THREE, { calme, borne, lisse, mel, vers, materiau, tourner } = BOIS, cam = th.cam, V = new T.Vector3();
  const HAUT = .9, REPOS = .52, POIRE = .38, COURSE = .4, CRAN = .24; // départ du fil dans l'abat-jour, longueur qui dépasse, hauteur de la poire, course, point où ça s'enclenche

  /* le fil et sa poire tournée, accrochés à la lampe mais pas à ce qui tourne avec elle */
  const g = new T.Group(), mFil = new T.MeshStandardMaterial({ color: '#eadfc6', roughness: .9 }), mBois = materiau('cerisier', { graine: 4.2, moelle: [.3, 0, .2], freq: 9 });
  const fil = new T.Mesh(new T.CylinderGeometry(.022, .022, 1, 8), mFil), forme = { genre: 'plein', ext: [[0, 0], [.36, .05], [.6, .36], [.62, .62], [.42, 1.06], [.2, 1.38], [.15, 1.54], [0, 1.58]] };
  const poire = new T.Mesh(tourner(forme, { q: .5, tours: 40 }), mBois); poire.scale.setScalar(POIRE / 1.58);
  for (const m of [fil, poire]) { m.castShadow = m.receiveShadow = true; g.add(m); } for (const m of [mFil, mBois]) { m.envMap = env; p.mats.push(m); }
  g.position.y = HAUT; p.g.add(g);

  /* le bouton invisible posé sur le fil */
  const b = document.createElement('button'); b.type = 'button'; b.className = 'piece tirette'; p.btn.after(b);
  let x = 0, vx = 0, a = calme ? 0 : .3, va = 0; // allongement et balancement, avec leurs vitesses ; il balance un peu à l'arrivée
  let main = null, seul = false, fait = false, glisse = false; // main : où le doigt emmène le fil ; seul : le fil se tire tout seul (clic, clavier)
  const unite = () => 2 * cam.userData.demiH / th.h; // un pixel, en unités de la scène
  const tirer = () => { if (calme) return agir(); seul = true; fait = false; };
  b.onpointerdown = e => { if (e.button) return; b.setPointerCapture(e.pointerId); main = { x0: e.clientX, y0: e.clientY, x: 0, a: 0 }; seul = fait = glisse = false; };
  b.onpointermove = e => { if (!main) return; const dx = e.clientX - main.x0, dy = e.clientY - main.y0, u = unite(); if (Math.hypot(dx, dy) > 5) glisse = true; main.x = borne(dy * u, 0, COURSE); main.a = borne(Math.atan2(dx * u, HAUT + REPOS + POIRE / 2), -.45, .45); };
  b.onpointerup = b.onpointercancel = () => { main = null; };
  b.onclick = e => { if (!e.detail || !glisse) tirer(); }; // detail vaut 0 au clavier ; après un vrai geste, le clic ne compte pas
  b.onpointerenter = e => { if (e.pointerType === 'mouse' && !calme && !main) va += .9; };
  b.onfocus = () => { if (b.matches(':focus-visible')) montrer?.(p); };

  const px = (X, Y, Z) => { V.set(X, Y, Z).project(cam); return [(V.x + 1) / 2 * th.w, (1 - V.y) / 2 * th.h]; };
  function image(dt) { // à appeler après avoir placé la lampe
    if (main || seul) {
      const a0 = a; x = seul ? vers(x, .3, 12, dt) : vers(x, main.x, 35, dt); vx = 0; if (main) { a = vers(a, main.a, 25, dt); va = calme ? 0 : borne((a - a0) / dt, -3, 3); }
      if (x < .1) fait = false; else if (x > CRAN && !fait) { fait = true; if (seul) { seul = false; va += 1.1; } agir(); }
    } else for (let i = 0; i < 2; i++) { const h = dt / 2; vx += (-320 * x - 20 * vx) * h; x = Math.max(x + vx * h, -.07); }
    if (!main) { va += (-34 * a - 1.3 * va) * dt; a = calme ? 0 : a + va * dt; }
    const k = lisse(0, 1, p.et.l), L = HAUT + mel(REPOS, th.w < 761 ? .2 : .32, k) + x; // en main, le fil est plus court pour tenir dans l'écran…
    p.fil(p.long + 3 * k); // … et celui du plafond plus long, pour sortir par le haut
    g.rotation.z = a; fil.scale.y = L; fil.position.y = -L / 2; poire.position.y = -L - POIRE * .96; p.g.position.y -= Math.max(x, 0) * .12 * (1 - k);
    b.style.visibility = p.loin ? 'hidden' : ''; if (p.loin && document.activeElement !== b) return;
    const [xc, y0] = px(p.x, p.y, p.z), y1 = px(p.x, p.y - REPOS - POIRE - .14, p.z)[1], l = Math.max(44, .7 / unite()), H = Math.max(44, y1 - y0);
    b.style.transform = `translate(${(xc - l / 2).toFixed(1)}px,${y0.toFixed(1)}px)`; b.style.width = l.toFixed(1) + 'px'; b.style.height = H.toFixed(1) + 'px';
  }
  return { btn: b, tirer, image, get etat() { return { x, a }; } };
};
