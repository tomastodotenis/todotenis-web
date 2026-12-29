(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var WHATSAPP = CFG.WHATSAPP || '5492915088585';
  var MAX_NOVEDADES = CFG.MAX_NOVEDADES || 8;
  var ORDEN_CATEGORIAS = ['running', 'trail', 'tenis', 'padel', 'hockey', 'futbol', 'basquet', 'natacion', 'outdoor', 'deportivo', 'urbano', 'calzado de verano', 'accesorios'];
  // Cómo se muestra el nombre de la carpeta (para corregir tildes sin renombrar en Drive).
  var NOMBRES_LINDOS = { padel: 'Pádel', futbol: 'Fútbol', basquet: 'Básquet', natacion: 'Natación', voley: 'Vóley' };
  // Íconos por deporte (trazos SVG de 24x24). Una categoría nueva sin ícono usa 'otro'.
  var ICONOS = {
    todos: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    running: '<circle cx="14" cy="4.5" r="1.8"/><path d="M9 20l3-5 3 2v5"/><path d="M7 12l3-4 4 1 2 3h3"/><path d="M12 15l-1-4"/>',
    trail: '<path d="M3 19l6-10 4 6 2-3 6 7z"/><path d="M9 9l1.5 2.5"/>',
    tenis: '<circle cx="12" cy="12" r="8"/><path d="M5.5 7.5c3 1.5 4.5 3.5 4.5 4.5s-1.5 3-4.5 4.5"/><path d="M18.5 7.5c-3 1.5-4.5 3.5-4.5 4.5s1.5 3 4.5 4.5"/>',
    padel: '<rect x="6" y="2.5" width="11" height="12" rx="5.5"/><path d="M11.5 14.5v3"/><path d="M10 17.5h3v4h-3z"/><circle cx="10" cy="7" r=".6"/><circle cx="13" cy="7" r=".6"/><circle cx="11.5" cy="10" r=".6"/>',
    hockey: '<path d="M15 3l-6 14a3 3 0 0 1-3 2H4"/><circle cx="18" cy="18" r="2"/>',
    futbol: '<circle cx="12" cy="12" r="8"/><path d="M12 8l3 2.2-1.1 3.6h-3.8L9 10.2z"/><path d="M12 4v4M15 10.2l4-1.5M13.9 13.8l2.4 3.4M10.1 13.8l-2.4 3.4M9 10.2L5 8.7"/>',
    basquet: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4v16"/><path d="M6.3 6.3c2.5 2.5 2.5 8.9 0 11.4M17.7 6.3c-2.5 2.5-2.5 8.9 0 11.4"/>',
    natacion: '<path d="M3 15c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/><path d="M3 19c1.5 0 1.5-1 3-1s1.5 1 3 1 1.5-1 3-1 1.5 1 3 1 1.5-1 3-1 1.5 1 3 1"/><circle cx="16" cy="6" r="1.8"/><path d="M6 12l4-4 3 2"/>',
    outdoor: '<path d="M12 3l-6 9h3l-4 6h14l-4-6h3z"/><path d="M12 18v3"/>',
    deportivo: '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
    urbano: '<path d="M3 17h13l3-3c1-1 2 0 2 1v2H3z"/><path d="M3 17v-4l4-3 3 1 2-2"/><path d="M8 13l1 1M10.5 12l1 1"/>',
    'calzado de verano': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    accesorios: '<path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    otro: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.2"/>'
  };
  function clave(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }
  function nombreLindo(c) { return NOMBRES_LINDOS[clave(c)] || c; }
  function icono(c) {
    var k = clave(c);
    var trazo = ICONOS[k] || (k.indexOf('verano') >= 0 ? ICONOS['calzado de verano'] : ICONOS.otro);
    return '<svg class="chip-ico" viewBox="0 0 24 24" aria-hidden="true">' + trazo + '</svg>';
  }
  var reels = window.REELS || [];

  // ---------- Métricas (Google Analytics 4) ----------
  // Se activa solo si config.js tiene GA_ID (empieza con "G-").
  var GA_ID = String(CFG.GA_ID || '').trim();
  if (/^G-[A-Z0-9]+$/i.test(GA_ID)) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
    document.head.appendChild(ga);
  }
  function medir(evento, datos) {
    try { if (typeof window.gtag === 'function') window.gtag('event', evento, datos || {}); } catch (e) { /* las métricas nunca rompen la web */ }
  }
  function datosProducto(p) {
    return { producto: p.nombre, marca: marcaDe(p) || '(sin marca)', categoria: nombreLindo(p.categoria) || '(sin categoría)' };
  }
  function itemGA(p) {
    return { item_id: p.nombre, item_name: p.nombre, item_brand: marcaDe(p) || '(sin marca)', item_category: nombreLindo(p.categoria) || '(sin categoría)' };
  }

  var gridNov = document.getElementById('grid-novedades');
  var gridCat = document.getElementById('grid-catalogo');
  var chips = document.getElementById('chips');
  var conteo = document.getElementById('conteo');

  function el(tag, clase, texto) {
    var e = document.createElement(tag);
    if (clase) e.className = clase;
    if (texto != null) e.textContent = texto;
    return e;
  }

  // Fotos: las de Drive se piden achicadas; si el primer servidor falla, se prueba el otro.
  function srcFoto(p, i, ancho) {
    var f = p.fotos[i];
    if (p.local) return f;
    return 'https://lh3.googleusercontent.com/d/' + encodeURIComponent(f) + '=w' + ancho;
  }
  function ponerFoto(img, p, i, ancho) {
    img.src = srcFoto(p, i, ancho);
    if (!p.local) {
      img.onerror = function () {
        img.onerror = null;
        img.src = 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(p.fotos[i]) + '&sz=w' + ancho;
      };
    }
  }
  function linkWhatsApp(p) {
    var msg = 'Hola! Quiero consultar por ' + p.nombre + '. ¿Qué talles tienen?';
    return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(msg);
  }

  function tarjeta(p, origen) {
    var b = el('button', 'card');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ver ' + p.nombre);
    var caja = el('div', 'card-img');
    var i = document.createElement('img');
    i.alt = ''; i.loading = 'lazy'; i.width = 600; i.height = 600;
    ponerFoto(i, p, 0, 600);
    caja.appendChild(i);
    if (p.nuevo) caja.appendChild(el('span', 'tag', 'NUEVO'));
    var body = el('div', 'card-body');
    if (p.marca) body.appendChild(el('span', 'card-marca', p.marca));
    body.appendChild(el('span', 'card-nombre', p.nombre));
    body.appendChild(el('span', 'card-precio', 'Consultá precio'));
    body.appendChild(el('span', 'card-cta', 'Ver fotos y consultar'));
    b.appendChild(caja); b.appendChild(body);
    b.addEventListener('click', function () { abrirFicha(p, origen); });
    return b;
  }
  function pintar(contenedor, lista) {
    var origen = contenedor === gridNov ? 'novedades' : 'catalogo';
    contenedor.textContent = '';
    lista.forEach(function (p) { contenedor.appendChild(tarjeta(p, origen)); });
  }
  function mensaje(contenedor, texto) {
    contenedor.textContent = '';
    var m = el('p', 'muted', texto);
    m.style.gridColumn = '1 / -1';
    contenedor.appendChild(m);
  }

  // ---------- Catálogo ----------
  var productos = [];
  var categorias = [];
  var catActual = 'Todos', generoActual = 'Todos', marcaActual = 'Todas';

  // Desplegables propios (Género y Marca), con el estilo de la página.
  var TILDE = '<svg class="g-tilde" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  var desplegables = [];
  function crearDesplegable(id) {
    var d = {
      caja: document.getElementById('filtro-' + id),
      btn: document.getElementById(id + '-btn'),
      lista: document.getElementById(id + '-lista'),
      valor: document.getElementById(id + '-valor')
    };
    d.abrir = function () {
      desplegables.forEach(function (o) { if (o !== d) o.cerrar(false); });
      d.lista.hidden = false;
      d.btn.setAttribute('aria-expanded', 'true');
      var sel = d.lista.querySelector('[aria-selected="true"]') || d.lista.firstElementChild;
      if (sel) sel.focus();
    };
    d.cerrar = function (volverAlBoton) {
      if (d.lista.hidden) return;
      d.lista.hidden = true;
      d.btn.setAttribute('aria-expanded', 'false');
      if (volverAlBoton) d.btn.focus();
    };
    d.llenar = function (opciones, actual, alElegir) {
      // opciones: [[valor, texto, cantidad], ...]
      d.lista.textContent = '';
      opciones.forEach(function (o) {
        var li = el('li', 'g-opcion');
        li.setAttribute('role', 'option');
        li.tabIndex = -1;
        li.setAttribute('aria-selected', String(o[0] === actual));
        li.innerHTML = TILDE;
        li.appendChild(el('span', 'g-nombre', o[1]));
        li.appendChild(el('span', 'chip-n', String(o[2])));
        li.addEventListener('click', function () { d.cerrar(true); alElegir(o[0]); });
        d.lista.appendChild(li);
      });
      var elegida = opciones.filter(function (o) { return o[0] === actual; })[0];
      d.valor.textContent = elegida ? elegida[1] : actual;
    };
    d.btn.addEventListener('click', function () { if (d.lista.hidden) d.abrir(); else d.cerrar(true); });
    d.btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); d.abrir(); }
    });
    d.lista.addEventListener('keydown', function (e) {
      var ops = Array.prototype.slice.call(d.lista.children);
      var i = ops.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); ops[Math.min(i + 1, ops.length - 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); ops[Math.max(i - 1, 0)].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); ops[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); ops[ops.length - 1].focus(); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) ops[i].click(); }
      else if (e.key === 'Escape' || e.key === 'Tab') { d.cerrar(e.key === 'Escape'); }
    });
    desplegables.push(d);
    return d;
  }
  var ddGenero = crearDesplegable('genero');
  var ddMarca = crearDesplegable('marca');
  document.addEventListener('click', function (e) {
    desplegables.forEach(function (d) { if (!d.caja.contains(e.target)) d.cerrar(false); });
  });
  var railIzq = document.getElementById('rail-izq');
  var railDer = document.getElementById('rail-der');

  // Marca: la que manda el script; si no vino, se busca en el nombre con esta lista.
  var MARCAS_EXTRA = ['New Balance', 'Under Armour', 'Hi-Tec', 'Skechers', 'Adidas', 'Nike', 'Puma', 'Asics', 'Mizuno', 'Saucony',
    'Brooks', 'Hoka', 'Joma', 'Fila', 'Topper', 'Reebok', 'Diadora', 'Kappa', 'Lotto', 'Umbro', 'Penalty', 'Converse', 'Vans',
    'Salomon', 'Merrell', 'Columbia', 'Head', 'Wilson', 'Babolat', 'Yonex', 'Prince', 'Dunlop', 'Bullpadel', 'Siux', 'Nox',
    'Vlack', 'Arena', 'Speedo', 'Stanley', 'Crocs', 'Havaianas', 'Ipanema', 'Rider', 'Montagne', 'Olympikus', 'Fiction'];
  function marcaDe(p) {
    if (p._marca !== undefined) return p._marca;
    var m = p.marca || '';
    if (!m) {
      var n = ' ' + clave(p.nombre).replace(/[^a-z0-9]+/g, ' ') + ' ';
      for (var i = 0; i < MARCAS_EXTRA.length && !m; i++) {
        if (n.indexOf(' ' + clave(MARCAS_EXTRA[i]).replace(/[^a-z0-9]+/g, ' ') + ' ') >= 0) m = MARCAS_EXTRA[i];
      }
    }
    p._marca = m;
    return m;
  }

  function mostrarCatalogo(lista, cats) {
    productos = lista;
    var nov = lista.filter(function (p) { return p.nuevo; }).slice(0, MAX_NOVEDADES);
    if (nov.length) pintar(gridNov, nov);
    else mensaje(gridNov, 'Pronto vas a ver acá los últimos ingresos.');
    iniciarHero(nov);

    // Categorías presentes, en el orden preferido; las desconocidas van al final.
    var vistas = {};
    categorias = [];
    (cats || []).concat(lista.map(function (p) { return p.categoria; })).forEach(function (c) {
      if (!c || vistas[c] || !lista.some(function (p) { return p.categoria === c; })) return;
      vistas[c] = true; categorias.push(c);
    });
    categorias.sort(function (x, y) {
      var ix = ORDEN_CATEGORIAS.indexOf(clave(x)), iy = ORDEN_CATEGORIAS.indexOf(clave(y));
      return (ix < 0 ? 99 : ix) - (iy < 0 ? 99 : iy);
    });
    filtrar('Todos', 'Todos', 'Todas');
  }

  function delGenero(lista, g) {
    return g === 'Todos' ? lista : lista.filter(function (p) { return generosDe(p).indexOf(g) >= 0; });
  }
  function deMarca(lista, m) {
    return m === 'Todas' ? lista : lista.filter(function (p) { return marcaDe(p) === m; });
  }
  function deCat(lista, c) {
    return c === 'Todos' ? lista : lista.filter(function (p) { return p.categoria === c; });
  }

  function filtrar(cat, genero, marca) {
    if (genero) generoActual = genero;
    if (marca) marcaActual = marca;
    catActual = cat;
    // Si una combinación deja todo vacío, se aflojan los filtros en este orden: marca, deporte.
    if (marcaActual !== 'Todas' && !deMarca(delGenero(deCat(productos, catActual), generoActual), marcaActual).length) marcaActual = 'Todas';
    var base = deMarca(delGenero(productos, generoActual), marcaActual);
    if (catActual !== 'Todos' && !deCat(base, catActual).length) catActual = 'Todos';

    // Chips de deporte: solo los que tienen productos para el género y la marca elegidos.
    chips.textContent = '';
    [['Todos', base.length]].concat(categorias.map(function (c) {
      return [c, deCat(base, c).length];
    })).forEach(function (par) {
      var c = par[0], n = par[1];
      if (c !== 'Todos' && !n) return;
      var b = el('button', 'chip');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(c === catActual));
      b.innerHTML = icono(c === 'Todos' ? 'todos' : c);
      b.appendChild(el('span', null, c === 'Todos' ? 'Todos' : nombreLindo(c)));
      b.appendChild(el('span', 'chip-n', String(n)));
      b.addEventListener('click', function () {
        medir('filtro', { tipo: 'deporte', valor: c === 'Todos' ? 'Todos' : nombreLindo(c) });
        filtrar(c);
        var activo = chips.querySelector('[aria-pressed="true"]');
        if (activo) { activo.focus({ preventScroll: true }); activo.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }
      });
      chips.appendChild(b);
    });

    // Género: los que existen en el catálogo, con su cantidad en el deporte y la marca elegidos.
    var enCatMarca = deMarca(deCat(productos, catActual), marcaActual);
    var hayG = GENEROS.filter(function (g) { return productos.some(function (p) { return generosDe(p).indexOf(g) >= 0; }); });
    ddGenero.caja.hidden = !hayG.length;
    ddGenero.llenar(['Todos'].concat(hayG).map(function (g) { return [g, g, delGenero(enCatMarca, g).length]; }),
      generoActual, function (g) { medir('filtro', { tipo: 'genero', valor: g }); filtrar(catActual, g); });
    ddGenero.caja.classList.toggle('activo', generoActual !== 'Todos');

    // Marca: solo las marcas que hay en el deporte y el género elegidos, con su cantidad.
    var enCatGen = delGenero(deCat(productos, catActual), generoActual);
    var cuenta = {};
    enCatGen.forEach(function (p) { var m = marcaDe(p); if (m) cuenta[m] = (cuenta[m] || 0) + 1; });
    var marcas = Object.keys(cuenta).sort(function (x, y) { return x.localeCompare(y, 'es'); });
    ddMarca.caja.hidden = marcas.length < 2 && marcaActual === 'Todas';
    ddMarca.llenar([['Todas', 'Todas', enCatGen.length]].concat(marcas.map(function (m) { return [m, m, cuenta[m]]; })),
      marcaActual, function (m) { medir('filtro', { tipo: 'marca', valor: m }); filtrar(catActual, null, m); });
    ddMarca.caja.classList.toggle('activo', marcaActual !== 'Todas');

    var lista = deCat(base, catActual);
    if (lista.length) pintar(gridCat, lista); else mensaje(gridCat, 'No hay productos para este filtro por ahora.');
    var que = [catActual === 'Todos' ? 'Todo el catálogo' : nombreLindo(catActual)];
    if (generoActual !== 'Todos') que.push(generoActual);
    if (marcaActual !== 'Todas') que.push(marcaActual);
    conteo.textContent = que.join(' · ') + ' — ' + lista.length + (lista.length === 1 ? ' producto' : ' productos');
    actualizarFlechas();
  }

  // Flechas de la fila de deportes: aparecen solo si hay más chips de los que entran.
  function actualizarFlechas() {
    if (!railIzq || !railDer) return;
    var max = chips.scrollWidth - chips.clientWidth;
    railIzq.hidden = chips.scrollLeft <= 4;
    railDer.hidden = chips.scrollLeft >= max - 4;
  }
  if (railIzq && railDer) {
    railIzq.addEventListener('click', function () { chips.scrollBy({ left: -chips.clientWidth * 0.7, behavior: 'smooth' }); });
    railDer.addEventListener('click', function () { chips.scrollBy({ left: chips.clientWidth * 0.7, behavior: 'smooth' }); });
    chips.addEventListener('scroll', actualizarFlechas, { passive: true });
    window.addEventListener('resize', actualizarFlechas);
  }

  // Hombre / Mujer / Niños: se deduce del nombre de la carpeta del producto.
  // Los unisex aparecen en Hombre, en Mujer y en Unisex.
  var GENEROS = ['Hombre', 'Mujer', 'Unisex', 'Niños'];
  function generosDe(p) {
    var n = ' ' + p.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
    var tiene = function (palabras) { return palabras.some(function (w) { return n.indexOf(' ' + w + ' ') >= 0; }); };
    if (tiene(['kids', 'junior', 'jr', 'youth', 'infantil', 'nino', 'nina', 'ninos', 'ninas', 'nene', 'nena'])) return ['Niños'];
    if (tiene(['unisex'])) return ['Hombre', 'Mujer', 'Unisex'];
    if (tiene(['mujer', 'dama', 'lady', 'fem'])) return ['Mujer'];
    if (tiene(['hombre'])) return ['Hombre'];
    return [];
  }

  function catalogoEjemplo() {
    return (window.PRODUCTOS || []).map(function (p) {
      var fotos = [];
      for (var n = 1; n <= p.fotos; n++) fotos.push('img/productos/' + p.id + '-' + n + '.jpg');
      return { local: true, nombre: p.nombre, marca: p.marca, categoria: p.categoria, nuevo: p.nuevo, fotos: fotos };
    });
  }

  function cargar() {
    if (!CFG.CATALOGO_URL) { mostrarCatalogo(catalogoEjemplo()); return; }
    mensaje(gridNov, 'Cargando productos…');
    mensaje(gridCat, 'Cargando productos…');
    fetch(CFG.CATALOGO_URL)
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (d) {
        var lista = (d.productos || []).filter(function (p) { return p && p.fotos && p.fotos.length; }).map(function (p) {
          return { nombre: String(p.nombre || ''), marca: String(p.marca || ''), categoria: String(p.categoria || ''),
            nuevo: !!p.nuevo, fotos: p.fotos.map(String), descripcion: String(p.descripcion || '') };
        });
        mostrarCatalogo(lista, (d.categorias || []).map(String));
      })
      .catch(function () {
        var txt = 'No pudimos cargar los productos. Escribinos por WhatsApp y te mandamos fotos.';
        mensaje(gridNov, txt);
        mensaje(gridCat, txt);
      });
  }


  // ---------- Portada con fotos que rotan ----------
  // Muestra la foto de portada y la primera foto de cada novedad, con zoom lento y fundido.
  var HERO_MAX = 6, HERO_SEGUNDOS = 6;
  var heroCaja = document.getElementById('hero-slider');
  var heroDots = document.getElementById('hero-dots');
  var heroPausa = document.getElementById('hero-pausa');
  var heroCaption = document.getElementById('hero-caption');
  var reducir = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var heroSlides = [], heroIdx = 0, heroTimer = null, heroPausado = reducir.matches, heroIniciado = false;
  var MOVIMIENTOS = [['-2%', '-1%'], ['2%', '-1.5%'], ['-1.5%', '1.5%'], ['1.5%', '1%']];

  function iniciarHero(novedades) {
    if (!heroCaja || heroIniciado) return;
    heroIniciado = true;
    var primera = heroCaja.querySelector('.hero-slide');
    heroSlides = [{ img: primera, p: null }];
    marcarMovimiento(primera, 0);
    (novedades || []).slice(0, HERO_MAX - 1).forEach(function (p) {
      var img = document.createElement('img');
      img.className = 'hero-slide';
      img.alt = p.nombre;
      img.decoding = 'async';
      img.onload = function () {
        img.onload = null;
        heroSlides.push({ img: img, p: p });
        marcarMovimiento(img, heroSlides.length - 1);
        dibujarDots();
        if (heroSlides.length === 2) arrancar();
      };
      img.onerror = function () { if (img.parentNode) img.parentNode.removeChild(img); };
      ponerFoto(img, p, 0, 1400);
      heroCaja.insertBefore(img, heroCaption);
    });
    if (heroPausado) actualizarPausa();
  }
  function marcarMovimiento(img, i) {
    var m = MOVIMIENTOS[i % MOVIMIENTOS.length];
    img.style.setProperty('--kb-x', m[0]);
    img.style.setProperty('--kb-y', m[1]);
  }
  function dibujarDots() {
    heroDots.textContent = '';
    heroSlides.forEach(function (_, i) {
      var b = el('button', 'hero-dot');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ver foto ' + (i + 1) + ' de ' + heroSlides.length);
      b.setAttribute('aria-current', String(i === heroIdx));
      b.addEventListener('click', function () { irA(i); reiniciar(); });
      heroDots.appendChild(b);
    });
    heroPausa.hidden = heroSlides.length < 2;
  }
  function irA(i) {
    var anterior = heroSlides[heroIdx];
    heroIdx = (i + heroSlides.length) % heroSlides.length;
    var actual = heroSlides[heroIdx];
    if (anterior && anterior !== actual) anterior.img.classList.remove('activa');
    actual.img.classList.remove('activa');
    void actual.img.offsetWidth; // reinicia el zoom
    actual.img.classList.add('activa');
    Array.prototype.forEach.call(heroDots.children, function (d, k) { d.setAttribute('aria-current', String(k === heroIdx)); });
    if (actual.p) {
      heroCaption.hidden = false;
      heroCaption.textContent = '';
      heroCaption.appendChild(el('span', 'hc-marca', actual.p.marca || 'Novedad'));
      heroCaption.appendChild(el('span', 'hc-ver', 'Ver producto'));
      heroCaption.setAttribute('aria-label', 'Ver ' + actual.p.nombre);
    } else {
      heroCaption.hidden = true;
    }
  }
  heroCaption && heroCaption.addEventListener('click', function () {
    var s = heroSlides[heroIdx];
    if (s && s.p) abrirFicha(s.p, 'portada');
  });
  function arrancar() {
    clearInterval(heroTimer);
    if (heroPausado || heroSlides.length < 2) return;
    heroTimer = setInterval(function () { irA(heroIdx + 1); }, HERO_SEGUNDOS * 1000);
  }
  function reiniciar() { if (!heroPausado) arrancar(); }
  function actualizarPausa() {
    heroCaja.classList.toggle('pausado', heroPausado);
    heroPausa.setAttribute('aria-label', heroPausado ? 'Reproducir fotos' : 'Pausar fotos');
  }
  heroPausa && heroPausa.addEventListener('click', function () {
    heroPausado = !heroPausado;
    actualizarPausa();
    if (heroPausado) clearInterval(heroTimer); else { irA(heroIdx + 1); arrancar(); }
  });
  if (reducir.addEventListener) reducir.addEventListener('change', function () {
    heroPausado = reducir.matches; actualizarPausa();
    if (heroPausado) clearInterval(heroTimer); else arrancar();
  });
  // Si la pestaña no está a la vista, no gasta en rotar.
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) clearInterval(heroTimer); else arrancar();
  });

  // ---------- Ficha con galería ----------
  var dlg = document.getElementById('ficha');
  var fImg = document.getElementById('ficha-img');
  var fMinis = document.getElementById('ficha-minis');
  var fCont = document.getElementById('ficha-contador');
  var actualP = null, idx = 0;
  function mostrarFoto(n) {
    var total = actualP.fotos.length;
    idx = ((n % total) + total) % total;
    ponerFoto(fImg, actualP, idx, 1000);
    fImg.alt = actualP.nombre + ', foto ' + (idx + 1) + ' de ' + total;
    fCont.textContent = (idx + 1) + ' / ' + total;
    Array.prototype.forEach.call(fMinis.children, function (m, i) { m.setAttribute('aria-current', String(i === idx)); });
  }
  function abrirFicha(p, origen) {
    actualP = p;
    var d = datosProducto(p); d.origen = origen || 'otro';
    medir('ver_producto', d);
    medir('view_item', { items: [itemGA(p)] });
    document.getElementById('ficha-marca').textContent = [p.marca, p.categoria].filter(Boolean).join(' · ');
    document.getElementById('ficha-nombre').textContent = p.nombre;
    document.getElementById('ficha-precio').textContent = 'Consultá precio';
    document.getElementById('ficha-nuevo').hidden = !p.nuevo;
    var fDesc = document.getElementById('ficha-desc');
    if (fDesc) { fDesc.textContent = p.descripcion || ''; fDesc.hidden = !p.descripcion; }
    document.getElementById('ficha-wa').href = linkWhatsApp(p);
    document.getElementById('ficha-ml').hidden = true;
    fMinis.textContent = '';
    p.fotos.forEach(function (_, k) {
      var b = el('button');
      b.type = 'button'; b.setAttribute('aria-label', 'Ver foto ' + (k + 1));
      var i = document.createElement('img'); i.alt = ''; i.loading = 'lazy';
      ponerFoto(i, p, k, 200);
      b.appendChild(i);
      b.addEventListener('click', function () { mostrarFoto(k); });
      fMinis.appendChild(b);
    });
    var varias = p.fotos.length > 1;
    fMinis.hidden = !varias;
    Array.prototype.forEach.call(dlg.querySelectorAll('.flecha'), function (f) { f.hidden = !varias; });
    mostrarFoto(0);
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function cerrar() { if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } }
  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.closest('[data-cerrar]')) cerrar();
    var paso = e.target.closest('[data-paso]');
    if (paso) mostrarFoto(idx + Number(paso.dataset.paso));
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') mostrarFoto(idx + 1);
    if (e.key === 'ArrowLeft') mostrarFoto(idx - 1);
  });

  // ---------- Reels de Instagram ----------
  var reelsGrid = document.getElementById('reels-grid');
  if (reels.length) {
    reels.forEach(function (url) {
      var q = document.createElement('blockquote');
      q.className = 'instagram-media';
      q.setAttribute('data-instgrm-permalink', url);
      q.setAttribute('data-instgrm-version', '14');
      var a = el('a', null, 'Ver en Instagram'); a.href = url; a.target = '_blank'; a.rel = 'noopener';
      q.appendChild(a);
      reelsGrid.appendChild(q);
    });
    var s = document.createElement('script');
    s.async = true; s.src = 'https://www.instagram.com/embed.js';
    document.body.appendChild(s);
  } else {
    var box = el('div', 'reels-vacio');
    var t = el('div');
    var h = el('h3', null, 'Los últimos ingresos, en video');
    h.style.fontSize = '24px';
    t.appendChild(h);
    t.appendChild(el('p', null, 'Seguinos en Instagram para ver los reels con los productos nuevos, promos y novedades del local.'));
    var b = el('a', 'btn btn-accent btn-lg', 'Ir a @todo_tenis_and_running');
    b.href = 'https://www.instagram.com/todo_tenis_and_running/'; b.target = '_blank'; b.rel = 'noopener';
    box.appendChild(t); box.appendChild(b);
    reelsGrid.appendChild(box);
  }

  // ---------- Métricas de clics: WhatsApp, llamadas, Mercado Libre, redes y mapa ----------
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('wa.me/') >= 0) {
      var linea = href.indexOf(WHATSAPP) >= 0 ? 'ventas' : 'posventa_mercadolibre';
      var origen = a.id === 'ficha-wa' ? 'ficha_producto'
        : a.classList.contains('wa-float') ? 'boton_flotante'
        : a.classList.contains('header-cta') ? 'encabezado'
        : a.closest('#contacto') ? 'contacto' : 'otro';
      var d = (a.id === 'ficha-wa' && actualP) ? datosProducto(actualP) : { producto: '(consulta general)', marca: '(ninguna)', categoria: '(ninguna)' };
      d.origen = origen; d.linea = linea;
      medir('consulta_whatsapp', d);
      if (a.id === 'ficha-wa' && actualP) medir('add_to_cart', { items: [itemGA(actualP)] });
    } else if (href.indexOf('tel:') === 0) {
      medir('llamada', { origen: a.closest('#contacto') ? 'contacto' : 'otro' });
    } else if (href.indexOf('mercadolibre.com') >= 0) {
      medir('ir_mercadolibre', { origen: a.closest('#contacto') ? 'contacto' : 'banda_compra_online' });
    } else if (href.indexOf('instagram.com') >= 0 || href.indexOf('facebook.com') >= 0) {
      medir('red_social', { red: href.indexOf('instagram') >= 0 ? 'instagram' : 'facebook' });
    } else if (href.indexOf('google.com/maps') >= 0) {
      medir('como_llegar', {});
    }
  }, true);

  document.getElementById('anio').textContent = new Date().getFullYear();
  cargar();
})();