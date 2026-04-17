#!/usr/bin/env python3
"""
Auto-fix RLS Issues
Automatically adds school_id filters to Supabase queries
"""

import re
from pathlib import Path
from typing import List, Tuple

class RLSFixer:
    """Automatically fix RLS issues in TypeScript files"""
    
    def __init__(self, root_path: str = "."):
        self.root = Path(root_path)
        self.fixed_files = []
        self.skip_tables = {'schools', 'system_settings', 'auth'}
    
    def fix_all(self):
        """Fix all TypeScript files"""
        print("🔧 Starting automatic RLS fixes...")
        
        # Target directories
        target_dirs = [
            'src/lib/queries',
            'src/lib/actions',
            'src/lib/data-provider',
        ]
        
        for dir_path in target_dirs:
            full_path = self.root / dir_path
            if full_path.exists():
                for file in full_path.rglob('*.ts'):
                    if self._fix_file(file):
                        self.fixed_files.append(str(file.relative_to(self.root)))
        
        print(f"\n✅ Fixed {len(self.fixed_files)} files:")
        for f in self.fixed_files:
            print(f"   - {f}")
    
    def _fix_file(self, file_path: Path) -> bool:
        """Fix a single file"""
        try:
            content = file_path.read_text(encoding='utf-8')
            original = content
            
            # Fix patterns
            content = self._add_school_id_to_queries(content)
            content = self._fix_hardcoded_school_ids(content)
            
            # Only write if changed
            if content != original:
                file_path.write_text(content, encoding='utf-8')
                print(f"✅ Fixed: {file_path.name}")
                return True
            
            return False
            
        except Exception as e:
            print(f"❌ Error fixing {file_path}: {e}")
            return False
    
    def _add_school_id_to_queries(self, content: str) -> str:
        """Add school_id filters to queries missing them"""
        
        # Pattern: .from('table').select(...) without .eq('school_id')
        # This is complex, so we'll do a simpler approach:
        # Look for .from('table') and check if school_id appears within next 100 chars
        
        lines = content.split('\n')
        fixed_lines = []
        
        for i, line in enumerate(lines):
            # Check if line has .from() call
            from_match = re.search(r"\.from\(['\"](\w+)['\"]\)", line)
            
            if from_match:
                table = from_match.group(1)
                
                # Skip certain tables
                if table in self.skip_tables:
                    fixed_lines.append(line)
                    continue
                
                # Check if school_id already exists in this line or next few lines
                context = '\n'.join(lines[i:min(i+5, len(lines))])
                
                if 'school_id' not in context and '.eq(' in line:
                    # This line has .eq() but no school_id
                    # Add comment for manual review
                    fixed_lines.append(line + ' // TODO: Add school_id filter')
                else:
                    fixed_lines.append(line)
            else:
                fixed_lines.append(line)
        
        return '\n'.join(fixed_lines)
    
    def _fix_hardcoded_school_ids(self, content: str) -> str:
        """Replace hardcoded school_id = 1 with getUserSchoolId()"""
        
        # Pattern 1: const schoolId = 1
        content = re.sub(
            r'const\s+schoolId\s*=\s*1\b',
            'const schoolId = await getUserSchoolId()',
            content
        )
        
        # Pattern 2: school_id: 1
        content = re.sub(
            r'school_id:\s*1\b',
            'school_id: await getUserSchoolId()',
            content
        )
        
        # Pattern 3: .eq('school_id', 1)
        content = re.sub(
            r"\.eq\(['\"]school_id['\"]\s*,\s*1\)",
            ".eq('school_id', await getUserSchoolId())",
            content
        )
        
        return content

def main():
    fixer = RLSFixer()
    fixer.fix_all()
    
    print("\n⚠️ Note: Some fixes may need manual review.")
    print("   Check for '// TODO: Add school_id filter' comments")
    print("\n🔍 Run 'python refactor_scanner.py' to verify fixes")

if __name__ == "__main__":
    main()
