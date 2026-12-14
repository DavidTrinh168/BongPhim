import crypto from 'crypto';

export function hashSha256(data: string): string {
  return crypto.hash('sha256', data);
}