<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

<h1 align="center">Nebruma · palette</h1>

The single source of truth for every Nebruma port: colours, flavours, semantic roles and the contrast tests that keep them readable.

## Flavours

| Flavour | Appearance | Base | Accent |
| --- | --- | --- | --- |
| **Dark** | dark | `#0d0c16` | `#c46cf0` nebula |
| **Light** | light | `#f5f3fa` | `#8716c3` nebula |

Each flavour has 12 neutrals (`crust` → `bright`), a selection colour (`sel`) and 12 accents:

| Key | Dark | Light | Used for |
| --- | --- | --- | --- |
| `mars` | `#ff5c7a` | `#ba033f` | errors, exceptions, deletions |
| `flare` | `#ff9e64` | `#a64402` | built-ins |
| `nova` | `#ffc263` | `#8b5704` | numbers, constants, headings, current line number, search |
| `sun` | `#ffe57a` | `#756101` | types, changed lines |
| `mint` | `#6cf2b8` | `#03714a` | additions and success only, never code |
| `comet` | `#22e6f2` | `#086d77` | control flow, escapes, hints |
| `sky` | `#74c7ff` | `#02609e` | strings, links, info |
| `ion` | `#6f9bff` | `#1249d3` | properties |
| `lavender` | `#a6adff` | `#6447bc` | functions, markup attributes |
| `nebula` | `#c46cf0` | `#8716c3` | keywords, tags, accent |
| `plasma` | `#e57cf8` | `#aa0299` | return / import / export |
| `pink` | `#ff85c8` | `#b4036b` | parameters, decorators |

## Files

| File | What |
| --- | --- |
| `palette.json` | Flavours (hex) and roles (`syntax`, `ui`, `state`, `modes` → palette key). **The API**: renaming or removing a key is a breaking change. |
| `theme.json` | Name, id and metadata. |
| `src/index.mjs` | JS API: `flavors`, `flavorList`, `darkFlavor`, `lightFlavor`, `ansi()`, plus colour maths. |
| `src/color.mjs` | WCAG contrast, mixing, CIEDE2000, nearest xterm-256 colour. |
| `dist/` | Generated `palette.json` (roles resolved to hex, ANSI 16), `palette.css`, `palette.scss`, `palette.lua`. |
| `test/` | Quality gates (see below). |

## Use it in a port

```sh
npm install --save-dev @nebruma/palette
```

```js
import { flavorList, darkFlavor } from "@nebruma/palette";

darkFlavor.colors.base;      // "#0d0c16"
darkFlavor.syntax.keyword;   // "#c46cf0"  (roles come resolved to hex)
darkFlavor.ansi;             // 16 terminal colours
```

Ports commit their generated files, so users of a port never need this package. Only a port's build and CI use it.

## Quality gates (`npm test`)

Every flavour must pass these checks:

- Code text roles: ≥ 4.5:1 on `base` and on the cursor line, and ≥ 3:1 on the selection.
- Comments are included in that rule, unlike most themes.
- `text`: ≥ 12:1 on `base`.
- Punctuation and line numbers: ≥ 2:1. They are dim on purpose.
- Diagnostics and git states: ≥ 4.5:1.
- Neighbouring roles stay visibly different: CIEDE2000 ≥ 8, or ≥ 10 for strong pairs such as string vs type.

```sh
npm test       # 16 checks
npm run build  # regenerate dist/
```

## Licence

MIT
