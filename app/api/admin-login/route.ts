import { randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { oturumAc } from '@/lib/oturum';
import { hashliMi, sifreDogrula, sifreHashle } from '@/lib/sifre';

const KOD_SURESI_MS = 3 * 60 * 1000;
const EN_FAZLA_DENEME = 5;

const hata = (mesaj: string, status: number) =>
  NextResponse.json({ success: false, error: mesaj }, { status });

export async function POST(request: Request) {
  try {
    const { eposta, sifre, smsKodu, asama } = await request.json();
    if (typeof eposta !== 'string') return hata('E-posta gerekli.', 400);

    // 1. AŞAMA: Şifre kontrolü ve SMS kodu
    if (asama === 'sifre_kontrol') {
      const kullanici = await prisma.kullanici.findUnique({ where: { eposta } });
      if (!kullanici || typeof sifre !== 'string' || !sifreDogrula(sifre, kullanici.sifreHash)) {
        return hata('E-posta veya şifre hatalı!', 401);
      }

      const { NETGSM_USERCODE, NETGSM_PASSWORD, NETGSM_HEADER } = process.env;
      const smsAktif = !!NETGSM_USERCODE && !!NETGSM_PASSWORD;
      if (!smsAktif && process.env.NODE_ENV === 'production') {
        return hata('SMS servisi yapılandırılmamış.', 503);
      }

      const kod = randomInt(100000, 1000000).toString();
      await prisma.kullanici.update({
        where: { eposta },
        data: {
          smsKod: kod,
          smsExpire: new Date(Date.now() + KOD_SURESI_MS),
          smsDeneme: 0,
          // Eski düz metin şifreyi ilk girişte hash'e çevir
          ...(hashliMi(kullanici.sifreHash) ? {} : { sifreHash: sifreHashle(sifre) }),
        },
      });

      if (!smsAktif) {
        // Yalnızca geliştirme ortamı: kod terminale yazılır
        console.log(`[SMS SİMÜLASYONU] Giriş kodu: ${kod}`);
        return NextResponse.json({ success: true, smsGonderildi: true, simulasyon: true });
      }

      try {
        const parametreler = new URLSearchParams({
          usercode: NETGSM_USERCODE,
          password: NETGSM_PASSWORD,
          gsm: kullanici.telefon ?? '',
          text: `Giris kodunuz: ${kod}. Guvenliginiz icin paylasmayiniz.`,
          msgheader: NETGSM_HEADER ?? '',
        });
        const smsRes = await fetch(`https://api.netgsm.com.tr/sms/send/get/?${parametreler}`);
        const sonuc = await smsRes.text();
        if (!sonuc.startsWith('00')) {
          console.error('Netgsm hatası:', sonuc);
          return hata('SMS gönderilemedi.', 502);
        }
      } catch {
        return hata('SMS sunucusuna bağlanılamadı.', 502);
      }
      return NextResponse.json({ success: true, smsGonderildi: true });
    }

    // 2. AŞAMA: SMS kodunu doğrulama
    if (asama === 'sms_onay') {
      // Deneme hakkı tek sorguda düşülür; eşzamanlı istekler sınırı aşamaz.
      const hak = await prisma.kullanici.updateMany({
        where: { eposta, smsKod: { not: null }, smsExpire: { gt: new Date() }, smsDeneme: { lt: EN_FAZLA_DENEME } },
        data: { smsDeneme: { increment: 1 } },
      });
      if (hak.count === 0) return hata('Kod geçersiz veya süresi dolmuş. Lütfen yeniden giriş yapın.', 400);

      // Kod yalnızca bir kez kullanılabilir.
      const onay = await prisma.kullanici.updateMany({
        where: { eposta, smsKod: String(smsKodu ?? '') },
        data: { smsKod: null, smsExpire: null, smsDeneme: 0 },
      });
      if (onay.count === 0) return hata('Girdiğiniz SMS kodu hatalı!', 403);

      const kullanici = await prisma.kullanici.findUnique({ where: { eposta } });
      if (!kullanici) return hata('Kullanıcı bulunamadı.', 404);

      await oturumAc(kullanici.id);
      return NextResponse.json({
        success: true,
        id: kullanici.id,
        rol: kullanici.rol,
        isim: kullanici.isimSoyisim,
        eposta: kullanici.eposta,
      });
    }

    return hata('Geçersiz aşama.', 400);
  } catch (error) {
    console.error('Giriş hatası:', error);
    return hata('Giriş sırasında hata oluştu.', 500);
  }
}
