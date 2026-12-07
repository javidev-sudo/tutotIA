import { SetMetadata } from '@nestjs/common';
import { Rol } from '../enums/rol.enum.js';

export const ROLES = 'roles';

/** Restringe un endpoint a ciertos roles (lo aplica RolesGuard). */
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES, roles);
