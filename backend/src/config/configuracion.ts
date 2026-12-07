/** Variables de entorno de la app, validadas al arrancar (ConfigModule.forRoot({ validate })). */
export interface Configuracion {
  PORT: number;
  FRONTEND_URL: string;
  DATABASE_URL: string;
  /** IA: Gemini en Vertex AI (Google Cloud). Todas opcionales: sin ellas el tutor usa ayudas predefinidas. */
  GOOGLE_CLOUD_PROJECT?: string;
  GOOGLE_CLOUD_LOCATION: string;
  /** Ruta al JSON de la cuenta de servicio (lo lee el SDK de Google automáticamente). */
  GOOGLE_APPLICATION_CREDENTIALS?: string;
  GEMINI_MODELO: string;
  /** Imagen de Docker para compilar y ejecutar el código Java de los estudiantes (CU10). */
  DOCKER_IMAGEN_JAVA: string;
}

const texto = (valor: unknown): string | undefined =>
  typeof valor === 'string' && valor.trim() ? valor.trim() : undefined;

export function validarConfiguracion(env: Record<string, unknown>): Configuracion {
  const faltantes = ['DATABASE_URL'].filter((clave) => !texto(env[clave]));
  if (faltantes.length) {
    throw new Error(`Faltan variables en .env: ${faltantes.join(', ')}`);
  }
  return {
    PORT: Number(env.PORT ?? 3000),
    FRONTEND_URL: texto(env.FRONTEND_URL) ?? 'http://localhost:5173',
    DATABASE_URL: texto(env.DATABASE_URL)!,
    GOOGLE_CLOUD_PROJECT: texto(env.GOOGLE_CLOUD_PROJECT),
    GOOGLE_CLOUD_LOCATION: texto(env.GOOGLE_CLOUD_LOCATION) ?? 'us-central1',
    GOOGLE_APPLICATION_CREDENTIALS: texto(env.GOOGLE_APPLICATION_CREDENTIALS),
    GEMINI_MODELO: texto(env.GEMINI_MODELO) ?? 'gemini-3-flash-preview',
    DOCKER_IMAGEN_JAVA: texto(env.DOCKER_IMAGEN_JAVA) ?? 'eclipse-temurin:21-jdk-alpine',
  };
}
