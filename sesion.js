// sesion.js — Sesión, privilegio y unidad asignada del usuario, compartido por
// todas las páginas. Se incluye con:
//     <script src="sesion.js"></script>
// (antes del script de la página; no necesita Firebase).
//
// Datos que usa (todo en localStorage):
//   usuario            -> id del usuario con sesión iniciada (login)
//   privilegio         -> '1' (administrador) o '2' (consulta)
//   usuariosUnidades   -> mapa { usuario: unidad } capturado en usuarios.html
//   datosGeneralesUnidades -> mapa { unidad: datosGenerales } de datos_generales.html
//
// Expone el objeto global window.Sesion:
//   Sesion.usuario()            -> 'rocio' (o '' sin sesión)
//   Sesion.privilegio()         -> '1' | '2' ('1' por compatibilidad si falta)
//   Sesion.esAdmin()            -> true solo para privilegio '1'
//   Sesion.unidadAsignada()     -> 'HGR 1' (unidad del usuario; '' si no tiene)
//   Sesion.unidadFija()         -> true si el usuario tiene unidad asignada
//                                  y NO es administrador: la unidad se fija
//                                  (sin opción de cambio) en kardex, anecdotario,
//                                  base de datos, plantilla por servicio y por categoría.
//   Sesion.datosGeneralesDe(u)  -> datos generales de esa unidad (mapa por unidad)
//   Sesion.espejarDatosGenerales(u) -> deja 'datosGenerales' apuntando a la unidad u
//                                  (los formatos leen ese espejo)
//   Sesion.aplicarMenu()        -> oculta del menú lateral las secciones que el
//                                  privilegio no debe ver: privilegio 2 solo ve
//                                  "Datos" (ni Usuario ni Administración).
//   Sesion.soloLectura()        -> true si el privilegio es 2: los catálogos del
//                                  menú Datos quedan en modo consulta (sin Editar).
//
// Reglas del sistema:
//   Privilegio 1: ve Datos y Administración; puede hacer cambios en ambos menús.
//   Privilegio 2: solo ve el menú Datos, sin cambios, y sin Administración.
//   Si el usuario (privilegio 2) tiene unidad asignada, esa unidad se muestra
//   automáticamente en kardex/anecdotario/base de datos/plantillas, sin cambio.
(function () {
    'use strict';

    function lsGet(k) {
        try { return localStorage.getItem(k) || ''; } catch (e) { return ''; }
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
        // ¿La unidad debe quedarse fija (sin selector)? Sí cuando el usuario
        // tiene unidad asignada y no es administrador.
        unidadFija: function () {
            return !this.esAdmin() && !!this.unidadAsignada();
        },
        // Datos generales guardados por unidad (datos_generales.html).
        datosGeneralesDe: function (unidad) {
            var map = lsJson('datosGeneralesUnidades', {}) || {};
            var u = String(unidad || '').trim();
            var d = (u && map[u]) ? map[u] : null;
            return (d && typeof d === 'object') ? d : null;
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
        // Menú según privilegio: privilegio 2 solo ve la sección "Datos".
        // Se llama después de que la página inserta menu.html en el sidebar.
        aplicarMenu: function () {
            var secciones = document.querySelectorAll('.sidebar-section');
            if (!secciones.length) return;
            if (this.esAdmin()) return;      // privilegio 1: todo visible
            secciones.forEach(function (sec) {
                var t = sec.querySelector('.section-title');
                var nombre = t ? String(t.textContent || '').trim().toUpperCase() : '';
                // Privilegio 2: solo "Datos" (sin Usuario ni Administración)
                if (nombre !== 'DATOS') sec.style.display = 'none';
            });
        },
        // Catálogos en modo consulta (privilegio 2, menú Datos).
        soloLectura: function () {
            return this.privilegio() === '2';
        }
    };

    window.Sesion = Sesion;
})();
