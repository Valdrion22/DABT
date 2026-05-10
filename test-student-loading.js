/**
 * Test script to verify student loading functions work correctly
 * Run with: node test-student-loading.js
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testStudentLoading() {
  console.log('🧪 Testing Student Loading Functions\n');
  
  try {
    // Get the Muhanna school ID
    const { data: school, error: schoolError } = await supabase
      .from('schools')
      .select('id, name_ar, code')
      .eq('code', 'IMAM-MUHANNA')
      .single();
    
    if (schoolError) {
      console.error('❌ Failed to get school:', schoolError.message);
      return;
    }
    
    console.log(`✓ Found school: ${school.name_ar} (${school.code})`);
    console.log(`  School ID: ${school.id}\n`);
    
    // Test 1: Get all students for school
    console.log('Test 1: get_all_students_for_school()');
    const { data: allStudents, error: allError } = await supabase
      .rpc('get_all_students_for_school', {
        p_school_id: school.id
      });
    
    if (allError) {
      console.error('❌ Error:', allError.message);
    } else {
      console.log(`✓ Loaded ${allStudents?.length || 0} students`);
      if (allStudents && allStudents.length > 0) {
        const sample = allStudents[0];
        console.log('  Sample student:', {
          name: sample.full_name_ar,
          grade: sample.grade,
          section: sample.section,
          gender: sample.gender
        });
      }
    }
    console.log('');
    
    // Test 2: Get students by grade and section
    console.log('Test 2: get_students_fast(grade=1, section=أ)');
    const { data: gradeStudents, error: gradeError } = await supabase
      .rpc('get_students_fast', {
        p_school_id: school.id,
        p_grade: '1',
        p_section: 'أ'
      });
    
    if (gradeError) {
      console.error('❌ Error:', gradeError.message);
    } else {
      console.log(`✓ Loaded ${gradeStudents?.length || 0} students from Grade 1-أ`);
      if (gradeStudents && gradeStudents.length > 0) {
        const sample = gradeStudents[0];
        console.log('  Sample student:', {
          name: sample.full_name_ar,
          grade: sample.grade,
          section: sample.section
        });
      }
    }
    console.log('');
    
    // Test 3: Search students
    console.log('Test 3: search_students_fast(search term)');
    const { data: searchResults, error: searchError } = await supabase
      .rpc('search_students_fast', {
        p_school_id: school.id,
        p_search_term: 'محمد',
        p_grade_id: null,
        p_section_id: null,
        p_limit: 10
      });
    
    if (searchError) {
      console.error('❌ Error:', searchError.message);
    } else {
      console.log(`✓ Found ${searchResults?.length || 0} students matching "محمد"`);
      if (searchResults && searchResults.length > 0) {
        searchResults.slice(0, 3).forEach((s, i) => {
          console.log(`  ${i + 1}. ${s.full_name_ar} (Grade ${s.grade_name}-${s.section_name})`);
        });
      }
    }
    console.log('');
    
    // Test 4: Check materialized view
    console.log('Test 4: Check materialized view exists');
    const { data: mvCheck, error: mvError } = await supabase
      .rpc('sql', {
        query: "SELECT COUNT(*) as count FROM mv_students_with_details WHERE school_id = $1",
        params: [school.id]
      })
      .single();
    
    if (mvError) {
      console.log('⚠ Materialized view may not exist (this is OK if using direct queries)');
    } else {
      console.log(`✓ Materialized view has ${mvCheck?.count || 0} records`);
    }
    
    console.log('\n✅ All tests completed!');
    
  } catch (error) {
    console.error('❌ Unexpected error:', error.message);
  }
}

testStudentLoading();
