import ExcelJS from 'exceljs';

/**
 * CU25: informe del aula en Excel (.xlsx) con formato de documento formal.
 * Función pura: recibe los datos ya consultados y devuelve el archivo. Sin acceso a la BD.
 */

export interface EstudianteReporte {
  id: number;
  nombre: string;
  nivelEducativo: string | null;
  ingreso: Date;
}

export interface IntentoReporte {
  fecha: Date;
  estudianteId: number;
  materia: string;
  tema: string;
  dificultad: string;
  ejercicioId: number;
  enunciado: string;
  generadoPorIa: boolean;
  respuesta: string;
  correcto: boolean;
  tipoError: string | null;
  nivelAyuda: number;
  duracionSeg: number | null;
}

export interface AyudaReporte {
  estudianteId: number;
  nivel: number;
}

export interface DatosReporte {
  aula: { nombre: string; codigo: string };
  docente: string;
  generado: Date;
  estudiantes: EstudianteReporte[];
  intentos: IntentoReporte[];
  ayudas: AyudaReporte[];
  /** Logotipo (PNG) para el encabezado de la hoja Resumen. Opcional. */
  logo?: Buffer;
}

// ---------- Estilo (colores de la identidad de TUTOR-IA) ----------

const C = {
  morado: 'FF331D70',
  moradoOscuro: 'FF240756',
  naranja: 'FFFB5208',
  crema: 'FFFEE4BF',
  lila: 'FFF6F3FB',
  borde: 'FFD9D2E6',
  gris: 'FF6F6A7D',
  blanco: 'FFFFFFFF',
  verde: 'FF006B68',
  verdeFondo: 'FFD9F5F0',
  amarilloFondo: 'FFFFF3CC',
  amarillo: 'FF7A5600',
  rosaFondo: 'FFFDE2E8',
  rosa: 'FFB01C40',
};
const FUENTE = 'Calibri';
const borde = { style: 'thin' as const, color: { argb: C.borde } };
const bordes = { top: borde, left: borde, bottom: borde, right: borde };
const relleno = (argb: string): ExcelJS.Fill => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } });

