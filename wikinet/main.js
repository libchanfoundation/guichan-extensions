guichan.extension(function (gui) {
  let box = null;
  const close = () => { if (box) { box.remove(); box = null; } };
  gui.css(".wikibox{position:fixed;z-index:60;width:min(330px,calc(100vw - 16px));max-height:50vh;overflow:auto;padding:10px 12px;border-radius:10px;background:var(--panel,#222);color:var(--fg,#eee);border:1px solid var(--line,#444);box-shadow:0 8px 24px #0006;font-size:13px}.wikibox a{display:block;color:inherit;text-decoration:none}.wikibox a+a{margin-top:10px;padding-top:10px;border-top:1px solid var(--line,#444)}.wikibox b{display:block}.wikibox span{opacity:.8}");
  document.addEventListener("mousedown", (e) => { if (box && !box.contains(e.target)) close(); });
  document.addEventListener("scroll", close, { passive: true });
  gui.selection(async (text, rect) => {
    if (text.length < 3 || text.length > 80) return;
    close();
    const b = box = gui.el("div", "wikibox");
    b.style.left = Math.max(8, Math.min(rect.left, innerWidth - 340)) + "px";
    b.style.top = Math.min(rect.bottom + 8, innerHeight - 120) + "px";
    b.append(gui.el("span", "", gui.t("Buscando…")));
    document.body.append(b);
    try {
      const r = await gui.call("summary", { q: text });
      if (box !== b) return;
      b.replaceChildren();
      if (!r.results.length) return b.append(gui.el("span", "", gui.t("Nada encontrado.")));
      r.results.forEach((x) => {
        const a = gui.el("a");
        a.href = x.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.append(gui.el("b", "", x.title), gui.el("span", "", x.extract));
        b.append(a);
      });
    } catch (e) {
      if (box === b) b.replaceChildren(gui.el("span", "", gui.t("Falha na Wikinet:") + " " + String((e && e.message) || e).slice(0, 140)));
    }
  });
});
