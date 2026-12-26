"""Generate a deterministic 48-kHz stereo score and a sample-accurate cue sheet."""
import json
from pathlib import Path
import sys
import wave
import numpy as np

RATE = 48000
FRAMES = 900
FPS = 60
ROOT = Path(__file__).resolve().parent
WORK = ROOT / "work"
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else WORK
CUES = [
    (8, "filament", "Writing head first becomes visible", .48, .18, -.5),
    (76, "tick", "The fourth numeral closes", .44, .12, .27),
    (120, "seat", "Zero moves toward the disc centerline", .78, .33, 0),
    (162, "chip", "Last disc groove locks", .49, .18, .42),
    (187, "air", "Disc releases into four waveform lanes", 1.03, .24, -.31),
    (230, "filament", "Waveform clears the last groove", .62, .14, .42),
    (273, "air", "Ribbon starts to resolve into the tallest data columns", .61, .22, .12),
    (301, "tick", "Left column bank nears its upper register", .39, .14, -.49),
    (322, "seat", "Last columns settle", .72, .29, 0),
    (449, "air", "Column strips spread into printed panels", .70, .22, -.42),
    (493, "chip", "First face rotates toward the cube", .53, .15, .39),
    (529, "tick", "Middle cube faces seat along their fold edges", .60, .17, -.43),
    (548, "seat", "Last cube face seats", .84, .37, 0),
    (603, "air", "Cube faces peel into the aperture", 1.45, .22, .18),
    (711, "cross", "Lens passes the aperture plane", .96, .41, 0),
    (750, "filament", "Aperture strips repack into the final year", .82, .21, -.34),
    (812, "resolve", "2027 finishes assembling and the light clears the letterforms", 1.46, .52, 0),
]

def tone(t, f):
    return np.sin(2*np.pi*f*t)

def metal(t, seed):
    ratios = [1, 1.41, 2.12, 2.61, 3.42]
    return sum(np.exp(-(13+i*8)*t)*tone(t,seed*r)/(1+i*.83) for i,r in enumerate(ratios))*.57

def filtered_noise(n, rng, center, width):
    src = rng.standard_normal(n)
    f = np.fft.rfftfreq(n, 1/RATE)
    source = np.fft.rfft(src)
    mask = np.exp(-.5*((f-center)/width)**2)
    return np.fft.irfft(source*mask,n=n) / max(.14,np.sqrt(mask.mean()))

def event(kind, t, rng):
    if kind == "filament":
        return (.52 * tone(t, 440+100*t)+.20*tone(t, 660+150*t))*np.exp(-5*t)
    if kind == "air":
        envelope=np.sin(np.pi*t/(t[-1]+1/RATE))**2
        return envelope*(.56*filtered_noise(len(t),rng,670,460)+.41*tone(t,41+42*t))
    if kind == "seat":
        return .85*np.sin(2*np.pi*(44*t+.53*(1-np.exp(-24*t))))*np.exp(-9*t)+.21*metal(t,450)
    if kind == "tick":
        return .56*metal(t,1120)+.14*filtered_noise(len(t),rng,1750,1150)*np.exp(-84*t)
    if kind == "chip":
        return .74*metal(t,708)+.28*tone(t,234)*np.exp(-15*t)
    if kind == "cross":
        return .66*tone(t,38+20*np.exp(-9*t))*np.exp(-5*t)+.38*filtered_noise(len(t),rng,390,300)*np.exp(-6*t)
    return sum(gain*tone(t,f)*np.exp(-decay*t) for gain,f,decay in
               [(.33,110,1.5),(.25,164.81,1.9),(.24,220,2.5),(.21,329.63,3.3),(.12,440,4)])

WORK.mkdir(exist_ok=True)
OUT.mkdir(parents=True,exist_ok=True)
mix = np.zeros((FRAMES*RATE//FPS,2),np.float64)
rng = np.random.default_rng(20607)
items = []
for frame,kind,visual,length,gain,pan in CUES:
    start = frame*RATE//FPS
    n = min(round(length*RATE),len(mix)-start)
    t = np.arange(n)/RATE
    attack = .017 if kind in ("air","resolve","filament") else .004
    edge = np.clip(t/attack,0,1)*np.clip((n/RATE-t)/.055,0,1)
    dry = event(kind,t,rng)*edge*gain
    left,right = np.sqrt((1-pan)/2),np.sqrt((1+pan)/2)
    mix[start:start+n,0] += left*dry
    mix[start:start+n,1] += right*dry
    for delay,side,depth in ((.038,1,.085),(.063,0,.067),(.094,1,.038)):
        index=start+round(delay*RATE)
        end=min(index+n,len(mix))
        mix[index:end,side] += depth*dry[:end-index]
    items.append(dict(frame=frame,time_seconds=round(frame/FPS,9),start_sample=start,
        duration_seconds=round(n/RATE,6),sound=kind,visual_event=visual))
mix[-960:] *= np.linspace(1,0,960)[:,None]
peak=float(np.max(np.abs(mix)))
mix *= min(1.35,10**(-3/20)/peak)
with wave.open(str(WORK/"score.wav"),"wb") as wav:
    wav.setnchannels(2)
    wav.setsampwidth(2)
    wav.setframerate(RATE)
    wav.writeframes(np.round(mix*32767).astype("<i2").tobytes())
(OUT/"test06_audio_cues.json").write_text(json.dumps(dict(
    sample_rate=RATE,fps=FPS,channels=2,seed=20607,
    source_peak_dbfs=round(20*np.log10(np.max(np.abs(mix))),3),cues=items
),indent=2)+"\n",encoding="utf-8")

