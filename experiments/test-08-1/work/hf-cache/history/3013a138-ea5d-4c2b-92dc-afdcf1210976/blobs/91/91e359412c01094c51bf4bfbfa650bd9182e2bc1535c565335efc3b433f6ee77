"""Compare matched encoded frames and measure the multi-frame loop seam."""
import hashlib
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "out/test 08.1"
A = ROOT / "out/test 08/series3_pilot_01_4_everyday_phrasal_verbs.mp4"
B = OUT / "series3_pilot_01_4_everyday_phrasal_verbs_v2.mp4"
SELECT = [18, 91, 159, 177, 316, 435, 475, 523, 581, 705, 774, 836]


def ff(*args):
    return subprocess.check_output(["ffmpeg", "-hide_banner", "-loglevel", "error", "-nostdin", *map(str, args)], cwd=HERE)


def gray(path, frames):
    expression = "+".join(f"eq(n,{f})" for f in frames)
    raw = ff("-i", path, "-map", "0:v:0", "-vf", f"select='{expression}',scale=270:480,format=gray",
             "-fps_mode", "passthrough", "-threads", "1", "-f", "rawvideo", "-")
    size = 270*480
    assert len(raw) == size*len(frames)
    return {f:raw[i*size:(i+1)*size] for i,f in enumerate(sorted(frames))}


def difference(left, right):
    return sum(abs(a-b) for a,b in zip(left,right))/len(left)


def sheet():
    expression = "+".join(f"eq(n,{f})" for f in SELECT)
    for source,label in [(A,"TEST 08"),(B,"TEST 08.1")]:
        items = [
            f"drawtext=fontfile=be-vietnam-pro-600.ttf:text='{label} / F{f}':x=7:y=4:fontsize=12:fontcolor=white:enable='eq(n,{i})'"
            for i,f in enumerate(SELECT)
        ]
        filt = ",".join([f"select='{expression}'","scale=144:256","pad=148:281:2:20:color=0x222226",*items,"tile=12x1"])
        ff("-y","-i",source,"-vf",filt,"-frames:v","1","-q:v","2",HERE/f"work/{label}.jpg")
    ff("-y","-i",HERE/"work/TEST 08.jpg","-i",HERE/"work/TEST 08.1.jpg","-filter_complex","vstack",
       "-frames:v","1","-q:v","2",OUT/"before_after_contact_sheet.jpg")


def main():
    pilot_hash=hashlib.sha256(A.read_bytes()).hexdigest()
    assert pilot_hash=="3d36c7a52f60fe3bea95063712919d03c47edaf94bf3712d4a2ffede5223dca7"
    seam=[835,836,837,838,839,0,1,2,3,4,5]
    snapshots=gray(B,seam)
    pairs=[{"from":a,"to":b,"meanLumaDifference":difference(snapshots[a],snapshots[b])}
           for a,b in zip(seam,seam[1:])]
    assert 0 < pairs[4]["meanLumaDifference"] < .8
    approved = [211,259,290,314,326,344,389]
    copied=gray(B,approved)
    candidate=ROOT/"out/test 08-md-ab/test_08_md_ab_B_motion_design.mp4"
    established=gray(candidate,[f-211 for f in approved])
    parity=[{"frame":f,"encodedMeanLumaDifference":difference(copied[f],established[f-211])} for f in approved]
    assert max(p["encodedMeanLumaDifference"] for p in parity)<1.0
    sheet()
    result={"originalMasterSha256":pilot_hash,"measurementResolution":"270×480 grayscale",
            "loopWindow":pairs,"approvedBEncodedSamples":parity}
    (OUT/"comparison_validation.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf8")
    print(json.dumps(result,indent=2))


if __name__=="__main__":
    main()
