import json
import re

PATHS = ("/api.php", "/w/api.php", "/mediawiki/api.php", "/wiki/api.php")


def find_api(api, base):
    cached = api.settings.get("_api")
    if cached:
        return cached
    try:
        home = api.http_get(base + "/")
        m = re.search(r'href="([^"]*api\.php)[^"]*action=rsd', home)
        if m:
            url = m.group(1)
            if url.startswith("//"):
                url = "https:" + url
            elif url.startswith("/"):
                url = base + url
            return url
    except Exception:
        pass
    for path in PATHS:
        try:
            data = json.loads(api.http_get(base + path, params={"action": "query", "meta": "siteinfo", "format": "json"}))
            if isinstance(data, dict) and "query" in data:
                return base + path
        except Exception:
            continue
    raise ValueError("API da wiki não encontrada em " + base)


def handle(api, name, params):
    if name != "summary":
        raise ValueError("unknown call")
    q = str(params.get("q", ""))[:80]
    base = str(api.settings.get("base_url") or "https://wikinet.pro").rstrip("/")
    n = max(1, min(5, int(api.settings.get("results") or 2)))
    url = find_api(api, base)
    raw = api.http_get(url, params={
        "action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrlimit": n,
        "prop": "extracts|info", "exintro": 1, "explaintext": 1, "exsentences": 3, "exlimit": "max", "inprop": "url",
    })
    pages = (json.loads(raw).get("query") or {}).get("pages") or {}
    rows = sorted(pages.values(), key=lambda p: p.get("index", 0))
    return {"results": [{"title": p.get("title", ""), "extract": p.get("extract", ""), "url": p.get("fullurl", "")} for p in rows]}
