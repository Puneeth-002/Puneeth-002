/**
 * Puneeth s gowda — 3D Cosmic Portfolio Interactions
 * Scroll progress, 3D card tilt & spotlight, rocket boost controls,
 * contact sheet filters, video lightbox modal, email copy, and contact form.
 */

document.addEventListener('DOMContentLoaded', () => {
  initTimelinePlayhead();
  initHeaderScroll();
  initMobileNav();
  initScrollReveals();
  initSelectedWorkPlayhead();
  init3DCardTilt();
  initCardVideoHover();
  initHeroScrollCue();
  initContactSheetFilters();
  initVideoModal();
  initEmailCopy();
  initContactForm();
  initBackToTop();
  initRocketControls();
});

/**
 * 1. Top Scroll Progress Bar
 */
function initTimelinePlayhead() {
  const progressBar = document.getElementById('playheadProgress');
  if (!progressBar) return;

  const updateScrubber = () => {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progressRatio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
    progressBar.style.width = `${(progressRatio * 100).toFixed(2)}%`;
  };

  window.addEventListener('scroll', updateScrubber, { passive: true });
  window.addEventListener('resize', updateScrubber, { passive: true });
  updateScrubber();
}

/**
 * 2. Header Glass Transition on Scroll
 */
function initHeaderScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/**
 * 3. Accessible Navigation Drawer
 */
function initMobileNav() {
  const toggleBtn = document.querySelector('.nav-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  const navLinks = document.querySelectorAll('.mobile-nav-link');

  if (!toggleBtn || !mobileNav) return;

  const toggleMenu = (isOpen) => {
    const expand = isOpen !== undefined ? isOpen : toggleBtn.getAttribute('aria-expanded') !== 'true';
    toggleBtn.setAttribute('aria-expanded', String(expand));
    mobileNav.setAttribute('aria-hidden', String(!expand));
    mobileNav.classList.toggle('open', expand);
  };

  toggleBtn.addEventListener('click', () => toggleMenu());

  navLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  document.addEventListener('click', (e) => {
    if (!toggleBtn.contains(e.target) && !mobileNav.contains(e.target) && mobileNav.classList.contains('open')) {
      toggleMenu(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('open')) {
      toggleMenu(false);
      toggleBtn.focus();
    }
  });
}

/**
 * 4. 3D Perspective Tilt & Cursor Spotlight on Cards
 */
function init3DCardTilt() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover)').matches;
  if (prefersReduced || !canHover) return;

  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = (x / rect.width) - 0.5;
      const ny = (y / rect.height) - 0.5;

      const rotateY = (nx * 8).toFixed(2);
      const rotateX = (-ny * 8).toFixed(2);

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/**
 * 5. 3D Rocket Boost & Corner HUD Controls
 */
function initRocketControls() {
  const heroBoostBtn = document.getElementById('heroBoostBtn');
  const orbitBoostDot = document.getElementById('heroOrbitBoostBtn');
  const rocketClickZone = document.getElementById('rocketClickZone');
  const hudToggle = document.getElementById('cosmicHudToggle');
  const hudPopover = document.getElementById('cosmicHudPopover');
  const hudBoostAction = document.getElementById('hudBoostAction');
  const hudPauseAction = document.getElementById('hudPauseAction');
  const hudResetAction = document.getElementById('hudResetAction');

  const fireBoost = () => {
    if (window.__particleRocket) {
      window.__particleRocket.triggerBoost(2400);
    }
    if (hudPauseAction && window.__particleRocket && !window.__particleRocket.isPaused) {
      hudPauseAction.textContent = '⏸ Pause Motion';
    }
  };

  if (heroBoostBtn) heroBoostBtn.addEventListener('click', fireBoost);
  if (orbitBoostDot) orbitBoostDot.addEventListener('click', fireBoost);
  if (hudBoostAction) hudBoostAction.addEventListener('click', fireBoost);

  if (rocketClickZone) {
    rocketClickZone.addEventListener('click', fireBoost);
    rocketClickZone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fireBoost();
      }
    });
  }

  if (hudToggle && hudPopover) {
    hudToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = hudPopover.classList.toggle('open');
      hudToggle.setAttribute('aria-expanded', String(isOpen));
      hudPopover.setAttribute('aria-hidden', String(!isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!hudToggle.contains(e.target) && !hudPopover.contains(e.target)) {
        hudPopover.classList.remove('open');
        hudToggle.setAttribute('aria-expanded', 'false');
        hudPopover.setAttribute('aria-hidden', 'true');
      }
    });
  }

  if (hudPauseAction) {
    hudPauseAction.addEventListener('click', () => {
      if (!window.__particleRocket) return;
      const paused = window.__particleRocket.togglePause();
      hudPauseAction.textContent = paused ? '▶ Resume Motion' : '⏸ Pause Motion';
    });
  }

  if (hudResetAction) {
    hudResetAction.addEventListener('click', () => {
      if (window.__particleRocket) {
        window.__particleRocket.resetView();
      }
    });
  }
}

