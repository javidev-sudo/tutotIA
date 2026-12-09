import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { AyudaSolicitada } from '../tutor/entities/ayuda-solicitada.entity.js';
import { construirReporteExcel } from './reporte/reporte-excel.js';

export interface FilaResumenEstudiante {
  estudianteId: number;
  nombre: string;
  intentos: number;
  correctos: number;
  ejerciciosResueltos: number;
  ayudas: number;
}

/**
 * M6: solo lectura sobre datos de Práctica (Intento) y Tutor (AyudaSolicitada).
 * Toda consulta valida que el aula pertenezca al docente.
 */
@Injectable()
export class DocenteService {
  constructor(
    @InjectRepository(Intento) private readonly intentos: Repository<Intento>,
    @InjectRepository(AyudaSolicitada) private readonly ayudas: Repository<AyudaSolicitada>,
    private readonly auth: AuthService,
  ) {}

  /** CU23: desempeño por estudiante del aula. */
  async resumenAula(docenteId: number, aulaId: number): Promise<FilaResumenEstudiante[]> {
    await this.auth.obtenerAulaDelDocente(docenteId, aulaId);

    const [intentos, ayudas] = await Promise.all([
      this.intentos
        .createQueryBuilder('i')
        .innerJoin('i.estudiante', 'u')
        .where('u.aulaId = :aulaId', { aulaId })
        .select('u.id', 'estudianteId')
        .addSelect('u.nombre', 'nombre')
        .addSelect('COUNT(*)::int', 'intentos')
        .addSelect('COUNT(*) FILTER (WHERE i.correcto)::int', 'correctos')
        .addSelect('COUNT(DISTINCT i.ejercicioId) FILTER (WHERE i.correcto)::int', 'ejerciciosResueltos')
        .groupBy('u.id')
        .addGroupBy('u.nombre')
        .getRawMany<Omit<FilaResumenEstudiante, 'ayudas'>>(),
      this.ayudas
        .createQueryBuilder('a')
        .innerJoin('a.estudiante', 'u')
        .where('u.aulaId = :aulaId', { aulaId })
        .select('u.id', 'estudianteId')
        .addSelect('COUNT(*)::int', 'ayudas')
        .groupBy('u.id')
        .getRawMany<{ estudianteId: number; ayudas: number }>(),
    ]);

    const ayudasPorEstudiante = new Map(ayudas.map((a) => [a.estudianteId, a.ayudas]));
    return intentos
      .map((fila) => ({ ...fila, ayudas: ayudasPorEstudiante.get(fila.estudianteId) ?? 0 }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }

  /** CU25: reporte formal del aula en Excel (.xlsx). */
  async reporteExcel(docenteId: number, aulaId: number): Promise<{ archivo: Buffer; nombre: string }> {
    const aula = await this.auth.obtenerAulaDelDocente(docenteId, aulaId);
    const filtroAula = { estudiante: { aula: { id: aulaId } } };
    const [docente, estudiantes, intentos, ayudas] = await Promise.all([
      this.auth.perfil(docenteId),
      this.auth.estudiantesDeAula(aulaId),
      this.intentos.find({
        where: filtroAula,
        relations: { estudiante: true, ejercicio: { tema: { materia: true } }, tipoError: true },
        order: { creadoEn: 'ASC', id: 'ASC' },
      }),
      this.ayudas.find({ where: filtroAula, relations: { estudiante: true } }),
    ]);

    const generado = new Date();
    const logo = cargarLogo();
    const archivo = await construirReporteExcel({
      aula: { nombre: aula.nombre, codigo: aula.codigo },
      docente: docente.nombre,
      generado,
      estudiantes: estudiantes.map((e) => ({
        id: e.id,
        nombre: e.nombre,
        nivelEducativo: e.nivelEducativo,
        ingreso: e.creadoEn,
      })),
      intentos: intentos.map((i) => ({
        fecha: i.creadoEn,
        estudianteId: i.estudiante.id,
        materia: i.ejercicio.tema.materia.nombre,
        tema: i.ejercicio.tema.nombre,
        dificultad: i.ejercicio.dificultad,
        ejercicioId: i.ejercicio.id,
        enunciado: i.ejercicio.enunciado,
        generadoPorIa: i.ejercicio.generadoPorIa,
        respuesta: i.respuesta,
        correcto: i.correcto,
        tipoError: i.tipoError?.nombre ?? null,
        nivelAyuda: i.nivelAyudaUsado,
        duracionSeg: i.duracionSeg,
      })),
      ayudas: ayudas.map((a) => ({ estudianteId: a.estudiante.id, nivel: a.nivel })),
      ...(logo ? { logo } : {}),
    });

    const fecha = generado.toLocaleDateString('sv-SE'); // AAAA-MM-DD
    const slug = aula.nombre
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    return { archivo, nombre: `reporte-${slug || 'aula'}-${fecha}.xlsx` };
  }

  /** CU24: temas con más fallos y ayudas por nivel en el aula. */
  async dificultadesAula(docenteId: number, aulaId: number) {
    await this.auth.obtenerAulaDelDocente(docenteId, aulaId);

    const [porTema, porNivelAyuda, porTipoError] = await Promise.all([
      this.intentos
        .createQueryBuilder('i')
        .innerJoin('i.estudiante', 'u')
        .innerJoin('i.ejercicio', 'e')
        .innerJoin('e.tema', 't')
        .where('u.aulaId = :aulaId', { aulaId })
        .select('t.nombre', 'tema')
        .addSelect('COUNT(*) FILTER (WHERE NOT i.correcto)::int', 'fallos')
        .addSelect('COUNT(*)::int', 'intentos')
        .groupBy('t.nombre')
        .orderBy('fallos', 'DESC')
        .getRawMany(),
      this.ayudas
        .createQueryBuilder('a')
        .innerJoin('a.estudiante', 'u')
        .where('u.aulaId = :aulaId', { aulaId })
        .select('a.nivel', 'nivel')
        .addSelect('COUNT(*)::int', 'cantidad')
        .groupBy('a.nivel')
        .orderBy('a.nivel')
        .getRawMany(),
      this.intentos
        .createQueryBuilder('i')
        .innerJoin('i.estudiante', 'u')
        .innerJoin('i.tipoError', 'te')
        .where('u.aulaId = :aulaId', { aulaId })
        .select('te.nombre', 'tipoError')
        .addSelect('COUNT(*)::int', 'cantidad')
        .groupBy('te.nombre')
        .orderBy('cantidad', 'DESC')
        .getRawMany(),
    ]);

    return { porTema, porNivelAyuda, porTipoError };
  }

  /** CU25: exporta el resumen del aula como CSV (para el piloto). */
  async exportarCsv(docenteId: number, aulaId: number): Promise<string> {
    const filas = await this.resumenAula(docenteId, aulaId);
    const encabezado = 'estudiante,intentos,correctos,ejercicios_resueltos,ayudas';
    const cuerpo = filas.map((f) =>
      [csv(f.nombre), f.intentos, f.correctos, f.ejerciciosResueltos, f.ayudas].join(','),
    );
    return [encabezado, ...cuerpo].join('\n');
  }
}

function csv(valor: string): string {
  // Evita inyección de fórmulas en Excel y escapa comillas.
  const seguro = /^[=+\-@]/.test(valor) ? `'${valor}` : valor;
  return `"${seguro.replace(/"/g, '""')}"`;
}

/** Logotipo para el reporte (backend/logo/mascota.png). Se lee una vez; si falta, el reporte sale sin logo. */
let logoEnCache: Buffer | null | undefined;
function cargarLogo(): Buffer | null {
  if (logoEnCache === undefined) {
    const ruta = resolve(process.cwd(), 'logo', 'mascota.png');
    logoEnCache = existsSync(ruta) ? readFileSync(ruta) : null;
  }
  return logoEnCache;
}
