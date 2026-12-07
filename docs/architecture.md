# Architecture

How Ilé-Ọ̀yọ́ is built: the palette, the rules it must pass, and how each
app's theme is generated from it.

## Name

**Ilé-Ọ̀yọ́** means *"home of Ọ̀yọ́"*, after the historic Yoruba city and empire.
(Not "House of Beauty"; that gloss was an early draft and is retired.)

Palette sources come from Ọ̀yọ́ specifically, chiefly *aṣọ-òkè* (*aṣọ òfì*),
the woven cloth of Ọ̀yọ́'s *agbádá* and *ìró àti bùbá*. Each is tied to a role:

| Source | Role in the palette |
| ------ | ------------------- |
| *Ẹtù* (indigo aṣọ-òkè) | Alẹ́ background, blues |
| *Sányán* (beige wild-silk aṣọ-òkè) | foreground (Alẹ́), background (Ọ̀sán) |
| *Àlàárì* (crimson aṣọ-òkè) | red, and pink from its magenta shade |
| Coral beads (*iyùn*) | echoed by red; no token of its own |
| Gold thread | yellow |
| Clay and earth | browns, oranges, UI surfaces |

Avoid attributing the palette to *adire*: it is associated with Abẹ́òkúta, not
Ọ̀yọ́.

## Variants

| Variant | Meaning   | Mode  |
| ------- | --------- | ----- |
| Alẹ́     | evening   | Dark  |
| Ọ̀sán    | afternoon | Light |

## Targets

| App | Folder | Generator | Variants | How people get it |
| --- | ------ | --------- | -------- | ----------------- |
| iTerm2 | `themes/iterm/` | `iterm.mjs` | one `.itermcolors` each | GitHub Releases |
| CSS | `themes/css/` | `css.mjs` | both in one stylesheet | npm `ile-oyo-theme` |
| VS Code | `themes/vscode/` | `vscode.mjs` | two themes in one extension | Marketplace `jazzykid.ile-oyo-theme`, GitHub Releases |
| Xcode | `themes/xcode/` | `xcode.mjs`, `xcode-workspace.mjs` | one `.xccolortheme` (Xcode 26 and earlier) and one `.xcworkspacecolortheme` (Xcode 27) each | GitHub Releases |
| Firefox | `themes/firefox/` | `firefox.mjs` | one theme, switches with the system | addons.mozilla.org (`ile-oyo-theme`, "Ilé-Ọ̀yọ́ (Ile-Oyo)"), GitHub Releases |
| Chrome | `themes/chrome/` | `chrome.mjs` | one theme extension each | Chrome Web Store (items `megdpgmgcpemjlpblgipchjjhmepmahp`, `pphaaicagihjojehmboaeejbjifclpmh`), GitHub Releases |
| JetBrains | `themes/jetbrains/` | `jetbrains.mjs` | one `.icls` editor scheme each | GitHub Releases |
| JetBrains IDE theme | `themes/jetbrains/plugin/` | `jetbrains-theme.mjs` | two themes in one plugin (`.jar`) | JetBrains Marketplace (plugin 37107, "Ile-Oyo"), GitHub Releases |
| Kate | `themes/kate/` | `kate.mjs` | one `.theme` each | GitHub Releases |
| Terminal.app | `themes/terminal/` | `terminal.mjs` | one `.terminal` profile each | GitHub Releases |
| Typora | `themes/typora/` | `typora.mjs` | one theme `.css` each | GitHub Releases |
| Arcane | `themes/arcane/` | `arcane.mjs` | both in one application theme (`.json`) | GitHub Releases, imported in Arcane's settings |
| Zsh | `themes/zsh/` | `zsh.mjs` | one `.zsh` (zsh-syntax-highlighting) and one `.ini` (fast-syntax-highlighting) each | GitHub Releases |

Generators live in `scripts/targets/`. More apps are planned for v0.2
(Notepad++).

## Repo layout

