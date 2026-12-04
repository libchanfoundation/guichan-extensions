# Guichan extension format (v2)

An extension (`.guichanextension`) is a plain tar of DATA FILES that contain real code. guichan itself contains NO code for
nsfw / mlg / coincidence / zoomer / wikinet / image search; those live entirely inside extensions.

## Files in the tar (flat names, no `..`, no absolute paths, regular files only)
- `extension.json` (required)
- `main.js` (optional) — frontend code, runs in the page.
- `server.py` (optional) — backend code, runs inside a restricted interpreter in the guichan server.
- `icon.png` (optional)
- `assets/<name>` (optional) — png, jpg, jpeg, webp, gif, mp3, ogg, wav, mp4, webm, json, txt. NEVER svg/html/js/css (use main.js + gui.css).

## extension.json
```json
{
  "id": "nsfw",                       // [a-z0-9-]{2,32}
  "name": {"en": "NSFW filter", "pt": "Filtro de NSFW"},   // string or {en,pt}
  "description": {"en": "...", "pt": "..."},
  "version": "1.0.0",
  "author": "libchanfoundation",
  "repo": "https://github.com/libchanfoundation/guichan-extensions",   // update source (version read from <id>/extension.json on main; package from <id>/<id>.guichanextension)
  "permissions": {
    "net": ["onlypepes.com", "duckduckgo.com"],   // hosts server.py may fetch through api.http_get (https only)
    "pip": ["nudenet"]                            // pip packages allowed to be installed/imported by server.py (guichan allow-list only)
  },
  "settings": [                                    // rendered by guichan in the extension's own options screen
    {"key": "mode", "type": "select", "label": {"en": "When detected", "pt": "Ao detectar"},
     "default": "blur", "options": [{"value": "blur", "label": {"en": "Blur and warn", "pt": "Desfocar e avisar"}}, {"value": "hide", "label": {"en": "Hide", "pt": "Ocultar"}}]},
    {"key": "enabled_sound", "type": "bool", "label": "...", "default": true},
    {"key": "providers", "type": "multi", "label": "...", "default": ["ddg"], "options": [...]},
    {"key": "x", "type": "text"|"number", "label": "...", "default": ""}
  ],
  "i18n": {"en": {"Texto em português": "Text in English"}}   // used by gui.t()
}
```

