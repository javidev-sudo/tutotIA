import { detectarPedidoSolucion, respuestaRespaldo } from './respaldo-chat.js';

describe('respaldo del chat', () => {
  it('detecta pedidos de solución directa', () => {
    for (const m of ['dame la respuesta', 'Dime el resultado porfa', '¿cuánto da?', 'resuélvelo tú', 'cual es la solucion']) {
      expect(detectarPedidoSolucion(m)).toBe(true);
    }
  });

  it('no confunde preguntas de razonamiento con pedidos de solución', () => {
    for (const m of ['no entiendo cómo despejar x', '¿por qué resto 5?', 'qué significa range']) {
      expect(detectarPedidoSolucion(m)).toBe(false);
    }
  });

  it('usa una pista que el tutor aún no dio', () => {
    expect(respuestaRespaldo(['P1', 'P2'], ['P1'], false)).toBe('P2');
  });

  it('si pide la solución, se niega y orienta', () => {
    const r = respuestaRespaldo(['P1'], [], true);
    expect(r).toMatch(/^No puedo darte la respuesta directa/);
    expect(r).toContain('P1');
  });
});
