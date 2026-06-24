(() => {
  'use strict';

  /* ----- 1. Inject SVG gradient defs used by .meter__fg ----- */
  const injectGradientDefs = () => {
    if (document.getElementById('nexus-defs')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('id', 'nexus-defs');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.style.width = '0';
    svg.style.height = '0';

    const defs = document.createElementNS(ns, 'defs');

    const grad = document.createElementNS(ns, 'linearGradient');
    grad.setAttribute('id', 'neon-gradient');
    grad.setAttribute('x1', '0%');
    grad.setAttribute('y1', '0%');
    grad.setAttribute('x2', '100%');
    grad.setAttribute('y2', '100%');

    const stops = [
      { offset: '0%', color: '#b6ff00' },
      { offset: '100%', color: '#00eaff' },
    ];
    stops.forEach(({ offset, color }) => {
      const s = document.createElementNS(ns, 'stop');
      s.setAttribute('offset', offset);
      s.setAttribute('stop-color', color);
      grad.appendChild(s);
    });

    defs.appendChild(grad);
    svg.appendChild(defs);
    document.body.prepend(svg);
  };

  /* ----- 2. Animate meters when they enter viewport ----- */
  const animateMeters = () => {
    const cards = document.querySelectorAll('.ingredient-card');
    if (!cards.length) return;

    const C = 2 * Math.PI * 42; // r=42
    cards.forEach((card) => {
      const fg = card.querySelector('.meter__fg');
      if (fg) fg.style.strokeDasharray = String(C);
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const card = entry.target;
          const progress = Math.max(0, Math.min(100, Number(card.dataset.progress || 0)));
          const fg = card.querySelector('.meter__fg');
          if (fg) {
            const offset = C * (1 - progress / 100);
            // Defer to next frame so transition kicks in
            requestAnimationFrame(() => {
              fg.style.strokeDashoffset = String(offset);
            });
          }
          io.unobserve(card);
        });
      },
      { threshold: 0.3 }
    );

    cards.forEach((card) => io.observe(card));
  };

  /* ----- 3. Reveal-on-scroll for sections / cards ----- */
  const revealOnScroll = () => {
    const targets = document.querySelectorAll(
      '.section-title, .worry-card, .feature-card, .ingredient-card, .review-card, .price-card, .guarantee-list, .final-cta__title, .final-cta__lead, .final-cta__product'
    );
    if (!targets.length) return;

    targets.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    targets.forEach((el) => io.observe(el));
  };

  /* ----- 4. Smooth-scroll for in-page anchors (graceful fallback) ----- */
  const smoothAnchors = () => {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  /* ----- Boot ----- */
  const boot = () => {
    injectGradientDefs();
    animateMeters();
    revealOnScroll();
    smoothAnchors();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
