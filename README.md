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

Once the repo is public, jsDelivr serves it free from GitHub. `@main` follows the latest; swap in a tag such as `@v1.0.0` once one exists to pin a version:

```html
<!-- first thing in <head> -->
<meta name="darkreader-lock">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/ferrelldevin/arsenal-theme@main/tokens.css">

<!-- the button, anywhere -->
<button class="rb-toggle" data-rb-toggle type="button">Dark mode</button>

<!-- end of <body> -->
<script src="https://cdn.jsdelivr.net/gh/ferrelldevin/arsenal-theme@main/switch.js"></script>
```

If a page can't load outside files, paste `tokens.css` into a `<style>` and `switch.js` into a `<script>` instead. `test/inlined.html` is a ready example.

### Your own look
Each project keeps its own look. Override the variables on `body`, after `tokens.css`. A color needs its light and dark value twice: once for current browsers, once for older iPhones (iOS 16) that lack `light-dark()`:

```css
body { --rb-primary: light-dark(#7a3d6b, #d9a5c9); --rb-font: "Inter", system-ui, sans-serif; }
@supports not (color: light-dark(#000, #fff)) {
  body { --rb-primary: #7a3d6b; }
  @media (prefers-color-scheme: dark) { body:not([data-rb-mode="light"]) { --rb-primary: #d9a5c9; } }
  body[data-rb-mode="dark"] { --rb-primary: #d9a5c9; }
}
```

### Keep a page's pick separate
`<body data-rb-key="my-page-mode">`. Default key is `rb-mode`, shared by every page that uses this.

## Rules (why it's built this way)
- The claude.ai viewer owns `<html>` and re-sets its theme after every change, so the page's own pick lives in `data-rb-mode` on `<body>`. Never write `data-theme`, a class or a style on `<html>`.
- `darkreader-lock` stops the Dark Reader extension from overriding the page's own switch.
- No pick yet: follows the viewer (`color-scheme` on `<html>`) and otherwise the phone setting.
- Older browsers without `light-dark()` (iOS 16) get plain fallback colors, so the switch still works there. The pick is saved when storage is allowed.
- Button is a real `<button>`, 44px tall at least, label says what it switches to, with an aria-label.

## Test it

The click test currently runs in Claude's Linux sandbox (it loads Chromium from `/tmp/pwtest`, because the normal Playwright browser download is blocked there):

```bash
npm i --prefix /tmp/pwtest playwright @sparticuz/chromium   # one time
node test/build-inlined.mjs
node test/toggle-check.mjs test/inlined.html dark  "#tog"
node test/toggle-check.mjs test/inlined.html light "#tog"
```
Then `node test/edge-check.mjs` covers the edge cases (a viewer set to `normal`, older iPhones, the override example above). All must print `fails=0` (4 PASS lines each: phone 390 and desktop 1280, OS light and dark). Running it on your own PC needs a small change to the launch line first; ask Claude when you want that.

Last run: Dec 15, 2026, 8 of 8 PASS. The known-bad control (`negative-control.html` in Devin's notes) fails 4 of 4, so the test catches a broken switch.

---
Authored by Devin Ferrell, produced with AI assistance. MIT license.
