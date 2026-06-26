import re

file_path = 'c:/tmp/mockup-studio/app/templates/mockup_studio.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

def safe_onclick(match):
    id_name = match.group(1)
    rest = match.group(2)
    return f"const _{id_name} = document.getElementById('{id_name}');\n    if (_{id_name}) _{id_name}.onclick ={rest}"

def safe_addlistener(match):
    id_name = match.group(1)
    rest = match.group(2)
    return f"const _{id_name} = document.getElementById('{id_name}');\n    if (_{id_name}) _{id_name}.addEventListener({rest}"

# We only want to replace document.getElementById calls at the beginning of the line (with optional spaces)
content = re.sub(r"^[ \t]*document\.getElementById\('([^']+)'\)\.onclick\s*=(.*)", safe_onclick, content, flags=re.MULTILINE)
content = re.sub(r"^[ \t]*document\.getElementById\('([^']+)'\)\.addEventListener\((.*)", safe_addlistener, content, flags=re.MULTILINE)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print('Replaced unsafe top-level listeners')
