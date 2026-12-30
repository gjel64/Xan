/* contact.js — les coordonnées de l'atelier. Tout se remplit ici : le bas de page, la carte
   et le bouton « La demander » des fiches s'en servent. Ce sont des exemples, en attendant les vraies. */
BOIS.CONTACT = {
  mail: 'bonjour@exemple.fr',
  tel: '06 39 98 00 00',   // numéro réservé à la fiction : il n'appartient à personne
  insta: '',               // le nom du compte, sans @ ; vide : « compte à venir »
  adresse: [],             // une ligne par élément, par exemple ['12 rue du Four', '64250 Itxassou'] ; vide : « adresse à venir »
  centre: '43.38,-1.40',   // milieu de la carte tant qu'il n'y a pas d'adresse : la côte et l'arrière-pays de Bayonne
};
{
  const C = BOIS.CONTACT, lieu = C.adresse.join(', '), q = encodeURIComponent(lieu), $ = s => document.querySelector('#contact ' + s);
  const mettre = (s, texte, href, dehors) => { const dd = $(s); if (!href) { dd.textContent = texte; return; } const a = document.createElement('a'); a.href = href; a.textContent = texte; if (dehors) { a.target = '_blank'; a.rel = 'noopener'; } dd.replaceChildren(a); };
  mettre('.mail', C.mail, 'mailto:' + C.mail);
  mettre('.tel', C.tel, 'tel:' + C.tel.replace(/^0/, '+33').replace(/\s/g, ''));
  C.insta ? mettre('.insta', '@' + C.insta, 'https://www.instagram.com/' + C.insta + '/', true) : mettre('.insta', 'Compte à venir');
  $('.adresse').textContent = C.adresse.join('\n') || 'Adresse à venir';
  const route = $('.route'); route.hidden = !lieu; route.href = 'https://www.google.com/maps/dir/?api=1&destination=' + q;
  const carte = $('iframe'); carte.title = 'Carte : ' + (lieu || 'Pays basque'); carte.src = `https://www.google.com/maps?${lieu ? `q=${q}&z=15` : `ll=${C.centre}&z=10`}&hl=fr&output=embed`;
}
