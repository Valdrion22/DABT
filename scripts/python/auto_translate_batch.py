#!/usr/bin/env python3
"""
Batch convert files to use translation system
Automatically adds useTranslation hook and converts hardcoded text
"""

import os
import re
from pathlib import Path

# Translation mapping for common patterns
TRANSLATION_MAP = {
    # Common UI
    'Loading...': "t('common.loading')",
    'Save': "t('common.save')",
    'Cancel': "t('common.cancel')",
    'Delete': "t('common.delete')",
    'Edit': "t('common.edit')",
    'Add': "t('common.add')",
    'Search': "t('common.search')",
    'Filter': "t('common.filter')",
    'Back': "t('common.back')",
    'Next': "t('common.next')",
    'Close': "t('common.close')",
    'View All': "t('common.viewAll')",
    
    # Student
    'Student': "t('student.student')",
    'Students': "t('student.students')",
    'Grade': "t('student.grade')",
    'Section': "t('student.section')",
    'Active': "t('student.active')",
    
    # Attendance
    'Attendance': "t('attendance.attendance')",
    'Present': "t('attendance.present')",
    'Absent': "t('attendance.absent')",
    'Late': "t('attendance.late')",
    
    # Behavior
    'Behavior': "t('behavior.behavior')",
    'Incident': "t('behavior.incident')",
    'Positive': "t('behavior.positive')",
    'Negative': "t('behavior.negative')",
    
    # Dashboard
    'Dashboard': "t('dashboard.dashboard')",
    'Overview': "t('dashboard.overview')",
    'Statistics': "t('dashboard.statistics')",
    'Reports': "t('dashboard.reports')",
    'Settings': "t('dashboard.settings')",
    
    # Actions
    'Refresh': "t('actions.refresh')",
    'Export': "t('actions.export')",
    'Print': "t('actions.print')",
    'Continue': "t('actions.continue')",
    
    # Status
    'Pending': "t('exits.pending')",
    'Approved': "t('exits.approved')",
    'Rejected': "t('exits.rejected')",
    'Completed': "t('principal.completed')",
    
    # Time
    'Today': "t('time.today')",
    'Yesterday': "t('time.yesterday')",
    'This Week': "t('time.thisWeek')",
    'This Month': "t('time.thisMonth')",
}

def add_translation_import(content: str) -> str:
    """Add useTranslation import if not present"""
    if 'useTranslation' in content:
        return content
    
    # Find the last import statement
    import_pattern = r"(import .+ from .+;)\n"
    imports = list(re.finditer(import_pattern, content))
    
    if imports:
        last_import = imports[-1]
        insert_pos = last_import.end()
        translation_import = "import { useTranslation } from '@/lib/i18n/use-translation';\n"
        content = content[:insert_pos] + translation_import + content[insert_pos:]
    
    return content

def add_translation_hook(content: str) -> str:
    """Add useTranslation hook to component"""
    if "const { t" in content or "const {t" in content:
        return content
    
    # Find component function
    component_pattern = r"(export (?:default )?function \w+\([^)]*\) \{)"
    match = re.search(component_pattern, content)
    
    if match:
        insert_pos = match.end()
        hook_code = "\n  const { t, language } = useTranslation();\n"
        content = content[:insert_pos] + hook_code + content[insert_pos:]
    
    return content

def convert_hardcoded_text(content: str) -> str:
    """Convert hardcoded text to use translation keys"""
    for english_text, translation_call in TRANSLATION_MAP.items():
        # Pattern 1: JSX text
        pattern1 = f">{english_text}<"
        replacement1 = f">{{{translation_call}}}<"
        content = content.replace(pattern1, replacement1)
        
        # Pattern 2: String literals
        pattern2 = f'"{english_text}"'
        content = content.replace(pattern2, translation_call)
        
        pattern3 = f"'{english_text}'"
        content = content.replace(pattern3, translation_call)
    
    return content

def process_file(filepath: str) -> bool:
    """Process a single file"""
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Step 1: Add import
        content = add_translation_import(content)
        
        # Step 2: Add hook
        content = add_translation_hook(content)
        
        # Step 3: Convert text
        content = convert_hardcoded_text(content)
        
        # Only write if changed
        if content != original_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        
        return False
        
    except Exception as e:
        print(f"Error processing {filepath}: {e}")
        return False

def main():
    """Main function"""
    print("🔄 Batch Translation Converter\n")
    
    # Priority files from scan
    priority_files = [
        'src/app/dashboard/behavior/behavior-client.tsx',
        'src/components/principal/tabs/analytics-tab.tsx',
        'src/components/principal/tabs/students-tab.tsx',
        'src/components/principal/tabs/teachers-tab.tsx',
        'src/app/dashboard/students/students-client.tsx',
        'src/features/behavior/components/behavior-wizard.tsx',
    ]
    
    converted = 0
    skipped = 0
    
    for filepath in priority_files:
        if os.path.exists(filepath):
            print(f"Processing: {filepath}")
            if process_file(filepath):
                print(f"  ✅ Converted")
                converted += 1
            else:
                print(f"  ⏭️  Skipped (no changes)")
                skipped += 1
        else:
            print(f"  ❌ File not found")
            skipped += 1
    
    print(f"\n📊 Summary:")
    print(f"  Converted: {converted}")
    print(f"  Skipped: {skipped}")

if __name__ == '__main__':
    main()
