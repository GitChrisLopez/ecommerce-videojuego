import 'dotenv/config';
import { closeSync, mkdirSync, openSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [comando, ...argumentos] = process.argv.slice(2);
if (!comando) {
    console.error('Uso: node scripts/prisma.mjs <generate|migrate deploy|migrate dev|db seed|migrate status>');
    process.exit(2);
}

if (comando !== 'generate') {
    const url = process.env.DATABASE_URL;
    if (!url?.startsWith('file:')) {
        console.error('DATABASE_URL debe apuntar a un archivo SQLite. Copia .env.example a .env y configura la ruta.');
        process.exit(2);
    }
    const [rutaCodificada, ...parametros] = url.slice('file:'.length).split('?');
    let ruta = decodeURIComponent(rutaCodificada ?? '');
    if (process.platform === 'win32' && /^\/[a-zA-Z]:[\\/]/.test(ruta)) ruta = ruta.slice(1);
    const absoluta = path.isAbsolute(ruta) ? path.resolve(ruta) : path.resolve(process.cwd(), 'prisma', ruta);
    mkdirSync(path.dirname(absoluta), { recursive: true });
    const descriptor = openSync(absoluta, 'a');
    closeSync(descriptor);
    process.env.DATABASE_URL = `file:${absoluta.replace(/\\/g, '/')}${parametros.length ? `?${parametros.join('?')}` : ''}`;
}

const prismaCli = fileURLToPath(new URL('../node_modules/prisma/build/index.js', import.meta.url));
const entorno = {
    ...process.env,
    PATH: `${path.resolve('node_modules/.bin')}${path.delimiter}${process.env.PATH ?? ''}`,
};
const resultado = spawnSync(process.execPath, [prismaCli, comando, ...argumentos], { stdio: 'inherit', env: entorno });
if (resultado.error) {
    console.error('No se pudo iniciar Prisma.', resultado.error.message);
    process.exit(1);
}
process.exit(resultado.status ?? 1);
