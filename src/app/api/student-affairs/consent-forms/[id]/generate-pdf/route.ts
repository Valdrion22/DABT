/**
 * API Route: /api/student-affairs/consent-forms/[id]/generate-pdf
 * Purpose: Generate professional legal PDF with QR code for online form
 * Compliant with Omani and GCC Laws
 * 
 * متوافق مع القوانين العمانية والخليجية:
 * - قانون حماية البيانات الشخصية العماني (المرسوم السلطاني رقم 6/2022)
 * - قانون المعاملات الإلكترونية العماني (المرسوم السلطاني رقم 69/2008)
 * - قانون الطفل العماني (المرسوم السلطاني رقم 22/2014)
 */

import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import QRCode from 'qrcode';

export const dynamic = 'force-dynamic';

/**
 * POST - Generate PDF for consent form
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const params = await context.params;
  try {
    const supabase = await createClient();
    const { id } = await params;

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get consent form
    const { data: form, error: formError } = await supabase
      .from('consent_forms')
      .select('*')
      .eq('id', id)
      .single();

    if (formError || !form) {
      return NextResponse.json({ error: 'Form not found' }, { status: 404 });
    }

    // Get school details
    const { data: school } = await supabase
      .from('schools')
      .select('*')
      .eq('id', form.school_id)
      .single();

    // Generate QR code for online form
    const onlineFormUrl = `${process.env.NEXT_PUBLIC_APP_URL}/consent/submit/${id}`;
    const qrCodeDataUrl = await QRCode.toDataURL(onlineFormUrl, {
      width: 200,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    });

    // Generate HTML for PDF (UK legal document style)
    const htmlContent = generateLegalHTML(form, school, qrCodeDataUrl, onlineFormUrl);

    // Return HTML for client-side PDF generation or use a PDF service
    return NextResponse.json({
      html: htmlContent,
      qrCode: qrCodeDataUrl,
      onlineFormUrl,
    });
  } catch (error) {

    console.error('Error generating PDF:', error);
    return NextResponse.json({ error: 'Failed to generate PDF' }, { status: 500 });
  }
}

/**
 * Generate UK legal standard HTML for consent form
 */
