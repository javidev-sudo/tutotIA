import { Dificultad, ORDEN_DIFICULTAD } from '../../common/enums/index.js';

export interface EstadoPerfil {
  dificultadActual: Dificultad;
  aciertosSeguidosSinAyuda: number;
  fallosSeguidos: number;
}

export interface ResultadoIntento {
  correcto: boolean;
  /** Nivel más alto de ayuda usado en el ejercicio (0 = ninguna, 3 = explicación). */
  nivelAyuda: number;
}

export const ACIERTOS_PARA_SUBIR = 2;
export const FALLOS_PARA_BAJAR = 3;
const NIVEL_EXPLICACION = 3;

/**
 * CU19: reglas simples y explicables (puras, sin BD).
 * - 2 aciertos seguidos sin ayuda → sube un nivel.
 * - 3 fallos seguidos, o acertar solo tras la explicación → baja un nivel.
 */
export function aplicarResultado(perfil: EstadoPerfil, r: ResultadoIntento): EstadoPerfil {
  let { aciertosSeguidosSinAyuda, fallosSeguidos } = perfil;
  let indice = ORDEN_DIFICULTAD.indexOf(perfil.dificultadActual);

  if (r.correcto) {
    fallosSeguidos = 0;
    aciertosSeguidosSinAyuda = r.nivelAyuda === 0 ? aciertosSeguidosSinAyuda + 1 : 0;
  } else {
    fallosSeguidos += 1;
    aciertosSeguidosSinAyuda = 0;
  }

  if (aciertosSeguidosSinAyuda >= ACIERTOS_PARA_SUBIR) {
    indice = Math.min(indice + 1, ORDEN_DIFICULTAD.length - 1);
    aciertosSeguidosSinAyuda = 0;
  } else if (
    fallosSeguidos >= FALLOS_PARA_BAJAR ||
    (r.correcto && r.nivelAyuda >= NIVEL_EXPLICACION)
  ) {
    indice = Math.max(indice - 1, 0);
    fallosSeguidos = 0;
  }

  return { dificultadActual: ORDEN_DIFICULTAD[indice], aciertosSeguidosSinAyuda, fallosSeguidos };
}

export const REPETICIONES_PARA_REFUERZO = 2;

/**
 * CU20: detecta un tipo de error que se repite en los últimos intentos incorrectos.
 * Recibe los códigos de error de los intentos incorrectos más recientes (null = sin clasificar)
 * y devuelve el código que aparece al menos 2 veces, o null.
 */
export function detectarErrorRepetido(codigosRecientes: (string | null)[]): string | null {
  const conteo = new Map<string, number>();
  for (const codigo of codigosRecientes) {
    if (!codigo) continue;
    const veces = (conteo.get(codigo) ?? 0) + 1;
    if (veces >= REPETICIONES_PARA_REFUERZO) return codigo;
    conteo.set(codigo, veces);
  }
  return null;
}
