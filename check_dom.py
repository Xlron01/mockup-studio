import sys
html=open(r'c:\tmp\mockup-studio\app\templates\mockup_studio.html', encoding='utf-8').read()
import re
print('layerControls:', bool(re.search(r'id="layerControls"', html)))
print('canvasViewport:', bool(re.search(r'id="canvasViewport"', html)))
print('left-panel:', bool(re.search(r'class="left-panel"', html)))
print('Right Panel container:', bool(re.search(r'class="right-panel"', html)))
