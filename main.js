/* ============================================================
   KOKKERIET — main.js
   GSAP 3 + ScrollTrigger + Locomotive Scroll 4
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  /* ──────────────────────────────────────────────────────────
     1. LOCOMOTIVE SCROLL
  ────────────────────────────────────────────────────────── */
  const scrollContainer = document.querySelector('[data-scroll-container]');

  let loco;
  try {
    loco = new LocomotiveScroll({
      el: scrollContainer,
      smooth: true,
      multiplier: 0.85,
      lerp: 0.08,
      smartphone: { smooth: false },
      tablet:     { smooth: false },
    });
  } catch (err) {
    console.warn('[Kokkeriet] Locomotive Scroll init failed, falling back to native scroll.', err);
  }


  /* ──────────────────────────────────────────────────────────
     2. GSAP + SCROLLTRIGGER SETUP
  ────────────────────────────────────────────────────────── */
  gsap.registerPlugin(ScrollTrigger);

  if (loco) {
    // Keep ScrollTrigger in sync with Locomotive Scroll
    loco.on('scroll', ScrollTrigger.update);

    ScrollTrigger.scrollerProxy(scrollContainer, {
      scrollTop(value) {
        if (arguments.length) {
          loco.scrollTo(value, { duration: 0, disableLerp: true });
        }
        return loco.scroll?.instance?.scroll?.y ?? 0;
      },
      getBoundingClientRect() {
        return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
      },
      pinType: scrollContainer.style.transform ? 'transform' : 'fixed',
    });

    ScrollTrigger.addEventListener('refresh', () => loco.update());
  }

  ScrollTrigger.refresh();

  // Shorthand: the element ScrollTrigger should track
  const scroller = loco ? scrollContainer : window;


  /* ──────────────────────────────────────────────────────────
     3. NAVIGATION — scroll-aware bg + mobile menu
  ────────────────────────────────────────────────────────── */
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('navBurger');

  function setNavScrolled(y) {
    nav.classList.toggle('is-scrolled', y > 60);
  }

  if (loco) {
    loco.on('scroll', ({ scroll }) => setNavScrolled(scroll.y));
  } else {
    window.addEventListener('scroll', () => setNavScrolled(window.scrollY), { passive: true });
  }

  // Mobile menu toggle
  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', isOpen);
    document.getElementById('navMobile').setAttribute('aria-hidden', !isOpen);
  });

  // Close mobile menu on link click
  document.querySelectorAll('.nav__mobile-link, .nav__cta--mobile').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      document.getElementById('navMobile').setAttribute('aria-hidden', 'true');
    });
  });


  /* ──────────────────────────────────────────────────────────
     4. HERO ENTRANCE (fires on page load, no scroll trigger)
  ────────────────────────────────────────────────────────── */
  // Set GSAP initial states (CSS already hides them via opacity:0)
  gsap.set('.hero__line--1, .hero__line--2, .hero__line--3', { y: 50 });
  gsap.set('.hero__overline, .hero__subtitle', { y: 24 });
  gsap.set('.hero__ctas', { y: 20 });

  gsap.timeline({ delay: 0.25 })
    .to('.hero__overline',  { opacity: 1, y: 0, duration: 0.8,  ease: 'power3.out' })
    .to('.hero__line--1',   { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out' }, '-=0.5')
    .to('.hero__line--2',   { opacity: 1, y: 0, duration: 1.05, ease: 'power3.out' }, '-=0.82')
    .to('.hero__line--3',   { opacity: 1, y: 0, duration: 0.9,  ease: 'power3.out' }, '-=0.75')
    .to('.hero__divider',   { opacity: 1, scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, '-=0.55')
    .to('.hero__subtitle',  { opacity: 1, y: 0, duration: 0.8,  ease: 'power3.out' }, '-=0.45')
    .to('.hero__ctas',      { opacity: 1, y: 0, duration: 0.75, ease: 'power3.out' }, '-=0.4');


  /* ──────────────────────────────────────────────────────────
     5. SCROLL ANIMATION HELPERS
  ────────────────────────────────────────────────────────── */
  function scrollAnim(selector, vars, triggerSelector, triggerStart) {
    gsap.utils.toArray(selector).forEach(el => {
      gsap.to(el, {
        ...vars,
        duration: vars.duration ?? 0.9,
        ease:     vars.ease     ?? 'power3.out',
        scrollTrigger: {
          trigger: triggerSelector ? document.querySelector(triggerSelector) : el,
          scroller,
          start:   triggerStart ?? 'top 87%',
          once:    true,
        },
      });
    });
  }

  // Generic fade-up elements
  scrollAnim('.anim-fade-up', { opacity: 1, y: 0 });

  // Directional fades
  scrollAnim('.anim-from-left',  { opacity: 1, x: 0, duration: 1.05 });
  scrollAnim('.anim-from-right', { opacity: 1, x: 0, duration: 1.05 });

  // Intro divider rule
  scrollAnim('.anim-rule', { scaleX: 1, duration: 0.75, ease: 'power3.inOut' });


  /* ──────────────────────────────────────────────────────────
     6. SERVICE CARDS — staggered entrance
  ────────────────────────────────────────────────────────── */
  gsap.from('.s-card', {
    opacity: 0,
    y: 55,
    stagger: 0.1,
    duration: 0.85,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.services__grid',
      scroller,
      start: 'top 80%',
      once:  true,
    },
  });


  /* ──────────────────────────────────────────────────────────
     7. PILLARS — staggered entrance
  ────────────────────────────────────────────────────────── */
  gsap.to('.anim-pillar', {
    opacity: 1,
    y: 0,
    stagger: 0.18,
    duration: 0.9,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.pillars__grid',
      scroller,
      start: 'top 82%',
      once:  true,
    },
  });


  /* ──────────────────────────────────────────────────────────
     8. ABOUT VALUES — stagger within panel
  ────────────────────────────────────────────────────────── */
  gsap.from('.about__val', {
    opacity: 0,
    x: 18,
    stagger: 0.15,
    duration: 0.8,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.about__panel',
      scroller,
      start: 'top 80%',
      once:  true,
    },
  });


  /* ──────────────────────────────────────────────────────────
     9. CONTACT FORM FIELDS — stagger
  ────────────────────────────────────────────────────────── */
  gsap.from('.form__g, .form__actions', {
    opacity: 0,
    y: 18,
    stagger: 0.07,
    duration: 0.65,
    ease: 'power3.out',
    scrollTrigger: {
      trigger: '.form',
      scroller,
      start: 'top 82%',
      once:  true,
    },
  });


  /* ──────────────────────────────────────────────────────────
     10. QUOTE MARK — slow parallax (scrub)
  ────────────────────────────────────────────────────────── */
  gsap.to('.quote__mark', {
    y: -70,
    ease: 'none',
    scrollTrigger: {
      trigger: '.quote',
      scroller,
      start: 'top bottom',
      end:   'bottom top',
      scrub: 2,
    },
  });


  /* ──────────────────────────────────────────────────────────
     11. SMOOTH ANCHOR NAVIGATION
  ────────────────────────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') {
        if (loco) {
          e.preventDefault();
          loco.scrollTo('top', { duration: 1600 });
        }
        return;
      }
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (loco) {
        loco.scrollTo(target, { offset: -80, duration: 1600 });
      } else {
        const y = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });


  /* ──────────────────────────────────────────────────────────
     12. CONTACT FORM — submit handler
  ────────────────────────────────────────────────────────── */
  const form    = document.getElementById('contactForm');
  const formOk  = document.getElementById('formOk');

  if (form && formOk) {
    form.addEventListener('submit', e => {
      e.preventDefault();

      // ── Wire up your email service here ──
      // Options: Formspree (https://formspree.io),
      //          Netlify Forms (add data-netlify="true" to <form>),
      //          or a custom API route.
      //
      // Example with Formspree:
      //   fetch('https://formspree.io/f/YOUR_ID', {
      //     method: 'POST',
      //     headers: { 'Content-Type': 'application/json' },
      //     body: JSON.stringify(Object.fromEntries(new FormData(form))),
      //   });

      // Show success state
      form.hidden = true;
      formOk.hidden = false;

      if (loco) loco.update();
      ScrollTrigger.refresh();
    });
  }


  /* ──────────────────────────────────────────────────────────
     13. FOOTER YEAR
  ────────────────────────────────────────────────────────── */
  const yearEl = document.getElementById('footerYear');
  if (yearEl) {
    yearEl.textContent = `© ${new Date().getFullYear()} Kokkeriet AS. Alle rettigheter forbeholdt.`;
  }


  /* ──────────────────────────────────────────────────────────
     14. RESIZE — refresh scroll + triggers
  ────────────────────────────────────────────────────────── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (loco) loco.update();
      ScrollTrigger.refresh();
    }, 200);
  });

});
