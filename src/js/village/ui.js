// The rooms inside each building: a corridor you zoom through, one room per step.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function createInterior({ reduced, onLeave }) {
  let el = null, rooms = [], frames = [], q = 0, goal = 0, moved = 0, opener = null;

  const paint = () => {
    rooms.forEach((r, i) => {
      const d = i - q;
      const show = d > -0.62 && d < 0.9;
      r.style.visibility = show ? 'visible' : 'hidden';
      if (!show) return;
      const s = reduced ? 1 : d >= 0 ? 1 / (1 + d * 1.9) : 1 - d * 2.4;
      r.style.transform = `scale(${s.toFixed(4)})`;
      r.style.opacity = d >= 0 ? Math.max(0, 1 - d * 1.75) : Math.max(0, 1 + d * 2.1);
    });
    frames.forEach((f, i) => {
      const n = frames.length;
      const k = (((i - q * 1.5) % n) + n) % n;
      f.style.transform = `scale(${(2.5 * Math.pow(0.6, k)).toFixed(4)})`;
      f.style.opacity = Math.min(1, k * 0.9) * (1 - k / n) * (0.1 + 0.8 * Math.min(1, Math.abs(goal - q) * 2.4));
    });
  };
  const settle = () => {
    const i = Math.round(goal);
    rooms.forEach((r, k) => { r.inert = k !== i; });
    if (!el) return;
    el.querySelector('.interior__steps').hidden = rooms.length < 2;
    el.querySelector('[data-room-no]').textContent = i + 1;
    el.querySelector('[data-room-prev]').disabled = i === 0;
    el.querySelector('[data-room-next]').disabled = i === rooms.length - 1;
  };
  // Shrink the type a little when a room is taller than the screen; scroll only as a last resort.
  const fit = () => rooms.forEach((r) => {
    r.style.setProperty('--fit', 1);
    for (let f = 1; f > 0.8 && r.scrollHeight > r.clientHeight + 1; f -= 0.04) r.style.setProperty('--fit', (f - 0.04).toFixed(2));
    r.classList.toggle('is-long', r.scrollHeight > r.clientHeight + 1);
  });

  const go = (i, focus) => {
    goal = Math.min(Math.max(i, 0), rooms.length - 1);
    settle();
    if (focus) rooms[goal].focus({ preventScroll: true });
  };

  // A scroll, swipe or arrow key walks through a tour first, then on to the next room.
  const step = (dir, focus) => {
    if (rooms[Math.round(goal)].querySelector('[data-tour]')?.moveTour?.(dir)) return;
    go(Math.round(goal) + dir, focus);
  };

  return {
    get open() { return !!el; },
    show(id) {
      opener = document.activeElement;
      el = document.querySelector(`[data-interior="${id}"]`);
      rooms = $$('[data-room]', el);
      const depth = el.querySelector('.interior__depth');
      if (!depth.querySelector('.doorway')) for (let i = 0; i < 6; i++) { const f = document.createElement('i'); f.className = 'doorway'; f.setAttribute('aria-hidden', 'true'); depth.prepend(f); }
      frames = $$('.doorway', depth);
      el.hidden = false;
      q = goal = 0;
      fit();
      settle();
      paint();
      void el.offsetWidth;
      el.classList.add('is-in');
      el.querySelector('[data-leave]').focus({ preventScroll: true });
    },
    hide() {
      if (!el) return;
      const gone = el;
      el = null;
      gone.classList.remove('is-in');
      setTimeout(() => { if (gone !== el) gone.hidden = true; }, reduced ? 0 : 420);
      opener?.focus?.({ preventScroll: true });
      onLeave();
    },
    /** One gesture, one room. Returns false when a long room should scroll itself first. */
    wheel(dy, now) {
      const r = rooms[Math.round(goal)];
      if (r.classList.contains('is-long')) {
        const end = r.scrollTop + r.clientHeight >= r.scrollHeight - 2;
        if ((dy > 0 && !end) || (dy < 0 && r.scrollTop > 1)) { r.scrollTop += dy; moved = now; return; }
      }
      if (now - moved < 520 || Math.abs(dy) < 8) return;
      moved = now;
      step(Math.sign(dy));
    },
    step,
    goTour() { go(rooms.findIndex((r) => r.querySelector('[data-tour]')), true); },
    next(focus) { go(Math.round(goal) + 1, focus); },
    prev(focus) { go(Math.round(goal) - 1, focus); },
    resize() { if (el) { fit(); paint(); } },
    tick(dt) {
      if (!el || Math.abs(goal - q) < 0.0005) return;
      q = reduced ? goal : q + (goal - q) * (1 - Math.exp(-dt * 7));
      if (Math.abs(goal - q) < 0.001) q = goal;
      paint();
    },
    trap(e) {
      const f = $$('a[href],button:not([disabled])', el).filter((x) => !x.closest('[inert]'));
      if (!f.length) return;
      const a = f[0], z = f.at(-1);
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    },
  };
}

export function contactIntents(list, profile) {
  const root = document.querySelector('.intents');
  if (!root) return;
  const mail = document.querySelector('[data-send="email"]'), wa = document.querySelector('[data-send="wa"]');
  const set = (id) => {
    const c = list.find((x) => x.id === id);
    $$('[data-intent]', root).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.intent === id)));
    mail.href = `mailto:${profile.email}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`;
    wa.href = `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(c.body)}`;
  };
  root.addEventListener('click', (e) => { const b = e.target.closest('[data-intent]'); if (b) set(b.dataset.intent); });
  set(list[0].id);
}
