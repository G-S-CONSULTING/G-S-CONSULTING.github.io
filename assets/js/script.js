
const EN = document.documentElement.lang === 'en';
const TXT = EN ? {
  dp: ': ',
  jours: n => ` · ${n} day${n > 1 ? 's' : ''} left`,
  demo: { tarifs: ['Prices coming soon', 'This mock-up is a demo: the full price list will be added on the final website.'],
          rubrique: ['Page in progress', 'This mock-up is a demo: this page will be built for the final website.'],
          planning: ['Travel agents only', 'On the official website, the tour operator schedule is password-protected. This demo does not include it.'] },
  fermer: 'Close',
  flex: 'Flexible dates',
  bonjour: "Hello Oceane's Dream,",
  intro: "I'm planning a trip to Nosy Be and would like a quote.",
  champs: { envie: 'Wish', formule: 'Cruise', niveau: 'Diving level', nb: 'Travellers', periode: 'Period', duree: 'Length of stay', interet: 'Interested in' },
  merci: 'Thank you, speak soon!',
  sujetDevis: 'Quote request',
  sujetContact: 'Information request',
} : {
  dp: ' : ',
  jours: n => ` · J-${n}`,
  demo: { tarifs: ['Tarifs en préparation', 'Cette maquette est une démonstration : la grille de tarifs sera intégrée sur le site final.'],
          rubrique: ['Rubrique en préparation', 'Cette maquette est une démonstration : cette page sera construite sur le site final.'],
          planning: ['Espace réservé aux agences', 'Sur le site officiel, le planning des tour-opérateurs est protégé par un mot de passe. Cette démonstration ne le reprend pas.'] },
  fermer: 'Fermer',
  flex: 'Dates flexibles',
  bonjour: "Bonjour Oceane's Dream,",
  intro: 'Je prépare un voyage à Nosy Be et souhaiterais un devis.',
  champs: { envie: 'Envie', formule: 'Croisière', niveau: 'Niveau de plongée', nb: 'Voyageurs', periode: 'Période', duree: 'Durée', interet: 'Intérêt' },
  merci: 'Merci et à bientôt,',
  sujetDevis: 'Demande de devis',
  sujetContact: "Demande d'information",
};
const WHATSAPP = 'https://wa.me/261320712782';
const EMAIL = 'resa@oceanesdream.com';
const lienWhatsApp = (texte) => WHATSAPP + '?text=' + encodeURIComponent(texte);
const lienMail = (sujet, texte) => 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(texte);

document.querySelectorAll('select[data-mois]').forEach(sel => {
  const d = new Date(); d.setDate(1);
  for (let i = 0; i < 12; i++){
    const m = d.toLocaleDateString(document.documentElement.lang, { month:'long', year:'numeric' });
    sel.add(new Option(m.charAt(0).toUpperCase() + m.slice(1), m));
    d.setMonth(d.getMonth() + 1);
  }
});

const nav = document.getElementById('nav');
const onScrollNav = () => nav.classList.toggle('scrolled', window.scrollY > 60);
window.addEventListener('scroll', onScrollNav, { passive:true });
onScrollNav();

const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobileMenu');
const toggleMenu = (open) => {
  burger.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  document.body.classList.toggle('menu-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
};
burger.addEventListener('click', () => toggleMenu(!mobileMenu.classList.contains('open')));
mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => { if (e.isIntersecting){ e.target.classList.add('visible'); observer.unobserve(e.target); } });
}, { threshold: 0.14 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const gauge = document.getElementById('depthGauge');
const depthFill = document.getElementById('depthFill');
const depthValue = document.getElementById('depthValue');
const darkSections = () => Array.from(document.querySelectorAll('.dark, .hero-b, .page-hero'));
const updateDepth = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
  const depth = Math.round(p * 40);
  depthFill.style.height = (p * 100) + '%';
  depthValue.textContent = '-' + depth + ' m';
  gauge.classList.toggle('on', window.scrollY > 120);
  const midY = window.innerHeight / 2;
  let onDark = false;
  darkSections().forEach(s => {
    const r = s.getBoundingClientRect();
    if (r.top < midY && r.bottom > midY) onDark = true;
  });
  gauge.classList.toggle('light', !onDark);
};
window.addEventListener('scroll', updateDepth, { passive:true });
window.addEventListener('resize', updateDepth);
updateDepth();

