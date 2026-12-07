# Tutor IA — Sistema de Tutoría Adaptativa

Plan y módulos: ver [PLAN.md](PLAN.md).

- `backend/` — NestJS + TypeORM + PostgreSQL (API en `http://localhost:3000/api`)
- `frontend/` — React + Vite (`http://localhost:5173`)

## Primer arranque

```bash
# 1. Base de datos (Docker, puerto 5434)
cd backend
cp .env.example .env        # si aún no existe
npm run db:up

# 2. Tablas y datos iniciales
npm run migration:run
npm run seed

# 3. API
npm run start:dev

# 4. Frontend (otra terminal)
cd ../frontend
npm run dev
```

Para usar el PostgreSQL instalado en la PC (puerto 5433), crea la base `tutor_ia` y cambia `DATABASE_URL` en `backend/.env`.

## IA: Gemini en Vertex AI (Google Cloud)

El tutor usa Gemini a través de Vertex AI. Sin esta configuración la app funciona igual, pero con ayudas predefinidas.

1. En la [consola de Google Cloud](https://console.cloud.google.com/), crea o elige un proyecto y activa la **Vertex AI API**.
2. En *IAM y administración → Cuentas de servicio*, crea una cuenta con el rol **Vertex AI User** y descarga su clave en formato JSON.
3. Guarda el archivo como `backend/credenciales/vertex-ai.json`. Esa carpeta está en `.gitignore`: **nunca la subas al repositorio**.
4. En `backend/.env` completa `GOOGLE_CLOUD_PROJECT` (el ID del proyecto) y revisa `GOOGLE_CLOUD_LOCATION` y `GEMINI_MODELO`.
5. Reinicia la API. En el log debe aparecer `IA activa: Gemini (...) en Vertex AI`.

## Verificación de código Java (Docker)

Los ejercicios en los que el estudiante escribe un método Java se compilan y ejecutan en un contenedor Docker aislado (sin red, 256 MB de memoria, sistema de archivos de solo lectura, usuario sin privilegios y 15 s como máximo).

- Abre **Docker Desktop** antes de iniciar la API. La primera vez la API descarga la imagen `eclipse-temurin:21-jdk-alpine` (unos 200 MB).
- Si Docker está cerrado, la app sigue funcionando: solo esos ejercicios muestran "La verificación de código no está disponible" y se trabajan con el tutor.

## Migraciones

Al crear o cambiar entidades (`*.entity.ts`), regístralas en `backend/src/database/entidades.ts` y luego:

```bash
npm run migration:generate -- src/database/migrations/NombreDelCambio
npm run migration:run
```
