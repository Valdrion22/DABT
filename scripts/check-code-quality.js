#!/usr/bin/env node

/**
 * Code Quality Checker
 * Scans codebase for common issues and provides actionable feedback
 */

const fs = require('fs');
const path = require('path');

const issues = {
  consoleLog: [],
  missingErrorHandling: [],
  anyType: [],
  noReturnType: [],
  todoComments: []
};

let filesScanned = 0;

function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');

    lines.forEach((line, index) => {
      const lineNum = index + 1;

      // Check for console.log
      if (line.includes('console.log') && !line.includes('// OK:')) {
        issues.consoleLog.push({
          file: filePath,
          line: lineNum,
          code: line.trim()
        });
      }

      // Check for any type
      if (line.match(/:\s*any\b/) && !line.includes('// eslint-disable')) {
        issues.anyType.push({
          file: filePath,
          line: lineNum,
          code: line.trim()
        });
      }

      // Check for TODO comments
      if (line.includes('TODO') || line.includes('FIXME')) {
        issues.todoComments.push({
          file: filePath,
          line: lineNum,
          code: line.trim()
        });
      }

      // Check for async functions without try-catch
      if (line.match(/async\s+function/) || line.match(/async\s*\(/)) {
        const nextLines = lines.slice(index, Math.min(index + 20, lines.length)).join('\n');
        if (!nextLines.includes('try') && !nextLines.includes('handleAsync')) {
          issues.missingErrorHandling.push({
            file: filePath,
            line: lineNum,
            code: line.trim()
          });
        }
      }

      // Check for functions without return type
      if (line.match(/function\s+\w+\s*\([^)]*\)\s*{/) && !line.includes(':')) {
        issues.noReturnType.push({
          file: filePath,
          line: lineNum,
          code: line.trim()
        });
      }
    });

    filesScanned++;
  } catch (error) {
    // Skip files that can't be read
  }
}

function scanDirectory(dir, extensions = ['.ts', '.tsx', '.js', '.jsx']) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    // Skip node_modules, .next, etc.
    if (entry.name === 'node_modules' || 
        entry.name === '.next' || 
        entry.name === 'dist' ||
        entry.name === 'build' ||
        entry.name === '.git') {
      continue;
    }

    if (entry.isDirectory()) {
      scanDirectory(fullPath, extensions);
    } else if (extensions.some(ext => entry.name.endsWith(ext))) {
      scanFile(fullPath);
    }
  }
}

function printReport() {
  console.log('\n' + '='.repeat(80));
  console.log('📊 CODE QUALITY REPORT');
  console.log('='.repeat(80));
  console.log(`\nFiles Scanned: ${filesScanned}\n`);

  // Console.log issues
  if (issues.consoleLog.length > 0) {
    console.log(`\n🔴 Console.log Usage (${issues.consoleLog.length} found)`);
    console.log('-'.repeat(80));
    issues.consoleLog.slice(0, 10).forEach(issue => {
      console.log(`📁 ${issue.file}:${issue.line}`);
      console.log(`   ${issue.code}\n`);
    });
    if (issues.consoleLog.length > 10) {
      console.log(`   ... and ${issues.consoleLog.length - 10} more\n`);
    }
    console.log('💡 Fix: Replace with logger from @/lib/utils/logger\n');
  }

  // Any type issues
  if (issues.anyType.length > 0) {
    console.log(`\n🟡 Any Type Usage (${issues.anyType.length} found)`);
    console.log('-'.repeat(80));
    issues.anyType.slice(0, 10).forEach(issue => {
      console.log(`📁 ${issue.file}:${issue.line}`);
      console.log(`   ${issue.code}\n`);
    });
    if (issues.anyType.length > 10) {
      console.log(`   ... and ${issues.anyType.length - 10} more\n`);
    }
    console.log('💡 Fix: Replace with specific types\n');
  }

  // Missing error handling
  if (issues.missingErrorHandling.length > 0) {
    console.log(`\n🟠 Missing Error Handling (${issues.missingErrorHandling.length} found)`);
    console.log('-'.repeat(80));
    issues.missingErrorHandling.slice(0, 10).forEach(issue => {
      console.log(`📁 ${issue.file}:${issue.line}`);
      console.log(`   ${issue.code}\n`);
    });
    if (issues.missingErrorHandling.length > 10) {
      console.log(`   ... and ${issues.missingErrorHandling.length - 10} more\n`);
    }
    console.log('💡 Fix: Add try-catch or use handleAsync from @/lib/utils/error-handler\n');
  }

  // Missing return types
  if (issues.noReturnType.length > 0) {
    console.log(`\n🔵 Missing Return Types (${issues.noReturnType.length} found)`);
    console.log('-'.repeat(80));
    issues.noReturnType.slice(0, 10).forEach(issue => {
      console.log(`📁 ${issue.file}:${issue.line}`);
      console.log(`   ${issue.code}\n`);
    });
    if (issues.noReturnType.length > 10) {
      console.log(`   ... and ${issues.noReturnType.length - 10} more\n`);
    }
    console.log('💡 Fix: Add explicit return type annotations\n');
  }

  // TODO comments
  if (issues.todoComments.length > 0) {
    console.log(`\n📝 TODO Comments (${issues.todoComments.length} found)`);
    console.log('-'.repeat(80));
    issues.todoComments.slice(0, 5).forEach(issue => {
      console.log(`📁 ${issue.file}:${issue.line}`);
      console.log(`   ${issue.code}\n`);
    });
    if (issues.todoComments.length > 5) {
      console.log(`   ... and ${issues.todoComments.length - 5} more\n`);
    }
    console.log('💡 Action: Review and create tickets for TODO items\n');
  }

  // Summary
  console.log('\n' + '='.repeat(80));
  console.log('📈 SUMMARY');
  console.log('='.repeat(80));
  const totalIssues = 
    issues.consoleLog.length +
    issues.anyType.length +
    issues.missingErrorHandling.length +
    issues.noReturnType.length;

  console.log(`\nTotal Issues: ${totalIssues}`);
  console.log(`  🔴 Console.log: ${issues.consoleLog.length}`);
  console.log(`  🟡 Any types: ${issues.anyType.length}`);
  console.log(`  🟠 Missing error handling: ${issues.missingErrorHandling.length}`);
  console.log(`  🔵 Missing return types: ${issues.noReturnType.length}`);
  console.log(`  📝 TODO comments: ${issues.todoComments.length}`);

  if (totalIssues === 0) {
    console.log('\n✅ No issues found! Great job!\n');
  } else {
    console.log('\n📚 See docs/CODE_QUALITY_GUIDE.md for best practices\n');
  }

  console.log('='.repeat(80) + '\n');
}

// Main execution
console.log('🔍 Scanning codebase for code quality issues...\n');

const srcDir = path.join(process.cwd(), 'src');
if (fs.existsSync(srcDir)) {
  scanDirectory(srcDir);
}

printReport();
