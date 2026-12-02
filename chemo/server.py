def handle(api, name, params):
    seen = set(api.store.get("seen", []))
    if name == "add":
        for key in params.get("keys", [])[:500]:
            seen.add(str(key)[:200])
        if len(seen) > 50000:
            seen = set(list(seen)[-50000:])
        api.store.set("seen", sorted(seen))
    return {"total": len(seen)}
