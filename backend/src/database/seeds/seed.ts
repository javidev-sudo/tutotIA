import 'reflect-metadata';
import { In } from 'typeorm';
import { Ejercicio } from '../../modules/contenido/entities/ejercicio.entity.js';
import { Materia } from '../../modules/contenido/entities/materia.entity.js';
import { Tema } from '../../modules/contenido/entities/tema.entity.js';
import { TipoError } from '../../modules/contenido/entities/tipo-error.entity.js';
import dataSource from '../data-source.js';
import { ERRORES_GENERALES, MATERIAS } from './datos-contenido.js';

/**
 * Carga el contenido inicial. Es idempotente: materias, temas y errores se
 * actualizan por slug/código, y cada ejercicio se identifica por su enunciado:
 * si no existe se inserta, y si ya existe se actualiza (así se pueden agregar
 * o corregir ejercicios volviendo a correr el seed, sin duplicar).
 */
async function seed() {
  await dataSource.initialize();
  await dataSource.transaction(async (m) => {
    await m.upsert(
      TipoError,
      ERRORES_GENERALES.map((e) => ({ ...e, materia: null })),
      ['codigo'],
    );

    for (const datos of MATERIAS) {
      await m.upsert(Materia, { slug: datos.slug, nombre: datos.nombre }, ['slug']);
      const materia = await m.findOneByOrFail(Materia, { slug: datos.slug });

      await m.upsert(
        TipoError,
        datos.errores.map((e) => ({ ...e, materia })),
        ['codigo'],
      );
      await m.upsert(
        Tema,
        datos.temas.map((t) => ({ ...t, materia })),
        ['materia', 'slug'],
      );

      const temas = await m.findBy(Tema, { materia: { id: materia.id } });
      let nuevos = 0;
      for (const e of datos.ejercicios) {
        const existente = await m.findOne(Ejercicio, { where: { enunciado: e.enunciado }, select: { id: true } });
        const tema = temas.find((t) => t.slug === e.tema);
        if (!tema) throw new Error(`Tema '${e.tema}' no existe en ${datos.slug}`);
        const errores = await m.findBy(TipoError, { codigo: In(e.errores) });
        await m.save(
          m.create(Ejercicio, {
            id: existente?.id,
            enunciado: e.enunciado,
            dificultad: e.dificultad,
            nivelEducativo: e.nivelEducativo,
            tipoRespuesta: e.tipoRespuesta,
            solucion: e.solucion,
            pasos: e.pasos,
            pistas: e.pistas,
            tema,
            erroresComunes: errores,
          }),
        );
        if (!existente) nuevos++;
      }
      console.log(`✓ ${datos.nombre}: ${nuevos} ejercicios nuevos, ${datos.ejercicios.length - nuevos} actualizados.`);
    }
  });
  await dataSource.destroy();
}

await seed();
