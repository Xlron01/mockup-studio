#!/usr/bin/env python3
"""Wrap the Title Bar <script> in a DOMContentLoaded listener."""
import pathlib, sys, io

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

FILE = pathlib.Path(__file__).parent / "app" / "templates" / "mockup_studio.html"
lines = FILE.read_text(encoding="utf-8").split("\n")

# Find the line with "Title Bar JS"
tb_line = None
for i, line in enumerate(lines):
    if "Title Bar JS" in line:
        tb_line = i
        break

print(f"Title Bar JS at line {tb_line + 1}")

# Walk backwards to find the opening <script> tag
script_open_line = None
for i in range(tb_line, -1, -1):
    if lines[i].strip() == "<script>":
        script_open_line = i
        break

print(f"Opening <script> at line {script_open_line + 1}")

# Walk forwards to find the matching </script>
script_close_line = None
for i in range(tb_line, len(lines)):
    if lines[i].strip() == "</script>":
        script_close_line = i
        break

print(f"Closing </script> at line {script_close_line + 1}")

assert script_open_line is not None, "Could not find opening <script>"
assert script_close_line is not None, "Could not find closing </script>"
assert script_open_line < tb_line < script_close_line

# Extract inner content (everything between <script> and </script>)
inner_lines = lines[script_open_line + 1 : script_close_line]
inner = "\n".join(inner_lines)

# Build new block with DOMContentLoaded wrapper
new_block_lines = [
    lines[script_open_line],  # <script>
    "  document.addEventListener('DOMContentLoaded', () => {",
] + inner_lines + [
    "  });",
    lines[script_close_line],  # </script>
]

# Reconstruct file: lines before the script block + new block + lines after
new_lines = lines[:script_open_line] + new_block_lines + lines[script_close_line + 1:]
final = "\n".join(new_lines)

# Verify
assert final.count("Title Bar JS") == 1, "Script should appear exactly once"
assert "DOMContentLoaded" in final, "DOMContentLoaded wrapper not found"

# Verify DOMContentLoaded comes after module bridge
tb_idx = final.index("Title Bar JS")
module_idx = final.index('type="module"')
print(f"Title Bar JS at char {tb_idx}, module at char {module_idx}")
assert tb_idx > module_idx, f"Script ({tb_idx}) must come after module ({module_idx})"

FILE.write_text(final, encoding="utf-8")
print("SUCCESS! Title Bar JS wrapped in DOMContentLoaded")
print(f"New file size: {len(final)} chars")
