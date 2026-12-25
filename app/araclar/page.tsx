'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import MusteriSidebar from '../components/MusteriSidebar';

function AraclarPageContent() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab');

  const [araclar, setAraclar] = useState<any[]>([]);
  const [kullaniciRol, setKullaniciRol] = useState<string | null>(null);
  const [kullaniciAd, setKullaniciAd] = useState<string>('');
  const [kullaniciEposta, setKullaniciEposta] = useState<string>('');
  const [loginModalAcik, setLoginModalAcik] = useState(false);
  const [girisEposta, setGirisEposta] = useState('');
  const [girisSifre, setGirisSifre] = useState('');
  const [loginSmsAsamasi, setLoginSmsAsamasi] = useState(false);
  const [loginGirilenSms, setLoginGirilenSms] = useState('');
  
  const [aktifSekme, setAktifSekme] = useState<'garaj' | 'gecmis' | 'ayarlar'>('garaj');

  // Hesap Ayarları state'leri
  const [hesapIsim, setHesapIsim] = useState('');
  const [hesapTelefon, setHesapTelefon] = useState('');
  const [hesapEposta, setHesapEposta] = useState('');
  const [hesapSifre, setHesapSifre] = useState('');
  const [hesapSifreTekrar, setHesapSifreTekrar] = useState('');
  const [hesapKaydediliyor, setHesapKaydediliyor] = useState(false);

  // Bildirim tercihleri
  const [smsBildirim, setSmsBildirim] = useState(true);
  const [epostaBildirim, setEpostaBildirim] = useState(true);
  const [durumGuncelleme, setDurumGuncelleme] = useState(true);
  const [teslimBildirim, setTeslimBildirim] = useState(true);

  useEffect(() => {
    const rol = localStorage.getItem('user_role');
    const userId = localStorage.getItem('user_id');
    const kayitliIsim = localStorage.getItem('user_name');
    const kayitliEposta = localStorage.getItem('user_email');
    
    setKullaniciRol(rol === 'ADMIN' ? 'ADMIN' : (rol ? 'Musteri' : null));
    setKullaniciAd(kayitliIsim || '');
    setKullaniciEposta(kayitliEposta || '');
    
    // Profil bilgilerini state'e al
    setHesapIsim(kayitliIsim || '');
    setHesapEposta(kayitliEposta || '');
    
    // URL'den tab parametresini oku
    if (tabParam === 'aktif' || tabParam === 'garaj') {
      setAktifSekme('garaj');
    } else if (tabParam === 'gecmis') {
      setAktifSekme('gecmis');
    }

    const araclariGetir = async () => {
      if (!userId && rol !== 'ADMIN') return;

      const res = await fetch('/api/araclar', { cache: 'no-store' });
      if (res.status === 403) {
        // Oturum süresi dolmuş
        localStorage.clear();
        setKullaniciRol(null);
        return;
      }
      const profilRes = await fetch('/api/profil', { cache: 'no-store' });
      if (profilRes.ok) {
        const profil = await profilRes.json();
        setHesapTelefon(profil.telefon || '');
        setHesapEposta(profil.eposta || '');
      }
      if (res.ok) {
        setAraclar(await res.json());
      }
    };

    araclariGetir();
  }, [tabParam]);

  const aktifAraclar = araclar.filter((a: any) => !a.isKapali && !a.cikisTarihi);
  const gecmisAraclar = araclar.filter((a: any) => a.isKapali || a.cikisTarihi);

  const handleOrtakGiris = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!loginSmsAsamasi) {
        const res = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eposta: girisEposta, sifre: girisSifre, asama: 'sifre_kontrol' }),
        });
        const data = await res.json();

        if (res.ok && data.smsGonderildi) {
          alert("Giriş bilgileri doğru! Telefonunuza 6 haneli onay kodu gönderildi. 📱");
          setLoginSmsAsamasi(true);
        } else {
          alert(data.error || "Giriş başarısız!");
        }
      } else {
        const res = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eposta: girisEposta, smsKodu: loginGirilenSms, asama: 'sms_onay' }),
        });
        const data = await res.json();

        if (res.ok && data.rol) {
          localStorage.clear();
          const yeniRol = String(data.rol).toUpperCase() === 'ADMIN' ? 'ADMIN' : 'Musteri';
          localStorage.setItem('user_role', yeniRol);
          localStorage.setItem('user_name', data.isim || '');
          localStorage.setItem('user_id', String(data.id));
          localStorage.setItem('user_email', data.eposta || '');
          setLoginModalAcik(false);
          setLoginSmsAsamasi(false);
          setGirisEposta('');
          setGirisSifre('');
          setLoginGirilenSms('');

          if (yeniRol === 'ADMIN') {
            window.location.replace('/yonetim-paneli');
          } else {
            window.location.replace('/araclar');
          }
        } else {
          alert(data.error || "Girdiğiniz SMS kodu hatalı!");
        }
      }
    } catch (err) {
      alert("Giriş kapısı bağlantı hatası oluştu.");
    }
  };

  const handleCikis = () => {
    localStorage.clear();
    setKullaniciRol(null);
    fetch('/api/cikis', { method: 'POST' }).finally(() => window.location.reload());
  };

  const handleHesapKaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setHesapKaydediliyor(true);
    try {
      if (hesapSifre && hesapSifre !== hesapSifreTekrar) {
        alert("⚠️ Şifreler eşleşmiyor!");
        setHesapKaydediliyor(false);
        return;
      }

      const userId = localStorage.getItem('user_id');
      if (!userId) {
        alert("⚠️ Oturum bulunamadı!");
        setHesapKaydediliyor(false);
        return;
      }

      const guncelleVerisi: any = {
        isimSoyisim: hesapIsim,
        telefon: hesapTelefon,
      };
      
      if (hesapSifre) {
        guncelleVerisi.sifre = hesapSifre;
      }

      const res = await fetch('/api/profil', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guncelleVerisi),
      });

      if (res.ok) {
        localStorage.setItem('user_name', hesapIsim);
        setKullaniciAd(hesapIsim);
        alert("✅ Hesap bilgileriniz güncellendi!");
        setHesapSifre('');
        setHesapSifreTekrar('');
      } else {
        const hata = await res.json();
        alert("⚠️ " + (hata.error || "Güncelleme başarısız!"));
      }
    } catch (err) {
      alert("⚠️ Sunucu hatası!");
    } finally {
      setHesapKaydediliyor(false);
    }
  };

  const DURUMLAR = ['Servise Kabul Edildi', 'İşlemde', 'Kalite Kontrol', 'Teslime Hazır', 'Teslim Edildi'];
  
  const durumEtiketi = (durum: string, cikisTarihi: string | null) => {
    if (cikisTarihi) return { text: 'Teslim Edildi ✅', class: 'bg-green-900/40 text-green-300 border border-green-800/50' };
    if (durum === 'Servise Kabul Edildi') return { text: 'Servise Kabul Edildi 📋', class: 'bg-blue-900/40 text-blue-300 border border-blue-800/50' };
    if (durum === 'İşlemde') return { text: 'İşlemde 🔧', class: 'bg-amber-900/40 text-amber-300 border border-amber-800/50' };
    if (durum === 'Kalite Kontrol') return { text: 'Kalite Kontrol 🧼', class: 'bg-purple-900/40 text-purple-300 border border-purple-800/50' };
    if (durum === 'Teslime Hazır') return { text: 'Teslime Hazır 🚗', class: 'bg-emerald-900/40 text-emerald-300 border border-emerald-800/50' };
    return { text: durum || 'Servise Kabul Edildi 📋', class: 'bg-blue-900/40 text-blue-300 border border-blue-800/50' };
  };

  // İlerleme çubuğu bileşeni
  const IlerlemeCubugu = ({ mevcutDurum, cikisTarihi }: { mevcutDurum: string; cikisTarihi: string | null }) => {
    const sonDurum = cikisTarihi ? 'Teslim Edildi' : mevcutDurum;
    const simdikiAdim = DURUMLAR.indexOf(sonDurum);
    
    return (
      <div className="w-full py-4">
        <div className="flex items-center justify-between relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-800 z-0"></div>
          <div 
            className="absolute top-4 left-0 h-0.5 bg-gradient-to-r from-blue-500 via-amber-500 to-green-500 z-0 transition-all duration-700"
            style={{ width: `${(simdikiAdim / (DURUMLAR.length - 1)) * 100}%` }}
          ></div>
          
          {DURUMLAR.map((adim, idx) => {
            const tamamlandi = idx <= simdikiAdim && simdikiAdim !== -1;
            const suAnki = idx === simdikiAdim;
            
            return (
              <div key={adim} className="flex flex-col items-center z-10 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-500 shadow-lg border-2 ${
                  tamamlandi 
                    ? suAnki 
                      ? 'bg-blue-600 border-blue-400 text-white scale-110 animate-pulse shadow-blue-500/50' 
                      : 'bg-green-600 border-green-400 text-white scale-100'
                    : 'bg-gray-800 border-gray-700 text-gray-500 scale-95'
                }`}>
                  {tamamlandi ? (suAnki ? '📍' : '✅') : idx + 1}
                </div>
                <span className={`text-[8px] mt-1.5 font-bold whitespace-nowrap text-center transition-all duration-300 ${
                  tamamlandi ? (suAnki ? 'text-blue-300' : 'text-green-400') : 'text-gray-600'
                }`}>
                  {adim}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Hesap Ayarları Sayfası
  const renderHesapAyarlari = () => (
    <div className="animate-fadeIn space-y-6 max-w-3xl mx-auto">
      {/* Profil Bilgileri */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-lg">👤</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Profil Bilgileri</h3>
            <p className="text-[10px] text-slate-500">Kişisel bilgilerinizi güncelleyin</p>
          </div>
        </div>
        <form onSubmit={handleHesapKaydet} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Ad Soyad</label>
              <input type="text" value={hesapIsim} onChange={(e) => setHesapIsim(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-emerald-500 text-xs" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Telefon</label>
              <input type="tel" value={hesapTelefon} onChange={(e) => setHesapTelefon(e.target.value.replace(/\D/g, ''))} maxLength={10} placeholder="5XX XXX XXXX" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-emerald-500 text-xs font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">E-posta</label>
            <input type="email" value={hesapEposta} readOnly className="w-full bg-slate-950/50 border border-slate-800 rounded-lg p-2.5 text-white/60 outline-none text-xs cursor-not-allowed" />
            <p className="text-[9px] text-slate-600 mt-1">E-posta adresiniz değiştirilemez.</p>
          </div>
        </form>
      </div>

      {/* Şifre Değiştir */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-red-600/20 border border-red-500/30 flex items-center justify-center text-lg">🔐</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Şifre Değiştir</h3>
            <p className="text-[10px] text-slate-500">Hesap güvenliğiniz için şifrenizi düzenli olarak değiştirin</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Yeni Şifre</label>
            <input type="password" value={hesapSifre} onChange={(e) => setHesapSifre(e.target.value)} placeholder="••••••••" className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-white outline-none focus:border-red-500 text-xs" />
          </div>
          <div>
            <label className="block text-slate-400 mb-1.5 text-[11px] font-medium">Yeni Şifre Tekrar</label>
            <input type="password" value={hesapSifreTekrar} onChange={(e) => setHesapSifreTekrar(e.target.value)} placeholder="••••••••" className={`w-full bg-slate-950 border rounded-lg p-2.5 text-white outline-none text-xs ${
              hesapSifreTekrar && hesapSifre !== hesapSifreTekrar ? 'border-red-500' : 'border-slate-800 focus:border-red-500'
            }`} />
            {hesapSifreTekrar && hesapSifre !== hesapSifreTekrar && (
              <p className="text-[9px] text-red-400 mt-1">⚠️ Şifreler eşleşmiyor</p>
            )}
          </div>
        </div>
      </div>

      {/* Bildirim Tercihleri */}
      <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-800/80 p-6 shadow-2xl">
        <div className="flex items-center space-x-3 border-b border-slate-800 pb-4 mb-5">
          <div className="w-10 h-10 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-lg">🔔</div>
          <div>
            <h3 className="font-bold text-white uppercase tracking-wider text-sm">Bildirim Tercihleri</h3>
            <p className="text-[10px] text-slate-500">Size nasıl ulaşmamızı istersiniz?</p>
          </div>
        </div>
        <div className="space-y-3">
          {[
            { id: 'sms', label: 'SMS Bildirimleri', desc: 'İşlem durumu hakkında SMS al', value: smsBildirim, set: setSmsBildirim },
            { id: 'eposta', label: 'E-posta Bildirimleri', desc: 'Güncellemeler e-posta ile gönderilsin', value: epostaBildirim, set: setEpostaBildirim },
            { id: 'durum', label: 'Araç Durum Güncellemeleri', desc: 'Aracınızın durumu değişince bildirim al', value: durumGuncelleme, set: setDurumGuncelleme },
            { id: 'teslim', label: 'Teslim Bildirimleri', desc: 'Aracınız teslime hazır olunca haber ver', value: teslimBildirim, set: setTeslimBildirim },
          ].map((item) => (
            <label key={item.id} className="flex items-center justify-between p-3 bg-slate-950/50 rounded-lg border border-slate-800/50 cursor-pointer hover:bg-slate-950 transition group">
              <div className="flex-1">
                <p className="text-xs font-medium text-slate-200 group-hover:text-white transition">{item.label}</p>
                <p className="text-[10px] text-slate-500">{item.desc}</p>
              </div>
              <div className={`relative w-10 h-5 rounded-full transition-colors cursor-pointer ${
                item.value ? 'bg-emerald-600' : 'bg-slate-700'
              }`} onClick={() => item.set(!item.value)}>
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${
                  item.value ? 'translate-x-5' : 'translate-x-0'
                }`}></div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Kaydet Butonu */}
      <button onClick={handleHesapKaydet} disabled={hesapKaydediliyor} className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 rounded-lg text-xs transition shadow-md uppercase tracking-wider">
        {hesapKaydediliyor ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet 💾'}
      </button>
    </div>
  );

  return (
    <>
      {kullaniciRol === 'Musteri' && (
        <MusteriSidebar
          aktifSekme={aktifSekme}
          setAktifSekme={setAktifSekme}
          userName={kullaniciAd}
          onCikis={handleCikis}
        />
      )}
      <div className={`min-h-screen bg-[#070a13] text-gray-100 ${kullaniciRol === 'Musteri' ? 'lg:pl-64' : ''}`}>
        <div className="p-4 lg:p-8">
          <div className="flex justify-between items-center bg-[#0f1423] p-6 rounded-xl border border-gray-800 mb-8 shadow-xl">
            <div>
              <h1 className="text-xl font-bold text-blue-400">🏎️ ÖRNEK VAG</h1>
              <p className="text-xs text-gray-400">{kullaniciRol === 'Musteri' ? `Hoş geldin, ${kullaniciAd}` : 'Servis Takip'}</p>
            </div>
            <div className="flex space-x-3">
              {kullaniciRol === 'ADMIN' && (
                <button onClick={() => window.location.replace('/yonetim-paneli')} className="bg-red-600 px-4 py-2 rounded-lg text-xs font-bold uppercase">⚙️ Admin Paneli</button>
              )}
              {kullaniciRol ? (
                <button onClick={handleCikis} className="bg-red-800/80 hover:bg-red-700 px-4 py-2 rounded-lg text-xs font-bold uppercase transition shadow-md">Çıkış Yap ❌</button>
              ) : (
                <button onClick={() => setLoginModalAcik(true)} className="bg-blue-600 px-4 py-2 rounded-lg text-xs font-bold uppercase">🔑 Giriş</button>
              )}
            </div>
          </div>

          {kullaniciRol === 'Musteri' ? (
            <div className="space-y-6">
              {aktifSekme !== 'ayarlar' && (
                <div className="flex space-x-4 border-b border-gray-800 pb-2">
                  <button onClick={() => setAktifSekme('garaj')} className={`pb-2 text-xs font-bold uppercase tracking-wider transition ${aktifSekme === 'garaj' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}>🏎️ Garajım</button>
                  <button onClick={() => setAktifSekme('gecmis')} className={`pb-2 text-xs font-bold uppercase tracking-wider transition ${aktifSekme === 'gecmis' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-gray-500 hover:text-gray-300'}`}>📋 Geçmiş İşlemlerim</button>
                </div>
              )}

              {aktifSekme === 'ayarlar' ? renderHesapAyarlari() : (
                <div className="bg-[#0f1423] p-6 rounded-xl border border-gray-800 min-h-[300px]">
                  {aktifSekme === 'garaj' ? (
                    aktifAraclar.length > 0 ? (
                      aktifAraclar.map((isEmri: any) => {
                        const arac = isEmri.arac || {};
                        const durum = durumEtiketi(isEmri.durum, isEmri.cikisTarihi);
                        return (
                          <div key={isEmri.id} className="group p-5 bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 rounded-xl mb-4 hover:border-blue-500/50 transition-all duration-300 shadow-lg">
                            <div className="flex justify-between items-center mb-4">
                              <div className="flex items-center gap-3">
                                <div className="w-2 h-10 bg-blue-500 rounded-full"></div>
                                <div>
                                  <h3 className="text-white font-black text-xl tracking-wider">{arac.plaka || "PLAKASIZ"}</h3>
                                  <p className="text-blue-400 font-semibold text-xs uppercase tracking-widest">{arac.marka || "Bilinmiyor"} {arac.model || ""}</p>
                                </div>
                              </div>
                              <div className={`px-3 py-1 rounded-full text-[10px] font-bold ${durum.class}`}>
                                {durum.text}
                              </div>
                            </div>
                            
                            <div className="bg-black/30 p-4 rounded-lg mb-4">
                              <IlerlemeCubugu mevcutDurum={isEmri.durum} cikisTarihi={isEmri.cikisTarihi} />
                            </div>

                            {isEmri.cikisTarihi && (
                              <div className="bg-green-900/20 border border-green-700/40 rounded-lg p-4 mb-4 animate-fadeIn">
                                <div className="flex items-start space-x-3">
                                  <div className="text-2xl">🎉</div>
                                  <div className="space-y-1">
                                    <p className="text-green-300 font-bold text-sm">Aracınızın işlemleri başarıyla tamamlanmıştır.</p>
                                    <p className="text-green-400 text-xs">Aracınız teslim edilmeye hazırdır.</p>
                                    <p className="text-green-500 font-mono text-xs font-bold">
                                      Teslim Tarihi: {new Date(isEmri.cikisTarihi).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                    <p className="text-green-500/70 text-[10px] italic mt-1">Servisimiz ile iletişime geçerek teslim alabilirsiniz.</p>
                                  </div>
                                </div>
                              </div>
                            )}

                            <div className="grid grid-cols-2 gap-4 bg-black/30 p-4 rounded-lg">
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">🛠 Yapılan İşlemler</p>
                                <p className="text-gray-200 text-sm mt-0.5 italic">"{isEmri.sikayet || "Belirtilmemiş"}"</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">🔑 Şase Numarası</p>
                                <p className="text-gray-400 font-mono text-xs mt-0.5 truncate">{arac.saseNo || "Kayıtlı değil"}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">🏷 Marka</p>
                                <p className="text-blue-100 font-mono text-sm mt-0.5">{arac.marka || "Bilinmiyor"}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">🏷 Model</p>
                                <p className="text-blue-100 font-mono text-sm mt-0.5">{arac.model || "Bilinmiyor"}</p>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">📅 Servise Giriş Tarihi</p>
                                <p className="text-blue-100 font-mono text-sm mt-0.5">
                                  {isEmri.girisTarihi ? new Date(isEmri.girisTarihi).toLocaleDateString('tr-TR') : "-"}
                                </p>
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">📅 Tahmini Teslim Tarihi</p>
                                {isEmri.tahminiTeslimTarihi ? (
                                  <p className="text-amber-400 font-mono text-sm mt-0.5">📅 {new Date(isEmri.tahminiTeslimTarihi).toLocaleDateString('tr-TR')}</p>
                                ) : (
                                  <p className="text-gray-500 font-mono text-sm mt-0.5">Belirtilmedi</p>
                                )}
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">📅 Teslim Tarihi</p>
                                {isEmri.cikisTarihi ? (
                                  <p className="text-green-400 font-mono text-sm mt-0.5">✅ {new Date(isEmri.cikisTarihi).toLocaleDateString('tr-TR')}</p>
                                ) : (
                                  <p className="text-gray-500 font-mono text-sm mt-0.5">Henüz Teslim Edilmedi</p>
                                )}
                              </div>
                              <div>
                                <p className="text-[9px] text-gray-500 font-bold uppercase">KM</p>
                                <p className="text-gray-200 font-mono text-sm mt-0.5">{isEmri.kmBilgisi || 0} km</p>
                              </div>
                              {arac.resimUrl && (
                                <div className="col-span-2">
                                  <p className="text-[9px] text-gray-500 font-bold uppercase mb-1">📷 Araç Fotoğrafı</p>
                                  <img src={arac.resimUrl} alt="Araç" className="w-full h-40 object-cover rounded-lg border border-gray-800" />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : <p className="text-gray-500">Aktif aracınız bulunamadı.</p>
                  ) : (
                    gecmisAraclar.length > 0 ? (
                      gecmisAraclar.map((isEmri: any) => {
                        const arac = isEmri.arac || {};
                        return (
                          <div key={isEmri.id} className="p-4 bg-gray-950 border border-gray-800 rounded mb-4 opacity-70">
                            <div className="flex justify-between items-start">
                              <div>
                                <h3 className="text-gray-400 font-bold text-lg">{arac.plaka || "PLAKASIZ"}</h3>
                                <p className="text-gray-500 text-sm">{arac.marka || "Bilinmiyor"} {arac.model || ""}</p>
                                {arac.saseNo && (
                                  <p className="text-gray-600 font-mono text-xs mt-1">Şase: {arac.saseNo}</p>
                                )}
                                {isEmri.sikayet && (
                                  <p className="text-gray-500 text-xs mt-2 italic">" {isEmri.sikayet} "</p>
                                )}
                                {isEmri.cikisTarihi && (
                                  <p className="text-gray-600 text-xs mt-1">
                                    🏁 {new Date(isEmri.cikisTarihi).toLocaleDateString('tr-TR')} tarihinde teslim edildi
                                  </p>
                                )}
                              </div>
                              <span className="text-[10px] bg-gray-900 px-2 py-1 rounded text-gray-600 uppercase">Tamamlandı</span>
                            </div>
                          </div>
                        );
                      })
                    ) : <p className="text-gray-500">Geçmiş işleminiz bulunamadı.</p>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="bg-[#0f1423] p-6 rounded-xl border border-gray-800 text-center text-gray-500">
              Lütfen giriş yapın.
            </div>
          )}
        </div>

        {loginModalAcik && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#0f1423] border border-gray-800 w-full max-w-sm rounded-xl p-6 shadow-2xl space-y-4">
              <div className="flex justify-between items-center border-b border-gray-800 pb-3">
                <h3 className="font-bold text-white uppercase tracking-wider text-xs">
                  {loginSmsAsamasi ? '📱 SMS DOĞRULAMA' : 'Sistem Girişi 🔑'}
                </h3>
                <button onClick={() => { setLoginModalAcik(false); setLoginSmsAsamasi(false); setGirisEposta(''); setGirisSifre(''); setLoginGirilenSms(''); }} className="text-gray-500 hover:text-white text-sm">✕</button>
              </div>
              <form onSubmit={handleOrtakGiris} className="space-y-4">
                {!loginSmsAsamasi ? (
                  <>
                    <div>
                      <label className="block text-gray-400 mb-1 text-xs font-medium">E-posta Adresiniz</label>
                      <input type="email" required placeholder="ornek@example.com" value={girisEposta} onChange={(e) => setGirisEposta(e.target.value)} className="w-full bg-gray-950 border border-gray-800 rounded p-2.5 text-white outline-none focus:border-blue-600 text-xs" />
                    </div>
                    <div>
                      <label className="block text-gray-400 mb-1 text-xs font-medium">Giriş Şifreniz</label>
                      <input type="password" required placeholder="••••••••" value={girisSifre} onChange={(e) => setGirisSifre(e.target.value)} className="w-full bg-gray-950 border border-gray-800 rounded p-2.5 text-white outline-none focus:border-blue-600 text-xs" />
                    </div>
                  </>
                ) : (
                  <>
                    <p className="text-gray-400 text-xs leading-relaxed bg-gray-950 border border-gray-800 p-3 rounded">
                      Giriş şifreniz doğru. Telefonunuza gönderilen <span className="text-blue-400 font-bold">6 haneli onay kodunu</span> girin:
                    </p>
                    <div>
                      <label className="block text-gray-400 mb-1.5 text-xs font-medium tracking-wide">SMS ONAY KODU</label>
                      <input 
                        type="text" 
                        required 
                        maxLength={6}
                        placeholder="123456" 
                        value={loginGirilenSms} 
                        onChange={(e) => setLoginGirilenSms(e.target.value.replace(/\D/g, ''))}
                        className="w-full bg-gray-950 border border-gray-800 rounded p-2.5 text-center text-lg font-mono font-black tracking-[0.4em] text-white outline-none focus:border-blue-600" 
                      />
                    </div>
                  </>
                )}
                <button type="submit" className={`w-full text-white font-bold py-2.5 rounded text-xs uppercase tracking-wider transition ${loginSmsAsamasi ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'}`}>
                  {loginSmsAsamasi ? 'Kimliği Tamamla ⚡' : 'Kimlik Bilgilerini Doğrula 🚀'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default function AraclarPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#070a13] flex items-center justify-center">
        <div className="text-slate-400 text-sm animate-pulse">Yükleniyor...</div>
      </div>
    }>
      <AraclarPageContent />
    </Suspense>
  );
}

