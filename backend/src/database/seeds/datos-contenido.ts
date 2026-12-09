import { Dificultad, NivelEducativo } from '../../common/enums/index.js';
import {
  TipoRespuesta,
  type SolucionEjercicio,
} from '../../modules/contenido/entities/ejercicio.entity.js';

export interface SeedEjercicio {
  tema: string;
  enunciado: string;
  dificultad: Dificultad;
  nivelEducativo: NivelEducativo;
  tipoRespuesta: TipoRespuesta;
  solucion: SolucionEjercicio;
  pasos: string[];
  pistas: string[];
  errores: string[];
}

export interface SeedMateria {
  slug: string;
  nombre: string;
  temas: { slug: string; nombre: string }[];
  errores: { codigo: string; nombre: string; descripcion: string }[];
  ejercicios: SeedEjercicio[];
}

/** Errores transversales (materia = null). */
export const ERRORES_GENERALES = [
  {
    codigo: 'lectura-enunciado',
    nombre: 'Interpretación del enunciado',
    descripcion: 'No identifica correctamente los datos o lo que se pide.',
  },
  {
    codigo: 'calculo-aritmetico',
    nombre: 'Error aritmético',
    descripcion: 'El procedimiento es correcto pero falla una operación.',
  },
];

export const MATERIAS: SeedMateria[] = [
  {
    slug: 'matematica',
    nombre: 'Matemática',
    temas: [
      { slug: 'ecuaciones-lineales', nombre: 'Ecuaciones lineales' },
      { slug: 'ecuaciones-cuadraticas', nombre: 'Ecuaciones cuadráticas' },
      { slug: 'porcentajes', nombre: 'Porcentajes' },
    ],
    errores: [
      {
        codigo: 'mat-signo',
        nombre: 'Error de signo',
        descripcion: 'Cambia mal el signo al trasponer términos.',
      },
      {
        codigo: 'mat-despeje',
        nombre: 'Despeje incorrecto',
        descripcion: 'Divide o multiplica solo una parte de la ecuación.',
      },
      {
        codigo: 'mat-raiz-faltante',
        nombre: 'Raíz faltante',
        descripcion: 'Olvida la solución negativa de una raíz cuadrada.',
      },
      {
        codigo: 'mat-porcentaje',
        nombre: 'Porcentaje mal aplicado',
        descripcion:
          'Calcula el porcentaje pero olvida restarlo o sumarlo, o lo calcula sobre el valor equivocado.',
      },
    ],
    ejercicios: [
      {
        tema: 'ecuaciones-lineales',
        enunciado: 'Resuelve: 2x + 5 = 13. ¿Cuál es el valor de x?',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 4, tolerancia: 0.001 },
        pasos: [
          'Resta 5 a ambos lados: 2x = 8.',
          'Divide ambos lados entre 2: x = 4.',
        ],
        pistas: [
          '¿Qué operación deshace el "+ 5"?',
          'Primero deja el término con x solo en un lado.',
        ],
        errores: ['mat-signo', 'mat-despeje'],
      },
      {
        tema: 'ecuaciones-lineales',
        enunciado: 'Resuelve: 3(x − 2) = 2x + 7. ¿Cuál es el valor de x?',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 13, tolerancia: 0.001 },
        pasos: [
          'Aplica la propiedad distributiva: 3x − 6 = 2x + 7.',
          'Pasa 2x al lado izquierdo: x − 6 = 7.',
          'Suma 6 a ambos lados: x = 13.',
        ],
        pistas: [
          '¿Qué pasa con el 3 que multiplica al paréntesis?',
          'Agrupa los términos con x en un mismo lado.',
        ],
        errores: ['mat-signo', 'calculo-aritmetico'],
      },
      {
        tema: 'ecuaciones-cuadraticas',
        enunciado:
          'Resuelve: x² − 5x + 6 = 0. Escribe la solución MAYOR.',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 3, tolerancia: 0.001 },
        pasos: [
          'Busca dos números que multiplicados den 6 y sumados den −5: −2 y −3.',
          'Factoriza: (x − 2)(x − 3) = 0.',
          'Las soluciones son x = 2 y x = 3; la mayor es 3.',
        ],
        pistas: [
          '¿Puedes factorizar el trinomio?',
          'Si un producto es cero, al menos un factor es cero.',
        ],
        errores: ['mat-signo', 'mat-raiz-faltante'],
      },
      {
        tema: 'ecuaciones-lineales',
        enunciado: 'Resuelve: 5x − 7 = 18. ¿Cuál es el valor de x?',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 5, tolerancia: 0.001 },
        pasos: ['Suma 7 a ambos lados: 5x = 25.', 'Divide ambos lados entre 5: x = 5.'],
        pistas: ['¿Qué operación deshace el "− 7"?', 'Cuando el término con x quede solo, ¿qué operación deshace la multiplicación?'],
        errores: ['mat-signo', 'mat-despeje'],
      },
      {
        tema: 'ecuaciones-lineales',
        enunciado: 'Resuelve: (x + 3) / 2 = 7. ¿Cuál es el valor de x?',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 11, tolerancia: 0.001 },
        pasos: ['Multiplica ambos lados por 2: x + 3 = 14.', 'Resta 3 a ambos lados: x = 11.'],
        pistas: [
          '¿Qué operación deshace la división entre 2?',
          'Después de quitar la división, ¿qué te queda por despejar?',
        ],
        errores: ['mat-despeje', 'calculo-aritmetico'],
      },
      {
        tema: 'ecuaciones-lineales',
        enunciado: 'Resuelve: 2(3x − 1) − 4(x − 2) = 10. ¿Cuál es el valor de x?',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 2, tolerancia: 0.001 },
        pasos: [
          'Aplica la distributiva: 6x − 2 − 4x + 8 = 10 (ojo: −4 · −2 = +8).',
          'Agrupa términos semejantes: 2x + 6 = 10.',
          'Resta 6: 2x = 4. Divide entre 2: x = 2.',
        ],
        pistas: [
          'Distribuye con cuidado el −4: multiplica a los dos términos del paréntesis.',
          '¿Qué signo resulta al multiplicar dos números negativos?',
        ],
        errores: ['mat-signo', 'calculo-aritmetico'],
      },
      {
        tema: 'ecuaciones-cuadraticas',
        enunciado: 'Resuelve: x² − 9 = 0. Escribe la solución POSITIVA.',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 3, tolerancia: 0.001 },
        pasos: [
          'Suma 9 a ambos lados: x² = 9.',
          'Saca raíz cuadrada: x = 3 o x = −3.',
          'La solución positiva es 3.',
        ],
        pistas: ['Deja x² solo en un lado.', '¿Qué número multiplicado por sí mismo da 9? ¿Hay más de uno?'],
        errores: ['mat-raiz-faltante', 'mat-despeje'],
      },
      {
        tema: 'ecuaciones-cuadraticas',
        enunciado: 'Resuelve: x² + 2x − 15 = 0. Escribe la solución NEGATIVA.',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: -5, tolerancia: 0.001 },
        pasos: [
          'Busca dos números que multiplicados den −15 y sumados den 2: 5 y −3.',
          'Factoriza: (x + 5)(x − 3) = 0.',
          'Las soluciones son x = −5 y x = 3; la negativa es −5.',
        ],
        pistas: [
          '¿Qué dos números multiplicados dan −15 y sumados dan 2?',
          'Si (x + a)(x + b) = 0, ¿qué valores de x hacen cero cada factor?',
        ],
        errores: ['mat-signo', 'mat-raiz-faltante'],
      },
      {
        tema: 'porcentajes',
        enunciado:
          'Una polera cuesta Bs 80 y tiene un descuento del 25 %. ¿Cuánto pagas? Responde en bolivianos.',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 60, tolerancia: 0.01, unidad: 'Bs' },
        pasos: [
          'Calcula el descuento: 25 % de 80 = 0,25 · 80 = 20.',
          'Réstalo del precio: 80 − 20 = Bs 60.',
        ],
        pistas: ['¿Cuánto es el 25 % de 80?', 'El descuento se quita del precio original.'],
        errores: ['mat-porcentaje', 'calculo-aritmetico'],
      },
      {
        tema: 'porcentajes',
        enunciado:
          'El pasaje subió de Bs 50 a Bs 65. ¿En qué porcentaje aumentó? Responde solo el número.',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 30, tolerancia: 0.01, unidad: '%' },
        pasos: [
          'Calcula el aumento: 65 − 50 = 15.',
          'Divide entre el valor ORIGINAL: 15 / 50 = 0,3.',
          'Multiplica por 100: 30 %.',
        ],
        pistas: [
          '¿Cuántos bolivianos subió?',
          'El porcentaje de aumento se calcula respecto al precio de antes, no al de ahora.',
        ],
        errores: ['mat-porcentaje', 'lectura-enunciado'],
      },
    ],
  },
  {
    slug: 'fisica',
    nombre: 'Física',
    temas: [
      { slug: 'mru', nombre: 'Movimiento rectilíneo uniforme (MRU)' },
      { slug: 'mrua', nombre: 'Movimiento rectilíneo uniformemente acelerado (MRUA)' },
      { slug: 'caida-libre', nombre: 'Caída libre y tiro vertical' },
    ],
    errores: [
      {
        codigo: 'fis-unidades',
        nombre: 'Unidades inconsistentes',
        descripcion: 'Mezcla unidades (km/h con m/s, minutos con segundos).',
      },
      {
        codigo: 'fis-formula',
        nombre: 'Fórmula incorrecta',
        descripcion: 'Usa una ecuación que no corresponde al tipo de movimiento.',
      },
      {
        codigo: 'fis-signo-aceleracion',
        nombre: 'Signo de la aceleración',
        descripcion: 'No considera que al frenar o subir la aceleración va en sentido contrario al movimiento.',
      },
    ],
    ejercicios: [
      {
        tema: 'mru',
        enunciado:
          'Un ciclista recorre 300 m a velocidad constante de 5 m/s. ¿Cuántos segundos tarda?',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 60, tolerancia: 0.01, unidad: 's' },
        pasos: [
          'En MRU: d = v · t, entonces t = d / v.',
          't = 300 m / 5 m/s = 60 s.',
        ],
        pistas: [
          '¿Qué relación hay entre distancia, velocidad y tiempo en un MRU?',
          'Despeja el tiempo de la fórmula d = v · t.',
        ],
        errores: ['fis-formula', 'calculo-aritmetico'],
      },
      {
        tema: 'mru',
        enunciado:
          'Un bus viaja a 72 km/h constante. ¿Qué distancia recorre en 30 s? Responde en metros.',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 600, tolerancia: 0.5, unidad: 'm' },
        pasos: [
          'Convierte la velocidad: 72 km/h = 72 · 1000 / 3600 = 20 m/s.',
          'd = v · t = 20 m/s · 30 s = 600 m.',
        ],
        pistas: [
          '¿Las unidades de velocidad y tiempo son compatibles?',
          'Convierte km/h a m/s antes de calcular.',
        ],
        errores: ['fis-unidades'],
      },
      {
        tema: 'mrua',
        enunciado:
          'Un auto parte del reposo con aceleración constante de 2 m/s². ¿Qué velocidad (m/s) tiene a los 8 s?',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 16, tolerancia: 0.01, unidad: 'm/s' },
        pasos: [
          'En MRUA: v = v₀ + a · t.',
          'Parte del reposo, así que v₀ = 0.',
          'v = 0 + 2 · 8 = 16 m/s.',
        ],
        pistas: [
          '¿Qué significa "parte del reposo"?',
          'Busca la ecuación que relaciona velocidad, aceleración y tiempo.',
        ],
        errores: ['fis-formula', 'lectura-enunciado'],
      },
      {
        tema: 'mru',
        enunciado: 'Un auto viaja a 25 m/s constante durante 8 s. ¿Qué distancia recorre? Responde en metros.',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 200, tolerancia: 0.01, unidad: 'm' },
        pasos: ['En MRU: d = v · t.', 'd = 25 m/s · 8 s = 200 m.'],
        pistas: ['¿Qué fórmula relaciona distancia, velocidad y tiempo?', 'Multiplica la velocidad por el tiempo.'],
        errores: ['fis-formula', 'calculo-aritmetico'],
      },
      {
        tema: 'mru',
        enunciado:
          'Dos ciclistas están separados 900 m y parten al mismo tiempo uno hacia el otro, a 4 m/s y 5 m/s. ¿En cuántos segundos se encuentran?',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 100, tolerancia: 0.01, unidad: 's' },
        pasos: [
          'Como van uno hacia el otro, la distancia entre ellos se acorta a 4 + 5 = 9 m/s.',
          't = 900 m / 9 m/s = 100 s.',
        ],
        pistas: [
          '¿Cuántos metros se acercan entre los dos en cada segundo?',
          'Piensa en la velocidad con la que se reduce la distancia que los separa.',
        ],
        errores: ['fis-formula', 'lectura-enunciado'],
      },
      {
        tema: 'mrua',
        enunciado:
          'Un objeto parte del reposo con aceleración constante de 3 m/s². ¿Qué distancia recorre en 4 s? Responde en metros.',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 24, tolerancia: 0.01, unidad: 'm' },
        pasos: ['En MRUA desde el reposo: d = ½ · a · t².', 'd = ½ · 3 · 4² = ½ · 3 · 16 = 24 m.'],
        pistas: ['¿Qué fórmula de distancia usas cuando hay aceleración?', 'No olvides el ½ y elevar el tiempo al cuadrado.'],
        errores: ['fis-formula', 'calculo-aritmetico'],
      },
      {
        tema: 'mrua',
        enunciado:
          'Un auto va a 20 m/s y frena con desaceleración constante de 4 m/s². ¿Cuántos metros recorre hasta detenerse?',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 50, tolerancia: 0.01, unidad: 'm' },
        pasos: [
          'Usa v² = v₀² + 2 · a · d, con v = 0 (se detiene) y a = −4 m/s² (frena).',
          '0 = 20² + 2 · (−4) · d → 0 = 400 − 8d.',
          'd = 400 / 8 = 50 m.',
        ],
        pistas: [
          '¿Qué ecuación relaciona velocidades y distancia sin usar el tiempo?',
          'Si el auto frena, ¿qué signo tiene la aceleración?',
        ],
        errores: ['fis-signo-aceleracion', 'fis-formula'],
      },
      {
        tema: 'caida-libre',
        enunciado:
          'Se deja caer una piedra desde el reposo. ¿Qué velocidad tiene a los 3 s? Usa g = 9,8 m/s² y responde en m/s.',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 29.4, tolerancia: 0.05, unidad: 'm/s' },
        pasos: ['En caída libre desde el reposo: v = g · t.', 'v = 9,8 · 3 = 29,4 m/s.'],
        pistas: ['¿Cuál es la aceleración en caída libre?', 'Es un MRUA que parte del reposo.'],
        errores: ['fis-formula', 'calculo-aritmetico'],
      },
      {
        tema: 'caida-libre',
        enunciado:
          'Un objeto cae desde el reposo y tarda 2 s en llegar al suelo. ¿Desde qué altura cayó? Usa g = 9,8 m/s² y responde en metros.',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 19.6, tolerancia: 0.05, unidad: 'm' },
        pasos: ['h = ½ · g · t².', 'h = ½ · 9,8 · 2² = ½ · 9,8 · 4 = 19,6 m.'],
        pistas: ['¿Qué fórmula da la distancia recorrida cuando parte del reposo?', 'Recuerda elevar el tiempo al cuadrado.'],
        errores: ['fis-formula', 'calculo-aritmetico'],
      },
      {
        tema: 'caida-libre',
        enunciado:
          'Se lanza una pelota verticalmente hacia arriba a 19,6 m/s. ¿Cuántos segundos tarda en llegar a su altura máxima? Usa g = 9,8 m/s².',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 2, tolerancia: 0.01, unidad: 's' },
        pasos: [
          'En la altura máxima la velocidad es 0.',
          'v = v₀ − g · t → 0 = 19,6 − 9,8 · t.',
          't = 19,6 / 9,8 = 2 s.',
        ],
        pistas: ['¿Cuánto vale la velocidad en el punto más alto?', 'Mientras sube, la gravedad la va frenando.'],
        errores: ['fis-signo-aceleracion', 'fis-formula'],
      },
    ],
  },
  {
    slug: 'programacion',
    nombre: 'Programación (Java)',
    temas: [
      { slug: 'condicionales', nombre: 'Condicionales' },
      { slug: 'bucles', nombre: 'Bucles' },
      { slug: 'arreglos', nombre: 'Arreglos' },
    ],
    errores: [
      {
        codigo: 'prog-off-by-one',
        nombre: 'Error por uno (off-by-one)',
        descripcion: 'El bucle hace una iteración de más o de menos (confunde < con <=, o empieza en 1 en vez de 0).',
      },
      {
        codigo: 'prog-condicion',
        nombre: 'Condición incorrecta',
        descripcion: 'Evalúa mal una condición: operador de comparación equivocado o confunde && con ||.',
      },
      {
        codigo: 'prog-sintaxis',
        nombre: 'Error de sintaxis',
        descripcion: 'Punto y coma, llaves, paréntesis o tipos faltantes o mal escritos.',
      },
      {
        codigo: 'prog-indice',
        nombre: 'Índice de arreglo',
        descripcion: 'Cuenta las posiciones desde 1 en lugar de 0, o se sale del arreglo con length.',
      },
      {
        codigo: 'prog-division-entera',
        nombre: 'División entera',
        descripcion: 'Olvida que dividir dos int en Java descarta los decimales.',
      },
    ],
    ejercicios: [
      {
        tema: 'condicionales',
        enunciado:
          '¿Qué imprime este código en Java?\n\nint n = 7;\nif (n % 2 == 0) {\n    System.out.println("par");\n} else {\n    System.out.println("impar");\n}',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.TEXTO,
        solucion: { valor: 'impar' },
        pasos: [
          'n % 2 es el residuo de dividir 7 entre 2, que es 1.',
          '1 == 0 es falso, así que se ejecuta el else.',
        ],
        pistas: ['¿Qué calcula el operador %?', '¿Cuánto es el residuo de 7 entre 2?'],
        errores: ['prog-condicion'],
      },
      {
        tema: 'condicionales',
        enunciado:
          '¿Qué imprime este código en Java?\n\nint saldo = 15;\nif (saldo >= 20) {\n    System.out.println("taxi");\n} else {\n    System.out.println("micro");\n}',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.TEXTO,
        solucion: { valor: 'micro' },
        pasos: ['Se evalúa la condición 15 >= 20, que es falsa.', 'Como es falsa, se ejecuta el bloque del else.'],
        pistas: ['¿15 es mayor o igual que 20?', 'Si la condición del if es falsa, ¿qué bloque se ejecuta?'],
        errores: ['prog-condicion'],
      },
      {
        tema: 'condicionales',
        enunciado:
          '¿Qué imprime este código en Java?\n\nint x = 7;\nif (x > 10) {\n    System.out.println("grande");\n} else if (x > 5) {\n    System.out.println("mediano");\n} else {\n    System.out.println("chico");\n}',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.TEXTO,
        solucion: { valor: 'mediano' },
        pasos: [
          'Primero se evalúa x > 10: 7 > 10 es falso.',
          'Luego el else if (x > 5): 7 > 5 es verdadero, así que entra a ese bloque y ya no revisa el else.',
        ],
        pistas: ['Evalúa las condiciones en orden, de arriba hacia abajo.', '¿Qué pasa cuando la condición de un else if es verdadera?'],
        errores: ['prog-condicion'],
      },
      {
        tema: 'condicionales',
        enunciado:
          '¿Qué imprime este código en Java?\n\nint a = 4;\nint b = 9;\nif (a > 3 && b < 5) {\n    System.out.println("manzana");\n} else if (a > 3 || b < 5) {\n    System.out.println("naranja");\n} else {\n    System.out.println("uva");\n}',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.TEXTO,
        solucion: { valor: 'naranja' },
        pasos: [
          'a > 3 es verdadero y b < 5 es falso.',
          'Con &&: verdadero && falso = falso, no entra al if.',
          'Con ||: verdadero || falso = verdadero, entra al else if.',
        ],
        pistas: ['Evalúa por separado a > 3 y b < 5.', '¿Qué diferencia hay entre && y || cuando una parte es falsa?'],
        errores: ['prog-condicion'],
      },
      {
        tema: 'bucles',
        enunciado:
          '¿Qué número imprime este código en Java?\n\nint total = 0;\nfor (int i = 0; i < 4; i++) {\n    total = total + i;\n}\nSystem.out.println(total);',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 6, tolerancia: 0 },
        pasos: ['i toma los valores 0, 1, 2, 3 (con i < 4 el 4 no entra).', 'total = 0 + 1 + 2 + 3.'],
        pistas: ['¿Qué valores toma i? ¿Empieza en 0 o en 1?', 'Anota cuánto vale total después de cada vuelta.'],
        errores: ['prog-off-by-one'],
      },
      {
        tema: 'bucles',
        enunciado:
          '¿Cuántas veces se imprime "hola"?\n\nfor (int i = 1; i < 10; i += 2) {\n    System.out.println("hola");\n}',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 5, tolerancia: 0 },
        pasos: [
          'i empieza en 1 y aumenta de 2 en 2 mientras i < 10: 1, 3, 5, 7, 9.',
          'Cuando i llega a 11 la condición es falsa. Cuenta cuántos valores entraron al bucle.',
        ],
        pistas: ['¿Qué hace i += 2?', 'Escribe los valores que toma i uno por uno hasta que i < 10 sea falso.'],
        errores: ['prog-off-by-one'],
      },
      {
        tema: 'bucles',
        enunciado:
          '¿Qué número imprime este código en Java?\n\nint n = 10;\nint pasos = 0;\nwhile (n > 1) {\n    n = n / 2;\n    pasos++;\n}\nSystem.out.println(pasos);',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 3, tolerancia: 0 },
        pasos: [
          'n es int, así que n / 2 descarta los decimales: 10 → 5 → 2 → 1.',
          'Cuando n vale 1, la condición n > 1 es falsa y el bucle termina. Cuenta las vueltas.',
        ],
        pistas: [
          '¿Qué pasa en Java cuando divides dos números int, por ejemplo 5 / 2?',
          'Escribe el valor de n en cada vuelta hasta que deje de cumplirse n > 1.',
        ],
        errores: ['prog-division-entera', 'prog-off-by-one'],
      },
      {
        tema: 'bucles',
        enunciado:
          'Escribe en Java un método static int sumaHasta(int n) que devuelva la suma 1 + 2 + ... + n usando un bucle.',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.CODIGO,
        solucion: {
          casos: [
            { entrada: 'sumaHasta(1)', salidaEsperada: '1' },
            { entrada: 'sumaHasta(5)', salidaEsperada: '15' },
            { entrada: 'sumaHasta(10)', salidaEsperada: '55' },
          ],
        },
        pasos: [
          'Declara un acumulador: int total = 0;',
          'Recorre i desde 1 hasta n inclusive: for (int i = 1; i <= n; i++).',
          'Suma i a total en cada vuelta y devuelve total al final con return.',
        ],
        pistas: ['¿Dónde guardarás la suma parcial?', '¿Tu bucle debe usar i < n o i <= n para incluir a n?'],
        errores: ['prog-off-by-one', 'prog-sintaxis'],
      },
      {
        tema: 'arreglos',
        enunciado:
          '¿Qué número imprime este código en Java?\n\nint[] nums = {4, 8, 15, 16, 23};\nSystem.out.println(nums[2]);',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 15, tolerancia: 0 },
        pasos: ['En Java los índices empiezan en 0: nums[0] es el primero, nums[1] el segundo y nums[2] el tercero.'],
        pistas: ['¿En qué número empiezan los índices de un arreglo en Java?', '¿Cuál es el elemento en la posición 0?'],
        errores: ['prog-indice'],
      },
      {
        tema: 'arreglos',
        enunciado:
          '¿Qué número imprime este código en Java?\n\nint[] nums = {3, 6, 9, 12};\nSystem.out.println(nums.length + nums[nums.length - 1]);',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 16, tolerancia: 0 },
        pasos: [
          'nums.length es la cantidad de elementos del arreglo.',
          'nums[nums.length - 1] es el último elemento.',
          'Suma ambos valores.',
        ],
        pistas: ['¿Cuántos elementos tiene el arreglo?', 'Si hay 4 elementos, ¿en qué índice está el último?'],
        errores: ['prog-indice'],
      },
    ],
  },
  {
    slug: 'logica',
    nombre: 'Razonamiento',
    temas: [
      { slug: 'sucesiones', nombre: 'Sucesiones y patrones' },
      { slug: 'razonamiento-deductivo', nombre: 'Razonamiento deductivo' },
    ],
    errores: [
      {
        codigo: 'log-patron',
        nombre: 'Patrón mal identificado',
        descripcion: 'Supone una regla equivocada para la sucesión (suma fija, multiplicación, diferencias que cambian).',
      },
      {
        codigo: 'log-conteo-doble',
        nombre: 'Conteo doble',
        descripcion: 'Cuenta dos veces los elementos que pertenecen a dos conjuntos a la vez.',
      },
      {
        codigo: 'log-inferencia',
        nombre: 'Inferencia incorrecta',
        descripcion: 'Ordena mal las relaciones o saca una conclusión que no se deduce de los datos.',
      },
    ],
    ejercicios: [
      // ---------- Sucesiones y patrones ----------
      {
        tema: 'sucesiones',
        enunciado: '¿Qué número sigue en la sucesión? 3, 7, 11, 15, …',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 19, tolerancia: 0 },
        pasos: ['Cada término se obtiene sumando 4 al anterior.', '15 + 4 = 19.'],
        pistas: ['Calcula la diferencia entre cada término y el anterior.', '¿Esa diferencia es siempre la misma?'],
        errores: ['log-patron', 'calculo-aritmetico'],
      },
      {
        tema: 'sucesiones',
        enunciado: '¿Qué número sigue en la sucesión? 2, 6, 18, 54, …',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 162, tolerancia: 0 },
        pasos: ['Cada término se obtiene multiplicando el anterior por 3.', '54 × 3 = 162.'],
        pistas: [
          'Las diferencias no son iguales: prueba con otra operación.',
          '¿Por cuánto hay que multiplicar cada número para obtener el siguiente?',
        ],
        errores: ['log-patron', 'calculo-aritmetico'],
      },
      {
        tema: 'sucesiones',
        enunciado: '¿Qué número sigue en la sucesión? 1, 1, 2, 3, 5, 8, 13, …',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 21, tolerancia: 0 },
        pasos: [
          'Desde el tercer término, cada número es la suma de los dos anteriores (sucesión de Fibonacci).',
          '8 + 13 = 21.',
        ],
        pistas: [
          'Mira la relación entre cada número y los DOS que tiene antes.',
          '¿Cuánto da 2 + 3? ¿Y 3 + 5? ¿Qué número de la lista obtienes?',
        ],
        errores: ['log-patron'],
      },
      {
        tema: 'sucesiones',
        enunciado: '¿Qué número sigue en la sucesión? 2, 3, 5, 9, 17, …',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 33, tolerancia: 0 },
        pasos: [
          'Las diferencias entre términos son 1, 2, 4, 8: cada diferencia es el doble de la anterior.',
          'La siguiente diferencia es 16.',
          '17 + 16 = 33.',
        ],
        pistas: [
          'Escribe las diferencias entre términos consecutivos. ¿Forman ellas un patrón?',
          'Si las diferencias se duplican, ¿cuál es la que sigue después de 8?',
        ],
        errores: ['log-patron', 'calculo-aritmetico'],
      },

      // ---------- Razonamiento deductivo ----------
      {
        tema: 'razonamiento-deductivo',
        enunciado:
          'En un curso de 32 estudiantes, 18 juegan fútbol, 12 juegan básquet y 4 juegan ambos deportes. ¿Cuántos estudiantes no juegan ninguno de los dos?',
        dificultad: Dificultad.FACIL,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 6, tolerancia: 0 },
        pasos: [
          'Los que juegan al menos uno: 18 + 12 − 4 = 26 (se resta 4 porque esos estudiantes se contaron dos veces).',
          'Los que no juegan ninguno: 32 − 26 = 6.',
        ],
        pistas: [
          'Dibuja un diagrama de Venn con dos círculos que se cruzan.',
          'Si sumas 18 + 12, ¿a quiénes estás contando dos veces?',
        ],
        errores: ['log-conteo-doble', 'calculo-aritmetico'],
      },
      {
        tema: 'razonamiento-deductivo',
        enunciado:
          'Ana es mayor que Beto. Carlos es menor que Beto. Diana es mayor que Ana. Si ordenas a los cuatro de mayor a menor, ¿en qué posición queda Beto?',
        dificultad: Dificultad.MEDIO,
        nivelEducativo: NivelEducativo.SECUNDARIA,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 3, tolerancia: 0 },
        pasos: [
          'De "Diana es mayor que Ana" y "Ana es mayor que Beto": Diana > Ana > Beto.',
          'De "Carlos es menor que Beto": Beto > Carlos.',
          'Orden de mayor a menor: Diana, Ana, Beto, Carlos. Beto está en el tercer lugar.',
        ],
        pistas: [
          'Escribe cada dato como una desigualdad, por ejemplo: Ana > Beto.',
          'Une las desigualdades en una sola cadena: ¿quién queda primero y quién al final?',
        ],
        errores: ['log-inferencia', 'lectura-enunciado'],
      },
      {
        tema: 'razonamiento-deductivo',
        enunciado:
          'Un caracol está en el fondo de un pozo de 10 metros. Cada día sube 3 metros y cada noche resbala 2 metros. ¿En qué día logra salir del pozo?',
        dificultad: Dificultad.DIFICIL,
        nivelEducativo: NivelEducativo.UNIVERSIDAD,
        tipoRespuesta: TipoRespuesta.NUMERICA,
        solucion: { valor: 8, tolerancia: 0 },
        pasos: [
          'Cada día completo (día + noche) avanza 1 metro neto.',
          'Al terminar el día 7 (y su noche) está a 7 metros.',
          'El día 8 sube 3 metros y llega a 10: sale antes de resbalar. Sale el día 8.',
        ],
        pistas: [
          'Cuidado: el último día ya no resbala, porque sale antes de que llegue la noche.',
          '¿A qué altura debe estar al empezar un día para salir subiendo solo 3 metros?',
        ],
        errores: ['log-inferencia', 'lectura-enunciado'],
      },
    ],
  },
];