const counters = document.querySelectorAll('[data-count]');
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseInt(el.dataset.count, 10);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const fmt = (n) => target >= 1000 && target < 3000 ? String(n) : new Intl.NumberFormat(document.documentElement.lang).format(n);
    const dur = 1600;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min((t - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = prefix + fmt(Math.round(target * eased)) + suffix;
      if (k < 1) requestAnimationFrame(tick);
    };
    reduceMotion ? (el.textContent = prefix + fmt(target) + suffix) : requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => countObserver.observe(c));

const slides = Array.from(document.querySelectorAll('.slide'));
const navWrap = document.getElementById('carouselNav');
let current = 0, autoTimer;
if (navWrap) slides.forEach((_, i) => {
  const d = document.createElement('button');
  d.className = 'dot-nav' + (i === 0 ? ' active' : '');
  d.setAttribute('aria-label', 'Témoignage ' + (i + 1));
  d.addEventListener('click', () => goTo(i, true));
  navWrap.appendChild(d);
});
const dots = navWrap ? Array.from(navWrap.children) : [];
function goTo(i, manual){
  slides[current].classList.remove('active');
  dots[current].classList.remove('active');
  current = (i + slides.length) % slides.length;
  slides[current].classList.add('active');
  dots[current].classList.add('active');
  if (manual) restartAuto();
}
function restartAuto(){
  clearInterval(autoTimer);
  if (!reduceMotion) autoTimer = setInterval(() => goTo(current + 1), 7000);
}
if (navWrap){
  document.getElementById('prevSlide').addEventListener('click', () => goTo(current - 1, true));
  document.getElementById('nextSlide').addEventListener('click', () => goTo(current + 1, true));
  restartAuto();
}

{
  const fab = document.querySelector('.fab');
  const zones = ['contact', 'devis'].map(id => document.getElementById(id)).filter(Boolean);
  const heroB = document.querySelector('.hero-b');
  if (heroB && window.matchMedia('(max-width: 620px)').matches) zones.push(heroB);
  if (fab && zones.length && 'IntersectionObserver' in window){
    const visibles = new Set();
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? visibles.add(e.target) : visibles.delete(e.target));
      fab.classList.toggle('fab-hidden', visibles.size > 0);
    }, { threshold: 0.14 });
    zones.forEach(z => obs.observe(z));
  }
}

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleMenu(false); });

{
  const champ = (id) => document.getElementById(id);
  const envoyer = (canal) => {
    const nom = champ('f-nom'), email = champ('f-email');
    const requis = canal === 'mail' ? [nom, email] : [nom];
    let ok = true;
    [nom, email].forEach(f => f.style.borderColor = '');
    requis.forEach(f => { if (!f.value.trim()){ f.style.borderColor = 'var(--rouge)'; ok = false; } });
    if (email.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)){
      email.style.borderColor = 'var(--rouge)'; ok = false;
    }
    if (!ok){ requis.find(f => f.style.borderColor)?.focus(); return; }
    const activite = champ('f-activite').value;
    const lignes = [TXT.bonjour, '', champ('f-msg').value.trim(), '',
      `• ${TXT.champs.interet}${TXT.dp}${activite}`, `• ${TXT.champs.periode}${TXT.dp}${champ('f-date').value || TXT.flex}`,
      '', nom.value.trim(), email.value.trim()].filter((l, i, t) => l !== '' || t[i - 1] !== '');
    const texte = lignes.join('\n').trim();
    if (canal === 'mail') location.href = lienMail(TXT.sujetContact + ' · ' + activite, texte);
    else window.open(lienWhatsApp(texte), '_blank', 'noopener');
    champ('formFields').style.display = 'none';
    champ('formSuccess').classList.add('show');
  };
  if (champ('sendWa')){
    champ('sendWa').addEventListener('click', () => envoyer('wa'));
    champ('sendMail').addEventListener('click', () => envoyer('mail'));
    champ('formAgain').addEventListener('click', () => {
      champ('formSuccess').classList.remove('show');
      champ('formFields').style.display = '';
      champ('f-msg').value = '';
    });
  }
}

