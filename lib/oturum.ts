import { createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { esitMi } from '@/lib/sifre';

const CEREZ_ADI = 'oturum';
const SURE_SANIYE = 60 * 60 * 8;

function gizliAnahtar() {
  const anahtar = process.env.SESSION_SECRET;
  if (!anahtar || anahtar.length < 32) {
    throw new Error('SESSION_SECRET en az 32 karakter olmalıdır.');
  }
  return anahtar;
}

function imzala(veri: string) {
  return createHmac('sha256', gizliAnahtar()).update(veri).digest('base64url');
}

export async function oturumAc(kullaniciId: number) {
  const veri = `${kullaniciId}.${Date.now() + SURE_SANIYE * 1000}`;
  const depo = await cookies();
  depo.set(CEREZ_ADI, `${veri}.${imzala(veri)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SURE_SANIYE,
  });
}

export async function oturumKapat() {
  (await cookies()).delete(CEREZ_ADI);
}

// Rol her istekte veritabanından okunur; yetkisi alınan kullanıcı hemen etkilenir.
export async function oturumdakiKullanici() {
  const deger = (await cookies()).get(CEREZ_ADI)?.value;
  if (!deger) return null;
  const [id, bitis, imza] = deger.split('.');
  if (!id || !bitis || !imza || !esitMi(imza, imzala(`${id}.${bitis}`))) return null;
  if (Number(bitis) < Date.now()) return null;
  return prisma.kullanici.findUnique({
    where: { id: Number(id) },
    select: { id: true, isimSoyisim: true, eposta: true, telefon: true, rol: true },
  });
}

export async function yoneticiMi() {
  return (await oturumdakiKullanici())?.rol === 'ADMIN';
}

export function yetkisiz() {
  return NextResponse.json({ success: false, error: 'Bu işlem için yetkiniz yok.' }, { status: 403 });
}

// Şifre tanımlı değilse işlem her zaman reddedilir.
export function onaySifresiDogruMu(sifre: unknown) {
  const beklenen = process.env.ADMIN_MASTER_PASSWORD;
  return !!beklenen && typeof sifre === 'string' && esitMi(sifre, beklenen);
}
