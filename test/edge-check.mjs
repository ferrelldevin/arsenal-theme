// Edge cases: viewer color-scheme "normal" and "light dark", older browsers without light-dark(), and the README override. Run: node test/edge-check.mjs (prints fails=0).
import { chromium } from "/tmp/pwtest/node_modules/playwright/index.mjs";
import sparticuz from "/tmp/pwtest/node_modules/@sparticuz/chromium/build/index.js";
import { readFileSync } from "fs";
const T = "/home/claude/arsenal-theme/";
const css = readFileSync(T+"tokens.css","utf8"), js = readFileSync(T+"switch.js","utf8");
const override = `body { --rb-primary: light-dark(#7a3d6b, #d9a5c9); }
@supports not (color: light-dark(#000, #fff)) {
  body { --rb-primary: #7a3d6b; }
  @media (prefers-color-scheme: dark) { body:not([data-rb-mode="light"]) { --rb-primary: #d9a5c9; } }
  body[data-rb-mode="dark"] { --rb-primary: #d9a5c9; }
}`;
const page = (fallback, host) => {
  let c = css + "\n" + override + "\n#p{background:var(--rb-primary);width:10px;height:10px}";
  let j = js;
  if (fallback) { c = c.replaceAll("light-dark(","xlight-dark(").replaceAll("@supports not (color: xlight-dark(#000, #fff))","@supports (color: red)"); j = j.replace('CSS.supports("color", "light-dark(#000, #fff)")',"false"); }
  return `<!doctype html><html style="color-scheme:${host}"><head><style>${c}</style></head><body><button id="tog" data-rb-toggle class="rb-toggle">Dark mode</button><div id="p"></div><script>${j}</script></body></html>`;
};
const b = await chromium.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
let fails = 0;
for (const fallback of [false, true]) for (const host of ["normal", "light dark"]) for (const os of ["light","dark"]) {
  const ctx = await b.newContext({ colorScheme: os }); const p = await ctx.newPage();
  await p.setContent(page(fallback, host));
  const st = () => p.evaluate(() => { const [r,g,bb]=getComputedStyle(document.body).backgroundColor.match(/\d+/g).map(Number); return { dark: r+g+bb<384, label: document.getElementById("tog").textContent, prim: getComputedStyle(document.getElementById("p")).backgroundColor }; });
  const out = [];
  for (let i = 0; i < 3; i++) {
    const s = await st(); out.push(s);
    const ok = (s.label === (s.dark ? "Light mode" : "Dark mode")) && (s.prim === (s.dark ? "rgb(217, 165, 201)" : "rgb(122, 61, 107)"));
    if (!ok) fails++;
    if (i < 2) { await p.click("#tog"); const n = await st(); if (n.dark === s.dark) fails++; }
  }
  console.log(fallback?"fallback":"modern  ", host.padEnd(10), "os="+os, out.map(s=>(s.dark?"D":"L")+"/"+s.label[0]+"/"+s.prim).join(" -> "));
  await ctx.close();
}
await b.close(); console.log("fails="+fails);
