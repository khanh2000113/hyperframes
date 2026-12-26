"""Retime the inherited procedural materials from the shared motion events."""
import array
import importlib.util
import json
import math
from pathlib import Path
import sys
import wave

sys.dont_write_bytecode=True
HERE=Path(__file__).resolve().parent
ROOT=HERE.parents[1]
WORK=ROOT/".reanimate/character-typography-04-1"
OUT=ROOT/"out/test 04.1"
spec=importlib.util.spec_from_file_location("baseline_audio",HERE.parent/"character-typography-04/sound.py")
baseline=importlib.util.module_from_spec(spec)
spec.loader.exec_module(baseline)
events=json.loads((HERE/"events.json").read_text(encoding="utf-8"))
events["chain"]=events["catch"]+events["chainDelayFrames"]
links={
    26:("stopApproach",0),30:("brace",0),34:("bend",-4),46:("rebound",0),
    85:("landW",0),109:("pushW",-1),119:("ledge",0),128:("takeoff",-3),
    135:("passage",-16),192:("landFar",0),215:("grab",0),221:("tension",0),
    229:("pull",2),246:("catch",0),254:("chain",0),263:("chain",6),
    288:("landI",0),304:("lock",0),309:("finalSeat",0),
}
RATE=48000

def main():
    channels=[[0.]*(RATE*11) for _ in range(2)]
    cues=[]
    for old,kind,length,gain,pan_a,pan_b,label in baseline.CUES:
        link=links.get(old)
        if not link:
            continue
        event,offset=link
        frame=events[event]+offset
        position=frame*1600
        count=round(length*RATE)
        waveform=baseline.sfx.synth(kind,count,40845+old)
        peak=max(range(count),key=lambda i:abs(waveform[i]))
        for i,sample in enumerate(waveform):
            pan=pan_a+(pan_b-pan_a)*i/(count-1)
            value=sample*gain*baseline.GAIN
            for channel,sign in enumerate((-1,1)):
                channels[channel][position+i]+=value*math.sqrt((1+sign*pan)/2)
        cues.append(dict(event=event,eventFrame=events[event],frame=frame,seconds=frame/30,
                         intentionalOffsetFrames=offset,kind=kind,baselineSeed=40845+old,
                         sourcePeakSample=position+peak,description=label))
    pcm=array.array("h",(round(s*32767) for pair in zip(*channels) for s in pair))
    with wave.open(str(WORK/"sfx.wav"),"wb") as file:
        file.setparams((2,2,RATE,0,"NONE","not compressed"))
        file.writeframes(pcm.tobytes())
    (OUT/"test041_sfx_cues.json").write_text(json.dumps(dict(cueSource="events.json",sampleRate=RATE,channels=2,cues=cues),indent=2)+"\n",encoding="utf-8")

if __name__=="__main__":
    main()

