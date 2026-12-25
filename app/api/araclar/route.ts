import { NextResponse } from 'next/server';
import { prisma } from '@/prisma';
import { oturumdakiKullanici, yetkisiz, yoneticiMi } from '@/lib/oturum';

// GET: İş emirlerini listele
export async function GET(request: Request) {
  const kullanici = await oturumdakiKullanici();
  if (!kullanici) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const isKapali = searchParams.get('isKapali');

    let whereClause: any = {};

    // Yönetici tümünü, müşteri yalnızca kendi araçlarını görür
    if (kullanici.rol !== 'ADMIN') {
      whereClause = { arac: { sahipId: kullanici.id } };
    }

    // isKapali filtresi (opsiyonel)
    if (isKapali === 'true') {
      whereClause.isKapali = true;
    } else if (isKapali === 'false') {
      whereClause.isKapali = false;
    }

    const araclar = await (prisma as any).isEmri.findMany({
      where: whereClause,
      include: {
        arac: {
          include: {
            sahip: {
              select: { id: true, isimSoyisim: true },
            },
          },
        },
      },
      orderBy: { girisTarihi: 'desc' },
    });

    return NextResponse.json(araclar);
  } catch (error) {
    console.error('GET hatası:', error);
    return NextResponse.json({ error: 'Veri çekilemedi' }, { status: 500 });
  }
}

// POST: Yeni iş emri oluştur (araç varsa yeni oluşturmaz, sadece iş emri ekler)
export async function POST(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json();
    const {
      plaka,
      marka,
      model,
      saseNo,
      yil,
      renk,
      motorNo,
      resimUrl,
      aciklama,
      musteriId,
      kmBilgisi,
      sikayet,
      tahminiTeslimTarihi,
      eforSaat,
    } = body;

    if (!plaka) {
      return NextResponse.json({ error: 'Plaka zorunludur' }, { status: 400 });
    }

    const temizPlaka = plaka.toUpperCase().trim();

    // 1. Plakaya göre araç var mı kontrol et
    let arac: any = await (prisma as any).arac.findFirst({
      where: { plaka: temizPlaka },
    });

    // 2. Araç yoksa yeni araç oluştur
    if (!arac) {
      if (!marka || !model || !musteriId) {
        return NextResponse.json(
          { error: 'Yeni araç için marka, model ve müşteri seçimi zorunludur' },
          { status: 400 }
        );
      }

      arac = await (prisma as any).arac.create({
        data: {
          plaka: temizPlaka,
          marka: marka.trim(),
          model: model.trim(),
          saseNo: saseNo?.trim() || null,
          yil: yil ? Number(yil) : null,
          renk: renk?.trim() || null,
          motorNo: motorNo?.trim() || null,
          resimUrl: resimUrl || null,
          aciklama: aciklama?.trim() || null,
          sahipId: Number(musteriId),
        },
      });
    }

    // 3. Yeni iş emri oluştur
    const yeniIsEmri = await (prisma as any).isEmri.create({
      data: {
        aracId: arac.id,
        kmBilgisi: kmBilgisi ? Number(kmBilgisi) : 0,
        sikayet: sikayet || aciklama || '',
        durum: 'Acik',
        odemeDurumu: 'Bekliyor',
        tahminiTeslimTarihi: tahminiTeslimTarihi
          ? new Date(tahminiTeslimTarihi)
          : null,
      },
      include: {
        arac: {
          include: {
            sahip: {
              select: { id: true, isimSoyisim: true },
            },
          },
        },
      },
    });

    return NextResponse.json(yeniIsEmri, { status: 201 });
  } catch (error: any) {
    console.error('POST hatası:', error);

    // Prisma benzersiz alan hatası
    if (error.code === 'P2002') {
      return NextResponse.json(
        { error: 'Bu plaka veya şasi numarası ile daha önce kayıt yapılmış.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: 'İş emri oluşturulurken hata oluştu' }, { status: 500 });
  }
}

// PUT: İş emri / araç güncelle + durum güncelleme
export async function PUT(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const body = await request.json();
    const {
      id,
      plaka,
      marka,
      model,
      aciklama,
      sikayet,
      kmBilgisi,
      tahminiTeslimTarihi,
      durum,
    } = body;

    // İş emrini bul
    const isEmri: any = await (prisma as any).isEmri.findUnique({
      where: { id: Number(id) },
    });

    if (!isEmri) {
      return NextResponse.json({ error: 'İş emri bulunamadı' }, { status: 404 });
    }

    // Araç bilgilerini güncelle (varsa)
    if (plaka || marka || model) {
      const aracGuncelle: any = {};
      if (plaka) aracGuncelle.plaka = plaka;
      if (marka) aracGuncelle.marka = marka;
      if (model) aracGuncelle.model = model;

      await (prisma as any).arac.update({
        where: { id: isEmri.aracId },
        data: aracGuncelle,
      });
    }

    // İş emrini güncelle
    const isEmriGuncelle: any = {};

    if (sikayet) isEmriGuncelle.sikayet = sikayet;
    if (aciklama) isEmriGuncelle.sikayet = aciklama;
    if (kmBilgisi) isEmriGuncelle.kmBilgisi = Number(kmBilgisi);
    if (tahminiTeslimTarihi) isEmriGuncelle.tahminiTeslimTarihi = new Date(tahminiTeslimTarihi);

    // Yeni durum sistemi
    if (durum) {
      isEmriGuncelle.durum = durum;
      // "Teslim Edildi" durumuna alınınca otomatik cikisTarihi ata
      if (durum === 'Teslim Edildi') {
        isEmriGuncelle.cikisTarihi = new Date();
      }
    }

    // isKapali güncelleme (iş emrini kapat/aç)
    if (body.isKapali !== undefined) {
      isEmriGuncelle.isKapali = body.isKapali === true;
    }

    await (prisma as any).isEmri.update({
      where: { id: Number(id) },
      data: isEmriGuncelle,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT hatası:', error);
    return NextResponse.json({ error: 'Güncelleme başarısız' }, { status: 500 });
  }
}

// DELETE: İş emri sil
export async function DELETE(request: Request) {
  if (!(await yoneticiMi())) return yetkisiz();

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID gerekli' }, { status: 400 });
    }

    await (prisma as any).isEmri.delete({ where: { id: Number(id) } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE hatası:', error);
    return NextResponse.json({ error: 'Silme işlemi başarısız' }, { status: 500 });
  }
}

