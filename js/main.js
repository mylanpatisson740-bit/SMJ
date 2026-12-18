const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// En-tête : fond au défilement + barre de progression
const header = document.getElementById('header');
const progress = document.getElementById('progress');
const onScroll = () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
};
window.addEventListener('scroll', onScroll);
onScroll();

// Menu mobile
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
burger.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', false);
}));

// Transition en fondu lors du passage à une autre page du site
// (en ligne, Netlify raccourcit les liens : « /contact » au lieu de « contact.html »)
document.querySelectorAll('a[href]').forEach(link => link.addEventListener('click', e => {
  if (reduceMotion || e.ctrlKey || e.metaKey || e.shiftKey || link.target === '_blank') return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.hash || /^(tel|mailto):/.test(link.getAttribute('href'))) return;
  if (link.getAttribute('aria-current') === 'page') return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(() => { window.location.href = link.href; }, 250);
}));
// Retour arrière depuis le cache du navigateur : réafficher la page
window.addEventListener('pageshow', () => document.body.classList.remove('leaving'));

// Apparition au défilement
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      el.classList.add('visible');
      revealObserver.unobserve(el);
      // Retire le décalage une fois apparu, pour ne pas ralentir les effets de survol
      setTimeout(() => { el.style.transitionDelay = ''; }, 1500);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => {
  // Décalage en cascade entre éléments voisins (cartes, colonnes…)
  const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
  el.style.transitionDelay = `${siblings.indexOf(el) * 0.15}s`;
  revealObserver.observe(el);
});

// Compteurs de l'accueil
document.querySelectorAll('[data-count]').forEach(el => {
  if (reduceMotion) return;
  const target = +el.dataset.count;
  const suffix = el.dataset.suffix || '';
  const duration = 1600;
  const start = performance.now() + 700;
  el.textContent = '0' + suffix;
  const tick = now => {
    const t = Math.min(Math.max((now - start) / duration, 0), 1);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
});

// Halo doré qui suit la souris sur les cartes
document.querySelectorAll('.card, .bento__item, .step, .contact__item, .form').forEach(el => {
  el.addEventListener('pointermove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--x', `${e.clientX - r.left}px`);
    el.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
  el.addEventListener('pointerleave', () => {
    el.style.removeProperty('--x');
    el.style.removeProperty('--y');
  });
});

// Notification
let toast = document.getElementById('toast');
if (!toast) {
  toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  document.body.append(toast);
}
let toastTimer;
const showToast = text => {
  toast.textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
};

// Boutons « copier »
document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(btn.dataset.copy);
    btn.classList.add('done');
    showToast('Copié dans le presse-papiers');
    setTimeout(() => btn.classList.remove('done'), 1500);
  } catch {
    showToast('Copie impossible, sélectionnez le texte manuellement');
  }
}));

// Boutons flottants : appel (mobile) et retour en haut
const fabCall = document.createElement('a');
fabCall.href = 'tel:0777206997';
fabCall.className = 'fab fab--call';
fabCall.setAttribute('aria-label', 'Appeler SMJ France');
fabCall.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>';
const fabTop = document.createElement('button');
fabTop.type = 'button';
fabTop.className = 'fab fab--top';
fabTop.setAttribute('aria-label', 'Revenir en haut de la page');
fabTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
fabTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));
document.body.append(fabCall, fabTop);
const toggleTop = () => fabTop.classList.toggle('show', window.scrollY > 500);
window.addEventListener('scroll', toggleTop);
toggleTop();

// Compteur de caractères du message
const message = document.querySelector('#contactForm textarea');
const msgCount = document.getElementById('msgCount');
if (message && msgCount) {
  message.addEventListener('input', () => {
    msgCount.textContent = `${message.value.length} / ${message.maxLength}`;
  });
}

// Formulaire : ouvre la messagerie avec la demande pré-remplie
document.getElementById('contactForm')?.addEventListener('submit', e => {
  e.preventDefault();
  const data = new FormData(e.target);
  const subject = `Demande de contact – ${data.get('equipement')}`;
  const body =
    `Nom : ${data.get('nom')}\n` +
    `Téléphone : ${data.get('telephone') || '-'}\n` +
    `E-mail : ${data.get('email')}\n` +
    `Équipement : ${data.get('equipement')}\n\n` +
    `${data.get('message')}`;
  // Solution de secours si aucune messagerie ne s'ouvre
  document.getElementById('copyRequest').dataset.copy = `${subject}\n\n${body}`;
  document.getElementById('formSuccess').hidden = false;
  window.location.href = `mailto:SMJ.serviceclient@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

document.getElementById('year').textContent = new Date().getFullYear();
