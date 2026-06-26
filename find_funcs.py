import re
content = open(r'c:\tmp\mockup-studio\app\templates\mockup_studio.html', encoding='utf-8').read()
for i, line in enumerate(content.split('\n')):
    if 'function ' in line and ('Panel' in line or 'Sidebar' in line or 'render' in line or 'update' in line):
        print(f'{i+1}: {line.strip()}')
