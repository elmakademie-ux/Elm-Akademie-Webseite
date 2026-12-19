"""60-Sekunden-Fassung: wählt 5 Szenen aus timeline.json, kürzt die Pausen vor/nach der Stimme
und schreibt public/timeline60.json (alle Zeiten szenenintern verschoben). Danach: python3 ton.py 60"""
import json, pathlib
PUB = pathlib.Path(__file__).parent / "public"
# (Szene, Pause vor der Stimme, Pause danach)
CUT = [("intro", 0.6, 0.4), ("herz", 0.5, 0.4), ("muskeln", 0.5, 0.4), ("routine", 0.4, 2.0), ("ende", 0.4, 4.8)]
tl = json.loads((PUB / "timeline.json").read_text())
seg = {s["id"]: s for s in tl["segments"]}
out, start = [], 0.0
for sid, pre, post in CUT:
    s = json.loads(json.dumps(seg[sid])); d = pre - s["voiceAt"]
    s["voiceAt"] += d; s["voiceEnd"] += d
    for l in s["lines"]:
        l["s"] += d; l["e"] += d
        for w in l["words"]: w["s"] += d; w["e"] += d
    s["cue"] = {k: v + d for k, v in s["cue"].items()}
    s["duration"] = round(s["voiceEnd"] + post, 3); s["start"] = round(start, 3)
    start += s["duration"]; out.append(s)
(PUB / "timeline60.json").write_text(json.dumps({"total": round(start, 3), "segments": out}, ensure_ascii=False, indent=1))
print("Gesamt", round(start, 2), "s")
