'use client';

import { useState, useEffect } from 'react';

type HizmetKey = 'partikul' | 'mekanik' | 'triger' | 'gizliozellik';

const HIZMET_VERILERI: Record<HizmetKey, {
  baslik: string;
  bannerSrc: string;
  icerik: string;
  altBaslik: string;
  altIcerik: string;
  faydalarBaslik: string;
  faydalar: string[];
}> = {
  partikul: {
    baslik: "DİZEL PARTİKÜL FİLTRE TEMİZLEME",
    bannerSrc: "https://images.unsplash.com/photo-1466006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
    icerik: `Dizel Partikül Filtresi yanma sonrası ortaya çıkan kurum ve zararlı gazları tutmak için tasarlanmış dizel motorların egzoz sistemlerine entegre bir parçadır. Geleneksel benzinli motorlardaki katalitik konvertör gibi Dizel Partikül Filtresi de yanma sonrası ortaya çıkan zararlı gazların tutulması ve dizel motor emisyonlarının doğaya daha dost bir hale gelmesi için tasarlanmıştır.`,
    altBaslik: "PARTİKÜL FİLTRESİ NEDEN DOLAR ?",
    altIcerik: `Kısa mesafe araç kullanılması sonucu DPF'nin kendini temizleyememesi\nAşırı miktarda yağ, partikül, kalitesiz yakıt nedeni ile DPF'nin tam dolması sonucu rejenerasyon işlemini işe yaramaz hale getirir.\n\nÖrnek VAG olarak, Partikül Temizliği orijinal servis ekipmanları ile %100 temizlenmektedir.`,
    faydalarBaslik: "Partikül Temizliği Sayesinde;",
    faydalar: [
      "Yakıt Tüketimini Azaltır.",
      "Motor Performans Durumunu Korur.",
      "Kullanım Güvenliği Sağlar."
    ]
  },
  mekanik: {
    baslik: "MEKANİK BAKIM ve TAMİRAT",
    bannerSrc: "https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?auto=format&fit=crop&w=1200&q=80",
    icerik: `Otomobilin sağlıklı bir şekilde çalışabilmesi and işlevini gerçekleştirebilmesi için sadece motor kısmında değil; fren balatalarından lastik süspansiyonuna kadar manyetik check-up and bakım işlemlerinin periyodik olarak yapılması hayati önem taşır.`,
    altBaslik: "PERİYODİK MEKANİK BAKIMIN ÖNEMİ NELERDİR?",
    altIcerik: `Aşınmış fren sistemleri, ömrünü tamamlamış motor yağları ve filtreler aracınızın mekanik direncini düşürür. Örnek VAG bünyesinde Volkswagen, Audi, Skoda, Seat ve Cupra araçlarınızın fabrika standartlarında mekanik onarımları vitrin titizliğiyle gerçekleştirilir.`,
    faydalarBaslik: "Mekanik Bakım Sayesinde;",
    faydalar: [
      "Aracınızın Değerini ve Ömrünü Korur.",
      "Sürüş Esnasında Maksimum Konfor Sağlar.",
      "Beklenmedik Mekanik Arızaların Önüne Geçer."
    ]
  },
  triger: {
    baslik: "TRİGER KAYIŞI BAKIM ve ONARIMI",
    bannerSrc: "https://images.unsplash.com/photo-1562426509-5044a121aa49?auto=format&fit=crop&w=1200&q=80",
    icerik: `Triger kayışı (zamanlama kayışı), motorun senkronizasyonunu sağlayan en kritik parçalardan biridir. Krank mili ile eksantrik mili arasındaki bağlantıyı kurarak supapların doğru zamanda açılıp kapanmasını sağlar.`,
    altBaslik: "TRİGER KAYIŞI KOPARSA NE OLUR?",
    altIcerik: `Triger seti değişimi işinin ehli uzman kadromuz tarafından yapılmalıdır. Zamanında yapılmayan veya ihmal edilen triger değişimleri, kayışın kopması durumunda motorda piston ve supap çarpışmalarına yol açarak telafisi imkansız, çok ağır ve maliyetli hasarlara sebep olur.`,
    faydalarBaslik: "Zamanında Triger Değişimi Sayesinde;",
    faydalar: [
      "Motorun Senkronizasyonu Kusursuz Kalır.",
      "Ağır Motor Hasarı Riskini Sıfıra İndirir.",
      "Güvenli Uzun Mesafe Yolculuğu Sağlar."
    ]
  },
  gizliozellik: {
    baslik: "GİZLİ ÖZELLİK AKTİVASYONU & RETROFİT",
    bannerSrc: "https://images.unsplash.com/photo-1616788494707-ec28f08d05a1?auto=format&fit=crop&w=1200&q=80",
    icerik: `Volkswagen, Audi, Skoda, Seat ve Cupra araçların fabrika çıkışında yazılımsal olarak kapatılmış olan konfor, security ve görsel kodlama özelliklerini orijinal lisanslı cihazlar ile aracın garantisine zarar vermeden aktif hale getiriyoruz.`,
    altBaslik: "HANGİ ÖZELLİKLER AKTİF EDİLEBİLİR?",
    altIcerik: `Kadran selamlama, ek yakıt göstergesi, Amerikan park kodlaması, hıza duyarlı otomatik kapı kilitleme, korna ile kilit onay sesi, selektör atınca sislerin yanması ve multimedya Cupra/Audi açılış logoları gibi konfor donanımları enjekte edilir.`,
    faydalarBaslik: "Gizli Özellik Aktivasyonu Avantajları;",
    faydalar: [
      "Aracınıza Premium ve Benzersiz Bir Hava Katar.",
      "Sürüş Konforunu Yazılımsal Olarak Artırır.",
      "Fabrikasyon Altyapıyı Orijinal Halleriyle Canlandırır."
    ]
  }
};

