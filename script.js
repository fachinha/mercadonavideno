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

/* 4. Nieve patagónica suave y eficiente en Hero y Cartita a Papá Noel (respeta reduced-motion) */
function initSnowfall() {
  const canvases = Array.from(document.querySelectorAll('.snow-canvas'));
  if (canvases.length === 0) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const layers = canvases
    .map((canvas) => {
      const host = canvas.parentElement;
      if (!host) return null;
      const ctx = canvas.getContext('2d');
      const width = (canvas.width = host.clientWidth || window.innerWidth);
      const height = (canvas.height = host.clientHeight || 720);
      const count = width < 640 ? 22 : 42;
      const flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.5 + 1.1,
        vy: Math.random() * 0.65 + 0.35,
        vx: (Math.random() - 0.5) * 0.38,
        phase: Math.random() * Math.PI * 2,
        alpha: Math.random() * 0.48 + 0.22
      }));
      return { canvas, host, ctx, width, height, flakes, visible: true };
    })
    .filter(Boolean);

  if (layers.length === 0) return;

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const layer = layers.find((l) => l.host === entry.target);
        if (layer) layer.visible = entry.isIntersecting;
      });
    });
    layers.forEach((l) => obs.observe(l.host));
  }

  window.addEventListener(
    'resize',
    () => {
      layers.forEach((l) => {
        l.width = l.canvas.width = l.host.clientWidth || window.innerWidth;
        l.height = l.canvas.height = l.host.clientHeight || 720;
      });
    },
    { passive: true }
  );

  function render() {
    for (let j = 0; j < layers.length; j++) {
      const l = layers[j];
      if (!l.visible) continue;
      const { ctx, width, height, flakes } = l;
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

/* 7. Filtros interactivos de la Agenda (16 al 27 de diciembre + Oficios en Vivo) */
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
        const items = block.querySelectorAll('.agenda-row, .oficios-grid');
        let visibleItems = 0;

        items.forEach((item) => {
          const itemCat = item.getAttribute('data-cat') || '';
          const show = cat === 'all' || itemCat.includes(cat);
          item.classList.toggle('hidden-by-filter', !show);
          if (show) visibleItems++;
        });

        block.classList.toggle('hidden-by-filter', visibleItems === 0);
      });
    });
  });
}

