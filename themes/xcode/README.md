# Ilé-Ọ̀yọ́ for Xcode

Two source editor themes, in two formats:

| File | Variant | For |
| ---- | ------- | --- |
| `Ile-Oyo-Ale.xcworkspacecolortheme` | **Alẹ́** (evening), dark | Xcode 27 |
| `Ile-Oyo-Osan.xcworkspacecolortheme` | **Ọ̀sán** (afternoon), light | Xcode 27 |
| `Ile-Oyo-Ale.xccolortheme` | **Alẹ́** (evening), dark | Xcode 26 and earlier |
| `Ile-Oyo-Osan.xccolortheme` | **Ọ̀sán** (afternoon), light | Xcode 26 and earlier |

![Ilé-Ọ̀yọ́ Alẹ́ in Xcode](../../assets/screenshots/xcode-ale.png)

![Ilé-Ọ̀yọ́ Ọ̀sán in Xcode](../../assets/screenshots/xcode-osan.png)

## Install

### Xcode 27

1. Download `Ile-Oyo-Ale.xcworkspacecolortheme` and
   `Ile-Oyo-Osan.xcworkspacecolortheme` (from a GitHub release, or this
   folder).
2. Copy them into `~/Library/Developer/Xcode/UserData/FontAndColorThemes/`
   (in Finder: Go → Go to Folder…). If Ile-Oyo `.xccolortheme` files are
   already there from an earlier install, remove them: Xcode 27 prefers them
   and converts them with lighter colors.
3. Quit and reopen Xcode.
4. In **Settings → Appearance**, click **Choose…** and select **Ile-Oyo-Ale**
   or **Ile-Oyo-Osan**. Xcode keeps one theme for light mode and one for dark
   mode, and tints its window to match.

Use these files rather than importing an `.xccolortheme`: Xcode 27 converts
imported themes to its new format and makes them lighter, so they no longer
match the palette.

### Xcode 26 and earlier

1. Download `Ile-Oyo-Ale.xccolortheme` and `Ile-Oyo-Osan.xccolortheme`.
2. Copy them into `~/Library/Developer/Xcode/UserData/FontAndColorThemes/`,
   restart Xcode, and pick the theme in **Settings → Themes** (or **Fonts &
   Colors**).

## What's in each theme

- The source editor: background, text, selection, cursor, current line,
  invisibles, and every Xcode syntax type (keywords, strings, types,
  functions, macros, attributes, doc comments and more).
- The console and the documentation (markup) colors.
- Fonts: SF Mono Medium 12 pt, with italic comments, as in Xcode's defaults.
  Change the font or size in Xcode's settings; the colors stay.
- Every syntax color reaches WCAG AA contrast (4.5:1) against the background
  and the current line.
- Xcode 27 also takes a blue accent (primary tint) and the background as its
  window tint.

These files are generated from `palette/ile-oyo.json` by `npm run build`.
Don't edit them by hand; change the palette and rebuild.
`npm run screenshot:xcode -- ale` (or `osan`) retakes a screenshot of the
theme that's selected in Xcode.