/**
 * 6. Contact Sheet Category Filtering
 */
function initContactSheetFilters() {
  const filterBtns = document.querySelectorAll('.sheet-filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (!filterBtns.length || !projectCards.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const filterValue = btn.getAttribute('data-filter');
      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category') || '';
        if (filterValue === 'all' || category === filterValue || category.includes(filterValue)) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

/**
 * 7. Accessible Video Lightbox Modal
 */
function initVideoModal() {
  const modal = document.getElementById('videoModal');
  const closeBtn = document.getElementById('modalCloseBtn');
  const triggerElements = document.querySelectorAll('[data-video-trigger]');
  const playerContainer = document.getElementById('modalPlayerContainer');
  const modalTitle = document.getElementById('modalVideoTitle');
  const modalCategory = document.getElementById('modalVideoCategory');
  const modalNotes = document.getElementById('modalVideoNotes');

  if (!modal || !closeBtn) return;

  let lastFocusedElement = null;

  const openModal = (data) => {
    lastFocusedElement = document.activeElement;
    if (modalTitle) modalTitle.textContent = data.title || 'Video Preview';
    if (modalCategory) modalCategory.textContent = data.category || 'Selected Work';
    if (modalNotes) modalNotes.textContent = data.notes || 'Pacing, sound design, and cut timing.';

    if (playerContainer) {
      if (data.url && (data.url.includes('youtube.com') || data.url.includes('youtu.be') || data.url.includes('vimeo.com'))) {
        playerContainer.innerHTML = `
          <iframe src="${escapeHtml(data.url)}" title="${escapeHtml(data.title)}" frameborder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen>
          </iframe>`;
      } else if (data.url && data.url.endsWith('.mp4')) {
        playerContainer.innerHTML = `
          <video controls playsinline style="width:100%; height:100%; object-fit:contain; background:#000;">
            <source src="${escapeHtml(data.url)}" type="video/mp4">
          </video>`;
      } else {
        playerContainer.innerHTML = `
          <div class="modal-placeholder-preview">
            <h4 style="font-size: 1.15rem; color: #ffffff; font-weight: 700;">${escapeHtml(data.title || 'Project Preview')}</h4>
            <p style="font-size: 0.9rem; color: #94a3b8; max-width: 460px;">
              This project frame is ready for your footage. Open <code>index.html</code> and update <code>data-video-url</code> on <strong>${escapeHtml(data.id)}</strong> with your YouTube embed, Vimeo link, or <code>.mp4</code> path.
            </p>
          </div>`;
      }
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (playerContainer) playerContainer.innerHTML = '';
    if (lastFocusedElement) lastFocusedElement.focus();
  };

  triggerElements.forEach((elem) => {
    elem.addEventListener('click', (e) => {
      e.preventDefault();
      const card = elem.closest('.project-card') || elem;
      openModal({
        id: card.getAttribute('data-id') || 'project',
        title: card.getAttribute('data-title') || card.querySelector('.card-project-title')?.textContent?.trim(),
        category: card.getAttribute('data-category-label') || card.querySelector('.card-project-type')?.textContent?.trim(),
        notes: card.getAttribute('data-notes') || card.querySelector('.card-project-desc')?.textContent?.trim(),
        url: card.getAttribute('data-video-url') || ''
      });
    });
  });

  closeBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  modal.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
}

/**
 * 8. Copy Email to Clipboard
 */
function initEmailCopy() {
  const copyBtn = document.getElementById('copyEmailBtn');
  const emailTextElem = document.getElementById('emailText');
  if (!copyBtn || !emailTextElem) return;

  copyBtn.addEventListener('click', async () => {
    const emailToCopy = emailTextElem.textContent.trim();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(emailToCopy);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = emailToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      const originalHtml = copyBtn.innerHTML;
      copyBtn.textContent = '✓ COPIED!';
      copyBtn.style.color = '#38bdf8';
      setTimeout(() => {
        copyBtn.innerHTML = originalHtml;
        copyBtn.style.color = '';
      }, 2200);
    } catch (err) {
      console.warn('Clipboard copy error:', err);
    }
  });
}

/**
 * 9. Contact Form Submission
 */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const alertBox = document.getElementById('formAlert');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nameInput = document.getElementById('formName');
    const emailInput = document.getElementById('formEmail');
    const messageInput = document.getElementById('formMessage');

    if (!nameInput.value.trim() || !emailInput.value.trim() || !messageInput.value.trim()) {
      alert('Please fill out all required fields.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'Sending...';

    setTimeout(() => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
      form.reset();

      if (alertBox) {
        alertBox.className = 'form-alert success';
        alertBox.innerHTML = '<strong>Message received!</strong> Thanks for reaching out. Puneeth will review your project details and get back to you shortly.';
      }
    }, 450);
  });
}

