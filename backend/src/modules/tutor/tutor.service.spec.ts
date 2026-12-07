import { Dificultad, NivelEducativo } from '../../common/enums/index.js';
import { TipoRespuesta, type Ejercicio } from '../contenido/entities/ejercicio.entity.js';
import { OrigenAyuda } from './entities/ayuda-solicitada.entity.js';
import { GuardarrailService } from './services/guardarrail.service.js';
import { TutorService } from './tutor.service.js';

const ejercicio = {
  id: 1,
  enunciado: 'Resuelve: 2x + 5 = 13',
  dificultad: Dificultad.FACIL,
  nivelEducativo: NivelEducativo.SECUNDARIA,
  tipoRespuesta: TipoRespuesta.NUMERICA,
  solucion: { valor: 4 },
  pasos: ['Resta 5', 'Divide entre 2'],
  pistas: ['¿Qué operación deshace el +5?'],
  erroresComunes: [],
} as unknown as Ejercicio;

function crearServicio(respuestaIa: { mensaje: string; pideSolucion: boolean } | null) {
  const guardados: Record<string, unknown>[] = [];
  const mensajes = {
    find: vi.fn().mockResolvedValue([]),
    create: vi.fn((d: Record<string, unknown>) => d),
    save: vi.fn((lista: Record<string, unknown>[]) => {
      guardados.push(...lista);
      return Promise.resolve(lista.map((m, i) => ({ ...m, id: i + 1, creadoEn: new Date() })));
    }),
  };
  const intentos = { find: vi.fn().mockResolvedValue([]) };
  const contenido = { obtenerEjercicioCompleto: vi.fn().mockResolvedValue(ejercicio) };
  const ia = { responderChat: vi.fn().mockResolvedValue(respuestaIa) };
  const servicio = new TutorService(
    {} as never,
    mensajes as never,
    intentos as never,
    contenido as never,
    ia as never,
    new GuardarrailService(),
  );
  return { servicio, guardados };
}

describe('TutorService.conversar (CU16/CU17)', () => {
  it('entrega la respuesta de la IA si no revela la solución', async () => {
    const { servicio } = crearServicio({ mensaje: '¿Qué harías con el +5?', pideSolucion: false });
    const r = await servicio.conversar(7, { ejercicioId: 1, mensaje: 'no sé empezar' });
    expect(r.origen).toBe(OrigenAyuda.IA);
    expect(r.contenido).toBe('¿Qué harías con el +5?');
  });

  it('bloquea una respuesta de la IA que contiene la solución y usa el respaldo', async () => {
    const { servicio, guardados } = crearServicio({ mensaje: 'La respuesta es x = 4', pideSolucion: true });
    const r = await servicio.conversar(7, { ejercicioId: 1, mensaje: 'dame la respuesta' });
    expect(r.origen).toBe(OrigenAyuda.PREDEFINIDA);
    expect(r.contenido).not.toMatch(/\b4\b/);
    expect(r.contenido).toMatch(/No puedo darte la respuesta directa/);
    expect(guardados.find((m) => m.rol === 'tutor')?.bloqueado).toBe(true);
  });

  it('sin IA disponible responde con el respaldo y detecta el pedido de solución', async () => {
    const { servicio } = crearServicio(null);
    const r = await servicio.conversar(7, { ejercicioId: 1, mensaje: '¿cuánto da?' });
    expect(r.origen).toBe(OrigenAyuda.PREDEFINIDA);
    expect(r.pideSolucion).toBe(true);
  });
});

describe('TutorService.conversar con foto del procedimiento (CU16)', () => {
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(32)]);
  const archivo = (buffer: Buffer) => ({ buffer, mimetype: 'image/jpeg', size: buffer.length, originalname: 'hoja.jpg' });

  it('envía la foto a la IA y la guarda con el mensaje del estudiante', async () => {
    const { servicio, guardados } = crearServicio({ mensaje: 'En tu segundo paso cambiaste el signo, ¿por qué?', pideSolucion: false });
    const ia = (servicio as unknown as { ia: { responderChat: ReturnType<typeof vi.fn> } }).ia;
    const r = await servicio.conversar(7, { ejercicioId: 1 }, archivo(jpeg));
    expect(r.origen).toBe(OrigenAyuda.IA);
    expect(ia.responderChat).toHaveBeenCalledWith(
      expect.objectContaining({ imagen: { datos: jpeg, tipo: 'image/jpeg' }, mensaje: 'Te envío una foto de mi procedimiento.' }),
    );
    expect(guardados.find((m) => m.rol === 'estudiante')).toMatchObject({ imagen: jpeg, imagenTipo: 'image/jpeg' });
  });

  it('rechaza un archivo que no es imagen', async () => {
    const { servicio } = crearServicio(null);
    await expect(servicio.conversar(7, { ejercicioId: 1 }, archivo(Buffer.from('no soy una imagen, soy texto'))))
      .rejects.toThrow('La foto debe ser una imagen JPG, PNG o WebP.');
  });

  it('sin IA avisa que no puede revisar la foto y orienta con el banco', async () => {
    const { servicio } = crearServicio(null);
    const r = await servicio.conversar(7, { ejercicioId: 1 }, archivo(jpeg));
    expect(r.origen).toBe(OrigenAyuda.PREDEFINIDA);
    expect(r.contenido).toMatch(/^Ahora no puedo revisar tu foto/);
  });

  it('exige texto o foto', async () => {
    const { servicio } = crearServicio(null);
    await expect(servicio.conversar(7, { ejercicioId: 1, mensaje: '   ' })).rejects.toThrow('Escribe un mensaje o adjunta una foto.');
  });
});
