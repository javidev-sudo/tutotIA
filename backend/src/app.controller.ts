import { Controller, Get } from '@nestjs/common';
import { Publico } from './common/decorators/index.js';

@Controller()
export class AppController {
  /** Comprobación rápida de que la API está en línea. */
  @Publico()
  @Get('salud')
  salud() {
    return { estado: 'ok' };
  }
}
