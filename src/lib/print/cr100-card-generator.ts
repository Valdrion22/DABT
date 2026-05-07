/**
 * CR100 Premium Student Card Generator - MODERN REDESIGN
 * Production-grade institutional ID card system
 * 
 * Standard: CR100 (85.6mm × 54mm)
 * DPI: 300 (print-ready)
 * Design: Modern minimalist (Duolingo/Samsung/Apple ID inspired)
 * Features: Grayscale-optimized, mathematical spacing, professional hierarchy
 */

import QRCode from 'qrcode';

export interface CR100CardData {
  id: number;
  full_name_ar: string;
  full_name_en: string;
  grade: string;
  section: string;
  student_id_number?: string;
  card_token: string;
  school_name_ar: string;
  school_name_en: string;
  school_logo_url?: string;
  academic_year?: string;
}

export interface CR100Layout {
  // CR100 standard dimensions in mm
  widthMM: number;
  heightMM: number;
  // Convert to pixels at 300 DPI (11.811 px/mm)
  widthPX: number;
  heightPX: number;
  // Aspect ratio
  aspectRatio: number;
}

export type CardsPerPage = 6 | 8;
export type FeedDirection = 'top_to_bottom' | 'bottom_to_top';
export type FaceOrientation = 'face_up' | 'face_down';
export type RotationDegrees = 0 | 180;

export interface PrintSettings {
  cardsPerPage: CardsPerPage;
  selectedSlots: number[];
  feedDirection?: FeedDirection;
  faceOrientation?: FaceOrientation;
  rotationDegrees?: RotationDegrees;
}

// CR100 Standard: 85.6mm × 54mm
export const CR100_LAYOUT: CR100Layout = {
  widthMM: 85.6,
  heightMM: 54,
  widthPX: Math.round(85.6 * 11.811), // 1011px at 300 DPI
  heightPX: Math.round(54 * 11.811),   // 638px at 300 DPI
  aspectRatio: 85.6 / 54, // ~1.586
};

/**
 * Generate QR code as data URL (high quality for print)
 */
async function generateQRDataURL(data: string, sizePX: number): Promise<string> {
  try {
    return await QRCode.toDataURL(data, {
      width: sizePX,
      margin: 0,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H', // Highest error correction for print
    });
  } catch (error) {

    console.error('QR generation error:', error);
    return '';
  }
}

export async function generateCR100Card(
  student: any,
  language: 'ar' | 'en' = 'ar'
): Promise<string> {
  const isRTL = language === 'ar';
  
  // Use card_token directly (it's already in DABT:CARD:{uuid} format)
  const qrData = student.card_token;
  
  // QR size: 140px (larger, no label needed)
  const qrSizePX = 140;
  const qrDataURL = await generateQRDataURL(qrData, qrSizePX);
  
  const studentName = isRTL ? student.full_name_ar : student.full_name_en;
  const schoolName = isRTL ? student.school_name_ar : student.school_name_en;
  const className = `${student.section} - ${student.grade}`;
  const cardTypeLabel = isRTL ? 'بطاقة طالب' : 'Student Card';
  const poweredByLabel = isRTL ? 'مدعوم من DABT' : 'Powered by DABT';
  const idLabel = isRTL ? 'الرقم' : 'ID';
  
  return `
<div class="cr100-card" dir="${isRTL ? 'rtl' : 'ltr'}" data-student-id="${student.id}">
  <!-- Cutting Guides (Corner Marks) -->
  <div class="cut-guides">
    <div class="cut-mark cut-tl"></div>
    <div class="cut-mark cut-tr"></div>
    <div class="cut-mark cut-bl"></div>
    <div class="cut-mark cut-br"></div>
  </div>
  
  <div class="card-inner">
    
    <!-- Content Layer -->
    <div class="card-content ${isRTL ? 'rtl-layout' : 'ltr-layout'}">
      
      <!-- QR Block (RIGHT for Arabic, LEFT for English) -->
      <div class="qr-block">
        <div class="qr-container">
          ${qrDataURL ? `<img src="${qrDataURL}" alt="QR Code" class="qr-image" />` : ''}
        </div>
      </div>
      
      <!-- Info Block (LEFT for Arabic, RIGHT for English) -->
      <div class="info-block">
        
        <!-- Top: School + Card Type -->
        <div class="card-top">
          ${student.school_logo_url ? `
            <img src="${student.school_logo_url}" alt="Logo" class="school-logo" />
          ` : ''}
          <div class="school-info">
            <div class="school-name">${escapeHTML(schoolName)}</div>
            <div class="card-type">${cardTypeLabel}</div>
          </div>
        </div>
        
        <!-- Middle: Student Info (Largest) -->
        <div class="card-middle">
          <div class="student-name">${escapeHTML(studentName)}</div>
          <div class="class-badge">
            <span class="badge-text">${escapeHTML(className)}</span>
          </div>
          ${student.student_id_number ? `
            <div class="student-id">
              <span class="id-label">${idLabel}</span>
              <span class="id-value">${escapeHTML(student.student_id_number)}</span>
            </div>
          ` : ''}
        </div>
        
        <!-- Bottom: Branding + Year -->
        <div class="card-bottom">
          <div class="branding">${poweredByLabel}</div>
          ${student.academic_year ? `
            <div class="academic-year">${escapeHTML(student.academic_year)}</div>
          ` : ''}
        </div>
        
      </div>
      
    </div>
    
  </div>
</div>
  `.trim();
}

