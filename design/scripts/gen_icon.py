import os, sys
OUT = sys.argv[1]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gen_brand.py"), encoding="utf-8").read()
ns = {}
exec(src[:src.index("files = {}")], ns)
mark, word, page, header, root, appicon = ns["mark"], ns["word"], ns["page"], ns["header"], ns["root"], ns["appicon"]
B, C, S, A, MU, G = ns["B"], ns["C"], ns["S"], ns["A"], ns["MU"], ns["G"]
FONT = "Plus Jakarta Sans, sans-serif"


def defs(p):
    return f'''<defs>
<linearGradient id="{p}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18593E"></stop><stop offset="1" stop-color="#05221A"></stop></linearGradient>
<radialGradient id="{p}glow" cx="0.5" cy="0.36" r="0.62"><stop offset="0" stop-color="#3B8A61" stop-opacity="0.55"></stop><stop offset="1" stop-color="#3B8A61" stop-opacity="0"></stop></radialGradient>
<linearGradient id="{p}sage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9D6AC"></stop><stop offset="1" stop-color="#5A9162"></stop></linearGradient>
<linearGradient id="{p}mask" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#124E36"></stop><stop offset="1" stop-color="#06271C"></stop></linearGradient>
<linearGradient id="{p}cream" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFDF7"></stop><stop offset="1" stop-color="#E9DEC8"></stop></linearGradient>
<linearGradient id="{p}gold" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE68A"></stop><stop offset="0.45" stop-color="#F2C230"></stop><stop offset="1" stop-color="#B9820B"></stop></linearGradient>
<linearGradient id="{p}goldin" x1="0.85" y1="1" x2="0.15" y2="0"><stop offset="0" stop-color="#FFE07A"></stop><stop offset="1" stop-color="#D9A514"></stop></linearGradient>
<filter id="{p}sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="26" stdDeviation="30" flood-color="#000000" flood-opacity="0.38"></feDropShadow></filter>
</defs>
<rect width="1024" height="1024" rx="228" fill="url(#{p}bg)"></rect>
<rect width="1024" height="1024" rx="228" fill="url(#{p}glow)"></rect>
<rect x="6" y="6" width="1012" height="1012" rx="222" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="12"></rect>'''


def eyes(p, lx, rx, y, r, pr, dx=10, dy=5):
    out = ""
    for x in (lx, rx):
        out += (f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#{p}cream)"></circle>'
                f'<circle cx="{x+dx}" cy="{y+dy}" r="{pr}" fill="#0B3D2B"></circle>'
                f'<circle cx="{x+dx+pr*0.45:.0f}" cy="{y+dy-pr*0.5:.0f}" r="{pr*0.36:.0f}" fill="#FFFFFF"></circle>')
    return out


def head(p):
    return (f'<path d="M246 430 C226 296 258 184 334 176 C386 172 444 238 472 300 Z M778 430 C798 296 766 184 690 176 C638 172 580 238 552 300 Z" fill="url(#{p}sage)"></path>'
            f'<path d="M290 372 C280 292 300 236 338 232 C370 230 402 272 420 318 Z M734 372 C744 292 724 236 686 232 C654 230 622 272 604 318 Z" fill="url(#{p}mask)"></path>'
            f'<path d="M512 250 C700 250 840 360 860 520 C876 650 760 800 512 820 C264 800 148 650 164 520 C184 360 324 250 512 250 Z" fill="url(#{p}sage)"></path>'
            f'<ellipse cx="420" cy="330" rx="170" ry="60" transform="rotate(-14 420 330)" fill="#FFFFFF" fill-opacity="0.16"></ellipse>'
            f'<path d="M176 560 C200 450 300 400 400 420 C450 430 480 452 512 452 C544 452 574 430 624 420 C724 400 824 450 848 560 C820 610 760 620 700 600 C640 580 580 560 512 560 C444 560 384 580 324 600 C264 620 204 610 176 560 Z" fill="url(#{p}mask)"></path>'
            f'<path d="M512 578 C600 578 652 640 652 702 C652 772 590 808 512 808 C434 808 372 772 372 702 C372 640 424 578 512 578 Z" fill="url(#{p}cream)"></path>'
            + eyes(p, 400, 624, 505, 50, 23) +
            f'<ellipse cx="512" cy="642" rx="38" ry="27" fill="#0B3D2B"></ellipse><ellipse cx="499" cy="632" rx="11" ry="6" fill="#FFFFFF" fill-opacity="0.55"></ellipse>')


