"""Rebuild the standalone edition using only the Python standard library."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
def read(name):
    return (ROOT / name).read_text(encoding="utf-8-sig")

modules = {
    "three": "vendor/three/build/three.module.js",
    "three-core": "vendor/three/build/three.core.js",
    "orbit": "vendor/three/addons/controls/OrbitControls.js",
    "geometry": "vendor/three/addons/utils/BufferGeometryUtils.js",
    **{name: f"js/{name}.js" for name in ["icons","catalog","everyday","guide","feedback","interior","data","textures","app","scene"]}
}
by_file = {(ROOT / path).resolve(): name for name,path in modules.items()}
imports = {}
for name, path in modules.items():
    def resolve(match):
        rel = match[1].split('?')[0]
        filename = ((ROOT / path).parent / rel).resolve()
        return f"from '{by_file[filename]}'"
    code = re.sub(r"""from ['"](\.{1,2}/[^'"]+)['"]""", resolve, read(path))
    imports[name] = "data:text/javascript;base64," + base64.b64encode(code.encode()).decode()

html = re.sub(r'<link rel="stylesheet" href="\./css/styles\.css(?:\?[^"]*)?" />',
    '<style>' + read('css/styles.css') + '</style>', read("index.html"))
html = re.sub(r'<script type="importmap">.*?</script>',
    '<script type="importmap">' + json.dumps({"imports": imports}) + '</script>', html, flags=re.S)
html = re.sub(r'<script type="module" src="\./js/app\.js(?:\?[^"]*)?"></script>', """<script type="module">import 'app';</script>""", html)
(ROOT / '安居漫遊_離線版.html').write_text(html, encoding="utf-8")

