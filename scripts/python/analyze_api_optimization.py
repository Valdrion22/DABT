#!/usr/bin/env python3
"""
API Optimization Analyzer
Analyzes the codebase to find:
1. Unnecessary API routes that could be direct Supabase queries
2. Redundant API calls
3. Missing optimizations
4. Best practices for Supabase usage
"""

import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any, Set
from collections import defaultdict

class APIOptimizationAnalyzer:
    def __init__(self, root_dir: str = "."):
        self.root_dir = Path(root_dir)
        self.api_routes = []
        self.api_calls = []
        self.supabase_queries = []
        self.optimization_suggestions = []
        
    def scan_api_routes(self) -> List[Dict[str, Any]]:
        """Scan for API route definitions"""
        print("🔍 Scanning API routes...")
        
        api_dir = self.root_dir / 'src' / 'app' / 'api'
        if not api_dir.exists():
            return []
        
        for route_file in api_dir.rglob('route.ts'):
            self._analyze_api_route(route_file)
        
        return self.api_routes
    
    def _analyze_api_route(self, file_path: Path):
        """Analyze a single API route file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Extract route path
            route_path = str(file_path.parent.relative_to(self.root_dir / 'src' / 'app' / 'api'))
            
            # Check if it's just a simple Supabase query wrapper
            has_supabase = 'supabase' in content.lower()
            has_complex_logic = any(keyword in content for keyword in [
                'Promise.all', 'for (', 'while (', 'map(', 'filter(', 'reduce('
            ])
            has_auth_check = 'auth' in content.lower() or 'session' in content.lower()
            has_validation = 'zod' in content.lower() or 'validate' in content.lower()
            
            route_info = {
                'path': f'/api/{route_path}',
                'file': str(file_path.relative_to(self.root_dir)),
                'has_supabase': has_supabase,
                'has_complex_logic': has_complex_logic,
                'has_auth_check': has_auth_check,
                'has_validation': has_validation,
                'line_count': len(content.split('\n')),
                'can_be_direct_query': False
            }
            
            # Determine if this can be a direct Supabase query
            if has_supabase and not has_complex_logic and not has_validation:
                route_info['can_be_direct_query'] = True
                self.optimization_suggestions.append({
                    'type': 'unnecessary_api_route',
                    'file': route_info['file'],
                    'route': route_info['path'],
                    'message': 'This API route is a simple Supabase query wrapper. Consider using direct Supabase client calls.',
                    'severity': 'medium',
                    'savings': 'Reduces latency and simplifies code'
                })
            
            self.api_routes.append(route_info)
            
        except Exception as e:
            print(f"Error analyzing {file_path}: {e}")
    
    def scan_api_calls(self) -> List[Dict[str, Any]]:
        """Scan for API calls in components and hooks"""
        print("🔍 Scanning API calls in components...")
        
        # Scan components and hooks
        for pattern in ['src/components/**/*.tsx', 'src/hooks/**/*.ts', 'src/app/**/*.tsx']:
            for file_path in self.root_dir.glob(pattern):
                if 'node_modules' not in str(file_path):
                    self._analyze_api_calls_in_file(file_path)
        
        return self.api_calls
    
    def _analyze_api_calls_in_file(self, file_path: Path):
        """Analyze API calls in a single file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
                lines = content.split('\n')
            
            # Look for fetch calls to /api
            for line_num, line in enumerate(lines, 1):
                # Pattern: fetch('/api/...')
                if "fetch('/api/" in line or 'fetch("/api/' in line:
                    match = re.search(r'fetch\([\'"](/api/[^\'"]+)', line)
                    if match:
                        api_path = match.group(1)
                        self.api_calls.append({
                            'file': str(file_path.relative_to(self.root_dir)),
                            'line': line_num,
                            'api_path': api_path,
                            'type': 'fetch'
                        })
                
                # Pattern: axios.get('/api/...')
                if "axios.get('/api/" in line or 'axios.get("/api/' in line:
                    match = re.search(r'axios\.get\([\'"](/api/[^\'"]+)', line)
                    if match:
                        api_path = match.group(1)
                        self.api_calls.append({
                            'file': str(file_path.relative_to(self.root_dir)),
                            'line': line_num,
                            'api_path': api_path,
                            'type': 'axios'
                        })
        
        except Exception as e:
            pass  # Skip files that can't be read
    
    def scan_supabase_usage(self) -> List[Dict[str, Any]]:
        """Scan for direct Supabase client usage"""
        print("🔍 Scanning Supabase client usage...")
        
        for pattern in ['src/**/*.ts', 'src/**/*.tsx']:
            for file_path in self.root_dir.glob(pattern):
                if 'node_modules' not in str(file_path):
                    self._analyze_supabase_usage(file_path)
        
        return self.supabase_queries
    
    def _analyze_supabase_usage(self, file_path: Path):
        """Analyze Supabase usage in a file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
            
            # Count Supabase queries
            supabase_patterns = [
                r'supabase\.from\([\'"](\w+)[\'"]',
                r'supabase\.auth',
                r'supabase\.storage',
            ]
            
            for pattern in supabase_patterns:
                matches = re.finditer(pattern, content)
                for match in matches:
                    self.supabase_queries.append({
                        'file': str(file_path.relative_to(self.root_dir)),
                        'pattern': pattern,
                        'table': match.group(1) if 'from' in pattern else 'N/A'
                    })
        
        except Exception as e:
            pass
    
    def analyze_query_optimization(self):
        """Analyze queries for optimization opportunities"""
        print("🔍 Analyzing query optimization opportunities...")
        
        # Look for common anti-patterns
        for file_path in self.root_dir.rglob('*.ts'):
            if 'node_modules' in str(file_path) or '.next' in str(file_path):
                continue
            
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                    lines = content.split('\n')
                
                # Check for N+1 query patterns
                for line_num, line in enumerate(lines, 1):
                    # Pattern: .map(async item => await supabase...)
                    if '.map(' in line and 'await' in line and 'supabase' in line:
                        self.optimization_suggestions.append({
                            'type': 'n_plus_1_query',
                            'file': str(file_path.relative_to(self.root_dir)),
                            'line': line_num,
                            'message': 'Potential N+1 query pattern detected. Consider using batch queries or joins.',
                            'severity': 'high',
                            'code_snippet': line.strip()
                        })
                    
                    # Pattern: Multiple sequential awaits
                    if line.strip().startswith('await supabase'):
                        # Check if next line also has await supabase
                        if line_num < len(lines) and 'await supabase' in lines[line_num]:
                            self.optimization_suggestions.append({
                                'type': 'sequential_queries',
                                'file': str(file_path.relative_to(self.root_dir)),
                                'line': line_num,
                                'message': 'Sequential queries detected. Consider using Promise.all() for parallel execution.',
                                'severity': 'medium',
                                'code_snippet': line.strip()
                            })
                    
                    # Check for missing select() optimization
                    if 'supabase.from(' in line and '.select()' in line and '*' not in line:
                        # Good - specific fields selected
                        pass
                    elif 'supabase.from(' in line and '.select()' not in line:
                        self.optimization_suggestions.append({
                            'type': 'missing_select',
                            'file': str(file_path.relative_to(self.root_dir)),
                            'line': line_num,
                            'message': 'Query without select(). Specify only needed fields to reduce data transfer.',
                            'severity': 'low',
                            'code_snippet': line.strip()
                        })
            
            except Exception as e:
                pass
    
    def generate_report(self) -> Dict[str, Any]:
        """Generate comprehensive optimization report"""
        
        # Scan everything
        self.scan_api_routes()
        self.scan_api_calls()
        self.scan_supabase_usage()
        self.analyze_query_optimization()
        
        # Match API calls with routes
        unnecessary_routes = [
            route for route in self.api_routes 
            if route['can_be_direct_query']
        ]
        
        report = {
            'summary': {
                'total_api_routes': len(self.api_routes),
                'unnecessary_api_routes': len(unnecessary_routes),
                'total_api_calls': len(self.api_calls),
                'direct_supabase_queries': len(self.supabase_queries),
                'optimization_suggestions': len(self.optimization_suggestions)
            },
            'unnecessary_routes': unnecessary_routes,
            'optimization_suggestions': self.optimization_suggestions,
            'api_routes': self.api_routes,
            'recommendations': self._generate_recommendations()
        }
        
        return report
    
    def _generate_recommendations(self) -> List[Dict[str, Any]]:
        """Generate actionable recommendations"""
        recommendations = []
        
        # Group suggestions by type
        suggestions_by_type = defaultdict(list)
        for suggestion in self.optimization_suggestions:
            suggestions_by_type[suggestion['type']].append(suggestion)
        
        if 'unnecessary_api_route' in suggestions_by_type:
            recommendations.append({
                'priority': 'HIGH',
                'category': 'API Simplification',
                'title': 'Remove Unnecessary API Routes',
                'description': f'Found {len(suggestions_by_type["unnecessary_api_route"])} API routes that are simple Supabase wrappers',
                'action': 'Replace these API routes with direct Supabase client calls in your components/hooks',
                'benefits': ['Reduced latency', 'Simpler codebase', 'Fewer files to maintain'],
                'affected_files': [s['file'] for s in suggestions_by_type['unnecessary_api_route']]
            })
        
        if 'n_plus_1_query' in suggestions_by_type:
            recommendations.append({
                'priority': 'HIGH',
                'category': 'Query Performance',
                'title': 'Fix N+1 Query Patterns',
                'description': f'Found {len(suggestions_by_type["n_plus_1_query"])} potential N+1 query patterns',
                'action': 'Use batch queries or Supabase joins to fetch related data in a single query',
                'benefits': ['Dramatically improved performance', 'Reduced database load'],
                'affected_files': list(set(s['file'] for s in suggestions_by_type['n_plus_1_query']))
            })
        
        if 'sequential_queries' in suggestions_by_type:
            recommendations.append({
                'priority': 'MEDIUM',
                'category': 'Query Performance',
                'title': 'Parallelize Independent Queries',
                'description': f'Found {len(suggestions_by_type["sequential_queries"])} sequential query patterns',
                'action': 'Use Promise.all() to execute independent queries in parallel',
                'benefits': ['Faster data loading', 'Better user experience'],
                'affected_files': list(set(s['file'] for s in suggestions_by_type['sequential_queries']))
            })
        
        return recommendations
    
    def print_report(self, report: Dict[str, Any]):
        """Print formatted report"""
        print("\n" + "="*80)
        print("🚀 API OPTIMIZATION ANALYSIS REPORT")
        print("="*80)
        
        print("\n📊 SUMMARY:")
        for key, value in report['summary'].items():
            print(f"  • {key.replace('_', ' ').title()}: {value}")
        
        if report['unnecessary_routes']:
            print(f"\n⚠️  UNNECESSARY API ROUTES ({len(report['unnecessary_routes'])}):")
            for route in report['unnecessary_routes']:
                print(f"\n  Route: {route['path']}")
                print(f"  File: {route['file']}")
                print(f"  💡 Can be replaced with direct Supabase query")
        
        if report['recommendations']:
            print("\n💡 RECOMMENDATIONS:")
            for i, rec in enumerate(report['recommendations'], 1):
                print(f"\n  {i}. [{rec['priority']}] {rec['title']}")
                print(f"     Category: {rec['category']}")
                print(f"     {rec['description']}")
                print(f"     Action: {rec['action']}")
                print(f"     Benefits:")
                for benefit in rec['benefits']:
                    print(f"       • {benefit}")
                print(f"     Affected files: {len(rec['affected_files'])}")
        
        if report['optimization_suggestions']:
            print(f"\n🔧 DETAILED OPTIMIZATION SUGGESTIONS ({len(report['optimization_suggestions'])}):")
            
            # Group by severity
            by_severity = defaultdict(list)
            for suggestion in report['optimization_suggestions']:
                by_severity[suggestion['severity']].append(suggestion)
            
            for severity in ['high', 'medium', 'low']:
                if severity in by_severity:
                    print(f"\n  {severity.upper()} Priority ({len(by_severity[severity])}):")
                    for suggestion in by_severity[severity][:5]:  # Show first 5
                        print(f"    • {suggestion['message']}")
                        print(f"      File: {suggestion['file']}")
                        if 'line' in suggestion:
                            print(f"      Line: {suggestion['line']}")
                    if len(by_severity[severity]) > 5:
                        print(f"    ... and {len(by_severity[severity]) - 5} more")
        
        print("\n" + "="*80)
        print("✅ Analysis complete!")
        print("="*80 + "\n")
    
    def save_report(self, report: Dict[str, Any], output_file: str = 'api_optimization_report.json'):
        """Save report to JSON file"""
        output_path = self.root_dir / output_file
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        print(f"💾 Detailed report saved to: {output_file}")


def main():
    print("🚀 Starting API Optimization Analysis...\n")
    
    analyzer = APIOptimizationAnalyzer()
    report = analyzer.generate_report()
    analyzer.print_report(report)
    analyzer.save_report(report)
    
    return 0


if __name__ == '__main__':
    exit(main())
