with open(r'c:\tmp\mockup-studio\app\templates\mockup_studio.html', encoding='utf-8') as f:
    text = f.read()
if 'id="gradientGrid"' in text:
    print('Found gradientGrid id')
else:
    print('gradientGrid id NOT FOUND')
