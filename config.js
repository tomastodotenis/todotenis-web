/*
  CONFIGURACIÓN DE LA WEB
  -----------------------
  CATALOGO_URL: la URL del Apps Script (la que termina en /exec).
  GA_ID: el ID de medición de Google Analytics (empieza con G-). Vacío = sin métricas.
  Mientras esté vacía, la web muestra los productos de ejemplo.
*/
window.CONFIG = {
  CATALOGO_URL: 'https://script.google.com/macros/s/AKfycbzEj5uiDyGzdvGeWKCEM8PxMzkWeyw7L_UrUSy5gAgH__0HKDuiOsnOHE4cMXWeyqqckg/exec',
  WHATSAPP: '5492915088585',
  MAX_NOVEDADES: 8,
  GA_ID: 'G-EGVFS11VPX'
};

/*
  REELS DE INSTAGRAM
  Pegá acá los links de los reels o posteos que quieras mostrar (hasta 6 se ven bien).
  Ejemplo: 'https://www.instagram.com/reel/ABC123xyz/'
  Si la lista queda vacía, la sección muestra un botón para ir al Instagram.
*/
window.REELS = [
];
