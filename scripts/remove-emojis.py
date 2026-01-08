#!/usr/bin/env python3
"""
Emoji Removal Script

This script scans the project for emoji usage in files and removes them.
Exception: This file itself may contain emojis for detection purposes.
"""

import os
import re
import sys
from pathlib import Path

# Emoji regex pattern (comprehensive Unicode emoji ranges)
EMOJI_PATTERN = re.compile(
    "["
    "\U0001F300-\U0001F9FF"  # Miscellaneous Symbols and Pictographs
    "\U0001F600-\U0001F64F"  # Emoticons
    "\U0001F680-\U0001F6FF"  # Transport and Map Symbols
    "\U00002600-\U000026FF"  # Miscellaneous Symbols
    "\U00002700-\U000027BF"  # Dingbats
    "\U0001F1E0-\U0001F1FF"  # Flags (iOS)
    "\U0001F900-\U0001F9FF"  # Supplemental Symbols and Pictographs
    "\U0001FA00-\U0001FA6F"  # Chess Symbols
    "\U0001FA70-\U0001FAFF"  # Symbols and Pictographs Extended-A
    "\U0000200D"              # Zero Width Joiner
    "\U0000203C"              # Double Exclamation Mark
    "\U00002049"              # Exclamation Question Mark
    "\U00002122"              # Trade Mark Sign
    "\U00002139"              # Information Source
    "\U00002194-\U00002199"  # Arrows
    "\U000021A9-\U000021AA"  # Arrows
    "\U0000231A-\U0000231B"  # Watch and Hourglass
    "\U00002328"              # Keyboard
    "\U000023CF"              # Eject Button
    "\U000023E9-\U000023F3"  # Fast-forward buttons
    "\U000023F8-\U000023FA"  # Pause/Play buttons
    "\U000024C2"              # Circled M
    "\U000025AA-\U000025AB"  # Black/White Small Square
    "\U000025B6"              # Play Button
    "\U000025C0"              # Reverse Button
    "\U000025FB-\U000025FE"  # White/Black Medium Square
    "\U00002705"              # White Heavy Check Mark
    "\U0000270A-\U0000270B"  # Fist
    "\U0000270C"              # Victory Hand
    "\U0000270D"              # Writing Hand
    "\U0000270F"              # Pencil
    "\U00002712"              # Black Nib
    "\U00002714"              # Heavy Check Mark
    "\U00002716"              # Heavy Multiplication X
    "\U0000271D"              # Latin Cross
    "\U00002721"              # Star of David
    "\U00002728"              # Sparkles
    "\U00002733-\U00002734"  # Eight Spoked Asterisk
    "\U00002744"              # Snowflake
    "\U00002747"              # Sparkle
    "\U0000274C"              # Cross Mark
    "\U0000274E"              # Negative Squared Cross Mark
    "\U00002753-\U00002755"  # Question Marks
    "\U00002757"              # Heavy Exclamation Mark Symbol
    "\U00002763-\U00002764"  # Hearts
    "\U00002795-\U00002797"  # Plus/Minus/Multiply
    "\U000027A1"              # Black Rightwards Arrow
    "\U000027B0"              # Curly Loop
    "\U000027BF"              # Double Curly Loop
    "\U00002934-\U00002935"  # Arrow pointing right/left
    "\U00002B05-\U00002B07"  # Left/Right/Up Arrow
    "\U00002B1B-\U00002B1C"  # Black/White Large Square
    "\U00002B50"              # White Medium Star
    "\U00002B55"              # Heavy Large Circle
    "\U00003030"              # Wavy Dash
    "\U0000303D"              # Part Alternation Mark
    "\U00003297"              # Circled Ideograph Congratulation
    "\U00003299"              # Circled Ideograph Secret
    "]+",
    flags=re.UNICODE
)

# Files/directories to skip
SKIP_PATHS = {
    'node_modules',
    '.git',
    'coverage',
    'data',
    '.archive',
    'package-lock.json',
    '__pycache__',
    '.pytest_cache'
}

# File extensions to process
EXTENSIONS_TO_PROCESS = {'.md', '.ts', '.js', '.tsx', '.jsx', '.json', '.txt', '.py'}

