# Guardian Consent System - Complete Documentation

## 🎯 Overview

The Guardian Consent System is a comprehensive, UK GDPR-compliant solution for collecting and managing guardian consent for student data processing in DABT v2. The system provides both **online digital forms** and **professional printable legal documents** with QR codes.

## ✨ Key Features

### 1. **Professional Legal Documents**
- ✅ UK GDPR and Data Protection Act 2018 compliant
- ✅ Professional legal document formatting
- ✅ Bilingual support (English & Arabic)
- ✅ Clear explanation of data processing purposes
- ✅ Comprehensive guardian rights information
- ✅ Granular consent options

### 2. **Online & Offline Submission**
- ✅ Online form with digital signature
- ✅ Printable PDF with QR code linking to online form
- ✅ Paper form submission tracking
- ✅ Instant confirmation with unique reference number

### 3. **Student Affairs Management**
- ✅ Create and manage consent forms
- ✅ Generate professional PDFs
- ✅ Track consent compliance
- ✅ View submission statistics
- ✅ Audit trail of all changes

### 4. **Security & Compliance**
- ✅ Row-Level Security (RLS) policies
- ✅ Complete audit logging
- ✅ IP address and user agent tracking for online submissions
- ✅ Digital signature capture
- ✅ Consent withdrawal mechanism

## 📋 Database Schema

### Tables Created

1. **`consent_forms`** - Form templates created by Student Affairs
2. **`guardian_consents`** - Individual consent submissions
3. **`consent_audit_log`** - Complete audit trail
4. **`student_consent_status`** (View) - Current consent status per student
5. **`consent_compliance_report`** (View) - School-wide compliance metrics

### Key Fields

#### Consent Forms
- Form version tracking
- Bilingual content (English/Arabic)
- Data categories and retention periods
- Guardian rights information
- Data controller contact details
- Active/current status flags

#### Guardian Consents
- Guardian information (name, relationship, contact)
- Granular consent checkboxes:
  - General data processing
  - Photo/video usage
  - Medical information
  - Third-party sharing
  - Marketing communications
- Digital signature capture
- Unique submission reference (format: `DABT-YYYY-XXXXXX`)
- Withdrawal tracking

## 🚀 Getting Started

### Step 1: Run Database Migration

```bash
# Connect to your Supabase project
psql -h your-project.supabase.co -U postgres -d postgres

# Run the migration
\i migrations/guardian_consent_system.sql
```

Or use Supabase Dashboard:
1. Go to SQL Editor
2. Copy contents of `migrations/guardian_consent_system.sql`
3. Execute the SQL

### Step 2: Verify Installation

Check that tables were created:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%consent%';
```

You should see:
- `consent_forms`
- `guardian_consents`
- `consent_audit_log`

### Step 3: Access Student Affairs Dashboard

Navigate to:
```
https://your-domain.com/dashboard/student-affairs/consent-forms
```

## 📝 How to Use

### For Student Affairs Officers

#### Creating a Consent Form

1. **Navigate to Consent Forms**
   - Go to Dashboard → Student Affairs → Consent Forms

2. **Click "Create New Form"**
   - Fill in bilingual content (English & Arabic)
   - Specify data categories
   - Define retention periods
   - Add guardian rights information
   - Enter data controller contact details

3. **Set as Current**
   - Mark the form as "current" to make it the active form
   - Only one form can be current at a time

4. **Generate PDF**
   - Click "Generate PDF" button
   - Professional legal document opens in new window
   - Includes QR code linking to online form
   - Ready to print on standard A4 paper

#### Distributing Forms

**Option 1: Print & Distribute**
```
1. Generate PDF
2. Print on A4 paper
3. Distribute to guardians
4. Guardians can:
   - Fill paper form and return
   - Scan QR code to submit online
```

**Option 2: Share Online Link**
```
1. Click "Copy Online Link"
2. Share via:
   - Email
   - SMS
   - School website
   - Parent portal
```

### For Guardians

#### Online Submission

1. **Access Form**
   - Scan QR code from printed form
   - Or visit link provided by school

2. **Fill Information**
   - Enter student ID
   - Provide guardian details
   - Select consent options

3. **Sign Digitally**
   - Draw signature using mouse/touchscreen
   - Clear and redraw if needed

4. **Submit**
   - Click "Submit Consent"
   - Receive instant confirmation
   - Save reference number: `DABT-2026-XXXXXX`

#### Paper Submission

1. **Print Form**
   - Receive printed form from school

2. **Complete Form**
   - Fill all required fields
   - Check consent boxes
   - Sign and date

3. **Return to School**
   - Submit to Student Affairs office
   - Staff will record in system

## 🔒 Legal Compliance

### UK GDPR Compliance

The system implements:

1. **Article 6(1)(a) - Consent**
   - Clear, specific consent requests
   - Freely given and informed
   - Easy to withdraw

2. **Article 6(1)(f) - Legitimate Interests**
   - Attendance tracking (student safety)
   - Emergency contact information
   - Legal compliance requirements

3. **Article 5 - Data Protection Principles**
   - Lawfulness, fairness, transparency
   - Purpose limitation
   - Data minimization
   - Storage limitation

4. **Articles 15-22 - Data Subject Rights**
   - Right of access
   - Right to rectification
   - Right to erasure
   - Right to restrict processing
   - Right to data portability
   - Right to object
   - Right to withdraw consent

### Document Features

✅ **Professional Legal Format**
- Formal document structure
- Clear section headings
- Legal references (UK GDPR articles)
- Professional typography

✅ **Comprehensive Information**
- Purpose of processing
- Data categories
- Retention periods
- Guardian rights
- Data controller contact

✅ **Granular Consent**
- Separate checkboxes for different processing types
- Clear explanation of each consent type
- Optional vs. required processing

✅ **Audit Trail**
- Every submission logged
- IP address tracking (online)
- Signature capture
- Unique reference numbers

## 📊 Reporting & Compliance

### Consent Status Dashboard

View real-time compliance metrics:

```sql
-- School-wide compliance
SELECT * FROM consent_compliance_report 
WHERE school_id = 'your-school-id';

