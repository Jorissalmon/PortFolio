/**
 * gsap-animations.js
 *
 * Couche d'animation GSAP (https://gsap.com/) du portfolio.
 * Vient en complément de AOS (qui continue de gérer les apparitions au
 * scroll déjà en place sur les cartes portfolio/blog/timeline/passions,
 * générées dynamiquement depuis Contentful) : ce fichier ajoute tout ce
 * qu'AOS ne fait pas — timeline d'entrée du hero, révélation des titres
 * (SplitText), compteurs KPI, barres de compétences, ligne de progression
 * de la timeline, parallax, tilt 3D des cartes et boutons magnétiques.
 *
 * Le script est entièrement défensif : si GSAP ne charge pas (CDN
 * indisponible), ou si prefers-reduced-motion est actif, le site reste
 * pleinement fonctionnel sans aucune animation.
 */
(function () {
  'use strict';

  if (typeof gsap === 'undefined') {
    console.warn('GSAP non chargé : les animations avancées sont désactivées.');
    return;
  }

  var hasST = typeof ScrollTrigger !== 'undefined';
  var hasSplit = typeof SplitText !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);
  if (hasSplit) gsap.registerPlugin(SplitText);

  var prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var canHover = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);

  document.addEventListener('DOMContentLoaded', function () {
    initSectionTitleReveals();
    initDetailHeaderIntro();
    initStatsCounters();
    initSkillBars();
    initTimelineDrawLine();
    initParallax();
    initDetailPageReveals();
    initBackToTopSpin();
    initFormFeedback();
    initGlobalScrollTriggerRefresh();
    initScrollProgress();
    initHeroMarquee();

    if (canHover && !prefersReduced) {
      initCardTilt();
      initMagneticButtons();
    }

    // Le hero est masqué par le préchargeur : on ne joue son entrée
    // qu'une fois celui-ci disparu, sinon l'animation se joue "à l'aveugle".
    var preloader = document.getElementById('preloader');
    if (preloader) {
      window.addEventListener('load', function () {
        setTimeout(initHeroIntro, 650);
      });
    } else {
      initHeroIntro();
    }
  });

  /* ------------------------------------------------------------------
   * 1. Entrée du hero (page d'accueil uniquement)
   * ---------------------------------------------------------------- */
  function initHeroIntro() {
    var hero = document.querySelector('.hero-section');
    if (!hero || prefersReduced) return;

    var subtitle = hero.querySelector('.hero-content .subtitle');
    var title = hero.querySelector('.hero-content .title');
    var typedWrap = hero.querySelector('.hero-content .typed-text');
    var tags = hero.querySelectorAll('.hero-content .skill-tag');
    var btns = hero.querySelectorAll('.hero-btn > a');
    var heroImg = hero.querySelector('.hero-image');
    var particles = hero.querySelector('.hero-particles');

    var targets = [];
    function track(t) { if (t) targets.push(t); }

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (title && hasSplit) {
      var split = new SplitText(title, { type: 'chars', charsClass: 'gsap-char' });
      tl.from(split.chars, { yPercent: 130, opacity: 0, duration: 0.9, stagger: 0.018 }, 0.15);
      track(split.chars);
    } else if (title) {
      tl.from(title, { y: 40, opacity: 0, duration: 0.9 }, 0.15);
      track(title);
    }

    if (subtitle) { tl.from(subtitle, { y: 24, opacity: 0, duration: 0.6 }, 0); track(subtitle); }
    if (typedWrap) { tl.from(typedWrap, { y: 18, opacity: 0, duration: 0.6 }, 0.45); track(typedWrap); }
    if (tags.length) { tl.from(tags, { y: 18, opacity: 0, scale: 0.75, duration: 0.55, stagger: 0.09, ease: 'back.out(2.2)' }, 0.6); track(tags); }
    if (btns.length) { tl.from(btns, { y: 18, opacity: 0, duration: 0.5, stagger: 0.12 }, 0.75); track(btns); }
    if (heroImg) { tl.from(heroImg, { scale: 0.82, opacity: 0, duration: 1.1, ease: 'power2.out' }, 0.25); track(heroImg); }
    if (particles) { tl.from(particles, { opacity: 0, duration: 1.6 }, 0); track(particles); }

    // Filet de sécurité : sur un onglet/appareil qui saute une frame
    // d'animation (page très chargée au premier rendu), on force l'état
    // final visible une fois la durée prévue écoulée — le hero ne doit
    // jamais rester masqué ou figé à mi-animation.
    setTimeout(function () {
      targets.forEach(function (t) { gsap.set(t, { clearProps: 'all' }); });
    }, (tl.duration() + 0.4) * 1000);
  }

  /* ------------------------------------------------------------------
   * 2. Révélation des titres de section (SplitText) — index.html
   * ---------------------------------------------------------------- */
  function initSectionTitleReveals() {
    var titles = document.querySelectorAll('.section-title');
    if (!titles.length) return;

    titles.forEach(function (wrap) {
      var heading = wrap.querySelector('h2');
      var para = wrap.querySelector('p');
      if (!heading) return;

      if (prefersReduced) { wrap.classList.add('visible'); return; }

      var words = null;
      if (hasSplit) {
        words = new SplitText(heading, { type: 'words', wordsClass: 'gsap-word' }).words;
      }

      var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      var revealTargets = words && words.length ? words : [heading];
      if (para) revealTargets = revealTargets.concat([para]);

      if (words && words.length) {
        tl.from(words, { yPercent: 115, opacity: 0, duration: 0.65, stagger: 0.045 });
      } else {
        tl.from(heading, { y: 26, opacity: 0, duration: 0.65 });
      }
      if (para) tl.from(para, { y: 14, opacity: 0, duration: 0.5 }, '-=0.3');

      // Filet de sécurité (voir initHeroIntro) : garantit que le titre
      // reste lisible même si un tick d'animation saute.
      function safety() {
        setTimeout(function () {
          revealTargets.forEach(function (t) { gsap.set(t, { clearProps: 'all' }); });
        }, (tl.duration() + 0.4) * 1000);
      }

      if (hasST) {
        ScrollTrigger.create({
          trigger: wrap,
          start: 'top 85%',
          once: true,
          onEnter: function () { wrap.classList.add('visible'); tl.play(); safety(); }
        });
      } else {
        wrap.classList.add('visible');
        tl.play();
        safety();
      }
    });
  }

  /* ------------------------------------------------------------------
   * 3. Entrée du header de détail (project.html / article.html)
   * ---------------------------------------------------------------- */
  function initDetailHeaderIntro() {
    var header = document.querySelector('.project-hero, .article-header');
    if (!header || prefersReduced) return;

    var els = header.querySelectorAll(':scope > .container > *');
    if (!els.length) return;

    gsap.from(els, { y: 24, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', delay: 0.15 });
  }

  /* ------------------------------------------------------------------
   * 4. Compteurs KPI de la bande stats-band
   * ---------------------------------------------------------------- */
  function initStatsCounters() {
    var tiles = document.querySelectorAll('.stat-tile');
    if (!tiles.length) return;

    tiles.forEach(function (tile) {
      var num = tile.querySelector('.kpi');
      if (!num) return;
      var target = parseInt(num.getAttribute('data-target'), 10) || 0;

      function reveal() {
        tile.classList.add('is-live');
        if (prefersReduced) {
          num.textContent = target;
          return;
        }
        var counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.6,
          ease: 'power3.out',
          onUpdate: function () { num.textContent = Math.round(counter.val); },
          onComplete: function () { num.textContent = target; }
        });
      }

      if (hasST) {
        ScrollTrigger.create({ trigger: tile, start: 'top 88%', once: true, onEnter: reveal });
      } else if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries, o) {
          entries.forEach(function (e) {
            if (e.isIntersecting) { reveal(); o.unobserve(tile); }
          });
        }, { threshold: 0.4 });
        obs.observe(tile);
      } else {
        reveal();
      }
    });
  }

  /* ------------------------------------------------------------------
   * 5. Barres de compétences — se re-lie automatiquement si Contentful
   *    remplace le contenu de .skills-section après coup.
   * ---------------------------------------------------------------- */
  function initSkillBars() {
    var section = document.querySelector('.skills-section');
    if (!section) return;

    var currentST = null;

    function bindBars() {
      var bars = section.querySelectorAll('.bar.progress-line');
      if (!bars.length) return;

      if (currentST) { currentST.kill(); currentST = null; }

      if (prefersReduced) {
        bars.forEach(function (b) { b.style.width = (b.getAttribute('data-width') || 0) + '%'; });
        return;
      }

      gsap.set(bars, { width: '0%' });

      function run() {
        gsap.to(bars, {
          width: function (i, el) { return (el.getAttribute('data-width') || 0) + '%'; },
          duration: 1.4,
          ease: 'power3.out',
          stagger: 0.15
        });
      }

      if (hasST) {
        currentST = ScrollTrigger.create({ trigger: section, start: 'top 85%', once: true, onEnter: run });
      } else if ('IntersectionObserver' in window) {
        var obs = new IntersectionObserver(function (entries, o) {
          entries.forEach(function (e) { if (e.isIntersecting) { run(); o.disconnect(); } });
        });
        obs.observe(section);
      } else {
        run();
      }
    }

    bindBars();

    var mo = new MutationObserver(function () {
      bindBars();
      if (hasST) ScrollTrigger.refresh();
    });
    mo.observe(section, { childList: true });
  }

  /* ------------------------------------------------------------------
   * 6. Ligne de progression de la timeline d'expérience (scrub)
   * ---------------------------------------------------------------- */
  function initTimelineDrawLine() {
    var timeline = document.querySelector('.timeline');
    if (!timeline || !hasST || prefersReduced) return;

    var currentST = null;

    var mo = new MutationObserver(function () {
      build();
      ScrollTrigger.refresh();
    });

    function build() {
      mo.disconnect();

      if (currentST) { currentST.kill(); currentST = null; }
      var existing = timeline.querySelector(':scope > .timeline-progress');
      if (existing) existing.remove();

      var line = document.createElement('div');
      line.className = 'timeline-progress';
      line.setAttribute('aria-hidden', 'true');
      timeline.insertBefore(line, timeline.firstChild);

      var tween = gsap.fromTo(line, { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timeline,
          start: 'top 75%',
          end: 'bottom 60%',
          scrub: 0.6
        }
      });
      currentST = tween.scrollTrigger;

      mo.observe(timeline, { childList: true });
    }

    build();
  }

  /* ------------------------------------------------------------------
   * 7. Parallax léger du hero
   * ---------------------------------------------------------------- */
  function initParallax() {
    if (!hasST || prefersReduced) return;
    var hero = document.querySelector('.hero-section');
    if (!hero) return;

    var particles = hero.querySelector('.hero-particles');
    var heroImg = hero.querySelector('.hero-image img');

    if (particles) {
      gsap.to(particles, {
        yPercent: 18,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
    if (heroImg) {
      gsap.to(heroImg, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  }

  /* ------------------------------------------------------------------
   * 8. Pages de détail (project.html / article.html) : révélation du
   *    corps de page + apparition en cascade de la galerie / des
   *    projets similaires une fois injectés par project.js.
   * ---------------------------------------------------------------- */
  function initDetailPageReveals() {
    if (!prefersReduced) {
      var blocks = document.querySelectorAll('.project-body, .article-content');
      blocks.forEach(function (block) {
        if (hasST) {
          gsap.from(block, {
            opacity: 0, y: 30, duration: 0.8, ease: 'power3.out',
            scrollTrigger: { trigger: block, start: 'top 85%', once: true }
          });
        }
      });
    }

    reactToContainer('#projectGallery', '.gallery-item');
    reactToContainer('#relatedProjectsContainer', '.related-project-card');

    function reactToContainer(containerSel, itemSel) {
      var container = document.querySelector(containerSel);
      if (!container) return;
      var done = false;

      var mo = new MutationObserver(function () {
        var items = container.querySelectorAll(itemSel);
        if (!items.length || done) return;
        done = true;
        if (!prefersReduced) {
          gsap.from(items, { opacity: 0, y: 26, duration: 0.6, stagger: 0.08, ease: 'power3.out' });
        }
        if (hasST) ScrollTrigger.refresh();
      });
      mo.observe(container, { childList: true });
    }
  }

  /* ------------------------------------------------------------------
   * 9. Petit clin d'œil sur le bouton "retour en haut"
   * ---------------------------------------------------------------- */
  function initBackToTopSpin() {
    var btn = document.querySelector('.back-to-top');
    if (!btn || prefersReduced) return;
    var icon = btn.querySelector('i');
    if (!icon) return;

    btn.addEventListener('click', function () {
      gsap.fromTo(icon, { rotate: 0 }, { rotate: -360, duration: 0.6, ease: 'power2.out' });
    });
  }

  /* ------------------------------------------------------------------
   * 10. Feedback du formulaire de contact (secousse / pop de succès)
   * ---------------------------------------------------------------- */
  function initFormFeedback() {
    if (prefersReduced) return;

    var contactForm = document.getElementById('contactForm');
    if (contactForm) {
      var moFields = new MutationObserver(function (records) {
        records.forEach(function (r) {
          if (r.attributeName === 'class' && r.target.classList.contains('is-invalid')) {
            gsap.fromTo(r.target, { x: -6 }, { x: 0, duration: 0.45, ease: 'elastic.out(1.2, 0.35)' });
          }
        });
      });
      contactForm.querySelectorAll('input, textarea').forEach(function (el) {
        moFields.observe(el, { attributes: true, attributeFilter: ['class'] });
      });
    }

    var contactMessage = document.getElementById('contactMessage');
    if (contactMessage) {
      var moMsg = new MutationObserver(function () {
        if (!contactMessage.classList.contains('d-none') && contactMessage.classList.contains('alert-success')) {
          gsap.fromTo(contactMessage, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(1.7)' });
        }
      });
      moMsg.observe(contactMessage, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* ------------------------------------------------------------------
   * 11. Tilt 3D des cartes au survol (souris fine uniquement)
   *     Les valeurs de "lift" reprennent celles déjà définies en CSS
   *     pour ne pas perdre l'effet existant (translateY au hover).
   * ---------------------------------------------------------------- */
  function initCardTilt() {
    var LIFT = {
      '.portfolio-wrap': -5,
      '.blog-card': -10,
      '.education-item': -5,
      '.passion-card': -10,
      '.gallery-item': -5,
      '.related-project-card': -8
    };
    var selector = Object.keys(LIFT).join(', ');
    var current = null;
    var xTo = null, yTo = null, liftTo = null;

    function liftFor(card) {
      for (var sel in LIFT) {
        if (card.matches(sel)) return LIFT[sel];
      }
      return -6;
    }

    function resetCard(card) {
      gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.6, ease: 'power3.out' });
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var card = e.target.closest(selector);

      if (card !== current) {
        if (current) resetCard(current);
        current = card;
        if (card) {
          gsap.set(card, { transformPerspective: 800 });
          xTo = gsap.quickTo(card, 'rotateY', { duration: 0.5, ease: 'power3.out' });
          yTo = gsap.quickTo(card, 'rotateX', { duration: 0.5, ease: 'power3.out' });
          liftTo = gsap.quickTo(card, 'y', { duration: 0.5, ease: 'power3.out' });
          liftTo(liftFor(card));
        }
      }

      if (card) {
        var rect = card.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        xTo(px * 8);
        yTo(py * -8);
      }
    });

    document.addEventListener('pointerleave', function () {
      if (current) { resetCard(current); current = null; }
    });
  }

  /* ------------------------------------------------------------------
   * 12. Boutons magnétiques (CTA uniquement — pas d'effet transform
   *     concurrent en CSS sur .btn-primary / .btn-outline)
   * ---------------------------------------------------------------- */
  function initMagneticButtons() {
    var selector = '.btn-primary, .btn-outline';
    var current = null;
    var xTo = null, yTo = null;
    var STRENGTH = 0.35;
    var MAX = 14;

    function resetBtn(el) {
      gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' });
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var el = e.target.closest(selector);

      if (el !== current) {
        if (current) resetBtn(current);
        current = el;
        if (el) {
          xTo = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
          yTo = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });
        }
      }

      if (el) {
        var rect = el.getBoundingClientRect();
        var relX = e.clientX - (rect.left + rect.width / 2);
        var relY = e.clientY - (rect.top + rect.height / 2);
        xTo(gsap.utils.clamp(-MAX, MAX, relX * STRENGTH));
        yTo(gsap.utils.clamp(-MAX, MAX, relY * STRENGTH));
      }
    });

    document.addEventListener('pointerleave', function () {
      if (current) { resetBtn(current); current = null; }
    });
  }

  /* ------------------------------------------------------------------
   * 13. Filet de sécurité : recalcule les positions ScrollTrigger
   *     quand du contenu Contentful modifie la hauteur de la page.
   * ---------------------------------------------------------------- */
  function initGlobalScrollTriggerRefresh() {
    if (!hasST) return;
    var t;
    var mo = new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(function () { ScrollTrigger.refresh(); }, 400);
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  /* ------------------------------------------------------------------
   * 14. Barre de progression de lecture (fixée au-dessus de la navbar)
   * ---------------------------------------------------------------- */
  function initScrollProgress() {
    var fill = document.getElementById('scrollProgressFill');
    if (!fill) return;

    function update() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? (doc.scrollTop / max) * 100 : 0;
      fill.style.width = pct + '%';
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------------------------------------------
   * 15. Bandeau défilant (marquee) des mots-clés sous le hero
   * ---------------------------------------------------------------- */
  function initHeroMarquee() {
    var track = document.querySelector('.hero-marquee-track');
    if (!track || prefersReduced) return;

    // Le track contient deux copies identiques des mots-clés : on boucle
    // en glissant exactement une copie (-50%), puis on revient à 0 sans
    // à-coup visible.
    gsap.to(track, {
      xPercent: -50,
      ease: 'none',
      duration: 32,
      repeat: -1
    });
  }
})();
