#!/usr/bin/env python3
"""
Find TypeScript "File is not a module" errors
Specifically checks for files that are imported but have no exports
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Set


def find_typescript_files(root_dir: str, exclude_dirs: Set[str] = None) -> List[Path]:
    """Find all TypeScript/JavaScript files"""
    if exclude_dirs is None:
        exclude_dirs = {"node_modules", ".next", "dist", "build", ".git", ".vscode"}
    
    ts_files = []
    root_path = Path(root_dir).resolve()
    
    for root, dirs, files in os.walk(root_path):
        # Remove excluded directories
        dirs[:] = [d for d in dirs if d not in exclude_dirs]
        
        for file in files:
            if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                ts_files.append(Path(root) / file)
    
    return ts_files


def has_exports(file_path: Path) -> bool:
    """Check if a file has any export statements"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Check for various export patterns
        export_patterns = [
            r'\bexport\s+default\b',
            r'\bexport\s+const\b',
            r'\bexport\s+let\b',
            r'\bexport\s+var\b',
            r'\bexport\s+function\b',
            r'\bexport\s+class\b',
            r'\bexport\s+interface\b',
            r'\bexport\s+type\b',
            r'\bexport\s+enum\b',
            r'\bexport\s*{',
            r'\bexport\s+\*\s+from',
        ]
        
        return any(re.search(pattern, content) for pattern in export_patterns)
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
        return False


def find_imports_in_file(file_path: Path) -> List[Dict]:
    """Find all import statements in a file"""
    imports = []
    
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            lines = f.readlines()
        
        # Pattern to match import statements
        import_pattern = re.compile(
            r'import\s+(?:{[^}]+}|\*\s+as\s+\w+|\w+)\s+from\s+[\'"]([^\'"]+)[\'"]'
        )
        
        for line_num, line in enumerate(lines, 1):
            matches = import_pattern.finditer(line)
            
            for match in matches:
                import_path = match.group(1)
                # Get the column where the import path starts
                column = match.start(1)
                
                imports.append({
                    'line': line_num,
                    'column': column,
                    'path': import_path,
                    'full_line': line.strip()
                })
    
    except Exception as e:
        print(f"Error reading {file_path}: {e}")
    
    return imports


def resolve_import_path(from_file: Path, import_path: str, root_dir: Path) -> Path:
    """Resolve an import path to an actual file"""
    # Only handle relative imports
    if not import_path.startswith('.'):
        return None
    
    base_dir = from_file.parent
    
    # Resolve the path
    resolved = (base_dir / import_path).resolve()
    
    # Try different extensions and index files
    candidates = [
        resolved.with_suffix('.ts'),
        resolved.with_suffix('.tsx'),
        resolved.with_suffix('.js'),
        resolved.with_suffix('.jsx'),
        resolved / 'index.ts',
        resolved / 'index.tsx',
        resolved / 'index.js',
        resolved / 'index.jsx',
    ]
    
    for candidate in candidates:
        if candidate.exists() and candidate.is_file():
            return candidate
    
    return None


def scan_for_module_errors(root_dir: str = ".") -> List[Dict]:
    """Scan for 'File is not a module' errors"""
    root_path = Path(root_dir).resolve()
    errors = []
    
    print(f"Scanning for module errors in: {root_path}")
    
    # Find all TypeScript files
    ts_files = find_typescript_files(root_dir)
    print(f"Found {len(ts_files)} TypeScript files")
    
    # Check each file
    for file_path in ts_files:
        imports = find_imports_in_file(file_path)
        
        for imp in imports:
            # Resolve the imported file
            imported_file = resolve_import_path(file_path, imp['path'], root_path)
            
            if imported_file:
                # Check if the imported file has exports
                if not has_exports(imported_file):
                    # Make paths relative to root for cleaner output
                    try:
                        rel_file = file_path.relative_to(root_path)
                        rel_imported = imported_file.relative_to(root_path)
                    except ValueError:
                        rel_file = file_path
                        rel_imported = imported_file
                    
                    error = {
                        "resource": f"/{str(file_path)}",
                        "owner": "typescript",
                        "code": "2306",
                        "severity": 8,
                        "message": f"File '{imp['path']}' is not a module.",
                        "source": "ts",
                        "startLineNumber": imp['line'],
                        "startColumn": imp['column'],
                        "endLineNumber": imp['line'],
                        "endColumn": imp['column'] + len(imp['path']),
                        "origin": "pythonScanner",
                        "details": {
                            "importing_file": str(rel_file),
                            "imported_file": str(rel_imported),
                            "import_statement": imp['full_line']
                        }
                    }
                    errors.append(error)
            elif imp['path'].startswith('.'):
                # File not found
                try:
                    rel_file = file_path.relative_to(root_path)
                except ValueError:
                    rel_file = file_path
                
                error = {
                    "resource": f"/{str(file_path)}",
                    "owner": "typescript",
                    "code": "2307",
                    "severity": 8,
                    "message": f"Cannot find module '{imp['path']}'.",
                    "source": "ts",
                    "startLineNumber": imp['line'],
                    "startColumn": imp['column'],
                    "endLineNumber": imp['line'],
                    "endColumn": imp['column'] + len(imp['path']),
                    "origin": "pythonScanner",
                    "details": {
                        "importing_file": str(rel_file),
                        "import_statement": imp['full_line']
                    }
                }
                errors.append(error)
    
    return errors


def main():
    """Main entry point"""
    import argparse
    
    parser = argparse.ArgumentParser(
        description="Find TypeScript 'File is not a module' errors"
    )
    parser.add_argument("--root", default=".", help="Root directory to scan")
    parser.add_argument("--output", help="Output JSON file")
    parser.add_argument("--verbose", action="store_true", help="Verbose output")
    
    args = parser.parse_args()
    
    # Scan for errors
    errors = scan_for_module_errors(args.root)
    
    # Output results
    if args.verbose:
        print(f"\n{'='*80}")
        print(f"Found {len(errors)} module errors")
        print(f"{'='*80}\n")
        
        for error in errors:
            details = error.get('details', {})
            print(f"File: {details.get('importing_file', 'unknown')}")
            print(f"Line: {error['startLineNumber']}")
            print(f"Error: {error['message']}")
            if 'imported_file' in details:
                print(f"Imported file: {details['imported_file']}")
            print(f"Statement: {details.get('import_statement', '')}")
            print()
    
    # Write JSON output
    output_data = json.dumps(errors, indent=2)
    
    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            f.write(output_data)
        print(f"Results written to: {args.output}")
    else:
        print(output_data)
    
    # Summary
    print(f"\nSummary: Found {len(errors)} errors")
    
    return 0 if len(errors) == 0 else 1


if __name__ == "__main__":
    exit(main())
