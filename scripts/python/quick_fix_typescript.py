#!/usr/bin/env python3
"""
Quick TypeScript Error Fixer
A simpler version that reads TypeScript errors from a JSON file and fixes them.

Usage:
    1. First, get diagnostics: python scan_typescript_diagnostics.py --json > errors.json
    2. Then fix: python quick_fix_typescript.py errors.json
    
    Or use directly with error list:
    python quick_fix_typescript.py --errors '[{"file":"test.ts","line":10,"code":"2724","message":"..."}]'
"""

import json
import re
import sys
import argparse
from pathlib import Path
from typing import List, Dict, Optional
import shutil
from datetime import datetime

class QuickFixer:
    """Quick fixer for TypeScript errors"""
    
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.fixes_applied = 0
        
    def fix_errors_from_json(self, json_data: List[Dict]) -> int:
        """Fix errors from JSON data"""
        print(f"🔧 Fixing {len(json_data)} errors...\n")
        
        for error in json_data:
            if self.fix_error(error):
                self.fixes_applied += 1
                print(f"✓ Fixed: {error['file']}:{error['line']} (TS{error['code']})")
            else:
                print(f"✗ Could not fix: {error['file']}:{error['line']} (TS{error['code']})")
        
        print(f"\n✅ Applied {self.fixes_applied}/{len(json_data)} fixes")
        return self.fixes_applied
    
    def fix_error(self, error: Dict) -> bool:
        """Fix a single error"""
        code = str(error.get('code', ''))
        
        # Route to appropriate fix method
        if code == '2724':
            return self.fix_wrong_import(error)
        elif code == '2345' and 'undefined' in error.get('message', '').lower():
            return self.fix_undefined_param(error)
        elif code == '1355':
            return self.fix_const_assertion(error)
        elif code == '2322' and 'dayOfWeek' in error.get('message', ''):
            return self.fix_day_of_week(error)
        elif code == '6133' or code == '6196':
            return self.fix_unused_import(error)
        
        return False
    
    def fix_wrong_import(self, error: Dict) -> bool:
        """Fix wrong import member"""
        message = error.get('message', '')
        match = re.search(r"'(.+?)' has no exported member named '(.+?)'\. Did you mean '(.+?)'", message)
        
        if not match:
            return False
        
        wrong_name = match.group(2)
        correct_name = match.group(3)
        
        content = self.read_file(error['file'])
        if not content:
            return False
        
        # Replace in import
        new_content = re.sub(
            rf'\b{re.escape(wrong_name)}\b',
            correct_name,
            content,
            count=1
        )
        
        return self.write_file(error['file'], new_content)
    
    def fix_undefined_param(self, error: Dict) -> bool:
        """Fix undefined parameter by adding non-null assertion"""
        content = self.read_file(error['file'])
        if not content:
            return False
        
        lines = content.split('\n')
        line_idx = error['line'] - 1
        
        if line_idx >= len(lines):
            return False
        
        line = lines[line_idx]
        col = error.get('column', 0)
        
        # Find variable name at column
        match = re.search(r'\b(\w+)\b', line[col:])
        if match:
            var_name = match.group(1)
            # Add ! after variable
            lines[line_idx] = line[:col] + var_name + '!' + line[col + len(var_name):]
            return self.write_file(error['file'], '\n'.join(lines))
        
        return False
    
    def fix_const_assertion(self, error: Dict) -> bool:
        """Fix invalid const assertion"""
        content = self.read_file(error['file'])
        if not content:
            return False
        
        lines = content.split('\n')
        line_idx = error['line'] - 1
        
        if line_idx >= len(lines):
            return False
        
        line = lines[line_idx]
        
        if 'as const' in line and 'dayOfWeek' in line.lower():
            lines[line_idx] = re.sub(r'\bas\s+const\b', 'as DayOfWeek', line)
            
            # Add import if needed
            if 'DayOfWeek' not in content:
                lines = self.add_import(lines, 'DayOfWeek', '../core/types')
            
            return self.write_file(error['file'], '\n'.join(lines))
        
        return False
    
    def fix_day_of_week(self, error: Dict) -> bool:
        """Fix DayOfWeek type issues"""
        return self.fix_const_assertion(error)
    
    def fix_unused_import(self, error: Dict) -> bool:
        """Fix unused import or variable"""
        message = error.get('message', '')
        match = re.search(r"'(\w+)' is declared but", message)
        
        if not match:
            return False
        
        unused_name = match.group(1)
        
        content = self.read_file(error['file'])
        if not content:
            return False
        
        lines = content.split('\n')
        
        # Find and remove from import
        for i, line in enumerate(lines):
            if 'import' in line and unused_name in line:
                new_line = re.sub(rf',?\s*\b{unused_name}\b\s*,?', '', line)
                new_line = re.sub(r'\{\s*,', '{', new_line)
                new_line = re.sub(r',\s*\}', '}', new_line)
                new_line = re.sub(r',\s*,', ',', new_line)
                
                # Remove line if import is empty
                if re.match(r'import\s*\{\s*\}\s*from', new_line):
                    lines[i] = ''
                else:
                    lines[i] = new_line
                
                return self.write_file(error['file'], '\n'.join(lines))
        
        return False
    
    def add_import(self, lines: List[str], import_name: str, module: str) -> List[str]:
        """Add import to file"""
        # Find last import
        last_import = -1
        for i, line in enumerate(lines):
            if line.strip().startswith('import'):
                last_import = i
        
        if last_import >= 0:
            # Check if we can add to existing import
            for i in range(last_import + 1):
                if module in lines[i] or 'types' in lines[i]:
                    lines[i] = lines[i].replace('}', f', {import_name}}}')
                    return lines
            
            # Add new import
            new_import = f"import type {{ {import_name} }} from '{module}';"
            lines.insert(last_import + 1, new_import)
        
        return lines
    
    def read_file(self, file_path: str) -> Optional[str]:
        """Read file"""
        try:
            full_path = self.root_dir / file_path
            with open(full_path, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            print(f"Error reading {file_path}: {e}")
            return None
    
    def write_file(self, file_path: str, content: str) -> bool:
        """Write file"""
        try:
            full_path = self.root_dir / file_path
            with open(full_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        except Exception as e:
            print(f"Error writing {file_path}: {e}")
            return False

def main():
    parser = argparse.ArgumentParser(description='Quick TypeScript error fixer')
    parser.add_argument('input', nargs='?', help='JSON file with errors or "-" for stdin')
    parser.add_argument('--errors', help='JSON string with errors')
    parser.add_argument('--path', default='.', help='Root directory')
    
    args = parser.parse_args()
    
    # Get errors
    errors = []
    
    if args.errors:
        errors = json.loads(args.errors)
    elif args.input:
        if args.input == '-':
            errors = json.load(sys.stdin)
        else:
            with open(args.input, 'r') as f:
                errors = json.load(f)
    else:
        print("Error: Provide errors via --errors, file, or stdin")
        return 1
    
    # Fix errors
    fixer = QuickFixer(args.path)
    fixed = fixer.fix_errors_from_json(errors)
    
    return 0 if fixed > 0 else 1

if __name__ == '__main__':
    exit(main())
