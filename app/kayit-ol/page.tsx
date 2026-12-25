'use client';

import { useState } from 'react';

export default function KayitOl() {
  const [isim, setIsim] = useState('');
  const [eposta, setEposta] = useState('');
  const [telefon, setTelefon] = useState('');
  const [sifre, setSifre] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);

  // Araç kayıt alanları (Zorunlu)
  const [plaka, setPlaka] = useState('');
  const [marka, setMarka] = useState('');
  const [model, setModel] = useState('');
  const [yil, setYil] = useState('');
  const [saseNo, setSaseNo] = useState('');

  const cariYil = new Date().getFullYear();
  const yilSecenekleri = Array.from({ length: cariYil - 1994 }, (_, i) => cariYil - i);

  const handleKayit = async (e: React.FormEvent) => {
    e.preventDefault();
    setYukleniyor(true);
    try {
      // Tek seferde kullanıcı + araç + iş emri kaydet
      const res = await fetch('/api/kayit-ol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isimSoyisim: isim,
          eposta,
          telefon,
          sifre,
          plaka: plaka.toUpperCase().trim(),
          marka: marka.trim(),
          model: model.trim(),
          yil: yil ? parseInt(yil) : null,
          saseNo: saseNo?.trim() || '',
        })
      });
      const data = await res.json();
      
      if (res.ok && data.success) {
        alert("🎉 Kayıt başarıyla oluşturuldu! Araç bilgileriniz de kaydedildi. Şimdi giriş yapabilirsin.");
        window.location.href = '/';
      } else {
        alert(data.error || "Kayıt sırasında bir sorun oluştu!");
      }
    } catch (err) { 
      alert("Sunucu hatası!"); 
    } finally { 
      setYukleniyor(false); 
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-xs font-sans">
      <form onSubmit={handleKayit} className="bg-slate-900 p-8 rounded-xl border border-slate-800 w-full max-w-sm space-y-4 shadow-2xl">
        <h2 className="text-xl font-black text-white uppercase tracking-widest border-b border-slate-800 pb-4">🔧 ÖRNEK VAG KAYIT</h2>
        
        <div>
          <label className="block text-slate-400 mb-1">Adın Soyadın</label>
          <input type="text" required value={isim} onChange={(e) => setIsim(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-blue-600" />
        </div>
        
        <div>
          <label className="block text-slate-400 mb-1">E-posta Adresin</label>
          <input type="email" required value={eposta} onChange={(e) => setEposta(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-blue-600 font-mono" />
        </div>

        {/* 🚀 İŞTE YENİ EKLENEN TELEFON INPUT ALANI KANKA */}
        <div>
          <label className="block text-slate-400 mb-1">Telefon Numaran (Başında 0 olmadan)</label>
          <input 
            type="tel" 
            required 
            maxLength={10}
            placeholder="5000000000"
            value={telefon} 
            onChange={(e) => setTelefon(e.target.value.replace(/\D/g, ''))} // Sadece sayı filtresi kanka
            className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-blue-600 font-mono" 
          />
        </div>

        <div>
          <label className="block text-slate-400 mb-1">Giriş Şifren</label>
          <input type="password" required value={sifre} onChange={(e) => setSifre(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-blue-600" />
        </div>

        {/* 🚗 Araç Bilgileri (Zorunlu) */}
        <div className="border-t border-slate-800 pt-4 mt-2">
          <p className="text-[10px] text-red-400 font-bold uppercase tracking-wider mb-3">🚗 Araç Bilgileriniz (Zorunlu)</p>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-slate-400 mb-1">Plaka *</label>
              <input type="text" required placeholder="34 ABC 123" value={plaka} onChange={(e) => setPlaka(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-amber-500 font-mono tracking-widest text-xs" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Marka *</label>
              <input type="text" required placeholder="Audi / VW" value={marka} onChange={(e) => setMarka(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-amber-500 text-xs" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
              <label className="block text-slate-400 mb-1">Model *</label>
              <input type="text" required placeholder="A4 / Golf" value={model} onChange={(e) => setModel(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-amber-500 text-xs" />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Model Yılı *</label>
              <select required value={yil} onChange={(e) => setYil(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-amber-500 text-xs">
                <option value="">Seçiniz</option>
                {yilSecenekleri.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            <div>
              <label className="block text-slate-400 mb-1">Şase No (opsiyonel)</label>
              <input type="text" placeholder="WVWZZZ..." value={saseNo} onChange={(e) => setSaseNo(e.target.value.toUpperCase())} className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-white outline-none focus:border-amber-500 font-mono text-xs" />
            </div>
            <div></div>
          </div>
        </div>

        <button type="submit" disabled={yukleniyor} className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded transition uppercase tracking-wider shadow-md">
          {yukleniyor ? 'Mühürleniyor...' : 'Kayıt Ol ve Katıl 🚀'}
        </button>
      </form>
    </div>
  );
}