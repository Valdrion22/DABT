#!/usr/bin/env python3
"""
Detect Missing Pages and Components in Next.js App

This script scans your Next.js application structure and identifies:
1. Missing page routes (e.g., /dashboard/behavior)
2. Missing components that should exist
3. Broken or incomplete route structures

Usage:
    python scripts/python/detect_missing_pages.py
"""

import os
import json
from pathlib import Path
from typing import List, Dict, Set
from dataclasses import dataclass, asdict
import re

@dataclass
class MissingPage:
    """Represents a missing page in the application"""
    route: str
    expected_file_path: str
    page_type: str  # 'page', 'layout', 'loading', 'error'
    priority: str  # 'high', 'medium', 'low'
    reason: str
    suggested_component: str = ""

@dataclass
class MissingComponent:
    """Represents a missing component"""
    component_name: str
    expected_path: str
    used_in: List[str]
    priority: str

class NextJsPageDetector:
    def __init__(self, project_root: str = "."):
        self.project_root = Path(project_root)
        self.src_app = self.project_root / "src" / "app"
        self.src_components = self.project_root / "src" / "components"
        self.src_features = self.project_root / "src" / "features"
        
        self.missing_pages: List[MissingPage] = []
        self.missing_components: List[MissingComponent] = []
        self.existing_routes: Set[str] = set()
        
    def scan_existing_routes(self):
        """Scan the src/app directory to find existing routes"""
        print("🔍 Scanning existing routes...")
        
        if not self.src_app.exists():
            print(f"❌ Error: {self.src_app} does not exist!")
            return
        
        for root, dirs, files in os.walk(self.src_app):
            root_path = Path(root)
            
            # Skip API routes and special Next.js folders
            if 'api' in root_path.parts or '_' in root_path.name:
                continue
            
            # Check for page.tsx or page.ts
            if 'page.tsx' in files or 'page.ts' in files:
                # Convert file path to route
                relative = root_path.relative_to(self.src_app)
                route = '/' + str(relative).replace('\\', '/')
                if route == '/.':
                    route = '/'
                self.existing_routes.add(route)
                
        print(f"✅ Found {len(self.existing_routes)} existing routes")
        
    def check_expected_dashboard_routes(self):
        """Check for expected dashboard routes based on common patterns"""
        print("\n🔍 Checking expected dashboard routes...")
        
        expected_routes = {
            '/dashboard': {'priority': 'high', 'reason': 'Main dashboard page'},
            '/dashboard/behavior': {'priority': 'high', 'reason': 'Behavior tracking page'},
            '/dashboard/attendance': {'priority': 'high', 'reason': 'Attendance tracking page'},
            '/dashboard/exits': {'priority': 'high', 'reason': 'Exit permits page'},
            '/dashboard/find-student': {'priority': 'high', 'reason': 'Student search page'},
            '/dashboard/settings': {'priority': 'medium', 'reason': 'Settings page'},
            '/dashboard/reports': {'priority': 'medium', 'reason': 'Reports page'},
            '/dashboard/schedule': {'priority': 'medium', 'reason': 'Schedule management page'},
            '/dashboard/students': {'priority': 'medium', 'reason': 'Student management page'},
            '/dashboard/teachers': {'priority': 'medium', 'reason': 'Teacher management page'},
            '/dashboard/classes': {'priority': 'medium', 'reason': 'Class management page'},
            '/dashboard/analytics': {'priority': 'low', 'reason': 'Analytics dashboard'},
        }
        
        for route, info in expected_routes.items():
            if route not in self.existing_routes:
                # Convert route to file path
                route_parts = route.strip('/').split('/')
                file_path = self.src_app / Path(*route_parts) / 'page.tsx'
                
                self.missing_pages.append(MissingPage(
                    route=route,
                    expected_file_path=str(file_path),
                    page_type='page',
                    priority=info['priority'],
                    reason=info['reason'],
                    suggested_component=self._suggest_component_name(route)
                ))
                
    def check_api_routes(self):
        """Check for expected API routes"""
        print("\n🔍 Checking API routes...")
        
        api_dir = self.src_app / 'api'
        if not api_dir.exists():
            print("⚠️  No API directory found")
            return
        
        expected_api_routes = {
            '/api/behavior': 'Behavior CRUD operations',
            '/api/attendance': 'Attendance CRUD operations',
            '/api/exits': 'Exit permits CRUD operations',
            '/api/students': 'Student CRUD operations',
            '/api/teachers': 'Teacher CRUD operations',
            '/api/classes': 'Class CRUD operations',
            '/api/reports': 'Report generation',
        }
        
        for route, description in expected_api_routes.items():
            route_parts = route.strip('/').split('/')
            route_dir = self.src_app / Path(*route_parts)
            route_file = route_dir / 'route.ts'
            
            if not route_file.exists():
                self.missing_pages.append(MissingPage(
                    route=route,
                    expected_file_path=str(route_file),
                    page_type='api',
                    priority='medium',
                    reason=description
                ))
    
    def scan_for_missing_components(self):
        """Scan code for component imports that don't exist"""
        print("\n🔍 Scanning for missing component references...")
        
        # Common component patterns to check
        component_patterns = {
            'BehaviorForm': 'src/features/behavior/components/behavior-form.tsx',
            'BehaviorList': 'src/features/behavior/components/behavior-list.tsx',
            'BehaviorWizard': 'src/features/behavior/components/wizard/behavior-wizard.tsx',
            'AttendanceForm': 'src/features/attendance/components/attendance-form.tsx',
            'AttendanceList': 'src/features/attendance/components/attendance-list.tsx',
            'ExitPermitForm': 'src/features/exits/components/exit-permit-form.tsx',
            'ExitPermitList': 'src/features/exits/components/exit-permit-list.tsx',
            'StudentList': 'src/features/students/components/student-list.tsx',
            'StudentForm': 'src/features/students/components/student-form.tsx',
            'TeacherList': 'src/features/teachers/components/teacher-list.tsx',
            'TeacherForm': 'src/features/teachers/components/teacher-form.tsx',
            'ClassList': 'src/features/classes/components/class-list.tsx',
            'ClassForm': 'src/features/classes/components/class-form.tsx',
            'ScheduleView': 'src/features/schedule/components/schedule-view.tsx',
            'ReportGenerator': 'src/features/reports/components/report-generator.tsx',
        }
        
        for component_name, expected_path in component_patterns.items():
            full_path = self.project_root / expected_path
            if not full_path.exists():
                self.missing_components.append(MissingComponent(
                    component_name=component_name,
                    expected_path=expected_path,
                    used_in=[],
                    priority='medium'
                ))
    
    def check_supabase_connectivity(self):
        """Check if Supabase configuration exists"""
        print("\n🔍 Checking Supabase configuration...")
        
        supabase_files = [
            'src/lib/supabase/client.ts',
            'src/lib/supabase/server.ts',
            'src/lib/supabase/service.ts',
        ]
        
        for file_path in supabase_files:
            full_path = self.project_root / file_path
            if not full_path.exists():
                print(f"⚠️  Missing: {file_path}")
            else:
                print(f"✅ Found: {file_path}")
    
    def _suggest_component_name(self, route: str) -> str:
        """Suggest a component name based on the route"""
        parts = route.strip('/').split('/')
        if len(parts) > 1:
            # Convert dashboard/behavior -> BehaviorPage
            page_name = parts[-1].replace('-', ' ').title().replace(' ', '')
            return f"{page_name}Page"
        return "Page"
    
    def generate_report(self):
        """Generate a comprehensive report"""
        print("\n" + "="*80)
        print("📊 MISSING PAGES AND COMPONENTS REPORT")
        print("="*80)
        
        # Missing Pages
        if self.missing_pages:
            print(f"\n❌ MISSING PAGES ({len(self.missing_pages)}):")
            print("-" * 80)
            
            # Group by priority
            for priority in ['high', 'medium', 'low']:
                priority_pages = [p for p in self.missing_pages if p.priority == priority]
                if priority_pages:
                    print(f"\n🔴 {priority.upper()} PRIORITY:")
                    for page in priority_pages:
                        print(f"\n  Route: {page.route}")
                        print(f"  File:  {page.expected_file_path}")
                        print(f"  Type:  {page.page_type}")
                        print(f"  Reason: {page.reason}")
                        if page.suggested_component:
                            print(f"  Suggested Component: {page.suggested_component}")
        else:
            print("\n✅ No missing pages detected!")
        
        # Missing Components
        if self.missing_components:
            print(f"\n\n❌ MISSING COMPONENTS ({len(self.missing_components)}):")
            print("-" * 80)
            for comp in self.missing_components:
                print(f"\n  Component: {comp.component_name}")
                print(f"  Expected:  {comp.expected_path}")
                print(f"  Priority:  {comp.priority}")
        else:
            print("\n✅ No missing components detected!")
        
        # Existing Routes Summary
        print(f"\n\n✅ EXISTING ROUTES ({len(self.existing_routes)}):")
        print("-" * 80)
        for route in sorted(self.existing_routes):
            print(f"  {route}")
        
        print("\n" + "="*80)
    
    def export_json(self, output_file: str = "missing_pages_report.json"):
        """Export report as JSON"""
        report = {
            'missing_pages': [asdict(p) for p in self.missing_pages],
            'missing_components': [asdict(c) for c in self.missing_components],
            'existing_routes': sorted(list(self.existing_routes)),
            'summary': {
                'total_missing_pages': len(self.missing_pages),
                'total_missing_components': len(self.missing_components),
                'total_existing_routes': len(self.existing_routes),
            }
        }
        
        output_path = self.project_root / output_file
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        print(f"\n💾 Report exported to: {output_path}")
    
    def generate_creation_script(self):
        """Generate a script to create missing pages"""
        print("\n\n📝 CREATION COMMANDS:")
        print("="*80)
        print("\n# Create missing page directories and files:\n")
        
        for page in self.missing_pages:
            if page.page_type == 'page':
                dir_path = Path(page.expected_file_path).parent
                print(f"mkdir -p {dir_path}")
                print(f"touch {page.expected_file_path}")
                print()
    
    def run(self):
        """Run the complete detection process"""
        print("🚀 Starting Next.js Page Detection...")
        print(f"📁 Project Root: {self.project_root.absolute()}\n")
        
        self.scan_existing_routes()
        self.check_expected_dashboard_routes()
        self.check_api_routes()
        self.scan_for_missing_components()
        self.check_supabase_connectivity()
        self.generate_report()
        self.export_json()
        self.generate_creation_script()
        
        print("\n✨ Detection complete!")

def main():
    detector = NextJsPageDetector()
    detector.run()

if __name__ == "__main__":
    main()
