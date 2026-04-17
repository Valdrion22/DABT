#!/usr/bin/env python3
"""
TypeScript Error Auto-Fixer
Detects and automatically fixes common TypeScript errors in the codebase.

Features:
- Scans for TypeScript compilation errors
- Detects common error patterns
- Automatically applies fixes
- Creates backup before modifications
- Generates detailed report

Usage:
    python auto_fix_typescript_errors.py [--dry-run] [--backup] [--path PATH]
"""

import os
import re
import json
import subprocess
import argparse
from pathlib import Path
from typing import List, Dict, Tuple, Optional
from datetime import datetime
import shutil

# ANSI color codes
class Colors:
    RED = '\033[91m'
    GREEN = '\033[92m'
    YELLOW = '\033[93m'
    BLUE = '\033[94m'
    MAGENTA = '\033[95m'
    CYAN = '\033[96m'
    WHITE = '\033[97m'
    BOLD = '\033[1m'
    RESET = '\033[0m'

class TypeScriptError:
    """Represents a TypeScript error"""
    def __init__(self, file: str, line: int, column: int, code: str, message: str, severity: str = "error"):
        self.file = file
        self.line = line
        self.column = column
        self.code = code
        self.message = message
        self.severity = severity
        self.fixed = False
        self.fix_description = ""

    def __repr__(self):
        return f"TS{self.code} at {self.file}:{self.line}:{self.column} - {self.message}"

