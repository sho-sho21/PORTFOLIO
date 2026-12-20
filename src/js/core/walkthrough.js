// High-resolution interactive SHOSHO OS product walkthrough.
// Uses the real 2880x1800 desktop and 780x1688 mobile release-build captures
// stored in public/img/ (synthetic demo data: Pinewood Retreat).
// Zero third-party iframes, zero video compression, instant chapter switching.

const AUTO_SECONDS = 5.5;

export function initWalkthroughs() {
  for (const root of document.querySelectorAll('[data-walkthrough]')) {
    setupWalkthrough(root);
  }
}

function setupWalkthrough(root) {
  if (root.dataset.wtReady === '1') return;
  root.dataset.wtReady = '1';
  const slides = [...root.querySelectorAll('[data-wt-slide]')];
  const tabs = [...root.querySelectorAll('[data-wt-tab]')];
  const modeBtns = [...root.querySelectorAll('[data-wt-mode]')];
  const playBtn = root.querySelector('[data-wt-play]');
  const prevBtn = root.querySelector('[data-wt-prev]');
  const nextBtn = root.querySelector('[data-wt-next]');
  const zoomBtn = root.querySelector('[data-wt-zoom]');
  const counterEl = root.querySelector('[data-wt-counter]');
  const captionTitle = root.querySelector('h3[data-wt-title]');
  const captionLine = root.querySelector('p[data-wt-line]');
  const brandRes = root.querySelector('[data-wt-res]');
  const hotspotReadout = root.querySelector('[data-wt-hotspot-text]');
  const progressBar = root.querySelector('[data-wt-progress]');
  const stage = root.querySelector('[data-wt-stage]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!slides.length) return;

  let index = 0;
  let mode = 'desktop';
  let playing = !reduced;
  let hovered = false;
  let inView = false;
  let elapsed = 0;
  let lastTick = 0;
  let raf = 0;

  // Create reusable full-res lightbox once per walkthrough container.
  let modal = document.querySelector('[data-wt-modal]');
  if (!modal) {
    modal = document.createElement('div');
    modal.className = 'wt-modal';
    modal.dataset.wtModal = '';
    modal.hidden = true;
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Full resolution SHOSHO screenshot');
    modal.innerHTML = `
      <div class="wt-modal__backdrop" data-wt-modal-close></div>
      <div class="wt-modal__box">
        <div class="wt-modal__bar mono">
          <span data-wt-modal-title>SHOSHO OS</span>
          <button type="button" class="wt-modal__close" data-wt-modal-close aria-label="Close full-resolution view">Close ×</button>
        </div>
        <div class="wt-modal__frame">
          <img data-wt-modal-img alt="" decoding="async">
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
      if (e.target.closest('[data-wt-modal-close]')) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.hidden) closeModal();
    });
  }

  let modalOpener = null;
  function openModal() {
    const active = slides[index];
    const src = mode === 'mobile' ? active.dataset.wtMobileFull : active.dataset.wtDesktopFull;
    const img = modal.querySelector('[data-wt-modal-img]');
    const title = modal.querySelector('[data-wt-modal-title]');
    modalOpener = zoomBtn;
    img.src = src;
    img.alt = active.dataset.wtAlt || active.dataset.wtTitle || 'SHOSHO screen';
    title.textContent = `${active.dataset.wtTitle} · ${mode === 'mobile' ? '780×1688 mobile' : '2880×1800 desktop'} (synthetic demo data)`;
    modal.hidden = false;
    hovered = true;
    updatePlayState();
    modal.querySelector('.wt-modal__close')?.focus({ preventScroll: true });
  }

  function closeModal() {
    modal.hidden = true;
    hovered = false;
    updatePlayState();
    modalOpener?.focus({ preventScroll: true });
  }

  function selectHotspot(slide, pin) {
    const pins = [...slide.querySelectorAll('[data-wt-pin]')];
    pins.forEach((p) => {
      const on = p === pin;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    if (hotspotReadout && pin) {
      hotspotReadout.textContent = `${pin.dataset.wtPinLabel}: ${pin.dataset.wtPinText}`;
    }
  }

  function show(nextIdx, { focusTab = false, resetTimer = true } = {}) {
    index = (nextIdx + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const on = i === index;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-hidden', String(!on));
      if (on) {
        const firstPin = s.querySelector('[data-wt-pin]');
        if (firstPin && mode === 'desktop') selectHotspot(s, firstPin);
      }
    });
    tabs.forEach((t, i) => {
      const on = i === index;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      t.classList.toggle('is-active', on);
      t.classList.toggle('is-done', i < index);
      if (on && focusTab) t.focus();
    });
    const active = slides[index];
    if (counterEl) counterEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    if (captionTitle) captionTitle.textContent = active.dataset.wtTitle || '';
    if (captionLine) captionLine.textContent = active.dataset.wtLine || '';
    if (hotspotReadout) {
      const activePin = active.querySelector('[data-wt-pin].is-active') || active.querySelector('[data-wt-pin]');
      hotspotReadout.textContent =
        mode === 'mobile'
          ? 'Phone view (780×1688 capture) · tap Inspect for full resolution.'
          : activePin
            ? `${activePin.dataset.wtPinLabel}: ${activePin.dataset.wtPinText}`
            : active.dataset.wtLine || '';
    }
    if (resetTimer) {
      elapsed = 0;
      if (progressBar) progressBar.style.transform = 'scaleX(0)';
    }
  }

  function setMode(nextMode) {
    mode = nextMode === 'mobile' ? 'mobile' : 'desktop';
    root.dataset.wtView = mode;
    if (brandRes) {
      brandRes.textContent = mode === 'mobile' ? '780×1688' : '2880×1800';
    }
    modeBtns.forEach((b) => {
      const on = b.dataset.wtMode === mode;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    show(index, { resetTimer: false });
  }

  function updatePlayState() {
    if (playBtn) {
      playBtn.setAttribute('aria-pressed', String(playing));
      playBtn.setAttribute('aria-label', playing ? 'Pause walkthrough tour' : 'Play walkthrough tour');
      const label = playBtn.querySelector('[data-wt-play-label]');
      if (label) label.textContent = playing ? 'Pause' : 'Play tour';
      playBtn.classList.toggle('is-playing', playing);
    }
    if (playing && inView && !hovered && !document.hidden && !reduced) {
      if (!raf) {
        lastTick = performance.now();
        raf = requestAnimationFrame(tick);
      }
    } else if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }

  function tick(now) {
    raf = 0;
    if (!playing || !inView || hovered || document.hidden || reduced) return;
    const dt = Math.min(100, now - lastTick);
    lastTick = now;
    elapsed += dt / 1000;
    const p = Math.min(1, elapsed / AUTO_SECONDS);
    if (progressBar) progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
    if (p >= 1) {
      show(index + 1, { resetTimer: true });
    }
    raf = requestAnimationFrame(tick);
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => {
      show(i);
      updatePlayState();
    });
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        show(index + 1, { focusTab: true });
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        show(index - 1, { focusTab: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        show(0, { focusTab: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        show(slides.length - 1, { focusTab: true });
      }
    });
  });

  modeBtns.forEach((b) => {
    b.addEventListener('click', () => setMode(b.dataset.wtMode));
  });

  slides.forEach((s) => {
    s.querySelectorAll('[data-wt-pin]').forEach((pin) => {
      pin.addEventListener('click', () => {
        playing = false;
        selectHotspot(s, pin);
        updatePlayState();
      });
      pin.addEventListener('pointerenter', () => {
        if (window.matchMedia('(hover: hover)').matches) selectHotspot(s, pin);
      });
    });
  });

  playBtn?.addEventListener('click', () => {
    playing = !playing;
    if (playing && elapsed >= AUTO_SECONDS) elapsed = 0;
    updatePlayState();
  });
  prevBtn?.addEventListener('click', () => {
    playing = false;
    show(index - 1);
    updatePlayState();
  });
  nextBtn?.addEventListener('click', () => {
    playing = false;
    show(index + 1);
    updatePlayState();
  });
  zoomBtn?.addEventListener('click', openModal);

  // Subtle hover/focus pause so visitors can inspect UI pixels comfortably.
  stage?.addEventListener('pointerenter', () => {
    hovered = true;
    updatePlayState();
  });
  stage?.addEventListener('pointerleave', () => {
    hovered = false;
    updatePlayState();
  });
  root.addEventListener('focusin', () => {
    hovered = true;
    updatePlayState();
  });
  root.addEventListener('focusout', (e) => {
    if (root.contains(e.relatedTarget)) return;
    hovered = false;
    updatePlayState();
  });

  document.addEventListener('visibilitychange', () => updatePlayState());

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        updatePlayState();
      },
      { threshold: 0.2 },
    ).observe(root);
  } else {
    inView = true;
  }

  setMode('desktop');
  show(0, { resetTimer: true });
  updatePlayState();
}