function generateLegalHTML(
  form: any,
  school: any,
  qrCodeDataUrl: string,
  onlineFormUrl: string
): string {
  const currentDate = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Guardian Consent Form - ${form.form_version}</title>
  <style>
    @page {
      size: A4;
      margin: 2cm;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Times New Roman', Times, serif;
      font-size: 11pt;
      line-height: 1.6;
      color: #000;
      background: #fff;
    }
    
    .document {
      max-width: 210mm;
      margin: 0 auto;
      padding: 20mm;
      background: white;
    }
    
    .header {
      text-align: center;
      border-bottom: 3px double #000;
      padding-bottom: 15px;
      margin-bottom: 20px;
    }
    
    .header h1 {
      font-size: 18pt;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 5px;
      letter-spacing: 1px;
    }
    
    .header .subtitle {
      font-size: 12pt;
      font-style: italic;
      color: #333;
    }
    
    .header .school-name {
      font-size: 14pt;
      font-weight: bold;
      margin-top: 10px;
    }
    
    .reference {
      text-align: right;
      font-size: 10pt;
      margin-bottom: 20px;
      color: #666;
    }
    
    .section {
      margin-bottom: 20px;
    }
    
    .section-title {
      font-size: 13pt;
      font-weight: bold;
      text-transform: uppercase;
      border-bottom: 2px solid #000;
      padding-bottom: 5px;
      margin-bottom: 10px;
      letter-spacing: 0.5px;
    }
    
    .section-content {
      text-align: justify;
      margin-left: 10px;
    }
    
    .legal-list {
      margin-left: 30px;
      margin-top: 10px;
    }
    
    .legal-list li {
      margin-bottom: 8px;
    }
    
    .data-categories {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin: 10px 0;
    }
    
    .data-category {
      padding: 8px;
      border: 1px solid #ccc;
      background: #f9f9f9;
      font-size: 10pt;
    }
    
    .checkbox-group {
      margin: 15px 0;
      padding: 15px;
      border: 2px solid #000;
      background: #f5f5f5;
    }
    
    .checkbox-item {
      display: flex;
      align-items: flex-start;
      margin-bottom: 12px;
      padding: 8px;
      background: white;
      border: 1px solid #ddd;
    }
    
    .checkbox {
      width: 20px;
      height: 20px;
      border: 2px solid #000;
      margin-right: 15px;
      flex-shrink: 0;
      margin-top: 2px;
    }
    
    .checkbox-label {
      flex: 1;
      font-size: 10.5pt;
    }
    
    .signature-section {
      margin-top: 30px;
      padding: 20px;
      border: 2px solid #000;
    }
    
    .signature-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-top: 15px;
    }
    
    .signature-field {
      border-bottom: 2px solid #000;
      padding-bottom: 5px;
      margin-bottom: 5px;
      min-height: 50px;
    }
    
    .signature-label {
      font-size: 9pt;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .qr-section {
      margin-top: 30px;
      padding: 20px;
      border: 3px double #000;
      text-align: center;
      background: #f9f9f9;
    }
    
    .qr-section h3 {
      font-size: 12pt;
      margin-bottom: 10px;
      text-transform: uppercase;
    }
    
    .qr-code {
      margin: 15px auto;
      padding: 10px;
      background: white;
      border: 2px solid #000;
      display: inline-block;
    }
    
    .qr-code img {
      display: block;
      width: 150px;
      height: 150px;
    }
    
    .online-url {
      font-size: 9pt;
      word-break: break-all;
      margin-top: 10px;
      font-family: 'Courier New', monospace;
    }
    
    .footer {
      margin-top: 30px;
      padding-top: 15px;
      border-top: 2px solid #000;
      font-size: 9pt;
      text-align: center;
      color: #666;
    }
    
    .important-notice {
      margin: 20px 0;
      padding: 15px;
      border: 3px solid #000;
      background: #fffacd;
      font-weight: bold;
      text-align: center;
    }
    
    .legal-reference {
      font-size: 9pt;
      font-style: italic;
      color: #666;
      margin-top: 5px;
    }
    
    @media print {
      body {
        print-color-adjust: exact;
        -webkit-print-color-adjust: exact;
      }
      
      .document {
        margin: 0;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="document">
    <!-- Header -->
    <div class="header">
      <h1>Guardian Consent Form</h1>
      <div class="subtitle">Data Protection and Processing Agreement</div>
      <div class="school-name">${school?.name_en || 'School Name'}</div>
    </div>
    
    <!-- Reference -->
    <div class="reference">
      <strong>Form Reference:</strong> ${form.form_version}<br>
      <strong>Date Issued:</strong> ${currentDate}
    </div>
    
    <!-- Introduction -->
    <div class="section">
      <div class="section-title">1. Introduction</div>
      <div class="section-content">
        <p>This consent form is issued in accordance with data protection legislation, including the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. This document explains how ${school?.name_en || 'the school'} will process your child's personal data and seeks your consent where required by law.</p>
        <p class="legal-reference">Legal Basis: UK GDPR Article 6(1)(a) - Consent; Article 6(1)(f) - Legitimate Interests</p>
      </div>
    </div>
    
    <!-- Purpose -->
    <div class="section">
      <div class="section-title">2. Purpose of Data Processing</div>
      <div class="section-content">
        <p><strong>English:</strong> ${form.purpose_en}</p>
        <p><strong>Arabic:</strong> ${form.purpose_ar}</p>
      </div>
    </div>
    
    <!-- Data Categories -->
    <div class="section">
      <div class="section-title">3. Categories of Personal Data</div>
      <div class="section-content">
        <p>We will process the following categories of personal data:</p>
        <div class="data-categories">
          ${form.data_categories_en.map((cat: string) => `
            <div class="data-category">✓ ${cat}</div>
          `).join('')}
        </div>
      </div>
    </div>
    
    <!-- Retention Period -->
    <div class="section">
      <div class="section-title">4. Data Retention Period</div>
      <div class="section-content">
        <p><strong>English:</strong> ${form.retention_period_en}</p>
        <p><strong>Arabic:</strong> ${form.retention_period_ar}</p>
        <p class="legal-reference">In accordance with UK GDPR Article 5(1)(e) - Storage Limitation Principle</p>
      </div>
    </div>
    
    <!-- Guardian Rights -->
    <div class="section">
      <div class="section-title">5. Your Rights as a Guardian</div>
      <div class="section-content">
        <p>Under UK data protection law, you have the following rights:</p>
        <ul class="legal-list">
          <li><strong>Right of Access:</strong> Request copies of your child's personal data</li>
          <li><strong>Right to Rectification:</strong> Request correction of inaccurate data</li>
          <li><strong>Right to Erasure:</strong> Request deletion of data (subject to legal obligations)</li>
          <li><strong>Right to Restrict Processing:</strong> Request limitation of processing</li>
          <li><strong>Right to Data Portability:</strong> Receive data in a structured format</li>
          <li><strong>Right to Object:</strong> Object to processing based on legitimate interests</li>
          <li><strong>Right to Withdraw Consent:</strong> Withdraw consent at any time</li>
        </ul>
        <p class="legal-reference">UK GDPR Articles 15-22</p>
      </div>
    </div>
    
    <!-- Important Notice -->
    <div class="important-notice">
      ⚠️ IMPORTANT: Some data processing is necessary for student safety, attendance monitoring, and legal compliance. These activities are processed under "legitimate interests" and do not require consent but you have the right to object.
    </div>
    
    <!-- Consent Checkboxes -->
    <div class="section">
      <div class="section-title">6. Consent Declaration</div>
      <div class="checkbox-group">
        <p style="margin-bottom: 15px; font-weight: bold;">Please indicate your consent by marking the appropriate boxes:</p>
        
        <div class="checkbox-item">
          <div class="checkbox"></div>
          <div class="checkbox-label">
            <strong>General Data Processing:</strong> I consent to the processing of my child's personal data for educational purposes as described in this form.
          </div>
        </div>
        
        <div class="checkbox-item">
          <div class="checkbox"></div>
          <div class="checkbox-label">
            <strong>Photographs and Videos:</strong> I consent to my child being photographed or recorded for school activities, publications, and website use.
          </div>
        </div>
        
        <div class="checkbox-item">
          <div class="checkbox"></div>
          <div class="checkbox-label">
            <strong>Medical Information:</strong> I consent to the processing of my child's medical information for health and safety purposes.
          </div>
        </div>
        
        <div class="checkbox-item">
          <div class="checkbox"></div>
          <div class="checkbox-label">
            <strong>Third-Party Sharing:</strong> I consent to sharing necessary information with educational authorities and service providers (e.g., Ministry of Education, examination boards).
          </div>
        </div>
        
        <div class="checkbox-item">
          <div class="checkbox"></div>
          <div class="checkbox-label">
            <strong>Marketing Communications:</strong> I consent to receiving newsletters, event invitations, and promotional materials from the school.
          </div>
        </div>
      </div>
    </div>
    
    <!-- Data Controller Information -->
    <div class="section">
      <div class="section-title">7. Data Controller Information</div>
      <div class="section-content">
        <p><strong>Data Controller:</strong> ${form.data_controller_name_en}</p>
        <p><strong>Contact Email:</strong> ${form.data_controller_email}</p>
        <p><strong>Contact Phone:</strong> ${form.data_controller_phone}</p>
        <p style="margin-top: 10px;">For any questions about data protection or to exercise your rights, please contact the Data Controller using the details above.</p>
      </div>
    </div>
    
    <!-- Signature Section -->
    <div class="signature-section">
      <h3 style="margin-bottom: 15px; text-align: center;">GUARDIAN SIGNATURE</h3>
      
      <div class="signature-grid">
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Guardian Full Name (Print)</div>
        </div>
        
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Relationship to Student</div>
        </div>
        
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Guardian Signature</div>
        </div>
        
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Date</div>
        </div>
        
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Contact Phone Number</div>
        </div>
        
        <div>
          <div class="signature-field"></div>
          <div class="signature-label">Email Address (Optional)</div>
        </div>
      </div>
      
      <p style="margin-top: 15px; font-size: 9pt; text-align: center; font-style: italic;">
        By signing this form, I confirm that I have read, understood, and agree to the terms outlined above.
      </p>
    </div>
    
    <!-- QR Code Section -->
    <div class="qr-section">
      <h3>📱 Complete This Form Online</h3>
      <p>Scan the QR code below to fill out this form digitally:</p>
      <div class="qr-code">
        <img src="${qrCodeDataUrl}" alt="QR Code for Online Form" />
      </div>
      <div class="online-url">
        <strong>Or visit:</strong><br>
        ${onlineFormUrl}
      </div>
      <p style="margin-top: 10px; font-size: 9pt;">
        Online submission provides instant confirmation and secure digital storage.
      </p>
    </div>
    
    <!-- Footer -->
    <div class="footer">
      <p><strong>For Official Use Only</strong></p>
      <p>Received by: _________________ | Date: _________________ | Reference: _________________</p>
      <p style="margin-top: 10px;">
        This document is issued under the authority of ${school?.name_en || 'the school'}<br>
        In compliance with UK GDPR and Data Protection Act 2018
      </p>
    </div>
  </div>
</body>
</html>
  `;
}