/**
 * 10. Back To Top
 */
function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  if (!btn) return;
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**
 * 11. Scroll Reveals
 */
function initScrollReveals() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || !('IntersectionObserver' in window)) return;

  document.documentElement.classList.add('js-reveal-active');
  const revealItems = document.querySelectorAll('.reveal-item');

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-revealed');
        obs.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -30px 0px', threshold: 0.08 });

  revealItems.forEach((el) => observer.observe(el));
}

/**
 * 12. Section Timeline Playhead
 */
function initSelectedWorkPlayhead() {
  const section = document.getElementById('selected-work');
  const progressBar = document.getElementById('workTimelineProgressBar');
  const needle = document.getElementById('workPlayheadNeedle');
  const timecodeEl = document.getElementById('workPlayheadTimecode');
  if (!section || !progressBar || !needle) return;

  const updatePlayhead = () => {
    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const startOffset = windowHeight * 0.75;
    const totalDistance = rect.height + startOffset - windowHeight * 0.25;
    const currentDistance = startOffset - rect.top;
    const progressRatio = totalDistance > 0 ? Math.min(Math.max(currentDistance / totalDistance, 0), 1) : 0;
    const progressPercent = (progressRatio * 100).toFixed(2);

    progressBar.style.width = `${progressPercent}%`;
    needle.style.left = `${progressPercent}%`;

    if (timecodeEl) {
      const totalFrames = Math.floor(progressRatio * 300 * 24);
      const frames = String(totalFrames % 24).padStart(2, '0');
      const totalSeconds = Math.floor(totalFrames / 24);
      const seconds = String(totalSeconds % 60).padStart(2, '0');
      const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
      timecodeEl.textContent = `00:${minutes}:${seconds}:${frames}`;
    }
  };

  window.addEventListener('scroll', updatePlayhead, { passive: true });
  window.addEventListener('resize', updatePlayhead, { passive: true });
  updatePlayhead();
}

/**
 * 13. Card Video Hover Previews (Muted Only)
 */
function initCardVideoHover() {
  const cards = document.querySelectorAll('.project-card');
  const canHover = window.matchMedia('(hover: hover)').matches;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  cards.forEach((card) => {
    const video = card.querySelector('video.card-hover-video');
    if (!video) return;

    video.muted = true;
    video.setAttribute('muted', '');
    if (!canHover || prefersReduced) return;

    let playPromise = null;
    const startVideo = () => {
      if (!video.src) {
        const previewUrl = card.getAttribute('data-preview-video') ||
          (card.getAttribute('data-video-url')?.endsWith('.mp4') ? card.getAttribute('data-video-url') : null);
        if (previewUrl) video.src = previewUrl;
        else return;
      }
      video.muted = true;
      card.classList.add('video-preview-active');
      playPromise = video.play();
      if (playPromise !== undefined) playPromise.catch(() => {});
    };

    const stopVideo = () => {
      card.classList.remove('video-preview-active');
      if (playPromise !== undefined) {
        playPromise.then(() => {
          video.pause();
          try { video.currentTime = 0; } catch (e) {}
        }).catch(() => video.pause());
      } else {
        video.pause();
      }
    };

    card.addEventListener('mouseenter', startVideo);
    card.addEventListener('mouseleave', stopVideo);
  });
}

/**
 * 14. Hero Scroll Cue
 */
function initHeroScrollCue() {
  const cue = document.getElementById('heroScrollCue');
  const target = document.getElementById('selected-work');
  if (!cue || !target) return;

  cue.addEventListener('click', (e) => {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth' });
  });
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
