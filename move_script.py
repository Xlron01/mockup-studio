#!/usr/bin/env python3
"""Move the inline Title Bar <script> from <head> to after the legacy defer script.

The inline script (lines 24-180) references window globals (state, currentFrame,
clearSelection, renderAll) that are only available after the ES module bridge
(main.js) sets them on window. By moving it after the legacy defer script
(which runs after DOMContentLoaded), all globals are guaranteed to exist.
"""

import pathlib

FILE = pathlib.Path(__file__).parent / "app" / "templates" / "mockup_studio.html"
content = FILE.read_text(encoding="utf-8")
lines = content.split("\n")

# --- Step 1: Identify the inline script block (0-indexed: lines 23-179) ---
# Line 24 (index 23):   <script>
# Line 180 (index 179): </script>
# Verify boundaries
assert "<script>" in lines[23], f"Line 24 expected <script>, got: {lines[23]!r}"
assert "</script>" in lines[179], f"Line 180 expected </script>, got: {lines[179]!r}"

script_lines = lines[24:180]  # exclusive of line 180 (the </script> closing tag)
script_block = "\n".join(script_lines)
print(f"Extracted inline script: {len(script_block)} chars, {len(script_lines)} lines")

# --- Step 2: Find the insertion point (after legacy defer </script>, before </body>) ---
# The legacy defer script ends with </script> around line 6935 (index 6934)
# </body> is at line 6936 (index 6935)
# Work backwards to find the last </script> and the </body>
body_close = None
last_script_close = None
for i in range(len(lines) - 1, -1, -1):
    if body_close is None and lines[i].strip() == "</body>":
        body_close = i
    if last_script_close is None and lines[i].strip() == "</script>":
        last_script_close = i
    if body_close is not None and last_script_close is not None:
        break

print(f"</body> at line {body_close + 1}, last </script> at line {last_script_close + 1}")
assert body_close > last_script_close, "last </script> must come before </body>"
assert last_script_close < body_close <= last_script_close + 5, \
    f"</script> and </body> should be close together, got {last_script_close} vs {body_close}"

# --- Step 3: Remove the inline script block from <head> ---
# Remove lines 24-180 (indices 23-179 inclusive) from the file
# We keep the line AFTER the </script> (line 181, index 180) since that's
# the comment about Stage 18.6
new_lines = lines[:24] + lines[180:]

# Recalculate insertion point after removal
# The script block had 156 lines (indices 23-179). Removing them shifts
# everything after by -156 lines.
shift = 180 - 24  # = 156 lines removed
insert_after = last_script_close - shift  # line index in the new array

# Verify
assert new_lines[insert_after].strip() == "</script>", \
    f"Expected </script> at new index {insert_after}, got: {new_lines[insert_after]!r}"
assert new_lines[insert_after + 1].strip() == "</body>", \
    f"Expected </body> at new index {insert_after + 1}, got: {new_lines[insert_after + 1]!r}"

# --- Step 4: Insert the script block after </script> and before </body> ---
# Add an empty line, then the script block, then insert before </body>
insert_lines = ["\n"] + script_lines
new_lines = new_lines[:insert_after + 1] + insert_lines + new_lines[insert_after + 1:]

# --- Step 5: Verify ---
final = "\n".join(new_lines)
assert final.count("Title Bar JS") == 1, "Script should appear exactly once"
# Verify the script comes after the module bridge
title_idx = final.index("Title Bar JS")
module_idx = final.index('type="module"')
assert title_idx > module_idx, f"Script ({title_idx}) must come after module ({module_idx})"
# Verify it comes after the legacy defer script
defer_idx = final.rindex("<script defer>")
assert title_idx > defer_idx, f"Script ({title_idx}) must come after defer ({defer_idx})"
# Verify </body> still present
assert "</body>" in final
assert "</html>" in final

FILE.write_text(final, encoding="utf-8")
print(f"\nSUCCESS! File written: {len(final)} chars")
print(f"  - Title Bar JS now at char {title_idx}")
print(f"  - Module bridge at char {module_idx}")
print(f"  - Legacy defer at char {defer_idx}")
print(f"  - Script runs AFTER module bridge and legacy defer")
