/* passage.js — petit sélecteur pour comparer les démos. À retirer du vrai site. */
{
  const D = [['1-lumiere', 'La lumière'], ['3-cernes', 'Les cernes'], ['4-etagere', 'L’étagère']];
  const n = document.createElement('nav'); n.id = 'passage'; n.setAttribute('aria-label', 'Changer de démo');
  n.innerHTML = '<style>#passage{position:fixed;z-index:20;top:14px;left:50%;translate:-50% 0;display:flex;gap:0;padding:0 5px;border-radius:19px;background:#111c;color:#fff;font:500 14px/38px system-ui,sans-serif}#passage a{color:#fff;text-decoration:none;min-width:34px;padding:0 9px;text-align:center;border-radius:15px;opacity:.72;background:none;margin:0}#passage a:hover{opacity:1;text-decoration:underline}#passage a[aria-current]{opacity:1;font-weight:700}@media(max-width:760px){#passage{display:none}}</style><a href="index.html">Démos</a>'
    + D.map(([f, t]) => `<a href="${f}.html" title="${t}"${location.pathname.includes(f) ? ' aria-current="page"' : ''}>${f[0]}</a>`).join('');
  document.body.append(n);
}
