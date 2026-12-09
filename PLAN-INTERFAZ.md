# Plan: rediseño de la interfaz de TUTOR-IA

## Contexto
Hoy el frontend funciona, pero es un prototipo: estilos genéricos con morado de Vite, tema que solo sigue al sistema operativo, sin logotipo, sin tipografía ni iconos propios, y una navegación mínima en la cabecera. El objetivo es convertirlo en una plataforma SaaS educativa con la identidad visual oficial (morado, naranja, turquesa), tema claro/oscuro/automático, navegación lateral en escritorio y compacta en el celular, y las vistas de Dashboard, Tutor IA, Materias, Progreso y Configuración.

**Punto de partida (revisado en el código):**
- React 19 + Vite + React Router + React Query. Sin librería de UI: un solo `frontend/src/index.css` de 240 líneas con variables CSS (`--bg`, `--accent`, `--ok`…).
- El tema oscuro solo se activa con `prefers-color-scheme`; no hay selector ni preferencia guardada.
- 9 pantallas organizadas por módulo (`frontend/src/modules/<modulo>/paginas/`), más los componentes `ChatTutor`, `PanelAyuda` y `BotonEjercicioNuevo`.
- No hay logotipo en el proyecto: solo `favicon.svg` de Vite.

## Decisiones de diseño

### 1. La paleta oficial necesita 4 ajustes para cumplir WCAG 2.2 AA
Medí el contraste de los pares que se usarían en la interfaz:

| Par | Contraste | Mínimo | Ajuste |
|---|---|---|---|
| Texto blanco sobre naranja `#FB5208` (botón principal, claro) | 3,33 | 4,5 | **Texto morado `#240756` sobre naranja** (5,09) |
| Texto blanco sobre naranja `#FF702E` (oscuro) | 2,76 | 4,5 | **Texto `#171225` sobre naranja** (6,62) |
| Turquesa `#00BFA5` como texto sobre blanco | 2,33 | 4,5 | Turquesa solo para **rellenos** (barras, iconos grandes, insignias). Texto de éxito en **`#006B68`** (6,36) |
| Verde azulado `#006B68` sobre tarjeta oscura | 2,24 | 4,5 | En oscuro, el éxito usa **`#36D6B5`** (7,76) |
| Secundario `#777184` sobre fondo `#F8F8F8` | 4,41 | 4,5 | Secundario **`#6F6A7D`** (4,90 en fondo y 5,21 en tarjetas) |
| Rosa `#FF4B72` como texto de error sobre blanco | 3,23 | 4,5 | Error en **`#D6244E`** (4,97). En oscuro, **`#FF7A96`** (5,75) |
| Borde `#E8E2F0` de campos sobre blanco | 1,27 | 3 (borde de control) | Se queda para separar tarjetas. Los **campos** usan **`#8F87A0`** (3,42). En oscuro, **`#7E6E96`** (3,09) |

El resto pasa: blanco sobre morado `#331D70` (13,5), textos del modo oscuro (12,8 y 6,7), turquesa y morado claro sobre fondos oscuros (más de 6,7). El naranja sobre el fondo claro tiene 3,13, así que sirve como **anillo de foco**, que necesita 3:1. Los colores originales se mantienen como identidad; solo cambia el tono de los textos y bordes indicados.

### 2. Tokens de diseño en dos capas
- **Primitivos**, con los hex oficiales: `--morado-700: #331D70`, `--naranja-500: #FB5208`…
- **Semánticos**, los únicos que usan los componentes: `--color-fondo`, `--color-superficie`, `--color-texto`, `--color-texto-suave`, `--color-borde`, `--color-borde-control`, `--color-accion` / `--color-sobre-accion`, `--color-identidad`, `--color-exito` / `--color-exito-relleno`, `--color-error`, `--color-aviso` (amarillo `#FFCC33`), `--color-foco`, más radios, sombras, espacios y tipografía.
- Cada tema redefine solo la capa semántica en `[data-theme="claro"]` y `[data-theme="oscuro"]`. Ningún componente escribe un hex: lo comprueba una revisión con `grep` en la fase de cierre.

