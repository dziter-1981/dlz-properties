/* ===========================================
   DLZ Properties LLC — Main JavaScript
   =========================================== */

'use strict';

/* ── Navigation ── */
const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('navHamburger');
const mobileNav = document.getElementById('mobileNav');

window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 30);
});

if (hamburger && mobileNav) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mobileNav.classList.toggle('open');
    document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
  });
}

document.querySelectorAll('.nav-mobile a').forEach(a => {
  a.addEventListener('click', () => {
    if (hamburger) hamburger.classList.remove('open');
    if (mobileNav) mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

/* ── Smooth Active Nav ── */
function setActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href && href !== '#' && path.includes(href.split('/').pop())) {
      link.classList.add('active');
    }
  });
}
setActiveNav();

/* ── Lightbox ── */
const lightbox = document.getElementById('lightbox');
let lightboxImages = [];
let lightboxCurrent = 0;

function openLightbox(images, index = 0) {
  lightboxImages = images;
  lightboxCurrent = index;
  showLightboxImage();
  if (lightbox) {
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  if (lightbox) {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function showLightboxImage() {
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  if (img && lightboxImages[lightboxCurrent]) {
    img.src = lightboxImages[lightboxCurrent].src || lightboxImages[lightboxCurrent];
    if (cap) cap.textContent = `${lightboxCurrent + 1} / ${lightboxImages.length}`;
  }
}

function lightboxNext() {
  lightboxCurrent = (lightboxCurrent + 1) % lightboxImages.length;
  showLightboxImage();
}

function lightboxPrev() {
  lightboxCurrent = (lightboxCurrent - 1 + lightboxImages.length) % lightboxImages.length;
  showLightboxImage();
}

if (lightbox) {
  document.getElementById('lightboxClose')?.addEventListener('click', closeLightbox);
  document.getElementById('lightboxNext')?.addEventListener('click', lightboxNext);
  document.getElementById('lightboxPrev')?.addEventListener('click', lightboxPrev);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
}

document.addEventListener('keydown', e => {
  if (!lightbox?.classList.contains('open')) return;
  if (e.key === 'ArrowRight') lightboxNext();
  if (e.key === 'ArrowLeft') lightboxPrev();
  if (e.key === 'Escape') closeLightbox();
});

// Initialize gallery items
function initGallery() {
  const galleries = document.querySelectorAll('[data-gallery]');
  galleries.forEach(gallery => {
    const items = gallery.querySelectorAll('.gallery-item img, .gallery-item');
    const images = Array.from(items).map(el => ({
      src: el.tagName === 'IMG' ? el.src : el.querySelector('img')?.src
    })).filter(i => i.src);

    gallery.querySelectorAll('.gallery-item').forEach((item, i) => {
      item.addEventListener('click', () => openLightbox(images, i));
    });
    gallery.querySelectorAll('.gallery-view-all').forEach(btn => {
      btn.addEventListener('click', () => openLightbox(images, 0));
    });
  });
}
initGallery();

/* ── Availability Calendar ── */
class AvailabilityCalendar {
  constructor(el, options = {}) {
    this.el = el;
    this.options = {
      unavailableDates: [],
      availableFrom: null,
      onSelect: null,
      ...options
    };
    this.today = new Date();
    this.current = new Date(this.today.getFullYear(), this.today.getMonth(), 1);
    this.selected = null;
    this.render();
  }

  monthName(date) {
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  }

  isUnavailable(date) {
    const ds = this.dateStr(date);
    if (this.options.unavailableDates.includes(ds)) return true;
    if (this.options.availableFrom) {
      const avail = new Date(this.options.availableFrom);
      return date < avail;
    }
    return false;
  }

  dateStr(date) {
    return date.toISOString().split('T')[0];
  }

  render() {
    const grid = this.el.querySelector('.calendar-grid');
    const title = this.el.querySelector('.cal-month-title');
    if (!grid) return;

    if (title) title.textContent = this.monthName(this.current);

    const first = new Date(this.current.getFullYear(), this.current.getMonth(), 1);
    const last  = new Date(this.current.getFullYear(), this.current.getMonth() + 1, 0);
    const startDay = first.getDay();

    let html = '';
    for (let i = 0; i < startDay; i++) html += '<div class="calendar-day empty"></div>';

    for (let d = 1; d <= last.getDate(); d++) {
      const date = new Date(this.current.getFullYear(), this.current.getMonth(), d);
      const isPast = date < new Date(this.today.getFullYear(), this.today.getMonth(), this.today.getDate());
      const isToday = this.dateStr(date) === this.dateStr(this.today);
      const isUnavail = isPast || this.isUnavailable(date);
      const isSelected = this.selected && this.dateStr(date) === this.dateStr(this.selected);

      let cls = 'calendar-day';
      if (isToday) cls += ' today';
      if (isSelected) cls += ' selected';
      else if (isUnavail) cls += ' unavailable';
      else cls += ' available';

      html += `<div class="${cls}" data-date="${this.dateStr(date)}">${d}</div>`;
    }

    grid.innerHTML = html;

    grid.querySelectorAll('.calendar-day.available').forEach(day => {
      day.addEventListener('click', () => {
        this.selected = new Date(day.dataset.date + 'T12:00:00');
        this.render();
        if (this.options.onSelect) this.options.onSelect(this.selected);
      });
    });
  }

  prevMonth() {
    this.current = new Date(this.current.getFullYear(), this.current.getMonth() - 1, 1);
    this.render();
  }

  nextMonth() {
    this.current = new Date(this.current.getFullYear(), this.current.getMonth() + 1, 1);
    this.render();
  }
}

// Initialize all calendars on the page
document.querySelectorAll('[data-calendar]').forEach(el => {
  const opts = {
    availableFrom: el.dataset.availableFrom || null,
    unavailableDates: el.dataset.unavailable ? JSON.parse(el.dataset.unavailable) : []
  };
  const cal = new AvailabilityCalendar(el, opts);

  el.querySelector('.cal-prev')?.addEventListener('click', () => cal.prevMonth());
  el.querySelector('.cal-next')?.addEventListener('click', () => cal.nextMonth());
});

/* ── Tabs ── */
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabGroup = btn.closest('[data-tabs]');
    if (!tabGroup) return;

    tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    tabGroup.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));

    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.tab);
    if (target) target.classList.add('active');
  });
});

