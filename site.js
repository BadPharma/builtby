import Letterize from './vendor/letterize.js';
const { gsap } = window;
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

// Hero: letters rise in once; on a fine pointer, letters near it lift and pick up the accent.
const heroLetters = letterize(document.querySelector('.hero h1'));
const INK = '#0E1116', ACC = '#2447F5';
if (!reduce) {
  gsap.from(heroLetters, { y: 36, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.025 });
  if (matchMedia('(pointer: fine)').matches) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', (e) => heroLetters.forEach((l) => {
      const r = l.getBoundingClientRect();
      const k = Math.max(0, 1 - Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / 150);
      gsap.to(l, { y: -10 * k, color: k > 0.4 ? ACC : INK, duration: 0.3, overwrite: 'auto' });
    }));
    hero.addEventListener('pointerleave', () => gsap.to(heroLetters, { y: 0, color: INK, duration: 0.5, overwrite: 'auto' }));
  }
}

// Project index: on fine pointers a preview image follows the cursor. Elsewhere the images stay inline.
const peek = document.querySelector('.peek'), peekImg = peek.querySelector('img');
if (!reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.documentElement.classList.add('hov');
  let x = 0, y = 0, cx = 0, cy = 0, run = false;
  const place = () => {
    cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
    peek.style.transform = `translate(${cx}px,${cy}px)`;
    run = peek.classList.contains('on') || Math.abs(x - cx) > 0.5 || Math.abs(y - cy) > 0.5;
    if (run) requestAnimationFrame(place);
  };
  const move = (nx, ny) => { x = nx + 24; y = Math.min(ny - 80, innerHeight - peek.offsetHeight - 12); if (!run) { run = true; requestAnimationFrame(place); } };
  document.querySelectorAll('.row').forEach((row) => {
    const show = () => { peekImg.src = row.dataset.img; peek.classList.add('on'); };
    row.addEventListener('pointerenter', (e) => { show(); move(e.clientX, e.clientY); cx = x; cy = y; });
    row.addEventListener('pointermove', (e) => move(e.clientX, e.clientY));
    row.addEventListener('pointerleave', () => peek.classList.remove('on'));
    row.addEventListener('focus', () => { const r = row.getBoundingClientRect(); show(); move(r.right - peek.offsetWidth - 24, r.top); });
    row.addEventListener('blur', () => peek.classList.remove('on'));
  });
}
document.getElementById('email').href = `mailto:${email}?subject=${encodeURIComponent('Website enquiry')}`;

// Quote request: posted to quote.php, which emails it to the site owner.
const qf = document.getElementById('quote');
if (qf) {
  const msg = document.getElementById('qmsg'), f = qf.elements, btn = qf.querySelector('button[type=submit]');
  f.t.value = Date.now();
  qf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const miss = ['name', 'email', 'need', 'about'].filter((k) => !f[k].value.trim());
    if (miss.length || !f.email.checkValidity() || !f.url.checkValidity()) {
      const bad = miss.length ? f[miss[0]] : (!f.email.checkValidity() ? f.email : f.url);
      msg.textContent = bad === f.email ? 'Please check your email address.' : bad === f.url ? 'Please start the website address with https://' : 'Please fill in your name, email, what you need and what your business does.';
      bad.focus(); return;
    }
    btn.disabled = true; msg.textContent = 'Sending...';
    try {
      const res = await fetch(qf.action, { method: 'POST', body: new FormData(qf), headers: { Accept: 'application/json' } });
      const data = await res.json();
      msg.textContent = data.message;
      if (data.ok) { qf.reset(); qf.querySelectorAll('label,button').forEach((el) => { el.hidden = true; }); }
    } catch {
      msg.textContent = `Sorry, that did not send. Please email ${email} instead.`;
    }
    btn.disabled = false; msg.focus();
  });
}
