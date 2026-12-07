import { Dificultad, NivelEducativo } from '../../common/enums/index.js';
import { TipoRespuesta, type Ejercicio } from '../contenido/entities/ejercicio.entity.js';
import { PracticaService } from './practica.service.js';
import { VerificadorService } from './services/verificador.service.js';

const errorSigno = { id: 3, codigo: 'mat-signo', nombre: 'Error de signo', descripcion: '' };
const ejercicio = {
  id: 1,
  enunciado: 'Resuelve: 2x + 5 = 13',
  dificultad: Dificultad.FACIL,
  nivelEducativo: NivelEducativo.SECUNDARIA,
  tipoRespuesta: TipoRespuesta.NUMERICA,
  solucion: { valor: 4, tolerancia: 0.001 },
  pasos: [],
  pistas: [],
  tema: { id: 1 },
  erroresComunes: [errorSigno],
} as unknown as Ejercicio;

function crearServicio() {
  const intentos = {
    create: vi.fn((d: Record<string, unknown>) => d),
    save: vi.fn((d: Record<string, unknown>) => Promise.resolve({ ...d, id: 10 })),
  };
  const ia = { clasificarError: vi.fn().mockResolvedValue('mat-signo') };
  const servicio = new PracticaService(
    intentos as never,
    { obtenerEjercicioCompleto: vi.fn().mockResolvedValue(ejercicio) } as never,
    new VerificadorService(),
    {} as never, // EjecutorJavaService: no se usa en ejercicios numéricos
    { nivelAyudaUsado: vi.fn().mockResolvedValue(0) } as never,
    ia as never,
    { registrarResultado: vi.fn() } as never,
  );
  return { servicio, intentos, ia };
}

describe('PracticaService.registrarIntento (CU11)', () => {
  it('clasifica y guarda el tipo de error en un intento incorrecto', async () => {
    const { servicio, intentos, ia } = crearServicio();
    const r = await servicio.registrarIntento(7, { ejercicioId: 1, respuesta: 'x = 9' });
    expect(ia.clasificarError).toHaveBeenCalledOnce();
    expect(r.tipoError).toEqual({ codigo: 'mat-signo', nombre: 'Error de signo' });
    expect(intentos.create).toHaveBeenCalledWith(expect.objectContaining({ tipoError: errorSigno }));
  });

  it('no llama a la IA si la respuesta es correcta', async () => {
    const { servicio, ia } = crearServicio();
    const r = await servicio.registrarIntento(7, { ejercicioId: 1, respuesta: '4' });
    expect(r.correcto).toBe(true);
    expect(r.tipoError).toBeNull();
    expect(ia.clasificarError).not.toHaveBeenCalled();
  });
});
