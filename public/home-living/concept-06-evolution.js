/* Living Desk 06.8: background-only cursor illumination.
   This is decorative and never intercepts controls or modifies chart data. */
(() => {
  'use strict';
  const selectors = '.living-hero, .living-manifesto, .living-method, .living-evidence, .living-platform, .living-outro';
  function mount() {
    const host = document.querySelector('.concept-living');
    if (!host) return;
    const stage = host.querySelector('.living-stage');
    if (!stage) return;

    // The page-wide grid is painted above the section contents. Punch out only
    // the circular process illustration; preserve the coordinates everywhere else.
    // Independent of pointer/animation preferences so it works on touch and reduce-motion.
    const orbit = stage.querySelector('.living-method-panel > .living-process-art');
    if (orbit) {
      let orbitFrame = 0;
      const alignOrbitMask = () => {
        orbitFrame = 0;
        if (!stage.isConnected || !orbit.isConnected) return;
        const origin = stage.getBoundingClientRect();
        const art = orbit.getBoundingClientRect();
        if (art.width <= 2 || art.height <= 2) {
          stage.removeAttribute('data-living-orbit-mask');
          return;
        }
        stage.style.setProperty('--living-orbit-mask-x', (art.left-origin.left).toFixed(2)+'px');
        stage.style.setProperty('--living-orbit-mask-y', (art.top-origin.top).toFixed(2)+'px');
        stage.style.setProperty('--living-orbit-mask-w', art.width.toFixed(2)+'px');
        stage.style.setProperty('--living-orbit-mask-h', art.height.toFixed(2)+'px');
        stage.setAttribute('data-living-orbit-mask','on');
      };
      const scheduleOrbitMask = () => {
        if (!orbitFrame) orbitFrame=window.requestAnimationFrame(alignOrbitMask);
      };
      alignOrbitMask();
      if ('ResizeObserver' in window) {
        const observer=new ResizeObserver(scheduleOrbitMask);
        observer.observe(stage);
        observer.observe(orbit);
      }
      window.addEventListener('resize',scheduleOrbitMask,{passive:true});
      document.fonts?.ready.then(scheduleOrbitMask);
    }
    const enabled =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !window.matchMedia('(forced-colors: active)').matches;
    if (!enabled) return;

    const sections = [...host.querySelectorAll(selectors)];
    // The static grid is one element covering the full page. Align each
    // localized pointer highlight to that same origin, across section seams.
    let layoutFrame = 0;
    const alignToPage = () => {
      layoutFrame = 0;
      if (!stage.isConnected) return;
      const origin = stage.getBoundingClientRect();
      sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        section.style.setProperty('--living-grid-phase-x', (origin.left - rect.left).toFixed(2) + 'px');
        section.style.setProperty('--living-grid-phase-y', (origin.top - rect.top).toFixed(2) + 'px');
      });
    };
    const onLayout = () => {
      if (!layoutFrame) layoutFrame = window.requestAnimationFrame(alignToPage);
    };
    alignToPage();
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(onLayout);
      observer.observe(stage);
      sections.forEach(section => observer.observe(section));
    }
    window.addEventListener('resize', onLayout, { passive: true });
    sections.forEach(section => {
      if (section.querySelector(':scope > .living-grid-glow')) return;
      const light = document.createElement('span');
      light.className = 'living-grid-glow';
      light.setAttribute('aria-hidden', 'true');
      // Append instead of prepending: .living-hero depends on its existing
      // first-child for full-width grid placement. A decorative element must
      // never change the semantic order or occupancy of the grid.
      light.style.position = 'absolute';
      light.style.inset = '0';
      light.style.pointerEvents = 'none';
      light.style.zIndex = '0';
      section.appendChild(light);
    });
    let current = null;
    let pointerX = 0;
    let pointerY = 0;
    let queuedFrame = 0;

    function deactivate() {
      if (current) {
        current.removeAttribute('data-grid-glow');
        current = null;
      }
      if (queuedFrame) window.cancelAnimationFrame(queuedFrame);
      queuedFrame = 0;
    }
    function update() {
      queuedFrame = 0;
      if (!current || !current.isConnected) return;
      const rect = current.getBoundingClientRect();
      current.style.setProperty('--living-glow-x', (pointerX - rect.left).toFixed(1) + 'px');
      current.style.setProperty('--living-glow-y', (pointerY - rect.top).toFixed(1) + 'px');
      current.setAttribute('data-grid-glow', 'on');
    }
    host.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') {
        deactivate();
        return;
      }
      const target = event.target;
      const section = target instanceof Element ? target.closest(selectors) : null;
      if (!section || !host.contains(section)) {
        deactivate();
        return;
      }
      if (section !== current) {
        if (current) current.removeAttribute('data-grid-glow');
        current = section;
      }
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (!queuedFrame) queuedFrame = window.requestAnimationFrame(update);
    }, { passive: true });
    host.addEventListener('pointerleave', deactivate, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) deactivate();
    });
    window.addEventListener('blur', deactivate);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
