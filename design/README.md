# Diseño de Moki

Respaldo del canvas de diseño **"Moki — Marca y UI"**, que vive en Claude:
https://claude.ai/artifact/VZnreFYMYQPTMzsKxQcKby

## Qué hay aquí

| Carpeta | Contenido |
|---|---|
| [png/](png/) | Imagen de cada board. Ábrelas para ver el diseño sin el canvas. |
| [canvas/](canvas/) | Archivos fuente del canvas: `canvas.json` (páginas y posición de cada board) y un `.dc.html` por board. |
| [assets/](assets/) | Moki 3D (`moki-3d.png`) y las imágenes de referencia de la marca. |
| [scripts/](scripts/) | Scripts que generan los boards de Marca y la Bienvenida, y el que exporta los PNG. |

### Boards

**UI**: 1 Bienvenida · 2 Iniciar sesión · 3 Crear cuenta · 4 Agregar · 5 Lista · 6 Editar · 7 Resumen · 8 Presupuesto · 9 Ajustes

**Marca**: 1 Portada · 2 Logo e ícono · 3 Mascota · 4 Color · 5 Tipografía · 6 Voz y tono · 7 Aplicaciones

## Marca en corto

- **Nombre:** moki, siempre en minúsculas. Money + Keeper.
- **Logo:** antifaz de mapache (una silueta, ojos huecos) + "moki" con la moneda dorada como punto de la i.
- **Ícono de la app:** antifaz Salvia sobre Bosque. Sin 3D.
- **Colores:** Crema `#FBF5EA`, Bosque `#0B3D2B`, Salvia `#79AE7F`, Menta `#C9F2D3`, Moneda `#F2C230`, Coral `#C8472F` (solo alertas).
- **Tipografía:** Plus Jakarta Sans.
- **Moki 3D:** solo marketing (tienda, redes). Dentro de la app, Moki aparece solo en estados vacíos.
- **Lemas:** "Moki cuida cada peso." · "Tus gastos, en una línea."

Los mismos colores están como variables en [src/app/globals.css](../src/app/globals.css).

## Actualizar los PNG

Si cambias el canvas, descarga sus archivos a `canvas/` y corre:

```
python design/scripts/export_png.py
```

Necesita Microsoft Edge y Pillow (`pip install pillow`).
