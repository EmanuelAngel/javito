# Sistema de diseño — Javito

Fuente: `frontend/web/src/routes/layout.css` (Rosé Pine: Dawn en `:root`, OLED en `.dark`).

## Colores (claro / oscuro)

| Token | Valor claro | Valor oscuro | Uso |
| :--- | :--- | :--- | :--- |
| `--background` | `#faf4ed` | `#000000` | fondo de página |
| `--foreground` | `#575279` | `#eceaf6` | texto |
| `--card` | `#fffaf3` | `#0e0d15` | tarjetas |
| `--primary` | `#d7827e` | `#ebbcba` | acción, cumplido |
| `--primary-foreground` | `#faf4ed` | `#000000` | texto sobre primary |
| `--muted` | `#f2e9e1` | `#171523` | superficies tenues |
| `--muted-foreground` | `#797593` | `#a39ec4` | texto secundario |
| `--border` | `#f2e9e1` | `#232038` | bordes |
| `--ring` | `#d7827e` | `#ebbcba` | foco |
| `--accent-pine` | `#286983` | `#3e8fb0` | acento frío |
| `--accent-gold` | `#ea9d34` | `#f6c177` | acento cálido |

## Tipografía
Plus Jakarta Sans Variable (`--font-sans`), JetBrains Mono Variable (`--font-mono`). Sin rojo para "no cumplido".

## Radio
`--radius` = `0.625rem`; sm 0.6×, md 0.8×, lg 1×, xl 1.4×.

## Componentes
Tarjeta: `rounded-xl border bg-card p-6`. Botón de período: `size sm`, `default` activo / `outline`. Celda cumplido: `bg-primary`; vacío y neutro: `border-border`.
