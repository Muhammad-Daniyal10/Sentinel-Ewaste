/* Sentinel E-Waste Solutions — Interactive Site Controller */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Lucide Icons
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }

  // Update footer year dynamically
  const yearEl = document.getElementById('footer-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  // =========================================================
  // 2. MOBILE NAVIGATION TOGGLE
  // =========================================================
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('menu-icon-open');
  const menuIconClose = document.getElementById('menu-icon-close');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  function setMobileMenu(isOpen) {
    if (!mobileMenu || !mobileMenuBtn) return;
    mobileMenu.classList.toggle('hidden', !isOpen);
    mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    if (menuIconOpen && menuIconClose) {
      menuIconOpen.classList.toggle('hidden', isOpen);
      menuIconClose.classList.toggle('hidden', !isOpen);
    }
  }

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const currentlyOpen = !mobileMenu.classList.contains('hidden');
      setMobileMenu(!currentlyOpen);
    });

    mobileNavLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenu(false));
    });
  }

  // =========================================================
  // 3. SCROLL REVEAL & ACTIVE NAVBAR SECTION HIGHLIGHT
  // =========================================================
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add('is-visible');
      } else {
        revealObserver.observe(el);
      }
    });
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // Active nav link on scroll
  const navLinks = document.querySelectorAll('.nav-link');
  const trackedSections = Array.from(navLinks)
    .map((link) => {
      const href = link.getAttribute('href');
      return href && href.startsWith('#') ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  function updateActiveNav() {
    const scrollPos = window.scrollY + 140;
    let activeId = '';

    trackedSections.forEach((section) => {
      if (section.offsetTop <= scrollPos && section.offsetTop + section.offsetHeight > scrollPos) {
        activeId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const isMatch = link.getAttribute('href') === `#${activeId}`;
      link.classList.toggle('is-active', isMatch);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  // =========================================================
  // 4. VALUE-RECOVERY & COST ESTIMATOR
  // =========================================================
  const MIN_DRIVES = 20;
  const MAX_DRIVES = 1000;
  const RATE_PER_DRIVE = 550;
  const SALVAGE_SET_VALUE = 12000;
  const SALVAGE_RATIO = 0.15;
  const REBATE_RATIO = 0.15;

  const drivesSlider = document.getElementById('drives-slider');
  const drivesInput = document.getElementById('drives-input');
  const presetBtns = document.querySelectorAll('.preset-btn');

  const serviceCostEl = document.getElementById('calc-service-cost');
  const rateNoteEl = document.getElementById('calc-rate-note');
  const salvageSetsEl = document.getElementById('calc-salvage-sets');
  const cashbackEl = document.getElementById('calc-cashback');
  const netCostEl = document.getElementById('calc-net-cost');
  const savingsBadgeEl = document.getElementById('calc-savings-badge');
  const effectivePerDriveEl = document.getElementById('calc-effective-per-drive');
  const lockQuoteBtn = document.getElementById('lock-quote-btn');

  function formatPKR(amount) {
    return `PKR ${Math.round(amount).toLocaleString('en-US')}`;
  }

  function calculateMetrics(drives) {
    const serviceCost = drives * RATE_PER_DRIVE;
    const salvageSets = Math.round(drives * SALVAGE_RATIO);
    const cashBack = Math.round((salvageSets * SALVAGE_SET_VALUE) * REBATE_RATIO);
    const netCost = serviceCost - cashBack;
    const savingsPct = serviceCost > 0 ? ((cashBack / serviceCost) * 100).toFixed(1) : '0.0';
    const effectivePerDrive = drives > 0 ? Math.round(netCost / drives) : 0;

    return {
      drives,
      serviceCost,
      salvageSets,
      cashBack,
      netCost,
      savingsPct,
      effectivePerDrive,
    };
  }

  let currentDrives = 250;

  function renderCalculator(rawValue, syncInput = true) {
    let clamped = parseInt(rawValue, 10);
    if (Number.isNaN(clamped)) clamped = MIN_DRIVES;
    clamped = Math.max(MIN_DRIVES, Math.min(MAX_DRIVES, clamped));
    currentDrives = clamped;

    if (drivesSlider) {
      drivesSlider.value = String(clamped);
      const progress = ((clamped - MIN_DRIVES) / (MAX_DRIVES - MIN_DRIVES)) * 100;
      drivesSlider.style.setProperty('--range-progress', `${progress}%`);
    }

    if (drivesInput && syncInput) {
      drivesInput.value = String(clamped);
    }

    // Highlight matching preset button
    presetBtns.forEach((btn) => {
      const presetVal = parseInt(btn.getAttribute('data-preset'), 10);
      const isSelected = presetVal === clamped;
      btn.classList.toggle('border-cyberCyan/50', isSelected);
      btn.classList.toggle('text-cyberCyan', isSelected);
      btn.classList.toggle('border-slate-400/20', !isSelected);
      btn.classList.toggle('text-slateMuted', !isSelected);
    });

    const m = calculateMetrics(clamped);

    if (serviceCostEl) serviceCostEl.textContent = formatPKR(m.serviceCost);
    if (rateNoteEl) rateNoteEl.textContent = `${m.drives.toLocaleString('en-US')} drives x PKR ${RATE_PER_DRIVE}`;
    if (salvageSetsEl) salvageSetsEl.textContent = `${m.salvageSets.toLocaleString('en-US')} ${m.salvageSets === 1 ? 'Set' : 'Sets'}`;
    if (cashbackEl) cashbackEl.textContent = `- ${formatPKR(m.cashBack)}`;
    if (netCostEl) netCostEl.textContent = formatPKR(m.netCost);
    if (savingsBadgeEl) savingsBadgeEl.textContent = `${m.savingsPct}% Cost Offset`;
    if (effectivePerDriveEl) effectivePerDriveEl.textContent = `Effective: ${formatPKR(m.effectivePerDrive)} / drive`;
  }

  if (drivesSlider) {
    drivesSlider.addEventListener('input', (e) => {
      renderCalculator(e.target.value, true);
    });
  }

  if (drivesInput) {
    drivesInput.addEventListener('input', (e) => {
      const val = parseInt(e.target.value, 10);
      if (!Number.isNaN(val) && val >= MIN_DRIVES && val <= MAX_DRIVES) {
        renderCalculator(val, false);
      }
    });

    drivesInput.addEventListener('blur', (e) => {
      renderCalculator(e.target.value, true);
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-preset');
      renderCalculator(val, true);
    });
  });

  // Initial render at 250 drives
  renderCalculator(250, true);

  // "Lock In This Quote" -> Pre-fill booking form & scroll
  const estimatedDrivesField = document.getElementById('estimated-drives');
  const quoteLockedPill = document.getElementById('quote-locked-pill');

  if (lockQuoteBtn && estimatedDrivesField) {
    lockQuoteBtn.addEventListener('click', () => {
      estimatedDrivesField.value = String(currentDrives);

      // Clear any prior validation error on estimated-drives
      const errEl = estimatedDrivesField.parentElement?.querySelector('.error-msg');
      if (errEl) errEl.classList.add('hidden');
      estimatedDrivesField.classList.remove('border-rose-400');

      // Check Physical Shredding and Bulk IT Retirement & 15% Cash-Back
      const serviceBoxes = document.querySelectorAll('input[name="services"]');
      serviceBoxes.forEach((box) => {
        if (
          box.value === 'Physical SSD/HDD Shredding' ||
          box.value === 'Bulk IT Retirement & 15% Cash-Back'
        ) {
          box.checked = true;
        }
      });

      if (quoteLockedPill) {
        quoteLockedPill.classList.remove('hidden');
        quoteLockedPill.classList.add('inline-flex');
      }

      const bookingSection = document.getElementById('book-pickup');
      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      estimatedDrivesField.classList.remove('quote-locked-pulse');
      // Force reflow to restart animation if clicked multiple times
      void estimatedDrivesField.offsetWidth;
      estimatedDrivesField.classList.add('quote-locked-pulse');
    });
  }

  // =========================================================
  // 5. BOOKING FORM VALIDATION & CONFIRMATION MODAL
  // =========================================================
  const pickupForm = document.getElementById('pickup-form');
  const companyField = document.getElementById('company-name');
  const contactField = document.getElementById('contact-person');
  const emailField = document.getElementById('work-email');
  const phoneField = document.getElementById('phone-number');
  const hubField = document.getElementById('lahore-hub');
  const servicesError = document.getElementById('services-error');

  const bookingModal = document.getElementById('booking-modal');
  const modalCloseX = document.getElementById('modal-close-x');
  const modalDoneBtn = document.getElementById('modal-done-btn');
  const copyRefBtn = document.getElementById('copy-ref-btn');
  const copyRefLabel = document.getElementById('copy-ref-label');
  const modalRefCode = document.getElementById('modal-ref-code');

  const summaryCompany = document.getElementById('summary-company');
  const summaryContact = document.getElementById('summary-contact');
  const summaryComms = document.getElementById('summary-comms');
  const summaryHub = document.getElementById('summary-hub');
  const summaryDrives = document.getElementById('summary-drives');
  const summaryEstimate = document.getElementById('summary-estimate');
  const summaryServices = document.getElementById('summary-services');

  function setFieldError(field, message) {
    if (!field) return false;
    const errorEl = field.parentElement?.querySelector('.error-msg');
    if (message) {
      field.classList.add('border-rose-400');
      field.classList.remove('border-slate-400/20');
      if (errorEl) {
        errorEl.textContent = message;
        errorEl.classList.remove('hidden');
      }
      return false;
    }
    field.classList.remove('border-rose-400');
    field.classList.add('border-slate-400/20');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }
    return true;
  }

  function validateForm() {
    let isValid = true;

    if (!companyField.value.trim()) {
      isValid = setFieldError(companyField, 'Please enter your company name.') && isValid;
    } else {
      setFieldError(companyField, '');
    }

    if (!contactField.value.trim()) {
      isValid = setFieldError(contactField, 'Please enter a contact person.') && isValid;
    } else {
      setFieldError(contactField, '');
    }

    const emailVal = emailField.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailVal || !emailRegex.test(emailVal)) {
      isValid = setFieldError(emailField, 'Please enter a valid work email address.') && isValid;
    } else {
      setFieldError(emailField, '');
    }

    const phoneDigits = phoneField.value.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      isValid = setFieldError(phoneField, 'Please enter a valid phone or WhatsApp number.') && isValid;
    } else {
      setFieldError(phoneField, '');
    }

    if (!hubField.value) {
      isValid = setFieldError(hubField, 'Please select your Lahore hub location.') && isValid;
    } else {
      setFieldError(hubField, '');
    }

    const drivesVal = parseInt(estimatedDrivesField.value, 10);
    if (Number.isNaN(drivesVal) || drivesVal < 1) {
      isValid = setFieldError(estimatedDrivesField, 'Please enter at least 1 drive or device.') && isValid;
    } else {
      setFieldError(estimatedDrivesField, '');
    }

    const checkedServices = Array.from(document.querySelectorAll('input[name="services"]:checked'));
    if (checkedServices.length === 0) {
      if (servicesError) {
        servicesError.textContent = 'Select at least one service.';
        servicesError.classList.remove('hidden');
      }
      isValid = false;
    } else if (servicesError) {
      servicesError.textContent = '';
      servicesError.classList.add('hidden');
    }

    return isValid;
  }

  function openModal(bookingData) {
    if (!bookingModal) return;

    const refCode = `SNT-LHR-${Math.floor(1000 + Math.random() * 9000)}`;
    if (modalRefCode) modalRefCode.textContent = refCode;
    if (copyRefLabel) copyRefLabel.textContent = 'Copy';

    if (summaryCompany) summaryCompany.textContent = bookingData.company;
    if (summaryContact) summaryContact.textContent = bookingData.contact;
    if (summaryComms) summaryComms.textContent = `${bookingData.email} • ${bookingData.phone}`;
    if (summaryHub) summaryHub.textContent = bookingData.hub;
    if (summaryDrives) summaryDrives.textContent = `${bookingData.drives.toLocaleString('en-US')} Drives / Devices`;

    const est = calculateMetrics(bookingData.drives);
    if (summaryEstimate) {
      summaryEstimate.textContent = `${formatPKR(est.netCost)} net (after ${formatPKR(est.cashBack)} rebate)`;
    }

    if (summaryServices) {
      summaryServices.innerHTML = '';
      bookingData.services.forEach((svc) => {
        const badge = document.createElement('span');
        badge.className = 'px-2.5 py-1 rounded-md bg-[#0B192C] border border-cyberCyan/30 font-mono text-xs text-cyberCyan';
        badge.textContent = svc;
        summaryServices.appendChild(badge);
      });
    }

    bookingModal.classList.remove('hidden');
    bookingModal.classList.add('flex');
    requestAnimationFrame(() => {
      bookingModal.classList.add('modal-open');
    });
    document.body.style.overflow = 'hidden';

    if (modalDoneBtn) modalDoneBtn.focus();
  }

  function closeModal() {
    if (!bookingModal) return;
    bookingModal.classList.remove('modal-open');
    setTimeout(() => {
      bookingModal.classList.add('hidden');
      bookingModal.classList.remove('flex');
      document.body.style.overflow = '';
    }, 180);
  }

  if (pickupForm) {
    // Live clear errors on input
    [companyField, contactField, emailField, phoneField, hubField, estimatedDrivesField].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', () => setFieldError(field, ''));
      field.addEventListener('change', () => setFieldError(field, ''));
    });

    document.querySelectorAll('input[name="services"]').forEach((box) => {
      box.addEventListener('change', () => {
        if (servicesError) servicesError.classList.add('hidden');
      });
    });

    pickupForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateForm()) return;

      const selectedServices = Array.from(
        document.querySelectorAll('input[name="services"]:checked')
      ).map((box) => box.value);

      const bookingData = {
        company: companyField.value.trim(),
        contact: contactField.value.trim(),
        email: emailField.value.trim(),
        phone: phoneField.value.trim(),
        hub: hubField.value,
        drives: parseInt(estimatedDrivesField.value, 10),
        services: selectedServices,
      };

      openModal(bookingData);
      pickupForm.reset();

      // Re-check default shredding option cleanly after reset
      const defaultShredding = document.querySelector('input[value="Physical SSD/HDD Shredding"]');
      if (defaultShredding) defaultShredding.checked = true;
      if (quoteLockedPill) {
        quoteLockedPill.classList.add('hidden');
        quoteLockedPill.classList.remove('inline-flex');
      }
    });
  }

  if (modalCloseX) modalCloseX.addEventListener('click', closeModal);
  if (modalDoneBtn) modalDoneBtn.addEventListener('click', closeModal);

  if (bookingModal) {
    bookingModal.addEventListener('click', (e) => {
      if (e.target === bookingModal) closeModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bookingModal && !bookingModal.classList.contains('hidden')) {
      closeModal();
    }
  });

  if (copyRefBtn && modalRefCode && copyRefLabel) {
    copyRefBtn.addEventListener('click', async () => {
      const code = modalRefCode.textContent.trim();
      try {
        await navigator.clipboard.writeText(code);
        copyRefLabel.textContent = 'Copied';
      } catch {
        copyRefLabel.textContent = code;
      }
      setTimeout(() => {
        copyRefLabel.textContent = 'Copy';
      }, 2000);
    });
  }
});