### 3. Sistema de temas sin parpadeo
- Preferencia `claro | oscuro | automatico` en `localStorage` (`tutor-ia.tema`), con `try/catch`, igual que el token de sesión.
- **Script pequeño en línea en `index.html`**, antes de cargar React. Lee la preferencia, resuelve "automático" con `matchMedia` y pone `data-theme` en `<html>`. Así la primera pintura ya sale con el tema correcto.
- Hook `useTema()` en `shared/tema/` para cambiar de tema al instante. En modo automático escucha los cambios del sistema operativo.
- Transición suave de colores, de unos 200 ms, solo durante el cambio de tema (con una clase temporal), para no ralentizar el resto. Se desactiva con `prefers-reduced-motion`.
- `color-scheme` se ajusta según el tema, para que barras de desplazamiento y controles nativos también cambien.

### 4. Tipografía e iconos (funcionan sin internet)
- **Inter** con `@fontsource-variable/inter`: se instala con npm y se sirve desde la propia app. Así funciona aunque el Wi-Fi de la feria falle, sin depender de Google Fonts. Para código y fórmulas se usa **JetBrains Mono** (`@fontsource-variable/jetbrains-mono`).
- **Lucide** con `lucide-react`. Un solo estilo de iconos, trazo de 2 px y tamaños fijos de 16, 20 y 24 px.
- Escala tipográfica: 12 / 14 / 16 (cuerpo) / 18 / 20 / 24 / 30, con interlineado de 1,5 en el cuerpo, para no cansar en sesiones largas.

### 5. Navegación
- **Escritorio (≥ 1024 px):** barra lateral morada con el logotipo, Inicio, Materias, Tutor IA, Progreso y Configuración, y abajo el usuario y "Salir". Se puede plegar a solo iconos.
- **Tablet (640–1023 px):** barra lateral plegada a iconos.
- **Celular (< 640 px):** barra inferior con 4 accesos (Inicio, Materias, Progreso y Perfil), más una cabecera con el logotipo. En la pantalla de práctica, el tutor se abre como panel inferior para no saturar la pantalla.
- El docente tiene su propio menú: Mis aulas y Configuración.

## Alcance frente a lo que pide el documento
Algunas vistas del documento necesitan datos que el backend todavía no entrega. Para no mostrar pantallas con datos inventados, se resuelven así:

| Pedido | Cómo se cubre |
|---|---|
| Saludo, resumen de progreso, recomendaciones | ✅ Ya existen: `GET /auth/yo`, `GET /practica/progreso`, `GET /adaptacion/siguiente` (con refuerzo) |
| Materias recientes | ✅ Se deduce del perfil por tema (`GET /adaptacion/perfil`, campo `actualizadoEn`) |
| **Actividades pendientes** | ➕ No existen tareas asignadas. Propuesta: "ejercicios empezados sin resolver". **Nuevo endpoint** `GET /practica/pendientes` |
| Tutor: pista, explicación | ✅ Ya existen (escalera de ayuda y chat) |
| **Tutor: pedir un ejemplo** | ➕ **Nuevo** `POST /tutor/ejemplo`: Gemini resuelve un ejercicio *parecido* (nunca el mismo), pasando por el guardarraíl |
| **Fórmulas** | Los ejercicios están en texto plano (`x²`, `v₀`). Se presentan con tipografía y espaciado cuidados. KaTeX queda fuera hasta que los enunciados se escriban en LaTeX |
| Código | ✅ Bloques con JetBrains Mono, números de línea y botón "copiar" |
| Catálogo, temas, progreso por tema | ✅ Datos existentes (materias, temas y perfil por tema) |
| **Gráficos y evolución** | ➕ Barras por tema con los datos actuales. La evolución en el tiempo necesita el **nuevo** `GET /practica/evolucion` (aciertos por semana) |
| **Historial de actividades** | ➕ **Nuevo** `GET /practica/historial` (paginado) |
| Temas dominados / por reforzar | ✅ Se calcula con el perfil por tema (dificultad, aciertos y fallos) |
| Perfil y apariencia | ✅ Alias, nivel (`PATCH /auth/yo/nivel`) y tema |
| **Preferencias de aprendizaje** | Propuesta mínima: "mostrar la explicación paso a paso" y "tamaño de letra", guardadas en el navegador |
| **Notificaciones** | ⛔ No hay nada que notificar todavía (no hay tareas ni recordatorios). **No se construye**, para no mostrar un interruptor que no hace nada |
| **Lógica** | ⛔ Hoy no existe esa materia en el banco. Es trabajo de contenido (ejercicios más seed), aparte de la interfaz |

## Fases (cada una se entrega, se prueba y se revisa antes de seguir)

