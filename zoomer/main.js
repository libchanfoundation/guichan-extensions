guichan.extension(function (gui) {

  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {  } },
  };
  const I = {
    heart: '<path d="M12 21s-8-5.2-8-11a4.6 4.6 0 0 1 8-3 4.6 4.6 0 0 1 8 3c0 5.8-8 11-8 11z"/>',
    share: '<path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/>',
    down: '<path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.3l2-1.5-2-3.4-2.3.9a7 7 0 0 0-2.2-1.3L14 3h-4l-.4 2.4a7 7 0 0 0-2.2 1.3l-2.3-.9-2 3.4 2 1.5a7 7 0 0 0 0 2.6l-2 1.5 2 3.4 2.3-.9a7 7 0 0 0 2.2 1.3L10 21h4l.4-2.4a7 7 0 0 0 2.2-1.3l2.3.9 2-3.4-2-1.5c.1-.4.1-.9.1-1.3z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>', left: '<path d="M15 5l-7 7 7 7"/>',
    vol: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9l5 6M21 9l-5 6"/>',
    play: '<path d="M8 5v14l11-7z" style="fill:currentColor"/>',
  };
  const ic = (n, fill) => `<svg class="i" viewBox="0 0 24 24" ${fill ? 'fill="currentColor"' : ""} aria-hidden="true">${I[n] || ""}</svg>`;
  const css = `
.zm{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100;background:#000;color:#fff;font:14px/1.4 var(--font);-webkit-user-select:none;user-select:none}
.zm.sub{z-index:110}
.zm *{box-sizing:border-box}
.zm button{color:inherit;font:inherit;cursor:pointer}
.zm .zsc{position:absolute;top:0;right:0;bottom:0;left:0;overflow-y:scroll;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none}.zm .zsc::-webkit-scrollbar{display:none}
.zm .zi{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;background:#000}
.zm video,.zm .zpo{position:absolute;top:0;right:0;bottom:0;left:0;width:100%;height:100%;object-fit:contain;background:#000}
.zm .zhd{position:absolute;top:0;left:0;right:0;z-index:5;display:flex;align-items:center;gap:6px;padding:calc(8px + env(safe-area-inset-top)) 8px 24px;background:linear-gradient(#000a,transparent);pointer-events:none}
.zm .zhd>*{pointer-events:auto}
.zm .zb{width:42px;height:42px;border:0;border-radius:50%;background:none;display:grid;place-items:center;flex:none}.zm .zb:active{background:#fff3}
.zm .zb .i{width:24px;height:24px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.zm .ztabs{flex:1;display:flex;justify-content:center;gap:22px;min-width:0}
.zm .ztab{border:0;background:none;padding:8px 2px;font-weight:700;font-size:16px;opacity:.6;border-bottom:2px solid transparent}.zm .ztab.on{opacity:1;border-color:#fff}
.zm .zrail{position:absolute;right:6px;bottom:calc(70px + env(safe-area-inset-bottom));z-index:4;display:flex;flex-direction:column;align-items:center;gap:14px}
.zm .zrail .zb{width:48px;height:48px;background:#0006}
.zm .zrail .zl{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:12px;font-weight:600;text-shadow:0 1px 3px #000}
.zm .zav{width:48px;height:48px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;font-weight:800;font-size:13px;padding:0}
.zm .zheart.on .i{fill:#ff2d55;stroke:#ff2d55}
.zm .zcap{position:absolute;left:0;right:64px;bottom:0;z-index:4;padding:40px 14px calc(18px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#000b);text-align:left}
.zm .zcap .zn{font-weight:800;font-size:15px;background:none;border:0;padding:0;display:block;text-align:left}
.zm .zcap .zid{font-size:12px;opacity:.8;background:none;border:0;padding:0;display:block;margin-bottom:4px}
.zm .zcap .zt{margin:0;max-height:2.8em;overflow:hidden;word-break:break-word;white-space:pre-line}.zm .zcap .zt.open{max-height:30vh;overflow:auto}
.zm .zbar{position:absolute;left:0;right:0;bottom:0;height:18px;z-index:6;cursor:pointer}
.zm .zbar i{position:absolute;left:0;bottom:0;height:3px;width:0;background:#fff}.zm .zbar:before{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;background:#fff4}
.zm .zhit{position:absolute;top:0;right:0;bottom:0;left:0;z-index:2}
.zm .zfly{position:absolute;left:50%;top:50%;z-index:3;width:84px;height:84px;margin:-42px 0 0 -42px;pointer-events:none;opacity:0}
.zm .zfly .i{width:100%;height:100%}
.zm .zfly.go{animation:zfly .7s ease-out}
@keyframes zfly{0%{opacity:.95;transform:scale(.5)}40%{opacity:1;transform:scale(1.15)}100%{opacity:0;transform:scale(1.5) translateY(-30px)}}
.zm .zmsg{position:absolute;top:0;right:0;bottom:0;left:0;z-index:3;display:grid;place-content:center;text-align:center;gap:12px;padding:30px}
.zm .zmsg button{justify-self:center;border:1px solid #fff6;background:#fff2;border-radius:20px;padding:8px 16px}
.zm .zhint{position:absolute;left:50%;top:calc(64px + env(safe-area-inset-top));transform:translateX(-50%);z-index:7;background:#000b;border-radius:18px;padding:6px 14px;font-size:13px;pointer-events:none}
.zm .zsheet{position:absolute;left:0;right:0;bottom:0;z-index:20;height:min(72%,560px);display:flex;flex-direction:column;background:var(--surface,#1c1c1e);color:var(--text,#fff);border-radius:16px 16px 0 0;box-shadow:0 -8px 30px #0008}
.zm .zsheet header{display:flex;align-items:center;padding:6px 6px 6px 16px;border-bottom:1px solid var(--border,#fff2);font-weight:700}.zm .zsheet header span{flex:1}
.zm .zsheet .zlist{flex:1;overflow:auto;padding:8px 16px;-webkit-user-select:text;user-select:text}
.zm .zcm{padding:8px 0;border-bottom:1px solid var(--border,#fff1);display:flex;gap:8px}.zm .zcm .zct{flex:1;min-width:0}.zm .zcm b{font-size:13px}.zm .zcm small{opacity:.6;margin-left:6px}.zm .zcm p{margin:2px 0 0;word-break:break-word;white-space:pre-line}
.zm .zcm .zb{width:34px;height:34px;color:var(--muted,#aaa)}
.zm .zsheet form{display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--border,#fff2)}
.zm .zsheet textarea{flex:1;min-height:42px;max-height:120px;resize:none;border-radius:12px;border:1px solid var(--border,#fff3);background:var(--bg,#000);color:inherit;padding:9px 12px;font-size:16px}
.zm .zsheet .zsend{border:0;border-radius:12px;background:var(--accent,#fe2c55);color:var(--accent-ink,#fff);padding:0 16px;font-weight:700}
.zm .zsheet .zsend:disabled{opacity:.5}
.zm .zset{position:absolute;right:8px;top:calc(58px + env(safe-area-inset-top));z-index:30;background:var(--surface,#1c1c1e);color:var(--text,#fff);border:1px solid var(--border,#fff2);border-radius:12px;padding:6px;display:grid;gap:2px;min-width:230px;box-shadow:0 10px 30px #000a}
.zm .zset button{border:0;background:none;text-align:left;padding:10px 12px;border-radius:8px;display:flex;gap:8px;align-items:center}.zm .zset button.on{background:var(--accent-soft,#fff2);font-weight:700}.zm .zset button.on:before{content:"✓"}.zm .zset hr{border:0;border-top:1px solid var(--border,#fff2);margin:4px 0;width:100%}
.zm .zprof{position:absolute;top:0;right:0;bottom:0;left:0;z-index:25;background:var(--bg,#111);color:var(--text,#fff);overflow:auto}
.zm .zprof .ph{display:flex;align-items:center;gap:14px;padding:calc(12px + env(safe-area-inset-top)) 14px 14px}.zm .zprof .ph .zav{width:72px;height:72px;font-size:18px;flex:none}
.zm .zprof .pn{font-weight:800;font-size:18px}.zm .zprof .pi{opacity:.7}
.zm .zgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px;padding:2px}
.zm .zgrid button{position:relative;aspect-ratio:3/4;border:0;padding:0;background:#222;overflow:hidden}.zm .zgrid img,.zm .zgrid video{width:100%;height:100%;object-fit:cover;display:block}
.zm .zgrid small{position:absolute;left:6px;bottom:4px;font-size:12px;text-shadow:0 1px 3px #000}
body.noscroll{overflow:hidden}
@media (min-width:821px){.zm .zi video,.zm .zpo{max-width:min(100%,560px);left:50%;transform:translateX(-50%)}.zm .zcap{left:calc(50% - 280px);right:calc(50% - 220px)}.zm .zrail{right:calc(50% - 300px)}.zm .zbar{left:calc(50% - 280px);right:calc(50% - 280px)}}
`;
  gui.css(css);

  const plain = (spans) => spans.filter((x) => !x.r).map((x) => x.t).join("").replace(/\s+/g, " ").trim();
  const qs = (o) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  const Z = { muted: false, tc: new Map(), liked: new Set() };
  const ORDERS = [["old", "Mais antigos primeiro"], ["new", "Mais recentes primeiro"], ["rand", "Aleatório"]];
  const norm = (p) => (p.media || []).map((m, i) => ({ p, m, i })).filter((x) => x.m.kind === "video" && x.m.src).map((x) => ({ p: x.p, m: x.m, id: `${x.p.thread}:${x.p.number}:${x.i}` }));
  const key = (it) => it.p.ts * 1e6 + it.p.number;
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const order = (a, mode) => (mode === "rand" ? shuffle([...a]) : [...a].sort((x, y) => (mode === "new" ? key(y) - key(x) : key(x) - key(y))));
  const thread = (board, num) => {
    const k = board + "/" + num;
    if (!Z.tc.has(k)) Z.tc.set(k, gui.api("/api/thread?" + qs({ board, thread: num })).catch((e) => { Z.tc.delete(k); throw e; }));
    return Z.tc.get(k);
  };
  const btn = (cls, svg, label, fn) => { const b = gui.el("button", cls); b.type = "button"; b.innerHTML = svg; if (label) b.setAttribute("aria-label", gui.t(label)); b.onclick = (e) => { e.stopPropagation(); fn(e); }; return b; };
  const who = (p) => (p.name && p.name !== "Anonymous" ? p.name : gui.t("Anônimo")) + (p.trip ? " " + p.trip : "");
  const avatar = (p, cls) => { const a = gui.el("button", "zav " + (cls || ""), (p.poster_id || who(p)).slice(0, 2).toUpperCase()); a.type = "button"; a.style.background = p.id_bg || "#444"; a.style.color = p.id_fg || "#fff"; return a; };

  function openFeed(o) {
    const root = gui.el("div", "zm" + (o.sub ? " sub" : "")), sc = gui.el("div", "zsc"), hd = gui.el("div", "zhd");
    const scope = o.scope, sk = "zm:" + scope;
    let tabs = o.tabs.filter((t) => !t.hidden), tab = null, list = [], pool = new Map(), cur = -1, secs = [], io = null, stop = false, poll = 0, dwell = 0;
    let mode = LS.get("zm_order", gui.settings.order || "old");
    const rs = o.sub ? { seen: [], last: "" } : LS.get(sk, { seen: [], last: "" }), seen = new Set(rs.seen);
    const save = () => { if (!o.sub) LS.set(sk + "|" + (tab ? tab.key : ""), { seen: [...seen].slice(-4000), last: rs.last }); };
    const load = () => { if (o.sub || !tab) return; const r = LS.get(sk + "|" + tab.key, null); seen.clear(); rs.last = ""; if (r) { r.seen.forEach((x) => seen.add(x)); rs.last = r.last || ""; } };
    const close = () => {
      stop = true; clearInterval(poll); clearTimeout(dwell); if (io) io.disconnect();
      sc.querySelectorAll("video").forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); });
      root.remove(); document.removeEventListener("keydown", keys, true);
      if (!o.sub) document.body.classList.remove("noscroll");
    };
    const hint = (t) => { const h = gui.el("div", "zhint", gui.t(t)); root.append(h); setTimeout(() => h.remove(), 2200); };
    const msg = (t, retry) => { sc.replaceChildren(); const m = gui.el("div", "zmsg"); m.append(gui.el("div", "", gui.t(t))); if (retry) { const b = gui.el("button", "", gui.t("Tentar de novo")); b.onclick = retry; m.append(b); } sc.append(m); };

    function section(it) {
      const s = gui.el("section", "zi"); s._it = it; const p = it.p;
      const po = gui.el(it.m.thumb ? "img" : "div", "zpo"); if (it.m.thumb) { po.src = it.m.thumb; po.alt = ""; po.style.objectFit = "contain"; } s.append(po);
      const hit = gui.el("div", "zhit"), fly = gui.el("div", "zfly"); let tp = 0;
      const burst = (n) => { fly.innerHTML = ic(n, n === "heart"); fly.style.color = n === "heart" ? "#ff2d55" : "#fff"; fly.classList.remove("go"); void fly.offsetWidth; fly.classList.add("go"); };
      const like = () => { if (!Z.liked.has(it.id)) { Z.liked.add(it.id); heart.classList.add("on"); hint("Curtido"); } burst("heart"); };
      hit.onclick = () => {
        if (tp) { clearTimeout(tp); tp = 0; return like(); }
        tp = setTimeout(() => { tp = 0; const v = s._v; if (!v) return; if (v.paused) { v.play().catch(() => {}); burst("play"); } else { v.pause(); burst("play"); } }, 240);
      };
      const bar = gui.el("div", "zbar"), fill = gui.el("i"); bar.append(fill);
      bar.onclick = (e) => { e.stopPropagation(); const v = s._v; if (v && v.duration) { const r = bar.getBoundingClientRect(); v.currentTime = v.duration * Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); } };
      s._fill = fill;
      const cap = gui.el("div", "zcap"), nm = gui.el("button", "zn", who(p)); nm.type = "button"; nm.onclick = () => profile(it);
      cap.append(nm); if (p.poster_id) { const idb = gui.el("button", "zid", "@" + p.poster_id); idb.type = "button"; idb.onclick = () => profile(it); cap.append(idb); }
      const txt = (p.is_op && p.subject ? p.subject + " — " : "") + plain(p.body);
      if (txt) { const t = gui.el("p", "zt", txt); t.onclick = (e) => { e.stopPropagation(); t.classList.toggle("open"); }; cap.append(t); }
      const rail = gui.el("div", "zrail"), av = avatar(p); av.onclick = () => profile(it);
      const heart = btn("zb zheart" + (Z.liked.has(it.id) ? " on" : ""), ic("heart"), "Curtir", like);
      const cm = gui.el("div", "zl"), cb = btn("zb", ic("msg"), "Comentários", () => comments(it)); const cn = gui.el("span", "", ""); cm.append(cb, cn); s._cn = cn;
      rail.append(av, heart, cm, btn("zb", ic("flag"), "Denunciar", () => report(it)), btn("zb", ic("share"), "Compartilhar", () => share(it)), btn("zb", ic("down"), "Baixar", () => download(it)));
      s.append(hit, fly, cap, rail, bar); return s;
    }
    const fname = (it) => it.m.name || `video-${it.p.number}.mp4`;
    async function blobOf(it) { const r = await fetch(it.m.src); if (!r.ok) throw new Error(gui.t("Erro HTTP") + " " + r.status); return r.blob(); }
    function saveBlob(b, name) { const u = URL.createObjectURL(b), a = gui.el("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); }
    async function download(it) { try { hint("Baixando…"); saveBlob(await blobOf(it), fname(it)); } catch (e) { gui.toast(e.message, true); } }
    async function share(it) {
      try {
        hint("Baixando…"); const b = await blobOf(it), f = new File([b], fname(it), { type: b.type || "video/mp4" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); else saveBlob(b, f.name);
      } catch (e) { if (e && e.name !== "AbortError") gui.toast(e.message, true); }
    }

    function sheet(title) {
      root.querySelectorAll(".zsheet").forEach((x) => x.remove());
      const sh = gui.el("div", "zsheet"), h = gui.el("header"); h.append(gui.el("span", "", title), btn("zb", ic("x"), "Fechar", () => sh.remove()));
      sh.onclick = (e) => e.stopPropagation(); sh.append(h); root.append(sh); return sh;
    }
    async function sendTo(it, text, reply) {
      const fd = new FormData(); fd.set("board", it.p.board); fd.set("thread", it.p.thread); fd.set("body", reply ? (it.p.is_op ? "" : `>>${it.p.number}\n`) + text : text); fd.set("email", "");
      if (gui.state.nameEnabled) fd.set("name", "");
      const w = await gui.withCaptcha("reply", (cap) => { fd.set("captcha", cap); return gui.api("/api/reply", { body: fd }); });
      if (w.cancel) return false;
      const mn = w.value.post; if (mn) gui.mine(it.p.board, it.p.thread, mn);
      Z.tc.delete(it.p.board + "/" + it.p.thread); gui.clearCache(); return true;
    }
    async function comments(it) {
      const sh = sheet(gui.t("Comentários")), ls = gui.el("div", "zlist"), f = gui.el("form"), ta = gui.el("textarea"), sd = gui.el("button", "zsend", gui.t("Enviar"));
      ta.rows = 1; ta.placeholder = gui.t("Escreva sua mensagem…"); sd.type = "submit"; f.append(ta, sd); sh.append(ls, f);
      const draw = async () => {
        ls.replaceChildren(gui.el("p", "", gui.t("Buscando…")));
        try {
          const d = await thread(it.p.board, it.p.thread), rep = d.posts.filter((x) => x.body.some((sp) => sp.r && sp.r[2] === it.p.number) && x.number !== it.p.number);
          ls.replaceChildren(); if (!rep.length) ls.append(gui.el("p", "", gui.t("Sem comentários.")));
          rep.forEach((x) => { const r = gui.el("div", "zcm"), t = gui.el("div", "zct"), hb = gui.el("b", "", who(x)); if (x.poster_id) hb.append(gui.el("small", "", "@" + x.poster_id));
            t.append(hb, gui.el("p", "", plain(x.body) || "…")); r.append(t, btn("zb", ic("flag"), "Denunciar", () => report({ p: x }))); ls.append(r); });
          const s = secs.find((q) => q._it === it); if (s) s._cn.textContent = rep.length ? String(rep.length) : "";
        } catch (e) { ls.replaceChildren(gui.el("p", "", e.message)); }
      };
      f.onsubmit = async (e) => {
        e.preventDefault(); const t = ta.value.trim(); if (!t) return; sd.disabled = true;
        try { if (await sendTo(it, t, true)) { ta.value = ""; gui.toast("Enviada."); await draw(); ls.scrollTop = ls.scrollHeight; } } catch (er) { gui.toast(er.message, true); }
        sd.disabled = false;
      };
      draw();
    }
    function report(it) {
      const sh = sheet(gui.t("Denunciar o post") + " " + it.p.number), f = gui.el("form"), ta = gui.el("textarea"), sd = gui.el("button", "zsend", gui.t("Denunciar"));
      ta.rows = 2; ta.placeholder = gui.t("Motivo"); sd.type = "submit"; f.append(ta, sd); sh.append(gui.el("div", "zlist"), f); ta.focus();
      f.onsubmit = async (e) => {
        e.preventDefault(); sd.disabled = true;
        try { const w = await gui.withCaptcha("report", (cap) => gui.api("/api/report", { body: { board: it.p.board, thread: it.p.thread, post: it.p.number, site: it.p.site || "", reason: ta.value, captcha: cap } })); if (!w.cancel) { sh.remove(); gui.toast("Denúncia enviada."); } } catch (er) { gui.toast(er.message, true); }
        sd.disabled = false;
      };
    }

    async function profile(it) {
      const pr = gui.el("div", "zprof"), ph = gui.el("div", "ph"), gr = gui.el("div", "zgrid"); pr.onclick = (e) => e.stopPropagation();
      const back = btn("zb", ic("left"), "Voltar", () => pr.remove()); back.style.cssText = "position:absolute;top:calc(4px + env(safe-area-inset-top));left:4px;z-index:2";
      const av = avatar(it.p, ""), inf = gui.el("div"); inf.append(gui.el("div", "pn", who(it.p)), it.p.poster_id ? gui.el("div", "pi", "@" + it.p.poster_id) : gui.el("span"));
      const cnt = gui.el("div", "pi", gui.t("Buscando…")); inf.append(cnt); ph.append(av, inf); ph.style.paddingTop = "calc(56px + env(safe-area-inset-top))"; pr.append(back, ph, gr); root.append(pr);
      try {
        const d = await thread(it.p.board, it.p.thread);
        const mine = d.posts.filter((x) => (it.p.poster_id ? x.poster_id === it.p.poster_id : who(x) === who(it.p))), items = order(mine.flatMap(norm), "old");
        cnt.textContent = items.length + " " + gui.t("Vídeos").toLowerCase();
        items.forEach((x, i) => {
          const b = gui.el("button"); b.type = "button";
          if (x.m.thumb) { const im = gui.el("img"); im.src = x.m.thumb; im.alt = ""; im.loading = "lazy"; b.append(im); } else { const v = gui.el("video"); v.muted = true; v.preload = "metadata"; v.src = x.m.src + "#t=0.1"; b.append(v); }
          b.append(gui.el("small", "", "№ " + x.p.number)); b.onclick = () => openFeed({ sub: true, scope, tabs: [{ key: "p", label: "", items }], start: i });
          gr.append(b);
        });
        if (!items.length) gr.replaceWith(gui.el("p", "pi", gui.t("Nenhum vídeo por aqui.")));
      } catch (e) { cnt.textContent = e.message; }
    }

    const syncMute = () => root.querySelectorAll(".zmute").forEach((b) => { b.innerHTML = ic(Z.muted ? "mute" : "vol"); });
    function attach(s) {
      if (s._v) return s._v; const v = gui.el("video"); v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.preload = "auto"; v.muted = Z.muted; v.src = s._it.m.src;
      v.ontimeupdate = () => { if (v.duration) s._fill.style.width = (100 * v.currentTime / v.duration) + "%"; };
      v.onplaying = () => { const po = s.querySelector(".zpo"); if (po) po.style.visibility = "hidden"; };
      v.onerror = () => { if (s._it === (secs[cur] && secs[cur]._it)) hint("Falha ao carregar o vídeo."); };
      s.insertBefore(v, s.querySelector(".zhit")); s._v = v; return v;
    }
    function detach(s) { if (!s._v) return; s._v.pause(); s._v.removeAttribute("src"); s._v.load(); s._v.remove(); s._v = null; const po = s.querySelector(".zpo"); if (po) po.style.visibility = ""; }
    async function playCur(s) {
      const v = attach(s); v.muted = Z.muted;
      try { await v.play(); } catch (e) { if (!Z.muted) { Z.muted = true; v.muted = true; syncMute(); hint("Toque no som para ativar."); try { await v.play(); } catch (e2) {  } } }
    }
    function activate(i) {
      if (i === cur || !secs[i]) return; cur = i; const s = secs[i], it = s._it;
      secs.forEach((x, j) => { if (j !== i) { if (x._v) x._v.pause(); if (Math.abs(j - i) > 2) detach(x); } });
      playCur(s); const nx = secs[i + 1]; if (nx) attach(nx).pause();
      rs.last = it.id; clearTimeout(dwell); dwell = setTimeout(() => { seen.add(it.id); save(); }, 1500); save();
      if (!s._cnLoaded) { s._cnLoaded = true; thread(it.p.board, it.p.thread).then((d) => { const n = d.posts.filter((x) => x.body.some((sp) => sp.r && sp.r[2] === it.p.number)).length; s._cn.textContent = n ? String(n) : ""; }).catch(() => {}); }
    }

    function build(items, startId) {
      if (io) io.disconnect(); clearTimeout(dwell); cur = -1; sc.replaceChildren(); secs.forEach(detach);
      list = items; secs = list.map(section); sc.append(...secs);
      if (!secs.length) return;
      let st = startId ? list.findIndex((x) => x.id === startId) : 0; if (st < 0) st = 0;
      sc.scrollTop = st * sc.clientHeight;
      io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) activate(secs.indexOf(en.target)); }), { root: sc, threshold: 0.65 });
      secs.forEach((x) => io.observe(x));
    }
    function arrange(all, resume) {
      let a = [...all.values()];
      if (!o.sub && mode === "rand") { const un = a.filter((x) => !seen.has(x.id)); if (!un.length && a.length) { a.forEach((x) => seen.delete(x.id)); } else a = un; }
      return order(a, o.sub ? "old" : mode);
    }
    function extend(fresh) {
      const head = list.slice(0, cur + 1), rest = list.slice(cur + 1), have = new Set(list.map((x) => x.id));
      const add = fresh.filter((x) => !have.has(x.id) && !(mode === "rand" && seen.has(x.id)));
      if (!add.length) return; const nr = order(rest.concat(add), o.sub ? "old" : mode);
      const keep = sc.scrollTop; secs.slice(cur + 1).forEach((s) => { io.unobserve(s); detach(s); s.remove(); });
      list = head.concat(nr); const ns = nr.map(section); secs = secs.slice(0, cur + 1).concat(ns); sc.append(...ns); ns.forEach((x) => io.observe(x)); sc.scrollTop = keep;
    }
    async function show(t) {
      clearInterval(poll); tab = t; load(); pool = new Map(); renderTabs(); sc.replaceChildren(); cur = -1;
      const start = (resume) => { const items = arrange(pool); if (!items.length) return msg("Nenhum vídeo por aqui."); build(items, mode === "rand" ? "" : resume); };
      if (!t.scan) {
        (t.items || []).forEach((x) => pool.set(x.id, x));
        if (o.sub) { const items = order([...pool.values()], "old"); return build(items, o.start != null && items[o.start] ? items[o.start].id : ""); }
        return start(rs.last);
      }
      msg("Varrendo a board…");
      let job; try { job = (await gui.api("/api/vscan", { body: { board: t.scan } })).job; } catch (e) { return msg(e.message, () => show(t)); }
      let since = 0, started = false; const resume = rs.last;
      const tick = async () => {
        if (stop || tab !== t) return clearInterval(poll);
        let r; try { r = await gui.api("/api/vscan?" + qs({ job, since })); } catch (e) { clearInterval(poll); return msg(e.message, () => show(t)); }
        since = r.n; const fresh = r.items.flatMap(norm); fresh.forEach((x) => pool.set(x.id, x));
        const found = resume ? pool.has(resume) : pool.size >= 6;
        if (!started) {
          if (r.finished && !pool.size) { clearInterval(poll); return msg(r.error || "Nenhum vídeo nesta board."); }
          if (found || r.finished) { started = true; start(resume); } else { sc.firstChild && (sc.firstChild.firstChild.textContent = `${gui.t("Varrendo a board…")} ${r.done}/${r.total || "?"} · ${pool.size} ${gui.t("Vídeos").toLowerCase()}`); }
        } else extend(fresh);
        if (r.finished) clearInterval(poll);
      };
      poll = setInterval(tick, 900); tick();
    }
    function renderTabs() {
      tabsEl.replaceChildren(); tabs.forEach((t) => { if (!t.label) return; const b = gui.el("button", "ztab" + (t === tab ? " on" : ""), gui.t(t.label)); b.type = "button"; b.onclick = () => { if (t !== tab) show(t); }; tabsEl.append(b); });
    }

    function settings() {
      const ex = root.querySelector(".zset"); if (ex) return ex.remove(); const pn = gui.el("div", "zset");
      ORDERS.forEach(([k, t]) => { const b = gui.el("button", k === mode ? "on" : "", gui.t(t)); b.type = "button"; b.onclick = () => { mode = k; LS.set("zm_order", k); pn.remove(); if (tab) { rs.last = ""; show(tab); } }; pn.append(b); });
      pn.append(gui.el("hr")); const rb = gui.el("button", "", gui.t("Recomeçar do início")); rb.type = "button"; rb.onclick = () => { seen.clear(); rs.last = ""; save(); pn.remove(); if (tab) show(tab); }; pn.append(rb);
      root.append(pn);
    }
    const keys = (e) => {
      if (!o.sub && document.querySelector(".zm.sub")) return;
      if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) { if (e.key === "Escape") e.target.blur(); return e.stopPropagation(); }
      const s = secs[cur]; let h = true;
      if (e.key === "Escape") { const sh = root.querySelector(".zsheet,.zprof,.zset"); if (sh) sh.remove(); else close(); }
      else if (e.key === "ArrowDown" || e.key === "j") sc.scrollBy({ top: sc.clientHeight, behavior: "smooth" });
      else if (e.key === "ArrowUp" || e.key === "k") sc.scrollBy({ top: -sc.clientHeight, behavior: "smooth" });
      else if (e.key === " " && s && s._v) { s._v.paused ? s._v.play() : s._v.pause(); }
      else if (e.key === "m") { Z.muted = !Z.muted; secs.forEach((x) => { if (x._v) x._v.muted = Z.muted; }); syncMute(); }
      else h = false;
      if (h) e.preventDefault(); e.stopPropagation();
    };
    const tabsEl = gui.el("div", "ztabs"), mu = btn("zb zmute", ic(Z.muted ? "mute" : "vol"), "Som", () => { Z.muted = !Z.muted; secs.forEach((x) => { if (x._v) x._v.muted = Z.muted; }); syncMute(); });
    hd.append(btn("zb", ic(o.sub ? "left" : "x"), "Fechar", close), tabsEl, mu); if (!o.sub) hd.append(btn("zb", ic("gear"), "Opções", settings));
    root.append(sc, hd); document.body.append(root); document.body.classList.add("noscroll"); document.addEventListener("keydown", keys, true);
    root.onclick = (e) => { if (!e.target.closest(".zset")) { const z = root.querySelector(".zset"); if (z) z.remove(); } };
    if (!tabs.length) { msg("Nenhum vídeo por aqui."); return; }
    show(tabs[0]);
  }
  function launch() {
    const st = gui.state, items = st.posts.flatMap(norm);
    const tabs = [{ key: st.view === "thread" ? "thread:" + st.thread : "catalog", label: st.view === "thread" ? "Thread" : "Catálogo", items, hidden: !items.length }, { key: "board", label: "Board", scan: st.board }];
    openFeed({ tabs, scope: `${st.site}|${st.board}` });
  }
  gui.button("thread-bar", { icon: "play", title: gui.t("Modo zoomer"), onClick: launch });
  gui.button("catalog-bar", { icon: "play", title: gui.t("Modo zoomer"), onClick: launch });
});
