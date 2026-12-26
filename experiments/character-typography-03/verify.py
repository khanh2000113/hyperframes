"""Produce the four stills, six comparison pairs, and decoded delivery diagnostics."""
import array
import json
import math
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "out"
WORK = ROOT / ".reanimate" / "character-typography-03"
REF = ROOT / "references" / "Typo AI with sound.mov"
VIDEO = OUT / "reanimate_character_typography_test_03.mp4"
STILLS = [30, 90, 150, 240]
PAIRS = [
    (5, 17, "The oversized glyph run enters through an edge crop"),
    (58, 86, "The moving rule opens a second polarity field"),
    (231, 101, "Staggered rows tilt on separate baselines"),
    (164, 150, "Moving type geometry becomes an aperture"),
    (183, 234, "Individual glyph positions release before alignment"),
    (268, 314, "A strong display hierarchy resolves the sequence"),
]


def capture(*args):
    return subprocess.check_output(args, cwd=ROOT)


def ffmpeg(*args):
    subprocess.run(["ffmpeg","-nostdin","-v","error","-y",*args],check=True,cwd=ROOT)


def still(video, frame, dest, size=None):
    scale = f",scale={size}:-2" if size else ""
    ffmpeg("-i",str(video),"-vf",f"select=eq(n\\,{frame}){scale}",
           "-frames:v","1","-update","1",str(dest))


def compare():
    font = "C\\:/Windows/Fonts/arial.ttf"
    rows = []
    for i,(source,target,caption) in enumerate(PAIRS,1):
        ref, dst, row = [WORK/f"{name}-{i}.png" for name in ("source-pose","target-pose","pair")]
        still(REF,source,ref,290)
        still(VIDEO,target,dst,290)
        def label(text,x,y,size):
            return f"drawtext=fontfile='{font}':text='{text}':x={x}:y={y}:fontsize={size}:fontcolor=0xF7F6F2"
        graph = (
            "[0:v]format=rgb24,pad=314:560:12:151:color=0x141416[a];"
            "[1:v]format=rgb24,pad=314:560:12:36:color=0x141416[b];"
            "[a][b]hstack,pad=628:603:0:40:color=0x141416,"
            + label(f"{i:02}  {caption}",12,11,21) + ","
            + label(f"REFERENCE  {source/30:.3f} s  /  F{source:03}",12,48,17) + ","
            + label(f"TRANSFER  {target/30:.3f} s  /  F{target:03}",326,48,17)
        )
        ffmpeg("-i",str(ref),"-i",str(dst),"-filter_complex",graph,"-frames:v","1","-update","1",str(row))
        rows.append(row)
    args = [arg for row in rows for arg in ("-i",str(row))]
    ffmpeg(*args,"-filter_complex",f"vstack=inputs={len(rows)}","-frames:v","1","-update","1",
           str(OUT/"reanimate_character_comparison.png"))


def technical():
    data = json.loads(capture("ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",str(VIDEO)))
    v,a = data["streams"]
    assert (v["codec_name"],v["width"],v["height"],v["avg_frame_rate"],v["nb_read_frames"]) == (
        "h264",1080,1920,"30/1","330"
    )
    assert float(v["duration"]) == float(a["duration"]) == float(data["format"]["duration"]) == 11
    assert (a["codec_name"],a["sample_rate"],a["channels"]) == ("aac","48000",2)
    assert float(a["start_time"]) == float(v["start_time"]) == 0
    ffmpeg("-xerror","-i",str(VIDEO),"-f","null","NUL")
    raw = capture("ffmpeg","-v","error","-i",str(VIDEO),"-an","-vf","scale=72:128,format=gray",
                  "-c:v","rawvideo","-threads:v","1","-f","rawvideo","-")
    size = 72*128
    frames = [raw[i:i+size] for i in range(0,len(raw),size)]
    assert len(frames)==330
    flat = [i for i,f in enumerate(frames) if max(f)-min(f)<12]
    assert not flat
    deltas = [round(sum(abs(a-b) for a,b in zip(frames[i-1],f))/size,2) for i,f in enumerate(frames) if i]
    levels = subprocess.run(["ffmpeg","-hide_banner","-i",str(VIDEO),"-vn","-af","ebur128=peak=true",
                             "-f","null","NUL"],cwd=ROOT,check=True,capture_output=True,text=True).stderr
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS",levels)[-1])
    peak = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS",levels)[-1])
    pcm = array.array("h",capture("ffmpeg","-v","error","-i",str(VIDEO),"-vn","-f","s16le","-"))
    clipped = sum(abs(s)>=32767 for s in pcm)
    assert peak<0 and clipped==0
    cue_record = json.loads((OUT/"reanimate_character_sfx_cues.json").read_text(encoding="utf-8"))
    cue_checks=[]
    for cue in cue_record["cues"]:
        start = round(cue["sourcePeakSeconds"]*48000)
        lo,hi = (max(0,2*(start-960)), min(len(pcm),2*(start+960)))
        peak_sample = max(map(abs,pcm[lo:hi]))
        cue_checks.append(dict(frame=cue["frame"],kind=cue["kind"],nearCuePeakDbfs=round(20*math.log10(peak_sample/32768),2)))
    encoder = re.search(rb"rc=crf[^\x00]{0,52}",VIDEO.read_bytes())
    assert encoder and b"crf=18.0" in encoder.group()
    return {
        "metadata":{"width":1080,"height":1920,"fps":30,"frames":330,"durationSeconds":11,
                    "codec":"h264","pixelFormat":v["pix_fmt"],"audioCodec":"aac","sampleRateHz":48000,
                    "channels":2,"encoder":encoder.group().decode("ascii"),"fileBytes":VIDEO.stat().st_size},
        "audio":{"integratedLufs":lufs,"truePeakDbtp":peak,"clippedSamples":clipped,"measuredCues":cue_checks},
        "fullDecode":"passed","flatFrameIndices":flat,
        "largestFrameLumaDeltas":sorted([{"frame":i+1,"mean8BitDelta":d} for i,d in enumerate(deltas)],
                                        key=lambda o:o["mean8BitDelta"],reverse=True)[:10],
    }


if __name__ == "__main__":
    result=technical()
    for i,f in enumerate(STILLS,1):
        still(VIDEO,f,OUT/f"reanimate_character_qc_{i:02}.png")
    compare()
    (WORK/"technical.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(result["metadata"]))

