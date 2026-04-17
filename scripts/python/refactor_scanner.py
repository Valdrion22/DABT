#!/usr/bin/env python3
"""
DABT v2 Refactoring Scanner
Automated detection and reporting of refactoring issues for production readiness

Usage:
    python refactor_scanner.py                    # Full scan
    python refactor_scanner.py --fix-env          # Fix .env.local
    python refactor_scanner.py --report-only      # Generate report only
"""

import os
import re
import json
from pathlib import Path
from typing import Dict, List, Set, Tuple
from dataclasses import dataclass, field
from collections import defaultdict

@dataclass
class Issue:
    """Represents a code issue"""
    file: str
    line: int
    severity: str  # CRITICAL, HIGH, MEDIUM, LOW
    category: str
    description: str
    suggestion: str
    code_snippet: str = ""

@dataclass
class RefactorReport:
    """Complete refactoring report"""
    issues: List[Issue] = field(default_factory=list)
    stats: Dict[str, int] = field(default_factory=dict)
    files_scanned: int = 0
    production_ready: bool = False
    score: int = 0

class RefactorScanner:
    """Scans codebase for refactoring issues"""
    
    def __init__(self, root_path: str = "."):
        self.root = Path(root_path)
        self.report = RefactorReport()
        
        # Patterns to detect
        self.patterns = {
            # RLS Issues
            'missing_rls': [
                (r'\.from\([\'"](\w+)[\'"]\).*\.select\(', 'Missing RLS filter'),
                (r'supabase\.from\([\'"](\w+)[\'"]\)(?!.*\.eq\([\'"]school_id)', 'No school_id filter'),
            ],
            
            # Hardcoded values
            'hardcoded': [
                (r'school_id\s*[=:]\s*1\b', 'Hardcoded school_id = 1'),
                (r'schoolId\s*[=:]\s*1\b', 'Hardcoded schoolId = 1'),
                (r'user_id\s*[=:]\s*[\'"][\w-]+[\'"]', 'Hardcoded user_id'),
            ],
            
            # Mock data
            'mock_data': [
                (r'MOCK_\w+', 'Mock constant usage'),
                (r'mock\w+Data', 'Mock data variable'),
                (r'useMock|USE_MOCK', 'Mock feature flag'),
                (r'// TODO.*mock', 'Mock data TODO comment'),
            ],
            
            # Client-side queries
            'client_queries': [
                (r'[\'"]use client[\'"].*createClient', 'Client-side Supabase query'),
                (r'useEffect.*supabase\.from', 'useEffect with Supabase query'),
            ],
            
            # Environment issues
            'env_issues': [
                (r'NEXT_PUBLIC_USE_MOCK_DATA\s*=\s*true', 'Mock data enabled'),
                (r'NEXT_PUBLIC_DEV_MODE\s*=\s*true', 'Dev mode enabled'),
            ],
        }
        
        # Files to skip
        self.skip_patterns = {
            'node_modules', '.next', '.git', '__pycache__',
            'dist', 'build', '.vscode', '.kiro', 'docs/archive'
        }
        
        # Files to whitelist (dev-only, not production code)
        self.whitelist_files = {
            'scripts/setup-supabase-users.js',
            'scripts/create-auth-users.js',
            'src/lib/auth/supabase-auth.ts',  # Dev mode mock
            'src/lib/data-provider/index.ts',  # Deprecated
        }
        
        # File extensions to scan
        self.scan_extensions = {'.ts', '.tsx', '.js', '.jsx', '.env', '.env.local'}
    
    def scan(self) -> RefactorReport:
        """Run complete scan"""
        print("🔍 Starting refactoring scan...")
        
        # Scan all files
        for file_path in self._get_files():
            self._scan_file(file_path)
            self.report.files_scanned += 1
        
        # Calculate statistics
        self._calculate_stats()
        
        # Calculate production readiness score
        self._calculate_score()
        
        print(f"✅ Scanned {self.report.files_scanned} files")
        print(f"📊 Found {len(self.report.issues)} issues")
        
        return self.report
    
    def _get_files(self) -> List[Path]:
        """Get all files to scan"""
        files = []
        for ext in self.scan_extensions:
            files.extend(self.root.rglob(f"*{ext}"))
        
        # Filter out skip patterns
        filtered = []
        for f in files:
            if not any(skip in str(f) for skip in self.skip_patterns):
                filtered.append(f)
        
        return filtered
    
    def _scan_file(self, file_path: Path):
        """Scan individual file"""
        try:
            content = file_path.read_text(encoding='utf-8')
            lines = content.split('\n')
            rel_path = str(file_path.relative_to(self.root))
            
            # Skip whitelisted files
            if any(rel_path.replace('\\', '/').endswith(wl.replace('\\', '/')) for wl in self.whitelist_files):
                return
            
            # Check each pattern category
            for category, patterns in self.patterns.items():
                for pattern, description in patterns:
                    self._check_pattern(rel_path, lines, pattern, category, description)
            
            # Special checks
            self._check_rls_enforcement(rel_path, content, lines)
            self._check_server_vs_client(rel_path, content, lines)
            
        except Exception as e:
            pass  # Skip files that can't be read
    
    def _check_pattern(self, file: str, lines: List[str], pattern: str, category: str, description: str):
        """Check for pattern matches"""
        for i, line in enumerate(lines, 1):
            # Skip comments
            stripped = line.strip()
            if stripped.startswith('//') or stripped.startswith('*') or stripped.startswith('/*'):
                continue
            
            if re.search(pattern, line, re.IGNORECASE):
                severity = self._get_severity(category)
                suggestion = self._get_suggestion(category, description)
                
                issue = Issue(
                    file=file,
                    line=i,
                    severity=severity,
                    category=category,
                    description=description,
                    suggestion=suggestion,
                    code_snippet=line.strip()
                )
                self.report.issues.append(issue)
    
    def _check_rls_enforcement(self, file: str, content: str, lines: List[str]):
        """Check for proper RLS enforcement"""
        # Skip if not a query/action file
        if 'queries' not in file and 'actions' not in file:
            return
        
        # Look for .from() without .eq('school_id')
        from_matches = re.finditer(r'\.from\([\'"](\w+)[\'"]\)', content)
        
        for match in from_matches:
            table = match.group(1)
            start_pos = match.start()
            
            # Get context (next 200 chars)
            context = content[start_pos:start_pos + 200]
            
            # Check if school_id filter exists
            if "school_id" not in context and table not in ['schools', 'system_settings']:
                line_num = content[:start_pos].count('\n') + 1
                
                issue = Issue(
                    file=file,
                    line=line_num,
                    severity='CRITICAL',
                    category='missing_rls',
                    description=f'Query on table "{table}" missing school_id filter',
                    suggestion=f'Add .eq("school_id", schoolId) after .from("{table}")',
                    code_snippet=lines[line_num - 1].strip() if line_num <= len(lines) else ""
                )
                self.report.issues.append(issue)
    
    def _check_server_vs_client(self, file: str, content: str, lines: List[str]):
        """Check for proper server/client separation"""
        has_use_client = "'use client'" in content or '"use client"' in content
        has_supabase_query = '.from(' in content and 'supabase' in content
        is_hook = '/hooks/' in file or file.endswith('use-*.ts')
        
        # Client component with Supabase queries (not a realtime hook)
        if has_use_client and has_supabase_query and not is_hook:
            # Check if it's a realtime subscription (allowed)
            if '.on(' not in content and '.subscribe(' not in content:
                issue = Issue(
                    file=file,
                    line=1,
                    severity='HIGH',
                    category='client_queries',
                    description='Client component performing Supabase queries',
                    suggestion='Move data fetching to Server Component or Server Action',
                    code_snippet='use client directive with Supabase queries'
                )
                self.report.issues.append(issue)
    
    def _get_severity(self, category: str) -> str:
        """Get severity level for category"""
        severity_map = {
            'missing_rls': 'CRITICAL',
            'hardcoded': 'HIGH',
            'mock_data': 'HIGH',
            'client_queries': 'MEDIUM',
            'env_issues': 'MEDIUM',
        }
        return severity_map.get(category, 'LOW')
    
    def _get_suggestion(self, category: str, description: str) -> str:
        """Get fix suggestion"""
        suggestions = {
            'missing_rls': 'Add .eq("school_id", await getUserSchoolId())',
            'hardcoded': 'Use await getUserSchoolId() instead',
            'mock_data': 'Remove mock data and use real Supabase queries',
            'client_queries': 'Move to Server Component or Server Action',
            'env_issues': 'Set to false for production',
        }
        return suggestions.get(category, 'Review and fix')
    
    def _calculate_stats(self):
        """Calculate statistics"""
        self.report.stats = {
            'total_issues': len(self.report.issues),
            'critical': sum(1 for i in self.report.issues if i.severity == 'CRITICAL'),
            'high': sum(1 for i in self.report.issues if i.severity == 'HIGH'),
            'medium': sum(1 for i in self.report.issues if i.severity == 'MEDIUM'),
            'low': sum(1 for i in self.report.issues if i.severity == 'LOW'),
        }
        
        # Group by category
        by_category = defaultdict(int)
        for issue in self.report.issues:
            by_category[issue.category] += 1
        
        self.report.stats['by_category'] = dict(by_category)
        
        # Group by file
        by_file = defaultdict(int)
        for issue in self.report.issues:
            by_file[issue.file] += 1
        
        # Top 10 files with most issues
        top_files = sorted(by_file.items(), key=lambda x: x[1], reverse=True)[:10]
        self.report.stats['top_files'] = top_files
    
    def _calculate_score(self):
        """Calculate production readiness score"""
        base_score = 100
        
        # Deduct points based on severity
        penalties = {
            'CRITICAL': 15,
            'HIGH': 10,
            'MEDIUM': 5,
            'LOW': 2,
        }
        
        total_penalty = 0
        for issue in self.report.issues:
            total_penalty += penalties.get(issue.severity, 0)
        
        self.report.score = max(0, base_score - total_penalty)
        self.report.production_ready = self.report.score >= 80 and self.report.stats['critical'] == 0
    
    def generate_markdown_report(self) -> str:
        """Generate markdown report"""
        lines = []
        
        # Header
        lines.append("# 🔍 DABT v2 Refactoring Scan Report")
        lines.append(f"\n**Generated:** {self._get_timestamp()}")
        lines.append(f"**Files Scanned:** {self.report.files_scanned}")
        lines.append(f"**Issues Found:** {len(self.report.issues)}\n")
        lines.append("---\n")
        
        # Production Readiness Score
        lines.append("## 📊 Production Readiness Score\n")
        score_emoji = "✅" if self.report.score >= 80 else "⚠️" if self.report.score >= 60 else "❌"
        lines.append(f"### {score_emoji} Score: **{self.report.score}/100**\n")
        
        if self.report.production_ready:
            lines.append("✅ **READY FOR PRODUCTION**\n")
        else:
            lines.append("❌ **NOT READY - Critical issues must be fixed**\n")
        
        # Statistics
        lines.append("## 📈 Issue Statistics\n")
        lines.append(f"- 🔴 **CRITICAL:** {self.report.stats['critical']}")
        lines.append(f"- 🟠 **HIGH:** {self.report.stats['high']}")
        lines.append(f"- 🟡 **MEDIUM:** {self.report.stats['medium']}")
        lines.append(f"- 🟢 **LOW:** {self.report.stats['low']}\n")
        
        # By Category
        lines.append("### Issues by Category\n")
        for category, count in self.report.stats['by_category'].items():
            lines.append(f"- **{category}:** {count}")
        lines.append("")
        
        # Top Files
        if self.report.stats['top_files']:
            lines.append("### Top 10 Files with Most Issues\n")
            for file, count in self.report.stats['top_files']:
                lines.append(f"- `{file}` — {count} issues")
            lines.append("")
        
        # Critical Issues
        critical_issues = [i for i in self.report.issues if i.severity == 'CRITICAL']
        if critical_issues:
            lines.append("## 🔴 CRITICAL Issues (Must Fix)\n")
            for issue in critical_issues[:20]:  # Show first 20
                lines.append(f"### {issue.file}:{issue.line}\n")
                lines.append(f"**Problem:** {issue.description}")
                lines.append(f"**Fix:** {issue.suggestion}")
                if issue.code_snippet:
                    lines.append(f"```typescript\n{issue.code_snippet}\n```")
                lines.append("")
        
        # High Priority Issues
        high_issues = [i for i in self.report.issues if i.severity == 'HIGH']
        if high_issues:
            lines.append("## 🟠 HIGH Priority Issues\n")
            for issue in high_issues[:15]:  # Show first 15
                lines.append(f"- `{issue.file}:{issue.line}` — {issue.description}")
            if len(high_issues) > 15:
                lines.append(f"- ... and {len(high_issues) - 15} more\n")
        
        # Action Plan
        lines.append("\n## 🎯 Recommended Action Plan\n")
        lines.append("### Phase 1: Fix Critical Issues (MUST DO)")
        lines.append("1. Add RLS filters to all queries")
        lines.append("2. Remove hardcoded school_id values")
        lines.append("3. Verify all queries use `getUserSchoolId()`\n")
        
        lines.append("### Phase 2: Fix High Priority Issues")
        lines.append("1. Remove all mock data references")
        lines.append("2. Move client-side queries to server")
        lines.append("3. Update environment variables\n")
        
        lines.append("### Phase 3: Polish")
        lines.append("1. Fix medium priority issues")
        lines.append("2. Run final verification")
        lines.append("3. Deploy to production\n")
        
        return "\n".join(lines)
    
    def generate_json_report(self) -> str:
        """Generate JSON report for programmatic use"""
        data = {
            'timestamp': self._get_timestamp(),
            'files_scanned': self.report.files_scanned,
            'production_ready': self.report.production_ready,
            'score': self.report.score,
            'stats': self.report.stats,
            'issues': [
                {
                    'file': i.file,
                    'line': i.line,
                    'severity': i.severity,
                    'category': i.category,
                    'description': i.description,
                    'suggestion': i.suggestion,
                    'code_snippet': i.code_snippet,
                }
                for i in self.report.issues
            ]
        }
        return json.dumps(data, indent=2)
    
    def fix_env_file(self):
        """Automatically fix .env.local file"""
        env_path = self.root / '.env.local'
        
        if not env_path.exists():
            print("⚠️ .env.local not found")
            return
        
        print("🔧 Fixing .env.local...")
        
        content = env_path.read_text()
        
        # Fix mock data flags
        content = re.sub(
            r'NEXT_PUBLIC_USE_MOCK_DATA\s*=\s*true',
            'NEXT_PUBLIC_USE_MOCK_DATA=false',
            content
        )
        content = re.sub(
            r'NEXT_PUBLIC_DEV_MODE\s*=\s*true',
            'NEXT_PUBLIC_DEV_MODE=false',
            content
        )
        
        # Remove mock feature flags
        content = re.sub(r'NEXT_PUBLIC_MOCK_\w+\s*=.*\n', '', content)
        
        env_path.write_text(content)
        print("✅ .env.local fixed")
    
    def _get_timestamp(self) -> str:
        """Get current timestamp"""
        from datetime import datetime
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def main():
    import argparse
    
    parser = argparse.ArgumentParser(description='DABT v2 Refactoring Scanner')
    parser.add_argument('--fix-env', action='store_true', help='Fix .env.local file')
    parser.add_argument('--report-only', action='store_true', help='Generate report only')
    parser.add_argument('--json', action='store_true', help='Output JSON format')
    parser.add_argument('--output', default='REFACTORING_SCAN_REPORT.md', help='Output file')
    
    args = parser.parse_args()
    
    scanner = RefactorScanner()
    
    # Fix env if requested
    if args.fix_env:
        scanner.fix_env_file()
        if not args.report_only:
            return
    
    # Run scan
    report = scanner.scan()
    
    # Generate report
    if args.json:
        output = scanner.generate_json_report()
        output_file = args.output.replace('.md', '.json')
    else:
        output = scanner.generate_markdown_report()
        output_file = args.output
    
    # Save report
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(output)
    
    print(f"\n✅ Report saved to: {output_file}")
    print(f"\n📊 Summary:")
    print(f"   Production Ready: {'✅ YES' if report.production_ready else '❌ NO'}")
    print(f"   Score: {report.score}/100")
    print(f"   Critical Issues: {report.stats['critical']}")
    print(f"   High Priority: {report.stats['high']}")
    print(f"   Total Issues: {len(report.issues)}")

if __name__ == "__main__":
    main()
