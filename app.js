(function () {
  'use strict';
  var CFG = window.CONFIG || {};
  var WHATSAPP = CFG.WHATSAPP || '5492915088585';
  var MAX_NOVEDADES = CFG.MAX_NOVEDADES || 8;
  var ORDEN_CATEGORIAS = ['Running', 'Tenis', 'Pádel', 'Hockey', 'Natación', 'Outdoor', 'Urbano', 'Accesorios'];
  var reels = window.REELS || [];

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

  function tarjeta(p) {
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
    b.addEventListener('click', function () { abrirFicha(p); });
    return b;
  }
  function pintar(contenedor, lista) {
    contenedor.textContent = '';
    lista.forEach(function (p) { contenedor.appendChild(tarjeta(p)); });
  }
  function mensaje(contenedor, texto) {
    contenedor.textContent = '';
    var m = el('p', 'muted', texto);
    m.style.gridColumn = '1 / -1';
    contenedor.appendChild(m);
  }

  // ---------- Catálogo ----------
  var productos = [];
  function mostrarCatalogo(lista, categorias) {
    productos = lista;
    var nov = lista.filter(function (p) { return p.nuevo; }).slice(0, MAX_NOVEDADES);
    if (nov.length) pintar(gridNov, nov);
    else mensaje(gridNov, 'Pronto vas a ver acá los últimos ingresos.');

    var presentes = ORDEN_CATEGORIAS.filter(function (c) { return lista.some(function (p) { return p.categoria === c; }); });
    (categorias || []).concat(lista.map(function (p) { return p.categoria; })).forEach(function (c) {
      if (presentes.indexOf(c) < 0 && lista.some(function (p) { return p.categoria === c; })) presentes.push(c);
    });
    chips.textContent = '';
    ['Todos'].concat(presentes).forEach(function (c) {
      var b = el('button', 'chip', c);
      b.type = 'button'; b.dataset.cat = c;
      b.addEventListener('click', function () { filtrar(c); });
      chips.appendChild(b);
    });
    filtrar('Todos');
  }
  var chipsGenero = el('div', 'chips');
  chipsGenero.setAttribute('role', 'group');
  chipsGenero.setAttribute('aria-label', 'Filtrar por hombre, mujer o niños');
  chips.parentNode.insertBefore(chipsGenero, chips.nextSibling);
  var catActual = 'Todos', generoActual = 'Todos';

  function filtrar(cat, genero) {
    catActual = cat;
    generoActual = genero || generoActual;
    var enCat = cat === 'Todos' ? productos : productos.filter(function (p) { return p.categoria === cat; });
    var hay = GENEROS.filter(function (g) { return enCat.some(function (p) { return generosDe(p).indexOf(g) >= 0; }); });
    if (hay.indexOf(generoActual) < 0) generoActual = 'Todos';

    chipsGenero.textContent = '';
    chipsGenero.hidden = !hay.length;
    ['Todos'].concat(hay).forEach(function (g) {
      var b = el('button', 'chip', g);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(g === generoActual));
      b.addEventListener('click', function () {
        filtrar(catActual, g);
        var activo = chipsGenero.querySelector('[aria-pressed="true"]');
        if (activo) activo.focus({ preventScroll: true });
      });
      chipsGenero.appendChild(b);
    });

    var lista = generoActual === 'Todos' ? enCat : enCat.filter(function (p) { return generosDe(p).indexOf(generoActual) >= 0; });
    if (lista.length) pintar(gridCat, lista); else mensaje(gridCat, 'No hay productos en esta categoría por ahora.');
    conteo.textContent = lista.length + (lista.length === 1 ? ' producto' : ' productos');
    Array.prototype.forEach.call(chips.children, function (c) { c.setAttribute('aria-pressed', String(c.dataset.cat === cat)); });
  }

  // Hombre / Mujer / Niños: se deduce del nombre de la carpeta del producto.
  // Los unisex aparecen tanto en Hombre como en Mujer.
  var GENEROS = ['Hombre', 'Mujer', 'Niños'];
  function generosDe(p) {
    var n = ' ' + p.nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
    var tiene = function (palabras) { return palabras.some(function (w) { return n.indexOf(' ' + w + ' ') >= 0; }); };
    if (tiene(['kids', 'junior', 'jr', 'youth', 'infantil', 'nino', 'nina', 'ninos', 'ninas', 'nene', 'nena'])) return ['Niños'];
    if (tiene(['unisex'])) return ['Hombre', 'Mujer'];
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
            nuevo: !!p.nuevo, fotos: p.fotos.map(String) };
        });
        mostrarCatalogo(lista, (d.categorias || []).map(String));
      })
      .catch(function () {
        var txt = 'No pudimos cargar los productos. Escribinos por WhatsApp y te mandamos fotos.';
        mensaje(gridNov, txt);
        mensaje(gridCat, txt);
      });
  }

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
  function abrirFicha(p) {
    actualP = p;
    document.getElementById('ficha-marca').textContent = [p.marca, p.categoria].filter(Boolean).join(' · ');
    document.getElementById('ficha-nombre').textContent = p.nombre;
    document.getElementById('ficha-precio').textContent = 'Consultá precio';
    document.getElementById('ficha-nuevo').hidden = !p.nuevo;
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

  document.getElementById('anio').textContent = new Date().getFullYear();
  cargar();
})();
