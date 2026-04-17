#!/usr/bin/env python3
"""
Comprehensive Code Bug Scanner
Scans TypeScript, JavaScript, SQL, and config files for common bugs and issues
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Tuple
from dataclasses import dataclass, field


@dataclass
class Issue:
    """Represents a code issue"""
    file: str
    line: int
    severity: str  # 'error', 'warning', 'info'
    category: str
    message: str
    code_snippet: str = ""


@dataclass
class ScanResult:
    """Results from scanning"""
    errors: List[Issue] = field(default_factory=list)
    warnings: List[Issue] = field(default_factory=list)
    info: List[Issue] = field(default_factory=list)
    
    def add_issue(self, issue: Issue):
        if issue.severity == 'error':
            self.errors.append(issue)
        elif issue.severity == 'warning':
            self.warnings.append(issue)
        else:
            self.info.append(issue)
    
    def total_issues(self) -> int:
        return len(self.errors) + len(self.warnings) + len(self.info)


class CodeBugScanner:
    """Main scanner class"""
    
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.results = ScanResult()
        
        # Directories to skip
        self.skip_dirs = {
            'node_modules', '.next', '.git', '__pycache__', 
            'dist', 'build', '.vscode', '.kiro'
        }
        
        # File extensions to scan
        self.scan_extensions = {
            '.ts', '.tsx', '.js', '.jsx', '.sql', 
            '.json', '.env', '.mjs'
        }
    
    def scan_all(self):
        """Scan all files in the project"""
        print("🔍 Starting comprehensive code scan...\n")
        
        for file_path in self._get_files_to_scan():
            self._scan_file(file_path)
        
        self._print_results()
    
    def _get_files_to_scan(self) -> List[Path]:
        """Get list of files to scan"""
        files = []
        for root, dirs, filenames in os.walk(self.root_dir):
            # Remove skip directories
            dirs[:] = [d for d in dirs if d not in self.skip_dirs]
            
            for filename in filenames:
                file_path = Path(root) / filename
                if file_path.suffix in self.scan_extensions:
                    files.append(file_path)
        
        return files
    
    def _scan_file(self, file_path: Path):
        """Scan a single file"""
        try:
            with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read()
                lines = content.split('\n')
            
            # Determine file type and scan accordingly
            if file_path.suffix in ['.ts', '.tsx', '.js', '.jsx', '.mjs']:
                self._scan_typescript_javascript(file_path, lines)
            elif file_path.suffix == '.sql':
                self._scan_sql(file_path, lines)
            elif file_path.suffix == '.json':
                self._scan_json(file_path, content)
            elif file_path.name.startswith('.env'):
                self._scan_env(file_path, lines)
                
        except Exception as e:
            self.results.add_issue(Issue(
                file=str(file_path),
                line=0,
                severity='error',
                category='File Access',
                message=f"Could not read file: {str(e)}"
            ))
    
    def _scan_typescript_javascript(self, file_path: Path, lines: List[str]):
        """Scan TypeScript/JavaScript files"""
        rel_path = str(file_path.relative_to(self.root_dir))
        
        for i, line in enumerate(lines, 1):
            # Check for console.log (should use proper logging)
            if re.search(r'\bconsole\.(log|debug|info)\b', line) and not line.strip().startswith('//'):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Logging',
                    message='console.log found - consider using proper logging',
                    code_snippet=line.strip()
                ))
            
            # Check for TODO/FIXME comments
            if re.search(r'\b(TODO|FIXME|HACK|XXX)\b', line, re.IGNORECASE):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='info',
                    category='Technical Debt',
                    message='TODO/FIXME comment found',
                    code_snippet=line.strip()
                ))
            
            # Check for == instead of ===
            if re.search(r'[^=!]==[^=]', line) and not line.strip().startswith('//'):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Type Safety',
                    message='Use === instead of == for comparison',
                    code_snippet=line.strip()
                ))
            
            # Check for != instead of !==
            if re.search(r'!=[^=]', line) and not line.strip().startswith('//'):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Type Safety',
                    message='Use !== instead of != for comparison',
                    code_snippet=line.strip()
                ))
            
            # Check for any type usage
            if re.search(r':\s*any\b', line) and not line.strip().startswith('//'):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Type Safety',
                    message='Avoid using "any" type - use specific types',
                    code_snippet=line.strip()
                ))
            
            # Check for empty catch blocks
            if re.search(r'catch\s*\([^)]*\)\s*\{\s*\}', line):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='error',
                    category='Error Handling',
                    message='Empty catch block - errors are silently ignored',
                    code_snippet=line.strip()
                ))
            
            # Check for hardcoded credentials patterns
            if re.search(r'(password|secret|api[_-]?key|token)\s*[:=]\s*["\'][^"\']+["\']', line, re.IGNORECASE):
                if not re.search(r'process\.env', line):
                    self.results.add_issue(Issue(
                        file=rel_path,
                        line=i,
                        severity='error',
                        category='Security',
                        message='Potential hardcoded credential found',
                        code_snippet=line.strip()[:50] + '...'
                    ))
            
            # Check for SQL injection vulnerabilities
            if re.search(r'(query|execute|sql)\s*\([^)]*\$\{', line):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='error',
                    category='Security',
                    message='Potential SQL injection - use parameterized queries',
                    code_snippet=line.strip()
                ))
            
            # Check for eval usage
            if re.search(r'\beval\s*\(', line) and not line.strip().startswith('//'):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='error',
                    category='Security',
                    message='eval() is dangerous - avoid using it',
                    code_snippet=line.strip()
                ))
            
            # Check for dangerouslySetInnerHTML
            if 'dangerouslySetInnerHTML' in line:
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Security',
                    message='dangerouslySetInnerHTML can lead to XSS vulnerabilities',
                    code_snippet=line.strip()
                ))
            
            # Check for missing error handling in async functions
            if re.search(r'\basync\s+\w+', line):
                # Look ahead for try-catch or .catch()
                context = '\n'.join(lines[i:min(i+10, len(lines))])
                if 'try' not in context and '.catch' not in context:
                    self.results.add_issue(Issue(
                        file=rel_path,
                        line=i,
                        severity='warning',
                        category='Error Handling',
                        message='Async function without error handling',
                        code_snippet=line.strip()
                    ))
            
            # Check for unused variables (basic check)
            if re.search(r'(const|let|var)\s+\w+\s*=', line):
                var_match = re.search(r'(const|let|var)\s+(\w+)\s*=', line)
                if var_match:
                    var_name = var_match.group(2)
                    # Check if variable is used later in file
                    file_content = '\n'.join(lines)
                    if file_content.count(var_name) == 1:
                        self.results.add_issue(Issue(
                            file=rel_path,
                            line=i,
                            severity='info',
                            category='Code Quality',
                            message=f'Variable "{var_name}" may be unused',
                            code_snippet=line.strip()
                        ))
            
            # Check for missing return type in functions
            if re.search(r'function\s+\w+\s*\([^)]*\)\s*\{', line):
                if ':' not in line or '->' not in line:
                    self.results.add_issue(Issue(
                        file=rel_path,
                        line=i,
                        severity='info',
                        category='Type Safety',
                        message='Function missing return type annotation',
                        code_snippet=line.strip()
                    ))
            
            # Check for long lines
            if len(line) > 120:
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='info',
                    category='Code Style',
                    message=f'Line too long ({len(line)} characters)',
                    code_snippet=line.strip()[:80] + '...'
                ))
            
            # Check for nested ternary operators
            if line.count('?') > 1 and line.count(':') > 1:
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Code Quality',
                    message='Nested ternary operators reduce readability',
                    code_snippet=line.strip()
                ))
    
    def _scan_sql(self, file_path: Path, lines: List[str]):
        """Scan SQL files"""
        rel_path = str(file_path.relative_to(self.root_dir))
        
        for i, line in enumerate(lines, 1):
            # Check for SELECT *
            if re.search(r'\bSELECT\s+\*\s+FROM\b', line, re.IGNORECASE):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='SQL Performance',
                    message='SELECT * can impact performance - specify columns',
                    code_snippet=line.strip()
                ))
            
            # Check for missing WHERE in DELETE/UPDATE
            if re.search(r'\b(DELETE|UPDATE)\b', line, re.IGNORECASE):
                context = '\n'.join(lines[max(0, i-1):min(i+5, len(lines))])
                if 'WHERE' not in context.upper():
                    self.results.add_issue(Issue(
                        file=rel_path,
                        line=i,
                        severity='error',
                        category='SQL Safety',
                        message='DELETE/UPDATE without WHERE clause - dangerous!',
                        code_snippet=line.strip()
                    ))
            
            # Check for SQL injection in dynamic queries
            if re.search(r'\|\||CONCAT', line, re.IGNORECASE):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Security',
                    message='Dynamic SQL concatenation - ensure proper sanitization',
                    code_snippet=line.strip()
                ))
            
            # Check for missing indexes on foreign keys
            if re.search(r'FOREIGN\s+KEY', line, re.IGNORECASE):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='info',
                    category='SQL Performance',
                    message='Ensure foreign key has an index for performance',
                    code_snippet=line.strip()
                ))
    
    def _scan_json(self, file_path: Path, content: str):
        """Scan JSON files"""
        rel_path = str(file_path.relative_to(self.root_dir))
        
        try:
            json.loads(content)
        except json.JSONDecodeError as e:
            self.results.add_issue(Issue(
                file=rel_path,
                line=e.lineno if hasattr(e, 'lineno') else 0,
                severity='error',
                category='JSON Syntax',
                message=f'Invalid JSON: {str(e)}',
                code_snippet=''
            ))
    
    def _scan_env(self, file_path: Path, lines: List[str]):
        """Scan .env files"""
        rel_path = str(file_path.relative_to(self.root_dir))
        
        # Check if it's not an example file
        if '.example' not in file_path.name:
            self.results.add_issue(Issue(
                file=rel_path,
                line=0,
                severity='warning',
                category='Security',
                message='.env file should not be committed to git',
                code_snippet=''
            ))
        
        for i, line in enumerate(lines, 1):
            # Check for empty values
            if re.match(r'^\w+=\s*$', line):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='warning',
                    category='Configuration',
                    message='Environment variable has empty value',
                    code_snippet=line.strip()
                ))
            
            # Check for spaces around =
            if re.match(r'^\w+\s+=\s+', line):
                self.results.add_issue(Issue(
                    file=rel_path,
                    line=i,
                    severity='info',
                    category='Configuration',
                    message='Remove spaces around = in .env files',
                    code_snippet=line.strip()
                ))
    
    def _print_results(self):
        """Print scan results"""
        print("\n" + "="*80)
        print("📊 SCAN RESULTS")
        print("="*80 + "\n")
        
        print(f"Total Issues Found: {self.results.total_issues()}")
        print(f"  🔴 Errors: {len(self.results.errors)}")
        print(f"  🟡 Warnings: {len(self.results.warnings)}")
        print(f"  🔵 Info: {len(self.results.info)}")
        print()
        
        # Print errors
        if self.results.errors:
            print("\n🔴 ERRORS (Must Fix):")
            print("-" * 80)
            for issue in self.results.errors[:20]:  # Limit to first 20
                self._print_issue(issue)
        
        # Print warnings
        if self.results.warnings:
            print("\n🟡 WARNINGS (Should Fix):")
            print("-" * 80)
            for issue in self.results.warnings[:20]:  # Limit to first 20
                self._print_issue(issue)
        
        # Print info (only if not too many)
        if self.results.info and len(self.results.info) <= 30:
            print("\n🔵 INFO (Consider Fixing):")
            print("-" * 80)
            for issue in self.results.info[:20]:  # Limit to first 20
                self._print_issue(issue)
        
        # Summary by category
        print("\n" + "="*80)
        print("📈 ISSUES BY CATEGORY")
        print("="*80)
        self._print_category_summary()
        
        # Save to file
        self._save_results()
    
    def _print_issue(self, issue: Issue):
        """Print a single issue"""
        print(f"\n📁 {issue.file}:{issue.line}")
        print(f"   Category: {issue.category}")
        print(f"   Message: {issue.message}")
        if issue.code_snippet:
            print(f"   Code: {issue.code_snippet}")
    
    def _print_category_summary(self):
        """Print summary by category"""
        categories = {}
        
        for issue in self.results.errors + self.results.warnings + self.results.info:
            if issue.category not in categories:
                categories[issue.category] = {'error': 0, 'warning': 0, 'info': 0}
            categories[issue.category][issue.severity] += 1
        
        for category, counts in sorted(categories.items()):
            total = sum(counts.values())
            print(f"\n{category}: {total} issues")
            print(f"  Errors: {counts['error']}, Warnings: {counts['warning']}, Info: {counts['info']}")
    
    def _save_results(self):
        """Save results to a file"""
        output_file = self.root_dir / 'BUG_SCAN_REPORT.md'
        
        with open(output_file, 'w', encoding='utf-8') as f:
            f.write("# Code Bug Scan Report\n\n")
            f.write(f"**Generated:** {Path.cwd()}\n\n")
            f.write(f"## Summary\n\n")
            f.write(f"- Total Issues: {self.results.total_issues()}\n")
            f.write(f"- 🔴 Errors: {len(self.results.errors)}\n")
            f.write(f"- 🟡 Warnings: {len(self.results.warnings)}\n")
            f.write(f"- 🔵 Info: {len(self.results.info)}\n\n")
            
            # Errors
            if self.results.errors:
                f.write("## 🔴 Errors (Must Fix)\n\n")
                for issue in self.results.errors:
                    f.write(f"### {issue.file}:{issue.line}\n")
                    f.write(f"**Category:** {issue.category}\n\n")
                    f.write(f"**Message:** {issue.message}\n\n")
                    if issue.code_snippet:
                        f.write(f"```\n{issue.code_snippet}\n```\n\n")
            
            # Warnings
            if self.results.warnings:
                f.write("## 🟡 Warnings (Should Fix)\n\n")
                for issue in self.results.warnings:
                    f.write(f"### {issue.file}:{issue.line}\n")
                    f.write(f"**Category:** {issue.category}\n\n")
                    f.write(f"**Message:** {issue.message}\n\n")
                    if issue.code_snippet:
                        f.write(f"```\n{issue.code_snippet}\n```\n\n")
            
            # Info
            if self.results.info:
                f.write("## 🔵 Info (Consider Fixing)\n\n")
                for issue in self.results.info:
                    f.write(f"### {issue.file}:{issue.line}\n")
                    f.write(f"**Category:** {issue.category}\n\n")
                    f.write(f"**Message:** {issue.message}\n\n")
                    if issue.code_snippet:
                        f.write(f"```\n{issue.code_snippet}\n```\n\n")
        
        print(f"\n✅ Full report saved to: {output_file}")


def main():
    """Main entry point"""
    scanner = CodeBugScanner()
    scanner.scan_all()


if __name__ == "__main__":
    main()
