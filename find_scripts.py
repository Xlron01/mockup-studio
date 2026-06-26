import re, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

with open(r'c:\tmp\mockup-studio\app\templates\mockup_studio.html', encoding='utf-8') as f:
    text = f.read()

closing = [(m.start(), text[:m.start()].count('\n')+1) for m in re.finditer(r'</script>', text)]
print('Closing script tags at lines:')
for pos, line in closing:
    print(f'  line {line}')
    
opening = [(m.start(), text[:m.start()].count('\n')+1, m.group()) for m in re.finditer(r'<script[^>]*>', text)]
print('\nOpening script tags at lines:')
for pos, line, tag in opening:
    print(f'  line {line}: {tag[:60]}')
