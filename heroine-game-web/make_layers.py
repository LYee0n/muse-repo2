#!/usr/bin/env python3
"""立繪圖層處理：rembg isnet-anime 摳正常圖，共用遮罩套變體，建展示間。
用法: make_layers.py <char> <中文名> <orig> <closed> <smile> <headL> <headR>
"""
import sys, os, json, re, base64, io
sys.path.insert(0, os.path.expanduser('~/workspace/tools/sam2-venv/lib/python3.12/site-packages'))
from rembg import remove, new_session
from PIL import Image
import numpy as np

char, zh, orig_path = sys.argv[1], sys.argv[2], sys.argv[3]
files = dict(zip(['closed', 'smile', 'headL', 'headR'], sys.argv[4:8]))
os.chdir(os.path.expanduser('~/workspace/heroine-game-web'))
session = new_session('isnet-anime')
normal = remove(Image.open(orig_path).convert('RGB'), session=session)
mask = np.array(normal)[:, :, 3]
os.makedirs(f'assets/layers/{char}', exist_ok=True)
data = {}

def pack(name, img):
    img.save(f'assets/layers/{char}/{name}.png')
    small = img.copy(); small.thumbnail((520, 780))
    buf = io.BytesIO(); small.save(buf, 'WEBP', quality=85, method=2)
    data[name] = 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

pack('normal', normal)
for name, f in files.items():
    im = Image.open(f).convert('RGB').resize(normal.size)
    pack(name, Image.fromarray(np.dstack([np.array(im), mask]).astype(np.uint8)))

tpl = open(os.path.expanduser('~/workspace/your_files/serena-layers-showroom-v5.html')).read()
html = re.sub(r'const IMG=\{.*?\};', 'const IMG=' + json.dumps(data) + ';', tpl, flags=re.S)
html = html.replace('塞蕾娜', zh).replace('v5（共用遮罩）', 'v1').replace('展示間 v5', '展示間')
out = os.path.expanduser(f'~/workspace/your_files/{char}-layers-showroom.html')
open(out, 'w').write(html)
print(char, 'done ->', out)
