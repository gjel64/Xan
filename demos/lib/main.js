/* main.js — prendre une pièce de l'étagère en main, la tourner, la reposer.
   Chaque pièce a un vrai bouton posé par-dessus son image : souris, doigt et clavier
   passent par le même chemin. Chaque démo garde son propre dessin. */
BOIS.mains = (th, { pieces, zone, fiche, prof = 2.4, ep = .4, recul = 9, part = .62, nomCache, enPrise }) => {
  const T = THREE, { calme, lisse, mel, vers, borne } = BOIS, cam = th.cam, V = new T.Vector3();
  zone = document.querySelector(zone); fiche = document.querySelector(fiche);
  const M = { prise: null, survol: null, k: 0, prendre, poser, image };
  fiche.innerHTML = '<h2></h2><p></p><dl><dt>Bois</dt><dd></dd><dt>Taille</dt><dd></dd></dl><div class="ligne"><a class="demander">La demander</a><button type="button" class="suivante">La suivante</button><button type="button" class="poser">Reposer</button></div>';
  fiche.setAttribute('aria-live', 'polite'); const q = s => fiche.querySelector(s), dd = fiche.querySelectorAll('dd');
  const plan = document.createElement('div'); plan.id = 'plan'; plan.hidden = true; plan.style.cssText = 'position:fixed;inset:0;z-index:7;cursor:grab;touch-action:none'; document.body.append(plan);

  pieces.forEach((p, i) => {
    p.et = { l: 0, a: 0, va: 0, h: 0 }; p.rang = i;
    const b = p.btn = document.createElement('button'); b.type = 'button'; b.className = 'piece'; b.innerHTML = `<span>${p.nom}</span>`;
    b.setAttribute('aria-label', `${p.nom}, ${p.bois}, ${p.taille}`);
    b.onclick = () => prendre(p); b.onpointerenter = e => { if (e.pointerType === 'mouse') M.survol = p; }; b.onpointerleave = () => { if (M.survol === p) M.survol = null; };
    b.onfocus = () => { if (b.matches(':focus-visible')) M.montrer?.(p); };
    zone.append(b);
  });

  let y0 = 0;
  function prendre(p) {
    M.prise = p; M.survol = null; y0 = scrollY; p.et.va = 0;
    q('h2').textContent = p.nom; q('p').textContent = p.txt; dd[0].textContent = p.bois; dd[1].textContent = p.taille;
    q('.demander').href = 'mailto:bonjour@exemple.fr?subject=' + encodeURIComponent(p.nom);
    fiche.classList.add('la'); plan.hidden = false; zone.inert = true; enPrise?.(p);
    setTimeout(() => M.prise && q('.poser').focus({ preventScroll: true }), 80);
  }
  function poser() { const p = M.prise; if (!p) return; M.prise = null; fiche.classList.remove('la'); plan.hidden = true; zone.inert = false; p.btn.focus({ preventScroll: true }); enPrise?.(null); }
  const voisine = d => prendre(pieces[(M.prise.rang + d + pieces.length) % pieces.length]);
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
    for (const p of pieces) {
      const e = p.et, tenue = M.prise === p, s = M.survol === p && !M.prise ? 1 : 0;
      e.l = vers(e.l, tenue ? 1 : 0, calme ? 60 : 5, dt); if (!tenue && e.l < .001) e.l = 0; e.h = vers(e.h, s, 9, dt);
      if (tenue) { e.va = vers(e.va, calme ? 0 : .45, 2.2, dt); e.a += e.va * dt; } else if (s && !calme) e.a += dt * .9; else e.a = vers(e.a, Math.round(e.a / (Math.PI * 2)) * Math.PI * 2, 4, dt);
      const k = lisse(0, 1, e.l), taille = Math.min(hv * (port ? .42 : part) / p.haut, wv * (port ? .78 : .42) / (p.demi * 2)), g = p.g;
      V.set(port ? 0 : -wv * .17, port ? hv * .19 : 0, -recul).applyMatrix4(cam.matrixWorld); V.y -= (p.debout ? .25 : p.haut / 2) * taille;
      g.position.set(mel(p.x, V.x, k), mel(p.y + e.h * .1, V.y, k), mel(p.z + e.h * .14, V.z, k)); g.scale.setScalar(mel(1, taille, k));
      p.tour.rotation.set(p.debout ? mel(1.36, 1.0, k) : mel(0, .15, k), 0, 0); if (p.debout) p.tour.position.y = mel(p.demi, .25, k); p.tour.rotateY(e.a + (p.face || 0));
      // le bouton suit l'image de la pièce
      const loin = Math.abs(p.y + 1.5 - cam.position.y) > cam.userData.demiH + 3 || Math.abs(p.x - cam.position.x) > cam.userData.demiH * cam.aspect + 3;
      p.loin = loin; p.btn.style.visibility = loin ? 'hidden' : '';
      if (loin && !(document.activeElement === p.btn)) continue;
      const [xa, ya] = px(p.x - p.demi, p.y + p.haut, p.z), pied = p.y - (p.pend || 0), [xb, yb] = px(p.x + p.demi, pied, prof), [xc, yc] = px(p.x, pied - ep, prof), st = p.btn.style;
      st.transform = `translate(${xa.toFixed(1)}px,${ya.toFixed(1)}px)`; st.width = (xb - xa).toFixed(1) + 'px'; st.height = Math.max(yb - ya, 24).toFixed(1) + 'px'; st.setProperty('--x', (xc - xa).toFixed(1) + 'px'); st.setProperty('--u', (yc - yb).toFixed(2) + 'px');
      p.ecran = [xc, yb, yc - yb];
      p.btn.firstChild.style.opacity = yb < 58 || nomCache?.(p) ? 0 : 1; // pas de nom sous le menu
      p.btn.classList.toggle('vu', M.survol === p);
    }
  }
  return M;
};
