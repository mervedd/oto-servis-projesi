import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';

// GET: Herkese açık "Atölyemizden Canlı Görüntüler" vitrini için güvenli veri döndürür.
// Bu API mevcut sistemleri, API'leri ve veritabanını DEĞİŞTİRMEZ.
// Yalnızca vitrin görünümü için gerekli olan verileri (plaka gizlenerek) sağlar.
function plakaMaskele(plaka: string) {
  const temiz = plaka.replace(/\s+/g, '');
  return temiz.length < 5 ? '' : `${temiz.slice(0, 2)} *** ${temiz.slice(-3)}`;
}

export async function GET() {
  try {
    // İlgili tüm iş emirlerini araç bilgileriyle birlikte çek
    const isEmirleri = await (prisma as any).isEmri.findMany({
      include: {
        arac: {
          select: {
            id: true,
            plaka: true,
            marka: true,
            model: true,
            resimUrl: true,
          },
        },
      },
      orderBy: { girisTarihi: 'desc' },
    });

    // Vitrinde yalnızca güvenli bilgileri döndür (plaka gizli, müşteri bilgisi yok)
    const vitrinVerileri = isEmirleri
      .filter((isEmri: any) => isEmri.arac)
      .map((isEmri: any) => {
// Durum hesapla: eğer cikisTarihi varsa "Teslim Edildi"
        let durum = 'Serviste';
        if (isEmri.cikisTarihi) {
          durum = 'Teslim Edildi';
        } else if (isEmri.durum === 'İşlemde') {
          durum = 'İşlemde';
        } else if (isEmri.durum === 'Kalite Kontrol') {
          durum = 'Kalite Kontrol';
        } else if (isEmri.durum === 'Teslime Hazır') {
          durum = 'Teslime Hazır';
        } else if (isEmri.durum === 'Serviste' || isEmri.durum === 'Servise Kabul Edildi') {
          durum = 'Serviste';
        } else if (isEmri.durum && isEmri.durum !== 'Acik') {
          durum = isEmri.durum;
        }

        return {
          id: isEmri.id,
          durum,
          arac: {
            plaka: plakaMaskele(isEmri.arac.plaka),
            marka: isEmri.arac.marka,
            model: isEmri.arac.model,
            resimUrl: isEmri.arac.resimUrl,
          },
        };
      });

    return NextResponse.json(vitrinVerileri);
  } catch (error) {
    console.error('Vitrin verisi çekme hatası:', error);
    return NextResponse.json({ error: 'Vitrin verisi çekilemedi' }, { status: 500 });
  }
}
