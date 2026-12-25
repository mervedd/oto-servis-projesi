# Örnek VAG Oto Servis Yönetim Sistemi

Volkswagen grubu araçlara hizmet veren bir oto servisin tanıtım sitesini, müşteri panelini ve yönetim panelini tek projede birleştiren web uygulaması. Servis; araç kabulünü, iş emirlerini ve müşterilerini buradan takip eder. Müşteriler de araçlarının hangi aşamada olduğunu görür.

Projeyi **Merve Demirel** olarak kendim geliştirdim.

> **Not:** Projedeki telefon, e-posta ve adres bilgileri ile firma adı temsilîdir.

## Özellikler

**Tanıtım sitesi**
- Hizmetler, hakkımızda ve iletişim sayfaları
- Atölyedeki araçların durumunu gösteren vitrin (plakalar maskelenir)
- Vitrinde durum ve markaya göre filtreleme
- Teklif formu (şimdilik yalnızca arayüz; talepler kaydedilmez)

**Müşteri paneli**
- Araç bilgileriyle birlikte üyelik oluşturma
- Kendi araçlarını, aktif iş emirlerini ve servis geçmişini görme
- Servis sürecini ilerleme çubuğuyla takip etme

**Yönetim paneli**
- Plaka veya şasi numarasıyla araç sorgulama
- İş emri açma, düzenleme, kapatma ve silme
- Servis durumunu güncelleme: Servise Kabul Edildi → İşlemde → Kalite Kontrol → Teslime Hazır → Teslim Edildi
- Personel ve müşteri hesaplarını yönetme
- Sitedeki iletişim, duyuru ve hakkımızda metinlerini düzenleme

**Giriş**
- E-posta ve şifrenin ardından 3 dakika geçerli, 6 haneli SMS kodu (Netgsm); kod başına en fazla 5 deneme
- 8 saat geçerli, imzalı ve `httpOnly` oturum çerezi
- Şifrelerin `scrypt` ile hash'lenerek saklanması
- Yönetici işlemlerinde sunucu tarafında rol kontrolü; personel işlemlerinde ek onay şifresi

## Kullanılan teknolojiler

| Katman | Teknolojiler |
|---|---|
| Arayüz | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 |
| Sunucu | Next.js Route Handlers |
| Veritabanı | PostgreSQL, Prisma 5 |
| SMS | Netgsm |

## Klasör yapısı

```
├── app/
│   ├── page.tsx            # Tanıtım sitesi
│   ├── kayit-ol/           # Üyelik sayfası
│   ├── araclar/            # Müşteri paneli
│   ├── yonetim-paneli/    # Yönetim paneli
│   ├── components/         # Menü ve profil bileşenleri
│   └── api/                # API uçları
├── lib/                    # Oturum ve şifre işlemleri
├── prisma/schema.prisma    # Veritabanı şeması
└── prisma.ts               # Prisma bağlantısı
```

## Veritabanı

| Tablo | İçerik |
|---|---|
| `Kullanici` | Müşteri ve yönetici hesapları |
| `Arac` | Araç bilgileri ve sahibi |
| `IsEmri` | Servis kayıtları, durum ve tarihler |
| `IsEmriDetay` | İş emrindeki parça ve işçilik kalemleri |
| `Odeme` | Ödeme kayıtları |
| `SiteAyarlari` | Panelden düzenlenen site metinleri |

## Kurulum

**Gerekenler:** Node.js 20.9 veya üzeri, PostgreSQL

1. Bağımlılıkları kur:

   ```bash
   npm install
   ```

2. `.env.example` dosyasını `.env` adıyla kopyala ve değerleri doldur.

3. Prisma istemcisini oluştur ve tabloları veritabanına aktar:

   ```bash
   npx prisma generate
   npx prisma db push
   ```

4. Uygulamayı başlat:

   ```bash
   npm run dev
   ```

Uygulama `http://localhost:3000` adresinde açılır. Üyelik sayfası `/kayit-ol`, yönetim paneli `/yonetim-paneli` adresindedir.

**SMS olmadan giriş:** Netgsm bilgileri boşsa geliştirme ortamında (`npm run dev`) SMS gönderilmez; giriş kodu, uygulamanın çalıştığı terminale yazılır. Canlı ortamda Netgsm bilgileri zorunludur.

**İlk yönetici:** `/kayit-ol` sayfasından üye olduktan sonra veritabanında rolü değiştir:

```sql
UPDATE "Kullanici" SET rol = 'ADMIN' WHERE eposta = 'ornek@example.com';
```

## API

| Adres | Metotlar | Açıklama |
|---|---|---|
| `/api/kayit-ol` | POST | Müşteri, araç ve ilk iş emri kaydı |
| `/api/admin-login` | POST | Şifre ve SMS kodu ile giriş |
| `/api/cikis` | POST | Oturumu kapatma |
| `/api/profil` | GET, PUT | Kullanıcının kendi bilgileri |
| `/api/araclar` | GET, POST, PUT, DELETE | İş emirleri |
| `/api/arac-bul` | GET | Plaka veya şasi ile araç sorgulama |
| `/api/arac-ekle` | POST | Müşteri hesabına araç ekleme |
| `/api/is-emri-detay` | GET, POST, DELETE | İş emri kalemleri |
| `/api/kullanicilar` | GET, POST, PUT, DELETE | Kullanıcı ve personel yönetimi |
| `/api/musteriler` | GET, POST, PUT, DELETE | Müşteri işlemleri |
| `/api/vitrin` | GET | Vitrindeki araçlar |
| `/api/ayarlar` | GET, POST | Site ayarları |

## Geliştirici

**Merve Demirel** · [github.com/mervedd](https://github.com/mervedd)
