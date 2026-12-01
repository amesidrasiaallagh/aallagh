import React from 'react';

interface SupervisorSignatureProps {
  className?: string;
  showText?: boolean;
}

export const SupervisorSignatureSVG: React.FC<{ className?: string }> = ({ className = 'w-48 h-20' }) => {
  return (
    <svg
      viewBox="0 0 460 340"
      className={`${className} stroke-black fill-none select-none`}
      stroke="#000000"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 1. Long sharp diagonal slash starting from bottom-left */}
      <path
        d="M 45 325 L 225 50"
        strokeWidth="3.2"
      />

      {/* 2. Left entrance arch and sharp descending stroke */}
      <path
        d="M 92 118 C 120 95, 160 62, 185 64 C 195 65, 192 85, 175 125 C 150 178, 120 225, 105 224"
        strokeWidth="3.2"
      />

      {/* 3. Central zigzag cursive letters with deep bottom loop */}
      <path
        d="M 105 224 L 180 148 L 195 192 L 230 152 L 246 190 L 276 146 C 282 158, 255 222, 240 224 C 230 224, 232 205, 248 180"
        strokeWidth="3.2"
      />

      {/* 4. High-altitude needle stroke shooting to top peak and downward return */}
      <path
        d="M 240 220 L 392 24 C 395 22, 396 24, 390 32 L 260 178"
        strokeWidth="3.2"
      />

      {/* 5. Upper right wing loop and trailing cursive flourish */}
      <path
        d="M 260 178 L 415 88 C 438 78, 448 90, 425 105 L 382 114 C 415 125, 448 142, 444 158 C 440 172, 418 178, 398 182"
        strokeWidth="3.2"
      />
    </svg>
  );
};

export const SupervisorSignatureBlock: React.FC<SupervisorSignatureProps> = ({
  className = '',
  showText = true,
}) => {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className="h-16 flex items-center justify-center my-0.5">
        <SupervisorSignatureSVG className="w-44 h-16" />
      </div>
      {showText && (
        <>
          <span className="font-extrabold text-[12px] text-black tracking-wide">
            ΧΑΡΑΜΙΔΗΣ ΣΩΤΗΡΙΟΣ
          </span>
          <span className="font-extrabold text-[11px] text-black tracking-wider mt-0.5">
            Υ/Β
          </span>
        </>
      )}
    </div>
  );
};
