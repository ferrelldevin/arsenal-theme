/* arsenal-theme light/dark switch. Same logic as the tested snippet (notes/shared/theme-toggle.md, Dec 15 2026).
   Use: <button class="rb-toggle" data-rb-toggle type="button">Dark mode</button>
   Optional: <body data-rb-key="my-page-mode"> to keep this page's pick separate. Default key "rb-mode".
   Load at the end of <body>, or with defer. */
(() => {
  const start = () => {
    const b = document.body;
    const togs = [...document.querySelectorAll("[data-rb-toggle]")];
    const K = b.dataset.rbKey || "rb-mode";
    const mq = () => { try { return matchMedia("(prefers-color-scheme: dark)").matches; } catch (x) { return false; } };
    const cs = () => getComputedStyle(document.documentElement).colorScheme.trim();
    // Host's color-scheme on <html>: "dark" or "only dark" means dark, "light"/"only light" means light,
    // both ("light dark") follows the device; "normal" or none shows light, like light-dark() does.
    const ld = window.CSS && CSS.supports && CSS.supports("color", "light-dark(#000, #fff)");
    const dark = () => {
      if (b.dataset.rbMode) return b.dataset.rbMode === "dark";
      // Without light-dark() the colors follow the device only, so the label does too.
      if (!ld) return mq();
      const s = cs(), d = /\bdark\b/.test(s), l = /\blight\b/.test(s);
      return d && !l ? true : l && !d ? false : d && l ? mq() : false; // "normal" or unset shows light
    };
    const lab = () => {
      const d = dark();
      for (const t of togs) {
        t.textContent = d ? "Light mode" : "Dark mode";
        t.setAttribute("aria-label", d ? "Switch to light mode" : "Switch to dark mode");
      }
    };
    try { const s = localStorage.getItem(K); if (s === "light" || s === "dark") b.dataset.rbMode = s; } catch (x) {}
    lab();
    new MutationObserver(lab).observe(document.documentElement, { attributes: true });
    try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", lab); } catch (x) {}
    for (const t of togs) t.addEventListener("click", () => {
      b.dataset.rbMode = dark() ? "light" : "dark";
      try { localStorage.setItem(K, b.dataset.rbMode); } catch (x) {}
      lab();
    });
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
