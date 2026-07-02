import crypto from 'crypto';

// Simple password hashing using PBKDF2 (no external deps).
// Stored format: base64Salt:iterations:base64Hash
const ITERATIONS = 310_000;
const KEYLEN_BYTES = 32;

export function createPasswordHash(password: string) {
  const salt = crypto.randomBytes(16);
  const derived = crypto.pbkdf2Sync(
    password,
    salt,
    ITERATIONS,
    KEYLEN_BYTES,
    'sha256',
  );

  return `${salt.toString('base64')}:${ITERATIONS}:${derived.toString('base64')}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const parts = storedHash.split(':');
  if (parts.length !== 3) return false;

  const [saltB64, iterStr, hashB64] = parts;
  const iterations = Number(iterStr);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;

  const salt = Buffer.from(saltB64, 'base64');
  const expected = Buffer.from(hashB64, 'base64');

  const derived = crypto.pbkdf2Sync(
    password,
    salt,
    iterations,
    expected.length,
    'sha256',
  );

  // Constant-time compare
  return crypto.timingSafeEqual(derived, expected);
}

