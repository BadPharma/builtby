import Letterize from './vendor/letterize.js';
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const email = document.body.dataset.email;

// Split a plain-text heading into words (never broken across lines) and letters.
export function letterize(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text);
  el.textContent = '';
  text.split(/\s+/).forEach((word, i, all) => {
    const s = document.createElement('span');
    s.className = 'wd'; s.setAttribute('aria-hidden', 'true'); s.textContent = word;
    el.append(s);
    if (i < all.length - 1) el.append(' ');
  });
  return new Letterize({ targets: el.querySelectorAll('.wd'), className: 'ltr' }).listAll;
}

// Hero: letters drop in like a hung shop sign; letters near the pointer lift.
const heroLetters = letterize(document.querySelector('.hero h1'));
if (!reduce) {
  gsap.from(heroLetters, { y: -140, rotate: () => gsap.utils.random(-30, 30), opacity: 0, duration: 1.1, ease: 'bounce.out', stagger: 0.03 });
  if (matchMedia('(pointer: fine)').matches) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', (e) => heroLetters.forEach((l) => {
      const r = l.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const k = Math.max(0, 1 - Math.hypot(dx, dy) / 170);
      gsap.to(l, { y: -26 * k, rotate: (dx < 0 ? 1 : -1) * 9 * k, color: k > 0.35 ? '#B8892B' : '#14211B', duration: 0.35, overwrite: 'auto' });
    }));
    hero.addEventListener('pointerleave', () => gsap.to(heroLetters, { y: 0, rotate: 0, color: '#14211B', duration: 0.6, overwrite: 'auto' }));
  }
}

// Smooth scrolling, tied to ScrollTrigger. Off when the visitor asks for less motion.
if (!reduce && window.Lenis) {
  const lenis = new window.Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

// The street: scrolling down walks the page sideways past each shopfront.
gsap.matchMedia().add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
  const pin = document.querySelector('.street-pin'), track = document.querySelector('.track'), sky = document.querySelector('.skyline');
  const dist = () => track.scrollWidth - innerWidth;
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
  tl.to(track, { x: () => -dist(), duration: 1 }, 0).to(sky, { x: () => -dist() * 0.3, duration: 1 }, 0);
  gsap.from('.shop .awn', { scaleY: 0.1, duration: 0.7, ease: 'back.out(2)', stagger: 0.15, scrollTrigger: { trigger: '.street', start: 'top 65%', once: true } });
});
document.fonts.ready.then(() => ScrollTrigger.refresh());

// Hang your sign: type a name, watch it appear letter by letter on the To-let unit.
const board = document.getElementById('signboard'), input = document.getElementById('bizname'), shop = document.getElementById('sign');
const signMail = document.getElementById('signmail');
const mailto = (subject) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;
function hang() {
  const name = input.value.trim() || 'Your business';
  board.textContent = name; board.setAttribute('aria-label', name);
  const letters = new Letterize({ targets: board, className: 'ltr' }).listAll;
  if (!reduce) gsap.from(letters, { y: -30, opacity: 0, duration: 0.4, ease: 'back.out(2.5)', stagger: 0.025, overwrite: 'auto' });
  signMail.href = mailto(`Website for ${name}`);
}
input.addEventListener('input', hang);
document.querySelectorAll('.swatches button').forEach((b) => b.addEventListener('click', () => {
  shop.style.setProperty('--c', getComputedStyle(b).getPropertyValue('--s'));
  document.querySelectorAll('.swatches button').forEach((o) => o.setAttribute('aria-pressed', o === b));
}));
hang();
document.getElementById('email').href = mailto('Website enquiry');

// Quote request: builds an email in the visitor's mail app; nothing is stored or sent by this page.
const qf = document.getElementById('quote');
if (qf) {
  const msg = document.getElementById('qmsg'), box = document.getElementById('qfallback'), txt = document.getElementById('qtext');
  document.getElementById('qaddr').textContent = email; document.getElementById('qaddr').href = `mailto:${email}`;
  qf.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = qf.elements, miss = ['name', 'email', 'need', 'about'].filter((k) => !f[k].value.trim());
    if (miss.length || !f.email.checkValidity() || !f.url.checkValidity()) {
      const bad = miss.length ? f[miss[0]] : (!f.email.checkValidity() ? f.email : f.url);
      msg.textContent = bad === f.email ? 'Please check your email address.' : bad === f.url ? 'Please start the website address with https://' : 'Please fill in your name, email, what you need and what your business does.';
      bad.focus(); return;
    }
    const line = (k, v) => (v.trim() ? `${k}: ${v.trim()}\n` : '');
    const body = `Quote request\n\n${line('Name', f.name.value)}${line('Email', f.email.value)}${line('Business', f.biz.value)}${line('Needs', f.need.value)}${line('What the business does', f.about.value)}${line('Current site', f.url.value)}${line('Text and photos', f.content.value)}${line('Wanted live', f.when.value)}${line('Other', f.more.value)}`;
    const subject = `Quote request${f.biz.value.trim() ? ' from ' + f.biz.value.trim() : ''}`;
    txt.value = body; box.hidden = false;
    msg.textContent = 'Opening your email app. If nothing opens, copy the request below and send it yourself.';
    msg.focus();
    location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
  document.getElementById('qcopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(txt.value); msg.textContent = 'Copied. Paste it into an email.'; }
    catch { txt.select(); msg.textContent = 'Press and hold the text, then copy it.'; }
  });
}
