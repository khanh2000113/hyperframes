"""Decode synchronized evidence, build the comparison, and export measurements."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys

ROOT=Path(__file__).resolve().parent
OUT=ROOT.parents[1]/"out/motion-rnd/test06-2-hybrid-3d-assets"
WORK=ROOT/"work"
FILES={k:OUT/f"test06_2_{name}_tanker.mp4" for k,name in (("A","procedural"),("B","detailed"))}
COMP=OUT/"test06_2_ab_comparison.mp4"
HEROES=[30,101,198,310,390,479]

def ff(*args):
    subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y",*map(str,args)],check=True)

def probe(file,width):
    payload=json.loads(subprocess.check_output(["ffprobe","-v","error","-count_frames",
        "-show_format","-show_streams","-of","json",str(file)],text=True))
    v,=payload["streams"]
    expected={"codec_name":"h264","width":width,"height":1920,"pix_fmt":"yuv420p",
              "avg_frame_rate":"60/1","nb_read_frames":"480","duration":"8.000000"}
    for key,val in expected.items():
        assert v[key]==val,(file,key,v[key],val)
    with file.open("rb") as f:
        sha=hashlib.file_digest(f,"sha256").hexdigest()
    return {"file":file.name,"bytes":file.stat().st_size,"sha256":sha,"stream":expected}

def draw(text,x,y,size):
    safe=text.replace(":","\\:")
    return f"drawtext=fontfile='C\\:/Windows/Fonts/seguisb.ttf':text='{safe}':x={x}:y={y}:fontsize={size}:fontcolor=0xe8edf2:box=1:boxcolor=0x080d16@0.82:boxborderw=12"

def extract(file,frames,destination,scale=None):
    destination.mkdir(exist_ok=True)
    sel="+".join(f"eq(n,{f})" for f in frames)
    filters=f"select='{sel}'"+(f",scale={scale}" if scale else "")
    ff("-i",file,"-vf",filters,"-fps_mode","vfr","-start_number","0","-threads","1",destination/"f%03d.png")
    for i,f in enumerate(frames):
        (destination/f"f{i:03d}.png").replace(destination/f"{f:03d}.png")

def main():
    variants={k:probe(p,1080) for k,p in FILES.items()}
    stack="[0:v][1:v]hstack=inputs=2,"+draw("A    PROCEDURAL",48,46,34)+","+draw("B    DETAILED GLB",1128,46,34)
    ff("-i",FILES["A"],"-i",FILES["B"],"-filter_complex",stack,
       "-frames:v","480","-an","-c:v","libx264","-preset","fast","-crf","18","-pix_fmt","yuv420p",
       "-colorspace","bt709","-color_primaries","bt709","-color_trc","bt709","-movflags","+faststart",COMP)
    compare=probe(COMP,2160)
    for k,p in FILES.items():
        extract(p,HEROES,WORK/f"decoded-{k}",None)
    decoded=WORK/"decoded-ab"
    extract(COMP,HEROES,decoded,"648:576")
    inputs=[arg for f in HEROES for arg in ("-i",decoded/f"{f:03d}.png")]
    labels=";".join(f"[{i}:v]pad=iw:ih+36:0:0:color=0x101923,{draw(f'{f/60:.2f} s    /    FRAME {f:03d}',16,'h-29',14)}[p{i}]" for i,f in enumerate(HEROES))
    # Each tile contains A and B at the same source frame. The two columns are chronological.
    layout="|".join(f"{i%2*658}_{i//2*622}" for i in range(len(HEROES)))
    graph=labels+";"+"".join(f"[p{i}]" for i in range(len(HEROES)))+f"xstack=inputs={len(HEROES)}:layout={layout}:fill=0x080d16"
    ff(*inputs,"-filter_complex",graph,"-frames:v","1","-threads","1",OUT/"test06_2_contact_sheet.png")
    receipt=json.loads((WORK/"benchmark-full.json").read_text())
    receipt["masterProbe"]=variants
    receipt["comparisonProbe"]=compare
    receipt["measurementScope"]={
        "assetInitialization":"Browser wall time from variant-local byte decode/procedural generation through upload and gl.finish. Excludes browser boot, Node file read and injection.",
        "renderSyncMs":"Browser time for draw and gl.finish, three runs per representative frame before full capture.",
        "captureMs":"Wall time for HyperFrames seek and full-resolution CDP PNG capture, excluding FFmpeg stdin backpressure.",
        "fullVideoCaptureAndEncodeMs":"Wall time through the capture loop and FFmpeg completion, excluding loading, warm-up and audit.",
        "peakMemory":"Sampled renderer JavaScript heap only, on frames 0,30,...,450,479. Browser process and GPU peak memory were not measured.",
        "textureRgbaMipBytes":"Estimated model texture storage from allocated RGBA8/SRGB8_ALPHA8 image mip sizes. Driver overhead and common environment textures excluded.",
        "assetSize":"Detailed size is original GLB on disk. Procedural source size is vessel.mjs and includes shared pose/wake definitions.",
    }
    receipt["variants"]["A"]["proceduralSourceFileBytes"]=(ROOT/"environment/vessel.mjs").stat().st_size
    (OUT/"test06_2_performance_report.json").write_text(json.dumps(receipt,indent=2)+"\n",encoding="utf-8")
    print(json.dumps({"masters":variants,"comparison":compare},indent=2))
if __name__=="__main__":
    main()