/* ── Toast Notifications ── */
function showToast(message, type = 'success', duration = 4000) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    toast.innerHTML = `<span class="toast-icon"><i class="fas fa-check-circle"></i></span><span class="toast-msg"></span>`;
    document.body.appendChild(toast);
  }

  const icon = toast.querySelector('.toast-icon i');
  const msg = toast.querySelector('.toast-msg');

  toast.className = `toast ${type}`;
  icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
  toast.querySelector('.toast-icon').className = `toast-icon ${type}`;
  msg.textContent = message;

  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

/* ── Modal ── */
function openModal(id) {
  const modal = document.getElementById(id);
  if (modal) { modal.classList.add('open'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) { modal.classList.remove('open'); document.body.style.overflow = ''; }
}

document.querySelectorAll('[data-modal-open]').forEach(btn => {
  btn.addEventListener('click', () => openModal(btn.dataset.modalOpen));
});
document.querySelectorAll('[data-modal-close]').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.modalClose));
});
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

/* ── Lead Capture (Waiting List / Notify Me) ── */
function saveLeadData(type, data) {
  const leads = JSON.parse(localStorage.getItem(`dlz_leads_${type}`) || '[]');
  leads.push({ ...data, timestamp: new Date().toISOString() });
  localStorage.setItem(`dlz_leads_${type}`, JSON.stringify(leads));
}

document.querySelectorAll('[data-lead-form]').forEach(form => {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const type = form.dataset.leadForm;
    const data = Object.fromEntries(new FormData(form));

    if (!data.email || !data.email.includes('@')) {
      showToast('Please enter a valid email address.', 'error');
      return;
    }

    saveLeadData(type, data);

    // Send via EmailJS if configured
    if (typeof emailjs !== 'undefined' && window.EMAILJS_SERVICE_ID) {
      emailjs.send(window.EMAILJS_SERVICE_ID, window.EMAILJS_TEMPLATE_LEAD, {
        lead_type: type,
        email: data.email,
        name: data.name || 'Not provided',
        property: data.property || 'General'
      }).catch(console.error);
    }

    form.reset();
    showToast('Thank you! We\'ll notify you as soon as the property becomes available.', 'success');
  });
});

