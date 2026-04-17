#!/usr/bin/env python3
"""
Code Health Checker - Production-Ready Codebase Scanner
=======================================================
A comprehensive static analysis tool that scans the entire project recursively,
detects errors, validates cross-file dependencies, and produces structured reports.

Designed for Next.js / TypeScript / Supabase projects.
"""

import os
import re
import sys
import json
import time
import hashlib
import subprocess
from pathlib import Path
from typing import List, Dict, Set, Optional, Tuple
from dataclasses import dataclass, field
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor, as_completed

# ─────────────────────────────────────────────
# Data Models
# ─────────────────────────────────────────────

SEVERITY_ERROR = "error"
SEVERITY_WARNING = "warning"
SEVERITY_INFO = "info"
SEVERITY_MANUAL = "needs-manual-review"

SUGGESTED_FIXES = {
    "missing_import_source": "Verify the import path exists or install the missing package with `npm install {pkg}`.",
    "broken_path_alias": "Check tsconfig.json path aliases. The alias `{alias}` does not resolve to a valid file.",
    "circular_dependency": "Refactor to break the cycle. Extract shared logic into a separate module.",
    "unused_export": "Remove the unused export or verify it is consumed elsewhere.",
    "syntax_json": "Fix the JSON syntax error at the indicated position.",
    "missing_dependency": "Run `npm install {pkg}` to add the missing dependency.",
    "env_empty_value": "Set a value for this environment variable or remove it if unused.",
    "any_type": "Replace `any` with a specific type or use `unknown` with type guards.",
    "console_log": "Replace with a structured logger or remove before production.",
    "empty_catch": "Add error handling logic or at minimum log the error.",
    "hardcoded_secret": "Move the secret to an environment variable via `.env`.",
    "sql_no_where": "Add a WHERE clause to prevent accidental full-table modification.",
    "duplicate_import": "Remove the duplicate import statement.",
    "default": "Needs manual review - unable to suggest an automated fix.",
}


@dataclass
class Issue:
    """A single detected issue."""
    file_path: str
    line: int
    column: int
    severity: str
    category: str
    message: str
    suggested_fix: str = ""
    code_snippet: str = ""

    def to_dict(self) -> dict:
        return {
            "file": self.file_path,
            "line": self.line,
            "column": self.column,
            "severity": self.severity,
            "category": self.category,
            "message": self.message,
            "suggested_fix": self.suggested_fix or SUGGESTED_FIXES["default"],
            "code_snippet": self.code_snippet,
        }


@dataclass
class FileNode:
    """Represents a file in the import graph."""
    path: str
    imports: List[str] = field(default_factory=list)        # raw import specifiers
    resolved_imports: List[str] = field(default_factory=list)  # resolved file paths
    exports: Set[str] = field(default_factory=set)
    is_entry: bool = False


# ─────────────────────────────────────────────
# Path Resolution Engine
# ─────────────────────────────────────────────

