import { SetMetadata } from '@nestjs/common';

export const ES_PUBLICO = 'esPublico';

/** Marca un endpoint (o controlador) como accesible sin sesión. */
export const Publico = () => SetMetadata(ES_PUBLICO, true);
