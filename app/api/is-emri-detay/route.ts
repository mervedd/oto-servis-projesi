import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { yetkisiz, yoneticiMi } from '@/lib/oturum';

// 1. Belirli Bir İş Emrinin Detaylarını Getir
export async function GET(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const isEmriId = searchParams.get('isEmriId');

    if (!isEmriId) return NextResponse.json({ error: 'İş Emri ID eksik' }, { status: 400 });

    const detaylar = await prisma.isEmriDetay.findMany({
      where: { isEmriId: parseInt(isEmriId) },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(detaylar);
  } catch (error) {
    return NextResponse.json({ error: 'Detaylar çekilemedi kanka' }, { status: 500 });
  }
}

// 2. İş Emrine Yeni Detay/İşlem Notu Ekle
export async function POST(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json();
    const { isEmriId, aciklama, fiyat } = body;

    const yeniDetay = await prisma.isEmriDetay.create({
      data: {
        isEmriId: parseInt(isEmriId),
        tanim: aciklama || '',
        tip: 'Iscilik',
        adet: 1,
        satisFiyati: fiyat ? parseFloat(fiyat) : 0.0,
      },
    });
    return NextResponse.json(yeniDetay);
  } catch (error) {
    return NextResponse.json({ error: 'Detay ekleme başarısız' }, { status: 500 });
  }
}

// 3. Detay Sil
export async function DELETE(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) return NextResponse.json({ error: 'ID eksik' }, { status: 400 });

    await prisma.isEmriDetay.delete({
      where: { id: parseInt(id) },
    });
    return NextResponse.json({ message: 'Detay silindi' });
  } catch (error) {
    return NextResponse.json({ error: 'Silme hatası' }, { status: 500 });
  }
}