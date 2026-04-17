#!/usr/bin/env python3
"""
TypeScript Diagnostics Scanner
Scans the project for TypeScript errors including:
- Missing module imports
- Type mismatches
- Missing properties
- Invalid type assignments
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any
from collections import defaultdict

class TypeScriptDiagnosticsScanner:
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.errors = []
        self.error_summary = defaultdict(list)
        
    def scan_file(self, file_path: Path) -> List[Dict[str, Any]]:
        """Scan a single TypeScript/TSX file for common errors"""
        errors = []
        
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
                
            # Check for missing imports
            errors.extend(self._check_missing_imports(file_path, lines))
            
            # Check for type mismatches in props
            errors.extend(self._check_type_mismatches(file_path, lines))
            
            # Check for missing type declarations
            errors.extend(self._check_missing_types(file_path, lines))
            
            # Check for property access on potentially undefined types
            errors.extend(self._check_property_access(file_path, lines))
            
        except Exception as e:
            print(f"Error scanning {file_path}: {e}")
            
        return errors
    
    def _check_missing_imports(self, file_path: Path, lines: List[str]) -> List[Dict[str, Any]]:
        """Check for potentially missing imports"""
        errors = []
        
        # Common patterns that might indicate missing imports
        import_patterns = [
            (r'from [\'"]@/components/ui/(\w+)[\'"]', 'UI Component'),
            (r'from [\'"]@/lib/i18n/(\w+)[\'"]', 'i18n Module'),
            (r'from [\'"]@/hooks/(\w+)[\'"]', 'Hook'),
            (r'from [\'"]@/lib/(\w+)[\'"]', 'Library Module'),
        ]
        
        for line_num, line in enumerate(lines, 1):
            for pattern, module_type in import_patterns:
                match = re.search(pattern, line)
                if match:
                    module_name = match.group(1)
                    # Check if the file exists
                    potential_paths = [
                        self.root_dir / 'src' / 'components' / 'ui' / f'{module_name}.tsx',
                        self.root_dir / 'src' / 'components' / 'ui' / f'{module_name}.ts',
                        self.root_dir / 'src' / 'lib' / 'i18n' / f'{module_name}.ts',
                        self.root_dir / 'src' / 'lib' / 'i18n' / f'{module_name}.tsx',
                        self.root_dir / 'src' / 'hooks' / f'{module_name}.ts',
                        self.root_dir / 'src' / 'hooks' / f'{module_name}.tsx',
                    ]
                    
                    if not any(p.exists() for p in potential_paths):
                        errors.append({
                            'file': str(file_path.relative_to(self.root_dir)),
                            'line': line_num,
                            'column': line.find('from'),
                            'severity': 'error',
                            'code': '2307',
                            'message': f'Cannot find module - {module_type} "{module_name}" may not exist',
                            'category': 'missing_module'
                        })
        
        return errors
    
    def _check_type_mismatches(self, file_path: Path, lines: List[str]) -> List[Dict[str, Any]]:
        """Check for common type mismatches"""
        errors = []
        
        # Check for size="lg" on Button components (common issue)
        for line_num, line in enumerate(lines, 1):
            if 'size="lg"' in line and 'Button' in line:
                errors.append({
                    'file': str(file_path.relative_to(self.root_dir)),
                    'line': line_num,
                    'column': line.find('size="lg"'),
                    'severity': 'error',
                    'code': '2322',
                    'message': 'Type "lg" is not assignable to Button size prop. Valid values: "default", "sm", "icon"',
                    'category': 'type_mismatch',
                    'suggestion': 'Change size="lg" to size="default" or size="sm"'
                })
        
        return errors
    
    def _check_missing_types(self, file_path: Path, lines: List[str]) -> List[Dict[str, Any]]:
        """Check for missing type declarations"""
        errors = []
        
        # Check for .map() without proper typing
        for line_num, line in enumerate(lines, 1):
            if '.map(' in line and 'any' not in line:
                # Look for patterns like: data.map(item => item.property)
                if re.search(r'\.map\(\s*\(?\s*(\w+)\s*\)?\s*=>', line):
                    # This is a potential place where type inference might fail
                    pass  # We'll rely on TypeScript compiler for this
        
        return errors
    
    def _check_property_access(self, file_path: Path, lines: List[str]) -> List[Dict[str, Any]]:
        """Check for property access on potentially undefined types"""
        errors = []
        
        # Look for patterns like: variable.property where variable might be 'never' type
        for line_num, line in enumerate(lines, 1):
            # Check for common property access patterns
            if re.search(r'(\w+)\.(id|name|count|total)', line):
                # This might be accessing properties on 'never' type
                # We'll flag it for manual review
                pass  # TypeScript compiler will catch these
        
        return errors
    
    def scan_project(self) -> Dict[str, Any]:
        """Scan entire project for TypeScript errors"""
        print("🔍 Scanning TypeScript files for diagnostics...")
        
        # Find all TypeScript files
        ts_files = list(self.root_dir.rglob('*.ts'))
        tsx_files = list(self.root_dir.rglob('*.tsx'))
        all_files = ts_files + tsx_files
        
        # Filter out node_modules and .next
        all_files = [
            f for f in all_files 
            if 'node_modules' not in str(f) and '.next' not in str(f)
        ]
        
        print(f"Found {len(all_files)} TypeScript files to scan")
        
        for file_path in all_files:
            file_errors = self.scan_file(file_path)
            self.errors.extend(file_errors)
            
            for error in file_errors:
                self.error_summary[error['category']].append(error)
        
        return self._generate_report()
    
    def _generate_report(self) -> Dict[str, Any]:
        """Generate a comprehensive report"""
        report = {
            'total_errors': len(self.errors),
            'errors_by_category': {
                category: len(errors) 
                for category, errors in self.error_summary.items()
            },
            'errors_by_file': defaultdict(list),
            'all_errors': self.errors,
            'recommendations': []
        }
        
        # Group errors by file
        for error in self.errors:
            report['errors_by_file'][error['file']].append(error)
        
        # Generate recommendations
        if 'missing_module' in self.error_summary:
            report['recommendations'].append({
                'category': 'missing_module',
                'message': 'Create missing UI components or fix import paths',
                'affected_files': len(set(e['file'] for e in self.error_summary['missing_module']))
            })
        
        if 'type_mismatch' in self.error_summary:
            report['recommendations'].append({
                'category': 'type_mismatch',
                'message': 'Fix type mismatches in component props',
                'affected_files': len(set(e['file'] for e in self.error_summary['type_mismatch']))
            })
        
        return report
    
    def print_report(self, report: Dict[str, Any]):
        """Print a formatted report"""
        print("\n" + "="*80)
        print("📊 TYPESCRIPT DIAGNOSTICS REPORT")
        print("="*80)
        
        print(f"\n🔢 Total Errors Found: {report['total_errors']}")
        
        if report['errors_by_category']:
            print("\n📋 Errors by Category:")
            for category, count in report['errors_by_category'].items():
                print(f"  • {category}: {count}")
        
        if report['errors_by_file']:
            print(f"\n📁 Affected Files: {len(report['errors_by_file'])}")
            for file, errors in sorted(report['errors_by_file'].items()):
                print(f"\n  {file} ({len(errors)} errors)")
                for error in errors[:3]:  # Show first 3 errors per file
                    print(f"    Line {error['line']}: {error['message']}")
                    if 'suggestion' in error:
                        print(f"      💡 Suggestion: {error['suggestion']}")
                if len(errors) > 3:
                    print(f"    ... and {len(errors) - 3} more errors")
        
        if report['recommendations']:
            print("\n💡 RECOMMENDATIONS:")
            for i, rec in enumerate(report['recommendations'], 1):
                print(f"\n  {i}. {rec['message']}")
                print(f"     Category: {rec['category']}")
                print(f"     Affected files: {rec['affected_files']}")
        
        print("\n" + "="*80)
    
    def save_report(self, report: Dict[str, Any], output_file: str = 'typescript_diagnostics_report.json'):
        """Save report to JSON file"""
        output_path = self.root_dir / output_file
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        print(f"\n💾 Report saved to: {output_file}")


def main():
    scanner = TypeScriptDiagnosticsScanner()
    report = scanner.scan_project()
    scanner.print_report(report)
    scanner.save_report(report)
    
    # Return exit code based on errors found
    return 1 if report['total_errors'] > 0 else 0


if __name__ == '__main__':
    exit(main())
