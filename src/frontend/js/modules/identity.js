import { StorageRepository } from '../core/storage.js';

function generateRandomHex(bytesLength = 4) {
  const array = new Uint8Array(bytesLength);
  window.crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getOrCreateAnonymousIdentity() {
  let identity = StorageRepository.get('identity');

  if (!identity) {
    const numericId = Math.floor(1000 + Math.random() * 9000);
    const hash = generateRandomHex(4);
    identity = {
      alias: `dev-violeta-${numericId}#${hash}`,
      publicHash: `sha256-${generateRandomHex(8)}`,
      role: 'student',
      consentGiven: false,
      createdAt: new Date().toISOString(),
    };
    StorageRepository.set('identity', identity);
  }

  return identity;
}

export function updateActiveRole(newRole) {
  const identity = getOrCreateAnonymousIdentity();
  identity.role = newRole;
  StorageRepository.set('identity', identity);
  return identity;
}
