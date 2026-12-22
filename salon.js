// Lightweight consultation booking for the Lark Hair Studio concept. Sends and stores nothing.
(() => {
  const $ = (id) => document.getElementById(id);
  const form = $('bk'), daysEl = $('days'), slotsEl = $('slots'), err = $('bk-err'), done = $('bk-done');
  if (!form) return;
  const OPEN = { 2: [9.5, 18], 3: [9.5, 18], 4: [9.5, 18], 5: [9.5, 18], 6: [9, 16] }; // Tue-Sat; Sun and Mon closed
  const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const pad = (n) => String(n).padStart(2, '0');
  const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const label = (d) => `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
  const clock = (h) => `${pad(Math.floor(h))}:${h % 1 ? '30' : '00'}`;
  // Fixed made-up availability: the same day always shows the same taken slots.
  const taken = (k, t) => { let h = 7; for (const c of k + t) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h % 100 < 38; };

  const SHUT = ['12-25', '12-26', '1-1']; // bank holidays: closed
  const days = [];
  for (let i = 0, d = new Date(); days.length < 10 && i < 30; i++, d = new Date(d.getTime() + 864e5)) {
    if (OPEN[d.getDay()] && !SHUT.includes(`${d.getMonth() + 1}-${d.getDate()}`)) days.push(new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  }
  const chip = (name, value, text, disabled) => {
    const l = document.createElement('label'); l.className = 'chip' + (disabled ? ' off' : '');
    const i = document.createElement('input'); i.type = 'radio'; i.name = name; i.value = value; i.disabled = !!disabled;
    const s = document.createElement('span'); s.textContent = text;
    l.append(i, s); return l;
  };
  days.forEach((d) => daysEl.append(chip('day', key(d), label(d))));

  function showSlots(d) {
    slotsEl.replaceChildren();
    const [from, to] = OPEN[d.getDay()], now = new Date(), k = key(d);
    for (let h = from; h < to; h += 0.5) {
      const t = clock(h), at = new Date(d.getFullYear(), d.getMonth(), d.getDate(), Math.floor(h), h % 1 ? 30 : 0);
      const gone = at - now < 2 * 36e5 || taken(k, t);
      slotsEl.append(chip('time', t, gone ? `${t} taken` : t, gone));
    }
    if (!slotsEl.querySelector('input:not(:disabled)')) slotsEl.insertAdjacentHTML('beforeend', '<p class="none">Nothing left that day. Try another.</p>');
  }
  const val = (n) => (form.elements[n] && form.elements[n].value || '').trim();
  function summary() {
    const day = val('day'), time = val('time');
    const d = days.find((x) => key(x) === day);
    $('bk-sum').textContent = d && time ? `${label(d)} at ${time}, ${val('service') || 'consultation'}.` : 'Pick a day and a time to see your summary.';
  }
  form.addEventListener('change', (e) => {
    if (e.target.name === 'day') { showSlots(days.find((x) => key(x) === e.target.value)); }
    err.textContent = ''; summary();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const c = val('contact');
    const problem = !val('day') ? ['day', 'Pick a day.'] : !val('time') ? ['time', 'Pick a time.'] : !val('name') ? ['name', 'Add your name.']
      : !(/\S+@\S+\.\S+/.test(c) || c.replace(/\D/g, '').length >= 10) ? ['contact', 'Add a phone number or email so we can confirm.'] : null;
    if (problem) { err.textContent = problem[1]; const f = form.elements[problem[0]]; (f.length ? f[0] : f).focus(); return; }
    const d = days.find((x) => key(x) === val('day'));
    $('bk-when').textContent = `${label(d)} at ${val('time')}`;
    $('bk-who').textContent = val('name').split(/\s+/)[0];
    form.hidden = true; done.hidden = false; done.focus();
  });
  $('bk-again').addEventListener('click', () => {
    form.reset(); slotsEl.replaceChildren(); summary(); form.hidden = false; done.hidden = true; daysEl.querySelector('input').focus();
  });
  summary();
})();
