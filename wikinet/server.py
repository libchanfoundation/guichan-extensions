import json

def handle(api, name, params):
    if name != "summary":
        raise ValueError("unknown call")
    q = str(params.get("q", ""))[:80]
    base = str(api.settings.get("base_url") or "https://wikinet.pro").rstrip("/")
    n = max(1, min(5, int(api.settings.get("results") or 2)))
    raw = api.http_get(base + "/api.php", params={
        "action": "query", "format": "json", "generator": "search", "gsrsearch": q, "gsrlimit": n,
        "prop": "extracts|info", "exintro": 1, "explaintext": 1, "exsentences": 3, "exlimit": "max", "inprop": "url",
    })
    pages = (json.loads(raw).get("query") or {}).get("pages") or {}
    rows = sorted(pages.values(), key=lambda p: p.get("index", 0))
    return {"results": [{"title": p.get("title", ""), "extract": p.get("extract", ""), "url": p.get("fullurl", "")} for p in rows]}
