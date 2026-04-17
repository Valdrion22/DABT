#!/usr/bin/env python3
"""
Scan for hardcoded English text in TSX/TS files
Helps identify components that need translation
"""

import os
import re
from pathlib import Path
from typing import List, Dict, Set

# Directories to scan
SCAN_DIRS = [
    'src/app',
    'src/components',
    'src/features',
]

# Files to skip
SKIP_FILES = {
    'translations.ts',
    'use-translation.ts',
    'use-language.ts',
    'language-provider.tsx',
    'language-chooser.tsx',
}

# Patterns to find hardcoded English text
PATTERNS = [
    # Text in JSX tags
    r'>\s*([A-Z][a-zA-Z\s]{2,})\s*<',
    # Button/label text
    r'(aria-label|placeholder|title)=["\']([A-Z][a-zA-Z\s]{3,})["\']',
    # String literals that look like UI text
    r'["\']([A-Z][a-zA-Z\s]{3,})["\']',
]

def should_skip_file(filepath: str) -> bool:
    """Check if file should be skipped"""
    filename = os.path.basename(filepath)
    return filename in SKIP_FILES

def extract_hardcoded_text(content: str, filepath: str) -> List[Dict]:
    """Extract hardcoded English text from file content"""
    findings = []
    lines = content.split('\n')
    
    for line_num, line in enumerate(lines, 1):
        # Skip comments
        if '//' in line or '/*' in line or '*/' in line:
            continue
            
        # Skip import statements
        if line.strip().startswith('import '):
            continue
            
        # Skip if line already uses translation
        if 't(' in line or 'useTranslation' in line:
            continue
        
        # Check for hardcoded text patterns
        # Pattern 1: Text between JSX tags
        jsx_matches = re.finditer(r'>([A-Z][a-zA-Z\s&\',]{2,})<', line)
        for match in jsx_matches:
            text = match.group(1).strip()
            if len(text) > 2 and not text.startswith('{'):
                findings.append({
                    'file': filepath,
                    'line': line_num,
                    'text': text,
                    'context': line.strip()[:80]
                })
        
        # Pattern 2: Attributes with text
        attr_matches = re.finditer(r'(aria-label|placeholder|title|alt)=["\']([A-Z][a-zA-Z\s]{3,})["\']', line)
        for match in attr_matches:
            attr_name = match.group(1)
            text = match.group(2).strip()
            findings.append({
                'file': filepath,
                'line': line_num,
                'text': f'{attr_name}: {text}',
                'context': line.strip()[:80]
            })
    
    return findings

def scan_directory(base_dir: str) -> Dict[str, List[Dict]]:
    """Scan directory for hardcoded text"""
    results = {}
    
    for root, dirs, files in os.walk(base_dir):
        # Skip node_modules and .next
        dirs[:] = [d for d in dirs if d not in ['node_modules', '.next', 'dist', 'build']]
        
        for file in files:
            if not (file.endswith('.tsx') or file.endswith('.ts')):
                continue
                
            filepath = os.path.join(root, file)
            
            if should_skip_file(filepath):
                continue
            
            try:
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                    
                findings = extract_hardcoded_text(content, filepath)
                
                if findings:
                    results[filepath] = findings
                    
            except Exception as e:
                print(f"Error reading {filepath}: {e}")
    
    return results

def main():
    """Main function"""
    print("🔍 Scanning for hardcoded English text...\n")
    
    all_results = {}
    
    for scan_dir in SCAN_DIRS:
        if os.path.exists(scan_dir):
            print(f"📁 Scanning {scan_dir}...")
            results = scan_directory(scan_dir)
            all_results.update(results)
    
    # Sort by number of findings
    sorted_files = sorted(all_results.items(), key=lambda x: len(x[1]), reverse=True)
    
    print(f"\n📊 SUMMARY")
    print(f"=" * 80)
    print(f"Total files with hardcoded text: {len(sorted_files)}")
    print(f"Total findings: {sum(len(findings) for findings in all_results.values())}")
    print()
    
    # Group by directory
    by_directory = {}
    for filepath, findings in sorted_files:
        dir_name = os.path.dirname(filepath)
        if dir_name not in by_directory:
            by_directory[dir_name] = []
        by_directory[dir_name].append((filepath, findings))
    
    print(f"\n📂 BY DIRECTORY")
    print(f"=" * 80)
    for dir_name in sorted(by_directory.keys()):
        files = by_directory[dir_name]
        total_findings = sum(len(findings) for _, findings in files)
        print(f"\n{dir_name}/")
        print(f"  Files: {len(files)}, Findings: {total_findings}")
        for filepath, findings in files[:5]:  # Show top 5 files per directory
            filename = os.path.basename(filepath)
            print(f"    • {filename}: {len(findings)} issues")
    
    # Show top 20 files needing translation
    print(f"\n🔥 TOP 20 FILES NEEDING TRANSLATION")
    print(f"=" * 80)
    for i, (filepath, findings) in enumerate(sorted_files[:20], 1):
        rel_path = filepath.replace('\\', '/')
        print(f"\n{i}. {rel_path}")
        print(f"   Issues: {len(findings)}")
        
        # Show first 3 examples
        for finding in findings[:3]:
            print(f"   Line {finding['line']}: {finding['text']}")
    
    # Save detailed report
    report_path = 'docs/HARDCODED_TEXT_REPORT.md'
    with open(report_path, 'w', encoding='utf-8') as f:
        f.write("# Hardcoded Text Report\n\n")
        f.write(f"Generated: {os.popen('date').read().strip()}\n\n")
        f.write(f"## Summary\n\n")
        f.write(f"- Total files: {len(sorted_files)}\n")
        f.write(f"- Total findings: {sum(len(findings) for findings in all_results.values())}\n\n")
        
        f.write(f"## Files by Priority\n\n")
        for i, (filepath, findings) in enumerate(sorted_files, 1):
            rel_path = filepath.replace('\\', '/')
            f.write(f"### {i}. `{rel_path}`\n\n")
            f.write(f"**Issues: {len(findings)}**\n\n")
            
            for finding in findings[:10]:  # Show first 10
                f.write(f"- Line {finding['line']}: `{finding['text']}`\n")
                f.write(f"  ```\n  {finding['context']}\n  ```\n\n")
            
            if len(findings) > 10:
                f.write(f"... and {len(findings) - 10} more\n\n")
    
    print(f"\n✅ Detailed report saved to: {report_path}")

if __name__ == '__main__':
    main()
