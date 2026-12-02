guichan.extension(function (gui) {
  let pattern = null;
  let warned = false;

  gui.css(".coin{background:#1626b8;color:#fff;padding:0 3px;border-radius:3px}");

  const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const israelText = () => gui.settings.israel_text || "Our Greatest Ally";

  function build(names) {
    const words = names.slice().sort((a, b) => b.length - a.length).map(escape);
    if (gui.settings.israel !== false) words.push("Israel");
    if (!words.length) return null;
    return new RegExp("(^|[^\\p{L}\\p{N}])(" + words.join("|") + ")(?![\\p{L}\\p{N}])", "giu");
  }

  function apply(root) {
    if (!pattern) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (node.parentNode.closest("a, .coin")) return;
      const text = node.nodeValue;
      pattern.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0;
      let hit = false;
      let m;
      while ((m = pattern.exec(text))) {
        const start = m.index + m[1].length;
        const word = m[2];
        const end = start + word.length;
        if (text.slice(start - 3, start) === "(((" && text.slice(end, end + 3) === ")))") continue;
        hit = true;
        frag.append(text.slice(last, start));
        const israel = /^israel$/i.test(word);
        frag.append(gui.el("span", "coin", "(((" + (israel ? israelText() : word) + ")))"));
        last = end;
        pattern.lastIndex = end;
      }
      if (hit) {
        frag.append(text.slice(last));
        node.replaceWith(frag);
      }
    });
  }

  let cached = [];

  function refresh() {
    pattern = build(cached);
    document.querySelectorAll(".post .body").forEach(apply);
  }

  async function load() {
    try {
      cached = (await gui.call("names", {})).names || [];
    } catch (e) {
      cached = [];
    }
    if (!cached.length && !warned) {
      warned = true;
      gui.toast(gui.t("Não foi possível baixar a lista do Coincidence Detector; só \"Israel\" será marcado."), true);
    }
    refresh();
  }

  pattern = build([]);
  gui.on("post", (el) => {
    const body = el.querySelector(".body");
    if (body) apply(body);
  });
  gui.onSettings(refresh);
  load();
});
