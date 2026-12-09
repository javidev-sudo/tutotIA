import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import {
  Injectable,
  Logger,
  ServiceUnavailableException,
  type OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Configuracion } from '../../../config/configuracion.js';
import type { Ejercicio } from '../../contenido/entities/ejercicio.entity.js';
import {
  construirProgramaJava,
  interpretarEjecucion,
  type Ejecucion,
  type ResultadoCodigo,
} from './programa-java.js';

const TIEMPO_MAXIMO_MS = 15_000;
const SALIDA_MAXIMA = 64 * 1024;
const EJECUCIONES_SIMULTANEAS = 2;

/**
 * CU10: compila y ejecuta el código Java del estudiante en un contenedor Docker aislado:
 * sin red, con memoria, CPU y procesos limitados, sistema de archivos de solo lectura,
 * usuario sin privilegios y tiempo máximo. El código entra por stdin (no se escribe en el host).
 */
@Injectable()
export class EjecutorJavaService implements OnModuleInit {
  private readonly logger = new Logger(EjecutorJavaService.name);
  private readonly imagen: string;
  private enCurso = 0;
  private readonly enEspera: (() => void)[] = [];

  constructor(config: ConfigService<Configuracion, true>) {
    this.imagen = config.get('DOCKER_IMAGEN_JAVA', { infer: true });
  }

  /** Al arrancar, comprueba Docker y descarga la imagen en segundo plano si falta. */
  onModuleInit() {
    void this.docker(['image', 'inspect', this.imagen], '', 10_000).then((r) => {
      if (r.codigoSalida === 0) {
        this.logger.log(`Verificación de código Java activa (imagen ${this.imagen}).`);
        return;
      }
      if (this.dockerNoDisponible(r)) {
        this.logger.warn('Docker no está activo: la verificación de código Java no estará disponible.');
        return;
      }
      this.logger.log(`Descargando la imagen ${this.imagen} para verificar código Java…`);
      void this.docker(['pull', this.imagen], '', 10 * 60_000).then((p) =>
        p.codigoSalida === 0
          ? this.logger.log(`Imagen ${this.imagen} lista.`)
          : this.logger.warn(`No se pudo descargar ${this.imagen}: ${p.stderr.trim().slice(0, 200)}`),
      );
    });
  }

  async verificar(ejercicio: Ejercicio, codigo: string): Promise<ResultadoCodigo> {
    const casos = ejercicio.solucion.casos ?? [];
    const marca = `@@${randomBytes(6).toString('hex')}@@`;
    const programa = construirProgramaJava(codigo, casos, marca);

    await this.turno();
    try {
      const ejecucion = await this.ejecutarEnContenedor(programa);
      if (this.dockerNoDisponible(ejecucion)) {
        throw new ServiceUnavailableException(
          'La verificación de código no está disponible en este momento. Trabaja el ejercicio con el tutor.',
        );
      }
      return interpretarEjecucion(ejecucion, casos, marca, codigo);
    } finally {
      this.liberarTurno();
    }
  }

  /** Docker responde y la imagen de Java ya está descargada. */
  async estaDisponible(): Promise<boolean> {
    return (await this.docker(['image', 'inspect', this.imagen], '', 5_000)).codigoSalida === 0;
  }

  /** CU22: ejecuta un fragmento dentro de main() y devuelve lo que imprime, o null si falla. */
  async obtenerSalida(fragmento: string): Promise<string | null> {
    await this.turno();
    try {
      const r = await this.ejecutarEnContenedor(
        `public class Main {\n  public static void main(String[] args) {\n${fragmento}\n  }\n}\n`,
      );
      return r.codigoSalida === 0 && !r.tiempoAgotado ? r.stdout.trim() : null;
    } finally {
      this.liberarTurno();
    }
  }

  private ejecutarEnContenedor(programa: string): Promise<Ejecucion> {
    const nombre = `tutor-java-${randomBytes(6).toString('hex')}`;
    return this.docker(
      [
        'run', '--rm', '-i', '--name', nombre,
        '--network', 'none',
        '--memory', '256m', '--memory-swap', '256m',
        '--cpus', '1', '--pids-limit', '128',
        '--read-only', '--tmpfs', '/tmp:rw,exec,size=32m',
        '--cap-drop', 'ALL', '--security-opt', 'no-new-privileges',
        '--user', '65534:65534',
        this.imagen,
        'sh', '-c',
        'cat > /tmp/Main.java && exec java -XX:-UsePerfData -XX:TieredStopAtLevel=1 -Xmx128m -Xss1m /tmp/Main.java',
      ],
      programa,
      TIEMPO_MAXIMO_MS,
      () => void this.docker(['rm', '-f', nombre], '', 10_000),
    );
  }

  /** Ejecuta el CLI de docker con entrada por stdin, límite de tiempo y de tamaño de salida. */
  private docker(
    args: string[],
    entrada: string,
    tiempoMaximoMs: number,
    alAgotarTiempo?: () => void,
  ): Promise<Ejecucion> {
    return new Promise((resolver) => {
      let stdout = '';
      let stderr = '';
      let tiempoAgotado = false;
      const proceso = spawn('docker', args, { windowsHide: true });

      const temporizador = setTimeout(() => {
        tiempoAgotado = true;
        alAgotarTiempo?.();
        proceso.kill();
      }, tiempoMaximoMs);

      proceso.stdout.on('data', (d: Buffer) => {
        if (stdout.length < SALIDA_MAXIMA) stdout += d.toString('utf8');
      });
      proceso.stderr.on('data', (d: Buffer) => {
        if (stderr.length < SALIDA_MAXIMA) stderr += d.toString('utf8');
      });
      proceso.on('error', (error) => {
        clearTimeout(temporizador);
        resolver({ stdout, stderr: `${stderr}\n${error.message}`, codigoSalida: null, tiempoAgotado });
      });
      proceso.on('close', (codigoSalida) => {
        clearTimeout(temporizador);
        resolver({ stdout, stderr, codigoSalida, tiempoAgotado });
      });
      proceso.stdin.on('error', () => undefined);
      proceso.stdin.end(entrada);
    });
  }

  private dockerNoDisponible(e: Ejecucion): boolean {
    return (
      e.codigoSalida === null && !e.tiempoAgotado
    ) || /failed to connect to the docker API|Cannot connect to the Docker daemon|ENOENT|error during connect/i.test(e.stderr);
  }

  /** Limita las ejecuciones simultáneas para no saturar la PC durante la feria. */
  private async turno(): Promise<void> {
    if (this.enCurso < EJECUCIONES_SIMULTANEAS) {
      this.enCurso++;
      return;
    }
    await new Promise<void>((listo) => this.enEspera.push(listo));
    this.enCurso++;
  }

  private liberarTurno() {
    this.enCurso--;
    this.enEspera.shift()?.();
  }
}
