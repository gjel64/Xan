/* bois.js — le moteur : bois, formes tournées, rendu (three.js r170 dans three.bundle.js)
   Unité : 1 = 10 cm. Une pièce = un profil (rayon, hauteur) que l'on fait tourner,
   comme sur le tour. Le bois est une texture « pleine » : les cernes, les nœuds et
   l'aubier existent dans le volume, la forme ne fait que les révéler. */
(() => {
  const T = THREE;

  /* ---------- Essences ---------- */
  const E = (clair, fonce, aubier, o = {}) => ({
    clair, fonce, aubier,
    freq: 9, contraste: .6, onde: .5, fibre: .3, pores: .2, rAubier: 99, stries: .15, brillance: .5, ...o
  });
  const ESSENCES = {
    peuplier: E('#ead8b4', '#b98f58', '#f1e4c8', { freq: 7, contraste: .5, onde: .75, stries: .3 }),
    frene:    E('#e2c79a', '#a9783f', '#ecd9b4', { freq: 8, contraste: .85, onde: .45, pores: .55 }),
    noyer:    E('#8d6140', '#3c2416', '#c9a274', { freq: 8, contraste: .7, onde: .7, pores: .4, stries: .5 }),
    olivier:  E('#cf9f58', '#54321a', '#e6c88d', { freq: 7, contraste: .9, onde: 1.5, stries: .75, pores: .05, brillance: .38 }),
    cerisier: E('#bd7a4c', '#83452a', '#e0b98a', { freq: 10, contraste: .5, onde: .5, pores: .1, brillance: .42 }),
    hetre:    E('#dcb287', '#b07c50', '#e6c7a2', { freq: 11, contraste: .35, onde: .3, pores: .35 }),
    buis:     E('#e3be74', '#b98a3f', '#ecd195', { freq: 16, contraste: .35, onde: .4, pores: 0, brillance: .36 }),
    iff:      E('#b9632f', '#7c3818', '#f0d8a4', { freq: 13, contraste: .6, onde: .9, rAubier: 2.1, pores: 0, brillance: .38 }),
    prunier:  E('#b0683f', '#5a2a27', '#e2bf8c', { freq: 9, contraste: .75, onde: 1.0, stries: .6, pores: .05, brillance: .4 }),
    brule:    E('#26211e', '#0c0a09', '#2b2522', { freq: 8, contraste: .9, onde: .45, pores: .7, brillance: .62 }),
  };

  /* ---------- GLSL : le bois plein ---------- */
  const GLSL = /* glsl */`
  uniform vec3 uClair,uFonce,uAubier; uniform vec4 uVeine; uniform vec4 uExtra;
  uniform mat3 uTronc; uniform vec3 uMoelle; uniform vec4 uNoeud[3];
  float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float f3(vec3 p){return .54*n3(p)+.29*n3(p*2.03+7.1)+.17*n3(p*4.1+3.7);}
  struct Bois{vec3 col;float dens;float trou;float grain;};
  Bois bois(vec3 p){
    Bois b; float s=uExtra.w;
    vec3 q=uTronc*p+uMoelle;
    vec3 lo=vec3(q.x,q.y*.38,q.z)*.8;
    q.x+=(f3(lo+s)-.5)*uVeine.z; q.z+=(f3(lo+s+41.)-.5)*uVeine.z;
    q.xz+=(n3(vec3(q.x*3.,q.y*.9,q.z*3.)+s)-.5)*.07;
    float R=length(q.xz), champ=R, noeud=0., ecorce=0., flamme=0.; b.trou=9.;
    for(int i=0;i<3;i++){ vec4 k=uNoeud[i]; if(k.z>0.){
      vec3 dir=normalize(vec3(cos(k.y),.22,sin(k.y)));
      vec3 v=q-vec3(0.,k.x,0.); float t=max(dot(v,dir),0.);
      vec3 e=v-dir*t; float d=length(e*vec3(1.,.62,1.));
      d*=.74+.52*n3(q*3.6+s);
      float rad=k.z*(.3+.7*smoothstep(0.,2.4,t));
      champ+=exp(-pow(d/(rad*2.6),2.))*rad*1.7;
      float dans=1.-smoothstep(rad*.72,rad,d);
      champ=mix(champ,d*2.2,dans);
      noeud=max(noeud,dans);
      ecorce=max(ecorce,smoothstep(rad*1.5,rad*1.02,d)*smoothstep(rad*.55,rad*.9,d));
      float lat=length(e.xz), ax=abs(e.y);
      flamme=max(flamme,exp(-pow(lat/(rad*1.15),2.))*exp(-ax/(rad*4.5))*(.35+.9*n3(vec3(q.x*9.,q.y*.7,q.z*9.)+s)));
      b.trou=min(b.trou,d/rad-k.w);
    }}
    float u=champ*uVeine.x+n3(vec3(champ*1.7+s,3.,s))*2.6;
    float fw=fwidth(u), id=floor(u), f=u-id;
    float an=smoothstep(.08,.86,f)*(1.-smoothstep(1.-clamp(fw*1.6,.1,.5),1.,f))*(.5+.9*h3(vec3(id,s,1.)));
    an=mix(an,.42,smoothstep(.3,1.2,fw));
    float px=length(fwidth(q))+1e-5;
    float fin=1.-smoothstep(.006,.03,px);
    float fib=n3(vec3(q.x*34.,q.y*1.3,q.z*34.))*.6+n3(vec3(q.x*88.,q.y*3.,q.z*88.))*.4;
    fib=mix(.5,fib,fin);
    float tres=1.-smoothstep(.0012,.006,px); // de tout près : les fibres une à une
    if(tres>0.) fib=mix(fib,fib*.55+.45*n3(vec3(q.x*260.,q.y*7.,q.z*260.))+.18*(n3(vec3(q.x*620.,q.y*22.,q.z*620.))-.5),tres);
    float po=smoothstep(.66,.86,n3(vec3(q.xz*64.,q.y*4.5)))*(1.-f*.7)*uExtra.x*fin;
    float st=smoothstep(.5,.82,f3(vec3(q.x*1.1,q.y*.14,q.z*1.1)+s*2.3))*uExtra.z+flamme*.75;
    float m=clamp(an*uVeine.y+(fib-.5)*uVeine.w*1.6+st*.8,0.,1.);
    vec3 c=mix(uClair,uFonce,m);
    float aub=smoothstep(uExtra.y-.06,uExtra.y+.06,R+(n3(q*2.)-.5)*.3);
    c=mix(c,uAubier*(1.-.22*an),aub);
    c*=.86+.28*f3(q*.55+s);
    c*=1.-.45*po;
    c=mix(c,uFonce*(.5+.4*an),noeud*.8);
    c=mix(c,uFonce*.22,ecorce*.6);
    b.col=c; b.grain=fib*.5+an*.35-po*.6;
    b.dens=.3+an*uVeine.y*.75+st*1.3+noeud*1.3+ecorce*2.+(fib-.5)*.55+po*.2-aub*.1;
    return b;
  }`;

  /* ---------- Orientation du tronc dans la pièce ---------- */
  function repere(axe) {
    const q = new T.Quaternion().setFromUnitVectors(new T.Vector3(...axe).normalize(), new T.Vector3(0, 1, 0));
    return new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q));
  }
  function uniformesBois(nom, o = {}) {
    const e = { ...ESSENCES[nom], ...o };
    const nd = (o.noeuds || []).map(n => new T.Vector4(...n));
    // noeudsA : [x, y, z, rayon, trou] → un nœud qui débouche à cet endroit de la pièce
    (o.noeudsA || []).forEach(([x, y, z, r, t = 0]) => {
      const q = new T.Vector3(x, y, z).applyMatrix3(repere(o.axe || [0, 1, 0])).add(new T.Vector3(...(o.moelle || [.25, 0, .15])));
      nd.push(new T.Vector4(q.y - .22 * Math.hypot(q.x, q.z), Math.atan2(q.z, q.x), r, t));
    });
    while (nd.length < 3) nd.push(new T.Vector4(0, 0, 0, 0));
    return {
      uClair: { value: new T.Color(e.clair) }, uFonce: { value: new T.Color(e.fonce) }, uAubier: { value: new T.Color(e.aubier) },
      uVeine: { value: new T.Vector4(e.freq, e.contraste, e.onde, e.fibre) },
      uExtra: { value: new T.Vector4(e.pores, e.rAubier, e.stries, o.graine ?? 1.7) },
      uTronc: { value: repere(o.axe || [0, 1, 0]) },
      uMoelle: { value: new T.Vector3(...(o.moelle || [.25, 0, .15])) },
      uNoeud: { value: nd },
      uRug: { value: e.brillance },
      uAllume: { value: 0 }, uAmpoule: { value: new T.Vector3(0, 1, 0) },
      uTranspa: { value: o.transpa ?? 1 }, uRelief: { value: o.relief ?? 1 },
    };
  }

  /* Matériau three.js : PBR + bois plein + lumière qui traverse la paroi.
     attributs attendus : aPeau (0 dehors → 1 dedans), aEp (épaisseur de paroi) */
  function materiau(nom, o = {}) {
    const u = uniformesBois(nom, o);
    const m = new T.MeshPhysicalMaterial({ roughness: .5, metalness: 0, clearcoat: o.cire ?? .12, clearcoatRoughness: .45, side: o.side ?? T.FrontSide });
    m.userData.u = u;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u, o.uniformes || {});
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>
          attribute float aPeau; attribute float aEp; varying vec3 vP; varying vec3 vNo; varying float vPeau; varying float vEp; ${o.vsDecl || ''}`)
        .replace('#include <beginnormal_vertex>', `${o.vsNormal || 'vec3 objectNormal=vec3(normal);'}`)
        .replace('#include <begin_vertex>', `${o.vsPos || 'vec3 transformed=vec3(position); vPeau=aPeau; vEp=aEp;'} vP=transformed; vNo=objectNormal;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vP; varying vec3 vNo; varying float vPeau; varying float vEp;
          uniform float uRug,uAllume,uTranspa,uRelief; uniform vec3 uAmpoule; ${GLSL} ${o.fsDecl || ''}`)
        .replace('#include <color_fragment>', `${o.fsAvant || ''}
          Bois bo=bois(${o.fsP || 'vP'}); if(bo.trou<0.) discard; diffuseColor.rgb=bo.col; ${o.fsCouleur || ''}`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=clamp(uRug+(.5-bo.grain)*.22,.12,1.);`)
        .replace('#include <normal_fragment_maps>', `
          { vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
            float g=bo.grain; vec2 dg=vec2(dFdx(g),dFdy(g))*.012*uRelief, lg=vec2(length(px),length(py))+1e-6; dg=clamp(dg/lg,-.16,.16)*lg;
            vec3 r1=cross(py,normal),r2=cross(normal,px); float det=dot(px,r1);
            normal=normalize(abs(det)*normal-sign(det)*(dg.x*r1+dg.y*r2)); }`)
        .replace('#include <emissivemap_fragment>', `
          if(uAllume>0.){
            vec3 L=uAmpoule-vP; float d2=dot(L,L); vec3 l=L/sqrt(d2); vec3 no=normalize(vNo);
            float od=max(vEp,.02)*26.*max(bo.dens,.05)/uTranspa;
            vec3 passe=exp(-od*vec3(.55,1.5,3.6));
            float face=.38+.62*clamp(dot(-l,no),0.,1.);
            vec3 dehors=vec3(1.,.70,.40)*passe*face/(d2*.55+.75)*2.1;
            float fi=.45+.55*clamp(dot(l,no),0.,1.);
            vec3 dedans=bo.col*vec3(1.,.74,.42)*fi/(d2+.2)*2.4;
            totalEmissiveRadiance+=uAllume*mix(dehors,dedans,smoothstep(.35,.65,vPeau));
          }`);
      if (o.apres) o.apres(sh);
    };
    m.customProgramCacheKey = () => 'bois' + (o.cle || '');
    return m;
  }

  /* ---------- Profils ---------- */
  // points de contrôle [r, y, coin?] → polyligne dense
  function courbe(pts, n = 40) {
    const out = []; let seg = [];
    const vide = () => {
      if (seg.length === 2) for (let i = 0; i <= n / 3; i++) { const t = i / (n / 3 | 0); if (t <= 1) out.push([seg[0][0] + (seg[1][0] - seg[0][0]) * t, seg[0][1] + (seg[1][1] - seg[0][1]) * t]); }
      else if (seg.length > 2) {
        const c = new T.CatmullRomCurve3(seg.map(p => new T.Vector3(p[0], p[1], 0)), false, 'centripetal');
        const k = n / 2.2 * (seg.length - 1) | 0;
        for (let i = 0; i <= k; i++) { const v = c.getPoint(i / k); out.push([Math.max(v.x, 0), v.y]); }
      }
    };
    pts.forEach((p, i) => { seg.push(p); if (p[2] && i > 0 && i < pts.length - 1) { vide(); seg = [p]; } });
    vide();
    return out.filter((p, i) => !i || Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]) > 1e-5);
  }
  function reechantillonne(p, n) {
    const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const tot = L[L.length - 1], out = []; let j = 0;
    for (let i = 0; i < n; i++) {
      const d = tot * i / (n - 1); while (j < p.length - 2 && L[j + 1] < d) j++;
      const t = L[j + 1] - L[j] > 1e-9 ? Math.min((d - L[j]) / (L[j + 1] - L[j]), 1) : 0;
      out.push([p[j][0] + (p[j + 1][0] - p[j][0]) * t, p[j][1] + (p[j + 1][1] - p[j][1]) * t]);
    }
    return out;
  }
  function decale(p, ep) { // décale une polyligne vers l'axe
    return p.map((_, i) => {
      const a = p[Math.max(i - 1, 0)], b = p[Math.min(i + 1, p.length - 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      return [Math.max(p[i][0] - dy / l * ep, 0), p[i][1] + dx / l * ep];
    });
  }
  function levre(a, b, n) { // demi-rond entre l'extérieur a et l'intérieur b
    const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ux = a[0] - cx, uy = a[1] - cy;
    return Array.from({ length: n }, (_, i) => { const t = Math.PI * (i + 1) / (n + 1), c = Math.cos(t), s = Math.sin(t); return [cx + ux * c - uy * s, cy + uy * c + ux * s]; });
  }

  /* pièce → boucle de points : extérieur, lèvre, intérieur, fermeture (même découpage
     pour toutes les pièces : c'est ce qui permet de passer d'une forme à l'autre) */
  function boucle(def, q = 1) {
    const nE = 130 * q | 0, nL = 12 * q | 0, nI = 100 * q | 0, nF = 14 * q | 0;
    const ext = reechantillonne(courbe(def.ext), nE);
    const fin = ext[nE - 1]; let L, I, F;
    if (def.genre === 'plein') {
      L = Array(nL).fill([0, fin[1]]); I = Array(nI).fill([0, fin[1]]); F = Array(nF).fill([0, fin[1]]);
    } else if (def.genre === 'ouvert') {
      I = reechantillonne(decale(ext, def.ep), nI).reverse();
      L = levre(fin, I[0], nL); F = levre(I[nI - 1], ext[0], nF);
    } else {
      let int;
      if (def.int) int = courbe(def.int);
      else {
        const o = decale(ext, def.ep).filter(p => p[1] > ext[0][1] + def.ep * 1.6);
        int = [[0, ext[0][1] + def.ep * 1.5], ...o.filter(p => p[0] > .12)];
      }
      I = reechantillonne(int, nI).reverse();
      L = levre(fin, I[0], nL); F = Array(nF).fill([0, I[nI - 1][1]]);
    }
    const blocs = [ext, L, I, F], pts = [], nor = [], peau = [], ep = [];
    blocs.forEach((B, b) => B.forEach((p, i) => {
      const prev = i ? B[i - 1] : (b === 1 ? ext[nE - 1] : b === 3 && def.genre === 'ouvert' ? I[nI - 1] : B[0]);
      const next = i < B.length - 1 ? B[i + 1] : (b === 1 ? I[0] : b === 3 && def.genre === 'ouvert' ? ext[0] : B[i]);
      let dx = next[0] - prev[0], dy = next[1] - prev[1], l = Math.hypot(dx, dy);
      let n = l > 1e-7 ? [dy / l, -dx / l] : (b === 2 ? [0, 1] : [0, b ? 1 : -1]);
      pts.push(p); nor.push(n);
      peau.push(b === 0 ? 0 : b === 1 ? (i + 1) / (nL + 1) : b === 2 ? 1 : def.genre === 'ouvert' ? 1 - (i + 1) / (nF + 1) : 1);
      ep.push(def.ep ? def.ep * (def.epVar ? def.epVar(p[1]) : 1) : 1);
    }));
    return { pts, nor, peau, ep, haut: Math.max(...pts.map(p => p[1])), rmax: Math.max(...pts.map(p => p[0])) };
  }

  /* pièce → géométrie statique */
  function tourner(def, { q = .6, tours = 96 } = {}) {
    const B = boucle(def, q), M = B.pts.length, S = tours;
    const pos = new Float32Array(M * (S + 1) * 3), nor = new Float32Array(pos.length), pe = new Float32Array(M * (S + 1)), ep = new Float32Array(pe.length), idx = [];
    for (let i = 0; i < M; i++) for (let j = 0; j <= S; j++) {
      const a = j / S * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = i * (S + 1) + j, [r, y] = B.pts[i], [nr, ny] = B.nor[i];
      let yy = y; // bord naturel : la lèvre suit l'écorce
      if (def.bord) { const w = Math.pow(Math.max(y / B.haut, 0), 2.2); yy = y + w * def.bord * (Math.cos(2 * a) + .28 * Math.sin(3 * a + 1) + .12 * Math.sin(7 * a) + .06 * Math.sin(17 * a + 2)); }
      pos.set([r * c, yy, r * s], k * 3); nor.set([nr * c, ny, nr * s], k * 3); pe[k] = B.peau[i]; ep[k] = B.ep[i];
      if (i < M - 1 && j < S) { const A = k, D = k + S + 1; idx.push(A, D, A + 1, A + 1, D, D + 1); }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
    g.setAttribute('aPeau', new T.BufferAttribute(pe, 1)); g.setAttribute('aEp', new T.BufferAttribute(ep, 1));
    g.setIndex(idx); g.computeBoundingSphere(); g.userData = { haut: B.haut, rmax: B.rmax };
    return g;
  }

  /* ---------- Formes d'exemple ---------- */
  const O = 'ouvert', C = 'creux', P = 'plein';
  const FORMES = {
    // abat-jour (de l'ouverture du bas vers le col)
    cloche:  { genre: O, ep: .035, ext: [[1.28, 0], [1.36, .22], [1.27, .78], [.92, 1.42], [.48, 1.86], [.24, 2.02], [.17, 2.16]] },
    goutte:  { genre: O, ep: .035, ext: [[.98, 0], [1.3, .34], [1.36, .74], [1.1, 1.36], [.66, 1.94], [.3, 2.28], [.17, 2.42]] },
    cone:    { genre: O, ep: .035, ext: [[1.16, 0], [1.32, .17, 1], [.62, 2.05, 1], [.5, 2.16]] },
    dome:    { genre: O, ep: .035, ext: [[1.98, 0], [1.97, .16], [1.74, .56], [1.2, .95], [.55, 1.18], [.18, 1.3]] },
    lanterne:{ genre: O, ep: .035, ext: [[.62, 0], [.9, .4], [1.0, 1.1], [.88, 1.9], [.55, 2.6], [.26, 2.95], [.17, 3.05]] },
    galet:   { genre: O, ep: .035, ext: [[.95, 0], [1.55, .28], [1.72, .66], [1.45, 1.08], [.8, 1.36], [.18, 1.48]] },
    noisette:{ genre: O, ep: .035, ext: [[.72, 0], [1.02, .3], [1.14, .8], [.96, 1.3], [.5, 1.66], [.22, 1.82], [.17, 1.96]] },
    grelot:  { genre: O, ep: .035, ext: [[.6, 0], [.98, .22], [1.22, .78], [1.12, 1.34], [.74, 1.78], [.3, 2.0], [.17, 2.1]] },
    parasol: { genre: O, ep: .035, ext: [[2.2, 0], [2.26, .12], [2.02, .5], [1.35, .9], [.68, 1.16], [.28, 1.42], [.17, 1.66]] },
    ruche:   { genre: O, ep: .04, ext: [[1.36, 0], [1.56, .2], [1.5, .46, 1], [1.62, .68], [1.5, .94, 1], [1.54, 1.16], [1.36, 1.4, 1], [1.36, 1.6], [1.1, 1.84, 1], [1.04, 2.02], [.72, 2.22, 1], [.6, 2.36], [.26, 2.5], [.17, 2.62]] },
    lune:    { genre: O, ep: .035, ext: [[1.56, 0], [1.62, .1], [1.5, .38], [1.12, .62], [.56, .78], [.03, .83]] },
    // accessoires et appliques
    rosace:  { genre: P, ext: [[0, 0], [.86, 0, 1], [.88, .1, 1], [.8, .17, 1], [.75, .11, 1], [.68, .11, 1], [.62, .2, 1], [.32, .22, 1], [.26, .33, 1], [0, .34]] },
    cloque:  { genre: P, ext: [[0, 0], [.6, 0, 1], [.62, .09, 1], [.42, .19, 1], [.36, .14, 1], [.3, .14, 1], [.25, .27, 1], [0, .28]] },
    anneau:  { genre: O, ep: .13, ext: [[.5, 0], [.56, .06], [.56, .22], [.5, .28]] },
    piedBoules: { genre: P, ext: [[0, 0], [.78, 0, 1], [.8, .1], [.5, .22], [.2, .36], [.24, .44], [.48, .64], [.53, .86], [.45, 1.08], [.18, 1.26], [.2, 1.34], [.37, 1.5], [.41, 1.68], [.34, 1.86], [.14, 2.0], [.13, 2.3, 1], [0, 2.3]] },
    piedFuseau: { genre: P, ext: [[0, 0], [.6, 0, 1], [.62, .08], [.32, .2], [.15, .4], [.27, 1.1], [.31, 1.6], [.2, 2.3], [.13, 2.7, 1], [0, 2.7]] },
    support: { genre: P, ext: [[0, 0], [.46, 0, 1], [.47, .07], [.18, .2], [.12, .5], [.28, .68], [.6, .77], [.63, .85, 1], [0, .85]] },
    douille: { genre: P, ext: [[0, 0], [.25, 0, 1], [.28, .05], [.28, .46], [.22, .64], [.09, .76], [0, .77]] },
    patere:  { genre: P, ext: [[0, 0], [.1, 0, 1], [.08, .1], [.08, .42], [.2, .54], [.2, .64], [0, .74]] },
    bras:    { genre: P, ext: [[0, 0], [.13, 0, 1], [.15, .1], [.09, .26], [.08, 1.0], [.1, 1.62], [.15, 1.78], [.1, 1.94], [0, 1.98]] },
    // bols, plats, vases
    bol:     { genre: C, ep: .07, ext: [[0, 0], [.5, 0, 1], [.56, .06], [1.05, .3], [1.42, .78], [1.5, 1.22]] },
    bolNaturel: { genre: C, ep: .06, bord: .2, ext: [[0, 0], [.4, 0, 1], [.44, .08], [.95, .38], [1.38, .95], [1.62, 1.55]] },
    plat:    { genre: C, ep: .07, ext: [[0, 0], [.9, 0, 1], [.95, .06], [1.6, .16], [2.15, .36], [2.35, .5]] },
    coupe:   { genre: C, ep: .06, ext: [[0, 0], [.62, 0, 1], [.62, .06, 1], [.2, .18], [.14, .5], [.24, .74], [.85, .95], [1.35, 1.35], [1.45, 1.62]], int: [[0, 1.0], [.5, 1.04], [1.0, 1.22], [1.3, 1.45], [1.39, 1.62]] },
    vase:    { genre: C, ep: .07, ext: [[0, 0], [.5, 0, 1], [.58, .1], [.95, .75], [1.0, 1.4], [.68, 2.15], [.34, 2.62], [.33, 2.9], [.46, 3.08]] },
    soliflore: { genre: C, ep: .05, ext: [[0, 0], [.42, 0, 1], [.5, .08], [.62, .4], [.46, .8], [.17, 1.25], [.12, 1.9], [.15, 2.45], [.22, 2.6]], int: [[0, .9], [.05, 1.1], [.06, 1.9], [.09, 2.45], [.16, 2.6]] },
    boite:   { genre: P, ext: [[0, 0], [.7, 0, 1], [.76, .08], [.8, .5], [.77, .86, 1], [.72, .88, 1], [.72, .91, 1], [.8, .93, 1], [.78, 1.05], [.5, 1.2], [.16, 1.25], [.1, 1.32], [.17, 1.46], [.12, 1.58], [0, 1.61]] },
    moulin:  { genre: P, ext: [[0, 0], [.36, 0, 1], [.38, .06], [.37, .3], [.25, .75], [.2, 1.15], [.27, 1.5], [.31, 1.62, 1], [.27, 1.65, 1], [.27, 1.68, 1], [.32, 1.71, 1], [.35, 1.95], [.24, 2.2], [.09, 2.27], [.07, 2.3], [.12, 2.38], [.07, 2.47], [0, 2.49]] },
    bougeoir:{ genre: P, ext: [[0, 0], [.58, 0, 1], [.6, .07], [.45, .14], [.17, .24], [.13, .42], [.24, .58], [.13, .74], [.1, 1.1], [.14, 1.5], [.26, 1.62], [.29, 1.72, 1], [.13, 1.72, 1], [.13, 1.6, 1], [0, 1.6]] },
    toupie:  { genre: P, ext: [[0, 0], [.05, .05], [.32, .3], [.56, .5], [.58, .58], [.4, .66], [.1, .72], [.055, .85], [.05, 1.15], [.07, 1.26], [0, 1.3]] },
    champignon: { genre: P, ext: [[0, 0], [.34, 0, 1], [.32, .1], [.2, .4], [.16, .72, 1], [.6, .66], [.72, .74], [.6, 1.0], [.32, 1.2], [0, 1.27]] },
    pied:    { genre: P, ext: [[0, 0], [.72, 0, 1], [.74, .08], [.58, .4], [.32, 1.1], [.2, 1.7], [.17, 1.9, 1], [0, 1.9]] },
    boule:   { genre: P, ext: [[0, 0], [.07, .01], [.13, .1], [.12, .2], [.05, .29], [0, .3]] },
    pilon:   { genre: P, ext: [[0, 0], [.16, .03], [.2, .16], [.14, .36], [.09, .7], [.1, 1.15], [.15, 1.35], [.1, 1.5], [0, 1.53]] },
    coquetier: { genre: C, ep: .05, ext: [[0, 0], [.27, 0, 1], [.27, .05], [.11, .13], [.1, .28], [.24, .42], [.29, .66]], int: [[0, .38], [.15, .44], [.24, .66]] },
  };

  /* ---------- Outils de scène ---------- */
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Environnement lumineux fabriqué à partir de panneaux [couleur, intensité, position, taille]
  function studio(renderer, fond, panneaux) {
    const s = new T.Scene(); s.background = new T.Color(fond);
    for (const [c, i, p, t] of panneaux) {
      const m = new T.Mesh(new T.PlaneGeometry(...t), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide }));
      m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
    }
    const g = new T.PMREMGenerator(renderer), rt = g.fromScene(s, .03); g.dispose();
    return rt.texture;
  }

  // Rendu : taille, densité de pixels adaptative, pause quand l'onglet est caché
  function theatre(canvas, { fond = null, expo = 1, ton = T.ACESFilmicToneMapping, dprMax = 1.75, bloom = null, ombres = false } = {}) {
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas, antialias: !bloom, alpha: fond === null, powerPreference: 'high-performance' }); }
    catch (e) { document.documentElement.classList.add('sans-webgl'); throw e; }
    renderer.toneMapping = ton; renderer.toneMappingExposure = expo;
    if (ombres) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; }
    const scene = new T.Scene(); if (fond !== null) scene.background = new T.Color(fond);
    const cam = new T.PerspectiveCamera(30, 1, .1, 200);
    const th = { renderer, scene, cam, w: 1, h: 1, px: Math.min(devicePixelRatio || 1, dprMax), surTaille: [], surImage: [], t: 0 };
    let composer, passe;
    if (bloom) {
      const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
      composer = new T.EffectComposer(renderer, rt);
      composer.addPass(new T.RenderPass(scene, cam));
      passe = new T.UnrealBloomPass(new T.Vector2(4, 4), bloom[0], bloom[1], bloom[2]); composer.addPass(passe);
      composer.addPass(new T.OutputPass()); th.bloom = passe;
    }
    const taille = () => {
      th.w = canvas.clientWidth || innerWidth; th.h = canvas.clientHeight || innerHeight;
      renderer.setPixelRatio(th.px); renderer.setSize(th.w, th.h, false);
      if (composer) { composer.setPixelRatio(th.px); composer.setSize(th.w, th.h); }
      cam.aspect = th.w / th.h; cam.updateProjectionMatrix(); th.surTaille.forEach(f => f(th));
    };
    th.taille = taille; new ResizeObserver(taille).observe(canvas);
    let avant = 0, lent = 0, vues = 0;
    const image = ms => {
      requestAnimationFrame(image); if (document.hidden) { avant = 0; return; }
      const brut = avant ? (ms - avant) / 1000 : 1 / 60; avant = ms;
      const dt = Math.min(brut, .05); th.t += dt;
      if (++vues > 40 && th.px > 1) { lent = brut > .03 ? lent + 1 : Math.max(lent - .5, 0); if (lent > 24) { th.px = Math.max(1, th.px * .75); lent = 0; vues = 0; taille(); } }
      th.surImage.forEach(f => f(dt, th.t)); composer ? composer.render() : renderer.render(scene, cam);
      if (vues === 2) document.documentElement.classList.add('pret');
    };
    th.demarre = () => { taille(); requestAnimationFrame(image); };
    return th;
  }

  const borne = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
  const lisse = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mel = (a, b, t) => a + (b - a) * t;
  const vers = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)); // approche amortie

  window.BOIS = { ESSENCES, GLSL, FORMES, uniformesBois, materiau, courbe, reechantillonne, decale, boucle, tourner, repere, studio, theatre, calme, borne, lisse, mel, vers };
})();