```
palette/ile-oyo.json           the only place colors are defined (both variants)
stores.json                    live store and registry listings, by app (see Store links)

scripts/lib/palette.mjs        load + validate (rules below); shared by check and build
scripts/lib/syntax.mjs         syntax roles (below), shared by every code-coloring target
scripts/lib/stores.mjs         load + validate stores.json; used by release.mjs
scripts/lib/status.mjs         status colors and their tints (below), for every target that shows status
scripts/lib/changelog.mjs      reads one version's CHANGELOG entry
scripts/check-palette.mjs      npm run check
scripts/build.mjs              npm run build: validate, then run every target
scripts/targets/<name>.mjs     one generator per app; returns [{ path, contents }]
scripts/release.mjs            npm run release:dist: every release file into dist/
scripts/publish-store.mjs      release workflow: Chrome Web Store, AMO and JetBrains Marketplace uploads (--check: read-only)
scripts/preview.mjs            npm run preview (local HTML, git-ignored preview/)
scripts/icon.mjs               npm run icon: renders assets/icon/icon.svg to the VS Code and Chrome icons
scripts/store-images.mjs       npm run store:images: Chrome Web Store screenshots and promo tiles (assets/store/chrome/)

scripts/screenshot-vscode.mjs  npm run screenshot:vscode (real VS Code; sample in scripts/screenshot/sample/)
scripts/screenshot-iterm.sh    npm run screenshot:iterm (real iTerm2, temporary dynamic profiles)
scripts/screenshot-jetbrains.sh npm run screenshot:jetbrains -- open|capture ale|osan (real WebStorm, throwaway config; scheme imported by hand)
scripts/screenshot-jetbrains-theme.sh npm run screenshot:jetbrains-theme (real WebStorm, throwaway config with the plugin; shared JetBrains folders removed afterwards)
scripts/vendor-islands.mjs     node scripts/vendor-islands.mjs: snapshot of the Islands themes for the IDE theme
scripts/screenshot-terminal.sh npm run screenshot:terminal (real Terminal.app; preferences restored)
scripts/screenshot-xcode.sh    npm run screenshot:xcode -- ale|osan (real Xcode; theme picked by hand)
scripts/screenshot-firefox.sh  npm run screenshot:firefox -- ale|osan (real Firefox; theme loaded by hand)
scripts/screenshot-arcane.mjs  npm run screenshot:arcane (real Arcane in a throwaway Docker container, headless Chrome)
scripts/screenshot-chrome.mjs  npm run screenshot:chrome (real Chrome, throwaway profile)
scripts/screenshot-kate.sh     npm run screenshot:kate (real Kate; settings restored afterwards)
scripts/screenshot-typora.sh   npm run screenshot:typora (real Typora; sample in scripts/screenshot/sample-markdown/)
scripts/screenshot-zsh.sh      npm run screenshot:zsh (real zsh + fast-syntax-highlighting in iTerm2)
scripts/terminal-demo.sh       npm run demo:terminal (fixed scene for terminal screenshots)
scripts/lib/window-id.js       finds an app's window number for screencapture -l
scripts/lib/crop-top.js        crops a screenshot to an aspect ratio, keeping the top

themes/<app>/                  generated files (committed) + a hand-written README per app
tests/                         node --test suites, plus use.scss and use.ts (API checks)
assets/icon/                   icon source (SVG)
assets/screenshots/            README images (Marketplace and npm link them from main)
docs/                          this document
.github/workflows/             ci.yml (every push/PR) and release.yml (v* tags)
```

Generated theme files are committed so people can download them directly.
`npm run build -- --check` fails if any of them differs from a fresh build.
`themes/vscode/package.json` and the READMEs are hand-written.

## Palette shape

Defined in `palette/ile-oyo.json` under `variants.ale` and `variants.osan`.
Borrowed from Dracula, per variant:

- `palette`: bg, fg, selection, comment, and the syntax accents
  (red, orange, yellow, green, cyan, blue, purple, pink)
- `status`: error, warning, info, success (see Status colors)
- `ui`: background scale (bg_darker → bg_lighter, float) and `muted`, the
  secondary UI text color (inactive tabs, descriptions, placeholders)
- `ansi`: color0–color15 for terminals
- `other`: translucent overlays (line highlight, tab drop, etc.)

Beside the variants, `cloth` names the aṣọ-òkè family each color comes from
(see Cloth families).

Colors start from the author's draft palette. A draft color that fails a rule
keeps its OKLCH hue and chroma; only its lightness moves, just far enough to
pass (target 4.6:1, so hex rounding can't drop it below 4.5). Stored as hex.
Since 2026-12-06 the code colors also pass on the current-line highlight, so
those that were at 4.6:1 on `bg` moved (lightness only) to about 5.6:1, and
Alẹ́'s text is a less yellow sányán, `#ECE7DF` (same lightness and hue as
`#F4E6CE`, 35% of its chroma).

## Rules

- **Contrast:** every text color (fg, comment, each accent) must reach
  **4.5:1** against its variant's `bg` (WCAG 2.1 AA), and also on the
  current-line highlight (`other.line_highlight` blended onto `bg`, the
  strongest highlight any target uses), so code on the cursor's line stays
  readable.
- **Status colors:** `status` has exactly error, warning, info and success,
  no two alike, each 4.5:1 or more against `bg`, `ui.bg_dark`,
  `ui.bg_darker` and its own tinted surface (15% of itself over `bg`).
- **ANSI contrast:** colors 1–6, 8 and 9–14 must reach 4.5:1 in both variants.
  Black and white swap roles by mode: in Alẹ́ (dark), white (7, 15) is text and
  black (0) is exempt; in Ọ̀sán (light), black (0) is text and white (7, 15) is
  exempt.
- **Selection:** `selection` must reach **1.5:1** against `bg` so highlighted
  text is easy to see. (The line highlight and tab-drop overlays are derived
  from it.)
- **Muted UI text:** `ui.muted` must reach 4.5:1 against `bg`, `ui.bg_dark` and
  `ui.bg_darker`, because it's drawn on all of them. (`comment` only has to
  pass on `bg`, where code is.)
- **Distinct accents:** no two syntax accents share a hex value, and none equals
  `bg`.
