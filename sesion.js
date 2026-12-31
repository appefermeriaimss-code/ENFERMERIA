// sesion.js — Sesión, privilegio y unidad asignada del usuario, compartido por
// todas las páginas. Se incluye con:
//     <script src="sesion.js"></script>
// (antes del script de la página; no necesita Firebase).
//
// Datos que usa (todo en localStorage):
//   usuario            -> id del usuario con sesión iniciada (login)
//   privilegio         -> '1' (administrador) o '2' (consulta)
//   usuariosUnidades   -> mapa { usuario: unidad } capturado en usuarios.html
//   usuariosTurnos     -> mapa { usuario: turno } capturado en usuarios.html (tanda 72)
//   datosGeneralesUnidades -> mapa { unidad: datosGenerales } de datos_generales.html
//
// Expone el objeto global window.Sesion:
//   Sesion.usuario()            -> 'rocio' (o '' sin sesión)
//   Sesion.privilegio()         -> '1' | '2' ('1' por compatibilidad si falta)
//   Sesion.esAdmin()            -> true solo para privilegio '1'
//   Sesion.unidadAsignada()     -> 'HGR 1' (unidad del usuario; '' si no tiene)
//   Sesion.turnoAsignado()      -> 'MATUTINO' (turno del usuario; '' si no tiene)
//                                  (tanda 72: sexta columna de usuarios.html,
//                                  con los valores del código turno.html)
//   Sesion.unidadFija()         -> true si el usuario tiene unidad asignada
//                                  y NO es administrador: la unidad se fija
//                                  (sin opción de cambio) en kardex, anecdotario,
//                                  base de datos, plantilla por servicio y por categoría.
//   Sesion.datosGeneralesDe(u)  -> datos generales de esa unidad (mapa por unidad)
//   Sesion.espejarDatosGenerales(u) -> deja 'datosGenerales' apuntando a la unidad u
//                                  (los formatos leen ese espejo)
//   Sesion.aplicarMenu()        -> oculta del menú lateral las secciones que el
//                                  privilegio no debe ver: privilegio 2 ve
//                                  "Usuario" y "Datos" (sin Administración) y,
//                                  desde la tanda 72, SIN Kardex, Anecdotario,
//                                  Minuto 31, Guardias festivas, Tiempo extra,
//                                  Nivelaciones, Expediente electrónico ni
//                                  Base de datos 08.
//   Sesion.soloLectura()        -> true si el privilegio es 2: los catálogos del
//   Sesion.montarMenuUsuario()  -> menú de la bolita (nombre, unidad, cerrar sesión)
//   Sesion.montarGuiaUnidad()   -> guía de unidad hasta arriba de la página
//   Sesion.filtrarPorUnidad(l)  -> lista filtrada a la unidad asignada del usuario
//                                  menú Datos quedan en modo consulta (sin Editar).
//
// Reglas del sistema:
//   Privilegio 1: ve todo (Usuario, Datos y Administración); cambios en todo.
//   Privilegio 2 (tanda 42 + tanda 72): ve Usuario (inicio, add trabajador,
//   base de datos xt, plantilla de servicio y por categoría y datos
//   eliminados) y puede usarlas; ve Datos en modo consulta (sin editar) y NO
//   ve Administración. Desde la tanda 72 tampoco ve Kardex, Anecdotario,
//   Minuto 31, Guardias festivas, Tiempo extra, Nivelaciones, Expediente
//   electrónico ni Base de datos 08. Tanda 73: Fórmulas (módulo de la tanda
//   72, también para privilegio 2) vive al FINAL del menú, en la sección
//   Datos, después de Antigüedades.
//   Si el usuario (privilegio 2) tiene unidad asignada, esa unidad se muestra
//   automáticamente en kardex/anecdotario/base de datos/plantillas, sin cambio.
(function () {
    'use strict';

    // Tanda 51 — sesión por pestaña: sessionStorage manda sobre localStorage
    // para usuario/privilegio/nombre. Así, si en una pestaña se inicia sesión
    // con el administrador y en OTRA con un usuario distinto, cada pestaña
    // conserva SU sesión (localStorage es compartido por todas las pestañas
    // del mismo navegador; sessionStorage no). Al reconciliar, si la pestaña
    // trae su propia sesión se pisa la global para que las páginas que leen
    // localStorage directamente (nombre en el encabezado, guardas de sesión)
    // sigan viendo al usuario de ESTA pestaña.
    function sesionPorPestana() {
        var claves = ['usuario', 'privilegio', 'nombre'];
        var propia = false;
        try {
            claves.forEach(function (k) { if (sessionStorage.getItem(k) != null) propia = true; });
        } catch (e) { return; }
        if (!propia) return;
        try {
            var ssU = String(sessionStorage.getItem('usuario') || '').trim();
            var lsU = String(localStorage.getItem('usuario') || '').trim();
            if (ssU && ssU !== lsU) {
                claves.forEach(function (k) {
                    var v = sessionStorage.getItem(k);
                    if (v != null) localStorage.setItem(k, v);
                });
            }
        } catch (e) {}
    }
    sesionPorPestana();

    // ============================================================
    // Tanda 62 — Actualización automática del código (service worker).
    // Se registra el SW en TODAS las páginas (antes solo en index.html):
    // así la revisión de versión ocurre en cada navegación, venga de donde
    // venga el usuario. updateViaCache:'none' obliga al navegador a pedir
    // sw.js SIEMPRE al servidor (sin usar su caché HTTP), y cuando un SW
    // nuevo toma el control (skipWaiting + clients.claim) la página se
    // recarga UNA sola vez para tomar el código nuevo en la misma visita.
    // Sin esto los equipos seguían viendo el kárdex viejo (todo azul /
    // SAB-DOM) aunque el servidor ya tuviera los arreglos.
    // ============================================================
    (function registroSW() {
        if (!('serviceWorker' in navigator)) return;
        var habiaSW = !!navigator.serviceWorker.controller; // ¿ya había un SW al abrir?
        try {
            navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' })
                .catch(function () { /* sin conexión o sin soporte: seguir sin SW */ });
        } catch (e) { return; }
        // Nuevo SW tomando el control de esta página: recargar UNA vez.
        // El guard de sessionStorage evita bucles de recarga.
        navigator.serviceWorker.addEventListener('controllerchange', function () {
            if (!habiaSW) return; // primera instalación: no hace falta recargar
            try {
                if (sessionStorage.getItem('swRecargado') === '1') return;
                sessionStorage.setItem('swRecargado', '1');
            } catch (e) {}
            try { window.location.reload(); } catch (e2) {}
        });
    })();

    function lsGet(k) {
        var v = '';
        try { v = sessionStorage.getItem(k) || ''; } catch (e) {}
        if (!v) { try { v = localStorage.getItem(k) || ''; } catch (e) {} }
        return v;
    }
    function lsJson(k, def) {
        try {
            var v = JSON.parse(localStorage.getItem(k) || '');
            return (v == null) ? def : v;
        } catch (e) { return def; }
    }

    var Sesion = {
        usuario: function () {
            return String(lsGet('usuario')).trim();
        },
        privilegio: function () {
            var p = String(lsGet('privilegio')).trim();
            // Por compatibilidad, sin privilegio guardado se trata de administrador
            return (p === '1' || p === '2') ? p : '1';
        },
        esAdmin: function () {
            return this.privilegio() === '1';
        },
        unidadAsignada: function () {
            var u = this.usuario();
            if (!u) return '';
            var map = lsJson('usuariosUnidades', {}) || {};
            return String(map[u] || '').trim();
        },
        // Tanda 72 — turno asignado al usuario: sexta columna de usuarios.html,
        // tomada del catálogo del código turno.html (turnosHospital). Si el
        // usuario tiene turno asignado, la base de datos (xt) lo muestra en
        // automático al abrirla.
        turnoAsignado: function () {
            var u = this.usuario();
            if (!u) return '';
            var map = lsJson('usuariosTurnos', {}) || {};
            return String(map[u] || '').trim();
        },
        // ¿La unidad debe quedarse fija (sin selector)? Sí cuando el usuario
        // tiene unidad asignada y no es administrador.
        unidadFija: function () {
            return !this.esAdmin() && !!this.unidadAsignada();
        },
        // Datos generales guardados por unidad (datos_generales.html).
        // Tanda 74: si la clave EXACTA no está, se busca por comparación
        // NORMALIZADA (mayúsculas/minúsculas, acentos y espacios múltiples).
        // Así, un registro cuya unidad vino escrita distinta al catálogo
        // (p. ej. "H.G.Z. NO. 24" en el CSV contra "H.G.Z. No. 24" en el
        // catálogo) ya no pierde sus datos generales en kárdex y
        // anecdotarios: antes el kárdex masivo salía con los encabezados de
        // OTRA unidad (la del doc general) por no encontrar la clave exacta.
        datosGeneralesDe: function (unidad) {
            var map = lsJson('datosGeneralesUnidades', {}) || {};
            var u = String(unidad || '').trim();
            var d = (u && map[u]) ? map[u] : null;
            if (d && typeof d === 'object') return d;
            var norm = function (s) {
                return String(s == null ? '' : s).trim().toUpperCase()
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
                    .replace(/\s+/g, ' ');
            };
            var nu = norm(u);
            if (nu) {
                var keys = Object.keys(map);
                for (var i = 0; i < keys.length; i++) {
                    if (norm(keys[i]) === nu) {
                        var dd = map[keys[i]];
                        return (dd && typeof dd === 'object') ? dd : null;
                    }
                }
            }
            return null;
        },
        // Deja el espejo 'datosGenerales' (que leen los formatos) con los datos
        // de la unidad indicada, si existen; si no, no lo toca.
        espejarDatosGenerales: function (unidad) {
            var d = this.datosGeneralesDe(unidad);
            if (d) {
                try { localStorage.setItem('datosGenerales', JSON.stringify(d)); } catch (e) {}
                return d;
            }
            return null;
        },
        // Menú según privilegio: privilegio 2 ve "Usuario" (inicio, add
        // trabajador, base de datos xt, plantillas y datos eliminados) y
        // "Datos" (en consulta; Fórmulas, tanda 73, vive al final de esa
        // sección); solo se oculta "Administración"
        // (base de datos, unidades, usuarios). Tanda 72: además, privilegio 2
        // NO ve Kardex, Anecdotario, Minuto 31, Guardias festivas, Tiempo
        // extra, Nivelaciones, Expediente electrónico ni Base de datos 08.
        // Se llama después de que la página inserta menu.html en el sidebar.
        MODULOS_OCULTOS_PRIV_2: ['link-kardex', 'link-anecdotario', 'link-minuto31',
            'link-guardias-festivas', 'link-tiempo-extra', 'link-nivelaciones',
            'link-expediente-electronico', 'link-base-datos-08'],
        aplicarMenu: function () {
            var secciones = document.querySelectorAll('.sidebar-section');
            if (!secciones.length) return;
            if (this.esAdmin()) return;      // privilegio 1: todo visible
            // Sin acentos al comparar: "Administración" -> "ADMINISTRACION"
            var sinAcentos = function (txt) {
                return String(txt || '').trim().toUpperCase()
                    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
            };
            secciones.forEach(function (sec) {
                var t = sec.querySelector('.section-title');
                var nombre = t ? sinAcentos(t.textContent) : '';
                // Privilegio 2: sin Administración (Usuario y Datos visibles)
                if (nombre === 'ADMINISTRACION') sec.style.display = 'none';
            });
            // Tanda 72 — privilegio 2: ocultar los módulos de la sección
            // Usuario que solo corresponden al administrador.
            this.MODULOS_OCULTOS_PRIV_2.forEach(function (id) {
                var link = document.getElementById(id);
                if (link) link.style.display = 'none';
            });
        },
        // Catálogos en modo consulta (privilegio 2, menú Datos).
        soloLectura: function () {
            return this.privilegio() === '2';
        },

        // Personal de una lista reflejado a la unidad asignada del usuario
        // (la que el administrador puso en Usuarios).
        filtrarPorUnidad: function (lista) {
            var u = this.unidadAsignada();
            if (!u) return lista || [];
            return (lista || []).filter(function (r) {
                return String((r && r.unidad) || '').trim().toUpperCase() === u.toUpperCase();
            });
        },

        // ---- Estilos compartidos del menú de usuario y la guía de unidad ----
        _estilos: function () {
            if (document.getElementById('sesion-estilos')) return;
            var st = document.createElement('style');
            st.id = 'sesion-estilos';
            st.textContent = ''
                + '.user-initial { position: relative; cursor: pointer; }'
                + '#guia-unidad { display: flex; align-items: center; gap: 8px; background: #eef2ff; border: 1px solid #e2e8f0; color: #112A49; font-weight: 600; font-size: 13px; padding: 10px 14px; border-radius: 12px; margin-bottom: 16px; flex-wrap: wrap; }'
                + '#guia-unidad svg { width: 16px; height: 16px; flex: none; }'
                + '.sesion-menu { position: absolute; top: calc(100% + 10px); right: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 14px; box-shadow: 0 12px 30px rgba(15,23,42,.18); padding: 14px; width: 240px; z-index: 1000; display: none; font-family: inherit; text-align: left; }'
                + '.sesion-menu.open { display: block; }'
                + '.sesion-menu .sm-nombre { font-weight: 800; color: #112A49; font-size: 14px; margin: 0; }'
                + '.sesion-menu .sm-dato { color: #64748b; font-size: 12px; margin: 3px 0 0 0; }'
                + '.sesion-menu .sm-unidad { color: #112A49; font-weight: 700; }'
                + '.sesion-menu .sm-cerrar { margin-top: 12px; width: 100%; background: #d93025; color: #fff; border: none; border-radius: 10px; padding: 10px 12px; font-weight: 700; font-size: 13px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; }'
                + '.sesion-menu .sm-cerrar:hover { background: #b3261e; }'
                + '.sesion-menu .sm-cerrar svg { width: 14px; height: 14px; }';
            document.head.appendChild(st);
        },

        // ---- Menú de usuario: pulsar la bolita (inicial) abre una tarjeta con
        //      el nombre, la unidad asignada y el botón "Cerrar sesión".
        montarMenuUsuario: function () {
            var self = this;
            var bolita = document.getElementById('user-initial');
            if (!bolita || bolita.dataset.sesionLista) return;
            bolita.dataset.sesionLista = '1';
            this._estilos();
            var nombre = String(lsGet('nombre') || 'Usuario');
            if (!bolita.textContent || bolita.textContent === 'U') bolita.textContent = nombre.charAt(0).toUpperCase();
            var svgOut = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>';
            var unidad = this.unidadAsignada();
            var menu = document.createElement('div');
            menu.className = 'sesion-menu';
            menu.innerHTML = ''
                + '<p class="sm-nombre">' + escTxt(nombre) + '</p>'
                + '<p class="sm-dato">Usuario: ' + escTxt(this.usuario()) + '</p>'
                + '<p class="sm-dato">Unidad: <span class="sm-unidad">' + escTxt(unidad || 'Sin unidad asignada') + '</span></p>'
                + '<button type="button" class="sm-cerrar">' + svgOut + ' Cerrar sesión</button>';
            bolita.appendChild(menu);
            bolita.addEventListener('click', function (e) {
                e.stopPropagation();
                menu.classList.toggle('open');
            });
            document.addEventListener('click', function (e) {
                if (!bolita.contains(e.target)) menu.classList.remove('open');
            });
            menu.querySelector('.sm-cerrar').addEventListener('click', function () {
                // Cerrar sesión: limpia la sesión y regresa al login.
                // Los filtros de la base también se borran: la próxima sesión
                // empieza en blanco (solo la unidad asignada del usuario).
                ['usuario', 'privilegio', 'nombre'].forEach(function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (err) {} });
                try { localStorage.removeItem('filtrosBaseDatosVuelta'); sessionStorage.removeItem('filtrosBaseDatosVuelta'); } catch (err) {}
                window.location.href = 'index.html';
            });
        },

        // ---- Guía de unidad hasta arriba de la página: refleja la unidad que
        //      el administrador le colocó al usuario que inició sesión.
        montarGuiaUnidad: function () {
            var cont = document.querySelector('main .container') || document.querySelector('.container');
            if (!cont || document.getElementById('guia-unidad')) return;
            this._estilos();
            var unidad = this.unidadAsignada();
            var svg = '<svg viewBox="0 0 24 24" fill="none" stroke="#112A49" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>';
            var d = document.createElement('div');
            d.id = 'guia-unidad';
            d.innerHTML = svg + '<span>Unidad de trabajo:</span> <b>' + escTxt(unidad || 'Sin unidad asignada') + '</b>';
            cont.insertBefore(d, cont.firstChild);
        }
    };

    function escTxt(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
    }

    window.Sesion = Sesion;
})();
