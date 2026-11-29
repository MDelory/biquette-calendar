// Cryptographic hashing utility for client-side authorization
const MAGIC_SALT = 'biquette_advent_magic_2026';

// The precomputed SHA-256 hash of the authorized email + salt
export const AUTHORIZED_EMAIL_HASH = 'b358ef0e80d795e05a383850559ca8f00ce513ab1b6654b9178399746c3238f3';

/**
 * Computes salted SHA-256 hash of a string
 * @param {string} input
 * @returns {Promise<string>} Hexadecimal SHA-256 hash
 */
export async function hashEmail(input) {
  const normalized = input.trim().toLowerCase();
  const saltedString = `${normalized}:${MAGIC_SALT}`;
  const encoder = new TextEncoder();
  const data = encoder.encode(saltedString);

  if (window.crypto && window.crypto.subtle) {
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // Fallback pure-JS SHA-256 implementation if crypto.subtle is unavailable
  return sha256Fallback(data);
}

/**
 * Constant-time string comparison to reduce timing side-channels
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

// Standard FIPS 180-4 SHA-256 initial hash values and round constants
const SHA256_H = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

// Compact pure-JS SHA-256 fallback operating on UTF-8 bytes
function sha256Fallback(bytes) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const maxWord = 0x100000000;
  const byteLength = bytes.length;
  const bitLength = byteLength * 8;

  // Pad bytes according to FIPS 180-4 (0x80, zeros, 64-bit big-endian bit length)
  const paddedLength = Math.ceil((byteLength + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLength);
  padded.set(bytes);
  padded[byteLength] = 0x80;

  const words = new Array(paddedLength >> 2).fill(0);
  for (let i = 0; i < paddedLength - 8; i++) {
    words[i >> 2] |= padded[i] << (((3 - i) & 3) * 8);
  }
  words[(paddedLength - 8) >> 2] = Math.floor(bitLength / maxWord);
  words[(paddedLength - 4) >> 2] = bitLength >>> 0;

  let hash = SHA256_H.slice();
  const w = new Array(64);

  for (let j = 0; j < words.length; j += 16) {
    const oldHash = hash.slice();

    for (let i = 0; i < 64; i++) {
      if (i < 16) {
        w[i] = words[j + i] | 0;
      } else {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const s0 = rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3);
        const s1 = rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }

      const s0_h = rightRotate(hash[0], 2) ^ rightRotate(hash[0], 13) ^ rightRotate(hash[0], 22);
      const maj = (hash[0] & hash[1]) ^ (hash[0] & hash[2]) ^ (hash[1] & hash[2]);
      const t2 = (s0_h + maj) | 0;

      const s1_h = rightRotate(hash[4], 6) ^ rightRotate(hash[4], 11) ^ rightRotate(hash[4], 25);
      const ch = (hash[4] & hash[5]) ^ (~hash[4] & hash[6]);
      const t1 = (hash[7] + s1_h + ch + SHA256_K[i] + w[i]) | 0;

      hash = [
        (t1 + t2) | 0,
        hash[0],
        hash[1],
        hash[2],
        (hash[3] + t1) | 0,
        hash[4],
        hash[5],
        hash[6],
      ];
    }

    for (let i = 0; i < 8; i++) {
      hash[i] = (hash[i] + oldHash[i]) | 0;
    }
  }

  let result = '';
  for (let i = 0; i < 8; i++) {
    for (let j = 3; j >= 0; j--) {
      const b = (hash[i] >>> (8 * j)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}
