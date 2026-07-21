import React from 'react';

interface ShoutIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export default function ShoutIcon({ className = "w-5 h-5", ...props }: ShoutIconProps) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        {/* Definition for the girl's sticker shape so we can outline it perfectly */}
        <g id="girl-sticker">
          {/* Shirt */}
          <path 
            d="M 23 80 
               C 23 71, 28 65, 36 64 
               C 42 63, 48 66, 51 70 
               C 53 73, 55 76, 55 80 Z"
            fill="#FF4D5D"
          />
          
          {/* Skin (Neck & Face) */}
          <path 
            d="M 33 65 
               C 33 55, 36 50, 39 48 
               C 40 48, 42 50, 44 51 
               C 48 53, 52 54, 55 56
               C 58 57, 61 57, 63 54
               C 64 52, 62 50, 60 48
               C 59 47, 59 45, 60 44
               C 62 43, 64 43, 64 41
               C 65 39, 65 37, 63 36
               C 62 35, 59 34, 58 32
               C 55 25, 48 24, 42 25
               C 38 26, 35 34, 35 44
               C 35 48, 34 55, 33 65"
            fill="#FFE5D4"
          />

          {/* Inner mouth open cavity */}
          <path 
            d="M 59 44
               C 61 43, 63 43, 64 41
               C 62 44, 61 47, 59 47
               C 58 46, 58 45, 59 44 Z"
            fill="#2B0C11"
          />

          {/* Lips */}
          <path 
            d="M 59 44
               C 61 43, 63 43, 64 41
               C 62 44, 61 47, 59 47
               C 58 46, 58 45, 59 44 Z"
            stroke="#FF4D5D"
            strokeWidth="1.2"
            fill="none"
          />

          {/* Hair Wisps at back of neck */}
          <path d="M 30 58 C 29 61, 29 63, 31 65 C 31 63, 31 60, 30 58 Z" fill="#1E294B" />
          <path d="M 32 58 C 32 60, 33 61, 33 63 C 33 61, 33 59, 32 58 Z" fill="#1E294B" />

          {/* Hair (Bun) */}
          <circle cx="17" cy="34" r="9.5" fill="#1E294B" />

          {/* Hair (Main head) */}
          <path 
            d="M 48 22 
               C 34 16, 22 24, 19 38 
               C 17 48, 20 56, 28 58 
               C 31 59, 32 56, 30 54 
               C 27 51, 26 42, 29 36 
               C 32 30, 39 26, 45 26 
               C 49 26, 52 28, 54 31 
               C 55 32, 57 28, 58 26 
               C 55 23, 52 22, 48 22 Z"
            fill="#1E294B"
          />

          {/* Earring (Red hoop) */}
          <circle cx="40" cy="49" r="4" stroke="#FF4D5D" strokeWidth="2" fill="none" />

          {/* Eye (Closed/smiling) */}
          <path d="M 52 35 Q 55 32, 58 35" stroke="#1E294B" strokeWidth="1.2" fill="none" strokeLinecap="round" />

          {/* Eyebrow */}
          <path d="M 50 29 Q 53 26, 56 29" stroke="#1E294B" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      </defs>

      {/* 1. White border outline around the girl's sticker */}
      <use 
        href="#girl-sticker" 
        stroke="#FFFFFF" 
        strokeWidth="5" 
        strokeLinejoin="round" 
        strokeLinecap="round" 
      />
      
      {/* 2. Character fill on top of white backing */}
      <use href="#girl-sticker" />

      {/* 3. Sound waves with matching white backing & red fill caps */}
      {/* Wave 1 */}
      <path 
        d="M 68 45 A 7 7 0 0 1 68 53" 
        stroke="#FFFFFF" 
        strokeWidth="6" 
        strokeLinecap="round" 
      />
      <path 
        d="M 68 45 A 7 7 0 0 1 68 53" 
        stroke="#FF4D5D" 
        strokeWidth="2.8" 
        strokeLinecap="round" 
      />

      {/* Wave 2 */}
      <path 
        d="M 74 40 A 14 14 0 0 1 74 58" 
        stroke="#FFFFFF" 
        strokeWidth="6.5" 
        strokeLinecap="round" 
      />
      <path 
        d="M 74 40 A 14 14 0 0 1 74 58" 
        stroke="#FF4D5D" 
        strokeWidth="3.2" 
        strokeLinecap="round" 
      />

      {/* Wave 3 */}
      <path 
        d="M 80 34 A 22 22 0 0 1 80 64" 
        stroke="#FFFFFF" 
        strokeWidth="7" 
        strokeLinecap="round" 
      />
      <path 
        d="M 80 34 A 22 22 0 0 1 80 64" 
        stroke="#FF4D5D" 
        strokeWidth="3.6" 
        strokeLinecap="round" 
      />
    </svg>
  );
}
