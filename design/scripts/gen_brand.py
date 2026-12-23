import os, sys
OUT = sys.argv[1]
IMG3D = "/_blob/4cbab2a6c69ab92e9cf242b349b66c10"

B, C, S, M, BR, G, CO, A, MU = "#0B3D2B", "#FBF5EA", "#79AE7F", "#C9F2D3", "#4FE39A", "#F2C230", "#C8472F", "#E6DFD0", "#5B6B62"

HEAD = 'M40 70 C30 36 46 16 66 26 C76 31 84 40 88 48 Z M160 70 C170 36 154 16 134 26 C124 31 116 40 112 48 Z M100 38 C152 38 190 74 192 114 C194 146 152 172 100 172 C48 172 6 146 8 114 C10 74 48 38 100 38 Z'
INNER = 'M50 60 C46 40 54 30 64 35 C70 38 74 43 76 47 Z M150 60 C154 40 146 30 136 35 C130 38 126 43 124 47 Z '
MASK = 'M10 122 C20 92 46 70 76 72 C88 73 94 80 100 80 C106 80 112 73 124 72 C154 70 180 92 190 122 C182 136 166 134 150 124 C136 116 120 116 100 116 C80 116 64 116 50 124 C34 134 18 136 10 122 Z'
MUZ = 'M100 108 C128 108 146 126 146 144 C146 160 126 170 100 170 C74 170 54 160 54 144 C54 126 72 108 100 108 Z'


def face(w, mood="calm", body=S, dark=B, light=C, label=None, mini=False):
    h = round(w * 0.9)
    a11y = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    parts = [f'<path d="{HEAD}" fill="{body}"></path>',
             f'<path d="{"" if mini else INNER}{MASK}" fill="{dark}"></path>']
    if mood == "happy":
        parts.append(f'<path d="M54 104 C58 92 78 92 82 104 M118 104 C122 92 142 92 146 104" fill="none" stroke="{light}" stroke-width="9" stroke-linecap="round"></path>')
    else:
        r, pr = (19, 9) if mini else (16, 7.5)
        dx, dy = (4, -4) if mood == "curious" else (3, 1)
        parts.append(f'<circle cx="68" cy="100" r="{r}" fill="{light}"></circle><circle cx="132" cy="100" r="{r}" fill="{light}"></circle>'
                     f'<circle cx="{68+dx}" cy="{100+dy}" r="{pr}" fill="{dark}"></circle><circle cx="{132+dx}" cy="{100+dy}" r="{pr}" fill="{dark}"></circle>')
    parts.append(f'<path d="{MUZ}" fill="{light}"></path><ellipse cx="100" cy="126" rx="11" ry="8" fill="{dark}"></ellipse>')
    if not mini:
        if mood == "happy":
            parts.append(f'<path d="M86 140 C90 156 110 156 114 140 Z" fill="{dark}"></path>')
        elif mood == "curious":
            parts.append(f'<circle cx="100" cy="148" r="5" fill="{dark}"></circle>')
        else:
            parts.append(f'<path d="M86 142 C94 151 106 151 114 142" fill="none" stroke="{dark}" stroke-width="6" stroke-linecap="round"></path>')
    inner = "".join(parts)
    if mood == "curious":
        inner = f'<g transform="rotate(-9 100 110)">{inner}</g>'
    return f'<svg {a11y} width="{w}" height="{h}" viewBox="0 0 200 180">{inner}</svg>'


MARK_EARS = 'M30 54 C26 26 38 10 54 10 C70 10 82 24 80 42 Z M170 54 C174 26 162 10 146 10 C130 10 118 24 120 42 Z'
MARK_BAND = 'M2 68 C10 42 36 30 66 32 C84 33 94 40 100 40 C106 40 116 33 134 32 C164 30 190 42 198 68 C190 92 166 102 140 96 C124 92 112 88 100 88 C88 88 76 92 60 96 C34 102 10 92 2 68 Z'


def mark(w, ink=B, eye=C, pupil=None, label=None):
    """Antifaz de Moki: una silueta (orejas + banda) con los ojos huecos. eye = color del fondo."""
    h = round(w * 0.5)
    a11y = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return (f'<svg {a11y} width="{w}" height="{h}" viewBox="0 2 200 100"><path d="{MARK_EARS}" fill="{ink}"></path><path d="{MARK_BAND}" fill="{ink}"></path>'
            f'<circle cx="65" cy="64" r="13.5" fill="{eye}"></circle><circle cx="135" cy="64" r="13.5" fill="{eye}"></circle></svg>')