document.querySelectorAll('img[src^="https://images.unsplash"]').forEach(img => {
  img.addEventListener('error', () => {
    const ph = document.createElement('div');
    ph.style.cssText = 'position:absolute;inset:0;background:linear-gradient(150deg,#0c3b63,#1177b8 60%,#3ec3ee);';
    img.replaceWith(ph);
  });
});

{
  const DEPART = Date.UTC(2026, 11, 11, 21, 0, 0);
  const simule = new URLSearchParams(location.search).get('date');
  const decalage = simule && !isNaN(Date.parse(simule)) ? Date.parse(simule) - Date.now() : 0;
  const cases = {};
  document.querySelectorAll('[data-cd]').forEach(b => cases[b.dataset.cd] = b);
  const pastilles = document.querySelectorAll('[data-jours]');
  const deux = (n) => String(n).padStart(2, '0');
  let minuteur;
  const maj = () => {
    const reste = DEPART - (Date.now() + decalage);
    if (reste <= 0){
      document.documentElement.classList.add('promo-finie');
      clearInterval(minuteur);
      return;
    }
    const s = Math.floor(reste / 1000);
    if (cases.j){
      cases.j.textContent = Math.floor(s / 86400);
      cases.h.textContent = deux(Math.floor(s / 3600) % 24);
      cases.m.textContent = deux(Math.floor(s / 60) % 60);
      cases.s.textContent = deux(s % 60);
    }
    const jours = Math.ceil(reste / 86400000);
    pastilles.forEach(p => p.textContent = TXT.jours(jours));
  };
  maj();
  minuteur = setInterval(maj, 1000);
}

{
  let bulle, fermeture;
  const cacher = () => { if (bulle){ bulle.classList.remove('show'); clearTimeout(fermeture); } };
  const montrer = (cible, type) => {
    if (!bulle){
      bulle = document.createElement('div');
      bulle.className = 'demo-bubble';
      bulle.setAttribute('role', 'status');
      bulle.innerHTML = '<span class="e" aria-hidden="true">🐋</span><div><strong class="titre"></strong><span class="texte"></span></div><button type="button">×</button>';
      bulle.querySelector('button').setAttribute('aria-label', TXT.fermer);
      bulle.querySelector('button').addEventListener('click', cacher);
      document.body.appendChild(bulle);
    }
    const [titre, texte] = TXT.demo[type] || TXT.demo.rubrique;
    bulle.querySelector('.titre').textContent = titre;
    bulle.querySelector('.texte').textContent = texte;
    bulle.classList.remove('show', 'dessous');
    const r = cible.getBoundingClientRect();
    const w = bulle.offsetWidth, h = bulle.offsetHeight;
    const largeur = document.documentElement.clientWidth;
    const centre = r.left + r.width / 2;
    const gauche = Math.max(16, Math.min(centre - w / 2, largeur - 16 - w));
    const dessous = r.top - h - 14 < 90;
    bulle.classList.toggle('dessous', dessous);
    bulle.style.left = (gauche + window.scrollX) + 'px';
    bulle.style.top = (window.scrollY + (dessous ? r.bottom + 14 : r.top - h - 14)) + 'px';
    bulle.style.setProperty('--tx', Math.max(20, Math.min(w - 20, centre - gauche)) + 'px');
    requestAnimationFrame(() => bulle.classList.add('show'));
    clearTimeout(fermeture);
    fermeture = setTimeout(cacher, 5000);
  };
  document.addEventListener('click', (e) => {
    const lien = e.target.closest('a[data-demo]');
    if (lien){ e.preventDefault(); montrer(lien, lien.dataset.demo); return; }
    if (bulle && !e.target.closest('.demo-bubble, .card')) cacher();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cacher(); });
  window.addEventListener('resize', cacher);

  document.querySelectorAll('.card[role="link"]').forEach(carte => {
    const ouvrir = () => {
      if (carte.dataset.demo) return montrer(carte.querySelector('.card-link') || carte, carte.dataset.demo);
      const vers = carte.dataset.go;
      if (!vers.startsWith('#')){ location.href = vers; return; }
      const cible = document.querySelector(vers);
      if (cible) cible.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    carte.addEventListener('click', ouvrir);
    carte.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); ouvrir(); } });
  });
}

