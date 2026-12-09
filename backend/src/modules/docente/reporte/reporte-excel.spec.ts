import ExcelJS from 'exceljs';
import { construirReporteExcel, estadoDe, type DatosReporte } from './reporte-excel.js';

const hace = (min: number) => new Date(Date.UTC(2026, 11, 9, 14, 0) - min * 60_000);

const intento = (estudianteId: number, correcto: boolean, extra: Partial<DatosReporte['intentos'][number]> = {}) => ({
  fecha: hace(30),
  estudianteId,
  materia: 'Matemática',
  tema: 'Ecuaciones lineales',
  dificultad: 'facil',
  ejercicioId: 1,
  enunciado: 'Resuelve: 2x + 5 = 13',
  generadoPorIa: false,
  respuesta: correcto ? '4' : '9',
  correcto,
  tipoError: correcto ? null : 'Error de signo',
  nivelAyuda: 0,
  duracionSeg: 40,
  ...extra,
});

export const DATOS: DatosReporte = {
  aula: { nombre: '3ro A', codigo: 'ABC123' },
  docente: 'Profe Feria',
  generado: hace(0),
  estudiantes: [
    { id: 1, nombre: 'Ana', nivelEducativo: 'secundaria', ingreso: hace(90) },
    { id: 2, nombre: 'Beto', nivelEducativo: 'secundaria', ingreso: hace(80) },
    { id: 3, nombre: 'Caro', nivelEducativo: 'universidad', ingreso: hace(70) },
  ],
  intentos: [
    intento(1, true),
    intento(1, true, { ejercicioId: 2, tema: 'Porcentajes', generadoPorIa: true }),
    intento(2, false),
    intento(2, false, { tema: 'Porcentajes', tipoError: 'Porcentaje mal aplicado' }),
    intento(2, false),
    intento(2, true, { nivelAyuda: 3 }),
  ],
  ayudas: [
    { estudianteId: 2, nivel: 1 },
    { estudianteId: 2, nivel: 2 },
    { estudianteId: 2, nivel: 3 },
  ],
};

describe('reporte Excel del aula (CU25)', () => {
  it('calcula el estado de cada estudiante', () => {
    expect(estadoDe(0, 0)).toBe('Sin actividad');
    expect(estadoDe(4, 1)).toBe('Necesita apoyo');
    expect(estadoDe(2, 0)).toBe('En progreso'); // pocos intentos: no se etiqueta como "necesita apoyo"
    expect(estadoDe(10, 8)).toBe('Avanza bien');
  });

  it('genera un .xlsx con las 6 hojas, datos, fórmulas y estados', async () => {
    const logo = (await import('node:fs')).readFileSync('logo/mascota.png');
    const buffer = await construirReporteExcel({ ...DATOS, logo });
    if (process.env.REPORTE_SALIDA) (await import('node:fs')).writeFileSync(process.env.REPORTE_SALIDA, buffer);

    const libro = new ExcelJS.Workbook();
    await libro.xlsx.load(buffer as unknown as ArrayBuffer);
    expect(libro.worksheets.map((h) => h.name)).toEqual([
      'Resumen', 'Estudiantes', 'Por tema', 'Errores frecuentes', 'Detalle de intentos', 'Notas',
    ]);

    const resumen = libro.getWorksheet('Resumen')!;
    expect(resumen.getImages()).toHaveLength(1); // logotipo en el encabezado
    expect(resumen.getCell('A1').value).toBe('Reporte de desempeño del aula');
    expect(resumen.getCell('B4').value).toBe('3ro A');

    const est = libro.getWorksheet('Estudiantes')!;
    // Ordenados por nombre: Ana, Beto, Caro.
    expect([est.getCell('B5').value, est.getCell('B6').value, est.getCell('B7').value]).toEqual(['Ana', 'Beto', 'Caro']);
    expect(est.getCell('D6').value).toBe(4);
    expect(est.getCell('F6').value).toMatchObject({ formula: 'IF(D6=0,0,E6/D6)', result: 0.25 });
    expect(est.getCell('M5').value).toBe('Avanza bien'); // Ana: 2 de 2
    expect(est.getCell('M6').value).toBe('Necesita apoyo');
    expect(est.getCell('M7').value).toBe('Sin actividad');
    expect(est.getCell('D8').value).toMatchObject({ formula: 'SUM(D5:D7)', result: 6 });
    expect(est.getCell('J6').value).toBe(1); // Beto pidió 1 explicación

    const temas = libro.getWorksheet('Por tema')!;
    expect(temas.getCell('B5').value).toBe('Ecuaciones lineales'); // empate al 50 %: primero el de más intentos

    const errores = libro.getWorksheet('Errores frecuentes')!;
    expect(errores.getCell('A5').value).toBe('Error de signo');
    expect(errores.getCell('C5').value).toBe(2);

    const detalle = libro.getWorksheet('Detalle de intentos')!;
    expect(detalle.getCell('F6').value).toBe('Creado por IA');
    expect(detalle.getCell('I7').value).toBe('Incorrecto');
  });
});
