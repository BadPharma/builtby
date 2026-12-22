(function () {
  'use strict';
  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Archive filter works without GSAP too; Flip only animates it.
  var cards = [].slice.call(document.querySelectorAll('.card'));
  var btns = [].slice.call(document.querySelectorAll('.filters button'));
  var count = document.getElementById('count');
  var hasFlip = !!(window.gsap && window.Flip);
  if (hasFlip) gsap.registerPlugin(Flip);
  var names = { all: 'all', house: 'house', interior: 'interior', public: 'public' };
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-f');
      var state = hasFlip && !rm ? Flip.getState(cards) : null;
      var shown = 0;
      cards.forEach(function (c) {
        var off = f !== 'all' && c.getAttribute('data-cat') !== f;
        c.classList.toggle('is-off', off);
        if (!off) shown++;
      });
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      count.textContent = 'Showing ' + (f === 'all' ? 'all ' : '') + shown + ' ' + (f === 'all' ? '' : names[f] + ' ') + 'project' + (shown === 1 ? '' : 's') + '.';
      if (state) {
        Flip.from(state, {
          duration: 0.7, ease: 'power2.inOut', absolute: true, scale: true,
          onEnter: function (els) { return gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5, delay: 0.2 }); },
          onLeave: function (els) { return gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.35 }); }
        });
      }
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  // A filter must not hide the card an index link points at.
  var reveal = function (id) {
    var c = id && document.getElementById(id);
    if (c && c.classList.contains('is-off') && btns[0]) btns[0].click();
  };
  window.addEventListener('hashchange', function () { reveal(location.hash.slice(1)); });
  [].forEach.call(document.querySelectorAll('.idx a'), function (a) {
    a.addEventListener('click', function () { reveal(a.getAttribute('href').slice(1)); });
  });

  if (!window.gsap || !window.ScrollTrigger) {
    var hi = document.querySelector('.hero-fig img'); if (hi) hi.style.clipPath = 'none';
    return;
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  gsap.registerPlugin(ScrollTrigger);

  // Lenis smooth scrolling, driven by the GSAP ticker.
  if (!rm && window.Lenis) {
    var lenis = new Lenis({ anchors: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  // Hero picture opens like a blind being raised.
  if (!rm) {
    gsap.fromTo('.hero-fig img', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power3.inOut', onComplete: function () { this.targets()[0].style.clipPath = 'none'; } });
  }

  // Sideways gallery: only on wide, hover-capable screens without reduced motion.
  var sec = document.querySelector('.hs');
  var track = document.querySelector('.hs-track');
  var now = document.getElementById('hs-now');
  var fill = document.getElementById('hs-fill');
  var panels = document.querySelectorAll('.hs-panel');
  var mm = gsap.matchMedia();
  mm.add('(min-width: 900px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', function () {
    sec.classList.add('is-h');
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    var tween = gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: {
        trigger: sec, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + Math.round(window.innerHeight * 3.3); },
        onUpdate: function (s) {
          var n = Math.min(panels.length, Math.max(1, Math.round(s.progress * panels.length)));
          now.textContent = ('0' + n).slice(-2);
          fill.style.transform = 'scaleX(' + s.progress + ')';
        }
      }
    });
    panels.forEach(function (p) {
      var img = p.querySelector('img');
      gsap.fromTo(img, { xPercent: -7 }, {
        xPercent: 7, ease: 'none',
        scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true }
      });
    });
    return function () { sec.classList.remove('is-h'); gsap.set(track, { clearProps: 'transform' }); };
  });

  // Everything else (touch, narrow, reduced motion): native scroll-snap carousel.
  mm.add('(max-width: 899px), (hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)', function () {
    sec.classList.add('is-c');
    track.tabIndex = 0;
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', 'Selected projects, scroll sideways');
    var upd = function () {
      var max = track.scrollWidth - track.clientWidth;
      var pr = max > 0 ? track.scrollLeft / max : 0;
      var n = Math.min(panels.length, Math.max(1, Math.round(pr * panels.length)));
      now.textContent = ('0' + n).slice(-2);
      fill.style.transform = 'scaleX(' + pr + ')';
    };
    track.addEventListener('scroll', upd, { passive: true });
    upd();
    return function () {
      sec.classList.remove('is-c');
      track.removeEventListener('scroll', upd);
      track.removeAttribute('tabindex'); track.removeAttribute('role'); track.removeAttribute('aria-label');
    };
  });

  // Index: preview image follows the cursor.
  var peek = document.getElementById('peek');
  var list = document.querySelector('.idx');
  if (peek && list && window.matchMedia('(min-width: 860px) and (hover: hover) and (pointer: fine)').matches) {
    var qx = gsap.quickTo(peek, 'x', { duration: rm ? 0 : 0.5, ease: 'power3' });
    var qy = gsap.quickTo(peek, 'y', { duration: rm ? 0 : 0.5, ease: 'power3' });
    var show = function (a) {
      peek.src = a.querySelector('.thumb').src;
      gsap.to(peek, { autoAlpha: 1, duration: rm ? 0 : 0.2 });
    };
    var hide = function () { gsap.to(peek, { autoAlpha: 0, duration: rm ? 0 : 0.2 }); };
    [].forEach.call(list.querySelectorAll('a'), function (a) {
      a.addEventListener('mouseenter', function () { show(a); });
      a.addEventListener('focus', function () {
        var r = a.getBoundingClientRect();
        qx(r.right - 300); qy(r.top - 60); show(a);
      });
      a.addEventListener('blur', hide);
    });
    list.addEventListener('mousemove', function (e) { qx(e.clientX + 28); qy(e.clientY - 90); });
    list.addEventListener('mouseleave', hide);
  }
})();