- **Cloth families:** every text and code color (`bg`, `fg`, `selection`,
  `comment`, each accent) of every variant is in exactly one `cloth` family,
  and every ref resolves.
- **One source:** generated files are never hand-edited.
- **Enforced:** `npm run check` (scripts/check-palette.mjs) tests all of the
  above and exits non-zero on any failure.

## Cloth families

`cloth` in `palette/ile-oyo.json` groups the colors by the aṣọ-òkè cloth they
come from, for anything that explains the palette (jazzykid.com's palette
page reads it from each release). Generated theme files don't use it.

| Id | Name | Gloss | Colors |
| -- | ---- | ----- | ------ |
| `etu` | ẹtù | indigo | Alẹ́'s grounds, selection, comment and muted text; Ọ̀sán's text, comment and muted text |
| `sanyan` | sányán | beige | Alẹ́'s text; Ọ̀sán's grounds and selection |
| `alaari` | àlàárì | crimson | red and pink, both variants |
| `owu` | òwú | the cotton threads | orange, yellow, green, cyan, blue and purple, both variants |

Each family lists color refs, `<variant>.<group>.<key>`, where the variant is
`ale`, `osan` or `*` (both) and the group is `palette` or `ui`. Ọ̀sán's
`ui.bg_lighter` (white) and the status, ANSI and overlay colors belong to no
family. The spelling and tone marks of òwú are still to be confirmed by a
Yoruba speaker.

## Syntax roles

Which palette color each kind of code token uses. Defined once in
`scripts/targets/css.mjs` (`SYNTAX`, also exported from the JS tokens) and
reused by every target that colors code (CSS highlighting and VS Code). Now
lives in `scripts/lib/syntax.mjs` with `STYLE` (italic: comment, parameter;
bold: heading, strong).

| Role | Color | Role | Color |
| ---- | ----- | ---- | ----- |
| keyword, operator | pink | comment | comment (italic) |
| function, property | green | variable, punctuation | fg |
| string | yellow | link | cyan |
| number, boolean, constant | purple | deleted | red |
| type, class, built-in | cyan | inserted | green |
| parameter | orange (italic) | changed | orange |
| tag | pink | heading | purple |
| regex | red | emphasis / strong | yellow / orange |

## Status colors

What error, warning, info and success look like. Their values are in
`palette/ile-oyo.json` under each variant's `status`, read through
`statusColors` in `scripts/lib/status.mjs` by every target that shows status
(CSS, VS Code, JetBrains, Kate, Typora). They start from the accents and stay
separate from them, so status can be clearer without changing code colors:

| Status | Alẹ́ | Ọ̀sán | Seen as |
| ------ | --- | ---- | ------- |
| error | `#FF8177` | `#A52A2A` (= red) | errors, failed validation, Typora "caution" alerts |
| warning | `#DAA520` (= yellow) | `#765300` (yellow, darker) | warnings, Typora "warning" alerts |
| info | `#7BABFF` | `#35589D` (= blue) | info markers, Typora "note" alerts |
| success | `#72BA63` | `#1F6609` | success, Typora "tip" alerts |

Success is a leaf green (OKLCH hue 140, chroma 0.14), not the olive code
`green` (hue 117, chroma 0.074), which read too dull for "passed" or
"running" (decided 2026-11-29; the candidates are in the private notes). Status
colors are UI text as well as code text (status bars, panels), so like
`ui.muted` they must pass on `bg`, `bg_dark` and `bg_darker`. That is why
Ọ̀sán's warning and success are darker than a 4.6:1-on-`bg` color would be:
same hue, lightness moved (warning also loses a little chroma to stay in
sRGB).

Each status also has a tinted surface for banners, badges and alerts: the
status color at 15% over `bg`. Both `fg` (8.6:1 or more) and the status color
itself (4.5:1 or more, a palette rule since 2026-12-06) are text-safe on it,
so a chip can use colored status text. That rule is why Alẹ́'s error, info
and success and Ọ̀sán's warning and success sit above 5.6:1 on `bg`: the tint
pulls the surface toward the color (reported by JazzyLounge). At 15% the success and warning tints look alike, so the border,
title or icon has to say which is which. `tests/status.test.mjs` checks the
tints and that every target uses the status colors.

Àlàárì red stays the error color; actions use blue (VS Code, JetBrains,
Arcane), so a primary button never looks like an error.

## Target: iTerm2

One preset per variant: `themes/iterm/Ile-Oyo-Ale.itermcolors` and
`Ile-Oyo-Osan.itermcolors` (ASCII filenames; iTerm shows the filename as the
preset name). Colors are written with `Color Space: sRGB` so iTerm reproduces
the hex values exactly.

| iTerm key | Palette source |
| --------- | -------------- |
| Ansi 0–15 | `ansi.color0`–`color15` |
| Background | `bg` |
| Foreground, Bold, Cursor, Selected Text | `fg` |
| Cursor Text | `bg` |
| Selection | `selection` |
| Link | `blue` |
| Cursor Guide | `selection` at 40% opacity |

## Target: CSS

Files in `themes/css/`:

