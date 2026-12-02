/**
 * Cambio Look Parrucchieri — Modena (Francesca Augieri)
 * Interazioni UI Mobile-First, Gestione Slot Foto Reali & Stato Orari Modena
 */

(function () {
  'use strict';

  const SALON_CONFIG = {
    whatsappNumber: '393200745611',
    phoneLandline: '+39059242771',
    timeZone: 'Europe/Rome',
    // 0 = Domenica, 1 = Lunedì ... 6 = Sabato
    schedule: {
      0: null,                        // Domenica: Chiuso
      1: null,                        // Lunedì: Chiuso
      2: { open: 9, close: 19 },      // Martedì: 09:00 - 19:00
      3: { open: 9, close: 19 },      // Mercoledì: 09:00 - 19:00
      4: { open: 11, close: 21 },     // Giovedì: 11:00 - 21:00 (Serale)
      5: { open: 9, close: 19 },      // Venerdì: 09:00 - 19:00
      6: { open: 9, close: 19 }       // Sabato: 09:00 - 19:00
    }
  };

  /* ------------------------------------------------------------------------
     1. HEADER INTELLIGENTE ALLO SCROLL
     ------------------------------------------------------------------------ */
  function initSmartHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const updateHeader = () => {
      if (window.scrollY > 36) {
        header.classList.add('is-compact');
      } else {
        header.classList.remove('is-compact');
      }
    };

    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
  }

  /* ------------------------------------------------------------------------
     2. MENU DRAWER MOBILE
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('menu-toggle');
    const drawer = document.getElementById('mobile-drawer');
    if (!toggleBtn || !drawer) return;

    const toggleLabel = toggleBtn.querySelector('.menu-toggle-label');
    const navLinks = drawer.querySelectorAll('a[href^="#"]');

    const setOpen = (open) => {
      toggleBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
      drawer.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (toggleLabel) {
        toggleLabel.textContent = open ? 'Chiudi' : 'Menu';
      }
    };

    toggleBtn.addEventListener('click', () => {
      const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
      setOpen(!isOpen);
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', () => setOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. EFFETTO REVEAL MORBIDO ALL'ENTRATA NEL VIEWPORT
     ------------------------------------------------------------------------ */
  function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      elements.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px'
      }
    );

    elements.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     4. GESTIONE SLOT IMMAGINI REALI (Zero icone rotte se file non ancora caricato)
     ------------------------------------------------------------------------ */
  function initRealMediaSlots() {
    const slots = document.querySelectorAll('.media-slot');
    const isFileProtocol = window.location.protocol === 'file:';

    slots.forEach((slot) => {
      const img = slot.querySelector('img');
      if (!img) return;

      // Compatibilità apertura diretta file:// locale mantenendo /images/... nel codice sorgente
      const rawSrc = img.getAttribute('src') || '';
      if (isFileProtocol && rawSrc.startsWith('/images/')) {
        img.src = rawSrc.slice(1);
      }

      const markLoaded = () => {
        if (img.naturalWidth > 0) {
          slot.classList.remove('is-placeholder');
          slot.classList.add('is-loaded');
        } else {
          markPlaceholder();
        }
      };

      const markPlaceholder = () => {
        slot.classList.remove('is-loaded');
        slot.classList.add('is-placeholder');
      };

      if (img.complete) {
        if (img.naturalWidth > 0) {
          markLoaded();
        } else {
          markPlaceholder();
        }
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markPlaceholder, { once: true });
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. MENU SERVIZI INTERATTIVO A TAB (Accessibile con touch & tastiera)
     ------------------------------------------------------------------------ */
  function initServiceTabs() {
    const tabButtons = Array.from(document.querySelectorAll('.tab-btn[role="tab"]'));
    const tabPanels = Array.from(document.querySelectorAll('.tab-panel[role="tabpanel"]'));
    if (!tabButtons.length || !tabPanels.length) return;

    const activateTab = (targetBtn, shouldFocus = false) => {
      const targetId = targetBtn.getAttribute('data-tab-target');

      tabButtons.forEach((btn) => {
        const active = btn === targetBtn;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });

      tabPanels.forEach((panel) => {
        const match = panel.id === targetId;
        panel.classList.toggle('is-active', match);
        panel.hidden = !match;
      });

      if (shouldFocus) {
        targetBtn.focus();
      }
    };

    tabButtons.forEach((btn, idx) => {
      btn.setAttribute('tabindex', idx === 0 ? '0' : '-1');

      btn.addEventListener('click', () => activateTab(btn, false));

      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabButtons.length) % tabButtons.length;
        activateTab(tabButtons[nextIdx], true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. CONFIGURATORE RAPIDO CONSULENZA WHATSAPP
     ------------------------------------------------------------------------ */
  function initWhatsAppComposer() {
    const chips = document.querySelectorAll('.chip-btn[data-topic]');
    const waBtn = document.getElementById('dynamic-wa-btn');
    if (!chips.length || !waBtn) return;

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-selected'));
        chip.classList.add('is-selected');

        const topic = chip.getAttribute('data-topic') || 'una consulenza in salone';
        const message = `Buongiorno Francesca, vorrei prenotare ${topic} presso Cambio Look a Modena.`;
        waBtn.href = `https://wa.me/${SALON_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. STATO APERTURA IN TEMPO REALE (Fuso orario di Modena - Europe/Rome)
     ------------------------------------------------------------------------ */
  function initLiveSalonHours() {
    const headerStatus = document.getElementById('header-live-status');
    const hoursBadge = document.getElementById('hours-live-indicator');
    const hourRows = document.querySelectorAll('.hours-row[data-day]');

    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: SALON_CONFIG.timeZone,
        weekday: 'short',
        hour: 'numeric',
        minute: 'numeric',
        hour12: false
      });

      const parts = formatter.formatToParts(now);
      const map = {};
      parts.forEach((p) => {
        map[p.type] = p.value;
      });

      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
      const currentDay = dayMap[map.weekday];
      const currentDecimal = parseInt(map.hour, 10) + parseInt(map.minute, 10) / 60;

      // Evidenzia la riga del giorno corrente nella tabella orari
      hourRows.forEach((row) => {
        const days = (row.getAttribute('data-day') || '')
          .split(',')
          .map((n) => parseInt(n.trim(), 10));
        if (days.includes(currentDay)) {
          row.classList.add('is-today');
        }
      });

      const todayHours = SALON_CONFIG.schedule[currentDay];
      const isOpen =
        Boolean(todayHours) &&
        currentDecimal >= todayHours.open &&
        currentDecimal < todayHours.close;

      let statusText = 'Su appuntamento • Modena';
      if (isOpen) {
        const closeFormatted = `${String(todayHours.close).padStart(2, '0')}:00`;
        statusText =
          currentDay === 4
            ? `Aperto ora • Giovedì serale fino alle ${closeFormatted}`
            : `Aperto ora • Fino alle ${closeFormatted}`;
      } else if (todayHours && currentDecimal < todayHours.open) {
        statusText = `Oggi apre alle ${String(todayHours.open).padStart(2, '0')}:00`;
      } else if (currentDay === 3 && currentDecimal >= 19) {
        statusText = 'Domani giovedì serale 11:00–21:00';
      } else {
        statusText = 'Chiuso ora • Prenota su WhatsApp';
      }

      if (headerStatus) {
        headerStatus.classList.toggle('is-open', isOpen);
        const label = headerStatus.querySelector('.status-label');
        if (label) label.textContent = statusText;
      }

      if (hoursBadge) {
        hoursBadge.classList.toggle('is-open', isOpen);
        hoursBadge.textContent = isOpen ? 'Aperto in questo momento' : statusText;
      }
    } catch (_) {
      // Fallback silenzioso se Intl non disponibile
    }
  }

  /* ------------------------------------------------------------------------
     8. PANNELLO DINAMICO PRIMA & DOPO (Touch Drag & Mouse 60fps)
     ------------------------------------------------------------------------ */
  function initBeforeAfterSlider() {
    const slider = document.getElementById('ba-slider');
    const rangeInput = document.getElementById('ba-range');
    if (!slider) return;

    const pillBefore = slider.querySelector('.ba-pill-before');
    const pillAfter = slider.querySelector('.ba-pill-after');
    let isPointerDown = false;
    let userInteracted = false;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDirectionLocked = null; // 'h' | 'v' | null

    const setPosition = (percent) => {
      const clamped = Math.max(2, Math.min(98, percent));
      slider.style.setProperty('--pos', `${clamped.toFixed(2)}%`);
      if (rangeInput) {
        rangeInput.value = String(Math.round(clamped));
      }
      if (pillBefore) {
        pillBefore.style.opacity = clamped < 16 ? '0' : '1';
      }
      if (pillAfter) {
        pillAfter.style.opacity = clamped > 84 ? '0' : '1';
      }
    };

    const updateFromClientX = (clientX) => {
      const rect = slider.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPosition(pct);
    };

    // Mouse / Desktop drag
    slider.addEventListener('mousedown', (e) => {
      userInteracted = true;
      isPointerDown = true;
      slider.classList.add('is-dragging');
      updateFromClientX(e.clientX);
    });

    window.addEventListener('mousemove', (e) => {
      if (!isPointerDown) return;
      updateFromClientX(e.clientX);
    });

    window.addEventListener('mouseup', () => {
      if (!isPointerDown) return;
      isPointerDown = false;
      slider.classList.remove('is-dragging');
    });

    // Touch fluido su Smartphone (con riconoscimento direzione orizzontale vs scroll verticale)
    slider.addEventListener(
      'touchstart',
      (e) => {
        if (!e.touches.length) return;
        userInteracted = true;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchDirectionLocked = null;
        slider.classList.add('is-dragging');
        updateFromClientX(touchStartX);
      },
      { passive: true }
    );

    slider.addEventListener(
      'touchmove',
      (e) => {
        if (!e.touches.length) return;
        const x = e.touches[0].clientX;
        const y = e.touches[0].clientY;

        if (!touchDirectionLocked) {
          const dx = Math.abs(x - touchStartX);
          const dy = Math.abs(y - touchStartY);
          if (dx > 5 || dy > 5) {
            touchDirectionLocked = dx >= dy ? 'h' : 'v';
          }
        }

        if (touchDirectionLocked === 'h') {
          if (e.cancelable) e.preventDefault();
          updateFromClientX(x);
        }
      },
      { passive: false }
    );

    const endTouch = () => {
      touchDirectionLocked = null;
      slider.classList.remove('is-dragging');
    };

    slider.addEventListener('touchend', endTouch, { passive: true });
    slider.addEventListener('touchcancel', endTouch, { passive: true });

    // Supporto tastiera tramite input range
    if (rangeInput) {
      rangeInput.addEventListener('input', () => {
        userInteracted = true;
        setPosition( parseFloat(rangeInput.value) );
      });
    }

    // Micro-invito visivo automatico quando entra nello schermo la prima volta
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && 'IntersectionObserver' in window) {
      const hintObs = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            obs.unobserve(slider);
            if (userInteracted) return;

            const duration = 1150;
            const start = performance.now();
            const animateHint = (now) => {
              if (userInteracted) return;
              const t = Math.min(1, (now - start) / duration);
              // Oscillazione morbida 50% -> 34% -> 64% -> 50%
              const offset = Math.sin(t * Math.PI * 2) * 15 * (1 - t * 0.35);
              setPosition(50 - offset);
              if (t < 1) {
                requestAnimationFrame(animateHint);
              } else {
                setPosition(50);
              }
            };
            setTimeout(() => {
              if (!userInteracted) requestAnimationFrame(animateHint);
            }, 320);
          });
        },
        { threshold: 0.55 }
      );
      hintObs.observe(slider);
    }
  }

  /* ------------------------------------------------------------------------
     9. ANNO CORRENTE FOOTER
     ------------------------------------------------------------------------ */
  function initYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSmartHeader();
    initMobileMenu();
    initRealMediaSlots();
    initScrollReveal();
    initServiceTabs();
    initBeforeAfterSlider();
    initWhatsAppComposer();
    initLiveSalonHours();
    initYear();
  });
})();
