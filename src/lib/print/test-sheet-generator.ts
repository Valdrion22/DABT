/**
 * Test Sheet Generator for Print Calibration
 * Generates blank A4 sheet with red square marker only
 */

export type CardsPerPage = 6 | 8;

/**
 * Generate test sheet HTML with red square marker at top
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
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    /* Red Square Marker */
    .red-marker {
      width: 50mm;
      height: 50mm;
      background: #ef4444;
      box-shadow: 0 4px 20px rgba(239, 68, 68, 0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
    }
    
    .marker-inner {
      width: 40mm;
      height: 40mm;
      background: #dc2626;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .marker-dot {
      width: 15mm;
      height: 15mm;
      background: white;
      opacity: 0.3;
    }
    
    @media print {
      body {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      
      .red-marker,
      .marker-inner {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
    }
  </style>
</head>
<body>
  <!-- Red Square Marker (centered) -->
  <div class="red-marker">
    <div class="marker-inner">
      <div class="marker-dot"></div>
    </div>
  </div>
</body>
</html>
  `.trim();
}
