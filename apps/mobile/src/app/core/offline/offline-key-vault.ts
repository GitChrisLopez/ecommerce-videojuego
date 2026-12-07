import { InjectionToken, Injectable, inject, signal } from '@angular/core';

const DATABASE_NAME = 'gamestore-offline-vault';
const STORE_NAME = 'vaults';
const RECORD_ID = 'primary';
const VAULT_VERSION = 1;

export interface LocalKey {
  productoId: string;
  nombreProducto: string;
  clave: string;
}

export interface KeySnapshot {
  ownerId: string;
  sincronizadoEn: string;
  keys: LocalKey[];
}

export interface VaultMetadata {
  sincronizadoEn: string;
  cantidadKeys: number;
}

interface VaultRecord {
  id: typeof RECORD_ID;
  version: typeof VAULT_VERSION;
  salt: string;
  iv: string;
  ciphertext: string;
  iterations: number;
  sincronizadoEn: string;
  cantidadKeys: number;
}

export type VaultErrorCode = 'UNAVAILABLE' | 'NOT_FOUND' | 'ALREADY_EXISTS' | 'LOCKED' | 'PASSPHRASE' | 'STORAGE';

export class OfflineVaultError extends Error {
  constructor(readonly code: VaultErrorCode, message: string) {
    super(message);
    this.name = 'OfflineVaultError';
  }
}

export const VAULT_INDEXED_DB = new InjectionToken<IDBFactory | null>('VAULT_INDEXED_DB', {
  providedIn: 'root',
  factory: () => typeof indexedDB === 'undefined' ? null : indexedDB,
});

export const VAULT_CRYPTO = new InjectionToken<Crypto | null>('VAULT_CRYPTO', {
  providedIn: 'root',
  factory: () => typeof globalThis.crypto === 'undefined' ? null : globalThis.crypto,
});

export const VAULT_SECURE_CONTEXT = new InjectionToken<boolean>('VAULT_SECURE_CONTEXT', {
  providedIn: 'root',
  factory: () => globalThis.isSecureContext === true,
});

export const VAULT_KDF_ITERATIONS = new InjectionToken<number>('VAULT_KDF_ITERATIONS', {
  providedIn: 'root',
  factory: () => 600_000,
});

@Injectable({ providedIn: 'root' })
export class OfflineKeyVault {
  private readonly databaseFactory = inject(VAULT_INDEXED_DB);
  private readonly crypto = inject(VAULT_CRYPTO);
  private readonly secureContext = inject(VAULT_SECURE_CONTEXT);
  private readonly iterations = inject(VAULT_KDF_ITERATIONS);
  private activeKey: CryptoKey | null = null;

  readonly availability = signal<'checking' | 'available' | 'unavailable'>('checking');
  readonly metadata = signal<VaultMetadata | null>(null);
  readonly snapshot = signal<KeySnapshot | null>(null);

  async inspect(): Promise<VaultMetadata | null> {
    if (!this.isSupported()) {
      this.availability.set('unavailable');
      this.metadata.set(null);
      return null;
    }
    try {
      const record = await this.readRecord();
      this.availability.set('available');
      const metadata = record ? { sincronizadoEn: record.sincronizadoEn, cantidadKeys: record.cantidadKeys } : null;
      this.metadata.set(metadata);
      return metadata;
    } catch {
      this.availability.set('unavailable');
      this.metadata.set(null);
      return null;
    }
  }

  async unlock(passphrase: string): Promise<KeySnapshot> {
    this.assertSupported();
    const record = await this.readRecord();
    if (!record) throw new OfflineVaultError('NOT_FOUND', 'No hay una biblioteca cifrada en este dispositivo.');
    try {
      const key = await this.deriveKey(passphrase, this.decode(record.salt), record.iterations);
      const plaintext = await this.crypto!.subtle.decrypt(
        { name: 'AES-GCM', iv: this.decode(record.iv) },
        key,
        this.decode(record.ciphertext),
      );
      const snapshot = JSON.parse(new TextDecoder().decode(plaintext)) as KeySnapshot;
      if (!isKeySnapshot(snapshot)) throw new Error('invalid snapshot');
      this.activeKey = key;
      this.snapshot.set(snapshot);
      return snapshot;
    } catch {
      this.lock();
      throw new OfflineVaultError('PASSPHRASE', 'La frase no coincide o la biblioteca local está dañada.');
    }
  }

  async create(passphrase: string, snapshot: KeySnapshot): Promise<void> {
    this.assertSupported();
    if (await this.readRecord()) throw new OfflineVaultError('ALREADY_EXISTS', 'Ya existe una biblioteca local en este dispositivo.');
    const salt = this.randomBytes(16);
    const iv = this.randomBytes(12);
    const key = await this.deriveKey(passphrase, salt, this.iterations);
    const record = await this.encryptSnapshot(snapshot, key, salt, iv, this.iterations);
    await this.writeRecord(record);
    this.activeKey = key;
    this.snapshot.set(snapshot);
    this.metadata.set({ sincronizadoEn: record.sincronizadoEn, cantidadKeys: record.cantidadKeys });
    this.availability.set('available');
  }

