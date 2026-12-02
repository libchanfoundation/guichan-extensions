guichan.extension(function (gui) {
  gui.css(".isr{display:flex;gap:6px;margin-bottom:8px}.isr input{flex:1;min-width:0}.isg{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:6px}.isg button{padding:0;border:2px solid transparent;border-radius:8px;overflow:hidden;aspect-ratio:1;background:var(--panel2,#333)}.isg button.sel{border-color:var(--accent,#7aa2ff);opacity:.6}.isg img{width:100%;height:100%;object-fit:cover;display:block}");
  const ext = { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp" };
  const toFile = (r) => {
    const bin = atob(r.data), buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    return new File([buf], "web-" + Date.now() + "." + (ext[r.mime] || "jpg"), { type: r.mime });
  };
  gui.attachSource({
    id: "web",
    label: gui.t("Internet"),
    icon: "search",
    render(box, ctx) {
      const bar = gui.el("div", "isr"), q = gui.el("input", "in"), go = gui.el("button", "btn", gui.t("Buscar")), out = gui.el("div");
      q.placeholder = gui.t("Buscar imagens");
      go.type = "button";
      bar.append(q, go);
      box.append(bar, out);
      const run = async () => {
        const text = q.value.trim();
        if (!text) return;
        out.replaceChildren(gui.el("p", "hint", gui.t("Buscando…")));
        try {
          const r = await gui.call("search", { q: text });
          if (!r.results.length) return out.replaceChildren(gui.el("p", "hint", gui.t("Nada encontrado.") + ((r.errors || []).length ? " (" + r.errors.join("; ") + ")" : "")));
          const grid = gui.el("div", "isg");
          r.results.forEach((x) => {
            const b = gui.el("button"), im = gui.el("img");
            b.type = "button";
            b.title = x.title;
            im.src = x.thumb;
            im.alt = "";
            b.append(im);
            b.onclick = async () => {
              b.classList.add("sel");
              try {
                ctx.attach(toFile(await gui.call("fetch", { ref: x.ref })));
              } catch (e) {
                b.classList.remove("sel");
                gui.toast(gui.t("Não foi possível baixar essa imagem."), true);
              }
            };
            grid.append(b);
          });
          out.replaceChildren(grid);
        } catch (e) {
          out.replaceChildren(gui.el("p", "hint", e.message));
        }
      };
      go.onclick = run;
      q.onkeydown = (e) => { if (e.key === "Enter") run(); };
      q.focus();
    },
  });
});
