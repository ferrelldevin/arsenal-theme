// Builds test/inlined.html: index.html with tokens.css and switch.js pasted in.
// That is also the "paste it inline" route for pages that can't load files.
import { readFileSync, writeFileSync } from "fs";
const root = new URL("..", import.meta.url);
const r = (p) => readFileSync(new URL(p, root), "utf8");
let html = r("index.html")
  .replace('<link rel="stylesheet" href="tokens.css">', () => `<style>\n${r("tokens.css")}</style>`)
  .replace('<script src="switch.js"></script>', () => `<script>\n${r("switch.js")}</script>`);
writeFileSync(new URL("test/inlined.html", root), html);
console.log("wrote test/inlined.html");
