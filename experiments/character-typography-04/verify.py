"""Inspect the packaged footage and export matched Test 03/Test 04 plates."""
import array
import json
import math
from pathlib import Path
import re
import subprocess

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/"out"
WORK=ROOT/".reanimate/character-typography-04"
BEFORE=OUT/"reanimate_character_typography_test_03.mp4"
AFTER=OUT/"reanimate_character_typography_test_04.mp4"
STILLS=[38,90,150,240]
PAIRS=[
    (38,"STOP load and local S deformation"),
    (85,"Foot contact on the W platform"),
    (150,"Portal passage through the O counter"),
    (240,"Pulling the linked letter group"),
    (309,"Final pressure and lock on the I"),
]

def capture(*args):
    return subprocess.check_output(args,cwd=ROOT)

def ffmpeg(*args):
    subprocess.run(["ffmpeg","-nostdin","-v","error","-y",*args],check=True,cwd=ROOT)

def still(video,frame,dest,size=None):
    scale=f",scale={size}:-2" if size else ""
    ffmpeg("-i",str(video),"-vf",f"select=eq(n\\,{frame}){scale}","-frames:v","1","-update","1",str(dest))

def comparison():
    font="C\\:/Windows/Fonts/arial.ttf"
    rows=[]
    for i,(frame,title) in enumerate(PAIRS,1):
        a,b,row=[WORK/f"{label}-{i}.png" for label in ("before","after","pair")]
        still(BEFORE,frame,a,300)
        still(AFTER,frame,b,300)
        def label(text,x,y,size):
            return f"drawtext=fontfile='{font}':text='{text}':x={x}:y={y}:fontsize={size}:fontcolor=0xF7F6F2"
        graph=(
            "[0:v]format=rgb24,pad=324:569:12:18:color=0x141416[a];"
            "[1:v]format=rgb24,pad=324:569:12:18:color=0x141416[b];"
            "[a][b]hstack,pad=648:642:0:73:color=0x141416,"
            + label(f"{title}   /   {frame/30:.3f} s   F{frame:03}",12,14,24)+","
            + label("TEST 03  /  BEFORE",12,59,17)+","
            + label("TEST 04  /  AFTER",336,59,17)
        )
        ffmpeg("-i",str(a),"-i",str(b),"-filter_complex",graph,"-frames:v","1","-update","1",str(row))
        rows.append(row)
    inputs=[arg for row in rows for arg in ("-i",str(row))]
    ffmpeg(*inputs,"-filter_complex","vstack=inputs=5","-frames:v","1","-update","1",str(OUT/"test04_vs_test03_comparison.png"))

def stats():
    info=json.loads(capture("ffprobe","-v","error","-count_frames","-show_streams","-show_format","-of","json",str(AFTER)))
    v,a=info["streams"]
    assert (v["codec_name"],v["width"],v["height"],v["avg_frame_rate"],v["nb_read_frames"])==("h264",1080,1920,"30/1","330")
    assert (a["codec_name"],a["sample_rate"],a["channels"])==("aac","48000",2)
    assert float(v["start_time"])==float(a["start_time"])==0
    assert float(v["duration"])==float(a["duration"])==float(info["format"]["duration"])==11
    ffmpeg("-xerror","-i",str(AFTER),"-f","null","NUL")
    raw=capture("ffmpeg","-v","error","-i",str(AFTER),"-an","-vf","scale=72:128,format=gray",
                "-c:v","rawvideo","-threads:v","1","-f","rawvideo","-")
    size=72*128
    frames=[raw[i:i+size] for i in range(0,len(raw),size)]
    assert len(frames)==330
    flat=[i for i,fr in enumerate(frames) if max(fr)-min(fr)<12]
    assert not flat
    loudness=subprocess.run(["ffmpeg","-hide_banner","-i",str(AFTER),"-vn","-af","ebur128=peak=true",
                            "-f","null","NUL"],cwd=ROOT,check=True,capture_output=True,text=True).stderr
    lufs=float(re.findall(r"I:\s+(-?[\d.]+) LUFS",loudness)[-1])
    true_peak=float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS",loudness)[-1])
    audio=array.array("h",capture("ffmpeg","-v","error","-i",str(AFTER),"-vn","-f","s16le","-"))
    clipped=sum(abs(x)>=32767 for x in audio)
    assert true_peak<0 and clipped==0
    cues=json.loads((OUT/"test04_sfx_cues.json").read_text(encoding="utf-8"))["cues"]
    checks=[]
    for cue in cues:
        s=round(cue["sourcePeakSeconds"]*48000)
        segment=audio[max(0,(s-960)*2):min(len(audio),(s+960)*2)]
        checks.append(dict(frame=cue["frame"],kind=cue["kind"],decodedPeakDbfs=round(20*math.log10(max(map(abs,segment))/32768),2)))
    params=re.search(rb"rc=crf[^\x00]{0,52}",AFTER.read_bytes())
    assert params and b"crf=18.0" in params.group()
    portal_delta=sum(abs(a-b) for a,b in zip(frames[176],frames[177]))/size
    return dict(format=dict(width=1080,height=1920,fps=30,frames=330,seconds=11,codec="H.264",
                           pixelFormat=v["pix_fmt"],encoderOptions=params.group().decode("ascii"),
                           audioCodec="AAC",sampleRateHz=48000,channels=2,bytes=AFTER.stat().st_size),
                fullDecode="passed",blankFrameIndices=flat,portalUnmaskMean8BitLumaDelta=round(portal_delta,3),
                audio=dict(integratedLufs=lufs,truePeakDbtp=true_peak,clippedSamples=clipped,checks=checks))

if __name__=="__main__":
    diagnostics=stats()
    for i,f in enumerate(STILLS,1):
        still(AFTER,f,OUT/f"test04_qc_{i:02}.png")
    comparison()
    (WORK/"technical.json").write_text(json.dumps(diagnostics,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(diagnostics["format"]))

