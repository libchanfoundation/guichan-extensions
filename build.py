import io
import json
import sys
import tarfile
from pathlib import Path

root = Path(__file__).parent
sys.path.insert(0, str(root.parent / "guichan"))
from guichan import extsec

index = []
for d in sorted(p for p in root.iterdir() if (p / "extension.json").is_file()):
    files = {f.relative_to(d).as_posix(): f.read_bytes() for f in sorted(d.rglob("*")) if f.is_file() and f.suffix != ".guichanextension"}
    findings = [x for x in extsec.scan(files) if x["severity"] == "block"]
    if findings:
        sys.exit(f"{d.name}: {findings[0]['file']}:{findings[0]['line']} {findings[0]['text']}")
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w") as t:
        for name, raw in files.items():
            ti = tarfile.TarInfo(name)
            ti.size, ti.mtime = len(raw), 0
            t.addfile(ti, io.BytesIO(raw))
    (d / f"{d.name}.guichanextension").write_bytes(buf.getvalue())
    m = json.loads(files["extension.json"])
    index.append({k: m.get(k) for k in ("id", "name", "description", "version", "author", "repo")})
    print("ok", d.name, file=sys.stderr)
(root / "index.json").write_text(json.dumps({"extensions": index}, indent=2, ensure_ascii=False) + "\n", "utf-8")
