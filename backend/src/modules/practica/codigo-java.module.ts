import { Module } from '@nestjs/common';
import { EjecutorJavaService } from './services/ejecutor-java.service.js';

/** Ejecución aislada de Java, compartida por Práctica (CU10) y Adaptación (CU22) sin dependencia circular. */
@Module({
  providers: [EjecutorJavaService],
  exports: [EjecutorJavaService],
})
export class CodigoJavaModule {}
