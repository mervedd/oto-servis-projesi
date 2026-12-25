import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { oturumdakiKullanici, yetkisiz } from '@/lib/oturum';
import { sifreHashle } from '@/lib/sifre';

export async function GET() {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return yetkisiz();
  return NextResponse.json(kullanici);
}

// Kullanıcı yalnızca kendi adını, telefonunu ve şifresini değiştirebilir.
export async function PUT(request: Request) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return yetkisiz();

  try {
    const { isimSoyisim, telefon, sifre } = await request.json();
    const data: { isimSoyisim?: string; telefon?: string; sifreHash?: string } = {};
    if (typeof isimSoyisim === 'string' && isimSoyisim.trim()) data.isimSoyisim = isimSoyisim.trim();
    if (typeof telefon === 'string' && telefon) {
      if (!/^\d{10}$/.test(telefon)) {
        return NextResponse.json({ success: false, error: 'Telefon 10 haneli olmalıdır.' }, { status: 400 });
      }
      data.telefon = telefon;
    }
    if (sifre) {
      if (typeof sifre !== 'string' || sifre.length < 6) {
        return NextResponse.json({ success: false, error: 'Şifre en az 6 karakter olmalıdır.' }, { status: 400 });
      }
      data.sifreHash = sifreHashle(sifre);
    }
    await prisma.kullanici.update({ where: { id: kullanici.id }, data });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Profil güncelleme hatası:', error);
    return NextResponse.json({ success: false, error: 'Profil güncellenemedi.' }, { status: 500 });
  }
}
