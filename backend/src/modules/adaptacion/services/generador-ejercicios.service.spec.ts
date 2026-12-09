import { Dificultad, NivelEducativo } from '../../../common/enums/index.js';
import { GuardarrailService } from '../../tutor/services/guardarrail.service.js';
import { GeneradorEjerciciosService } from './generador-ejercicios.service.js';

const buena = {
  enunciado: 'Resuelve: 4x + 6 = 34. ¿Cuál es el valor de x?',
  respuesta: 7,
  pasos: ['Resta 6 a ambos lados.', 'Divide entre 4.'],
  pistas: ['Deja sola la parte con x.', '¿Qué operación deshace la suma?'],
  errores: ['mat-signo'],
};
const java = { ...buena, enunciado: 'int a = 3;\nint b = a * 4;\nSystem.out.println(b);', respuesta: 12 };

function preparar(respuestasIa: unknown[], opciones: { salidaJava?: string | null; hoy?: number } = {}) {
  const ia = { estaDisponible: () => true, generarJson: vi.fn() };
  for (const r of respuestasIa) ia.generarJson.mockResolvedValueOnce(r);
  const contenido = {
    contarGeneradosHoy: vi.fn().mockResolvedValue(opciones.hoy ?? 0),
    tiposDeError: vi.fn().mockResolvedValue([{ codigo: 'mat-signo', nombre: 'Error de signo' }]),
    enunciadosConocidos: vi.fn().mockResolvedValue(['Resuelve: 2x + 5 = 13. ¿Cuál es el valor de x?']),
    guardarGenerado: vi.fn((_id: number, d: object) => Promise.resolve(d)),
  };
  const ejecutor = { estaDisponible: () => Promise.resolve(true), obtenerSalida: vi.fn().mockResolvedValue(opciones.salidaJava ?? null) };
  const servicio = new GeneradorEjerciciosService(
    contenido as never, ia as never, new GuardarrailService(), ejecutor as never,
  );
  const generar = (materiaSlug = 'matematica') =>
    servicio.generar({
      estudianteId: 1,
      materiaSlug,
      tema: { id: 1, slug: 't', nombre: 'Tema' } as never,
      dificultad: Dificultad.FACIL,
      nivel: NivelEducativo.SECUNDARIA,
      errorATrabajar: null,
    });
  return { generar, contenido, ia };
}

describe('GeneradorEjerciciosService (CU22)', () => {
  it('guarda el ejercicio si la segunda resolución coincide, sin enviarle la respuesta', async () => {
    const { generar, ia } = preparar([buena, { valido: true, respuesta: 7 }]);
    expect(await generar()).toMatchObject({ enunciado: buena.enunciado, solucion: { valor: 7 } });
    expect(ia.generarJson.mock.calls[1][1]).toBe(buena.enunciado);
  });

  it('descarta si la segunda resolución difiere o el enunciado es ambiguo', async () => {
    const { generar, contenido } = preparar([
      buena, { valido: true, respuesta: 8 },
      buena, { valido: false, respuesta: 7 },
    ]);
    expect(await generar()).toBeNull();
    expect(contenido.guardarGenerado).not.toHaveBeenCalled();
  });

  it.each([
    ['una pista revela la respuesta', { ...buena, pistas: ['x es 7', 'otra'] }],
    ['el enunciado contiene la respuesta', { ...buena, enunciado: 'Resuelve: 7x + 6 = 55. Halla x.' }],
    ['repite uno del banco', { ...buena, enunciado: 'Resuelve: 2x + 5 = 13. ¿Cuál es el valor de x?', respuesta: 4 }],
    ['usa LaTeX', { ...buena, enunciado: 'Resuelve: $4x + 6 = 34$. Halla x.' }],
    ['formato inválido', { enunciado: 'x' }],
    ['sin respuesta de la IA', null],
  ])('descarta si %s', async (_caso, propuesta) => {
    const { generar } = preparar([propuesta, propuesta]);
    expect(await generar()).toBeNull();
  });

  it('en Java exige que la salida real coincida', async () => {
    expect(await preparar([java], { salidaJava: '12' }).generar('programacion')).toMatchObject({
      solucion: { valor: 12, tolerancia: 0 },
    });
    expect(await preparar([java, java], { salidaJava: '15' }).generar('programacion')).toBeNull();
    expect(await preparar([java, java], { salidaJava: null }).generar('programacion')).toBeNull();
  });

  it('respeta el máximo diario', async () => {
    const { generar, ia } = preparar([buena], { hoy: 40 });
    expect(await generar()).toBeNull();
    expect(ia.generarJson).not.toHaveBeenCalled();
  });
});
