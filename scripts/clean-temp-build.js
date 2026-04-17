#!/usr/bin/env node

/**
 * Clean up temporary Next.js build directories
 * Run this if you want to free up space in your temp folder
 */

const fs = require('fs');
const path = require('path');
const os = require('os');

const tempDir = os.tmpdir();
const projectName = path.basename(path.resolve(__dirname, '..'));
const nextTempDir = path.join(tempDir, `.next-${projectName}`);

console.log('🧹 Cleaning Next.js temp build directory...');
console.log(`📁 Location: ${nextTempDir}`);

try {
  if (fs.existsSync(nextTempDir)) {
    fs.rmSync(nextTempDir, { recursive: true, force: true });
    console.log('✅ Temp build directory cleaned successfully!');
  } else {
    console.log('ℹ️  No temp build directory found (nothing to clean)');
  }
} catch (error) {
  console.error('❌ Error cleaning temp directory:', error.message);
  process.exit(1);
}
