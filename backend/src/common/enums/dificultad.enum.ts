export enum Dificultad {
  FACIL = 'facil',
  MEDIO = 'medio',
  DIFICIL = 'dificil',
}

/** Orden de menor a mayor, usado por el módulo de Adaptación para subir/bajar nivel. */
export const ORDEN_DIFICULTAD: readonly Dificultad[] = [
  Dificultad.FACIL,
  Dificultad.MEDIO,
  Dificultad.DIFICIL,
];
