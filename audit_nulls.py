"""
Scan mockup_studio.html for patterns where getElementById result
is used directly without null check, i.e.:
    const foo = document.getElementById('...');
    foo.xxx = ...
or
    document.getElementById('...').xxx = ...

This script will:
1. Find all such patterns
2. Add null guards where missing
"""

import re
import sys

file_path = r'c:\tmp\mockup-studio\app\templates\mockup_studio.html'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

# --- Pattern 1: direct-chain usage: document.getElementById('id').prop = ...
# We already patched these in patch_listeners.py for top-level
# Now find inline usages inside functions

# We need to find patterns like:
#   const X = document.getElementById('Y');
# followed immediately (next non-blank line) by:
#   X.something = ...
# without an intervening if (!X) / if (X) check

# Build a quick map: varname -> line index where it was assigned
assign_pattern = re.compile(r"(?:const|let|var)\s+(\w+)\s*=\s*document\.getElementById\(")
use_pattern = re.compile(r"(\w+)\.(innerHTML|textContent|onclick|value|style|className|addEventListener|setAttribute|querySelector|querySelectorAll|checked|disabled|placeholder|src|href)\b")
guard_pattern = re.compile(r"if\s*\(\s*!?\s*(\w+)\s*\)")

# Collect all places where var is used without guard in the 5 lines after assignment
issues = []

for i, line in enumerate(lines):
    m = assign_pattern.search(line)
    if m:
        var = m.group(1)
        # Look for next use within 10 lines
        for j in range(i+1, min(i+10, len(lines))):
            nxt = lines[j]
            if guard_pattern.search(nxt):
                break  # guarded
            um = use_pattern.search(nxt)
            if um and um.group(1) == var:
                issues.append((j+1, var, nxt.strip()))
                break

print(f"Found {len(issues)} potentially unsafe uses:")
for lineno, var, text in issues:
    print(f"  Line {lineno} [{var}]: {text[:80]}")