def appicon(px, label=None):
    """Ícono de la app: antifaz Salvia sobre Bosque."""
    r = round(px * 0.23)
    a11y = f'role="img" aria-label="{label}"' if label else 'aria-hidden="true"'
    return (f'<div {a11y} style="width: {px}px; height: {px}px; border-radius: {r}px; background: {B}; display: flex; align-items: center; justify-content: center; flex-shrink: 0">'
            f'{mark(round(px * 0.74), ink=S, eye=B)}</div>')


def word(size, color=B, tag="span", extra=""):
    return (f'<{tag} aria-label="moki" style="margin: 0; font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: {size}px; line-height: 1; letter-spacing: -0.045em; color: {color}; {extra}">'
            f'<span aria-hidden="true">mok<span style="position: relative">ı<span style="position: absolute; left: 50%; top: 0.02em; width: 0.23em; height: 0.23em; margin-left: -0.115em; border-radius: 50%; background: {G}; box-shadow: inset 0 0 0 0.03em #C99A12"></span></span></span></{tag}>')


def page(title, w, h, body, script="renderVals() { return {}; }", style=""):
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&amp;display=swap" rel="stylesheet">
<style>
body{{margin:0}}
{style}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{w},"height":{h}}}}}'>
class Component extends DCLogic {{
  {script}
}}
</script>
</body>
</html>
'''


def header(num, title, text):
    return f'''<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 40px">
    <div>
      <div style="font-size: 13px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: {MU}">{num}</div>
      <h1 style="margin: 4px 0 0; font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 44px; letter-spacing: -1.5px">{title}</h1>
    </div>
    <p style="margin: 0; max-width: 540px; font-size: 16px; line-height: 1.5; color: {MU}">{text}</p>
  </div>'''


def root(w, h, inner, pad="52px 56px", gap=24):
    return f'<div style="width: {w}px; height: {h}px; box-sizing: border-box; background: {C}; color: {B}; font-family: Plus Jakarta Sans, sans-serif; padding: {pad}; display: flex; flex-direction: column; gap: {gap}px; overflow: hidden">\n  {inner}\n</div>'


def img3d(w, h, pos="50% 35%", radius=28, alt="Moki 3D sosteniendo una moneda"):
    return (f'<div style="width: {w}; height: {h}px; border-radius: {radius}px; overflow: hidden; background: #000000; flex-shrink: 0">'
            f'<img src="{IMG3D}" alt="{alt}" style="width: 100%; height: 100%; object-fit: cover; object-position: {pos}; display: block"></div>')


files = {}

# ---------- Portada
files["Marca-Portada.dc.html"] = page("Moki — Portada", 1200, 720, root(1200, 720, f'''<div style="display: flex; gap: 48px; height: 100%">
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column">
      <div style="font-size: 13px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: {MU}">Guía de marca · v3 · Diciembre 2026</div>
      <div style="margin-top: auto; display: flex; align-items: center; gap: 18px">
        {mark(150, label="Símbolo de Moki")}
        {word(120, tag="h1")}
      </div>
      <p style="margin: 36px 0 0; font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 40px; line-height: 1.1; letter-spacing: -1px">Moki cuida cada peso.</p>
      <p style="margin: 8px 0 0; font-family: Plus Jakarta Sans, sans-serif; font-weight: 500; font-size: 22px; color: #3E4F46">Tus gastos, en una línea.</p>
      <p style="margin: 14px 0 0; font-size: 18px; line-height: 1.5; color: {MU}; max-width: 500px"><strong style="color: {B}; font-weight: 700">Money + Keeper.</strong> Un mapache curioso que guarda cada peso y te cuenta, sin regaños, en qué se fue.</p>
    </div>
    {img3d("440px", 616, "50% 30%", 16)}
  </div>''', pad="52px 52px 52px 64px"))

# ---------- Logo
tiles = [("Principal · Crema", C, A, B, C, B, "#2F4A3C"), ("Invertido · Bosque", B, B, S, B, C, "#E8EFE9"), ("Documentos · Blanco", "#FFFFFF", A, B, "#FFFFFF", B, "#2F4A3C")]
tile_html = ""
for lab, bg, bd, ink, eye, wc, cap in tiles:
    tile_html += f'''<div style="height: 220px; box-sizing: border-box; border-radius: 16px; background: {bg}; border: 1px solid {bd}; padding: 20px 24px; display: flex; flex-direction: column">
        <div style="flex: 1; display: flex; align-items: center; justify-content: center; gap: 12px">{mark(104, ink=ink, eye=eye)}{word(66, color=wc)}</div>
        <div style="font-size: 15px; font-weight: 600; color: {cap}">{lab}</div>
      </div>'''
icons = ""
for px, lab in [(104, "1024 px"), (70, "180 px"), (48, "96 px"), (32, "32 px")]:
    icons += f'''<div style="display: flex; flex-direction: column; align-items: center; gap: 10px">{appicon(px)}<span style="font-size: 14px; font-weight: 600; color: {B}">{lab}</span></div>'''
rules = "".join(f'''<div style="display: flex; align-items: center; gap: 14px; font-size: 18px; font-weight: 500; color: {B}"><span aria-hidden="true" style="width: 12px; height: 12px; border-radius: 50%; background: {G}; flex-shrink: 0"></span>{t}</div>'''
                for t in ("Escribe moki en minúsculas.", "Conserva el punto dorado de la i.", "Usa solo el antifaz en el ícono."))
files["Marca-Logo.dc.html"] = page("Moki — Logo e ícono", 1200, 720, root(1200, 720, f'''{header("02 / Identidad visual", "Logo e ícono", "El antifaz identifica a Moki. La mascota completa se reserva para las ilustraciones.")}
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px">{tile_html}</div>
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px">
    <div style="height: 228px; box-sizing: border-box; border-radius: 16px; background: {C}; border: 1px solid {A}; padding: 20px 26px; display: flex; flex-direction: column">
      <h2 style="margin: 0; font-family: Plus Jakarta Sans, sans-serif; font-size: 26px; font-weight: 800; letter-spacing: -0.5px">Ícono de la app</h2>
      <div style="flex: 1; display: flex; align-items: flex-end; justify-content: space-between; padding: 0 10px 2px">{icons}</div>
    </div>
    <div style="height: 228px; box-sizing: border-box; border-radius: 16px; background: {C}; border: 1px solid {A}; padding: 20px 26px; display: flex; flex-direction: column; gap: 20px">
      <h2 style="margin: 0; font-family: Plus Jakarta Sans, sans-serif; font-size: 26px; font-weight: 800; letter-spacing: -0.5px">Reglas de uso</h2>{rules}
    </div>
  </div>'''))

# ---------- Mascota
poses = ""
for mood, name, use in [("calm", "Tranquilo", "Pose base, para materiales de marca."), ("happy", "Feliz", "Logros: cerraste el mes abajo."), ("curious", "Curioso", "Estados vacíos y avisos.")]:
    poses += f'''<div style="height: 250px; box-sizing: border-box; border-radius: 14px; background: #FFFFFF; border: 1px solid {A}; padding: 16px; display: flex; flex-direction: column; align-items: center">
          <div style="flex: 1; display: flex; align-items: center">{face(128, mood=mood, label="Moki " + name.lower())}</div>
          <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 18px">{name}</div>
          <div style="font-size: 13px; color: {MU}; text-align: center; margin-top: 2px">{use}</div>
        </div>'''
traits = ""
for t, d in [("Dos versiones", "3D solo fuera de la app. Dentro, la versión plana y pequeña."), ("La moneda es suya", "Su único accesorio, y también el punto de la i del logo."),
             ("Nunca regaña", "Si te pasaste, se pone curioso, no enojado."), ("Aparece poco", "En la app solo en estados vacíos y logros del mes.")]:
    traits += f'''<div style="border-top: 2px solid {S}; padding-top: 10px"><div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 16px">{t}</div><div style="font-size: 14px; line-height: 1.4; color: {MU}; margin-top: 2px">{d}</div></div>'''
