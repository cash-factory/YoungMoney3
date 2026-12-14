/* Living Desk refinement: width-aware ribbon and a restrained ring/dot cursor.
   Works only inside the public Living Desk; no authenticated workspace events. */
(() => {
  'use strict';

  function setup() {
    const host = document.querySelector('.concept-living');
    if (!host) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ribbon = host.querySelector('.living-slanted-ribbon');
    const track = ribbon && ribbon.querySelector('.living-slanted-track');

    if (ribbon && track) {
      const source = track.querySelector('.living-slanted-group');
      let resizeFrame = 0;
      const rebuildRibbon = () => {
        resizeFrame = 0;
        if (!source.isConnected) return;
        // Preserve the first accessible sequence and clone the rest as decoration.
        Array.from(track.children).forEach((child) => {
          if (child !== source) child.remove();
        });
        source.querySelectorAll('i').forEach((separator) => {
          separator.textContent = '↗';
        });
        const width = source.getBoundingClientRect().width;
        if (!width || !Number.isFinite(width)) return;
        const copies = Math.max(3, Math.ceil(ribbon.clientWidth / width) + 2);
        const fragment = document.createDocumentFragment();
        for (let index = 1; index < copies; index += 1) {
          const clone = source.cloneNode(true);
          clone.setAttribute('aria-hidden', 'true');
          fragment.appendChild(clone);
        }
        track.appendChild(fragment);
        track.style.setProperty('--living-ribbon-step', width.toFixed(2) + 'px');
        track.style.setProperty('--living-ribbon-duration', Math.max(16, width / 36).toFixed(2) + 's');
      };
      const queueRibbon = () => {
        if (!resizeFrame) resizeFrame = requestAnimationFrame(rebuildRibbon);
      };
      rebuildRibbon();
      if ('ResizeObserver' in window) {
        const observer = new ResizeObserver(queueRibbon);
        observer.observe(ribbon);
      } else {
        window.addEventListener('resize', queueRibbon, { passive: true });
      }
    }

    // Scene boundaries receive an understated progress-line reveal. The existing
    // IntersectionObserver still owns content visibility and reduced-motion rules.
    if (!reducedMotion && 'IntersectionObserver' in window) {
      const scenes = host.querySelectorAll('section');
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('living-scene-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: .08, rootMargin: '0px 0px -12% 0px' });
      scenes.forEach((scene) => observer.observe(scene));
    } else {
      host.querySelectorAll('section').forEach((scene) => scene.classList.add('living-scene-visible'));
    }

    // Use the native pointer on touch hardware, in editable controls and for
    // reduced-motion users. Never intercept clicks or hover events.
    if (reducedMotion ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(forced-colors: active)').matches) return;

    const ring = document.createElement('span');
    const dot = document.createElement('span');
    ring.className = 'living-pointer-ring';
    dot.className = 'living-pointer-dot';
    ring.setAttribute('aria-hidden', 'true');
    dot.setAttribute('aria-hidden', 'true');
    document.body.append(ring, dot);
    document.body.classList.add('living-cursor-ready');

    let targetX = 0;
    let targetY = 0;
    let ringX = 0;
    let ringY = 0;
    let initialized = false;
    let frame = 0;
    let visible = false;
    const move = (node, x, y) => {
      node.style.transform = 'translate3d(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px,0) translate(-50%,-50%)';
    };
    const animate = () => {
      frame = 0;
      if (!visible) return;
      ringX += (targetX - ringX) * .22;
      ringY += (targetY - ringY) * .22;
      move(ring, ringX, ringY);
      if (Math.abs(targetX - ringX) > .15 || Math.abs(targetY - ringY) > .15) {
        frame = requestAnimationFrame(animate);
      }
    };
    const hide = () => {
      visible = false;
      document.body.classList.remove('living-cursor-active', 'living-pointer-over-action');
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    document.addEventListener('pointermove', (event) => {
      const target = event.target;
      if (!(target instanceof Element) || !host.contains(target) ||
          target.closest('input, textarea, [contenteditable="true"], select')) {
        hide();
        return;
      }
      targetX = event.clientX;
      targetY = event.clientY;
      if (!initialized || !visible) {
        initialized = true;
        ringX = targetX;
        ringY = targetY;
        move(ring, ringX, ringY);
      }
      move(dot, targetX, targetY);
      visible = true;
      document.body.classList.add('living-cursor-active');
      document.body.classList.toggle('living-pointer-over-action',
        Boolean(target.closest('a, button, [role="button"]')));
      if (!frame) frame = requestAnimationFrame(animate);
    }, { passive: true });
    document.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup, { once: true });
  } else {
    setup();
  }
})();
