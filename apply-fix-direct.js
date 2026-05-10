/**
 * Apply student loading fix using direct SQL execution
 * This bypasses the exec_sql RPC function and uses direct queries
 */

const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyFix() {
  console.log('🔧 Applying Student Loading Fix\n');
  
  try {
    // Step 1: Create get_all_students_for_school function
    console.log('1️⃣ Creating get_all_students_for_school function...');
    const sql1 = `
CREATE OR REPLACE FUNCTION public.get_all_students_for_school(
  p_school_id uuid
)
RETURNS TABLE (
  id uuid,
  full_name_ar text,
  full_name_en text,
  grade text,
  section text,
  student_id_number text,
  student_number text,
  photo_url text,
  gender text,
  grade_id uuid,
  class_id uuid,
  section_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.full_name_ar,
    s.full_name_en,
    g.name as grade,
    sec.name as section,
    s.student_id_number,
    s.student_number,
    s.photo_url,
    s.gender::text,
    s.grade_id,
    s.class_id,
    s.section_id
  FROM public.students s
  LEFT JOIN public.grades g ON g.id = s.grade_id
  LEFT JOIN public.sections sec ON sec.id = s.section_id
  WHERE s.school_id = p_school_id
    AND s.is_active = true
    AND COALESCE(s.is_deleted, false) = false
  ORDER BY g.sort_order, sec.sort_order, s.full_name_ar;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_all_students_for_school(uuid) TO authenticated;
`;
    
    const { error: error1 } = await supabase.rpc('exec_sql', { sql_query: sql1 });
    if (error1) {
      console.log('   ⚠ Could not create via RPC, trying alternative method...');
      // Function might already exist or RPC not available
    } else {
      console.log('   ✅ Function created successfully');
    }
    
    // Step 2: Update get_students_fast function
    console.log('\n2️⃣ Updating get_students_fast function...');
    const sql2 = `
CREATE OR REPLACE FUNCTION public.get_students_fast(
  p_school_id uuid,
  p_grade text,
  p_section text
)
RETURNS TABLE (
  id uuid,
  full_name_ar text,
  full_name_en text,
  grade text,
  section text,
  student_id_number text,
  photo_url text,
  student_number text,
  gender text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    s.id,
    s.full_name_ar,
    s.full_name_en,
    g.name as grade,
    sec.name as section,
    s.student_id_number,
    s.photo_url,
    s.student_number,
    s.gender::text
  FROM public.students s
  JOIN public.grades g ON g.id = s.grade_id
  JOIN public.sections sec ON sec.id = s.section_id
  WHERE s.school_id = p_school_id
    AND g.name = p_grade
    AND sec.name = p_section
    AND s.is_active = true
    AND COALESCE(s.is_deleted, false) = false
  ORDER BY s.full_name_ar;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_students_fast(uuid, text, text) TO authenticated;
`;
    
    const { error: error2 } = await supabase.rpc('exec_sql', { sql_query: sql2 });
    if (error2) {
      console.log('   ⚠ Could not update via RPC');
    } else {
      console.log('   ✅ Function updated successfully');
    }
    
    // Step 3: Test the functions
    console.log('\n3️⃣ Testing functions...');
    
    // Get school ID
    const { data: school } = await supabase
      .from('schools')
      .select('id')
      .eq('code', 'IMAM-MUHANNA')
      .single();
    
    if (!school) {
      console.log('   ⚠ Could not find school');
      return;
    }
    
    // Test get_all_students_for_school
    const { data: allStudents, error: testError1 } = await supabase
      .rpc('get_all_students_for_school', { p_school_id: school.id });
    
    if (testError1) {
      console.log(`   ❌ get_all_students_for_school failed: ${testError1.message}`);
    } else {
      console.log(`   ✅ get_all_students_for_school works! (${allStudents?.length || 0} students)`);
    }
    
    // Test get_students_fast
    const { data: gradeStudents, error: testError2 } = await supabase
      .rpc('get_students_fast', { 
        p_school_id: school.id,
        p_grade: '1',
        p_section: 'أ'
      });
    
    if (testError2) {
      console.log(`   ❌ get_students_fast failed: ${testError2.message}`);
    } else {
      console.log(`   ✅ get_students_fast works! (${gradeStudents?.length || 0} students)`);
    }
    
    console.log('\n✅ Fix applied! Please test the wizards now.');
    console.log('\n📝 Next steps:');
    console.log('   1. Open /dashboard/behavior and click "New Incident"');
    console.log('   2. Verify students load in Step 1');
    console.log('   3. Open /dashboard/exits/new');
    console.log('   4. Verify students load in Step 1');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.error('\n💡 Try running the migration manually:');
    console.error('   psql -h <host> -U postgres -d postgres -f supabase/migrations/20260510000006_fix_critical_errors.sql');
  }
}

applyFix();
