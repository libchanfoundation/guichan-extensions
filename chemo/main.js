guichan.extension(function (gui) {
  const WORDS = new Set(["oque", "mano", "manin", "maninho", "slk", "parça", "véi", "véy", "carai", "mn", "prç", "prc", "krl", "krlh", "prr", "pqp", "vtmnc", "vtnc", "vtmc", "vsfd", "sfd", "anao", "nao", "ss", "nn", "taporra", "tá", "brutal", "moggado", "mogado", "betinha"]);
  const TOKEN_RES = [/^kk$/, /k{3,}/, /(?:ha){2,}/, /(?:ks){2,}/, /(?:ka){3,}/, /^(?:ke)+$/, /^(?:hua)+$/, /^(?:shua)+$/];
  const PHRASES = [/n[ãa]o sobrou nada/];
  const DEFAULT_NAMES = new Set(["", "anônimo", "anonimo", "anônima", "anonima", "anonymous", "anão", "anao"]);
  const NAME_OK = /an[ãa]o|anon|elfo|an[ôo]nim/i;
  const HOME_ROW = new Set("asdfghjklç".split(""));
  const CATS = { lekspeak: "Lekspeak e analfabetismo", social: "Redes sociais", lowquality: "Fios de baixa qualidade", leddit: "Leddit spacing", vertical: "Vídeos verticais" };
  const PROPAGATED = "ID com posts cancerosos";
  const level = () => ({ normal: 1, serious: 2, extreme: 3 })[gui.settings.level] || 1;
  const on = (c) => (gui.settings.categories || []).includes(c);
  const cache = new Map();
  let total = 0, pending = new Set(), sent = new Set(), timer = 0, lastLevel = "";

  const textOf = (p) => (p.body || []).filter((s) => !s.r).map((s) => s.t).join("");
  const fold = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const cleanLines = (text, keepQuotes) => text.split("\n").filter((l) => !/^\s*[<>]/.test(l)).map((l) => (keepQuotes ? l : l.replace(/["“”«»][^"“”«»\n]*["“”«»]/g, " "))).filter((l) => l.trim());
  const tokens = (lines) => lines.join("\n").toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];

  function randomWord(w) {
    if (w.length < 6) return false;
    const f = fold(w);
    if (/[^a-z]/.test(f)) return false;
    if (/[^aeiou]{5,}/.test(f)) return true;
    const home = f.split("").filter((c) => HOME_ROW.has(c)).length;
    return f.length >= 7 && home / f.length >= 0.85 && /[sdfghjkl]{3}/.test(f);
  }

  function nameWhy(p, lv) {
    const n = String(p.name || "").trim().toLowerCase();
    if (DEFAULT_NAMES.has(n)) return false;
    return lv >= 3 ? true : !NAME_OK.test(n);
  }

  function fileWhy(name) {
    const full = String(name || ""); if (!full) return false;
    const dot = full.lastIndexOf("."), base = dot > 0 ? full.slice(0, dot) : full;
    const alnum = /^[A-Za-z0-9]+$/.test(base), mixed = /\d/.test(base) && /[A-Za-z]/.test(base);
    if (/^IMG_/.test(full) || /_[snob]$/.test(base)) return true;
    if (/^(IMG|VID)/.test(full) || /^WA(?![A-Za-z])/.test(full) || /^whatsapp/i.test(full) || /^photo/i.test(full) || /^video_/i.test(full)) return true;
    if (/snap|tik|sss|redd\.it|reddit|saveinsta|save|insta/i.test(full)) return true;
    if (/^\d{8,}_\d{10,}_\d{10,}_[a-z]$/.test(base)) return true;
    if (/^[A-Za-z0-9_-]{15}$/.test(base) && (/\d/.test(base) || /[a-z]/.test(base) && /[A-Z]/.test(base))) return true;
    if (alnum && (base.length === 18 || base.length === 19)) return true;
    if (alnum && base.length === 32 && /\d/.test(base)) return true;
    if (alnum && base.length === 13 && mixed) return true;
    return false;
  }

  function kekWhy(lines) {
    const text = lines.join("\n"), re = /\b(kek|hue)\b/gi; let m;
    while ((m = re.exec(text))) {
      const before = text.slice(0, m.index).trim(), after = text.slice(m.index + m[0].length, m.index + m[0].length + 1);
      if (!before) { if (!/[,.!?:;]/.test(after)) return true; }
      else if (!/[,.!?:;]$/.test(before) || /[,.!?:;]/.test(after)) return true;
    }
    return false;
  }

  function lekspeakWhy(p, lv) {
    const text = textOf(p); if (!text.trim()) return false;
    const first = text.split("\n").find((l) => l.trim() && !/^\s*[<>]/.test(l));
    const lines = cleanLines(text, lv >= 3);
    if (!lines.length) return false;
    if (first && /^\p{Ll}/u.test(first.trim())) return true;
    const toks = tokens(lines);
    if (toks.some((t) => WORDS.has(t) || TOKEN_RES.some((r) => r.test(t)))) return true;
    if (PHRASES.some((r) => r.test(lines.join(" ").toLowerCase()))) return true;
    if (lv >= 2 && toks.some(randomWord)) return true;
    if (lv >= 3 && kekWhy(lines)) return true;
    return false;
  }

  function ledditWhy(p, lv) {
    const text = textOf(p).replace(/\r/g, "").trim(); if (!text) return false;
    if (lv >= 2 && /\n[ \t]*\n[ \t]*\n/.test(text)) return true;
    const lines = text.split("\n");
    for (let i = 0; i < lines.length - 2; i++) {
      if (/^\s*[<>]/.test(lines[i]) && !lines[i + 1].trim() && lines.slice(i + 2).some((l) => l.trim())) return true;
    }
    return false;
  }

  function verticalWhy(p) {
    return (p.media || []).some((m) => (m.kind === "video" || /^(mp4|webm|mov|mkv|m4v)$/.test(m.ext || "")) && m.dw > 0 && m.dh > 0 && m.dh / m.dw >= 1.3);
  }

  function repliesOf(p, ctx) {
    if (ctx.view === "thread") return (ctx.posts || []).filter((x) => x.thread === p.thread && !x.is_op);
    return p.replies || [];
  }
  const isSage = (x) => String(x.email || "").toLowerCase() === "sage";

  function qualityWhy(p, ctx, lv) {
    if (!p.is_op || lv < 2) return false;
    if (nameWhy(p, lv)) return true;
    const text = textOf(p).trim();
    if (text && !text.endsWith(".")) return true;
    const reps = repliesOf(p, ctx), sage = reps.filter(isSage).length, normal = reps.length - sage + (ctx.view === "thread" ? 0 : Math.max(0, p.omitted || 0));
    if (sage > normal) return true;
    if (lv >= 3) {
      if (normal === 0) return true;
      if (text && !text.includes("\n")) return true;
    }
    return false;
  }

  const settingsSig = () => [level(), (gui.settings.categories || []).join(","), gui.settings.idprop !== false].join("|");
  const threadKey = (p) => [p.site, p.board, p.thread].join("|");

  function postWhy(p, lv) {
    if (on("social") && (p.media || []).some((m) => fileWhy(m.name))) return CATS.social;
    if (on("lekspeak") && lekspeakWhy(p, lv)) return CATS.lekspeak;
    if (on("leddit") && ledditWhy(p, lv)) return CATS.leddit;
    if ((on("vertical") || lv >= 3) && verticalWhy(p)) return CATS.vertical;
    return "";
  }

  let idSig = "", idMap = new Map();
  function badIds(ctx, lv) {
    const posts = ctx.posts || [], last = posts.length ? posts[posts.length - 1].number : 0;
    const sig = [ctx.view, posts.length, last, settingsSig()].join("|");
    if (sig !== idSig) {
      idSig = sig; idMap = new Map();
      for (const x of posts) {
        if (!x.poster_id || !postWhy(x, lv)) continue;
        const k = threadKey(x); if (!idMap.has(k)) idMap.set(k, new Set());
        idMap.get(k).add(x.poster_id);
      }
    }
    return idMap;
  }

  function why(p, ctx) {
    const lv = level(), key = [p.site, p.board, p.number, settingsSig(), (p.replies || []).length, p.omitted || 0, ctx.view, ctx.view === "thread" ? ctx.posts.length : 0].join("|");
    let r = cache.get(key);
    if (r === undefined) {
      r = postWhy(p, lv);
      if (!r && on("lowquality") && lv >= 2 && qualityWhy(p, ctx, lv)) r = CATS.lowquality;
      if (cache.size > 20000) cache.clear();
      cache.set(key, r);
    }
    if (!r && gui.settings.idprop !== false && p.poster_id) {
      const set = badIds(ctx, lv).get(threadKey(p));
      if (set && set.has(p.poster_id)) r = PROPAGATED;
    }
    return r;
  }

  function flush() {
    timer = 0; const keys = [...pending]; pending = new Set(); keys.forEach((k) => sent.add(k));
    gui.call("add", { keys }).then((r) => { total = r.total; gui.refreshHide(); }).catch(() => {});
  }

  gui.hider((p, ctx) => { const r = why(p, ctx); return r ? { why: gui.t(r), remove: !!gui.settings.remove } : ""; });
  gui.note((info) => {
    const fresh = info.keys.filter((k) => !pending.has(k) && !sent.has(k));
    if (fresh.length) { fresh.forEach((k) => pending.add(k)); if (!timer) timer = setTimeout(flush, 600); }
    const here = gui.t(info.scope === "thread" ? "nesta thread" : "no catálogo");
    return `${info.count} ${gui.t("cânceres bloqueados")} ${here} ${gui.t("e")} ${total} ${gui.t("cânceres bloqueados")} ${gui.t("no total")}.`;
  });
  gui.onSettings(() => {
    cache.clear();
    if (gui.settings.level === "extreme" && lastLevel !== "extreme") gui.toast(gui.t("O nível exagerado pode ocultar fios normais."), true);
    lastLevel = gui.settings.level;
    gui.refreshHide();
  });
  lastLevel = gui.settings.level;
  gui.call("add", { keys: [] }).then((r) => { total = r.total; gui.refreshHide(); }).catch(() => {});
});
