document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const envelopeStage = document.getElementById('envelope-stage');
  const waxSealTrigger = document.getElementById('wax-seal-trigger');
  const floatingControls = document.getElementById('floating-controls');
  
  const bgMusic = document.getElementById('bg-music');
  const musicToggleBtn = document.getElementById('music-toggle');

  const inlinePlayBtn = document.getElementById('inline-play-btn');
  const inlineIconPlay = document.getElementById('inline-icon-play');
  const inlineIconPause = document.getElementById('inline-icon-pause');
  const inlinePrevBtn = document.getElementById('inline-prev-btn');
  const inlineNextBtn = document.getElementById('inline-next-btn');
  const inlineShuffleBtn = document.getElementById('inline-shuffle-btn');
  const inlineRepeatBtn = document.getElementById('inline-repeat-btn');
  const seekSlider = document.getElementById('music-seek-slider');
  const progressFill = document.getElementById('music-progress-fill');
  const currentTimeEl = document.getElementById('music-current-time');
  const durationEl = document.getElementById('music-duration');

  const WEDDING_TIMESTAMP = new Date('2027-10-16T17:00:00-06:00').getTime();


  let isEnvelopeOpened = false;
  let isSeeking = false;
  let selectedRecipient = 'bride';

  if (progressFill) {
    progressFill.style.width = '0%';
  }

  function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function syncMusicControlsUI(isPlaying) {
    if (musicToggleBtn) {
      musicToggleBtn.classList.toggle('playing', isPlaying);
    }

    if (inlineIconPlay && inlineIconPause) {
      inlineIconPlay.classList.toggle('hidden', isPlaying);
      inlineIconPause.classList.toggle('hidden', !isPlaying);
    }
  }

  function playBackgroundMusic() {
    if (!bgMusic) return;
    bgMusic.volume = 0.75;
    const playPromise = bgMusic.play();
    
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          syncMusicControlsUI(true);
        })
        .catch(() => {
          syncMusicControlsUI(false);
        });
    }
  }

  function toggleMusic() {
    if (!bgMusic) return;
    if (bgMusic.paused) {
      bgMusic.volume = 0.75;
      bgMusic.play()
        .then(() => syncMusicControlsUI(true))
        .catch(() => syncMusicControlsUI(false));
    } else {
      bgMusic.pause();
      syncMusicControlsUI(false);
    }
  }

  if (bgMusic) {
    bgMusic.addEventListener('play', () => syncMusicControlsUI(true));
    bgMusic.addEventListener('pause', () => syncMusicControlsUI(false));
    bgMusic.addEventListener('ended', () => syncMusicControlsUI(false));

    bgMusic.addEventListener('loadedmetadata', () => {
      if (durationEl && bgMusic.duration) {
        durationEl.textContent = formatAudioTime(bgMusic.duration);
      }
    });

    bgMusic.addEventListener('timeupdate', () => {
      if (isSeeking || !bgMusic.duration) return;
      const percent = (bgMusic.currentTime / bgMusic.duration) * 100;
      if (seekSlider) seekSlider.value = String(percent);
      if (progressFill) progressFill.style.width = `${percent}%`;
      if (currentTimeEl) currentTimeEl.textContent = formatAudioTime(bgMusic.currentTime);
      if (durationEl) durationEl.textContent = formatAudioTime(bgMusic.duration);
    });
  }

  if (seekSlider && bgMusic) {
    seekSlider.addEventListener('input', () => {
      isSeeking = true;
      const percent = parseFloat(seekSlider.value);
      if (progressFill) progressFill.style.width = `${percent}%`;
      if (bgMusic.duration && currentTimeEl) {
        currentTimeEl.textContent = formatAudioTime((percent / 100) * bgMusic.duration);
      }
    });

    seekSlider.addEventListener('change', () => {
      const percent = parseFloat(seekSlider.value);
      if (bgMusic.duration) {
        bgMusic.currentTime = (percent / 100) * bgMusic.duration;
      }
      isSeeking = false;
    });
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  if (inlinePlayBtn) {
    inlinePlayBtn.addEventListener('click', toggleMusic);
  }

  if (inlinePrevBtn && bgMusic) {
    inlinePrevBtn.addEventListener('click', () => {
      bgMusic.currentTime = 0;
      if (bgMusic.paused) {
        playBackgroundMusic();
      }
    });
  }

  if (inlineNextBtn && bgMusic) {
    inlineNextBtn.addEventListener('click', () => {
      if (bgMusic.duration) {
        bgMusic.currentTime = Math.min(bgMusic.duration - 1, bgMusic.currentTime + 10);
      }
      if (bgMusic.paused) {
        playBackgroundMusic();
      }
    });
  }

  if (inlineRepeatBtn && bgMusic) {
    inlineRepeatBtn.addEventListener('click', () => {
      bgMusic.loop = !bgMusic.loop;
      inlineRepeatBtn.classList.toggle('active', bgMusic.loop);
    });
  }

  if (inlineShuffleBtn && bgMusic) {
    inlineShuffleBtn.addEventListener('click', () => {
      inlineShuffleBtn.classList.toggle('active');
    });
  }

  function openLuxuryEnvelope() {
    if (isEnvelopeOpened) return;
    isEnvelopeOpened = true;

    syncMusicControlsUI(false);

    envelopeStage.classList.add('is-opening');
    body.classList.add('envelope-opened');

    setTimeout(() => {
      body.classList.remove('locked-scroll');
      floatingControls.classList.add('visible');
      floatingControls.setAttribute('aria-hidden', 'false');
    }, 950);

    setTimeout(() => {
      envelopeStage.classList.add('is-hidden');
      envelopeStage.setAttribute('aria-hidden', 'true');
    }, 1900);
  }

  if (waxSealTrigger) {
    waxSealTrigger.addEventListener('click', openLuxuryEnvelope);
    waxSealTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLuxuryEnvelope();
      }
    });
  }

  const elDays = document.getElementById('cd-days');
  const elHours = document.getElementById('cd-hours');
  const elMinutes = document.getElementById('cd-minutes');
  const elSeconds = document.getElementById('cd-seconds');

  function formatTwoDigits(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = WEDDING_TIMESTAMP - now;

    if (diff <= 0) {
      if (elDays) elDays.textContent = '00';
      if (elHours) elHours.textContent = '00';
      if (elMinutes) elMinutes.textContent = '00';
      if (elSeconds) elSeconds.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    if (elDays) elDays.textContent = String(days).padStart(2, '0');
    if (elHours) elHours.textContent = formatTwoDigits(hours);
    if (elMinutes) elMinutes.textContent = formatTwoDigits(minutes);
    if (elSeconds) elSeconds.textContent = formatTwoDigits(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  const revealElements = document.querySelectorAll('.scroll-reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,
        threshold: 0.14,
        rootMargin: '0px 0px -40px 0px'
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  const track = document.getElementById('carousel-track');
  const slides = Array.from(document.querySelectorAll('.carousel-slide'));
  const prevBtn = document.getElementById('carousel-prev');
  const nextBtn = document.getElementById('carousel-next');
  const dots = Array.from(document.querySelectorAll('.carousel-dot'));
  const counterCurrent = document.getElementById('carousel-current-index');
  const viewport = document.getElementById('carousel-viewport');

  let currentSlide = 0;
  const totalSlides = slides.length;
  let touchStartX = 0;
  let touchEndX = 0;

  function goToSlide(index) {
    if (!track || totalSlides === 0) return;
    currentSlide = (index + totalSlides) % totalSlides;
    track.style.transform = `translate3d(-${currentSlide * 100}%, 0, 0)`;

    slides.forEach((slide, idx) => {
      slide.classList.toggle('active-slide', idx === currentSlide);
    });

    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentSlide);
    });

    if (counterCurrent) {
      counterCurrent.textContent = String(currentSlide + 1).padStart(2, '0');
    }
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));
  }

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const targetIndex = parseInt(dot.getAttribute('data-slide'), 10);
      if (!Number.isNaN(targetIndex)) {
        goToSlide(targetIndex);
      }
    });
  });

  if (viewport) {
    viewport.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    viewport.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const swipeThreshold = 42;
      if (touchStartX - touchEndX > swipeThreshold) {
        goToSlide(currentSlide + 1);
      } else if (touchEndX - touchStartX > swipeThreshold) {
        goToSlide(currentSlide - 1);
      }
    }, { passive: true });
  }

  const lightboxModal = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const zoomableImages = document.querySelectorAll('.zoomable-img');

  zoomableImages.forEach((img) => {
    img.addEventListener('click', () => {
      if (!lightboxModal || !lightboxImg) return;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxModal.classList.remove('hidden');
    });
  });

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.classList.add('hidden');
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxModal) {
    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  });

  const rsvpForm = document.getElementById('rsvp-form');
  const guestNameInput = document.getElementById('guest-name');
  const attendanceHiddenInput = document.getElementById('attendance-choice');
  const guestCountGroup = document.getElementById('guest-count-group');
  const guestCountSelect = document.getElementById('guest-count');
  const choiceButtons = document.querySelectorAll('.choice-btn');
  const recipientButtons = document.querySelectorAll('[data-recipient]');
  const guestMessageInput = document.getElementById('guest-message');
  const feedbackEl = document.getElementById('rsvp-feedback');

  choiceButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      choiceButtons.forEach((b) => b.classList.remove('selected'));
      btn.classList.add('selected');
      const value = btn.getAttribute('data-value') || '';
      if (attendanceHiddenInput) {
        attendanceHiddenInput.value = value;
      }
      if (guestCountGroup) {
        const isDeclining = value.toLowerCase().includes('no podré');
        guestCountGroup.classList.toggle('hidden', isDeclining);
      }
    });
  });

  recipientButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRecipient = btn.getAttribute('data-recipient') || 'bride';
    });
  });

  if (rsvpForm) {
    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (e.submitter && e.submitter.hasAttribute('data-recipient')) {
        selectedRecipient = e.submitter.getAttribute('data-recipient');
      }

      const guestName = guestNameInput ? guestNameInput.value.trim() : '';
      const attendance = attendanceHiddenInput ? attendanceHiddenInput.value.trim() : '';
      const guestCount = guestCountSelect ? guestCountSelect.value : '1 persona';
      const extraMessage = guestMessageInput ? guestMessageInput.value.trim() : '';

      if (!guestName) {
        if (guestNameInput) guestNameInput.focus();
        return;
      }

      const isDeclining = attendance.toLowerCase().includes('no podré');
      const isGroom = selectedRecipient === 'groom';
      const saludo = isGroom ? "¡Hola, Leo!" : "¡Hola, Inés!";

      const messageLines = [
        saludo + ' ✨',
        'Gracias por invitarme a su boda del 16 de octubre de 2027.',
        '',
        `• *Invitado / Familia:* ${guestName}`,
        `• *Respuesta:* ${attendance}`
      ];

      if (!isDeclining) {
        messageLines.push(`• *Personas confirmadas:* ${guestCount}`);
      }

      if (extraMessage) {
        messageLines.push(`• *Mensaje:* ${extraMessage}`);
      }

      messageLines.push('', '¡Muchas felicidades por su boda! 🥂');

      if (feedbackEl) {
        feedbackEl.textContent = "Tu mensaje de muestra está preparado.";
        feedbackEl.classList.remove("hidden");
      }
      window.mostrarMensajeDemo(messageLines.join("\n"));
    });
  }
});
