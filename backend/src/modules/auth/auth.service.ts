import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { UsuarioSesion } from '../../common/decorators/index.js';
import { NivelEducativo, Rol } from '../../common/enums/index.js';
import {
  generarCodigoAula,
  generarToken,
  hashearClave,
  hashToken,
  verificarClave,
} from '../../common/utils/seguridad.js';
import {
  CrearAulaDto,
  IngresoDocenteDto,
  IngresoEstudianteDto,
  RegistroDocenteDto,
} from './dto/auth.dto.js';
import { Aula } from './entities/aula.entity.js';
import { Usuario } from './entities/usuario.entity.js';

export interface RespuestaSesion {
  token: string;
  usuario: UsuarioSesion & { nivelEducativo: NivelEducativo | null };
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    @InjectRepository(Aula) private readonly aulas: Repository<Aula>,
  ) {}

  // ---------- CU1: ingreso de estudiantes ----------

  async ingresarEstudiante(dto: IngresoEstudianteDto): Promise<RespuestaSesion> {
    const aula = await this.aulas.findOneBy({ codigo: dto.codigoAula.trim().toUpperCase() });
    if (!aula) throw new NotFoundException('Código de aula no válido');

    const nombre = dto.nombre.trim();
    // Si el alias ya existe en el aula, se retoma ese perfil (continúa su progreso).
    const estudiante =
      (await this.usuarios.findOne({
        where: { nombre, aula: { id: aula.id }, rol: Rol.ESTUDIANTE },
        relations: { aula: true },
      })) ?? this.usuarios.create({ nombre, rol: Rol.ESTUDIANTE, aula });

    return this.abrirSesion(estudiante);
  }

  // ---------- Docentes ----------

  async registrarDocente(dto: RegistroDocenteDto): Promise<RespuestaSesion> {
    const usuario = dto.usuario.toLowerCase();
    if (await this.usuarios.existsBy({ usuario })) {
      throw new ConflictException('Ese usuario ya está registrado');
    }
    const docente = this.usuarios.create({
      nombre: dto.nombre.trim(),
      usuario,
      rol: Rol.DOCENTE,
      claveHash: hashearClave(dto.clave),
    });
    return this.abrirSesion(docente);
  }

  async ingresarDocente(dto: IngresoDocenteDto): Promise<RespuestaSesion> {
    const docente = await this.usuarios.findOne({
      where: { usuario: dto.usuario.toLowerCase(), rol: Rol.DOCENTE },
      select: { id: true, nombre: true, rol: true, nivelEducativo: true, claveHash: true },
    });
    if (!docente?.claveHash || !verificarClave(dto.clave, docente.claveHash)) {
      throw new UnauthorizedException('Usuario o clave incorrectos');
    }
    return this.abrirSesion(docente);
  }

  // ---------- CU3: perfil ----------

  async actualizarNivel(usuarioId: number, nivelEducativo: NivelEducativo) {
    await this.usuarios.update(usuarioId, { nivelEducativo });
    return this.perfil(usuarioId);
  }

  async perfil(usuarioId: number) {
    const usuario = await this.usuarios.findOne({
      where: { id: usuarioId },
      relations: { aula: true },
    });
    if (!usuario) throw new NotFoundException('Usuario no encontrado');
    return usuario;
  }

  async cerrarSesion(usuarioId: number): Promise<void> {
    await this.usuarios.update(usuarioId, { tokenHash: null });
  }

  // ---------- CU2: aulas del docente ----------

  async crearAula(docenteId: number, dto: CrearAulaDto): Promise<Aula> {
    for (let intento = 0; intento < 5; intento++) {
      const codigo = generarCodigoAula();
      if (await this.aulas.existsBy({ codigo })) continue;
      return this.aulas.save(
        this.aulas.create({ nombre: dto.nombre.trim(), codigo, docente: { id: docenteId } }),
      );
    }
    throw new ConflictException('No se pudo generar un código único, intenta de nuevo');
  }

  listarAulas(docenteId: number): Promise<Aula[]> {
    return this.aulas.find({
      where: { docente: { id: docenteId } },
      order: { creadoEn: 'DESC' },
    });
  }

  /** Verifica que el aula pertenezca al docente (lo usan Auth y Docente). */
  async obtenerAulaDelDocente(docenteId: number, aulaId: number): Promise<Aula> {
    const aula = await this.aulas.findOneBy({ id: aulaId, docente: { id: docenteId } });
    if (!aula) throw new NotFoundException('Aula no encontrada');
    return aula;
  }

  /** CU25: estudiantes del aula, incluidos los que aún no respondieron (para el reporte). */
  estudiantesDeAula(aulaId: number): Promise<Usuario[]> {
    return this.usuarios.find({
      where: { aula: { id: aulaId }, rol: Rol.ESTUDIANTE },
      order: { nombre: 'ASC' },
    });
  }

  // ---------- CU4: validación de sesión (SesionGuard) ----------

  async validarToken(token: string): Promise<UsuarioSesion | null> {
    const usuario = await this.usuarios.findOne({
      where: { tokenHash: hashToken(token) },
      relations: { aula: true },
    });
    return usuario ? this.aSesion(usuario) : null;
  }

  // ---------- Internos ----------

  private async abrirSesion(usuario: Usuario): Promise<RespuestaSesion> {
    const token = generarToken();
    usuario.tokenHash = hashToken(token);
    const guardado = await this.usuarios.save(usuario);
    return {
      token,
      usuario: { ...this.aSesion(guardado), nivelEducativo: guardado.nivelEducativo ?? null },
    };
  }

  private aSesion(usuario: Usuario): UsuarioSesion {
    return {
      id: usuario.id,
      nombre: usuario.nombre,
      rol: usuario.rol,
      aulaId: usuario.aula?.id ?? null,
    };
  }
}
