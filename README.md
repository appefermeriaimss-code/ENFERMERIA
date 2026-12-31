# Proyecto de Enfermería — Hospital de Ortopedia

Sistema web (PWA) de gestión de enfermería del **Hospital de Ortopedia**.
Permite llevar el **kardex**, el **rol de turnos**, la **marca** de asistencia,
las **veladas**, los **días festivos** y la **configuración general** de la unidad.

© 2026 JCBECMAT. Todos los derechos reservados.

---

## 1. Cómo está hecho

- **Frontend:** HTML + CSS + JavaScript puro (sin framework de build).
- **Estilos:** Variables CSS, fuente *Inter* y *Segoe UI*.
- **Iconos:** [Lucide](https://lucide.dev) (menú lateral) y [Font Awesome 6](https://fontawesome.com) (login).
- **Gráficas del dashboard:** [Chart.js](https://www.chartjs.org).
- **Base de datos / auth:** [Firebase Firestore](https://firebase.google.com) (modo `compat`).
- **Autenticación de usuarios:** Google Apps Script (web app) que valida usuario/contraseña y devuelve `nombre` + `privilegio`.
- **PWA:** `manifest.json` + service worker (`sw.js`) para instalación y uso offline.
- **Imágenes:** logos alojados en `i.ibb.co` (referenciados por URL).

---

## 2. Estructura del proyecto

```
proyecto_enfermeria/
├── index.html            ← Página de LOGIN (punto de entrada)
├── inicio.html           ← Dashboard / pantalla principal tras login
├── menu.html             ← Menú lateral (se inyecta con fetch() en cada página)
├── kardex.html           ← Módulo Kardex (cuestionario)
├── formato_kardex.html   ← Formato imprimible "Rol Vacacional" (se abre desde kardex)
├── anecdotario.html      ← Módulo Anecdotario (cuestionario)
├── formato_anecdotario.html ← Formato imprimible "Anecdotario y Evaluación" (anverso + reverso, Carta horizontal)
├── datos_generales.html  ← Configuración institucional y de personal (?src=base | ?src=datos)
├── rol.html              ← Rol de turnos
├── marca.html            ← Marca de asistencia
├── veladas.html          ← Veladas
├── dias_festivos.html    ← Días festivos
├── servicio.html         ← ⚠ PLACEHOLDER (ver sección 5)
├── categoria.html        ← ⚠ PLACEHOLDER (ver sección 5)
├── manifest.json         ← Manifest de la PWA (completo/funcional)
├── sw.js                 ← Service Worker (completo/funcional)
└── README.md             ← Este documento
```

> Nota: todos los HTML están **en la misma carpeta (plano)** para que los enlaces
> relativos entre páginas (`href="inicio.html"`, `fetch('menu.html')`, etc.) funcionen.
> No muevas los HTML a subcarpetas sin reajustar las rutas.

---

## 3. Archivos entregados por el usuario (10)

| Archivo | Líneas | Título | Función |
|---|---:|---|---|
| `index.html` | 307 | Inicio de Sesión \| Enfermería | Login. Llama a Google Apps Script, guarda `usuario`/`nombre`/`privilegio` en `localStorage` y registra al usuario en Firestore (`usuarios`). |
| `inicio.html` | 224 | Inicio \| Enfermería | Dashboard con tarjetas de estadísticas y gráficas (Chart.js). |
| `menu.html` | 23 | — | Fragmento HTML del menú lateral. Se inyecta con `fetch('menu.html')` en todas las páginas internas. |
| `kardex.html` | 438 | Kardex \| Enfermería | Listado/edición del kardex; botón que abre `formato_kardex.html`. |
| `formato_kardex.html` | 1057 | Formato de Rol Vacacional \| Enfermería | Formato imprimible del kardex/rol vacacional. |
| `datos_generales.html` | 252 | Datos Generales \| Enfermería | Formulario de información institucional y personal de enfermería. Lee el parámetro `?src=base` o `?src=datos` para resaltar el botón activo. |
| `rol.html` | 253 | Rol \| Enfermería | Gestión del rol de turnos. |
| `marca.html` | 255 | Marca \| Enfermería | Marca de asistencia. |
| `veladas.html` | 285 | Veladas \| Enfermería | Gestión de veladas. |
| `dias_festivos.html` | 253 | Días Festivos \| Enfermería | Gestión de días festivos. |

**Entrega posterior (anecdotario):** el usuario entregó además dos bloques de
código — *ANECDOTARIO FRONTAL* (anverso) y *ANECDOTARIO REVERSO* — que se
combinaron en un solo archivo:

| Archivo | Origen | Función |
|---|---|---|
| `formato_anecdotario.html` | Anverso + Reverso (entregados por el usuario) | Formato imprimible del anecdotario, 2 páginas Carta horizontal. Se añadió el shell de la app, el rellenado dinámico de datos y la descarga PDF. |

---

## 4. Archivos añadidos para que el proyecto sea navegable

Estos archivos **no** estaban entre los entregados pero **sí** eran referenciados
por el código existente (o fueron pedidos expresamente); se incluyen para que la
navegación, la PWA y el módulo anecdotario funcionen:

| Archivo | Origen | Estado |
|---|---|---|
| `manifest.json` | `index.html` (`<link rel="manifest" href="manifest.json">`) | ✅ Funcional (manifest de la PWA) |
| `sw.js` | `index.html` (`navigator.serviceWorker.register('./sw.js')`) | ✅ Funcional (service worker cache-first) |
| `servicio.html` | `menu.html` enlace "Servicio" | ⚠ **PLACEHOLDER** — marco vacío con el mismo estilo. **Reemplázalo por tu versión real.** |
| `categoria.html` | `menu.html` enlace "Categoría" | ⚠ **PLACEHOLDER** — marco vacío con el mismo estilo. **Reemplázalo por tu versión real.** |
| `anecdotario.html` | Pedido por el usuario (ítem "Anecdotario" del menú) | ✅ Cuestionario funcional (Nombre, Matrícula, Categoría, CURP + Delegación/Unidad autollenados de Firebase). Botones *Cancelar* y *Enviar anecdotario*. Al enviar guarda en Firebase (`anecdotario`) y redirige a `formato_anecdotario.html` para descargar el PDF. |

Los dos placeholders ya incluyen el header, el menú lateral inyectado y la
configuración de Firebase, así que al reemplazarlos solo tienes que añadir el
formulario/tabla propios del módulo.

---

## 5. Configuración de Firebase

El proyecto usa **dos** proyectos de Firebase distintos (ya configurados en el código):

### 5.1 Login (`index.html`) — proyecto `loretoapp-2ca14`
```
authDomain:   loretoapp-2ca14.firebaseapp.com
projectId:    loretoapp-2ca14
```
Solo se usa para registrar/actualizar el documento del usuario en la colección
`usuarios` tras un login correcto.

### 5.2 Resto de la app — proyecto `enfermeria-7e72e`
```
authDomain:   enfermeria-7e72e.firebaseapp.com
projectId:    enfermeria-7e72e
```
Colecciones usadas (detectadas en el código):
- `configuracion` → documento `datos_generales` (información institucional y de personal).
- `kardex` → registros del kardex.
- `anecdotario` → registros del anecdotario (doc = matrícula del trabajador).
- `usuarios` → usuarios (también desde el login).

> ⚠ **Seguridad:** las API keys de Firebase están embebidas en el código frontend.
> Esto es normal en apps web (las claves de Firebase web son públicas), pero
> asegúrate de tener **reglas de Firestore** correctas en la consola de Firebase
> para no exponer escrituras públicas.

---

## 6. Autenticación (Google Apps Script)

`index.html` valida usuario/contraseña contra un Google Apps Script desplegado
como web app:

```
POST https://script.google.com/macros/s/AKfycbxRaB2bWj5gpct37Uo_3kM1-utx2vLBlY4ZThug0iVg23NgEmLuS1ijqUROAZ_293RT/exec
Content-Type: text/plain;charset=utf-8
Body: {"usuario": "...", "contrasena": "..."}
```

Respuesta esperada (JSON):
- Éxito: `{ "success": true, "nombre": "...", "privilegio": "..." }`
- Fallo: `{ "success": false, "mensaje": "..." }`

Tras el éxito se guarda en `localStorage`:
- `usuario` → el ID ingresado
- `nombre` → nombre devuelto
- `privilegio` → privilegio devuelto

y se redirige a `inicio.html`.

---

## 7. Cómo ejecutarlo

Como las páginas cargan el menú con `fetch('menu.html')` y registran un
service worker, **no abras los archivos con `file://`** (el navegador bloquea
el fetch local). Sírvelo por HTTP:

**Opción A — Python (rápida, para probar en local):**
```bash
cd proyecto_enfermeria
python3 -m http.server 8080
# Abre http://localhost:8080/index.html
```

**Opción B — Node:**
```bash
cd proyecto_enfermeria
npx serve .
```

**Opción C — Hosting estático:** sube toda la carpeta a Firebase Hosting,
Netlify, GitHub Pages, Vercel, etc. No hace falta build.

---

## 8. Cosas a tener en cuenta / pendientes

1. **`servicio.html` y `categoria.html` son placeholders.** Sustitúyelos por
   las versiones reales cuando las tengas; si no, el menú llevará a una página
   "pendiente" (no rompe nada, pero no hace nada útil todavía).
2. **Logos en `i.ibb.co`:** si esos enlaces caducan, los logos dejarán de verse.
   Considera descargarlos y servirlos localmente (por ejemplo en una carpeta
   `assets/`).
3. **Reglas de Firestore:** revisa que las reglas del proyecto `enfermeria-7e72e`
   permitan lectura/escritura solo a usuarios autenticados o autorizados.
4. **Service worker:** `sw.js` usa `enfermeria-cache-v1`. Si cambias los
   archivos y quieres forzar la actualización en los dispositivos que ya lo
   instalaron, sube el número de versión del cache (`CACHE_NAME`).
5. **`maximum-scale=1.0, user-scalable=no`** está en varias páginas: impide el
   zoom del usuario. Si necesitas accesibilidad, quita ese atributo.

---

## 9. Mapa de navegación

```
index.html (login)
   │  (login OK)
   ▼
inicio.html ──┐
   │          │  (todas las páginas internas cargan menu.html por fetch)
   ▼          │
kardex.html   │
   │          │
   └──► formato_kardex.html
              │
anecdotario.html
   │  (Enviar anecdotario → guarda en Firebase + localStorage)
   ▼
formato_anecdotario.html?auto=1  (anverso + reverso, descarga PDF Carta horizontal)
              │
datos_generales.html (?src=base | ?src=datos)
rol.html
marca.html
dias_festivos.html
veladas.html
servicio.html   (placeholder)
categoria.html  (placeholder)
```

---

## 10. Dashboard, antigüedades con calendario y plantilla por categoría

### 10.1 Dashboard (`inicio.html`) — tanda 38
Bajo el banner de bienvenida (intacto), con datos REALES de la unidad del
usuario (`localStorage('baseDatosPersonal')` + `Sesion.filtrarPorUnidad`,
respaldados en Firebase). Orden:
1. **Guía de unidad de trabajo** (la que el administrador puso en Usuarios).
2. **Etiquetas de turnos** MATUTINO / VESPERTINO / NOCTURNO / JORNADA
   ACUMULADA con su cantidad de trabajadores (la gráfica de turnos se
   eliminó: solo cuentan personas con nombre, las vacantes van aparte).
3. Sección **Categorías del Turno**: arriba los botones **TURNO** y
   **CATEGORÍA** (primero el turno, luego la categoría), después las
   **etiquetas por categoría** del turno elegido y al final las **plazas
   vacantes por categoría** (sin nombre en la base).
4. Tabla **Distribución por Descansos**: una barra por descanso CON
   trabajadores (los vacíos se eliminan; "SIN DESCANSO" queda siempre al
   final, aunque esté en 0) con el **número de trabajadores hasta arriba de
   cada barra**. El eje vertical sube **dos más del máximo** para que el
   número de la barra más alta siempre se alcance a ver. El catálogo
   oficial se trae de Firebase (`configuracion/descansos`) si el
   localStorage está vacío, con respaldo del kárdex.
El administrador sin unidad ve todas; el privilegio 2 solo su unidad.

### 10.1b Exportar CSV (`descansos.html`) — tanda 38
La página Descansos trae el botón **Exportar CSV**: descarga
`descansos.csv` en **dos columnas** (N° del 1 al 16 y DESCANSO), con BOM
UTF-8 y línea `sep=;` para que Excel lo abra siempre separado en columnas
con acentos correctos; los espacios vacíos van como "Sin asignar".

### 10.2 Antigüedades con calendario (`antiguedades.html`)
Al presionar "Editar" las dos fechas se capturan con el **calendario** del
navegador (input `type=date`): no hay que teclear nada y se evita escribir
fechas con error. En consulta se siguen viendo en formato DD/MM/AAAA y lo
guardado (localStorage + Firebase `configuracion/antiguedades`) sigue siendo
DD/MM/AAAA para que la base de datos siga sumando por quincenas igual.

### 10.3 Plantilla por categoría (`plantilla_xcategoria.html`)
El selector de CATEGORÍA tiene el mismo estilo y el mismo ANCHO que el
botón de TURNO (se uniformizan con JS al cargar y cuando la base llega de
Firebase), como los botones de acción de la base de datos.

### 10.4 Importar CSV por unidad (`base_de_datos.html` / `base_de_datos_xt.html`) — tanda 39
Antes, importar el CSV de una unidad **borraba** la base de datos ya subida
(la importación reemplazaba TODA la base). Ahora la importación es **por
unidad**: los registros del CSV se quedan con su unidad (columna UNIDAD del
CSV; si viene vacía, la del filtro de unidad) y sustituyen SOLO los
registros previos de esa unidad; **las demás unidades se conservan
intactas**. El filtro de unidad salta a la unidad importada para ver el
reflejo al momento, y al elegir cualquier unidad en el filtro se presenta
la base que ya se tenía guardada de esa unidad (la base completa —todas
las unidades— sigue guardada en `localStorage('baseDatosPersonal')` y en el
respaldo de Firebase `configuracion/baseDatosPersonal`). Las filas sin
unidad se conservan siempre (visibles con Unidad = todas).

### 10.5 Contador por unidad y columna OBSERVACIONES — tanda 40
- **Contador de registros:** al seleccionar una unidad en el filtro cuenta
  SOLO los registros de ESA unidad ("N registros en la base de datos de
  UNIDAD"), no la sumatoria total de la base completa. Con Unidad = todas
  sigue dando el total. `base_de_datos_xt.html` cuenta los de la unidad
  asignada al usuario.
- **`base_de_datos_xt.html` trae SOLO la unidad asignada:** la tabla se
  filtra SIEMPRE por la columna UNIDAD con la unidad que el administrador
  le asignó al usuario en `usuarios.html` (nunca muestra todas las bases);
  sin unidad asignada no muestra registros y lo indica.
- **Columna nueva OBSERVACIONES** (texto libre, editable por fila) después
  de NOMBRE DEL TITULAR, mismo ancho (230px). Incluida en la plantilla,
  importación y exportación de CSV; un CSV viejo sin esa columna sigue
  importando sin romper (queda vacía).
- **Anchos:** columna # +15% (44→51px), MATRÍCULA DEL TITULAR −10%
  (150→135px).

### 10.6 Pestaña base de datos: unidad obligatoria — tanda 41
- **Sin unidad seleccionada no se muestra ninguna base de datos.** Al entrar
  a la pestaña el filtro arranca en el placeholder "Unidad" y la vista queda
  vacía con el aviso de elegir unidad; ya no existe la vista "todas".
- **Descarga masiva por unidad:** kárdex en blanco, kárdex con vacaciones,
  anecdotario horizontal y anecdotario vertical descargan SOLO los formatos
  de la unidad seleccionada (antes sumaba todas las bases). Los contadores
  del modal (Todos/Matutino/Vespertino/Nocturno) son de esa unidad.
- **Coherencia del flujo:** Importar CSV, Agregar, Editar, Eliminar y las
  descargas de fila piden unidad elegida; Exportar CSV, Plantilla y Limpiar
  siguen operando sobre la base completa (respaldo). "Borrar filtros" ya no
  quita la unidad. Tras importar el CSV de una unidad la pestaña salta a esa
  unidad (tanda 39). `base_de_datos_xt.html` limita su descarga masiva a la
  unidad asignada al usuario.

### 10.7 Privilegio 2: menú Usuario y edición en xt — tanda 42
- **`base_de_datos_xt.html` sin Agregar ni Eliminar:** el usuario solo puede
  EDITAR filas (y descargar formatos); ya no puede crear trabajadores ni
  borrarlos. Para privilegio 2 el botón Editar ahora sí se ve (antes la vista
  era de pura consulta); Importar CSV y Plantilla siguen ocultos para ese
  privilegio.
- **Menú lateral de privilegio 2:** ve la sección **Usuario** completa
  (Inicio, Kárdex, Anecdotario, Base de Datos xt, P. de servicio y
  P. por categoría) y puede usarlas; ve la sección **Datos** en modo
  consulta (sin editar, como ya era); **Administración** sigue oculta
  (base de datos admin, unidades, usuarios). Privilegio 1 (admin) sigue
  viendo las tres secciones. El cambio vive en `sesion.js`
  (`aplicarMenu()`, comparación sin acentos), así que aplica a todas las
  páginas con menú lateral.

### 10.8 Formatos con los Datos Generales de la unidad correcta — tanda 43
- **Problema:** al subir una base nueva (p. ej. H. de Ortopedia o HGZ 24) y
  descargar kárdex/anecdotarios (por fila o masivos) salían los encabezados y
  firmas de la ÚLTIMA unidad visitada en "Datos Generales"; había que entrar
  ahí, elegir el hospital y recién entonces descargar.
- **Causa:** `mapearKardex`/`mapearAnecdotario` no llevaban la unidad del
  trabajador (los formatos no podían buscar sus datos por unidad) y el mapa
  `datosGeneralesUnidades` + el espejo `datosGenerales` de localStorage solo
  se refrescaban al visitar datos_generales.html.
- **Arreglos:** la unidad viaja con el trabajador en los 4 formatos por fila
  y en la masiva (espejo a la unidad de CADA fila); base_de_datos y xt
  refrescan el mapa por unidad desde Firebase al cargar (después de cargar
  usuariosUnidades, con re-espejo para privilegio 2); formato_kardex y
  anecdotarios H/V refrescan el mapa desde la nube antes de decidir
  encabezados/jefe; plantilla de servicio y por categoría refrescan el mapa
  y re-espejan la unidad asignada, y la plantilla por servicio abierta desde
  la BD (parámetro `autoUnidad`) usa el personal y los datos generales de la
  unidad de esa fila.

### 10.9 Respaldo de la base POR UNIDAD en Firestore — tanda 44
- **Problema:** al importar el CSV de una 3ª unidad (p. ej. H. de Ortopedia
  con Traumato y HGZ 24 ya cargadas) la importación se veía bien, pero al
  cerrar y reabrir la aplicación la unidad nueva desaparecía.
- **Causa:** `saveCloud()` escribía TODAS las unidades en UN solo documento
  de Firestore (`configuracion/baseDatosPersonal`). Firestore limita cada
  documento a 1 MB: con la 3ª unidad lo rebasaba, la escritura fallaba EN
  SILENCIO (solo `console.warn`) y, al reabrir, la sincronización "la nube
  manda" restauraba el doc viejo de 2 unidades y pisaba la base local.
  Con el plan de ~100 unidades el doc único nunca habría funcionado.
- **Arreglo:** la base se respalda en la colección **`baseDatosUnidades`**
  (UN documento por hospital, sin límite práctico):
  - Al guardar se escribe SOLO lo que cambió (snapshot por unidad): editar
    una fila reescribe solo el doc de esa unidad, no los 100.
  - Al cargar, los docs por unidad son la fuente de la verdad; el doc único
    viejo aporta solo las unidades que aún no tienen doc propio (migración
    automática: el primer guardado tras actualizar pasa todas las unidades
    a docs propios). "Limpiar" borra también los docs por unidad.
  - El doc único se sigue escribiendo como compatibilidad para versiones
    viejas de la app en otros equipos (mejor esfuerzo; con muchas unidades
    rebasa 1 MB y se omite sin aviso, porque ya no es la fuente de la verdad).
  - Los fallos de respaldo ahora se AVISAN (antes eran silenciosos), y el
    almacenamiento lleno del navegador también.
- **Nota de despliegue:** si las reglas de seguridad de Firestore del
  proyecto restringen colecciones, dar a `baseDatosUnidades` el mismo acceso
  que a `configuracion` (la colección es nueva).

### 10.10 "Unidad de Servicios Médicos" de los anecdotarios: texto institucional, no el nombre de la unidad — tanda 45
- **Problema:** al descargar un anecdotario (horizontal o vertical, por fila o
  masivo) el campo "Unidad de Servicios Médicos" salía con el NOMBRE de la
  unidad del trabajador (p. ej. `HOSPITAL DE ORTOPEDIA`) en vez del texto de
  Datos Generales → Información Institucional → primer campo
  "Unidad de Servicios Médicos" (p. ej. `U.M.A.E. HOSPITAL DE ORTOPEDIA …`).
- **Causa (tanda 43):** para que encabezados y jefe salieran de los datos
  generales de la unidad del trabajador, `mapearAnecdotario()` empezó a mandar
  la CLAVE de unidad con el trabajador, y el formato la imprimía tal cual en
  el campo; ya nadie la sustituía por el texto institucional. El kardex no se
  vio afectado (ya pinta `generalData.unidad`).
- **Arreglo** (`formato_anecdotario_horizontal.html` /
  `formato_anecdotario_vertical.html`, cubre por fila y masiva, BD y xt):
  - `merged.unidad` sigue siendo la clave de búsqueda (no cambia).
  - El campo pinta `merged.usm` = texto "Unidad de Servicios Médicos" de los
    datos generales DE ESA unidad; si la unidad no tiene datos propios, usa el
    texto del doc general de configuración (mismo criterio que el kardex); el
    nombre de la unidad queda solo como último recurso para no dejar la línea
    vacía.

### 10.11 Edición con widgets, contador por filtros, descarga masiva en xt y Add trabajador — tanda 46
- **Editar en `base_de_datos_xt.html` (restringido):** el botón Editar solo
  abre como editables MATRÍCULA, NOMBRE, DESCANSOS, TURNO, FECHA DE INGRESO,
  ANTIGÜEDAD (AÑOS/QNAS./DÍAS), vacaciones R1-R4 y M1-M4, CURP, RFC,
  N° SEGURIDAD SOCIAL, SERVICIO 1/2, TIPO DE CONTRATACIÓN, MATRÍCULA Y NOMBRE
  DEL TITULAR y OBSERVACIONES. Plaza, tipo de plaza, categoría, categoría
  corta, horario y unidad quedan como texto (solo consulta).
- **Editar en `base_de_datos.html` (admin):** sigue abriendo TODA la fila,
  pero con los mismos widgets nuevos.
- **Widgets nuevos (ambas páginas):**
  - FECHA DE INGRESO: calendario nativo (`input type="date"`; acepta el valor
    guardado en dd/mm/aaaa o aaaa-mm-dd).
  - AÑOS: lista en blanco + 0 a 50 · QNAS.: en blanco + 0 a 24 · DÍAS: en
    blanco + 0 a 31.
  - R1-R4: en blanco + 1 al 24 · M1-M4: en blanco + 0 al 9 (la primera
    columna del código marca). Estas listas nuevas tienen prioridad sobre los
    catálogos viejos de rol/marca.
- **xt — descarga masiva hasta abajo:** el grupo "Descarga masiva" del pie
  (Kardex en blanco / con vacaciones, Anecdotario horizontal / vertical) ya
  no está oculto: el usuario de la xt descarga los formatos de SU unidad
  desde su propia página (sigue saliendo el diálogo de Todos/Matutino/
  Vespertino/Nocturno).
- **Contador (BD y xt):** además de la unidad, la cantidad reacciona a los
  filtros Turnos / Categorías / Descansos / Tipo de plaza (cuenta los
  registros de la unidad que cumplen los filtros activos).
- **Página nueva `Add_trabajador.html`** (ítem "Add trabajador" en el menú,
  sección Usuario, arriba de Inicio):
  - Buscador con autocompletado (como P. de servicio): escribe plaza,
    matrícula o nombre y elige al trabajador de la lista desplegable (muestra
    plaza + matrícula + nombre + categoría corta).
  - Al elegirlo se abre el cuestionario con las MISMAS columnas y widgets que
    el botón Editar de la xt (plaza, tipo de plaza, categoría, cat. corta,
    horario y unidad en solo consulta), con **Guardar** / **Cancelar**
    (cancelar pregunta si hay cambios sin guardar; guardar valida duplicados
    de plaza/matrícula/nombre y respalda la unidad en Firestore, tanda 44).
  - Abajo, botones para descargar el **Kardex en blanco**, el **Kardex con
    vacaciones**, el **Anecdotario horizontal** y el **Anecdotario vertical**
    del trabajador de la ficha (con sus datos generales de unidad, tanda 43).
  - El botón **Regresar APP** de esos formatos regresa a Add_trabajador para
    seguir descargando o editando a otro trabajador.
  - Privilegio 2 ve y edita solo su unidad asignada; el administrador ve toda
    la base.

### 10.12 Opciones de marca completas, Add trabajador por unidad y ajustes móviles — tanda 47
- **M1-M4 (vacaciones) en BD / xt / Add trabajador:** la lista desplegable
  ahora trae TODAS las opciones de la primera columna del código `marca.html`:
  0, 1, 2, 3, 4, 5, 6, 9 y las fracciones 0/7, 1/7, 2/7, 3/7, 4/7, 5/7 y 9/7
  (antes solo 0-9). Si el trabajador ya tiene un valor fuera de la lista
  (p. ej. "-"), se mantiene visible al final para no perderlo.
- **Menú:** "Add trabajador" queda POR BAJO de Inicio (sección Usuario).
- **Add trabajador — búsqueda por unidad:** la lista desplegable solo
  muestra trabajadores de la unidad asignada al usuario en `usuarios.html`
  (también para el administrador, si tiene unidad asignada; sin unidad
  asignada se ve toda la base). Antes el admin veía todas las unidades.
- **Add trabajador — lista desplegable:** sin columna "Cat. corta",
  separación entre plaza / matrícula / nombre reducida a la mitad (gap 5px)
  y el nombre ya no se corta (sin puntos suspensivos).
- **Add trabajador — celular (<=640px):** los 4 botones de descarga
  (Kardex en blanco / con vacaciones, Anecdotario horizontal / vertical)
  quedan del MISMO ancho en una rejilla de 2 columnas.
- **PWA (instalada en el celular):** la franja de estado del teléfono
  (hora, Wi-Fi, batería) ahora es del mismo color que el fondo de la
  aplicación (#112A49): `theme-color` del index, `background_color` y
  `theme_color` del manifest, y versión de caché nueva (`v47`) para que el
  celular descargue el cambio al abrir la app.

### 10.13 Borrar datos, botones móviles, 6 módulos nuevos y Exportar Excel — tanda 48
- **Add trabajador:** botón "Borrar datos" junto a Cancelar. Al pulsarlo sale
  un menú subyacente de confirmación; al confirmar se vacían TODOS los campos
  de la sección Editar trabajador (la ficha conserva la unidad; el trabajador
  NO se borra de la base de datos).
- **Anecdotario y Kardex (celular, <=640px):** los botones Cancelar /
  Borrar datos / Enviar ya no se salen de la pantalla: quedan en rejilla de
  2 columnas (Cancelar y Borrar datos arriba, Enviar ocupando el ancho
  completo abajo). En escritorio siguen en fila.
- **Menú lateral:** 6 módulos nuevos bajo "P. por categoría" — Minuto 31,
  Guardias festivas, Tiempo extra, Nivelaciones, Expediente electrónico y
  Base de datos 08. Cada página muestra "Módulo en desarrollo". Están en la
  sección Usuario: también los usa el privilegio tipo 2.
- **Servicio:** botón "Exportar Excel" junto al título (igual que el
  "Exportar CSV" de Descansos): descarga servicios.csv con sep=; y BOM que
  Excel abre directo en dos columnas (N° y SERVICIO, 100 filas, vacíos como
  "Sin asignar").
- **PWA:** versión de caché v48 (el celular descarga los cambios al abrir la
  app) y las 6 páginas nuevas en el precache del shell.

### 10.14 Menú lateral idéntico en los 6 módulos nuevos — tanda 49
- Las páginas de Minuto 31, Guardias festivas, Tiempo extra, Nivelaciones,
  Expediente electrónico y Base de datos 08 habían quedado con un menú
  lateral de aspecto distinto. Ahora usan el MISMO CSS del sidebar que
  todas las páginas existentes:
  - línea gris divisoria entre las secciones (Usuario / Administración /
    Datos), con la última sección sin borde;
  - hover de los enlaces con fondo gris claro (--bg-color), no azul;
  - menú activo con fondo azul claro (--light-blue), texto y barra azul
    fuerte de 4px a la izquierda — igual que Base de Datos, Inicio o
    Antigüedades;
  - mismo espaciado, tipografía y tamaño de iconos que el resto de la app.
- Privilegio 2: las secciones se siguen ocultando igual (sin
  Administración) y los 6 módulos siguen visibles.
- PWA: versión de caché v49.

### 10.15 Limpiar por unidad — tanda 50
- El botón Limpiar de la Base de Datos ya no borra todo de golpe: abre un
  submenú para elegir QUÉ eliminar.
- Opciones: "Todo" (elimina la base de datos de TODAS las unidades) o una
  unidad concreta, cada una con el número de registros que se borrarían;
  las filas sin unidad asignada van en "(Sin unidad)".
- La opción elegida queda marcada en rojo para que el usuario sepa qué
  unidad está eliminando; Confirmar permanece deshabilitado hasta elegir.
- Botones Cancelar (no borra nada) y Confirmar. Al confirmar se borra solo
  lo elegido, se respalda el cambio en Firebase (el documento de la unidad
  eliminada se borra de la nube) y el filtro de unidad vuelve a "Unidad"
  si la unidad eliminada era la que estaba elegida.
- Privilegio 2 con unidad asignada: solo ve y puede limpiar su unidad.
- PWA: versión de caché v50.

### 10.16 Anchura de columnas y CATEGORÍA contraída — tanda 51
- base_de_datos.html y base_de_datos_xt.html, columna CATEGORÍA: SIEMPRE
  nace contraída (ancho 0); el botón + del encabezado NOMBRE la abre por
  esa visita (ya no se recuerda la preferencia entre sesiones).
- Nuevos anchos: PLAZA 70 (-10%), TIPO DE PLAZA 63 (-10%), NOMBRE 306
  (-15%), FECHA DE INGRESO 121 (+15%), AÑOS/QNAS./DÍAS 110 (el doble) y
  R1-M4 110 (igual que antigüedad). Las columnas fijas (# hasta
  DESCANSOS) se recolocan con los nuevos anchos.

### 10.17 Plantillas sincronizadas para cualquier usuario — tanda 51
- plantilla_xservicios.html y plantilla_xcategoria.html ya leen la base de
  personal desde los docs POR UNIDAD de baseDatosUnidades (la fuente de la
  verdad desde la tanda 44) con la misma fusión que la Base de Datos; el
  doc único de compatibilidad solo aporta unidades sin doc propio.
- Antes, un usuario recién logueado veía "Sin coincidencias en la base de
  datos" y no podía elegir categorías ni agregar trabajadores (solo el
  administrador tenía la base en su equipo).

### 10.18 Menú de Add trabajador unificado — tanda 51
- Add_trabajador.html usa el mismo menú lateral que Base de Datos
  (divisor gris entre secciones, scroll propio, mismo espaciado).

### 10.19 App "ENF 2027" y sesión por pestaña — tanda 51
- manifest.json: name y short_name ahora "ENF 2027".
- La sesión (usuario/privilegio/nombre) también se guarda en
  sessionStorage: dos pestañas del mismo Chrome pueden mantener usuarios
  distintos (p. ej. administrador en una y capturista en otra). Cerrar
  sesión en una pestaña no cierra las demás.
- PWA: versión de caché v51.

### 10.20 Anchos tanda 52, Borrar datos y Limpiar desplegable
- base_de_datos.html y base_de_datos_xt.html: AÑOS/QNAS./DÍAS y R1-M4 a
  83px (-25%); TIPO DE PLAZA a 69px (+10%). Columnas fijas recolocadas.
- Add_trabajador.html: iconos del menú lateral a 24px como el resto de la
  app (antes 17px se veían más pequeños).
- Add_trabajador.html — "Borrar datos": deja EN BLANCO solo los campos
  editables (matrícula, nombre, descansos, turno, fecha de ingreso,
  años/quincena/días, vacaciones, CURP, RFC, N° de seguridad social,
  servicios, tipo de contratación, matrícula y nombre del titular y
  observaciones). La fila NO se elimina de la base de datos y conserva su
  plaza, tipo de plaza, categoría, horario y unidad (así el buscador la
  sigue encontrando por plaza).
- base_de_datos.html — Limpiar: lista DESPLEGABLE (select) en vez de
  botones (con muchas unidades no cabrían): "Todo (N)", cada unidad con su
  conteo y "(Sin unidad)" si aplica; Confirmar deshabilitado hasta elegir
  y la elección se pinta en rojo.
- PWA: versión de caché v52.

### 10.21 Tanda 53 — captura normalizada y catálogos de Add trabajador
- Add_trabajador — "Borrar datos": leyenda corta ("Se dejarán EN BLANCO los
  datos editables, ¿Confirmas borrar los datos?").
- Add_trabajador — TIPO DE PLAZA: al guardar queda SOLO el código (61), no
  la etiqueta con descripción ("61 - Plaza de mando"). Un valor ya guardado
  con descripción se auto-corrige al abrir la app (los tres módulos).
- Add_trabajador — matrícula: SOLO números (se ignoran letras al teclear);
  nombre, CURP, RFC, N° de seguridad social, matrícula y nombre del titular
  y observaciones: SIEMPRE en mayúsculas aunque se escriba en minúsculas
  (también al pegar). Lo mismo al editar filas en base_de_datos y
  base_de_datos_xt.
- Add_trabajador — DESCANSOS (y turno/tipo de plaza/contratación/servicios)
  ya cargan el catálogo: se unificaron las claves de localStorage con el
  resto de la app (antes 'descansosLista' y la lista quedaba en blanco) y
  la ficha se repinta tras sincronizar con Firebase.

### 10.22 Tanda 54 — matrícula del titular numérica y descansos siempre visibles
- Los tres módulos (Add trabajador, BD y BD xt): la MATRÍCULA DEL TITULAR
  admite solo números enteros — al teclear se ignoran letras y símbolos,
  y al guardar queda solo el número. Los valores ya guardados con letras
  ("T-77X") se auto-corrigen al abrir la app ("77").
- Add_trabajador "Editar trabajador": la lista desplegable DESCANSOS ya
  nunca sale en blanco. Replica el comportamiento del código
  descansos.html: las 14 del kárdex + LUN-VIER como valores por defecto,
  las casillas vacías del catálogo se rellenan con su default y, si no
  hay nada guardado (ni en el dispositivo ni en Firebase), se muestran
  los defaults. Sin duplicados y se puede elegir y guardar normalmente.

### 10.23 Tanda 55 — BD y BD xt: conteos hasta abajo y fila de formatos más limpia
- La sección de conteo (DESCANSOS 1-15 + VACANTES) se mudó de arriba a la
  parte FINAL de la página, justo después del pie con el botón Exportar
  CSV. Sigue actualizándose con los filtros y la búsqueda. Su rejilla pasó
  de 8 columnas (8+8 filas) a 4 columnas x 4 filas para leerse mejor.
- Se eliminó el botón "Plantilla por servicio" de la fila de formatos
  (la plantilla sigue disponible desde el menú lateral, como los demás
  módulos).
- Los 4 botones de formatos (Kardex en blanco, Kardex con vacaciones,
  Anecdotario horizontal y vertical) quedaron pegados al lado derecho,
  ahora sí los cuatro en una sola línea.
- Se eliminó el encabezado "Unidad de trabajo: ..." que salía arriba en
  BD xt (la unidad asignada se sigue viendo en el menú de la bolita de
  usuario).

### 10.24 Tanda 56 — plantilla por servicio: hojas por usuario
- Las hojas guardadas y el borrador de la plantilla por servicio ahora son
  POR USUARIO: cada quien ve únicamente lo que él trabajó. Antes las hojas
  se guardaban en claves globales ('serviciosFormato'/'serviciosDraft' en
  localStorage y un único documento 'formatoServicios/hojas' en la nube),
  de modo que al iniciar sesión aparecía lo que hubiera trabajado cualquier
  otro usuario.
- Cada usuario tiene su propia clave de localStorage
  ('serviciosFormato::USUARIO'/'serviciosDraft::USUARIO') y su propio
  documento en la nube ('formatoServicios/usuario_<login>').
- Migración automática: la primera vez que un usuario entra tras la
  actualización hereda lo que hubiera en las claves globales viejas y en el
  documento compartido (nadie pierde lo ya trabajado); a partir de ahí ya
  no se lee ni se escribe en las compartidas.
- La plantilla por categoría no guarda capturas del usuario (se llena en
  vivo desde la base de datos de cada quien); se aclaró su texto de ayuda.

### 10.24b Tanda 57 — plantilla por servicio: alta sin duplicados, hojas con encabezado y pie; plantilla por categoría: orden por descansos
- plantilla_xservicios — BUG corregido: al capturar un trabajador con más
  antigüedad, la fila "subía" y el evento doble del autocompletado (Enter +
  change residual del input tras reconstruir la tabla) usaba el índice de
  fila viejo: pisaba al trabajador que quedaba en ese hueco y duplicaba al
  nuevo. Ahora la captura es idempotente: si el trabajador ya está en la
  categoría se actualiza SU fila (con aviso "Ya estaba capturado") y el eco
  de eventos de un input reconstruido se ignora. Nunca se pisa ni se
  duplica a nadie.
- plantilla_xservicios — PAGINACIÓN del imprimible: si el servicio tiene más
  personal del que cabe en una hoja (30 filas por hoja), se agregan segunda,
  tercera... hojas, y CADA una lleva su encabezado (logotipos, nombre del
  servicio, encabezado de la tabla) y su pie (jefa y subjefe de enfermería,
  dirección del hospital y línea guinda). La fila TOTAL va al final.
- plantilla_xcategoria — ORDEN POR DESCANSOS: además del orden por
  antigüedad, la lista se acomoda por el orden de descansos que el usuario
  elija. Siete puestos (1º a 7º) con lista desplegable tomada del catálogo
  de la página "Descansos". Al empezar: matutino y vespertino muestran
  SAB-DOM, DOM-LUN, LUN-MAR, MAR-MIE, MIE-JUE, JUE-VIE, VIE-SAB; nocturno
  muestra DOMINGO, LUNES, ..., SABADO; jornada acumulada LUN-VIER primero.
  El usuario puede cambiarlo a su gusto (la lista se reordena en vivo) y si
  repite un descanso se le avisa.
- Caché v57.

### 10.24c Tanda 58 — logotipos de vuelta en la descarga; descansos siempre elgibles
- plantilla_xservicios — LOGOTIPOS DEL IMPRIMIBLE corregidos: al descargar la
  hoja los logotipos (Gobierno de México e IMSS) se veían como imagen rota
  (el base64 del encabezado se había corrompido). Ahora los logotipos viven
  en constantes únicas (LOGO_GOB / LOGO_IMSS, mismo patrón que la plantilla
  por categoría) usadas por la vista en pantalla Y por el imprimible: una
  sola copia, sin riesgo de divergencia. Verificado abriendo la descarga:
  las 6 imágenes cargan en las 3 hojas (428px/148px por logo).
- plantilla_xcategoria — DESCANSOS SIEMPRE ELGIBLES: los selectores
  "Descansos (orden)" salían vacíos en un navegador que nunca abrió la
  página "Descansos" (no había catálogo guardado). Ahora: si no hay catálogo
  local se usan los descansos de fábrica (los mismos de Descansos), y al
  abrir la página se espeja el catálogo desde Firebase (como en Inicio), así
  los selectores siempre tienen opciones y el usuario puede cambiar el
  acomodo a su gusto.
- Caché v58.

### 10.24d Tanda 59 — gran total con 3 cifras cabe en su cuadro
- plantilla_xcategoria — GRAN TOTAL AUTO-AJUSTABLE: cuando la plantilla tiene
  muchos trabajadores (típico en las categorías AEG y EG), la fila de TOTAL
  de la parte inferior mostraba la cifra truncada ("5..." en vez de "500")
  porque el cuadro es angosto. Ahora, si algún total tiene 3 cifras, la
  letra de los 7 cuadros se reduce automáticamente (8.5px) para que la
  cantidad quepa COMPLETA; con 4 cifras o más se reduce aún más (7px). Con
  totales de 1 o 2 cifras no cambia nada (letra normal). El ajuste aplica
  igual en la vista en pantalla y en la hoja descargada.
- plantilla_xservicios — el MISMO auto-ajuste del gran total se aplicó aquí:
  en pantalla (renderTotal) y en la hoja descargada (totalHtml +
  STANDALONE_CSS con las reglas d3/d4). Así una categoría con 100+ personas
  (AEG, EG) también muestra la cifra completa en la plantilla por servicio.

### 10.24e Tanda 60 — plantilla por servicio con acomodo por descansos + botón "Por antigüedad"
- plantilla_xservicios — ACOMODO POR DESCANSOS (igual que la plantilla por
  categoría): debajo de donde se escribe el servicio aparecen los 7 puestos
  de "Descansos (orden)", tomados del catálogo de la página "Descansos"
  (con espejo de Firebase para que siempre tengan opciones). Arrancan con
  el ORDEN POR DEFAULT de la plantilla por categoría según el turno
  (matutino/vespertino: SAB-DOM, DOM-LUN, LUN-MAR, MAR-MIE, MIE-JUE,
  JUE-VIE, VIE-SAB; nocturno: DOMINGO a SABADO; jornada acumulada:
  LUN-VIER). Se aplica al crear una hoja, al abrir una pestaña guardada,
  al capturar trabajadores (BUSCARV), al cambiar el turno de la hoja y en
  la descarga. Cambiar un puesto reordena la hoja en vivo; descansos
  repetidos avisan igual que en la por categoría.
- plantilla_xservicios y plantilla_xcategoria — BOTÓN "POR ANTIGÜEDAD":
  nuevo botón junto a los 7 puestos. Apagado (normal) la plantilla se
  acomoda primero por antigüedad y luego por el orden de descansos.
  Encendido (fondo azul) se acomoda SOLO por antigüedad y NO respeta los
  descansos; los 7 selectores se atenúan y se desactivan mientras está
  activo, y la leyenda indica "Solo antigüedad". El usuario tiene así las
  dos formas de ver su plantilla y puede descargar cualquiera de las dos.
- Caché v60 (sw.js) para que los equipos con la PWA instalada reciban los
  dos archivos actualizados.

### 10.24f Tanda 63 — menús unificados de descarga, marcas de velada (ⓥ) y cambio de nombre del servicio
- base_de_datos / base_de_datos_xt — BOTONES UNIFICADOS: los cuatro botones de
  formato por fila (kárdex en blanco, kárdex con vacaciones, anecdotario
  horizontal y anecdotario vertical) se juntan en DOS: **Kardex** (azul con
  letras blancas) y **Anecdotario** (blanco con contorno, como el anecdotario
  vertical). Cada uno abre un menú con sus dos opciones; el de Kardex es igual
  al modal del kardex.html (en blanco / con vacaciones) y trae abajo las dos
  casillas cuadradas **Con marca de velada** / **Sin marca de velada**
  (excluyentes; por defecto "sin marca").
- base_de_datos / base_de_datos_xt — DESCARGA MASIVA EN UN BOTÓN: el pie ya no
  tiene leyenda + 4 botones; tiene UN botón azul **Descarga masiva** pegado a
  la derecha que despliega el menú con los dos botones **Kárdex** o
  **Anecdotario**. Si se elige Kárdex: menú en blanco/con vacaciones + casillas
  de velada; si Anecdotario: horizontal/vertical. Después sale el menú de
  TODOS o por TURNO (matutino/vespertino/nocturno) con la cantidad de
  registros de cada uno, igual para kárdex que para anecdotarios.
- kardex.html — el modal "Kardex en blanco / con vacaciones" trae ahora las
  dos casillas de marca de velada (con / sin). La elección viaja en
  `kardexDatos.marcarVeladas` junto con `pintarVacaciones`.
- formato_kardex — MARCAS DE VELADA (V en círculo, gris claro #b3b3b3): si la
  casilla "Con marca de velada" estaba marcada Y el trabajador es del turno
  NOCTURNO, se dibuja una **V encerrada en un círculo** en la segunda fila de
  cada mes, en los días que el trabajador SÍ tiene que venir a trabajar: las
  veladas 1, 2 y 3 de la tabla de veladas.html según su descanso (ej.: si
  descansa los lunes, la ⓥ va en martes, jueves y sábados todo el año). Los
  triángulos de descanso y los días fuera del mes no llevan V, y las
  vacaciones pintadas no borran la marca. Matutinos/vespertinos/JA no llevan
  marcas aunque la casilla esté marcada (los marcadores solo corresponden al
  turno nocturno).
- plantilla_xservicios — BOTÓN "CAMBIAR NOMBRE" junto al nombre del servicio
  de la hoja (barra de la plantilla): abre una ventana para escribir el
  nombre nuevo, por si el usuario se equivocó al elegir o escribir el
  servicio. Renombra la hoja abierta y, si ya estaba guardada, también mueve
  su pestaña (la clave en HOJAS); si el nombre ya existe en otra hoja el
  botón avisa "Ya existe" y no deja continuar. Enter confirma.
- Caché v63 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados (la estrategia red-first de la tanda 62 sigue igual).

### 10.24g Tanda 64 — menús sin Cancelar/Aceptar, ⓥ al 35% y anchos uniformes
- MENÚS SIN CANCELAR/ACEPTAR (menos clics): en base_de_datos, base_de_datos_xt
  y kardex.html los menús de descarga ya NO tienen botones Cancelar ni
  Aceptar. La opción que se pulsa se ejecuta AL INSTANTE: la tarjeta de
  kárdex (en blanco / con vacaciones) descarga de inmediato con la casilla de
  velada tal como esté marcada; la tarjeta de anecdotario (horizontal /
  vertical) igual; y la opción de turno (Todos / Matutino / Vespertino /
  Nocturno) arranca la descarga masiva en el momento. Para salir sin hacer
  nada se toca la zona oscura FUERA del cuadro (los menús se cierran así).
  Flujo masivo completo: antes 6 clics → ahora 4.
- formato_kardex — MARCA DE VELADA ⓥ MÁS PEQUEÑA: la V en círculo ya no llena
  la celda; ahora ocupa el **35% de la celda** (≈7px, centrada), de modo que
  queda mucho más pequeña que el número del día y discreta en el impreso.
  Sigue siendo gris claro (#b3b3b3), solo para el turno nocturno y en la
  segunda fila de cada mes (días que SÍ toca trabajar).
- base_de_datos / base_de_datos_xt — ANCHOS UNIFORMES: los botones **Kardex**,
  **Anecdotario** y **Editar** de la fila de descargas ahora miden LO MISMO que
  el filtro **Tipo de plaza** (se igualan dentro de `uniformizarBotonesToolbar`,
  que corre al iniciar y cuando termina de cargar la fuente Inter). Agregar y
  Eliminar conservan su ancho proporcional (76% de un formato).
- kardex.html — el texto del modal se actualizó: "Pulsa una opción y se
  generará al instante." (ya no pide pulsar Aceptar). Se retiraron los estilos
  de los botones que desaparecieron.
- Caché v64 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24h Tanda 65 — ⓥ gris medio y 5% más grande (visible en el PDF)
- formato_kardex — MARCA DE VELADA ⓥ CON GRIS MÁS FUERTE: el gris claro
  (#b3b3b3) apenas se veía en el PDF descargado (html2canvas a escala 3 lo
  aclaraba hasta casi desaparecer). Ahora usa **gris medio #808080**, que
  sale claramente en el impreso sin confundirse con el texto negro de los
  días. Aplica a la V, al círculo y en las tres vías de generación: kárdex
  del formulario, botón Kárdex de la Base de Datos y descarga masiva (el
  render vive solo en formato_kardex).
- formato_kardex — MARCA ⓥ UN 5% MÁS GRANDE: pasa del 35% al **36.75% del
  tamaño de la celda** (siempre centrada), para que respire mejor junto al
  número del día y no se pierda al reducir el formato al tamaño Carta.
- Leyendas actualizadas: en kardex.html, base_de_datos y base_de_datos_xt el
  texto del menú ahora dice "(V en círculo, gris)" en lugar de "gris claro",
  a juego con el tono nuevo.
- Caché v65 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24i Tanda 66 — ⓥ un 10% más grande y dibujada sin SVG (sí sale en el impreso)
- formato_kardex — MARCA DE VELADA ⓥ REESCRITA: ya no se dibuja con un SVG
  (que html2canvas convierte a imagen y en algunos equipos/navegadores se
  PERDÍA al generar o imprimir el PDF), sino con un `<span>` de **borde CSS
  redondo + la letra V en texto puro**. html2canvas dibuja bordes, bordes
  redondeados y texto de forma nativa en TODOS los navegadores, así que la
  marca viaja siempre al PDF y a la impresión. La celda `.velada-cell` pasa
  a ser un contenedor flex que centra la marca.
- TAMAÑO: la marca mide el **40.425% de la celda** (10% más que el 36.75% de
  la tanda 65), con `box-sizing: border-box` (el borde del círculo cuenta
  dentro de ese 40.425%, es el diámetro visible total); al medirse sobre el
  ANCHO de la celda (mayor que su altura) el círculo es claramente más
  visible que antes.
- COLOR: gris oscuro **#4d4d4d** (antes #808080), tanto el círculo como la
  V, para que el trazo fino salga sólido en impresoras láser; sigue
  distinguiéndose del negro de los números del día.
- Todo lo demás queda igual: solo turno NOCTURNO, segunda fila de cada mes,
  días que SÍ toca trabajar según la tabla de veladas, sin V en descansos
  (triángulos) ni en días fuera del mes.
- Caché v66 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24j Tanda 67 — corrección: cuadrícula de líneas parejas y ⓥ centrada
- formato_kardex — BUG DE LA TANDA 66 CORREGIDO: al poner `display: flex`
  directamente en el `<td>` de la marca de velada, la celda dejaba de ser
  table-cell y (1) sus bordes ya no participaban en el `border-collapse` de
  la tabla → **líneas dobles y trituradas** en la cuadrícula, aún peores en
  el PDF (html2canvas dibuja cada borde que encuentra), y (2) el navegador
  la envolvía en una celda anónima → la marca salía **corrida a la
  izquierda/derecha** en algunas columnas.
- El `<td>` `.velada-cell` vuelve a ser una celda de tabla normal
  (`position: relative; padding: 0; height: 21px`, idéntica a `.split-cell`
  del triángulo, que siempre se vio bien); el centrado lo hace un span
  interior absoluto `.velada-wrap` que cubre la celda (flex centrado), y la
  marca `.velada-mark` (círculo con borde CSS + V en texto) va dentro.
- La cuadrícula recupera los contornos parejos y delgados de 1px, en
  pantalla y en el PDF; la ⓥ queda exactamente centrada en su celda y la V
  dentro del círculo. Se conserva todo lo de las tandas 65-66: sin SVG (la
  marca sí viaja al PDF), 40.425% del tamaño de la celda y gris oscuro
  #4d4d4d.
- Caché v67 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24k Tanda 68 — ⓥ un 5% más pequeña y gris más claro
- formato_kardex — MARCA DE VELADA ⓥ AJUSTADA: pasa del 40.425% al **38.4%
  del tamaño de la celda** (5% menos) y la letra V baja proporcionalmente a
  6.7px, de modo que el círculo y la letra siguen en la misma proporción.
- COLOR: de gris oscuro #4d4d4d a **gris medio #808080** (más claro), en el
  círculo y en la V. Ahora que la marca se dibuja con borde CSS + texto (sin
  SVG, tanda 66) y centrada sin romper la cuadrícula (tanda 67), el gris
  medio se ve claramente tanto en pantalla como en el PDF descargado.
- Sin más cambios: solo turno NOCTURNO, segunda fila de cada mes, días que
  SÍ toca trabajar según la tabla de veladas.
- Caché v68 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24l Tanda 69 — ⓥ otro 5% más pequeña y gris más claro
- formato_kardex — MARCA DE VELADA ⓥ AJUSTADA (segunda ronda): pasa del
  38.4% al **36.48% del tamaño de la celda** (5% menos) y la letra V baja
  proporcionalmente a 6.4px.
- COLOR: de gris medio #808080 a **gris claro #999999**, en el círculo y en
  la V. La marca sigue dibujada con borde CSS + texto (sin SVG) y centrada
  con .velada-wrap, de modo que el tono claro se ve igual en pantalla y en
  el PDF descargado (donde antes el SVG se perdía).
- Sin más cambios: solo turno NOCTURNO, segunda fila de cada mes, días que
  SÍ toca trabajar según la tabla de veladas.
- Caché v69 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24m Tanda 70 — ⓥ otro 5% más pequeña y gris un poco más claro
- formato_kardex — MARCA DE VELADA ⓥ AJUSTADA (tercera ronda): pasa del
  36.48% al **34.66% del tamaño de la celda** (5% menos) y la letra V baja
  proporcionalmente a 6.1px.
- COLOR: de #999999 a **gris claro #a6a6a6**, en el círculo y en la V. La
  marca sigue dibujada con borde CSS + texto (sin SVG) y centrada con
  .velada-wrap, de modo que se ve igual en pantalla y en el PDF descargado.
- Sin más cambios: solo turno NOCTURNO, segunda fila de cada mes, días que
  SÍ toca trabajar según la tabla de veladas.
- Caché v70 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24n Tanda 71 — ⓥ un 5% más grande y gris más claro (versión aprobada)
- formato_kardex — MARCA DE VELADA ⓥ AJUSTADA: regresa del 34.66% al
  **36.393% del tamaño de la celda** (5% más) y la letra V sube
  proporcionalmente a 6.4px.
- COLOR: de #a6a6a6 a **gris claro #b3b3b3** (menos gris), en el círculo y
  en la V. La marca sigue dibujada con borde CSS + texto (sin SVG) y
  centrada con .velada-wrap, de modo que se ve igual en pantalla y en el
  PDF descargado.
- El usuario aprobó esta combinación y pidió guardarla como la versión
  buena del proyecto ("los códigos buenos"): es el estado de referencia
  para futuros ajustes de la marca.
- Caché v71 (sw.js) para que los equipos con la PWA instalada reciban los
  archivos actualizados.

### 10.24o Tanda 72 — Menú por privilegio, turno por usuario, Plaza de nueva creación, Datos eliminados y Fórmulas
- MENÚ LATERAL (sesion.js + menu.html): privilegio 2 ya NO ve Kardex,
  Anecdotario, Minuto 31, Guardias festivas, Tiempo extra, Nivelaciones,
  Expediente electrónico ni Base de datos 08 (aplicarMenu() los oculta por
  id de link). El administrador (privilegio 1) sigue viendo todo.
- usuarios.html — SEXTA COLUMNA "TURNO": lista desplegable con los valores
  del código turno.html (turnosHospital). Se guarda en localStorage
  'usuariosTurnos' + Firebase (configuracion/usuariosTurnos). Nueva función
  Sesion.turnoAsignado().
- base_de_datos_xt.html — TURNO EN AUTOMÁTICO: al abrir la base, si el
  usuario tiene turno asignado en Usuarios, el filtro Turnos se coloca solo
  en su turno (una sola vez; después puede cambiarlo). También se restaura
  el mapa usuariosTurnos desde la nube.
- Add_trabajador.html — BOTÓN "PLAZA DE NUEVA CREACIÓN" bajo la barra de
  búsqueda: formulario con NÚMERO DE PLAZA (solo números), TIPO DE PLAZA
  (lista del código tipo_de_plaza), CATEGORÍA (largas) y CATEGORÍA CORTA
  ENLAZADAS EN AMBOS SENTIDOS (elegir la larga coloca la corta y al
  revés), HORARIO (los que tiene la base) y UNIDAD bloqueada (la del
  usuario que inició sesión; el administrador sin unidad elige del
  catálogo). Abajo los mismos campos de la ficha de editar, botones
  Guardar/Cancelar y la sección de DESCARGAR FORMATOS (activa al guardar
  la plaza; tras guardar, Guardar/Cancelar dan paso a un botón Cerrar).
  La plaza no puede repetirse; matrícula/nombre repetidos se avisan al
  crear.
- Add_trabajador.html — BÚSQUEDA SEPARADA DE LA CONSULTA: al elegir un
  trabajador, los datos de la plaza (PLAZA, CÓDIGO DE PLAZA, CATEGORÍA,
  CATEGORÍA CORTA, HORARIO y UNIDAD) se muestren en su propia sección
  "Datos de la plaza (solo consulta)" (fondo suave y borde punteado),
  separada de la ficha de editar.
- Add_trabajador.html — CELULAR: AÑOS/QNAS./DÍAS en un solo renglón;
  R1+M1, R2+M2, R3+M3 y R4+M4 cada pareja en un renglón; Guardar,
  Cancelar, Borrar datos y el nuevo cuarto botón ELIMINAR PLAZA del mismo
  tamaño, blancos y repartidos a la mitad de la pantalla (2x2).
- Add_trabajador.html — ELIMINAR PLAZA: borra de la base la fila completa
  de la plaza con confirmación y la registra en Datos eliminados
  (registrarEliminado: fila completa + usuario + fecha; localStorage
  'datosEliminados' + colección 'datosEliminados' de Firebase).
- datos_eliminados.html (NUEVO, menú "Datos eliminados" bajo Base de
  datos 08): muestra la fila completa de cada plaza eliminada, quién la
  eliminó y cuándo; fusiona localStorage + nube sin duplicados. SOLO
  CONSULTA: sin recuperar ni borrar del registro.
- base_de_datos.html / base_de_datos_xt.html — botón "Agregar" renombrado
  a "PLAZA DE NUEVA CREACIÓN" (xt lo recibe nuevo, con el mismo nombre y
  función que en Add trabajador): baja los scrolls hasta el final y abre
  una fila nueva para capturar TODOS los datos (en la xt la fila nueva
  abre también plaza, tipo de plaza, categoría, categoría corta y horario,
  que en las filas ya existentes quedan como texto; la PLAZA es un número
  con teclado numérico y normalización; el tipo de plaza toma el número
  del código tipo_de_plaza). En base_de_datos y en la xt, los botones CRUD
  tienen el MISMO tamaño (uniformizarBotonesToolbar: el mayor entre el
  ancho de "Tipo de plaza" y el ancho natural de los CRUD). El botón
  Eliminar conserva su función y también registra la fila en Datos
  eliminados.
- plantilla_xcategoria.html / plantilla_xservicios.html — BOTÓN FLOTANTE
  "EDITAR TRABAJADOR" (lado derecho, abajo): pide seleccionar una fila de
  las que se están viendo y permite cambiar MATRÍCULA (número, libre),
  NOMBRE (texto, libre), ANTIGÜEDAD (AÑOS/QNAS./DÍAS con las listas del
  formulario), VACACIONES (R1-R4 1-24 y M1-M4 con la lista de marca) y
  DESCANSOS (catálogo). "Guardar cambios" actualiza la plantilla Y la
  base de datos (localStorage + respaldo por unidad en Firebase) y avisa
  que los datos también quedaron guardados en la base. En la plantilla
  por servicio también se actualiza la hoja (saveDraft + refrescarCat).
- formulas.html (NUEVO, menú "Fórmulas"): guarda fórmulas con TEXTO,
  DESCRIPCIÓN y DOS CAPTURAS (imágenes comprimidas a máx. 900px JPEG) que
  se muestran abajo para complementar la descripción; se pueden agregar
  una, dos, tres o las que se necesiten (localStorage 'formulasApp' +
  colección 'formulas' de Firebase; eliminables con confirmación).
- Caché v72 (sw.js) con datos_eliminados.html y formulas.html en el shell
  de la app.

### 10.24p Tanda 73 — Servicios filtrables, plaza duplicada con datos, Excel en Fórmulas, menú y anchos
- Add_trabajador.html — SERVICIO 1 / SERVICIO 2 CON LISTA FILTRABLE: la
  lista desplegable trae TODOS los servicios del código servicio.html
  (los espacios del 1 al 100, cada uno con el número que tiene allá y sin
  repetir) y la PRIMERA OPCIÓN EN BLANCO; el usuario puede empezar a
  escribir el nombre del servicio (o su número) y la lista se va haciendo
  más corta con lo que teclea (combo con flechas, Enter y Escape). Se
  usa en la ficha de editar y en la plaza de nueva creación; el valor
  guardado sigue siendo el nombre del servicio, igual que la base.
- Add_trabajador.html — PLAZA DUPLICADA CON SUS DATOS: al guardar una
  "Plaza de nueva creación" con un número que ya existe, el aviso muestra
  LOS DATOS DE ESA PLAZA (nombre, matrícula, categoría, categoría corta,
  unidad, turno y horario) y pregunta si desea capturar OTRO número de
  plaza (el campo queda listo para escribirlo).
- formulas.html — ARCHIVO DE EXCEL: abajo de las capturas se pide cargar
  un archivo de Excel (.xlsx/.xls/.csv, hasta 1.5 MB) que se guarda con la
  fórmula (localStorage 'formulasApp' + colección 'formulas') y se puede
  DESCARGAR después con el botón «Descargar Excel: nombre» de la tarjeta.
- formulas.html — CAPTURAS EN GRANDE: las dos capturas (imagen 1 e imagen
  2, una al lado de la otra) se muestran grandes una vez cargadas: la
  vista previa del formulario pasa de 170 a 300 px y las imágenes de la
  fórmula guardada de 300 a 640 px.
- MENÚ LATERAL — FÓRMULAS HASTA ABAJO: el módulo Fórmulas ya no está bajo
  Datos eliminados; se movió al FINAL del menú, en la sección Datos,
  DESPUÉS de Antigüedades (menu.html).
- usuarios.html — COLUMNAS MÁS ANCHAS: NOMBRE +80% (≈305 px), UNIDAD +20%
  (≈180 px) y TURNO +20% (≈165 px); la tabla se ensancha ~20% (640 → 768
  px) y el contenedor de la página pasa a 920 px para verlas sin scroll.
- base_de_datos.html / base_de_datos_xt.html — "PLAZA DE NUEVA CREACIÓN"
  EN LA PRIMERA FILA: la fila nueva se crea ARRIBA (primera posición) y la
  vista se queda en la primera fila con la PLAZA enfocada; antes el scroll
  bajaba hasta el último registro. El orden por categoría/antigüedad se
  respeta para el resto; la fila en captura siempre queda arriba.
- base_de_datos.html / base_de_datos_xt.html — ANCHOS: EDITAR y ELIMINAR
  toman el MISMO ancho que el botón ANECDOTARIO; Plaza de nueva creación
  conserva su ancho natural (el texto es más largo) sin quedar más
  angosto que Anecdotario.
- base_de_datos_xt.html — BOTÓN ELIMINAR (nuevo en la xt, igual que en
  base_de_datos): pide seleccionar la fila, confirma y la quita de la
  base; la fila completa queda registrada en Datos eliminados (quién y
  cuándo). En base_de_datos, Editar / Plaza de nueva creación / Eliminar
  quedan VISIBLES también para privilegio 2 (solo se ocultan Importar
  CSV, Plantilla y Limpiar).
- Caché v73 (sw.js).

### 10.24q Tanda 74 — Descarga masiva de kárdex: PDFs abortados y datos de otra unidad (H.G.Z. No. 24)
- **Problema reportado:** en base_de_datos.html y base_de_datos_xt.html, la
  descarga masiva de KÁRDEX de H.G.Z. No. 24 (484 registros) bajaba UN SOLO
  PDF de los 484, y ese kárdex salía con Unidad de Servicios Médicos, Jefa
  de Enfermería, Subjefe y Delegación de OTRA unidad ("como si no
  reconociera la base"). El kárdex por fila y la masiva de anecdotarios
  salían bien; las otras 4 unidades también.
- **Causa 1 (los 483 PDF perdidos):** el aviso `pdf-done` que el formato
  mandaba a la Base se disparaba con un **temporizador fijo de 3 s** después
  del clic en Descargar, SIN esperar a que html2canvas/jsPDF terminaran. En
  un celular la generación del kárdex (escala 3) tarda más de 3 s; la Base
  recibía el aviso "en blanco", navegaba el iframe al siguiente trabajador
  600 ms después y **abortaba la generación en curso**: ese PDF nunca se
  guardaba. Solo sobrevivía el último de la cola (ya nadie navegaba el
  iframe). El contador de la app llegaba a 484/484 igualmente, porque los
  avisos se enviaban aunque el archivo nunca existiera.
- **Causa 2 (los datos de otra unidad):** `Sesion.datosGeneralesDe()` buscaba
  la unidad del trabajador en el mapa `datosGeneralesUnidades` por clave
  EXACTA (sensible a mayúsculas y espacios). El filtro de la Base compara
  con `trim + toUpperCase` (por eso esos registros SÍ entran a la masiva),
  pero si la unidad del registro venía escrita distinta al catálogo
  (p. ej. `H.G.Z. NO. 24` en el CSV contra `H.G.Z. No. 24` en Unidades), el
  kárdex no encontraba sus datos y usaba el documento general
  (`datos_generales`, la última unidad guardada en Datos Generales): otro
  hospital.
- **Arreglos:**
  - `formato_kardex.html` — el botón de descarga marca `__pdfSaveOk` justo
    después de `pdf.save()`; la auto-descarga masiva espera ESA marca (o la
    de error `__pdfSaveErr`, tope 75 s) para mandar `pdf-done`. El nombre
    del archivo se sanea (sin `/` ni `\`, igual que los anecdotarios). En
    masiva ya no se lanza `alert()` (congela también la pestaña de la Base);
    el error se registra en consola y la cola continúa.
  - `formato_anecdotario_horizontal.html` / `_vertical.html` —
    `descargarPDF()` ahora DEVUELVE su promesa: el `pdf-done` se manda
    cuando el PDF realmente se guardó (mismo criterio que el kárdex). Sin
    `alert()` en modo masivo.
  - `base_de_datos.html` / `base_de_datos_xt.html` — perro guardián de
    **90 s por PDF** en la masiva: si un aviso no llega (página atascada,
    sin conexión, equipo muy lento), la cola CONTINÚA con el siguiente en
    lugar de quedar congelada; se cancela al recibir el aviso, al vaciar la
    cola y con "Detener".
  - `sesion.js` — `datosGeneralesDe()` busca primero la clave exacta y, si
    no existe, por comparación NORMALIZADA (mayúsculas/minúsculas, acentos
    y espacios múltiples). Los registros con la unidad escrita distinta al
    catálogo ya no pierden sus datos generales (kárdex, anecdotarios y
    plantillas usan esta misma función).
- Caché v74 (sw.js).

## 11. Módulo Anecdotario (detalle)

### 11.1 Flujo

1. El usuario abre **`anecdotario.html`** desde el menú lateral (ítem *Anecdotario*,
   icono `notebook-pen`).
2. El cuestionario **autollenar** Delegación y Unidad de Servicios Médicos desde
   Firebase (`configuracion/datos_generales`). Estos dos campos van deshabilitados.
3. El usuario captura **Nombre, Matrícula, Categoría y CURP**.
   - Si ya existe un `anecdotarioDatos` o `kardexDatos` en `localStorage`, los
     campos del trabajador se precargan para confirmar/editar.
4. Botones (igual que el kardex): **Cancelar** (limpia) y **Enviar anecdotario**.
5. Al enviar: guarda en `localStorage('anecdotarioDatos')` y en Firestore
   (`anecdotario/<matrícula>`) y redirige a
   `formato_anecdotario.html?auto=1`.
6. `formato_anecdotario.html` rellena el formato y **descarga automáticamente**
   el PDF (con botón *Descargar PDF* como respaldo si el navegador bloquea
   la descarga automática).

### 11.2 El formato (`formato_anecdotario.html`)

- **Una sola hoja** con dos páginas: **Anverso** y **Reverso**, cada una a
  1056×816 px (Carta horizontal, 11″×8.5″).
- **Anverso**: encabezado IMSS, título, datos de filiación (Delegación, Unidad,
  Año, Nombre, Matrícula, Categoría, CURP) y tabla de evaluación con 12 meses
  y los conceptos I–X.
- **Reverso**: tabla Mes / Día / Anécdota / Área de Responsabilidad / Firma,
  con celdas diagonales para los 12 meses. El nombre del Jefe de Enfermeras se
  toma de `configuracion.jefe_enfermeras` (con el valor original como respaldo).
  El reverso **no** lleva datos del kardex ni del cuestionario del kardex.

### 11.3 Descarga de PDF idéntica en laptop, tablet y celular

La descarga usa la misma técnica probada de `formato_kardex.html`
(**html2canvas + jsPDF**) con dos mejoras clave:

1. **Ancho fijo de render (1056 px)**: cada hoja se clona en un contenedor
   *off-screen* a 1056 px de ancho antes de renderizarla con `html2canvas`.
   Así el PDF se genera **siempre igual**, sin importar el tamaño de pantalla
   del dispositivo (celular, tablet o laptop).
2. **Dos páginas**: el anverso se pinta en la página 1 del PDF, se añade una
   página nueva (`pdf.addPage()`) y el reverso se pinta en la página 2.
   Resultado: **`jsPDF('l','pt','letter')` → Carta horizontal, 2 páginas**.

Parámetros de render:
- `html2canvas` con `scale: 2` (≈192 DPI, nitidez suficiente para impresión).
- Imagen embebida como **JPEG (q=0.92)** en vez de PNG: el PNG de texto
  anti-alias pesa decenas de MB; JPEG mantiene texto y líneas nítidos y reduce
  el archivo a **≈300 KB** (probado: 2 páginas Carta horizontal, ~311 KB).
- Línea diagonal del reverso: **SVG en línea** (`<line>`) en lugar del
  `background-image: url(data:image/svg+xml,…)` original, porque html2canvas
  renderiza el SVG en línea de forma fiable (verificado).

Alternativa nativa: el CSS `@media print` con `@page { size: letter landscape }`
permite también imprimir a PDF desde el diálogo del navegador (vectorial),
aunque la descarga por JS es la recomendada para móvil.

### 11.4 Parámetros de URL de `formato_anecdotario.html`

Se puede abrir directamente y pasar los datos por URL (todas opcionales):

```
formato_anecdotario.html?nombre=...&matricula=...&categoria=...&curp=...
                       &delegacion=...&unidad=...&ano=...&auto=1
```

Prioridad de origen de datos: **URL → `localStorage('anecdotarioDatos')` →
`localStorage('kardexDatos')` → Firebase `configuracion/datos_generales`**.
Si `auto=1`, la descarga del PDF se dispara automáticamente al cargar.