files["Marca-Mascota.dc.html"] = page("Moki — Mascota", 1200, 760, root(1200, 760, f'''{header("03", "Moki, el mapache", "Curioso y ordenado. Le da calidez a la marca, pero aparece poco: la app se sostiene sola.")}
  <div style="display: flex; gap: 24px; flex: 1; min-height: 0">
    <figure style="margin: 0; display: flex; flex-direction: column; gap: 8px">
      {img3d("400px", 528, "50% 30%", 14)}
      <figcaption style="font-size: 13px; color: {MU}">Versión 3D · solo marketing: tienda, redes, anuncios</figcaption>
    </figure>
    <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 20px">
      <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px">{poses}</div>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 24px">{traits}</div>
    </div>
  </div>'''))

# ---------- Color
main = [("Bosque", B, "11 61 43", "Texto, botones, ícono", C), ("Crema", C, "251 245 234", "Fondo de la app", B), ("Salvia", S, "121 174 127", "Solo Moki y su símbolo", B)]
mh = ""
for n, hx, rgb, use, fg in main:
    mh += f'''<div style="height: 210px; box-sizing: border-box; border-radius: 14px; background: {hx}; border: 1px solid {A}; padding: 20px; display: flex; flex-direction: column; justify-content: space-between; color: {fg}">
        <div style="font-size: 14px; font-weight: 600">{use}</div>
        <div><div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 700; font-size: 30px">{n}</div><div style="font-size: 14px; font-variant-numeric: tabular-nums">{hx} · {rgb}</div></div>
      </div>'''
