/* Living Desk 06.8: background-only cursor illumination.
   This is decorative and never intercepts controls or modifies chart data. */
(() => {
  'use strict';
  const selectors = '.living-hero, .living-manifesto, .living-method, .living-evidence, .living-platform, .living-outro';
  function mount() {
    const host = document.querySelector('.concept-living');
    if (!host) return;
    const enabled =
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      !window.matchMedia('(forced-colors: active)').matches;
    if (!enabled) return;

    const sections = [...host.querySelectorAll(selectors)];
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