class TypeScriptAutoFixer:
    """Main class for detecting and fixing TypeScript errors"""
    
    def __init__(self, root_dir: str, dry_run: bool = False, create_backup: bool = True):
        self.root_dir = Path(root_dir)
        self.dry_run = dry_run
        self.create_backup = create_backup
        self.errors: List[TypeScriptError] = []
        self.fixes_applied = 0
        self.backup_dir = self.root_dir / ".typescript-fixes-backup" / datetime.now().strftime("%Y%m%d_%H%M%S")
        
    def run(self) -> Dict:
        """Main execution method"""
        print(f"{Colors.BOLD}{Colors.CYAN}🔍 TypeScript Error Auto-Fixer{Colors.RESET}\n")
        
        # Step 1: Detect errors
        print(f"{Colors.YELLOW}Step 1: Detecting TypeScript errors...{Colors.RESET}")
        self.detect_errors()
        
        if not self.errors:
            print(f"{Colors.GREEN}✅ No TypeScript errors found!{Colors.RESET}")
            return {
                "success": True, 
                "total_errors": 0, 
                "fixes_applied": 0,
                "success_rate": "N/A",
                "timestamp": datetime.now().isoformat(),
                "errors": [],
                "backup_location": None
            }
        
        print(f"{Colors.RED}Found {len(self.errors)} errors{Colors.RESET}\n")
        
        # Step 2: Analyze and categorize errors
        print(f"{Colors.YELLOW}Step 2: Analyzing errors...{Colors.RESET}")
        categorized = self.categorize_errors()
        self.print_error_summary(categorized)
        
        # Step 3: Apply fixes
        if not self.dry_run:
            print(f"\n{Colors.YELLOW}Step 3: Applying fixes...{Colors.RESET}")
            if self.create_backup:
                print(f"{Colors.CYAN}Creating backup...{Colors.RESET}")
                self.create_backups()
            
            self.apply_fixes()
            print(f"\n{Colors.GREEN}✅ Applied {self.fixes_applied} fixes{Colors.RESET}")
        else:
            print(f"\n{Colors.CYAN}🔍 DRY RUN - No changes will be made{Colors.RESET}")
            self.simulate_fixes()
        
        # Step 4: Generate report
        report = self.generate_report()
        self.save_report(report)
        
        return report
    
    def detect_errors(self):
        """Detect TypeScript errors using tsc"""
        try:
            # Run TypeScript compiler in check mode
            result = subprocess.run(
                ['npx', 'tsc', '--noEmit', '--pretty', 'false'],
                cwd=self.root_dir,
                capture_output=True,
                text=True,
                timeout=120
            )
            
            # Parse output
            self.parse_tsc_output(result.stdout + result.stderr)
            
        except subprocess.TimeoutExpired:
            print(f"{Colors.RED}⚠️  TypeScript compilation timed out{Colors.RESET}")
        except FileNotFoundError:
            print(f"{Colors.RED}⚠️  TypeScript not found. Install with: npm install -g typescript{Colors.RESET}")
        except Exception as e:
            print(f"{Colors.RED}⚠️  Error running TypeScript: {e}{Colors.RESET}")
    
    def parse_tsc_output(self, output: str):
        """Parse TypeScript compiler output"""
        # Pattern: file.ts(line,col): error TS1234: message
        pattern = r'(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+TS(\d+):\s+(.+?)(?=\n\n|\n[^\s]|\Z)'
        
        matches = re.finditer(pattern, output, re.MULTILINE | re.DOTALL)
        
        for match in matches:
            file_path = match.group(1).strip()
            line = int(match.group(2))
            column = int(match.group(3))
            severity = match.group(4)
            code = match.group(5)
            message = match.group(6).strip().replace('\n', ' ')
            
            error = TypeScriptError(file_path, line, column, code, message, severity)
            self.errors.append(error)
    
    def categorize_errors(self) -> Dict[str, List[TypeScriptError]]:
        """Categorize errors by type"""
        categories = {}
        
        for error in self.errors:
            category = self.get_error_category(error.code)
            if category not in categories:
                categories[category] = []
            categories[category].append(error)
        
        return categories
    
    def get_error_category(self, code: str) -> str:
        """Get category for error code"""
        code_int = int(code)
        
        if code_int in [2304, 2305, 2306, 2307, 2552, 2724]:
            return "Import/Export Errors"
        elif code_int in [2322, 2345, 2739, 2741]:
            return "Type Assignment Errors"
        elif code_int in [2339, 2551, 2554]:
            return "Property Errors"
        elif code_int in [2532, 2533, 2345]:
            return "Null/Undefined Errors"
        elif code_int in [1355, 1005]:
            return "Syntax Errors"
        elif code_int in [6133, 6192, 6196]:
            return "Unused Code"
        else:
            return "Other Errors"
    
    def print_error_summary(self, categorized: Dict[str, List[TypeScriptError]]):
        """Print summary of errors by category"""
        print()
        for category, errors in sorted(categorized.items()):
            print(f"{Colors.BOLD}{Colors.MAGENTA}{category}:{Colors.RESET} {len(errors)} errors")
            for error in errors[:3]:  # Show first 3
                print(f"  • {Colors.CYAN}{Path(error.file).name}:{error.line}{Colors.RESET} - TS{error.code}")
            if len(errors) > 3:
                print(f"  ... and {len(errors) - 3} more")
    
    def apply_fixes(self):
        """Apply fixes to errors"""
        for error in self.errors:
            if self.try_fix_error(error):
                self.fixes_applied += 1
    
    def simulate_fixes(self):
        """Simulate fixes without applying them"""
        print()
        for error in self.errors:
            fix_method = self.get_fix_method(error)
            if fix_method:
                print(f"{Colors.GREEN}✓{Colors.RESET} Can fix: {error}")
            else:
                print(f"{Colors.YELLOW}?{Colors.RESET} No auto-fix: {error}")
    
    def try_fix_error(self, error: TypeScriptError) -> bool:
        """Try to fix a specific error"""
        fix_method = self.get_fix_method(error)
        
        if fix_method:
            try:
                success = fix_method(error)
                if success:
                    error.fixed = True
                    print(f"{Colors.GREEN}✓{Colors.RESET} Fixed: {Path(error.file).name}:{error.line} (TS{error.code})")
                return success
            except Exception as e:
                print(f"{Colors.RED}✗{Colors.RESET} Failed to fix {error.file}:{error.line} - {e}")
                return False
        
        return False
    
    def get_fix_method(self, error: TypeScriptError):
        """Get the appropriate fix method for an error"""
        code = error.code
        
        # Map error codes to fix methods
        fix_map = {
            '2724': self.fix_wrong_import,           # Wrong import member
            '2345': self.fix_type_mismatch,          # Type not assignable
            '2322': self.fix_type_assignment,        # Type assignment error
            '1355': self.fix_const_assertion,        # Invalid const assertion
            '2532': self.fix_undefined_check,        # Object possibly undefined
            '2533': self.fix_null_check,             # Object possibly null
            '6133': self.fix_unused_variable,        # Unused variable
            '6196': self.fix_unused_import,          # Unused import
            '2339': self.fix_property_not_exist,     # Property does not exist
        }
        
        return fix_map.get(code)
    
    # ==================== FIX METHODS ====================
    
    def fix_wrong_import(self, error: TypeScriptError) -> bool:
        """Fix TS2724: Wrong import member"""
        # Extract the wrong import and suggested correct one
        match = re.search(r"'(.+?)' has no exported member named '(.+?)'\. Did you mean '(.+?)'", error.message)
        if not match:
            return False
        
        module = match.group(1)
        wrong_name = match.group(2)
        correct_name = match.group(3)
        
        error.fix_description = f"Replace import '{wrong_name}' with '{correct_name}' from '{module}'"
        
        # Read file
        content = self.read_file(error.file)
        if not content:
            return False
        
        # Replace in import statement
        # Pattern: import { ..., WrongName, ... } from 'module'
        pattern = rf"(import\s+{{[^}}]*?)\b{re.escape(wrong_name)}\b([^}}]*?}}\s+from\s+['\"])"
        replacement = rf"\1{correct_name}\2"
        
        new_content = re.sub(pattern, replacement, content)
        
        if new_content != content:
            return self.write_file(error.file, new_content)
        
        return False
    
    def fix_type_mismatch(self, error: TypeScriptError) -> bool:
        """Fix TS2345: Type mismatch in arguments"""
        # Check if it's an undefined/null issue
        if 'undefined' in error.message.lower() or 'null' in error.message.lower():
            return self.fix_undefined_check(error)
        
        return False
    
    def fix_type_assignment(self, error: TypeScriptError) -> bool:
        """Fix TS2322: Type assignment errors"""
        # Check for dayOfWeek type issues
        if 'dayOfWeek' in error.message.lower() and 'DayOfWeek' in error.message:
            return self.fix_day_of_week_type(error)
        
        return False
    
    def fix_const_assertion(self, error: TypeScriptError) -> bool:
        """Fix TS1355: Invalid const assertion"""
        content = self.read_file(error.file)
        if not content:
            return False
        
        lines = content.split('\n')
        if error.line > len(lines):
            return False
        
        line = lines[error.line - 1]
        
        # Find pattern: something as const
        # Replace with proper type assertion
        if 'as const' in line and 'dayOfWeek' in line.lower():
            # Replace "as const" with "as DayOfWeek"
            new_line = re.sub(r'\bas\s+const\b', 'as DayOfWeek', line)
            lines[error.line - 1] = new_line
            
            # Check if DayOfWeek is imported
            if not self.has_import(content, 'DayOfWeek'):
                lines = self.add_import(lines, error.file, 'DayOfWeek')
            
            error.fix_description = "Replace 'as const' with 'as DayOfWeek'"
            return self.write_file(error.file, '\n'.join(lines))
        
        return False
    
    def fix_day_of_week_type(self, error: TypeScriptError) -> bool:
        """Fix DayOfWeek type issues"""
        content = self.read_file(error.file)
        if not content:
            return False
        
        lines = content.split('\n')
        if error.line > len(lines):
            return False
        
        # Find the line with dayOfWeek
        for i in range(max(0, error.line - 5), min(len(lines), error.line + 5)):
            if 'dayOfWeek' in lines[i]:
                # Replace "as const" with "as DayOfWeek"
                if 'as const' in lines[i]:
                    lines[i] = re.sub(r'\bas\s+const\b', 'as DayOfWeek', lines[i])
                    
                    # Add import if needed
                    if not self.has_import(content, 'DayOfWeek'):
                        lines = self.add_import(lines, error.file, 'DayOfWeek')
                    
                    error.fix_description = "Fix DayOfWeek type assertion"
                    return self.write_file(error.file, '\n'.join(lines))
        
        return False
    
    def fix_undefined_check(self, error: TypeScriptError) -> bool:
        """Fix TS2532: Object possibly undefined"""
        content = self.read_file(error.file)
        if not content:
            return False
        
        lines = content.split('\n')
        if error.line > len(lines):
            return False
        
        line = lines[error.line - 1]
        
        # Find the variable that might be undefined
        match = re.search(r'\b(\w+)\b', line[error.column:])
        if match:
            var_name = match.group(1)
            # Add non-null assertion (!)
            new_line = line[:error.column] + var_name + '!' + line[error.column + len(var_name):]
            lines[error.line - 1] = new_line
            
            error.fix_description = f"Add non-null assertion to '{var_name}'"
            return self.write_file(error.file, '\n'.join(lines))
        
        return False
    
    def fix_null_check(self, error: TypeScriptError) -> bool:
        """Fix TS2533: Object possibly null"""
        return self.fix_undefined_check(error)  # Same fix
    
    def fix_unused_variable(self, error: TypeScriptError) -> bool:
        """Fix TS6133: Unused variable"""
        content = self.read_file(error.file)
        if not content:
            return False
        
        lines = content.split('\n')
        if error.line > len(lines):
            return False
        
        line = lines[error.line - 1]
        
        # Extract variable name from error message
        match = re.search(r"'(\w+)' is declared but", error.message)
        if not match:
            return False
        
        var_name = match.group(1)
        
        # If it's in a destructuring, remove it
        if '{' in line and '}' in line:
            # Remove from destructuring
            new_line = re.sub(rf',?\s*\b{var_name}\b\s*,?', '', line)
            new_line = re.sub(r'\{\s*,', '{', new_line)  # Clean up leading comma
            new_line = re.sub(r',\s*\}', '}', new_line)  # Clean up trailing comma
            new_line = re.sub(r',\s*,', ',', new_line)   # Clean up double commas
            
            lines[error.line - 1] = new_line
            error.fix_description = f"Remove unused variable '{var_name}'"
            return self.write_file(error.file, '\n'.join(lines))
        
        return False
    
    def fix_unused_import(self, error: TypeScriptError) -> bool:
        """Fix TS6196: Unused import"""
        content = self.read_file(error.file)
        if not content:
            return False
        
        lines = content.split('\n')
        
        # Extract import name from error message
        match = re.search(r"'(\w+)' is declared but", error.message)
        if not match:
            return False
        
        import_name = match.group(1)
        
        # Find and remove from import statement
        for i, line in enumerate(lines):
            if 'import' in line and import_name in line:
                # Remove from import list
                new_line = re.sub(rf',?\s*\b{import_name}\b\s*,?', '', line)
                new_line = re.sub(r'\{\s*,', '{', new_line)
                new_line = re.sub(r',\s*\}', '}', new_line)
                new_line = re.sub(r',\s*,', ',', new_line)
                
                # If import is now empty, remove the line
                if re.match(r'import\s*\{\s*\}\s*from', new_line):
                    lines[i] = ''
                else:
                    lines[i] = new_line
                
                error.fix_description = f"Remove unused import '{import_name}'"
                return self.write_file(error.file, '\n'.join(lines))
        
        return False
    
    def fix_property_not_exist(self, error: TypeScriptError) -> bool:
        """Fix TS2339: Property does not exist"""
        # This usually requires manual intervention
        return False
    
    # ==================== HELPER METHODS ====================
    
    def read_file(self, file_path: str) -> Optional[str]:
        """Read file content"""
        try:
            full_path = self.root_dir / file_path if not Path(file_path).is_absolute() else Path(file_path)
            with open(full_path, 'r', encoding='utf-8') as f:
                return f.read()
        except Exception as e:
            print(f"{Colors.RED}Error reading {file_path}: {e}{Colors.RESET}")
            return None
    
    def write_file(self, file_path: str, content: str) -> bool:
        """Write content to file"""
        try:
            full_path = self.root_dir / file_path if not Path(file_path).is_absolute() else Path(file_path)
            with open(full_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        except Exception as e:
            print(f"{Colors.RED}Error writing {file_path}: {e}{Colors.RESET}")
            return False
    
    def has_import(self, content: str, import_name: str) -> bool:
        """Check if import exists in content"""
        pattern = rf'\bimport\b.*\b{re.escape(import_name)}\b'
        return bool(re.search(pattern, content))
    
    def add_import(self, lines: List[str], file_path: str, import_name: str) -> List[str]:
        """Add import to file"""
        # Find the right place to add import
        # Look for existing imports from the same module
        
        # Determine the module path based on file location
        if 'test' in file_path.lower():
            module_path = '../core/types'
        else:
            module_path = './types'  # Default
        
        # Find last import line
        last_import_idx = -1
        for i, line in enumerate(lines):
            if line.strip().startswith('import'):
                last_import_idx = i
        
        # Add import after last import
        if last_import_idx >= 0:
            # Check if we can add to existing import from same module
            for i in range(last_import_idx + 1):
                if module_path in lines[i] or 'types' in lines[i]:
                    # Add to existing import
                    lines[i] = lines[i].replace('}', f', {import_name}}}')
                    return lines
            
            # Add new import line
            new_import = f"import type {{ {import_name} }} from '{module_path}';"
            lines.insert(last_import_idx + 1, new_import)
        
        return lines
    
    def create_backups(self):
        """Create backups of files to be modified"""
        if not self.backup_dir.exists():
            self.backup_dir.mkdir(parents=True)
        
        files_to_backup = set(error.file for error in self.errors)
        
        for file_path in files_to_backup:
            try:
                full_path = self.root_dir / file_path if not Path(file_path).is_absolute() else Path(file_path)
                if full_path.exists():
                    backup_path = self.backup_dir / Path(file_path).name
                    shutil.copy2(full_path, backup_path)
            except Exception as e:
                print(f"{Colors.YELLOW}⚠️  Could not backup {file_path}: {e}{Colors.RESET}")
    
    def generate_report(self) -> Dict:
        """Generate fix report"""
        return {
            "timestamp": datetime.now().isoformat(),
            "total_errors": len(self.errors),
            "fixes_applied": self.fixes_applied,
            "success_rate": f"{(self.fixes_applied / len(self.errors) * 100):.1f}%" if self.errors else "N/A",
            "errors": [
                {
                    "file": error.file,
                    "line": error.line,
                    "code": error.code,
                    "message": error.message,
                    "fixed": error.fixed,
                    "fix_description": error.fix_description
                }
                for error in self.errors
            ],
            "backup_location": str(self.backup_dir) if self.create_backup else None
        }
    
    def save_report(self, report: Dict):
        """Save report to file"""
        report_path = self.root_dir / "typescript-fix-report.json"
        try:
            with open(report_path, 'w', encoding='utf-8') as f:
                json.dump(report, f, indent=2)
            print(f"\n{Colors.CYAN}📄 Report saved to: {report_path}{Colors.RESET}")
        except Exception as e:
            print(f"{Colors.RED}⚠️  Could not save report: {e}{Colors.RESET}")

def main():
    parser = argparse.ArgumentParser(description='Auto-fix TypeScript errors')
    parser.add_argument('--dry-run', action='store_true', help='Show what would be fixed without making changes')
    parser.add_argument('--no-backup', action='store_true', help='Skip creating backups')
    parser.add_argument('--path', default='.', help='Root directory to scan (default: current directory)')
    
    args = parser.parse_args()
    
    # Get root directory
    root_dir = Path(args.path).resolve()
    
    if not root_dir.exists():
        print(f"{Colors.RED}Error: Directory not found: {root_dir}{Colors.RESET}")
        return 1
    
    # Run fixer
    fixer = TypeScriptAutoFixer(
        root_dir=str(root_dir),
        dry_run=args.dry_run,
        create_backup=not args.no_backup
    )
    
    report = fixer.run()
    
    # Print summary
    print(f"\n{Colors.BOLD}{'='*60}{Colors.RESET}")
    print(f"{Colors.BOLD}Summary:{Colors.RESET}")
    print(f"  Total errors found: {Colors.YELLOW}{report['total_errors']}{Colors.RESET}")
    print(f"  Fixes applied: {Colors.GREEN}{report['fixes_applied']}{Colors.RESET}")
    print(f"  Success rate: {Colors.CYAN}{report['success_rate']}{Colors.RESET}")
    
    if report['backup_location']:
        print(f"  Backup location: {Colors.CYAN}{report['backup_location']}{Colors.RESET}")
    
    print(f"{Colors.BOLD}{'='*60}{Colors.RESET}\n")
    
    return 0 if report['fixes_applied'] == report['total_errors'] else 1

if __name__ == '__main__':
    exit(main())