rest = [("Menta", M, "Detalles puntuales"), ("Moneda", G, "Moneda de Moki y punto de la i"), ("Coral", CO, "Excedido, borrar"), ("Arena", A, "Bordes"), ("Musgo", MU, "Texto secundario"), ("Blanco", "#FFFFFF", "Tarjetas y campos")]
rh = ""
for n, hx, use in rest:
    rh += f'''<div><div style="height: 92px; border-radius: 10px; background: {hx}; border: 1px solid {A}"></div>
        <div style="font-size: 15px; font-weight: 700; margin-top: 10px">{n}</div><div style="font-size: 13px; color: {MU}">{hx}</div><div style="font-size: 13px; color: {MU}">{use}</div></div>'''
files["Marca-Color.dc.html"] = page("Moki — Color", 1200, 760, root(1200, 760, f'''{header("04", "Color", "Tres verdes con un trabajo cada uno. Moneda es el único acento cálido y Coral el único color que avisa.")}
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px">{mh}</div>
  <div style="display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 16px">{rh}</div>
  <div>
    <div style="display: flex; justify-content: space-between; font-size: 13px; color: {MU}; margin-bottom: 8px"><span>Proporción en pantalla</span><span>Bosque y Musgo sobre Crema cumplen contraste AA · Salvia y Menta solo decoran</span></div>
    <div role="img" aria-label="Crema 64%, blanco 24%, Bosque 10%, Salvia 2%" style="display: flex; height: 28px; border-radius: 8px; overflow: hidden; border: 1px solid {A}">
      <div style="flex: 64; background: {C}"></div><div style="flex: 24; background: #FFFFFF"></div><div style="flex: 10; background: {B}"></div><div style="flex: 2; background: {S}"></div>
    </div>
  </div>'''))

# ---------- Tipografía
scale = [("Monto grande", "ExtraBold 800 · 40", "x", 800, 40, "$8,450", B), ("Título de pantalla", "ExtraBold 800 · 26", "x", 800, 26, "Nuevo gasto", B),
         ("Botón", "Bold 700 · 16", "x", 700, 16, "Guardar cambios", B), ("Cuerpo", "Regular 400 · 16", "x", 400, 16, "Te quedan $3,550 para el mes.", B),
         ("Secundario", "Medium 500 · 13", "x", 500, 13, "Transporte · Hoy", MU), ("Sección", "Bold 700 · 12", "x", 700, 12, "AYER · MAR 22", "#6B7A71")]
sh = ""
for role, spec, fam, wt, sz, sample, col in scale:
    sh += f'''<div style="border-top: 1px solid {A}; padding-top: 12px; height: 90px; box-sizing: border-box"><div style="font-size: 12px; color: {MU}; display: flex; justify-content: space-between"><span>{role}</span><span>{spec}</span></div>
        <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: {wt}; font-size: {sz}px; color: {col}; margin-top: 6px; white-space: nowrap; line-height: 1.15">{sample}</div></div>'''
