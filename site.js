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
const INK = '#F1F2F4', ACC = '#7F9BFF';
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

// Quote request: asked one question at a time, building a letter; posted to quote.php, which emails it to the site owner.
// Without JS the plain form shows as it is in the HTML.
const qf = document.getElementById('quote');
if (qf) {
  const msg = document.getElementById('qmsg'), f = qf.elements, btn = qf.querySelector('button[type=submit]');
  f.t.value = Date.now();

  // Required questions first. Each entry: field name, how its answer reads in the letter.
  const steps = [
    ['name', (v) => `Hi Amal, I'm ${v}.`], ['need', (v) => `What I need: ${v}.`], ['about', (v) => `About us: ${v}`],
    ['email', (v) => `Reply to me at ${v}.`], ['biz', (v) => `The business or project is ${v}.`], ['url', (v) => `Current website: ${v}`],
    ['content', (v) => `Text and photos ready: ${v}.`], ['when', (v) => `I'd like it live: ${v}.`], ['more', (v) => `Also: ${v}`],
  ];
  const required = steps.filter(([k]) => f[k].required).length, last = steps.length;
  let at = 0, reviewed = false; // once reviewed, editing an answer returns straight to the review
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const letter = el('p', { className: 'letter' }), count = el('p', { className: 'note' }), nav = el('p', { className: 'qnav' });
  const back = el('button', { type: 'button', className: 'btn alt', textContent: 'Back' });
  const next = el('button', { type: 'submit', className: 'btn' });
  const rest = el('button', { type: 'button', className: 'qlink', textContent: 'Skip the rest and review' });
  const send = btn.parentElement;
  nav.append(back, next, rest);
  qf.prepend(letter, count);
  send.before(nav);

  const filled = (k) => f[k].value.trim() && f[k].value !== 'Not sure';
  const problem = (k) => {
    if (f[k].required && !f[k].value.trim()) return 'Please answer this one, it helps me quote.';
    if (!f[k].checkValidity()) return k === 'email' ? 'Please check your email address.' : 'Please start the website address with https://';
    return '';
  };
  const label = () => { if (at < last) next.textContent = reviewed ? 'Done' : !f[steps[at][0]].required && !filled(steps[at][0]) ? 'Skip' : 'Next'; };

  const show = (n, focus = true) => {
    at = n;
    reviewed ||= n === last;
    msg.textContent = '';
    letter.textContent = '';
    steps.forEach(([k, say], i) => {
      f[k].closest('label').hidden = i !== at;
      if (i === at || !filled(k)) return;
      const b = el('button', { type: 'button', className: 'qlink', textContent: say(f[k].value.trim()), title: 'Change this answer' });
      b.addEventListener('click', () => show(i));
      letter.append(b, ' ');
    });
    letter.hidden = !letter.childElementCount;
    count.textContent = at < last ? `Question ${at + 1} of ${last}` : 'Here is your note. Tap any line to change it.';
    back.hidden = !at;
    next.hidden = at === last;
    rest.hidden = reviewed || at < required || at === last;
    send.hidden = at !== last;
    label();
    if (!focus) return;
    const target = at < last ? f[steps[at][0]] : btn;
    target.focus({ preventScroll: true });
    if (!reduce) gsap.from(target.closest('label, p'), { y: 12, opacity: 0, duration: 0.3 });
  };
  back.addEventListener('click', () => show(at - 1));
  rest.addEventListener('click', () => { const p = problem(steps[at][0]); if (p) { msg.textContent = p; f[steps[at][0]].focus(); } else show(last); });
  qf.addEventListener('input', label);

  // Hidden until someone asks for a quote.
  const start = el('button', { type: 'button', className: 'btn', textContent: 'Start your quote' });
  const open = () => {
    if (!qf.hidden) return;
    qf.hidden = false; start.hidden = true;
    show(0);
  };
  qf.before(start);
  qf.hidden = true;
  start.addEventListener('click', open);
  document.querySelectorAll('a[href="#contact"]').forEach((a) => a.addEventListener('click', () => setTimeout(open))); // after the jump, which would drop focus
  if (location.hash === '#contact') open();

  qf.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (at < last) {
      const p = problem(steps[at][0]);
      if (p) { msg.textContent = p; f[steps[at][0]].focus(); } else show(reviewed ? last : at + 1);
      return;
    }
    const bad = steps.findIndex(([k]) => problem(k));
    if (bad >= 0) { const p = problem(steps[bad][0]); show(bad); msg.textContent = p; return; }
    btn.disabled = true; msg.textContent = 'Sending...';
    try {
      const res = await fetch(qf.action, { method: 'POST', body: new FormData(qf), headers: { Accept: 'application/json' } });
      const data = await res.json();
      msg.textContent = data.message;
      if (data.ok) { qf.reset(); [letter, count, nav, send, ...qf.querySelectorAll('label, .note:not(#qmsg)')].forEach((x) => { x.hidden = true; }); }
    } catch {
      msg.textContent = `Sorry, that did not send. Please email ${email} instead.`;
    }
    btn.disabled = false; msg.focus();
  });
}
