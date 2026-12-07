import { NotImplementedException } from '@nestjs/common';
import { TipoRespuesta, type Ejercicio } from '../../contenido/entities/ejercicio.entity.js';
import { VerificadorService } from './verificador.service.js';

const ejercicio = (tipoRespuesta: TipoRespuesta, solucion: Ejercicio['solucion']) =>
  ({ tipoRespuesta, solucion }) as Ejercicio;

describe('VerificadorService', () => {
  const v = new VerificadorService();

  it('acepta respuestas numéricas en distintos formatos', () => {
    const e = ejercicio(TipoRespuesta.NUMERICA, { valor: 4, tolerancia: 0.001 });
    expect(v.verificar(e, '4').correcto).toBe(true);
    expect(v.verificar(e, 'x = 4').correcto).toBe(true);
    expect(v.verificar(e, '4,0').correcto).toBe(true);
    expect(v.verificar(e, '5').correcto).toBe(false);
  });

  it('pide un único número si la respuesta es ambigua', () => {
    const e = ejercicio(TipoRespuesta.NUMERICA, { valor: 3 });
    const r = v.verificar(e, 'x = 2 o x = 3');
    expect(r.correcto).toBe(false);
    expect(r.observacion).toBeTruthy();
  });

  it('compara texto normalizado', () => {
    const e = ejercicio(TipoRespuesta.TEXTO, { valor: 'impar' });
    expect(v.verificar(e, '  "Impar" ').correcto).toBe(true);
    expect(v.verificar(e, 'par').correcto).toBe(false);
  });

  it('código aún no soportado', () => {
    const e = ejercicio(TipoRespuesta.CODIGO, { casos: [] });
    expect(() => v.verificar(e, 'def f(): pass')).toThrow(NotImplementedException);
  });
});
