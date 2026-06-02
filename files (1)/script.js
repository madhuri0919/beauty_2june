/* =========================================================
   Madhuri Beauty Parlour — script.js
   Features: AOS init, sticky navbar, scroll-to-top,
             active nav links, gallery filter + lightbox,
             appointment form validation, newsletter
   ========================================================= */

/* ── 1. AOS (Animate On Scroll) ──────────────────────── */
AOS.init({
  duration: 750,
  once: true,
  easing: 'ease-out-quart',
  offset: 60,
});

/* ── 2. Floating Particles in Hero ───────────────────── */
(function spawnParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  const count = 24;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      --dur: ${6 + Math.random() * 8}s;
      --delay: ${Math.random() * 8}s;
      width: ${4 + Math.random() * 5}px;
      height: ${4 + Math.random() * 5}px;
      opacity: 0;
    `;
    container.appendChild(p);
  }
})();

/* ── 3. Sticky Navbar ─────────────────────────────────── */
const navbar = document.getElementById('mainNavbar');

function handleNavbar() {
  if (window.scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavbar, { passive: true });
handleNavbar();

/* ── 4. Active Nav Link on Scroll ────────────────────── */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('#mainNavbar .nav-link');

function setActiveLink() {
  let current = '';
  const offset = 120;

  sections.forEach(sec => {
    if (window.scrollY >= sec.offsetTop - offset) {
      current = sec.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === `#${current}`) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', setActiveLink, { passive: true });
setActiveLink();

/* Close mobile menu on nav link click */
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    const menu = document.getElementById('navMenu');
    const bsCollapse = bootstrap.Collapse.getInstance(menu);
    if (bsCollapse) bsCollapse.hide();
  });
});

/* ── 5. Scroll-to-Top Button ──────────────────────────── */
const scrollTopBtn = document.getElementById('scrollTop');

window.addEventListener('scroll', () => {
  if (window.scrollY > 400) {
    scrollTopBtn.classList.add('visible');
  } else {
    scrollTopBtn.classList.remove('visible');
  }
}, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ── 6. Gallery Filter ────────────────────────────────── */
const filterBtns = document.querySelectorAll('.filter-btn');
const galleryItems = document.querySelectorAll('.gallery-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', function () {
    // Update active button
    filterBtns.forEach(b => b.classList.remove('active'));
    this.classList.add('active');

    const filter = this.dataset.filter;

    galleryItems.forEach(item => {
      const cat = item.dataset.cat;
      const match = filter === 'all' || cat === filter;

      if (match) {
        item.classList.remove('hidden');
        item.style.animation = 'none';
        item.offsetHeight; // reflow
        item.style.animation = 'fadeInUp 0.4s ease forwards';
      } else {
        item.classList.add('hidden');
      }
    });
  });
});

/* ── 7. Lightbox ──────────────────────────────────────── */
const lightbox  = document.getElementById('lightboxModal');
const lbImage   = document.getElementById('lbImage');
const lbCaption = document.getElementById('lbCaption');
const lbClose   = document.getElementById('lbClose');
const lbPrev    = document.getElementById('lbPrev');
const lbNext    = document.getElementById('lbNext');

let galleryImages = [];
let currentLbIdx  = 0;

function buildGalleryImageList() {
  galleryImages = [];
  document.querySelectorAll('.gallery-item:not(.hidden)').forEach(item => {
    const img = item.querySelector('img');
    const cap = item.querySelector('.gallery-overlay span');
    galleryImages.push({
      src: img.src,
      alt: cap ? cap.textContent : img.alt,
    });
  });
}

function openLightbox(idx) {
  buildGalleryImageList();
  currentLbIdx = idx;
  showLbImage(currentLbIdx);
  lightbox.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('open');
  document.body.style.overflow = '';
}

function showLbImage(idx) {
  const { src, alt } = galleryImages[idx];
  lbImage.src = src;
  lbImage.alt = alt;
  lbCaption.textContent = alt;
}

function lbNavigate(dir) {
  currentLbIdx = (currentLbIdx + dir + galleryImages.length) % galleryImages.length;
  showLbImage(currentLbIdx);
}

// Attach click to each gallery item
galleryItems.forEach((item, idx) => {
  item.addEventListener('click', () => {
    // Recalculate visible index
    const visibleItems = [...document.querySelectorAll('.gallery-item:not(.hidden)')];
    const visIdx = visibleItems.indexOf(item);
    openLightbox(visIdx === -1 ? 0 : visIdx);
  });
});

lbClose.addEventListener('click', closeLightbox);
lbPrev.addEventListener('click', () => lbNavigate(-1));
lbNext.addEventListener('click', () => lbNavigate(1));

