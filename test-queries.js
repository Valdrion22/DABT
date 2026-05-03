// Quick test for student affairs queries
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testQueries() {
  console.log('Testing student affairs queries...\n');
  
  // Get first school ID
  const { data: schools } = await supabase
    .from('schools')
    .select('id, name_ar')
    .limit(1);
  
  if (!schools || schools.length === 0) {
    console.log('No schools found');
    return;
  }
  
  const schoolId = schools[0].id;
  console.log(`Testing with school: ${schools[0].name_ar} (${schoolId})\n`);
  
  const today = new Date().toISOString().split('T')[0];
  
  try {
    // Test 1: Total students
    const { count: totalStudents } = await supabase
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true);
    
    console.log(`✓ Total students: ${totalStudents}`);
    
    // Test 2: Cards printed today
    const { count: printedToday } = await supabase
      .from('card_print_log')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .gte('printed_at', `${today}T00:00:00`)
      .lt('printed_at', `${today}T23:59:59`);
    
    console.log(`✓ Cards printed today: ${printedToday}`);
    
    // Test 3: Active cards
    const { count: activeCards } = await supabase
      .from('students')
      .select('id', { count: 'exact', head: true })
      .eq('school_id', schoolId)
      .eq('is_active', true)
      .not('card_token', 'is', null);
    
    console.log(`✓ Active cards: ${activeCards}`);
    
    const printRate = totalStudents > 0 ? Math.round((activeCards / totalStudents) * 100) : 0;
    console.log(`✓ Print rate: ${printRate}%`);
    
    // Test 4: Recent print activity
    const { data: printLogs } = await supabase
      .from('card_print_log')
      .select(`
        id,
        printed_at,
        students!inner(full_name_ar, full_name_en)
      `)
      .eq('school_id', schoolId)
      .order('printed_at', { ascending: false })
      .limit(5);
    
    console.log(`✓ Recent print logs: ${printLogs?.length || 0} entries`);
    
    if (printLogs && printLogs.length > 0) {
      console.log('Recent activity:');
      printLogs.forEach(log => {
        const time = new Date(log.printed_at).toLocaleTimeString();
        console.log(`  - ${log.students.full_name_ar} - ${time}`);
      });
    }
    
    console.log('\n✅ All queries successful! Student affairs dashboard should show real data.');
    
  } catch (error) {
    console.error('❌ Query failed:', error.message);
  }
}

testQueries().catch(console.error);