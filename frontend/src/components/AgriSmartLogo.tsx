import React, { useId } from 'react';

interface AgriSmartLogoProps {
  size?: number;
  showText?: boolean;
  showTagline?: boolean;
  theme?: 'light' | 'dark';
  layout?: 'vertical' | 'horizontal';
  className?: string;
}

export const AgriSmartLeafIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 48,
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const leftGradId = `agriLeft-${uid}`;
  const rightGradId = `agriRight-${uid}`;
  const dotGradId = `agriDot-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={leftGradId} x1="15%" y1="45%" x2="50%" y2="90%">
          <stop offset="0%" stopColor="#173A6E" />
          <stop offset="100%" stopColor="#0E264A" />
        </linearGradient>
        <linearGradient id={rightGradId} x1="85%" y1="20%" x2="48%" y2="90%">
          <stop offset="0%" stopColor="#58D68D" />
          <stop offset="55%" stopColor="#2EA44F" />
          <stop offset="100%" stopColor="#1B7A3D" />
        </linearGradient>
        <linearGradient id={dotGradId} x1="20%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#3B8BF5" />
          <stop offset="100%" stopColor="#1D68C4" />
        </linearGradient>
      </defs>

      {/* Floating Smart Blue Orb */}
      <circle cx="27" cy="24" r="9.5" fill={`url(#${dotGradId})`} />

      {/* Left Deep Navy Leaf Petal */}
      <path
        d="M11 47 C11 71 26 86 47 85 C44 63 28 49 11 47 Z"
        fill={`url(#${leftGradId})`}
      />

      {/* Right Vibrant Green Leaf Petal */}
      <path
        d="M50 86 C75 84 90 58 88 22 C62 29 49 55 50 86 Z"
        fill={`url(#${rightGradId})`}
      />
    </svg>
  );
};

export const AgriSmartLogo: React.FC<AgriSmartLogoProps> = ({
  size = 56,
  showText = true,
  showTagline = false,
  theme = 'light',
  layout = 'vertical',
  className = ''
}) => {
  const isDark = theme === 'dark';

  if (layout === 'horizontal') {
    return (
      <div className={`inline-flex items-center gap-3 ${className}`}>
        <div
          className={`rounded-2xl flex items-center justify-center p-1.5 shadow-md border ${
            isDark
              ? 'bg-white/95 border-white/60'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <AgriSmartLeafIcon size={size} />
        </div>

        {showText && (
          <div className="flex flex-col leading-none">
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-display font-extrabold tracking-tight">
                <span className={isDark ? 'text-white' : 'text-[#112B54]'}>Agri</span>
                <span className="text-[#2EA44F]">Smart</span>
              </span>
              <span
                className={`text-[11px] font-extrabold tracking-tight px-1.5 py-0.5 rounded-md ${
                  isDark
                    ? 'bg-[#2575D6]/25 text-[#60A5FA] border border-[#3B82F6]/35'
                    : 'bg-[#2575D6]/10 text-[#2575D6]'
                }`}
              >
                2.0
              </span>
            </div>

            {showTagline && (
              <p
                className={`text-[10px] font-semibold tracking-wide mt-1 ${
                  isDark ? 'text-slate-400' : 'text-[#64748B]'
                }`}
              >
                Smart Farming <span className="text-[#2EA44F] mx-0.5">•</span> Brighter Future
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <AgriSmartLeafIcon size={size} />

      {showText && (
        <div className="mt-2 flex flex-col items-center">
          <div className="inline-flex flex-col items-start">
            <div className="text-4xl sm:text-5xl font-display font-black tracking-tight leading-none">
              <span className={isDark ? 'text-white' : 'text-[#112B54]'}>Agri</span>
              <span className="text-[#2EA44F]">Smart</span>
            </div>
            <span
              className={`text-sm sm:text-base font-extrabold tracking-tight mt-0.5 pl-0.5 ${
                isDark ? 'text-[#60A5FA]' : 'text-[#2575D6]'
              }`}
            >
              2.0
            </span>
          </div>

          {showTagline && (
            <p
              className={`text-xs sm:text-sm font-semibold tracking-wide mt-2 ${
                isDark ? 'text-slate-300' : 'text-[#64748B]'
              }`}
            >
              Smart Farming <span className="text-[#2EA44F] mx-1">•</span> Brighter Future
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AgriSmartLogo;