| File | Contents |
| ---- | -------- |
| `ile-oyo.css` | `--ile-*` variables for both variants, including status (`--ile-error`, `--ile-error-bg`, …) |
| `ile-oyo-highlight.css` | Prism + highlight.js token rules and Shiki `--shiki-*` variables, all via `--ile-*` |
| `_ile-oyo.scss` | `$ile-<variant>-<token>` (all `!default`), maps `$ile-ale`, `$ile-osan`, `$ile-oyo` |
| `ile-oyo-tokens.js`, `.d.ts` | ES module: `ale`, `osan` (each with `status`), `syntax`, `status`, default export |

Variant selection: Ọ̀sán by default, Alẹ́ under `prefers-color-scheme: dark`;
`data-ile-theme="ale" | "osan"` on any element overrides it for that subtree.
`demo.html` is hand-written and uses only the variables.

## Target: VS Code

Extension in `themes/vscode/`: `package.json` (manifest, hand-written; publisher
`jazzykid`, the author's Marketplace publisher) and generated
`themes/ile-oyo-ale.json` / `ile-oyo-osan.json` (labels "Ilé-Ọ̀yọ́ Alẹ́",
"Ilé-Ọ̀yọ́ Ọ̀sán").

Workbench layout, outermost to innermost: title bar, activity bar and status
bar on `ui.bg_darker`; side bar, panels and inactive tabs on `ui.bg_dark`;
editor and active tab on `bg`; widgets, menus and notifications on
`ui.bg_light`.

| Role | Color |
| ---- | ----- |
| Brand accent: active tab/panel/activity border, badges, progress, peek border | red (àlàárì) |
| Buttons, links, info | blue |
| Errors / warnings / info | `status` error / warning / info |
| Secondary text | `ui.muted` |
| Selection, active list item | `selection` |
| Git: modified, added/untracked, deleted, conflict, ignored | orange, green, red, pink, `comment` |
| Terminal | `ansi.color0`–`color15` |

Code colors: TextMate scopes per syntax role, plus semantic token colors for
the same roles (`semanticHighlighting: true`). `tests/vscode.test.mjs` checks
UI text contrast (4.5:1; icons 3:1), that code colors come from the palette,
the terminal colors, the manifest, and that every color key is registered by
the installed VS Code.

One repo with generators, not Dracula's one-repo-per-app layout. Targets can be
split out later if needed.

## Target: Xcode

One `.xccolortheme` property list per variant in `themes/xcode/`
(`scripts/targets/xcode.mjs`). The key set matches Xcode's own "Default
(Dark)" theme (`SourceEditor.framework`), checked by `tests/xcode.test.mjs`
when Xcode is installed. Colors are `"r g b a"` strings; semi-transparent
palette colors (the current-line highlight) are blended onto the background
so they're opaque.

Each Xcode syntax type maps to a syntax role (above), except macros,
preprocessor directives and attributes, which use orange. Fonts are SF Mono
Medium 12 pt; comments are italic, and doc-comment keywords and `MARK:` lines
bold, as in Xcode.

**Xcode 27** has its own format, `.xcworkspacecolortheme`
(`scripts/targets/xcode-workspace.mjs`): JSON with a "recipe" of a background
color, light or dark, a primary (accent) and secondary tint, and 35 color
overrides for the editor and each kind of code. Colors are OKLCH (hue in
radians, `"gamut": "P3"`), made from the palette hex by
`scripts/lib/oklch.mjs`. The format is undocumented; the keys are the ones
Xcode 27.2 writes when it converts an imported `.xccolortheme`
(`DVTUserInterfaceKit`). Xcode renders a workspace theme's colors exactly, but
its converter relights an imported `.xccolortheme` (Alẹ́'s background from
OKLCH L 0.29 to 0.35, and every syntax color about 0.05 lighter), so Xcode 27
gets this file instead. Each override takes the color of the matching
`.xccolortheme` syntax type; the current line and selection are blended onto
the background. The primary tint is blue (as in VS Code and JetBrains), the
secondary tint is `bg`, and `showsInAllColorSchemes` lists both themes under
Light and Dark, as Xcode's converter does. When an `.xccolortheme` with the
same name is also installed, Xcode 27 converts that one and ignores this file.
`tests/xcode-workspace.test.mjs` checks the keys, that every color converts
back to its palette hex, and 4.5:1 on the background and current line.

## Target: Firefox

One static theme extension in `themes/firefox/` (`scripts/targets/firefox.mjs`),
Manifest V3, ID `ile-oyo@jazzykid.com` (the first ID, `ile-oyo-theme@jazzykid.com`, was used by a deleted AMO draft, and AMO never reuses one). `theme` is Ọ̀sán and
`dark_theme` is Alẹ́; Firefox switches between them with its light/dark color
scheme. Surfaces follow the VS Code theme: frame `ui.bg_darker`, selected tab
and toolbar `bg` with a red tab line, inactive tab text `ui.muted`, fields like
VS Code's inputs, popups `ui.bg_light`, sidebar `ui.bg_dark`.
`tests/firefox.test.mjs` checks the keys against MDN's list, that every color
is a palette color, and 4.5:1 for 12 text/background pairs. `npm test` also
runs `web-ext lint` (Mozilla's add-on linter) with warnings as errors.

The add-on's name is `Ilé-Ọ̀yọ́ (Ile-Oyo)`, the palette name plus its plain
spelling (`addonName`). addons.mozilla.org search doesn't match plain letters
to accented ones, so without it "Ile Oyo" only matched the description and
ranked below themes with similar names. AMO takes the listing name from the
manifest on each upload.

## Target: Chrome

One static theme extension per variant in `themes/chrome/ale/` and
`themes/chrome/osan/` (`scripts/targets/chrome.mjs`), Manifest V3. Chrome
themes can't follow the system's light/dark setting, so the variants are
separate extensions. Colors are `[r, g, b]` arrays and must be opaque.
Surfaces match the Firefox theme: frame and inactive tabs `ui.bg_darker`,
selected tab and toolbar `bg`, inactive tab text `ui.muted`, the address bar
like VS Code's inputs, new tab page `bg` with blue links. Incognito colors are
left to Chrome so incognito windows still look different. Chrome has no
tab-line color. Each folder carries a 128 px icon (`npm run icon`), LICENSE
and NOTICE. `tests/chrome.test.mjs` checks the keys against Chromium's
`kOverwritableColorTable` (`chrome/browser/themes/browser_theme_pack.cc`),
that every color is a palette color, and 4.5:1 for 8 text/background pairs.

## Target: JetBrains

One editor color scheme (`.icls`, XML) per variant in `themes/jetbrains/`
(`scripts/targets/jetbrains.mjs`), for every JetBrains IDE. Alẹ́ inherits
from Darcula and Ọ̀sán from Default (`parent_scheme`), so unset keys fall back
to IntelliJ's own. It sets the editor colors (caret, current line, gutter,
selection, guides, change markers, file status), all 42 language-default
attributes (`DEFAULT_*`, which every language inherits) mapped to the syntax
roles, the general attributes (errors, warnings, search and caret highlights,
braces, links, TODO, inlays, breakpoints) and the console's 16 ANSI colors
(the iTerm palette). `FONT_TYPE` 1/2/3 = bold/italic/both; `EFFECT_TYPE` 1/2/3
= underline/wave/strikeout. Inlays and folded text use `bg_dark` in Alẹ́ and
`bg_light` in Ọ̀sán, as in Typora. Highlights are palette colors blended onto
the background. `tests/jetbrains.test.mjs` checks the 42 defaults against
the platform's `DefaultLanguageHighlighterColors`, that every key exists in
IntelliJ's own Default/Darcula schemes (read from an installed IDE), opaque
palette colors, and 4.5:1 for every syntax color and for text on every
background the scheme sets. This colors the editor only; the IDE theme
below adds the rest.

## Target: JetBrains IDE theme

A theme-only plugin in `themes/jetbrains/plugin/`
(`scripts/targets/jetbrains-theme.mjs`): `META-INF/plugin.xml` with one
`themeProvider` per variant (`ile-oyo-ale`, `ile-oyo-osan`), and per variant
a `.theme.json` plus the editor scheme as `.xml` (the same as the `.icls`),
which the theme names in `editorScheme`. No Gradle: `scripts/release.mjs`
zips the folder into `ile-oyo-jetbrains-<version>.jar`. `since-build` is 253
(2025.3), the first release with Islands.

`plugin.xml` also carries the JetBrains Marketplace text: `<description>` (the
store page) and `<change-notes>`, made from the CHANGELOG entries from the
palette version back, keeping only the bullets that mention JetBrains, until
three versions with such bullets are shown. So a CHANGELOG edit needs
`npm run build`. The Marketplace checks the descriptor (JetBrains'
intellij-plugin-verifier): the plugin name may only use ASCII letters, digits,
spaces and `.,+_-/:()#'&[]|`, and the description must start with 40 ASCII
characters. So the plugin is named `Ile-Oyo` (vendor `JazzyKid`) and its
description opens in plain ASCII; the theme names in the IDE keep the Yoruba
marks. Tests apply the same two rules.

Each theme's `parentTheme` is Islands Dark or Islands Light, and `colors`
redefines Islands' named colors by role (`text-*`, `editor-bg`,
`tool-window-bg`, `main-window-bg`, `popup-bg`, `control-*`, `accent-*`,
`selection-*`, `tab-*`), not by `layer-*`, because Islands Dark and Light stack
their layers in opposite orders. Redefining names alone changes nothing,
since the parent resolves its own references, so `ui` also sets every key whose
Islands color goes through a redefined name (about 290 per variant), resolved
to our hex. Which keys those are comes from a snapshot of the two Islands
themes in `scripts/targets/data/islands-{dark,light}.json`, made by
`scripts/vendor-islands.mjs` from an installed IDE's
`intellij.platform.resources.jar` (IntelliJ Platform, Apache-2.0); rerun it
after an IDE update. The selected editor and tool-window tabs are underlined in
red. `tests/jetbrains-theme.test.mjs` checks the files against the palette,
the provider ids, that every color is opaque `#RRGGBB`, 4.5:1 for text on the
theme's surfaces (`TEXT_PAIRS`), and that the snapshot matches the installed
IDE (skipped without one).

