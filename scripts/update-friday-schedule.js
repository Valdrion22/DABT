#!/usr/bin/env node

/**
 * Update Friday Schedule for Mohammed Al-Balushi
 * Gives him 7 classes on Friday like a normal day
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials in .env file');
  process.exit(1);
}

// Create Supabase client with service role key
const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function updateFridaySchedule() {
  console.log('🚀 Starting Friday schedule update for Mohammed Al-Balushi...\n');

  const schoolId = '550e8400-e29b-41d4-a716-446655440000';
  const teacherId = '447552a7-9c45-4dc3-b281-4dfa41a6ea23'; // Mohammed Al-Balushi

  try {
    // Step 1: Get all period IDs
    console.log('📋 Fetching period IDs...');
    const { data: periods, error: periodsError } = await supabase
      .from('schedule_templates')
      .select('id, period_number')
      .eq('school_id', schoolId)
      .in('period_number', [1, 2, 3, 5, 6, 7, 8])
      .order('period_number');

    if (periodsError) {
      throw new Error(`Failed to fetch periods: ${periodsError.message}`);
    }

    if (!periods || periods.length === 0) {
      throw new Error('No periods found in schedule_templates');
    }

    console.log(`✅ Found ${periods.length} class periods\n`);

    // Step 2: Delete existing Friday classes for Mohammed
    console.log('🗑️  Removing existing Friday classes...');
    const { error: deleteError } = await supabase
      .from('class_sessions')
      .delete()
      .eq('teacher_id', teacherId)
      .eq('day_of_week', 5)
      .eq('school_id', schoolId);

    if (deleteError) {
      throw new Error(`Failed to delete existing classes: ${deleteError.message}`);
    }

    console.log('✅ Existing Friday classes removed\n');

    // Step 3: Create new Friday schedule with 7 classes
    console.log('➕ Adding 7 classes for Friday...');
    
    const newClasses = [
      { period_num: 1, grade: '10', subject: 'العلوم', description: 'Grade 10A Science' },
      { period_num: 2, grade: '11', subject: 'العلوم', description: 'Grade 11A Science' },
      { period_num: 3, grade: '12', subject: 'العلوم', description: 'Grade 12A Science' },
      { period_num: 5, grade: '10', subject: 'العلوم', description: 'Grade 10A Science (Lab)' },
      { period_num: 6, grade: '11', subject: 'العلوم', description: 'Grade 11A Science (Lab)' },
      { period_num: 7, grade: '12', subject: 'العلوم', description: 'Grade 12A Science (Lab)' },
      { period_num: 8, grade: '10', subject: 'العلوم', description: 'Grade 10A Science (Review)' }
    ];

    const classesToInsert = newClasses.map(cls => {
      const period = periods.find(p => p.period_number === cls.period_num);
      if (!period) {
        throw new Error(`Period ${cls.period_num} not found`);
      }

      return {
        school_id: schoolId,
        teacher_id: teacherId,
        subject: cls.subject,
        grade: cls.grade,
        section: 'A',
        room: 'Lab 1',
        period_id: period.id,
        day_of_week: 5, // Friday
        academic_year: '2025-2026',
        term: 1,
        is_active: true
      };
    });

    const { data: insertedClasses, error: insertError } = await supabase
      .from('class_sessions')
      .insert(classesToInsert)
      .select();

    if (insertError) {
      throw new Error(`Failed to insert classes: ${insertError.message}`);
    }

    console.log(`✅ Successfully added ${insertedClasses.length} classes\n`);

    // Step 4: Verify the schedule
    console.log('🔍 Verifying Friday schedule...\n');
    const { data: fridayClasses, error: verifyError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        schedule_templates (
          period_number,
          period_name,
          start_time,
          end_time
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', 5)
      .eq('is_active', true)
      .order('schedule_templates(period_number)');

    if (verifyError) {
      throw new Error(`Failed to verify schedule: ${verifyError.message}`);
    }

    console.log('📅 Friday Schedule for Mohammed Salem Al-Balushi:');
    console.log('═'.repeat(80));
    fridayClasses.forEach(cls => {
      const template = cls.schedule_templates;
      console.log(
        `Period ${template.period_number}: ${template.start_time} - ${template.end_time} | ` +
        `${cls.subject} | Grade ${cls.grade}${cls.section} | ${cls.room}`
      );
    });
    console.log('═'.repeat(80));

    // Show total classes per day
    console.log('\n📊 Total classes per day for Mohammed Al-Balushi:');
    const { data: classCounts, error: countError } = await supabase
      .rpc('get_teacher_class_counts', { teacher_uuid: teacherId });

    if (!countError && classCounts) {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      // Get counts for each day
      const { data: allClasses } = await supabase
        .from('class_sessions')
        .select('day_of_week')
        .eq('teacher_id', teacherId)
        .eq('is_active', true);

      const counts = {};
      allClasses.forEach(cls => {
        counts[cls.day_of_week] = (counts[cls.day_of_week] || 0) + 1;
      });

      Object.keys(counts).sort().forEach(day => {
        console.log(`  ${dayNames[day]}: ${counts[day]} classes`);
      });
    }

    console.log('\n✅ Friday schedule update completed successfully!');
    console.log('🎉 Mohammed Al-Balushi now has 7 classes on Friday!\n');

  } catch (error) {
    console.error('\n❌ Error updating schedule:', error.message);
    process.exit(1);
  }
}

// Run the update
updateFridaySchedule();
