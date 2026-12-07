import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NivelAyuda } from '../../modules/tutor/entities/ayuda-solicitada.entity.js';
import { GuardarrailService } from '../../modules/tutor/services/guardarrail.service.js';
import { VerificadorService } from '../../modules/practica/services/verificador.service.js';
import { TipoRespuesta, type Ejercicio } from '../../modules/contenido/entities/ejercicio.entity.js';
import { ERRORES_GENERALES, MATERIAS } from './datos-contenido.js';

const verificador = new VerificadorService();
const guardarrail = new GuardarrailService();
const codigosError = new Set([
  ...ERRORES_GENERALES.map((e) => e.codigo),
  ...MATERIAS.flatMap((m) => m.errores.map((e) => e.codigo)),
]);

function javaDisponible(): boolean {
  try {
    execFileSync('java', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

/** Ejecuta un fragmento de Java dentro de main() y devuelve las líneas que imprime. */
function ejecutarJava(fragmento: string): string[] {
  const carpeta = mkdtempSync(join(tmpdir(), 'tutor-java-'));
  try {
    const archivo = join(carpeta, 'Main.java');
    const programa = [
      'public class Main {',
      '  public static void main(String[] args) {',
      fragmento,
      '  }',
      '}',
    ].join('\n');
    writeFileSync(archivo, programa);
    const salida = execFileSync('java', [archivo], { encoding: 'utf8', timeout: 20_000 });
    return salida.trim().split(/\r?\n/);
  } finally {
    rmSync(carpeta, { recursive: true, force: true });
  }
}

/** El código del ejercicio es todo lo que sigue a la primera línea en blanco del enunciado. */
function codigoDelEnunciado(enunciado: string): string {
  return enunciado.split('\n\n').slice(1).join('\n\n');
}

describe('banco de ejercicios', () => {
  for (const materia of MATERIAS) {
    it(`${materia.nombre}: 10 ejercicios, temas y errores válidos`, () => {
      expect(materia.ejercicios).toHaveLength(10);
      const temas = new Set(materia.temas.map((t) => t.slug));
      for (const e of materia.ejercicios) {
        expect(temas.has(e.tema), e.enunciado).toBe(true);
        for (const c of e.errores) expect(codigosError.has(c), `${c} en ${e.enunciado}`).toBe(true);
        expect(e.pistas.length).toBeGreaterThanOrEqual(2);
        expect(e.pasos.length).toBeGreaterThanOrEqual(1);
      }
    });

    it(`${materia.nombre}: la solución pasa el verificador y las pistas no la revelan`, () => {
      for (const e of materia.ejercicios) {
        if (e.tipoRespuesta === TipoRespuesta.CODIGO) continue;
        const ej = { tipoRespuesta: e.tipoRespuesta, solucion: e.solucion } as Ejercicio;
        expect(verificador.verificar(ej, String(e.solucion.valor)).correcto, e.enunciado).toBe(true);
        for (const p of e.pistas) {
          expect(guardarrail.revelaSolucion(p, e.solucion, NivelAyuda.PREGUNTA), `pista: ${p}`).toBe(false);
        }
      }
    });
  }

  it.runIf(javaDisponible())(
    'Programación: el código Java imprime exactamente la solución',
    () => {
      const programacion = MATERIAS.find((m) => m.slug === 'programacion')!;
      for (const e of programacion.ejercicios) {
        if (e.tipoRespuesta === TipoRespuesta.CODIGO) continue;
        const salida = ejecutarJava(codigoDelEnunciado(e.enunciado));
        // "¿Cuántas veces se imprime?" se responde contando líneas; el resto, con la última línea.
        const obtenido = /cu[aá]ntas veces/i.test(e.enunciado) ? String(salida.length) : salida.at(-1);
        expect(obtenido, e.enunciado).toBe(String(e.solucion.valor));
      }
    },
    120_000,
  );
});
