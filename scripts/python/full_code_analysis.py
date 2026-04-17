#!/usr/bin/env python3
"""
Full Code Analysis Tool
Combines TypeScript diagnostics and API optimization analysis
"""

import sys
import json
from pathlib import Path
from scan_typescript_diagnostics import TypeScriptDiagnosticsScanner
from analyze_api_optimization import APIOptimizationAnalyzer

def main():
    print("="*80)
    print("🔍 FULL CODE ANALYSIS")
    print("="*80)
    print("\nThis tool will:")
    print("  1. Scan for TypeScript errors and type issues")
    print("  2. Analyze API usage and suggest optimizations")
    print("  3. Identify unnecessary API routes")
    print("  4. Find performance bottlenecks")
    print("\n" + "="*80 + "\n")
    
    # Run TypeScript diagnostics
    print("PHASE 1: TypeScript Diagnostics")
    print("-" * 80)
    ts_scanner = TypeScriptDiagnosticsScanner()
    ts_report = ts_scanner.scan_project()
    ts_scanner.print_report(ts_report)
    ts_scanner.save_report(ts_report, 'typescript_diagnostics_report.json')
    
    print("\n\n")
    
    # Run API optimization analysis
    print("PHASE 2: API Optimization Analysis")
    print("-" * 80)
    api_analyzer = APIOptimizationAnalyzer()
    api_report = api_analyzer.generate_report()
    api_analyzer.print_report(api_report)
    api_analyzer.save_report(api_report, 'api_optimization_report.json')
    
    # Generate combined summary
    print("\n" + "="*80)
    print("📋 COMBINED SUMMARY")
    print("="*80)
    
    print(f"\n🔴 TypeScript Issues: {ts_report['total_errors']}")
    if ts_report['errors_by_category']:
        for category, count in ts_report['errors_by_category'].items():
            print(f"   • {category}: {count}")
    
    print(f"\n🟡 API Optimization Opportunities: {api_report['summary']['optimization_suggestions']}")
    print(f"   • Unnecessary API routes: {api_report['summary']['unnecessary_api_routes']}")
    print(f"   • Total API routes: {api_report['summary']['total_api_routes']}")
    print(f"   • Direct Supabase queries: {api_report['summary']['direct_supabase_queries']}")
    
    # Priority actions
    print("\n🎯 TOP PRIORITY ACTIONS:")
    priority_actions = []
    
    # From TypeScript errors
    if ts_report['total_errors'] > 0:
        priority_actions.append({
            'priority': 1,
            'action': f"Fix {ts_report['total_errors']} TypeScript errors",
            'impact': 'Critical - prevents compilation'
        })
    
    # From API optimization
    if api_report['summary']['unnecessary_api_routes'] > 0:
        priority_actions.append({
            'priority': 2,
            'action': f"Remove {api_report['summary']['unnecessary_api_routes']} unnecessary API routes",
            'impact': 'High - improves performance and simplifies code'
        })
    
    # From optimization suggestions
    high_priority_opts = [
        s for s in api_report['optimization_suggestions'] 
        if s['severity'] == 'high'
    ]
    if high_priority_opts:
        priority_actions.append({
            'priority': 3,
            'action': f"Fix {len(high_priority_opts)} high-priority performance issues",
            'impact': 'High - significantly improves performance'
        })
    
    for action in sorted(priority_actions, key=lambda x: x['priority']):
        print(f"\n  {action['priority']}. {action['action']}")
        print(f"     Impact: {action['impact']}")
    
    print("\n" + "="*80)
    print("✅ Full analysis complete!")
    print("📄 Reports saved:")
    print("   • typescript_diagnostics_report.json")
    print("   • api_optimization_report.json")
    print("="*80 + "\n")
    
    return 0


if __name__ == '__main__':
    exit(main())
