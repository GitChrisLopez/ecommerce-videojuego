import { SetMetadata } from '@nestjs/common';
import type { Rol } from '../dominio/entidades.js';

export const ROLES_METADATA = 'roles-permitidos';
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_METADATA, roles);