class PathResolver:
    """Resolves TypeScript / Next.js import paths to actual files."""

    EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".json"]
    INDEX_FILES = ["index.ts", "index.tsx", "index.js", "index.jsx"]

    def __init__(self, root: Path, tsconfig_paths: Dict[str, List[str]]):
        self.root = root
        self.alias_map: Dict[str, str] = {}
        for alias, targets in tsconfig_paths.items():
            clean_alias = alias.replace("/*", "")
            if targets:
                clean_target = targets[0].replace("/*", "")
                self.alias_map[clean_alias] = clean_target

        # Build a set of all existing files for fast lookup
        self._file_set: Set[str] = set()
        self._build_file_set()

    def _build_file_set(self):
        skip = {"node_modules", ".next", ".git", "__pycache__", "dist", "build", ".turbo"}
        for dirpath, dirnames, filenames in os.walk(self.root):
            dirnames[:] = [d for d in dirnames if d not in skip]
            for f in filenames:
                full = os.path.join(dirpath, f)
                self._file_set.add(os.path.normpath(full).replace("\\", "/"))

    def resolve(self, specifier: str, from_file: str) -> Optional[str]:
        """Resolve an import specifier to an absolute file path, or None."""
        # Skip bare node_modules imports
        if self._is_package_import(specifier):
            return None  # handled separately by dependency checker

        # Try alias resolution
        resolved_spec = self._resolve_alias(specifier)

        # Make relative to root or from_file
        if resolved_spec.startswith("."):
            base = os.path.dirname(from_file)
            candidate = os.path.normpath(os.path.join(base, resolved_spec)).replace("\\", "/")
        else:
            candidate = os.path.normpath(os.path.join(str(self.root), resolved_spec)).replace("\\", "/")

        return self._find_file(candidate)

    def _is_package_import(self, specifier: str) -> bool:
        if specifier.startswith(".") or specifier.startswith("/"):
            return False
        # Check if it starts with a known alias
        for alias in self.alias_map:
            if specifier.startswith(alias):
                return False
        return True

    def _resolve_alias(self, specifier: str) -> str:
        for alias, target in sorted(self.alias_map.items(), key=lambda x: -len(x[0])):
            if specifier.startswith(alias):
                rest = specifier[len(alias):]
                return target + rest
        return specifier

    def _find_file(self, candidate: str) -> Optional[str]:
        # Exact match
        if candidate in self._file_set:
            return candidate
        # Try extensions
        for ext in self.EXTENSIONS:
            test = candidate + ext
            if test in self._file_set:
                return test
        # Try index files
        for idx in self.INDEX_FILES:
            test = candidate + "/" + idx
            if test in self._file_set:
                return test
        return None

    def get_package_name(self, specifier: str) -> Optional[str]:
        """Extract package name from an import specifier, or None if local."""
        if specifier.startswith(".") or specifier.startswith("/"):
            return None
        for alias in self.alias_map:
            if specifier.startswith(alias):
                return None
        # Scoped package
        if specifier.startswith("@"):
            parts = specifier.split("/")
            return "/".join(parts[:2]) if len(parts) >= 2 else specifier
        return specifier.split("/")[0]


# ─────────────────────────────────────────────
# Core Scanner Engine
# ─────────────────────────────────────────────

