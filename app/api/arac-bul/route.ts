import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { yetkisiz, yoneticiMi } from '@/lib/oturum';

export async function GET(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const plaka = searchParams.get('plaka');
    const saseNo = searchParams.get('saseNo');

    if (!plaka && !saseNo) {
      return NextResponse.json({ error: 'Plaka veya şase numarası parametresi gerekli' }, { status: 400 });
    }

    let whereClause: any = {};

    // Önce plaka ile ara
    if (plaka) {
      const temizPlaka = plaka.toUpperCase().trim();
      whereClause.plaka = temizPlaka;
    }

    // Plaka ile bulunamadıysa veya sadece şase ile aranıyorsa
    if (saseNo) {
      const temizSase = saseNo.toUpperCase().trim();
      if (!plaka) {
        // Sadece şase ile ara
        whereClause = { saseNo: temizSase };
      }
    }

    const arac: any = await (prisma as any).arac.findFirst({
      where: whereClause,
      include: {
        sahip: {
          select: {
            id: true,
            isimSoyisim: true,
          },
        },
        isEmirleri: {
          orderBy: { girisTarihi: 'desc' },
          take: 5,
          select: {
            id: true,
            girisTarihi: true,
            sikayet: true,
            durum: true,
            kmBilgisi: true,
            cikisTarihi: true,
          },
        },
      },
    });

    if (!arac) {
      // Şase ile de dene (plaka ile bulunamadıysa)
      if (saseNo && plaka) {
        const temizSase = saseNo.toUpperCase().trim();
        const aracSase: any = await (prisma as any).arac.findFirst({
          where: { saseNo: temizSase },
          include: {
            sahip: {
              select: {
                id: true,
                isimSoyisim: true,
              },
            },
            isEmirleri: {
              orderBy: { girisTarihi: 'desc' },
              take: 5,
              select: {
                id: true,
                girisTarihi: true,
                sikayet: true,
                durum: true,
                kmBilgisi: true,
                cikisTarihi: true,
              },
            },
          },
        });

        if (aracSase) {
          return NextResponse.json({
            id: aracSase.id,
            plaka: aracSase.plaka,
            marka: aracSase.marka,
            model: aracSase.model,
            saseNo: aracSase.saseNo || null,
            resimUrl: aracSase.resimUrl || null,
            yil: aracSase.yil || null,
            renk: aracSase.renk || null,
            motorNo: aracSase.motorNo || null,
            musteri: aracSase.sahip
              ? { id: aracSase.sahip.id, isimSoyisim: aracSase.sahip.isimSoyisim }
              : null,
            gecmis: {
              toplamServisSayisi: aracSase.isEmirleri?.length || 0,
              sonServisTarihi: aracSase.isEmirleri?.[0]?.girisTarihi || null,
              sonYapilanIslem: aracSase.isEmirleri?.[0]?.sikayet || null,
              sonDurum: aracSase.isEmirleri?.[0]?.durum || null,
              sonKm: aracSase.isEmirleri?.[0]?.kmBilgisi || null,
              sonCikisTarihi: aracSase.isEmirleri?.[0]?.cikisTarihi || null,
            },
          });
        }
      }

      // Hiçbir şekilde bulunamadı
      return NextResponse.json(null);
    }

    // Araç geçmişi bilgilerini hesapla
    const toplamServisSayisi = arac.isEmirleri?.length || 0;
    const sonIsEmri = arac.isEmirleri?.[0] || null;

    return NextResponse.json({
      id: arac.id,
      plaka: arac.plaka,
      marka: arac.marka,
      model: arac.model,
      saseNo: arac.saseNo || null,
      resimUrl: arac.resimUrl || null,
      yil: arac.yil || null,
      renk: arac.renk || null,
      motorNo: arac.motorNo || null,
      musteri: arac.sahip
        ? { id: arac.sahip.id, isimSoyisim: arac.sahip.isimSoyisim }
        : null,
      gecmis: {
        toplamServisSayisi,
        sonServisTarihi: sonIsEmri?.girisTarihi || null,
        sonYapilanIslem: sonIsEmri?.sikayet || null,
        sonDurum: sonIsEmri?.durum || null,
        sonKm: sonIsEmri?.kmBilgisi || null,
        sonCikisTarihi: sonIsEmri?.cikisTarihi || null,
      },
    });
  } catch (error) {
    console.error('Araç bulma hatası:', error);
    return NextResponse.json({ error: 'Araç sorgulanırken hata oluştu' }, { status: 500 });
  }
}

