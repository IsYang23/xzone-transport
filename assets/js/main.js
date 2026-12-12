/* ═══════════════════════════════════════════════════════════════
   X-ZONE TRANSPORT — main.js
════════════════════════════════════════════════════════════════ */

// ─── LANGUAGE SYSTEM ─────────────────────────────────────────
let currentLang = localStorage.getItem('xzone-lang') || 'fr';

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;

  // Switch all bilingual text nodes
  document.querySelectorAll('[data-fr][data-en]').forEach(el => {
    const val = el.dataset[lang];
    if (val !== undefined) el.textContent = val;
  });

  // Update toggle buttons
  document.querySelectorAll('.lang-btn').forEach(btn => btn.classList.remove('active'));
  const btn = document.getElementById('lang-' + lang);
  if (btn) btn.classList.add('active');

  // Update page title & meta
  if (lang === 'fr') {
    document.title = 'Groupe X-Zone Transport et Logistique Inc.';
  } else {
    document.title = 'X-Zone Transport and Logistic Group Inc.';
  }

  localStorage.setItem('xzone-lang', lang);
}


// ─── SLIDER ──────────────────────────────────────────────────
let currentSlide = 0;
let autoPlayTimer = null;
const AUTOPLAY_MS = 5000;

function initSlider() {
  const slides = document.querySelectorAll('.slide');
  const dotsWrap = document.getElementById('sliderDots');
  const sliderEl = document.getElementById('slider');
  if (!slides.length || !sliderEl) return;

  // Build dots
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', 'Slide ' + (i + 1));
    dot.addEventListener('click', () => { goToSlide(i); resetAutoPlay(); });
    dotsWrap.appendChild(dot);
  });

  // Arrows
  document.getElementById('prevBtn').addEventListener('click', () => {
    goToSlide((currentSlide - 1 + slides.length) % slides.length);
    resetAutoPlay();
  });
  document.getElementById('nextBtn').addEventListener('click', () => {
    goToSlide((currentSlide + 1) % slides.length);
    resetAutoPlay();
  });

  // Touch / swipe
  let touchX = 0;
  sliderEl.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  sliderEl.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 48) {
      goToSlide(diff > 0
        ? (currentSlide + 1) % slides.length
        : (currentSlide - 1 + slides.length) % slides.length
      );
      resetAutoPlay();
    }
  });

  // Keyboard arrows (when slider visible)
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft')  { goToSlide((currentSlide - 1 + slides.length) % slides.length); resetAutoPlay(); }
    if (e.key === 'ArrowRight') { goToSlide((currentSlide + 1) % slides.length); resetAutoPlay(); }
  });

  startAutoPlay();
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.slide');
  const dots   = document.querySelectorAll('.dot');
  currentSlide = index;
  document.getElementById('slider').style.transform = `translateX(-${index * 100}%)`;
  dots.forEach((d, i) => d.classList.toggle('active', i === index));
}

function startAutoPlay() {
  autoPlayTimer = setInterval(() => {
    const slides = document.querySelectorAll('.slide');
    goToSlide((currentSlide + 1) % slides.length);
  }, AUTOPLAY_MS);
}

function resetAutoPlay() {
  clearInterval(autoPlayTimer);
  startAutoPlay();
}


// ─── NAVBAR ──────────────────────────────────────────────────
function initNavbar() {
  const navbar   = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  // Scroll: add .scrolled, highlight active section
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);

    // Active link highlight
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 140) current = s.id;
    });
    document.querySelectorAll('.nav-link').forEach(a => {
      const href = a.getAttribute('href').replace('#', '');
      a.classList.toggle('active', href === current);
    });
  });

  // Mobile menu toggle
  hamburger.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    const icon = hamburger.querySelector('i');
    icon.className = open ? 'fas fa-times' : 'fas fa-bars';
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelector('i').className = 'fas fa-bars';
    });
  });
}


// ─── SCROLL ANIMATIONS ───────────────────────────────────────
function initAnimations() {
  const targets = document.querySelectorAll(
    '.service-card, .why-card, .team-card, .contact-card, .feature-item, .about-img-wrap'
  );
  targets.forEach(el => el.classList.add('anim-fade'));

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
}


// ─── THEME TOGGLE (light / dark) ─────────────────────────────
function initThemeToggle() {
  const root = document.documentElement;
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const icon = btn.querySelector('i');

  const syncIcon = () => {
    icon.className = root.getAttribute('data-theme') === 'light' ? 'fas fa-moon' : 'fas fa-sun';
  };
  syncIcon();

  btn.addEventListener('click', () => {
    const goingLight = root.getAttribute('data-theme') !== 'light';
    if (goingLight) {
      root.setAttribute('data-theme', 'light');
      localStorage.setItem('xzone-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
      localStorage.setItem('xzone-theme', 'dark');
    }
    syncIcon();
  });
}


// ─── TEAM CARDS (flip on hover or click) ─────────────────────
function initTeamCards() {
  const cards = document.querySelectorAll('.team-card');
  if (!cards.length) return;

  cards.forEach(card => {
    card.addEventListener('click', () => {
      const alreadyFlipped = card.classList.contains('flipped');
      cards.forEach(c => c.classList.remove('flipped'));
      if (!alreadyFlipped) card.classList.add('flipped');
    });
    card.querySelectorAll('.team-contact-link').forEach(link => {
      link.addEventListener('click', e => e.stopPropagation());
    });
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.team-card')) {
      cards.forEach(c => c.classList.remove('flipped'));
    }
  });
}


// ─── CONTACT FORM ────────────────────────────────────────────
function initContactForm() {
  const form = document.getElementById('contact-form');
  const btn  = document.getElementById('form-submit');
  if (!form || !btn) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const original = btn.textContent;
    btn.textContent = currentLang === 'fr' ? 'Envoi en cours…' : 'Sending…';
    btn.disabled = true;

    // Simulate send (replace with real Formspree or backend)
    setTimeout(() => {
      btn.textContent = currentLang === 'fr' ? '✓ Message envoyé !' : '✓ Message sent!';
      btn.style.background = '#27ae60';
      btn.style.borderColor = '#27ae60';
      form.reset();
      setTimeout(() => {
        btn.textContent = original;
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.disabled = false;
      }, 3200);
    }, 1400);
  });
}


// ─── BOOT ────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  setLanguage(currentLang);
  initSlider();
  initNavbar();
  initAnimations();
  initThemeToggle();
  initTeamCards();
  initContactForm();
});
