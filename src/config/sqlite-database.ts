import { closeSync, mkdirSync, openSync } from 'node:fs';
import path from 'node:path';

export function prepararArchivoSqlite(databaseUrl: string, cwd = process.cwd()): string {
    if (!databaseUrl.startsWith('file:')) throw new Error('DATABASE_URL debe ser una ruta SQLite file:.');
    const [rutaCodificada, ...parametros] = databaseUrl.slice('file:'.length).split('?');
    if (!rutaCodificada) throw new Error('DATABASE_URL no contiene una ruta de archivo SQLite.');
    let ruta = decodeURIComponent(rutaCodificada);
    if (process.platform === 'win32' && /^\/[a-zA-Z]:[\\/]/.test(ruta)) ruta = ruta.slice(1);
    const absoluta = path.isAbsolute(ruta) ? path.resolve(ruta) : path.resolve(cwd, 'prisma', ruta);
    mkdirSync(path.dirname(absoluta), { recursive: true });
    const descriptor = openSync(absoluta, 'a');
    closeSync(descriptor);
    const urlAbsoluta = `file:${absoluta.replace(/\\/g, '/')}`;
    return parametros.length ? `${urlAbsoluta}?${parametros.join('?')}` : urlAbsoluta;
}
