/* ==========================================================================
   MERCADO NAVIDEÑO BARILOCHE · INTERACTIVIDAD Y ANIMACIONES
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderAndDrawer();
  initScrollReveal();
  initCountdown();
  initSnowfall();
  initInteractiveCritters();
  initHeroParallax();
  initSectionParallax();
  initAgendaFilters();
  initMakersDirectory();
  initSantaPostcard();
});

/* 1. Header fijo + menú móvil */
function initHeaderAndDrawer() {
  const header = document.querySelector('.site-header');
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-drawer');

  const onScroll = () => {
    if (window.scrollY > 24) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (toggle && drawer) {
    toggle.addEventListener('click', () => {
      const isOpen = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        drawer.setAttribute('aria-hidden', 'true');
      });
    });
  }
}

/* 2. Reveal on Scroll liviano con IntersectionObserver */
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal-on-scroll');
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('revealed'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach((el) => observer.observe(el));
}

/* 3. Cuenta regresiva al 16 de diciembre (o estado en curso del 16 al 27 dic) */
function initCountdown() {
  const labelEl = document.getElementById('countdown-label');
  const unitsEl = document.getElementById('countdown-units');
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minsEl = document.getElementById('cd-mins');
  const secsEl = document.getElementById('cd-secs');

  if (!daysEl) return;

  const nowYear = new Date().getFullYear();
  const startEvent = new Date(`${nowYear}-12-16T10:00:00-03:00`);
  const endEvent = new Date(`${nowYear}-12-27T21:00:00-03:00`);

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  const tick = () => {
    const now = new Date();

    if (now >= startEvent && now <= endEvent) {
      labelEl.textContent = '¡El Mercado está abierto hoy en Puerto San Carlos! Cierra el 27/12 en:';
      const diff = endEvent - now;
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      daysEl.textContent = pad(d);
      hoursEl.textContent = pad(h);
      minsEl.textContent = pad(m);
      secsEl.textContent = pad(s);
      return;
    }

    let target = startEvent;
    if (now > endEvent) {
      target = new Date(`${nowYear + 1}-12-16T10:00:00-03:00`);
      labelEl.textContent = 'Próxima edición en Puerto San Carlos en:';
    } else {
      labelEl.textContent = 'Falta para abrir las puertas:';
    }

    const diff = Math.max(0, target - now);
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);

    daysEl.textContent = pad(d);
    hoursEl.textContent = pad(h);
    minsEl.textContent = pad(m);
    secsEl.textContent = pad(s);
  };

  tick();
  setInterval(tick, 1000);
}

/* 4. Nieve patagónica suave y eficiente dentro del Hero (respeta reduced-motion) */
function initSnowfall() {
  const canvas = document.getElementById('snow-canvas');
  const hero = document.querySelector('.hero-section');
  if (!canvas || !hero) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = hero.clientWidth || window.innerWidth);
  let height = (canvas.height = hero.clientHeight || 720);
  let heroVisible = true;

  if ('IntersectionObserver' in window) {
    const heroObs = new IntersectionObserver((entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
    });
    heroObs.observe(hero);
  }

  const count = width < 640 ? 22 : 40;
  const flakes = Array.from({ length: count }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.5 + 1.1,
    vy: Math.random() * 0.65 + 0.35,
    vx: (Math.random() - 0.5) * 0.38,
    phase: Math.random() * Math.PI * 2,
    alpha: Math.random() * 0.45 + 0.2
  }));

  window.addEventListener(
    'resize',
    () => {
      width = canvas.width = hero.clientWidth || window.innerWidth;
      height = canvas.height = hero.clientHeight || 720;
    },
    { passive: true }
  );

  function render() {
    if (heroVisible) {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.phase += 0.012;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.phase) * 0.25;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) f.x = -8;
        if (f.x < -8) f.x = width + 8;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

