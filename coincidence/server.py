import json

SOURCES = ["https://coincidencedetector.com/theList.json", "https://www.coincidencedetector.com/theList.json"]


def collect(data, out):
    if isinstance(data, str):
        if data.strip():
            out.append(data.strip())
    elif isinstance(data, dict):
        for key in ("name", "Name", "names", "list", "List"):
            if key in data:
                collect(data[key], out)
                return
        for value in data.values():
            collect(value, out)
    elif isinstance(data, (list, tuple)):
        for value in data:
            collect(value, out)


def text_of(body):
    if isinstance(body, bytes):
        return body.decode("utf-8-sig")
    return body


def download(api):
    names = []
    for url in SOURCES:
        try:
            collect(json.loads(text_of(api.http_get(url))), names)
        except Exception as error:
            api.log("coincidence: " + repr(error))
            continue
        if names:
            break
    return sorted({n for n in names if 2 < len(n) < 60})


def handle(api, name, params):
    if name != "names":
        return {}
    cached = api.store.get("names")
    if cached and not params.get("fresh"):
        return {"names": cached}
    names = download(api)
    if names:
        api.store.set("names", names)
    return {"names": names}