def icon(kind, size, p, label=None):
    a11y = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    if kind == "A":
        art = (f'<g filter="url(#{p}sh)"><g transform="translate(132 296) scale(3.8)">'
               f'<path d="M42 48 C36 22 48 6 64 8 C76 10 84 24 90 36 Z M158 48 C164 22 152 6 136 8 C124 10 116 24 110 36 Z" fill="url(#{p}sage)"></path><path d="M8 72 C18 44 48 32 76 40 C88 43 94 48 100 48 C106 48 112 43 124 40 C152 32 182 44 192 72 C184 94 160 102 136 94 C120 88 110 82 100 82 C90 82 80 88 64 94 C40 102 16 94 8 72 Z" fill="url(#{p}sage)"></path></g>'
               + eyes(p, 383, 641, 554, 58, 26) + '</g>')
    elif kind == "B":
        art = f'<g filter="url(#{p}sh)">{head(p)}<path d="M478 702 Q512 728 546 702" fill="none" stroke="#0B3D2B" stroke-width="13" stroke-linecap="round"></path></g>'
    elif kind == "C":
        art = (f'<g filter="url(#{p}sh)"><g transform="translate(143 -40) scale(0.72)">{head(p)}</g>'
               f'<circle cx="512" cy="788" r="204" fill="#9C6A08"></circle><circle cx="512" cy="772" r="204" fill="url(#{p}gold)"></circle>'
               f'<circle cx="512" cy="772" r="160" fill="url(#{p}goldin)" stroke="#C48D0D" stroke-width="14"></circle>'
               f'<path d="M384 690 A 165 165 0 0 1 548 612" fill="none" stroke="#FFFFFF" stroke-opacity="0.55" stroke-width="22" stroke-linecap="round"></path>'
               f'<ellipse cx="372" cy="598" rx="62" ry="48" transform="rotate(-20 372 598)" fill="url(#{p}sage)"></ellipse>'
               f'<ellipse cx="652" cy="598" rx="62" ry="48" transform="rotate(20 652 598)" fill="url(#{p}sage)"></ellipse></g>')
    else:  # D: Moki coin
        art = (f'<g filter="url(#{p}sh)">'
               f'<path d="M286 368 C266 236 296 140 360 136 C412 134 454 200 478 252 Z M738 368 C758 236 728 140 664 136 C612 134 570 200 546 252 Z" fill="url(#{p}gold)"></path>'
               f'<path d="M326 316 C316 244 334 196 366 196 C396 198 420 236 432 264 Z M698 316 C708 244 690 196 658 196 C628 198 604 236 592 264 Z" fill="#B07A0A"></path>'
               f'<circle cx="512" cy="590" r="332" fill="#9C6A08"></circle><circle cx="512" cy="568" r="332" fill="url(#{p}gold)"></circle>'
               f'<circle cx="512" cy="568" r="284" fill="url(#{p}goldin)" stroke="#BF870C" stroke-width="18"></circle>'
               f'<path d="M262 570 C280 488 350 456 420 468 C460 475 486 492 512 492 C538 492 564 475 604 468 C674 456 744 488 762 570 C744 612 700 622 654 608 C606 594 560 582 512 582 C464 582 418 594 370 608 C324 622 280 612 262 570 Z" fill="url(#{p}mask)"></path>'
               + eyes(p, 420, 604, 536, 40, 18, 8, 4) +
               f'<path d="M512 590 C572 590 606 626 606 664 C606 708 566 730 512 730 C458 730 418 708 418 664 C418 626 452 590 512 590 Z" fill="url(#{p}cream)"></path><ellipse cx="512" cy="626" rx="30" ry="21" fill="#0B3D2B"></ellipse><ellipse cx="502" cy="619" rx="9" ry="5" fill="#FFFFFF" fill-opacity="0.55"></ellipse><path d="M486 676 Q512 694 538 676" fill="none" stroke="#0B3D2B" stroke-width="11" stroke-linecap="round"></path>'
               f'<path d="M296 430 A 270 270 0 0 1 520 300" fill="none" stroke="#FFFFFF" stroke-opacity="0.6" stroke-width="26" stroke-linecap="round"></path></g>')
    return f'<svg {a11y} width="{size}" height="{size}" viewBox="0 0 1024 1024">{defs(p)}{art}</svg>'


