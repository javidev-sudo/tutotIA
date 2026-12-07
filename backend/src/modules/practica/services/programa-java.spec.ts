import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { construirProgramaJava, interpretarEjecucion, type Ejecucion } from './programa-java.js';

const CASOS = [
  { entrada: 'sumaHasta(1)', salidaEsperada: '1' },
  { entrada: 'sumaHasta(5)', salidaEsperada: '15' },
  { entrada: 'sumaHasta(10)', salidaEsperada: '55' },
];
const MARCA = '@@prueba@@';

const javaDisponible = spawnSync('java', ['-version']).status === 0;

/** Ejecuta el programa generado con el java local (en la app real corre dentro de Docker). */
function ejecutar(codigo: string): Ejecucion {
  const carpeta = mkdtempSync(join(tmpdir(), 'tutor-java-'));
  try {
    const archivo = join(carpeta, 'Main.java');
    writeFileSync(archivo, construirProgramaJava(codigo, CASOS, MARCA));
    const r = spawnSync('java', [archivo], { encoding: 'utf8', timeout: 30_000 });
    return { stdout: r.stdout, stderr: r.stderr, codigoSalida: r.status, tiempoAgotado: false };
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
}

const verificar = (codigo: string) => interpretarEjecucion(ejecutar(codigo), CASOS, MARCA, codigo);

describe.runIf(javaDisponible)('verificación de código Java (CU10)', () => {
  it('acepta un método correcto', () => {
    const r = verificar('static int sumaHasta(int n) {\n  int total = 0;\n  for (int i = 1; i <= n; i++) total += i;\n  return total;\n}');
    expect(r.correcto).toBe(true);
    expect(r.casos.every((c) => c.correcto)).toBe(true);
  }, 30_000);

  it('detecta un error por uno e informa cuántos casos pasaron', () => {
    const r = verificar('static int sumaHasta(int n) {\n  int total = 0;\n  for (int i = 1; i < n; i++) total += i;\n  return total;\n}');
    expect(r.correcto).toBe(false);
    expect(r.observacion).toBe('Pasaron 0 de 3 casos de prueba.');
    expect(r.casos[1]).toMatchObject({ entrada: 'sumaHasta(5)', obtenido: '10', correcto: false });
  }, 30_000);

  it('informa el error de compilación con la línea del estudiante', () => {
    const r = verificar('static int sumaHasta(int n) {\n  int total = 0\n  return total;\n}');
    expect(r.correcto).toBe(false);
    expect(r.observacion).toMatch(/^Tu código no compila\. Línea 2: /);
  }, 30_000);

  it('captura excepciones por caso', () => {
    const r = verificar('static int sumaHasta(int n) {\n  int[] a = new int[1];\n  return a[n];\n}');
    expect(r.correcto).toBe(false);
    expect(r.casos[1].obtenido).toBe('error: ArrayIndexOutOfBoundsException');
  }, 30_000);

  it('sugiere escribir solo el método si mandan una clase completa', () => {
    const r = verificar('public class Main {\n  static int sumaHasta(int n) { return 0; }\n}');
    expect(r.correcto).toBe(false);
    expect(r.observacion).toMatch(/Escribe solo el método/);
  }, 30_000);
});

describe('interpretación de la ejecución', () => {
  it('avisa si se agotó el tiempo (bucle infinito)', () => {
    const r = interpretarEjecucion({ stdout: '', stderr: '', codigoSalida: null, tiempoAgotado: true }, CASOS, MARCA, '');
    expect(r.correcto).toBe(false);
    expect(r.observacion).toMatch(/tardó demasiado/);
  });

  it('ignora líneas que el estudiante imprima sin la marca', () => {
    const stdout = ['hola', `${MARCA}0|1`, `${MARCA}1|15`, `${MARCA}2|55`].join('\n');
    const r = interpretarEjecucion({ stdout, stderr: '', codigoSalida: 0, tiempoAgotado: false }, CASOS, MARCA, '');
    expect(r.correcto).toBe(true);
  });
});
