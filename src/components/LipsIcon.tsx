import React from 'react';

interface LipsIconProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
}

export default function LipsIcon({ className = "w-5 h-5", ...props }: LipsIconProps) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={className} 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      {/* Outer lip with dark rich navy-black outline and vibrant hot pink-red fill */}
      <path 
        d="M 12 50 C 18 32, 38 18, 50 26 C 62 18, 82 32, 88 50 C 82 72, 62 82, 50 82 C 38 82, 18 72, 12 50 Z" 
        fill="#FF2D55" 
        stroke="#0F172A" 
        strokeWidth="4.5" 
        strokeLinejoin="round"
      />
      {/* Inner mouth opening (dark midnight shadow) */}
      <path 
        d="M 19 50 C 27 38, 42 38, 50 42 C 58 38, 73 38, 81 50 C 73 62, 58 64, 50 62 C 42 64, 27 62, 19 50 Z" 
        fill="#0A0F24" 
        stroke="#0F172A" 
        strokeWidth="3" 
        strokeLinejoin="round"
      />
      {/* Upper white teeth */}
      <path 
        d="M 32 41.5 C 38 41, 44 41, 50 42.5 C 56 41, 62 41, 68 41.5 C 67 46, 61 47, 50 46 C 39 47, 33 46, 32 41.5 Z" 
        fill="#FFFFFF"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      {/* Center line dividing front teeth */}
      <line x1="50" y1="42.5" x2="50" y2="46" stroke="#0F172A" strokeWidth="1.5" />
      
      {/* Lower lip inner accent (cute pink tongue) */}
      <path 
        d="M 33 58 C 41 51, 59 51, 67 58 C 59 62, 41 62, 33 58 Z" 
        fill="#FF8097"
        stroke="#0F172A"
        strokeWidth="1.5"
      />
      
      {/* Specular highlights for a juicy 3D glossy lip look */}
      <ellipse cx="33" cy="32" rx="4" ry="2" transform="rotate(-15 33 32)" fill="#FFFFFF" opacity="0.85" />
      <circle cx="27" cy="36" r="1.5" fill="#FFFFFF" opacity="0.7" />
    </svg>
  );
}