# ---------- Icon exploration board
opts = [("A", "Antifaz", "El símbolo actual, con volumen. Sobrio, pero frío y poco propio."),
        ("B", "Cabeza", "Moki completo y facetado. Cálido; se acerca a lo tierno."),
        ("C", "Moki + moneda", "Cuenta la historia completa. A 29 px se satura."),
        ("D", "Moneda Moki", "La moneda es Moki. Propio, adulto y se lee a cualquier tamaño.")]
cards = ""
for k, name, note in opts:
    smalls = "".join(f'<div style="display: flex; flex-direction: column; align-items: center; gap: 6px">{icon(k, sz, f"{k}{sz}")}<span style="font-size: 11px; color: {MU}">{sz}</span></div>' for sz in (64, 44, 29))
    cards += f'''<div style="box-sizing: border-box; border-radius: 14px; background: #FFFFFF; border: {"2px solid " + B if k == "D" else "1px solid " + A}; padding: 22px; display: flex; flex-direction: column; gap: 14px">
      <div style="display: flex; justify-content: center">{icon(k, 210, f"{k}big", label=f"Propuesta de ícono {k}: {name}")}</div>
      <div><div style="font-weight: 800; font-size: 19px; letter-spacing: -0.3px">{k} · {name}</div><div style="font-size: 14px; line-height: 1.45; color: {MU}; margin-top: 4px; min-height: 40px">{note}</div></div>
      <div style="display: flex; align-items: flex-end; justify-content: space-around; padding: 14px 10px 10px; border-radius: 10px; background: #EFE7D6">{smalls}</div>
    </div>'''
board = page("Moki — Ícono", 1400, 720, root(1400, 720, f'''{header("02b", "Ícono · exploración", "Cuatro caminos con volumen, luz y sombra. Cada uno en grande y en los tamaños reales del teléfono.")}
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px">{cards}</div>'''))
# exploración A–D descartada: el ícono es el antifaz plano

# ---------- Bienvenida, richer
def benefit(path, text):
    return f'''<div style="display: flex; align-items: center; gap: 12px">
      <span style="width: 32px; height: 32px; border-radius: 8px; background: #F2EDE3; display: flex; align-items: center; justify-content: center; flex-shrink: 0"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="{B}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="{path}"></path></svg></span>
      <span style="font-size: 15px; line-height: 1.35">{text}</span></div>'''