{
  const section = document.getElementById('carte');
  if (section){
    const svg = section.querySelector('.map-svg');
    const fiche = section.querySelector('.map-info');
    const bande = section.querySelector('.map-places');
    const voyageur = section.querySelector('.voyageur');
    const tout = section.querySelector('.map-tout');
    const pins = [...section.querySelectorAll('.pin')];
    const routes = [...section.querySelectorAll('.route')];
    const position = (n) => pins.find(p => p.dataset.lieu === n).getAttribute('transform').match(/[\d.]+/g).map(Number);
    let vue = null, choisi = '1', ensemble = false, course = 0, zoom = 0;

    const cadre = () => {
      const r = svg.getBoundingClientRect();
      const dessus = getComputedStyle(fiche).position === 'absolute';
      return { L: r.width, H: r.height, utile: dessus ? r.width - fiche.offsetWidth - 22 : r.width };
    };
    const appliquer = (v) => {
      vue = v;
      const c = cadre();
      if (!c.L) return;
      svg.setAttribute('viewBox', `${v.x} ${v.y} ${c.L / v.e} ${c.H / v.e}`);
      svg.style.setProperty('--k', 1 / v.e);
      svg.classList.toggle('loin', v.e < .68 && !telephone.matches);
    };
    const cadrer = (points, max, marge) => {
      const c = cadre(), xs = points.map(p => p[0]), ys = points.map(p => p[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const mx = marge || Math.min(150, c.utile * .24), my = marge || Math.min(100, c.H * .2);
      const e = Math.min(max, (c.utile - 2 * mx) / Math.max(1, x1 - x0), (c.H - 2 * my) / Math.max(1, y1 - y0));
      return { e, x: (x0 + x1) / 2 - c.utile / 2 / e, y: (y0 + y1) / 2 - c.H / 2 / e };
    };
    const telephone = window.matchMedia('(max-width: 620px)');
    const vueDe = (n) => {
      if (telephone.matches) return cadrer([[40, 10], [735, 668]], 1.1, 4);
      if (n === null) return cadrer([[30, 25], [740, 670]], 1.1, 18);
      const max = cadre().utile < 500 ? 1.9 : 2.5;
      if (n === '1') return cadrer([[240, 400], [316, 502]], max);
      const pts = [position('1'), position(n)];
      if (n === '8') pts.push([646, 60], [240, 540]);
      return cadrer(pts, max);
    };
    const aller = (cible, suite) => {
      cancelAnimationFrame(zoom);
      if (reduceMotion || !vue){ appliquer(cible); if (suite) suite(); return; }
      const de = vue, debut = performance.now(), duree = 1100, c = cadre();
      const centre = (v) => [v.x + c.utile / 2 / v.e, v.y + c.H / 2 / v.e];
      const [ax, ay] = centre(de), [bx, by] = centre(cible);
      const pas = (t) => {
        const p = Math.min(1, Math.max(0, (t - debut) / duree)), q = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        const e = de.e * Math.pow(cible.e / de.e, q), x = ax + (bx - ax) * q, y = ay + (by - ay) * q;
        appliquer({ e, x: x - c.utile / 2 / e, y: y - c.H / 2 / e });
        if (p < 1) zoom = requestAnimationFrame(pas); else if (suite) suite();
      };
      zoom = requestAnimationFrame(pas);
    };
    const voyager = (n) => {
      cancelAnimationFrame(course);
      voyageur.classList.remove('vu');
      const segs = routes.filter(r => r.dataset.lieu === n);
      if (!segs.length || reduceMotion) return;
      const longueurs = segs.map(s => s.getTotalLength()), total = longueurs.reduce((a, b) => a + b, 0);
      const duree = Math.min(4200, 1300 + total * 5), debut = performance.now();
      const pas = (t) => {
        const p = Math.min(1, Math.max(0, (t - debut) / duree));
        let d = total * (p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2), i = 0;
        while (i < segs.length - 1 && d > longueurs[i]){ d -= longueurs[i]; i++; }
        const pt = segs[i].getPointAtLength(d);
        voyageur.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        voyageur.classList.toggle('route-terre', segs[i].classList.contains('par-terre'));
        voyageur.classList.toggle('vu', p < 1);
        if (p < 1) course = requestAnimationFrame(pas);
      };
      course = requestAnimationFrame(pas);
    };
    const afficher = (n) => {
      choisi = n;
      pins.forEach(p => p.classList.toggle('on', p.dataset.lieu === n));
      routes.forEach(r => r.classList.toggle('on', r.dataset.lieu === n));
      bande.querySelectorAll('button').forEach(b => {
        const actif = b.dataset.lieu === n;
        b.setAttribute('aria-pressed', actif);
        if (actif && bande.scrollWidth > bande.clientWidth) bande.scrollTo({ left: b.offsetLeft - bande.offsetLeft - (bande.clientWidth - b.offsetWidth) / 2, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
      section.querySelectorAll('.map-info article').forEach(a => a.classList.toggle('on', a.dataset.lieu === n));
      section.querySelector('.map-nav b').textContent = n;
    };
    const choisir = (n) => {
      ensemble = false;
      afficher(n);
      svg.classList.add('choix');
      tout.classList.remove('cache');
      voyageur.classList.remove('vu');
      cancelAnimationFrame(course);
      aller(vueDe(n), () => voyager(n));
    };
    const toutVoir = () => {
      ensemble = true;
      svg.classList.remove('choix');
      tout.classList.add('cache');
      voyageur.classList.remove('vu');
      cancelAnimationFrame(course);
      aller(vueDe(null));
    };

    [...pins, ...bande.querySelectorAll('button')].forEach(el => el.addEventListener('click', () => choisir(el.dataset.lieu)));
    pins.forEach(p => p.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); choisir(p.dataset.lieu); }
    }));
    section.querySelectorAll('.map-nav button').forEach(b => b.addEventListener('click', () => {
      choisir(String((Number(choisi) - 1 + Number(b.dataset.pas) + pins.length) % pins.length + 1));
    }));
    tout.addEventListener('click', toutVoir);

    afficher('1');
    ensemble = true;
    tout.classList.add('cache');
    const recadrer = () => {
      cancelAnimationFrame(zoom);
      const fixe = telephone.matches;
      if (fixe){   // rien n'est choisi sur la carte fixe, et ses pastilles ne sont pas des boutons
        ensemble = true;
        cancelAnimationFrame(course);
        voyageur.classList.remove('vu');
        svg.classList.remove('choix');
        tout.classList.add('cache');
        pins.forEach(p => p.classList.remove('on'));
        routes.forEach(r => r.classList.remove('on'));
      } else if (!pins.some(p => p.classList.contains('on'))) afficher(choisi);
      svg.setAttribute('role', fixe ? 'img' : 'group');
      pins.forEach(p => p.setAttribute('tabindex', fixe ? -1 : 0));
      appliquer(vueDe(ensemble ? null : choisi));
    };
    recadrer();
    new ResizeObserver(recadrer).observe(svg);
  }
}

{
  const quote = document.getElementById('quote');
  if (quote){
    const etat = { envie:'', envieLbl:'', formule:'', niveau:'', duree:'', nb:2 };
    const etapes = Array.from(quote.querySelectorAll('.q-step'));
    const puces = Array.from(quote.querySelectorAll('.quote-steps li'));
    const blocFormule = document.getElementById('qFormule');
    const choixNiveau = quote.querySelector('[data-champ="niveau"]');
    const periode = document.getElementById('qPeriode');
    const prenom = document.getElementById('qPrenom');

    const message = () => {
      const c = TXT.champs;
      const l = [TXT.bonjour, TXT.intro, ''];
      if (etat.envieLbl) l.push(`• ${c.envie}${TXT.dp}${etat.envieLbl}`);
      if (etat.envie === 'croisiere' && etat.formule) l.push(`• ${c.formule}${TXT.dp}${etat.formule}`);
      if (etat.niveau && !choixNiveau.hidden) l.push(`• ${c.niveau}${TXT.dp}${etat.niveau}`);
      l.push(`• ${c.nb}${TXT.dp}${etat.nb}`);
      l.push(`• ${c.periode}${TXT.dp}${periode.value || TXT.flex}`);
      if (etat.duree) l.push(`• ${c.duree}${TXT.dp}${etat.duree}`);
      l.push('', TXT.merci);
      if (prenom.value.trim()) l.push(prenom.value.trim());
      return l.join('\n');
    };
    const majRecap = () => {
      const texte = message();
      document.getElementById('qRecap').textContent = texte;
      document.getElementById('qWa').href = lienWhatsApp(texte);
      document.getElementById('qMail').href = lienMail(TXT.sujetDevis + (etat.envieLbl ? ' · ' + etat.envieLbl : ''), texte);
    };
    const aller = (n) => {
      etapes.forEach((e, i) => e.classList.toggle('on', i === n - 1));
      puces.forEach((p, i) => { p.classList.toggle('on', i === n - 1); p.classList.toggle('fait', i < n - 1); });
      if (n === 3) majRecap();
      const haut = quote.getBoundingClientRect().top;
      if (haut < 0) quote.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    const choisirEnvie = (cle) => {
      const bouton = quote.querySelector(`.q-opt[data-envie="${cle}"]`);
      if (!bouton) return;
      quote.querySelectorAll('.q-opt').forEach(b => b.setAttribute('aria-pressed', b === bouton));
      etat.envie = cle;
      etat.envieLbl = bouton.querySelector('.lbl').textContent;
      blocFormule.hidden = cle !== 'croisiere';
      const sansNiveau = cle === 'excursion' || cle === 'diego';
      choixNiveau.hidden = sansNiveau;
      choixNiveau.previousElementSibling.hidden = sansNiveau;
      aller(2);
    };
    quote.querySelectorAll('.q-opt').forEach(b => b.addEventListener('click', () => choisirEnvie(b.dataset.envie)));
    quote.querySelectorAll('[data-aller]').forEach(b => b.addEventListener('click', () => aller(+b.dataset.aller)));
    quote.querySelectorAll('.q-chips').forEach(groupe => groupe.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const deja = b.getAttribute('aria-pressed') === 'true';
      groupe.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(!deja));
      etat[groupe.dataset.champ] = deja ? '' : b.textContent;
      majRecap();
    }));
    quote.querySelectorAll('[data-nb]').forEach(b => b.addEventListener('click', () => {
      etat.nb = Math.max(1, Math.min(30, etat.nb + Number(b.dataset.nb)));
      document.getElementById('qNb').textContent = etat.nb;
      majRecap();
    }));
    [periode, prenom].forEach(f => f.addEventListener('input', majRecap));
    blocFormule.hidden = true;

    document.querySelectorAll('a[data-devis]').forEach(a => a.addEventListener('click', () => choisirEnvie(a.dataset.devis)));
    const envie = new URLSearchParams(location.search).get('envie');
    if (envie) choisirEnvie(envie);
  }
}

