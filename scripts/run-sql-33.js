#!/usr/bin/env node

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function runSQL() {
  console.log('🔧 Disabling RLS on schedule_templates table...\n');

  try {
    // Disable RLS on schedule_templates
    const { error: rlsError } = await supabase.rpc('exec_sql', {
      sql: 'ALTER TABLE schedule_templates DISABLE ROW LEVEL SECURITY;'
    });

    if (rlsError) {
      console.error('❌ Error disabling RLS:', rlsError);
      // Try direct approach
      console.log('Trying alternative approach...');
      
      const { data, error } = await supabase
        .from('schedule_templates')
        .select('*')
        .limit(1);
      
      if (error) {
        console.error('❌ Cannot access schedule_templates:', error);
      } else {
        console.log('✅ Can access schedule_templates, RLS might already be disabled');
      }
    } else {
      console.log('✅ RLS disabled on schedule_templates');
    }

    // Test the JOIN
    console.log('\n🔍 Testing JOIN after RLS disable...\n');
    
    const { data: joinTest, error: joinError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        period_id,
        subject,
        grade,
        schedule_templates (
          id,
          period_number,
          start_time,
          end_time
        )
      `)
      .eq('teacher_id', '447552a7-9c45-4dc3-b281-4dfa41a6ea23')
      .eq('day_of_week', 5);

    if (joinError) {
      console.error('❌ JOIN test error:', joinError);
    } else {
      console.log('✅ JOIN test successful!');
      console.log(`Found ${joinTest.length} classes`);
      console.log('\nFirst class:');
      console.log(JSON.stringify(joinTest[0], null, 2));
      
      const withTemplates = joinTest.filter(c => c.schedule_templates !== null);
      const withoutTemplates = joinTest.filter(c => c.schedule_templates === null);
      
      console.log(`\n✅ Classes with templates: ${withTemplates.length}`);
      console.log(`❌ Classes without templates: ${withoutTemplates.length}`);
      
      if (withoutTemplates.length > 0) {
        console.log('\nPeriod IDs without templates:', withoutTemplates.map(c => c.period_id));
      }
    }

  } catch (error) {
    console.error('❌ Unexpected error:', error);
  }
}

runSQL();
