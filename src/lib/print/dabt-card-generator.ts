/**
 * DABT Student Card Generator
 * Modern glassmorphism design with canonical QR format
 */

import { generateQRDataURL } from '@/lib/qr/dabt-qr';

export interface DABTCardData {
  cardId: string;
  cardNumber: string;
  studentId: number;
  fullNameAr: string;
  fullNameEn: string;
  grade: string;
  section: string;
  studentIdNumber?: string;
  schoolNameAr: string;
  schoolNameEn: string;
  schoolLogoUrl?: string;
}

export interface CardLayout {
  width: number;
  height: number;
  padding: number;
  qrSize: number;
}

export const CARD_LAYOUT: CardLayout = {
  width: 400,
  height: 250,
  padding: 20,
  qrSize: 110
};

/**
 * Generate premium SVG card with glassmorphism
 */
export async function generateDABTCardSVG(
  card: DABTCardData,
  layout: CardLayout = CARD_LAYOUT
): Promise<string> {
  // Generate QR code
  const qrDataURL = await generateQRDataURL(card.cardId, {
    size: layout.qrSize,
    margin: 1,
    errorCorrectionLevel: 'M',
    darkColor: '#1e1b4b',
    lightColor: '#ffffff'
  });

  return `
<svg width="${layout.width}" height="${layout.height}" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
  <defs>
    <!-- Gradients -->
    <linearGradient id="cardBg_${card.cardId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1e1b4b;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#581c87;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1e1b4b;stop-opacity:1" />
    </linearGradient>
    
    <linearGradient id="accentGlow_${card.cardId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#a855f7;stop-opacity:0.8" />
      <stop offset="50%" style="stop-color:#ec4899;stop-opacity:0.8" />
      <stop offset="100%" style="stop-color:#f59e0b;stop-opacity:0.8" />
    </linearGradient>
    
    <linearGradient id="qrGlow_${card.cardId}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#a855f7;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#ec4899;stop-opacity:1" />
    </linearGradient>
    
    <linearGradient id="textGradient_${card.cardId}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" style="stop-color:#fbbf24;stop-opacity:1" />
      <stop offset="50%" style="stop-color:#f59e0b;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#fbbf24;stop-opacity:1" />
    </linearGradient>
    
    <!-- Filters -->
    <filter id="glow_${card.cardId}">
      <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
      <feMerge>
        <feMergeNode in="coloredBlur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    
    <filter id="shadow_${card.cardId}">
      <feDropShadow dx="0" dy="4" stdDeviation="8" flood-opacity="0.3"/>
    </filter>
    
    <!-- Patterns -->
    <pattern id="dots_${card.cardId}" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="white" opacity="0.1"/>
    </pattern>
  </defs>
  
  <!-- Card Background -->
  <rect width="${layout.width}" height="${layout.height}" rx="20" fill="url(#cardBg_${card.cardId})" filter="url(#shadow_${card.cardId})"/>
  
  <!-- Dot Pattern -->
  <rect width="${layout.width}" height="${layout.height}" rx="20" fill="url(#dots_${card.cardId})"/>
  
  <!-- Top Accent -->
  <rect x="0" y="0" width="${layout.width}" height="4" rx="20" fill="url(#accentGlow_${card.cardId})" filter="url(#glow_${card.cardId})"/>
  
  <!-- Glass Overlay -->
  <rect x="15" y="15" width="${layout.width - 30}" height="${layout.height - 30}" rx="16" 
        fill="white" opacity="0.05" stroke="white" stroke-width="1" stroke-opacity="0.2"/>
  
  <!-- QR Code Area -->
  <g transform="translate(${layout.padding + 10}, ${(layout.height - layout.qrSize) / 2})">
    <!-- QR Glow -->
    <rect x="-8" y="-8" width="${layout.qrSize + 16}" height="${layout.qrSize + 16}" rx="16" 
          fill="url(#qrGlow_${card.cardId})" opacity="0.3" filter="url(#glow_${card.cardId})"/>
    
    <!-- QR Container -->
    <rect x="0" y="0" width="${layout.qrSize}" height="${layout.qrSize}" rx="12" 
          fill="white" stroke="url(#qrGlow_${card.cardId})" stroke-width="3"/>
    
    <!-- QR Code -->
    ${qrDataURL ? `<image x="5" y="5" width="${layout.qrSize - 10}" height="${layout.qrSize - 10}" xlink:href="${qrDataURL}" />` : ''}
  </g>
  
  <!-- Content Area -->
  <g transform="translate(${layout.padding + layout.qrSize + 40}, ${layout.padding + 15})">
    <!-- School Name -->
    <text x="0" y="0" font-family="Arial, sans-serif" font-size="14" font-weight="bold" fill="white" opacity="0.9">
      ${escapeXml(card.schoolNameAr)}
    </text>
    <text x="0" y="18" font-family="Arial, sans-serif" font-size="10" fill="white" opacity="0.6">
      ${escapeXml(card.schoolNameEn)}
    </text>
    
    <!-- Student Name -->
    <text x="0" y="50" font-family="Arial, sans-serif" font-size="22" font-weight="900" 
          fill="url(#textGradient_${card.cardId})" filter="url(#glow_${card.cardId})">
      ${escapeXml(card.fullNameAr)}
    </text>
    <text x="0" y="70" font-family="Arial, sans-serif" font-size="13" fill="white" opacity="0.8">
      ${escapeXml(card.fullNameEn)}
    </text>
    
    <!-- Class Badge -->
    <g transform="translate(0, 85)">
      <rect x="0" y="0" width="140" height="40" rx="12" 
            fill="white" opacity="0.15" stroke="white" stroke-width="1.5" stroke-opacity="0.3"/>
      <rect x="0" y="0" width="140" height="40" rx="12" 
            fill="url(#qrGlow_${card.cardId})" opacity="0.2"/>
      
      <text x="70" y="26" text-anchor="middle" font-family="Arial, sans-serif" font-size="18" font-weight="900" fill="white">
        ${card.grade} - ${card.section}
      </text>
    </g>
    
    <!-- Card Number -->
    <text x="0" y="145" font-family="Arial, sans-serif" font-size="10" fill="white" opacity="0.6">
      ${escapeXml(card.cardNumber)}
    </text>
    
    <!-- Student ID -->
    ${card.studentIdNumber ? `
    <text x="0" y="160" font-family="Arial, sans-serif" font-size="10" fill="white" opacity="0.6">
      ID: ${escapeXml(card.studentIdNumber)}
    </text>
    ` : ''}
  </g>
  
  <!-- Bottom Branding -->
  <g transform="translate(${layout.width - layout.padding - 10}, ${layout.height - layout.padding - 5})">
    <text x="0" y="0" text-anchor="end" font-family="Arial, sans-serif" font-size="9" fill="white" opacity="0.4" font-style="italic">
      by DABT
    </text>
  </g>
  
  <!-- Decorative Elements -->
  <circle cx="20" cy="20" r="40" fill="url(#qrGlow_${card.cardId})" opacity="0.1" filter="url(#glow_${card.cardId})"/>
  <circle cx="${layout.width - 20}" cy="${layout.height - 20}" r="50" fill="url(#accentGlow_${card.cardId})" opacity="0.08" filter="url(#glow_${card.cardId})"/>
</svg>
  `.trim();
}

