/* ============================================================
   LUAI'S KITCHEN — Interactive Scripts, GSAP Choreography,
   3D Card Tilt & WhatsApp Conversion Builder
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  // ── Navbar: Transparent → Solid on Scroll ──────────────────
  const navbar = document.getElementById('navbar');
  const scrollThreshold = 60;

  function handleNavbarScroll() {
    if (!navbar) return;
    if (window.scrollY > scrollThreshold || document.body.dataset.solidNav === 'true') {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // ── Mobile Navigation Drawer ───────────────────────────────
  const navToggle = document.getElementById('nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const mobileOverlay = document.getElementById('mobile-overlay');

  function openMobileNav() {
    if (!navToggle || !mobileNav || !mobileOverlay) return;
    navToggle.classList.add('active');
    navToggle.setAttribute('aria-expanded', 'true');
    mobileNav.classList.add('open');
    mobileOverlay.classList.add('open');
    mobileOverlay.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  function closeMobileNav() {
    if (!navToggle || !mobileNav || !mobileOverlay) return;
    navToggle.classList.remove('active');
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.classList.remove('open');
    mobileOverlay.classList.remove('open');
    document.body.style.overflow = '';
    setTimeout(() => {
      if (!mobileOverlay.classList.contains('open')) {
        mobileOverlay.style.display = 'none';
      }
    }, 350);
  }

  if (navToggle && mobileNav && mobileOverlay) {
    navToggle.addEventListener('click', () => {
      if (mobileNav.classList.contains('open')) {
        closeMobileNav();
      } else {
        openMobileNav();
      }
    });
    mobileOverlay.addEventListener('click', closeMobileNav);
    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMobileNav);
    });
  }

  // ── Smooth Scroll for Anchor Links ─────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        const navHeight = navbar ? navbar.offsetHeight : 72;
        const targetPosition = targetEl.getBoundingClientRect().top + window.scrollY - navHeight;
        window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      }
    });
  });

  // ── Active Navigation Link Tracking ────────────────────────
  const sections = document.querySelectorAll('section[id]');
  const navLinkItems = document.querySelectorAll('.nav-links a');

  function setActiveLink() {
    if (!sections.length || !navLinkItems.length) return;
    const navHeight = navbar ? navbar.offsetHeight : 72;
    const scrollPos = window.scrollY + navHeight + 100;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      const sectionId = section.getAttribute('id');

      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        navLinkItems.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${sectionId}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', setActiveLink, { passive: true });

  // ── Scroll Reveal (IntersectionObserver fallback + GSAP sync) ──
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // ── GSAP + ScrollTrigger Choreography ──────────────────────
  function initGSAPChoreography() {
    if (!window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Drive 3D WebGL camera & lighting warmth via ScrollTrigger
      if (window.__LUAI_SCENE__) {
        window.__LUAI_SCENE__.__gsapActive = true;
        window.__LUAI_GSAP_DRIVING__ = true;

        ScrollTrigger.create({
          trigger: document.body,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 0.6,
          onUpdate: (self) => {
            if (window.__LUAI_SCENE__) {
              window.__LUAI_SCENE__.scrollProgress = self.progress;
            }
          },
        });

        document.querySelectorAll('[data-warmth]').forEach((sec) => {
          const targetWarmth = parseFloat(sec.dataset.warmth || '0.8');
          ScrollTrigger.create({
            trigger: sec,
            start: 'top 60%',
            end: 'bottom 40%',
            onEnter: () => {
              if (window.__LUAI_SCENE__) window.__LUAI_SCENE__.warmth = targetWarmth;
            },
            onEnterBack: () => {
              if (window.__LUAI_SCENE__) window.__LUAI_SCENE__.warmth = targetWarmth;
            },
          });
        });
      }

      // Subtle hero parallax depth
      const heroBgImg = document.querySelector('.hero-bg img');
      if (heroBgImg) {
        gsap.to(heroBgImg, {
          yPercent: 14,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      // Staggered card entrances on signature / why grids
      document.querySelectorAll('.stagger-children').forEach((group) => {
        const items = group.querySelectorAll(':scope > *');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 24 },
          {
            y: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 85%',
              once: true,
            },
          }
        );
      });
    });

    window.addEventListener('pagehide', () => ctx.revert(), { once: true });
  }

  initGSAPChoreography();

  // ── 3D Perspective Tilt & Specular Sheen Cards ─────────────
  window.initTiltCards = function initTiltCards(scope = document) {
    const cards = scope.querySelectorAll('.tilt-card');
    if (!cards.length) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    cards.forEach((card) => {
      if (card.dataset.tiltBound === '1') return;
      card.dataset.tiltBound = '1';

      const handleMove = (clientX, clientY) => {
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (clientX - rect.left) / rect.width;
        const y = (clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 10;
        const rotateX = (0.5 - y) * 10;

        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
      };

      const resetTilt = () => {
        card.style.transform = '';
      };

      card.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        handleMove(e.clientX, e.clientY);
      });
      card.addEventListener('pointerleave', resetTilt);
      card.addEventListener('touchstart', (e) => {
        if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      card.addEventListener('touchend', resetTilt, { passive: true });
    });
  };

  window.initTiltCards(document);

  // ── Testimonials Slider (guarded for pages without slider) ──
  const track = document.getElementById('testimonials-track');
  const dotsContainer = document.getElementById('testimonials-dots');

  if (track && dotsContainer) {
    const cards = track.querySelectorAll('.testimonial-card');
    if (cards.length) {
      let currentSlide = 0;
      let cardsPerView = 3;
      let autoPlayInterval;

      function getCardsPerView() {
        if (window.innerWidth <= 768) return 1;
        if (window.innerWidth <= 1024) return 2;
        return 3;
      }

      function getTotalSlides() {
        return Math.max(1, cards.length - cardsPerView + 1);
      }

      function buildDots() {
        dotsContainer.innerHTML = '';
        const total = getTotalSlides();
        for (let i = 0; i < total; i++) {
          const dot = document.createElement('button');
          dot.classList.add('testimonial-dot');
          dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
          if (i === currentSlide) dot.classList.add('active');
          dot.addEventListener('click', () => goToSlide(i));
          dotsContainer.appendChild(dot);
        }
      }

      function goToSlide(index) {
        const total = getTotalSlides();
        currentSlide = Math.max(0, Math.min(index, total - 1));
        const card = cards[0];
        const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
        const cardWidth = card.offsetWidth + gap;
        track.style.transform = `translateX(${-(currentSlide * cardWidth)}px)`;

        dotsContainer.querySelectorAll('.testimonial-dot').forEach((dot, i) => {
          dot.classList.toggle('active', i === currentSlide);
        });
      }

      function nextSlide() {
        goToSlide((currentSlide + 1) % getTotalSlides());
      }

      function startAutoPlay() {
        stopAutoPlay();
        autoPlayInterval = setInterval(nextSlide, 5000);
      }

      function stopAutoPlay() {
        if (autoPlayInterval) clearInterval(autoPlayInterval);
      }

      function initSlider() {
        cardsPerView = getCardsPerView();
        currentSlide = 0;
        buildDots();
        goToSlide(0);
        startAutoPlay();
      }

      let touchStartX = 0;
      track.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        stopAutoPlay();
      }, { passive: true });

      track.addEventListener('touchend', (e) => {
        const diff = touchStartX - e.changedTouches[0].screenX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) nextSlide();
          else goToSlide(currentSlide - 1);
        }
        startAutoPlay();
      }, { passive: true });

      track.addEventListener('mouseenter', stopAutoPlay);
      track.addEventListener('mouseleave', startAutoPlay);

      let resizeTimeout;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(initSlider, 250);
      });

      initSlider();
    }
  }

  // ── WhatsApp Reservation & Quick Pre-Order Builder ─────────
  const bookingForm = document.getElementById('whatsapp-booking-form');
  if (bookingForm) {
    const WHATSAPP_NUMBER = '919605408409';
    const nameInput = document.getElementById('booking-name');
    const dateInput = document.getElementById('booking-date');
    const notesInput = document.getElementById('booking-notes');
    const tableOptionsGroup = document.getElementById('table-options-group');
    const previewEl = document.getElementById('whatsapp-preview');

    // Default date to today
    if (dateInput && !dateInput.value) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      dateInput.value = `${yyyy}-${mm}-${dd}`;
    }

    let bookingMode = 'Table Reservation';
    let guests = '2 Guests';
    let seating = 'Airy Indoor';
    let preferredTime = '8:30 PM (Dinner)';

    function bindPillGroup(containerId, onSelect) {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.querySelectorAll('.pill-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          container.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          onSelect(btn.dataset.value || btn.textContent.trim());
          updatePreview();
        });
      });
    }

    bookingForm.querySelectorAll('.mode-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        bookingForm.querySelectorAll('.mode-tab').forEach((t) => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        bookingMode = tab.dataset.mode || 'Table Reservation';
        if (tableOptionsGroup) {
          tableOptionsGroup.style.display = bookingMode.includes('Table') ? 'block' : 'none';
        }
        updatePreview();
      });
    });

    bindPillGroup('guest-pills', (val) => { guests = val; });
    bindPillGroup('seating-pills', (val) => { seating = val; });
    bindPillGroup('time-pills', (val) => { preferredTime = val; });

    function buildWhatsAppMessage() {
      const guestName = (nameInput?.value || '').trim() || 'Guest';
      const dateStr = dateInput?.value || 'Today';
      const notes = (notesInput?.value || '').trim();
      const selectedDishes = Array.from(
        bookingForm.querySelectorAll('#dish-chips input:checked')
      ).map((cb) => cb.value);

      const lines = [
        `Hello LUAI'S KITCHEN! *${bookingMode}* request:`,
        `• Name: ${guestName}`,
        `• Date & Time: ${dateStr} at ${preferredTime}`,
      ];

      if (bookingMode.includes('Table')) {
        lines.push(`• Party: ${guests} (${seating})`);
      }

      if (selectedDishes.length) {
        lines.push(`• Pre-Order Items: ${selectedDishes.join(', ')}`);
      }

      if (notes) {
        lines.push(`• Notes: ${notes}`);
      }

      lines.push(`(Sent from Luai's Kitchen website)`);
      return lines.join('\n');
    }

    function updatePreview() {
      if (!previewEl) return;
      previewEl.textContent = `WhatsApp Preview: ${buildWhatsAppMessage().replace(/\n/g, ' · ')}`;
    }

    bookingForm.addEventListener('input', updatePreview);
    bookingForm.addEventListener('change', updatePreview);
    updatePreview();

    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = encodeURIComponent(buildWhatsAppMessage());
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
    });
  }
});
