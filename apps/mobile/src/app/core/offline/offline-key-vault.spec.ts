import { webcrypto } from 'node:crypto';
import { TestBed } from '@angular/core/testing';
import { indexedDB } from 'fake-indexeddb';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  OfflineKeyVault,
  OfflineVaultError,
  VAULT_CRYPTO,
  VAULT_INDEXED_DB,
  VAULT_KDF_ITERATIONS,
  VAULT_SECURE_CONTEXT,
  type KeySnapshot,
} from './offline-key-vault';

const snapshot: KeySnapshot = {
  ownerId: 'cliente-1',
  sincronizadoEn: '2026-12-02T20:00:00.000Z',
  keys: [{ productoId: 'juego-1', nombreProducto: 'Juego de prueba', clave: 'ABCD-EFGH-IJKL' }],
};

describe('OfflineKeyVault', () => {
  let vault: OfflineKeyVault;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: VAULT_INDEXED_DB, useValue: indexedDB },
        { provide: VAULT_CRYPTO, useValue: webcrypto as unknown as Crypto },
        { provide: VAULT_SECURE_CONTEXT, useValue: true },
        { provide: VAULT_KDF_ITERATIONS, useValue: 1_000 },
      ],
    });
    vault = TestBed.inject(OfflineKeyVault);
  });

  afterEach(async () => {
    await vault.clear();
    TestBed.resetTestingModule();
  });

  it('encrypts the snapshot, unlocks it with the local phrase, and rejects a wrong phrase', async () => {
    await vault.inspect();
    await vault.create('frase local de prueba', snapshot);
    expect(vault.metadata()?.cantidadKeys).toBe(1);
    expect(vault.snapshot()).toEqual(snapshot);

    const rawRecord = await readStoredRecord();
    expect(JSON.stringify(rawRecord)).not.toContain(snapshot.keys[0].clave);
    expect(rawRecord.ciphertext).not.toBe('');

    vault.lock();
    expect(vault.snapshot()).toBeNull();
    await expect(vault.unlock('frase incorrecta')).rejects.toMatchObject<Partial<OfflineVaultError>>({ code: 'PASSPHRASE' });
    await expect(vault.unlock('frase local de prueba')).resolves.toEqual(snapshot);
  });

  it('updates a library with a fresh encryption nonce', async () => {
    await vault.inspect();
    await vault.create('frase local de prueba', snapshot);
    const before = await readStoredRecord();
    const updated: KeySnapshot = { ...snapshot, keys: [...snapshot.keys, { productoId: 'juego-2', nombreProducto: 'Otro juego', clave: 'MNOP-QRST-UVWX' }] };
    await vault.update(updated);
    const after = await readStoredRecord();

    expect(after.iv).not.toBe(before.iv);
    expect(after.ciphertext).not.toContain('MNOP-QRST-UVWX');
    expect(vault.metadata()?.cantidadKeys).toBe(2);
    expect(vault.snapshot()).toEqual(updated);
  });

  it('refuses to create the offline vault without a secure context', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        { provide: VAULT_INDEXED_DB, useValue: indexedDB },
        { provide: VAULT_CRYPTO, useValue: webcrypto as unknown as Crypto },
        { provide: VAULT_SECURE_CONTEXT, useValue: false },
      ],
    });
    vault = TestBed.inject(OfflineKeyVault);

    expect(await vault.inspect()).toBeNull();
    await expect(vault.create('frase local de prueba', snapshot)).rejects.toMatchObject<Partial<OfflineVaultError>>({ code: 'UNAVAILABLE' });
  });
});

function readStoredRecord(): Promise<{ salt: string; iv: string; ciphertext: string }> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('gamestore-offline-vault', 1);
    request.onsuccess = () => {
      const db = request.result;
      const read = db.transaction('vaults', 'readonly').objectStore('vaults').get('primary');
      read.onsuccess = () => { db.close(); resolve(read.result); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
    request.onerror = () => reject(request.error);
  });
}
