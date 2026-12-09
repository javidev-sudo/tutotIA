# Plan: Sistema de Tutoría Adaptativa con IA

## Contexto
Los asistentes de IA entregan respuestas completas y reducen la práctica de razonamiento. La plataforma guía con ayuda **progresiva** (pista → pregunta orientadora → explicación) y adapta la dificultad al desempeño de cada estudiante. Stack: `backend/` (NestJS + TypeORM + PostgreSQL) y `frontend/` (React + Vite).

## Metodología: PUDS (Proceso Unificado de Desarrollo de Software)
El proyecto sigue el **Proceso Unificado de Desarrollo de Software**, que es:
- **Dirigido por casos de uso:** los CU de este documento guían el análisis, el diseño, la implementación y las pruebas.
- **Centrado en la arquitectura:** la arquitectura modular (M1–M6) se define en Elaboración y se respeta en las demás fases.
- **Iterativo e incremental:** cada iteración entrega un incremento probado del sistema.

### Fases e iteraciones
| Fase PUDS | Objetivo | Iteraciones | CU que abarca | Estado |
|---|---|---|---|---|
| **Inicio** | Definir alcance, actores y CU principales; viabilidad | I1: requerimientos educativos y funcionales (objetivo específico 1), banco inicial de ejercicios | Identificación de todos los CU | ✅ Hecho |
| **Elaboración** | Arquitectura base y CU de mayor riesgo | I2: arquitectura NestJS + React, BD, módulos M1–M6 · I3: núcleo de la escalera de ayuda y la verificación | CU1–CU10, CU13–CU15, CU18–CU19, CU21, CU23–CU25 | ✅ Hecho (backend) |
| **Construcción** | Completar los CU y las interfaces | I4: integración con Gemini en Vertex AI (chat socrático) · I5: interfaces de estudiante (ingreso, práctica, tutor) · I6: panel docente · I7: verificación de código, refuerzo | CU11, CU16, CU17, CU20, CU22 + interfaces de todos los CU | ⏳ Pendiente |
| **Transición** | Despliegue, piloto y evaluación (objetivo específico 3) | I8: piloto con estudiantes de secundaria y universidad, métricas, ajustes, preparación de la feria | CU26 | ⏳ Pendiente |

### Orden de implementación por prioridad de CU (Construcción)
| Prioridad | CU | Qué se implementa | Estado |
|---|---|---|---|
| **P0 (base)** | — | Proveedor de IA: Gemini en Vertex AI (Google Cloud) en lugar de Claude | ✅ |
| **P1 backend (núcleo)** | CU16, CU17, CU11 | Chat socrático con Gemini, rechazo de pedidos de solución, clasificación del tipo de error | ✅ |
| **P1 frontend (núcleo)** | CU1, CU3, CU9, CU13, CU14, CU16, CU21, CU12 | Ingreso del estudiante → práctica con tutor → siguiente ejercicio y progreso | ✅ |
| **P2 (docente)** | CU2, CU23, CU24, CU25, CU20 | Pantallas del docente (aulas y panel) y refuerzo por tipo de error | ✅ |
| **P3** | CU10 (código), CU6, CU8 | Verificación de código en sandbox, gestión de contenido desde la app | 🟡 CU10 ✅ · CU6/CU8 pendientes |
| **P4 (Transición)** | CU26, CU22 | Métricas del piloto, generación de ejercicios con IA | 🟡 CU22 ✅ · CU26 pendiente |

### Flujos de trabajo y artefactos
| Flujo | Artefactos del proyecto |
|---|---|
| **Requisitos** | Modelo de casos de uso: actores, CU, relaciones `<<include>>` / `<<extend>>` (este documento) |
| **Análisis** | Clases de análisis por módulo: entidades (Usuario, Aula, Ejercicio, Intento, AyudaSolicitada, PerfilTema…), controles (servicios) e interfaces (controladores) |
| **Diseño** | Paquetes = módulos NestJS, modelo de datos (entidades TypeORM), contratos de API (tabla de endpoints) |
| **Implementación** | Código en `backend/src/modules/` y `frontend/src/modules/`, migraciones, seeds |
| **Pruebas** | Pruebas unitarias (Vitest), pruebas de integración del flujo completo, piloto con usuarios |

## Actores
| Actor | Descripción |
|---|---|
| **Estudiante** | Practica ejercicios, pide ayuda y ve su progreso. Anónimo (alias + código de aula). |
| **Docente** | Crea aulas y revisa el desempeño de sus estudiantes. |
| **Investigador** | Registra métricas de evaluación del piloto (puede ser el mismo equipo del proyecto). |
| **Gemini en Vertex AI (sistema externo)** | Servicio de IA de Google Cloud que redacta la orientación socrática y clasifica errores. |

## Casos de uso por módulo
Los módulos son paquetes de CU. Backend en `backend/src/modules/<modulo>/` y frontend en `frontend/src/modules/<modulo>/`.

