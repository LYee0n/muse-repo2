#!/usr/bin/env python3
"""Build single-file character showroom from battle-demo rig code."""
import pathlib, re
import package

ROOT = pathlib.Path(__file__).parent
lines = (ROOT / "battle-demo.html").read_text().splitlines()
start = next(i for i, l in enumerate(lines) if l.startswith("const RIG_DEFS"))
end = next(i for i, l in enumerate(lines) if l.startswith('"use strict"'))
rig = "\n".join(lines[start:end]).rstrip()
assert "drawRig" in rig

heroes = [("mira","米菈","星塵法師・旅店主人"),("knight","巴頓","鐵壁騎士"),
("archer","希爾","精靈弓手"),("priest","諾艾爾","太陽祭司"),
("mage","伊格尼","火焰法師"),("vera","薇拉","暗影刺客"),
("freya","芙蕾雅","女武神槍姬"),("rosa","蘿莎","薔薇魔女"),
("yukino","雪乃","冰結巫女"),("kane","凱恩","獸王馴獸師"),
("serena","塞蕾娜","海盜船長"),("otto","奧托","工程師砲手")]
cards = ""
for kind, name, title in heroes:
    if kind in ():
        art = f'<img src="assets/hero_{kind}.png" alt="{name}">'
        badge = '<span class="badge">立繪</span>'
    else:
        art = f'<canvas class="rig" width="150" height="150" data-kind="{kind}"></canvas>'
        badge = '<span class="badge rig-badge">骨架</span>'
    cards += (f'<div class="card">{badge}{art}<div class="shadow"></div>'
              f'<div class="name">{name}</div><div class="title">{title}</div></div>\n')

html = f'''<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>星塵旅店・角色展示間</title>
<style>
  body{{margin:0;font-family:"Noto Sans TC",system-ui,sans-serif;color:#fff;text-align:center;
    background:linear-gradient(#1d3a5f,#3a6ea5 45%,#7fb2d9 75%,#a8c69a);min-height:100vh}}
  h1{{font-size:24px;margin:20px 0 4px;text-shadow:0 2px 10px rgba(0,0,0,.45);letter-spacing:3px}}
  .sub{{opacity:.92;font-size:13.5px;margin:0 12px 14px}}
  .grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;
    max-width:1180px;margin:0 auto;padding:0 14px 26px}}
  .card{{position:relative;background:rgba(10,26,44,.42);border:1px solid rgba(255,255,255,.28);
    border-radius:18px;padding:16px 8px 14px;backdrop-filter:blur(3px)}}
  .card canvas{{width:216px;height:216px}}
  .card img{{height:216px;object-fit:contain}}
  .shadow{{width:96px;height:18px;margin:-12px auto 4px;border-radius:50%;
    background:radial-gradient(ellipse at center,rgba(10,26,12,.5),transparent 70%)}}
  .name{{font-size:19px;font-weight:800;letter-spacing:4px;text-shadow:0 2px 6px rgba(0,0,0,.5)}}
  .title{{font-size:12.5px;opacity:.88;margin-top:2px}}
  .badge{{position:absolute;top:10px;right:10px;font-size:11px;padding:2px 9px;border-radius:999px;
    background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.4)}}
  .rig-badge{{background:rgba(232,184,75,.85);color:#33240a;font-weight:800;border:none}}
  .controls{{margin:4px 0 16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap}}
  button{{border:1px solid rgba(255,255,255,.5);background:rgba(10,26,44,.55);color:#fff;
    border-radius:999px;padding:8px 16px;font-size:14px;cursor:pointer}}
  button.on{{background:#e8b84b;color:#33240a;font-weight:800}}
</style></head><body>
<h1>✦ 星塵旅店・角色展示間</h1>
<p class="sub">12 名英雄閒置狀態展示 — 骨架角色即時呼吸彈跳，全員骨架即時動畫。</p>
<div class="controls">
  <button class="mode on" data-m="idle">閒置</button>
  <button class="mode" data-m="run">跑步</button>
  <button class="mode" data-m="attack">攻擊</button>
  <button class="mode" data-m="victory">勝利</button>
</div>
<div class="grid">
{cards}</div>
<script>
{rig}
let mode = "idle";
const units = [...document.querySelectorAll("canvas.rig")].map((cv,i) => ({{
  kind: cv.dataset.kind, rigCanvas: cv, x: i*137 % 400, y: 300,
  pose: "idle", moving: false, atkT: 0, hitT: 0, ultFx: 0 }}));
document.querySelectorAll(".mode").forEach(b => b.onclick = () => {{
  mode = b.dataset.m;
  document.querySelectorAll(".mode").forEach(c => c.classList.toggle("on", c === b));
}});
function frame(now) {{
  requestAnimationFrame(frame);
  const t = now / 1000;
  units.forEach((u,i) => {{
    u.moving = mode === "run";
    u.pose = mode === "victory" ? "victory" : "idle";
    u.atkT = mode === "attack" ? Math.max(0, 0.45 - ((t + i*0.23) % 1.15) / 1.15 * 0.45) : 0;
    drawRig(u, t);
  }});
}}
requestAnimationFrame(frame);
</script>
</body></html>'''

assets = sorted(set(re.findall(r"assets/[\w.]+\.png", html)))
for asset in assets:
    html = html.replace(asset, package.data_uri(ROOT / asset, 640, 960))
assert "assets/" not in html
out = pathlib.Path.home() / "workspace" / "your_files" / "starlight-showroom.html"
out.write_text(html)
print(f"showroom: {out.stat().st_size/1e6:.2f} MB, assets {len(assets)}")
