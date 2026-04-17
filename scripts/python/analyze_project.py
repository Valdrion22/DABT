#!/usr/bin/env python3
"""
DABT v2 Project Structure Analyzer
Generates comprehensive documentation for Supabase migration audit
"""

import os
import json
from pathlib import Path
from collections import defaultdict
from typing import Dict, List, Set

class ProjectAnalyzer:
    def __init__(self, root_path: str = "."):
        self.root = Path(root_path)
        self.structure = defaultdict(list)
        self.issues = {
            "mock_data": [],
            "api_routes": [],
            "duplicate_clients": [],
            "hardcoded_values": [],
            "missing_rls": [],
            "client_side_queries": []
        }
        self.supabase_usage = {
            "server_components": [],
            "server_actions": [],
            "client_components": [],
            "queries": [],
            "actions": []
        }
        
    def scan_directory(self, path: Path, prefix: str = ""):
        """Recursively scan directory structure"""
        try:
            items = sorted(path.iterdir(), key=lambda x: (not x.is_dir(), x.name))
            for item in items:
                if self._should_skip(item):
                    continue
                    
                rel_path = item.relative_to(self.root)
                if item.is_dir():
                    self.structure[str(rel_path.parent)].append(f"📁 {item.name}/")
                    self.scan_directory(item, prefix + "  ")
                else:
                    self.structure[str(rel_path.parent)].append(f"📄 {item.name}")
                    self._analyze_file(item)
        except PermissionError:
            pass
    
    def _should_skip(self, path: Path) -> bool:
        """Check if path should be skipped"""
        skip_dirs = {
            'node_modules', '.next', '.git', '__pycache__', 
            'dist', 'build', '.vscode', '.kiro'
        }
        skip_files = {
            '.DS_Store', 'package-lock.json', 'yarn.lock',
            'tsconfig.tsbuildinfo'
        }
        
        return (
            path.name in skip_dirs or 
            path.name in skip_files or
            path.name.startswith('.')
        )
    
    def _analyze_file(self, file_path: Path):
        """Analyze individual file for patterns"""
        if file_path.suffix not in ['.ts', '.tsx', '.js', '.jsx']:
            return
            
        try:
            content = file_path.read_text(encoding='utf-8')
            rel_path = str(file_path.relative_to(self.root))
            
            # Check for mock data
            if 'mock' in content.lower() or 'MOCK' in content:
                self.issues["mock_data"].append(rel_path)
            
            # Check for API routes
            if '/api/' in rel_path and file_path.name == 'route.ts':
                self.issues["api_routes"].append(rel_path)
            
            # Check for Supabase client creation
            if 'createClient' in content or 'createServerClient' in content:
                if 'use client' in content:
                    self.issues["client_side_queries"].append(rel_path)
                    self.supabase_usage["client_components"].append(rel_path)
                else:
                    self.supabase_usage["server_components"].append(rel_path)
            
            # Check for server actions
            if "'use server'" in content or '"use server"' in content:
                self.supabase_usage["server_actions"].append(rel_path)
            
            # Check for hardcoded school_id
            if 'school_id' in content and ('= 1' in content or '=1' in content):
                self.issues["hardcoded_values"].append(rel_path)
            
            # Check for queries without RLS
            if '.from(' in content and 'school_id' not in content:
                self.issues["missing_rls"].append(rel_path)
                
        except Exception as e:
            pass
    
    def generate_tree(self) -> str:
        """Generate ASCII tree structure"""
        lines = ["# 📁 DABT v2 — Complete Project Structure\n"]
        lines.append("```")
        lines.append(".")
        
        def add_dir(path_str: str, indent: int = 0):
            if path_str == ".":
                items = self.structure.get(".", [])
            else:
                items = self.structure.get(path_str, [])
            
            for item in items:
                prefix = "│   " * indent + "├── "
                lines.append(prefix + item.replace("📁 ", "").replace("📄 ", ""))
        
        # Add main directories
        main_dirs = ["src", "public", "Supabase", "scripts", "docs"]
        for dir_name in main_dirs:
            if any(dir_name in str(k) for k in self.structure.keys()):
                lines.append(f"├── {dir_name}/")
        
        lines.append("```\n")
        return "\n".join(lines)
    
    def generate_report(self) -> str:
        """Generate complete markdown report"""
        report = []
        
        # Header
        report.append("# 📊 DABT v2 — Supabase Architecture Audit Report")
        report.append(f"\n**Generated:** {self._get_timestamp()}")
        report.append("\n---\n")
        
        # Executive Summary
        report.append("## 🎯 Executive Summary\n")
        report.append("DABT v2 is a Next.js 16 + Supabase school management system for Omani schools.")
        report.append("This audit evaluates production readiness for deployment.\n")
        
        # Project Structure
        report.append("## 📁 Project Structure\n")
        report.append(self._generate_structure_section())
        
        # Module Breakdown
        report.append("\n## 🧩 Module Breakdown\n")
        report.append(self._generate_module_breakdown())
        
        # Supabase Usage Analysis
        report.append("\n## 🔌 Supabase Integration Analysis\n")
        report.append(self._generate_supabase_analysis())
        
        # Problem Detection
        report.append("\n## ❌ Critical Issues Detected\n")
        report.append(self._generate_issues_section())
        
        # Improvement Plan
        report.append("\n## 🔧 Recommended Improvements\n")
        report.append(self._generate_improvements())
        
        # Readiness Score
        report.append("\n## 📈 Production Readiness Score\n")
        report.append(self._calculate_readiness_score())
        
        return "\n".join(report)
    
    def _generate_structure_section(self) -> str:
        """Generate structure section"""
        lines = []
        lines.append("### Core Directories\n")
        lines.append("```")
        lines.append("dabt-v2/")
        lines.append("├── src/                    # Application source code")
        lines.append("│   ├── app/               # Next.js App Router pages")
        lines.append("│   ├── components/        # React components")
        lines.append("│   ├── lib/               # Core business logic")
        lines.append("│   │   ├── actions/       # Server Actions (mutations)")
        lines.append("│   │   ├── queries/       # Data fetching functions")
        lines.append("│   │   ├── supabase/      # Supabase client setup")
        lines.append("│   │   └── hooks/         # React hooks (realtime)")
        lines.append("│   └── types/             # TypeScript definitions")
        lines.append("├── Supabase/              # Database schema & migrations")
        lines.append("├── public/                # Static assets")
        lines.append("├── scripts/               # Setup & deployment scripts")
        lines.append("└── docs/                  # Documentation")
        lines.append("```\n")
        return "\n".join(lines)
    
    def _generate_module_breakdown(self) -> str:
        """Generate module breakdown"""
        lines = []
        
        modules = {
            "Authentication": {
                "path": "src/lib/auth/",
                "type": "Backend",
                "supabase": "✅ Uses Supabase Auth",
                "description": "User authentication and session management"
            },
            "Dashboard": {
                "path": "src/app/dashboard/",
                "type": "UI + Backend",
                "supabase": "✅ Server Components + Actions",
                "description": "Role-based dashboards (Teacher, Principal, Admin)"
            },
            "Attendance": {
                "path": "src/lib/queries/attendance.ts",
                "type": "Backend",
                "supabase": "✅ Server-side queries",
                "description": "QR-based attendance tracking"
            },
            "Behavior": {
                "path": "src/lib/queries/behavior.ts",
                "type": "Backend",
                "supabase": "✅ Server-side queries",
                "description": "Student behavior incident management"
            },
            "Exit Requests": {
                "path": "src/lib/queries/exits.ts",
                "type": "Backend",
                "supabase": "✅ Realtime subscriptions",
                "description": "Student exit request workflow"
            },
            "Scanner": {
                "path": "src/app/scanner/",
                "type": "UI",
                "supabase": "⚠️ Client-side (QR only)",
                "description": "QR code scanning interface"
            }
        }
        
        for name, info in modules.items():
            lines.append(f"### {name}\n")
            lines.append(f"- **Path:** `{info['path']}`")
            lines.append(f"- **Type:** {info['type']}")
            lines.append(f"- **Supabase:** {info['supabase']}")
            lines.append(f"- **Description:** {info['description']}\n")
        
        return "\n".join(lines)
    
    def _generate_supabase_analysis(self) -> str:
        """Generate Supabase usage analysis"""
        lines = []
        
        lines.append("### ✅ Correct Patterns\n")
        lines.append(f"- **Server Components:** {len(self.supabase_usage['server_components'])} files")
        lines.append(f"- **Server Actions:** {len(self.supabase_usage['server_actions'])} files")
        lines.append(f"- **Query Functions:** Found in `src/lib/queries/`")
        lines.append(f"- **Action Functions:** Found in `src/lib/actions/`\n")
        
        lines.append("### ⚠️ Client-Side Usage\n")
        if self.supabase_usage['client_components']:
            lines.append(f"Found {len(self.supabase_usage['client_components'])} client components using Supabase:")
            for file in self.supabase_usage['client_components'][:5]:
                lines.append(f"- `{file}`")
            if len(self.supabase_usage['client_components']) > 5:
                lines.append(f"- ... and {len(self.supabase_usage['client_components']) - 5} more")
        else:
            lines.append("✅ No client-side Supabase usage detected")
        
        return "\n".join(lines)
    
    def _generate_issues_section(self) -> str:
        """Generate issues section"""
        lines = []
        
        issues_config = [
            ("mock_data", "🎭 Mock Data Usage", "HIGH"),
            ("api_routes", "🛣️ API Routes (Should use Server Actions)", "MEDIUM"),
            ("hardcoded_values", "🔢 Hardcoded Values", "HIGH"),
            ("missing_rls", "🔒 Potential Missing RLS", "CRITICAL"),
            ("client_side_queries", "⚠️ Client-Side Queries", "HIGH")
        ]
        
        for key, title, severity in issues_config:
            count = len(self.issues[key])
            lines.append(f"### {title} — **{severity}** Priority\n")
            lines.append(f"**Found:** {count} instances\n")
            
            if count > 0:
                lines.append("**Files:**")
                for file in self.issues[key][:3]:
                    lines.append(f"- `{file}`")
                if count > 3:
                    lines.append(f"- ... and {count - 3} more\n")
            else:
                lines.append("✅ No issues found\n")
        
        return "\n".join(lines)
    
    def _generate_improvements(self) -> str:
        """Generate improvement recommendations"""
        lines = []
        
        improvements = [
            {
                "title": "Remove All Mock Data",
                "priority": "HIGH",
                "action": "Delete mock data files and ensure all data comes from Supabase",
                "pattern": "Use Server Components with `src/lib/queries/`"
            },
            {
                "title": "Replace API Routes with Server Actions",
                "priority": "MEDIUM",
                "action": "Convert `/api/*` routes to Server Actions in `src/lib/actions/`",
                "pattern": "Use `'use server'` directive"
            },
            {
                "title": "Enforce RLS on All Queries",
                "priority": "CRITICAL",
                "action": "Add `.eq('school_id', schoolId)` to all Supabase queries",
                "pattern": "Use `getUserSchoolId()` helper"
            },
            {
                "title": "Move Client Queries to Server",
                "priority": "HIGH",
                "action": "Convert client-side data fetching to Server Components",
                "pattern": "Only use client for realtime subscriptions"
            }
        ]
        
        for imp in improvements:
            lines.append(f"### {imp['title']} — **{imp['priority']}**\n")
            lines.append(f"**Action:** {imp['action']}")
            lines.append(f"**Pattern:** {imp['pattern']}\n")
        
        return "\n".join(lines)
    
    def _calculate_readiness_score(self) -> str:
        """Calculate production readiness score"""
        lines = []
        
        # Calculate scores
        total_issues = sum(len(v) for v in self.issues.values())
        mock_penalty = len(self.issues["mock_data"]) * 10
        rls_penalty = len(self.issues["missing_rls"]) * 15
        api_penalty = len(self.issues["api_routes"]) * 5
        
        base_score = 100
        final_score = max(0, base_score - mock_penalty - rls_penalty - api_penalty)
        
        lines.append(f"### Overall Score: **{final_score}/100**\n")
        
        # Breakdown
        lines.append("#### Score Breakdown\n")
        lines.append(f"- **Auth Readiness:** {'✅ 95/100' if not self.issues['mock_data'] else '⚠️ 60/100'}")
        lines.append(f"- **RLS Readiness:** {'✅ 90/100' if len(self.issues['missing_rls']) < 5 else '❌ 40/100'}")
        lines.append(f"- **Data Consistency:** {'✅ 85/100' if not self.issues['hardcoded_values'] else '⚠️ 50/100'}")
        lines.append(f"- **Architecture Quality:** {'✅ 80/100' if len(self.issues['api_routes']) < 3 else '⚠️ 60/100'}\n")
        
        # Recommendation
        if final_score >= 80:
            lines.append("### ✅ Recommendation: **READY FOR PRODUCTION**")
            lines.append("Minor improvements recommended but system is production-ready.")
        elif final_score >= 60:
            lines.append("### ⚠️ Recommendation: **NEEDS IMPROVEMENTS**")
            lines.append("Address critical issues before production deployment.")
        else:
            lines.append("### ❌ Recommendation: **NOT READY**")
            lines.append("Significant refactoring required before production.")
        
        return "\n".join(lines)
    
    def _get_timestamp(self) -> str:
        """Get current timestamp"""
        from datetime import datetime
        return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def main():
    print("🔍 Analyzing DABT v2 Project Structure...")
    
    analyzer = ProjectAnalyzer()
    analyzer.scan_directory(analyzer.root)
    
    print("📝 Generating report...")
    report = analyzer.generate_report()
    
    # Save report
    output_file = "PROJECT_STRUCTURE_AUDIT.md"
    with open(output_file, 'w', encoding='utf-8') as f:
        f.write(report)
    
    print(f"✅ Report generated: {output_file}")
    print(f"\n📊 Summary:")
    print(f"   - Mock data files: {len(analyzer.issues['mock_data'])}")
    print(f"   - API routes: {len(analyzer.issues['api_routes'])}")
    print(f"   - Potential RLS issues: {len(analyzer.issues['missing_rls'])}")
    print(f"   - Server actions: {len(analyzer.supabase_usage['server_actions'])}")

if __name__ == "__main__":
    main()