## Target: Kate

One KSyntaxHighlighting color theme (JSON) per variant in `themes/kate/`
(`scripts/targets/kate.mjs`); the same files work in KWrite and KDevelop. The
31 text styles and 28 editor colors are the full set in KDE's Breeze themes.
Each text style maps to a syntax role; KDE-only styles: Variable (shell and
PHP `$variables`) and CommentVar use the parameter color, preprocessor and
attributes orange (as in Xcode), escapes pink, regular expressions red,
TODO/FIXME (Alert) bold red. Information, Warning and Error (and the warning and
error marks) use the status colors. Every color is opaque, because Qt reads alpha as
`#AARRGGBB`: the current line, search, replace and bracket highlights are
palette colors blended onto the background (`blend` in
`scripts/lib/palette.mjs`), with the same strengths as the VS Code theme.
`metadata.revision` comes from the version (0.1.3 → 103), so Kate prefers the
newest copy. `tests/kate.test.mjs` checks the full key sets, palette colors and
4.5:1 text. Text keeps 4.5:1 on the current-line highlight too (a palette
rule).

## Target: Terminal.app

One `.terminal` profile (XML property list) per variant in `themes/terminal/`
(`scripts/targets/terminal.mjs`), with the iTerm2 presets' colors: 16 ANSI
colors plus background, text, bold, cursor and selection. Terminal stores
each color as an `NSKeyedArchiver` archive of an `NSColor`; the build writes
that archive itself (XML, embedded as `<data>`): an sRGB color whose color
space is referenced by ID (`NSID` 7) instead of an embedded ICC profile.
Fonts aren't set. Terminal names an imported profile after its file, so the
`name` key is the file name (`Ile-Oyo-Ale`). `tests/terminal.test.mjs`
checks the 21 color keys from Terminal's bundled profiles, decodes every
color back from its archive, checks contrast, and on macOS runs `plutil -lint`
and decodes every color with `NSKeyedUnarchiver`, requiring exact sRGB.

