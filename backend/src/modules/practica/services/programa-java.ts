/**
 * CU10: piezas puras (sin Docker) para verificar ejercicios de código en Java.
 * - construirProgramaJava: envuelve el método del estudiante en una clase con un main
 *   que ejecuta cada caso de prueba y lo imprime con una marca única.
 * - interpretarEjecucion: convierte la salida del contenedor en un resultado para el estudiante.
 */

export interface CasoPrueba {
  entrada: string;
  salidaEsperada: string;
}

export interface ResultadoCaso {
  entrada: string;
  esperado: string;
  obtenido: string | null;
  correcto: boolean;
}

export interface ResultadoCodigo {
  correcto: boolean;
  observacion: string | null;
  casos: ResultadoCaso[];
}

export interface Ejecucion {
  stdout: string;
  stderr: string;
  codigoSalida: number | null;
  tiempoAgotado: boolean;
}

/** Líneas que van antes del código del estudiante (para ajustar los números de línea de los errores). */
const ENCABEZADO = ['import java.util.*;', '', 'public class Main {'];

export function construirProgramaJava(codigo: string, casos: CasoPrueba[], marca: string): string {
  const llamadas = casos.map(
    (c, i) => `    __tutorCaso(${i}, () -> String.valueOf(${c.entrada}));`,
  );
  return [
    ...ENCABEZADO,
    codigo,
    '',
    '  public static void main(String[] args) {',
    ...llamadas,
    '  }',
    '',
    '  private static void __tutorCaso(int i, java.util.concurrent.Callable<String> caso) {',
    '    try {',
    `      System.out.println("${marca}" + i + "|" + caso.call());`,
    '    } catch (Throwable t) {',
    `      System.out.println("${marca}" + i + "|!" + t.getClass().getSimpleName());`,
    '    }',
    '  }',
    '}',
    '',
  ].join('\n');
}

export function interpretarEjecucion(
  ejecucion: Ejecucion,
  casos: CasoPrueba[],
  marca: string,
  codigo: string,
): ResultadoCodigo {
  if (ejecucion.tiempoAgotado) {
    return fallo('Tu código tardó demasiado. ¿Tiene un bucle que nunca termina?', casos);
  }

  const resultados = new Map<number, string>();
  for (const linea of ejecucion.stdout.split(/\r?\n/)) {
    if (!linea.startsWith(marca)) continue;
    const [indice, ...valor] = linea.slice(marca.length).split('|');
    resultados.set(Number(indice), valor.join('|').trim());
  }

  if (resultados.size === 0) {
    const error = primerErrorDeCompilacion(ejecucion.stderr);
    if (error) {
      const sugerencia = /\bclass\b/.test(codigo)
        ? ' Escribe solo el método, sin la clase ni el main.'
        : '';
      return fallo(`Tu código no compila. ${error}${sugerencia}`, casos);
    }
    return fallo('Tu código no se pudo ejecutar. Revisa que el método tenga el nombre pedido.', casos);
  }

  const detalle: ResultadoCaso[] = casos.map((c, i) => {
    const obtenido = resultados.get(i) ?? null;
    const excepcion = obtenido?.startsWith('!') ? obtenido.slice(1) : null;
    return {
      entrada: c.entrada,
      esperado: c.salidaEsperada,
      obtenido: excepcion ? `error: ${excepcion}` : obtenido,
      correcto: !excepcion && obtenido === c.salidaEsperada.trim(),
    };
  });
  const aprobados = detalle.filter((d) => d.correcto).length;
  const correcto = aprobados === casos.length;

  return {
    correcto,
    observacion: correcto ? null : `Pasaron ${aprobados} de ${casos.length} casos de prueba.`,
    casos: detalle,
  };
}

/** Primer error de javac, con el número de línea relativo al código del estudiante. */
function primerErrorDeCompilacion(stderr: string): string | null {
  const coincidencia = /Main\.java:(\d+): error: (.+)/.exec(stderr);
  if (!coincidencia) return null;
  const linea = Number(coincidencia[1]) - ENCABEZADO.length;
  return linea >= 1 ? `Línea ${linea}: ${coincidencia[2]}` : coincidencia[2];
}

function fallo(observacion: string, casos: CasoPrueba[]): ResultadoCodigo {
  return {
    correcto: false,
    observacion,
    casos: casos.map((c) => ({ entrada: c.entrada, esperado: c.salidaEsperada, obtenido: null, correcto: false })),
  };
}