def fam_card(fam, aa_w, name, use, specs, sample, samp_style):
    return f'''<div style="height: 260px; box-sizing: border-box; border-radius: 14px; background: #FFFFFF; border: 1px solid {A}; padding: 22px 24px; display: flex; gap: 24px">
      <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: {aa_w}; font-size: 140px; line-height: 1; letter-spacing: -6px; color: {B}">Aa</div>
      <div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px">
        <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 24px; letter-spacing: -0.5px">Jakarta · {name}</div>
        <div style="font-size: 14px; color: {MU}">{use}</div>
        <div style="font-size: 14px; color: #3E4F46; line-height: 1.6">{specs}</div>
        <div style="margin-top: auto; {samp_style}">{sample}</div>
      </div>
    </div>'''
files["Marca-Tipografia.dc.html"] = page("Moki — Tipografía", 1200, 760, root(1200, 760, f'''{header("05", "Tipografía", "Una sola familia: Plus Jakarta Sans (Google Fonts, gratis). Firme en títulos y montos, tranquila en el texto.")}
  <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px">
    {fam_card("x", 800, "Display", "Logo, títulos y montos", "ExtraBold 800 · Bold 700<br>Cifras tabulares en montos", "$ 0123456789", "font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 22px; font-variant-numeric: tabular-nums; letter-spacing: -0.5px")}
    {fam_card("x", 400, "Texto", "Texto, etiquetas, campos y botones", "Regular 400 · Medium 500 · Bold 700<br>16 px mínimo en campos de texto", "Mercado Walmart · Supermercado", "font-size: 16px")}
  </div>
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px 24px">{sh}</div>'''))

# ---------- Aplicaciones
phone = 'width: 300px; height: 650px; box-sizing: border-box; border-radius: 40px; border: 1px solid ' + A + '; background: ' + C + ';'
def fig(inner, cap, sub):
    return f'''<figure style="margin: 0; display: flex; flex-direction: column; gap: 12px">{inner}<figcaption style="font-size: 14px; color: {MU}"><strong style="color: {B}; font-weight: 700">{cap}</strong> · {sub}</figcaption></figure>'''
splash = fig(f'''<div style="width: 300px; height: 650px; border-radius: 40px; background: {B}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px">{mark(150, ink=S, eye=B, label="Símbolo de Moki")}{word(56, color=C)}</div>''', "Pantalla de carga", "Moki sobre Bosque")
welcome = fig(f'''<div style="{phone} padding: 48px 20px 26px; display: flex; flex-direction: column">
        <div style="display: flex; align-items: center; gap: 8px">{mark(40)}{word(22)}</div>
        <div style="margin-top: 40px; font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 30px; line-height: 1.08; letter-spacing: -1px">Tus gastos,<br>en una línea.</div>
        <div style="margin-top: 10px; font-size: 14px; color: {MU}; line-height: 1.45">Escribe el monto y en qué fue. Moki lo clasifica.</div>
        <div style="margin-top: 26px; display: flex; flex-direction: column; gap: 8px">
          <div style="height: 46px; box-sizing: border-box; border-radius: 10px; border: 1.5px solid {B}; background: #FFFFFF; display: flex; align-items: center; padding: 0 12px; font-size: 14px">800 mercado walmart</div>
          <div style="height: 58px; box-sizing: border-box; border-radius: 10px; border: 1px solid {A}; background: #FFFFFF; display: flex; align-items: center; gap: 10px; padding: 0 12px">
            <div style="width: 34px; height: 34px; border-radius: 8px; background: #F2EDE3"></div>
            <div style="flex: 1"><div style="font-size: 14px; font-weight: 700">Mercado Walmart</div><div style="font-size: 12px; color: {MU}">Supermercado · Hoy</div></div>
            <div style="font-weight: 800; font-size: 14px">$800</div>
          </div>
        </div>
        <div style="margin-top: auto; height: 48px; border-radius: 10px; background: {B}; color: {C}; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 15px">Crear cuenta</div>
      </div>''', "Bienvenida", "el producto habla; sin mascota")
empty = fig(f'''<div style="{phone} padding: 48px 18px 24px; display: flex; flex-direction: column; gap: 14px">
        <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 700; font-size: 22px">Gastos</div>
        <div style="height: 40px; border-radius: 10px; background: #FFFFFF; border: 1px solid {A}; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700">Enero 2027</div>
        <div style="flex: 1; border-radius: 12px; background: #FFFFFF; border: 1px solid {A}; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; overflow: hidden; padding: 0 20px">
          <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 19px; letter-spacing: -0.3px; text-align: center">Aquí no hay nada… todavía</div>
          <div style="font-size: 14px; color: {MU}; text-align: center; margin-top: 6px; line-height: 1.4">Escribe tu primer gasto del mes.</div>
          <div style="height: 96px; overflow: hidden; margin-top: 22px">{face(140, mood="curious", label="Moki curioso asomándose")}</div>
        </div>
      </div>''', "Estado vacío", "Moki curioso se asoma")