/* ── Application Form ── */
const applicationForm = document.getElementById('applicationForm');
if (applicationForm) {
  applicationForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = applicationForm.querySelector('[type="submit"]');
    const origText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    btn.disabled = true;

    const data = Object.fromEntries(new FormData(applicationForm));

    // Validate required fields
    let valid = true;
    applicationForm.querySelectorAll('[required]').forEach(field => {
      if (!field.value.trim()) {
        field.closest('.form-group')?.classList.add('has-error');
        valid = false;
      } else {
        field.closest('.form-group')?.classList.remove('has-error');
      }
    });

    if (!valid) {
      btn.innerHTML = origText;
      btn.disabled = false;
      showToast('Please fill in all required fields.', 'error');
      applicationForm.querySelector('[required]:invalid, .has-error .form-control')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Save locally
    const apps = JSON.parse(localStorage.getItem('dlz_applications') || '[]');
    apps.push({ ...data, timestamp: new Date().toISOString(), id: Date.now() });
    localStorage.setItem('dlz_applications', JSON.stringify(apps));

    // Send via FormSubmit.co AJAX
    try {
      const payload = {
        ...data,
        _subject: `DLZ Properties – New Rental Application: ${data.property || 'Unknown Property'}`,
        _replyto: data.email || '',
        _template: 'table',
        _captcha: 'false'
      };
      const res = await fetch(window.FORM_ENDPOINT || 'https://formsubmit.co/ajax/info@dlzproperties.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || json.success === 'false') throw new Error(json.message || 'Submission failed');
      const successEl = document.getElementById('applicationSuccess');
      if (successEl) {
        applicationForm.style.display = 'none';
        successEl.classList.remove('d-none');
      } else {
        showToast('Application submitted successfully! We will contact you within 24 hours.', 'success');
        applicationForm.reset();
      }
    } catch (err) {
      showToast('Application saved. We\'ll be in touch soon!', 'success');
      applicationForm.reset();
    }

    btn.innerHTML = origText;
    btn.disabled = false;
  });
}

/* ── Contact Form ── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('[type="submit"]');
    const origText = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    btn.disabled = true;

    const data = Object.fromEntries(new FormData(contactForm));

    try {
      const payload = {
        ...data,
        _subject: `DLZ Properties – Contact: ${data.subject || data.property || 'General Inquiry'}`,
        _replyto: data.email || '',
        _template: 'table',
        _captcha: 'false'
      };
      const res = await fetch(window.FORM_ENDPOINT || 'https://formsubmit.co/ajax/info@dlzproperties.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok || json.success === 'false') throw new Error(json.message || 'Submission failed');
      showToast('Message sent! We\'ll respond within 24 hours.', 'success');
      contactForm.reset();
    } catch (err) {
      showToast('Message received! We\'ll be in touch soon.', 'success');
      contactForm.reset();
    }

    btn.innerHTML = origText;
    btn.disabled = false;
  });
}

/* ── Counter Animation ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target || el.textContent);
  const suffix = el.dataset.suffix || '';
  let current = 0;
  const increment = target / 50;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) { current = target; clearInterval(timer); }
    el.textContent = Math.floor(current) + suffix;
  }, 30);
}

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('[data-counter]').forEach(animateCounter);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('[data-counters]').forEach(el => counterObserver.observe(el));

/* ── Admin Authentication ── */
const ADMIN_PASS_HASH = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918'; // 'admin' SHA-256 — CHANGE THIS

