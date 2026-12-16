(() => {
  // =========================================================
  // Toast Helper
  // =========================================================
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2500);
  }

  // =========================================================
  // Dark / White Mode + 6 Theme Options Switcher
  // =========================================================
  const THEME_META = {
    'dark-twilight': { mode: 'dark', label: 'Arabian Twilight', color: '#07101f' },
    'dark-obsidian': { mode: 'dark', label: 'Obsidian Royal', color: '#090a0d' },
    'dark-emerald': { mode: 'dark', label: 'Emerald Sanctuary', color: '#061712' },
    'white-sapphire': { mode: 'light', label: 'Coastal White', color: '#ffffff' },
    'white-ivory': { mode: 'light', label: 'Ivory Botanical', color: '#fcfaf4' },
    'white-laterite': { mode: 'light', label: 'Sunlit Sandstone', color: '#fdfaf6' }
  };

  const rootEl = document.documentElement;
  const metaThemeColor = document.getElementById('meta-theme-color');
  const modeToggleBtn = document.getElementById('mode-toggle');
  const modeIconEl = document.getElementById('mode-icon');
  const modeLabelEl = document.getElementById('mode-label');
  const themeMenuBtn = document.getElementById('theme-menu-btn');
  const themePopover = document.getElementById('theme-popover');
  const themeOptionBtns = Array.from(document.querySelectorAll('.theme-opt[data-set-theme]'));

  let lastDarkTheme = localStorage.getItem('ds_last_dark') || 'dark-twilight';
  let lastLightTheme = localStorage.getItem('ds_last_light') || 'white-sapphire';

  function applyTheme(themeId, announce = false) {
    const info = THEME_META[themeId] || THEME_META['dark-twilight'];
    const resolvedId = THEME_META[themeId] ? themeId : 'dark-twilight';

    rootEl.setAttribute('data-theme', resolvedId);
    rootEl.setAttribute('data-mode', info.mode);
    if (metaThemeColor) metaThemeColor.setAttribute('content', info.color);

    if (info.mode === 'dark') {
      lastDarkTheme = resolvedId;
      localStorage.setItem('ds_last_dark', resolvedId);
      if (modeIconEl) modeIconEl.textContent = '☀';
      if (modeLabelEl) modeLabelEl.textContent = 'White';
      modeToggleBtn?.setAttribute('aria-label', 'Switch to White theme');
    } else {
      lastLightTheme = resolvedId;
      localStorage.setItem('ds_last_light', resolvedId);
      if (modeIconEl) modeIconEl.textContent = '🌙';
      if (modeLabelEl) modeLabelEl.textContent = 'Dark';
      modeToggleBtn?.setAttribute('aria-label', 'Switch to Dark theme');
    }

    localStorage.setItem('ds_active_theme', resolvedId);

    themeOptionBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-set-theme') === resolvedId);
    });

    if (announce) {
      showToast(`Theme: ${info.label} (${info.mode === 'dark' ? 'Dark' : 'White'})`);
    }
  }

  const savedTheme = localStorage.getItem('ds_active_theme');
  if (savedTheme && THEME_META[savedTheme]) {
    applyTheme(savedTheme, false);
  } else {
    applyTheme('dark-twilight', false);
  }

  modeToggleBtn?.addEventListener('click', () => {
    const currentMode = rootEl.getAttribute('data-mode') || 'dark';
    const nextTheme = currentMode === 'dark' ? lastLightTheme : lastDarkTheme;
    applyTheme(nextTheme, true);
  });

  function closeThemePopover() {
    if (!themePopover) return;
    themePopover.classList.remove('open');
    themeMenuBtn?.setAttribute('aria-expanded', 'false');
  }

  themeMenuBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = themePopover?.classList.toggle('open') ?? false;
    themeMenuBtn.setAttribute('aria-expanded', String(isOpen));
  });

  themeOptionBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-set-theme');
      if (id) applyTheme(id, true);
      closeThemePopover();
    });
  });

  document.addEventListener('click', (e) => {
    if (themePopover?.classList.contains('open') && !e.target.closest('.theme-picker-wrap')) {
      closeThemePopover();
    }
  });

  // =========================================================
  // Footer Year & Scroll Progress / Sticky Header
  // =========================================================
  const footerYear = document.getElementById('footer-year');
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const header = document.getElementById('site-header');
  const progressEl = document.getElementById('scroll-progress');
  const floatingDock = document.querySelector('.floating-dock');
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  function handleScroll() {
    const y = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', y > 40);
    }
    if (floatingDock) {
      floatingDock.classList.toggle('visible', y > 300);
    }
    if (progressEl) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressEl.style.width = `${pct.toFixed(2)}%`;
    }
    const scrollPos = y + 140;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= scrollPos) {
        activeId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const target = link.getAttribute('href')?.replace('#', '');
      link.classList.toggle('active', target === activeId);
    });
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  menuToggle?.addEventListener('click', () => {
    const isOpen = navMenu?.classList.toggle('open') ?? false;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  navMenu?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      menuToggle?.setAttribute('aria-expanded', 'false');
    });
  });

  // =========================================================
  // Copy GPS Coordinates
  // =========================================================
  const copyCoordsBtn = document.getElementById('copy-coords-btn');
  copyCoordsBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('14.5677439, 74.3069902');
      showToast('GPS coordinates copied (14.5677439, 74.3069902)');
    } catch {
      showToast('Coordinates: 14.5677439° N, 74.3069902° E');
    }
  });

  // =========================================================
  // All 11 3K DSLR-Enhanced Equirectangular 360° Panoramas
  // =========================================================
  const PANOS = [
    {
      title: 'AC Double Room',
      short: 'AC Double Room',
      src: 'media/360/suite-double-ac.jpg',
      cat: 'rooms'
    },
    {
      title: 'Grand Balcony Suite',
      short: 'Grand Suite',
      src: 'media/360/suite-grand-balcony.jpg',
      cat: 'rooms'
    },
    {
      title: 'AC Double Room — East Wing',
      short: 'East Wing Room',
      src: 'media/360/suite-double-wing.jpg',
      cat: 'rooms'
    },
    {
      title: 'Upper Corridor (Rooms 2 & 3)',
      short: 'Upper Corridor',
      src: 'media/360/corridor-upper.jpg',
      cat: 'entry'
    },
    {
      title: 'Entrance Terrace & Palm Garden',
      short: 'Entrance Palms',
      src: 'media/360/entrance-palm-landing.jpg',
      cat: 'entry'
    },
    {
      title: 'Attached En-Suite Bath I',
      short: 'En-Suite Bath I',
      src: 'media/360/bathroom-ensuite-1.jpg',
      cat: 'baths'
    },
    {
      title: 'Attached En-Suite Bath II',
      short: 'En-Suite Bath II',
      src: 'media/360/bathroom-ensuite-2.jpg',
      cat: 'baths'
    },
    {
      title: 'Attached En-Suite Bath III',
      short: 'En-Suite Bath III',
      src: 'media/360/bathroom-ensuite-3.jpg',
      cat: 'baths'
    },
    {
      title: 'Private Balcony Sit-Out',
      short: 'Balcony Sit-Out',
      src: 'media/360/balcony-sitout.jpg',
      cat: 'balconies'
    },
    {
      title: 'Balcony — Coastal Village View',
      short: 'Village Balcony',
      src: 'media/360/balcony-village-view.jpg',
      cat: 'balconies'
    },
    {
      title: 'Balcony — Palm Grove Horizon',
      short: 'Palm Horizon',
      src: 'media/360/balcony-palm-horizon.jpg',
      cat: 'balconies'
    }
  ];

  let panosDataPromise = null;
  function ensureLocalPanosData() {
    if (window.location.protocol !== 'file:') return Promise.resolve();
    if (window.DIVINE_PANOS_DATA) return Promise.resolve();
    if (!panosDataPromise) {
      panosDataPromise = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = 'panos-data.js';
        s.onload = () => resolve();
        s.onerror = () => resolve();
        document.head.appendChild(s);
      });
    }
    return panosDataPromise;
  }

  function resolvePanoSrc(src) {
    if (window.location.protocol === 'file:' && window.DIVINE_PANOS_DATA && window.DIVINE_PANOS_DATA[src]) {
      return window.DIVINE_PANOS_DATA[src];
    }
    return src;
  }

  function renderStripButtons(container, onSelect) {
    if (!container) return [];
    container.innerHTML = '';
    return PANOS.map((pano, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pano-chip';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
      btn.innerHTML = `<img src="${pano.src}" alt="" loading="lazy"><span>${idx + 1}. ${pano.short}</span>`;
      btn.addEventListener('click', () => onSelect(idx));
      container.appendChild(btn);
      return btn;
    });
  }

  const DSLR_VERTEX_SHADER = `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;

  const DSLR_FRAGMENT_SHADER = `
    uniform sampler2D tDiffuse;
    uniform vec2 uTexel;
    uniform float uSharpness;
    uniform float uClarity;
    varying vec2 vUv;

    vec3 acesFilm(vec3 x) {
      float a = 2.51;
      float b = 0.03;
      float c = 2.43;
      float d = 0.59;
      float e = 0.14;
      return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
    }

    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      if (uSharpness > 0.001 || uClarity > 0.001) {
        vec3 n = texture2D(tDiffuse, vUv + vec2(0.0, uTexel.y)).rgb;
        vec3 s = texture2D(tDiffuse, vUv - vec2(0.0, uTexel.y)).rgb;
        vec3 e = texture2D(tDiffuse, vUv + vec2(uTexel.x, 0.0)).rgb;
        vec3 w = texture2D(tDiffuse, vUv - vec2(uTexel.x, 0.0)).rgb;
        vec3 blur = 0.25 * (n + s + e + w);
        vec3 detail = c - blur;
        float edge = clamp(length(detail) * 14.0, 0.0, 1.0);
        c = clamp(c + detail * (uSharpness * edge), 0.0, 1.0);

        vec3 wide = 0.25 * (
          texture2D(tDiffuse, vUv + vec2(uTexel.x * 5.0, uTexel.y * 5.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(-uTexel.x * 5.0, uTexel.y * 5.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(uTexel.x * 5.0, -uTexel.y * 5.0)).rgb +
          texture2D(tDiffuse, vUv + vec2(-uTexel.x * 5.0, -uTexel.y * 5.0)).rgb
        );
        c = clamp(c + (c - wide) * uClarity, 0.0, 1.0);

        vec3 graded = acesFilm(c * 1.12);
        c = mix(c, graded, 0.38);
      }
      gl_FragColor = vec4(c, 1.0);
    }
  `;

  function createPanoViewer({
    container,
    loadingEl,
    titleEl,
    counterEl,
    autoRotateBtn,
    dslrBtn,
    stripEl,
    activeInitially = true
  }) {
    let cur = 0;
    let active = activeInitially;
    let autoRotate = true;
    let dslrClarity = true;
    let lon = 0;
    let lat = 0;
    let fov = 72;
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let startLon = 0;
    let startLat = 0;
    let pinchDist = 0;

    let renderer = null;
    let scene = null;
    let camera = null;
    let mesh = null;
    let shaderMat = null;
    let fallbackLayer = null;
    let fallbackPosX = 50;
    let fallbackPosY = 50;
    let initialized = false;
    let mode = 'webgl';
    let maxAniso = 1;

    const stripButtons = renderStripButtons(stripEl, (idx) => show(idx));

    function updateHud() {
      const item = PANOS[cur];
      if (titleEl) titleEl.textContent = item.title;
      if (counterEl) {
        const pad = String(cur + 1).padStart(2, '0');
        counterEl.textContent = `${pad} / ${PANOS.length}`;
      }
      stripButtons.forEach((btn, i) => {
        const isCurrent = i === cur;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-selected', String(isCurrent));
        if (isCurrent && active && stripEl) {
          const targetLeft = btn.offsetLeft - stripEl.clientWidth / 2 + btn.clientWidth / 2;
          stripEl.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        }
      });
    }

    function applyDslrUniforms() {
      if (shaderMat?.uniforms) {
        shaderMat.uniforms.uSharpness.value = dslrClarity ? 0.85 : 0.0;
        shaderMat.uniforms.uClarity.value = dslrClarity ? 0.14 : 0.0;
      }
      if (fallbackLayer) {
        fallbackLayer.style.filter = dslrClarity ? 'contrast(1.06) saturate(1.08)' : 'none';
      }
      if (dslrBtn) dslrBtn.setAttribute('aria-pressed', String(dslrClarity));
    }

    function fit() {
      if (!container) return;
      if (mode === 'webgl' && renderer && camera) {
        const w = Math.max(1, container.clientWidth);
        const h = Math.max(1, container.clientHeight);
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
    }

    function attachPointerControls(targetEl) {
      targetEl.style.touchAction = 'none';

      targetEl.addEventListener('pointerdown', (e) => {
        dragging = true;
        autoRotate = false;
        if (autoRotateBtn) autoRotateBtn.setAttribute('aria-pressed', 'false');
        startX = e.clientX;
        startY = e.clientY;
        startLon = lon;
        startLat = lat;
        try {
          targetEl.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic events
        }
      });

      targetEl.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        if (mode === 'webgl') {
          lon = (startX - e.clientX) * 0.15 + startLon;
          lat = Math.max(-85, Math.min(85, (e.clientY - startY) * 0.15 + startLat));
        } else if (fallbackLayer) {
          fallbackPosX = fallbackPosX - (e.clientX - startX) * 0.15;
          fallbackPosY = Math.max(0, Math.min(100, fallbackPosY - (e.clientY - startY) * 0.08));
          startX = e.clientX;
          startY = e.clientY;
          fallbackLayer.style.backgroundPosition = `${fallbackPosX}% ${fallbackPosY}%`;
        }
      });

      const stopDrag = () => {
        dragging = false;
      };
      targetEl.addEventListener('pointerup', stopDrag);
      targetEl.addEventListener('pointercancel', stopDrag);

      targetEl.addEventListener(
        'wheel',
        (e) => {
          if (mode !== 'webgl' || !camera) return;
          e.preventDefault();
          fov = Math.max(32, Math.min(100, fov + e.deltaY * 0.05));
          camera.fov = fov;
          camera.updateProjectionMatrix();
        },
        { passive: false }
      );

      targetEl.addEventListener(
        'touchmove',
        (e) => {
          if (mode !== 'webgl' || !camera || e.touches.length !== 2) return;
          const a = e.touches[0];
          const b = e.touches[1];
          const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
          if (pinchDist) {
            fov = Math.max(32, Math.min(100, fov - (dist - pinchDist) * 0.15));
            camera.fov = fov;
            camera.updateProjectionMatrix();
          }
          pinchDist = dist;
        },
        { passive: true }
      );
      targetEl.addEventListener('touchend', () => {
        pinchDist = 0;
      });
    }

    function init() {
      if (initialized || !container) return;
      initialized = true;

      if (window.THREE) {
        try {
          renderer = new window.THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          maxAniso = renderer.capabilities?.getMaxAnisotropy?.() || 4;
          container.innerHTML = '';
          container.appendChild(renderer.domElement);

          scene = new window.THREE.Scene();
          camera = new window.THREE.PerspectiveCamera(fov, 1, 1, 1100);
          const geo = new window.THREE.SphereGeometry(500, 72, 48);
          geo.scale(-1, 1, 1);

          shaderMat = new window.THREE.ShaderMaterial({
            uniforms: {
              tDiffuse: { value: null },
              uTexel: { value: new window.THREE.Vector2(1 / 3072, 1 / 1536) },
              uSharpness: { value: dslrClarity ? 0.85 : 0.0 },
              uClarity: { value: dslrClarity ? 0.14 : 0.0 }
            },
            vertexShader: DSLR_VERTEX_SHADER,
            fragmentShader: DSLR_FRAGMENT_SHADER
          });

          mesh = new window.THREE.Mesh(geo, shaderMat);
          scene.add(mesh);

          attachPointerControls(renderer.domElement);
          mode = 'webgl';
          fit();

          const loop = () => {
            requestAnimationFrame(loop);
            if (!active || !renderer || !scene || !camera) return;
            if (autoRotate && !dragging) lon += 0.05;
            const phi = ((90 - lat) * Math.PI) / 180;
            const theta = (lon * Math.PI) / 180;
            camera.lookAt(
              500 * Math.sin(phi) * Math.cos(theta),
              500 * Math.cos(phi),
              500 * Math.sin(phi) * Math.sin(theta)
            );
            renderer.render(scene, camera);
          };
          loop();
          return;
        } catch {
          // Fall through to 2D panoramic viewer
        }
      }

      mode = 'fallback';
      container.innerHTML = '';
      fallbackLayer = document.createElement('div');
      fallbackLayer.className = 'pano-fallback-img';
      container.appendChild(fallbackLayer);
      applyDslrUniforms();
      attachPointerControls(fallbackLayer);
    }

    async function show(idx) {
      init();
      cur = (idx + PANOS.length) % PANOS.length;
      updateHud();

      if (loadingEl) {
        loadingEl.style.display = 'block';
        loadingEl.textContent = `Loading HD ${PANOS[cur].short}…`;
      }

      await ensureLocalPanosData();
      const targetSrc = resolvePanoSrc(PANOS[cur].src);

      if (mode === 'webgl' && shaderMat && window.THREE) {
        const img = new Image();
        img.onload = () => {
          const tex = new window.THREE.Texture(img);
          tex.anisotropy = Math.min(16, maxAniso);
          tex.minFilter = window.THREE.LinearMipmapLinearFilter;
          tex.magFilter = window.THREE.LinearFilter;
          tex.wrapS = window.THREE.RepeatWrapping;
          tex.wrapT = window.THREE.ClampToEdgeWrapping;
          tex.needsUpdate = true;

          if (shaderMat.uniforms.tDiffuse.value) {
            shaderMat.uniforms.tDiffuse.value.dispose();
          }
          shaderMat.uniforms.tDiffuse.value = tex;
          shaderMat.uniforms.uTexel.value.set(1 / (img.naturalWidth || 3072), 1 / (img.naturalHeight || 1536));
          applyDslrUniforms();

          if (loadingEl) loadingEl.style.display = 'none';
          lon = 0;
          lat = 0;
          fov = 72;
          if (camera) {
            camera.fov = fov;
            camera.updateProjectionMatrix();
          }
          fit();
        };
        img.onerror = () => {
          if (loadingEl) loadingEl.textContent = 'Could not load HD 360° view.';
        };
        img.src = targetSrc;
      } else if (fallbackLayer) {
        fallbackLayer.style.backgroundImage = `url("${targetSrc}")`;
        fallbackPosX = 50;
        fallbackPosY = 50;
        fallbackLayer.style.backgroundPosition = '50% 50%';
        applyDslrUniforms();
        if (loadingEl) loadingEl.style.display = 'none';
      }
    }

    function resetCamera() {
      lon = 0;
      lat = 0;
      fov = 72;
      if (camera) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      if (fallbackLayer) {
        fallbackPosX = 50;
        fallbackPosY = 50;
        fallbackLayer.style.backgroundPosition = '50% 50%';
      }
    }

    function toggleAutoRotate() {
      autoRotate = !autoRotate;
      if (autoRotateBtn) autoRotateBtn.setAttribute('aria-pressed', String(autoRotate));
    }

    function toggleDslrClarity() {
      dslrClarity = !dslrClarity;
      applyDslrUniforms();
      showToast(dslrClarity ? 'DSLR Clarity & Filmic Grade: ON' : 'DSLR Clarity: OFF');
    }

    function setActive(val) {
      active = val;
      if (active) fit();
    }

    window.addEventListener('resize', fit);

    return {
      show,
      next: () => show(cur + 1),
      prev: () => show(cur - 1),
      resetCamera,
      toggleAutoRotate,
      toggleDslrClarity,
      setActive,
      getCurrentIndex: () => cur
    };
  }

  let inlineViewer = null;
  let modalViewer = null;

  const inlineCanvas = document.getElementById('inline-pano-canvas');
  const modalEl = document.getElementById('viewer360');
  const modalCanvas = document.getElementById('modal-pano-canvas');

  function initViewers() {
    if (inlineCanvas && !inlineViewer) {
      inlineViewer = createPanoViewer({
        container: inlineCanvas,
        loadingEl: document.getElementById('inline-pano-loading'),
        titleEl: document.getElementById('inline-pano-title'),
        counterEl: document.getElementById('inline-pano-counter'),
        autoRotateBtn: document.getElementById('inline-autorotate-btn'),
        dslrBtn: document.getElementById('inline-dslr-btn'),
        stripEl: document.getElementById('inline-pano-strip'),
        activeInitially: true
      });
      inlineViewer.show(0);
    }

    if (modalCanvas && !modalViewer) {
      modalViewer = createPanoViewer({
        container: modalCanvas,
        loadingEl: document.getElementById('modal-pano-loading'),
        titleEl: document.getElementById('modal-pano-title'),
        counterEl: document.getElementById('modal-pano-count'),
        autoRotateBtn: document.getElementById('modal-autorotate-btn'),
        dslrBtn: document.getElementById('modal-dslr-btn'),
        stripEl: document.getElementById('modal-pano-strip'),
        activeInitially: false
      });
    }
  }

  if (document.readyState === 'complete') {
    initViewers();
  } else {
    window.addEventListener('load', initViewers);
  }

  document.getElementById('inline-prev-btn')?.addEventListener('click', () => inlineViewer?.prev());
  document.getElementById('inline-next-btn')?.addEventListener('click', () => inlineViewer?.next());
  document.getElementById('inline-reset-btn')?.addEventListener('click', () => inlineViewer?.resetCamera());
  document.getElementById('inline-autorotate-btn')?.addEventListener('click', () => inlineViewer?.toggleAutoRotate());
  document.getElementById('inline-dslr-btn')?.addEventListener('click', () => inlineViewer?.toggleDslrClarity());

  let lastModalTrigger = null;
  function openModal360(idx) {
    initViewers();
    if (!modalEl || !modalViewer) return;
    lastModalTrigger = document.activeElement;
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalViewer.setActive(true);
    modalViewer.show(typeof idx === 'number' ? idx : inlineViewer?.getCurrentIndex() ?? 0);
    document.getElementById('modal-pano-close')?.focus();
  }

  function closeModal360() {
    if (!modalEl) return;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    modalViewer?.setActive(false);
    if (lastModalTrigger instanceof HTMLElement) {
      lastModalTrigger.focus();
    }
  }

  document.getElementById('inline-expand-btn')?.addEventListener('click', () => openModal360());
  document.getElementById('inline-fullscreen-btn')?.addEventListener('click', () => openModal360());
  document.getElementById('modal-pano-close')?.addEventListener('click', closeModal360);
  document.getElementById('modal-pano-prev')?.addEventListener('click', () => modalViewer?.prev());
  document.getElementById('modal-pano-next')?.addEventListener('click', () => modalViewer?.next());
  document.getElementById('modal-reset-btn')?.addEventListener('click', () => modalViewer?.resetCamera());
  document.getElementById('modal-autorotate-btn')?.addEventListener('click', () => modalViewer?.toggleAutoRotate());
  document.getElementById('modal-dslr-btn')?.addEventListener('click', () => modalViewer?.toggleDslrClarity());

  document.querySelectorAll('[data-open-360]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const idx = parseInt(trigger.getAttribute('data-open-360') || '0', 10);
      openModal360(idx);
    });
  });

  document.querySelectorAll('.pano-card[data-pano-index]').forEach((card) => {
    card.addEventListener('click', () => {
      const idx = parseInt(card.getAttribute('data-pano-index') || '0', 10);
      inlineViewer?.show(idx);
      openModal360(idx);
    });
  });

  // 360° Category Filter
  const panoFilter = document.getElementById('pano-filter');
  const panoCards = document.querySelectorAll('.pano-card');
  panoFilter?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-pano-cat]');
    if (!btn) return;
    const cat = btn.dataset.panoCat;
    for (const b of panoFilter.querySelectorAll('button')) {
      b.setAttribute('aria-pressed', String(b === btn));
    }
    panoCards.forEach((card) => {
      card.hidden = cat !== 'all' && card.dataset.panoCat !== cat;
    });
  });

  // =========================================================
  // Suite Tier Quick-Select -> Booking Form
  // =========================================================
  const bookingForm = document.getElementById('booking-form');
  const roomTypeSelect = document.getElementById('room-type');
  const roomsCountSelect = document.getElementById('rooms-count');

  document.querySelectorAll('[data-select-room]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const roomName = btn.getAttribute('data-select-room');
      const count = btn.getAttribute('data-select-rooms');
      if (roomTypeSelect && roomName) roomTypeSelect.value = roomName;
      if (roomsCountSelect && count) roomsCountSelect.value = count;
      bookingForm?.dispatchEvent(new Event('recompute'));
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
      showToast(`Selected ${roomName} for inquiry`);
    });
  });

  // =========================================================
  // Explore Gokarna Filters & Day Itineraries
  // =========================================================
  const filters = document.querySelector('#gokarna .filter');
  const places = document.querySelectorAll('.place');
  filters?.addEventListener('click', (event) => {
    const selected = event.target.closest('button[data-filter]');
    if (!selected) return;
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button === selected));
    }
    for (const place of places) {
      place.hidden = selected.dataset.filter !== 'all' && place.dataset.kind !== selected.dataset.filter;
    }
  });

  const itTabs = document.querySelectorAll('.it-tab');
  const itPanels = document.querySelectorAll('.it-panel');
  itTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.getAttribute('data-itinerary');
      itTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('active', active);
        t.setAttribute('aria-selected', String(active));
      });
      itPanels.forEach((panel) => {
        panel.classList.toggle('active', panel.getAttribute('data-itinerary-panel') === target);
      });
    });
  });

  // =========================================================
  // WhatsApp Booking Form & Live Preview
  // =========================================================
  if (bookingForm) {
    const arrival = bookingForm.elements.arrival;
    const departure = bookingForm.elements.departure;
    const guestName = bookingForm.elements.guestName;
    const guestPhone = bookingForm.elements.guestPhone;
    const guestsInput = bookingForm.elements.guests;
    const notesInput = bookingForm.elements.notes;
    const nightsPill = document.getElementById('nights-pill');
    const previewText = document.getElementById('preview-text');
    const decBtn = document.getElementById('guests-dec');
    const incBtn = document.getElementById('guests-inc');
    const copyInquiryBtn = document.getElementById('copy-inquiry-btn');

    function calendarDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }

    function readableDate(value) {
      return new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' }).format(new Date(`${value}T12:00:00`));
    }

    function getNightsCount() {
      if (!arrival.value || !departure.value) return 0;
      const start = new Date(`${arrival.value}T12:00:00`);
      const end = new Date(`${departure.value}T12:00:00`);
      return Math.round((end - start) / 86400000);
    }

    function buildMessageLines() {
      const nameVal = guestName.value.trim() || '[Your Name]';
      const phoneVal = guestPhone?.value.trim();
      const checkInText = arrival.value ? readableDate(arrival.value) : '[Check-in]';
      const checkOutText = departure.value ? readableDate(departure.value) : '[Check-out]';
      const nights = getNightsCount();
      const nightsSuffix = nights >= 1 ? ` (${nights} ${nights === 1 ? 'night' : 'nights'})` : '';
      const guestCount = guestsInput.value || '2';
      const roomsVal = roomsCountSelect?.value || '1';
      const roomPreference = roomTypeSelect?.value || 'Any Available';

      const message = [
        '*Divine Stay Gokarna – Booking Request*',
        '',
        `Name: ${nameVal}`
      ];
      if (phoneVal) message.push(`Phone: ${phoneVal}`);
      message.push(`Check-in: ${checkInText}`);
      message.push(`Check-out: ${checkOutText}${nightsSuffix}`);
      message.push(`Guests: ${guestCount}`);
      message.push(`Rooms: ${roomsVal}`);
      message.push(`Preferred room: ${roomPreference}`);
      const notes = notesInput.value.trim();
      if (notes) message.push(`Special requests: ${notes}`);
      return message;
    }

    function updateNightsAndPreview() {
      guestsInput.max = String(Number(roomsCountSelect?.value || '1') * 3);
      const diffDays = getNightsCount();
      if (nightsPill) {
        if (diffDays >= 1) {
          nightsPill.hidden = false;
          nightsPill.textContent = `${diffDays} ${diffDays === 1 ? 'night' : 'nights'}`;
        } else {
          nightsPill.hidden = true;
        }
      }
      if (previewText) {
        previewText.textContent = buildMessageLines().join('\n');
      }
    }

    function updateDateLimits() {
      arrival.min = calendarDate(new Date());
      const firstNight = arrival.value || arrival.min;
      const earliestDeparture = new Date(`${firstNight}T12:00:00`);
      earliestDeparture.setDate(earliestDeparture.getDate() + 1);
      departure.min = calendarDate(earliestDeparture);
      if (departure.value && departure.value < departure.min) {
        departure.value = departure.min;
      }
      updateNightsAndPreview();
    }

    updateDateLimits();
    arrival.addEventListener('change', updateDateLimits);
    departure.addEventListener('change', updateNightsAndPreview);
    guestName.addEventListener('input', () => {
      guestName.setCustomValidity('');
      updateNightsAndPreview();
    });
    guestPhone?.addEventListener('input', updateNightsAndPreview);
    guestsInput.addEventListener('input', updateNightsAndPreview);
    roomsCountSelect?.addEventListener('change', updateNightsAndPreview);
    roomTypeSelect?.addEventListener('change', updateNightsAndPreview);
    notesInput.addEventListener('input', updateNightsAndPreview);
    bookingForm.addEventListener('recompute', updateNightsAndPreview);

    decBtn?.addEventListener('click', () => {
      const current = parseInt(guestsInput.value || '2', 10);
      if (current > 1) {
        guestsInput.value = String(current - 1);
        updateNightsAndPreview();
      }
    });

    incBtn?.addEventListener('click', () => {
      const current = parseInt(guestsInput.value || '2', 10);
      if (current < Number(guestsInput.max)) {
        guestsInput.value = String(current + 1);
        updateNightsAndPreview();
      }
    });

    bookingForm.addEventListener('submit', (event) => {
      event.preventDefault();
      updateDateLimits();
      guestName.setCustomValidity(guestName.value.trim() ? '' : 'Enter your name.');
      if (!bookingForm.reportValidity()) return;

      const text = buildMessageLines().join('\n');
      window.open(`https://wa.me/917620317229?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    });

    copyInquiryBtn?.addEventListener('click', async () => {
      updateDateLimits();
      guestName.setCustomValidity(guestName.value.trim() ? '' : 'Enter your name.');
      if (!bookingForm.reportValidity()) return;

      const text = buildMessageLines().join('\n');
      try {
        await navigator.clipboard.writeText(text);
        showToast('Inquiry copied to clipboard');
      } catch {
        showToast('Please use Continue to WhatsApp');
      }
    });
  }

  // =========================================================
  // Interactive HD Still Photo Lightbox
  // =========================================================
  const GALLERY_PHOTOS = [
    {
      src: 'media/guest-room.webp',
      alt: 'Guest room with a made bed and indoor seating',
      caption: 'Air-Conditioned Guest Room — crisp bedding and quiet indoor seating'
    },
    {
      src: 'media/balcony.webp',
      alt: 'Balcony with a chair and table facing the rooftops',
      caption: 'Balcony Seating — overlook coconut palms and Gangavali rooftops'
    },
    {
      src: 'media/bathroom.webp',
      alt: 'Tiled bathroom with mirror, sink and shower',
      caption: 'Clean Tiled Bathroom — shower area, washbasin, and wide mirror'
    },
    {
      src: 'media/view.webp',
      alt: 'View overlooking coconut palms and tiled rooftops near Gokarna',
      caption: 'Coastal Canopy Horizon — peaceful green surroundings near Gokarna'
    },
    {
      src: 'media/landing.webp',
      alt: 'Palm trees beside the homestay entrance landing',
      caption: 'Entrance Landing — framed by coastal palms in Gangavali'
    }
  ];

  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCap = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  let activePhotoIdx = 0;
  let lastTriggerEl = null;

  function renderLightbox(index) {
    activePhotoIdx = (index + GALLERY_PHOTOS.length) % GALLERY_PHOTOS.length;
    const item = GALLERY_PHOTOS[activePhotoIdx];
    if (lightboxImg) {
      lightboxImg.src = item.src;
      lightboxImg.alt = item.alt;
    }
    if (lightboxCap) {
      lightboxCap.textContent = `${activePhotoIdx + 1} / ${GALLERY_PHOTOS.length} · ${item.caption}`;
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastTriggerEl = document.activeElement;
    renderLightbox(index);
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    if (lastTriggerEl instanceof HTMLElement) {
      lastTriggerEl.focus();
    }
  }

  document.querySelectorAll('[data-lightbox-index]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = parseInt(el.getAttribute('data-lightbox-index') || '0', 10);
      openLightbox(idx);
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxPrev?.addEventListener('click', () => renderLightbox(activePhotoIdx - 1));
  lightboxNext?.addEventListener('click', () => renderLightbox(activePhotoIdx + 1));

  lightbox?.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && themePopover?.classList.contains('open')) {
      closeThemePopover();
    }
    if (modalEl?.classList.contains('open')) {
      if (e.key === 'Escape') closeModal360();
      if (e.key === 'ArrowLeft') modalViewer?.prev();
      if (e.key === 'ArrowRight') modalViewer?.next();
      return;
    }
    if (!lightbox?.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') renderLightbox(activePhotoIdx - 1);
    if (e.key === 'ArrowRight') renderLightbox(activePhotoIdx + 1);
  });

  // =========================================================
  // Scroll Reveal Animations
  // =========================================================
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }
})();
