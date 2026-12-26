"""Create labeled preview/decoded sheets with FFmpeg and verify the final MP4."""
from pathlib import Path
import json
import re
import subprocess
import sys
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent
WORK = ROOT / "work"
OUT = ROOT.parents[1] / "out/motion-rnd/test07-lehman"
MOVIE = OUT / "test07_the_week_the_system_broke.mp4"
HEROES = [79,116,202,274,361,462,537,633,731,820,909,966,1082,1199]
CENTERS = [150,330,510,750,990]
ROWS = [[f+d for d in [-18,-14,-10,-6,-3,0,3,6,10,14,18]] for f in CENTERS]
DETAILS = [
    [65,70,75,80,85,90,95,100,105,110,115],
    [510,515,520,525,530,535,540,545,550,555,560],
    [877,880,883,886,889,892,895,898,901,904,907],
]

def run(*args):
    subprocess.run(args, cwd=ROOT, check=True)

def ff(*args):
    run("ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *args)

def collect(movie, frames, folder):
    folder.mkdir(exist_ok=True)
    frames = sorted(set(frames))
    for start in range(0,len(frames),30):
        batch=frames[start:start+30]
        select="+".join(f"eq(n,{f})" for f in batch)
        ff("-i",str(movie),"-vf",f"select='{select}'","-fps_mode","vfr",
           "-start_number","0","-threads","1",str(folder/"pick_%03d.png"))
        for i,f in enumerate(batch):
            (folder/f"pick_{i:03d}.png").replace(folder/f"{f:03d}.png")

def sheet(frames, folder, path, columns, rows, width):
    height = width * 16 // 9
    rel = folder.relative_to(ROOT).as_posix()
    manifest = WORK / "sheet.concat"
    manifest.write_text("ffconcat version 1.0\n"+"".join(f"file '../{rel}/{f:03d}.png'\n" for f in frames), encoding="ascii")
    font = "C\\:/Windows/Fonts/consola.ttf"
    labels = ",".join(
        f"drawtext=fontfile='{font}':text='{f:03d}  /  {f/60:.2f}s':"
        f"x=10:y=h-23:fontsize=15:fontcolor=0xf4f4f5:enable='eq(n,{i})'"
        for i, f in enumerate(frames))
    ff("-f","concat","-safe","0","-i",str(manifest),"-vf",
       f"scale={width}:{height},pad=iw:ih+30:0:0:color=0x19191e,{labels},"
       f"tile={columns}x{rows}:padding=4:margin=5:color=0x282832", "-frames:v","1","-threads","1",str(path))

def verify():
    data = subprocess.check_output(["ffprobe","-v","error","-count_frames","-show_format","-show_streams",
                                    "-of","json",str(MOVIE)],text=True)
    payload=json.loads(data)
    video,audio=payload["streams"]
    expected={"codec_name":"h264","pix_fmt":"yuv420p","width":1080,"height":1920,
              "avg_frame_rate":"60/1","nb_read_frames":"1200","duration":"20.000000"}
    for key,value in expected.items():
        assert video[key] == value,(key,video[key])
    assert audio["codec_name"]=="aac" and audio["sample_rate"]=="48000"
    assert audio["channels"]==2 and float(audio["duration"])==20
    assert float(payload["format"]["duration"])==20
    log = subprocess.run(["ffmpeg","-hide_banner","-i",str(MOVIE),"-vn","-af","ebur128=peak=true","-f","null","-"],
                         capture_output=True,text=True,check=True).stderr
    summary=log[log.rfind("Summary:"):]
    print(summary)
    peak=float(re.search(r"Peak:\s+(-?[0-9.]+) dBFS",summary).group(1))
    assert peak < -1
    raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(MOVIE),"-map","0:a:0","-f","f32le","pipe:1"])
    decoded=np.frombuffer(raw,dtype="<f4").reshape(-1,2)
    with wave.open(str(WORK/"score.wav"), "rb") as source_wav:
        source=np.frombuffer(source_wav.readframes(source_wav.getnframes()),dtype="<i2").reshape(-1,2)/32768
    # AAC packet padding can extend the raw decode past the container edit.
    assert len(decoded)>=len(source)
    decoded=decoded[:len(source)]
    probe=source[94_000:136_000,0]
    window=decoded[94_000-1024:136_000+1024,0]
    n=1 << (len(window)+len(probe)-2).bit_length()
    correlation=np.fft.irfft(np.fft.rfft(window,n)*np.fft.rfft(probe[::-1],n),n)
    lag=int(correlation[len(probe)-1:len(window)].argmax())-1024
    stereo_correlation=[round(float(np.corrcoef(source[:,i],decoded[:,i])[0,1]),6) for i in (0,1)]
    assert abs(lag)<=2 and min(stereo_correlation)>.97
    payload["audio_match"]={"best_lag_samples":lag, "source_decoded_stereo_correlation":stereo_correlation}
    thumb=subprocess.check_output(["ffmpeg","-v","error","-i",str(MOVIE),"-map","0:v:0","-vf","scale=144:256,format=gray","-threads","1","-f","rawvideo","pipe:1"])
    frames=np.frombuffer(thumb,dtype=np.uint8).reshape(-1,256,144).astype(np.int16)
    assert len(frames)==1200
    steps=np.mean(np.abs(np.diff(frames,axis=0)),axis=(1,2))
    selected=np.argsort(steps)[-12:][::-1]
    payload["luma_motion_check"]={
        "frame_size":[144,256],"median_step":float(np.median(steps)),
        "unchanged_steps_at_this_scale":int(np.count_nonzero(steps==0)),
        "largest_mean_differences":[{"to_frame":int(f+1),"luma":round(float(steps[f]),4)} for f in selected],
    }
    print(json.dumps(payload["luma_motion_check"]))
    payload["audio_loudness"] = summary.strip()
    print(json.dumps(payload["audio_match"]))
    (WORK/"ffprobe.json").write_text(json.dumps(payload,indent=2)+"\n",encoding="utf-8")
    print(json.dumps(expected))

mode=sys.argv[1]
if mode == "draft":
    sheet(HEROES,WORK/"draft",WORK/"draft_sheet.png",7,2,194)
elif mode == "transitions":
    for i, row in enumerate(ROWS,1):
        sheet(row,WORK/"transitions",WORK/f"transition_{i:02d}.png",11,1,140)
elif mode == "final":
    verify()
    decoded=WORK/"decoded"
    collect(MOVIE,HEROES+[f for row in ROWS+DETAILS for f in row],decoded)
    sheet(HEROES,decoded,OUT/"test07_contact_sheet.png",7,2,220)
    (OUT/"test07_poster.png").write_bytes((decoded/"462.png").read_bytes())
    for i, row in enumerate(ROWS,1):
        sheet(row,decoded,WORK/f"decoded_transition_{i:02d}.png",11,1,140)
    inputs=[part for i in range(1,len(ROWS)+1) for part in ("-i",str(WORK/f"decoded_transition_{i:02d}.png"))]
    ff(*inputs,"-filter_complex",f"vstack=inputs={len(ROWS)}","-frames:v","1","-threads","1",
       str(OUT/"test07_transition_contact_sheet.png"))
    for i, row in enumerate(DETAILS,1):
        sheet(row,decoded,WORK/f"decoded_detail_{i:02d}.png",11,1,140)
else:
    raise ValueError(mode)