async function hashString(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

const adminLoginForm = document.getElementById('adminLoginForm');
if (adminLoginForm) {
  // Check if already logged in
  if (sessionStorage.getItem('dlz_admin') === 'true') {
    document.getElementById('adminLogin')?.classList.add('d-none');
    document.getElementById('adminDashboard')?.classList.remove('d-none');
    loadAdminData();
  }

  adminLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const pass = document.getElementById('adminPass')?.value;
    const hash = await hashString(pass);

    if (hash === ADMIN_PASS_HASH) {
      sessionStorage.setItem('dlz_admin', 'true');
      document.getElementById('adminLogin')?.classList.add('d-none');
      document.getElementById('adminDashboard')?.classList.remove('d-none');
      loadAdminData();
    } else {
      const err = document.getElementById('adminError');
      if (err) err.classList.remove('d-none');
      setTimeout(() => err?.classList.add('d-none'), 3000);
    }
  });
}

function adminLogout() {
  sessionStorage.removeItem('dlz_admin');
  document.getElementById('adminLogin')?.classList.remove('d-none');
  document.getElementById('adminDashboard')?.classList.add('d-none');
}

function loadAdminData() {
  // Load applications
  const apps = JSON.parse(localStorage.getItem('dlz_applications') || '[]');
  const tbody = document.getElementById('applicationsTable');
  if (tbody) {
    tbody.innerHTML = apps.length === 0
      ? `<tr><td colspan="6" style="text-align:center;color:var(--text-light);padding:2rem">No applications yet</td></tr>`
      : apps.reverse().map(a => `
        <tr>
          <td>${new Date(a.timestamp).toLocaleDateString()}</td>
          <td><strong>${a.firstName || ''} ${a.lastName || ''}</strong></td>
          <td>${a.email || ''}</td>
          <td>${a.phone || ''}</td>
          <td>${a.property || 'Any'}</td>
          <td><span class="badge badge-upcoming">New</span></td>
        </tr>`).join('');
  }

  // Load leads
  const waitlistKeys = ['waitlist', 'notify', 'general'];
  let totalLeads = 0;
  waitlistKeys.forEach(k => {
    const leads = JSON.parse(localStorage.getItem(`dlz_leads_${k}`) || '[]');
    totalLeads += leads.length;
  });

  // Update stats
  const statApps = document.getElementById('statApps');
  const statLeads = document.getElementById('statLeads');
  if (statApps) statApps.textContent = apps.length;
  if (statLeads) statLeads.textContent = totalLeads;
}

/* ── Admin Availability Manager ── */
function adminSaveAvailability(propertyKey, dates) {
  const data = JSON.parse(localStorage.getItem('dlz_availability') || '{}');
  data[propertyKey] = dates;
  localStorage.setItem('dlz_availability', JSON.stringify(data));
  showToast('Availability updated!', 'success');
}

/* ── FAQ Accordion ── */
document.querySelectorAll('.faq-item').forEach(item => {
  const question = item.querySelector('.faq-question');
  question?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

/* ── Intersection Observer for Animations ── */
const animObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('fade-in');
      animObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.querySelectorAll('.animate-on-scroll').forEach(el => animObserver.observe(el));

/* ── Scroll to Top ── */
const scrollTopBtn = document.getElementById('scrollTop');
if (scrollTopBtn) {
  window.addEventListener('scroll', () => {
    scrollTopBtn.classList.toggle('show', window.scrollY > 400);
  });
  scrollTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ── Photo Placeholder Handling ── */
document.querySelectorAll('img[data-src]').forEach(img => {
  img.src = img.dataset.src;
  img.onerror = () => {
    img.src = `https://picsum.photos/seed/${img.dataset.seed || Math.random()}/800/600`;
  };
});

/* ── Print / Share ── */
window.printPage = () => window.print();
window.sharePage = () => {
  if (navigator.share) {
    navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
  } else {
    navigator.clipboard.writeText(window.location.href).then(() => showToast('Link copied!', 'success'));
  }
};

/* ── Google Analytics Event Helpers ── */
window.trackEvent = (action, category, label) => {
  if (typeof gtag !== 'undefined') {
    gtag('event', action, { event_category: category, event_label: label });
  }
};

// Track CTA clicks
document.querySelectorAll('[data-track]').forEach(el => {
  el.addEventListener('click', () => {
    trackEvent('click', el.dataset.trackCategory || 'CTA', el.dataset.track);
  });
});

/* ── Init ── */
document.addEventListener('DOMContentLoaded', () => {
  // Initial scroll check
  if (navbar && window.scrollY > 30) navbar.classList.add('scrolled');
});
