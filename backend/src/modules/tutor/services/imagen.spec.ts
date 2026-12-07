import { detectarTipoImagen } from './imagen.js';

const relleno = Buffer.alloc(16);

describe('detectarTipoImagen (CU16)', () => {
  it('reconoce JPEG, PNG y WebP por sus bytes', () => {
    expect(detectarTipoImagen(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), relleno]))).toBe('image/jpeg');
    expect(detectarTipoImagen(Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), relleno]))).toBe('image/png');
    expect(detectarTipoImagen(Buffer.concat([Buffer.from('RIFF\0\0\0\0WEBP'), relleno]))).toBe('image/webp');
  });

  it('rechaza archivos que no son imágenes aunque digan serlo', () => {
    expect(detectarTipoImagen(Buffer.from('<script>alert(1)</script> foto.jpg'))).toBeNull();
    expect(detectarTipoImagen(Buffer.from('%PDF-1.7 ............'))).toBeNull();
    expect(detectarTipoImagen(Buffer.alloc(4))).toBeNull();
  });
});