/* 8. Directorio real de 128 Emprendimientos del Mercado Navideño Bariloche */
function initMakersDirectory() {
  const grid = document.getElementById('makers-grid');
  const searchInput = document.getElementById('maker-search');
  const filterBtns = document.querySelectorAll('[data-maker-cat]');
  const toggleBtn = document.getElementById('btn-toggle-makers');
  const moreWrap = document.getElementById('makers-more-wrap');
  const countAllEl = document.getElementById('count-all');
  const countIgEl = document.getElementById('count-ig');
  const countDemoEl = document.getElementById('count-demo');

  if (!grid) return;

  const makers = [
    {
      "name": "3 Lunas",
      "ig": "c3lunas"
    },
    {
      "name": "Abecc.o Encuadernaciones",
      "ig": "abecc.o"
    },
    {
      "name": "Ailin",
      "ig": "ailin.deco"
    },
    {
      "name": "Ana Karina Art",
      "ig": "Anakarina_art"
    },
    {
      "name": "Antojos bajo cero",
      "ig": "Antojos_bajo.cero"
    },
    {
      "name": "Anurey",
      "ig": "Anurey"
    },
    {
      "name": "Anyu"
    },
    {
      "name": "Apapacho",
      "ig": "Apa_pa_chos"
    },
    {
      "name": "Arcana",
      "ig": "arcana5626"
    },
    {
      "name": "Arduina",
      "ig": "arduina_blends_de_te"
    },
    {
      "name": "Aromas",
      "ig": "aromasvelasydeco"
    },
    {
      "name": "Authentic_dis",
      "ig": "Autentic_dis"
    },
    {
      "name": "Batmar",
      "ig": "Batmar_cui"
    },
    {
      "name": "Boop Ceramica",
      "ig": "boop_ceramica"
    },
    {
      "name": "By Orianella",
      "ig": "ByOrianella"
    },
    {
      "name": "CAF",
      "ig": "CAF.tejercrochet"
    },
    {
      "name": "Camille Macrame",
      "ig": "camillemacrame",
      "demo": "Macramé"
    },
    {
      "name": "Cerámica nativo",
      "ig": "ceramica_nativo"
    },
    {
      "name": "Cerámica Nené"
    },
    {
      "name": "Ceramique.ra",
      "ig": "ceramique.ra"
    },
    {
      "name": "CHESCO",
      "ig": "chescoaccesorios"
    },
    {
      "name": "CHEUQUIS"
    },
    {
      "name": "Cholita Cerámica",
      "ig": "Cholita.ceramica",
      "demo": "Cerámica"
    },
    {
      "name": "Chun Ceramica",
      "ig": "Chun.ceramica"
    },
    {
      "name": "Cobre",
      "ig": "cobre.bariloche"
    },
    {
      "name": "Cocorita",
      "ig": "cocorita.store"
    },
    {
      "name": "Colores y Pinceles",
      "ig": "colores.pinceles"
    },
    {
      "name": "CORE-CORE"
    },
    {
      "name": "Corina Sosa Arte Textil",
      "ig": "Telarcorina"
    },
    {
      "name": "Cránea cerámica",
      "ig": "cranea_ceramica"
    },
    {
      "name": "Creaciones mágicas del sur",
      "ig": "Creacionesmagucasdelsur_1",
      "demo": "Porcelana fría"
    },
    {
      "name": "Cría Cuervos",
      "demo": "Serigrafía"
    },
    {
      "name": "Daira ideas graficas",
      "ig": "daira_ideasgraficas"
    },
    {
      "name": "Debrom Atelier",
      "ig": "Debrom.Atelier"
    },
    {
      "name": "Deco en Telas"
    },
    {
      "name": "Detelaresbrc",
      "ig": "Detelaresbrc"
    },
    {
      "name": "Dina Vitraux",
      "ig": "Dinavitreaux",
      "demo": "Vitro"
    },
    {
      "name": "Dino",
      "ig": "dino.bariloche"
    },
    {
      "name": "Diseño y Reino"
    },
    {
      "name": "Duendes de la cascada"
    },
    {
      "name": "Düwen Argentina",
      "ig": "duwen_argentina"
    },
    {
      "name": "El cjal de Abuela",
      "ig": "Evarey97"
    },
    {
      "name": "El Roperito de Timi",
      "ig": "elroperitodetimi"
    },
    {
      "name": "Emprendimientos marilu"
    },
    {
      "name": "Entre Cerros baribakery"
    },
    {
      "name": "Entre Madejas y Bigotes",
      "ig": "entre_madejasybigotes"
    },
    {
      "name": "Entre ñires"
    },
    {
      "name": "Fady Patagonia",
      "ig": "fady.patagonia",
      "demo": "Cestería"
    },
    {
      "name": "Gemínidas",
      "ig": "_geminidas"
    },
    {
      "name": "Gingko encuadernación",
      "ig": "gingko.encuadernacion"
    },
    {
      "name": "Guariba",
      "ig": "guariba_deco"
    },
    {
      "name": "GusMia",
      "ig": "gusmiabche"
    },
    {
      "name": "Hapalua Cuadernos",
      "ig": "hapalua_"
    },
    {
      "name": "Hilos de colibri",
      "ig": "Hilosdecolibri.ok"
    },
    {
      "name": "Ilumin-arte",
      "ig": "Ilumin.arte1967"
    },
    {
      "name": "iRupe' Ropitas",
      "ig": "irupe.ropitas"
    },
    {
      "name": "Jardín del alma",
      "ig": "_jardindelalma"
    },
    {
      "name": "Kimelu"
    },
    {
      "name": "Kume pop",
      "ig": "Kume_pop"
    },
    {
      "name": "Kurumi Art",
      "ig": "_kurumi_art"
    },
    {
      "name": "Kyomu",
      "ig": "kyomu_ceramica"
    },
    {
      "name": "La cocina de Inés",
      "ig": "Lacocina.deines"
    },
    {
      "name": "La Malinche Brc",
      "ig": "la_malinche_brc"
    },
    {
      "name": "LAMPARAS ARTESANALES YANI",
      "ig": "yanilamparasartesanales"
    },
    {
      "name": "LAS MARIAS",
      "ig": "Lasmariasdecoarte"
    },
    {
      "name": "LibraCrochet",
      "ig": "Marcela.libra.crochet"
    },
    {
      "name": "Lucia pinda desing home"
    },
    {
      "name": "Luna Feliz",
      "ig": "Lunafeliz.textil",
      "demo": "Fieltro"
    },
    {
      "name": "Lupino atelier",
      "ig": "Lupinoatelier"
    },
    {
      "name": "Made in Nosotras",
      "demo": "Mosaiquismo y Cuero"
    },
    {
      "name": "Magia Blanca",
      "ig": "magiablancadeco"
    },
    {
      "name": "Magia de hilo",
      "ig": "Magiiadehilo"
    },
    {
      "name": "Manos artesanas",
      "ig": "manosartesanasbrc"
    },
    {
      "name": "Manualidades Del Trébol",
      "ig": "Manualidades_el_trebol"
    },
    {
      "name": "Mapulem"
    },
    {
      "name": "Maquillaje artístico rie",
      "ig": "Rie.artistico"
    },
    {
      "name": "Mar Papelería",
      "ig": "Mar_papeleria_creativa",
      "demo": "Encuadernación"
    },
    {
      "name": "Marili canole",
      "ig": "marilicanole_marinachambi"
    },
    {
      "name": "Mece Cerámica",
      "ig": "mece.ceramica"
    },
    {
      "name": "Melewe",
      "ig": "_melewe_"
    },
    {
      "name": "Mia Lumine Art",
      "ig": "mia.lumine.art"
    },
    {
      "name": "Misaki Mei",
      "ig": "Misakimei.cuadernos"
    },
    {
      "name": "MUNDO PATITAS",
      "ig": "Mundopatitas.ok"
    },
    {
      "name": "Naipes patagónicos",
      "ig": "naipespatagonicos"
    },
    {
      "name": "Nara.decoo",
      "ig": "Nara.decoo"
    },
    {
      "name": "NB Cerámica",
      "ig": "nb.ceramica"
    },
    {
      "name": "Nehuenblue",
      "ig": "nehuenblue.brc"
    },
    {
      "name": "Newen Patagonia",
      "ig": "Newenpatagoniabariloche"
    },
    {
      "name": "Nido de cosas",
      "ig": "Nido.de.cosas"
    },
    {
      "name": "Oliberta",
      "ig": "Oliberta.Deco"
    },
    {
      "name": "ONA",
      "ig": "ona.brc.ceramica"
    },
    {
      "name": "Pabilos Patagonicos"
    },
    {
      "name": "Paopa"
    },
    {
      "name": "Papeleria Atha",
      "ig": "Papeleriaatha"
    },
    {
      "name": "Pequeñas huellas",
      "ig": "peque26huellas"
    },
    {
      "name": "Pequeños amigurumis",
      "ig": "Peque.amigurumis"
    },
    {
      "name": "Pétalo Sureños"
    },
    {
      "name": "Plop Style",
      "ig": "plop.style"
    },
    {
      "name": "POUSSIN",
      "ig": "poussin_milena"
    },
    {
      "name": "QUETROS",
      "ig": "QUETROS"
    },
    {
      "name": "Quilimbay",
      "ig": "Quilimbay_textil"
    },
    {
      "name": "Ricas recetas patagonicas"
    },
    {
      "name": "Rico y Natural",
      "ig": "Ricoynaturalbari"
    },
    {
      "name": "Rincón Muma",
      "ig": "rincon.muma"
    },
    {
      "name": "RITUS CERAMICA",
      "ig": "RITUSBARILOCHE"
    },
    {
      "name": "Rochi crochets",
      "ig": "rochi.crochets"
    },
    {
      "name": "Sahumos del Bosque",
      "ig": "sahumosdelbosque"
    },
    {
      "name": "Sakura amigurumis"
    },
    {
      "name": "Sakura Shop",
      "ig": "SakuraShopbrc"
    },
    {
      "name": "Salta la Luna",
      "ig": "Salta_laluna"
    },
    {
      "name": "Sanjo Costura"
    },
    {
      "name": "Stella Maris"
    },
    {
      "name": "TALITHA",
      "ig": "Talitha.brc"
    },
    {
      "name": "TAN TAURO",
      "ig": "soytantauro"
    },
    {
      "name": "Te-La-Juego",
      "ig": "te.la.juego"
    },
    {
      "name": "Tejidos El Quintral",
      "ig": "quintral_tejidos"
    },
    {
      "name": "Tierra maansa"
    },
    {
      "name": "Tupac",
      "ig": "tupac.peques.amigurumis"
    },
    {
      "name": "U Cerámicas Bariloche"
    },
    {
      "name": "Uma accesorios de diseño",
      "ig": "UMA_BRC"
    },
    {
      "name": "Univuri",
      "ig": "Uni_vuri",
      "demo": "Tejido + Tejetón"
    },
    {
      "name": "Valles y Montañas",
      "ig": "vymorigami"
    },
    {
      "name": "Velas leo",
      "ig": "Velas.leo.1968"
    },
    {
      "name": "Viento Azul tejidos",
      "ig": "vientoazultejidos"
    },
    {
      "name": "Viva La Pepa Tejidos Coloridos",
      "ig": "vivalapepatejidos"
    },
    {
      "name": "Witral",
      "ig": "witral_brc"
    },
    {
      "name": "Yepan"
    },
    {
      "name": "Zuny tejidos artesanales"
    }
  ];

  const normalize = (str) =>
    (str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

  const escapeHtml = (str) =>
    String(str || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const igTotal = makers.filter((m) => Boolean(m.ig)).length;
  const demoTotal = makers.filter((m) => Boolean(m.demo)).length;

  if (countAllEl) countAllEl.textContent = String(makers.length);
  if (countIgEl) countIgEl.textContent = String(igTotal);
  if (countDemoEl) countDemoEl.textContent = String(demoTotal);

  let activeFilter = 'all';
  let query = '';
  let expanded = false;
  const INITIAL_LIMIT = 24;

  const igSvg = `<svg class="maker-ig-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`;

  const renderMakers = () => {
    const normQuery = normalize(query);
    const filtered = makers.filter((m) => {
      const matchFilter =
        activeFilter === 'all' ||
        (activeFilter === 'ig' && Boolean(m.ig)) ||
        (activeFilter === 'demo' && Boolean(m.demo));
      const haystack = normalize(`${m.name} ${m.ig || ''} ${m.demo || ''}`);
      const matchQuery = !normQuery || haystack.includes(normQuery);
      return matchFilter && matchQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="makers-empty">No encontramos emprendimientos con esa búsqueda. Probá con otro nombre o palabra clave.</div>`;
      moreWrap.style.display = 'none';
      return;
    }

    const isFiltering = activeFilter !== 'all' || query.length > 0;
    const visible = expanded || isFiltering ? filtered : filtered.slice(0, INITIAL_LIMIT);

    grid.innerHTML = visible
      .map((m) => {
        const safeName = escapeHtml(m.name);
        const safeHandle = m.ig ? escapeHtml(m.ig) : '';
        const demoMarkup = m.demo ? `<span class="maker-demo-tag">Oficio en vivo · ${escapeHtml(m.demo)}</span>` : '';
        const subLine = safeHandle
          ? `<span class="maker-cat">@${safeHandle}</span>`
          : `<span class="maker-cat">Stand en Puerto San Carlos</span>`;

        if (m.ig) {
          const url = `https://www.instagram.com/${encodeURIComponent(m.ig)}/`;
          return `
            <a class="maker-card maker-card-link" href="${url}" target="_blank" rel="noopener noreferrer" aria-label="Visitar Instagram de ${safeName}">
              <div class="maker-name">
                <span>${safeName}</span>
                ${igSvg}
              </div>
              ${subLine}
              ${demoMarkup}
            </a>
          `;
        }

        return `
          <article class="maker-card">
            <div class="maker-name">
              <span>${safeName}</span>
            </div>
            ${subLine}
            ${demoMarkup}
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
    query = e.target.value.trim();
    renderMakers();
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-maker-cat') || 'all';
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

/* 9. Postal interactiva a Papá Noel + Carrusel Navideño Continuo de Cartitas Reales */
function initSantaPostcard() {
  const form = document.getElementById('santa-form');
  const nameInput = document.getElementById('wish-name');
  const textInput = document.getElementById('wish-text');
  const charLeft = document.getElementById('char-left');
  const feedback = document.getElementById('form-feedback');
  const track = document.getElementById('wishes-track');
  const toggleBtn = document.getElementById('wishes-toggle');

  if (!form || !track) return;

  const STORAGE_KEY = 'mercado_navideno_wishes_2026';

  const realLetters = [
    {
      name: 'Mateo',
      wish: '¡Hola Papá Noel! Este año quiero dos sobres de cartas Pokémon y deseo que todos sean felices.'
    },
    {
      name: 'Gaspar',
      wish: 'Quiero Minecraft, medias de Among Us y Plantas vs. Zombies.'
    },
    {
      name: 'Abril',
      wish: 'Querido Papá Noel, este año aprendí muchas figuras en patín. ¿Te puedo pedir unos lápices de colores y muchas horas de juego?'
    },
    {
      name: 'Tomás (perro)',
      wish: 'Kiero jugetes.'
    },
    {
      name: 'Elu',
      wish: 'Querido Papá Noel, quiero una pelota y la Play 5.'
    },
    {
      name: 'Victoria',
      wish: 'Deseo que todos los niños sean felices y disfruten con sus familias.'
    },
    {
      name: 'Juan',
      wish: '¡Quiero muchos regalos y ver a Papá Noel en el puerto!'
    },
    {
      name: 'Germán',
      wish: 'Feliz Navidad, quiero un robot de Mazinger.'
    },
    {
      name: 'Sofía',
      wish: 'Para esta Navidad quiero mucho amor para mi familia, especialmente para mi mamita, mi abuela, mi abuelo y mis tíos que amo mucho. ¡Gracias por todo!'
    },
    {
      name: 'Fotsi',
      wish: 'Quiero la Play 5 con el GTA 6.'
    },
    {
      name: 'Sharai',
      wish: 'Querido Papá Noel, yo quiero para estas Navidades estar feliz y pasarla hermoso.'
    },
    {
      name: 'Rita',
      wish: 'Siempre soñé llevar a mis hijos a pasar una Navidad en Bariloche. Lo único que pido es que sean felices y que reine el amor, la unión y la paz.'
    },
    {
      name: 'Thiago',
      wish: 'Esta Navidad deseo pasarla como cuando era pequeño, volver a sentir esa magia y tal vez algún manga de regalo.'
    },
    {
      name: 'Patricia',
      wish: 'Esta Navidad deseo mucho amor y poder celebrar con una linda cena en familia en Bariloche.'
    }
  ];

  const escapeHtml = (str) =>
    String(str || '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  const loadSaved = () => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  };

  let allLetters = [...loadSaved().reverse(), ...realLetters];

  const stampSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" aria-hidden="true"><polygon points="12 3 18 13 14.5 13 19 20 5 20 9.5 13 6 13 12 3" fill="#9BCA34"/><circle cx="12" cy="3.5" r="2" fill="#FFD166"/></svg>`;
  const starSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="#F4A922" aria-hidden="true"><path d="M12 2L14.5 9.2L22 9.5L16 14.1L18.2 21.5L12 17.1L5.8 21.5L8 14.1L2 9.5L9.5 9.2L12 2Z"/></svg>`;

  const buildCardHtml = (item, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return `
      <article class="wish-card">
        <div class="wish-airmail-top" aria-hidden="true"></div>
        <div class="wish-body">
          <div class="wish-meta-top">
            <span class="wish-postmark">BARILOCHE · CARTA N° ${num}</span>
            <span class="wish-stamp" aria-hidden="true">${stampSvg}</span>
          </div>
          <p class="wish-quote">“${escapeHtml(item.wish)}”</p>
          <div class="wish-footer">
            <span class="wish-author">— ${escapeHtml(item.name)}</span>
            ${starSvg}
          </div>
        </div>
      </article>
    `;
  };

  const renderMarquee = () => {
    const cardsHtml = allLetters.map((item, idx) => buildCardHtml(item, idx)).join('');
    track.innerHTML = `
      <div class="wishes-group">${cardsHtml}</div>
      <div class="wishes-group" aria-hidden="true">${cardsHtml}</div>
    `;
  };

  renderMarquee();

  /* Botón pausar / reanudar carrusel */
  toggleBtn?.addEventListener('click', () => {
    const paused = track.classList.toggle('is-paused');
    toggleBtn.setAttribute('aria-pressed', String(paused));
    const label = toggleBtn.querySelector('span');
    if (label) label.textContent = paused ? 'Reanudar carrusel' : 'Pausar carrusel';
  });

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
    feedback.textContent = '¡Tu cartita ya se sumó al carrusel navideño de Bariloche!';

    allLetters = [{ name, wish }, ...allLetters];
    renderMarquee();

    try {
      const saved = loadSaved();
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
}