### M1. Acceso y Usuarios (`auth`)
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU1 | Ingresar al aula | Estudiante | Ingresa con el código del aula y un alias; si el alias existe, retoma su progreso. | `<<include>>` CU4 | ✅ |
| CU2 | Gestionar aulas | Docente | Se registra o ingresa, crea aulas y obtiene su código de acceso. | `<<include>>` CU4 | ✅ |
| CU3 | Seleccionar nivel educativo | Estudiante | Elige secundaria o universidad. | — | ✅ |
| CU4 | Validar sesión y rol | — (incluido) | Verifica el token y el rol antes de cada operación protegida. | Incluido por los CU con sesión | ✅ |

### M2. Catálogo de Contenido (`contenido`)
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU5 | Consultar materias y temas | Estudiante | Ve Matemática, Física, Programación (Java) y Razonamiento con sus temas. | — | ✅ |
| CU6 | Gestionar ejercicios | Docente | Consulta/agrega ejercicios con enunciado, solución, pasos, errores comunes y pistas. | — | 🟡 Por seed; falta interfaz |
| CU7 | Filtrar ejercicios | Estudiante | Filtra por materia, tema, dificultad y nivel. | — | ✅ |
| CU8 | Mantener catálogo de errores | Docente | Tipos de error por materia (signo, despeje, unidades, off-by-one, sintaxis…). | — | 🟡 Por seed |

### M3. Práctica y Evaluación (`practica`)
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU9 | Resolver ejercicio | Estudiante | Envía su respuesta o código. | `<<include>>` CU10, CU11, CU18 | ✅ |
| CU10 | Verificar respuesta | — (incluido) | Verificación determinista: numérica con tolerancia, texto normalizado; código **Java** compilado y probado con casos de prueba en un contenedor Docker aislado. | Incluido por CU9 | ✅ |
| CU11 | Identificar tipo de error | — (incluido) / Gemini | Clasifica el error del intento según el catálogo. | Incluido por CU9 | ✅ |
| CU12 | Consultar progreso | Estudiante | Ve intentos, aciertos y ejercicios resueltos por materia. | — | ✅ |

### M4. Tutor IA (`tutor`) — núcleo
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU13 | Solicitar ayuda | Estudiante, Gemini | Pulsa "Necesito ayuda" y recibe una pista (nivel 1). | `<<include>>` CU15 | ✅ (pistas predefinidas) |
| CU14 | Recibir ayuda progresiva | Estudiante, Gemini | Si persiste: pregunta orientadora (nivel 2) y luego explicación (nivel 3), solo después de haber intentado responder. | `<<extend>>` CU13, `<<include>>` CU15 | ✅ |
| CU15 | Aplicar guardarraíl | — (incluido) | Impide mostrar la respuesta final antes del nivel 3. | Incluido por CU13, CU14, CU16 | ✅ |
| CU16 | Conversar con el tutor | Estudiante, Gemini | Chat socrático sobre su intento. El estudiante puede adjuntar una **foto de su procedimiento escrito a mano** y Gemini señala el primer paso con error. | `<<include>>` CU15 | ✅ |
| CU17 | Rechazar solicitud de solución directa | — / Gemini | Si pide "dame la respuesta", el tutor redirige al razonamiento. | `<<extend>>` CU16 | ✅ |

### M5. Adaptación y Perfil (`adaptacion`)
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU18 | Registrar desempeño | — (incluido) | Guarda aciertos, fallos y ayudas por tema. | Incluido por CU9; `<<include>>` CU19 | ✅ |
| CU19 | Ajustar dificultad | — (incluido) | Sube tras 2 aciertos sin ayuda; baja tras 3 fallos o si acierta solo tras la explicación. | Incluido por CU18 | ✅ |
| CU20 | Proponer refuerzo | — | Ejercicio del mismo tipo de error cuando un error se repite (2 veces en los últimos 3 intentos incorrectos). | `<<extend>>` CU21 | ✅ |
| CU21 | Obtener siguiente ejercicio | Estudiante | Recibe un ejercicio no resuelto de la dificultad adecuada. | — | ✅ |
| CU22 | Generar ejercicio con IA | Estudiante, Gemini | Crea un ejercicio único según el nivel, el tema y el error que repite. Antes de mostrarlo se comprueba la respuesta: en Java se ejecuta el código; en Matemática y Física una segunda consulta lo resuelve sin ver la respuesta. Si no se logra, se usa el banco. | `<<extend>>` CU21 | ✅ |

### M6. Panel Docente y Analítica (`docente`)
| CU | Nombre | Actor | Descripción | Relaciones | Estado |
|---|---|---|---|---|---|
| CU23 | Consultar desempeño del aula | Docente | Intentos, aciertos, ejercicios resueltos y ayudas por estudiante. | `<<include>>` CU4 | ✅ |
| CU24 | Analizar dificultades | Docente | Temas con más fallos, ayudas por nivel, errores frecuentes. | `<<include>>` CU4 | ✅ |
| CU25 | Exportar resultados | Docente | Descarga CSV del aula para el piloto. | `<<extend>>` CU23 | ✅ |
| CU26 | Registrar métricas de evaluación | Investigador | Errores identificados, pertinencia de la ayuda (rúbrica 1–5), comprensión, encuesta SUS. | — | ⏳ (Transición) |

