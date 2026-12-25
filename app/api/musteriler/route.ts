import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { sifreHashle } from '@/lib/sifre';
import { yetkisiz, yoneticiMi } from '@/lib/oturum';

// 1. Müşterileri Listele (Sadece Admin)
// Müşteri paneli API'si (Örnek)
export async function GET(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  const { searchParams } = new URL(request.url);
  const musteriId = searchParams.get('musteriId'); // Artık ID üzerinden arıyoruz

  if (!musteriId) {
    return NextResponse.json({ error: "Müşteri ID gerekli" }, { status: 400 });
  }

  try {
    const araclar = await prisma.isEmri.findMany({
      where: {
        arac: {
          sahipId: Number(musteriId)
        }
      },
      include: {
        arac: true
      }
    });
    return NextResponse.json(araclar);
  } catch (error) {
    return NextResponse.json({ error: "Veri çekilemedi" }, { status: 500 });
  }
}

// 2. Yeni Müşteri Ekle (Sadece Admin)
export async function POST(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json();
    const { isimSoyisim, eposta, sifre } = body;
    if (!isimSoyisim || !eposta || typeof sifre !== 'string' || sifre.length < 6) {
      return NextResponse.json({ error: 'İsim, e-posta ve en az 6 karakterli şifre zorunludur.' }, { status: 400 });
    }

    const yeniMusteri = await prisma.kullanici.create({
      data: {
        isimSoyisim,
        eposta,
        sifreHash: sifreHashle(sifre),
        rol: 'Musteri',
      },
      select: { id: true, isimSoyisim: true, eposta: true, rol: true },
    });
    return NextResponse.json(yeniMusteri);
  } catch (error) {
    return NextResponse.json({ error: 'E-posta zaten kayıtlı veya hata oluştu kanka' }, { status: 500 });
  }
}

// 3. Müşteri Güncelle (Sadece Admin)
export async function PUT(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json();
    const { id, isimSoyisim, eposta } = body;

    const guncellenen = await prisma.kullanici.update({
      where: { id: parseInt(id) },
      data: { isimSoyisim, eposta },
      select: { id: true, isimSoyisim: true, eposta: true, rol: true },
    });
    return NextResponse.json(guncellenen);
  } catch (error) {
    return NextResponse.json({ error: 'Güncelleme başarısız' }, { status: 500 });
  }
}

// 4. Müşteri Sil (Sadece Admin)
export async function DELETE(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID eksik' }, { status: 400 });

    await prisma.kullanici.delete({
      where: { id: parseInt(id) },
    });
    return NextResponse.json({ message: 'Müşteri silindi' });
  } catch (error) {
    return NextResponse.json({ error: 'Müşteri silinirken hata oluştu' }, { status: 500 });
  }
}