import hashlib

LABELS = ["FEMALE_GENITALIA_EXPOSED", "MALE_GENITALIA_EXPOSED", "ANUS_EXPOSED", "FEMALE_BREAST_EXPOSED", "BUTTOCKS_EXPOSED"]
THRESHOLD = 0.45
STATE = {"detector": None}
CACHE = {}


def classify(data):
    key = hashlib.sha1(data).hexdigest()
    if key in CACHE:
        return CACHE[key]
    if STATE["detector"] is None:
        from nudenet import NudeDetector
        STATE["detector"] = NudeDetector()
    found = STATE["detector"].detect(data)
    best = None
    for item in found:
        if item.get("class") in LABELS and item.get("score", 0) >= THRESHOLD:
            if best is None or item["score"] > best["score"]:
                best = item
    result = {"nsfw": best is not None, "score": round(best["score"], 2) if best else 0.0}
    if len(CACHE) > 2000:
        CACHE.clear()
    CACHE[key] = result
    return result


def handle(api, name, params):
    if name == "status":
        return {"ready": api.pip_ready("nudenet")}
    if name != "check":
        return {"nsfw": False}
    if not api.pip_ready("nudenet"):
        return {"nsfw": False, "missing": True}
    try:
        data = api.media(params["u"])
        return classify(data)
    except Exception as error:
        api.log("nsfw: " + repr(error))
        return {"nsfw": False}