/**
 * Generate print-ready HTML page with multiple CR100 cards
 * Supports manual slot selection for partially used A4 sheets
 * MODERN REDESIGN: Grayscale-optimized, professional spacing
 */
export async function generateCR100PrintHTML(
  students: CR100CardData[],
  language: 'ar' | 'en' = 'ar',
  settings?: PrintSettings
): Promise<string> {
  const cardsPerPage = settings?.cardsPerPage || 8;
  const selectedSlots = settings?.selectedSlots || [];
  const useSlotSelection = selectedSlots.length > 0;
  
  // Helper function to generate card HTML
  function generateCR100CardHTML(student: any, language: string): string {
    // TODO: Implement CR100 card HTML generation
    return `<div>Card for ${student.name}</div>`;
  }
  
  // Generate all cards in parallel
  const cardHTMLs = await Promise.all(
    students.map(student => generateCR100CardHTML(student, language))
  );
  
  const isRTL = language === 'ar';
  
  // Calculate grid layout based on cards per page
  const gridCols = 2;
  const cardGap = cardsPerPage === 8 ? '8mm' : '12mm';
  const totalSlots = cardsPerPage;
  
  // Create slot-to-card mapping
  const slotCardMap: Record<number, string> = {};
  if (useSlotSelection) {
    selectedSlots.forEach((slotNumber, index) => {
      if (index < cardHTMLs.length) {
        slotCardMap[slotNumber] = cardHTMLs[index];
      }
    });
  }
  
  return `
<!DOCTYPE html>
<html dir="${isRTL ? 'rtl' : 'ltr'}" lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Student ID Cards - CR100 Premium</title>
  <style>
    /* ============================================
       CR100 MODERN CARD SYSTEM
       Design: Minimalist, Grayscale-Optimized
       Inspired by: Duolingo, Samsung, Apple ID
       ============================================ */
    
    /* Reset & Base */
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    :root {
      /* CR100 exact dimensions (85.6mm × 54mm) */
      --card-width: 85.6mm;
      --card-height: 54mm;
      
      /* Container includes cutting guides */
      --container-width: calc(85.6mm + 6mm);  /* Card + 3mm padding each side */
      --container-height: calc(54mm + 6mm);   /* Card + 3mm padding top/bottom */
      
      /* Modern Grayscale Palette (print-safe) */
      --black: #000000;
      --gray-900: #0f172a;
      --gray-800: #1e293b;
      --gray-700: #334155;
      --gray-600: #475569;
      --gray-500: #64748b;
      --gray-400: #94a3b8;
      --gray-300: #cbd5e1;
      --gray-200: #e2e8f0;
      --gray-100: #f1f5f9;
      --white: #ffffff;
      
      /* Typography - System fonts for clarity */
      --font-primary: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, 'Noto Sans Arabic', sans-serif;
      
      /* Mathematical Spacing (8pt grid system) */
      --space-1: 2mm;   /* 8pt */
      --space-2: 4mm;   /* 16pt */
      --space-3: 6mm;   /* 24pt */
      --space-4: 8mm;   /* 32pt */
      --space-5: 10mm;  /* 40pt */
      
      /* Border Radius (subtle, modern) */
      --radius-sm: 2mm;
      --radius-md: 3mm;
      --radius-lg: 4mm;
    }
    
    body {
      font-family: var(--font-primary);
      background: var(--gray-100);
      padding: 20mm;
      min-height: 100vh;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    
    /* ============================================
       PRINT CONTROLS (Screen Only)
       ============================================ */
    .print-controls {
      max-width: 210mm;
      margin: 0 auto 20mm;
      padding: var(--space-3);
      background: white;
      border-radius: var(--radius-md);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      text-align: center;
    }
    
    .print-controls h1 {
      font-size: 24px;
      font-weight: 700;
      color: var(--gray-900);
      margin-bottom: var(--space-1);
    }
    
    .print-controls p {
      color: var(--gray-600);
      font-size: 14px;
      margin-bottom: var(--space-2);
    }
    
    .print-button {
      display: inline-flex;
      align-items: center;
      gap: var(--space-1);
      padding: 12px 28px;
      background: var(--gray-900);
      color: white;
      border: none;
      border-radius: var(--radius-sm);
      font-size: 16px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .print-button:hover {
      background: var(--gray-800);
      transform: translateY(-1px);
    }
    
    /* ============================================
       CARDS GRID LAYOUT
       ============================================ */
    .cards-grid {
      max-width: 210mm;
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(${gridCols}, 1fr);
      gap: ${cardGap};
      padding: 0;
    }
    
    /* ============================================
       SLOT CONTAINER (for manual slot selection)
       ============================================ */
    .slot-container {
      width: var(--container-width);
      height: var(--container-height);
      position: relative;
      page-break-inside: avoid;
      break-inside: avoid;
      margin: 0 auto;
      padding: 3mm;
    }
    
    .slot-container.empty {
      /* Empty slot - no card */
      background: transparent;
    }
    
    .slot-container.empty .slot-placeholder {
      width: var(--card-width);
      height: var(--card-height);
      border: 2px dashed var(--gray-300);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-center;
      color: var(--gray-400);
      font-size: 14px;
      font-weight: 600;
    }
    
    /* ============================================
       CR100 CARD CONTAINER
       ============================================ */
    .cr100-card {
      width: var(--container-width);
      height: var(--container-height);
      position: relative;
      page-break-inside: avoid;
      break-inside: avoid;
      margin: 0 auto;
      /* Padding creates space for cutting guides */
      padding: 3mm;
    }
    
    /* ============================================
       CUTTING GUIDES (Corner Marks)
       ============================================ */
    .cut-guides {
      position: absolute;
      inset: 0;
      pointer-events: none;
      z-index: 10;
    }
    
    .cut-mark {
      position: absolute;
      width: 5mm;
      height: 5mm;
    }
    
    /* Top-Left Corner */
    .cut-tl {
      top: 0;
      left: 0;
      border-top: 1px solid var(--gray-400);
      border-left: 1px solid var(--gray-400);
    }
    
    /* Top-Right Corner */
    .cut-tr {
      top: 0;
      right: 0;
      border-top: 1px solid var(--gray-400);
      border-right: 1px solid var(--gray-400);
    }
    
    /* Bottom-Left Corner */
    .cut-bl {
      bottom: 0;
      left: 0;
      border-bottom: 1px solid var(--gray-400);
      border-left: 1px solid var(--gray-400);
    }
    
    /* Bottom-Right Corner */
    .cut-br {
      bottom: 0;
      right: 0;
      border-bottom: 1px solid var(--gray-400);
      border-right: 1px solid var(--gray-400);
    }
    
    .card-inner {
      width: var(--card-width);
      height: var(--card-height);
      position: relative;
      border-radius: var(--radius-md);
      overflow: hidden;
      background: white;
      border: 2px solid var(--gray-900);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    }
    
    /* ============================================
       CONTENT LAYER
       ============================================ */
    .card-content {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      padding: var(--space-2);
      gap: var(--space-2);
    }
    
    /* RTL: QR on RIGHT, Info on LEFT */
    .card-content.rtl-layout {
      flex-direction: row-reverse;
    }
    
    /* LTR: QR on LEFT, Info on RIGHT */
    .card-content.ltr-layout {
      flex-direction: row;
    }
    
    /* ============================================
       QR BLOCK (Larger, No Label)
       ============================================ */
    .qr-block {
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .qr-container {
      width: 34mm;
      height: 34mm;
      padding: var(--space-1);
      background: white;
      border: 2px solid var(--black);
      border-radius: var(--radius-sm);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .qr-image {
      width: 100%;
      height: 100%;
      display: block;
    }
    
    /* ============================================
       INFO BLOCK (Main Content)
       ============================================ */
    .info-block {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-width: 0;
    }
    
    /* Top Section: School + Card Type */
    .card-top {
      display: flex;
      align-items: flex-start;
      gap: var(--space-1);
      padding-bottom: var(--space-1);
      border-bottom: 1px solid var(--gray-200);
    }
    
    .school-logo {
      width: 10mm;
      height: 10mm;
      object-fit: contain;
      flex-shrink: 0;
    }
    
    .school-info {
      flex: 1;
      min-width: 0;
    }
    
    .school-name {
      font-size: 11px;
      font-weight: 700;
      color: var(--gray-900);
      line-height: 1.2;
      margin-bottom: 1mm;
    }
    
    .card-type {
      font-size: 8px;
      font-weight: 600;
      color: var(--gray-500);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    /* Middle Section: Student Info (Largest) */
    .card-middle {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: var(--space-1);
    }
    
    .student-name {
      font-size: 18px;
      font-weight: 700;
      color: var(--black);
      line-height: 1.2;
      word-wrap: break-word;
      overflow-wrap: break-word;
    }
    
    .class-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 2mm 4mm;
      background: var(--black);
      border-radius: var(--radius-sm);
      align-self: flex-start;
    }
    
    .badge-text {
      font-size: 14px;
      font-weight: 700;
      color: white;
      letter-spacing: 1px;
    }
    
    .student-id {
      font-size: 10px;
      color: var(--gray-700);
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 1mm;
    }
    
    .id-label {
      color: var(--gray-500);
      font-weight: 600;
    }
    
    .id-value {
      font-weight: 700;
      color: var(--gray-900);
      font-family: 'Courier New', monospace;
    }
    
    /* Bottom Section: Branding + Year */
    .card-bottom {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: var(--space-1);
      border-top: 1px solid var(--gray-200);
    }
    
    .branding {
      font-size: 8px;
      font-weight: 700;
      color: var(--gray-500);
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .academic-year {
      font-size: 8px;
      font-weight: 700;
      color: var(--gray-700);
    }
    
    /* ============================================
       PRINT STYLES
       ============================================ */
    @media print {
      @page {
        size: A4;
        margin: 10mm;
      }
      
      body {
        background: white;
        padding: 0;
      }
      
      .print-controls {
        display: none !important;
      }
      
      .cards-grid {
        padding: 0;
      }
      
      .card-inner {
        box-shadow: none;
      }
      
      .cr100-card, .slot-container {
        page-break-inside: avoid;
        break-inside: avoid;
      }
      
      /* Show cutting guides in print */
      .cut-guides {
        display: block;
      }
      
      .cut-mark {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      /* Hide empty slot placeholders in print */
      .slot-placeholder {
        display: none;
      }
      
      /* Ensure borders and text print in grayscale */
      .card-inner,
      .qr-container,
      .class-badge {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
    
    /* ============================================
       RESPONSIVE (Screen Preview)
       ============================================ */
    @media screen and (max-width: 768px) {
      body {
        padding: 10mm;
      }
      
      .cards-grid {
        grid-template-columns: 1fr;
        gap: 15mm;
      }
      
      /* Hide cutting guides on screen */
      .cut-guides {
        display: none;
      }
    }
  </style>
</head>
<body>
  <!-- Print Controls (hidden in print) -->
  <div class="print-controls">
    <h1>${isRTL ? 'بطاقات الطلاب' : 'Student ID Cards'}</h1>
    <p>
      ${isRTL ? `إجمالي ${students.length} بطاقة` : `Total ${students.length} cards`} | 
      ${cardsPerPage} ${isRTL ? 'بطاقات لكل صفحة' : 'cards per page'} | 
      85.6mm × 54mm | 300 DPI
      ${useSlotSelection ? ` | ${isRTL ? `الأماكن: ${selectedSlots.join(', ')}` : `Slots: ${selectedSlots.join(', ')}`}` : ''}
    </p>
    <button onclick="window.print()" class="print-button">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/>
        <path d="M6 14h12v8H6z"/>
      </svg>
      ${isRTL ? 'طباعة جميع البطاقات' : 'Print All Cards'}
    </button>
  </div>
  
  <!-- Cards Grid -->
  <div class="cards-grid">
    ${
      useSlotSelection
        ? // Manual slot selection mode
          Array.from({ length: totalSlots }, (_, i) => {
            const slotNumber = i + 1;
            const cardHTML = slotCardMap[slotNumber];
            
            if (cardHTML) {
              return cardHTML;
            } else {
              // Empty slot
              return `
                <div class="slot-container empty">
                  <div class="slot-placeholder">
                    ${isRTL ? `مكان ${slotNumber} فارغ` : `Slot ${slotNumber} Empty`}
                  </div>
                </div>
              `;
            }
          }).join('\n')
        : // Normal mode - all cards
          cardHTMLs.join('\n')
    }
  </div>
</body>
</html>
  `.trim();
}

function escapeHTML(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
