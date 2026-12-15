(function () {
  const FALLBACK_STATE = {
    theme: {
      preset: 'editorial-papel',
      bgColor: '#F3EEE6',
      surfaceColor: '#EAE2D6',
      textColor: '#171514',
      mutedColor: '#6B625B',
      accentColor: '#632B47',
      borderAlpha: 0.18,
      grainOpacity: 0.045
    },
    typography: {
      displayFont: 'Cormorant Garamond',
      bodyFont: 'Plus Jakarta Sans',
      monoFont: 'Space Mono',
      heroScale: 1,
      letterSpacing: -0.03,
      italicDisplay: true
    },
    layout: {
      heroStyle: 'asymmetric-editorial',
      galleryStyle: 'editorial-masonry',
      imageRadius: 0,
      imageAspect: 'editorial',
      imageFilter: 'natural',
      showSectionNumbers: true,
      showEditorialStamp: true,
      sectionGap: 108,
      maxWidth: 1360
    },
    media: {
      heroPhoto: 'assets/photos/09-editorial-overol.jpg',
      portraitPhoto: 'assets/photos/06-retrato-frente.jpg',
      galleryFilter: 'all',
      photos: [
        { id: 'photo-09', src: 'assets/photos/09-editorial-overol.jpg', title: 'Editorial Analógico I', category: 'editorial', caption: 'Retrato editorial · Luz natural y película 35mm', visible: true },
        { id: 'photo-06', src: 'assets/photos/06-retrato-frente.jpg', title: 'Headshot Estudio', category: 'retrato', caption: 'Primer plano · Mirada directa', visible: true },
        { id: 'photo-02', src: 'assets/photos/02-escena-mascara.jpg', title: 'Escena · Máscara', category: 'escena', caption: 'Montaje teatral · Iluminación escénica y máscara', visible: true },
        { id: 'photo-08', src: 'assets/photos/08-editorial-lunares-1.jpg', title: 'Editorial Lunares I', category: 'editorial', caption: 'Serie íntima · Textura analógica', visible: true },
        { id: 'photo-03', src: 'assets/photos/03-retrato-sonrisa.jpg', title: 'Expresión · Sonrisa', category: 'retrato', caption: 'Retrato espontáneo · Registro expresivo', visible: true },
        { id: 'photo-04', src: 'assets/photos/04-escena-muneca.jpg', title: 'Escena · Puesta Dramática I', category: 'escena', caption: 'Actuación teatral · Composición de personaje', visible: true },
        { id: 'photo-11', src: 'assets/photos/11-casting-lunares.jpg', title: 'Casting · Plano Medio', category: 'retrato', caption: 'Plano medio frontal · Vestuario neutro', visible: true },
        { id: 'photo-01', src: 'assets/photos/01-escena-gorro.jpg', title: 'Escena · Dúo', category: 'escena', caption: 'Escena teatral · Maquillaje expresivo', visible: true },
        { id: 'photo-07', src: 'assets/photos/07-retrato-perfil.jpg', title: 'Perfil Estudio', category: 'retrato', caption: 'Perfil lateral · Luz suave', visible: true },
        { id: 'photo-05', src: 'assets/photos/05-escena-ataud.jpg', title: 'Escena · Puesta Dramática II', category: 'escena', caption: 'Montaje escénico · Dramaturgia contemporánea', visible: true },
        { id: 'photo-10', src: 'assets/photos/10-editorial-lunares-2.jpg', title: 'Editorial Lunares II', category: 'editorial', caption: 'Serie íntima · Plano cerrado', visible: true }
      ]
    },
    content: {
      name: 'Constanza',
      surname: 'Tripodi',
      role: 'Actriz & Docente',
      location: 'Buenos Aires, CABA',
      editorialTag: 'DOSSIER ACTORAL — ARCHIVO 2026',
      statement:
        'Cuerpo, voz y presencia escénica. Licenciada en Actuación por la Universidad Nacional de las Artes (UNA), con trayectoria en teatro independiente, producción, escritura audiovisual y pedagogía teatral.',
      reelUrl: 'https://youtu.be/pTC0F2VN7Vk?si=LGRUaJx3guD1yLwv',
      reelTitle: 'Reel Actoral — Selección Escénica & Audiovisual',
      measurements: {
        altura: '1.59 m',
        busto: '110 cm',
        cintura: '70 cm',
        cadera: '100 cm'
      },
      contact: {
        phone: '+54 9 11 3444-0902',
        email: 'tripodiconi@gmail.com',
        instagram: 'https://www.instagram.com/conitripodi?lqvp=ZndzaDc4Z24ydXEz',
        instagramHandle: '@conitripodi',
        location: 'CABA, Argentina'
      },
      sectionsVisible: {
        reel: true,
        measurements: true,
        gallery: true,
        bio: true,
        contact: true
      }
    }
  };

  let activeState = FALLBACK_STATE;
  let activeCategoryFilter = 'all';
  let currentLightboxIndex = 0;
  let visibleLightboxPhotos = [];
  let currentYoutubeId = '';

  function hexToRgb(hex) {
    if (!hex || typeof hex !== 'string') return { r: 23, g: 21, b: 20 };
    const clean = hex.replace('#', '').trim();
    const full =
      clean.length === 3
        ? clean
            .split('')
            .map((c) => c + c)
            .join('')
        : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return { r: 23, g: 21, b: 20 };
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }

  function extractYoutubeId(url) {
    if (!url || typeof url !== 'string') return '';
    try {
      const parsed = new URL(url.trim());
      if (parsed.hostname.includes('youtu.be')) {
        return parsed.pathname.replace('/', '').split('/')[0];
      }
      if (parsed.searchParams.get('v')) {
        return parsed.searchParams.get('v');
      }
      const parts = parsed.pathname.split('/').filter(Boolean);
      const embedIdx = parts.indexOf('embed');
      if (embedIdx !== -1 && parts[embedIdx + 1]) return parts[embedIdx + 1];
      const shortsIdx = parts.indexOf('shorts');
      if (shortsIdx !== -1 && parts[shortsIdx + 1]) return parts[shortsIdx + 1];
    } catch (_) {
      const match = url.match(/(?:youtu\.be\/|v=|embed\/)([A-Za-z0-9_-]{6,})/);
      if (match) return match[1];
    }
    return '';
  }

  function formatPhoneHref(phone) {
    const digits = (phone || '').replace(/[^0-9]/g, '');
    return digits ? `https://wa.me/${digits}` : '#contacto';
  }

  function formatTelHref(phone) {
    const clean = (phone || '').replace(/[^0-9+]/g, '');
    return clean ? `tel:${clean}` : '#contacto';
  }

  function setText(id, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.textContent = value;
    }
  }

  function setAttr(id, attr, value) {
    const el = document.getElementById(id);
    if (el && value !== undefined && value !== null) {
      el.setAttribute(attr, value);
    }
  }

  function applyState(state) {
    if (!state) return;
    activeState = state;

    const { theme = {}, typography = {}, layout = {}, media = {}, content = {} } = state;
    const root = document.documentElement;
    const body = document.body;

    // 1. Theme CSS variables
    const rgb = hexToRgb(theme.textColor || '#171514');
    const alpha = Number(theme.borderAlpha ?? 0.18);
    root.style.setProperty('--bg', theme.bgColor || '#F3EEE6');
    root.style.setProperty('--surface', theme.surfaceColor || '#EAE2D6');
    root.style.setProperty('--ink', theme.textColor || '#171514');
    root.style.setProperty('--muted', theme.mutedColor || '#6B625B');
    root.style.setProperty('--accent', theme.accentColor || '#632B47');
    root.style.setProperty('--border-alpha', String(alpha));
    root.style.setProperty('--border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`);
    root.style.setProperty('--grain-opacity', String(theme.grainOpacity ?? 0.045));

    // 2. Typography CSS variables
    const displayFont = typography.displayFont || 'Cormorant Garamond';
    const bodyFont = typography.bodyFont || 'Plus Jakarta Sans';
    const monoFont = typography.monoFont || 'Space Mono';
    root.style.setProperty('--font-display', `'${displayFont}', Georgia, serif`);
    root.style.setProperty('--font-body', `'${bodyFont}', system-ui, sans-serif`);
    root.style.setProperty('--font-mono', `'${monoFont}', monospace`);
    root.style.setProperty('--hero-scale', String(typography.heroScale ?? 1));
    root.style.setProperty('--display-tracking', `${typography.letterSpacing ?? -0.03}em`);
    body.classList.toggle('italic-display', Boolean(typography.italicDisplay));

    // 3. Layout parameters
    root.style.setProperty('--image-radius', `${Number(layout.imageRadius ?? 0)}px`);
    root.style.setProperty('--section-gap', `${Number(layout.sectionGap ?? 108)}px`);
    root.style.setProperty('--max-width', `${Number(layout.maxWidth ?? 1360)}px`);

    body.setAttribute('data-hero-style', layout.heroStyle || 'asymmetric-editorial');
    body.setAttribute('data-image-aspect', layout.imageAspect || 'editorial');
    body.setAttribute('data-image-filter', layout.imageFilter || 'natural');
    body.classList.toggle('hide-section-numbers', layout.showSectionNumbers === false);
    body.classList.toggle('hide-editorial-stamp', layout.showEditorialStamp === false);

    // 4. Texts & Content
    const fullName = `${content.name || 'Constanza'} ${content.surname || 'Tripodi'}`.trim();
    document.title = `${fullName} — ${content.role || 'Actriz & Docente'}`;

    setText('out-monogram', fullName.toUpperCase());
    setText('out-editorial-tag', content.editorialTag || 'DOSSIER ACTORAL — ARCHIVO 2026');
    setText('out-role-badge', content.role || 'Actriz & Docente');
    setText('out-location-top', content.location || 'Buenos Aires, CABA');
    setText('out-name', content.name || 'Constanza');
    setText('out-surname', content.surname || 'Tripodi');
    setText('out-statement', content.statement || '');

    setText('out-spec-role', content.role || 'Actriz & Docente');
    setText('out-spec-loc', content.contact?.location || content.location || 'CABA, Argentina');
    setText('out-reel-title', content.reelTitle || 'Reel Actoral');

    // Measurements
    const m = content.measurements || {};
    setText('out-m-altura', m.altura || '1.59 m');
    setText('out-m-busto', m.busto || '110 cm');
    setText('out-m-cintura', m.cintura || '70 cm');
    setText('out-m-cadera', m.cadera || '100 cm');

    // Contact
    const c = content.contact || {};
    const phone = c.phone || '+54 9 11 3444-0902';
    const email = c.email || 'tripodiconi@gmail.com';
    const igUrl = c.instagram || 'https://www.instagram.com/conitripodi?lqvp=ZndzaDc4Z24ydXEz';
    const igHandle = c.instagramHandle || '@conitripodi';

    setText('out-contact-phone', phone);
    setText('out-contact-email', email);
    setText('out-contact-ig', igHandle);
    setText('out-contact-loc', c.location || 'CABA, Argentina');

    setAttr('out-link-whatsapp', 'href', formatPhoneHref(phone));
    setAttr('out-link-phone', 'href', formatTelHref(phone));
    setAttr('out-link-email', 'href', `mailto:${email}`);
    setAttr('out-link-ig', 'href', igUrl);
    setAttr('out-hero-whatsapp', 'href', formatPhoneHref(phone));

    // Hero & Portrait Photos
    const heroImg = document.getElementById('out-hero-photo');
    if (heroImg && media.heroPhoto) {
      if (heroImg.getAttribute('src') !== media.heroPhoto) {
        heroImg.setAttribute('src', media.heroPhoto);
      }
    }
    const portraitImg = document.getElementById('out-portrait-photo');
    if (portraitImg && media.portraitPhoto) {
      if (portraitImg.getAttribute('src') !== media.portraitPhoto) {
        portraitImg.setAttribute('src', media.portraitPhoto);
      }
    }

    // YouTube Reel Embed (only update src if ID changed to avoid interrupting playback)
    const ytId = extractYoutubeId(content.reelUrl);
    const ytIframe = document.getElementById('out-reel-iframe');
    const ytDirectLink = document.getElementById('out-reel-external');
    if (ytDirectLink && content.reelUrl) {
      ytDirectLink.setAttribute('href', content.reelUrl);
    }
    if (ytIframe && ytId && ytId !== currentYoutubeId) {
      currentYoutubeId = ytId;
      ytIframe.setAttribute('src', `https://www.youtube-nocookie.com/embed/${ytId}?rel=0`);
    }

    // Section Visibility
    const vis = content.sectionsVisible || {};
    toggleSection('reel', vis.reel !== false);
    toggleSection('medidas', vis.measurements !== false);
    toggleSection('galeria', vis.gallery !== false);
    toggleSection('trayectoria', vis.bio !== false);
    toggleSection('contacto', vis.contact !== false);

    // Gallery Filter & Render
    if (media.galleryFilter) {
      activeCategoryFilter = media.galleryFilter;
    }
    syncFilterPills();
    renderGallery(media.photos || [], layout.galleryStyle || 'editorial-masonry');
  }

  function toggleSection(id, visible) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('is-hidden', !visible);
  }

  function syncFilterPills() {
    document.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.filter === activeCategoryFilter);
    });
  }

  function renderGallery(photos, galleryStyle) {
    const grid = document.getElementById('out-gallery-grid');
    if (!grid) return;

    grid.setAttribute('data-gallery-style', galleryStyle);

    const filtered = (photos || []).filter((photo) => {
      if (photo.visible === false) return false;
      if (activeCategoryFilter === 'all') return true;
      return photo.category === activeCategoryFilter;
    });

    visibleLightboxPhotos = filtered;
    setText('out-gallery-count', `${String(filtered.length).padStart(2, '0')} ARCHIVOS`);

    grid.innerHTML = '';
    filtered.forEach((photo, idx) => {
      const fig = document.createElement('figure');
      fig.className = 'gallery-item';
      fig.innerHTML = `
        <div class="gallery-thumb">
          <img class="photo-target" src="${photo.src}" alt="${escapeHtml(photo.title)}" loading="lazy" />
        </div>
        <figcaption>
          <div class="gallery-item-meta">
            <span class="gallery-item-title">${escapeHtml(photo.title)}</span>
            <span class="gallery-item-cat">${escapeHtml(photo.category)}</span>
          </div>
          <p class="gallery-item-caption">${escapeHtml(photo.caption || '')}</p>
        </figcaption>
      `;
      fig.addEventListener('click', () => openLightbox(idx));
      grid.appendChild(fig);
    });
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Lightbox Controls
  function openLightbox(index) {
    if (!visibleLightboxPhotos.length) return;
    currentLightboxIndex = Math.max(0, Math.min(index, visibleLightboxPhotos.length - 1));
    updateLightboxContent();
    const lb = document.getElementById('out-lightbox');
    if (lb) {
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
    }
  }

  function closeLightbox() {
    const lb = document.getElementById('out-lightbox');
    if (lb) {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
    }
  }

  function stepLightbox(delta) {
    if (!visibleLightboxPhotos.length) return;
    currentLightboxIndex =
      (currentLightboxIndex + delta + visibleLightboxPhotos.length) % visibleLightboxPhotos.length;
    updateLightboxContent();
  }

  function updateLightboxContent() {
    const item = visibleLightboxPhotos[currentLightboxIndex];
    if (!item) return;
    setAttr('lb-img', 'src', item.src);
    setAttr('lb-img', 'alt', item.title);
    setText(
      'lb-counter',
      `FIG. ${String(currentLightboxIndex + 1).padStart(2, '0')} / ${String(visibleLightboxPhotos.length).padStart(2, '0')}`
    );
    setText('lb-title', item.title);
    setText('lb-caption', item.caption || '');
  }

  function bindEvents() {
    document.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategoryFilter = btn.dataset.filter || 'all';
        syncFilterPills();
        renderGallery(activeState.media?.photos || [], activeState.layout?.galleryStyle || 'editorial-masonry');
      });
    });

    const lbClose = document.getElementById('lb-close');
    const lbPrev = document.getElementById('lb-prev');
    const lbNext = document.getElementById('lb-next');
    const lb = document.getElementById('out-lightbox');

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => stepLightbox(-1));
    if (lbNext) lbNext.addEventListener('click', () => stepLightbox(1));
    if (lb) {
      lb.addEventListener('click', (e) => {
        if (e.target === lb) closeLightbox();
      });
    }

    document.addEventListener('keydown', (e) => {
      const lbOpen = lb && lb.classList.contains('is-open');
      if (!lbOpen) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') stepLightbox(-1);
      if (e.key === 'ArrowRight') stepLightbox(1);
    });
  }

  function initSync() {
    // Try Node API first, then static config.json fallback
    fetch('/api/state')
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .catch(() => fetch('config.json').then((res) => (res.ok ? res.json() : null)))
      .then((data) => {
        if (data) applyState(data);
      })
      .catch(() => {
        applyState(FALLBACK_STATE);
      });

    // Real-time Socket.IO connection (when served by server.js)
    if (typeof io === 'function') {
      const socket = io();
      socket.on('state:sync', (nextState) => {
        applyState(nextState);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    applyState(FALLBACK_STATE);
    initSync();
  });
})();
