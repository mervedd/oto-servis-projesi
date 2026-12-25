import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { sifreHashle } from '@/lib/sifre';

// 📝 YENİ MÜŞTERİ KAYDI + ARAÇ + İŞ EMRİ TEK SEFERDE
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { isimSoyisim, eposta, sifre, telefon, plaka, marka, model, yil, saseNo } = body;

    // Eksik veri kontrolü barikatı
    if (!isimSoyisim || !eposta || !sifre || !telefon) {
      return NextResponse.json({ 
        success: false, 
        error: "Lütfen tüm alanları (İsim, E-posta, Şifre ve Telefon) eksiksiz doldur usta!" 
      }, { status: 400 });
    }

    if (typeof sifre !== 'string' || sifre.length < 6) {
      return NextResponse.json({ success: false, error: "Şifre en az 6 karakter olmalıdır." }, { status: 400 });
    }

    // Araç bilgileri zorunlu
    if (!plaka || !marka || !model) {
      return NextResponse.json({ 
        success: false, 
        error: "Araç bilgileri (Plaka, Marka, Model) zorunludur!" 
      }, { status: 400 });
    }

    // E-posta adresi sistemde zaten var mı kontrolü
    const mevcutKullanici = await (prisma as any).kullanici.findUnique({ where: { eposta } });
    if (mevcutKullanici) {
      return NextResponse.json({ success: false, error: "Bu e-posta adresiyle zaten bir hesap açılmış usta!" }, { status: 400 });
    }

    // Üçü birlikte kaydedilir; biri başarısız olursa hiçbiri kalmaz
    await prisma.$transaction(async (tx) => {
      // 1. Yeni kullanıcıyı mühürle
      const yeniKullanici = await tx.kullanici.create({
        data: {
          isimSoyisim,
          eposta,
          sifreHash: sifreHashle(sifre),
          rol: 'Musteri',
          telefon: telefon
        }
      });

      // 2. Araç kaydını oluştur
      const arac = await tx.arac.create({
        data: {
          plaka: plaka.toUpperCase().trim(),
          marka: marka.trim(),
          model: model.trim(),
          yil: yil ? Number(yil) : null,
          saseNo: saseNo?.trim() || null,
          sahipId: yeniKullanici.id,
        }
      });

      // 3. İş emri kaydını oluştur (panellerde görünmesi için)
      await tx.isEmri.create({
        data: {
          aracId: arac.id,
          kmBilgisi: 0,
          sikayet: "Yeni araç kaydı",
          durum: 'Acik',
          odemeDurumu: 'Bekliyor',
        }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("🔴 Kayıt Olma Hatası:", error);
    
    // Benzersiz alan ihlali (Plaka veya şase zaten var)
    if (error?.code === 'P2002') {
      return NextResponse.json({ 
        success: false, 
        error: "Bu plaka veya şasi numarası sistemde zaten kayıtlı!" 
      }, { status: 400 });
    }

    return NextResponse.json({ success: false, error: "Kayıt işlemi sırasında sistemsel bir hata oluştu." }, { status: 500 });
  }
}