export default function HomePage() {
  const [viewState, setViewState] = useState<'vitrin' | 'hakkimizda' | 'hizmetlerimiz' | 'teklif' | 'iletisim'>('vitrin');
  const [seciliHizmetKey, setSeciliHizmetKey] = useState<HizmetKey | null>(null);

const [araclar, setAraclar] = useState<any[]>([]);
  const [searchPlaka, setSearchPlaka] = useState('');

  // Vitrin verileri (herkese açık) ve filtreler
  const [vitrinAraclar, setVitrinAraclar] = useState<any[]>([]);
  const [vitrinDurumFiltre, setVitrinDurumFiltre] = useState('Tümü');
  const [vitrinMarkaFiltre, setVitrinMarkaFiltre] = useState('Tümü');
  
  const [kullaniciRol, setKullaniciRol] = useState<string | null>(null);
  const [loginModalAcik, setLoginModalAcik] = useState(false);
  const [girisEposta, setGirisEposta] = useState('');
  const [girisSifre, setGirisSifre] = useState('');
  
  const [loginSmsAsamasi, setLoginSmsAsamasi] = useState(false);
  const [loginGirilenSms, setLoginGirilenSms] = useState('');

  const [hesabimModalAcik, setHesabimModalAcik] = useState(false);
  const [bildirimlerModalAcik, setBildirimlerModalAcik] = useState(false);
  const [ayarlarModalAcik, setAyarlarModalAcik] = useState(false);
  const [profileMenuAcik, setProfileMenuAcik] = useState(false);
  const [userName, setUserName] = useState('');

  const [ayarlar, setAyarlar] = useState<Record<string, string>>({
    telefon: "0500 000 00 00",
    eposta: "info@example.com",
    duyuru: "Volkswagen • Audi • Skoda • Seat • Cupra Özel Servisi",
    adres: "Örnek Mahallesi, Örnek Sokak No:1, Örnek Sanayi Sitesi",
    hakkimizda: "Örnek VAG, Volkswagen Auto Group bünyesindeki Volkswagen, Seat, Audi, Skoda and Cupra marka araçlarda, uzman kadrosuyla hizmet vermektedir. Titizlik, kaliteli hizmet anlayışı, gelişmiş elektronik diagnostik donanımlarımız..."
  });

  const [formIsim, setFormIsim] = useState('');
  const [formTelefon, setFormTelefon] = useState('');
  const [formArac, setFormArac] = useState('');
  const [formMesaj, setFormMesaj] = useState('');

useEffect(() => {
  const kaydedilenRol = localStorage.getItem('user_role');
  const kaydedilenIsim = localStorage.getItem('user_name');
  
  if (kaydedilenRol) setKullaniciRol(kaydedilenRol);
  if (kaydedilenIsim) setUserName(kaydedilenIsim);

  // Vitrin verilerini herkese açık şekilde yükle (giriş yapmadan da görünür)
  const vitriniGetir = async () => {
    try {
      const res = await fetch('/api/vitrin', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setVitrinAraclar(data);
      }
    } catch (err) { console.error("Vitrin verisi çekme hatası:", err); }
  };
  vitriniGetir();

  const verileriGetir = async () => {
    try {
      // Yönetici tüm iş emirlerini, müşteri yalnızca kendininkileri alır
      if (!kaydedilenRol) return;
      const res = await fetch('/api/araclar', { cache: 'no-store' });
      if (res.status === 403) {
        // Oturum süresi dolmuş
        localStorage.clear();
        setKullaniciRol(null);
        setUserName('');
        return;
      }
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setAraclar(data);
      }
    } catch (err) { console.error("Veri çekme hatası:", err); }
  };

  verileriGetir();
}, []);

  const dinamikAracResmiGetir = (arac: any) => {
    if (arac.resimUrl && arac.resimUrl.trim() !== "") {
      return arac.resimUrl;
    }
    const m = arac.marka ? arac.marka.toLowerCase() : '';
    if (m.includes('golf') || m.includes('volkswagen') || m.includes('vw')) {
      return "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=500&q=80";
    }
    if (m.includes('audi')) {
      return "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=500&q=80";
    }
    return "https://images.unsplash.com/photo-1616788494707-ec28f08d05a1?auto=format&fit=crop&w=500&q=80";
  };

  const handleOrtakGiris = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!loginSmsAsamasi) {
        const res = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eposta: girisEposta, sifre: girisSifre, asama: 'sifre_kontrol' })
        });
        const data = await res.json();
        
        if (res.ok && data.smsGonderildi) {
          
          alert("Giriş bilgileri doğru! Netgsm üzerinden telefonunuza 6 haneli onay kodu gönderildi. 📱");
          setLoginSmsAsamasi(true);
        } else {
          alert(data.error || "Giriş başarısız!");
        }
      } else {
        const res = await fetch('/api/admin-login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ eposta: girisEposta, smsKodu: loginGirilenSms, asama: 'sms_onay' })
        });
        const data = await res.json();

        if (res.ok && data.rol) {
          localStorage.setItem('user_role', data.rol);
          localStorage.setItem('user_id', String(data.id));
          localStorage.setItem('user_name', data.isim || '');
          localStorage.setItem('user_email', data.eposta || '');
          setKullaniciRol(data.rol);
          setUserName(data.isim || '');
          setLoginModalAcik(false);
          setLoginSmsAsamasi(false);
          setGirisEposta('');
          setGirisSifre('');
          setLoginGirilenSms('');
        } else {
          alert(data.error || "Girdiğiniz SMS kodu hatalı!");
        }
      }
    } catch (err) {
      alert("Giriş kapısı bağlantı hatası oluştu.");
    }
  };

  const handleTeklifSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Teklif talebiniz başarıyla alındı! Usta ekibimiz ${formTelefon} üzerinden en kısa sürede fiyat bilgilendirmesi yapacaktır.`);
    setFormIsim(''); setFormTelefon(''); setFormArac(''); setFormMesaj('');
  };

  const plakaMaskele = (plaka: string) => {
    const temiz = plaka.replace(/\s+/g, '');
    if (temiz.length < 5) return '•• ••• ••';
    return `${temiz.substring(0, 2)} *** ${temiz.substring(temiz.length - 3)}`;
  };

  const hizmetDetayAc = (key: HizmetKey) => {
    setSeciliHizmetKey(key);
    setViewState('vitrin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const menuGecis = (state: 'vitrin' | 'hakkimizda' | 'hizmetlerimiz' | 'teklif' | 'iletisim') => {
    setViewState(state);
    setSeciliHizmetKey(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800 flex flex-col font-sans antialiased">
      
      <div className="bg-white border-b border-slate-200 px-8 py-2.5 hidden md:flex justify-between items-center text-xs text-slate-600">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-1"><span>📞</span> <span className="font-semibold text-slate-800">{ayarlar.telefon}</span></div>
          <div className="flex items-center space-x-1"><span>✉</span> <span className="font-mono">{ayarlar.eposta}</span></div>
        </div>
        <div className="text-slate-400 text-[11px] font-medium">{ayarlar.duyuru}</div>
      </div>

      <div className="bg-white px-8 py-5 flex justify-between items-center">
        <div className="text-3xl font-black tracking-tight text-[#1e3a8a] font-mono flex items-center cursor-pointer" onClick={() => menuGecis('vitrin')}>
          🔧 ÖRNEK VAG <span className="text-red-600 text-sm ml-2 font-sans font-bold">OTO SERVİS</span>
        </div>
        
        <div className="flex space-x-2">
          {kullaniciRol ? (
            <div className="relative">
              <button 
                onClick={() => setProfileMenuAcik(!profileMenuAcik)} 
                className="bg-[#1e3a8a] hover:bg-[#152e72] text-white text-xs font-bold px-3 py-2 rounded shadow-sm transition uppercase flex items-center space-x-1.5"
              >
                <span>👤</span>
                <span className="max-w-[100px] truncate">{userName || 'Kullanıcı'}</span>
                <span className={`transition-transform duration-200 ${profileMenuAcik ? 'rotate-180' : ''}`}>▼</span>
              </button>

              {profileMenuAcik && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setProfileMenuAcik(false)}></div>
                  <div className="absolute right-0 top-full mt-1 w-56 bg-white border border-slate-200 rounded-lg shadow-xl z-50 py-1.5 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-slate-100 mb-1">
                      <p className="text-xs font-bold text-slate-800 truncate">{userName || 'Kullanıcı'}</p>
                      <p className="text-[10px] text-slate-500">{kullaniciRol === 'ADMIN' ? 'Yönetici' : 'Müşteri'}</p>
                    </div>
                    <button onClick={() => { setHesabimModalAcik(true); setProfileMenuAcik(false); }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>👤</span> <span>Hesabım</span>
                    </button>
                    <button onClick={() => { setProfileMenuAcik(false); window.location.href = '/araclar?tab=garaj'; }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>🚗</span> <span>Garajım</span>
                    </button>
                    <button onClick={() => { setProfileMenuAcik(false); window.location.href = '/araclar?tab=aktif'; }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>🛠</span> <span>İş Emirlerim</span>
                    </button>
                    <button onClick={() => { setProfileMenuAcik(false); window.location.href = '/araclar?tab=gecmis'; }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>📋</span> <span>Servis Geçmişim</span>
                    </button>
                    <button onClick={() => { setAyarlarModalAcik(true); setProfileMenuAcik(false); }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>⚙</span> <span>Ayarlar</span>
                    </button>
                    <button onClick={() => { setBildirimlerModalAcik(true); setProfileMenuAcik(false); }} className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center space-x-2 transition">
                      <span>🔔</span> <span>Bildirimler</span>
                    </button>
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button onClick={() => { fetch('/api/cikis', { method: 'POST' }); localStorage.removeItem('user_role'); localStorage.removeItem('user_id'); localStorage.removeItem('user_name'); setKullaniciRol(null); setUserName(''); setProfileMenuAcik(false); }} className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-2 transition font-semibold">
                        <span>🚪</span> <span>Çıkış Yap</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={() => setLoginModalAcik(true)} className="bg-[#1e3a8a] hover:bg-[#152e72] text-white text-xs font-bold px-4 py-2 rounded shadow-sm transition uppercase">
              Ortak Giriş Kapısı 🔑
            </button>
          )}
        </div>
      </div>

      <nav className="bg-[#1a365d] text-white px-6 sticky top-0 z-40 shadow-md">
        <div className="max-w-6xl mx-auto flex overflow-x-auto whitespace-nowrap text-xs font-bold uppercase tracking-wider py-3.5 space-x-8 justify-center md:justify-start">
          <button onClick={() => menuGecis('vitrin')} className={`transition ${viewState === 'vitrin' && !seciliHizmetKey ? 'text-amber-400 font-extrabold' : 'hover:text-amber-400'}`}>ANA SAYFA</button>
          <button onClick={() => menuGecis('hakkimizda')} className={`transition ${viewState === 'hakkimizda' ? 'text-amber-400 font-extrabold' : 'hover:text-amber-400'}`}>HAKKIMIZDA</button>
          <button onClick={() => menuGecis('hizmetlerimiz')} className={`transition ${viewState === 'hizmetlerimiz' ? 'text-amber-400 font-extrabold' : 'hover:text-amber-400'}`}>HİZMETLERİMİZ</button>
          <button onClick={() => menuGecis('teklif')} className={`transition ${viewState === 'teklif' ? 'text-amber-400 font-extrabold' : 'hover:text-amber-400'}`}>TEKLİF FORMU</button>
          <button onClick={() => menuGecis('iletisim')} className={`transition ${viewState === 'iletisim' ? 'text-amber-400 font-extrabold' : 'hover:text-amber-400'}`}>İLETİŞİM</button>
        </div>
      </nav>

      <div className="flex-1 flex flex-col">
        
        {seciliHizmetKey ? (
          <div className="animate-fadeIn bg-white flex-1 pb-16">
            <div className="relative h-44 bg-slate-900 flex items-center px-12 justify-between border-b border-slate-200">
              <img src={HIZMET_VERILERI[seciliHizmetKey].bannerSrc} alt="Banner" className="absolute inset-0 w-full h-full object-cover opacity-25 object-center" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
              <h2 className="relative z-10 text-white text-xl md:text-2xl font-black uppercase tracking-wide">{HIZMET_VERILERI[seciliHizmetKey].baslik}</h2>
              <div className="relative z-10 bg-white/95 border border-slate-200 p-3 shadow-md max-w-xs text-[10px] md:text-xs text-slate-600 hidden sm:block">
                <div><span className="text-slate-400">Buradasınız:</span> <span className="cursor-pointer hover:text-blue-600 font-medium" onClick={() => setSeciliHizmetKey(null)}>Anasayfa</span> / <span className="text-slate-400">Hizmetler</span> /</div>
                <div className="font-bold text-slate-800 mt-0.5 uppercase">{HIZMET_VERILERI[seciliHizmetKey].baslik}</div>
              </div>
            </div>

            <div className="max-w-6xl w-full mx-auto px-6 pt-12 grid grid-cols-1 lg:grid-cols-3 gap-12">
              <div className="lg:col-span-2 space-y-6 text-slate-700 text-xs md:text-sm leading-relaxed">
                <h3 className="text-lg font-extrabold text-[#1a365d] border-b border-slate-100 pb-2 uppercase">{HIZMET_VERILERI[seciliHizmetKey].baslik}</h3>
                <p className="whitespace-pre-line text-slate-600">{HIZMET_VERILERI[seciliHizmetKey].icerik}</p>
                <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider pt-2">{HIZMET_VERILERI[seciliHizmetKey].altBaslik}</h4>
                <p className="whitespace-pre-line text-slate-500 font-medium">{HIZMET_VERILERI[seciliHizmetKey].altIcerik}</p>
                <div className="pt-2 space-y-2">
                  <h5 className="font-bold text-xs text-slate-800">{HIZMET_VERILERI[seciliHizmetKey].faydalarBaslik}</h5>
                  <ul className="space-y-1.5 pl-1">
                    {HIZMET_VERILERI[seciliHizmetKey].faydalar.map((fayda, idx) => (
                      <li key={idx} className="flex items-center space-x-2 text-xs text-slate-600"><span className="text-blue-600 font-bold">✔</span><span className="italic font-medium">{fayda}</span></li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="border border-slate-200 rounded p-5 bg-slate-50/50 sticky top-24 shadow-sm space-y-4">
                  <h4 className="text-sm font-black text-[#1a365d] border-b-2 border-[#1a365d] pb-1.5 uppercase tracking-wide">HİZMETLERİMİZ</h4>
                  <ul className="space-y-1 text-xs font-semibold text-slate-600 uppercase">
                    <li onClick={() => hizmetDetayAc('partikul')} className={`flex items-center space-x-2 p-2 rounded cursor-pointer transition ${seciliHizmetKey === 'partikul' ? 'bg-[#1a365d] text-white' : 'hover:bg-slate-200/60'}`}><span>✔</span> <span className="text-[11px]">DİZEL PARTİKÜL FİLTRE TEMİZLEME</span></li>
                    <li onClick={() => hizmetDetayAc('mekanik')} className={`flex items-center space-x-2 p-2 rounded cursor-pointer transition ${seciliHizmetKey === 'mekanik' ? 'bg-[#1a365d] text-white' : 'hover:bg-slate-200/60'}`}><span>✔</span> <span className="text-[11px]">MEKANİK BAKIM VE TAMİRAT</span></li>
                    <li onClick={() => hizmetDetayAc('triger')} className={`flex items-center space-x-2 p-2 rounded cursor-pointer transition ${seciliHizmetKey === 'triger' ? 'bg-[#1a365d] text-white' : 'hover:bg-slate-200/60'}`}><span>✔</span> <span className="text-[11px]">TRİGER KAYIŞI BAKIM VE ONARIMI</span></li>
                    <li onClick={() => hizmetDetayAc('gizliozellik')} className={`flex items-center space-x-2 p-2 rounded cursor-pointer transition ${seciliHizmetKey === 'gizliozellik' ? 'bg-[#1a365d] text-white' : 'hover:bg-slate-200/60'}`}><span>✔</span> <span className="text-[11px]">GİZLİ ÖZELLİK AKTİVASYONU & RETROFİT</span></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col flex-1">
            
            {viewState === 'vitrin' && (
              <div className="animate-fadeIn space-y-12">
               <header className="relative h-[450px] bg-slate-950 overflow-hidden flex items-center justify-center border-b-4 border-amber-500">
  {/* Arka Plan Görseli */}
  <img src="https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1600&q=80" alt="Oto servis" className="absolute inset-0 w-full h-full object-cover opacity-20" />
  
  {/* VAG Amblemleri ve Sanayi Efekti (Overlay) */}
  <div className="absolute inset-0 opacity-10 pointer-events-none" 
       style={{ 
         backgroundImage: 'url("https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Volkswagen_logo_2019.svg/1200px-Volkswagen_logo_2019.svg.png"), url("https://upload.wikimedia.org/wikipedia/commons/thumb/f/f5/Audi_logo_detail.svg/1200px-Audi_logo_detail.svg.png"), url("https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Skoda_logo.svg/1200px-Skoda_logo.svg.png")',
         backgroundSize: '150px, 150px, 150px',
         backgroundPosition: '10% 20%, 50% 50%, 90% 80%',
         backgroundRepeat: 'no-repeat'
       }}>
  </div>

  {/* Sanayi Dokusu İçin Grid Efekti */}
  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] bg-[size:40px_40px]"></div>

  {/* Metin Alanı */}
  <div className="relative z-10 max-w-4xl mx-auto px-6 text-center w-full space-y-6">
    <div className="inline-block bg-amber-500 text-black text-xs font-black px-4 py-1 uppercase tracking-widest rounded-full animate-bounce">
      Örnek VAG'a Hoş Geldiniz
    </div>
    <h2 className="text-4xl md:text-6xl font-black text-white tracking-tighter leading-none uppercase drop-shadow-2xl">
      Aracınızın Ayarları Tamam,<br/>
      <span className="text-amber-500">Gönlünüz Rahat Olsun.</span>
    </h2>
    <p className="text-slate-300 font-medium text-sm md:text-base max-w-xl mx-auto italic">
      Volkswagen, Audi, Skoda, Seat ve Cupra marka araçlarınızın tüm bakım-onarım ve mekanik işleri uzman kadromuzla titizlikle yapılır.
    </p>
  </div>
</header>

               

<section className="max-w-6xl w-full mx-auto px-6 pb-12 space-y-6">
                  <div className="border-b-2 border-[#1a365d] pb-2"><h3 className="text-sm font-black text-[#1a365d] uppercase tracking-wider">ATÖLYEMİZDEN CANLI GÖRÜNTÜLER</h3></div>

                  {/* Filtreler */}
                  <div className="flex flex-col gap-3">
                    {/* Durum Filtresi */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Durum:</span>
                      {['Tümü', 'Serviste', 'İşlemde', 'Kalite Kontrol', 'Teslime Hazır', 'Teslim Edildi'].map((durum) => (
                        <button
                          key={durum}
                          onClick={() => setVitrinDurumFiltre(durum)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition border ${
                            vitrinDurumFiltre === durum
                              ? 'bg-[#1a365d] text-white border-[#1a365d] shadow'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-[#1a365d] hover:text-[#1a365d]'
                          }`}
                        >
                          {durum}
                        </button>
                      ))}
                    </div>

                    {/* Marka Filtresi */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Marka:</span>
                      {['Tümü', 'Volkswagen', 'Audi', 'Seat', 'Skoda', 'Cupra'].map((marka) => (
                        <button
                          key={marka}
                          onClick={() => setVitrinMarkaFiltre(marka)}
                          className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition border ${
                            vitrinMarkaFiltre === marka
                              ? 'bg-[#1a365d] text-white border-[#1a365d] shadow'
                              : 'bg-white text-slate-600 border-slate-300 hover:border-[#1a365d] hover:text-[#1a365d]'
                          }`}
                        >
                          {marka}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Durum rozeti renkleri */}
                  {(() => {
                    const durumRozetClass: Record<string, string> = {
                      'Serviste': 'bg-red-600 text-white',
                      'İşlemde': 'bg-amber-500 text-slate-900',
                      'Kalite Kontrol': 'bg-purple-600 text-white',
                      'Teslime Hazır': 'bg-emerald-600 text-white',
                      'Teslim Edildi': 'bg-green-800 text-white',
                    };
                    const durumIkon: Record<string, string> = {
                      'Serviste': '🛠️',
                      'İşlemde': '🔧',
                      'Kalite Kontrol': '🧼',
                      'Teslime Hazır': '🚗',
                      'Teslim Edildi': '✅',
                    };

                    const filtrelenmisAraclar = vitrinAraclar.filter((v) => {
                      const durumUygun = vitrinDurumFiltre === 'Tümü' || v.durum === vitrinDurumFiltre;
                      const markaUygun = vitrinMarkaFiltre === 'Tümü' || (v.arac?.marka || '').toLowerCase().includes(vitrinMarkaFiltre.toLowerCase());
                      return durumUygun && markaUygun;
                    });

                    return (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {filtrelenmisAraclar.map((v) => (
                          <div key={v.id} className="bg-white rounded border border-slate-200 overflow-hidden flex flex-col shadow-sm group">
                            <div className="h-44 w-full relative bg-slate-100 overflow-hidden">
                              <img 
                                src={dinamikAracResmiGetir(v.arac)} 
                                alt="Örnek VAG Canlı Otomobil" 
                                className="w-full h-full object-cover group-hover:scale-105 transition duration-300" 
                              />
                              <div className="absolute top-2 left-2 bg-slate-900/85 text-yellow-400 font-mono font-bold text-xs px-2 py-0.5 rounded shadow">
                                {plakaMaskele(v.arac?.plaka || "---")}
                              </div>
                              <div className="absolute bottom-2 right-2">
                                <span className={`${durumRozetClass[v.durum] || 'bg-slate-600 text-white'} font-bold px-2.5 py-1 rounded-full text-[10px] font-mono shadow`}>
                                  {durumIkon[v.durum] || '•'} {v.durum}
                                </span>
                              </div>
                            </div>
                            <div className="p-3 bg-slate-50 text-xs font-mono flex flex-col space-y-1 border-t border-slate-100">
                              <div className="font-bold text-slate-800 uppercase">{v.arac?.marka} {v.arac?.model}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </section>
              </div>
            )}

            {viewState === 'hakkimizda' && (
              <div className="max-w-4xl w-full mx-auto p-6 md:p-12 flex-1 flex flex-col justify-center animate-fadeIn">
                <div className="bg-white p-8 border border-slate-200 rounded shadow-sm space-y-4">
                  <div className="border-b-2 border-[#1a365d] pb-2"><h3 className="text-xl font-bold text-[#1a365d] uppercase">HAKKIMIZDA</h3></div>
                  <p className="text-xs md:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                    <strong className="text-[#1a365d] font-bold">Örnek VAG</strong>, {ayarlar.hakkimizda}
                  </p>
                </div>
              </div>
            )}

            {viewState === 'hizmetlerimiz' && (
              <div className="max-w-6xl w-full mx-auto px-6 py-12 animate-fadeIn flex-1 flex flex-col justify-center space-y-6">
                <div className="border-b-2 border-[#1a365d] pb-2"><h3 className="text-xl font-bold text-[#1a365d] uppercase">HİZMET ALANLARIMIZ</h3></div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div onClick={() => hizmetDetayAc('partikul')} className="bg-white border border-slate-200 p-5 rounded shadow-sm cursor-pointer hover:border-red-600 transition space-y-2">
                    <div className="text-xl">🔧</div><h4 className="font-bold text-xs text-[#1a365d] uppercase">Dizel Partikül Filtre</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">Orijinal servis ekipmanları ile tıkanmış egzoz DPF filtrelerinin %100 garantili temizliği.</p>
                  </div>
                  <div onClick={() => hizmetDetayAc('mekanik')} className="bg-white border border-slate-200 p-5 rounded shadow-sm cursor-pointer hover:border-red-600 transition space-y-2">
                    <div className="text-xl">⚙️</div><h4 className="font-bold text-xs text-[#1a365d] uppercase">Mekanik Bakım & Onarım</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">Motor yağ değişimi, filtre yenileme, fren, süspansiyon and genel yürüyen aksam periyodik tamiratları.</p>
                  </div>
                  <div onClick={() => hizmetDetayAc('triger')} className="bg-white border border-slate-200 p-5 rounded shadow-sm cursor-pointer hover:border-red-600 transition space-y-2">
                    <div className="text-xl">⛓</div><h4 className="font-bold text-xs text-[#1a365d] uppercase">Triger Kayış Değişimi</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">Zamanlama setlerinin aşınma takibi ve motorda ağır hasar riskini önleyen değişim işçiliği.</p>
                  </div>
                  <div onClick={() => hizmetDetayAc('gizliozellik')} className="bg-white border border-slate-200 p-5 rounded shadow-sm cursor-pointer hover:border-red-600 transition space-y-2">
                    <div className="text-xl">💻</div><h4 className="font-bold text-xs text-[#1a365d] uppercase">Gizli Özellik & Kodlama</h4>
                    <p className="text-[11px] text-slate-500 leading-relaxed">Garantiyi bozmadan kadran selamlama, Amerikan park, konfor kilitleri ve Cupra ekran aktivasyonları.</p>
                  </div>
                </div>
              </div>
            )}

            {viewState === 'teklif' && (
              <div className="max-w-4xl w-full mx-auto px-6 py-12 animate-fadeIn flex-1 flex flex-col justify-center space-y-6">
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-4">
                  <div className="border-b-2 border-[#1a365d] pb-2"><h3 className="text-lg font-bold text-[#1a365d] uppercase">FİYAT TEKLİF TALEBİ</h3></div>
                  <p className="text-xs text-slate-500 leading-relaxed">Aracınıza yaptırmak istediğiniz işlemler için detayları bırakın, usta ekibimiz size özel fiyat teklifi çıkarsın.</p>
                  <form onSubmit={handleTeklifSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs pt-2">
                    <div><label className="block text-slate-600 mb-1 font-semibold">Adınız Soyadınız *</label><input type="text" required placeholder="Ahmet Yılmaz" value={formIsim} onChange={(e) => setFormIsim(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 outline-none focus:border-blue-600" /></div>
                    <div><label className="block text-slate-600 mb-1 font-semibold">Telefon Numaranız *</label><input type="tel" required placeholder="05XX XXX XX XX" value={formTelefon} onChange={(e) => setFormTelefon(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 outline-none focus:border-blue-600" /></div>
                    <div className="md:col-span-2"><label className="block text-slate-600 mb-1 font-semibold">Aracınız (Marka / Model / Yıl / Motor) *</label><input type="text" required placeholder="Cupra Formentor - 2023" value={formArac} onChange={(e) => setFormArac(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 outline-none focus:border-blue-600" /></div>
                    <div className="md:col-span-2"><label className="block text-slate-600 mb-1 font-semibold">Uygulanmasını İstediğiniz İşlemler *</label><textarea required rows={5} placeholder="Gizli özellik aktivasyonu fiyatı almak istiyorum..." value={formMesaj} onChange={(e) => setFormMesaj(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded p-2.5 outline-none focus:border-blue-600 leading-relaxed" /></div>
                    <div className="md:col-span-2 pt-2"><button type="submit" className="bg-[#1a365d] text-white font-bold px-6 py-3 rounded shadow transition uppercase tracking-wide">Fiyat Teklif Talebi Oluştur ✉</button></div>
                  </form>
                </div>
              </div>
            )}

            {viewState === 'iletisim' && (
              <div className="max-w-4xl w-full mx-auto px-6 py-12 animate-fadeIn flex-1 flex flex-col justify-center">
                <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="border-b-2 border-[#1a365d] pb-2"><h3 className="text-lg font-bold text-[#1a365d] uppercase">ATÖLYE İLETİŞİM BİLGİLERİ</h3></div>
                    <p className="text-xs text-slate-500 leading-relaxed">Örnek VAG atölyemize doğrudan gelmek veya konum istemek için aşağıdaki hatlarimizi kullanabilirsiniz.</p>
                    <div className="space-y-3 text-xs text-slate-600 font-mono pt-2">
                      <div className="leading-relaxed"><span className="font-sans font-bold text-slate-800 block">📍 Açık Adres:</span> {ayarlar.adres}</div>
                      <div><span className="font-sans font-bold text-slate-800 block">📞 Telefon Destek:</span> {ayarlar.telefon}</div>
                      <div><span className="font-sans font-bold text-slate-800 block">✉ Kurumsal E-posta:</span> {ayarlar.eposta}</div>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-200/60 flex flex-col justify-center space-y-4 shadow-inner">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#1a365d]">⚡ Atölye Çalışma Periyotları</h4>
                    <div className="text-xs space-y-2.5 text-slate-500">
                      <div className="flex justify-between border-b border-slate-200 pb-1"><span>Hafta İçi (Pazartesi-Cuma):</span> <span className="font-bold text-slate-800">08:30 - 19:00</span></div>
                      <div className="flex justify-between border-b border-slate-200 pb-1"><span>Cumartesi Günü:</span> <span className="font-bold text-slate-800">08:30 - 17:00</span></div>
                      <div className="flex justify-between text-red-600 font-semibold"><span>Pazar Günü:</span> <span>Kapalı / Servis Dinlenmede</span></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </div>

      <footer id="iletisim-footer" className="bg-[#1f2937] text-slate-300 border-t-4 border-[#1a365d]">
        <div className="max-w-6xl w-full mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-xs leading-relaxed">
          <div className="space-y-4">
            <h4 className="text-sm font-black text-white font-mono tracking-widest uppercase">🔧 ÖRNEK VAG</h4>
            <p className="text-slate-400 text-[11px]">Volkswagen, Audi, Skoda, Seat ve Cupra marka araçlarınız için yazılımsal ve mekanik profesyonel çözümler sunmaktayız.</p>
          </div>
          
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white border-b border-slate-700 pb-1.5 uppercase">HİZMETLERİMİZ</h4>
            <ul className="space-y-2 text-slate-400 text-[11px] font-medium uppercase">
              <li onClick={() => { hizmetDetayAc('partikul'); }} className="cursor-pointer hover:text-amber-400 transition">› DİZEL PARTİKÜL FİLTRE TEMİZLEME</li>
              <li onClick={() => { hizmetDetayAc('mekanik'); }} className="cursor-pointer hover:text-amber-400 transition">› MEKANİK BAKIM VE TAMİRAT</li>
              <li onClick={() => { hizmetDetayAc('triger'); }} className="cursor-pointer hover:text-amber-400 transition">› TRİGER KAYIŞI BAKIM VE ONARIMI</li>
              <li onClick={() => { hizmetDetayAc('gizliozellik'); }} className="cursor-pointer hover:text-amber-400 transition">› GİZLİ ÖZELLİK AKTİVASYONU & RETROFİT</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-bold text-white border-b border-slate-700 pb-1.5 uppercase">İLETİŞİM BİLGİLERİMİZ</h4>
            <div className="space-y-2 text-slate-400 text-[11px]">
              <p onClick={() => menuGecis('iletisim')} className="cursor-pointer hover:text-amber-400">📍 {ayarlar.adres}</p>
              <p>📞 {ayarlar.telefon}</p>
              <p>✉ {ayarlar.eposta}</p>
            </div>
          </div>
        </div>
        <div className="bg-[#111827] text-slate-500 py-4 px-6 text-center text-[10px] border-t border-slate-800">
          © Copyright Örnek VAG | VAG-COM Grubu Özel Servis Hizmetleri. Tüm hakları saklıdır.
        </div>
      </footer>

      {/* Hesabım Modal */}
      {hesabimModalAcik && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded p-6 shadow-xl space-y-3 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider">👤 Hesabım</h3>
              <button onClick={() => setHesabimModalAcik(false)} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
            </div>
            <div className="space-y-2">
              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Ad Soyad</p>
                <p className="text-sm font-bold text-slate-800">{userName || 'Belirtilmemiş'}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Rol</p>
                <p className="text-sm font-bold text-slate-800">{kullaniciRol === 'ADMIN' ? 'Yönetici' : 'Müşteri'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bildirimler Modal */}
      {bildirimlerModalAcik && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded p-6 shadow-xl space-y-3 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider">🔔 Bildirimler</h3>
              <button onClick={() => setBildirimlerModalAcik(false)} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
            </div>
            <div className="space-y-2">
              <div className="flex items-center space-x-3 bg-blue-50 p-3 rounded border border-blue-100">
                <span className="text-lg">🛠</span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">İş emri oluşturuldu</p>
                  <p className="text-[10px] text-slate-500">Aracınız için yeni iş emri oluşturuldu</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-amber-50 p-3 rounded border border-amber-100">
                <span className="text-lg">🔄</span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Durum güncellendi</p>
                  <p className="text-[10px] text-slate-500">İş emrinizin durumu güncellendi</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-purple-50 p-3 rounded border border-purple-100">
                <span className="text-lg">📅</span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Tahmini teslim tarihi güncellendi</p>
                  <p className="text-[10px] text-slate-500">Aracınızın tahmini teslim tarihi güncellendi</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-green-50 p-3 rounded border border-green-100">
                <span className="text-lg">🚗</span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">Araç teslim edilmeye hazır</p>
                  <p className="text-[10px] text-slate-500">Aracınız teslim alınmayı bekliyor</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 bg-emerald-50 p-3 rounded border border-emerald-100">
                <span className="text-lg">✅</span>
                <div>
                  <p className="text-xs font-semibold text-slate-800">İş emri kapatıldı</p>
                  <p className="text-[10px] text-slate-500">İş emriniz başarıyla kapatıldı</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ayarlar Modal */}
      {ayarlarModalAcik && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded p-6 shadow-xl space-y-3 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider">⚙ Ayarlar</h3>
              <button onClick={() => setAyarlarModalAcik(false)} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
            </div>
            <div className="space-y-2">
              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Bildirim Tercihleri</p>
                <p className="text-xs text-slate-600 mt-1">E-posta ve SMS bildirimleri aktif</p>
              </div>
              <div className="bg-slate-50 p-3 rounded border border-slate-100">
                <p className="text-[10px] text-slate-500 uppercase font-semibold">Dil</p>
                <p className="text-xs text-slate-600 mt-1">Türkçe</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {loginModalAcik && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white border border-slate-200 w-full max-w-sm rounded p-6 shadow-xl space-y-4 text-xs">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="font-bold text-slate-900 uppercase tracking-wider">
                {loginSmsAsamasi ? '📱 SMS DOĞRULAMA ADIMI' : 'Sistem Giriş Kapısı 🔑'}
              </h3>
              <button onClick={() => { setLoginModalAcik(false); setLoginSmsAsamasi(false); setGirisEposta(''); setGirisSifre(''); setLoginGirilenSms(''); }} className="text-slate-400 hover:text-slate-600 text-sm">✕</button>
            </div>
            
            <form onSubmit={handleOrtakGiris} className="space-y-4">
              {!loginSmsAsamasi ? (
                <>
                  <div>
                    <label className="block text-slate-600 mb-1 font-medium">E-posta Adresiniz</label>
                    <input type="email" required placeholder="ornek@example.com" value={girisEposta} onChange={(e) => setGirisEposta(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-600" />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1.5 font-medium">Giriş Şifreniz</label>
                    <input type="password" required placeholder="••••••••" value={girisSifre} onChange={(e) => setGirisSifre(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-900 outline-none focus:border-blue-600" />
                  </div>
                </>
              ) : (
                <>
                  <p className="text-slate-500 leading-relaxed text-[11px] italic bg-slate-50 border p-2 rounded">
                    Giriş şifreniz doğru. Güvenliğiniz için Netgsm üzerinden  telefonunuza gönderilen <span className="text-blue-600 font-bold">6 haneli  onay kodunu</span> girin:
                  </p>
                  <div>
                    <label className="block text-slate-600 mb-1.5 font-medium tracking-wide">SMS ONAY KODU</label>
                    <input 
                      type="text" 
                      required 
                      maxLength={6}
                      placeholder="123456" 
                      value={loginGirilenSms} 
                      onChange={(e) => setLoginGirilenSms(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-center text-lg font-mono font-black tracking-[0.4em] text-slate-900 outline-none focus:border-blue-600" 
                    />
                  </div>
                </>
              )}

              <button type="submit" className={`w-full text-white font-bold py-2 rounded shadow transition ${loginSmsAsamasi ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-[#1a365d] hover:bg-[#152e72]'}`}>
                {loginSmsAsamasi ? 'Kimliği Tamamla ⚡' : 'Kimlik Bilgilerini Doğrula 🚀'}
              </button>

              {!loginSmsAsamasi && (
                <div className="text-center mt-4 pt-2 border-t border-slate-100">
                  <p className="text-slate-500 text-[10px]">Henüz bir hesabınız yok mu?</p>
                  <a href="/kayit-ol" className="text-blue-600 font-bold hover:underline transition mt-0.5 inline-block text-[11px]">
                    Hemen Ücretsiz Kayıt Ol 🚀
                  </a>
                </div>
              )}
            </form>
            
          </div>
        </div>
      )}
    </div> // Bu, en dıştaki ana div'in kapanışı
  );
}
