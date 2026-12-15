(function () {
  const PRESETS = {
    'editorial-papel': {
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
        italicDisplay: true
      }
    },
    'tinta-nocturna': {
      theme: {
        preset: 'tinta-nocturna',
        bgColor: '#141211',
        surfaceColor: '#1F1C1A',
        textColor: '#EFE8DC',
        mutedColor: '#A69D91',
        accentColor: '#C96A52',
        borderAlpha: 0.2,
        grainOpacity: 0.055
      },
      typography: {
        displayFont: 'Instrument Serif',
        bodyFont: 'DM Sans',
        italicDisplay: true
      }
    },
    'ciruela-teatro': {
      theme: {
        preset: 'ciruela-teatro',
        bgColor: '#EFEAEF',
        surfaceColor: '#E3DAE2',
        textColor: '#1C151B',
        mutedColor: '#6B5C68',
        accentColor: '#5B2349',
        borderAlpha: 0.2,
        grainOpacity: 0.04
      },
      typography: {
        displayFont: 'Fraunces',
        bodyFont: 'Plus Jakarta Sans',
        italicDisplay: true
      }
    },
    'suizo-minimal': {
      theme: {
        preset: 'suizo-minimal',
        bgColor: '#F8F8F6',
        surfaceColor: '#ECECE8',
        textColor: '#0E0E0D',
        mutedColor: '#666661',
        accentColor: '#A62626',
        borderAlpha: 0.22,
        grainOpacity: 0.02
      },
      typography: {
        displayFont: 'Syne',
        bodyFont: 'Space Grotesk',
        italicDisplay: false
      }
    }
  };

  let state = null;
  let socket = null;
  let debounceTimer = null;

  function emitPatch(patch, immediate = false) {
    if (!socket) return;
    if (immediate) {
      socket.emit('state:update', patch);
      return;
    }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      socket.emit('state:update', patch);
    }, 55);
  }

  function getByPath(obj, path) {
    return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function setByPath(obj, path, value) {
    const parts = path.split('.');
    const patch = {};
    let cursor = patch;
    for (let i = 0; i < parts.length - 1; i++) {
      cursor[parts[i]] = {};
      cursor = cursor[parts[i]];
    }
    cursor[parts[parts.length - 1]] = value;

    // Update local state optimistically
    let local = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!local[parts[i]]) local[parts[i]] = {};
      local = local[parts[i]];
    }
    local[parts[parts.length - 1]] = value;
    return patch;
  }

  function syncControlsFromState(nextState) {
    state = nextState;

    // Bind scalar inputs with data-path
    document.querySelectorAll('[data-path]').forEach((el) => {
      const path = el.dataset.path;
      const val = getByPath(state, path);
      if (val === undefined) return;

      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
      } else if (document.activeElement !== el) {
        el.value = val;
      }

      // Update range readout badge if present
      if (el.dataset.valTarget) {
        const badge = document.getElementById(el.dataset.valTarget);
        if (badge) {
          badge.textContent = el.dataset.unit ? `${val}${el.dataset.unit}` : String(val);
        }
      }
    });

    // Presets highlight
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.preset === state.theme?.preset);
    });

    // Render photo pickers & photo visibility list
    renderPhotoSelectors();
  }

  function renderPhotoSelectors() {
    if (!state?.media?.photos) return;
    const photos = state.media.photos;

    const heroGrid = document.getElementById('picker-hero-photo');
    const portraitGrid = document.getElementById('picker-portrait-photo');
    const photoList = document.getElementById('studio-photo-list');

    if (heroGrid) {
      heroGrid.innerHTML = '';
      photos.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `photo-pick-btn ${state.media.heroPhoto === p.src ? 'is-active' : ''}`;
        btn.title = p.title;
        btn.innerHTML = `<img src="${p.src}" alt="${p.title}" />`;
        btn.addEventListener('click', () => {
          state.media.heroPhoto = p.src;
          emitPatch({ media: { heroPhoto: p.src } }, true);
          renderPhotoSelectors();
        });
        heroGrid.appendChild(btn);
      });
    }

    if (portraitGrid) {
      portraitGrid.innerHTML = '';
      photos.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `photo-pick-btn ${state.media.portraitPhoto === p.src ? 'is-active' : ''}`;
        btn.title = p.title;
        btn.innerHTML = `<img src="${p.src}" alt="${p.title}" />`;
        btn.addEventListener('click', () => {
          state.media.portraitPhoto = p.src;
          emitPatch({ media: { portraitPhoto: p.src } }, true);
          renderPhotoSelectors();
        });
        portraitGrid.appendChild(btn);
      });
    }

    if (photoList) {
      photoList.innerHTML = '';
      photos.forEach((p, index) => {
        const row = document.createElement('div');
        row.className = 'photo-list-item';
        row.innerHTML = `
          <img src="${p.src}" alt="${p.title}" />
          <div style="display:flex; flex-direction:column; gap:4px;">
            <input type="text" value="${escapeAttr(p.title)}" data-photo-title="${index}" />
            <select data-photo-cat="${index}">
              <option value="editorial" ${p.category === 'editorial' ? 'selected' : ''}>Editorial</option>
              <option value="retrato" ${p.category === 'retrato' ? 'selected' : ''}>Retrato / Casting</option>
              <option value="escena" ${p.category === 'escena' ? 'selected' : ''}>Escena / Teatro</option>
            </select>
          </div>
          <input type="checkbox" ${p.visible !== false ? 'checked' : ''} data-photo-vis="${index}" title="Mostrar u ocultar en galería" />
        `;

        row.querySelector('[data-photo-title]').addEventListener('input', (e) => {
          state.media.photos[index].title = e.target.value;
          emitPatch({ media: { photos: state.media.photos } });
        });
        row.querySelector('[data-photo-cat]').addEventListener('change', (e) => {
          state.media.photos[index].category = e.target.value;
          emitPatch({ media: { photos: state.media.photos } }, true);
        });
        row.querySelector('[data-photo-vis]').addEventListener('change', (e) => {
          state.media.photos[index].visible = e.target.checked;
          emitPatch({ media: { photos: state.media.photos } }, true);
        });

        photoList.appendChild(row);
      });
    }
  }

  function escapeAttr(val) {
    return String(val || '').replace(/"/g, '&quot;');
  }

  function bindUI() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('is-active', p.id === `tab-${target}`));
      });
    });

    // Viewport switchers
    const wrap = document.getElementById('preview-wrap');
    document.querySelectorAll('.vp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.vp-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        const mode = btn.dataset.vp;
        wrap.classList.remove('vp-desktop', 'vp-tablet', 'vp-mobile');
        wrap.classList.add(`vp-${mode}`);
      });
    });

    // Presets
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const presetData = PRESETS[btn.dataset.preset];
        if (!presetData) return;
        emitPatch(presetData, true);
      });
    });

    // Generic data-path inputs
    document.querySelectorAll('[data-path]').forEach((el) => {
      const eventName = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
      el.addEventListener(eventName, () => {
        if (!state) return;
        let val;
        if (el.type === 'checkbox') {
          val = el.checked;
        } else if (el.type === 'range' || el.type === 'number') {
          val = parseFloat(el.value);
        } else {
          val = el.value;
        }

        if (el.dataset.valTarget) {
          const badge = document.getElementById(el.dataset.valTarget);
          if (badge) badge.textContent = el.dataset.unit ? `${val}${el.dataset.unit}` : String(val);
        }

        const patch = setByPath(state, el.dataset.path, val);
        emitPatch(patch, el.type === 'checkbox' || el.tagName === 'SELECT');
      });
    });

    // Reset button
    const resetBtn = document.getElementById('btn-reset');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (socket) socket.emit('state:reset');
      });
    }
  }

  function initSocket() {
    const pill = document.getElementById('socket-status');
    const pillText = document.getElementById('socket-status-text');

    socket = io();

    socket.on('connect', () => {
      if (pill) pill.classList.add('is-connected');
      if (pillText) pillText.textContent = 'Socket Sincronizado';
    });

    socket.on('disconnect', () => {
      if (pill) pill.classList.remove('is-connected');
      if (pillText) pillText.textContent = 'Reconectando...';
    });

    socket.on('state:sync', (nextState) => {
      syncControlsFromState(nextState);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    bindUI();
    initSocket();
  });
})();
