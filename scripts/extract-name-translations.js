/**
 * Extract Name Translations from Database
 * 
 * This script extracts existing Arabic-English name pairs from the database
 * and generates a JSON file that can be used to preload the translation cache.
 * 
 * Usage:
 *   node scripts/extract-name-translations.js
 * 
 * Output:
 *   scripts/name-translations.json
 */

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials');
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Extract unique name pairs from a table
 */
async function extractNamesFromTable(tableName, nameArColumn = 'name_ar', nameEnColumn = 'name_en') {
  console.log(`\n📋 Extracting names from ${tableName}...`);
  
  try {
    const { data, error } = await supabase
      .from(tableName)
      .select(`${nameArColumn}, ${nameEnColumn}`)
      .not(nameArColumn, 'is', null)
      .not(nameEnColumn, 'is', null);

    if (error) {
      console.error(`❌ Error fetching from ${tableName}:`, error.message);
      return [];
    }

    if (!data || data.length === 0) {
      console.log(`⚠️  No names found in ${tableName}`);
      return [];
    }

    // Create unique pairs
    const pairs = new Map();
    
    for (const row of data) {
      const arabic = row[nameArColumn]?.trim();
      const english = row[nameEnColumn]?.trim();
      
      if (arabic && english && arabic !== english) {
        pairs.set(arabic, english);
      }
    }

    console.log(`✅ Found ${pairs.size} unique name pairs in ${tableName}`);
    
    return Array.from(pairs.entries()).map(([arabic, english]) => ({
      arabic,
      english,
    }));
  } catch (err) {
    console.error(`❌ Exception in ${tableName}:`, err.message);
    return [];
  }
}

/**
 * Main extraction function
 */
async function extractAllNames() {
  console.log('🚀 Starting name extraction...\n');
  
  const allPairs = new Map();
  
  // Extract from students table
  const studentNames = await extractNamesFromTable('students', 'name_ar', 'name_en');
  studentNames.forEach(pair => allPairs.set(pair.arabic, pair.english));
  
  // Extract from teachers table
  const teacherNames = await extractNamesFromTable('teachers', 'name_ar', 'name_en');
  teacherNames.forEach(pair => allPairs.set(pair.arabic, pair.english));
  
  // Extract from users table (if it has name fields)
  const userNames = await extractNamesFromTable('users', 'name_ar', 'name_en');
  userNames.forEach(pair => allPairs.set(pair.arabic, pair.english));
  
  // Convert to array
  const uniquePairs = Array.from(allPairs.entries()).map(([arabic, english]) => ({
    arabic,
    english,
  }));
  
  // Sort by Arabic name
  uniquePairs.sort((a, b) => a.arabic.localeCompare(b.arabic, 'ar'));
  
  console.log(`\n✅ Total unique name pairs: ${uniquePairs.length}`);
  
  return uniquePairs;
}

/**
 * Save to JSON file
 */
function saveToFile(pairs) {
  const outputPath = path.join(__dirname, 'name-translations.json');
  
  const output = {
    version: '1.0',
    generated: new Date().toISOString(),
    count: pairs.length,
    translations: pairs,
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(output, null, 2), 'utf-8');
  
  console.log(`\n💾 Saved to: ${outputPath}`);
}

/**
 * Generate TypeScript file for preloading
 */
function generateTypeScriptFile(pairs) {
  const outputPath = path.join(__dirname, '..', 'src', 'lib', 'i18n', 'preloaded-names.ts');
  
  const content = `/**
 * Preloaded Name Translations
 * 
 * Auto-generated from database on ${new Date().toISOString()}
 * Total translations: ${pairs.length}
 */

export const preloadedNameTranslations = ${JSON.stringify(pairs, null, 2)};
`;
  
  fs.writeFileSync(outputPath, content, 'utf-8');
  
  console.log(`📝 Generated TypeScript file: ${outputPath}`);
}

/**
 * Display statistics
 */
function displayStats(pairs) {
  console.log('\n📊 Statistics:');
  console.log(`   Total pairs: ${pairs.length}`);
  
  // Count chunks
  const allChunks = new Set();
  pairs.forEach(pair => {
    const chunks = pair.arabic.split(' ').filter(Boolean);
    chunks.forEach(chunk => allChunks.add(chunk));
  });
  
  console.log(`   Unique Arabic chunks: ${allChunks.size}`);
  console.log(`   Average chunks per name: ${(allChunks.size / pairs.length).toFixed(2)}`);
  
  // Most common chunks
  const chunkCounts = new Map();
  pairs.forEach(pair => {
    const chunks = pair.arabic.split(' ').filter(Boolean);
    chunks.forEach(chunk => {
      chunkCounts.set(chunk, (chunkCounts.get(chunk) || 0) + 1);
    });
  });
  
  const topChunks = Array.from(chunkCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  
  console.log('\n   Top 10 most common name chunks:');
  topChunks.forEach(([chunk, count], index) => {
    console.log(`   ${index + 1}. "${chunk}" - ${count} times`);
  });
}

/**
 * Run the extraction
 */
async function main() {
  try {
    const pairs = await extractAllNames();
    
    if (pairs.length === 0) {
      console.log('\n⚠️  No name pairs found. Make sure your database has name_ar and name_en columns.');
      return;
    }
    
    saveToFile(pairs);
    generateTypeScriptFile(pairs);
    displayStats(pairs);
    
    console.log('\n✅ Extraction complete!');
    console.log('\nNext steps:');
    console.log('1. Review the generated files');
    console.log('2. Import preloaded-names.ts in your app initialization');
    console.log('3. Call addCustomNameTranslations(preloadedNameTranslations)');
    
  } catch (error) {
    console.error('\n❌ Fatal error:', error);
    process.exit(1);
  }
}

// Run the script
main();
