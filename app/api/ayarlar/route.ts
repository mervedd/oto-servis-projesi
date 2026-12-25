import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { yetkisiz, yoneticiMi } from '@/lib/oturum';

const IZINLI_ANAHTARLAR = ['telefon', 'eposta', 'duyuru', 'adres', 'hakkimizda', 'calismaSaatleri', 'haritaUrl'];

// Tüm site ayarlarını nesne olarak ön yüze basar
export async function GET() {
  try {
    // TypeScript/Prisma kilitlenmesini aşmak için geçici olarak 'any' cast çakıyoruz kanka
    const ayarlarListesi = await (prisma as any).siteAyarlari.findMany();
    
    // Listeyi kolay okunur bir nesneye çeviriyoruz (key-value)
    const ayarlarObj: Record<string, string> = {
      telefon: "0500 000 00 00",
      eposta: "info@example.com",
      adres: "Örnek Mahallesi, Örnek Sokak No:1, Örnek Sanayi Sitesi",
      hakkimizda: "Örnek VAG, Volkswagen, Audi, Seat ve Skoda marka araçlar başta olmak üzere tüm VAG grubu araçlara profesyonel çözümler sunan yeni nesil bir siber servis merkezidir.",
      duyuru: "Volkswagen • Audi • Skoda • Seat • Cupra Özel Servisi" // Sinsi eksik virgül buraya eklendi kanka
    };

    if (Array.isArray(ayarlarListesi)) {
      ayarlarListesi.forEach((item: any) => {
        if (item && item.anahtar) {
          ayarlarObj[item.anahtar] = item.deger;
        }
      });
    }

    return NextResponse.json(ayarlarObj);
  } catch (error) {
    return NextResponse.json({ error: "Ayarlar çekilemedi" }, { status: 500 });
  }
}

// Panelden gelen ayarları günceller veya yoksa yaratır
export async function POST(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json(); 
    const { anahtar, deger } = body;
    if (!IZINLI_ANAHTARLAR.includes(anahtar) || typeof deger !== 'string') {
      return NextResponse.json({ success: false, error: 'Geçersiz ayar.' }, { status: 400 });
    }

    const guncellenen = await (prisma as any).siteAyarlari.upsert({
      where: { anahtar },
      update: { deger },
      create: { anahtar, deger },
    });

    return NextResponse.json({ success: true, guncellenen });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Ayarlama başarısız" }, { status: 500 });
  }
}