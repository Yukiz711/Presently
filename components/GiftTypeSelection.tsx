import React, { useState } from 'react';

interface GiftTypeSelectionProps {
  onSelectBirthday: () => void;
}

const GiftTypeSelection: React.FC<GiftTypeSelectionProps> = ({ onSelectBirthday }) => {
  const [selected, setSelected] = useState<string | null>(null);
  const [navigating, setNavigating] = useState(false);

  const handleSelect = (type: string) => {
    if (navigating) return;
    if (type !== 'birthday') return; // only birthday is available

    setNavigating(true);
    setSelected(type);

    setTimeout(() => {
      onSelectBirthday();
    }, 500);
  };

  return (
    <div className="font-display min-h-screen flex flex-col virtual-desk">
      {/* Header */}
      <header className="w-full h-14 sm:h-16 px-4 sm:px-6 lg:px-8 flex justify-between items-center bg-white/40 backdrop-blur-md sticky top-0 z-50 border-b border-soft-gold/20">
        <div className="flex items-center gap-2">
          <span className="material-icons-round text-accent-red text-2xl">redeem</span>
          <h1 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-deep-gold">
            Presently<span className="text-accent-red">.</span>
          </h1>
          <span className="text-[11px] text-deep-gold/50 font-medium tracking-wide border-l border-soft-gold/30 pl-2 ml-0.5">此刻礼</span>
        </div>
      </header>

      {/* Main */}
      <main className="flex-grow relative flex flex-col items-center justify-start px-4 sm:px-6 lg:px-8 pt-10 sm:pt-16 lg:pt-20 pb-16 sm:pb-20 overflow-hidden">

        {/* Decorative Tulips — Right bouquet (desktop) */}
        <div className="tulip-sway hidden lg:block absolute top-32 -right-6 xl:right-4 pointer-events-none select-none" aria-hidden="true">
          <svg width="260" height="380" viewBox="0 0 260 380" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.32 }}>
            <path d="M130 380 C130 380 100 240 80 180" stroke="#6b5a3e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M130 380 C130 380 130 220 130 160" stroke="#6b5a3e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M130 380 C130 380 160 240 180 180" stroke="#6b5a3e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M130 380 C130 380 80 260 50 200" stroke="#6b5a3e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M130 380 C130 380 180 260 210 200" stroke="#6b5a3e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M100 280 C100 280 70 260 60 270 C50 280 75 290 100 280Z" fill="#3d6b4a" opacity="0.7" />
            <path d="M160 260 C160 260 190 240 200 250 C210 260 185 270 160 260Z" fill="#3d6b4a" opacity="0.6" />
            <path d="M120 300 C120 300 95 310 90 300 C85 290 105 295 120 300Z" fill="#4a7c59" opacity="0.5" />
            <path d="M130 160 C110 130 95 95 108 55 C120 20 130 40 130 70 C130 40 140 20 152 55 C165 95 150 130 130 160Z" fill="#E8735A" />
            <ellipse cx="130" cy="65" rx="10" ry="28" fill="#cf5a42" opacity="0.4" transform="rotate(3 130 65)" />
            <path d="M80 180 C65 155 55 125 65 95 C75 65 82 80 80 100 C80 80 88 65 95 95 C105 125 95 155 80 180Z" fill="#D4627A" opacity="0.9" />
            <ellipse cx="80" cy="105" rx="8" ry="22" fill="#c24d66" opacity="0.35" transform="rotate(-8 80 105)" />
            <path d="M180 180 C165 155 155 125 165 95 C175 65 182 80 180 100 C180 80 188 65 195 95 C205 125 195 155 180 180Z" fill="#C41E3A" opacity="0.9" />
            <ellipse cx="180" cy="105" rx="8" ry="22" fill="#a8162e" opacity="0.35" transform="rotate(8 180 105)" />
            <path d="M50 200 C38 178 32 152 42 128 C52 104 56 118 52 135 C54 118 62 104 68 128 C78 152 68 178 50 200Z" fill="#D4A437" opacity="0.8" />
            <path d="M210 200 C198 178 192 152 202 128 C212 104 216 118 212 135 C214 118 222 104 228 128 C238 152 228 178 210 200Z" fill="#E89DB2" opacity="0.75" />
          </svg>
        </div>

        {/* Decorative Tulips — Left bouquet (desktop) */}
        <div className="tulip-sway-reverse hidden lg:block absolute bottom-10 -left-10 xl:left-2 pointer-events-none select-none" aria-hidden="true">
          <svg width="220" height="320" viewBox="0 0 220 320" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.28 }}>
            <path d="M110 320 C110 320 90 200 70 150" stroke="#6b5a3e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M110 320 C110 320 110 190 115 130" stroke="#6b5a3e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path d="M110 320 C110 320 140 210 160 155" stroke="#6b5a3e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M95 250 C95 250 65 240 58 252 C51 264 78 260 95 250Z" fill="#3d6b4a" opacity="0.7" />
            <path d="M125 230 C125 230 150 215 158 225 C166 235 142 238 125 230Z" fill="#4a7c59" opacity="0.55" />
            <path d="M115 130 C98 105 88 72 100 40 C110 12 115 30 115 55 C115 30 122 12 130 40 C142 72 132 105 115 130Z" fill="#E89070" />
            <ellipse cx="115" cy="50" rx="9" ry="25" fill="#d0785a" opacity="0.35" />
            <path d="M70 150 C58 128 50 102 60 76 C68 52 72 66 70 82 C70 66 78 52 84 76 C92 102 84 128 70 150Z" fill="#A83265" opacity="0.85" />
            <path d="M160 155 C148 133 140 107 150 81 C158 57 162 71 160 87 C160 71 168 57 174 81 C182 107 174 133 160 155Z" fill="#D4A437" opacity="0.8" />
          </svg>
        </div>

        {/* Mobile tulips — top right */}
        <div className="tulip-float-slow lg:hidden absolute top-10 right-2 sm:right-8 pointer-events-none select-none" aria-hidden="true" style={{ ['--base-rot' as string]: '-8deg' }}>
          <svg width="90" height="140" viewBox="0 0 90 140" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.35 }}>
            <path d="M45 140 C45 140 35 85 25 60" stroke="#6b5a3e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M45 140 C45 140 45 80 45 50" stroke="#6b5a3e" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M45 140 C45 140 58 85 68 60" stroke="#6b5a3e" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M38 100 C38 100 22 95 20 102 C18 109 32 106 38 100Z" fill="#3d6b4a" opacity="0.6" />
            <path d="M45 50 C35 35 28 18 35 5 C42 -6 45 8 45 20 C45 8 48 -6 55 5 C62 18 55 35 45 50Z" fill="#D4627A" />
            <path d="M25 60 C18 48 14 32 20 20 C26 8 28 18 26 28 C27 18 32 8 36 20 C42 32 36 48 25 60Z" fill="#E8735A" opacity="0.85" />
            <path d="M68 60 C61 48 57 32 63 20 C69 8 71 18 69 28 C70 18 75 8 79 20 C85 32 79 48 68 60Z" fill="#D4A437" opacity="0.8" />
          </svg>
        </div>

        {/* Mobile tulips — bottom left */}
        <div className="tulip-float-delay lg:hidden absolute bottom-16 -left-4 sm:left-2 pointer-events-none select-none" aria-hidden="true" style={{ ['--base-rot' as string]: '10deg' }}>
          <svg width="70" height="110" viewBox="0 0 70 110" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ opacity: 0.3 }}>
            <path d="M35 110 C35 110 30 65 25 45" stroke="#6b5a3e" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M35 110 C35 110 42 60 50 42" stroke="#6b5a3e" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M25 45 C18 33 14 20 20 10 C26 0 28 10 26 20 C27 10 32 0 36 10 C42 20 36 33 25 45Z" fill="#C41E3A" />
            <path d="M50 42 C43 30 39 17 45 7 C51 -3 53 7 51 17 C52 7 57 -3 61 7 C67 17 61 30 50 42Z" fill="#E89DB2" opacity="0.9" />
          </svg>
        </div>

        {/* Hero Section */}
        <div className="max-w-2xl w-full text-center mb-10 sm:mb-14 lg:mb-16 relative z-10 animate-fade-in-up">
          <h2 className="step-title text-3xl sm:text-4xl lg:text-[2.75rem] !leading-snug mb-3 sm:mb-4">
            你的心意<span className="text-accent-red">，</span><br className="sm:hidden" />此刻抵达<span className="text-accent-red">。</span>
          </h2>
          <p className="font-hand text-lg sm:text-xl lg:text-2xl text-deep-gold">
            — Creat a heartfelt gift at this moment —
          </p>
        </div>

        {/* Theme Cards Grid */}
        <div className="w-full max-w-2xl relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5 lg:gap-6">

            {/* Card 1: 生日礼 (Available) */}
            <div
              className={`theme-card group bg-white rounded-xl shadow-[0_10px_25px_-5px_rgba(146,116,75,0.15)] border border-soft-gold/15 ${selected === 'birthday' ? 'selected' : ''} ${navigating ? 'navigating' : ''}`}
              onClick={() => handleSelect('birthday')}
              role="button"
              tabIndex={0}
              aria-label="选择生日礼主题"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelect('birthday');
                }
              }}
            >
              {/* Image area */}
              <div className="relative aspect-[5/3] overflow-hidden bg-gradient-to-br from-[#fef3f0] to-[#fce4ec]">
                {/* Cake illustration */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 drop-shadow-sm" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Cake base */}
                    <rect x="40" y="90" width="80" height="35" rx="6" fill="#E5D1B0" opacity="0.9" />
                    <rect x="48" y="70" width="64" height="25" rx="5" fill="#F7E7CE" />
                    {/* Cake decorations */}
                    <path d="M48 70 C56 64 64 68 72 64 C80 60 88 66 96 62 C104 58 112 64 112 70" stroke="#C41E3A" strokeWidth="2" fill="none" opacity="0.7" />
                    {/* Candles */}
                    <rect x="62" y="52" width="4" height="20" rx="2" fill="#D4AF37" opacity="0.8" />
                    <rect x="78" y="48" width="4" height="24" rx="2" fill="#C41E3A" opacity="0.7" />
                    <rect x="94" y="54" width="4" height="18" rx="2" fill="#D4AF37" opacity="0.8" />
                    {/* Flames */}
                    <ellipse cx="64" cy="48" rx="3" ry="5" fill="#FFD700" opacity="0.8" />
                    <ellipse cx="80" cy="44" rx="3" ry="5" fill="#FFD700" opacity="0.8" />
                    <ellipse cx="96" cy="50" rx="3" ry="5" fill="#FFD700" opacity="0.8" />
                    {/* Small tulip on cake */}
                    <g transform="translate(72, 85) scale(0.35)" opacity="0.6">
                      <path d="M10 30 C10 30 10 15 10 15" stroke="#4a7c59" strokeWidth="2" fill="none" />
                      <path d="M10 15 C5 8 3 3 6 0 C9 -3 10 1 10 5 C10 1 11 -3 14 0 C17 3 15 8 10 15Z" fill="#C41E3A" />
                    </g>
                  </svg>
                </div>
                <div className="card-sheen" />
                {/* Check badge */}
                <div className="check-badge absolute top-3 right-3 w-7 h-7 rounded-full bg-accent-red shadow-lg shadow-accent-red/30 flex items-center justify-center">
                  <span className="material-icons-round text-white text-sm">check</span>
                </div>
              </div>
              {/* Info area */}
              <div className="px-3.5 sm:px-4 py-3 sm:py-3.5">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-serif text-base sm:text-lg font-semibold text-deep-gold">生日礼</h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-accent-red bg-accent-red/[0.07] px-2.5 py-1 rounded-full">可用</span>
                </div>
                <p className="text-xs sm:text-sm text-deep-gold/50 leading-relaxed">
                  生日快乐！为TA送上独一无二的祝福，留住美好瞬间。
                </p>
              </div>
            </div>

            {/* Card 2: 春节礼 (Coming Soon) */}
            <div
              className="theme-card disabled group bg-white rounded-xl shadow-[0_10px_25px_-5px_rgba(146,116,75,0.15)] border border-soft-gold/15"
              role="button"
              tabIndex={0}
              aria-label="春节礼，即将上线"
              aria-disabled="true"
            >
              {/* Image area */}
              <div className="relative aspect-[5/3] overflow-hidden bg-gradient-to-br from-[#fff1e6] to-[#ffe8d6]">
                {/* Lantern illustration */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 opacity-50" viewBox="0 0 160 160" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <ellipse cx="80" cy="80" rx="32" ry="40" fill="#C41E3A" opacity="0.9" />
                    <path d="M80 40 C80 40 80 120 80 120" stroke="#a01830" strokeWidth="0.8" opacity="0.4" />
                    <path d="M60 46 C60 46 56 80 60 114" stroke="#a01830" strokeWidth="0.6" opacity="0.3" />
                    <path d="M100 46 C100 46 104 80 100 114" stroke="#a01830" strokeWidth="0.6" opacity="0.3" />
                    <rect x="70" y="36" width="20" height="6" rx="2" fill="#D4AF37" />
                    <rect x="76" y="30" width="8" height="8" rx="1.5" fill="#D4AF37" />
                    <rect x="76" y="118" width="8" height="5" rx="1.5" fill="#D4AF37" />
                    <path d="M78 123 C78 123 76 138 78 140" stroke="#D4AF37" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    <path d="M80 123 C80 123 80 142 80 144" stroke="#D4AF37" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    <path d="M82 123 C82 123 84 138 82 140" stroke="#D4AF37" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                    <text x="80" y="88" textAnchor="middle" fontFamily="serif" fontSize="24" fill="#FFD700" opacity="0.8">福</text>
                  </svg>
                </div>
                {/* Coming soon overlay */}
                <div className="absolute inset-0 bg-white/30 backdrop-blur-[1px]" />
                {/* Coming soon badge */}
                <div className="absolute top-3 left-3">
                  <span className="coming-soon-badge inline-flex items-center gap-1 text-[10px] font-bold text-white px-3 py-1.5 rounded-full shadow-sm">
                    <span className="material-symbols-outlined text-xs">schedule</span>
                    即将上线
                  </span>
                </div>
              </div>
              {/* Info area */}
              <div className="px-3.5 sm:px-4 py-3 sm:py-3.5">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-serif text-base sm:text-lg font-semibold text-deep-gold/40">春节礼</h3>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-deep-gold/30 bg-deep-gold/[0.04] px-2.5 py-1 rounded-full">敬请期待</span>
                </div>
                <p className="text-xs sm:text-sm text-deep-gold/30 leading-relaxed">
                  新春佳节，送上满满的祝福与好运。红红火火，温暖如意。
                </p>
              </div>
            </div>

          </div>
        </div>

        {/* Decorative bottom — scattered petals */}
        <div className="w-full max-w-2xl mt-10 sm:mt-12 relative h-6 pointer-events-none select-none" aria-hidden="true">
          <svg className="tulip-float-delay absolute left-[10%] bottom-0" width="18" height="14" viewBox="0 0 18 14" style={{ opacity: 0.35, ['--base-rot' as string]: '-15deg' }}>
            <ellipse cx="9" cy="7" rx="9" ry="7" fill="#D4627A" transform="rotate(-20 9 7)" />
          </svg>
          <svg className="tulip-float absolute left-[30%] bottom-1" width="14" height="10" viewBox="0 0 14 10" style={{ opacity: 0.28, ['--base-rot' as string]: '10deg' }}>
            <ellipse cx="7" cy="5" rx="7" ry="5" fill="#E8735A" transform="rotate(15 7 5)" />
          </svg>
          <svg className="tulip-float-slow absolute left-[55%] bottom-0" width="16" height="12" viewBox="0 0 16 12" style={{ opacity: 0.3, ['--base-rot' as string]: '-8deg' }}>
            <ellipse cx="8" cy="6" rx="8" ry="6" fill="#D4A437" transform="rotate(-10 8 6)" />
          </svg>
          <svg className="tulip-float-delay absolute right-[15%] bottom-2 hidden sm:block" width="12" height="9" viewBox="0 0 12 9" style={{ opacity: 0.25, ['--base-rot' as string]: '20deg' }}>
            <ellipse cx="6" cy="4.5" rx="6" ry="4.5" fill="#C41E3A" transform="rotate(25 6 4.5)" />
          </svg>
          <svg className="tulip-float absolute right-[35%] bottom-0 hidden sm:block" width="10" height="8" viewBox="0 0 10 8" style={{ opacity: 0.3 }}>
            <ellipse cx="5" cy="4" rx="5" ry="4" fill="#3d6b4a" transform="rotate(-30 5 4)" />
          </svg>
        </div>

        {/* GitHub Open Source footer */}
        <a
          href="https://github.com/Yukiz711/Presently"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 mb-4 inline-flex items-center gap-2 text-[#7a6b5a]/50 hover:text-[#7a6b5a]/80 transition-colors duration-300"
        >
          <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
          </svg>
          <span className="text-xs font-medium tracking-wide">Open Source</span>
        </a>

      </main>
    </div>
  );
};

export default GiftTypeSelection;
