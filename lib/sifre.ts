import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const ON_EK = 'scrypt';

export function esitMi(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function sifreHashle(sifre: string) {
  const tuz = randomBytes(16).toString('hex');
  return `${ON_EK}$${tuz}$${scryptSync(sifre, tuz, 64).toString('hex')}`;
}

export function hashliMi(kayit: string) {
  return kayit.startsWith(`${ON_EK}$`);
}

// Eski kayıtlardaki düz metin şifreleri de tanır; giriş sırasında hash'e çevrilirler.
export function sifreDogrula(sifre: string, kayit: string) {
  if (!hashliMi(kayit)) return esitMi(sifre, kayit);
  const [, tuz, hash] = kayit.split('$');
  if (!tuz || !hash) return false;
  return esitMi(scryptSync(sifre, tuz, 64).toString('hex'), hash);
}