## Frontend API (`main.js`)
`main.js` is served from `/ext/<id>/main.js` as a classic script. It must call the host-provided global exactly once:
```js
guichan.extension(function (gui) { ... });
```
`gui`:
- `gui.id`, `gui.settings` (live object of this extension's setting values), `gui.onSettings(fn)`, `gui.lang` ("en"|"pt"), `gui.t(ptText)`.
- `gui.el(tag, cls, text)`, `gui.icon(name)` (host SVG icon markup; names: x, left, play, vol, mute, gear, flag, search, img, clip, link, ...), `gui.toast(msg, isError)`, `gui.confirm(title, text, {ok}) -> Promise<bool>`, `gui.css(cssText)` (injects a <style>), `gui.asset(name) -> url`.
- `gui.call(name, params) -> Promise<json>`: calls `handle(api, name, params)` of this extension's `server.py`.
- `gui.mine(board, thread, number)` marks a post as yours; `gui.clearCache()` drops cached thread data.
- `gui.state` (getter): `{site, board, thread, view: "board"|"thread"|..., battery, nameEnabled, posts}` where `posts` = post objects of the current thread view (or catalog threads' posts in catalog view). Post object fields: `site, board, thread, number, is_op, name, trip, subject, poster_id, id_bg, id_fg, ts, body:[{t,s,h,r}], media:[{kind,name,url,src,thumb,...}]`.
- `gui.api(path, opts)`: restricted pass-through to the guichan API; allow-list only: `/api/thread`, `/api/vscan`, `/api/reply`, `/api/report`. Returns parsed JSON; errors throw `Error` (with `.captcha` true for captcha errors).
- `gui.withCaptcha(kind, fn)` -> `{value}|{cancel:true}` (kind: thread|reply|delete|report).
- Hooks: `gui.on(event, fn)`:
  - `"post"`: `fn(postEl, post)` after a post (or catalog card) element is rendered. `postEl.querySelector(".body")` is the text container; `.thumb` elements are media thumbs.
  - `"send:before"`: `fn(ctx)` before posting; `ctx = {body, isThread, sendButton}`; may mutate `ctx.body`.
  - `"send:after"`: `fn(ctx, result)`.
  - `"route"`: `fn(view)` after navigation.
- UI slots: `gui.button(slot, {icon, title, onClick})` where slot is `"thread-bar"` | `"catalog-bar"`; returns the element (host re-adds it each render).
- `gui.attachSource({id, label, icon, render(container, ctx)})`: adds a tab in the attach popover; `ctx.attach(fileOrBlob)` adds a file to the composer and closes the popover.
- `gui.hider(fn)`: `fn(post, ctx)` with `ctx = {view, posts}`; return a reason string to collapse the post, `{why, remove: true}` to remove it from the page, or a falsy value to keep it. `gui.note(fn)` adds a status line (`fn({scope, count, keys})`). `gui.refreshHide()` re-evaluates every post. Media items carry `dw`/`dh` (thumbnail size, 0 when the board does not report it).
- `gui.selection(fn)`: `fn(text, rect)` called (debounced) when the user selects text inside a post body.
- No eval, `new Function`, string timers, dynamic `import()`, `document.write`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, external URLs, `<script>` creation: the host CSP (`script-src 'self'` without unsafe-eval; `connect-src 'self'`) and the static scanner reject them.

## Backend API (`server.py`)
Executed with `exec` in a namespace with restricted builtins; the AST is validated first. Must define:
```python
def handle(api, name, params):   # returns JSON-able data
    ...
```
`api`: `api.settings` (dict), `api.http_get(url, params=None, headers=None, as_bytes=False)` (https only; host must be in `permissions.net`; no private/loopback IPs; 8 MB cap; 15 s timeout), `api.media(url)` -> bytes of an already-proxied guichan media URL path (the same media fetch the GUI does), `api.store` with `get(key, default=None)` / `set(key, value)` persisted JSON per extension, `api.log(msg)`, `api.pip_ready(name) -> bool`.
Allowed imports: json, re, math, base64, hashlib, io, time, datetime, collections, itertools, functools, random, string, urllib.parse, typing, dataclasses, plus any pip package declared in `permissions.pip` that is also in the guichan allow-list (`nudenet`, `pillow`->`PIL`, `numpy`).
Forbidden: names `eval exec compile open __import__ globals locals vars getattr setattr delattr input breakpoint exit quit memoryview`, any attribute starting with `__`, `import os/sys/subprocess/socket/ctypes/...`, `global`/`nonlocal` allowed.

## Security scanner (`extsec.scan(files: dict[str, bytes]) -> list[Finding]`)
`Finding = {"severity": "block"|"warn", "file": str, "line": int, "rule": str, "text": str}`
- BLOCK (import refused): JS `eval(`, `new Function`, `Function(`, `setTimeout/setInterval` with string first arg, `import(`, `document.write`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `importScripts`, `new Worker`, `.constructor(` calls on functions, `createElement('script')`, `javascript:` URLs, `<script` in strings, `atob(...)` piped to eval-ish constructs; Python forbidden names/imports/dunder as above; string-obfuscation patterns (`String.fromCharCode` chains >8, long `\x` escape runs, base64 blobs >200 chars decoded then executed); files with disallowed extensions; oversized files.
- WARN (user must confirm): any `fetch(`, `localStorage/sessionStorage/indexedDB/document.cookie`, `navigator.clipboard`, `window.open`, `location.assign/href=`, `innerHTML/outerHTML/insertAdjacentHTML` assignments, `permissions.net` hosts, `permissions.pip` packages, `<iframe`, `postMessage`, `Notification`, `navigator.geolocation/mediaDevices`, Python network via `api.http_get`.
