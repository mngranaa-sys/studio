import React from 'react';

export const CoalIndiaLogo = ({ className }: { className?: string }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth="5"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Main diamond shape */}
    <path d="M50 95 L10 50 L50 5 L90 50 Z" strokeLinejoin="round" />
    {/* Top section lines */}
    <path d="M50 5 L30 30 L70 30 Z" strokeLinejoin="round" />
    <path d="M50 5 L50 30" />
    <path d="M30 30 L50 50 L70 30" />
  </svg>
);
