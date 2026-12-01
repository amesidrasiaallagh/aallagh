import React from 'react';

interface SecretarySignatureProps {
  className?: string;
  showText?: boolean;
}

export const SecretarySignatureSVG: React.FC<{ className?: string }> = ({ className = 'w-48 h-20' }) => {
  return (
    <svg
      viewBox="0 0 505 320"
      className={`${className} stroke-black fill-none select-none`}
      stroke="#000000"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 1. Top slash bar across the top-left of the D */}
      <path
        d="M 35 106 L 402 50"
        strokeWidth="3.2"
      />

      {/* 2. Main 'D' character: Stem */}
      <path
        d="M 108 78 C 112 120, 132 210, 160 302"
        strokeWidth="3.3"
      />

      {/* 3. Main 'D' character: Large smooth outer arch */}
      <path
        d="M 108 78 C 155 42, 238 42, 268 55 C 290 66, 290 120, 275 158 C 255 208, 198 250, 135 264"
        strokeWidth="3.2"
      />

      {/* 4. Long sharp diagonal shooting up from bottom-left to top-right */}
      <path
        d="M 8 307 L 402 50"
        strokeWidth="3.0"
      />

      {/* 5. Lower loop inside D and wavy cursive name flourish */}
      <path
        d="M 135 264 C 98 274, 76 292, 85 300 C 96 308, 126 295, 155 248 C 172 222, 190 278, 206 272 C 220 266, 222 222, 235 218 C 248 214, 256 265, 270 262 C 282 259, 288 220, 298 216 C 308 212, 316 262, 328 258 C 340 254, 348 218, 358 212 C 370 206, 380 250, 395 240 C 405 232, 408 205, 418 195 C 430 182, 492 152, 496 172 C 500 192, 472 212, 452 218 C 430 224, 385 242, 290 264 C 180 288, 70 308, 8 307"
        strokeWidth="3.2"
      />
    </svg>
  );
};

export const SecretarySignatureBlock: React.FC<SecretarySignatureProps> = ({
  className = '',
  showText = true,
}) => {
  return (
    <div className={`flex flex-col items-center text-center ${className}`}>
      <div className="h-16 flex items-center justify-center my-0.5">
        <SecretarySignatureSVG className="w-44 h-16" />
      </div>
      {showText && (
        <>
          <span className="font-extrabold text-[12px] text-black tracking-wide">
            ΔΑΝΙΗΛΙΔΗΣ ΧΡΗΣΤΟΣ
          </span>
          <span className="font-extrabold text-[11px] text-black tracking-wider mt-0.5">
            ΑΡΧΙΦΥΛΑΚΑΣ
          </span>
        </>
      )}
    </div>
  );
};
