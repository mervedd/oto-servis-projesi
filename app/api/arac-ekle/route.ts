import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { oturumdakiKullanici, yetkisiz } from '@/lib/oturum';

export async function POST(req: Request) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return yetkisiz();

  try {
    const body = await req.json();
    const { plaka, marka, model, yil, renk, saseNo, motorNo, aciklama } = body;

    // Zorunlu alan kontrolü
    if (!plaka || !marka || !model) {
      return NextResponse.json({ error: 'Lütfen plaka, marka ve model alanlarını doldurun.' }, { status: 400 });
    }

    // Aracı senin Prisma şemana (Arac modeli) uygun olarak kaydediyoruz
    const yeniArac = await prisma.arac.create({
      data: {
        plaka: plaka.toUpperCase().trim(),
        marka: marka.trim(),
        model: model.trim(),
        yil: yil ? parseInt(yil) : null,
        renk: renk?.trim(),
        saseNo: saseNo?.trim() || null,
        motorNo: motorNo?.trim(),
        aciklama: aciklama?.trim(),
        
        // Doğrudan Kullanici tablosuna (sahipId üzerinden) bağlıyoruz:
        sahipId: kullanici.id,
      },
    });

    return NextResponse.json({ success: true, yeniArac }, { status: 201 });

  } catch (error: any) {
    console.error('Araç ekleme hatası:', error);
    
    // Prisma benzersiz alan (unique constraint - plaka veya şasi çakışması) hatası
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Bu plaka veya şasi numarası ile daha önce kayıt yapılmış.' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Sunucu hatası oluştu.' }, { status: 500 });
  }
}