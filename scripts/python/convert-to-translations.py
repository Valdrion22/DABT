#!/usr/bin/env python3
"""
Script to help identify hardcoded text in React/TypeScript components
that needs to be converted to use the translation system.

Usage:
    python convert-to-translations.py <directory>
"""

import os
import re
import sys
from pathlib import Path

def find_hardcoded_text(file_path):
    """Find hardcoded Arabic and English text in a file."""
    with open(file_path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Find Arabic text (Unicode range for Arabic characters)
    arabic_pattern = r'[\'"`]([^\'"`]*[\u0600-\u06FF]+[^\'"`]*)[\'"`]'
    arabic_matches = re.findall(arabic_pattern, content)
    
    # Find English text in JSX (common UI strings)
    english_ui_pattern = r'>\s*([A-Z][a-zA-Z\s]{3,30})\s*<'
    english_matches = re.findall(english_ui_pattern, content)
    
    return {
        'arabic': list(set(arabic_matches)),
        'english': list(set(english_matches))
    }

def scan_directory(directory):
    """Scan directory for React/TypeScript files with hardcoded text."""
    results = {}
    
    for root, dirs, files in os.walk(directory):
        # Skip node_modules and .next
        dirs[:] = [d for d in dirs if d not in ['node_modules', '.next', '.git']]
        
        for file in files:
            if file.endswith(('.tsx', '.ts', '.jsx', '.js')):
                file_path = os.path.join(root, file)
                matches = find_hardcoded_text(file_path)
                
                if matches['arabic'] or matches['english']:
                    results[file_path] = matches
    
    return results

def main():
    if len(sys.argv) < 2:
        print("Usage: python convert-to-translations.py <directory>")
        sys.exit(1)
    
    directory = sys.argv[1]
    
    if not os.path.isdir(directory):
        print(f"Error: {directory} is not a valid directory")
        sys.exit(1)
    
    print(f"Scanning {directory} for hardcoded text...")
    results = scan_directory(directory)
    
    print(f"\nFound {len(results)} files with hardcoded text:\n")
    
    for file_path, matches in sorted(results.items(), key=lambda x: len(x[1]['arabic']) + len(x[1]['english']), reverse=True):
        rel_path = os.path.relpath(file_path, directory)
        total = len(matches['arabic']) + len(matches['english'])
        print(f"\n{rel_path} ({total} strings)")
        
        if matches['arabic']:
            print(f"  Arabic: {len(matches['arabic'])} strings")
            for text in matches['arabic'][:3]:  # Show first 3
                print(f"    - {text[:50]}...")
        
        if matches['english']:
            print(f"  English: {len(matches['english'])} strings")
            for text in matches['english'][:3]:  # Show first 3
                print(f"    - {text}")

if __name__ == '__main__':
    main()
