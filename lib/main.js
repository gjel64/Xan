/* main.js — prendre une pièce du mur en main, la tourner, la reposer.
   Chaque pièce a un vrai bouton posé par-dessus son image : souris, doigt et clavier
   passent par le même chemin. À l'accueil, c'est un lien vers le mur de sa catégorie. */
BOIS.mains = (th, { zone, fiche, prof = 2.4, ep = .4, recul = 9, part = .62 }) => {
  const T = THREE, { calme, lisse, mel, vers } = BOIS, cam = th.cam, V = new T.Vector3();
  zone = document.querySelector(zone); fiche = document.querySelector(fiche);
  const M = { liste: [], liens: false, prise: null, survol: null, k: 0, inscrire, changer, prendre, poser, image };
  fiche.innerHTML = '<h2></h2><p></p><dl><dt>Bois</dt><dd></dd><dt>Taille</dt><dd></dd></dl><p class="prix"></p><div class="ligne"><a class="demander">La demander</a><button type="button" class="suivante">La suivante</button><button type="button" class="poser">Reposer</button></div>';
  fiche.setAttribute('aria-live', 'polite'); const q = s => fiche.querySelector(s), dd = fiche.querySelectorAll('dd');
  const plan = document.createElement('div'); plan.id = 'plan'; plan.hidden = true; plan.style.cssText = 'position:fixed;inset:0;z-index:7;cursor:grab;touch-action:none'; document.body.append(plan);

  // une pièce vient d'être fabriquée : lui donner son bouton, et son lien si elle représente une catégorie
  function inscrire(p, mur) {
    p.et = { l: 0, a: 0, va: 0, h: 0 };
    const b = p.btn = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `${p.nom}, ${p.bois}, ${p.taille}, ${p.prix}`); b.onclick = () => prendre(p);
    if (mur) { const a = p.lien = document.createElement('a'); a.href = '#' + mur.id; a.setAttribute('aria-label', mur.nom); }
    for (const x of [b, p.lien]) { if (!x) continue; x.className = 'piece';
      x.onpointerenter = e => { if (e.pointerType === 'mouse') M.survol = p; }; x.onpointerleave = () => { if (M.survol === p) M.survol = null; };
      x.onfocus = () => { if (x.matches(':focus-visible')) { M.montrer?.(p); if (M.liens) M.survol = p; } }; x.onblur = () => { if (M.survol === p) M.survol = null; }; }
  }
  // changer de mur : d'autres pièces, d'autres boutons
  function changer(liste, liens) {
    if (M.prise) { M.prise = null; fiche.classList.remove('la'); plan.hidden = true; zone.inert = false; }
    M.survol = null; M.k = 0; M.liste = liste; M.liens = liens; liste.forEach((p, i) => { p.rang = i; Object.assign(p.et, { l: 0, a: 0, va: 0, h: 0 }); });
    zone.replaceChildren(...liste.flatMap(p => [liens ? p.lien : p.btn, ...(p.extra ? [p.extra] : [])]));
  }

  let y0 = 0;
  function prendre(p) {
    M.prise = p; M.survol = null; y0 = scrollY; p.et.va = 0;
    q('h2').textContent = p.nom; q('p').textContent = p.txt; q('dt').textContent = p.quoi || 'Bois'; q('.poser').textContent = p.pose === 'planche' ? 'Reposer' : 'Raccrocher'; dd[0].textContent = p.bois; dd[1].textContent = p.taille; q('.prix').textContent = p.prix;
    q('.demander').href = `mailto:${BOIS.CONTACT.mail}?subject=` + encodeURIComponent(p.nom);
    fiche.classList.add('la'); plan.hidden = false; zone.inert = true;
    setTimeout(() => M.prise && q('.poser').focus({ preventScroll: true }), 80);
  }
  function poser() { const p = M.prise; if (!p) return; M.prise = null; fiche.classList.remove('la'); plan.hidden = true; zone.inert = false; p.btn.focus({ preventScroll: true }); }
  const voisine = d => prendre(M.liste[(M.prise.rang + d + M.liste.length) % M.liste.length]);
  q('.poser').onclick = poser; q('.suivante').onclick = () => { voisine(1); };
  addEventListener('keydown', e => { if (!M.prise) return; if (e.key === 'Escape') poser(); else if (e.key === 'ArrowRight') voisine(1); else if (e.key === 'ArrowLeft') voisine(-1); });
  addEventListener('scroll', () => { if (M.prise && Math.abs(scrollY - y0) > 140) poser(); }, { passive: true });
  let gl = null;
  plan.onpointerdown = e => { gl = { x: e.clientX, d: 0 }; plan.setPointerCapture(e.pointerId); plan.style.cursor = 'grabbing'; };
  plan.onpointermove = e => { if (!gl || !M.prise) return; const dx = e.clientX - gl.x; gl.x = e.clientX; gl.d += Math.abs(dx); M.prise.et.va = dx * .5; };
  plan.onpointerup = plan.onpointercancel = () => { plan.style.cursor = 'grab'; if (gl && gl.d < 4) poser(); gl = null; };

  const px = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * th.w, (1 - V.y) / 2 * th.h]; };
  function image(dt) {
    cam.updateMatrixWorld(); M.k = vers(M.k, M.prise ? 1 : 0, calme ? 60 : 5, dt);
    const port = th.w < 761, hv = 2 * recul * Math.tan(cam.fov * Math.PI / 360), wv = hv * cam.aspect;
    zone.style.opacity = Math.max(1 - M.k * 1.6, 0).toFixed(2);
    for (const p of M.liste) {
      const e = p.et, tenue = M.prise === p, s = M.survol === p && !M.prise ? 1 : 0;
      e.l = vers(e.l, tenue ? 1 : 0, calme ? 60 : 5, dt); if (!tenue && e.l < .001) e.l = 0; e.h = vers(e.h, s, 9, dt);
      if (tenue) { e.va = vers(e.va, calme ? 0 : .45, 2.2, dt); e.a += e.va * dt; } else if (s && !calme && p.pose !== 'mur') e.a += dt * .9; else e.a = vers(e.a, Math.round(e.a / (Math.PI * 2)) * Math.PI * 2, 4, dt); // vissée au mur, une applique ne tourne pas
      const k = lisse(0, 1, e.l), taille = Math.min(hv * (port ? .42 : part) / p.haut, wv * (port ? .78 : .42) / (p.demi * 2)), g = p.g, leve = p.pose === 'planche' ? .1 : 0;
      V.set(port ? 0 : -wv * .17, port ? hv * .19 : 0, -recul).applyMatrix4(cam.matrixWorld); V.y -= (p.debout ? .25 : p.haut / 2) * taille;
      g.position.set(mel(p.x, V.x, k), mel(p.y + e.h * leve, V.y, k), mel(p.z + e.h * .14, V.z, k)); g.scale.setScalar(mel(p.ech, taille, k));
      p.tour.rotation.set(p.debout ? mel(1.36, 1.0, k) : mel(0, .15, k), 0, 0); if (p.debout) p.tour.position.y = mel(p.demi, .25, k); p.tour.rotateY(e.a + (p.face || 0));
      // le bouton suit l'image de la pièce, et prend avec lui ce qui est écrit dessous
      const b = M.liens ? p.lien : p.btn, loin = Math.abs(p.y + 1.5 - cam.position.y) > cam.userData.demiH + 3 || Math.abs(p.x - cam.position.x) > cam.userData.demiH * cam.aspect + 3;
      p.loin = loin; b.style.visibility = loin ? 'hidden' : '';
      if (loin && document.activeElement !== b) continue;
      const D = p.demi * p.ech; let [xa, ya] = px(p.x - D, p.y + p.haut * p.ech, p.z), [xb, yb] = px(p.x + D, p.y, p.pose === 'planche' ? prof : p.z);
      if (p.ecrit) { const [x, y, w, h] = p.ecrit, [xc, yc] = px(x - w / 2, y - h / 2, 0), [xd] = px(x + w / 2, y, 0); xa = Math.min(xa, xc); xb = Math.max(xb, xd); yb = Math.max(yb, yc); }
      b.style.transform = `translate(${xa.toFixed(1)}px,${ya.toFixed(1)}px)`; b.style.width = (xb - xa).toFixed(1) + 'px'; b.style.height = Math.max(yb - ya, 24).toFixed(1) + 'px';
    }
  }
  return M;
};