class CodeHealthChecker:
    """Main scanner that orchestrates all checks."""

    SKIP_DIRS = {"node_modules", ".next", ".git", "__pycache__", "dist", "build",
                 ".turbo", ".vscode", ".kiro", "coverage", ".vercel"}
    CODE_EXTENSIONS = {".ts", ".tsx", ".js", ".jsx", ".mjs"}
    ALL_EXTENSIONS = {".ts", ".tsx", ".js", ".jsx", ".mjs", ".json", ".sql", ".env",
                      ".env.local", ".env.example"}

    def __init__(self, root_dir: str = "."):
        self.root = Path(root_dir).resolve()
        self.issues: List[Issue] = []
        self.file_graph: Dict[str, FileNode] = {}
        self.scanned_files = 0
        self.start_time = 0.0

        # Load project config
        self.tsconfig_paths = self._load_tsconfig_paths()
        self.package_deps = self._load_package_deps()
        self.resolver = PathResolver(self.root, self.tsconfig_paths)

    # ── Config loaders ──────────────────────

    def _load_tsconfig_paths(self) -> Dict[str, List[str]]:
        tsconfig_file = self.root / "tsconfig.json"
        if not tsconfig_file.exists():
            return {}
        try:
            raw = tsconfig_file.read_text(encoding="utf-8")
            # Strip comments (// style) for lenient parsing
            raw = re.sub(r"//.*", "", raw)
            data = json.loads(raw)
            return data.get("compilerOptions", {}).get("paths", {})
        except Exception:
            return {}

    def _load_package_deps(self) -> Set[str]:
        pkg_file = self.root / "package.json"
        if not pkg_file.exists():
            return set()
        try:
            data = json.loads(pkg_file.read_text(encoding="utf-8"))
            deps = set(data.get("dependencies", {}).keys())
            deps |= set(data.get("devDependencies", {}).keys())
            deps |= set(data.get("peerDependencies", {}).keys())
            return deps
        except Exception:
            return set()

    # ── File collection ─────────────────────

    def _collect_files(self) -> List[Path]:
        files = []
        for dirpath, dirnames, filenames in os.walk(self.root):
            dirnames[:] = [d for d in dirnames if d not in self.SKIP_DIRS]
            for fname in filenames:
                fp = Path(dirpath) / fname
                if fp.suffix in self.ALL_EXTENSIONS or fp.name.startswith(".env"):
                    files.append(fp)
        return files

    # ── Main entry point ────────────────────

    def run(self) -> List[Issue]:
        self.start_time = time.time()
        print("=" * 80)
        print("  CODE HEALTH CHECKER — Full Project Scan")
        print("=" * 80)
        print(f"\n  Root: {self.root}\n")

        files = self._collect_files()
        total = len(files)
        print(f"  Found {total} files to scan\n")

        # Phase 1: Per-file static analysis
        print("  [Phase 1/4] Static analysis per file ...")
        for i, fp in enumerate(files):
            self._analyze_file(fp)
            self.scanned_files += 1
            if (i + 1) % 100 == 0:
                print(f"    ... {i + 1}/{total} files")
        print(f"    Done — {self.scanned_files} files analyzed")

        # Phase 2: Build import graph (code files only)
        print("  [Phase 2/4] Building import graph ...")
        code_files = [f for f in files if f.suffix in self.CODE_EXTENSIONS]
        for fp in code_files:
            self._build_graph_node(fp)
        print(f"    Done — {len(self.file_graph)} nodes in graph")

        # Phase 3: Cross-file checks
        print("  [Phase 3/4] Cross-file dependency validation ...")
        self._check_broken_imports()
        self._check_missing_packages()
        self._check_circular_dependencies()
        self._check_duplicate_imports()
        print("    Done")

        # Phase 4: TypeScript compiler check (if available)
        print("  [Phase 4/4] TypeScript compiler diagnostics ...")
        self._run_tsc_noEmit()
        print("    Done")

        elapsed = time.time() - self.start_time
        print(f"\n  Scan complete in {elapsed:.1f}s")
        print(f"  Total issues: {len(self.issues)}\n")

        self._print_report()
        self._save_reports()
        return self.issues

    # ── Per-file analysis ───────────────────

    def _analyze_file(self, fp: Path):
        try:
            content = fp.read_text(encoding="utf-8", errors="ignore")
        except Exception as e:
            self._add(fp, 0, 0, SEVERITY_ERROR, "File Access",
                      f"Cannot read file: {e}")
            return

        lines = content.split("\n")
        suffix = fp.suffix

        if suffix in self.CODE_EXTENSIONS:
            self._check_ts_js(fp, lines)
        elif suffix == ".json":
            self._check_json(fp, content)
        elif suffix == ".sql":
            self._check_sql(fp, lines)
        elif fp.name.startswith(".env"):
            self._check_env(fp, lines)

    # ── TypeScript / JavaScript checks ──────

    def _check_ts_js(self, fp: Path, lines: List[str]):
        in_comment_block = False

        for i, line in enumerate(lines, 1):
            stripped = line.strip()

            # Track block comments
            if "/*" in line and "*/" not in line:
                in_comment_block = True
            if "*/" in line:
                in_comment_block = False
                continue
            if in_comment_block or stripped.startswith("//"):
                continue

            # --- Syntax red flags ---
            # Mismatched brackets (basic heuristic for single-line)
            open_parens = line.count("(") - line.count(")")
            open_brackets = line.count("[") - line.count("]")
            open_braces = line.count("{") - line.count("}")
            # Only flag extreme mismatches on a single line (likely error, not multiline)
            if abs(open_parens) > 3:
                self._add(fp, i, 0, SEVERITY_MANUAL, "Syntax",
                          f"Potential mismatched parentheses (imbalance: {open_parens})",
                          snippet=stripped[:120])

            # --- Security ---
            if re.search(r"\beval\s*\(", stripped):
                self._add(fp, i, 0, SEVERITY_ERROR, "Security",
                          "eval() is dangerous and should be avoided",
                          fix="Replace with JSON.parse(), Function constructor, or refactor logic.",
                          snippet=stripped[:100])

            if "dangerouslySetInnerHTML" in stripped:
                self._add(fp, i, 0, SEVERITY_WARNING, "Security",
                          "dangerouslySetInnerHTML can lead to XSS",
                          fix="Sanitize input with DOMPurify or a similar library.",
                          snippet=stripped[:100])

            cred_match = re.search(
                r"(password|secret|api[_-]?key|token)\s*[:=]\s*[\"'][^\"']{4,}[\"']",
                stripped, re.IGNORECASE
            )
            if cred_match and "process.env" not in stripped and "import.meta.env" not in stripped:
                self._add(fp, i, 0, SEVERITY_ERROR, "Security",
                          "Potential hardcoded credential detected",
                          fix=SUGGESTED_FIXES["hardcoded_secret"],
                          snippet=stripped[:60] + "...")

            # --- Type safety ---
            if re.search(r":\s*any\b", stripped) and "eslint-disable" not in stripped:
                self._add(fp, i, 0, SEVERITY_WARNING, "Type Safety",
                          "Usage of `any` type weakens type safety",
                          fix=SUGGESTED_FIXES["any_type"],
                          snippet=stripped[:100])

            # --- Error handling ---
            if re.search(r"catch\s*\([^)]*\)\s*\{\s*\}", stripped):
                self._add(fp, i, 0, SEVERITY_ERROR, "Error Handling",
                          "Empty catch block silently swallows errors",
                          fix=SUGGESTED_FIXES["empty_catch"],
                          snippet=stripped[:100])

            # --- Code quality ---
            if re.search(r"\bconsole\.(log|debug|info|warn|error)\b", stripped):
                # Allow console.error/warn as they're sometimes intentional
                if re.search(r"\bconsole\.(log|debug|info)\b", stripped):
                    self._add(fp, i, 0, SEVERITY_INFO, "Code Quality",
                              "console.log found — remove or replace with structured logger",
                              fix=SUGGESTED_FIXES["console_log"],
                              snippet=stripped[:100])

            if re.search(r"\b(TODO|FIXME|HACK|XXX)\b", stripped):
                self._add(fp, i, 0, SEVERITY_INFO, "Technical Debt",
                          "TODO/FIXME comment found",
                          snippet=stripped[:120])

            # --- Strict equality ---
            if re.search(r"(?<!=)={2}(?!=)", stripped) and "==" in stripped:
                # Avoid false positives on ===
                eq_pos = [m.start() for m in re.finditer(r"(?<!=)==(?!=)", stripped)]
                for pos in eq_pos:
                    self._add(fp, i, pos, SEVERITY_WARNING, "Type Safety",
                              "Use === instead of == for strict comparison",
                              snippet=stripped[:100])
                    break  # one per line is enough

            # --- React-specific ---
            if fp.suffix == ".tsx" or fp.suffix == ".jsx":
                # Missing key prop in .map()
                if ".map(" in stripped and "key=" not in stripped and "key:" not in stripped:
                    # Check next few lines for key
                    context = "\n".join(lines[i-1:min(i+4, len(lines))])
                    if "key=" not in context and "key:" not in context:
                        self._add(fp, i, 0, SEVERITY_MANUAL, "React",
                                  "Array .map() may be missing a `key` prop on returned elements",
                                  fix="Add a unique `key` prop to each element returned from .map().",
                                  snippet=stripped[:100])

    # ── JSON checks ─────────────────────────

    def _check_json(self, fp: Path, content: str):
        if not content.strip():
            return
        try:
            json.loads(content)
        except json.JSONDecodeError as e:
            self._add(fp, getattr(e, "lineno", 0), getattr(e, "colno", 0),
                      SEVERITY_ERROR, "JSON Syntax",
                      f"Invalid JSON: {e.msg}",
                      fix=SUGGESTED_FIXES["syntax_json"])

    # ── SQL checks ──────────────────────────

    def _check_sql(self, fp: Path, lines: List[str]):
        full_content = "\n".join(lines)
        # Split into statements for context-aware checking
        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if stripped.startswith("--"):
                continue

            if re.search(r"\b(DELETE\s+FROM|UPDATE)\b", stripped, re.IGNORECASE):
                # Look ahead for WHERE
                context = "\n".join(lines[i-1:min(i+8, len(lines))])
                if not re.search(r"\bWHERE\b", context, re.IGNORECASE):
                    self._add(fp, i, 0, SEVERITY_ERROR, "SQL Safety",
                              "DELETE/UPDATE without WHERE clause — risks full-table modification",
                              fix=SUGGESTED_FIXES["sql_no_where"],
                              snippet=stripped[:100])

            if re.search(r"\bSELECT\s+\*\s+FROM\b", stripped, re.IGNORECASE):
                self._add(fp, i, 0, SEVERITY_WARNING, "SQL Performance",
                          "SELECT * is inefficient — specify needed columns",
                          snippet=stripped[:100])

    # ── Environment file checks ─────────────

    def _check_env(self, fp: Path, lines: List[str]):
        is_example = ".example" in fp.name or ".sample" in fp.name
        if not is_example and fp.name == ".env":
            self._add(fp, 0, 0, SEVERITY_WARNING, "Security",
                      ".env file should not be committed to version control",
                      fix="Add .env to .gitignore and use .env.example for templates.")

        for i, line in enumerate(lines, 1):
            stripped = line.strip()
            if not stripped or stripped.startswith("#"):
                continue
            if re.match(r"^[A-Z_][A-Z0-9_]*=\s*$", stripped):
                self._add(fp, i, 0, SEVERITY_WARNING, "Configuration",
                          "Environment variable has empty value",
                          fix=SUGGESTED_FIXES["env_empty_value"],
                          snippet=stripped)

    # ── Import graph construction ───────────

    def _build_graph_node(self, fp: Path):
        try:
            content = fp.read_text(encoding="utf-8", errors="ignore")
        except Exception:
            return

        norm_path = os.path.normpath(str(fp)).replace("\\", "/")
        node = FileNode(path=norm_path)

        # Extract imports
        import_patterns = [
            r"""import\s+(?:.*?\s+from\s+)?['"]([^'"]+)['"]""",
            r"""require\s*\(\s*['"]([^'"]+)['"]\s*\)""",
            r"""import\s*\(\s*['"]([^'"]+)['"]\s*\)""",  # dynamic import
        ]
        for pattern in import_patterns:
            for match in re.finditer(pattern, content):
                specifier = match.group(1)
                node.imports.append(specifier)

                resolved = self.resolver.resolve(specifier, norm_path)
                if resolved:
                    node.resolved_imports.append(resolved)

        # Extract named exports
        for match in re.finditer(r"export\s+(?:const|function|class|type|interface|enum)\s+(\w+)", content):
            node.exports.add(match.group(1))
        if re.search(r"export\s+default\b", content):
            node.exports.add("default")

        self.file_graph[norm_path] = node

    # ── Cross-file checks ───────────────────

    def _check_broken_imports(self):
        """Flag imports that cannot be resolved to any file or package."""
        for norm_path, node in self.file_graph.items():
            fp = Path(norm_path)
            try:
                content = fp.read_text(encoding="utf-8", errors="ignore")
            except Exception:
                continue

            for specifier in node.imports:
                pkg = self.resolver.get_package_name(specifier)
                if pkg:
                    continue  # checked separately in _check_missing_packages

                resolved = self.resolver.resolve(specifier, norm_path)
                if resolved is None:
                    # Find the line number
                    line_num = 0
                    for li, line in enumerate(content.split("\n"), 1):
                        if specifier in line and ("import" in line or "require" in line):
                            line_num = li
                            break

                    self._add(fp, line_num, 0, SEVERITY_ERROR, "Broken Import",
                              f"Cannot resolve import '{specifier}'",
                              fix=SUGGESTED_FIXES["broken_path_alias"].format(alias=specifier),
                              snippet=specifier)

    def _check_missing_packages(self):
        """Flag npm packages that are imported but not in package.json."""
        seen: Set[str] = set()
        # Built-in / framework modules that don't need package.json entries
        builtin = {"react", "react-dom", "next", "react/jsx-runtime", "react/jsx-dev-runtime",
                    "fs", "path", "os", "url", "http", "https", "stream", "crypto",
                    "child_process", "util", "events", "buffer", "querystring",
                    "assert", "net", "tls", "zlib", "dns", "cluster", "worker_threads"}

        for norm_path, node in self.file_graph.items():
            for specifier in node.imports:
                pkg = self.resolver.get_package_name(specifier)
                if not pkg or pkg in seen:
                    continue
                seen.add(pkg)

                if pkg not in self.package_deps and pkg not in builtin:
                    # Check if it's a Next.js built-in subpath
                    if pkg.startswith("next/") or pkg.startswith("react/") or pkg.startswith("react-dom/"):
                        continue
                    self._add(Path(norm_path), 0, 0, SEVERITY_ERROR, "Missing Dependency",
                              f"Package '{pkg}' is imported but not listed in package.json",
                              fix=SUGGESTED_FIXES["missing_dependency"].format(pkg=pkg))

    def _check_circular_dependencies(self):
        """Detect circular import chains using DFS."""
        visited: Set[str] = set()
        in_stack: Set[str] = set()
        cycles_found: Set[frozenset] = set()

        def dfs(node_path: str, path: List[str]):
            if node_path in in_stack:
                cycle_start = path.index(node_path)
                cycle = path[cycle_start:]
                cycle_key = frozenset(cycle)
                if cycle_key not in cycles_found and len(cycle) <= 10:
                    cycles_found.add(cycle_key)
                    cycle_display = " -> ".join(
                        os.path.basename(p) for p in cycle
                    ) + " -> " + os.path.basename(cycle[0])
                    for cp in cycle:
                        self._add(Path(cp), 0, 0, SEVERITY_WARNING, "Circular Dependency",
                                  f"Part of circular import chain: {cycle_display}",
                                  fix=SUGGESTED_FIXES["circular_dependency"])
                return
            if node_path in visited:
                return

            visited.add(node_path)
            in_stack.add(node_path)

            node = self.file_graph.get(node_path)
            if node:
                for dep in node.resolved_imports:
                    dfs(dep, path + [node_path])

            in_stack.discard(node_path)

        for node_path in self.file_graph:
            if node_path not in visited:
                dfs(node_path, [])

    def _check_duplicate_imports(self):
        """Flag files that import the same specifier more than once."""
        for norm_path, node in self.file_graph.items():
            seen_specs: Dict[str, int] = {}
            for spec in node.imports:
                if spec in seen_specs:
                    seen_specs[spec] += 1
                else:
                    seen_specs[spec] = 1
            for spec, count in seen_specs.items():
                if count > 1:
                    self._add(Path(norm_path), 0, 0, SEVERITY_WARNING, "Duplicate Import",
                              f"'{spec}' is imported {count} times in this file",
                              fix=SUGGESTED_FIXES["duplicate_import"])

    # ── TypeScript compiler ─────────────────

    def _run_tsc_noEmit(self):
        """Run `npx tsc --noEmit` and parse diagnostics."""
        try:
            result = subprocess.run(
                ["npx", "tsc", "--noEmit", "--pretty", "false"],
                cwd=str(self.root),
                capture_output=True, text=True, timeout=120,
                shell=True
            )
            output = result.stdout + result.stderr
            if result.returncode != 0 and output.strip():
                # Parse tsc output:  file(line,col): error TS1234: message
                pattern = re.compile(r"^(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+(TS\d+):\s+(.+)$", re.MULTILINE)
                tsc_issues = 0
                for match in pattern.finditer(output):
                    if tsc_issues >= 50:
                        self._add(Path(self.root), 0, 0, SEVERITY_INFO, "TypeScript",
                                  f"Truncated — {pattern.findall(output).__len__()} total tsc errors. Run `npx tsc --noEmit` for full output.")
                        break
                    fpath = match.group(1).strip()
                    line = int(match.group(2))
                    col = int(match.group(3))
                    severity = SEVERITY_ERROR if match.group(4) == "error" else SEVERITY_WARNING
                    code = match.group(5)
                    msg = match.group(6).strip()

                    self._add(Path(fpath), line, col, severity, f"TypeScript ({code})",
                              msg, fix="Fix the TypeScript compiler error.")
                    tsc_issues += 1
            else:
                print("    No TypeScript compiler errors found")
        except FileNotFoundError:
            print("    (skipped — tsc not found, install TypeScript globally or via npx)")
        except subprocess.TimeoutExpired:
            print("    (skipped — tsc timed out after 120s)")
        except Exception as e:
            print(f"    (skipped — {e})")

    # ── Helpers ─────────────────────────────

    def _add(self, fp: Path, line: int, col: int, severity: str,
             category: str, message: str, fix: str = "", snippet: str = ""):
        rel = self._rel(fp)
        self.issues.append(Issue(
            file_path=rel, line=line, column=col,
            severity=severity, category=category,
            message=message, suggested_fix=fix, code_snippet=snippet
        ))

    def _rel(self, fp: Path) -> str:
        try:
            return str(fp.relative_to(self.root)).replace("\\", "/")
        except ValueError:
            return str(fp).replace("\\", "/")

    # ── Reporting ───────────────────────────

    def _print_report(self):
        errors = [i for i in self.issues if i.severity == SEVERITY_ERROR]
        warnings = [i for i in self.issues if i.severity == SEVERITY_WARNING]
        info = [i for i in self.issues if i.severity == SEVERITY_INFO]
        manual = [i for i in self.issues if i.severity == SEVERITY_MANUAL]

        print("=" * 80)
        print("  REPORT SUMMARY")
        print("=" * 80)
        print(f"  Files scanned:         {self.scanned_files}")
        print(f"  Import graph nodes:    {len(self.file_graph)}")
        print(f"  Total issues:          {len(self.issues)}")
        print(f"    Errors:              {len(errors)}")
        print(f"    Warnings:            {len(warnings)}")
        print(f"    Info:                {len(info)}")
        print(f"    Needs manual review: {len(manual)}")

        # Category breakdown
        cats: Dict[str, Dict[str, int]] = defaultdict(lambda: defaultdict(int))
        for issue in self.issues:
            cats[issue.category][issue.severity] += 1

        print("\n  Issues by Category:")
        for cat in sorted(cats.keys()):
            total = sum(cats[cat].values())
            detail = ", ".join(f"{s}: {c}" for s, c in sorted(cats[cat].items()))
            print(f"    {cat}: {total} ({detail})")

        # Top errors
        if errors:
            print(f"\n  --- ERRORS (showing up to 25 of {len(errors)}) ---")
            for issue in errors[:25]:
                loc = f"{issue.file_path}:{issue.line}" if issue.line else issue.file_path
                print(f"\n    [{issue.category}] {loc}")
                print(f"      {issue.message}")
                if issue.suggested_fix:
                    print(f"      Fix: {issue.suggested_fix}")
                if issue.code_snippet:
                    print(f"      Code: {issue.code_snippet[:100]}")

        if warnings:
            print(f"\n  --- WARNINGS (showing up to 15 of {len(warnings)}) ---")
            for issue in warnings[:15]:
                loc = f"{issue.file_path}:{issue.line}" if issue.line else issue.file_path
                print(f"\n    [{issue.category}] {loc}")
                print(f"      {issue.message}")

        if manual:
            print(f"\n  --- NEEDS MANUAL REVIEW ({len(manual)}) ---")
            for issue in manual[:10]:
                loc = f"{issue.file_path}:{issue.line}" if issue.line else issue.file_path
                print(f"\n    [{issue.category}] {loc}")
                print(f"      {issue.message}")

        print("\n" + "=" * 80)

    def _save_reports(self):
        # JSON report
        json_path = self.root / "CODE_HEALTH_REPORT.json"
        report_data = {
            "generated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
            "root": str(self.root),
            "files_scanned": self.scanned_files,
            "graph_nodes": len(self.file_graph),
            "summary": {
                "total": len(self.issues),
                "errors": len([i for i in self.issues if i.severity == SEVERITY_ERROR]),
                "warnings": len([i for i in self.issues if i.severity == SEVERITY_WARNING]),
                "info": len([i for i in self.issues if i.severity == SEVERITY_INFO]),
                "manual_review": len([i for i in self.issues if i.severity == SEVERITY_MANUAL]),
            },
            "issues": [i.to_dict() for i in self.issues],
        }
        json_path.write_text(json.dumps(report_data, indent=2, ensure_ascii=False), encoding="utf-8")

        # Markdown report
        md_path = self.root / "CODE_HEALTH_REPORT.md"
        md_lines = [
            "# Code Health Report",
            f"\n**Generated:** {time.strftime('%Y-%m-%d %H:%M:%S')}",
            f"**Root:** `{self.root}`",
            f"**Files scanned:** {self.scanned_files}",
            f"**Import graph nodes:** {len(self.file_graph)}",
            "",
            "## Summary",
            "",
            f"| Severity | Count |",
            f"|----------|-------|",
            f"| Errors | {report_data['summary']['errors']} |",
            f"| Warnings | {report_data['summary']['warnings']} |",
            f"| Info | {report_data['summary']['info']} |",
            f"| Manual Review | {report_data['summary']['manual_review']} |",
            f"| **Total** | **{report_data['summary']['total']}** |",
            "",
        ]

        # Group by severity
        for sev_label, sev_key in [("Errors", SEVERITY_ERROR), ("Warnings", SEVERITY_WARNING),
                                     ("Needs Manual Review", SEVERITY_MANUAL), ("Info", SEVERITY_INFO)]:
            items = [i for i in self.issues if i.severity == sev_key]
            if not items:
                continue
            md_lines.append(f"\n## {sev_label} ({len(items)})\n")
            for issue in items[:50]:  # Cap per section
                loc = f"`{issue.file_path}:{issue.line}`" if issue.line else f"`{issue.file_path}`"
                md_lines.append(f"### {loc}")
                md_lines.append(f"**Category:** {issue.category}  ")
                md_lines.append(f"**Message:** {issue.message}  ")
                if issue.suggested_fix:
                    md_lines.append(f"**Suggested fix:** {issue.suggested_fix}  ")
                if issue.code_snippet:
                    md_lines.append(f"```\n{issue.code_snippet}\n```")
                md_lines.append("")

        md_path.write_text("\n".join(md_lines), encoding="utf-8")

        print(f"\n  Reports saved:")
        print(f"    {json_path.name}  (machine-readable)")
        print(f"    {md_path.name}   (human-readable)")
        print("=" * 80 + "\n")


# ─────────────────────────────────────────────
# CLI Entry Point
# ─────────────────────────────────────────────

def main():
    import argparse
    parser = argparse.ArgumentParser(
        description="Code Health Checker — scan your project for errors and inconsistencies"
    )
    parser.add_argument("--root", "-r", default=".",
                        help="Project root directory (default: current directory)")
    parser.add_argument("--json-only", action="store_true",
                        help="Only output JSON report, suppress console output")
    parser.add_argument("--severity", choices=["error", "warning", "info", "all"],
                        default="all", help="Minimum severity to report")
    args = parser.parse_args()

    checker = CodeHealthChecker(root_dir=args.root)
    issues = checker.run()

    # Exit code: 1 if errors found, 0 otherwise
    error_count = len([i for i in issues if i.severity == SEVERITY_ERROR])
    sys.exit(1 if error_count > 0 else 0)


if __name__ == "__main__":
    main()
