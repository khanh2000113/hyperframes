"""Generate before/after and expression sheets from the two encoded masters."""
from pathlib import Path
import json
import subprocess
import tempfile

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "out/test 05.1"
BASE = ROOT / "out/test 05/reanimate_typography_object_morphing_test_05.mp4"
REV = OUT / "reanimate_typography_object_morphing_test_05_1.mp4"
FONT = "../typography-transfer-02/public/be-vietnam-pro-600.ttf"
COMPARISON = [10,18,84,112,150,185,276,282]


def run(*args):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y",*args],cwd=HERE,check=True)


def montage(files, labels, width, height, columns, out):
    inputs = [arg for file in files for arg in ("-i", str(file))]
    cell_w, cell_h = width+4, height+29
    slots = "|".join(f"{i%columns*cell_w}_{i//columns*cell_h}" for i in range(len(files)))
    tiles = [
        f"[{i}:v]scale={width}:{height},pad={cell_w}:{cell_h}:2:27:color=0x242329,"
        f"drawtext=fontfile={FONT}:text='{label}':x=8:y=6:fontsize=15:fontcolor=white[t{i}]"
        for i,label in enumerate(labels)
    ]
    stack = "".join(f"[t{i}]" for i in range(len(files))) + f"xstack=inputs={len(files)}:layout={slots}:fill=0x242329[out]"
    run(*inputs,"-filter_complex_threads","2","-filter_complex",";".join([*tiles,stack]),"-map","[out]",
        "-frames:v","1","-q:v","2",str(out))


def comparison(folder):
    selection = "+".join(f"eq(n,{frame})" for frame in COMPARISON)
    for prefix, video in (("05",BASE),("05.1",REV)):
        run("-i",str(video),"-vf",f"select='{selection}',scale=144:256","-fps_mode","vfr",
            "-start_number","0",str(folder / f"compare-{prefix}-%02d.png"))
    labels, files = [], []
    for i,f in enumerate(COMPARISON):
        for prefix in ("05","05.1"):
            files.append(folder / f"compare-{prefix}-{i:02d}.png")
            labels.append(f"TEST {prefix}   F{f:03d}")
    montage(files,labels,144,256,4,OUT/"before_after_comparison.jpg")


def expressions(folder):
    data=json.loads((OUT/"expression_validation_data.json").read_text())["sheet"]
    motion=json.loads((OUT/"contact_and_locomotion_evidence.json").read_text())["samples"]
    data.insert(4,{"label":"EFFORT/HAPPY","frame":94,"headPixels":motion[94]["headPixels"]})
    files, labels = [], []
    for i,entry in enumerate(data):
        x,y=entry["headPixels"]
        size=192
        left=max(0,min(1080-size,round((x-size/2)/2)*2))
        top=max(0,min(1920-size,round((y-size/2)/2)*2))
        f=entry["frame"]
        target=folder / f"head-{i:02d}.png"
        run("-i",str(REV),"-vf",f"select='eq(n,{f})',crop={size}:{size}:{left}:{top}",
            "-frames:v","1","-update","1",str(target))
        files.append(target)
        labels.append(f"{entry['label']}   F{f:03d}")
    montage(files,labels,192,192,4,OUT/"character_expression_validation.jpg")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(dir=HERE/"work") as path:
        folder=Path(path)
        comparison(folder)
        expressions(folder)


