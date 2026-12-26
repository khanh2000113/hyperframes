"""Render original contact foley using the Test 03 offline synthesis primitives."""
import array
import importlib.util
import json
import math
from pathlib import Path
import wave

HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
WORK=ROOT/".reanimate/character-typography-04"
spec=importlib.util.spec_from_file_location("test03_synth",HERE.parent/"character-typography-03/sound.py")
sfx=importlib.util.module_from_spec(spec)
spec.loader.exec_module(sfx)
CUES=[
    (6,"shoe",.11,.11,-.42,-.35,"First planted step"),
    (13,"shoe",.12,.09,-.34,-.28,"Alternating running step"),
    (19,"shoe",.104,.10,-.27,-.20,"Fast approach plant"),
    (26,"scrape",.16,.105,-.28,-.14,"Brake and set the feet"),
    (30,"thud",.20,.207,-.13,-.10,"Wrist makes contact with S"),
    (34,"rubber",.23,.15,-.08,.04,"Localized S pressure ramps up"),
    (46,"chit",.11,.124,.12,.17,"Letter releases and rebounds"),
    (85,"shoe",.19,.174,-.22,-.24,"W roof takes the full weight"),
    (109,"scrape",.23,.118,-.23,-.13,"Tilted W unloads"),
    (119,"shoe",.13,.111,-.16,-.13,"Short ledge catch"),
    (128,"rubber",.18,.10,-.15,-.03,"Crouch stores the takeoff"),
    (135,"sweep",1.30,.176,-.60,.66,"Move through the O counter"),
    (192,"thud",.25,.191,-.20,-.11,"Far-side landing"),
    (204,"shoe",.11,.082,-.09,-.05,"Grounded run-up to CH"),
    (215,"chit",.10,.105,.14,.12,"Front hand locks to C"),
    (221,"tension",.64,.152,.29,-.14,"Body loads the link before letters slide"),
    (229,"scrape",.29,.09,.18,-.17,"Sliding letter group gains momentum"),
    (246,"snap",.20,.222,-.10,.04,"CH reaches registration"),
    (254,"chit",.10,.125,.09,.19,"Assembly wave"),
    (263,"chit",.09,.114,.20,.23,"A trailing glyph aligns"),
    (288,"shoe",.20,.166,-.40,-.35,"Feet settle onto the I and N caps"),
    (304,"scrape",.13,.078,-.42,-.30,"Deliberate final weight shift"),
    (309,"resolve",.42,.167,-.29,.16,"I reaches its seat and propagates the final lock"),
]
RATE=48000
GAIN=1.25

def main():
    levels=[[0.]*(RATE*11) for _ in range(2)]
    cues=[]
    for frame,kind,length,gain,pan_a,pan_b,action in CUES:
        start=frame*1600
        n=round(RATE*length)
        clip=sfx.synth(kind,n,40845+frame)
        maximum=max(range(n),key=lambda i:abs(clip[i]))
        for i,sample in enumerate(clip):
            pan=pan_a+(pan_b-pan_a)*i/(n-1)
            signal=sample*gain*GAIN
            for channel,sign in enumerate((-1,1)):
                levels[channel][start+i]+=signal*math.sqrt((1+sign*pan)/2)
        cues.append(dict(frame=frame,seconds=frame/30,kind=kind,durationSeconds=length,gain=gain,
                         pan=[pan_a,pan_b],action=action,sourcePeakSeconds=(start+maximum)/RATE))
    pcm=array.array("h",(round(x*32767) for pair in zip(*levels) for x in pair))
    with wave.open(str(WORK/"sfx.wav"),"wb") as f:
        f.setparams((2,2,RATE,0,"NONE","not compressed"))
        f.writeframes(pcm.tobytes())
    data=dict(sampleRate=RATE,channels=2,busGain=GAIN,procedural=True,cues=cues)
    (ROOT/"out/test04_sfx_cues.json").write_text(json.dumps(data,indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()

