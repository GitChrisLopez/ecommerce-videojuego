import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { verificarContratos } from './repository.contract.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const databaseFile = `api-integration-${process.pid}.db`;
const databaseUrl = `file:./${databaseFile}`;
const jwtSecret = 'integration-test-signing-secret-32-bytes-minimum';
const adminEmail = 'admin-integration@example.test';
const adminPassword = 'integration-admin-password-123';
const clientEmail = 'client-integration@example.test';
const clientPassword = 'integration-client-password-123';
const port = await puertoLibre();
const uploadsDirectory = path.join(tmpdir(), `ecommerce-videojuego-uploads-${process.pid}`);
const env = {
    ...process.env,
    DATABASE_URL: databaseUrl,
    PERSISTENCE_ADAPTER: 'prisma',
    JWT_SECRET: jwtSecret,
    JWT_EXPIRES_IN: '60m',
    FRONTEND_ORIGIN: 'http://localhost:5173',
    FRONTEND_ORIGINS: 'http://localhost:5173,http://localhost:4200,http://localhost:4201,http://localhost:4300',
    UPLOADS_DIR: uploadsDirectory,
    PORT: String(port),
    SEED_ADMIN_NAME: 'Admin de integración',
    SEED_ADMIN_EMAIL: adminEmail,
    SEED_ADMIN_PASSWORD: adminPassword,
    SEED_CLIENT_NAME: 'Cliente de integración',
    SEED_CLIENT_EMAIL: clientEmail,
    SEED_CLIENT_PASSWORD: clientPassword,
};
const dbPath = path.join(root, 'prisma', databaseFile);
let api;
let salidaApi = '';

function puertoLibre() {
    return new Promise((resolve, reject) => {
        const servidor = createServer();
        servidor.once('error', reject);
        servidor.listen(0, '127.0.0.1', () => {
            const direccion = servidor.address();
            if (!direccion || typeof direccion === 'string') return reject(new Error('No se pudo elegir un puerto de prueba.'));
            servidor.close((error) => error ? reject(error) : resolve(direccion.port));
        });
    });
}

function ejecutarPrisma(...argumentos) {
    const resultado = spawnSync(process.execPath, ['scripts/prisma.mjs', ...argumentos], {
        cwd: root,
        env,
        encoding: 'utf8',
    });
    if (resultado.status !== 0) throw new Error(`${resultado.stdout}\n${resultado.stderr}`);
    return `${resultado.stdout}\n${resultado.stderr}`;
}

async function esperarApi() {
    const destino = `http://127.0.0.1:${port}`;
    for (let intento = 0; intento < 60; intento++) {
        if (api.exitCode !== null) throw new Error(`La API terminó antes de iniciar.\n${salidaApi}`);
        try {
            const response = await fetch(`${destino}/docs-json`);
            if (response.ok) return destino;
        } catch {
            await new Promise((resolve) => setTimeout(resolve, 250));
        }
    }
    throw new Error(`La API no inició a tiempo.\n${salidaApi}`);
}

