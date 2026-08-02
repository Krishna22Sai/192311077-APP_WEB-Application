import React from "react";
import woodenChairStudio from "@/assets/wooden_chair_studio.png";

import chairImg from "@/assets/drawable/chair.png";
import deskLampImg from "@/assets/drawable/desk_lamp.png";
import diningTableImg from "@/assets/drawable/dining_table.png";
import dovePictureImg from "@/assets/drawable/dove_picture.png";
import gamingLaptopImg from "@/assets/drawable/gaming_laptop.png";
import haierRefrigeratorImg from "@/assets/drawable/haier_refrigerator.png";
import marsPosterImg from "@/assets/drawable/mars_poster.png";
import modernSofaImg from "@/assets/drawable/modern_sofa.png";
import officeChairImg from "@/assets/drawable/office_chair.png";
import smartTvImg from "@/assets/drawable/smart_tv.png";
import studyTableImg from "@/assets/drawable/study_table.png";
import studylaptopTableImg from "@/assets/drawable/studylaptop_table.png";
import switchBoardImg from "@/assets/drawable/switch_board.png";
import wallPictureImg from "@/assets/drawable/wall_picture.png";

const drawableImages: Record<string, string> = {
  "ergonomic-chair": chairImg,
  "desk-lamp": deskLampImg,
  "dining-table": diningTableImg,
  "dove-poster": dovePictureImg,
  "gaming-laptop": gamingLaptopImg,
  "refrigerator": haierRefrigeratorImg,
  "mars-poster": marsPosterImg,
  "modern-sofa": modernSofaImg,
  "office-chair": officeChairImg,
  "smart-tv": smartTvImg,
  "study-table": studyTableImg,
  "portable-table": studylaptopTableImg,
  "wall-outlet": switchBoardImg,
  "wall-picture": wallPictureImg,
};

interface ProductImageProps {
  mockKey: string;
  className?: string;
  isolated?: boolean;
}

