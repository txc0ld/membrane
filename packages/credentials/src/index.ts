/**
 * Credentials Package
 *
 * Encrypted credential storage for The Membrane.
 *
 * @module @membrane/credentials
 */

export {
  encrypt,
  decrypt,
  generateEncryptionKey,
  type EncryptedData,
  type EncryptResult,
} from './encryption.js';