/**
 * Generate print HTML for multiple cards
 */
export async function generateCardsPrintHTML(
  cards: DABTCardData[],
  language: 'ar' | 'en' = 'ar'
): Promise<string> {
  const cardsPerRow = 2;
  
  // Generate all SVGs
  const cardSVGs = await Promise.all(
    cards.map(card => generateDABTCardSVG(card))
  );
  
  const isRTL = language === 'ar';
  
  return `
<!DOCTYPE html>
<html dir="${isRTL ? 'rtl' : 'ltr'}" lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isRTL ? 'بطاقات الطلاب - DABT' : 'Student Cards - DABT'}</title>
  <style>
    @page {
      size: A4;
      margin: 15mm;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      margin: 0;
      padding: 20px;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #1e1b4b 0%, #581c87 50%, #1e1b4b 100%);
      min-height: 100vh;
    }
    
    .print-header {
      text-align: center;
      margin-bottom: 30px;
      padding: 20px;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .print-header h1 {
      color: white;
      font-size: 28px;
      font-weight: 900;
      margin-bottom: 8px;
      background: linear-gradient(90deg, #fbbf24, #f59e0b, #fbbf24);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .print-header p {
      color: rgba(255, 255, 255, 0.7);
      font-size: 14px;
    }
    
    .print-button {
      display: inline-block;
      padding: 14px 32px;
      background: linear-gradient(135deg, #a855f7, #ec4899);
      color: white;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-size: 16px;
      font-weight: 700;
      box-shadow: 0 8px 24px rgba(168, 85, 247, 0.4);
      transition: all 0.3s ease;
      margin-top: 15px;
    }
    
    .print-button:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 32px rgba(168, 85, 247, 0.6);
    }
    
    .cards-grid {
      display: grid;
      grid-template-columns: repeat(${cardsPerRow}, 1fr);
      gap: 25px;
      page-break-inside: avoid;
    }
    
    .card-wrapper {
      page-break-inside: avoid;
      margin-bottom: 25px;
      animation: fadeIn 0.5s ease-out;
    }
    
    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(20px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    @media print {
      body {
        background: white;
      }
      
      .no-print {
        display: none !important;
      }
      
      .cards-grid {
        gap: 15mm;
      }
      
      .card-wrapper {
        margin-bottom: 15mm;
      }
    }
    
    @media screen and (max-width: 768px) {
      .cards-grid {
        grid-template-columns: 1fr;
      }
    }
  </style>
</head>
<body>
  <div class="no-print print-header">
    <h1>${isRTL ? '🎓 بطاقات الطلاب' : '🎓 Student Cards'}</h1>
    <p>${isRTL ? `إجمالي: ${cards.length} بطاقة` : `Total: ${cards.length} cards`}</p>
    <button onclick="window.print()" class="print-button">
      ${isRTL ? '🖨️ طباعة جميع البطاقات' : '🖨️ Print All Cards'}
    </button>
  </div>
  
  <div class="cards-grid">
    ${cardSVGs.map((svg, index) => `
      <div class="card-wrapper" style="animation-delay: ${index * 0.05}s">
        ${svg}
      </div>
    `).join('')}
  </div>
</body>
</html>
  `.trim();
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