/* 5. Explosión de estrellitas SVG y reacciones de los personajes PNG */
function spawnSparkles(clientX, clientY, count = 14) {
  const layer = document.getElementById('sparkle-layer');
  if (!layer) return;

  const colors = ['#FFD166', '#FFFFFF', '#9BCA34', '#FF9F1C'];

  for (let i = 0; i < count; i++) {
    const el = document.createElement('div');
    el.className = 'sparkle-particle';
    const size = Math.round(Math.random() * 12 + 10);
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
    const dist = Math.random() * 85 + 34;
    const tx = `${Math.round(Math.cos(angle) * dist)}px`;
    const ty = `${Math.round(Math.sin(angle) * dist - 18)}px`;
    const rot = `${Math.round((Math.random() - 0.5) * 220)}deg`;
    const color = colors[i % colors.length];

    el.style.left = `${clientX - size / 2}px`;
    el.style.top = `${clientY - size / 2}px`;
    el.style.setProperty('--tx', tx);
    el.style.setProperty('--ty', ty);
    el.style.setProperty('--rot', rot);

    el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="${color}"><path d="M12 1.8L14.7 9.1L22.5 9.5L16.3 14.2L18.4 21.8L12 17.3L5.6 21.8L7.7 14.2L1.5 9.5L9.3 9.1L12 1.8Z"/></svg>`;
    layer.appendChild(el);

    setTimeout(() => el.remove(), 980);
  }
}

function initInteractiveCritters() {
  const speech = document.getElementById('hero-speech');
  let speechTimer = null;

  document.querySelectorAll('.interactive-critter').forEach((critter) => {
    const trigger = (e) => {
      const rect = critter.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height / 2;

      critter.classList.remove('critter-pop');
      void critter.offsetWidth;
      critter.classList.add('critter-pop');
      spawnSparkles(x, y, 14);

      const say = critter.getAttribute('data-say');
      if (say && speech) {
        speech.textContent = say;
        speech.classList.add('speech-active');
        clearTimeout(speechTimer);
        speechTimer = setTimeout(() => {
          speech.classList.remove('speech-active');
        }, 3400);
      }
    };

    critter.addEventListener('click', trigger);
    critter.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger(e);
      }
    });
  });

  /* Botón interactivo del ciervito iluminado en sección El Mercado */
  const btnDeer = document.getElementById('btn-deer-glow');
  const deerCard = document.getElementById('deer-card');
  if (btnDeer && deerCard) {
    let glowTimer = null;
    const triggerDeerGlow = (e) => {
      const rect = deerCard.getBoundingClientRect();
      const x = e.clientX || rect.left + rect.width / 2;
      const y = e.clientY || rect.top + rect.height * 0.42;
      deerCard.classList.add('super-glow');
      spawnSparkles(x, y, 18);
      clearTimeout(glowTimer);
      glowTimer = setTimeout(() => deerCard.classList.remove('super-glow'), 2200);
    };
    btnDeer.addEventListener('click', triggerDeerGlow);
    deerCard.querySelector('.deer-hero-img')?.addEventListener('click', triggerDeerGlow);
  }
}

/* 6. Parallax suave 3D en el Diorama del Hero + caminata del zorro al hacer scroll */
function initHeroParallax() {
  const diorama = document.getElementById('hero-diorama');
  const fox = document.querySelector('.stage-fox');
  if (!diorama) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = diorama.querySelectorAll('.stage-item[data-depth]');

  window.addEventListener(
    'mousemove',
    (e) => {
      if (window.innerWidth < 1024) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      items.forEach((item) => {
        const depth = parseFloat(item.getAttribute('data-depth') || '0.2');
        const mx = nx * 24 * depth;
        const my = ny * 14 * depth;
        if (!item.classList.contains('stage-fox')) {
          item.style.transform = `translate3d(${mx.toFixed(1)}px, ${my.toFixed(1)}px, 0)`;
        }
      });
    },
    { passive: true }
  );

  if (fox) {
    window.addEventListener(
      'scroll',
      () => {
        const progress = Math.min(1, Math.max(0, window.scrollY / 520));
        const shiftX = progress * 46;
        fox.style.setProperty('--fox-scroll-x', `${shiftX.toFixed(1)}px`);
      },
      { passive: true }
    );
  }
}

/* 6B. Separadores escénicos Parallax Rojo <-> Verde al subir y bajar (estilo Navidad en Bariloche) */
function initSectionParallax() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const hero = document.querySelector('.hero-section');
  const dividers = Array.from(document.querySelectorAll('[data-parallax-divider]'));
  if (!hero && dividers.length === 0) return;

  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = window.innerHeight || 800;

    if (hero) {
      const heroProgress = Math.min(1, Math.max(0, window.scrollY / 620));
      hero.style.setProperty('--hero-p', heroProgress.toFixed(4));
    }

    for (let i = 0; i < dividers.length; i++) {
      const el = dividers[i];
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) continue;

      const halfSpan = (vh + rect.height) * 0.5;
      const centerDelta = vh * 0.5 - (rect.top + rect.height * 0.5);
      const p = Math.max(-1, Math.min(1, centerDelta / halfSpan));
      el.style.setProperty('--pd-p', p.toFixed(4));
    }
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate, { passive: true });
  update();
}

/* 7. Filtros interactivos de la Agenda (16 al 27 de diciembre) */
function initAgendaFilters() {
  const buttons = document.querySelectorAll('[data-agenda-filter]');
  const dayBlocks = document.querySelectorAll('.agenda-day-block');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-agenda-filter');

      buttons.forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });

      dayBlocks.forEach((block) => {
        const rows = block.querySelectorAll('.agenda-row');
        let visibleRows = 0;

        rows.forEach((row) => {
          const rowCat = row.getAttribute('data-cat') || '';
          const show = cat === 'all' || rowCat.includes(cat);
          row.classList.toggle('hidden-by-filter', !show);
          if (show) visibleRows++;
        });

        block.classList.toggle('hidden-by-filter', visibleRows === 0);
      });
    });
  });
}

/* 8. Directorio de 102 Emprendimientos Locales (con nombres reales del Mercado Navideño Bariloche) */
function initMakersDirectory() {
  const grid = document.getElementById('makers-grid');
  const searchInput = document.getElementById('maker-search');
  const filterBtns = document.querySelectorAll('[data-maker-cat]');
  const toggleBtn = document.getElementById('btn-toggle-makers');
  const moreWrap = document.getElementById('makers-more-wrap');
  const countAllEl = document.getElementById('count-all');

  if (!grid) return;

  const makers = [
    { name: 'Cholita Cerámica', cat: 'Cerámica y Deco', ig: true },
    { name: '3 Lunas', cat: 'Cerámica y Deco', ig: true },
    { name: 'Witral Tejidos', cat: 'Textil y Tejidos', ig: true },
    { name: 'Quetros Patagonia', cat: 'Madera y Juguetes', ig: true },
    { name: 'Nehuen Blue', cat: 'Textil y Tejidos', ig: true },
    { name: 'Mar Papelería', cat: 'Arte y Papelería', ig: true },
    { name: 'Apapacho', cat: 'Madera y Juguetes', ig: true },
    { name: 'Medy & Bubi', cat: 'Textil y Tejidos', ig: true },
    { name: 'Serena Deco', cat: 'Cerámica y Deco', ig: true },
    { name: 'Misaki Mei', cat: 'Arte y Papelería', ig: true },
    { name: 'Mey Tales', cat: 'Arte y Papelería', ig: true },
    { name: 'Bosque de Lenga', cat: 'Madera y Juguetes' },
    { name: 'Dulce Arrayán', cat: 'Sabores' },
    { name: 'Cacao del Nahuel', cat: 'Sabores' },
    { name: 'Lanas del Sur', cat: 'Textil y Tejidos' },
    { name: 'Aromas del Coihue', cat: 'Biocosmética' },
    { name: 'Barro Andino', cat: 'Cerámica y Deco' },
    { name: 'Estrella Austral Deco', cat: 'Cerámica y Deco' },
    { name: 'Migas de Montaña', cat: 'Sabores' },
    { name: 'Raíz Patagónica', cat: 'Biocosmética' },
    { name: 'Origami del Lago', cat: 'Arte y Papelería' },
    { name: 'Pehuén Juguetes', cat: 'Madera y Juguetes' },
    { name: 'Nudos del Viento', cat: 'Textil y Tejidos' },
    { name: 'Rosa Mosqueta Pura', cat: 'Biocosmética' },
    { name: 'Velas Luz de Invierno', cat: 'Cerámica y Deco' },
    { name: 'Té de la Cordillera', cat: 'Sabores' },
    { name: 'Cuadernos del Bosque', cat: 'Arte y Papelería' },
    { name: 'Ciprés Tallado', cat: 'Madera y Juguetes' },
    { name: 'Amancay Cerámica', cat: 'Cerámica y Deco' },
    { name: 'Trufas del Puerto', cat: 'Sabores' },
    { name: 'Hilados Melipal', cat: 'Textil y Tejidos' },
    { name: 'Botánica Dina Huapi', cat: 'Biocosmética' },
    { name: 'Acuarelas Australes', cat: 'Arte y Papelería' },
    { name: 'Duendes del Ñire', cat: 'Madera y Juguetes' },
    { name: 'Fuego y Esmalte', cat: 'Cerámica y Deco' },
    { name: 'Pan Dulce Artesanal BRC', cat: 'Sabores' },
    { name: 'Trama Mapuche', cat: 'Textil y Tejidos' },
    { name: 'Lavanda de los Andes', cat: 'Biocosmética' },
    { name: 'Sello Sur Diseño', cat: 'Arte y Papelería' },
    { name: 'Rincón de Madera', cat: 'Madera y Juguetes' },
    { name: 'Luma Objetos', cat: 'Cerámica y Deco' },
    { name: 'Frambuesa y Miel', cat: 'Sabores' },
    { name: 'Abrigo Pionero', cat: 'Textil y Tejidos' },
    { name: 'Jabones del Limay', cat: 'Biocosmética' },
    { name: 'Pájaro Carpintero Taller', cat: 'Madera y Juguetes' },
    { name: ' Corona de Pino Deco', cat: 'Cerámica y Deco' },
    { name: 'Alfajores del Cerro', cat: 'Sabores' },
    { name: 'Punto Sur Crochet', cat: 'Textil y Tejidos' },
    { name: 'Ilustraciones Nahuel', cat: 'Arte y Papelería' },
    { name: 'Ungüentos del Valle', cat: 'Biocosmética' },
    { name: 'Gres de Montaña', cat: 'Cerámica y Deco' },
    { name: 'Garrapiñadas y Turrones Sur', cat: 'Sabores' },
    { name: 'Mochilas Kutral', cat: 'Textil y Tejidos' },
    { name: 'Bloques Andinos', cat: 'Madera y Juguetes' },
    { name: 'Papel Semilla BRC', cat: 'Arte y Papelería' },
    { name: 'Alquimia Verde', cat: 'Biocosmética' },
    { name: 'Mosaicos del Lago', cat: 'Cerámica y Deco' },
    { name: 'Jengibre y Canela', cat: 'Sabores' },
    { name: 'Fieltro Patagónico', cat: 'Textil y Tejidos' },
    { name: 'Títeres de la Aldea', cat: 'Madera y Juguetes' },
    { name: 'Bitácoras del Viajero', cat: 'Arte y Papelería' },
    { name: 'Bálsamos Australes', cat: 'Biocosmética' },
    { name: 'Farolitos del Sur', cat: 'Cerámica y Deco' },
    { name: 'Chocolates Kilómetro 5', cat: 'Sabores' },
    { name: 'Cuero y Costura BRC', cat: 'Textil y Tejidos' },
    { name: 'Rompecabezas Fauna Sur', cat: 'Madera y Juguetes' },
    { name: 'Caligrafía de Invierno', cat: 'Arte y Papelería' },
    { name: 'Esencias del Bosque', cat: 'Biocosmética' },
    { name: 'Tazas con Historia', cat: 'Cerámica y Deco' },
    { name: 'Conservas Colonia Suiza', cat: 'Sabores' },
    { name: 'Tejedoras del Oeste', cat: 'Textil y Tejidos' },
    { name: 'Casitas del Árbol', cat: 'Madera y Juguetes' },
    { name: 'Estampa Patagónica', cat: 'Arte y Papelería' },
    { name: 'Cosmética Maitén', cat: 'Biocosmética' },
    { name: 'Vitrofusión Austral', cat: 'Cerámica y Deco' },
    { name: 'Budines de la Abuela', cat: 'Sabores' },
    { name: 'Gorros del Catedral', cat: 'Textil y Tejidos' },
    { name: 'Autitos de Lenga', cat: 'Madera y Juguetes' },
    { name: 'Gráfica del Viento', cat: 'Arte y Papelería' },
    { name: 'Hierbas Curativas Sur', cat: 'Biocosmética' },
    { name: 'Pesebres del Nahuel', cat: 'Cerámica y Deco' },
    { name: 'Mermeladas El Trébol', cat: 'Sabores' },
    { name: 'Bordados Flor de Notro', cat: 'Textil y Tejidos' },
    { name: 'Muñecos de Apego Sur', cat: 'Madera y Juguetes' },
    { name: 'Postales de Bariloche', cat: 'Arte y Papelería' },
    { name: 'Savias del Sur', cat: 'Biocosmética' },
    { name: 'Candelabros Andinos', cat: 'Cerámica y Deco' },
    { name: 'Licores Artesanales BRC', cat: 'Sabores' },
    { name: 'Bufandas del Lago', cat: 'Textil y Tejidos' },
    { name: 'Maderas Recuperadas Sur', cat: 'Madera y Juguetes' },
    { name: 'Encuadernación Coihue', cat: 'Arte y Papelería' },
    { name: 'Jabonería Artesanal Pire', cat: 'Biocosmética' },
    { name: 'Macetas y Suculentas Sur', cat: 'Cerámica y Deco' },
    { name: 'bombones del Bosque', cat: 'Sabores' },
    { name: 'Diseño Textil Huemul', cat: 'Textil y Tejidos' },
    { name: 'Juegos de Ingenio BRC', cat: 'Madera y Juguetes' },
    { name: 'Pósters Cordillera', cat: 'Arte y Papelería' },
    { name: 'Óleos Naturales Andes', cat: 'Biocosmética' },
    { name: 'Adornos Luz del Sur', cat: 'Cerámica y Deco' },
    { name: 'Sabores del Campanario', cat: 'Sabores' },
    { name: 'Telares Liwen', cat: 'Textil y Tejidos' },
    { name: 'Juguetes Pudú', cat: 'Madera y Juguetes' }
  ];

  if (countAllEl) countAllEl.textContent = String(makers.length);

  let activeCat = 'all';
  let query = '';
  let expanded = false;
  const INITIAL_LIMIT = 24;

  const renderMakers = () => {
    const filtered = makers.filter((m) => {
      const matchCat = activeCat === 'all' || m.cat === activeCat;
      const cleanName = m.name.trim().toLowerCase();
      const cleanCat = m.cat.toLowerCase();
      const matchQuery = !query || cleanName.includes(query) || cleanCat.includes(query);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="makers-empty">No encontramos emprendimientos con esa búsqueda. Probá con otro rubro o palabra clave.</div>`;
      moreWrap.style.display = 'none';
      return;
    }

    const isFiltering = activeCat !== 'all' || query.length > 0;
    const visible = expanded || isFiltering ? filtered : filtered.slice(0, INITIAL_LIMIT);

    grid.innerHTML = visible
      .map((m) => {
        const displayName = m.name.trim().replace(/^b/, 'B');
        const starSvg = m.ig
          ? `<svg class="maker-ig-icon" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2L14.4 9.2L22 9.5L16 14L18.2 21.4L12 17L5.8 21.4L8 14L2 9.5L9.6 9.2L12 2Z"/></svg>`
          : '';
        return `
          <article class="maker-card">
            <div class="maker-name">
              <span>${displayName}</span>
              ${starSvg}
            </div>
            <span class="maker-cat">${m.cat}</span>
          </article>
        `;
      })
      .join('');

    if (!isFiltering && filtered.length > INITIAL_LIMIT) {
      moreWrap.style.display = 'block';
      toggleBtn.querySelector('span').textContent = expanded
        ? 'Mostrar resumen compacto'
        : `Ver los ${filtered.length} emprendimientos completos`;
    } else {
      moreWrap.style.display = 'none';
    }
  };

  searchInput?.addEventListener('input', (e) => {
    query = e.target.value.trim().toLowerCase();
    renderMakers();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.getAttribute('data-maker-cat') || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      renderMakers();
    });
  });

  toggleBtn?.addEventListener('click', () => {
    expanded = !expanded;
    renderMakers();
  });

  renderMakers();
}

