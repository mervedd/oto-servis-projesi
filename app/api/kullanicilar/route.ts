import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { onaySifresiDogruMu, yetkisiz, yoneticiMi } from '@/lib/oturum';
import { sifreHashle } from '@/lib/sifre';

const ROLLER = ['ADMIN', 'Musteri'];
const GUVENLI_ALANLAR = {
  id: true,
  isimSoyisim: true,
  eposta: true,
  rol: true,
  telefon: true,
  createdAt: true,
} as const;

const hata = (mesaj: string, status: number) =>
  NextResponse.json({ success: false, error: mesaj }, { status });

export async function GET() {
  if (!(await yoneticiMi())) return yetkisiz();
  try {
    return NextResponse.json(
      await prisma.kullanici.findMany({ select: GUVENLI_ALANLAR, orderBy: { createdAt: 'desc' } })
    );
  } catch (error) {
    console.error('Kullanıcı listesi hatası:', error);
    return hata('Kullanıcılar çekilemedi.', 500);
  }
}

export async function POST(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();
  try {
    const { isimSoyisim, eposta, sifre, rol, telefon, adminSifre } = await request.json();
    if (!onaySifresiDogruMu(adminSifre)) return hata('Güvenlik onay şifresi hatalı!', 403);
    if (!isimSoyisim || !eposta || !telefon) return hata('İsim, e-posta ve telefon zorunludur.', 400);
    if (typeof sifre !== 'string' || sifre.length < 6) return hata('Şifre en az 6 karakter olmalıdır.', 400);
    if (!ROLLER.includes(rol)) return hata('Geçersiz rol.', 400);

    const kullanici = await prisma.kullanici.create({
      data: { isimSoyisim, eposta, telefon, rol, sifreHash: sifreHashle(sifre) },
      select: GUVENLI_ALANLAR,
    });
    return NextResponse.json({ success: true, kullanici });
  } catch (error: any) {
    if (error?.code === 'P2002') return hata('Bu e-posta adresi zaten kayıtlı.', 400);
    console.error('Kullanıcı oluşturma hatası:', error);
    return hata('Kullanıcı eklenemedi.', 500);
  }
}

export async function PUT(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();
  try {
    const { id, isimSoyisim, eposta, sifre, rol, telefon, yeniRol, adminSifre } = await request.json();
    if (!onaySifresiDogruMu(adminSifre)) return hata('Güvenlik onay şifresi hatalı!', 403);
    const hedefId = Number(id);
    if (!Number.isInteger(hedefId)) return hata('Geçersiz kullanıcı ID.', 400);
    if (!ROLLER.includes(yeniRol ?? rol)) return hata('Geçersiz rol.', 400);
    if (sifre && (typeof sifre !== 'string' || sifre.length < 6)) {
      return hata('Şifre en az 6 karakter olmalıdır.', 400);
    }

    const kullanici = await prisma.kullanici.update({
      where: { id: hedefId },
      data: yeniRol
        ? { rol: yeniRol }
        : { isimSoyisim, eposta, rol, telefon, ...(sifre ? { sifreHash: sifreHashle(sifre) } : {}) },
      select: GUVENLI_ALANLAR,
    });
    return NextResponse.json({ success: true, kullanici });
  } catch (error: any) {
    if (error?.code === 'P2002') return hata('Bu e-posta adresi zaten kayıtlı.', 400);
    console.error('Kullanıcı güncelleme hatası:', error);
    return hata('Güncelleme başarısız.', 500);
  }
}

export async function DELETE(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();
  try {
    const { id, adminSifre } = await request.json();
    if (!onaySifresiDogruMu(adminSifre)) return hata('Güvenlik onay şifresi hatalı!', 403);
    const hedefId = Number(id);
    if (!Number.isInteger(hedefId)) return hata('Geçersiz kullanıcı ID.', 400);
    await prisma.kullanici.delete({ where: { id: hedefId } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Kullanıcı silme hatası:', error);
    return hata('Silme işlemi başarısız.', 500);
  }
}
