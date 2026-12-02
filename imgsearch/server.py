import base64
import json
import re

DDG = "https://duckduckgo.com/"
PROXY = "https://external-content.duckduckgo.com/iu/"
PEPES = "https://onlypepes.com/api/pepe"
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0", "Accept-Language": "en-US,en;q=0.8"}


def thumb(api, url):
    try:
        raw = api.http_get(url, as_bytes=True)
    except Exception:
        return ""
    if len(raw) > 400000:
        return ""
    kind = "image/png" if raw[:4] == b"\x89PNG" else "image/gif" if raw[:3] == b"GIF" else "image/webp" if raw[8:12] == b"WEBP" else "image/jpeg"
    return "data:" + kind + ";base64," + base64.b64encode(raw).decode()


def unesc(t):
    return t.replace("&quot;", '"').replace("&#39;", "'").replace("&lt;", "<").replace("&gt;", ">").replace("&amp;", "&")


def proxied(u):
    return PROXY + "?f=1&u=" + str(u).replace("%", "%25").replace("&", "%26").replace("?", "%3F").replace("#", "%23")


def search_ddg(api, q, limit):
    page = api.http_get(DDG, params={"q": q, "iax": "images", "ia": "images"}, headers=UA)
    m = re.search(r"vqd=[\"'=]?([\d-]+)", page)
    if not m:
        raise ValueError("sem token")
    raw = api.http_get(DDG + "i.js", params={"l": "us-en", "o": "json", "q": q, "vqd": m.group(1), "f": ",,,,,", "p": "1"}, headers={**UA, "Referer": DDG})
    out = []
    for r in (json.loads(raw).get("results") or [])[:limit]:
        src = proxied(r.get("image", ""))
        t = thumb(api, r.get("thumbnail") or "")
        if t:
            out.append({"title": r.get("title", ""), "thumb": t, "ref": {"p": "ddg", "u": src}})
    return out


def search_bing(api, q, limit):
    page = unesc(api.http_get("https://www.bing.com/images/async", params={"q": q, "first": "0", "count": "35", "adlt": "off", "qft": ""}, headers=UA))
    out = []
    for m in re.finditer(r'"murl":"(https?://[^"]+)".*?"turl":"(https?://[^"]+)"', page):
        t = thumb(api, m.group(2))
        if t:
            out.append({"title": "", "thumb": t, "ref": {"p": "bing", "u": proxied(m.group(1))}})
        if len(out) >= limit:
            break
    return out


def search_yandex(api, q, limit):
    page = unesc(api.http_get("https://yandex.com/images/search", params={"text": q, "isize": "any"}, headers=UA))
    if "captcha" in page.lower() and "img_href" not in page:
        raise ValueError("bloqueado (captcha)")
    out = []
    for m in re.finditer(r'"img_href":"(https?:[^"]+)".*?"thumb":\{"url":"((?:https?:)?//[^"]+)"', page):
        t = thumb(api, "https:" + m.group(2) if m.group(2).startswith("//") else m.group(2))
        if t:
            out.append({"title": "", "thumb": t, "ref": {"p": "yandex", "u": proxied(m.group(1).replace("\\/", "/"))}})
        if len(out) >= limit:
            break
    return out


def search_pepes(api, q, limit):
    raw = api.http_get(PEPES, params={"limit": limit, "search": q, "random": "true"})
    out = []
    for r in (json.loads(raw).get("data") or [])[:limit]:
        u = str(r.get("url", ""))
        t = thumb(api, u) if u.startswith("https://onlypepes.com/") else ""
        if t:
            out.append({"title": r.get("name", "") or "pepe", "thumb": t, "ref": {"p": "pepes", "u": u}})
    return out


def handle(api, name, params):
    if name == "search":
        q = str(params.get("q", ""))[:120].strip()
        if not q:
            return {"results": []}
        providers = api.settings.get("providers") or ["duckduckgo"]
        out, errors = [], []
        for p, fn in (("duckduckgo", search_ddg), ("bing", search_bing), ("yandex", search_yandex), ("onlypepes", search_pepes)):
            if p in providers:
                try:
                    got = fn(api, q, 16)
                    if not got:
                        errors.append(p + ": vazio")
                    out += got
                except Exception as e:
                    errors.append(p + ": " + str(e)[:80])
                    api.log(p + ": " + str(e))
        return {"results": out, "errors": errors}
    if name == "fetch":
        u = str((params.get("ref") or {}).get("u", ""))
        raw = api.http_get(u, as_bytes=True)
        kind = "image/png" if raw[:4] == b"\x89PNG" else "image/gif" if raw[:3] == b"GIF" else "image/webp" if raw[8:12] == b"WEBP" else "image/jpeg" if raw[:2] == b"\xff\xd8" else ""
        if not kind:
            raise ValueError("not an image")
        return {"mime": kind, "data": base64.b64encode(raw).decode()}
    raise ValueError("unknown call")
