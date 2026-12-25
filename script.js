const quotes = [
      'La mejor victoria siempre es la que compartimos. ¡Vamos por otra, familia!',
      'Que nunca falten un buen equipo, una buena risa y un nuevo Booyah.',
      'Una squad unida puede con cualquier zona. Gracias por estar aquí.',
      'Lo que hace grande a Diamond Red no es ganar: es ganar juntos.',
      'Nueva temporada, nuevas historias. El equipo ya está listo.'
    ];
    const giftButton = document.querySelector('#gift-button');
    const quote = document.querySelector('#special-quote');
    const toast = document.querySelector('#toast');
    const menuButton = document.querySelector('#menu-toggle');
    const navLinks = document.querySelector('#nav-links');
    const lightbox = document.querySelector('#lightbox');
    const lightboxImage = document.querySelector('#lightbox-image');
    const lightboxCaption = document.querySelector('#lightbox-caption');
    const lightboxClose = document.querySelector('#lightbox-close');
    const backgroundMusic = document.querySelector('#bg-music');
    const musicToggle = document.querySelector('#music-toggle');
    let toastTimer;
    let lastFocusedElement;

    backgroundMusic.volume = 0.35;

    function updateMusicToggle() {
      const isPlaying = !backgroundMusic.paused;
      musicToggle.classList.toggle('is-playing', isPlaying);
      musicToggle.setAttribute('aria-pressed', String(isPlaying));
      musicToggle.setAttribute('aria-label', isPlaying ? 'Pausar música navideña' : 'Reanudar música navideña');
      musicToggle.querySelector('span').textContent = `Música ${isPlaying ? 'ON' : 'OFF'}`;
    }

    async function playBackgroundMusic() {
      try {
        await backgroundMusic.play();
      } catch {
        updateMusicToggle();
      }
    }

    backgroundMusic.addEventListener('play', updateMusicToggle);
    backgroundMusic.addEventListener('pause', updateMusicToggle);
    musicToggle.addEventListener('click', () => {
      if (backgroundMusic.paused) playBackgroundMusic();
      else backgroundMusic.pause();
    });

    function startMusicAfterGesture(event) {
      if (event.target.closest('#music-toggle')) return;
      playBackgroundMusic();
    }

    function stopMusicGestureFallback() {
      document.removeEventListener('pointerdown', startMusicAfterGesture);
      document.removeEventListener('keydown', startMusicAfterGesture);
    }

    document.addEventListener('pointerdown', startMusicAfterGesture);
    document.addEventListener('keydown', startMusicAfterGesture);
    backgroundMusic.addEventListener('playing', stopMusicGestureFallback);
    playBackgroundMusic();

    function openLightbox(source, alt, caption) {
      lastFocusedElement = document.activeElement;
      lightboxImage.src = source;
      lightboxImage.alt = alt;
      lightboxCaption.textContent = caption;
      lightbox.hidden = false;
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      lightboxClose.focus();
    }

    function closeLightbox() {
      if (lightbox.hidden) return;
      lightbox.hidden = true;
      lightbox.setAttribute('aria-hidden', 'true');
      lightboxImage.removeAttribute('src');
      document.body.classList.remove('lightbox-open');
      lastFocusedElement?.focus();
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-lightbox-src]');
      if (trigger) {
        openLightbox(
          trigger.dataset.lightboxSrc,
          trigger.dataset.lightboxAlt || '',
          trigger.dataset.lightboxCaption || ''
        );
      }

      if (event.target === lightbox) closeLightbox();
    });
    lightboxClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeLightbox();
    });

    // Keep the mobile menu operable by touch and keyboard.
    if (menuButton && navLinks) {
      function closeMenu() {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Abrir menú');
        navLinks.classList.remove('is-open');
      }

      menuButton.addEventListener('click', () => {
        const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
        menuButton.setAttribute('aria-expanded', String(!isOpen));
        menuButton.setAttribute('aria-label', isOpen ? 'Abrir menú' : 'Cerrar menú');
        navLinks.classList.toggle('is-open', !isOpen);
      });

      navLinks.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
      });
    }

    // Pick a different encouragement each time the gift is opened.
    giftButton.addEventListener('click', () => {
      const current = quotes.indexOf(quote.textContent);
      let next = Math.floor(Math.random() * quotes.length);
      if (quotes.length > 1 && next === current) next = (next + 1) % quotes.length;
      quote.textContent = quotes[next];
      giftButton.querySelector('span').textContent = 'Abrir otro regalo';
    });

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add('visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
    }

    // Introduce aquí el ID del clan para activar la copia al portapapeles.
    const clanId = '';
    document.querySelector('#copy-clan').addEventListener('click', async () => {
      if (!clanId.trim()) {
        showToast('Añade el ID del clan en script.js');
        return;
      }

      try {
        await navigator.clipboard.writeText(clanId.trim());
        showToast('¡ID copiado!');
      } catch {
        showToast('No se pudo copiar el ID');
      }
    });

    // Preview selected screenshots locally without uploading them.
    document.querySelector('#photo-upload').addEventListener('change', (event) => {
      const grid = document.querySelector('#gallery-grid');
      const uploadTile = grid.querySelector('.upload-tile');
      const files = Array.from(event.target.files || []).filter((file) => file.type.startsWith('image/'));
      files.forEach((file) => {
        const image = document.createElement('img');
        const imageButton = document.createElement('button');
        const item = document.createElement('figure');
        const caption = document.createElement('figcaption');
        const objectUrl = URL.createObjectURL(file);
        imageButton.type = 'button';
        imageButton.className = 'gallery-image-button';
        imageButton.dataset.lightboxSrc = objectUrl;
        imageButton.dataset.lightboxAlt = `Captura añadida: ${file.name}`;
        imageButton.dataset.lightboxCaption = file.name;
        imageButton.setAttribute('aria-label', `Ampliar captura ${file.name}`);
        image.className = 'gallery-image';
        image.src = objectUrl;
        image.alt = `Captura añadida: ${file.name}`;
        caption.className = 'gallery-caption';
        caption.innerHTML = '<span>Momento Diamond Red</span><span>NUEVO</span>';
        item.className = 'gallery-item';
        imageButton.append(image);
        item.append(imageButton, caption);
        grid.insertBefore(item, uploadTile);
      });
      if (files.length) showToast(`${files.length} ${files.length === 1 ? 'captura añadida' : 'capturas añadidas'} a la galería`);
      event.target.value = '';
    });

    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

    // Animate the achievement totals once when they enter the viewport.
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        const counter = entry.target;
        const target = Number(counter.dataset.count);
        const suffix = counter.dataset.suffix || '';
        const duration = 1100;
        let startedAt;

        function updateCounter(timestamp) {
          if (!startedAt) startedAt = timestamp;
          const progress = Math.min((timestamp - startedAt) / duration, 1);
          const easedProgress = 1 - (1 - progress) ** 3;
          counter.textContent = `${Math.round(target * easedProgress)}${suffix}`;
          if (progress < 1) requestAnimationFrame(updateCounter);
        }

        requestAnimationFrame(updateCounter);
        observer.unobserve(counter);
      });
    }, { threshold: 0.7 });
    document.querySelectorAll('.stat-value[data-count]').forEach((counter) => counterObserver.observe(counter));

    // Keep snowfall lightweight and ignore clicks across the page.
    const canvas = document.querySelector('#snow');
    const context = canvas.getContext('2d');
    const motionReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let flakes = [];
    let frameId;
    let width = 0;
    let height = 0;

    function resizeSnow() {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const amount = Math.min(75, Math.floor(width / 12));
      flakes = Array.from({ length: amount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.7 + .5,
        speed: Math.random() * .8 + .25,
        drift: Math.random() * .45 - .22,
        opacity: Math.random() * .5 + .18
      }));
    }

    function drawSnow() {
      context.clearRect(0, 0, width, height);
      flakes.forEach((flake) => {
        context.beginPath();
        context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
        context.fillStyle = `rgba(255,255,255,${flake.opacity})`;
        context.fill();
        flake.y += flake.speed;
        flake.x += flake.drift;
        if (flake.y > height + 3) { flake.y = -4; flake.x = Math.random() * width; }
        if (flake.x < -4) flake.x = width + 3;
        if (flake.x > width + 4) flake.x = -3;
      });
      frameId = requestAnimationFrame(drawSnow);
    }

    function updateMotion() {
      if (motionReduced.matches) {
        cancelAnimationFrame(frameId);
        context.clearRect(0, 0, width, height);
      } else {
        resizeSnow();
        cancelAnimationFrame(frameId);
        frameId = requestAnimationFrame(drawSnow);
      }
    }
    window.addEventListener('resize', resizeSnow, { passive: true });
    motionReduced.addEventListener('change', updateMotion);
    resizeSnow();
    updateMotion();

