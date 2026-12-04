guichan.extension(function (gui) {
  const results = new Map();
  const queue = [];
  let running = 0;
  let warned = false;
  let data = null;

  gui.css(".nsfw-blur img{filter:blur(22px) saturate(.6)}.nsfw-chk img{filter:blur(18px)}.nsfw-hide{display:none!important}\n.nsfw-ic{position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center;color:#fff;z-index:2;pointer-events:none}.nsfw-ic svg{width:34px;height:34px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}\n.nsx-q{font-size:15px;line-height:1.5;margin:0 0 12px}.nsx-v{margin:0 0 4px;padding:0 0 0 12px;border-left:3px solid var(--accent);font-style:italic}.nsx-r{margin:0 0 14px;font-size:12px;color:var(--muted)}.nsx-more{display:block;background:none;border:0;color:var(--muted);font-size:11.5px;margin:0 0 14px;padding:0;cursor:pointer;text-decoration:underline}\n.nsx-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:300;background:rgba(0,0,0,.6);display:grid;place-items:center;padding:16px}\n.nsx-card{width:min(420px,100%);background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:14px;padding:18px;box-shadow:var(--shadow)}\n.nsx-act{display:flex;gap:8px;justify-content:flex-end}\n.nsx-btn{border:1px solid var(--border);background:var(--surface2);color:var(--text);border-radius:10px;padding:9px 16px;font-weight:600;cursor:pointer}\n.nsx-btn.pri{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}\n.nsx-btn.danger{background:#c0392b;color:#fff;border-color:#c0392b}");

  function enqueue(thumb) {
    queue.push(thumb);
    pump();
  }

  function pump() {
    while (running < 3 && queue.length) {
      const thumb = queue.shift();
      if (!thumb.isConnected) {
        thumb._nsfw.tries = (thumb._nsfw.tries || 0) + 1;
        if (thumb._nsfw.tries < 40) setTimeout(() => enqueue(thumb), 250);
        else thumb.classList.remove("nsfw-chk");
        continue;
      }
      running++;
      check(thumb).finally(() => {
        running--;
        pump();
      });
    }
  }

  async function check(thumb) {
    const url = thumb._nsfw.url;
    let result = results.get(url);
    if (!result) {
      try {
        result = await Promise.race([gui.call("check", { u: url }), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 45000))]);
      } catch (e) {
        thumb.classList.remove("nsfw-chk");
        return;
      }
      results.set(url, result);
    }
    apply(thumb, result);
  }

  function apply(thumb, result) {
    thumb.classList.remove("nsfw-chk");
    if (result.missing) {
      if (!warned) {
        warned = true;
        gui.toast(gui.t("O filtro NSFW precisa do detector (nudenet). Reinstale a extensão para instalá-lo."), true);
      }
      return;
    }
    if (!result.nsfw || thumb._nsfw.shown) return;
    thumb._nsfw.result = result;
    if (gui.settings.mode === "hide") {
      const art = thumb.closest(".post");
      if (!art) return;
      const block = art.classList.contains("op") && art.closest(".tblock");
      (block || art).classList.add("nsfw-hide");
      return;
    }
    if (thumb.classList.contains("nsfw-blur")) return;
    thumb.classList.add("nsfw-blur");
    const icon = gui.el("span", "nsfw-ic");
    icon.innerHTML = gui.icon("eyeoff");
    thumb.append(icon);
  }

  function watch(thumb, media) {
    if (!(media.kind === "image" || media.kind === "video")) return;
    const url = media.thumb || (media.kind === "image" ? media.src : null);
    if (!url) return;
    thumb._nsfw = { url };
    const known = results.get(url);
    if (known) return apply(thumb, known);
    thumb.classList.add("nsfw-chk");
    enqueue(thumb);
  }

  async function loadData() {
    if (data) return data;
    try {
      data = await (await fetch(gui.asset("nofap.json"))).json();
    } catch (e) {
      data = { messages: { en: [], pt: [] }, versiculos: [] };
    }
    return data;
  }

  async function gate(thumb) {
    const info = await loadData();
    const lang = gui.lang === "pt" ? "pt" : "en";
    const messages = (info.messages || {})[lang] || [];
    const verses = info.versiculos || [];
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const verse = verses.length ? pick(verses) : null;
    const percent = Math.round(((thumb._nsfw.result || {}).score || 0) * 100);
    const overlay = gui.el("div", "nsx-overlay");
    const card = gui.el("div", "nsx-card");
    overlay.append(card);
    const close = () => {
      overlay.remove();
      document.removeEventListener("keydown", onKey, true);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "v" || e.key === "V") {
        e.preventDefault();
        second();
      }
    };
    const first = () => {
      card.replaceChildren(gui.el("p", "nsx-q", messages.length ? pick(messages) : ""));
      if (verse) card.append(gui.el("blockquote", "nsx-v", "“" + verse[lang] + "”"), gui.el("p", "nsx-r", verse.ref));
      const more = gui.el("button", "nsx-more", gui.t("Mais opções") + " (V)");
      more.type = "button";
      more.onclick = second;
      const back = gui.el("button", "nsx-btn pri", gui.t("Voltar"));
      back.type = "button";
      back.onclick = close;
      card.append(more, back);
    };
    const second = () => {
      const text = lang === "pt"
        ? "Existe " + percent + "% de chance de essa mídia conter conteúdo impróprio. A mera curiosidade ou um pensamento sujo podem levar à recaída. Deseja continuar mesmo assim?"
        : "There is a " + percent + "% chance this media contains inappropriate content. Mere curiosity or an impure thought can lead to relapse. Do you want to continue anyway?";
      const row = gui.el("div", "nsx-act");
      const no = gui.el("button", "nsx-btn", gui.t("Voltar"));
      const yes = gui.el("button", "nsx-btn danger", gui.t("Mostrar mesmo assim"));
      no.type = yes.type = "button";
      no.onclick = close;
      yes.onclick = () => {
        thumb._nsfw.shown = true;
        thumb.classList.remove("nsfw-blur");
        const icon = thumb.querySelector(".nsfw-ic");
        if (icon) icon.remove();
        close();
      };
      row.append(no, yes);
      card.replaceChildren(gui.el("p", "nsx-q", text), row);
    };
    document.addEventListener("keydown", onKey, true);
    overlay.onclick = (e) => {
      if (e.target === overlay) close();
    };
    first();
    document.body.append(overlay);
  }

  gui.on("post", (art, post) => {
    art.querySelectorAll(".thumb[data-mi]").forEach((thumb) => {
      const media = post.media[Number(thumb.dataset.mi)];
      if (media) watch(thumb, media);
    });
    art.addEventListener("click", (e) => {
      const thumb = e.target.closest(".thumb");
      if (!thumb || !thumb._nsfw) return;
      if (thumb.classList.contains("nsfw-chk")) {
        e.stopPropagation();
        e.preventDefault();
        gui.toast(gui.t("Verificando a imagem…"));
      } else if (thumb.classList.contains("nsfw-blur")) {
        e.stopPropagation();
        e.preventDefault();
        gate(thumb);
      }
    }, true);
  });
});