main_body = f'''<div style="width: 390px; height: 844px; box-sizing: border-box; background: {C}; color: {B}; font-family: {FONT}; display: flex; flex-direction: column; padding: 52px 22px 34px">
  <div style="display: flex; align-items: center; gap: 10px">{appicon(40, label="Ícono de Moki")}{word(24)}</div>

  <div style="margin-top: 20px; height: 316px; border-radius: 16px; background: linear-gradient(180deg, #145238 0%, #06241A 100%); position: relative; overflow: hidden">
    <div aria-hidden="true" style="position: absolute; right: -50px; bottom: -36px; opacity: 0.08">{mark(260, ink=C, eye="#0E3A29")}</div>
    <div style="position: absolute; left: 18px; top: 16px; font-size: 12px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: #A9C8B4">Así de fácil</div>
    <div style="position: absolute; left: 16px; right: 16px; top: 42px; height: 48px; box-sizing: border-box; border-radius: 10px; background: #FFFFFF; display: flex; align-items: center; padding: 0 8px 0 14px; font-size: 16px; box-shadow: 0 6px 18px rgba(0,0,0,0.25)">
      <span style="flex: 1">1200 gasolina pemex<span style="display: inline-block; width: 2px; height: 18px; background: {B}; margin-left: 2px; vertical-align: -3px"></span></span>
      <span style="height: 30px; padding: 0 10px; border-radius: 7px; background: {B}; color: {C}; font-size: 12px; font-weight: 700; display: flex; align-items: center">Enter</span>
    </div>
    <div style="position: absolute; left: 16px; right: 16px; top: 100px; height: 62px; box-sizing: border-box; border-radius: 10px; background: #FFFFFF; display: flex; align-items: center; gap: 12px; padding: 0 14px; box-shadow: 0 10px 24px rgba(0,0,0,0.3)">
      <span style="width: 36px; height: 36px; border-radius: 8px; background: #F2EDE3; display: flex; align-items: center; justify-content: center; flex-shrink: 0"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="{B}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M7 8h5M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3"></path></svg></span>
      <span style="flex: 1; min-width: 0"><span style="display: block; font-size: 15px; font-weight: 700">Gasolina Pemex</span><span style="display: block; font-size: 13px; color: {MU}">Transporte · Hoy</span></span>
      <span style="font-weight: 800; font-size: 16px">$1,200</span>
    </div>
    <div style="position: absolute; left: 14px; top: 184px; width: 196px; box-sizing: border-box; border-radius: 10px; background: {C}; padding: 12px 14px; transform: rotate(-3deg); box-shadow: 0 12px 26px rgba(0,0,0,0.32)">
      <div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: 700"><span>Transporte</span><span style="color: {MU}">82%</span></div>
      <div style="height: 6px; border-radius: 3px; background: #E2D9C6; margin-top: 8px"><div style="width: 82%; height: 100%; border-radius: 3px; background: {B}"></div></div>
      <div style="font-size: 12px; color: {MU}; margin-top: 7px">Te quedan <strong style="color: {B}">$360</strong> este mes</div>
    </div>
    <div style="position: absolute; right: 14px; top: 268px; border-radius: 22px; background: {G}; padding: 9px 14px 9px 10px; display: flex; align-items: center; gap: 8px; transform: rotate(4deg); box-shadow: 0 10px 22px rgba(0,0,0,0.3); font-size: 13px; font-weight: 800; color: #3A2A00">
      <span style="width: 20px; height: 20px; border-radius: 50%; background: #FFE68A; box-shadow: inset 0 0 0 3px #C48D0D"></span>12% menos que nov.
    </div>
  </div>

  <h1 style="margin: 24px 0 0; font-weight: 800; font-size: 34px; line-height: 1.06; letter-spacing: -1.3px">Tus gastos,<br>en una línea.</h1>
  <div style="margin-top: 16px; display: flex; flex-direction: column; gap: 10px">
    {benefit("M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4", "Escribe como hablas: «800 mercado».")}
    {benefit("M3 12V4h8l9 9-8 8zM7.5 7.5h.01", "Se acomoda solo en tu categoría.")}
    {benefit("M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "Te avisa antes de pasarte del presupuesto.")}
  </div>

  <div style="margin-top: auto; display: flex; flex-direction: column; gap: 4px">
    <a href="Registro.dc.html" style="display: flex; align-items: center; justify-content: center; height: 54px; border-radius: 10px; background: {B}; color: {C}; font-weight: 700; font-size: 16px">Empezar gratis</a>
    <div style="display: flex; justify-content: center; align-items: center; height: 44px; font-size: 14px; color: {MU}">¿Ya tienes cuenta?&nbsp;<a href="Login.dc.html" style="font-weight: 700">Entrar</a></div>
  </div>
</div>'''
open(os.path.join(OUT, "Main.dc.html"), "w", encoding="utf-8").write(page("Bienvenida", 390, 844, main_body, style="a{color:#0B3D2B;text-decoration:none}a:hover{color:#145C42}"))
print("ok")
