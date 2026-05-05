/**
 * المحتوى القانوني العماني لنماذج الموافقة
 * Omani Legal Content for Consent Forms
 * 
 * متوافق مع / Compliant with:
 * - قانون حماية البيانات الشخصية العماني (المرسوم السلطاني رقم 6/2022)
 * - قانون المعاملات الإلكترونية العماني (المرسوم السلطاني رقم 69/2008)
 * - قانون الطفل العماني (المرسوم السلطاني رقم 22/2014)
 */

export const OMAN_LEGAL_CONTENT = {
  // المقدمة / Introduction
  introduction: {
    ar: `هذا النموذج صادر وفقاً لتشريعات حماية البيانات في سلطنة عمان، بما في ذلك قانون حماية البيانات الشخصية (المرسوم السلطاني رقم 6/2022) وقانون المعاملات الإلكترونية (المرسوم السلطاني رقم 69/2008). يوضح هذا المستند كيفية معالجة المدرسة للبيانات الشخصية لطفلكم ويطلب موافقتكم حيثما يقتضي القانون ذلك.`,
    en: `This form is issued in accordance with data protection legislation in the Sultanate of Oman, including the Personal Data Protection Law (Royal Decree No. 6/2022) and the Electronic Transactions Law (Royal Decree No. 69/2008). This document explains how the school will process your child's personal data and seeks your consent where required by law.`
  },

  // الأساس القانوني / Legal Basis
  legalBasis: {
    ar: `الأساس القانوني: قانون حماية البيانات الشخصية العماني المادة 5 (الموافقة)؛ المادة 6 (المصالح المشروعة)`,
    en: `Legal Basis: Oman Personal Data Protection Law Article 5 (Consent); Article 6 (Legitimate Interests)`
  },

  // حقوق ولي الأمر / Guardian Rights
  guardianRights: {
    ar: [
      {
        title: 'الحق في الوصول',
        description: 'طلب نسخ من البيانات الشخصية لطفلكم'
      },
      {
        title: 'الحق في التصحيح',
        description: 'طلب تصحيح البيانات غير الدقيقة'
      },
      {
        title: 'الحق في المحو',
        description: 'طلب حذف البيانات (مع مراعاة الالتزامات القانونية)'
      },
      {
        title: 'الحق في تقييد المعالجة',
        description: 'طلب الحد من معالجة البيانات'
      },
      {
        title: 'الحق في نقل البيانات',
        description: 'الحصول على البيانات بتنسيق منظم'
      },
      {
        title: 'الحق في الاعتراض',
        description: 'الاعتراض على المعالجة بناءً على المصالح المشروعة'
      },
      {
        title: 'الحق في سحب الموافقة',
        description: 'سحب الموافقة في أي وقت'
      }
    ],
    en: [
      {
        title: 'Right of Access',
        description: 'Request copies of your child\'s personal data'
      },
      {
        title: 'Right to Rectification',
        description: 'Request correction of inaccurate data'
      },
      {
        title: 'Right to Erasure',
        description: 'Request deletion of data (subject to legal obligations)'
      },
      {
        title: 'Right to Restrict Processing',
        description: 'Request limitation of processing'
      },
      {
        title: 'Right to Data Portability',
        description: 'Receive data in a structured format'
      },
      {
        title: 'Right to Object',
        description: 'Object to processing based on legitimate interests'
      },
      {
        title: 'Right to Withdraw Consent',
        description: 'Withdraw consent at any time'
      }
    ]
  },

  // فئات البيانات / Data Categories
  dataCategories: {
    ar: [
      'المعلومات الشخصية الأساسية',
      'السجلات الأكاديمية',
      'بيانات الحضور والسلوك',
      'المعلومات الصحية (إذا لزم الأمر)',
      'معلومات الاتصال بولي الأمر',
      'الصور والفيديوهات (بموافقة منفصلة)'
    ],
    en: [
      'Basic Personal Information',
      'Academic Records',
      'Attendance and Behavior Data',
      'Health Information (if necessary)',
      'Guardian Contact Information',
      'Photos and Videos (with separate consent)'
    ]
  },

  // الجهات المشاركة / Sharing Entities
  sharingEntities: {
    ar: [
      'وزارة التربية والتعليم - سلطنة عمان',
      'وزارة الصحة (للحالات الطبية الطارئة)',
      'شرطة عمان السلطانية (للطوارئ فقط)',
      'مقدمو الخدمات التعليمية المعتمدون'
    ],
    en: [
      'Ministry of Education - Sultanate of Oman',
      'Ministry of Health (for medical emergencies)',
      'Royal Oman Police (emergencies only)',
      'Approved Educational Service Providers'
    ]
  },

  // المعالجة الضرورية / Necessary Processing
  necessaryProcessing: {
    ar: `⚠️ هام: بعض معالجات البيانات ضرورية لسلامة الطالب ومراقبة الحضور والامتثال القانوني. تتم معالجة هذه الأنشطة بموجب "المصالح المشروعة" وفقاً للمادة 6 من قانون حماية البيانات الشخصية العماني ولا تتطلب موافقة ولكن لديك الحق في الاعتراض.`,
    en: `⚠️ IMPORTANT: Some data processing is necessary for student safety, attendance monitoring, and legal compliance. These activities are processed under "legitimate interests" per Article 6 of Oman Personal Data Protection Law and do not require consent but you have the right to object.`
  },

  // خيارات الموافقة / Consent Options
  consentOptions: {
    ar: [
      {
        id: 'data_processing',
        title: 'معالجة البيانات العامة',
        description: 'أوافق على معالجة البيانات الشخصية لطفلي للأغراض التعليمية كما هو موضح في هذا النموذج.'
      },
      {
        id: 'photo_video',
        title: 'الصور ومقاطع الفيديو',
        description: 'أوافق على تصوير طفلي أو تسجيله للأنشطة المدرسية والمنشورات واستخدام الموقع الإلكتروني.'
      },
      {
        id: 'medical_info',
        title: 'المعلومات الطبية',
        description: 'أوافق على معالجة المعلومات الطبية لطفلي لأغراض الصحة والسلامة.'
      },
      {
        id: 'third_party_sharing',
        title: 'المشاركة مع جهات خارجية',
        description: 'أوافق على مشاركة المعلومات الضرورية مع السلطات التعليمية ومقدمي الخدمات (مثل وزارة التربية والتعليم).'
      },
      {
        id: 'marketing',
        title: 'الاتصالات التسويقية',
        description: 'أوافق على تلقي النشرات الإخبارية ودعوات الفعاليات والمواد الترويجية من المدرسة.'
      }
    ],
    en: [
      {
        id: 'data_processing',
        title: 'General Data Processing',
        description: 'I consent to the processing of my child\'s personal data for educational purposes as described in this form.'
      },
      {
        id: 'photo_video',
        title: 'Photographs and Videos',
        description: 'I consent to my child being photographed or recorded for school activities, publications, and website use.'
      },
      {
        id: 'medical_info',
        title: 'Medical Information',
        description: 'I consent to the processing of my child\'s medical information for health and safety purposes.'
      },
      {
        id: 'third_party_sharing',
        title: 'Third-Party Sharing',
        description: 'I consent to sharing necessary information with educational authorities and service providers (e.g., Ministry of Education).'
      },
      {
        id: 'marketing',
        title: 'Marketing Communications',
        description: 'I consent to receiving newsletters, event invitations, and promotional materials from the school.'
      }
    ]
  },

  // إقرار التوقيع / Signature Declaration
  signatureDeclaration: {
    ar: `بتوقيعي على هذا النموذج، أؤكد أنني قرأت وفهمت ووافقت على الشروط الموضحة أعلاه. أفهم أنه يمكنني سحب موافقتي في أي وقت عن طريق الاتصال بمراقب البيانات في المدرسة.`,
    en: `By signing this form, I confirm that I have read, understood, and agree to the terms outlined above. I understand that I can withdraw my consent at any time by contacting the school's data controller.`
  },

  // معلومات الاتصال / Contact Information
  contactInfo: {
    ar: {
      title: 'معلومات مراقب البيانات',
      dpoTitle: 'مسؤول حماية البيانات',
      contactEmail: 'البريد الإلكتروني للاتصال',
      contactPhone: 'هاتف الاتصال',
      footer: 'لأي أسئلة حول حماية البيانات أو لممارسة حقوقك، يرجى الاتصال بمراقب البيانات باستخدام التفاصيل أعلاه.'
    },
    en: {
      title: 'Data Controller Information',
      dpoTitle: 'Data Protection Officer',
      contactEmail: 'Contact Email',
      contactPhone: 'Contact Phone',
      footer: 'For any questions about data protection or to exercise your rights, please contact the Data Controller using the details above.'
    }
  },

  // تذييل قانوني / Legal Footer
  legalFooter: {
    ar: `هذا المستند صادر بموجب سلطة المدرسة وفقاً لقانون حماية البيانات الشخصية العماني (المرسوم السلطاني رقم 6/2022) وقانون المعاملات الإلكترونية (المرسوم السلطاني رقم 69/2008)`,
    en: `This document is issued under the authority of the school in compliance with Oman Personal Data Protection Law (Royal Decree No. 6/2022) and Electronic Transactions Law (Royal Decree No. 69/2008)`
  }
};

// دالة مساعدة لتنسيق المحتوى ثنائي اللغة
// Helper function to format bilingual content
export function formatBilingualText(textAr: string, textEn: string): string {
  return `
    <div class="bilingual-text">
      <p class="text-ar" dir="rtl"><strong>العربية:</strong> ${textAr}</p>
      <p class="text-en"><strong>English:</strong> ${textEn}</p>
    </div>
  `;
}

// دالة لتوليد قائمة الحقوق
// Function to generate rights list
export function generateRightsList(language: 'ar' | 'en'): string {
  const rights = OMAN_LEGAL_CONTENT.guardianRights[language];
  return rights.map((right, index) => `
    <li>
      <strong>${right.title}:</strong> ${right.description}
    </li>
  `).join('');
}

// دالة لتوليد خيارات الموافقة
// Function to generate consent options
export function generateConsentOptions(language: 'ar' | 'en'): string {
  const options = OMAN_LEGAL_CONTENT.consentOptions[language];
  return options.map((option, index) => `
    <div class="checkbox-item">
      <div class="checkbox"></div>
      <div class="checkbox-label">
        <strong>${option.title}:</strong> ${option.description}
      </div>
    </div>
  `).join('');
}
