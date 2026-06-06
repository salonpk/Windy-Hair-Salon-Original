/* ============================================
   WINDY HAIR SALON — scripts.js
   ============================================ */

'use strict';

/* ---- PRELOADER ---- */
(function initPreloader() {
  const loader = document.getElementById('preloader');
  if (!loader) return;
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 1200);
  });
})();

/* ---- NAVBAR SCROLL ---- */
(function initNavbar() {
  const nav = document.getElementById('navbar');
  const links = document.querySelectorAll('.nav-links a');
  const burger = document.getElementById('burger');
  const navLinks = document.getElementById('navLinks');
  if (!nav) return;

  function onScroll() {
    nav.classList.toggle('scrolled', window.scrollY > 50);
    // back-to-top
    const btn = document.getElementById('backTop');
    if (btn) btn.classList.toggle('show', window.scrollY > 500);
    // active link
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 120) current = sec.id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Burger
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    navLinks.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        burger.classList.remove('open');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }
})();

/* ---- SMOOTH SCROLL ---- */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ---- BACK TO TOP ---- */
(function initBackTop() {
  const btn = document.getElementById('backTop');
  if (!btn) return;
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();

/* ---- INTERSECTION OBSERVER (scroll reveal) ---- */
(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
})();

/* ---- COUNTER ANIMATION ---- */
(function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1800;
      const step = target / (duration / 16);
      let current = 0;
      const tick = () => {
        current = Math.min(current + step, target);
        el.textContent = Math.floor(current) + (current >= target ? '+' : '');
        if (current < target) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => io.observe(c));
})();

/* ---- GALLERY / LIGHTBOX ---- */
(function initGallery() {
  const items = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbLabel = document.getElementById('lbLabel');
  const lbClose = document.getElementById('lbClose');
  if (!lightbox) return;

  const labels = ['Balayage', 'Color', 'Extensions', 'Bridal', 'Precision Cut', 'Highlights', 'Blowout'];
  const gradients = [
    'linear-gradient(135deg,#2a1810 0%,#7a4a2e 100%)',
    'linear-gradient(135deg,#1a1a2e 0%,#4a3060 100%)',
    'linear-gradient(135deg,#1e2a1a 0%,#3d5a32 100%)',
    'linear-gradient(135deg,#2a1a10 0%,#8b5e3c 100%)',
    'linear-gradient(135deg,#181828 0%,#3a3060 100%)',
    'linear-gradient(135deg,#281810 0%,#6b4025 100%)',
    'linear-gradient(135deg,#201a10 0%,#6a5535 100%)',
  ];

  function openLightbox(index) {
    lbImg.style.background = gradients[index] || gradients[0];
    lbLabel.textContent = labels[index] || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  items.forEach((item, i) => {
    item.addEventListener('click', () => openLightbox(i));
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', labels[i] || 'Gallery image');
    item.addEventListener('keydown', e => { if (e.key === 'Enter') openLightbox(i); });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
})();

/* ---- REVIEWS CAROUSEL ---- */
(function initReviews() {
  const track = document.getElementById('reviewsTrack');
  const prevBtn = document.getElementById('rnPrev');
  const nextBtn = document.getElementById('rnNext');
  const dotsContainer = document.getElementById('rnDots');
  if (!track) return;

  const cards = Array.from(track.querySelectorAll('.review-card'));
  const total = cards.length;
  let current = 0;
  let autoTimer;

  // Calculate how many cards are visible
  function getVisible() {
    const w = track.parentElement.offsetWidth;
    if (w < 400) return 1;
    if (w < 720) return 1;
    if (w < 1000) return 2;
    return 3;
  }

  // Create dots
  function buildDots() {
    if (!dotsContainer) return;
    dotsContainer.innerHTML = '';
    const pages = Math.max(1, total - getVisible() + 1);
    for (let i = 0; i < pages; i++) {
      const d = document.createElement('button');
      d.className = 'rn-dot' + (i === current ? ' active' : '');
      d.setAttribute('aria-label', 'Review page ' + (i + 1));
      d.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(d);
    }
  }

  function updateDots() {
    if (!dotsContainer) return;
    dotsContainer.querySelectorAll('.rn-dot').forEach((d, i) => {
      d.classList.toggle('active', i === current);
    });
  }

  function goTo(index) {
    const visible = getVisible();
    const max = Math.max(0, total - visible);
    current = Math.max(0, Math.min(index, max));
    const cardWidth = cards[0].offsetWidth + 24; // gap
    track.style.transform = `translateX(-${current * cardWidth}px)`;
    updateDots();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAuto() {
    autoTimer = setInterval(() => {
      const visible = getVisible();
      const max = Math.max(0, total - visible);
      goTo(current >= max ? 0 : current + 1);
    }, 4500);
  }

  function stopAuto() { clearInterval(autoTimer); }

  if (prevBtn) prevBtn.addEventListener('click', () => { stopAuto(); prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { stopAuto(); next(); startAuto(); });

  // Touch / swipe
  let startX = 0;
  track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; stopAuto(); }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    startAuto();
  });

  buildDots();
  startAuto();

  window.addEventListener('resize', () => {
    buildDots();
    goTo(current);
  });
})();

/* ---- FAQ ACCORDION ---- */
(function initFAQ() {
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      // Close all
      document.querySelectorAll('.faq-q').forEach(b => {
        b.setAttribute('aria-expanded', 'false');
        b.closest('.faq-item').querySelector('.faq-a').classList.remove('open');
      });
      // Open clicked (if it was closed)
      if (!isOpen) {
        btn.setAttribute('aria-expanded', 'true');
        answer.classList.add('open');
      }
    });
  });
})();

