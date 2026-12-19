import React, { useId } from 'react';

interface AgriSmartLeafIconProps {
  size?: number;
  className?: string;
}

/**
 * Official AgriSmart leaf emblem with unique per-instance SVG gradient IDs.
 */
export const AgriSmartLeafIcon: React.FC<AgriSmartLeafIconProps> = ({
  size = 34,
  className = ''
}) => {
  const uid = useId().replace(/:/g, '');
  const leftGradId = `adminAgriLeft-${uid}`;
  const rightGradId = `adminAgriRight-${uid}`;
  const dotGradId = `adminAgriDot-${uid}`;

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

      <circle cx="27" cy="24" r="9.5" fill={`url(#${dotGradId})`} />
      <path d="M11 47 C11 71 26 86 47 85 C44 63 28 49 11 47 Z" fill={`url(#${leftGradId})`} />
      <path d="M50 86 C75 84 90 58 88 22 C62 29 49 55 50 86 Z" fill={`url(#${rightGradId})`} />
    </svg>
  );
};
