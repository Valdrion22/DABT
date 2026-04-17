#!/usr/bin/env node

/**
 * Debug Friday Schedule
 * Check what's happening with Mohammed Al-Balushi's Friday schedule
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function debugSchedule() {
  console.log('🔍 Debugging Friday Schedule for Mohammed Al-Balushi\n');
  console.log('═'.repeat(80));

  const teacherId = '447552a7-9c45-4dc3-b281-4dfa41a6ea23';
  const schoolId = '550e8400-e29b-41d4-a716-446655440000';

  try {
    // 1. Check current date and day of week
    const now = new Date();
    const dayOfWeek = now.getDay(); // 0 = Sunday, 5 = Friday
    console.log('\n📅 CURRENT DATE INFO:');
    console.log(`   Date: ${now.toISOString()}`);
    console.log(`   Day of Week: ${dayOfWeek} (${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek]})`);
    console.log(`   Is Friday: ${dayOfWeek === 5 ? '✅ YES' : '❌ NO'}`);

    // 2. Check teacher exists
    console.log('\n👨‍🏫 TEACHER INFO:');
    const { data: teacher, error: teacherError } = await supabase
      .from('teachers')
      .select('*')
      .eq('id', teacherId)
      .single();

    if (teacherError) {
      console.log(`   ❌ Error: ${teacherError.message}`);
    } else if (teacher) {
      console.log(`   ✅ Found: ${teacher.full_name_ar} (${teacher.full_name_en})`);
      console.log(`   User ID: ${teacher.user_id || 'Not linked'}`);
      console.log(`   School ID: ${teacher.school_id}`);
    } else {
      console.log('   ❌ Teacher not found');
    }

    // 3. Check all class sessions for this teacher
    console.log('\n📚 ALL CLASS SESSIONS:');
    const { data: allSessions, error: allError } = await supabase
      .from('class_sessions')
      .select('*')
      .eq('teacher_id', teacherId)
      .eq('is_active', true)
      .order('day_of_week')
      .order('period_id');

    if (allError) {
      console.log(`   ❌ Error: ${allError.message}`);
    } else {
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const byDay = {};
      
      allSessions.forEach(session => {
        const day = dayNames[session.day_of_week];
        if (!byDay[day]) byDay[day] = [];
        byDay[day].push(session);
      });

      Object.keys(byDay).forEach(day => {
        console.log(`   ${day}: ${byDay[day].length} classes`);
      });
    }

    // 4. Check Friday classes specifically
    console.log('\n🎯 FRIDAY CLASSES (day_of_week = 5):');
    const { data: fridayClasses, error: fridayError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        day_of_week,
        is_active
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', 5)
      .eq('is_active', true)
      .order('period_id');

    if (fridayError) {
      console.log(`   ❌ Error: ${fridayError.message}`);
    } else if (fridayClasses && fridayClasses.length > 0) {
      console.log(`   ✅ Found ${fridayClasses.length} Friday classes:`);
      fridayClasses.forEach((cls, idx) => {
        console.log(`      ${idx + 1}. ${cls.subject} - Grade ${cls.grade}${cls.section} (Period ID: ${cls.period_id})`);
      });
    } else {
      console.log('   ❌ No Friday classes found!');
    }

    // 5. Check schedule templates
    console.log('\n⏰ SCHEDULE TEMPLATES:');
    const { data: templates, error: templatesError } = await supabase
      .from('schedule_templates')
      .select('*')
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .order('period_number');

    if (templatesError) {
      console.log(`   ❌ Error: ${templatesError.message}`);
    } else if (templates) {
      console.log(`   ✅ Found ${templates.length} period templates`);
      templates.forEach(t => {
        if (t.period_type === 'class') {
          console.log(`      Period ${t.period_number}: ${t.start_time} - ${t.end_time} (${t.period_name})`);
        }
      });
    }

    // 6. Check Friday classes with joined schedule templates
    console.log('\n🔗 FRIDAY CLASSES WITH SCHEDULE INFO:');
    const { data: fullSchedule, error: scheduleError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        schedule_templates!inner (
          id,
          period_number,
          period_name,
          start_time,
          end_time,
          period_type
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', 5)
      .eq('is_active', true)
      .order('schedule_templates(period_number)');

    if (scheduleError) {
      console.log(`   ❌ Error: ${scheduleError.message}`);
    } else if (fullSchedule && fullSchedule.length > 0) {
      console.log(`   ✅ Found ${fullSchedule.length} classes with schedule info:`);
      fullSchedule.forEach((cls, idx) => {
        const template = cls.schedule_templates;
        console.log(`      ${idx + 1}. Period ${template.period_number}: ${template.start_time} - ${template.end_time}`);
        console.log(`         ${cls.subject} - Grade ${cls.grade}${cls.section} - ${cls.room || 'No room'}`);
      });
    } else {
      console.log('   ❌ No classes found with schedule info!');
    }

    // 7. Simulate what the API would return
    console.log('\n🌐 SIMULATING API RESPONSE:');
    const testDate = new Date();
    testDate.setDay(5); // Force Friday
    const testDayOfWeek = 5;
    
    console.log(`   Testing with day_of_week = ${testDayOfWeek} (Friday)`);
    
    const { data: apiSimulation, error: apiError } = await supabase
      .from('class_sessions')
      .select(`
        id,
        subject,
        grade,
        section,
        room,
        period_id,
        schedule_templates!inner (
          id,
          period_number,
          period_name,
          start_time,
          end_time,
          period_type
        )
      `)
      .eq('teacher_id', teacherId)
      .eq('day_of_week', testDayOfWeek)
      .eq('is_active', true)
      .order('schedule_templates(period_number)', { ascending: true });

    if (apiError) {
      console.log(`   ❌ API Simulation Error: ${apiError.message}`);
    } else {
      console.log(`   ✅ API would return ${apiSimulation?.length || 0} classes`);
    }

    console.log('\n═'.repeat(80));
    console.log('✅ Debug complete!\n');

  } catch (error) {
    console.error('\n❌ Unexpected error:', error);
  }
}

debugSchedule();
