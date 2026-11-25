document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
      }
    });
  }

  // Dynamic Copyright Year
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});

/* ==========================================================================
   Stacking showcase (Specialized Divisions on index, Industries on clients)
   Cards reveal on scroll, shrink as the next one covers them, and the
   stepper on the left follows / jumps to the active card.
   ========================================================================== */
(function () {
  const showcases = document.querySelectorAll('.pillars-showcase');
  if (!showcases.length) return;

  document.documentElement.classList.add('js-stack');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  showcases.forEach((section) => {
    const cards = Array.from(section.querySelectorAll('.pillar-card-dm'));
    const steps = Array.from(section.querySelectorAll('.stepper-item'));
    if (!cards.length) return;

    cards.forEach((card, idx) => card.style.setProperty('--card-index', idx));

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
      );
      cards.forEach((card) => io.observe(card));
    } else {
      cards.forEach((card) => card.classList.add('is-visible'));
    }

    function stickyTopOf(card, idx) {
      return parseFloat(getComputedStyle(card).top) || 114 + idx * 24;
    }

    let ticking = false;

    function update() {
      ticking = false;
      const animate = !reduced.matches;
      let activeIndex = 0;

      cards.forEach((card, idx) => {
        const stickyTop = stickyTopOf(card, idx);
        if (card.getBoundingClientRect().top <= stickyTop + 60) activeIndex = idx;

        if (animate && idx < cards.length - 1) {
          const nextTop = cards[idx + 1].getBoundingClientRect().top;
          const reach = Math.min(260, card.offsetHeight * 0.6);
          const overlap = Math.max(0, stickyTop + reach - nextTop);
          const reduction = Math.min(0.055, (overlap / 400) * 0.055);
          card.style.setProperty('--stack-scale', (1 - reduction).toFixed(4));
        } else {
          card.style.setProperty('--stack-scale', '1');
        }
      });

      steps.forEach((btn, idx) => btn.classList.toggle('active', idx === activeIndex));
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    steps.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const card = cards[idx];
        if (!card) return;
        const y = card.getBoundingClientRect().top + window.scrollY - stickyTopOf(card, idx);
        window.scrollTo({ top: y, behavior: reduced.matches ? 'auto' : 'smooth' });
      });
    });

    update();
  });
})();

/* ==========================================================================
   Welcome screen (index.html): logo centred on animated background, then
   the page slides up. Set SHOW_ONCE_PER_SESSION to true to show it only on
   the first visit of each browser session.
   ========================================================================== */
(function () {
  const screen = document.getElementById('introScreen');
  if (!screen) return;

  const root = document.documentElement;
  if (!root.classList.contains('intro-active')) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = reduced ? 1200 : 3300;
  let finished = false;

  function replayHeaderLogo() {
    const headerLogo = document.querySelector('.site-header .brand-logo');
    if (!headerLogo) return;
    headerLogo.classList.remove('anim-1');
    void headerLogo.offsetWidth;
    headerLogo.classList.add('anim-1');
  }

  function finish() {
    if (finished) return;
    finished = true;
    screen.classList.add('is-leaving');
    window.scrollTo(0, 0);
    setTimeout(() => {
      root.classList.remove('intro-active');
      replayHeaderLogo();
    }, reduced ? 450 : 1000);
  }

  const skip = document.getElementById('introSkip');
  if (skip) skip.addEventListener('click', finish);
  setTimeout(finish, DURATION);
})();


/* ==========================================================================
   Wave hero curtain (all pages): the curve bends like a rubber sheet while
   the hero scrolls away (progress 0 to 1, bend peaks mid-scroll).
   ========================================================================== */
(function () {
  const heroes = document.querySelectorAll('.wave-hero');
  if (!heroes.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const items = Array.from(heroes).map((hero) => ({
    hero: hero,
    path: hero.querySelector('.wave-curtain path')
  })).filter((i) => i.path);

  function draw(item, bend) {
    const leftY = 120 - bend * 30;
    const rightY = 120 + bend * 40;
    const ctrl1Y = 200 + bend * 140;
    const ctrl2Y = 40 - bend * 180;
    // Region BELOW the curve is filled with the next section's colour
    item.path.setAttribute(
      'd',
      'M0,220 L1440,220 L1440,' + rightY + ' C1020,' + ctrl1Y + ' 480,' + ctrl2Y + ' 0,' + leftY + ' Z'
    );
  }

  let ticking = false;

  function update() {
    ticking = false;
    items.forEach((item) => {
      if (reduced.matches) { draw(item, 0); return; }
      const rect = item.hero.getBoundingClientRect();
      if (rect.bottom < -50 || rect.top > window.innerHeight) return;
      const progress = Math.min(Math.max(-rect.top / item.hero.offsetHeight, 0), 1);
      draw(item, Math.sin(progress * Math.PI));
    });
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  items.forEach((item) => draw(item, 0));
  update();
})();


 