-- Individual student status
SELECT * FROM student_consent_status 
WHERE school_id = 'your-school-id'
ORDER BY student_name;
```

### Compliance Metrics

- **Total Students**: All students in school
- **Active Consents**: Valid, current consents
- **Missing Consents**: Students without consent
- **Outdated Consents**: Using old form versions
- **Withdrawn Consents**: Guardians who withdrew
- **Compliance Percentage**: % with active consent

### Audit Reports

```sql
-- View all consent changes
SELECT 
  gc.submission_reference,
  s.full_name_en AS student_name,
  cal.action,
  cal.performed_at,
  cal.reason
FROM consent_audit_log cal
JOIN guardian_consents gc ON cal.consent_id = gc.id
JOIN students s ON gc.student_id = s.id
WHERE gc.school_id = 'your-school-id'
ORDER BY cal.performed_at DESC;
```

## 🔐 Security Features

### Row-Level Security (RLS)

All tables have RLS policies ensuring:
- Users only see data for their school
- Student Affairs can manage forms
- Principals have full access
- Complete data isolation between schools

### Audit Logging

Every action is logged:
- Form creation/updates
- Consent submissions
- Consent withdrawals
- Who performed the action
- When it was performed
- IP address (for online submissions)

### Data Protection

- Encrypted at rest (Supabase)
- Encrypted in transit (HTTPS)
- Secure signature storage (Base64)
- IP address tracking for verification
- User agent logging for security

## 🎨 Customization

### Styling the PDF

Edit the HTML template in:
```
src/app/api/student-affairs/consent-forms/[id]/generate-pdf/route.ts
```

Modify the `<style>` section to customize:
- Colors and branding
- Fonts and typography
- Layout and spacing
- Logo placement

### Adding Custom Fields

1. **Update Database Schema**
```sql
ALTER TABLE guardian_consents 
ADD COLUMN custom_field TEXT;
```

2. **Update API Route**
```typescript
// src/app/api/consent/submit/route.ts
custom_field: body.custom_field || null,
```

3. **Update Form UI**
```typescript
// src/app/consent/submit/[id]/consent-submission-client.tsx
<Input
  id="custom_field"
  value={formData.custom_field}
  onChange={(e) => setFormData({ ...formData, custom_field: e.target.value })}
/>
```

## 📱 QR Code Integration

### How It Works

1. **PDF Generation**
   - QR code generated using `qrcode` library
   - Encodes URL: `/consent/submit/{form-id}`
   - Embedded in PDF as image

2. **Guardian Scans**
   - Opens camera app
   - Scans QR code
   - Redirects to online form

3. **Online Submission**
   - Pre-filled form ID
   - Guardian completes details
   - Digital signature
   - Instant confirmation

### QR Code Customization

```typescript
// Modify QR code appearance
const qrCodeDataUrl = await QRCode.toDataURL(onlineFormUrl, {
  width: 200,           // Size in pixels
  margin: 2,            // White border
  color: {
    dark: '#000000',    // QR code color
    light: '#FFFFFF',   // Background color
  },
  errorCorrectionLevel: 'H', // High error correction
});
```

## 🧪 Testing

### Test Online Submission

1. Create a test consent form
2. Generate PDF
3. Copy online form URL
4. Open in incognito window
5. Fill form with test data
6. Submit and verify confirmation

### Test Paper Submission

1. Generate PDF
2. Print document
3. Fill manually
4. Use Student Affairs interface to record submission
5. Verify in database

### Test Compliance Reports

```sql
-- Check consent status
SELECT * FROM student_consent_status 
WHERE school_id = 'test-school';

-- Check compliance percentage
SELECT * FROM consent_compliance_report 
WHERE school_id = 'test-school';
```

## 🐛 Troubleshooting

### Issue: PDF Not Generating

**Solution:**
- Check browser console for errors
- Verify form exists and is active
- Ensure QR code library is installed: `npm install qrcode`

### Issue: Online Form Not Loading

**Solution:**
- Verify form ID in URL is correct
- Check form is active in database
- Review browser console for API errors

### Issue: Signature Not Saving

**Solution:**
- Ensure signature canvas is not empty
- Check signature data is being captured
- Verify Base64 encoding is working

### Issue: RLS Policy Blocking Access

**Solution:**
```sql
-- Check user profile
SELECT * FROM user_profiles WHERE user_id = auth.uid();

-- Verify school_id matches
SELECT school_id FROM consent_forms WHERE id = 'form-id';
```

## 📞 Support

### For Technical Issues

Contact your system administrator or:
- Email: support@dabt.om
- Documentation: `/docs/GUARDIAN_CONSENT_SYSTEM.md`

### For Legal Questions

Consult with your school's:
- Data Protection Officer (DPO)
- Legal counsel
- Ministry of Education compliance team

## 🔄 Future Enhancements

Planned features:
- [ ] Email notifications to guardians
- [ ] SMS reminders for missing consents
- [ ] Bulk import from CSV
- [ ] Multi-language support (beyond English/Arabic)
- [ ] Mobile app integration
- [ ] Automated consent renewal reminders
- [ ] Integration with student registration system

## 📄 License

This system is part of DABT v2 and follows the same license terms.

---

**Last Updated:** 2026-05-05  
**Version:** 1.0.0  
**Compliance:** UK GDPR & Data Protection Act 2018