/* ---- CONTACT FORM ---- */
(function initContactForm() {
  const form = document.getElementById('contactForm');
  const success = document.getElementById('cfSuccess');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = form.querySelector('#cf-name').value.trim();
    const phone = form.querySelector('#cf-phone').value.trim();

    if (!name || !phone) {
      // Simple shake animation
      form.style.animation = 'none';
      void form.offsetWidth;
      form.style.animation = '';
      const emptyFields = form.querySelectorAll('[required]');
      emptyFields.forEach(f => {
        if (!f.value.trim()) {
          f.style.borderColor = '#c0392b';
          setTimeout(() => (f.style.borderColor = ''), 2000);
        }
      });
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      if (success) success.classList.add('show');
      form.reset();
      btn.textContent = 'Send Message';
      btn.disabled = false;
      setTimeout(() => success && success.classList.remove('show'), 5000);
    }, 1200);
  });
})();

/* ---- PARALLAX (hero floating elements) ---- */
(function initParallax() {
  const floats = document.querySelectorAll('.hero-float');
  if (!floats.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const dx = (e.clientX - cx) / cx;
    const dy = (e.clientY - cy) / cy;

    floats.forEach((f, i) => {
      const depth = (i + 1) * 8;
      f.style.transform = `translate(${dx * depth}px, ${dy * depth}px)`;
    });
  }, { passive: true });
})();

/* ---- HERO HEADLINE STAGGER ---- */
(function initHeroStagger() {
  const headline = document.querySelector('.hero-headline');
  if (!headline) return;
  // Wrap lines in spans for stagger effect via CSS
  // Already handled by .reveal + intersection observer
})();

/* ---- SERVICE CARD TILT (subtle) ---- */
(function initCardTilt() {
  if (window.matchMedia('(hover: none)').matches) return;
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

/* ---- TRUST BAR ITEM STAGGER ---- */
(function initTrustBarStagger() {
  const items = document.querySelectorAll('.tb-item');
  items.forEach((item, i) => {
    item.style.opacity = '0';
    item.style.transform = 'translateY(12px)';
    item.style.transition = 'opacity .5s ease, transform .5s ease';
    item.style.transitionDelay = `${i * 0.1}s`;
  });

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        items.forEach(item => {
          item.style.opacity = '1';
          item.style.transform = 'translateY(0)';
        });
        io.disconnect();
      }
    });
  }, { threshold: 0.3 });

  const bar = document.getElementById('trust-bar');
  if (bar) io.observe(bar);
})();

/* ---- SCROLL PROGRESS LINE ---- */
(function initScrollProgress() {
  const line = document.createElement('div');
  line.style.cssText = `
    position:fixed;top:0;left:0;height:2px;width:0;z-index:9999;
    background:linear-gradient(90deg,#c9a96e,#e4c98e,#c9a96e);
    transition:width .1s linear;pointer-events:none;
  `;
  document.body.appendChild(line);

  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
    line.style.width = pct + '%';
  }, { passive: true });
})();
