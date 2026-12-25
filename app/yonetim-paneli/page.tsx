'use client';

import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminPanel() {
  const [aktifSekme, setAktifSekme] = useState<'vitrin' | 'isemri' | 'kullanici' | 'ayarlar' | 'musteri' | 'rapor' | 'bildirim'>('vitrin');
  const [userName, setUserName] = useState('');
  const [isemriAltSekme, setIsemriAltSekme] = useState<'aktif' | 'gecmis'>('aktif');

  const [araclar, setAraclar] = useState<any[]>([]);
  const [kullaniciListesi, setKullaniciListesi] = useState<any[]>([]);
  const [yetkiYukleniyor, setYetkiYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);

  // 🌐 Vitrin State'leri
  const [telefon, setTelefon] = useState('');
  const [eposta, setEposta] = useState('');
  const [duyuru, setDuyuru] = useState('');
  const [adres, setAdres] = useState('');
  const [hakkimizda, setHakkimizda] = useState('');
  const [calismaSaatleri, setCalismaSaatleri] = useState(''); 
  const [haritaUrl, setHaritaUrl] = useState('');             

  // 🔐 Kritik Yetki Doğrulama Modalı State'leri
  const [dogrulamaModalAcik, setDogrulamaModalAcik] = useState(false);
  const [seciliKullanici, setSeciliKullanici] = useState<{ id: number; rol: string } | null>(null);
  const [onayAdminSifre, setOnayAdminSifre] = useState('');

  // 👥 Manuel Personel Ekleme & Düzenleme State'leri
  const [yeniPersonelIsim, setYeniPersonelIsim] = useState('');
  const [yeniPersonelEposta, setYeniPersonelEposta] = useState('');
  const [yeniPersonelSifre, setYeniPersonelSifre] = useState('');
  const [yeniPersonelRol, setYeniPersonelRol] = useState('ADMIN');
  const [yeniPersonelTelefon, setYeniPersonelTelefon] = useState(''); 
  const [personelEklemeSifre, setPersonelEklemeSifre] = useState('');
  const [personelModalAcik, setPersonelModalAcik] = useState(false);
  const [personelEkleniyor, setPersonelEkleniyor] = useState(false);
  
  // 🔄 Kullanıcı Düzenleme Modu State'i
  const [duzenlenenKullaniciId, setDuzenlenenKullaniciId] = useState<number | null>(null);

  // ========== YENİ ARAÇ/İŞ EMRİ AKIŞI STATE'LERİ ==========
  const [plaka, setPlaka] = useState('');
  const [plakaSorgulaniyor, setPlakaSorgulaniyor] = useState(false);
  const [plakaSonuc, setPlakaSonuc] = useState<any>(null);
  const [plakaAranmaYapildi, setPlakaAranmaYapildi] = useState(false);

  const [marka, setMarka] = useState('');
  const [model, setModel] = useState('');
  const [saseNo, setSaseNo] = useState('');
  const [motorNo, setMotorNo] = useState('');
  const [secilenMusteri, setSecilenMusteri] = useState('');

  const [yeniAracModu, setYeniAracModu] = useState(false);
  const [yil, setYil] = useState('');
  const [renk, setRenk] = useState('');

  const [kmBilgisi, setKmBilgisi] = useState('');
  const [sikayet, setSikayet] = useState('');
  const [tahminiTeslimTarihi, setTahminiTeslimTarihi] = useState('');
  const [eforSaat, setEforSaat] = useState('1');
  const [resimBase64, setResimBase64] = useState('');

  const [duzenlemeId, setDuzenlemeId] = useState<number | null>(null);

  const cikisYap = () => {
    localStorage.clear();
    fetch('/api/cikis', { method: 'POST' }).finally(() => { window.location.href = '/'; });
  };

  const verileriYukle = async () => {
    try {
      const ayarRes = await fetch('/api/ayarlar', { cache: 'no-store' });
      if (ayarRes.ok) {
        const ayarlar = await ayarRes.json();
        setTelefon(ayarlar.telefon || ''); 
        setEposta(ayarlar.eposta || ''); 
        setDuyuru(ayarlar.duyuru || ''); 
        setAdres(ayarlar.adres || ''); 
        setHakkimizda(ayarlar.hakkimizda || '');
        setCalismaSaatleri(ayarlar.calismaSaatleri || '');
        setHaritaUrl(ayarlar.haritaUrl || '');
      }

      const aracRes = await fetch('/api/araclar', { cache: 'no-store' });
      if (aracRes.status === 403) { cikisYap(); return; }
      if (aracRes.ok) {
        const data = await aracRes.json();
        setAraclar(data);
      }

      const kullRes = await fetch('/api/kullanicilar', { 
        cache: 'no-store' 
      });
      if (kullRes.ok) {
        setKullaniciListesi(await kullRes.json());
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    const rol = localStorage.getItem('user_role');
    if (rol !== 'ADMIN') {
      window.location.replace('/araclar');
      return;
    }
    setUserName(localStorage.getItem('user_name') || '');
    verileriYukle();
  }, []);

  useEffect(() => {
    if (!plaka || plaka.trim().length < 5) {
      setPlakaSonuc(null);
      setPlakaAranmaYapildi(false);
      setYeniAracModu(false);
      return;
    }

    const timer = setTimeout(async () => {
      setPlakaSorgulaniyor(true);
      setPlakaAranmaYapildi(true);
      try {
        const saseQuery = saseNo ? `&saseNo=${encodeURIComponent(saseNo)}` : '';
        const res = await fetch(`/api/arac-bul?plaka=${encodeURIComponent(plaka)}${saseQuery}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          setPlakaSonuc(data);
          if (data) {
            setMarka(data.marka || '');
            setModel(data.model || '');
            setSaseNo(data.saseNo || '');
            setMotorNo(data.motorNo || '');
            setSecilenMusteri(data.musteri ? String(data.musteri.id) : '');
            setYeniAracModu(false);
          } else {
            setMarka('');
            setModel('');
            setSaseNo('');
            setMotorNo('');
            setSecilenMusteri('');
            setYil('');
            setRenk('');
            setYeniAracModu(false);
          }
        }
      } catch (err) {
        console.error('Plaka sorgulama hatası:', err);
      } finally {
        setPlakaSorgulaniyor(false);
      }
    }, 600);

    return () => clearTimeout(timer);
  }, [plaka]);

  const handleRolDegisTetikle = (id: number, guncelRol: string) => {
    setSeciliKullanici({ id, rol: guncelRol });
    setOnayAdminSifre('');
    setDogrulamaModalAcik(true);
  };

  const handleOnayliRolDegistir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seciliKullanici) return;
    const hedefRol = seciliKullanici.rol === 'ADMIN' ? 'Musteri' : 'ADMIN';
    setYetkiYukleniyor(true);
    try {
      const res = await fetch('/api/kullanicilar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: seciliKullanici.id, yeniRol: hedefRol, adminSifre: onayAdminSifre })
      });
      if (res.ok) { alert("Yetki mühürlendi! ⚙️"); setDogrulamaModalAcik(false); verileriYukle(); }
      else { const err = await res.json(); alert(err.error || "Yetki güncellenemedi!"); }
    } catch (err) { alert("Hata"); } finally { setYetkiYukleniyor(false); }
  };

  const handleManuelPersonelEkle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yeniPersonelTelefon || yeniPersonelTelefon.length < 10) { alert("⚠️ Telefon en az 10 haneli olmalı!"); return; }
    setPersonelEkleniyor(true);
    try {
      const isUpdate = !!duzenlenenKullaniciId;
      const res = await fetch('/api/kullanicilar', {
        method: isUpdate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          id: duzenlenenKullaniciId,
          isimSoyisim: yeniPersonelIsim, 
          eposta: yeniPersonelEposta, 
          sifre: yeniPersonelSifre || undefined,
          rol: yeniPersonelRol, 
          telefon: yeniPersonelTelefon, 
          adminSifre: personelEklemeSifre 
        })
      });
      if (res.ok) {
        alert(isUpdate ? "✅ Güncellendi!" : "✅ Eklendi!");
        setDuzenlenenKullaniciId(null); setYeniPersonelIsim(''); setYeniPersonelEposta(''); setYeniPersonelSifre(''); setYeniPersonelTelefon(''); setPersonelEklemeSifre(''); setPersonelModalAcik(false);
        await verileriYukle();
      } else { const err = await res.json(); alert(err.error || "Hata!"); }
    } finally { setPersonelEkleniyor(false); }
  };

  const handleKullaniciDuzenleModu = (kullanici: any) => {
    setDuzenlenenKullaniciId(kullanici.id);
    setYeniPersonelIsim(kullanici.isimSoyisim);
    setYeniPersonelEposta(kullanici.eposta);
    setYeniPersonelTelefon(kullanici.telefon || '');
    setYeniPersonelRol(kullanici.rol);
    setYeniPersonelSifre(''); 
    window.scrollTo({ top: 400, behavior: 'smooth' }); 
  };

  const handleKullaniciSil = async (id: number) => {
    const adminSifre = prompt("⚠️ DİKKAT: Bu kullanıcıyı sistemden tamamen silmek üzeresiniz. Onaylamak için lütfen Yönetici Şifrenizi girin:");
    if (!adminSifre) return;
    try {
      const res = await fetch('/api/kullanicilar', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, adminSifre })
      });
      if (res.ok) {
        alert("🗑️ Kullanıcı kaydı başarıyla silindi!");
        await verileriYukle();
      } else {
        const errData = await res.json();
        alert(errData.error || "Silme işlemi başarısız!");
      }
    } catch (err) {
      alert("Silme isteği sırasında hata oluştu!");
    }
  };

  const handleFotoSec = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const scaleSize = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH; canvas.height = img.height * scaleSize;
        canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
        setResimBase64(canvas.toDataURL('image/jpeg', 0.7));
      };
    };
    reader.readAsDataURL(file);
  };

  const handleAyarlariKaydet = async (e: React.FormEvent) => {
    e.preventDefault(); setKaydediliyor(true);
    try {
      const ayarListesi = [
        { anahtar: 'telefon', deger: telefon }, 
        { anahtar: 'eposta', deger: eposta }, 
        { anahtar: 'duyuru', deger: duyuru }, 
        { anahtar: 'adres', deger: adres }, 
        { anahtar: 'hakkimizda', deger: hakkimizda },
        { anahtar: 'calismaSaatleri', deger: calismaSaatleri },
        { anahtar: 'haritaUrl', deger: haritaUrl }
      ];
      for (const ayar of ayarListesi) { 
        const res = await fetch('/api/ayarlar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ayar) });
        if (!res.ok) throw new Error('Ayar kaydedilemedi');
      }
      alert("Vitrin ayarları kaydedildi! ✔");
    } catch (err) { alert("Hata"); } finally { setKaydediliyor(false); }
  };

  const handleAracSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!plaka || plaka.trim().length < 5) {
      alert("⚠️ Lütfen geçerli bir plaka girin!");
      return;
    }

    if (plakaAranmaYapildi && !plakaSonuc && !duzenlemeId) {
      if (!marka || !model || !secilenMusteri) {
        alert("⚠️ Yeni araç için marka, model ve müşteri seçimi zorunludur!");
        return;
      }
    }

    const isUpdate = !!duzenlemeId;

    const veri: any = {
      plaka: plaka.toUpperCase().trim(),
      kmBilgisi: Number(kmBilgisi) || 0,
      sikayet: sikayet,
      tahminiTeslimTarihi: tahminiTeslimTarihi || null,
    };

    if (isUpdate) {
      veri.id = duzenlemeId;
      veri.marka = marka;
      veri.model = model;
      veri.kmBilgisi = Number(kmBilgisi) || 0;

      const res = await fetch('/api/araclar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(veri),
      });

      if (res.ok) {
        alert("İş emri güncellendi! 💾");
        formuTemizle();
        verileriYukle();
      } else {
        const hata = await res.json();
        alert("Hata: " + (hata.error || "Güncelleme başarısız"));
      }
    } else {
      veri.eforSaat = Number(eforSaat) || 1;
      veri.resimUrl = resimBase64;

      if (!plakaSonuc) {
        veri.marka = marka;
        veri.model = model;
        veri.saseNo = saseNo;
        veri.musteriId = Number(secilenMusteri);
      }

      const res = await fetch('/api/araclar', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify(veri) 
      });

      if (res.ok) { 
        alert("İş emri başarıyla oluşturuldu! 🛠️"); 
        formuTemizle();
        verileriYukle(); 
      } else {
        const hata = await res.json();
        alert("Hata: " + (hata.error || "Bilinmeyen hata"));
      }
    }
  };

  const formuTemizle = () => {
    setDuzenlemeId(null);
    setPlaka('');
    setMarka('');
    setModel('');
    setSaseNo('');
    setMotorNo('');
    setSecilenMusteri('');
    setKmBilgisi('');
    setSikayet('');
    setTahminiTeslimTarihi('');
    setEforSaat('1');
    setResimBase64('');
    setPlakaSonuc(null);
    setPlakaAranmaYapildi(false);
    setYeniAracModu(false);
    setYil('');
    setRenk('');
  };

  const handleDurumGuncelle = async (id: number, yeniDurum: string) => {
    const res = await fetch('/api/araclar', { 
      method: 'PUT', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ id, durum: yeniDurum }) 
    });
    if (res.ok) { 
      if (yeniDurum === 'Teslim Edildi') alert("Araç teslim edildi! 🏁"); 
      verileriYukle(); 
    }
  };

  const DURUMLAR = ['Servise Kabul Edildi', 'İşlemde', 'Kalite Kontrol', 'Teslime Hazır', 'Teslim Edildi'];
  const DURUM_RENKLERI: Record<string, string> = {
    'Servise Kabul Edildi': 'text-blue-400 border-blue-800/50 bg-blue-900/20',
    'İşlemde': 'text-amber-400 border-amber-800/50 bg-amber-900/20',
    'Kalite Kontrol': 'text-purple-400 border-purple-800/50 bg-purple-900/20',
    'Teslime Hazır': 'text-emerald-400 border-emerald-800/50 bg-emerald-900/20',
    'Teslim Edildi': 'text-green-400 border-green-800/50 bg-green-900/20',
  };

  const handleDuzenleModu = (isEmri: any) => {
    setDuzenlemeId(isEmri.id);
    setPlaka(isEmri.arac?.plaka || '');
    setMarka(isEmri.arac?.marka || '');
    setModel(isEmri.arac?.model || '');
    setSaseNo(isEmri.arac?.saseNo || '');
    setSikayet(isEmri.sikayet || '');
    setKmBilgisi(String(isEmri.kmBilgisi || ''));
    setResimBase64(isEmri.arac?.resimUrl || '');
    setEforSaat(String(isEmri.eforSaat || 1));
    setTahminiTeslimTarihi(isEmri.tahminiTeslimTarihi ? new Date(isEmri.tahminiTeslimTarihi).toISOString().split('T')[0] : '');
    
    setPlakaSonuc({
      id: isEmri.arac?.id,
      plaka: isEmri.arac?.plaka,
      marka: isEmri.arac?.marka,
      model: isEmri.arac?.model,
      saseNo: isEmri.arac?.saseNo,
      musteri: isEmri.arac?.sahip || null,
    });
    if (isEmri.arac?.sahip) {
      setSecilenMusteri(String(isEmri.arac.sahip.id));
    }
    setPlakaAranmaYapildi(true);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAracSil = async (id: number) => {
    if (!confirm("Silinsin mi?")) return;
    const res = await fetch(`/api/araclar?id=${id}`, { method: 'DELETE' });
    if (res.ok) { alert("Silindi."); verileriYukle(); }
  };

  // AYARLAR SEKMESI ICERIGI
  const renderAyarlar = () => (
    <div className="animate-fadeIn space-y-6 max-w-4xl mx-auto">
      {/* Firma Bilgileri */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-lg">🏢</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Firma Bilgileri</h3>
            <p className="text-[10px] text-slate-500">İşletme iletişim ve adres bilgileri</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Firma Adı</label>
            <input type="text" value="Örnek VAG Oto Servis" readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-white outline-none text-xs cursor-not-allowed opacity-70" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Telefon</label>
            <input type="text" value={telefon} onChange={(e) => setTelefon(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-blue-500 text-xs" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Adres</label>
            <textarea rows={2} value={adres} onChange={(e) => setAdres(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-blue-500 text-xs leading-relaxed" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Çalışma Saatleri</label>
            <input type="text" value={calismaSaatleri} onChange={(e) => setCalismaSaatleri(e.target.value)} placeholder="Hafta İçi: 09:00 - 19:00" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-blue-500 text-xs" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">E-posta</label>
            <input type="email" value={eposta} onChange={(e) => setEposta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-blue-500 text-xs" />
          </div>
        </div>
      </div>

      {/* SMS Ayarları */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-lg">📱</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">SMS Ayarları</h3>
            <p className="text-[10px] text-slate-500">Netgsm SMS servisi yapılandırması</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">SMS Servisi</label>
            <input type="text" value="Netgsm" readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-white outline-none text-xs cursor-not-allowed opacity-70" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">SMS Başlığı</label>
            <input type="text" value="ÖRNEK VAG" readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-white outline-none text-xs cursor-not-allowed opacity-70" />
          </div>
        </div>
      </div>

      {/* Personel Yönetimi */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-lg">👨‍🔧</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Personel Yönetimi</h3>
            <p className="text-[10px] text-slate-500">Çalışan ekleme, düzenleme ve yetkilendirme</p>
          </div>
        </div>
        <p className="text-slate-400 text-xs mb-4">Personel yönetimi için "Çalışan &amp; Yetki Yönetimi" sekmesini kullanın.</p>
        <button onClick={() => setAktifSekme('kullanici')} className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2.5 rounded-lg text-xs transition shadow-md">
          👥 Personel Yönetimine Git
        </button>
      </div>

      {/* Site Ayarları */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-lg">🎨</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Site Ayarları</h3>
            <p className="text-[10px] text-slate-500">Vitrin sayfası içerik ve duyuru yönetimi</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Duyuru Metni</label>
            <input type="text" value={duyuru} onChange={(e) => setDuyuru(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-emerald-500 text-xs" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Hakkımızda</label>
            <textarea rows={4} value={hakkimizda} onChange={(e) => setHakkimizda(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-emerald-500 text-xs leading-relaxed" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">İletişim Bilgileri</label>
            <input type="text" value={telefon} onChange={(e) => setTelefon(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-emerald-500 text-xs" />
          </div>
        </div>
        <div className="mt-5 pt-4 border-t border-slate-800">
          <button onClick={handleAyarlariKaydet} disabled={kaydediliyor} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-lg text-xs transition shadow-md uppercase tracking-wider">
            {kaydediliyor ? 'Kaydediliyor...' : 'Tüm Ayarları Kaydet 💾'}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <AdminSidebar
        aktifSekme={aktifSekme}
        setAktifSekme={setAktifSekme}
        userName={userName}
        onCikis={cikisYap}
      />
      <div className="min-h-screen bg-slate-950 text-xs font-sans text-slate-300 lg:pl-64">
        <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
          <div className="bg-slate-900/80 backdrop-blur-sm p-4 lg:p-5 rounded-xl border border-slate-800/80 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-3 shadow-2xl">
            <div>
              <h1 className="text-sm font-black text-white tracking-widest uppercase">🔴 ÖRNEK VAG MERKEZİ YÖNETİM ÜSSÜ</h1>
              <p className="text-slate-500 mt-0.5">Tek tıkla tüm atölye, vitrin ve çalışan kontrolü</p>
            </div>
            <button onClick={() => window.location.replace('/')} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold transition shadow-md">Canlı Vitrini Gör 🏠</button>
          </div>

          <div className="grid grid-cols-3 gap-2 border-b border-slate-800 pb-4 font-mono font-bold">
            <button onClick={() => setAktifSekme('vitrin')} className={`py-3 rounded-lg border uppercase transition tracking-wider ${aktifSekme === 'vitrin' ? 'bg-emerald-600 border-emerald-500 text-white font-black shadow-lg scale-[1.01]' : 'bg-slate-900 border-slate-800 hover:bg-slate-800'}`}>🌐 Vitrin / Anasayfa Düzenle</button>
            <button onClick={() => setAktifSekme('isemri')} className={`py-3 rounded-lg border uppercase transition tracking-wider ${aktifSekme === 'isemri' ? 'bg-blue-600 border-blue-500 text-white font-black shadow-lg scale-[1.01]' : 'bg-slate-900 border-slate-800 hover:bg-slate-800'}`}>📋 İş Emirleri &amp; Arıza Takip</button>
            <button onClick={() => setAktifSekme('kullanici')} className={`py-3 rounded-lg border uppercase transition tracking-wider ${aktifSekme === 'kullanici' ? 'bg-purple-600 border-purple-500 text-white font-black shadow-lg scale-[1.01]' : 'bg-slate-900 border-slate-800 hover:bg-slate-800'}`}>👥 Çalışan &amp; Yetki Yönetimi</button>
          </div>

          {aktifSekme === 'vitrin' && (
            <div className="animate-fadeIn">
              <form onSubmit={handleAyarlariKaydet} className="bg-slate-900 p-6 rounded-xl border border-slate-800 space-y-4 shadow-2xl max-w-2xl mx-auto">
                <h3 className="font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2">🌐 ANASAYFADAKİ METİNLERİ VE BİLGİLERİ GÜNCELLE</h3>
                <div className="space-y-3 font-medium">
                  <div><label className="block text-slate-400 mb-1">Dükkan Telefon Numarası</label><input type="text" value={telefon} onChange={(e) => setTelefon(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">Kurumsal E-posta Adresi</label><input type="email" value={eposta} onChange={(e) => setEposta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">En Üst Şerit Duyuru Spotu</label><input type="text" value={duyuru} onChange={(e) => setDuyuru(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">⏰ Atölye Çalışma Saatleri Periyodu</label><input type="text" placeholder="Hafta İçi: 09:00 - 19:00, Cmt: 09:00" value={calismaSaatleri} onChange={(e) => setCalismaSaatleri(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">🔗 Google Haritalar Konum / Sosyal Medya Linki</label><input type="text" placeholder="https://maps.google.com/..." value={haritaUrl} onChange={(e) => setHaritaUrl(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">Harita / Açık Adres Yazısı</label><textarea rows={2} value={adres} onChange={(e) => setAdres(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500" /></div>
                  <div><label className="block text-slate-400 mb-1">Hakkımızda / Biz Kimiz Bölümü Metni</label><textarea rows={5} value={hakkimizda} onChange={(e) => setHakkimizda(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-emerald-500 leading-relaxed" /></div>
                </div>
                <button type="submit" disabled={kaydediliyor} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg transition uppercase font-mono shadow-md">{kaydediliyor ? 'Mühürleniyor...' : 'Değişiklikleri Canlıya Bas ✔'}</button>
              </form>
            </div>
          )}

          {aktifSekme === 'isemri' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              <div className="lg:col-span-4 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-2xl h-fit">
                <h3 className="font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 mb-4">{duzenlemeId ? '🔄 İŞ EMRİNİ DÜZENLE' : '✦ HIZLI İŞ EMRİ BAŞLAT'}</h3>
                <form onSubmit={handleAracSubmit} className="space-y-4 font-medium">
                  <div>
                    <label className="block text-slate-400 mb-1">Plaka *</label>
                    <div className="relative">
                      <input type="text" required placeholder="34 ABC 123" value={plaka} onChange={(e) => setPlaka(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none font-mono tracking-widest focus:border-blue-600 pr-8" />
                      {plakaSorgulaniyor && (<span className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-400 animate-pulse">🔍</span>)}
                    </div>
                    {plakaAranmaYapildi && !plakaSorgulaniyor && (
                      <div className={`mt-1 text-[10px] font-bold ${plakaSonuc ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {plakaSonuc ? '✅ Araç bulundu' : '🆕 Yeni araç kaydedilecek'}
                      </div>
                    )}
                  </div>

                  {plakaSonuc && (
                    <div className="bg-slate-950/50 border border-emerald-900/30 rounded-lg p-3 space-y-2">
                      <div className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-1">📋 Kayıtlı Araç Bilgileri</div>
                      <div>
                        <label className="block text-slate-500 text-[10px]">Müşteri</label>
                        <input type="text" readOnly value={plakaSonuc.musteri?.isimSoyisim || 'Atanmamış'} className="w-full bg-slate-950 text-white p-2 rounded border border-slate-800 text-xs font-bold cursor-not-allowed opacity-80" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className="block text-slate-500 text-[10px]">Marka</label><input type="text" readOnly value={plakaSonuc.marka} className="w-full bg-slate-950 text-white p-2 rounded border border-slate-800 text-xs cursor-not-allowed opacity-80" /></div>
                        <div><label className="block text-slate-500 text-[10px]">Model</label><input type="text" readOnly value={plakaSonuc.model} className="w-full bg-slate-950 text-white p-2 rounded border border-slate-800 text-xs cursor-not-allowed opacity-80" /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className="block text-slate-500 text-[10px]">Şase No</label><input type="text" readOnly value={plakaSonuc.saseNo || 'Kayıtlı değil'} className="w-full bg-slate-950 text-white p-2 rounded border border-slate-800 text-xs font-mono cursor-not-allowed opacity-80" /></div>
                        <div><label className="block text-slate-500 text-[10px]">Motor No</label><input type="text" readOnly value={plakaSonuc.motorNo || 'Kayıtlı değil'} className="w-full bg-slate-950 text-white p-2 rounded border border-slate-800 text-xs font-mono cursor-not-allowed opacity-80" /></div>
                      </div>
                      {plakaSonuc.gecmis && plakaSonuc.gecmis.toplamServisSayisi > 0 && (
                        <div className="bg-slate-950 border border-blue-900/30 rounded p-2 mt-1 space-y-1">
                          <div className="text-[9px] text-blue-400 font-bold uppercase tracking-wider">📜 Araç Geçmişi</div>
                          <div className="grid grid-cols-2 gap-1 text-[9px]">
                            <div className="text-slate-400">Toplam Servis:</div>
                            <div className="text-white font-bold">{plakaSonuc.gecmis.toplamServisSayisi}</div>
                            <div className="text-slate-400">Son Servis:</div>
                            <div className="text-white font-bold">{plakaSonuc.gecmis.sonServisTarihi ? new Date(plakaSonuc.gecmis.sonServisTarihi).toLocaleDateString('tr-TR') : '-'}</div>
                            <div className="text-slate-400">Son İşlem:</div>
                            <div className="text-white font-bold truncate">{plakaSonuc.gecmis.sonYapilanIslem || '-'}</div>
                            <div className="text-slate-400">Son Durum:</div>
                            <div className="text-white font-bold">{plakaSonuc.gecmis.sonDurum || '-'}</div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {plakaAranmaYapildi && !plakaSonuc && !plakaSorgulaniyor && !yeniAracModu && (
                    <div className="bg-slate-950/50 border border-red-900/30 rounded-lg p-4 space-y-2 animate-fadeIn text-center">
                      <div className="text-[11px] text-red-400 font-bold">⚠️ Bu plaka sistemde kayıtlı değildir.</div>
                      <button type="button" onClick={() => setYeniAracModu(true)} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-lg text-xs shadow-md transition">➕ Yeni Araç Oluştur</button>
                    </div>
                  )}

                  {yeniAracModu && (
                    <div className="bg-slate-950/50 border border-amber-900/30 rounded-lg p-3 space-y-2 animate-fadeIn">
                      <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider mb-1">🆕 Yeni Araç Oluştur</div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className="block text-slate-400 mb-1">Plaka *</label><input type="text" required placeholder="34 ABC 123" value={plaka} onChange={(e) => setPlaka(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none font-mono tracking-widest focus:border-yellow-600" /></div>
                        <div><label className="block text-slate-400 mb-1">Şase No *</label><input type="text" required placeholder="WVWZZZ..." value={saseNo} onChange={(e) => setSaseNo(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none font-mono focus:border-yellow-600" /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className="block text-slate-400 mb-1">Marka *</label><input type="text" required placeholder="Audi / VW" value={marka} onChange={(e) => setMarka(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-yellow-600" /></div>
                        <div><label className="block text-slate-400 mb-1">Model *</label><input type="text" required placeholder="A4 / Golf" value={model} onChange={(e) => setModel(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-yellow-600" /></div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div><label className="block text-slate-400 mb-1">Model Yılı</label><input type="number" min={1990} max={2025} placeholder="2023" value={yil} onChange={(e) => setYil(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-yellow-600" /></div>
                        <div><label className="block text-slate-400 mb-1">Renk</label><input type="text" placeholder="Beyaz / Siyah" value={renk} onChange={(e) => setRenk(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-yellow-600" /></div>
                      </div>
                      <div>
                        <label className="block text-slate-400 mb-1">Müşteri Seç *</label>
                        <select required value={secilenMusteri} onChange={(e) => setSecilenMusteri(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-yellow-600">
                          <option value="">-- Müşteri Seç --</option>
                          {kullaniciListesi.filter((k: any) => k.rol !== 'ADMIN').map((k: any) => (
                            <option key={k.id} value={k.id}>{k.isimSoyisim}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-slate-800 pt-3 mt-2">
                    <div className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-2">🔧 Servis Bilgileri</div>
                    <div className="grid grid-cols-2 gap-2">
                      <div><label className="block text-slate-400 mb-1">KM</label><input type="number" min={0} placeholder="125000" value={kmBilgisi} onChange={(e) => setKmBilgisi(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-blue-600" /></div>
                      <div><label className="block text-slate-400 mb-1">Tahmini Teslim</label><input type="date" value={tahminiTeslimTarihi} onChange={(e) => setTahminiTeslimTarihi(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-blue-600" /></div>
                    </div>
                    <div className="mt-2">
                      <label className="block text-slate-400 mb-1">Yapılacak İşlem / Şikayet *</label>
                      <textarea required rows={3} placeholder="Arıza / yapılacak işlem detayı..." value={sikayet} onChange={(e) => setSikayet(e.target.value)} className="w-full bg-slate-950 border border-slate-800 p-2.5 rounded text-white outline-none focus:border-blue-600 leading-relaxed" />
                    </div>
                    <div className="flex justify-between items-center bg-slate-950 p-3 border border-slate-800 rounded-lg mt-2">
                      <span className="text-slate-400 font-bold text-[10px] uppercase">📈 HARCANACAK EFOR (SAAT):</span>
                      <input type="number" required min={1} value={eforSaat} onChange={(e) => setEforSaat(e.target.value)} className="w-20 bg-slate-900 border border-slate-800 p-2 rounded text-center text-white font-mono font-bold text-xs" />
                    </div>
                    <div className="mt-2">
                      <label className="block text-slate-400 mb-1">📸 Araç Fotoğrafı</label>
                      <input type="file" accept="image/*" capture="environment" onChange={handleFotoSec} className="text-xs text-slate-500 cursor-pointer w-full bg-slate-950 p-2 rounded border border-slate-800" />
                    </div>
                  </div>
                  
                  <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg shadow uppercase font-mono">
                    {duzenlemeId ? 'Güncelle 💾' : plakaSonuc ? 'Yeni İş Emri Oluştur 📋' : 'Aracı Kaydet & İş Emri Oluştur 🛠️'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-8 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-2xl">
                <div className="flex space-x-4 border-b border-slate-800 pb-2 mb-4">
                  <button onClick={() => setIsemriAltSekme('aktif')} className={`pb-2 text-xs font-bold uppercase tracking-wider transition ${isemriAltSekme === 'aktif' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>🔧 Aktif İş Emirleri</button>
                  <button onClick={() => setIsemriAltSekme('gecmis')} className={`pb-2 text-xs font-bold uppercase tracking-wider transition ${isemriAltSekme === 'gecmis' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-500 hover:text-slate-300'}`}>📦 Servis Geçmişi</button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-mono">
                        <th className="py-2">PLAKA</th>
                        <th className="py-2">ARAÇ/İŞLEM</th>
                        <th className="py-2 text-left">ARAÇ SAHİBİ</th>
                        <th className="py-2">KM</th>
                        <th className="py-2">DURUM</th>
                        <th className="py-2 text-right">OPERASYONEL AKSİYONLAR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 font-medium">
                      {(function() {
                        const filtrelenmis = araclar.filter((isemri: any) => {
                          if (isemriAltSekme === 'aktif') return !isemri.isKapali && !isemri.cikisTarihi;
                          return isemri.isKapali || isemri.cikisTarihi;
                        });
                        return filtrelenmis.map((isemri: any) => {
                          const kapaliKontrol = isemri.isKapali === true;
                          return (
                            <tr key={isemri.id} className={`hover:bg-slate-950/40 transition ${kapaliKontrol ? 'opacity-60' : ''}`}>
                              <td className="py-3 font-mono font-bold text-yellow-500 tracking-wider text-sm">
                                {isemri.arac?.plaka || "BİLİNMİYOR"}
                                {kapaliKontrol && <span className="ml-2 text-[9px] text-red-400 font-bold">🔒 KAPALI</span>}
                              </td>
                              <td className="py-3 text-white uppercase">
                                <div className="font-bold text-[11px]">{isemri.arac?.marka} {isemri.arac?.model}</div>
                                <div className="text-[10px] text-slate-500 truncate max-w-[180px]">{isemri.sikayet}</div>
                              </td>
                              <td className="py-3 text-[11px] text-amber-500 font-bold">👤 {isemri.arac?.sahip ? isemri.arac.sahip.isimSoyisim : "ATANMADI"}</td>
                              <td className="py-3 font-mono text-blue-400 font-bold text-xs">{isemri.kmBilgisi || 0} km</td>
                              <td className="py-3">
                                <select
                                  value={isemri.durum === 'Tamamlandi' ? 'Teslim Edildi' : isemri.durum}
                                  onChange={(e) => handleDurumGuncelle(isemri.id, e.target.value)}
                                  className={`text-[10px] font-bold px-2 py-1 rounded-lg border outline-none cursor-pointer transition-all ${
                                    isemri.cikisTarihi ? 'text-green-400 border-green-800/50 bg-green-900/30 cursor-not-allowed opacity-60' : (DURUM_RENKLERI[isemri.durum === 'Tamamlandi' ? 'Teslim Edildi' : isemri.durum] || 'text-slate-400 border-slate-700 bg-slate-800')
                                  }`}
                                  disabled={!!isemri.cikisTarihi}
                                >
                                  {DURUMLAR.map((d) => (
                                    <option key={d} value={d} className="bg-slate-900 text-white">{d}</option>
                                  ))}
                                </select>
                              </td>
                              <td className="py-3 text-right space-x-2 whitespace-nowrap">
                                <button onClick={() => handleDuzenleModu(isemri)} className="bg-amber-600 hover:bg-amber-500 text-white font-black px-4 py-2 rounded-lg text-xs shadow-md">⚙️ Ayar</button>
                                {!kapaliKontrol && !isemri.cikisTarihi && (
                                  <button onClick={async () => {
                                    const res = await fetch('/api/araclar', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: isemri.id, isKapali: true }) });
                                    if (res.ok) { alert("🔒 İş emri kapatıldı!"); verileriYukle(); } else { alert("⚠️ Kapatma başarısız!"); }
                                  }} className="bg-red-700 hover:bg-red-600 text-white font-black px-4 py-2 rounded-lg text-xs shadow-md">🔒 Kapat</button>
                                )}
                                <button onClick={() => handleAracSil(isemri.id)} className="bg-red-600 hover:bg-red-500 text-white font-black px-4 py-2 rounded-lg text-xs shadow-md">❌ Sil</button>
                              </td>
                            </tr>
                          );
                        });
                      })()}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {aktifSekme === 'kullanici' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              <div className="lg:col-span-4 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-2xl h-fit">
                <h3 className="font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 mb-4">{duzenlenenKullaniciId ? '🔄 PERSONEL BİLGİLERİNİ GÜNCELLE' : '👤 SIFIRDAN PERSONEL TANIMLA'}</h3>
                <form onSubmit={(e) => e.preventDefault()} className="space-y-4 font-medium text-slate-400">
                  <div><label className="block mb-1">Adı Soyadı *</label><input type="text" required placeholder="Usta Ahmet" value={yeniPersonelIsim} onChange={(e) => setYeniPersonelIsim(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none focus:border-purple-500" /></div>
                  <div><label className="block mb-1">E-posta Adresi *</label><input type="email" required placeholder="ahmet@example.com" value={yeniPersonelEposta} onChange={(e) => setYeniPersonelEposta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none font-mono focus:border-purple-500" /></div>
                  <div><label className="block mb-1 text-red-400 font-bold">📱 SMS Alacak Telefon Numarası *</label><input type="tel" required maxLength={10} placeholder="5000000000" value={yeniPersonelTelefon} onChange={(e) => setYeniPersonelTelefon(e.target.value.replace(/\D/g, ''))} className="w-full bg-slate-950 border border-red-900/50 rounded p-2.5 text-white font-mono font-bold outline-none focus:border-purple-500" /></div>
                  <div><label className="block mb-1">Giriş Şifresi {duzenlenenKullaniciId && '(Değiştirmek istemiyorsanız boş bırakın)'}</label><input type="text" placeholder="••••••••" value={yeniPersonelSifre} onChange={(e) => setYeniPersonelSifre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none font-mono focus:border-purple-500" /></div>
                  <div><label className="block mb-1">Yetki Derecesi *</label><select value={yeniPersonelRol} onChange={(e) => setYeniPersonelRol(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2.5 text-white outline-none font-bold focus:border-purple-500"><option value="ADMIN">👑 ADMIN (Yönetici)</option><option value="Musteri">👤 MÜŞTERİ / PERSONEL</option></select></div>
                  <div className="flex space-x-2 pt-2">
                    <button type="button" onClick={() => { if(!yeniPersonelIsim || !yeniPersonelEposta || !yeniPersonelTelefon) { alert("⚠️ Lütfen zorunlu alanları eksiksiz doldurun!"); return; } setPersonelModalAcik(true); }} className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-lg shadow uppercase font-mono transition text-xs">
                      {duzenlenenKullaniciId ? 'Değişikliği Kaydet 💾' : 'Sisteme Enjekte Et 🚀'}
                    </button>
                    {duzenlenenKullaniciId && (
                      <button type="button" onClick={() => { setDuzenlenenKullaniciId(null); setYeniPersonelIsim(''); setYeniPersonelEposta(''); setYeniPersonelSifre(''); setYeniPersonelTelefon(''); }} className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-3 rounded-lg font-bold transition text-xs">İptal</button>
                    )}
                  </div>
                </form>
              </div>

              <div className="lg:col-span-8 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-2xl">
                <h3 className="font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-2 mb-3">👥 MEVCUT PERSONEL / ÜYE KADROSU LİSTESİ</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-500 text-[10px] uppercase font-mono">
                        <th className="py-2">İSİM SOYİSİM</th>
                        <th className="py-2">TELEFON / E-POSTA</th>
                        <th className="py-2">YETKİ</th>
                        <th className="py-2 text-right">YÖNETİMSEL OPERASYONLAR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50 font-medium">
                      {kullaniciListesi.map((k: any) => (
                        <tr key={k.id} className="hover:bg-slate-950/40 transition">
                          <td className="py-3 text-white font-bold uppercase text-[11px]">{k.isimSoyisim}</td>
                          <td className="py-3 font-mono text-[11px]">
                            {k.telefon ? (<div className="text-purple-400 font-bold">📱 {k.telefon}</div>) : (<div className="text-red-400 font-bold animate-pulse">⚠️ TELEFON YOK!</div>)}
                            <div className="text-slate-500">{k.eposta}</div>
                          </td>
                          <td className="py-3">{k.rol === 'ADMIN' ? <span className="text-red-400 font-bold">🛠️ ADMIN</span> : <span className="text-slate-400">👤 MÜŞTERİ</span>}</td>
                          <td className="py-3 text-right space-x-2 whitespace-nowrap">
                            <button disabled={yetkiYukleniyor} onClick={() => handleRolDegisTetikle(k.id, k.rol)} className={`font-mono text-[10px] uppercase px-3 py-2 rounded-lg font-bold shadow-md transition ${k.rol === 'ADMIN' ? 'bg-slate-800 text-white hover:bg-slate-700' : 'bg-red-600 text-white hover:bg-red-500 shadow-red-900/30'}`}>
                              {k.rol === 'ADMIN' ? 'Yetki Al ⚙️' : 'Admin Yap 👑'}
                            </button>
                            <button onClick={() => handleKullaniciDuzenleModu(k)} className="bg-amber-600 hover:bg-amber-500 text-white font-black px-3 py-2 rounded-lg text-[10px] shadow-md shadow-amber-900/30 transition uppercase">📝 Düzenle</button>
                            <button onClick={() => handleKullaniciSil(k.id)} className="bg-red-700 hover:bg-red-600 text-white font-black px-3 py-2 rounded-lg text-[10px] shadow-md shadow-red-950/30 transition uppercase">🗑️ Sil</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {aktifSekme === 'ayarlar' && renderAyarlar()}
        </div>

        {dogrulamaModalAcik && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#0f1423] border border-red-900/40 w-full max-w-sm rounded-xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-red-400 font-mono tracking-wider">⚠️ KRİTİK YETKİ GÜNCELLEME ONAYI</h3>
              <form onSubmit={handleOnayliRolDegistir} className="space-y-4">
                <div><label className="block text-slate-400 mb-1.5 font-medium">Yönetici Şifresi</label><input type="password" required value={onayAdminSifre} onChange={(e) => setOnayAdminSifre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono outline-none" /></div>
                <div className="flex space-x-2"><button type="submit" disabled={yetkiYukleniyor} className="flex-1 bg-red-600 text-white font-bold py-2 rounded uppercase">{yetkiYukleniyor ? 'Mühürleniyor...' : 'Onayla ⚡'}</button><button type="button" onClick={() => setDogrulamaModalAcik(false)} className="bg-slate-800 text-white px-4 py-2 rounded font-bold">İptal</button></div>
              </form>
            </div>
          </div>
        )}

        {personelModalAcik && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#0f1423] border border-blue-900/40 w-full max-w-sm rounded-xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-blue-400 font-mono tracking-wider">⚠️ KRİTİK İŞLEM ONAYI</h3>
              <form onSubmit={handleManuelPersonelEkle} className="space-y-4">
                <div><label className="block text-slate-400 mb-1.5 font-medium">Yönetici Şifresi</label><input type="password" required value={personelEklemeSifre} onChange={(e) => setPersonelEklemeSifre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white font-mono outline-none" /></div>
                <div className="flex space-x-2"><button type="submit" disabled={personelEkleniyor} className="flex-1 bg-blue-600 text-white font-bold py-2 rounded uppercase">{personelEkleniyor ? 'Mühürleniyor...' : 'Mühürle ⚡'}</button><button type="button" onClick={() => { setPersonelModalAcik(false); setPersonelEklemeSifre(''); }} className="bg-slate-800 text-white px-4 py-2 rounded font-bold">İptal</button></div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