async function pedir(base, ruta, { metodo = 'GET', token, body, headers = {} } = {}) {
    const response = await fetch(`${base}${ruta}`, {
        method: metodo,
        headers: {
            ...(body === undefined ? {} : { 'content-type': 'application/json' }),
            ...(token ? { authorization: `Bearer ${token}` } : {}),
            ...headers,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const contenido = response.status === 204 ? null : await response.json();
    return { response, contenido };
}

async function autenticar(base, correo, password) {
    const { response, contenido } = await pedir(base, '/auth/login', { metodo: 'POST', body: { correo, password } });
    assert.equal(response.status, 201);
    assert.equal(contenido.success, true);
    return contenido.data;
}

try {
    if (existsSync(dbPath)) rmSync(dbPath);
    ejecutarPrisma('migrate', 'deploy');
    ejecutarPrisma('db', 'seed');
    const baseTemporal = new PrismaClient({ datasourceUrl: `file:${dbPath.replace(/\\/g, '/')}` });
    try {
        await baseTemporal.keyDigital.update({
            where: { clave: 'DEMO-AVENTURA-001' },
            data: { estado: 'RETIRADA' },
        });
    } finally {
        await baseTemporal.$disconnect();
    }
    ejecutarPrisma('db', 'seed');

    const database = new PrismaClient({ datasourceUrl: `file:${dbPath.replace(/\\/g, '/')}` });
    try {
        assert.equal(await database.usuario.count(), 2, 'la semilla repetida no duplica usuarios');
        assert.equal(await database.producto.count(), 12, 'la semilla deja 12 juegos variados para probar el catálogo');
        assert.ok(await database.keyDigital.count() >= 15, 'la semilla deja keys de prueba');
        assert.equal((await database.keyDigital.findUniqueOrThrow({ where: { clave: 'DEMO-AVENTURA-001' } })).estado, 'RETIRADA', 'la semilla repetida no reactiva keys ya vendidas o retiradas');
        const cuenta = await database.usuario.findUniqueOrThrow({ where: { correo: adminEmail } });
        assert.notEqual(cuenta.passwordHash, adminPassword);
        assert.equal(await bcrypt.compare(adminPassword, cuenta.passwordHash), true);
        await verificarContratos(database);
    } finally {
        await database.$disconnect();
    }

    api = spawn(process.execPath, ['dist/main.js'], { cwd: root, env, windowsHide: true });
    api.stdout.setEncoding('utf8').on('data', (parte) => { salidaApi += parte; });
    api.stderr.setEncoding('utf8').on('data', (parte) => { salidaApi += parte; });
    const base = await esperarApi();

    const docs = await fetch(`${base}/docs`);
    assert.equal(docs.status, 200, 'Swagger UI se puede abrir');
    const especificacion = await (await fetch(`${base}/docs-json`)).json();
    assert.ok(especificacion.paths['/orders']);
    assert.ok(especificacion.paths['/products']);
    assert.ok(especificacion.components.schemas.RegistroDto.properties.password, 'Swagger documenta el DTO de registro');
    assert.ok(especificacion.paths['/users'].get.security?.length, 'Swagger marca las rutas protegidas con Bearer');

    const permitido = await pedir(base, '/users', {
        metodo: 'OPTIONS',
        headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Method': 'GET' },
    });
    assert.equal(permitido.response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    for (const origin of ['http://localhost:4200', 'http://localhost:4201', 'http://localhost:4300']) {
        const front = await pedir(base, '/users', { metodo: 'OPTIONS', headers: { Origin: origin, 'Access-Control-Request-Method': 'GET' } });
        assert.equal(front.response.headers.get('access-control-allow-origin'), origin, `CORS permite ${origin}`);
    }
    const rechazado = await pedir(base, '/users', {
        metodo: 'OPTIONS',
        headers: { Origin: 'https://otro-origen.example', 'Access-Control-Request-Method': 'GET' },
    });
    assert.notEqual(rechazado.response.headers.get('access-control-allow-origin'), 'https://otro-origen.example');

    const sinCredencial = await pedir(base, '/users');
    assert.equal(sinCredencial.response.status, 401);
    assert.equal(sinCredencial.contenido.success, false);
    assert.equal(sinCredencial.contenido.error.code, 'UNAUTHORIZED');

    const intentoRol = await pedir(base, '/auth/register', {
        metodo: 'POST',
        body: { nombre: 'Intento admin', correo: 'escalation@example.test', telefono: '+526441112233', password: 'password-valid-123', rol: 'ADMINISTRADOR' },
    });
    assert.equal(intentoRol.response.status, 400, 'el registro rechaza campos desconocidos y no permite elegir rol');

    const registro = await pedir(base, '/auth/register', {
        metodo: 'POST',
        body: { nombre: 'Cliente API', correo: 'cliente-api@example.test', telefono: '+526441112234', password: 'password-cliente-api-123' },
    });
    assert.equal(registro.response.status, 201);
    assert.equal(registro.contenido.data.usuario.rol, 'CLIENTE');
    assert.equal(Object.hasOwn(registro.contenido.data.usuario, 'passwordHash'), false);
    const credencialCliente = registro.contenido.data;
    const claims = jwt.decode(credencialCliente.accessToken);
    assert.ok(claims.exp - claims.iat >= 3599 && claims.exp - claims.iat <= 3600);

    const databaseAuth = new PrismaClient({ datasourceUrl: `file:${dbPath.replace(/\\/g, '/')}` });
    try {
        const cuenta = await databaseAuth.usuario.findUniqueOrThrow({ where: { correo: 'cliente-api@example.test' } });
        assert.notEqual(cuenta.passwordHash, 'password-cliente-api-123');
        assert.equal(await bcrypt.compare('password-cliente-api-123', cuenta.passwordHash), true);
    } finally {
        await databaseAuth.$disconnect();
    }

    const tokenAlterado = `${credencialCliente.accessToken.slice(0, -1)}${credencialCliente.accessToken.endsWith('a') ? 'b' : 'a'}`;
    assert.equal((await pedir(base, '/users/me', { token: tokenAlterado })).response.status, 401);
    const tokenVencido = jwt.sign({ sub: credencialCliente.usuario.id }, jwtSecret, { expiresIn: '-1s' });
    assert.equal((await pedir(base, '/users/me', { token: tokenVencido })).response.status, 401);
    const denegado = await pedir(base, '/users', { token: credencialCliente.accessToken });
    assert.equal(denegado.response.status, 403);
    assert.equal(denegado.contenido.error.code, 'FORBIDDEN');

    const admin = await autenticar(base, adminEmail, adminPassword);
    const permitidoAdmin = await pedir(base, '/users', { token: admin.accessToken });
    assert.equal(permitidoAdmin.response.status, 200);
    assert.equal(permitidoAdmin.contenido.success, true);
    assert.equal(Object.hasOwn(permitidoAdmin.contenido.data[0], 'passwordHash'), false);
    assert.equal((await pedir(base, '/admin/summary', { token: admin.accessToken })).response.status, 200);
    assert.equal((await pedir(base, '/products/admin', { token: credencialCliente.accessToken })).response.status, 403, 'el catálogo administrativo requiere rol administrador');
    assert.equal((await pedir(base, '/products/admin', { token: admin.accessToken })).response.status, 200);
    assert.equal((await pedir(base, '/products/admin/no-existe', { token: admin.accessToken })).response.status, 404);

    const deniedUploadForm = new FormData();
    deniedUploadForm.append('file', new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }), 'portada.png');
    const deniedUpload = await fetch(`${base}/uploads/images`, { method: 'POST', headers: { authorization: `Bearer ${credencialCliente.accessToken}` }, body: deniedUploadForm });
    assert.equal(deniedUpload.status, 403, 'solo administración puede subir imágenes');
    const anonymousUploadForm = new FormData();
    anonymousUploadForm.append('file', new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }), 'portada.png');
    const anonymousUpload = await fetch(`${base}/uploads/images`, { method: 'POST', body: anonymousUploadForm });
    assert.equal(anonymousUpload.status, 401);

    const imageBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/a1cAAAAASUVORK5CYII=', 'base64');
    const uploadForm = new FormData();
    uploadForm.append('file', new Blob([imageBytes], { type: 'image/png' }), 'portada.png');
    const uploaded = await fetch(`${base}/uploads/images`, { method: 'POST', headers: { authorization: `Bearer ${admin.accessToken}` }, body: uploadForm });
    assert.equal(uploaded.status, 201, 'administrador sube una imagen');
    const uploadedBody = await uploaded.json();
    assert.equal(uploadedBody.success, true);
    const servedImage = await fetch(uploadedBody.data.url);
    assert.equal(servedImage.status, 200, 'la imagen subida se puede consultar desde su URL pública');
    assert.equal(servedImage.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await servedImage.arrayBuffer()), imageBytes);

    const invalidImageForm = new FormData();
    invalidImageForm.append('file', new Blob(['not an image'], { type: 'text/plain' }), 'not-image.txt');
    const invalidImage = await fetch(`${base}/uploads/images`, { method: 'POST', headers: { authorization: `Bearer ${admin.accessToken}` }, body: invalidImageForm });
    assert.equal(invalidImage.status, 400, 'el endpoint rechaza formatos de archivo no permitidos');
    const tooLargeForm = new FormData();
    tooLargeForm.append('file', new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: 'image/png' }), 'grande.png');
    const tooLarge = await fetch(`${base}/uploads/images`, { method: 'POST', headers: { authorization: `Bearer ${admin.accessToken}` }, body: tooLargeForm });
    assert.equal(tooLarge.status, 413, 'el endpoint rechaza imágenes mayores a 5 MB');

    const productoNuevo = await pedir(base, '/products', {
        metodo: 'POST', token: admin.accessToken,
        body: {
            nombre: 'Juego creado desde administración',
            descripcion: 'Producto de integración para verificar el ciclo de catálogo.',
            precioCentavos: 1599,
            umbralStockBajo: 1,
            activo: true,
            imagenes: [uploadedBody.data.url],
            clasificacionEdad: { sistema: 'PEGI', valor: '12' },
            categoriaIds: [],
            generoIds: [],
        },
    });
    assert.equal(productoNuevo.response.status, 201);
    const productoId = productoNuevo.contenido.data.id;
    assert.equal((await pedir(base, '/inventory/adjustments', {
        metodo: 'POST', token: admin.accessToken,
        body: { productoId, variacion: 1, motivo: 'STOCK', clavesNuevas: ['PANEL-TEST-0001'] },
    })).response.status, 201);
    const storefrontNuevo = await pedir(base, '/products');
    assert.ok(storefrontNuevo.contenido.data.elementos.some((product) => product.id === productoId));
    assert.equal((await pedir(base, `/products/admin/${productoId}`, { token: admin.accessToken })).response.status, 200);
    assert.equal((await pedir(base, `/products/${productoId}`, { metodo: 'PATCH', token: admin.accessToken, body: { nombre: 'Juego editado desde administración' } })).response.status, 200);
    const storefrontEditado = await pedir(base, '/products?texto=editado%20desde%20administraci%C3%B3n');
    assert.ok(storefrontEditado.contenido.data.elementos.some((product) => product.id === productoId && product.nombre === 'Juego editado desde administración'));
    assert.equal((await pedir(base, `/products/${productoId}`, { metodo: 'PATCH', token: admin.accessToken, body: { activo: false } })).response.status, 200);
    const storefrontDesactivado = await pedir(base, '/products?texto=editado%20desde%20administraci%C3%B3n');
    assert.equal(storefrontDesactivado.contenido.data.elementos.some((product) => product.id === productoId), false);

    const malformed = await pedir(base, '/products?limite=no');
    assert.equal(malformed.response.status, 400);
    assert.equal(malformed.contenido.success, false);
    assert.equal((await pedir(base, '/products/not-a-game')).response.status, 404);

    const usuario = credencialCliente.usuario;
    const metodo = await pedir(base, '/payment-methods', { metodo: 'POST', token: credencialCliente.accessToken, body: { nombre: 'Simulación local' } });
    assert.equal(metodo.response.status, 201);
    const metodoPagoId = metodo.contenido.data.id;

    const sinKeys = await pedir(base, '/cart/items', {
        metodo: 'POST', token: credencialCliente.accessToken,
        body: { productoId: 'seed-juego-sin-keys', cantidad: 1 },
    });
    assert.equal(sinKeys.response.status, 409);
    assert.equal(sinKeys.contenido.error.code, 'BUSINESS_RULE_CONFLICT');

    const resenaSinCompra = await pedir(base, '/reviews', {
        metodo: 'POST', token: credencialCliente.accessToken,
        body: { productoId: 'seed-juego-aventura', calificacion: 5, comentario: 'Todavía no lo compro.' },
    });
    assert.equal(resenaSinCompra.response.status, 409);

    const agregado = await pedir(base, '/cart/items', {
        metodo: 'POST', token: credencialCliente.accessToken,
        body: { productoId: 'seed-juego-aventura', cantidad: 1 },
    });
    assert.equal(agregado.response.status, 201);
    assert.equal(agregado.contenido.data.subtotalCentavos, 2499);
    const compra = await pedir(base, '/orders', {
        metodo: 'POST', token: credencialCliente.accessToken, body: { metodoPagoId },
    });
    assert.equal(compra.response.status, 201);
    assert.equal(compra.contenido.data.orden.estado, 'COMPLETADA');
    assert.equal(compra.contenido.data.keysAsignadas.length, 1);
    assert.equal((await pedir(base, '/payments', { token: credencialCliente.accessToken })).contenido.data.length, 1);

    const resena = await pedir(base, '/reviews', {
        metodo: 'POST', token: credencialCliente.accessToken,
        body: { productoId: 'seed-juego-aventura', calificacion: 5, comentario: 'Compra de prueba verificada.' },
    });
    assert.equal(resena.response.status, 201);

    const ajuste = await pedir(base, '/inventory/adjustments', {
        metodo: 'POST', token: admin.accessToken,
        body: { productoId: 'seed-juego-aventura', variacion: -9, motivo: 'MERMA' },
    });
    assert.equal(ajuste.response.status, 201);
    const carritoUltimaKey = await pedir(base, '/cart/items', {
        metodo: 'POST', token: credencialCliente.accessToken,
        body: { productoId: 'seed-juego-aventura', cantidad: 1 },
    });
    assert.equal(carritoUltimaKey.response.status, 201);
    const comprasEnCarrera = await Promise.all([1, 2].map(() => pedir(base, '/orders', {
        metodo: 'POST', token: credencialCliente.accessToken, body: { metodoPagoId },
    })));
    const codigosCarrera = comprasEnCarrera.map(({ response }) => response.status).sort();
    assert.deepEqual(codigosCarrera, [201, 409], 'solo un checkout puede adquirir la última key');

    await new Promise((resolve) => setTimeout(resolve, 100));
    assert.match(salidaApi, /GET \/users 401 [\d.]+ms/, 'el log incluye estado y duración');
    assert.doesNotMatch(salidaApi, /password-cliente-api-123|integration-admin-password-123|Bearer\s+[A-Za-z0-9._-]+/);
    console.log('Pruebas de integración API, autenticación, permisos, CORS, Swagger y concurrencia: correctas.');
} finally {
    if (api && api.exitCode === null) {
        api.kill('SIGTERM');
        await new Promise((resolve) => api.once('exit', resolve));
    }
    for (const sufijo of ['', '-journal', '-shm', '-wal']) {
        const target = `${dbPath}${sufijo}`;
        if (existsSync(target)) rmSync(target);
    }
    rmSync(uploadsDirectory, { recursive: true, force: true });
}
