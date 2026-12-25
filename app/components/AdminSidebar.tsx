'use client';

import { useState } from 'react';
import ProfilKarti from './ProfilKarti';

interface AdminSidebarProps {
  aktifSekme: string;
  setAktifSekme: (value: any) => void;
  userName: string;
  onCikis: () => void;
}

export default function AdminSidebar({ aktifSekme, setAktifSekme, userName, onCikis }: AdminSidebarProps) {
  const [mobileMenuAcik, setMobileMenuAcik] = useState(false);

  const menuItems = [
    { id: 'vitrin', label: '🏠 Yönetim Paneli', icon: '🏠' },
    { id: 'arac', label: '🚗 Araç Yönetimi', icon: '🚗' },
    { id: 'isemri', label: '🛠 İş Emirleri', icon: '🛠' },
    { id: 'musteri', label: '👥 Müşteriler', icon: '👥' },
    { id: 'rapor', label: '📊 Raporlar', icon: '📊' },
    { id: 'ayarlar', label: '⚙ Sistem Ayarları', icon: '⚙' },
    { id: 'bildirim', label: '🔔 Bildirimler', icon: '🔔' },
  ];

  // Aktif sekmeyi menü item'ına eşle
  const getActiveId = () => {
    if (aktifSekme === 'vitrin' || aktifSekme === 'ayarlar') return aktifSekme;
    if (aktifSekme === 'isemri') return 'isemri';
    if (aktifSekme === 'kullanici') return 'musteri';
    return aktifSekme;
  };

  const activeId = getActiveId();

  const handleMenuClick = (id: string) => {
    // Menü item'larını gerçek sekme ID'lerine eşle
    const sekmeMap: Record<string, string> = {
      'vitrin': 'vitrin',
      'arac': 'vitrin', // Araç yönetimi vitrin sekmesine yönlendir (mevcut tab yapısı korunsun)
      'isemri': 'isemri',
      'musteri': 'kullanici',
      'rapor': 'vitrin',
      'ayarlar': 'ayarlar',
      'bildirim': 'vitrin',
    };
    setAktifSekme(sekmeMap[id] || id);
    setMobileMenuAcik(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      {/* Profil Kartı */}
      <div className="px-3 pt-3">
        <ProfilKarti adSoyad={userName} rol="ADMIN" />
      </div>

      {/* Menü */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <div className="text-[10px] text-slate-500 uppercase tracking-wider font-bold px-3 py-2">
          Yönetim
        </div>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => handleMenuClick(item.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 group ${
              activeId === item.id
                ? 'bg-blue-600/20 text-blue-300 border border-blue-500/30 shadow-sm shadow-blue-900/20'
                : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
            }`}
          >
            <span className={`text-base w-6 text-center ${
              activeId === item.id ? 'text-blue-300' : 'text-slate-500 group-hover:text-slate-300'
            }`}>
              {item.icon}
            </span>
            <span className="truncate">{item.label}</span>
            {activeId === item.id && (
              <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse"></span>
            )}
          </button>
        ))}
      </nav>

      {/* Çıkış Butonu */}
      <div className="px-3 pb-4 mt-2">
        <div className="border-t border-slate-700/50 pt-3">
          <button
            onClick={onCikis}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2.5 rounded-lg text-xs font-bold text-red-400 hover:text-white hover:bg-red-600/20 border border-transparent hover:border-red-500/30 transition-all duration-200 group"
          >
            <span className="text-base">🚪</span>
            <span>Güvenli Çıkış</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobil Menü Butonu */}
      <button
        onClick={() => setMobileMenuAcik(!mobileMenuAcik)}
        className="lg:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-slate-900 border border-slate-700 rounded-lg flex items-center justify-center text-white shadow-lg"
      >
        {mobileMenuAcik ? (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        )}
      </button>

      {/* Mobil Overlay */}
      {mobileMenuAcik && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setMobileMenuAcik(false)}
        ></div>
      )}

      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-slate-900/95 border-r border-slate-800/50 shadow-2xl shadow-black/20">
        <div className="flex-1 flex flex-col min-h-0">
          {sidebarContent}
        </div>
      </aside>

      {/* Sidebar - Mobile */}
      <aside className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 bg-slate-900 border-r border-slate-800 transform transition-transform duration-300 ease-in-out ${
        mobileMenuAcik ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex-1 flex flex-col min-h-0">
          {sidebarContent}
        </div>
      </aside>
    </>
  );
}