document.querySelectorAll('[data-onglets]').forEach(groupe => {
  const boutons = Array.from(groupe.querySelectorAll('[role="tab"]'));
  const panneaux = boutons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const ouvrir = (i, focus) => {
    boutons.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
    panneaux.forEach((p, k) => { p.hidden = k !== i; });
    if (focus) boutons[i].focus();
  };
  boutons.forEach((b, i) => {
    b.addEventListener('click', () => ouvrir(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
        e.preventDefault();
        ouvrir((i + (e.key === 'ArrowRight' ? 1 : boutons.length - 1)) % boutons.length, true);
      }
    });
  });
  const selonAncre = (defiler) => {
    const i = panneaux.findIndex(p => p && '#' + p.id === location.hash);
    if (i < 0) return false;
    ouvrir(i);
    if (defiler) groupe.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    return true;
  };
  if (!selonAncre(true)) ouvrir(0);
  window.addEventListener('hashchange', () => selonAncre(true));
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', (e) => {
    const i = panneaux.findIndex(p => p && '#' + p.id === a.getAttribute('href'));
    if (i < 0) return;
    e.preventDefault();
    history.replaceState(null, '', a.getAttribute('href'));
    ouvrir(i);
    groupe.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }));
});

document.querySelectorAll('[data-photos]').forEach(bloc => {
  const photos = Array.from(bloc.querySelectorAll('img'));
  const points = Array.from(bloc.querySelectorAll('.photo-dots button'));
  const montrer = (i) => {
    photos.forEach((p, k) => p.classList.toggle('on', k === i));
    points.forEach((p, k) => p.setAttribute('aria-current', k === i));
  };
  points.forEach((p, i) => p.addEventListener('click', () => montrer(i)));
});

{
  const calendrier = document.getElementById('calendrier');
  if (calendrier){
    const mois = new Date().getMonth();   // 0 = janvier
    calendrier.querySelectorAll('.s-row').forEach(ligne => {
      const cases = ligne.querySelectorAll('b, i');
      if (cases[mois]) cases[mois].classList.add('now');
    });
  }
}
