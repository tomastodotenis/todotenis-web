# todotenis.com.ar — sitio folleto

Sitio estático de Todo Tenis & Running: novedades, catálogo con fotos, reels de Instagram, horarios, mapa y contacto. No tiene pagos: las consultas van por WhatsApp y las compras online por la tienda de Mercado Libre.

**El catálogo sale de Google Drive.** Para cargar, cambiar o sacar productos no hace falta tocar este repositorio: se hace todo desde la carpeta `WEB` de Drive.

## Cómo se carga el catálogo (Drive)

```
WEB/
  Running/
    Zapatilla Hoka Hombre Speedgoat 7 GTX Gris/    ← carpeta del modelo, o un acceso directo a ella
      1.jpg  2.jpg  3.jpg …                        ← fotos (la 1 es la del catálogo)
      originales/                                  ← se ignora
  Tenis/
  Pádel/
  …
```

- **Sumar un producto:** poné la carpeta del modelo (o, mejor, un **acceso directo** a ella) dentro de la subcarpeta del deporte.
- **Sacar un producto:** sacá la carpeta de `WEB` (moverla a otro lado) o borrá el acceso directo. Ojo: si la carpeta está movida (no es acceso directo), borrarla borra tus fotos.
- **Cambiar fotos:** agregá, borrá o renombrá fotos dentro de la carpeta del modelo. Se ordenan por nombre.
- **Novedades:** salen solas las carpetas (o accesos directos) creadas en los últimos 30 días. Para forzar una, poné `NUEVO` al principio del nombre de la carpeta.
- **Nueva categoría:** creá otra subcarpeta en `WEB` (por ejemplo `Básquet`) y aparece sola.
- Los cambios se ven en hasta 15 minutos. Para verlos al instante, abrí la URL del script con `?refrescar=1` al final.

La carpeta `WEB` tiene que estar compartida como **"Cualquier persona con el enlace: Lector"**, si no las fotos no se ven.

## Puesta en marcha del Apps Script (una sola vez)

1. Entrá a script.google.com → Nuevo proyecto. Pegá el contenido de `Codigo.gs` (viene aparte, no va en este repositorio).
2. En `CARPETA_WEB_ID` pegá el ID de la carpeta `WEB` (lo que está después de `/folders/` en su link).
3. Ejecutá `probarCatalogo` una vez para dar permisos y ver en el registro que encuentra los productos.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: **Yo**. Quién tiene acceso: **Cualquier persona**.
5. Copiá la URL que termina en `/exec` y pegala en `config.js`, en `CATALOGO_URL`.

Si después cambiás el código del script: Implementar → Administrar implementaciones → editar → Versión nueva (así la URL no cambia).

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La página. Textos, horarios y teléfonos se cambian acá. |
| `config.js` | La URL del catálogo de Drive, el WhatsApp y **los reels de Instagram**. |
| `productos-ejemplo.js` + `img/productos/` | Productos de ejemplo. Se muestran solo mientras `CATALOGO_URL` está vacío. Cuando el catálogo de Drive ande, se pueden borrar. |
| `img/portada.jpg`, `img/logo.png` | Foto de portada y logo. |
| `estilos.css`, `app.js` | Diseño y funcionamiento. |

## Sumar reels

En `config.js`, dentro de `window.REELS`, pegá los links entre comillas y separados por coma:

```js
window.REELS = [
  'https://www.instagram.com/reel/XXXXXXXX/',
  'https://www.instagram.com/reel/YYYYYYYY/'
];
```

## Publicarlo en GitHub Pages

1. Creá un repositorio nuevo en GitHub (por ejemplo `todotenis-web`), público.
2. Subí **todo el contenido de esta carpeta** a la raíz del repositorio (incluido `.nojekyll`).
3. **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
4. La web queda de prueba en `https://<tu-usuario>.github.io/<nombre-del-repo>/`.

### Pasar al dominio real (cuando esté aprobada)

1. En **Settings → Pages → Custom domain** escribí `todotenis.com.ar` y guardá (GitHub crea el archivo `CNAME` en el repo).
2. Cargá los registros DNS de abajo.
3. Cuando GitHub verifique el dominio, tildá **Enforce HTTPS**.

## Apuntar el dominio (DNS)

Donde se administra el DNS de `todotenis.com.ar` (el panel del hosting actual, o lo que figure en nic.ar), reemplazá los registros `A` / `AAAA` del dominio raíz por:

| Tipo | Nombre | Valor |
|---|---|---|
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153 |
| AAAA | @ | 2606:50c0:8001::153 |
| AAAA | @ | 2606:50c0:8002::153 |
| AAAA | @ | 2606:50c0:8003::153 |
| CNAME | www | `<tu-usuario>.github.io` |

**No borres los registros `MX`** (ni sus `TXT`) si hay mails `@todotenis.com.ar`. Los cambios de DNS pueden tardar hasta 24 horas.
