import { NivelAyuda } from '../entities/ayuda-solicitada.entity.js';
import { calcularNivelSiguiente } from './escalera-ayuda.js';
import { GuardarrailService } from './guardarrail.service.js';

describe('escalera de ayuda', () => {
  it('sube pista → pregunta → explicación cuando hay intentos', () => {
    expect(calcularNivelSiguiente(0, 1)).toBe(NivelAyuda.PISTA);
    expect(calcularNivelSiguiente(1, 1)).toBe(NivelAyuda.PREGUNTA);
    expect(calcularNivelSiguiente(2, 1)).toBe(NivelAyuda.EXPLICACION);
    expect(calcularNivelSiguiente(5, 1)).toBe(NivelAyuda.EXPLICACION);
  });

  it('no da la explicación si el estudiante nunca intentó', () => {
    expect(calcularNivelSiguiente(2, 0)).toBe(NivelAyuda.PREGUNTA);
    expect(calcularNivelSiguiente(9, 0)).toBe(NivelAyuda.PREGUNTA);
  });
});

describe('GuardarrailService', () => {
  const g = new GuardarrailService();

  it('detecta la solución numérica antes del nivel 3', () => {
    expect(g.revelaSolucion('La respuesta es x = 4.', { valor: 4 }, NivelAyuda.PISTA)).toBe(true);
    expect(g.revelaSolucion('Son 600 m en total', { valor: 600 }, NivelAyuda.PREGUNTA)).toBe(true);
  });

  it('no confunde números que solo contienen la solución', () => {
    expect(g.revelaSolucion('Resta 5 a 13 primero', { valor: 4 }, NivelAyuda.PISTA)).toBe(false);
    expect(g.revelaSolucion('Piensa en 1300 o 2.13', { valor: 13 }, NivelAyuda.PISTA)).toBe(false);
  });

  it('detecta la solución en texto ignorando tildes y mayúsculas', () => {
    expect(g.revelaSolucion('Imprime "IMPAR"', { valor: 'impar' }, NivelAyuda.PISTA)).toBe(true);
  });

  it('permite el resultado en la explicación (nivel 3)', () => {
    expect(g.revelaSolucion('x = 4', { valor: 4 }, NivelAyuda.EXPLICACION)).toBe(false);
  });
});

describe('GuardarrailService con respuestas de texto', () => {
  const g = new GuardarrailService();

  it('busca la respuesta como palabra completa', () => {
    expect(g.revelaSolucion('Revisa el operador de comparación', { valor: 'pera' }, NivelAyuda.PISTA)).toBe(false);
    expect(g.revelaSolucion('Se imprime pera.', { valor: 'pera' }, NivelAyuda.PISTA)).toBe(true);
    expect(g.revelaSolucion('Toma el MICRO', { valor: 'micro' }, NivelAyuda.PREGUNTA)).toBe(true);
  });
});