# Files to skip (scripts specifically for emoji detection/removal)
SKIP_FILES = {
    'scripts/remove-emojis.py',
    'scripts/remove-emojis.js',
    'scripts/detect-emojis.py',
    'scripts/detect-emojis.js'
}


def should_skip_path(file_path: Path) -> bool:
    """Check if path should be skipped"""
    parts = file_path.parts
    return any(part in SKIP_PATHS for part in parts)


def should_process_extension(file_path: Path) -> bool:
    """Check if file extension should be processed"""
    return file_path.suffix.lower() in EXTENSIONS_TO_PROCESS


def should_skip_file(file_path: Path, project_root: Path) -> bool:
    """Check if specific file should be skipped"""
    rel_path = file_path.relative_to(project_root)
    rel_str = str(rel_path).replace('\\', '/')
    return rel_str in SKIP_FILES


def remove_emojis(content: str) -> str:
    """Remove emojis from content"""
    return EMOJI_PATTERN.sub('', content)


def process_file(file_path: Path) -> dict:
    """Process a single file"""
    try:
        # Read file with explicit UTF-8 encoding
        with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
            content = f.read()
        
        # Check for emojis
        if not EMOJI_PATTERN.search(content):
            return {'processed': False, 'reason': 'no_emojis'}
        
        # Remove emojis
        cleaned_content = remove_emojis(content)
        
        # Only write if content changed
        if cleaned_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(cleaned_content)
            return {'processed': True, 'removed': True, 'count': len(EMOJI_PATTERN.findall(content))}
        
        return {'processed': False, 'reason': 'no_change'}
    except Exception as e:
        return {'processed': False, 'error': str(e)}


def scan_directory(dir_path: Path, project_root: Path) -> dict:
    """Recursively scan directory"""
    results = {
        'processed': 0,
        'errors': 0,
        'skipped': 0,
        'total_emojis': 0,
        'files': []
    }
    
    try:
        for item in dir_path.iterdir():
            if should_skip_path(item):
                results['skipped'] += 1
                continue
            
            if item.is_dir():
                sub_results = scan_directory(item, project_root)
                results['processed'] += sub_results['processed']
                results['errors'] += sub_results['errors']
                results['skipped'] += sub_results['skipped']
                results['total_emojis'] += sub_results['total_emojis']
                results['files'].extend(sub_results['files'])
            elif item.is_file():
                if should_skip_file(item, project_root):
                    results['skipped'] += 1
                    continue
                
                if not should_process_extension(item):
                    results['skipped'] += 1
                    continue
                
                result = process_file(item)
                if result.get('processed') and result.get('removed'):
                    results['processed'] += 1
                    results['total_emojis'] += result.get('count', 0)
                    rel_path = item.relative_to(project_root)
                    results['files'].append(str(rel_path))
                    print(f"Removed emojis from: {rel_path} ({result.get('count', 0)} emojis)")
                elif result.get('error'):
                    results['errors'] += 1
                    print(f"Error processing {item.relative_to(project_root)}: {result['error']}")
                else:
                    results['skipped'] += 1
    except Exception as e:
        print(f"Error scanning directory {dir_path}: {e}")
        results['errors'] += 1
    
    return results


def main():
    """Main execution"""
    # Get project root (parent of scripts directory)
    script_path = Path(__file__).resolve()
    project_root = script_path.parent.parent
    
    print('Emoji Removal Script')
    print('=' * 60)
    print(f'Project root: {project_root}')
    print('')
    
    results = scan_directory(project_root, project_root)
    
    print('')
    print('=' * 60)
    print('Results:')
    print(f'  Files processed: {results["processed"]}')
    print(f'  Files skipped: {results["skipped"]}')
    print(f'  Errors: {results["errors"]}')
    print(f'  Total emojis removed: {results["total_emojis"]}')
    
    if results['files']:
        print('')
        print('Files modified:')
        for file in results['files'][:20]:  # Show first 20
            print(f'  - {file}')
        if len(results['files']) > 20:
            print(f'  ... and {len(results["files"]) - 20} more')
    
    if results['errors'] > 0:
        sys.exit(1)
    
    print('')
    print('Emoji removal complete!')


if __name__ == '__main__':
    main()

