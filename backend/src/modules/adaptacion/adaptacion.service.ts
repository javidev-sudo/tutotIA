import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Dificultad } from '../../common/enums/index.js';
import { ContenidoService } from '../contenido/contenido.service.js';
import { Intento } from '../practica/entities/intento.entity.js';
import { PerfilTema } from './entities/perfil-tema.entity.js';
import {
  aplicarResultado,
  detectarErrorRepetido,
  type ResultadoIntento,
} from './reglas-adaptacion.js';

/** Intentos incorrectos recientes que se revisan para detectar un error repetido (CU20). */
const INTENTOS_PARA_REFUERZO = 3;

@Injectable()
export class AdaptacionService {
  constructor(
    @InjectRepository(PerfilTema)
    private readonly perfiles: Repository<PerfilTema>,
    /** Solo lectura: ejercicios ya resueltos (dueño: módulo Práctica). */
    @InjectRepository(Intento)
    private readonly intentos: Repository<Intento>,
    private readonly contenido: ContenidoService,
  ) {}

  /** CU18–CU19: actualiza el perfil del tema tras un intento (lo llama Práctica). */
  async registrarResultado(estudianteId: number, temaId: number, resultado: ResultadoIntento) {
    const perfil =
      (await this.perfiles.findOneBy({ estudiante: { id: estudianteId }, tema: { id: temaId } })) ??
      this.perfiles.create({ estudiante: { id: estudianteId }, tema: { id: temaId } });

    const nuevo = aplicarResultado(
      {
        dificultadActual: perfil.dificultadActual ?? Dificultad.FACIL,
        aciertosSeguidosSinAyuda: perfil.aciertosSeguidosSinAyuda ?? 0,
        fallosSeguidos: perfil.fallosSeguidos ?? 0,
      },
      resultado,
    );

    Object.assign(perfil, nuevo, {
      aciertos: (perfil.aciertos ?? 0) + (resultado.correcto ? 1 : 0),
      fallos: (perfil.fallos ?? 0) + (resultado.correcto ? 0 : 1),
      ayudasUsadas: (perfil.ayudasUsadas ?? 0) + (resultado.nivelAyuda > 0 ? 1 : 0),
    });
    return this.perfiles.save(perfil);
  }

  /**
   * CU21: siguiente ejercicio de la materia según la dificultad del perfil.
   * Prioriza ejercicios aún no resueltos; si no quedan, baja/sube a dificultades vecinas.
   * CU20: si un tipo de error se repite en los últimos intentos incorrectos, propone
   * primero un ejercicio de refuerzo que trabaje ese error.
   */
  async siguienteEjercicio(estudianteId: number, materiaSlug: string) {
    const perfil = await this.perfiles.findOne({
      where: { estudiante: { id: estudianteId }, tema: { materia: { slug: materiaSlug } } },
      order: { actualizadoEn: 'DESC' },
    });
    const dificultad = perfil?.dificultadActual ?? Dificultad.FACIL;

    const resueltos = new Set(
      (
        await this.intentos.find({
          where: { estudiante: { id: estudianteId }, correcto: true },
          relations: { ejercicio: true },
        })
      ).map((i) => i.ejercicio.id),
    );

    // CU20: refuerzo por error repetido.
    const incorrectos = await this.intentos.find({
      where: {
        estudiante: { id: estudianteId },
        correcto: false,
        ejercicio: { tema: { materia: { slug: materiaSlug } } },
      },
      relations: { tipoError: true },
      order: { creadoEn: 'DESC' },
      take: INTENTOS_PARA_REFUERZO,
    });
    const codigoRepetido = detectarErrorRepetido(incorrectos.map((i) => i.tipoError?.codigo ?? null));
    if (codigoRepetido) {
      const candidatos = await this.contenido.buscarPorTipoError(materiaSlug, codigoRepetido);
      const orden = ordenDeBusqueda(dificultad);
      const refuerzo = candidatos
        .filter((e) => !resueltos.has(e.id))
        .sort((a, b) => orden.indexOf(a.dificultad) - orden.indexOf(b.dificultad))[0];
      const tipoError = incorrectos.find((i) => i.tipoError?.codigo === codigoRepetido)?.tipoError;
      if (refuerzo && tipoError) {
        const { erroresComunes: _omitido, ...ejercicio } = refuerzo;
        return {
          dificultadSugerida: dificultad,
          ejercicio,
          refuerzo: { codigo: tipoError.codigo, nombre: tipoError.nombre },
        };
      }
    }

    for (const d of ordenDeBusqueda(dificultad)) {
      const candidatos = await this.contenido.buscarCandidatos(materiaSlug, d);
      const pendiente = candidatos.find((e) => !resueltos.has(e.id));
      if (pendiente) return { dificultadSugerida: dificultad, ejercicio: pendiente, refuerzo: null };
    }
    return { dificultadSugerida: dificultad, ejercicio: null, refuerzo: null };
  }

  /** Perfil completo del estudiante (todas las materias/temas). */
  perfil(estudianteId: number) {
    return this.perfiles.find({
      where: { estudiante: { id: estudianteId } },
      relations: { tema: { materia: true } },
      order: { tema: { id: 'ASC' } },
    });
  }
}

/** Dificultad actual primero, luego la más fácil vecina y después la más difícil. */
function ordenDeBusqueda(actual: Dificultad): Dificultad[] {
  const orden = {
    [Dificultad.FACIL]: [Dificultad.FACIL, Dificultad.MEDIO, Dificultad.DIFICIL],
    [Dificultad.MEDIO]: [Dificultad.MEDIO, Dificultad.FACIL, Dificultad.DIFICIL],
    [Dificultad.DIFICIL]: [Dificultad.DIFICIL, Dificultad.MEDIO, Dificultad.FACIL],
  };
  return orden[actual];
}