const DIFICULTAD: Record<string, string> = { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' };
const NIVEL_AYUDA = ['Sin ayuda', 'Pista', 'Pregunta orientadora', 'Explicación'];

type Estado = 'Sin actividad' | 'Necesita apoyo' | 'En progreso' | 'Avanza bien';
const COLOR_ESTADO: Record<Estado, [string, string]> = {
  'Sin actividad': [C.lila, C.gris],
  'Necesita apoyo': [C.rosaFondo, C.rosa],
  'En progreso': [C.amarilloFondo, C.amarillo],
  'Avanza bien': [C.verdeFondo, C.verde],
};

/** Regla del estado (también explicada en la hoja "Notas"). */
export function estadoDe(intentos: number, correctos: number): Estado {
  if (intentos === 0) return 'Sin actividad';
  const tasa = correctos / intentos;
  if (intentos >= 3 && tasa < 0.5) return 'Necesita apoyo';
  return tasa >= 0.8 ? 'Avanza bien' : 'En progreso';
}

/** Excel no guarda zona horaria: se escribe la hora local del servidor (Bolivia). */
const fechaLocal = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
const formatoFecha = (d: Date) =>
  d.toLocaleString('es-BO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const tasa = (parte: number, total: number) => (total ? parte / total : 0);
const recortar = (texto: string, max: number) => (texto.length > max ? `${texto.slice(0, max - 1)}…` : texto);

// ---------- Cálculos ----------

export function calcularPorEstudiante(datos: DatosReporte) {
  return datos.estudiantes
    .map((e) => {
      const propios = datos.intentos.filter((i) => i.estudianteId === e.id);
      const ayudas = datos.ayudas.filter((a) => a.estudianteId === e.id);
      const correctos = propios.filter((i) => i.correcto).length;
      const duraciones = propios.map((i) => i.duracionSeg).filter((d): d is number => d !== null);
      return {
        ...e,
        intentos: propios.length,
        correctos,
        resueltos: new Set(propios.filter((i) => i.correcto).map((i) => i.ejercicioId)).size,
        pistas: ayudas.filter((a) => a.nivel === 1).length,
        preguntas: ayudas.filter((a) => a.nivel === 2).length,
        explicaciones: ayudas.filter((a) => a.nivel === 3).length,
        tiempoPromedio: duraciones.length ? Math.round(duraciones.reduce((s, d) => s + d, 0) / duraciones.length) : null,
        ultimaActividad: propios.length ? propios[propios.length - 1].fecha : null,
        estado: estadoDe(propios.length, correctos),
      };
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
}

export function calcularPorTema(datos: DatosReporte) {
  const grupos = new Map<string, { materia: string; tema: string; intentos: number; fallos: number; estudiantes: Set<number> }>();
  for (const i of datos.intentos) {
    const clave = `${i.materia}|${i.tema}`;
    const g = grupos.get(clave) ?? { materia: i.materia, tema: i.tema, intentos: 0, fallos: 0, estudiantes: new Set() };
    g.intentos++;
    if (!i.correcto) g.fallos++;
    g.estudiantes.add(i.estudianteId);
    grupos.set(clave, g);
  }
  return [...grupos.values()].sort((a, b) => tasa(b.fallos, b.intentos) - tasa(a.fallos, a.intentos) || b.intentos - a.intentos);
}

export function calcularErrores(datos: DatosReporte) {
  const conteo = new Map<string, { tipo: string; materia: string; cantidad: number; estudiantes: Set<number> }>();
  for (const i of datos.intentos) {
    if (!i.tipoError) continue;
    const g = conteo.get(i.tipoError) ?? { tipo: i.tipoError, materia: i.materia, cantidad: 0, estudiantes: new Set() };
    g.cantidad++;
    g.estudiantes.add(i.estudianteId);
    conteo.set(i.tipoError, g);
  }
  return [...conteo.values()].sort((a, b) => b.cantidad - a.cantidad);
}

// ---------- Construcción del libro ----------

export async function construirReporteExcel(datos: DatosReporte): Promise<Buffer> {
  const libro = new ExcelJS.Workbook();
  libro.creator = 'TUTOR-IA';
  libro.company = 'TUTOR-IA · Tutoría adaptativa con IA';
  libro.title = `Reporte de desempeño · ${datos.aula.nombre}`;
  libro.created = datos.generado;
  libro.calcProperties.fullCalcOnLoad = true;

  const porEstudiante = calcularPorEstudiante(datos);
  const porTema = calcularPorTema(datos);
  const errores = calcularErrores(datos);

  const hojaPrincipal = hojaResumen(libro, datos, porEstudiante, porTema);
  if (datos.logo) {
    // Logotipo arriba a la derecha del título, sin deformarse.
    const imagen = libro.addImage({ buffer: datos.logo as unknown as ExcelJS.Buffer, extension: 'png' });
    // Posición en unidades nativas (EMU; 1 pt = 12 700): columna C mide ~313 pt y el logo 44 pt,
    // así queda alineado al borde derecho del título.
    const EMU_POR_PUNTO = 12_700;
    hojaPrincipal.addImage(imagen, {
      tl: { nativeCol: 2, nativeColOff: 263 * EMU_POR_PUNTO, nativeRow: 0, nativeRowOff: 4 * EMU_POR_PUNTO },
      ext: { width: 58, height: 58 },
      editAs: 'oneCell',
    } as unknown as ExcelJS.ImageRange);
  }
  hojaEstudiantes(libro, datos, porEstudiante);
  hojaTemas(libro, datos, porTema);
  hojaErrores(libro, datos, errores);
  hojaDetalle(libro, datos, porEstudiante);
  hojaNotas(libro, datos);

  return Buffer.from(await libro.xlsx.writeBuffer());
}

function nuevaHoja(libro: ExcelJS.Workbook, nombre: string, datos: DatosReporte, horizontal = false) {
  const hoja = libro.addWorksheet(nombre, {
    properties: { tabColor: { argb: C.morado }, defaultRowHeight: 18 },
    views: [{ showGridLines: false }],
    pageSetup: {
      paperSize: 9, // A4
      orientation: horizontal ? 'landscape' : 'portrait',
      fitToPage: true,
      fitToWidth: 1,
      fitToHeight: 0,
      margins: { left: 0.5, right: 0.5, top: 0.6, bottom: 0.6, header: 0.3, footer: 0.3 },
    },
    headerFooter: {
      oddHeader: `&L&8TUTOR-IA&R&8${datos.aula.nombre} (${datos.aula.codigo})`,
      oddFooter: `&L&8Generado el ${formatoFecha(datos.generado)}&R&8Página &P de &N`,
    },
  });
  return hoja;
}

/** Título y subtítulo en las dos primeras filas, a lo ancho de `columnas`. */
function encabezadoHoja(hoja: ExcelJS.Worksheet, titulo: string, subtitulo: string, columnas: number) {
  hoja.mergeCells(1, 1, 1, columnas);
  hoja.mergeCells(2, 1, 2, columnas);
  const t = hoja.getCell(1, 1);
  t.value = titulo;
  t.font = { name: FUENTE, size: 16, bold: true, color: { argb: C.moradoOscuro } };
  t.alignment = { vertical: 'middle' };
  hoja.getRow(1).height = 28;
  const s = hoja.getCell(2, 1);
  s.value = subtitulo;
  s.font = { name: FUENTE, size: 10, italic: true, color: { argb: C.gris } };
  // Línea naranja de acento bajo el título.
  for (let c = 1; c <= columnas; c++) {
    hoja.getCell(2, c).border = { bottom: { style: 'medium', color: { argb: C.naranja } } };
  }
}

function filaEncabezados(hoja: ExcelJS.Worksheet, fila: number, titulos: string[]) {
  const r = hoja.getRow(fila);
  titulos.forEach((titulo, i) => {
    const c = r.getCell(i + 1);
    c.value = titulo;
    c.font = { name: FUENTE, size: 10, bold: true, color: { argb: C.blanco } };
    c.fill = relleno(C.morado);
    c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    c.border = bordes;
  });
  r.height = 32;
}

function estiloCelda(c: ExcelJS.Cell, cebra: boolean, alinear: 'left' | 'center' | 'right' = 'left') {
  c.font = { name: FUENTE, size: 10, color: { argb: C.moradoOscuro } };
  c.border = bordes;
  c.alignment = { vertical: 'middle', horizontal: alinear, wrapText: alinear === 'left' };
  if (cebra) c.fill = relleno(C.lila);
}

function pintarEstado(c: ExcelJS.Cell, estado: Estado) {
  const [fondo, texto] = COLOR_ESTADO[estado];
  c.fill = relleno(fondo);
  c.font = { name: FUENTE, size: 10, bold: true, color: { argb: texto } };
  c.alignment = { horizontal: 'center', vertical: 'middle' };
}

function filaVacia(hoja: ExcelJS.Worksheet, fila: number, columnas: number, texto: string) {
  hoja.mergeCells(fila, 1, fila, columnas);
  const c = hoja.getCell(fila, 1);
  c.value = texto;
  c.font = { name: FUENTE, size: 10, italic: true, color: { argb: C.gris } };
  c.alignment = { horizontal: 'center' };
}

// ---------- Hoja 1: Resumen ----------

function hojaResumen(
  libro: ExcelJS.Workbook,
  datos: DatosReporte,
  porEstudiante: ReturnType<typeof calcularPorEstudiante>,
  porTema: ReturnType<typeof calcularPorTema>,
): ExcelJS.Worksheet {
  const hoja = nuevaHoja(libro, 'Resumen', datos);
  hoja.columns = [{ width: 34 }, { width: 18 }, { width: 58 }];
  encabezadoHoja(hoja, 'Reporte de desempeño del aula', 'TUTOR-IA · Tutoría adaptativa con inteligencia artificial', 3);
  hoja.getRow(1).height = 36;
  hoja.getRow(2).height = 22;

  const fechas = datos.intentos.map((i) => i.fecha.getTime());
  const periodo = fechas.length
    ? `${formatoFecha(new Date(Math.min(...fechas)))} — ${formatoFecha(new Date(Math.max(...fechas)))}`
    : 'Sin actividad registrada';
  const info: [string, string][] = [
    ['Aula', datos.aula.nombre],
    ['Código del aula', datos.aula.codigo],
    ['Docente', datos.docente],
    ['Fecha de generación', formatoFecha(datos.generado)],
    ['Período analizado', periodo],
  ];
  let fila = 4;
  for (const [etiqueta, valor] of info) {
    const a = hoja.getCell(fila, 1);
    a.value = etiqueta;
    a.font = { name: FUENTE, size: 10, bold: true, color: { argb: C.gris } };
    hoja.mergeCells(fila, 2, fila, 3);
    const b = hoja.getCell(fila, 2);
    b.value = valor;
    b.font = { name: FUENTE, size: 11, bold: etiqueta === 'Aula', color: { argb: C.moradoOscuro } };
    fila++;
  }

  // Indicadores generales
  fila += 1;
  filaEncabezados(hoja, fila, ['Indicador', 'Valor', 'Descripción']);
  const intentos = datos.intentos.length;
  const correctos = datos.intentos.filter((i) => i.correcto).length;
  const duraciones = datos.intentos.map((i) => i.duracionSeg).filter((d): d is number => d !== null);
  const conIa = datos.intentos.filter((i) => i.generadoPorIa).length;
  const indicadores: [string, number, string, string][] = [
    ['Estudiantes registrados', datos.estudiantes.length, '0', 'Estudiantes que ingresaron al aula con su código.'],
    ['Estudiantes con actividad', porEstudiante.filter((e) => e.intentos > 0).length, '0', 'Enviaron al menos una respuesta.'],
    ['Intentos totales', intentos, '0', 'Respuestas enviadas por todos los estudiantes.'],
    ['Respuestas correctas', correctos, '0', 'Intentos verificados como correctos.'],
    ['Tasa de acierto', tasa(correctos, intentos), '0.0%', 'Respuestas correctas sobre el total de intentos.'],
    ['Ejercicios resueltos', porEstudiante.reduce((s, e) => s + e.resueltos, 0), '0', 'Suma de ejercicios distintos resueltos por cada estudiante.'],
    ['Ayudas solicitadas', datos.ayudas.length, '0', 'Pistas, preguntas orientadoras y explicaciones pedidas.'],
    ['Tiempo promedio por intento (s)', duraciones.length ? Math.round(duraciones.reduce((s, d) => s + d, 0) / duraciones.length) : 0, '0', 'Desde que el estudiante abre el ejercicio hasta que responde.'],
    ['Intentos en ejercicios creados por IA', tasa(conIa, intentos), '0.0%', 'Proporción de práctica con ejercicios personalizados.'],
  ];
  indicadores.forEach(([nombre, valor, formato, descripcion], i) => {
    fila++;
    const cebra = i % 2 === 1;
    const a = hoja.getCell(fila, 1);
    a.value = nombre;
    estiloCelda(a, cebra);
    a.font = { name: FUENTE, size: 10, bold: true, color: { argb: C.moradoOscuro } };
    const b = hoja.getCell(fila, 2);
    b.value = valor;
    b.numFmt = formato;
    estiloCelda(b, cebra, 'center');
    b.font = { name: FUENTE, size: 12, bold: true, color: { argb: C.morado } };
    const c = hoja.getCell(fila, 3);
    c.value = descripcion;
    estiloCelda(c, cebra);
    c.font = { name: FUENTE, size: 9, color: { argb: C.gris } };
  });

  // Estudiantes que necesitan apoyo
  fila += 2;
  const sub = hoja.getCell(fila, 1);
  sub.value = 'Estudiantes que necesitan apoyo';
  sub.font = { name: FUENTE, size: 12, bold: true, color: { argb: C.moradoOscuro } };
  fila++;
  filaEncabezados(hoja, fila, ['Estudiante', 'Tasa de acierto', 'Observación']);
  const apoyo = porEstudiante.filter((e) => e.estado === 'Necesita apoyo');
  if (!apoyo.length) {
    fila++;
    filaVacia(hoja, fila, 3, 'Ningún estudiante cumple el criterio en este período.');
  }
  apoyo.forEach((e, i) => {
    fila++;
    const cebra = i % 2 === 1;
    const temaMasDificil = porTema
      .filter((t) => datos.intentos.some((x) => x.estudianteId === e.id && x.tema === t.tema && !x.correcto))
      .map((t) => t.tema)[0];
    const valores: [ExcelJS.CellValue, string?][] = [
      [e.nombre],
      [tasa(e.correctos, e.intentos), '0.0%'],
      [`${e.correctos} de ${e.intentos} intentos correctos${temaMasDificil ? `. Reforzar: ${temaMasDificil}` : ''}.`],
    ];
    valores.forEach(([v, fmt], col) => {
      const c = hoja.getCell(fila, col + 1);
      c.value = v;
      if (fmt) c.numFmt = fmt;
      estiloCelda(c, cebra, col === 1 ? 'center' : 'left');
    });
  });

  // Temas a reforzar
  fila += 2;
  const sub2 = hoja.getCell(fila, 1);
  sub2.value = 'Temas a reforzar (mayor tasa de fallos)';
  sub2.font = { name: FUENTE, size: 12, bold: true, color: { argb: C.moradoOscuro } };
  fila++;
  filaEncabezados(hoja, fila, ['Tema', 'Tasa de fallos', 'Materia']);
  const criticos = porTema.filter((t) => t.fallos > 0).slice(0, 5);
  if (!criticos.length) {
    fila++;
    filaVacia(hoja, fila, 3, 'Sin fallos registrados.');
  }
  criticos.forEach((t, i) => {
    fila++;
    const cebra = i % 2 === 1;
    [[t.tema], [tasa(t.fallos, t.intentos), '0.0%'], [t.materia]].forEach(([v, fmt], col) => {
      const c = hoja.getCell(fila, col + 1);
      c.value = v as ExcelJS.CellValue;
      if (fmt) c.numFmt = fmt as string;
      estiloCelda(c, cebra, col === 1 ? 'center' : 'left');
    });
  });
  return hoja;
}

// ---------- Hoja 2: Estudiantes ----------

function hojaEstudiantes(libro: ExcelJS.Workbook, datos: DatosReporte, filas: ReturnType<typeof calcularPorEstudiante>) {
  const hoja = nuevaHoja(libro, 'Estudiantes', datos, true);
  const titulos = [
    'N°', 'Estudiante', 'Nivel', 'Intentos', 'Correctos', 'Tasa de acierto', 'Ejercicios resueltos',
    'Pistas', 'Preguntas orientadoras', 'Explicaciones', 'Tiempo promedio (s)', 'Última actividad', 'Estado',
  ];
  hoja.columns = [6, 30, 13, 10, 11, 12, 12, 9, 13, 13, 12, 18, 16].map((width) => ({ width }));
  encabezadoHoja(hoja, 'Desempeño por estudiante', `${datos.aula.nombre} · ${filas.length} estudiantes`, titulos.length);
  const inicio = 4;
  filaEncabezados(hoja, inicio, titulos);
  hoja.views = [{ state: 'frozen', ySplit: inicio, xSplit: 2, showGridLines: false }];

  filas.forEach((e, i) => {
    const n = inicio + 1 + i;
    const cebra = i % 2 === 1;
    const valores: ExcelJS.CellValue[] = [
      i + 1,
      e.nombre,
      e.nivelEducativo ? e.nivelEducativo[0].toUpperCase() + e.nivelEducativo.slice(1) : '—',
      e.intentos,
      e.correctos,
      { formula: `IF(D${n}=0,0,E${n}/D${n})`, result: tasa(e.correctos, e.intentos) },
      e.resueltos,
      e.pistas,
      e.preguntas,
      e.explicaciones,
      e.tiempoPromedio ?? '—',
      e.ultimaActividad ? fechaLocal(e.ultimaActividad) : '—',
      e.estado,
    ];
    valores.forEach((v, col) => {
      const c = hoja.getCell(n, col + 1);
      c.value = v;
      estiloCelda(c, cebra, col === 1 ? 'left' : 'center');
    });
    hoja.getCell(n, 6).numFmt = '0.0%';
    hoja.getCell(n, 12).numFmt = 'dd/mm/yyyy hh:mm';
    pintarEstado(hoja.getCell(n, 13), e.estado);
  });

  const fin = inicio + filas.length;
  if (!filas.length) {
    filaVacia(hoja, inicio + 1, titulos.length, 'Todavía no hay estudiantes en esta aula.');
    return;
  }
  // Fila de totales con fórmulas (se recalculan si el docente edita los datos).
  const t = fin + 1;
  const suma = (col: string, valor: number) => ({ formula: `SUM(${col}${inicio + 1}:${col}${fin})`, result: valor });
  const tot = (k: 'intentos' | 'correctos' | 'resueltos' | 'pistas' | 'preguntas' | 'explicaciones') =>
    filas.reduce((s, e) => s + e[k], 0);
  hoja.mergeCells(t, 1, t, 3);
  const totales: [number, ExcelJS.CellValue][] = [
    [1, 'TOTAL DEL AULA'],
    [4, suma('D', tot('intentos'))],
    [5, suma('E', tot('correctos'))],
    [6, { formula: `IF(D${t}=0,0,E${t}/D${t})`, result: tasa(tot('correctos'), tot('intentos')) }],
    [7, suma('G', tot('resueltos'))],
    [8, suma('H', tot('pistas'))],
    [9, suma('I', tot('preguntas'))],
    [10, suma('J', tot('explicaciones'))],
  ];
  for (let col = 1; col <= titulos.length; col++) {
    const c = hoja.getCell(t, col);
    c.fill = relleno(C.crema);
    c.border = { ...bordes, top: { style: 'medium', color: { argb: C.morado } } };
    c.font = { name: FUENTE, size: 10, bold: true, color: { argb: C.moradoOscuro } };
    c.alignment = { horizontal: col <= 3 ? 'left' : 'center', vertical: 'middle' };
  }
  for (const [col, v] of totales) hoja.getCell(t, col).value = v;
  hoja.getCell(t, 6).numFmt = '0.0%';
  hoja.getRow(t).height = 22;

  hoja.autoFilter = { from: { row: inicio, column: 1 }, to: { row: fin, column: titulos.length } };
  // Barra de datos en la tasa de acierto.
  hoja.addConditionalFormatting({
    ref: `F${inicio + 1}:F${fin}`,
    rules: [
      {
        type: 'dataBar',
        priority: 1,
        minLength: 0,
        maxLength: 100,
        gradient: false,
        cfvo: [{ type: 'num', value: 0 }, { type: 'num', value: 1 }],
        color: { argb: 'FF00BFA5' },
      } as unknown as ExcelJS.ConditionalFormattingRule,
    ],
  });
}

// ---------- Hoja 3: Por tema ----------

function hojaTemas(libro: ExcelJS.Workbook, datos: DatosReporte, filas: ReturnType<typeof calcularPorTema>) {
  const hoja = nuevaHoja(libro, 'Por tema', datos);
  const titulos = ['Materia', 'Tema', 'Intentos', 'Fallos', 'Tasa de fallos', 'Estudiantes que lo practicaron'];
  hoja.columns = [24, 40, 11, 10, 13, 16].map((width) => ({ width }));
  encabezadoHoja(hoja, 'Desempeño por tema', 'Ordenado de mayor a menor tasa de fallos', titulos.length);
  filaEncabezados(hoja, 4, titulos);
  hoja.views = [{ state: 'frozen', ySplit: 4, showGridLines: false }];
  if (!filas.length) return filaVacia(hoja, 5, titulos.length, 'Sin intentos registrados.');
  filas.forEach((t, i) => {
    const n = 5 + i;
    const cebra = i % 2 === 1;
    const valores: ExcelJS.CellValue[] = [
      t.materia, t.tema, t.intentos, t.fallos,
      { formula: `IF(C${n}=0,0,D${n}/C${n})`, result: tasa(t.fallos, t.intentos) },
      t.estudiantes.size,
    ];
    valores.forEach((v, col) => {
      const c = hoja.getCell(n, col + 1);
      c.value = v;
      estiloCelda(c, cebra, col < 2 ? 'left' : 'center');
    });
    hoja.getCell(n, 5).numFmt = '0.0%';
  });
  hoja.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + filas.length, column: titulos.length } };
}

// ---------- Hoja 4: Errores frecuentes ----------

function hojaErrores(libro: ExcelJS.Workbook, datos: DatosReporte, filas: ReturnType<typeof calcularErrores>) {
  const hoja = nuevaHoja(libro, 'Errores frecuentes', datos);
  const titulos = ['Tipo de error', 'Materia', 'Veces detectado', '% de los errores clasificados', 'Estudiantes afectados'];
  hoja.columns = [36, 24, 14, 16, 14].map((width) => ({ width }));
  encabezadoHoja(hoja, 'Errores frecuentes', 'Clasificados por la IA en las respuestas incorrectas', titulos.length);
  filaEncabezados(hoja, 4, titulos);
  if (!filas.length) return filaVacia(hoja, 5, titulos.length, 'Sin errores clasificados todavía.');
  const fin = 4 + filas.length;
  filas.forEach((e, i) => {
    const n = 5 + i;
    const cebra = i % 2 === 1;
    const total = filas.reduce((s, x) => s + x.cantidad, 0);
    const valores: ExcelJS.CellValue[] = [
      e.tipo, e.materia, e.cantidad,
      { formula: `C${n}/SUM($C$5:$C$${fin})`, result: tasa(e.cantidad, total) },
      e.estudiantes.size,
    ];
    valores.forEach((v, col) => {
      const c = hoja.getCell(n, col + 1);
      c.value = v;
      estiloCelda(c, cebra, col < 2 ? 'left' : 'center');
    });
    hoja.getCell(n, 4).numFmt = '0.0%';
  });
}

// ---------- Hoja 5: Detalle de intentos ----------

function hojaDetalle(libro: ExcelJS.Workbook, datos: DatosReporte, estudiantes: ReturnType<typeof calcularPorEstudiante>) {
  const hoja = nuevaHoja(libro, 'Detalle de intentos', datos, true);
  const titulos = [
    'Fecha y hora', 'Estudiante', 'Materia', 'Tema', 'Dificultad', 'Origen', 'Ejercicio',
    'Respuesta', 'Resultado', 'Tipo de error', 'Ayuda usada', 'Duración (s)',
  ];
  hoja.columns = [17, 24, 18, 24, 11, 12, 50, 24, 12, 26, 18, 11].map((width) => ({ width }));
  encabezadoHoja(hoja, 'Detalle de intentos', `${datos.intentos.length} respuestas en orden cronológico`, titulos.length);
  filaEncabezados(hoja, 4, titulos);
  hoja.views = [{ state: 'frozen', ySplit: 4, showGridLines: false }];
  if (!datos.intentos.length) return filaVacia(hoja, 5, titulos.length, 'Sin intentos registrados.');
  const nombre = new Map(estudiantes.map((e) => [e.id, e.nombre]));
  datos.intentos.forEach((x, i) => {
    const n = 5 + i;
    const cebra = i % 2 === 1;
    const valores: ExcelJS.CellValue[] = [
      fechaLocal(x.fecha),
      nombre.get(x.estudianteId) ?? '—',
      x.materia,
      x.tema,
      DIFICULTAD[x.dificultad] ?? x.dificultad,
      x.generadoPorIa ? 'Creado por IA' : 'Banco',
      recortar(x.enunciado.replace(/\s+/g, ' '), 300),
      recortar(x.respuesta, 300),
      x.correcto ? 'Correcto' : 'Incorrecto',
      x.tipoError ?? '—',
      NIVEL_AYUDA[x.nivelAyuda] ?? '—',
      x.duracionSeg ?? '—',
    ];
    valores.forEach((v, col) => {
      const c = hoja.getCell(n, col + 1);
      c.value = v;
      estiloCelda(c, cebra, [0, 4, 5, 8, 11].includes(col) ? 'center' : 'left');
    });
    hoja.getCell(n, 1).numFmt = 'dd/mm/yyyy hh:mm';
    const resultado = hoja.getCell(n, 9);
    resultado.font = { name: FUENTE, size: 10, bold: true, color: { argb: x.correcto ? C.verde : C.rosa } };
  });
  hoja.autoFilter = { from: { row: 4, column: 1 }, to: { row: 4 + datos.intentos.length, column: titulos.length } };
}

// ---------- Hoja 6: Notas metodológicas ----------

function hojaNotas(libro: ExcelJS.Workbook, datos: DatosReporte) {
  const hoja = nuevaHoja(libro, 'Notas', datos);
  hoja.columns = [{ width: 28 }, { width: 80 }];
  encabezadoHoja(hoja, 'Notas metodológicas', 'Cómo leer este reporte', 2);
  filaEncabezados(hoja, 4, ['Concepto', 'Definición']);
  const notas: [string, string][] = [
    ['Intento', 'Cada respuesta que el estudiante envía con el botón "Comprobar".'],
    ['Respuesta correcta', 'Verificada de forma automática y sin IA: valor numérico con tolerancia, texto normalizado o, en Java, ejecución del código con casos de prueba.'],
    ['Tasa de acierto', 'Respuestas correctas ÷ intentos.'],
    ['Ejercicio resuelto', 'Ejercicio distinto con al menos una respuesta correcta del estudiante.'],
    ['Ayudas', 'Escalera progresiva: 1) pista, 2) pregunta orientadora, 3) explicación del procedimiento (solo después de haber intentado responder).'],
    ['Ayuda usada', 'Nivel de ayuda más alto que el estudiante había pedido antes de ese intento.'],
    ['Tipo de error', 'Clasificación hecha por la IA (Gemini) sobre las respuestas incorrectas, según los errores típicos de cada ejercicio. Puede quedar vacía si no se pudo determinar.'],
    ['Origen del ejercicio', '"Banco": ejercicio común del sistema. "Creado por IA": ejercicio único generado para el estudiante y comprobado antes de mostrarse.'],
    ['Estado: Avanza bien', 'Tasa de acierto de 80 % o más.'],
    ['Estado: En progreso', 'Tasa de acierto entre 50 % y 79 %, o menos de 3 intentos.'],
    ['Estado: Necesita apoyo', 'Tasa de acierto menor a 50 % con al menos 3 intentos.'],
    ['Estado: Sin actividad', 'El estudiante ingresó al aula pero todavía no respondió ejercicios.'],
    ['Privacidad', 'Los estudiantes se identifican solo con el alias que eligieron; el sistema no guarda nombres completos ni datos personales.'],
  ];
  notas.forEach(([concepto, definicion], i) => {
    const n = 5 + i;
    const a = hoja.getCell(n, 1);
    a.value = concepto;
    estiloCelda(a, i % 2 === 1);
    a.font = { name: FUENTE, size: 10, bold: true, color: { argb: C.moradoOscuro } };
    const b = hoja.getCell(n, 2);
    b.value = definicion;
    estiloCelda(b, i % 2 === 1);
  });
}
