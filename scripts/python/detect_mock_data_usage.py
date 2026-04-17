#!/usr/bin/env python3
"""
Mock Data & Fake API Detector
Scans the codebase to find pages and components using mock/fake data instead of Supabase API.
Similar to behavior tracking implementation.
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Set
from dataclasses import dataclass, asdict

@dataclass
class MockDataUsage:
    file_path: str
    line_number: int
    mock_type: str  # 'mock_data', 'fake_api', 'hardcoded_array', 'local_state_only'
    code_snippet: str
    severity: str  # 'high', 'medium', 'low'
    suggestion: str

class MockDataDetector:
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.results: List[MockDataUsage] = []
        
        # Patterns that indicate mock data usage
        self.mock_patterns = {
            'mock_data': [
                r'import.*mockData',
                r'from.*mock-data',
                r'from.*mockData',
                r'import.*fake.*data',
                r'const\s+\w+\s*=\s*\[.*\]\s*//.*mock',
                r'//.*TODO.*replace.*mock',
                r'//.*FIXME.*mock.*data',
            ],
            'fake_api': [
                r'fetch\([\'"]\/api\/fake',
                r'axios\([\'"]\/fake',
                r'//.*fake.*api',
                r'//.*mock.*api',
                r'setTimeout.*fake.*response',
                r'Promise\.resolve\(.*\).*//.*mock',
            ],
            'hardcoded_array': [
                r'const\s+\w+\s*:\s*\w+\[\]\s*=\s*\[\s*\{',
                r'const\s+\w+\s*=\s*\[\s*\{\s*id:',
                r'useState\(\[\s*\{.*id:.*name:',
            ],
            'local_state_only': [
                r'useState\(.*\[\].*\).*//.*no.*api',
                r'useState.*//.*temporary',
                r'useState.*//.*placeholder',
            ]
        }
        
        # Patterns that indicate proper Supabase usage (to exclude false positives)
        self.supabase_patterns = [
            r'from.*supabase',
            r'import.*supabase',
            r'createClient',
            r'\.from\([\'"]',
            r'\.select\(',
            r'\.insert\(',
            r'\.update\(',
            r'\.delete\(',
            r'supabase\.',
            r'useSupabase',
            r'getSupabase',
        ]
        
        # Files/directories to skip
        self.skip_patterns = [
            'node_modules',
            '.next',
            '.git',
            'dist',
            'build',
            '__pycache__',
            '.pytest_cache',
            'coverage',
            '.vscode',
            '.kiro',
            'scripts/python',  # Don't scan Python scripts
        ]
        
        # File extensions to scan
        self.scan_extensions = {'.tsx', '.ts', '.jsx', '.js'}

    def should_skip(self, path: Path) -> bool:
        """Check if path should be skipped."""
        path_str = str(path)
        return any(skip in path_str for skip in self.skip_patterns)

    def has_supabase_usage(self, content: str) -> bool:
        """Check if file uses Supabase API."""
        for pattern in self.supabase_patterns:
            if re.search(pattern, content, re.IGNORECASE):
                return True
        return False

    def detect_mock_usage(self, file_path: Path, content: str) -> List[MockDataUsage]:
        """Detect mock data usage in a file."""
        usages = []
        lines = content.split('\n')
        
        # Check if file has Supabase usage
        has_supabase = self.has_supabase_usage(content)
        
        for mock_type, patterns in self.mock_patterns.items():
            for pattern in patterns:
                for match in re.finditer(pattern, content, re.IGNORECASE | re.MULTILINE):
                    line_num = content[:match.start()].count('\n') + 1
                    
                    # Get context (3 lines around the match)
                    start_line = max(0, line_num - 2)
                    end_line = min(len(lines), line_num + 2)
                    snippet = '\n'.join(lines[start_line:end_line])
                    
                    # Determine severity
                    severity = self._determine_severity(mock_type, has_supabase, snippet)
                    
                    # Generate suggestion
                    suggestion = self._generate_suggestion(mock_type, file_path)
                    
                    usages.append(MockDataUsage(
                        file_path=str(file_path.relative_to(self.root_dir)),
                        line_number=line_num,
                        mock_type=mock_type,
                        code_snippet=snippet.strip(),
                        severity=severity,
                        suggestion=suggestion
                    ))
        
        return usages

    def _determine_severity(self, mock_type: str, has_supabase: bool, snippet: str) -> str:
        """Determine severity of mock data usage."""
        # If file already has Supabase, mock data is likely temporary - medium severity
        if has_supabase:
            return 'medium'
        
        # Check for TODO/FIXME comments indicating known issue
        if re.search(r'//.*TODO|FIXME', snippet, re.IGNORECASE):
            return 'high'
        
        # Fake API calls are high priority to replace
        if mock_type == 'fake_api':
            return 'high'
        
        # Mock data imports are high priority
        if mock_type == 'mock_data':
            return 'high'
        
        # Hardcoded arrays might be legitimate constants
        if mock_type == 'hardcoded_array':
            return 'medium'
        
        return 'low'

    def _generate_suggestion(self, mock_type: str, file_path: Path) -> str:
        """Generate suggestion for fixing mock data usage."""
        suggestions = {
            'mock_data': 'Replace mock data import with Supabase query. See src/lib/api/server/queries/ for examples.',
            'fake_api': 'Replace fake API call with actual Supabase API endpoint. Use createClient() from @/lib/supabase/client.',
            'hardcoded_array': 'Consider fetching data from Supabase instead of hardcoded array. Check if this should be dynamic data.',
            'local_state_only': 'Verify if this state should be populated from Supabase API instead of local-only state.',
        }
        
        base_suggestion = suggestions.get(mock_type, 'Replace with Supabase API call.')
        
        # Add specific guidance based on file location
        if 'dashboard' in str(file_path):
            base_suggestion += ' Reference behavior implementation in src/features/behavior/ for patterns.'
        elif 'components' in str(file_path):
            base_suggestion += ' Use hooks like use-teacher-data.ts or use-student-affairs-data.ts for data fetching.'
        
        return base_suggestion

    def scan_file(self, file_path: Path):
        """Scan a single file for mock data usage."""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                usages = self.detect_mock_usage(file_path, content)
                self.results.extend(usages)
        except Exception as e:
            print(f"Error scanning {file_path}: {e}")

    def scan_directory(self, directory: Path = None):
        """Recursively scan directory for mock data usage."""
        if directory is None:
            directory = self.root_dir
        
        for item in directory.iterdir():
            if self.should_skip(item):
                continue
            
            if item.is_file() and item.suffix in self.scan_extensions:
                self.scan_file(item)
            elif item.is_dir():
                self.scan_directory(item)

    def generate_report(self) -> Dict:
        """Generate comprehensive report."""
        # Group by severity
        by_severity = {'high': [], 'medium': [], 'low': []}
        for result in self.results:
            by_severity[result.severity].append(result)
        
        # Group by mock type
        by_type = {}
        for result in self.results:
            if result.mock_type not in by_type:
                by_type[result.mock_type] = []
            by_type[result.mock_type].append(result)
        
        # Group by file
        by_file = {}
        for result in self.results:
            if result.file_path not in by_file:
                by_file[result.file_path] = []
            by_file[result.file_path].append(result)
        
        return {
            'summary': {
                'total_issues': len(self.results),
                'high_severity': len(by_severity['high']),
                'medium_severity': len(by_severity['medium']),
                'low_severity': len(by_severity['low']),
                'files_affected': len(by_file),
            },
            'by_severity': {
                severity: [asdict(item) for item in items]
                for severity, items in by_severity.items()
            },
            'by_type': {
                mock_type: len(items)
                for mock_type, items in by_type.items()
            },
            'by_file': {
                file_path: [asdict(item) for item in items]
                for file_path, items in by_file.items()
            },
            'all_issues': [asdict(item) for item in self.results]
        }

    def print_report(self):
        """Print human-readable report."""
        report = self.generate_report()
        
        print("=" * 80)
        print("MOCK DATA & FAKE API DETECTION REPORT")
        print("=" * 80)
        print()
        
        # Summary
        summary = report['summary']
        print(f"📊 SUMMARY")
        print(f"  Total Issues Found: {summary['total_issues']}")
        print(f"  Files Affected: {summary['files_affected']}")
        print(f"  🔴 High Severity: {summary['high_severity']}")
        print(f"  🟡 Medium Severity: {summary['medium_severity']}")
        print(f"  🟢 Low Severity: {summary['low_severity']}")
        print()
        
        # By Type
        print(f"📋 BY TYPE")
        for mock_type, count in report['by_type'].items():
            print(f"  {mock_type}: {count}")
        print()
        
        # High Priority Issues
        if report['by_severity']['high']:
            print("🔴 HIGH PRIORITY ISSUES (Replace Immediately)")
            print("-" * 80)
            for issue in report['by_severity']['high']:
                print(f"\n📁 {issue['file_path']}:{issue['line_number']}")
                print(f"   Type: {issue['mock_type']}")
                print(f"   💡 {issue['suggestion']}")
                print(f"   Code:")
                for line in issue['code_snippet'].split('\n'):
                    print(f"      {line}")
            print()
        
        # Medium Priority Issues
        if report['by_severity']['medium']:
            print("🟡 MEDIUM PRIORITY ISSUES")
            print("-" * 80)
            for issue in report['by_severity']['medium'][:10]:  # Show first 10
                print(f"  • {issue['file_path']}:{issue['line_number']} - {issue['mock_type']}")
            if len(report['by_severity']['medium']) > 10:
                print(f"  ... and {len(report['by_severity']['medium']) - 10} more")
            print()
        
        # Files with most issues
        print("📂 TOP FILES WITH MOCK DATA")
        print("-" * 80)
        sorted_files = sorted(
            report['by_file'].items(),
            key=lambda x: len(x[1]),
            reverse=True
        )[:10]
        for file_path, issues in sorted_files:
            print(f"  {file_path}: {len(issues)} issues")
        print()
        
        print("=" * 80)
        print(f"Full report saved to: mock_data_report.json")
        print("=" * 80)

    def save_report(self, output_file: str = "mock_data_report.json"):
        """Save report to JSON file."""
        report = self.generate_report()
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        print(f"✅ Report saved to {output_file}")


def main():
    print("🔍 Starting Mock Data & Fake API Detection...")
    print()
    
    detector = MockDataDetector()
    
    # Scan src directory (main application code)
    src_dir = detector.root_dir / 'src'
    if src_dir.exists():
        print(f"📂 Scanning {src_dir}...")
        detector.scan_directory(src_dir)
    
    # Print and save report
    detector.print_report()
    detector.save_report()
    
    # Exit with error code if high severity issues found
    report = detector.generate_report()
    if report['summary']['high_severity'] > 0:
        print("\n⚠️  High severity issues found! Please address them.")
        exit(1)
    else:
        print("\n✅ No high severity issues found.")
        exit(0)


if __name__ == "__main__":
    main()
