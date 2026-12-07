export interface AppEnvironment extends Record<string, unknown> {
    PORT: number;
    DATABASE_URL: string;
    PERSISTENCE_ADAPTER: 'memory' | 'prisma';
    JWT_SECRET: string;
    JWT_EXPIRES_IN: string;
    FRONTEND_ORIGIN: string;
    FRONTEND_ORIGINS: string[];
    UPLOADS_DIR: string;
    SEED_ADMIN_NAME: string;
    SEED_ADMIN_EMAIL: string;
    SEED_ADMIN_PASSWORD: string;
    SEED_CLIENT_NAME: string;
    SEED_CLIENT_EMAIL: string;
    SEED_CLIENT_PASSWORD: string;
}

function requiredText(values: Record<string, unknown>, name: string): string {
    const value = values[name];
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new Error(`Falta configurar la variable ${name}.`);
    }
    return value.trim();
}

export function validateEnvironment(values: Record<string, unknown>): AppEnvironment {
    const port = Number(values.PORT ?? 3000);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error('PORT debe ser un entero entre 1 y 65535.');
    }

    const databaseUrl = requiredText(values, 'DATABASE_URL');
    if (!databaseUrl.startsWith('file:')) {
        throw new Error('DATABASE_URL debe apuntar a un archivo SQLite con el prefijo file:.');
    }
    const persistenceAdapter = String(values.PERSISTENCE_ADAPTER ?? 'prisma').toLowerCase();
    if (persistenceAdapter !== 'memory' && persistenceAdapter !== 'prisma') {
        throw new Error('PERSISTENCE_ADAPTER debe ser memory o prisma.');
    }

    const jwtSecret = requiredText(values, 'JWT_SECRET');
    if (Buffer.byteLength(jwtSecret, 'utf8') < 32) {
        throw new Error('JWT_SECRET debe tener al menos 32 bytes.');
    }

    const originsRaw = typeof values.FRONTEND_ORIGINS === 'string' && values.FRONTEND_ORIGINS.trim()
        ? values.FRONTEND_ORIGINS
        : requiredText(values, 'FRONTEND_ORIGIN');
    const frontendOrigins = originsRaw.split(',').map((origin) => origin.trim()).filter(Boolean);
    if (frontendOrigins.length === 0) throw new Error('Configura al menos un origen web permitido.');
    for (const origin of frontendOrigins) {
        let parsedOrigin: URL;
        try {
            parsedOrigin = new URL(origin);
        } catch {
            throw new Error(`El origen permitido ${origin} no es una URL HTTP o HTTPS válida.`);
        }
        if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin) {
            throw new Error(`El origen permitido ${origin} debe contener solo protocolo y host, sin ruta ni comodines.`);
        }
    }

    const adminEmail = requiredText(values, 'SEED_ADMIN_EMAIL');
    const clientEmail = requiredText(values, 'SEED_CLIENT_EMAIL');
    if (!/^\S+@\S+\.\S+$/.test(adminEmail) || !/^\S+@\S+\.\S+$/.test(clientEmail)) {
        throw new Error('Los correos de semilla deben tener un formato válido.');
    }

    const adminPassword = requiredText(values, 'SEED_ADMIN_PASSWORD');
    const clientPassword = requiredText(values, 'SEED_CLIENT_PASSWORD');
    if (adminPassword.length < 12 || clientPassword.length < 12) {
        throw new Error('Las contraseñas locales de semilla deben tener al menos 12 caracteres.');
    }

    return {
        ...values,
        PORT: port,
        DATABASE_URL: databaseUrl,
        PERSISTENCE_ADAPTER: persistenceAdapter,
        JWT_SECRET: jwtSecret,
        JWT_EXPIRES_IN: requiredText(values, 'JWT_EXPIRES_IN'),
        FRONTEND_ORIGIN: frontendOrigins[0]!,
        FRONTEND_ORIGINS: [...new Set(frontendOrigins)],
        UPLOADS_DIR: typeof values.UPLOADS_DIR === 'string' && values.UPLOADS_DIR.trim()
            ? values.UPLOADS_DIR.trim()
            : 'uploads',
        SEED_ADMIN_NAME: requiredText(values, 'SEED_ADMIN_NAME'),
        SEED_ADMIN_EMAIL: adminEmail,
        SEED_ADMIN_PASSWORD: adminPassword,
        SEED_CLIENT_NAME: requiredText(values, 'SEED_CLIENT_NAME'),
        SEED_CLIENT_EMAIL: clientEmail,
        SEED_CLIENT_PASSWORD: clientPassword,
    };
}