rows = "".join(f'''<div style="display: flex; align-items: center; gap: 10px"><div style="width: 34px; height: 34px; border-radius: 8px; background: #F2EDE3"></div><div style="flex: 1; font-size: 14px">{d}</div><div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 600; font-size: 14px">{a}</div></div>''' for d, a in [("Gasolina Pemex", "$1,200"), ("Mercado Walmart", "$800"), ("Spotify", "$129")])
confirm = fig(f'''<div style="{phone} padding: 48px 18px 24px; display: flex; flex-direction: column; gap: 14px">
        <div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 22px; letter-spacing: -0.5px">Resumen</div>
        <div style="border-radius: 12px; background: #FFFFFF; border: 1px solid {A}; padding: 16px; display: flex; gap: 12px; align-items: center">
          {face(52, mood="happy")}
          <div><div style="font-size: 12px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; color: #6B7A71">Noviembre cerrado</div>
          <div style="font-size: 15px; font-weight: 700; margin-top: 2px">Quedaste $1,200 abajo.</div>
          <div style="font-size: 13px; color: {MU}">Lo guardé en tu historial.</div></div>
        </div>
        <div style="border-radius: 12px; background: #FFFFFF; border: 1px solid {A}; padding: 14px 16px">
          <div style="font-size: 13px; color: {MU}">Gastado en diciembre</div>
          <div style="font-weight: 800; font-size: 30px; letter-spacing: -1px; margin-top: 2px">$8,450</div>
          <div style="height: 6px; border-radius: 3px; background: #EDE6D8; margin-top: 10px"><div style="width: 70%; height: 100%; border-radius: 3px; background: {B}"></div></div>
        </div>
        <div style="font-size: 13px; font-weight: 700; margin-top: 6px">Recientes</div>{rows}
      </div>''', "Logro del mes", "Moki feliz, una vez al mes")
apps = ""
greys = ["#D9D2C3", "#C7D3DC", "#E3CFC4", "#D4CDE0", "#C9DCCD", "#E2D9BF"]
for i in range(12):
    if i == 5:
        apps += f'''<div style="display: flex; flex-direction: column; align-items: center; gap: 8px">{appicon(84)}<span style="font-size: 14px; font-weight: 700">Moki</span></div>'''
    else:
        apps += f'''<div style="display: flex; flex-direction: column; align-items: center; gap: 8px"><div style="width: 84px; height: 84px; border-radius: 20px; background: {greys[i % 6]}"></div><span style="font-size: 14px; color: {MU}">App</span></div>'''
home = f'''<figure style="margin: 0; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 12px">
      <div style="height: 650px; box-sizing: border-box; border-radius: 40px; background: #EFE7D6; border: 1px solid {A}; padding: 64px 56px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 40px 28px; align-content: start">{apps}</div>
      <figcaption style="font-size: 14px; color: {MU}"><strong style="color: {B}; font-weight: 700">Pantalla de inicio</strong> · Moki se reconoce entre otras apps</figcaption>
    </figure>'''
files["Marca-Aplicaciones.dc.html"] = page("Moki — Aplicaciones", 2480, 900, root(2480, 900, f'''{header("07", "Aplicaciones", "Dónde aparece Moki dentro de la app. Fuera de estos momentos, la interfaz habla sola.")}
  <div style="display: flex; gap: 48px; align-items: flex-start">{splash}{welcome}{empty}{confirm}{home}</div>''', pad="44px 56px", gap=28))

for name, html in files.items():
    with open(os.path.join(OUT, name), "w", encoding="utf-8") as f:
        f.write(html)
    print(name, len(html))

