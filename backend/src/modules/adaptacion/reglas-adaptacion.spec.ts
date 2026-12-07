import { Dificultad } from '../../common/enums/index.js';
import { aplicarResultado, detectarErrorRepetido, type EstadoPerfil } from './reglas-adaptacion.js';

const base = (d = Dificultad.MEDIO): EstadoPerfil => ({
  dificultadActual: d,
  aciertosSeguidosSinAyuda: 0,
  fallosSeguidos: 0,
});

describe('reglas de adaptación', () => {
  it('sube tras 2 aciertos seguidos sin ayuda', () => {
    const p1 = aplicarResultado(base(), { correcto: true, nivelAyuda: 0 });
    expect(p1.dificultadActual).toBe(Dificultad.MEDIO);
    const p2 = aplicarResultado(p1, { correcto: true, nivelAyuda: 0 });
    expect(p2.dificultadActual).toBe(Dificultad.DIFICIL);
  });

  it('un acierto con ayuda reinicia la racha', () => {
    const p1 = aplicarResultado(base(), { correcto: true, nivelAyuda: 0 });
    const p2 = aplicarResultado(p1, { correcto: true, nivelAyuda: 1 });
    expect(p2.dificultadActual).toBe(Dificultad.MEDIO);
    expect(p2.aciertosSeguidosSinAyuda).toBe(0);
  });

  it('baja tras 3 fallos seguidos', () => {
    let p = base();
    for (let i = 0; i < 3; i++) p = aplicarResultado(p, { correcto: false, nivelAyuda: 0 });
    expect(p.dificultadActual).toBe(Dificultad.FACIL);
  });

  it('baja si solo acierta tras la explicación', () => {
    const p = aplicarResultado(base(), { correcto: true, nivelAyuda: 3 });
    expect(p.dificultadActual).toBe(Dificultad.FACIL);
  });

  it('no baja de fácil ni sube de difícil', () => {
    let p = base(Dificultad.FACIL);
    for (let i = 0; i < 3; i++) p = aplicarResultado(p, { correcto: false, nivelAyuda: 0 });
    expect(p.dificultadActual).toBe(Dificultad.FACIL);

    p = base(Dificultad.DIFICIL);
    for (let i = 0; i < 2; i++) p = aplicarResultado(p, { correcto: true, nivelAyuda: 0 });
    expect(p.dificultadActual).toBe(Dificultad.DIFICIL);
  });
});

describe('refuerzo por error repetido (CU20)', () => {
  it('detecta un error que aparece 2 veces en los últimos intentos', () => {
    expect(detectarErrorRepetido(['mat-signo', 'mat-despeje', 'mat-signo'])).toBe('mat-signo');
  });

  it('no propone refuerzo si los errores son distintos o sin clasificar', () => {
    expect(detectarErrorRepetido(['mat-signo', 'mat-despeje', null])).toBeNull();
    expect(detectarErrorRepetido([null, null, null])).toBeNull();
    expect(detectarErrorRepetido([])).toBeNull();
  });
});
