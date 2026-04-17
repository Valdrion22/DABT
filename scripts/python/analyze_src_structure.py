#!/usr/bin/env python3
"""
Analyze src/ directory structure and generate migration plan
"""

import os
import json
from pathlib import Path
from collections import defaultdict
import re

class SrcAnalyzer:
    def __init__(self, src_path="src"):
        self.src_path = Path(src_path)
        self.stats = defaultdict(int)
        self.files_by_type = defaultdict(list)
        self.imports = defaultdict(list)
        self.duplicates = defaultdict(list)
        
    def analyze(self):
        """Run complete analysis"""
        print("🔍 Analyzing src/ directory structure...")
        
        self.count_files()
        self.find_duplicates()
        self.analyze_imports()
        self.identify_features()
        
        self.generate_report()
        self.generate_migration_script()
        
    def count_files(self):
        """Count files by directory and type"""
        for root, dirs, files in os.walk(self.src_path):
            rel_path = Path(root).relative_to(self.src_path)
            
            for file in files:
                if file.endswith(('.ts', '.tsx', '.js', '.jsx')):
                    self.stats['total_files'] += 1
                    
                    # Count by directory
                    top_dir = str(rel_path).split(os.sep)[0] if str(rel_path) != '.' else 'root'
                    self.stats[f'files_in_{top_dir}'] += 1
                    
                    # Count by extension
                    ext = Path(file).suffix
                    self.stats[f'files_{ext}'] += 1
                    
                    # Store file info
                    file_path = Path(root) / file
                    self.files_by_type[top_dir].append(str(file_path))
                    
    def find_duplicates(self):
        """Find duplicate directory structures"""
        # Check for hooks
        hooks_dirs = []
        types_dirs = []
        
        for root, dirs, files in os.walk(self.src_path):
            if 'hooks' in dirs:
                hooks_dirs.append(Path(root) / 'hooks')
            if 'types' in dirs:
                types_dirs.append(Path(root) / 'types')
                
        if len(hooks_dirs) > 1:
            self.duplicates['hooks'] = [str(d) for d in hooks_dirs]
        if len(types_dirs) > 1:
            self.duplicates['types'] = [str(d) for d in types_dirs]
            
    def analyze_imports(self):
        """Analyze import statements"""
        import_pattern = re.compile(r"import\s+.*?\s+from\s+['\"](@/[^'\"]+)['\"]")
        
        for root, dirs, files in os.walk(self.src_path):
            for file in files:
                if file.endswith(('.ts', '.tsx')):
                    file_path = Path(root) / file
                    try:
                        with open(file_path, 'r', encoding='utf-8') as f:
                            content = f.read()
                            matches = import_pattern.findall(content)
                            for match in matches:
                                self.imports[match].append(str(file_path))
                    except Exception as e:
                        pass
                        
    def identify_features(self):
        """Identify potential features based on directory structure"""
        features = set()
        
        # Check components directory
        components_dir = self.src_path / 'components'
        if components_dir.exists():
            for item in components_dir.iterdir():
                if item.is_dir() and item.name not in ['ui', 'layout', 'navigation', 'shared', 'decorative']:
                    features.add(item.name)
                    
        # Check app/dashboard directory
        dashboard_dir = self.src_path / 'app' / 'dashboard'
        if dashboard_dir.exists():
            for item in dashboard_dir.iterdir():
                if item.is_dir() and not item.name.startswith('_'):
                    features.add(item.name)
                    
        self.stats['identified_features'] = len(features)
        self.stats['features'] = sorted(list(features))
        
    def generate_report(self):
        """Generate analysis report"""
        print("\n" + "="*70)
        print("📊 SRC DIRECTORY ANALYSIS REPORT")
        print("="*70)
        
        print("\n📁 FILE COUNTS")
        print(f"   Total files: {self.stats['total_files']}")
        print(f"   TypeScript files: {self.stats.get('files_.ts', 0)}")
        print(f"   TSX files: {self.stats.get('files_.tsx', 0)}")
        
        print("\n📂 FILES BY DIRECTORY")
        for key, value in sorted(self.stats.items()):
            if key.startswith('files_in_'):
                dir_name = key.replace('files_in_', '')
                print(f"   {dir_name}: {value} files")
                
        print("\n🔄 DUPLICATE DIRECTORIES")
        if self.duplicates:
            for name, paths in self.duplicates.items():
                print(f"   ❌ {name}/ found in {len(paths)} locations:")
                for path in paths:
                    print(f"      - {path}")
        else:
            print("   ✅ No duplicates found")
            
        print("\n🎯 IDENTIFIED FEATURES")
        if 'features' in self.stats:
            print(f"   Found {self.stats['identified_features']} potential features:")
            for feature in self.stats['features']:
                print(f"      - {feature}")
                
        print("\n📦 MOST IMPORTED PATHS")
        sorted_imports = sorted(self.imports.items(), key=lambda x: len(x[1]), reverse=True)[:10]
        for path, files in sorted_imports:
            print(f"   {path}: {len(files)} imports")
            
        print("\n" + "="*70)
        
        # Save detailed report
        report_path = Path('docs/refactoring/SRC_ANALYSIS_REPORT.json')
        report_path.parent.mkdir(parents=True, exist_ok=True)
        
        report_data = {
            'stats': dict(self.stats),
            'duplicates': dict(self.duplicates),
            'top_imports': {k: len(v) for k, v in sorted_imports},
            'files_by_directory': {k: len(v) for k, v in self.files_by_type.items()}
        }
        
        with open(report_path, 'w', encoding='utf-8') as f:
            json.dump(report_data, f, indent=2)
            
        print(f"\n✅ Detailed report saved: {report_path}")
        
    def generate_migration_script(self):
        """Generate PowerShell migration script"""
        script_path = Path('scripts/dev/migrate-src-structure.ps1')
        script_path.parent.mkdir(parents=True, exist_ok=True)
        
        script = """# Source Directory Migration Script
# Generated automatically - review before running!

Write-Host "🏗️ Starting src/ directory restructuring..." -ForegroundColor Cyan

# Phase 1: Create new directory structure
Write-Host "`n📁 Phase 1: Creating new directory structure..." -ForegroundColor Yellow

"""
        
        # Add directory creation commands
        directories = [
            "src/features/attendance/components",
            "src/features/attendance/hooks",
            "src/features/attendance/types",
            "src/features/attendance/utils",
            "src/features/behavior/components",
            "src/features/behavior/hooks",
            "src/features/behavior/types",
            "src/features/behavior/utils",
            "src/features/exits/components",
            "src/features/exits/hooks",
            "src/features/exits/types",
            "src/features/exits/utils",
            "src/features/students/components",
            "src/features/students/hooks",
            "src/features/students/types",
            "src/features/students/utils",
            "src/features/scanner/components",
            "src/features/scanner/hooks",
            "src/features/scanner/types",
            "src/features/scanner/utils",
            "src/features/auth/components",
            "src/features/auth/hooks",
            "src/features/auth/types",
            "src/features/auth/utils",
            "src/lib/api/client/hooks",
            "src/lib/api/client/fetchers",
            "src/lib/api/server/queries",
            "src/lib/api/server/mutations",
            "src/lib/database/schemas",
            "src/lib/utils/date",
            "src/lib/utils/format",
            "src/lib/utils/validation",
            "src/lib/utils/helpers",
            "src/components/layout/header",
            "src/components/layout/sidebar",
            "src/components/layout/footer",
            "src/components/navigation",
            "src/components/shared",
            "src/types/models",
            "src/types/api",
            "src/types/ui"
        ]
        
        for dir_path in directories:
            script += f'New-Item -ItemType Directory -Force -Path "{dir_path}" | Out-Null\n'
            
        script += """
Write-Host "✅ Directory structure created" -ForegroundColor Green

# Phase 2: Move components to features
Write-Host "`n📦 Phase 2: Moving components to features..." -ForegroundColor Yellow

# Behavior feature
if (Test-Path "src/components/behavior") {
    Write-Host "   Moving behavior components..."
    Get-ChildItem -Path "src/components/behavior" -Recurse | Move-Item -Destination "src/features/behavior/components/" -Force
}

# Exits feature
if (Test-Path "src/components/exits") {
    Write-Host "   Moving exits components..."
    Get-ChildItem -Path "src/components/exits" -Recurse | Move-Item -Destination "src/features/exits/components/" -Force
}

# Students feature
if (Test-Path "src/components/students") {
    Write-Host "   Moving students components..."
    Get-ChildItem -Path "src/components/students" -Recurse | Move-Item -Destination "src/features/students/components/" -Force
}

# Scanner feature
if (Test-Path "src/components/scanner") {
    Write-Host "   Moving scanner components..."
    Get-ChildItem -Path "src/components/scanner" -Recurse | Move-Item -Destination "src/features/scanner/components/" -Force
}

# Auth feature
if (Test-Path "src/components/auth") {
    Write-Host "   Moving auth components..."
    Get-ChildItem -Path "src/components/auth" -Recurse | Move-Item -Destination "src/features/auth/components/" -Force
}

Write-Host "✅ Components moved to features" -ForegroundColor Green

# Phase 3: Reorganize lib
Write-Host "`n🔧 Phase 3: Reorganizing lib directory..." -ForegroundColor Yellow

# Move queries
if (Test-Path "src/lib/queries") {
    Write-Host "   Moving queries..."
    Move-Item -Path "src/lib/queries" -Destination "src/lib/api/server/queries" -Force
}

# Move actions to mutations
if (Test-Path "src/lib/actions") {
    Write-Host "   Moving actions to mutations..."
    Move-Item -Path "src/lib/actions" -Destination "src/lib/api/server/mutations" -Force
}

# Move hooks
if (Test-Path "src/lib/hooks") {
    Write-Host "   Moving lib hooks to root hooks..."
    Get-ChildItem -Path "src/lib/hooks" -File | Move-Item -Destination "src/hooks/" -Force
    Remove-Item -Path "src/lib/hooks" -Recurse -Force
}

Write-Host "✅ Lib reorganized" -ForegroundColor Green

# Phase 4: Delete deprecated code
Write-Host "`n🗑️ Phase 4: Deleting deprecated code..." -ForegroundColor Yellow

if (Test-Path "src/lib/data-provider") {
    Write-Host "   Deleting data-provider..."
    Remove-Item -Path "src/lib/data-provider" -Recurse -Force
}

Write-Host "✅ Deprecated code removed" -ForegroundColor Green

Write-Host "`n🎉 Migration complete!" -ForegroundColor Green
Write-Host "`n⚠️  IMPORTANT: You must now update all import paths!" -ForegroundColor Yellow
Write-Host "   See docs/refactoring/SRC_RESTRUCTURING_PLAN.md for details" -ForegroundColor Yellow
"""
        
        with open(script_path, 'w', encoding='utf-8') as f:
            f.write(script)
            
        print(f"✅ Migration script generated: {script_path}")
        print(f"   Review the script before running!")

def main():
    analyzer = SrcAnalyzer()
    analyzer.analyze()
    
    print("\n" + "="*70)
    print("📝 NEXT STEPS")
    print("="*70)
    print("1. Review the analysis report: docs/refactoring/SRC_ANALYSIS_REPORT.json")
    print("2. Review the migration plan: docs/refactoring/SRC_RESTRUCTURING_PLAN.md")
    print("3. Review the migration script: scripts/dev/migrate-src-structure.ps1")
    print("4. Run the migration script (after review!)")
    print("5. Update import paths in all files")
    print("6. Test the application")
    print("="*70)

if __name__ == "__main__":
    main()
