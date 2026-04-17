/**
 * Setup Script: Create Test Users in Supabase
 * 
 * This script creates the test users needed for the Dabt application.
 * Run with: node scripts/setup-supabase-users.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

// Load environment variables
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('❌ Missing Supabase credentials in environment variables');
  process.exit(1);
}

// Create Supabase admin client
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Get passwords from environment or use defaults (DEV ONLY!)
const PRINCIPAL_PASSWORD = process.env.TEST_PRINCIPAL_PASSWORD || 'principal123';
const VICE_PASSWORD = process.env.TEST_VICE_PASSWORD || 'vice123';
const TEACHER_PASSWORD = process.env.TEST_TEACHER_PASSWORD || 'teacher123';

console.warn('⚠️  WARNING: This script is for DEVELOPMENT/TESTING only!');
console.warn('⚠️  Do NOT use these credentials in production!\n');

const testUsers = [
  // Administration
  {
    email: 'sulaiman.jabri@school.om',
    password: PRINCIPAL_PASSWORD,
    role: 'principal',
    person_id: 2001,
    metadata: {
      role: 'principal',
      school_id: 1,
      person_id: 2001,
      full_name_ar: 'سليمان الجابري',
      full_name_en: 'Sulaiman Al-Jabri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    }
  },
  {
    email: 'waleed.ghafri@school.om',
    password: VICE_PASSWORD,
    role: 'vice_principal',
    person_id: 2002,
    metadata: {
      role: 'vice_principal',
      school_id: 1,
      person_id: 2002,
      full_name_ar: 'وليد الغافري',
      full_name_en: 'Waleed Al-Ghafri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    }
  },
  // Teachers
  {
    email: 'ahmed.abujoud@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2003,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2003,
      full_name_ar: 'أحمد أبو الجود',
      full_name_en: 'Ahmed Abu Al-Joud',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Chemistry'
    }
  },
  {
    email: 'abdullah.salfi@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2004,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2004,
      full_name_ar: 'عبدالله الصلفي',
      full_name_en: 'Abdullah Al-Salfi',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Career Guidance'
    }
  },
  {
    email: 'majid.husni@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2005,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2005,
      full_name_ar: 'ماجد الحسني',
      full_name_en: 'Majid Al-Husni',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Arabic',
      class_teacher: '10/7'
    }
  },
  {
    email: 'moaz.alaq@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2006,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2006,
      full_name_ar: 'معز علق',
      full_name_en: 'Moaz Alaq',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Biology'
    }
  },
  {
    email: 'omar.dhahiri@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2007,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2007,
      full_name_ar: 'عمر الظاهري',
      full_name_en: 'Omar Al-Dhahiri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Islamic Studies'
    }
  },
  {
    email: 'mukhtar.arabi@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2008,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2008,
      full_name_ar: 'مختار العربي',
      full_name_en: 'Mukhtar Al-Arabi',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'English'
    }
  },
  {
    email: 'faris.math@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2009,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2009,
      full_name_ar: 'فارس',
      full_name_en: 'Faris',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Mathematics'
    }
  },
  {
    email: 'taymour.hassan@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2010,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2010,
      full_name_ar: 'تيمور حسن',
      full_name_en: 'Taymour Hassan',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Social Studies'
    }
  },
  {
    email: 'fathi.jaber@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2011,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2011,
      full_name_ar: 'فتحي جابر',
      full_name_en: 'Fathi Jaber',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Physics'
    }
  },
  {
    email: 'khalid.hajri@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2012,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2012,
      full_name_ar: 'خالد الحجري',
      full_name_en: 'Khalid Al-Hajri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Arts'
    }
  },
  {
    email: 'mohammed.sayed@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2013,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2013,
      full_name_ar: 'محمد السيد',
      full_name_en: 'Mohammed Al-Sayed',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Technology'
    }
  },
  {
    email: 'saeed.rubaei@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2014,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2014,
      full_name_ar: 'سعيد الرباعي',
      full_name_en: 'Saeed Al-Rubaei',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Physical Education'
    }
  },
  {
    email: 'sayed.taha@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2015,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2015,
      full_name_ar: 'سيد طه',
      full_name_en: 'Sayed Taha',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Music'
    }
  },
  {
    email: 'mohammed.salmi@school.om',
    password: TEACHER_PASSWORD,
    role: 'teacher',
    person_id: 2016,
    metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2016,
      full_name_ar: 'محمد السالمي',
      full_name_en: 'Mohammed Al-Salmi',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School',
      subject: 'Life Skills'
    }
  }
];

async function setupUsers() {
  console.log('🚀 Starting Supabase user setup...\n');
  console.log('📊 Creating 16 users (2 admin + 14 teachers)...\n');

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const user of testUsers) {
    try {
      console.log(`📝 Creating: ${user.email} (${user.role})`);
      
      // Create user with admin API
      const { data, error } = await supabase.auth.admin.createUser({
        email: user.email,
        password: user.password,
        email_confirm: true, // Auto-confirm email
        user_metadata: user.metadata
      });

      if (error) {
        if (error.message.includes('already registered')) {
          console.log(`⚠️  Already exists, skipping...`);
          skipCount++;
        } else {
          console.error(`❌ Error:`, error.message);
          errorCount++;
        }
      } else {
        console.log(`✅ Created successfully`);
        console.log(`   User ID: ${data.user?.id}`);
        successCount++;
        
        // Update teachers table with user_id
        if (user.person_id) {
          const { error: updateError } = await supabase
            .from('teachers')
            .update({ user_id: data.user?.id })
            .eq('person_id', user.person_id);
          
          if (updateError) {
            console.log(`   ⚠️  Could not link to teacher record: ${updateError.message}`);
          } else {
            console.log(`   🔗 Linked to teacher record (person_id: ${user.person_id})`);
          }
        }
      }
      
      console.log('');
    } catch (err) {
      console.error(`❌ Unexpected error for ${user.email}:`, err);
      errorCount++;
      console.log('');
    }
  }

  console.log('═══════════════════════════════════════════════════════');
  console.log('✨ User setup complete!\n');
  console.log(`📊 Summary:`);
  console.log(`   ✅ Created: ${successCount}`);
  console.log(`   ⚠️  Skipped: ${skipCount}`);
  console.log(`   ❌ Errors: ${errorCount}`);
  console.log(`   📝 Total: ${testUsers.length}`);
  console.log('');
  console.log('🔐 Test Credentials:');
  console.log('   👔 Principal: sulaiman.jabri@school.om / principal123');
  console.log('   👔 Vice Principal: waleed.ghafri@school.om / vice123');
  console.log('   👨‍🏫 Teacher (Class 10/7): majid.husni@school.om / teacher123');
  console.log('   👨‍🏫 All other teachers: teacher123');
  console.log('');
  console.log('🔗 View users at:');
  console.log('   https://supabase.com/dashboard/project/kgkqegpsfhvvfslodirv/auth/users');
  console.log('═══════════════════════════════════════════════════════');
}

setupUsers().catch(console.error);
