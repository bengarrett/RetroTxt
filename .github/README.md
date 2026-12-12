<p align="center">
  <img width="314" height="201" src="../docs/assets/retrotxt-readme.png">
</p>

# RetroTxt

Turn pieces of ANSI, ASCII, and NFO documents into HTML. RetroTxt is the browser Extension that takes legacy and plain text files and stylizes them into a more acceptable, valid format to view or copy from a web browser tab.

#### View color ANSI, ASCII, NFO, Japanese text art as HTML

#### View system, server and dev-op logs styled with colored text

Built using modern service workers that are more efficient and use far less browser resources than traditional web extensions.

---

### Install from the [Chrome store](https://chrome.google.com/webstore/detail/retrotxt/gkjkgilckngllkopkogcaiojfajanahn) · [Microsoft addons](https://microsoftedge.microsoft.com/addons/detail/hmgfnpgcofcpkgkadekmjdicaaeopkog)

##### For a legacy option, [Firefox addons](https://addons.mozilla.org/en-US/firefox/addon/retrotxt)

![RetroTxt showcase](../docs/assets/showcase-clean.png)

## Features

- Open-source
- Swappable palettes for different color simulations<br>
  VGA, CGA, Unix xterm, Apple IIgs, Commodore 64, monochrome and switchable iCE Colors
- Customizable font and background colors
- SAUCE metadata parsing
- Support for multiple text encodings<br>
  MS-DOS CP-437, Amiga ISO-8859-1, Windows 1252, Japanese Shift-JIS
- Automatic fixes for block character and line artifacts
- Hundreds of IBM PC font choices<br>
  VGA, EGA, CGA, MDA, PS/2, and more
- Various Amiga and microcomputer fonts<br>
  From Commodore, Atari, Apple, Tandy, and more

## [Check out the documentation](https://docs.retrotxt.com)

#### [Changes and what is new](https://docs.retrotxt.com/changes/)

Support RetroTxt, why not buy me a coffee? ☕ Use [Ko-fi](https://ko-fi.com/codebyben) or [Buy Me a Coffee](https://www.buymeacoffee.com/4rtEGvUIY), thank you!

## [Install](https://chrome.google.com/webstore/detail/retrotxt/gkjkgilckngllkopkogcaiojfajanahn)

Suitable for all compatible browsers, see the links at the top of this page.

#### [Or use the source code](https://docs.retrotxt.com/src/)

---

#### [Firefox](https://addons.mozilla.org/en-US/firefox/addon/retrotxt) halted

RetroTxt 5 uses Manifest V3 service workers, which Firefox still does not support. Firefox uses event pages instead, so only an older version of RetroTxt is available for it.

## Development

The repository uses [Task](https://taskfile.dev) to run its common commands. Run `task --list` to see them all.

```bash
task instb   # install the dependencies
task lint    # lint the scripts, styles and tests
task test    # run the QUnit tests in headless Chrome
task build   # create the package for the Chrome Web Store
```

## [Privacy](https://docs.retrotxt.com/privacy)

RetroTxt does not collect or transmit any data created by your web browser. All Extension data is stored locally on your computer using the [storage.local API](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/storage/local).

## [License, LGPL](https://choosealicense.com/licenses/lgpl-3.0)

![GitHub](https://img.shields.io/github/license/bengarrett/retrotxt?style=flat-square)

**An important note about the software license, the license does not cover the included fonts**. You should read each font license in the [`fonts/`](../fonts/) subdirectory before redistribution, as some of the authors do not permit the sale or modification of their fonts or collections.

## Credits

RetroTxt by [Ben Garrett](https://devtidbits.com/ben-garrett), @ [mail](mailto:code.by.ben@gmail.com).
ANSI logo by [Zeus II](https://twitter.com/Zeus_II). CSS framework by [Bulma](https://bulma.io). Options icons by [Google Material Design](https://material.io/resources/icons).

Fonts from,

- [_The Ultimate Oldschool PC Font Pack_](https://int10h.org/oldschool-pc-fonts) by Viler.
- [_Retro Computer Fonts_](https://www.kreativekorp.com/software/fonts/index.shtml#retro) by Kreative Korp.
- [_Typography articles_](https://damieng.com/blog/category/Typography/) by Damien Guard.

- [_Atari Classic TrueType Fonts_](http://members.bitstream.net/marksim/atarimac/fonts.html) by Mark L. Simonson.
- [_Atari ST 8x16 System_](https://www.dafont.com/atari-st-8x16-system-font.font) by divVerent.
- [_C64 TrueType_](https://style64.org/c64-truetype) by Style.
- [_Cascadia_](https://github.com/microsoft/cascadia-code) by Microsoft.
- [_IBM 3270_](https://github.com/rbanffy/3270font) by Ricardo Banffy.
- [_Intel One Mono_](https://github.com/intel/intel-one-mono) by Intel Corp.
- [_Mona_](https://monafont.sourceforge.net/index-e.html) in the public domain.
- [_MSX_](http://www.ateijelo.com/blog/2016/09/13/making-an-msx-font) by Andy Teijelo Pérez.
- [_Multi Platform Fonts_](https://github.com/rewtnull/amigafonts) by TrueSchool Ascii.
- [_Plex_](https://github.com/IBM/plex) by IBM Corp.
- [_Spleen_](https://github.com/fcambus/spleen) by Frederic Cambus.
- [_Unscii_](http://viznut.fi/unscii/) by Viznut.

---

> [!TIP]
> Also available, [Retrotxt for the terminal](https://github.com/bengarrett/retrotxtgo). An app to handle legacy, code page text files in a modern shell!
