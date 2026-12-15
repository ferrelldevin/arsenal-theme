# arsenal-theme

Shared colors and a tested light/dark switch for single-file pages (claude.ai pages, quick demos, one-off HTML).
No project code lives here. Components for real apps live in the private `arsenal` repo.

## What's in it

| File | What it does |
|---|---|
| `tokens.css` | Color, radius and font variables using `light-dark()`. Default look is oat and sage. Also styles the switch button (`.rb-toggle`). |
| `switch.js` | The light/dark switch. Same logic as the tested snippet. |
| `index.html` | Demo page. |
| `test/` | Click test that proves the switch works under the claude.ai viewer. |

## Use it on a page

Two lines once the repo is public (served free by jsDelivr from GitHub):

```html
<!-- first thing in <head> -->
<meta name="darkreader-lock">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ferrelldevin/arsenal-theme@v1/tokens.css">

<!-- the button, anywhere -->
<button class="rb-toggle" data-rb-toggle type="button">Dark mode</button>

<!-- end of <body> -->
<script src="https://cdn.jsdelivr.net/gh/ferrelldevin/arsenal-theme@v1/switch.js"></script>
```

If a page can't load outside files, paste `tokens.css` into a `<style>` and `switch.js` into a `<script>` instead. `test/inlined.html` is a ready example.

### Your own look
Each project keeps its own look. Override the variables after `tokens.css`:

```css
:root { --rb-primary: light-dark(#7a3d6b, #d9a5c9); --rb-font: "Inter", system-ui, sans-serif; }
```

### Keep a page's pick separate
`<body data-rb-key="my-page-mode">`. Default key is `rb-mode`, shared by every page that uses this.

## Rules (why it's built this way)
- The claude.ai viewer owns `<html>` and re-sets its theme after every change, so the page's own pick lives in `data-rb-mode` on `<body>`. Never write `data-theme`, a class or a style on `<html>`.
- `darkreader-lock` stops the Dark Reader extension from overriding the page's own switch.
- No pick yet: follows the viewer and the phone setting. The pick is saved when storage is allowed.
- Button is a real `<button>`, 44px tall at least, label says what it switches to, with an aria-label.

## Test it (Git Bash or PowerShell, from this folder)

```bash
npm i --prefix /tmp/pwtest playwright @sparticuz/chromium   # one time, Linux sandbox
node test/build-inlined.mjs
node test/toggle-check.mjs test/inlined.html dark  "#tog"
node test/toggle-check.mjs test/inlined.html light "#tog"
```
Both must print `fails=0` (4 PASS lines each: phone 390 and desktop 1280, OS light and dark). On Windows, swap `@sparticuz/chromium` for a normal `npx playwright install chromium` and edit the launch line.

Last run: Dec 15, 2026, 8 of 8 PASS. The known-bad control (`negative-control.html` in Devin's notes) fails 4 of 4, so the test catches a broken switch.

---
Authored by Devin Ferrell, produced with AI assistance. MIT license.