## Target: Typora

One self-contained theme CSS per variant in `themes/typora/`
(`scripts/targets/typora.mjs`); Typora lists them by file name (Ile Oyo Ale,
Ile Oyo Osan). It sets every color variable Typora reads (`:root`), styles
the document (headings, links, quotes, tables, code, task lists, GitHub
alerts), CodeMirror tokens in code blocks (`.cm-s-inner`, mapped to the
syntax roles) and in Markdown source mode (`.cm-s-typora-default`), and
Typora's interface (sidebar, file list with an àlàárì-red active marker,
menus, dialogs, search). Code blocks and menus use `bg_dark` in Alẹ́ and
`bg_light` in Ọ̀sán: surfaces that move away from the text color, so every
accent keeps 4.5:1. The current line and search hits are palette colors
blended onto the background. `tests/typora.test.mjs` checks that every color
is a palette color or one of those two blends, 4.5:1 for 43 text/background
pairs, that every Typora color variable is set and every `var()` used is
defined, and that the CSS is well-formed.

## Target: Zsh

Command-line highlighting, one file per variant per plugin, in `themes/zsh/`
(`scripts/targets/zsh.mjs`): `ile-oyo-<variant>.zsh` sets every
zsh-syntax-highlighting main-highlighter style (`ZSH_HIGHLIGHT_STYLES`) and
the zsh-autosuggestions color; `fast-syntax-highlighting/ile-oyo-<variant>.ini`
sets every style `fast-theme` reads, so none falls back. Colors are
`#RRGGBB` (24-bit, or nearest 256-color via `zsh/nearcolor`); plain text uses
the terminal foreground. Roles: keywords and operators pink, commands green,
builtins and aliases cyan, strings yellow, numbers and options purple,
`$variables` orange, escapes pink, comments in the comment color, unknown
commands bold red. No italic: `fast-theme` accepts only bold and underline.
`tests/zsh.test.mjs` checks both key sets (from the plugins' sources), palette
colors and 4.5:1; where zsh is installed it also runs `zsh -n`, sources the
file, and loads the `.ini` with the real `fast-theme` (throwaway work dir)
expecting no missing or unparsed styles.

## Target: Arcane

One application theme for the Arcane Docker manager in
`themes/arcane/ile-oyo.json` (`scripts/targets/arcane.mjs`), in the format
Arcane's Import theme dialog accepts: `id` `custom-ile-oyo` (set explicitly;
Arcane would slug the accented name into hyphens), `name`, `description`, and
`light` (Ọ̀sán) and `dark` (Alẹ́) palettes of the 33 shadcn-style tokens in
Arcane's `THEME_TOKENS`. Arcane switches between them with its own light/dark
mode. Primary, the focus rings and the logo are blue, as in VS Code and the
JetBrains IDE theme: with red primary buttons, actions and Arcane's own red
destructive buttons looked alike (decided 2026-11-29). `sidebar-primary` stays
àlàárì red, though Arcane's dashboard doesn't show it. Borders and inputs are the
translucent `other.non_text`; syntax colors follow the syntax roles
(operators share keyword pink). Every other color is opaque and from the
palette; only `glass-shadow-color` is not (a black or ẹtù-tinted shadow).

