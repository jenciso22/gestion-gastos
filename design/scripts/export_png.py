"""Exporta cada board del canvas (design/canvas/*.dc.html) a PNG en design/png/.

Uso:  python design/scripts/export_png.py
Requiere Microsoft Edge (o Chrome: cambia BROWSER) y Pillow.
Los boards con plantillas (sc-for, sc-if, {{...}}) se llenan con los datos de ejemplo de su propio script.
"""
import json, re, subprocess, tempfile, unicodedata
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CANVAS, OUT, ASSETS = ROOT / "canvas", ROOT / "png", ROOT / "assets"
BROWSER = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
BLOB_3D = "/_blob/4cbab2a6c69ab92e9cf242b349b66c10"

RUNTIME = r"""
<script>class DCLogic { constructor(p) { this.props = p || {}; this.state = {} } setState() {} }</script>
%SCRIPT%
<script>
(function () {
  const vals = (typeof Component !== 'undefined') ? new Component({}).renderVals() : {};
  const look = (path, scope) => path.trim().split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
  const fill = (s, scope) => s.replace(/\{\{([^}]+)\}\}/g, (_, p) => { const v = look(p, scope); return v == null || typeof v === 'function' ? '' : String(v) });
  function walk(node, scope) {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === 3) { if (child.nodeValue.includes('{{')) child.nodeValue = fill(child.nodeValue, scope); continue }
      if (child.nodeType !== 1) continue;
      const tag = child.tagName.toLowerCase();
      if (tag === 'sc-for' || tag === 'sc-if') {
        const frag = document.createDocumentFragment();
        if (tag === 'sc-for') {
          const list = look(child.getAttribute('list').replace(/[{}]/g, ''), scope) || [];
          const as = child.getAttribute('as');
          for (const item of list) {
            const c = child.cloneNode(true); const s = Object.assign(Object.create(scope), { [as]: item });
            walk(c, s); while (c.firstChild) frag.appendChild(c.firstChild);
          }
        } else if (look(child.getAttribute('value').replace(/[{}]/g, ''), scope)) {
          walk(child, scope); while (child.firstChild) frag.appendChild(child.firstChild);
        }
        child.replaceWith(frag); continue;
      }
      for (const a of [...child.attributes]) {
        if (!a.value.includes('{{')) continue;
        if (/^on/i.test(a.name)) child.removeAttribute(a.name); else child.setAttribute(a.name, fill(a.value, scope));
      }
      walk(child, scope);
    }
  }
  const root = document.getElementById('board');
  root.innerHTML = document.getElementById('tpl').innerHTML;
  walk(root, vals);
})();
</script>"""


def page(src: str) -> str:
    body = src[src.index("<x-dc>") + 6:src.index("</x-dc>")]
    helmet = re.search(r"<helmet>(.*?)</helmet>", body, re.S)
    head = helmet.group(1) if helmet else ""
    body = re.sub(r"<helmet>.*?</helmet>", "", body, flags=re.S)
    m = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', src, re.S)
    script = f"<script>{m.group(1)}</script>" if m else ""
    body = body.replace(BLOB_3D, (ASSETS / "moki-3d.png").as_uri())
    return (f'<!doctype html><html><head><meta charset="utf-8">{head}<style>body{{margin:0}}</style></head><body>'
            f'<template id="tpl">{body}</template><div id="board"></div>{RUNTIME.replace("%SCRIPT%", script)}</body></html>')


def main():
    boards = json.loads((CANVAS / "canvas.json").read_text(encoding="utf-8"))["boards"]
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for name, b in boards.items():
            src = (CANVAS / name).read_text(encoding="utf-8")
            html = Path(tmp) / (name + ".html")
            html.write_text(page(src), encoding="utf-8")
            w, h = b["w"], b["h"]
            shot = Path(tmp) / (name + ".png")
            subprocess.run([BROWSER, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--virtual-time-budget=6000",
                            f"--screenshot={shot}", f"--window-size={max(w, 520)},{h}", html.as_uri()],
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False)
            plain = unicodedata.normalize("NFKD", b["title"].lower()).encode("ascii", "ignore").decode()
            title = re.sub(r"[^a-z0-9]+", "-", plain).strip("-")
            prefix = "marca" if b.get("page") == "marca" else "ui"
            out = OUT / f"{prefix}-{title}.png"
            Image.open(shot).crop((0, 0, w, h)).save(out, optimize=True)
            print(out.relative_to(ROOT))


if __name__ == "__main__":
    main()