**Leyenda:** ✅ implementado (backend y pantallas) · 🟡 parcial · ⏳ pendiente.

## Arquitectura (Elaboración)

### Elementos transversales
- `common/`: enums, decoradores (`@Publico`, `@Roles`, `@UsuarioActual`), guard de roles, utilidades.
- `config/`: validación del `.env`; las credenciales de Google Cloud (cuenta de servicio) solo viven en el servidor, en `backend/credenciales/` (ignorada por git).
- `database/`: **TypeORM + PostgreSQL**, migraciones versionadas, seeds. PostgreSQL en Docker (puerto 5434) o local.
- Frontend `shared/`: cliente HTTP con sesión, layout responsivo, componentes UI.

### Dependencias entre módulos
`auth` → todos (guards globales) · `contenido` ← `practica`, `tutor`, `adaptacion` · `practica` → `tutor` (nivel de ayuda usado) y → `adaptacion` (reporta intento) · `adaptacion` → `contenido` (elige ejercicio) · `docente` → `auth` (valida aula) y lee datos de `practica` + `tutor`.

**Regla:** cada entidad tiene un módulo dueño, el único que la escribe. Otros módulos solo pueden **leerla**. Así se evitan dependencias circulares.

### Estructura implementada
```
backend/src/
├─ modules/
│  ├─ auth/        M1  CU1–CU4    entities/{usuario,aula} · dto/ · guards/sesion.guard.ts
│  ├─ contenido/   M2  CU5–CU8    entities/{materia,tema,ejercicio,tipo-error} · dto/
│  ├─ practica/    M3  CU9–CU12   entities/intento · dto/ · services/verificador.service.ts
│  ├─ tutor/       M4  CU13–CU17  entities/{ayuda-solicitada,mensaje-tutor} · dto/ · services/{escalera-ayuda,guardarrail.service,ia.service,prompts,respaldo-chat}.ts
│  ├─ adaptacion/  M5  CU18–CU22  entities/perfil-tema · dto/ · reglas-adaptacion.ts
│  └─ docente/     M6  CU23–CU26  docente.{module,controller,service}.ts
├─ common/ · config/ · database/
└─ app.module.ts · app.controller.ts (GET /api/salud) · main.ts

frontend/src/
├─ modules/<modulo>/   api.ts · tipos.ts · paginas/
├─ shared/             api/cliente.ts · layout/ · ui/ · tipos.ts
└─ App.tsx · main.tsx
```

### Endpoints por módulo (prefijo `/api`)
| Módulo | Endpoints | CU |
|---|---|---|
| M1 auth | `POST auth/estudiantes/ingreso` · `POST auth/docentes/registro` · `POST auth/docentes/ingreso` · `GET auth/yo` · `PATCH auth/yo/nivel` · `POST auth/salir` · `POST/GET auth/aulas` | CU1–CU4 |
| M2 contenido (público) | `GET contenido/materias` · `GET contenido/ejercicios` · `GET contenido/ejercicios/:id` | CU5–CU8 |
| M3 practica | `POST practica/intentos` · `GET practica/ejercicios/:id/intentos` · `GET practica/progreso` | CU9–CU12 |
| M4 tutor | `POST tutor/ayuda` · `GET tutor/ejercicios/:id/historial` · `POST tutor/chat` (JSON o multipart con foto) · `GET tutor/ejercicios/:id/chat` · `GET tutor/mensajes/:id/imagen` | CU13–CU17 |
| M5 adaptacion | `GET adaptacion/siguiente?materia=` · `POST adaptacion/personalizado` · `GET adaptacion/perfil` | CU18–CU22 |
| M6 docente | `GET docente/aulas/:id/resumen` · `.../dificultades` · `.../exportar` (CSV) | CU23–CU26 |

## Pruebas (flujo de trabajo de Pruebas)
- **Unitarias (Vitest):** CU10 verificación, CU14–CU15 escalera y guardarraíl, CU19 reglas de dificultad. Hoy: 27 pruebas, todas pasan (incluye chat, clasificación con IA simulada y refuerzo).
- **Integración:** CU1 ingreso → CU13/CU14 ayuda → CU9 intento fallido → explicación → CU9 acierto → CU21 siguiente ejercicio → CU23–CU25 panel docente. Verificado manualmente contra la BD.
- **Adversarial (CU17):** pedir la respuesta directa y confirmar que el tutor no la entrega.
- **Piloto (Transición, CU26):** estudiantes de secundaria y universidad; criterios del objetivo específico 3: identificación de errores, pertinencia de la orientación, comprensión de las indicaciones y usabilidad (SUS).
