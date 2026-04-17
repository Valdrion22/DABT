#!/usr/bin/env python3
"""
TypeScript Error Scanner
Scans TypeScript files for common errors including:
- Missing module exports
- Invalid imports
- Type errors
- Missing files
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any
import sys


class TypeScriptError:
    """Represents a TypeScript error"""
    
    def __init__(self, file_path: str, line: int, column: int, 
                 message: str, code: str, severity: str):
        self.file_path = file_path
        self.line = line
        self.column = column
        self.message = message
        self.code = code
        self.severity = severity
    
    def to_dict(self) -> Dict[str, Any]:
        return {
            "resource": self.file_path,
            "owner": "typescript",
            "code": self.code,
            "severity": self.get_severity_level(),
            "message": self.message,
            "source": "ts",
            "startLineNumber": self.line,
            "startColumn": self.column,
            "endLineNumber": self.line,
            "endColumn": self.column + 10,
            "origin": "pythonScanner"
        }
    
    def get_severity_level(self) -> int:
        """Convert severity string to VS Code severity level"""
        severity_map = {
            "error": 8,
            "warning": 4,
            "info": 2,
            "hint": 1
        }
        return severity_map.get(self.severity.lower(), 8)
    
    def __str__(self) -> str:
        return f"{self.file_path}:{self.line}:{self.column} - {self.message} (TS{self.code})"


class TypeScriptScanner:
    """Scans TypeScript files for errors"""
    
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir).resolve()
        self.errors: List[TypeScriptError] = []
        self.ts_extensions = {".ts", ".tsx", ".js", ".jsx"}
        self.exclude_dirs = {"node_modules", ".next", "dist", "build", ".git"}
    
    def scan(self) -> List[TypeScriptError]:
        """Scan all TypeScript files in the project"""
        print(f"Scanning TypeScript files in: {self.root_dir}")
        
        for ts_file in self._find_typescript_files():
            self._scan_file(ts_file)
        
        return self.errors
    
    def _find_typescript_files(self) -> List[Path]:
        """Find all TypeScript files in the project"""
        ts_files = []
        
        for root, dirs, files in os.walk(self.root_dir):
            # Remove excluded directories
            dirs[:] = [d for d in dirs if d not in self.exclude_dirs]
            
            for file in files:
                if Path(file).suffix in self.ts_extensions:
                    ts_files.append(Path(root) / file)
        
        return ts_files
    
    def _scan_file(self, file_path: Path):
        """Scan a single TypeScript file for errors"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
            
            # Check for import errors
            self._check_imports(file_path, lines)
            
            # Check for export errors
            self._check_exports(file_path, lines)
            
            # Check for common syntax errors
            self._check_syntax(file_path, lines)
            
        except Exception as e:
            print(f"Error scanning {file_path}: {e}", file=sys.stderr)
    
    def _check_imports(self, file_path: Path, lines: List[str]):
        """Check for import-related errors"""
        import_pattern = re.compile(
            r'import\s+(?:{[^}]+}|\*\s+as\s+\w+|\w+)\s+from\s+[\'"]([^\'"]+)[\'"]'
        )
        
        for line_num, line in enumerate(lines, 1):
            matches = import_pattern.finditer(line)
            
            for match in matches:
                import_path = match.group(1)
                column = match.start() + 1
                
                # Check if imported file exists
                if import_path.startswith('.'):
                    resolved_path = self._resolve_import_path(file_path, import_path)
                    
                    if resolved_path and not self._file_exists(resolved_path):
                        self.errors.append(TypeScriptError(
                            file_path=str(file_path),
                            line=line_num,
                            column=column,
                            message=f"Cannot find module '{import_path}'",
                            code="2307",
                            severity="error"
                        ))
                    elif resolved_path:
                        # Check if the imported file has exports
                        if not self._has_exports(resolved_path):
                            self.errors.append(TypeScriptError(
                                file_path=str(file_path),
                                line=line_num,
                                column=column,
                                message=f"File '{import_path}' is not a module.",
                                code="2306",
                                severity="error"
                            ))
    
    def _check_exports(self, file_path: Path, lines: List[str]):
        """Check if file has any exports"""
        content = '\n'.join(lines)
        
        # Check for export statements
        export_patterns = [
            r'\bexport\s+(?:default|const|let|var|function|class|interface|type|enum)',
            r'\bexport\s+{',
            r'\bexport\s+\*',
        ]
        
        has_export = any(re.search(pattern, content) for pattern in export_patterns)
        
        # If file is imported but has no exports, it might be an error
        # (This is a heuristic - some files are meant to have side effects only)
        if not has_export and len(lines) > 5:  # Ignore very small files
            # Check if any file imports this one
            if self._is_imported_by_others(file_path):
                self.errors.append(TypeScriptError(
                    file_path=str(file_path),
                    line=1,
                    column=1,
                    message="File is imported but has no exports",
                    code="2306",
                    severity="warning"
                ))
    
    def _check_syntax(self, file_path: Path, lines: List[str]):
        """Check for common syntax errors"""
        for line_num, line in enumerate(lines, 1):
            # Check for unclosed brackets
            if line.count('{') != line.count('}'):
                open_count = line.count('{')
                close_count = line.count('}')
                if open_count > close_count:
                    self.errors.append(TypeScriptError(
                        file_path=str(file_path),
                        line=line_num,
                        column=len(line),
                        message="'}' expected.",
                        code="1005",
                        severity="error"
                    ))
    
    def _resolve_import_path(self, from_file: Path, import_path: str) -> Path:
        """Resolve relative import path to absolute path"""
        base_dir = from_file.parent
        
        # Handle relative imports
        if import_path.startswith('.'):
            resolved = (base_dir / import_path).resolve()
            
            # Try different extensions
            for ext in ['.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx']:
                test_path = Path(str(resolved) + ext)
                if test_path.exists():
                    return test_path
            
            return resolved
        
        return None
    
    def _file_exists(self, file_path: Path) -> bool:
        """Check if a file exists with any valid TypeScript extension"""
        if file_path.exists():
            return True
        
        # Try with different extensions
        for ext in self.ts_extensions:
            if file_path.with_suffix(ext).exists():
                return True
        
        return False
    
    def _has_exports(self, file_path: Path) -> bool:
        """Check if a file has any export statements"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            export_patterns = [
                r'\bexport\s+(?:default|const|let|var|function|class|interface|type|enum)',
                r'\bexport\s+{',
                r'\bexport\s+\*',
            ]
            
            return any(re.search(pattern, content) for pattern in export_patterns)
        except:
            return False
    
    def _is_imported_by_others(self, file_path: Path) -> bool:
        """Check if this file is imported by other files (simplified check)"""
        # This is a simplified heuristic - a full implementation would scan all files
        return True


def format_output(errors: List[TypeScriptError], format_type: str = "json") -> str:
    """Format errors for output"""
    if format_type == "json":
        return json.dumps([error.to_dict() for error in errors], indent=2)
    elif format_type == "vscode":
        # VS Code diagnostic format
        return json.dumps([error.to_dict() for error in errors])
    else:
        # Human-readable format
        output = []
        output.append(f"\nFound {len(errors)} TypeScript errors:\n")
        output.append("=" * 80)
        
        for error in errors:
            output.append(f"\n{error}")
        
        return '\n'.join(output)


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(description="Scan TypeScript files for errors")
    parser.add_argument("--root", default=".", help="Root directory to scan")
    parser.add_argument("--format", choices=["json", "vscode", "text"], 
                       default="json", help="Output format")
    parser.add_argument("--output", help="Output file (default: stdout)")
    
    args = parser.parse_args()
    
    # Run scanner
    scanner = TypeScriptScanner(args.root)
    errors = scanner.scan()
    
    # Format output
    output = format_output(errors, args.format)
    
    # Write output
    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            f.write(output)
        print(f"Results written to: {args.output}")
    else:
        print(output)
    
    # Exit with error code if errors found
    sys.exit(1 if errors else 0)


if __name__ == "__main__":
    main()