# ---------- Voz y tono
def voice_card(title, sub, lines, icon=""):
    ex = "".join(f'<div style="font-size: 15px; font-weight: 600; color: {B}">«{l}»</div>' for l in lines)
    return f'''<div style="height: 156px; box-sizing: border-box; border-radius: 14px; background: #FFFFFF; border: 1px solid {A}; padding: 16px 18px; display: flex; flex-direction: column; gap: 6px">
      <div style="display: flex; align-items: center; gap: 8px">{icon}<span style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 18px; letter-spacing: -0.3px">{title}</span></div>
      <div style="font-size: 13px; line-height: 1.4; color: {MU}">{sub}</div>
      <div style="margin-top: auto; display: flex; flex-direction: column; gap: 3px">{ex}</div>
    </div>'''
principles = "".join(f'''<div style="border-top: 2px solid {S}; padding-top: 10px"><div style="font-family: Plus Jakarta Sans, sans-serif; font-weight: 800; font-size: 16px">{t}</div><div style="font-size: 14px; line-height: 1.4; color: {MU}; margin-top: 2px">{d}</div></div>'''
    for t, d in [("Cifra primero", "El monto va al inicio. Lo demás es contexto."), ("Cercano", "Tutea, frases cortas, palabras de todos los días."),
                 ("Sin juzgar", "Informa lo que pasó. No regaña ni sermonea."), ("Sin ruido", "Nada de signos dobles, mayúsculas ni emojis.")])
cell = f"padding: 10px 16px; border-bottom: 1px solid {A}"
moki_tag = f'<span style="display: inline-block; font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 10px; background: {M}; color: {B}; margin-right: 6px; vertical-align: 1px">Moki</span>'
trs = ""
for moment, yes, no_, is_moki in [("Gasto guardado", "$240 · Tacos El Güero, guardado.", "¡Genial! Tu gasto se ha registrado exitosamente 🎉", False),
                                  ("Te pasaste", "Transporte va $150 arriba este mes.", "¡Cuidado! Estás gastando demasiado.", False),
                                  ("Mes vacío", "Aquí no hay nada… todavía. Escribe tu primer gasto.", "No se encontraron registros.", True),
                                  ("Error", "No se pudo guardar. Revisa tu conexión y reintenta.", "Error 500: falló la operación.", False),
                                  ("Sin monto", "Falta el monto. Prueba: 800 mercado.", "Formato de entrada inválido.", False)]:
    trs += f'''<tr>
        <th scope="row" style="text-align: left; {cell}; font-weight: 600; color: #3E4F46">{moment}</th>
        <td style="{cell}; border-left: 1px solid {A}">{moki_tag if is_moki else ""}{yes}</td>
        <td style="{cell}; border-left: 1px solid {A}; color: #6B7A71">{no_}</td>
      </tr>'''
th = f"text-align: left; padding: 11px 16px; font-size: 12px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; border-bottom: 1px solid {A}"
files_voz = page("Moki — Voz y tono", 1200, 760, root(1200, 760, f'''{header("06", "Voz y tono", "Habla como una persona ordenada, no como un personaje. Moki solo toma la palabra cuando aparece.")}
  <div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px">
    {voice_card("La app · neutral", "Casi todos los mensajes. Cifra primero, sin adornos.", ["Gasto guardado.", "Transporte va $150 arriba."])}
    {voice_card("Moki · primera persona", "Solo junto a la mascota: estados vacíos y logros del mes.", ["Aquí no hay nada… todavía.", "Quedaste $1,200 abajo. Lo guardé."], face(30, mood="happy"))}
    {voice_card("Lemas", "Marca para tienda y redes; producto dentro de la app.", ["Moki cuida cada peso.", "Tus gastos, en una línea."])}
  </div>
  <div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px">{principles}</div>
  <table class="t" style="width: 100%; font-size: 15px">
    <thead><tr>
      <th scope="col" style="width: 20%; {th}; color: #6B7A71">Momento</th>
      <th scope="col" style="width: 42%; {th}; color: {B}; border-left: 1px solid {A}">Así sí</th>
      <th scope="col" style="width: 38%; {th}; color: {CO}; border-left: 1px solid {A}">Así no</th>
    </tr></thead>
    <tbody>{trs}</tbody>
  </table>'''), style=".t{border-collapse:separate;border-spacing:0;overflow:clip;border-radius:16px;border:1px solid #E6DFD0;background:#FFFFFF}\n.t tbody tr:last-child td,.t tbody tr:last-child th{border-bottom:none}")
with open(os.path.join(OUT, "Marca-Voz.dc.html"), "w", encoding="utf-8") as f:
    f.write(files_voz)
print("Marca-Voz.dc.html", len(files_voz))
