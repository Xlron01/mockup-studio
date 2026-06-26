import re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

with open(r'c:\tmp\mockup-studio\app\templates\mockup_studio.html', encoding='utf-8') as f:
    lines = f.readlines()

# Find pattern: line with "if (document.getElementById" but WITHOUT { at the end
# followed by "const _X = document.getElementById"
bad_patterns = []
for i, line in enumerate(lines):
    stripped = line.rstrip()
    if stripped.endswith('))') and 'if (document.getElementById(' in stripped:
        # Check next non-blank line
        next_i = i + 1
        while next_i < len(lines) and not lines[next_i].strip():
            next_i += 1
        if next_i < len(lines) and lines[next_i].strip().startswith('const '):
            bad_patterns.append((i+1, stripped.strip(), lines[next_i].strip()))

print(f"Found {len(bad_patterns)} bad if+const patterns:")
for lineno, bad, nxt in bad_patterns:
    print(f"  Line {lineno}: {bad[:70]}")
    print(f"  Line {lineno+1}: {nxt[:70]}")
    print()
