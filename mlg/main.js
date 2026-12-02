guichan.extension(function (gui) {
  const WEED = /\b(baseado|weed|maconha|erva|420|snoop|fumar|dichavar|beck|haxixe|cannabis)\b/i;
  const FALLBACK = { "sniper.mp3": "hitMarker.mp3", "triple.mp3": "airhorn.mp3", "camera.mp3": "airhorn.mp3", "smokeweed.mp3": "tdfwMusic.mp3" };
  const seen = new WeakSet();
  let current = null;

  gui.css(".mlg-zoom{display:inline-block;animation:mlgzoom 2.4s ease-in-out;color:var(--accent);font-weight:900}@keyframes mlgzoom{0%,100%{transform:scale(1)}20%,70%{transform:scale(2.6)}}\n.mlg-psy{position:fixed;top:0;right:0;bottom:0;left:0;z-index:92;pointer-events:none;mix-blend-mode:screen;background:conic-gradient(from 0deg,#f0f,#0ff,#ff0,#f0f);opacity:.28;animation:mlgpsy 2.5s linear forwards}@keyframes mlgpsy{0%{filter:hue-rotate(0)}90%{opacity:.28}100%{filter:hue-rotate(720deg);opacity:0}}\n.mlg-text.weed{color:#7CFC00}.mlg-scope{position:fixed;z-index:97;width:120px;height:120px;transform:translate(-50%,-50%);pointer-events:none;transition:left .6s cubic-bezier(.3,.7,.2,1),top .6s cubic-bezier(.3,.7,.2,1);filter:drop-shadow(0 0 4px #000)}.mlg-shot{animation:mlgshake .25s 2}@keyframes mlgshake{25%{transform:translate(-4px,2px) rotate(-3deg)}75%{transform:translate(4px,-2px) rotate(3deg)}}\n.mlg-fly{position:fixed;z-index:90;pointer-events:none;width:70px;animation:mlgfly linear forwards}\n@keyframes mlgfly{from{transform:translate(0,0) rotate(0)}to{transform:translate(var(--dx),var(--dy)) rotate(var(--rot))}}\nbody.mlg-aim,body.mlg-aim *{cursor:crosshair!important}\n.mlg-hit{position:fixed;z-index:95;pointer-events:none;width:80px;transform:translate(-50%,-50%);animation:mlghit .35s ease-out forwards}\n@keyframes mlghit{to{opacity:0;transform:translate(-50%,-50%) scale(1.5)}}\n.mlg-text{position:fixed;z-index:96;pointer-events:none;font:900 clamp(22px,5vw,46px)/1 Impact,'Arial Black',sans-serif;color:#fff;text-shadow:3px 3px 0 #000,-2px -2px 0 #000;transform:rotate(var(--r));animation:mlgtext 1.6s ease-out forwards}@keyframes mlgtext{0%{transform:scale(.3) rotate(var(--r));opacity:0}15%{transform:scale(1.15) rotate(var(--r));opacity:1}100%{transform:scale(1) rotate(var(--r)) translateY(-30px);opacity:0}}\n.mlg-glasses{position:absolute;width:64px;z-index:5;pointer-events:none;animation:mlgdrop .6s cubic-bezier(.2,1.4,.4,1)}\n@keyframes mlgdrop{from{transform:translateY(-60px);opacity:0}to{transform:none;opacity:1}}");

  const active = () => !gui.state.battery;
  const plain = (spans) => spans.filter((s) => !s.r).map((s) => s.t).join("").replace(/\s+/g, " ").trim();

  function sync() {
    document.body.classList.toggle("mlg-aim", active());
  }

  function play(name, volume) {
    if (!active() || gui.settings.sound === false) return;
    if (current) current.pause();
    const audio = new Audio(gui.asset(name));
    audio.volume = volume || 0.7;
    const fallback = FALLBACK[name];
    audio.onerror = () => {
      if (!fallback) return;
      const alt = new Audio(gui.asset(fallback));
      alt.volume = audio.volume;
      current = alt;
      alt.play().catch(() => {});
    };
    current = audio;
    audio.play().catch(() => {});
  }

  function pop(text, cls) {
    const node = gui.el("div", "mlg-text" + (cls ? " " + cls : ""), text);
    node.style.left = 10 + Math.random() * 50 + "%";
    node.style.top = 15 + Math.random() * 55 + "%";
    node.style.setProperty("--r", (Math.random() * 16 - 8) + "deg");
    document.body.append(node);
    setTimeout(() => node.remove(), 2200);
  }

  function psychedelic(ms) {
    const layer = gui.el("div", "mlg-psy");
    document.body.append(layer);
    setTimeout(() => layer.remove(), ms || 2500);
  }

  function sniper(button) {
    if (!active() || !button || gui.settings.sniper === false) return;
    const rect = button.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const scope = gui.el("div", "mlg-scope");
    scope.innerHTML = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#fff" stroke-width="2"/><path d="M50 0v100M0 50h100" stroke="#fff" stroke-width="1.5"/><circle cx="50" cy="50" r="3" fill="#f33"/></svg>';
    scope.style.left = innerWidth / 2 + "px";
    scope.style.top = innerHeight / 2 + "px";
    document.body.append(scope);
    requestAnimationFrame(() => {
      scope.style.left = cx + "px";
      scope.style.top = cy + "px";
    });
    setTimeout(() => {
      play("sniper.mp3", 0.8);
      button.classList.add("mlg-shot");
      const hit = gui.el("img", "mlg-hit");
      hit.src = gui.asset("hitMarker.png");
      hit.alt = "";
      hit.style.left = cx + "px";
      hit.style.top = cy + "px";
      document.body.append(hit);
      setTimeout(() => {
        hit.remove();
        scope.remove();
        button.classList.remove("mlg-shot");
      }, 700);
    }, 650);
  }

  function kindOf(post) {
    const n = String(post.number);
    if (/(\d)\1\1\1$/.test(n)) return "quad";
    if (/(\d)\1\1$/.test(n)) return "triple";
    if (WEED.test(plain(post.body))) return "weed";
    return null;
  }

  function effect(art) {
    const kind = art._mlgKind;
    const num = art.querySelector(".ph-row .no, .no");
    if (kind === "triple" || kind === "quad") {
      if (num) {
        num.classList.add("mlg-zoom");
        setTimeout(() => num.classList.remove("mlg-zoom"), 2500);
      }
      pop(kind === "quad" ? "MOM GET THE CAMERA" : "OH BABY A TRIPLE");
      play(kind === "quad" ? "camera.mp3" : "triple.mp3");
      psychedelic(kind === "quad" ? 4000 : 2500);
    } else if (kind === "weed") {
      const joint = gui.el("img", "mlg-glasses");
      joint.src = gui.asset("joint.png");
      joint.alt = "";
      joint.style.width = "46px";
      joint.style.right = "14px";
      joint.style.top = "-18px";
      art.style.position = "relative";
      art.append(joint);
      setTimeout(() => joint.remove(), 6000);
      pop("SMOKE WEED EVERYDAY", "weed");
      play("smokeweed.mp3");
      psychedelic(3500);
    }
  }

  const observer = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || seen.has(entry.target)) return;
      seen.add(entry.target);
      observer.unobserve(entry.target);
      if (active()) effect(entry.target);
    });
  }, { threshold: 0.6 }) : null;

  gui.on("post", (art, post, opts) => {
    if (!observer || !active() || (opts && (opts.catalog || opts.remote))) return;
    const kind = kindOf(post);
    if (kind) {
      art._mlgKind = kind;
      observer.observe(art);
    }
  });

  gui.on("send:before", (ctx) => sniper(ctx.sendButton));
  gui.on("send:after", () => play("airhorn.mp3", 0.5));
  gui.on("route", sync);
  gui.onSettings(sync);
  sync();
});