  async update(snapshot: KeySnapshot): Promise<void> {
    this.assertSupported();
    if (!this.activeKey) throw new OfflineVaultError('LOCKED', 'Desbloquea la biblioteca antes de sincronizar.');
    const existing = await this.readRecord();
    if (!existing) throw new OfflineVaultError('NOT_FOUND', 'La biblioteca local ya no existe.');
    const iv = this.randomBytes(12);
    const record = await this.encryptSnapshot(snapshot, this.activeKey, this.decode(existing.salt), iv, existing.iterations);
    await this.writeRecord(record);
    this.snapshot.set(snapshot);
    this.metadata.set({ sincronizadoEn: record.sincronizadoEn, cantidadKeys: record.cantidadKeys });
  }

  lock(): void {
    this.activeKey = null;
    this.snapshot.set(null);
  }

  async clear(): Promise<void> {
    this.lock();
    this.metadata.set(null);
    if (!this.databaseFactory) return;
    try {
      const db = await this.openDatabase();
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const completed = transactionDone(transaction);
      transaction.objectStore(STORE_NAME).delete(RECORD_ID);
      await completed;
      db.close();
    } catch {
      throw new OfflineVaultError('STORAGE', 'No se pudo borrar la biblioteca local de este dispositivo.');
    }
  }

  private isSupported(): boolean {
    return this.secureContext && Boolean(this.databaseFactory) && Boolean(this.crypto?.subtle && this.crypto.getRandomValues);
  }

  private assertSupported(): void {
    if (!this.isSupported()) {
      this.availability.set('unavailable');
      throw new OfflineVaultError('UNAVAILABLE', 'Este navegador no permite guardar keys cifradas. Puedes consultarlas mientras tengas conexión.');
    }
  }

  private async deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>, iterations: number): Promise<CryptoKey> {
    if (!this.crypto?.subtle) throw new OfflineVaultError('UNAVAILABLE', 'El cifrado seguro no está disponible.');
    const source = await this.crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey']);
    return this.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
      source,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt'],
    );
  }

  private async encryptSnapshot(snapshot: KeySnapshot, key: CryptoKey, salt: Uint8Array<ArrayBuffer>, iv: Uint8Array<ArrayBuffer>, iterations: number): Promise<VaultRecord> {
    const plaintext = new TextEncoder().encode(JSON.stringify(snapshot));
    const ciphertext = await this.crypto!.subtle.encrypt({ name: 'AES-GCM', iv }, key, plaintext);
    return {
      id: RECORD_ID,
      version: VAULT_VERSION,
      salt: this.encode(salt),
      iv: this.encode(iv),
      ciphertext: this.encode(new Uint8Array(ciphertext)),
      iterations,
      sincronizadoEn: snapshot.sincronizadoEn,
      cantidadKeys: snapshot.keys.length,
    };
  }

  private async openDatabase(): Promise<IDBDatabase> {
    if (!this.databaseFactory) throw new OfflineVaultError('UNAVAILABLE', 'El almacenamiento del navegador no está disponible.');
    return new Promise((resolve, reject) => {
      const request = this.databaseFactory!.open(DATABASE_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'));
      request.onblocked = () => reject(new Error('El almacenamiento local está bloqueado.'));
    });
  }

  private async readRecord(): Promise<VaultRecord | null> {
    const db = await this.openDatabase();
    try {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const done = transactionDone(transaction);
      const record = await requestResult<VaultRecord | undefined>(transaction.objectStore(STORE_NAME).get(RECORD_ID));
      await done;
      return record ?? null;
    } finally {
      db.close();
    }
  }

  private async writeRecord(record: VaultRecord): Promise<void> {
    const db = await this.openDatabase();
    try {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const done = transactionDone(transaction);
      transaction.objectStore(STORE_NAME).put(record);
      await done;
    } finally {
      db.close();
    }
  }

  private randomBytes(length: number): Uint8Array<ArrayBuffer> {
    if (!this.crypto) throw new OfflineVaultError('UNAVAILABLE', 'El cifrado seguro no está disponible.');
    const bytes = new Uint8Array(new ArrayBuffer(length));
    this.crypto.getRandomValues(bytes);
    return bytes;
  }

  private encode(bytes: Uint8Array): string {
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  }

  private decode(encoded: string): Uint8Array<ArrayBuffer> {
    const binary = atob(encoded);
    const bytes = new Uint8Array(new ArrayBuffer(binary.length));
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('La operación de almacenamiento falló.'));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('La operación de almacenamiento falló.'));
    transaction.onabort = () => reject(transaction.error ?? new Error('La operación de almacenamiento se canceló.'));
  });
}

function isKeySnapshot(value: unknown): value is KeySnapshot {
  if (typeof value !== 'object' || value === null) return false;
  const snapshot = value as Partial<KeySnapshot>;
  return typeof snapshot.ownerId === 'string'
    && typeof snapshot.sincronizadoEn === 'string'
    && Array.isArray(snapshot.keys)
    && snapshot.keys.every((key) => typeof key.productoId === 'string' && typeof key.nombreProducto === 'string' && typeof key.clave === 'string');
}
