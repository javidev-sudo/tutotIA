import { AppController } from './app.controller.js';

describe('AppController', () => {
  it('responde estado ok', () => {
    expect(new AppController().salud()).toEqual({ estado: 'ok' });
  });
});