Status colors and `ui.muted` sit near 4.6:1 on `bg`, so in Alẹ́ every surface that carries
colored or muted text sits darker than `bg` (cards `ui.bg_dark`, sidebar
`ui.bg_darker`); lighter cards dropped them to about 4:1. Ọ̀sán's cards are
lighter (`ui.bg_light`). Surfaces stay opaque: translucent ones (as in
Arcane's built-in themes) looked the same in Arcane 3.1.1, because its
components add their own alpha and, over a backdrop image, dark mode paints
the shell a fixed color.

`tests/arcane.test.mjs` checks the token list (copied from Arcane, dated), the
id and name against Arcane's importer rules, `#RRGGBB(AA)` colors from the
palette, and 4.5:1 for 27 text/surface pairs per variant.
`npm run screenshot:arcane` runs a pinned Arcane image in a throwaway Docker
container (localhost only, own volume, removed afterwards), saves the theme
through Arcane's API so its own validation runs, and captures the dashboard
with headless Chrome. Built-in inclusion upstream (a PR to
getarcaneapp/arcane) is a possible later step.

## Tooling

Node.js (installed via nvm). Dev dependencies, pinned exactly: `sass` 1.83.0
and `typescript` 5.6.3 (tests), `@vscode/vsce` 4.1.0 (packaging and publishing), `web-ext` 10.8.0 (Firefox lint and packaging). The build
itself has no dependencies. The root `package.json` is private
(`ile-oyo-theme-repo`) and never published.

## Store links

`stores.json` lists every store or registry listing people can install from
today, by app folder (`themes/<app>`): the store's name, the listing's id and
its URL, and for one-listing-per-variant stores (Chrome) the variant. Only
live listings go in; add one when a store approves it.

- `scripts/release.mjs` checks it before packaging and takes the release
  notes' store links from it.
- jazzykid.com reads it at each release tag for its store buttons.
- `tests/stores.test.mjs`: every key is an app folder, every URL is https,
  every variant exists.

The README's targets table links the same listings by hand; keep them in
step.

## Packages

| Package | Folder | Name | Contents |
| ------- | ------ | ---- | -------- |
| VS Code extension | `themes/vscode` | `jazzykid.ile-oyo-theme` | manifest, README, both themes, icon, LICENSE, NOTICE |
| npm | `themes/css` | `ile-oyo-theme` | CSS, highlight CSS, Sass, JS tokens + types; ES module only. Subpaths: `/css`, `/highlight.css`, `/scss` |
| Firefox add-on | `themes/firefox` | `ile-oyo@jazzykid.com` | manifest (both variants), README, LICENSE, NOTICE |
| Chrome themes | `themes/chrome/{ale,osan}` | Ilé-Ọ̀yọ́ Alẹ́, Ilé-Ọ̀yọ́ Ọ̀sán | manifest, icon, LICENSE, NOTICE |

Every package's version (and the Firefox and Chrome manifests') must equal
`palette.version`, and `CHANGELOG.md` must
have a dated entry for it, `## <version> (YYYY-MM-DD)` (`tests/versions.test.mjs`).

## Commands

| Command | What it does |
| ------- | ------------ |
| `npm run check` | Enforces the palette rules; non-zero exit on failure |
| `npm run build` | Validates, then writes every target's files |
| `npm run build -- --check` | Fails if a committed generated file is out of date |
| `npm test` | `check` and `build -- --check`, plus the `node --test` suites (JS tokens, VS Code, Xcode, Firefox, Chrome, Kate, Zsh, Terminal.app, Typora, JetBrains, JetBrains IDE theme, Arcane, versions), the Sass compile (`tests/use.scss`), the `.d.ts` type-check (`tests/use.ts`), and `web-ext lint` on the Firefox theme |
| `npm run lint:firefox` | Mozilla's add-on linter on `themes/firefox`, warnings as errors |
| `npm run package:vscode` | Tests, then `dist/ile-oyo-theme-<version>.vsix` |
| `npm run pack:css` | Tests, then `npm pack --dry-run` of `themes/css` |
| `npm run release:dist` | Tests, then every release file into `dist/`: `.vsix`, npm `.tgz`, both `.itermcolors`, `.terminal`, `.icls`, `.xccolortheme` and `.xcworkspacecolortheme`, the Firefox `.zip`, both Chrome `.zip`s, both Kate `.theme` files, both Typora `.css` files, the Zsh `.zsh` and `.ini` files, `ile-oyo-arcane.json`, `release-notes.md` (CHANGELOG entry, install lines, SHA-256) |
| `npm run screenshot:vscode`, `screenshot:iterm`, `screenshot:jetbrains` (`-- open\|capture ale\|osan`), `screenshot:jetbrains-theme`, `screenshot:terminal`, `screenshot:chrome`, `screenshot:kate`, `screenshot:typora`, `screenshot:zsh`, `screenshot:arcane`, `screenshot:xcode` and `screenshot:firefox` (`-- ale\|osan`) | Retake the README screenshots (macOS; `screenshot:arcane` also needs Docker) |
| `npm run preview` | Builds `preview/index.html` from the palette and opens it |
| `npm run preview -- --compare <file>` | Side-by-side with another palette (either format) → `preview/compare.html` |

