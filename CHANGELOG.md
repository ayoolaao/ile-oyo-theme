# Changelog

All notable changes to Ilé-Ọ̀yọ́ are listed here. Versions follow
[Semantic Versioning](https://semver.org/): a color change that alters how a
theme looks is a minor version; a fix that doesn't is a patch.

## Unreleased

- **Firefox** is on [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/ile-oyo-theme/).
  Its name is now `Ilé-Ọ̀yọ́ (Ile-Oyo)` so searching "Ile Oyo" finds it.
- **Palette**: `cloth` in `palette/ile-oyo.json` names the aṣọ-òkè family
  of every text and code color (ẹtù, sányán, àlàárì, òwú), checked by
  `npm run check`. Generated theme files are unchanged.
- **Store links**: `stores.json` lists the live store and registry listings
  (VS Code Marketplace, JetBrains Marketplace, both Chrome Web Store items,
  npm). The release notes take their store links from it.
- **Alẹ́ text** is a less yellow sányán, `#ECE7DF` (was `#F4E6CE`), at the
  same contrast (11.4:1). Ọ̀sán's background stays `#F4E6CE`.
- **Code on the current line stays readable**: every text color now reaches
  4.5:1 on the current-line highlight too (a new palette rule), where most
  used to drop to about 3.8:1. Alẹ́'s comment and code colors are a little
  lighter (comment `#99A4BA`, red `#FE7D73`, orange `#DF9163`, green
  `#9EA973`, cyan `#7AADAC`, blue `#74A3FB`, purple `#CB93B5`, pink
  `#FA7B9F`); Ọ̀sán's comment (`#4B5A7A`) and yellow (`#765400`) are a little
  darker. Hues don't change. Terminal colors 1–7 (Alẹ́) and 3 and 8 (Ọ̀sán)
  follow. Status colors don't change.
- **Status colors are safe as text on their own tints**: every status color
  now reaches 4.5:1 on its tinted surface (for chips like "Paid" or
  "Ready"), not only on the background; reported by JazzyLounge. Alẹ́'s error
  (`#FF8177`), info (`#7BABFF`) and success (`#72BA63`) are lighter; Ọ̀sán's
  warning (`#765300`) and success (`#1F6609`) a little darker. A palette rule
  keeps it so.
- **Xcode 27**: native `.xcworkspacecolortheme` themes, in releases too.
  Xcode 27 converts an imported `.xccolortheme` and makes it lighter (Alẹ́'s
  background and every code color); these files keep the palette's exact
  colors and a blue accent. Install by copying them to Xcode's themes folder.
  The `.xccolortheme` files stay for Xcode 26 and earlier.
- **Chrome**: both themes are on the Chrome Web Store
  ([Alẹ́](https://chromewebstore.google.com/detail/megdpgmgcpemjlpblgipchjjhmepmahp), [Ọ̀sán](https://chromewebstore.google.com/detail/pphaaicagihjojehmboaeejbjifclpmh)).
- **JetBrains**: the IDE theme plugin is on the
  [JetBrains Marketplace](https://plugins.jetbrains.com/plugin/37107-ile-oyo) as "Ile-Oyo".
- **Chrome, Firefox, JetBrains**: the release workflow now publishes new
  versions to the Chrome Web Store, addons.mozilla.org and the JetBrains
  Marketplace (`scripts/publish-store.mjs`), signing the JetBrains plugin.
  "Run workflow" checks the store credentials without uploading.

## 0.3.2 (2026-12-06)

No color changes.

- **JetBrains IDE theme**: the plugin is named Ile-Oyo, by JazzyKid, because
  the JetBrains Marketplace only accepts plain ASCII letters in plugin names.
  Its description starts in plain ASCII too, and its change notes cover the
  last three versions with JetBrains changes. The theme names in the IDE
  (Ilé-Ọ̀yọ́ Alẹ́, Ilé-Ọ̀yọ́ Ọ̀sán) don't change.

## 0.3.1 (2026-12-05)

No color changes.

- **Firefox**: the add-on ID is now `ile-oyo@jazzykid.com`, for its
  addons.mozilla.org listing (the old ID was used by a deleted draft there,
  and AMO never reuses an ID). The theme itself doesn't change.

## 0.3.0 (2026-12-05)

Status colors, the Arcane theme, and store listing material.

- **Arcane**: an application theme for the Arcane Docker manager
  (`themes/arcane/`, `ile-oyo-arcane.json` in releases) with Ọ̀sán as light
  mode and Alẹ́ as dark, with screenshots. Import it under Settings →
  Appearance → Application Theme.
- **Status colors**: error, warning, info and success are their own colors
  in the palette, used by every theme. Success is a clearer leaf green
  (Alẹ́ `#5DA44E`, Ọ̀sán `#246B11`) instead of the olive code green; Ọ̀sán's
  warning is a little darker (`#7A5601`) so it stays readable on the darker UI
  panels. Code colors don't change. **CSS** adds `--ile-error`,
  `--ile-warning`, `--ile-info`, `--ile-success` and a tinted surface for each
  (`--ile-error-bg`, …), with the same in Sass and in the JS tokens
  (`ale.status`, `osan.status`, type `StatusRole`).
- **Arcane**: primary buttons, focus rings and the logo are blue instead of
  àlàárì red, so actions no longer look like Arcane's red delete and prune
  buttons. Screenshots retaken.
- **VS Code, JetBrains, Kate, Typora** (Ọ̀sán): warnings use the darker
  warning color. **JetBrains IDE theme and Typora**: success (and Typora's
  "tip" alerts) use the new green.
- **Kate**: warnings (the Warning style and warning marks) are yellow instead
  of orange, to match the other themes.
- **JetBrains IDE theme**: a full description and per-version change notes in
  the plugin, for its JetBrains Marketplace page.
- **Chrome**: Chrome Web Store screenshots and promo tiles
  (`assets/store/chrome/`, `npm run store:images`).

## 0.2.0 (2026-11-19)

New apps; no color changes to the existing themes.

- **Xcode**: Alẹ́ and Ọ̀sán source editor themes (`themes/xcode/`), with
  screenshots. Install with Settings → Appearance → Themes → Choose… → Import….
- **Firefox**: one theme that switches between Ọ̀sán (light) and Alẹ́ (dark)
  with the system setting (`themes/firefox/`), with screenshots.
- **Chrome**: Alẹ́ and Ọ̀sán as two theme extensions (`themes/chrome/`), with
  screenshots. Chrome themes can't switch with the system setting, so you pick
  one.
- **Kate**: Alẹ́ and Ọ̀sán color themes (`themes/kate/`), also for KWrite and
  KDevelop, with screenshots.
- **Zsh**: command-line highlighting for zsh-syntax-highlighting (with the
  zsh-autosuggestions color) and fast-syntax-highlighting, Alẹ́ and Ọ̀sán
  (`themes/zsh/`), with screenshots.
- **Terminal.app**: Alẹ́ and Ọ̀sán profiles with the iTerm2 colors
  (`themes/terminal/`), with screenshots.
- **Typora**: Alẹ́ and Ọ̀sán themes (`themes/typora/`) for the document,
  code blocks, source mode and Typora's interface, with screenshots.
- **JetBrains IDEs**: Alẹ́ and Ọ̀sán editor color schemes (`.icls`,
  `themes/jetbrains/`) for IntelliJ IDEA, PyCharm, WebStorm and the rest,
  with screenshots.
- **JetBrains IDE theme**: a theme plugin (`themes/jetbrains/plugin/`,
  `ile-oyo-jetbrains-<version>.jar` in releases) that colors the whole IDE
  (window, tool windows, tabs, menus, popups, controls) as well as the editor,
  built on the Islands look, for 2025.3 and later, with screenshots.
- **CSS**: screenshots of the demo page in both variants.

## 0.1.3 (2026-11-18)

No color changes.

- Fixes npm publishing in the release workflow. 0.1.2 reached the VS Code
  Marketplace but not npm, so npm goes from 0.1.1 to 0.1.3.
- CI and the release build now dry-run the npm publish, and a rerun of the
  release workflow skips a Marketplace version that's already live.

## 0.1.2 (2026-11-18)

No color changes. First release published by the new release workflow.

- Releases are published by GitHub Actions with Trusted Publishing: no
  publishing tokens. The npm package is staged and goes live after the
  maintainer approves it with 2FA, and it carries provenance.
- CI builds every release file on each pull request.
- The build and palette rules are documented in `docs/architecture.md`.
- `@vscode/vsce` 4.1.0.

## 0.1.1 (2026-11-17)

First Marketplace and npm release.

- Screenshots of both variants in VS Code and iTerm2, linked from the READMEs.
- VS Code publisher is now `jazzykid` (extension ID `jazzykid.ile-oyo-theme`).
  If you installed the v0.1.0 `.vsix` (`ayoolaao.ile-oyo-theme`), uninstall it.

## 0.1.0 (2026-11-16)

First release.

### Palette
- Two variants: **Alẹ́** (evening, dark) on ẹtù indigo `#1A2B4C`, and
  **Ọ̀sán** (afternoon, light) on sányán beige `#F4E6CE`.
- Every text color reaches 4.5:1 contrast against its background (WCAG 2.1
  AA); selection reaches 1.5:1; secondary UI text (`ui.muted`) passes on every
  surface.

### Themes
- **iTerm2**: `themes/iterm/Ile-Oyo-Ale.itermcolors`, `Ile-Oyo-Osan.itermcolors`.
- **CSS**: CSS variables, syntax highlighting for Prism, highlight.js and
  Shiki, Sass variables, and JS/TS tokens in `themes/css/`.
- **Visual Studio Code**: Alẹ́ and Ọ̀sán color themes in `themes/vscode/`
  (install from the repository; not on the Marketplace yet).

### Tooling
- `npm run build` generates every theme from `palette/ile-oyo.json`.
- `npm test` checks contrast, that generated files are current, the JS tokens,
  the Sass and TypeScript outputs, and the VS Code themes.
- `npm run preview` builds a local palette preview.
