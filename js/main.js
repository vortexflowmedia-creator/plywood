(function () {
  'use strict';

  var header = document.getElementById('header');
  var lastScroll = 0;
  var ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        var y = window.scrollY;
        header.classList.toggle('scrolled', y > 60);
        lastScroll = y;
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  var hamburger = document.getElementById('hamburger');
  var nav = document.getElementById('nav');
  var navOverlay = document.createElement('div');
  navOverlay.className = 'nav-overlay';
  nav.parentNode.insertBefore(navOverlay, nav.nextSibling);

  function toggleNav(forceClose) {
    var isOpen = nav.classList.contains('open');
    if (forceClose) {
      if (!isOpen) return;
      hamburger.classList.remove('active');
      nav.classList.remove('open');
      navOverlay.classList.remove('active');
      document.body.style.overflow = '';
      return;
    }
    hamburger.classList.toggle('active');
    nav.classList.toggle('open');
    navOverlay.classList.toggle('active');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  }

  hamburger.addEventListener('click', function () { toggleNav(); });
  navOverlay.addEventListener('click', function () { toggleNav(true); });

  document.querySelectorAll('.nav-list a').forEach(function (link) {
    link.addEventListener('click', function () {
      if (window.innerWidth < 768) {
        toggleNav(true);
      }
    });
  });

  var megaToggle = document.querySelector('.nav-has-mega > a');
  if (megaToggle && window.innerWidth < 768) {
    megaToggle.addEventListener('click', function (e) {
      e.preventDefault();
      var parent = this.parentElement;
      parent.classList.toggle('expanded');
      var icon = this.querySelector('i');
      if (icon) {
        icon.style.transform = parent.classList.contains('expanded') ? 'rotate(180deg)' : '';
      }
    });
  }

  window.addEventListener('resize', function () {
    if (window.innerWidth >= 768) {
      if (nav.classList.contains('open')) {
        toggleNav(true);
      }
      var megaParent = document.querySelector('.nav-has-mega');
      if (megaParent) megaParent.classList.remove('expanded');
    }
  });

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

  var heroStats = document.querySelector('.hero-stats');
  if (heroStats) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(heroStats);
  }

  var animateEls = document.querySelectorAll(
    '.product-card, .feature-card, .pt-step, .gallery-item, .cert-card, .blog-card, .about-grid, .testimonial-card'
  );
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    animateEls.forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    });
  } else {
    var animObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.style.opacity = '1';
          entry.target.style.transform = 'translateY(0)';
          animObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    animateEls.forEach(function (el) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(24px)';
      el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
      animObserver.observe(el);
    });
  }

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

  var track = document.getElementById('testimonialTrack');
  var prevBtn = document.getElementById('prevBtn');
  var nextBtn = document.getElementById('nextBtn');
  var dots = document.querySelectorAll('.dot');
  var autoInterval;

  if (track && dots.length) {
    var cards = track.querySelectorAll('.testimonial-card');
    var currentIdx = 0;
    var startX, startY, isDragging = false, isSwiping = false;
    var translateX = 0;

    function getCardWidth() {
      return cards[0] ? cards[0].offsetWidth + parseInt(getComputedStyle(track).gap) : 0;
    }

    function goTo(index) {
      var total = cards.length;
      if (index < 0) index = total - 1;
      if (index >= total) index = 0;
      currentIdx = index;
      var offset = currentIdx * getCardWidth();
      translateX = offset;
      track.style.transform = 'translateX(-' + offset + 'px)';
      dots.forEach(function (d, i) {
        d.classList.toggle('active', i === currentIdx);
      });
    }

    prevBtn.addEventListener('click', function () { goTo(currentIdx - 1); resetAuto(); });
    nextBtn.addEventListener('click', function () { goTo(currentIdx + 1); resetAuto(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { goTo(i); resetAuto(); });
    });

    track.addEventListener('touchstart', function (e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      isDragging = true;
      isSwiping = false;
      track.style.transition = 'none';
      resetAuto();
    }, { passive: true });

    track.addEventListener('touchmove', function (e) {
      if (!isDragging) return;
      var dx = e.touches[0].clientX - startX;
      var dy = e.touches[0].clientY - startY;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 10) {
        isSwiping = true;
        e.preventDefault();
        track.style.transform = 'translateX(-' + (translateX - dx) + 'px)';
      }
    }, { passive: false });

    track.addEventListener('touchend', function (e) {
      if (!isDragging) return;
      isDragging = false;
      track.style.transition = 'transform .4s cubic-bezier(.4,0,.2,1)';
      if (isSwiping) {
        var dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > getCardWidth() * 0.2) {
          if (dx < 0) goTo(currentIdx + 1);
          else goTo(currentIdx - 1);
        } else {
          goTo(currentIdx);
        }
      }
      isSwiping = false;
    }, { passive: true });

    window.addEventListener('resize', function () {
      track.style.transform = 'translateX(-' + (currentIdx * getCardWidth()) + 'px)';
    });

    function resetAuto() {
      if (autoInterval) { clearInterval(autoInterval); }
      autoInterval = setInterval(function () { goTo(currentIdx + 1); }, 5000);
    }
    resetAuto();
  }

  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var q = item.querySelector('.faq-q');
    q.addEventListener('click', function () {
      if (window.innerWidth < 768) {
        var isActive = item.classList.contains('active');
        faqItems.forEach(function (i) { i.classList.remove('active'); });
        if (!isActive) item.classList.add('active');
      } else {
        var isActive = item.classList.contains('active');
        faqItems.forEach(function (i) { i.classList.remove('active'); });
        if (!isActive) item.classList.add('active');
      }
    });
  });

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

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  if ('loading' in HTMLImageElement.prototype) {
    var lazyImages = document.querySelectorAll('img[loading="lazy"]');
    lazyImages.forEach(function (img) {
      if (img.dataset.src) img.src = img.dataset.src;
    });
  }

})();