lightbox.addEventListener('click', e => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener('keydown', e => {
  if (!lightbox.classList.contains('open')) return;
  if (e.key === 'Escape')      closeLightbox();
  if (e.key === 'ArrowLeft')   lbNavigate(-1);
  if (e.key === 'ArrowRight')  lbNavigate(1);
});

/* ── 8. Appointment Form Validation ──────────────────── */
const form           = document.getElementById('appointmentForm');
const bookingSuccess = document.getElementById('bookingSuccess');
const bookAnother    = document.getElementById('bookAnother');

// Set minimum date to today
(function setMinDate() {
  const dateInput = document.getElementById('apptDate');
  if (!dateInput) return;
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth() + 1).padStart(2, '0');
  const dd    = String(today.getDate()).padStart(2, '0');
  dateInput.min = `${yyyy}-${mm}-${dd}`;
})();

function showError(input, show) {
  const wrap = input.closest('.input-wrap') || input.parentElement;
  if (show) {
    input.classList.add('is-invalid');
    input.classList.remove('is-valid');
  } else {
    input.classList.remove('is-invalid');
    input.classList.add('is-valid');
  }
}

function validateField(input) {
  const val = input.value.trim();
  if (input.required && val === '') {
    showError(input, true);
    return false;
  }
  if (input.type === 'email' && val) {
    const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailReg.test(val)) { showError(input, true); return false; }
  }
  if (input.id === 'phone' && val) {
    const phoneReg = /^[6-9]\d{9}$/;
    if (!phoneReg.test(val)) { showError(input, true); return false; }
  }
  showError(input, false);
  return true;
}

// Live validation
const requiredFields = form.querySelectorAll('[required]');
requiredFields.forEach(field => {
  field.addEventListener('input', () => validateField(field));
  field.addEventListener('change', () => validateField(field));
});

form.addEventListener('submit', function (e) {
  e.preventDefault();
  let valid = true;

  requiredFields.forEach(field => {
    if (!validateField(field)) valid = false;
  });

  if (!valid) {
    // Scroll to first error
    const firstError = form.querySelector('.is-invalid');
    if (firstError) {
      firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      firstError.focus();
    }
    return;
  }

  // Simulate submission
  const submitBtn = form.querySelector('[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Booking…';

  setTimeout(() => {
    form.style.display = 'none';
    bookingSuccess.classList.remove('d-none');
  }, 1200);
});

bookAnother && bookAnother.addEventListener('click', () => {
  form.reset();
  requiredFields.forEach(f => {
    f.classList.remove('is-valid', 'is-invalid');
  });
  const submitBtn = form.querySelector('[type="submit"]');
  submitBtn.disabled = false;
  submitBtn.innerHTML = '<i class="fas fa-calendar-check me-2"></i>Confirm Appointment';
  form.style.display = '';
  bookingSuccess.classList.add('d-none');
});

/* ── 9. Newsletter Subscription ──────────────────────── */
const nlBtn     = document.getElementById('nlBtn');
const nlEmail   = document.getElementById('nlEmail');
const nlSuccess = document.getElementById('nlSuccess');

nlBtn && nlBtn.addEventListener('click', () => {
  const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const val = nlEmail ? nlEmail.value.trim() : '';

  if (!val || !emailReg.test(val)) {
    nlEmail.style.borderColor = '#dc3545';
    nlEmail.focus();
    return;
  }

  nlEmail.style.borderColor = '';
  nlBtn.innerHTML = '<i class="fas fa-check"></i>';
  nlBtn.disabled = true;
  nlEmail.disabled = true;
  nlSuccess && nlSuccess.classList.remove('d-none');
});

/* ── 10. Smooth Scroll for Anchor Links ──────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const navH = navbar.offsetHeight;
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── 11. Animate numbers in hero stats ───────────────── */
function animateCounter(el, target, suffix = '') {
  let count = 0;
  const step = Math.ceil(target / 60);
  const interval = setInterval(() => {
    count += step;
    if (count >= target) {
      count = target;
      clearInterval(interval);
    }
    el.textContent = count + suffix;
  }, 25);
}

// Trigger when hero stats enter view
const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const nums = [
        { el: document.querySelector('.stat-num:nth-of-type(1)'), val: 12, suf: '+' },
        { el: document.querySelector('.stat-num:nth-of-type(2)'), val: 5,  suf: 'K+' },
        { el: document.querySelector('.stat-num:nth-of-type(3)'), val: 30, suf: '+' },
      ];
      // Simpler: target all stat-nums
      document.querySelectorAll('.stat-num').forEach((el, i) => {
        const targets = [12, 5, 30];
        const suffixes = ['+', 'K+', '+'];
        animateCounter(el, targets[i] || 0, suffixes[i] || '+');
      });
      statsObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroStats = document.querySelector('.hero-stats');
if (heroStats) statsObserver.observe(heroStats);

/* ── 12. Service card tilt micro-interaction ─────────── */
document.querySelectorAll('.service-card').forEach(card => {
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 8;
    const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 8;
    card.style.transform = `translateY(-8px) rotateX(${-y}deg) rotateY(${x}deg)`;
  });
  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ── 13. Console easter egg ───────────────────────────── */
console.log(
  '%c✦ Madhuri Beauty Parlour ✦',
  'color:#c2185b;font-family:Georgia,serif;font-size:18px;font-weight:bold;',
);
console.log('%cWebsite crafted with ❤️ and passion for beauty.', 'color:#9c27b0;font-size:12px;');
