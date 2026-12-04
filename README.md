# guichan-extensions

Official extensions for [guichan](https://github.com/libchanfoundation/guichan). guichan reads `index.json` from this repository (Options › Extensions › Browse) and installs the chosen package.

An extension is a plain tar named `<id>.guichanextension` with:

| File | Purpose |
|---|---|
| `extension.json` | id, name, description, version, author, repo, permissions, settings, i18n |
| `main.js` | optional frontend code, runs in the page through `guichan.extension(gui => …)` |
| `server.py` | optional backend code, runs in a restricted interpreter (`handle(api, name, params)`) |
| `icon.png` | optional icon |
| `assets/*` | optional png, jpg, webp, gif, mp3, ogg, wav, mp4, webm, json, txt |

guichan ships no feature code of its own: NSFW filter, Quimioterapia (auto-hide), MLG, coincidence detector, zoomer mode, Wikinet and image search all live here. Options are declared in `extension.json` (`settings`) and rendered by guichan in the extension's own options screen.

## Security model

- Static scan on every import: `eval`, `new Function`, string timers, dynamic `import()`, `XMLHttpRequest`, `WebSocket`, script injection, dunder access and forbidden Python builtins/imports are refused. Network, storage, HTML injection and declared hosts/pip packages require an explicit confirmation listing every finding.
- CSP without `unsafe-eval`, `connect-src 'self'`; extensions reach the network only through `server.py` and `api.http_get`, limited to `permissions.net` hosts (https, public addresses only).
- `server.py` runs with restricted builtins, an import allow-list and a pip allow-list (`nudenet`, `pillow`, `numpy`).
- Store extensions are updated automatically; imported ones only notify, and update from the `repo` declared in their manifest after confirmation.

## Quimioterapia

Levels: normal, serious business, autistically exaggerated. Categories: leetspeak and illiteracy, social networks, low quality threads (OPs only), Leddit spacing, vertical videos (always on at the exaggerated level). Options: hide every post from an ID that already has a cancerous post in the same thread (on by default) and remove auto-hidden posts completely instead of collapsing them (off by default).

## Development

`python build.py` scans every folder (blocking findings abort), writes `<id>/<id>.guichanextension` and regenerates `index.json`. Full API: see `SPEC.md`. Tests: `node tests/chemo.test.js`.