**F0 · Base visual (sin cambiar pantallas).**
- Instalar `lucide-react`, `@fontsource-variable/inter`, `@fontsource-variable/jetbrains-mono` y `recharts`.
- Crear `shared/estilos/tokens.css` (primitivos y semánticos, claro y oscuro), `shared/tema/` (script anti-parpadeo, `useTema` y `SelectorTema`) y el logotipo en `public/` (SVG o PNG) con su favicon.
- Componentes base en `shared/ui/`:
  - `Boton` (principal, secundario, fantasma y peligro; estados hover, active, disabled, focus y cargando).
  - `Tarjeta`, `Campo` (etiqueta, ayuda, error, `aria-invalid` y `aria-describedby`), `Chip`, `BarraProgreso`, `Avatar`.
  - `Esqueleto` (carga), `EstadoVacio`, `Aviso` (éxito, error o información) y `Modal` (con foco atrapado y cierre con Esc).

**F1 · Estructura y navegación.** Nuevo `Layout` con barra lateral, barra inferior móvil y cabecera. Rutas nuevas: `/inicio`, `/progreso`, `/configuracion` y `/tutor`. La ruta `/` redirige a `/inicio`. Restyle de las pantallas de ingreso (estudiante y docente) con el logotipo.

**F2 · Dashboard del estudiante.** Saludo, tarjetas de resumen (resueltos, % de aciertos, racha), "Continuar" con lo último que practicó, recomendación o refuerzo, "Crear ejercicio con IA", materias recientes y pendientes. Backend: `GET /practica/pendientes`.

**F3 · Práctica y Tutor IA (la pantalla más importante para la feria).**
- Enunciado con bloques de código y fórmulas bien presentados.
- Chat con burbujas diferenciadas, avatar del robot, indicador animado de "pensando" (respetando `prefers-reduced-motion`) y acciones rápidas: **Pista**, **Pregunta guía**, **Explicación** y **Ejemplo**.
- Foto del procedimiento con vista previa.
- En escritorio, dos columnas: ejercicio y tutor. En el celular, pestañas o panel inferior.
- `/tutor` lleva al último ejercicio en curso o al recomendado.
- Backend: `POST /tutor/ejemplo`.

**F4 · Materias y cursos.** Catálogo con tarjetas por materia (icono, color, progreso) y la página de la materia con temas, dificultad actual por tema y ejercicios filtrables.

**F5 · Progreso académico.** Barras de aciertos por tema, evolución semanal, temas dominados y por reforzar, e historial paginado. Backend: `GET /practica/evolucion` y `GET /practica/historial`. Los gráficos se leen bien en ambos temas: colores de los tokens, etiquetas directas y una tabla equivalente para lectores de pantalla.

**F6 · Configuración.** Perfil (alias, aula y nivel), apariencia (claro, oscuro o automático, con vista previa) y preferencias de aprendizaje.

**F7 · Docente.** Mis aulas y panel del aula con los mismos componentes. La tabla se convierte en tarjetas en el celular, y los gráficos de dificultades usan los tokens.

**F8 · Cierre de calidad.**
- `grep` de hex fuera de `tokens.css`, que debe dar 0.
- Contraste automatizado de todos los pares semánticos.
- Navegación con teclado y foco visible en todas las pantallas.
- Capturas de cada pantalla en claro y oscuro, en 390, 768 y 1280 px.
- Comprobar que no haya parpadeo de tema al recargar.

## Orden recomendado
Si la presentación es pronto: **F0 → F1 → F3**. Con eso, lo que se muestra en la demo (ingreso, práctica y tutor) ya luce como un SaaS profesional y tiene el selector de tema. Después: F2, F4, F5, F6 y F7.

## Lo que necesito del equipo
1. **El logotipo del robot**, idealmente en SVG o en PNG con fondo transparente de al menos 512 px, y si existe, una versión para fondo oscuro.
2. Confirmar las **decisiones de alcance**: no construir notificaciones ahora, la materia Lógica como tarea de contenido aparte, y "pendientes" entendido como ejercicios empezados.
3. La fecha de la presentación, para decidir hasta qué fase llegar antes.

## Verificación
- `npx tsc -b` y `npm run build` del frontend; `npx vitest run` del backend, con pruebas nuevas para cada endpoint agregado.
- Recorrido automático en el navegador (Playwright con Chrome, igual que en las pruebas anteriores) de estudiante y docente, en ambos temas y en tres anchos de pantalla, revisando capturas y errores de consola.
- Medición de contraste con el script usado en este plan sobre todos los pares semánticos finales.
- Prueba en un celular real conectado al mismo Wi-Fi.
