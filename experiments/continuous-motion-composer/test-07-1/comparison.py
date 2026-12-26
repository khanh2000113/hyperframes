"""Make a small matched-frame comparison from the two encoded masters."""
from pathlib import Path
import hashlib
import json
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "out/test 07.1"
BEFORE = ROOT / "out/test 07/continuous_semantic_motion_test_07.mp4"
AFTER = OUT / "continuous_semantic_motion_test_07_1.mp4"
FRAMES = [12, 53, 96, 120, 186, 221, 258, 280, 324, 353]
SELECT = "+".join(f"eq(n,{frame})" for frame in FRAMES)
FONT = "../../typography-transfer-02/public/be-vietnam-pro-600.ttf"


def ff(*args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args],
                          cwd=HERE, check=True, capture_output=True).stdout


def metrics(video):
    width, height = 180, 320
    size = width * height
    gray = ff("-i", str(video), "-vf", f"select='{SELECT}',scale={width}:{height},format=gray",
              "-fps_mode", "vfr", "-f", "rawvideo", "-threads", "1", "-")
    assert len(gray) == size * len(FRAMES)
    measures = []
    for i, frame in enumerate(FRAMES):
        pixels = gray[i * size:(i + 1) * size]
        foreground = [index // width for index, value in enumerate(pixels) if value < 150]
        count = len(foreground)
        span = foreground[int(count * .95)] - foreground[int(count * .05)]
        measures.append({"frame": frame, "foregroundAreaPercent": count / size * 100,
                         "foregroundVerticalSpanPercent": span / height * 100})
    return measures


def sheet(work):
    for key, video in (("07", BEFORE), ("07.1", AFTER)):
        ff("-i", str(video), "-vf", f"select='{SELECT}',scale=156:278", "-fps_mode", "vfr",
           "-start_number", "0", str(work / f"{key}-%02d.png"))
    inputs, tiles, slots = [], [], []
    for i, frame in enumerate(FRAMES):
        for offset, key in enumerate(("07", "07.1")):
            n = i * 2 + offset
            inputs += ["-i", str(work / f"{key}-{i:02d}.png")]
            label = f"TEST {key}   F{frame:03d}"
            tiles.append(f"[{n}:v]pad=160:306:2:25:color=0x242329,"
                         f"drawtext=fontfile={FONT}:text='{label}':x=8:y=5:fontsize=14:fontcolor=white[t{n}]")
            slots.append(f"{n%4*160}_{n//4*306}")
    stack = "".join(f"[t{i}]" for i in range(len(tiles))) + (
        f"xstack=inputs={len(tiles)}:layout=" + "|".join(slots) + ":fill=0x242329[out]")
    ff(*inputs, "-filter_complex_threads", "2", "-filter_complex", ";".join([*tiles, stack]),
       "-map", "[out]", "-frames:v", "1", "-q:v", "2", str(OUT / "before_after_contact_sheet.jpg"))


def main():
    assert hashlib.sha256(BEFORE.read_bytes()).hexdigest() == "2b0f120f98ac76caf147e373a3bf6e87c8d01d96861fce414b173f4f95092667"
    with tempfile.TemporaryDirectory(dir=HERE / "work") as temp:
        sheet(Path(temp))
    before, after = metrics(BEFORE), metrics(AFTER)
    evidence = {"protocol": "Matched decoded frames at 180 × 320. Foreground luma <150. Vertical span is the 5th-to-95th percentile of foreground pixel rows.",
                "before": before, "after": after}
    for key in ["foregroundAreaPercent", "foregroundVerticalSpanPercent"]:
        evidence["mean" + key[0].upper() + key[1:]] = {
            "baseline": sum(m[key] for m in before)/len(before),
            "revision": sum(m[key] for m in after)/len(after)}
    (OUT / "spatial_comparison.json").write_text(json.dumps(evidence, indent=2)+"\n",encoding="utf-8")
    print(json.dumps({k:v for k,v in evidence.items() if k.startswith("mean")}, indent=2))


if __name__ == "__main__":
    main()

