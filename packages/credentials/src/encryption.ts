/**
 * Encryption Utilities
 *
 * AES-256-GCM encryption for credential storage.
 *
 * @module @membrane/credentials
 */

import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const ALGORITHM = 'aes-256-gcm' as const;
const IV_LENGTH = 12;
const AUTH_TAG_LENGTH = 16;

/**
 * Encrypted data structure
 */
export interface EncryptedData {
  readonly ciphertext: string;
  readonly iv: string;
  readonly authTag: string;
  readonly keyId: string;
}

/**
 * Encryption result
 */
export interface EncryptResult {
  readonly encryptedData: string;
  readonly iv: string;
  readonly keyId: string;
}

/**
 * Get encryption key from environment
 * Key must be 32 bytes (256 bits) base64 encoded
 */
function getEncryptionKey(keyId: string): Buffer {
  const keyEnvVar = `CREDENTIAL_KEY_${keyId.toUpperCase()}`;
  const keyBase64 = process.env[keyEnvVar];

  if (keyBase64 === undefined || keyBase64 === '') {
    throw new Error(`Missing encryption key: ${keyEnvVar}`);
  }

  const key = Buffer.from(keyBase64, 'base64');

  if (key.length !== 32) {
    throw new Error(`Invalid encryption key length: expected 32 bytes, got ${key.length.toString()}`);
  }

  return key;
}

/**
 * Encrypt plaintext using AES-256-GCM
 */
export function encrypt(plaintext: string, keyId: string): EncryptResult {
  const key = getEncryptionKey(keyId);
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, key, iv, { authTagLength: AUTH_TAG_LENGTH });

  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  // Combine ciphertext and auth tag for storage
  const combined = Buffer.concat([encrypted, authTag]);

  return {
    encryptedData: combined.toString('base64'),
    iv: iv.toString('base64'),
    keyId,
  };
}

/**
 * Decrypt ciphertext using AES-256-GCM
 */
export function decrypt(encryptedData: string, iv: string, keyId: string): string {
  const key = getEncryptionKey(keyId);
  const ivBuffer = Buffer.from(iv, 'base64');
  const combined = Buffer.from(encryptedData, 'base64');

  // Extract auth tag from end of combined buffer
  const ciphertext = combined.subarray(0, combined.length - AUTH_TAG_LENGTH);
  const authTag = combined.subarray(combined.length - AUTH_TAG_LENGTH);

  const decipher = createDecipheriv(ALGORITHM, key, ivBuffer, { authTagLength: AUTH_TAG_LENGTH });
  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]);

  return decrypted.toString('utf8');
}

/**
 * Generate a new encryption key (for key rotation)
 * Returns base64-encoded 256-bit key
 */
export function generateEncryptionKey(): string {
  return randomBytes(32).toString('base64');
}
