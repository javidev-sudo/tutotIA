import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { AyudaSolicitada } from '../tutor/entities/ayuda-solicitada.entity.js';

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