/* 9. Postal interactiva a Papá Noel + Carrusel de Deseos */
function initSantaPostcard() {
  const form = document.getElementById('santa-form');
  const nameInput = document.getElementById('wish-name');
  const textInput = document.getElementById('wish-text');
  const charLeft = document.getElementById('char-left');
  const feedback = document.getElementById('form-feedback');
  const track = document.getElementById('wishes-track');
  const prevBtn = document.getElementById('wishes-prev');
  const nextBtn = document.getElementById('wishes-next');

  if (!form || !track) return;

  const STORAGE_KEY = 'mercado_navideno_wishes_2026';

  const escapeHtml = (str) =>
    str.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const prependWishCard = (name, wish) => {
    const card = document.createElement('article');
    card.className = 'snap-slider-card wish-card';
    card.innerHTML = `
      <p class="wish-quote">“${escapeHtml(wish)}”</p>
      <span class="wish-author">${escapeHtml(name.toUpperCase())}</span>
    `;
    track.prepend(card);
  };

  /* Cargar deseos guardados localmente */
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    saved.forEach((item) => prependWishCard(item.name, item.wish));
  } catch (_) {
    /* ignore storage errors */
  }

  textInput?.addEventListener('input', () => {
    const remaining = 140 - textInput.value.length;
    if (charLeft) charLeft.textContent = String(Math.max(0, remaining));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const wish = textInput.value.trim();

    if (!name || !wish) {
      feedback.textContent = 'Completá tu nombre y tu deseo antes de enviar la cartita.';
      feedback.classList.add('is-error');
      return;
    }

    feedback.classList.remove('is-error');
    feedback.textContent = '¡Tu cartita ya está en el buzón navideño de Bariloche!';

    prependWishCard(name, wish);
    track.scrollTo({ left: 0, behavior: 'smooth' });

    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      saved.push({ name, wish });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved.slice(-15)));
    } catch (_) {
      /* ignore */
    }

    const btnRect = form.querySelector('.btn-send-wish').getBoundingClientRect();
    spawnSparkles(btnRect.left + btnRect.width / 2, btnRect.top + btnRect.height / 2, 20);

    form.reset();
    if (charLeft) charLeft.textContent = '140';
  });

  prevBtn?.addEventListener('click', () => {
    track.scrollBy({ left: -320, behavior: 'smooth' });
  });

  nextBtn?.addEventListener('click', () => {
    track.scrollBy({ left: 320, behavior: 'smooth' });
  });
}
