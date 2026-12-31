/* ==========================================================================
   Service Worker - Hospital de Ortopedia (Enfermería)
   --------------------------------------------------------------------------
   Tanda 64: EL CÓDIGO DE LA APP SE SIRVE RED-FIRST (desde la tanda 62).

   Estrategia (heredada de la tanda 62, que corregía el problema del
   cache-first con el que los equipos seguían usando el kárdex viejo):
   - Páginas (.html) y scripts (.js / .css) del mismo origen: RED PRIMERO.
     Con internet siempre se sirve la versión más reciente del servidor y
     se refresca la caché; sin internet se responde desde la caché (PWA
     offline sigue funcionando igual).
   - Demás recursos (manifest, iconos): caché primero, como antes.
   - La versión del caché se sube (v75) con los cambios de la tanda 75:
     DESCARGA MASIVA DE KÁRDEX — las filas SIN NOMBRE (plaza de nueva
     creación sin capturar / plaza vacante) ya no frenan la cola. Antes la
     auto-descarga del kárdex esperaba el nombre del trabajador para pulsar
     Descargar: una fila sin nombre nunca cumplía la condición, el aviso
     pdf-done nunca salía y el perro guardián de la tanda 74 avanzaba la
     cola a los 90 s POR FILA — con 3-4 filas así arriba de la lista, la
     masiva de H.G.Z. No. 24 tardaba 5-7 min en arrancar (Traumato y
     Ortopedia arrancaban al instante por no tener filas así). Ahora: (1)
     formato_kardex.html marca __kardexListo al terminar de pintar (con o
     sin nombre, tope de espera 30 s) y la auto-descarga usa ESA marca;
     (2) base_de_datos.html y base_de_datos_xt.html omiten de la cola las
     filas totalmente vacías (sin nombre, matrícula ni plaza) avisando
     cuántas se omitieron — las plazas nuevas CON datos sí generan su
     kárdex, a la misma velocidad que cualquier trabajador; (3) el perro
     guardián reporta en consola QUÉ registro no avisó y al final se avisa
     cuántos PDFs se perdieron; (4) el nombre de archivo del kárdex usa
     matrícula/plaza cuando falta el nombre (antes varios PDFs salían con
     el nombre genérico). Así los equipos con el service worker viejo
     detectan el cambio, lo instalan y toman el código nuevo. sesion.js
     registra el SW en TODAS las páginas con updateViaCache:'none' y
     recarga la página una sola vez cuando el nuevo SW toma el control.
   ========================================================================== */

const CACHE_NAME = 'enfermeria-cache-v75';
const APP_SHELL = [
    './',
    './index.html',
    './Add_trabajador.html',
    './inicio.html',
    './menu.html',
    './minuto31.html',
    './guardias_festivas.html',
    './tiempo_extra.html',
    './nivelaciones.html',
    './expediente_electronico.html',
    './base_datos_08.html',
    './datos_eliminados.html',
    './formulas.html',
    './base_de_datos.html',
    './base_de_datos_xt.html',
    './kardex.html',
    './formato_kardex.html',
    './anecdotario.html',
    './formato_anecdotario.html',
    './formato_anecdotario_horizontal.html',
    './formato_anecdotario_vertical.html',
    './formato_pxservicio.html',
    './plantilla_xservicios.html',
    './plantilla_xcategoria.html',
    './datos_generales.html',
    './rol.html',
    './marca.html',
    './dias_festivos.html',
    './veladas.html',
    './servicio.html',
    './categoria.html',
    './descansos.html',
    './tipo_de_plaza.html',
    './tipo_de_contratacion.html',
    './antiguedades.html',
    './unidades.html',
    './usuarios.html',
    './sesion.js',
    './catalogos.js',
    './manifest.json'
];

// Instalación: precarga el shell de la app (respaldo para modo offline).
// Tanda 62: se baja con {cache:'no-store'} para que la copia en caché sea
// SIEMPRE la del servidor y no una copia vieja de la caché HTTP del
// navegador (esa caché es la que mantenía el código viejo en los equipos).
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            Promise.all(APP_SHELL.map((url) =>
                fetch(url, { cache: 'no-store' }).then((response) => {
                    if (response && response.status === 200) return cache.put(url, response);
                }).catch(() => {})
            ))
        ).then(() => self.skipWaiting())
    );
});

// Activación: limpia caches antiguas
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        ).then(() => self.clients.claim())
    );
});

// ¿Es código de la app (página o script del mismo origen)?
// Cubre: "/ruta/", "pagina.html", "sesion.js", "estilos.css?v=..." y
// navegaciones sin extensión. Los recursos sin extensión que no terminan
// en "/" también se tratan como página (navegación).
function esCodigoDeLaApp(url, request) {
    if (request.mode === 'navigate') return true;
    return /\.(html|js|css)(\?.*)?$/i.test(url.pathname) || url.pathname.endsWith('/');
}

// Fetch:
//  - código de la app  -> red primero, caché de respaldo (offline)
//  - demás recursos    -> caché primero, red de respaldo
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);

    // No interceptar peticiones a Firebase / Google Apps Script / fuentes externas
    if (url.origin !== self.location.origin) {
        return;
    }
    if (event.request.method !== 'GET') {
        return;
    }

    if (esCodigoDeLaApp(url, event.request)) {
        // RED PRIMERO SIN CACHÉ HTTP: con internet siempre se sirve el
        // código más reciente del servidor (fetch con {cache:'no-store'}
        // para NO leer la caché HTTP del navegador, que es la que mantenía
        // el kárdex viejo en los equipos) y se refresca la caché del SW;
        // sin internet se responde con la copia en caché del SW (offline).
        event.respondWith(
            fetch(event.request, { cache: 'no-store' }).then((response) => {
                if (response && response.status === 200) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                }
                return response;
            }).catch(() =>
                caches.match(event.request).then((cached) =>
                    cached || (event.request.mode === 'navigate'
                        ? caches.match('./index.html')
                        : Response.error())
                )
            )
        );
        return;
    }

    // Demás recursos (manifest, iconos, etc.): caché primero
    event.respondWith(
        caches.match(event.request).then((cached) => {
            return cached || fetch(event.request).then((response) => {
                // Guarda en cache las respuestas válidas de mismo origen
                if (response && response.status === 200) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
                }
                return response;
            }).catch(() => cached);
        })
    );
});
