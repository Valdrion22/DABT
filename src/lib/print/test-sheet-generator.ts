/**
 * Test Sheet Generator for Print Calibration
 * Generates A4 test sheet with red marker for feed direction detection
 */

export type CardsPerPage = 6 | 8;

/**
 * Generate test sheet HTML with red marker at top
 * Used to determine printer feed direction (top_to_bottom vs bottom_to_top)
 */
export async function generateTestSheetHTML(
  cardsPerPage: CardsPerPage = 8,
  language: 'ar' | 'en' = 'ar'
): Promise<string> {
  const isRTL = language === 'ar';
  
  return `
<!DOCTYPE html>
<html dir="${isRTL ? 'rtl' : 'ltr'}" lang="${language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isRTL ? 'ورقة اختبار الطباعة' : 'Print Test Sheet'}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    @page {
      size: A4;
      margin: 0;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, 'Noto Sans Arabic', sans-serif;
      background: white;
      width: 210mm;
      height: 297mm;
      margin: 0;
      padding: 20mm;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      position: relative;
    }
    
    /* Red Marker at Top */
    .red-marker {
      width: 40mm;
      height: 40mm;
      background: #ef4444;
      border-radius: 50%;
      margin-top: 20mm;
      margin-bottom: 10mm;
      box-shadow: 0 4px 20px rgba(239, 68, 68, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    .marker-inner {
      width: 30mm;
      height: 30mm;
      background: #dc2626;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .marker-dot {
      width: 10mm;
      height: 10mm;
      background: white;
      border-radius: 50%;
      opacity: 0.4;
    }
    
    .marker-label {
      margin-top: 5mm;
      font-size: 14pt;
      font-weight: 700;
      color: #ef4444;
      letter-spacing: 2px;
      text-align: center;
    }
    
    /* Main Content */
    .test-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      max-width: 150mm;
    }
    
    .test-title {
      font-size: 32pt;
      font-weight: 900;
      color: #0f172a;
      margin-bottom: 10mm;
      letter-spacing: 1px;
    }
    
    .test-subtitle {
      font-size: 16pt;
      color: #64748b;
      margin-bottom: 15mm;
      line-height: 1.6;
    }
    
    .instructions {
      background: #f1f5f9;
      border: 2px solid #cbd5e1;
      border-radius: 8mm;
      padding: 10mm;
      margin-bottom: 10mm;
    }
    
    .instruction-item {
      font-size: 12pt;
      color: #334155;
      margin-bottom: 5mm;
      text-align: ${isRTL ? 'right' : 'left'};
      line-height: 1.5;
    }
    
    .instruction-item:last-child {
      margin-bottom: 0;
    }
    
    .instruction-number {
      display: inline-block;
      width: 8mm;
      height: 8mm;
      background: #3b82f6;
      color: white;
      border-radius: 50%;
      text-align: center;
      line-height: 8mm;
      font-weight: 700;
      margin-${isRTL ? 'left' : 'right'}: 3mm;
    }
    
    /* Grid Pattern (subtle) */
    .grid-pattern {
      position: absolute;
      inset: 20mm;
      pointer-events: none;
      opacity: 0.15;
      z-index: -1;
    }
    
    .grid-line-h {
      position: absolute;
      left: 0;
      right: 0;
      height: 1px;
      background: #cbd5e1;
    }
    
    .grid-line-v {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 1px;
      background: #cbd5e1;
    }
    
    /* Footer */
    .test-footer {
      margin-top: auto;
      padding-top: 10mm;
      border-top: 2px solid #e2e8f0;
      width: 100%;
      text-align: center;
    }
    
    .footer-text {
      font-size: 10pt;
      color: #94a3b8;
      font-weight: 600;
    }
    
    .cards-info {
      font-size: 9pt;
      color: #cbd5e1;
      margin-top: 2mm;
    }
    
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .red-marker,
      .marker-inner,
      .instructions,
      .instruction-number {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <!-- Grid Pattern -->
  <div class="grid-pattern">
    ${Array.from({ length: 8 }, (_, i) => `
      <div class="grid-line-h" style="top: ${i * 30}mm;"></div>
    `).join('')}
    ${Array.from({ length: 6 }, (_, i) => `
      <div class="grid-line-v" style="left: ${i * 30}mm;"></div>
    `).join('')}
  </div>
  
  <!-- Red Marker -->
  <div class="red-marker">
    <div class="marker-inner">
      <div class="marker-dot"></div>
    </div>
  </div>
  <div class="marker-label">
    ${isRTL ? 'علامة حمراء' : 'RED MARKER'}
  </div>
  
  <!-- Main Content -->
  <div class="test-content">
    <h1 class="test-title">
      ${isRTL ? 'ورقة اختبار' : 'TEST PRINT'}
    </h1>
    <p class="test-subtitle">
      ${isRTL 
        ? 'تحقق من اتجاه الطباعة' 
        : 'Check orientation'}
    </p>
    
    <div class="instructions">
      <div class="instruction-item">
        <span class="instruction-number">1</span>
        ${isRTL 
          ? 'اطبع هذه الورقة' 
          : 'Print this sheet'}
      </div>
      <div class="instruction-item">
        <span class="instruction-number">2</span>
        ${isRTL 
          ? 'تحقق من موقع العلامة الحمراء' 
          : 'Check where the red marker appears'}
      </div>
      <div class="instruction-item">
        <span class="instruction-number">3</span>
        ${isRTL 
          ? 'حدد الموقع في الخطوة التالية' 
          : 'Select the position in the next step'}
      </div>
    </div>
  </div>
  
  <!-- Footer -->
  <div class="test-footer">
    <div class="footer-text">
      ${isRTL ? 'نظام طباعة بطاقات CR100' : 'CR100 Card Print System'}
    </div>
    <div class="cards-info">
      ${cardsPerPage} ${isRTL ? 'بطاقات لكل صفحة' : 'cards per page'} | A4 | 300 DPI
    </div>
  </div>
</body>
</html>
  `.trim();
}
