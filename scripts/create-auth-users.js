/**
 * Script to create authentication users in Supabase
 * Run this after setting up your Supabase project and running the migration
 * 
 * Usage:
 *   node scripts/create-auth-users.js
 * 
 * Requirements:
 *   - SUPABASE_URL and SUPABASE_SERVICE_KEY in .env.local
 */

const https = require('https');
const fs = require('fs');
const path = require('path');

// Load environment variables
function loadEnv() {
  const envPath = path.join(__dirname, '..', '.env.local');
  if (!fs.existsSync(envPath)) {
    console.error('❌ .env.local file not found!');
    process.exit(1);
  }

  const envContent = fs.readFileSync(envPath, 'utf-8');
  const env = {};
  
  envContent.split('\n').forEach(line => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      const key = match[1].trim();
      const value = match[2].trim();
      env[key] = value;
    }
  });

  return env;
}

const env = loadEnv();
const SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_KEY;

if (!SUPABASE_URL || !SERVICE_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_KEY in .env.local');
  process.exit(1);
}

// Extract project reference from URL
const projectRef = SUPABASE_URL.replace('https://', '').split('.')[0];

// Get passwords from environment or use defaults (DEV ONLY!)
const PRINCIPAL_PASSWORD = env.TEST_PRINCIPAL_PASSWORD || 'principal123';
const VICE_PASSWORD = env.TEST_VICE_PASSWORD || 'vice123';
const TEACHER_PASSWORD = env.TEST_TEACHER_PASSWORD || 'teacher123';

console.warn('⚠️  WARNING: This script is for DEVELOPMENT/TESTING only!');
console.warn('⚠️  Do NOT use these credentials in production!\n');

// Users to create
const users = [
  {
    email: 'sulaiman.jabri@school.om',
    password: PRINCIPAL_PASSWORD,
    user_metadata: {
      role: 'principal',
      school_id: 1,
      person_id: 2001,
      full_name_ar: 'سليمان الجابري',
      full_name_en: 'Sulaiman Al-Jabri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    },
    app_metadata: {
      role: 'principal',
      school_id: 1,
      person_id: 2001
    }
  },
  {
    email: 'waleed.ghafri@school.om',
    password: VICE_PASSWORD,
    user_metadata: {
      role: 'vice_principal',
      school_id: 1,
      person_id: 2002,
      full_name_ar: 'وليد الغافري',
      full_name_en: 'Waleed Al-Ghafri',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    },
    app_metadata: {
      role: 'vice_principal',
      school_id: 1,
      person_id: 2002
    }
  },
  {
    email: 'majid.husni@school.om',
    password: TEACHER_PASSWORD,
    user_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2005,
      full_name_ar: 'ماجد الحسني',
      full_name_en: 'Majid Al-Husni',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    },
    app_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2005
    }
  },
  {
    email: 'ahmed.abujoud@school.om',
    password: TEACHER_PASSWORD,
    user_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2003,
      full_name_ar: 'أحمد أبو الجود',
      full_name_en: 'Ahmed Abu Al-Joud',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    },
    app_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2003
    }
  },
  {
    email: 'faris.math@school.om',
    password: TEACHER_PASSWORD,
    user_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2009,
      full_name_ar: 'فارس',
      full_name_en: 'Faris',
      school_name_ar: 'مدرسة الإمام المهنا بن سلطان',
      school_name_en: 'Imam Al-Muhana Bin Sultan School'
    },
    app_metadata: {
      role: 'teacher',
      school_id: 1,
      person_id: 2009
    }
  }
];

// Create user via Supabase Admin API
function createUser(userData) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      email: userData.email,
      password: userData.password,
      email_confirm: true,
      user_metadata: userData.user_metadata,
      app_metadata: userData.app_metadata
    });

    const options = {
      hostname: `${projectRef}.supabase.co`,
      port: 443,
      path: '/auth/v1/admin/users',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length,
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'apikey': SERVICE_KEY
      }
    };

    const req = https.request(options, (res) => {
      let body = '';

      res.on('data', (chunk) => {
        body += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200 || res.statusCode === 201) {
          resolve(JSON.parse(body));
        } else {
          reject(new Error(`Failed to create user: ${res.statusCode} - ${body}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(error);
    });

    req.write(data);
    req.end();
  });
}

// Main execution
async function main() {
  console.log('🚀 Creating authentication users in Supabase...\n');
  console.log(`📍 Project: ${projectRef}\n`);

  let successCount = 0;
  let errorCount = 0;

  for (const userData of users) {
    try {
      console.log(`Creating user: ${userData.email}...`);
      const result = await createUser(userData);
      console.log(`✅ Created: ${userData.user_metadata.full_name_ar} (${userData.email})`);
      console.log(`   User ID: ${result.id}\n`);
      successCount++;
    } catch (error) {
      console.error(`❌ Failed to create ${userData.email}:`);
      console.error(`   ${error.message}\n`);
      errorCount++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log(`✅ Successfully created: ${successCount} users`);
  if (errorCount > 0) {
    console.log(`❌ Failed: ${errorCount} users`);
  }
  console.log('='.repeat(60));

  console.log('\n📝 Next Steps:');
  console.log('1. Update .env.local with NEXT_PUBLIC_USE_MOCK=false');
  console.log('2. Restart your development server');
  console.log('3. Visit http://localhost:3000/login');
  console.log('4. Login with any of the created accounts\n');

  console.log('👥 Test Accounts:');
  users.forEach(u => {
    console.log(`   • ${u.email} / ${u.password} (${u.user_metadata.role})`);
  });
  console.log('');
}

main().catch(console.error);
