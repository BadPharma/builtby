import Letterize from './vendor/letterize.js';
const { gsap, ScrollTrigger } = window;
gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function letterize(el) {
  const text = el.textContent.trim();
  el.setAttribute('aria-label', text); el.textContent = '';
  text.split(/\s+/).forEach((word, i, all) => {
    const s = document.createElement('span');
    s.className = 'wd'; s.setAttribute('aria-hidden', 'true'); s.textContent = word; el.append(s);
    if (i < all.length - 1) el.append(' ');
  });
  return new Letterize({ targets: el.querySelectorAll('.wd'), className: 'ltr' }).listAll;
}
const page = document.body.dataset.page;
const h1 = letterize(document.querySelector('h1'));
const rows = gsap.utils.toArray('[data-row]');

if (!reduce) {
  if (page === 'bakery') {
    // Letters prove up like dough; a ticker runs along the band.
    gsap.from(h1, { scale: 0.2, y: 50, rotate: () => gsap.utils.random(-25, 25), opacity: 0, duration: 0.8, ease: 'back.out(1.7)', stagger: { each: 0.05, from: 'random' } });
    gsap.to('.ticker-track', { xPercent: -50, repeat: -1, ease: 'none', duration: 22 });
    ScrollTrigger.batch(rows, { onEnter: (b) => gsap.from(b, { clipPath: 'inset(0 100% 0 0)', duration: 0.7, stagger: 0.08, ease: 'power2.out' }), once: true });
  }
  if (page === 'plumber') {
    // Letters drip in; the pipe at the edge fills as you scroll.
    gsap.from(h1, { y: -160, opacity: 0, duration: 0.9, ease: 'bounce.out', stagger: 0.035 });
    gsap.to('.water', { scaleY: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.4 } });
  }
  if (page === 'salon') {
    // Smooth scroll, a wipe-in arch that follows the pointer, a soft blur-in headline.
    if (window.Lenis) { const l = new window.Lenis(); l.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
    gsap.from(h1, { opacity: 0, filter: 'blur(12px)', y: 14, duration: 0.9, ease: 'power2.out', stagger: 0.03 });
    gsap.from('.arch', { clipPath: 'inset(100% 0 0 0)', duration: 1.3, ease: 'power3.out' });
    if (matchMedia('(pointer: fine)').matches) {
      const x = gsap.quickTo('.arch-in', 'x', { duration: 0.8 }), y = gsap.quickTo('.arch-in', 'y', { duration: 0.8 });
      addEventListener('pointermove', (e) => { x((e.clientX / innerWidth - 0.5) * -28); y((e.clientY / innerHeight - 0.5) * -20); });
    }
    ScrollTrigger.batch(rows, { onEnter: (b) => gsap.from(b, { x: -30, opacity: 0, duration: 0.6, stagger: 0.08, ease: 'power2.out' }), once: true });
  }
}
