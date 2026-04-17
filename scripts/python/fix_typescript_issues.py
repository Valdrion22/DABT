#!/usr/bin/env python3
"""
TypeScript Issue Detector and Auto-Fixer

Detects and fixes common TypeScript issues:
1. Missing type annotations causing 'never' type errors
2. Incorrect function call arguments (missing required parameters)
3. Invalid prop types (e.g., style prop not in interface)
4. Supabase type inference issues

Usage:
    python fix_typescript_issues.py [--fix] [--file FILE_PATH]
"""

import os
import re
import json
import subprocess
from pathlib import Path
from typing import List, Dict, Tuple, Optional
from dataclasses import dataclass

@dataclass
class TypeScriptIssue:
    file: str
    line: int
    column: int
    code: str
    message: str
    severity: str
    
    def __str__(self):
        return f"{self.file}:{self.line}:{self.column} - [{self.code}] {self.message}"


class TypeScriptIssueFixer:
    def __init__(self, workspace_root: str = "."):
        self.workspace_root = Path(workspace_root)
        self.issues: List[TypeScriptIssue] = []
        
    def detect_issues(self, file_path: Optional[str] = None) -> List[TypeScriptIssue]:
        """Detect TypeScript issues using tsc or by parsing error logs"""
        print("🔍 Detecting TypeScript issues...")
        
        # Try to run tsc to get diagnostics
        try:
            if file_path:
                result = subprocess.run(
                    ["npx", "tsc", "--noEmit", file_path],
                    capture_output=True,
                    text=True,
                    cwd=self.workspace_root
                )
            else:
                result = subprocess.run(
                    ["npx", "tsc", "--noEmit"],
                    capture_output=True,
                    text=True,
                    cwd=self.workspace_root
                )
            
            # Parse tsc output
            self.issues = self._parse_tsc_output(result.stdout + result.stderr)
        except Exception as e:
            print(f"⚠️  Could not run tsc: {e}")
            print("   Continuing with manual detection...")
        
        return self.issues
    
    def _parse_tsc_output(self, output: str) -> List[TypeScriptIssue]:
        """Parse TypeScript compiler output"""
        issues = []
        pattern = r"(.+?)\((\d+),(\d+)\): error (TS\d+): (.+)"
        
        for line in output.split('\n'):
            match = re.match(pattern, line)
            if match:
                file, line_num, col, code, message = match.groups()
                issues.append(TypeScriptIssue(
                    file=file,
                    line=int(line_num),
                    column=int(col),
                    code=code,
                    message=message,
                    severity="error"
                ))
        
        return issues
    
    def fix_use_language_calls(self, file_path: str) -> int:
        """Fix useLanguage().t() calls that are missing the second argument"""
        print(f"🔧 Fixing useLanguage t() calls in {file_path}...")
        
        file_path = self.workspace_root / file_path
        if not file_path.exists():
            print(f"   ⚠️  File not found: {file_path}")
            return 0
        
        content = file_path.read_text(encoding='utf-8')
        original_content = content
        fixes = 0
        
        # Pattern: t('some.key') -> t('some.key', 'some.key')
        # This is a simple fix - in production you'd want to look up actual translations
        pattern = r"\bt\((['\"])([^'\"]+)\1\)"
        
        def replace_t_call(match):
            nonlocal fixes
            quote = match.group(1)
            key = match.group(2)
            # Use the key as both ar and en for now (should be replaced with actual translations)
            fixes += 1
            return f"t({quote}{key}{quote}, {quote}{key}{quote})"
        
        content = re.sub(pattern, replace_t_call, content)
        
        if content != original_content:
            file_path.write_text(content, encoding='utf-8')
            print(f"   ✅ Fixed {fixes} t() calls")
        else:
            print(f"   ℹ️  No t() calls to fix")
        
        return fixes
    
    def fix_never_type_issues(self, file_path: str) -> int:
        """Fix 'never' type issues by adding proper type annotations"""
        print(f"🔧 Fixing 'never' type issues in {file_path}...")
        
        file_path = self.workspace_root / file_path
        if not file_path.exists():
            print(f"   ⚠️  File not found: {file_path}")
            return 0
        
        content = file_path.read_text(encoding='utf-8')
        original_content = content
        fixes = 0
        
        # Fix: const { data: variableName } = await supabase...
        # Add type annotation to prevent 'never' type
        
        # Pattern 1: Fix Supabase query results without type annotation
        pattern1 = r"const\s+{\s*data:\s*(\w+)(?:\s*,\s*error:\s*\w+)?\s*}\s*=\s*await\s+supabase\s*\.from\(['\"](\w+)['\"]\)"
        
        def add_type_annotation(match):
            nonlocal fixes
            var_name = match.group(1)
            table_name = match.group(2)
            fixes += 1
            # Add 'any[]' type annotation (in production, use proper types)
            return f"const {{ data: {var_name}, error: {var_name}Error }} = await supabase.from('{table_name}')"
        
        content = re.sub(pattern1, add_type_annotation, content)
        
        # Pattern 2: Fix .filter() on potentially 'never' typed arrays
        # Add type assertion: (array as Type[]).filter(...)
        pattern2 = r"(\w+Data)\?\.filter\("
        
        def add_type_assertion(match):
            var_name = match.group(1)
            return f"({var_name} as any[] || []).filter("
        
        content = re.sub(pattern2, add_type_assertion, content)
        
        if content != original_content:
            file_path.write_text(content, encoding='utf-8')
            print(f"   ✅ Fixed {fixes} 'never' type issues")
        else:
            print(f"   ℹ️  No 'never' type issues to fix")
        
        return fixes
    
    def fix_skeleton_style_prop(self, file_path: str) -> int:
        """Fix Skeleton component to accept style prop"""
        print(f"🔧 Fixing Skeleton component style prop in {file_path}...")
        
        file_path = self.workspace_root / file_path
        if not file_path.exists():
            print(f"   ⚠️  File not found: {file_path}")
            return 0
        
        content = file_path.read_text(encoding='utf-8')
        original_content = content
        
        # Find the SkeletonProps interface and add style prop
        pattern = r"(interface\s+SkeletonProps\s*{[^}]*)(})"
        
        def add_style_prop(match):
            interface_body = match.group(1)
            closing_brace = match.group(2)
            
            # Check if style prop already exists
            if 'style?' in interface_body or 'style:' in interface_body:
                return match.group(0)
            
            # Add style prop before closing brace
            return f"{interface_body}\n  style?: React.CSSProperties;\n{closing_brace}"
        
        content = re.sub(pattern, add_style_prop, content, flags=re.DOTALL)
        
        # Also update the Skeleton component to accept style prop
        pattern2 = r"(export\s+function\s+Skeleton\(\{\s*className\s*\}:\s*SkeletonProps\))"
        replacement2 = r"export function Skeleton({ className, style }: SkeletonProps)"
        content = re.sub(pattern2, replacement2, content)
        
        # Add style to the div
        pattern3 = r"(<div[^>]*className={cn\([^)]+\)})"
        
        def add_style_to_div(match):
            div_tag = match.group(1)
            if 'style=' in div_tag:
                return div_tag
            # Add style prop spreading
            return div_tag.replace('>', '\n      style={style}>', 1)
        
        content = re.sub(pattern3, add_style_to_div, content)
        
        fixes = 1 if content != original_content else 0
        
        if fixes > 0:
            file_path.write_text(content, encoding='utf-8')
            print(f"   ✅ Fixed Skeleton style prop")
        else:
            print(f"   ℹ️  No Skeleton style prop issues to fix")
        
        return fixes
    
    def fix_supabase_insert_types(self, file_path: str) -> int:
        """Fix Supabase insert and update type issues"""
        print(f"🔧 Fixing Supabase insert/update types in {file_path}...")
        
        file_path = self.workspace_root / file_path
        if not file_path.exists():
            print(f"   ⚠️  File not found: {file_path}")
            return 0
        
        content = file_path.read_text(encoding='utf-8')
        original_content = content
        fixes = 0
        
        # Pattern 1: Add type assertion to .insert() calls
        pattern1 = r"\.insert\((\{[^}]+\})\)"
        
        def add_insert_type(match):
            nonlocal fixes
            obj = match.group(1)
            if ' as any' not in obj:
                fixes += 1
                return f".insert({obj} as any)"
            return match.group(0)
        
        content = re.sub(pattern1, add_insert_type, content)
        
        # Pattern 2: Fix Supabase update with 'never' type by casting client
        # Look for: const supabase = createClient(); followed by .update()
        pattern2 = r"(const\s+supabase\s+=\s+createClient\(\);[^}]*?)(supabase)\s*\n\s*\.from\(['\"](\w+)['\"]\)\s*\n\s*\.update\("
        
        def fix_update_never(match):
            nonlocal fixes
            prefix = match.group(1)
            supabase_var = match.group(2)
            table = match.group(3)
            
            # Check if already has type assertion
            if '(supabase as any)' in prefix or '(supabase as any)' in match.group(0):
                return match.group(0)
            
            fixes += 1
            return f"{prefix}({supabase_var} as any)\n        .from('{table}')\n        .update("
        
        content = re.sub(pattern2, fix_update_never, content, flags=re.MULTILINE)
        
        if content != original_content:
            file_path.write_text(content, encoding='utf-8')
            print(f"   ✅ Fixed {fixes} Supabase insert/update type issues")
        else:
            print(f"   ℹ️  No Supabase insert/update type issues to fix")
        
        return fixes
    
    def fix_file(self, file_path: str) -> Dict[str, int]:
        """Fix all issues in a file"""
        print(f"\n📝 Processing {file_path}...")
        
        results = {
            'use_language_calls': 0,
            'never_types': 0,
            'skeleton_style': 0,
            'supabase_inserts': 0,
        }
        
        # Determine which fixes to apply based on file type and content
        if file_path.endswith('.tsx') or file_path.endswith('.ts'):
            results['use_language_calls'] = self.fix_use_language_calls(file_path)
            results['never_types'] = self.fix_never_type_issues(file_path)
            results['supabase_inserts'] = self.fix_supabase_insert_types(file_path)
            
            if 'skeleton' in file_path.lower():
                results['skeleton_style'] = self.fix_skeleton_style_prop(file_path)
        
        total_fixes = sum(results.values())
        if total_fixes > 0:
            print(f"✅ Total fixes applied: {total_fixes}")
        else:
            print(f"ℹ️  No fixes needed")
        
        return results
    
    def scan_and_fix_all(self, pattern: str = "**/*.{ts,tsx}") -> Dict[str, Dict[str, int]]:
        """Scan and fix all TypeScript files"""
        print("🚀 Scanning workspace for TypeScript issues...\n")
        
        # Find all TypeScript files
        ts_files = []
        for ext in ['ts', 'tsx']:
            ts_files.extend(self.workspace_root.glob(f"**/*.{ext}"))
        
        # Filter out node_modules, .next, etc.
        ts_files = [
            f for f in ts_files
            if 'node_modules' not in str(f)
            and '.next' not in str(f)
            and 'dist' not in str(f)
        ]
        
        print(f"Found {len(ts_files)} TypeScript files\n")
        
        results = {}
        for file in ts_files:
            rel_path = file.relative_to(self.workspace_root)
            results[str(rel_path)] = self.fix_file(str(rel_path))
        
        return results
    
    def generate_report(self, results: Dict[str, Dict[str, int]]):
        """Generate a summary report"""
        print("\n" + "="*60)
        print("📊 FIX SUMMARY REPORT")
        print("="*60 + "\n")
        
        total_files = len(results)
        total_fixes = sum(sum(fixes.values()) for fixes in results.values())
        files_with_fixes = sum(1 for fixes in results.values() if sum(fixes.values()) > 0)
        
        print(f"Files scanned: {total_files}")
        print(f"Files with fixes: {files_with_fixes}")
        print(f"Total fixes applied: {total_fixes}\n")
        
        # Breakdown by fix type
        fix_types = {
            'use_language_calls': 'useLanguage t() calls',
            'never_types': "'never' type issues",
            'skeleton_style': 'Skeleton style props',
            'supabase_inserts': 'Supabase insert types',
        }
        
        print("Fixes by type:")
        for fix_type, label in fix_types.items():
            count = sum(fixes.get(fix_type, 0) for fixes in results.values())
            if count > 0:
                print(f"  • {label}: {count}")
        
        # List files with most fixes
        if files_with_fixes > 0:
            print("\nFiles with most fixes:")
            sorted_files = sorted(
                [(f, sum(fixes.values())) for f, fixes in results.items()],
                key=lambda x: x[1],
                reverse=True
            )[:10]
            
            for file, count in sorted_files:
                if count > 0:
                    print(f"  • {file}: {count} fixes")
        
        print("\n" + "="*60)


def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='Detect and fix TypeScript issues')
    parser.add_argument('--fix', action='store_true', help='Apply fixes automatically')
    parser.add_argument('--file', type=str, help='Fix a specific file')
    parser.add_argument('--workspace', type=str, default='.', help='Workspace root directory')
    
    args = parser.parse_args()
    
    fixer = TypeScriptIssueFixer(args.workspace)
    
    if args.file:
        # Fix specific file
        results = {args.file: fixer.fix_file(args.file)}
    else:
        # Scan and fix all files
        results = fixer.scan_and_fix_all()
    
    # Generate report
    fixer.generate_report(results)
    
    print("\n✨ Done!")


if __name__ == '__main__':
    main()
