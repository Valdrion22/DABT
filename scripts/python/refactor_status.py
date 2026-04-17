#!/usr/bin/env python3
"""
Quick Refactoring Status Dashboard
Shows current progress at a glance
"""

import json
from pathlib import Path
from datetime import datetime

def load_latest_scan():
    """Load the latest scan report"""
    json_files = [
        Path('REFACTORING_SCAN_REPORT.json'),
        Path('report.json')
    ]
    
    for json_file in json_files:
        if json_file.exists():
            with open(json_file, 'r') as f:
                return json.load(f)
    return None

def print_dashboard():
    """Print status dashboard"""
    
    print("=" * 70)
    print(" 🚀 DABT v2 REFACTORING STATUS DASHBOARD")
    print("=" * 70)
    print()
    
    # Try to load scan data
    data = load_latest_scan()
    
    if data:
        score = data['score']
        stats = data['stats']
        
        # Score with visual indicator
        print(f"📊 PRODUCTION READINESS SCORE")
        print(f"   {score}/100 ", end="")
        
        # Progress bar
        filled = int(score / 5)
        empty = 20 - filled
        bar = "█" * filled + "░" * empty
        print(f"[{bar}]")
        
        if score >= 90:
            print("   ✅ EXCELLENT - Ready for production!")
        elif score >= 80:
            print("   ✅ GOOD - Minor fixes needed")
        elif score >= 60:
            print("   ⚠️  FAIR - Important fixes required")
        else:
            print("   ❌ POOR - Critical issues must be fixed")
        
        print()
        
        # Issue breakdown
        print("🔍 ISSUE BREAKDOWN")
        print(f"   🔴 Critical:  {stats['critical']:3d} issues")
        print(f"   🟠 High:      {stats['high']:3d} issues")
        print(f"   🟡 Medium:    {stats['medium']:3d} issues")
        print(f"   🟢 Low:       {stats['low']:3d} issues")
        print(f"   ━━━━━━━━━━━━━━━━━━━━")
        print(f"   📝 Total:     {stats['total_issues']:3d} issues")
        print()
        
        # By category
        print("📂 ISSUES BY CATEGORY")
        for category, count in stats['by_category'].items():
            emoji = {
                'missing_rls': '🔒',
                'hardcoded': '🔢',
                'mock_data': '🎭',
                'client_queries': '⚠️',
                'env_issues': '⚙️'
            }.get(category, '📌')
            print(f"   {emoji} {category:20s} {count:3d}")
        print()
        
        # Top problem files
        print("🎯 TOP 5 FILES NEEDING ATTENTION")
        for i, (file, count) in enumerate(stats['top_files'][:5], 1):
            print(f"   {i}. {file}")
            print(f"      └─ {count} issues")
        print()
        
        # Production readiness
        print("✅ PRODUCTION READINESS CHECKLIST")
        checks = [
            ("No critical issues", stats['critical'] == 0),
            ("< 5 high priority issues", stats['high'] < 5),
            ("Score >= 80", score >= 80),
            ("RLS enforced", stats['by_category'].get('missing_rls', 0) == 0),
            ("No mock data", stats['by_category'].get('mock_data', 0) == 0),
        ]
        
        for check, passed in checks:
            status = "✅" if passed else "❌"
            print(f"   {status} {check}")
        print()
        
        # Timestamp
        print(f"📅 Last Scan: {data.get('timestamp', 'Unknown')}")
        print(f"📁 Files Scanned: {data.get('files_scanned', 0)}")
        
    else:
        print("⚠️  No scan data found!")
        print()
        print("Run: python refactor_scanner.py --json")
        print()
    
    print()
    print("=" * 70)
    print(" 🛠️  QUICK COMMANDS")
    print("=" * 70)
    print()
    print("  python refactor_scanner.py          # Run full scan")
    print("  python refactor_scanner.py --json   # Generate JSON report")
    print("  python refactor_scanner.py --fix-env # Fix environment")
    print("  python auto_fix_rls.py              # Auto-fix RLS issues")
    print()

def main():
    print_dashboard()

if __name__ == "__main__":
    main()
