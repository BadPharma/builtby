(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- exploded view ---------- */
  var svg = document.getElementById('bike');
  var slider = document.getElementById('explode');
  var help = document.getElementById('explode-help');
  var parts = Array.prototype.slice.call(svg.querySelectorAll('.part')).sort(function (a, b) { return a.dataset.n - b.dataset.n; });
  var items = document.querySelectorAll('#partlist li');
  var tl = null;

  function show(p) {
    slider.value = Math.round(p * 100);
    help.textContent = slider.value + '% apart';
  }

  slider.parentNode.hidden = false; // slider needs JS
  var st = null;
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    tl = gsap.timeline({ paused: true });
    parts.forEach(function (g, i) {
      tl.to(g, { x: +g.dataset.dx, y: +g.dataset.dy, duration: 1, ease: 'power2.inOut' }, i * 0.06);
    });
    tl.eventCallback('onUpdate', function () { show(tl.progress()); });
    slider.addEventListener('input', function () {
      var p = slider.value / 100;
      // when pinned, scroll is the source of truth: move the page to match
      if (st && st.isActive) window.scrollTo(0, st.start + p * (st.end - st.start));
      else { tl.progress(p); show(p); }
    });
    var mm = gsap.matchMedia();
    mm.add('(min-width: 861px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)', function () {
      st = ScrollTrigger.create({
        trigger: '.exploded .pin', start: 'top top+=60', end: '+=1400', pin: true,
        scrub: 0.4, animation: tl, anticipatePin: 1
      });
    });
  } else {
    // no GSAP: the slider still works with plain SVG transforms
    slider.addEventListener('input', function () {
      var p = slider.value / 100;
      parts.forEach(function (g) {
        g.setAttribute('transform', 'translate(' + g.dataset.dx * p + ' ' + g.dataset.dy * p + ')');
      });
      show(p);
    });
  }

  function hi(i, on) {
    if (parts[i]) parts[i].classList.toggle('on', on);
    if (items[i]) items[i].classList.toggle('on', on);
  }
  items.forEach(function (li, i) {
    li.addEventListener('mouseenter', function () { hi(i, true); });
    li.addEventListener('mouseleave', function () { hi(i, false); });
  });
  parts.forEach(function (g, i) {
    g.addEventListener('mouseenter', function () { hi(i, true); });
    g.addEventListener('mouseleave', function () { hi(i, false); });
  });

  /* ---------- diagnostic terminal ---------- */
  var term = document.getElementById('term');
  var screen = document.getElementById('screen');
  var live = document.getElementById('live');
  var form = document.getElementById('tf');
  var input = document.getElementById('ti');
  var label = document.getElementById('tl');
  var optsEl = document.getElementById('opts');
  var stepEl = document.getElementById('step');
  var restart = document.getElementById('restart');

  var Q = [
    { t: 'What is the problem?', o: ['Will not power on, or battery trouble', 'Brakes, gears or general wear', 'I want my bike converted to electric'] },
    { t: 'How old is the bike?', o: ['Under 2 years', '2 to 5 years', 'Over 5 years'] },
    { t: 'How soon do you need it?', o: ['This week', 'Whenever suits', 'Just curious'] }
  ];
  var BANDS = [[60, 220], [45, 160], [450, 1100]];
  var AGE = [1, 1.1, 1.25];
  var ans, q, busy, timer;

  function r5(n) { return Math.round(n / 5) * 5; }
  function gbp(n) { return '\u00a3' + n.toLocaleString('en-GB'); }

  function quote(a) {
    var b = BANDS[a[0]], m = AGE[a[1]];
    var lo = r5(b[0]), hi = r5(b[1] * m);
    var lines = [];
    lines.push('Illustrative band: ' + gbp(lo) + ' to ' + gbp(hi) + ' (parts and labour).');
    if (a[0] === 0) lines.push('Advice: bring the battery and charger. Most power faults are a loose plug, a tired charger or worn cells, and we test in that order.');
    if (a[0] === 1) lines.push('Advice: worn chains and pads are cheap if caught early. A health check first tells you what really needs doing.');
    if (a[0] === 2) lines.push('Advice: conversion suits most steel and aluminium frames with standard dropouts. We check the frame before quoting.');
    if (a[1] === 2) lines.push('Note: bikes over 5 years old often need extra parts, so the top of the band is likelier.');
    if (a[2] === 0) lines.push('Timing: a real shop would book you in this week. This one is made up, so nothing is booked.');
    lines.push('Reminder: these figures are invented to show how the tool works. This is not a real quote.');
    return lines.join('\n');
  }

  function type(text, done) {
    var s = text + '\n';
    live.textContent = text; // screen readers get the whole line at once
    if (reduce) { screen.textContent += s; screen.scrollTop = 1e6; done(); return; }
    var i = 0; busy = true; screen.classList.add('typing');
    (function step() {
      var n = Math.min(3, s.length - i);
      screen.textContent += s.substr(i, n); i += n;
      screen.scrollTop = 1e6;
      if (i < s.length) timer = setTimeout(step, 14);
      else { busy = false; screen.classList.remove('typing'); done(); }
    })();
  }

  function keepVisible(el) { el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); }
  input.addEventListener('focus', function () { setTimeout(function () { keepVisible(input); }, 300); });

  function ask() {
    var d = Q[q];
    stepEl.textContent = 'question ' + (q + 1) + ' of 3';
    form.hidden = true;
    type('Q' + (q + 1) + '. ' + d.t + '\n' + d.o.map(function (o, i) { return '  ' + (i + 1) + '  ' + o; }).join('\n'), function () {
      label.textContent = 'Question ' + (q + 1) + ': ' + d.t + ' Type 1, 2 or 3';
      optsEl.innerHTML = '';
      d.o.forEach(function (o, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = (i + 1) + '  ' + o;
        b.addEventListener('click', function () { answer(i); });
        optsEl.appendChild(b);
      });
      form.hidden = false; input.value = '';
      if (q > 0) { input.focus({ preventScroll: true }); keepVisible(input); }
    });
  }

  function answer(i) {
    if (busy) return;
    ans.push(i);
    screen.textContent += '> ' + (i + 1) + '\n';
    q++;
    if (q < Q.length) ask();
    else {
      form.hidden = true; stepEl.textContent = 'result';
      type(quote(ans), function () { restart.hidden = false; restart.focus({ preventScroll: true }); keepVisible(restart); });
    }
  }

  function start() {
    clearTimeout(timer); busy = false;
    ans = []; q = 0; screen.textContent = ''; restart.hidden = true;
    type('Volt & Spoke diagnostic. Three questions, then a plain-English price band.\nThe bands are illustrative, not a real quote.', ask);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = parseInt(input.value, 10);
    if (v >= 1 && v <= 3) answer(v - 1);
    else {
      input.value = ''; live.textContent = '';
      requestAnimationFrame(function () { live.textContent = 'Please type 1, 2 or 3.'; });
      input.focus();
    }
  });
  restart.addEventListener('click', start);

  // start when first visible, so the typing is seen (and focus does not jump on load)
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); start(); }
    }, { threshold: 0.3 });
    io.observe(term);
  } else start();
  // the static band list stays as a reference; shorten it once the terminal runs
  var fb = document.getElementById('fallback');
  fb.querySelector('p').textContent = 'The same bands in one place. Bike under 2 years old: bottom of each range. Over 5 years: add up to a quarter.';
})();