Previews are local files in the git-ignored `preview/` folder. Nothing is
published to the web.

## Releasing

Releases are published by GitHub Actions with Trusted Publishing (OpenID
Connect), so no publishing tokens exist anywhere.

1. On a release branch: bump `version` in `palette/ile-oyo.json` and the three
   `package.json` files, run `npm run build`, add a dated `CHANGELOG.md`
   entry, and merge to `main`.
2. Tag the merge commit: `git tag -a v<version> -m "Ilé-Ọ̀yọ́ v<version>"` and
   push the tag.
3. `.github/workflows/release.yml` then:
   - **build**: `npm test`, then `scripts/release.mjs --tag`, which fails
     unless the tag matches the palette version;
   - **publish-vscode**: `vsce publish --oidc` with the built `.vsix`;
   - **publish-npm**: `npm stage publish` with the built `.tgz`, with
     provenance. The trusted publisher is stage-only, so the version waits
     until you approve it with 2FA (`npm stage approve <id>`, or Staged
     Packages on npmjs.com);
   - **github-release**: the GitHub Release with the `.vsix`, the
     `.itermcolors`, `.terminal`, `.icls`, `.xccolortheme` and `.xcworkspacecolortheme` files, the JetBrains plugin `.jar`, the Firefox and Chrome `.zip`s, the Kate, Typora and Zsh files, `ile-oyo-arcane.json` and `release-notes.md`, only after both stores succeed.

   - **publish-chrome**, **publish-firefox**, **publish-jetbrains**: submit
     the same files to the Chrome Web Store (both items), addons.mozilla.org
     and the JetBrains Marketplace with `scripts/publish-store.mjs`. Each store
     then reviews the version. The GitHub Release doesn't wait for these, so
     a store outage can't hold up a release: rerun the failed job.

The publish jobs run in the `release` environment, which can require approval
before they start. Trusted Publishing policies name this repository,
`release.yml` and the `release` environment:

- Marketplace: publisher `jazzykid` → Trusted Publishing.
- npm: package `ile-oyo-theme` → Settings → Trusted publisher (GitHub
  Actions), with "Allow npm publish" and "Allow npm dist-tag" left unchecked
  (stage-only). Publishing access: "Require two-factor authentication and
  disallow tokens".

### Store publishing

The first version of each store item was uploaded by hand (the APIs can only
update an item). After that the release workflow publishes:

- **Chrome Web Store** (API v2): no stored key. `google-github-actions/auth`
  trades the job's GitHub OIDC token for a 10-minute access token of the
  service account `chrome-publisher@ile-oyo-publish.iam.gserviceaccount.com`
  (Google Cloud project `ile-oyo-publish`), which is linked to the publisher
  in the Developer Dashboard (Account). The Workload Identity pool `github`
  only accepts this repository (by its numeric id) in the `release`
  environment. Uploads each zip, then publishes it for review.
- **addons.mozilla.org** (API v5): uploads the built zip, waits for
  validation, then creates the listed version from it (it keeps the previous
  version's license). AMO only offers API keys.
- **JetBrains Marketplace**: signs the jar with the maintainer's key and
  certificate (`marketplace-zip-signer`, pinned by checksum), verifies it,
  then uploads it with a Marketplace token.

`release` environment settings (Settings → Environments → release):

| Kind | Name | Value |
| --- | --- | --- |
| Variable | `GCP_WORKLOAD_IDENTITY_PROVIDER` | `projects/<number>/locations/global/workloadIdentityPools/github/providers/ile-oyo-theme` |
| Variable | `GCP_SERVICE_ACCOUNT` | the service account email |
| Variable | `CHROME_PUBLISHER_ID`, `CHROME_ITEM_ALE`, `CHROME_ITEM_OSAN` | from the Developer Dashboard |
| Secret | `AMO_API_KEY`, `AMO_API_SECRET` | AMO Developer Hub → Manage API Keys |
| Secret | `JETBRAINS_TOKEN` | Marketplace → My Tokens |
| Secret | `JETBRAINS_SIGNING_KEY`, `JETBRAINS_SIGNING_CERT` | base64 of the encrypted private key and the certificate chain (PEM) |
| Secret | `JETBRAINS_SIGNING_PASSPHRASE` | the private key's passphrase |

Each job gets only its own secrets. The environment requires the
maintainer's approval and only allows `v*` tags and `main`.

**Dry run**: Actions → Release → Run workflow (on `main`) builds, then runs
the three store jobs with `--check`: they sign in and read each item's status
(and sign and verify the JetBrains jar) without uploading anything. Use it
after changing any of the settings above.

`.github/workflows/ci.yml` runs `npm run release:dist` on every push and pull
request, so problems show up before a tag is pushed. Fallback if Actions is
unavailable: upload the `.vsix` by hand on the Marketplace's manage page, and
`npm publish` the `.tgz` after `npm login`.
