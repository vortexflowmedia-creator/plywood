(function () {
  'use strict';

  // ===========================
  // Header scroll effect
  // ===========================
  const header = document.getElementById('header');
  let lastScroll = 0;
  window.addEventListener('scroll', function () {
    const y = window.scrollY;
    header.classList.toggle('scrolled', y > 60);
    lastScroll = y;
  }, { passive: true });

  // ===========================
  // Mobile hamburger menu
  // ===========================
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');
  hamburger.addEventListener('click', function () {
    this.classList.toggle('active');
    nav.classList.toggle('open');
  });
  document.querySelectorAll('.nav-list a').forEach(function (link) {
    link.addEventListener('click', function () {
      hamburger.classList.remove('active');
      nav.classList.remove('open');
    });
  });

  // ===========================
  // Counter animation
  // ===========================
  function animateCounters() {
    var counters = document.querySelectorAll('.stat-num');
    counters.forEach(function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10);
      if (target === 0) return;
      var current = 0;
      var increment = Math.ceil(target / 60);
      var timer = setInterval(function () {
        current += increment;
        if (current >= target) {
          current = target;
          clearInterval(timer);
        }
        el.textContent = current.toLocaleString();
      }, 25);
    });
  }

  // ===========================
  // Intersection Observer for counters
  // ===========================
  var heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.5 });
    observer.observe(heroStats);
  }

  // ===========================
  // Scroll animations (fade-in)
  // ===========================
  var animateEls = document.querySelectorAll(
    '.product-card, .feature-card, .pt-step, .gallery-item, .cert-card, .blog-card, .about-grid, .testimonial-card'
  );
  var animObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        animObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  animateEls.forEach(function (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    animObserver.observe(el);
  });

  // ===========================
  // Filter tabs (Applications)
  // ===========================
  var filterBtns = document.querySelectorAll('.filter-btn');
  var galleryItems = document.querySelectorAll('.gallery-item');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      this.classList.add('active');
      var filter = this.getAttribute('data-filter');
      galleryItems.forEach(function (item) {
        if (filter === 'all' || item.getAttribute('data-category') === filter) {
          item.style.display = 'block';
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // ===========================
  // Testimonial Carousel
  // ===========================
  var track = document.getElementById('testimonialTrack');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var dots = document.querySelectorAll('.dot');
  if (track && dots.length) {
    var cards = track.querySelectorAll('.testimonial-card');
    var currentIdx = 0;
    function getCardWidth() {
      return cards[0] ? cards[0].offsetWidth + 24 : 0;
    }
    function goTo(index) {
      var total = cards.length;
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;
      currentIdx = index;
      track.style.transform = 'translateX(-' + (currentIdx * getCardWidth()) + 'px)';
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === currentIdx);
      });
    }
    prevBtn.addEventListener('click', function () { goTo(currentIdx - 1); });
    nextBtn.addEventListener('click', function () { goTo(currentIdx + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); });
    });
    window.addEventListener('resize', function () {
      track.style.transform = 'translateX(-' + (currentIdx * getCardWidth()) + 'px)';
    });
    setInterval(function () { goTo(currentIdx + 1); }, 5000);
  }

  // ===========================
  // FAQ Accordion
  // ===========================
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function () {
      var isActive = item.classList.contains('active');
      faqItems.forEach(function (i) { i.classList.remove('active'); });
      if (!isActive) item.classList.add('active');
    });
  });

  // ===========================
  // Modal (Quote Request)
  // ===========================
  var modal = document.getElementById('quoteModal');
  var openBtns = document.querySelectorAll('#openQuoteBtn, #openQuoteBtn2, #openQuoteBtn3');
  var closeBtn = document.getElementById('quoteModalClose');
  openBtns.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });
  if (closeBtn) {
    closeBtn.addEventListener('click', function () {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    });
  }
  modal.addEventListener('click', function (e) {
    if (e.target === modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  });

  // ===========================
  // Form submission (prevent default, show alert)
  // ===========================
  var forms = document.querySelectorAll('#quoteForm, #contactForm');
  forms.forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      alert('Thank you for your enquiry! Our team will get back to you within 24 hours.');
      this.reset();
      if (modal.classList.contains('active')) {
        modal.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // ===========================
  // Smooth scroll for anchor links
  // ===========================
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