const svgStrings: Record<string, string> = {
  "desk-lamp": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <path d="M 60 100 L 60 92 M 45 92 L 75 92" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" />
      <path d="M 60 92 L 60 55 L 75 35" stroke="#f59e0b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 68 30 L 82 40 L 75 48 Z" fill="#d97706" />
      <polygon points="75,48 55,75 80,75" fill="url(#lamp-light)" opacity="0.4" />
      <defs>
        <linearGradient id="lamp-light" x1="75" y1="48" x2="67" y2="75">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.8" />
          <stop offset="100%" stop-color="#fbbf24" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>
  `,
  "gaming-laptop": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="25" y="35" width="70" height="42" rx="4" fill="#6d28d9" stroke="#8b5cf6" stroke-width="2.5" />
      <rect x="29" y="39" width="62" height="34" fill="#0f172a" />
      <circle cx="60" cy="56" r="8" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3 3" />
      <path d="M 15 80 L 105 80 L 100 84 L 20 84 Z" fill="#4c1d95" />
      <line x1="20" y1="80" x2="100" y2="80" stroke="#8b5cf6" stroke-width="3" />
      <line x1="45" y1="82" x2="75" y2="82" stroke="#10b981" stroke-width="1" />
    </svg>
  `,
  "study-table": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="20" y="45" width="80" height="8" rx="2" fill="#10b981" />
      <rect x="24" y="53" width="16" height="24" fill="#047857" />
      <line x1="32" y1="60" x2="32" y2="68" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" />
      <line x1="88" y1="53" x2="88" y2="85" stroke="#10b981" stroke-width="4" stroke-linecap="round" />
      <line x1="28" y1="77" x2="28" y2="85" stroke="#10b981" stroke-width="4" />
    </svg>
  `,
  "portable-table": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="25" y="50" width="70" height="7" rx="3" fill="#ec4899" />
      <path d="M 32 57 L 25 80 M 88 57 L 95 80" stroke="#ec4899" stroke-width="3.5" stroke-linecap="round" />
      <line x1="24" y1="80" x2="32" y2="80" stroke="#f472b6" stroke-width="2.5" />
      <line x1="88" y1="80" x2="96" y2="80" stroke="#f472b6" stroke-width="2.5" />
      <rect x="42" y="44" width="36" height="6" rx="1.5" fill="#db2777" />
    </svg>
  `,
  "dining-table": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <polygon points="15,50 105,50 95,58 25,58" fill="#d97706" />
      <line x1="30" y1="58" x2="20" y2="85" stroke="#b45309" stroke-width="4.5" stroke-linecap="round" />
      <line x1="90" y1="58" x2="100" y2="85" stroke="#b45309" stroke-width="4.5" stroke-linecap="round" />
      <rect x="52" y="36" width="16" height="14" fill="#059669" rx="2" />
      <path d="M 56 36 Q 60 25 64 36" stroke="#fbbf24" stroke-width="1.5" />
    </svg>
  `,
  "office-chair": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <path d="M 42 25 H 78 V 55 H 42 Z" fill="#0891b2" rx="4" />
      <line x1="42" y1="35" x2="78" y2="35" stroke="#22d3ee" stroke-width="1" />
      <line x1="42" y1="45" x2="78" y2="45" stroke="#22d3ee" stroke-width="1" />
      <rect x="38" y="58" width="44" height="6" rx="3" fill="#0e7490" />
      <path d="M 60 64 L 60 85" stroke="#0891b2" stroke-width="5" />
      <path d="M 45 88 L 75 88 M 40 92 L 80 92" stroke="#0891b2" stroke-width="3.5" stroke-linecap="round" />
    </svg>
  `,
  "smart-tv": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="18" y="32" width="84" height="52" rx="2" fill="#0f172a" stroke="#0284c7" stroke-width="3" />
      <rect x="22" y="36" width="76" height="44" fill="url(#tv-landscape)" />
      <polygon points="50,84 70,84 60,94" fill="#0284c7" />
      <line x1="40" y1="94" x2="80" y2="94" stroke="#0284c7" stroke-width="3.5" stroke-linecap="round" />
      <defs>
        <linearGradient id="tv-landscape" x1="22" y1="36" x2="98" y2="80">
          <stop offset="0%" stop-color="#0369a1" />
          <stop offset="50%" stop-color="#0f766e" />
          <stop offset="100%" stop-color="#1e1b4b" />
        </linearGradient>
      </defs>
    </svg>
  `,
  "dove-poster": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="30" y="25" width="60" height="74" rx="2" fill="#1e293b" stroke="#14b8a6" stroke-width="3.5" />
      <rect x="34" y="29" width="52" height="66" fill="#f8fafc" />
      <path d="M 60 40 C 50 45 42 55 50 65 C 58 72 68 70 74 62 C 80 68 75 75 60 78 C 78 78 85 65 78 52 C 72 42 65 40 60 40 Z" fill="#14b8a6" opacity="0.65" />
      <circle cx="70" cy="48" r="2.5" fill="#f8fafc" />
    </svg>
  `,
  "mars-poster": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="30" y="25" width="60" height="74" rx="2" fill="#1e293b" stroke="#f97316" stroke-width="3.5" />
      <rect x="34" y="29" width="52" height="66" fill="#450a0a" />
      <circle cx="60" cy="56" r="20" fill="url(#mars-gradient)" />
      <circle cx="50" cy="48" r="3" fill="#ef4444" opacity="0.6" />
      <circle cx="68" cy="64" r="4.5" fill="#ef4444" opacity="0.6" />
      <defs>
        <radialGradient id="mars-gradient" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#f97316" />
          <stop offset="80%" stop-color="#ea580c" />
          <stop offset="100%" stop-color="#7c2d12" />
        </radialGradient>
      </defs>
    </svg>
  `,
  "wall-picture": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="25" y="25" width="70" height="70" rx="3" fill="#1e293b" stroke="#eab308" stroke-width="3.5" />
      <rect x="29" y="29" width="62" height="62" fill="#0f172a" />
      <path d="M 35 75 C 45 55 55 45 70 60 C 85 75 80 40 90 45" stroke="url(#painting-gradient)" stroke-width="4" stroke-linecap="round" />
      <circle cx="78" cy="42" r="6" fill="#eab308" />
      <defs>
        <linearGradient id="painting-gradient" x1="35" y1="75" x2="90" y2="45">
          <stop offset="0%" stop-color="#eab308" />
          <stop offset="50%" stop-color="#ec4899" />
          <stop offset="100%" stop-color="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
  `,
  "wall-outlet": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="35" y="25" width="50" height="70" rx="6" fill="#cbd5e1" stroke="#64748b" stroke-width="2.5" />
      <circle cx="52" cy="42" r="3.5" fill="#475569" />
      <circle cx="68" cy="42" r="3.5" fill="#475569" />
      <path d="M 60 49 L 60 54 H 57 Z" fill="#475569" />
      <circle cx="52" cy="72" r="3.5" fill="#475569" />
      <circle cx="68" cy="72" r="3.5" fill="#475569" />
      <path d="M 60 79 L 60 84 H 57 Z" fill="#475569" />
      <circle cx="60" cy="59" r="2" fill="#94a3b8" />
    </svg>
  `,
  "refrigerator": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="30" y="20" width="60" height="84" rx="4" fill="#64748b" stroke="#475569" stroke-width="3" />
      <line x1="30" y1="52" x2="90" y2="52" stroke="#334155" stroke-width="2" />
      <rect x="80" y="30" width="3" height="16" rx="1" fill="#cbd5e1" />
      <rect x="80" y="56" width="3" height="24" rx="1" fill="#cbd5e1" />
      <rect x="52" y="26" width="16" height="4" rx="1" fill="#cbd5e1" />
    </svg>
  `,
  "modern-sofa": `
    <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none">
      <rect x="15" y="50" width="90" height="28" rx="5" fill="#4c1d95" stroke="#7c3aed" stroke-width="2" />
      <rect x="22" y="55" width="22" height="15" rx="2" fill="#5b21b6" />
      <rect x="49" y="55" width="22" height="15" rx="2" fill="#5b21b6" />
      <rect x="76" y="55" width="22" height="15" rx="2" fill="#5b21b6" />
      <rect x="20" y="32" width="80" height="20" rx="4" fill="#3b0764" />
      <line x1="22" y1="78" x2="18" y2="88" stroke="#eab308" stroke-width="3" stroke-linecap="round" />
      <line x1="98" y1="78" x2="102" y2="88" stroke="#eab308" stroke-width="3" stroke-linecap="round" />
    </svg>
  `,
};

export function getSvgDataUrl(key: string): string {
  const rawSvg = svgStrings[key] || `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"></svg>`;
  const encoded = btoa(unescape(encodeURIComponent(rawSvg.trim())));
  return `data:image/svg+xml;base64,${encoded}`;
}

export const ProductImage = React.forwardRef<HTMLImageElement, ProductImageProps>(
  ({ mockKey, className = "" }, ref) => {
    const srcImage = drawableImages[mockKey] || getSvgDataUrl(mockKey);

    return (
      <img
        ref={ref}
        src={srcImage}
        alt={mockKey}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }
);

ProductImage.displayName = "ProductImage";
