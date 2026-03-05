import React from 'react';

export default function Logo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/20DOMContentLoaded" 
      viewBox="0 0 100 100" 
      className={className}
      fill="none"
    >
      {/* Golden gradient definition */}
      <defs>
        <linearGradient id="goldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#EAB308" />
          <stop offset="100%" stopColor="#A16207" />
        </linearGradient>
        <linearGradient id="goldGradientDark" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EAB308" />
          <stop offset="50%" stopColor="#CA8A04" />
          <stop offset="100%" stopColor="#854D0E" />
        </linearGradient>
      </defs>

      {/* Magnifying Glass Handle */}
      <path 
        d="M 25 75 L 15 85 C 12 88 15 92 18 92 L 23 92 C 26 92 28 90 30 87 L 35 80" 
        fill="url(#goldGradientDark)" 
        stroke="url(#goldGradient)"
        strokeWidth="2"
      />

      {/* Magnifying Glass Outer Ring */}
      <circle 
        cx="50" 
        cy="45" 
        r="40" 
        fill="none" 
        stroke="url(#goldGradient)" 
        strokeWidth="6" 
      />
      
      {/* Magnifying Glass Inner Ring */}
      <circle 
        cx="50" 
        cy="45" 
        r="34" 
        fill="none" 
        stroke="url(#goldGradientDark)" 
        strokeWidth="2" 
      />

      {/* Woman's Profile Silhouette */}
      <path 
        d="M 45 20 C 35 20 30 30 30 40 C 30 45 32 50 35 55 C 38 60 40 65 40 70 L 60 70 C 60 65 58 60 55 55 C 52 50 50 45 50 40 C 50 35 55 30 55 25 C 55 22 50 20 45 20 Z" 
        fill="url(#goldGradient)" 
      />
      
      {/* Profile Details (Nose, Chin, Hair) */}
      <path
        d="M 50 35 C 55 35 58 38 58 42 C 58 45 55 48 52 48 C 50 48 48 45 48 42 C 48 38 50 35 50 35 Z"
        fill="#18181B"
      />
      <path
        d="M 35 25 C 40 22 45 25 45 30 C 45 35 40 38 35 35 C 30 32 30 28 35 25 Z"
        fill="url(#goldGradientDark)"
      />
      <path
        d="M 55 40 C 60 40 62 42 62 45 C 62 48 58 50 55 50"
        fill="none"
        stroke="#18181B"
        strokeWidth="1.5"
      />
    </svg>
  );
}
