'use client';

interface ProfilKartiProps {
  adSoyad: string;
  rol: 'ADMIN' | 'Musteri';
}

export default function ProfilKarti({ adSoyad, rol }: ProfilKartiProps) {
  const rolAdi = rol === 'ADMIN' ? 'Yönetici' : 'Müşteri';
  const rolIcon = rol === 'ADMIN' ? '👤' : '👤';
  const avatarHarfler = adSoyad
    ? adSoyad.split(' ').map(k => k[0]).join('').toUpperCase().slice(0, 2)
    : '??';

  return (
    <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 p-4 mb-6 shadow-lg">
      {/* Arka plan deseni */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-blue-500/10 rounded-full blur-xl"></div>
      <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-purple-500/10 rounded-full blur-xl"></div>

      <div className="relative z-10 flex items-center space-x-4">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {rol === 'ADMIN' ? (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-blue-900/30 border-2 border-blue-400/30">
              {avatarHarfler}
            </div>
          ) : (
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-600 to-teal-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-emerald-900/30 border-2 border-emerald-400/30">
              {avatarHarfler}
            </div>
          )}
        </div>

        {/* Bilgiler */}
        <div className="flex-1 min-w-0">
          <h3 className="text-white font-bold text-sm truncate">{adSoyad || 'İsimsiz Kullanıcı'}</h3>
          <div className="flex items-center space-x-2 mt-1">
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              rol === 'ADMIN' 
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}>
              {rolIcon} {rolAdi}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

