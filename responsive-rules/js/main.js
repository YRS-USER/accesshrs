document.addEventListener('DOMContentLoaded', () => {
  // Mobile Navigation Toggle
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggleBtn && navLinks) {
    const setMenu = (open) => {
      navLinks.classList.toggle('open', open);
      const icon = toggleBtn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-bars', !open);
        icon.classList.toggle('fa-times', open);
      }
    };

    toggleBtn.addEventListener('click', () => {
      setMenu(!navLinks.classList.contains('open'));
    });

    // Close on a tap outside the menu. pointerdown, because iOS Safari does
    // not send click events to the document for taps on plain content.
    document.addEventListener('pointerdown', (event) => {
      if (!navLinks.classList.contains('open')) return;
      if (navLinks.contains(event.target) || toggleBtn.contains(event.target)) return;
      setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenu(false);
    });
  }

  // Dynamic Copyright Year
  const yearSpan = document.getElementById('currentYear');
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }
});

/* About page feature photos zoom out as each image enters the viewport. */
(function () {
  const images = document.querySelectorAll('.about-feature-image');
  if (!images.length) return;

  const reveal = (image) => image.classList.add('is-zoomed');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (reduced.matches || !('IntersectionObserver' in window)) {
    images.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      currentObserver.unobserve(entry.target);
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -40px 0px' });

  images.forEach((image) => observer.observe(image));
})();

/* Contact form tabs: keep the employer and candidate forms independently
   usable, including direct links such as contact.html?type=candidate. */
(function () {
  const tabList = document.querySelector('.form-tabs[role="tablist"]');
  if (!tabList) return;

  const tabs = Array.from(tabList.querySelectorAll('[data-tab-target]'));
  const panels = Array.from(document.querySelectorAll('[data-tab-panel]'));
  const validTabs = tabs.filter((tab) => panels.some((panel) => panel.dataset.tabPanel === tab.dataset.tabTarget));
  if (!validTabs.length) return;

  function activateTab(name, updateAddress) {
    const activeTab = validTabs.find((tab) => tab.dataset.tabTarget === name) || validTabs[0];

    validTabs.forEach((tab) => {
      const selected = tab === activeTab;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const selected = panel.dataset.tabPanel === activeTab.dataset.tabTarget;
      panel.hidden = !selected;
      panel.querySelectorAll('input, select, textarea, button').forEach((control) => {
        control.disabled = !selected;
      });
    });

    if (updateAddress && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('type', activeTab.dataset.tabTarget);
      window.history.replaceState({}, '', url);
    }
  }

  validTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(tab.dataset.tabTarget, true));
    tab.addEventListener('keydown', (event) => {
      let nextIndex = index;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % validTabs.length;
      else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + validTabs.length) % validTabs.length;
      else if (event.key === 'Home') nextIndex = 0;
      else if (event.key === 'End') nextIndex = validTabs.length - 1;
      else return;

      event.preventDefault();
      validTabs[nextIndex].focus();
      activateTab(validTabs[nextIndex].dataset.tabTarget, true);
    });
  });

  const requestedTab = new URLSearchParams(window.location.search).get('type');
  activateTab(requestedTab, false);
})();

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
  const DURATION = reduced ? 1200 : 1500;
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
    // Keep a visible wave at rest, with a restrained bend while scrolling so
    // the colored curtain stays below hero copy and call-to-action buttons.
    const leftY = 125 - bend * 12;
    const rightY = 115 + bend * 14;
    const ctrl1Y = 178 + bend * 50;
    const ctrl2Y = 48 - bend * 50;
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

/* =====================================================================
   Services page 3D cards: reveal each card from left to right as it enters
   view, then add a subtle pointer tilt on devices with a fine cursor.
   ===================================================================== */
(function () {
  const section = document.querySelector('#services');
  if (!section) return;

  const cards = Array.from(section.querySelectorAll('.service-card-3d'));
  if (!cards.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  cards.forEach((card, index) => {
    card.style.setProperty('--reveal-delay', (index % 3) * 100 + 'ms');
  });

  if (reduced.matches || !('IntersectionObserver' in window)) {
    cards.forEach((card) => card.classList.add('is-visible'));
  } else {
    document.documentElement.classList.add('js-service-animations');
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -24px 0px' });

    cards.forEach((card) => observer.observe(card));
  }

  if (reduced.matches || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  cards.forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      card.style.setProperty('--card-rx', ((0.5 - y) * 5).toFixed(2) + 'deg');
      card.style.setProperty('--card-ry', ((x - 0.5) * 7).toFixed(2) + 'deg');
    });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--card-rx', '0deg');
      card.style.setProperty('--card-ry', '0deg');
    });
  });
})();


/* ==========================================================================
   About page: "How We Supply Talent" cards slide in from the right, one
   after another. Cards that enter view together (a row) are staggered; a
   single card on mobile simply slides in when you reach it.
   ========================================================================== */
(function () {
  const cards = Array.from(document.querySelectorAll('.talent-model-card'));
  if (!cards.length) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  const STAGGER = 180;   // ms between cards in the same row
  const ENTER = 800;     // ms, matches the CSS transform duration

  document.documentElement.classList.add('js-talent-anim');

  const observer = new IntersectionObserver((entries) => {
    entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => cards.indexOf(a.target) - cards.indexOf(b.target))
      .forEach((entry, order) => {
        const card = entry.target;
        const delay = order * STAGGER;
        observer.unobserve(card);
        card.style.setProperty('--enter-delay', delay + 'ms');
        card.classList.add('is-in');
        setTimeout(() => card.classList.add('is-settled'), delay + ENTER + 100);
      });
  }, { threshold: 0.2, rootMargin: '0px 0px -40px 0px' });

  cards.forEach((card) => observer.observe(card));
})();

