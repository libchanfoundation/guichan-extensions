guichan.extension(function (gui) {
  const WORDS = new Set(["oque", "mano", "manin", "maninho", "slk", "parça", "véi", "véy", "carai", "mn", "prç", "prc", "krl", "krlh", "prr", "pqp", "vtmnc", "vtnc", "vtmc", "vsfd", "sfd", "anao", "nao", "ss", "nn", "taporra", "tá", "brutal", "moggado", "mogado", "betinha"]);
  const TOKEN_RES = [/^kk$/, /k{3,}/, /(?:ha){2,}/, /(?:ks){2,}/, /(?:ka){3,}/, /^(?:ke)+$/, /^(?:hua)+$/, /^(?:shua)+$/];
  const PHRASES = [/n[ãa]o sobrou nada/];
  const DEFAULT_NAMES = new Set(["", "anônimo", "anonimo", "anônima", "anonima", "anonymous", "anão", "anao"]);
  const NAME_OK = /an[ãa]o|anon|elfo|an[ôo]nim/i;
  const HOME_ROW = new Set("asdfghjklç".split(""));
  const CATS = { lekspeak: "Lekspeak e analfabetismo", social: "Redes sociais", lowquality: "Fios de baixa qualidade" };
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
    const letters = fold(w).split("");
    if (/[^a-z]/.test(fold(w))) return false;
    if (/[^aeiou]{5,}/.test(fold(w))) return true;
    const home = letters.filter((c) => HOME_ROW.has(c) || "uiy".includes(c)).length;
    return w.length >= 7 && home / w.length >= 0.85 && /[sdfghjkl]{2}/.test(fold(w));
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
    const lines = cleanLines(text, lv >= 3);
    if (!lines.length) return false;
    if (/^\p{Ll}/u.test(lines[0].trim())) return true;
    const toks = tokens(lines);
    if (toks.some((t) => WORDS.has(t) || TOKEN_RES.some((r) => r.test(t)))) return true;
    if (PHRASES.some((r) => r.test(lines.join(" ").toLowerCase()))) return true;
    if (lv >= 2 && toks.some(randomWord)) return true;
    if (lv >= 3 && kekWhy(lines)) return true;
    return false;
  }

  function repliesOf(p, ctx) {
    if (ctx.view === "thread") return (ctx.posts || []).filter((x) => x.thread === p.thread && !x.is_op);
    return p.replies || [];
  }
  const isSage = (x) => String(x.email || "").toLowerCase() === "sage";

  function qualityWhy(p, ctx, lv) {
    if (lv >= 2 && nameWhy(p, lv)) return true;
    const text = textOf(p).trim();
    if (text) {
      if (p.is_op && lv >= 2 && !text.endsWith(".")) return true;
      if (!p.is_op && lv >= 3 && !text.endsWith(".")) return true;
    }
    if (p.is_op && lv >= 2) {
      const reps = repliesOf(p, ctx), sage = reps.filter(isSage).length, normal = reps.length - sage + (ctx.view === "thread" ? 0 : Math.max(0, p.omitted || 0));
      if (sage > normal) return true;
      if (lv >= 3) {
        if (normal === 0) return true;
        if (text && !text.includes("\n")) return true;
      }
    }
    return false;
  }

  function why(p, ctx) {
    const lv = level(), key = [p.site, p.board, p.number, lv, (gui.settings.categories || []).join(","), (p.replies || []).length, p.omitted || 0, ctx.view, ctx.view === "thread" ? ctx.posts.length : 0].join("|");
    if (cache.has(key)) return cache.get(key);
    let r = "";
    if (on("social") && (p.media || []).some((m) => fileWhy(m.name))) r = CATS.social;
    else if (on("lekspeak") && lekspeakWhy(p, lv)) r = CATS.lekspeak;
    else if (on("lowquality") && lv >= 2 && qualityWhy(p, ctx, lv)) r = CATS.lowquality;
    if (cache.size > 20000) cache.clear();
    cache.set(key, r);
    return r;
  }

  function flush() {
    timer = 0; const keys = [...pending]; pending = new Set(); keys.forEach((k) => sent.add(k));
    gui.call("add", { keys }).then((r) => { total = r.total; gui.refreshHide(); }).catch(() => {});
  }

  gui.hider((p, ctx) => { const r = why(p, ctx); return r ? gui.t(r) : ""; });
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
