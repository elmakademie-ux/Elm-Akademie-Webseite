"""
Baut den 9:16-Short aus den Google-Flow-Clips (Bilder unverändert, nur Schnitt, Zeitlupe, Standbild-Zoom).
Aufruf: python3 schnitt.py <ordner_mit_clips>   → out/video.mp4 (ohne Ton) und out/schnitt.json (Szenenstarts)
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"; OUT.mkdir(exist_ok=True)
U = Path(sys.argv[1])
A = U / "ab6d7425-Frog_sits_in_moss_nest_00e99beb.mp4"
B = U / "6db9a219-Snake_approaches_frog_nest_ce5c1a62.mp4"
C = U / "52d40d29-Crab_and_frog_laying_trail_089c5c86.mp4"
D = U / "07dcbc78-Fable_of_animals_animation_video_d5706980.mp4"
FIN = "scale=1080:1920:flags=lanczos,unsharp=5:5:0.5,fps=30,setsar=1,format=yuv420p"
SLOW = "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1"


def run(args):
    subprocess.run(["ffmpeg", "-y", "-v", "error", *args], check=True)


def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True).stdout)


def seg(name, inputs, fc):
    p = OUT / f"{name}.mp4"
    run([*inputs, "-filter_complex", fc, "-map", "[v]", "-an", "-c:v", "libx264", "-crf", "16", "-preset", "medium", str(p)])
    return p


def zoom(z0, z1, n0, n):
    # sanfter Zoom ab Bild n0 über n Bilder (auf 2x hochskaliert gegen Ruckeln)
    z = f"if(lt(on,{n0}),{z0},{z0}+({z1}-{z0})*min(1,(on-{n0})/{n}))"
    return f"scale=2160:3840:flags=lanczos,zoompan=z='{z}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30"


segs = []
segs.append(seg("s1", ["-i", str(A)], f"[0:v]trim=0:8.0,setpts=PTS-STARTPTS,{FIN}[v]"))
segs.append(seg("s2", ["-i", str(B)], f"[0:v]trim=0:8.0,setpts=PTS-STARTPTS,{FIN}[v]"))
segs.append(seg("s3", ["-i", str(C)], f"[0:v]trim=0:8.0,setpts=PTS-STARTPTS,{FIN}[v]"))
# 4: Mungo folgt der Spur, Kampf in Blätterwirbel, Erleichterung (etwas verlangsamt)
segs.append(seg("s4", ["-i", str(D)],
    f"[0:v]split[a][b];[a]trim=6.0:9.6,setpts=PTS-STARTPTS,{FIN}[x];"
    f"[b]trim=9.6:11.9,setpts=(PTS-STARTPTS)/0.5,{SLOW},{FIN}[y];[x][y]concat=n=2:v=1[v]"))
# 5: Mungo kehrt zurück (Zeitlupe), Standbild des erschrockenen Frosches mit langsamer Fahrt
segs.append(seg("s5", ["-i", str(D)],
    f"[0:v]trim=12.3:12.98,setpts=(PTS-STARTPTS)/0.25,{SLOW},{FIN},tpad=stop_mode=clone:stop_duration=5.9,{zoom(1.0, 1.22, 80, 200)}[v]"))
# 6: stiller Teich in der Dämmerung, Krebs – verlangsamt hin und zurück, langsames Herausfahren
segs.append(seg("s6", ["-i", str(D)],
    f"[0:v]trim=14.0:15.0,setpts=(PTS-STARTPTS)/0.4,{SLOW},{FIN},split[f][r0];[r0]reverse,split[r1][r2];[f]split[f1][f2];"
    f"[f1][r1][f2][r2]concat=n=4:v=1,{zoom(1.15, 1.0, 0, 300)}[v]"))

# Übergänge: Überblendung, vor „Tage später“ und vor dem Schlussbild über Schwarz
XF = [("fade", 0.6), ("fade", 0.6), ("fade", 0.6), ("fadeblack", 0.9), ("fadeblack", 1.0)]
d = [dur(p) for p in segs]
starts, t = [0.0], d[0]
inputs, fc, last = [], "", "[0:v]"
for p in segs:
    inputs += ["-i", str(p)]
for k, (kind, x) in enumerate(XF):
    off = t - x
    starts.append(round(off, 3))
    nxt = f"[{k + 1}:v]"; lab = f"[x{k}]"
    fc += f"{last}{nxt}xfade=transition={kind}:duration={x}:offset={off:.3f}{lab};"
    last = lab; t = off + d[k + 1]
fc += f"{last}fade=t=out:st={t - 1.2:.3f}:d=1.2[v]"
run([*inputs, "-filter_complex", fc, "-map", "[v]", "-c:v", "libx264", "-crf", "17", "-preset", "slow", "-pix_fmt", "yuv420p", str(OUT / "video.mp4")])
(OUT / "schnitt.json").write_text(json.dumps(dict(durations=d, starts=starts, total=round(t, 3)), indent=1))
print("Szenen:", [round(x, 2) for x in d], "Starts:", starts, "Gesamt:", round(t, 2))
