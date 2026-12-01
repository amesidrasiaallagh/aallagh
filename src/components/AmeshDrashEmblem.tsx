import React from 'react';

interface AmeshDrashEmblemProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

export const AmeshDrashEmblem: React.FC<AmeshDrashEmblemProps> = ({ className = '', size = 'md' }) => {
  const sizeMap = {
    sm: 'w-8 h-10',
    md: 'w-11 h-14',
    lg: 'w-16 h-20',
    xl: 'w-24 h-30',
    '2xl': 'w-36 h-44',
  };

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${sizeMap[size]} ${className}`}>
      {/* High-Fidelity SVG rendering replicating the authentic Amesh Drash Athens rubber velcro patch */}
      <svg
        viewBox="0 0 200 245"
        className="w-full h-full drop-shadow-2xl overflow-visible select-none filter"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Tactical Rich Gold Border Gradients */}
          <linearGradient id="patchGoldBorder" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2A3" />
            <stop offset="20%" stopColor="#E5C14E" />
            <stop offset="45%" stopColor="#C29B24" />
            <stop offset="60%" stopColor="#FFEAA0" />
            <stop offset="85%" stopColor="#9E780E" />
            <stop offset="100%" stopColor="#6E5204" />
          </linearGradient>
          <linearGradient id="innerGoldStitch" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#A16207" />
          </linearGradient>
          {/* Rubber Patch Texture Background with depth */}
          <radialGradient id="patchDarkBody" cx="50%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#2A3038" />
            <stop offset="50%" stopColor="#1C2025" />
            <stop offset="85%" stopColor="#121518" />
            <stop offset="100%" stopColor="#0B0D0F" />
          </radialGradient>
          {/* Top Scroll Banner Gradient */}
          <linearGradient id="scrollBannerBg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#242930" />
            <stop offset="50%" stopColor="#171A1E" />
            <stop offset="100%" stopColor="#0E1013" />
          </linearGradient>
          {/* 3D Red Relief for 100 */}
          <linearGradient id="red100Grad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FF5C5C" />
            <stop offset="25%" stopColor="#EF233C" />
            <stop offset="70%" stopColor="#C9182B" />
            <stop offset="100%" stopColor="#800C19" />
          </linearGradient>
          {/* Subtle metallic bevel highlight on top shield arch */}
          <linearGradient id="metallicSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>
          <filter id="rubberDropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000000" floodOpacity="0.85" />
          </filter>
          <filter id="emboss3D" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1" floodColor="#000000" floodOpacity="0.85" />
          </filter>
        </defs>

        {/* Outer Glow Halo */}
        <path
          d="M 100 8
             C 142 8, 186 16, 186 42
             C 186 132, 156 200, 100 238
             C 44 200, 14 132, 14 42
             C 14 16, 58 8, 100 8 Z"
          fill="none"
          stroke="#3B82F6"
          strokeWidth="3"
          strokeOpacity="0.2"
          className="blur-xs"
        />

        {/* Outer Shield Border (PVC Rubber Base) */}
        <path
          d="M 100 8
             C 142 8, 186 16, 186 42
             C 186 132, 156 200, 100 238
             C 44 200, 14 132, 14 42
             C 14 16, 58 8, 100 8 Z"
          fill="url(#patchDarkBody)"
          stroke="url(#patchGoldBorder)"
          strokeWidth="7"
          strokeLinejoin="round"
          filter="url(#rubberDropShadow)"
        />

        {/* Inner Stitched Groove Contour */}
        <path
          d="M 100 15
             C 138 15, 178 22, 178 45
             C 178 126, 150 190, 100 228
             C 50 190, 22 126, 22 45
             C 22 22, 62 15, 100 15 Z"
          fill="none"
          stroke="#090B0D"
          strokeWidth="2.5"
          opacity="0.95"
        />

        {/* Inner Gold Stitched Rim */}
        <path
          d="M 100 18
             C 135 18, 174 25, 174 46
             C 174 123, 147 186, 100 223
             C 53 186, 26 123, 26 46
             C 26 25, 65 18, 100 18 Z"
          fill="none"
          stroke="url(#innerGoldStitch)"
          strokeWidth="1.4"
          strokeDasharray="4 2"
          opacity="0.75"
        />

        {/* Top Arch Specular Sheen */}
        <path
          d="M 40 18 C 70 12, 130 12, 160 18 C 145 22, 55 22, 40 18 Z"
          fill="url(#metallicSheen)"
        />

        {/* TOP SCROLL BANNER (Rolled Parchment Scroll with "ΑΜΕΣΗ ΔΡΑΣΗ") */}
        <g id="top-scroll-banner">
          {/* Left Curled End */}
          <path
            d="M 24 44 C 20 44, 18 36, 24 33 C 28 31, 33 34, 30 40 C 27 45, 23 48, 20 54 L 28 55 Z"
            fill="#181B1F"
            stroke="url(#patchGoldBorder)"
            strokeWidth="1.5"
          />
          {/* Right Curled End */}
          <path
            d="M 176 44 C 180 44, 182 36, 176 33 C 172 31, 167 34, 170 40 C 173 45, 177 48, 180 54 L 172 55 Z"
            fill="#181B1F"
            stroke="url(#patchGoldBorder)"
            strokeWidth="1.5"
          />
          {/* Main Scroll Body */}
          <path
            d="M 26 36
                C 60 25, 140 25, 174 36
                L 172 55
                C 138 46, 62 46, 28 55 Z"
            fill="url(#scrollBannerBg)"
            stroke="url(#patchGoldBorder)"
            strokeWidth="2.2"
            filter="url(#emboss3D)"
          />
          {/* Scroll Banner Text: ΑΜΕΣΗ ΔΡΑΣΗ */}
          <text
            x="100"
            y="47.5"
            fill="#FFFFFF"
            fontSize="14.5"
            fontWeight="900"
            fontFamily="system-ui, -apple-system, sans-serif"
            textAnchor="middle"
            letterSpacing="2.8"
            style={{ textShadow: '0 1px 3px #000, 0 0 1px #000' }}
          >
            ΑΜΕΣΗ ΔΡΑΣΗ
          </text>
        </g>

        {/* GREEK FLAG RECTANGLE IN CENTER */}
        <g id="greek-flag" transform="translate(48, 64)" filter="url(#emboss3D)">
          {/* Flag Base Border */}
          <rect x="0" y="0" width="104" height="66" rx="2" fill="#005BAE" stroke="#0F172A" strokeWidth="2.5" />
          {/* White Horizontal Stripes */}
          <rect x="0" y="7.33" width="104" height="7.33" fill="#FFFFFF" />
          <rect x="0" y="22" width="104" height="7.33" fill="#FFFFFF" />
          <rect x="0" y="36.66" width="104" height="7.33" fill="#FFFFFF" />
          <rect x="0" y="51.33" width="104" height="7.33" fill="#FFFFFF" />
          {/* Canton (Upper-left blue square with white cross) */}
          <rect x="0" y="0" width="37" height="37" fill="#005BAE" />
          {/* Vertical White Cross Bar */}
          <rect x="14.5" y="0" width="8" height="37" fill="#FFFFFF" />
          {/* Horizontal White Cross Bar */}
          <rect x="0" y="14.5" width="37" height="8" fill="#FFFFFF" />
          {/* Golden Scales of Justice & Olive Branch across center */}
          <g transform="translate(52, 33)">
            {/* Scales Stem & Base */}
            <circle cx="0" cy="-18" r="3.5" fill="#FFE066" stroke="#8C6E0E" strokeWidth="1" />
            <line x1="0" y1="-18" x2="0" y2="24" stroke="#FFE066" strokeWidth="3" strokeLinecap="round" />
            <line x1="-12" y1="24" x2="12" y2="24" stroke="#FFE066" strokeWidth="3.5" strokeLinecap="round" />
            {/* Horizontal Balance Beam */}
            <line x1="-25" y1="-7" x2="25" y2="-7" stroke="#FFE066" strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="-25" cy="-7" r="2.5" fill="#FFE066" />
            <circle cx="25" cy="-7" r="2.5" fill="#FFE066" />
            {/* Left Pan Chains & Pan */}
            <line x1="-25" y1="-7" x2="-32" y2="9" stroke="#E6C654" strokeWidth="1.5" />
            <line x1="-25" y1="-7" x2="-18" y2="9" stroke="#E6C654" strokeWidth="1.5" />
            <path d="M -34 9 Q -25 17 -16 9 Z" fill="#FFE066" stroke="#8C6E0E" strokeWidth="1" />
            {/* Right Pan Chains & Pan */}
            <line x1="25" y1="-7" x2="18" y2="9" stroke="#E6C654" strokeWidth="1.5" />
            <line x1="25" y1="-7" x2="32" y2="9" stroke="#E6C654" strokeWidth="1.5" />
            <path d="M 16 9 Q 25 17 34 9 Z" fill="#FFE066" stroke="#8C6E0E" strokeWidth="1" />
            {/* Green Olive Branch */}
            <g>
              <path
                d="M -16 16 Q -4 0 14 -18"
                fill="none"
                stroke="#2D5A27"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <ellipse cx="-12" cy="11" rx="4.5" ry="2.5" transform="rotate(-30, -12, 11)" fill="#4E8D44" stroke="#1E3E1A" strokeWidth="0.8" />
              <ellipse cx="-7" cy="4" rx="5" ry="2.8" transform="rotate(40, -7, 4)" fill="#5EA652" stroke="#1E3E1A" strokeWidth="0.8" />
              <ellipse cx="-1" cy="-3" rx="5" ry="2.8" transform="rotate(-35, -1, -3)" fill="#4E8D44" stroke="#1E3E1A" strokeWidth="0.8" />
              <ellipse cx="6" cy="-10" rx="5" ry="2.6" transform="rotate(35, 6, -10)" fill="#5EA652" stroke="#1E3E1A" strokeWidth="0.8" />
              <ellipse cx="13" cy="-17" rx="4" ry="2.2" transform="rotate(-40, 13, -17)" fill="#71BE64" stroke="#1E3E1A" strokeWidth="0.8" />
            </g>
          </g>
        </g>

        {/* OLIVE WREATH / LAUREL BRANCHES */}
        <g id="laurel-wreath" opacity="0.95">
          <path
            d="M 28 88 Q 16 130 32 178"
            fill="none"
            stroke="#1B3A1E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g fill="#3D784C" stroke="#1A381D" strokeWidth="1">
            <ellipse cx="28" cy="94" rx="7" ry="3.5" transform="rotate(-40, 28, 94)" />
            <ellipse cx="23" cy="110" rx="7.5" ry="3.8" transform="rotate(-30, 23, 110)" fill="#4B8C5C" />
            <ellipse cx="20" cy="128" rx="8" ry="4" transform="rotate(-15, 20, 128)" />
            <ellipse cx="21" cy="146" rx="8" ry="4" transform="rotate(10, 21, 146)" fill="#4B8C5C" />
            <ellipse cx="26" cy="164" rx="7.5" ry="3.8" transform="rotate(30, 26, 164)" />
            <ellipse cx="34" cy="178" rx="6.5" ry="3.5" transform="rotate(50, 34, 178)" fill="#5EA66F" />
          </g>
          <path
            d="M 172 88 Q 184 130 168 178"
            fill="none"
            stroke="#1B3A1E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <g fill="#3D784C" stroke="#1A381D" strokeWidth="1">
            <ellipse cx="172" cy="94" rx="7" ry="3.5" transform="rotate(40, 172, 94)" />
            <ellipse cx="177" cy="110" rx="7.5" ry="3.8" transform="rotate(30, 177, 110)" fill="#4B8C5C" />
            <ellipse cx="180" cy="128" rx="8" ry="4" transform="rotate(15, 180, 128)" />
            <ellipse cx="179" cy="146" rx="8" ry="4" transform="rotate(-10, 179, 146)" fill="#4B8C5C" />
            <ellipse cx="174" cy="164" rx="7.5" ry="3.8" transform="rotate(-30, 174, 164)" />
            <ellipse cx="166" cy="178" rx="6.5" ry="3.5" transform="rotate(-50, 166, 178)" fill="#5EA66F" />
          </g>
        </g>

        {/* 3D EMBOSSED RED NUMBER "100" */}
        <g id="number-100" transform="translate(100, 176)" filter="url(#emboss3D)">
          <text
            x="0"
            y="2"
            fill="#5A0505"
            fontSize="38"
            fontWeight="900"
            fontFamily="Arial Black, Impact, sans-serif"
            textAnchor="middle"
            letterSpacing="2"
          >
            100
          </text>
          <text
            x="0"
            y="0"
            fill="url(#red100Grad)"
            fontSize="38"
            fontWeight="900"
            fontFamily="Arial Black, Impact, sans-serif"
            textAnchor="middle"
            letterSpacing="2"
            stroke="#991B1B"
            strokeWidth="0.8"
          >
            100
          </text>
        </g>

        {/* WHITE EMBOSSED "POLICE" TEXT AT THE BOTTOM */}
        <g id="bottom-police-text" transform="translate(100, 208)" filter="url(#emboss3D)">
          <text
            x="0"
            y="1.5"
            fill="#0F172A"
            fontSize="17"
            fontWeight="900"
            fontFamily="Arial, Helvetica, sans-serif"
            textAnchor="middle"
            letterSpacing="3.5"
          >
            POLICE
          </text>
          <text
            x="0"
            y="0"
            fill="#FFFFFF"
            fontSize="17"
            fontWeight="900"
            fontFamily="Arial, Helvetica, sans-serif"
            textAnchor="middle"
            letterSpacing="3.5"
            stroke="#CBD5E1"
            strokeWidth="0.5"
          >
            POLICE
          </text>
        </g>
      </svg>
    </div>
  );
};
