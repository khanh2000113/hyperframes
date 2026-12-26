"""Mix revised cue timing through the existing Series 2 Foley engine."""
import importlib.util
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
source = here.parent / "typography-object-morphing-05-1" / "sound.py"
spec = importlib.util.spec_from_file_location("series2", source)
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here.parents[1] / "out/test 08-md-ab"
mixer.FRAMES = 179
material = mixer.material


def pilot_seed(kind, samples, seed):
    # Keep the original temporal texture for procedural cues. The pickup keeps
    # the original scrape's texture while moving to its revised event frame.
    return material(kind, samples, seed + (207 if kind == "scrape" else 211))


mixer.material = pilot_seed
mixer.main()
sheet = mixer.OUT / "sfx_cue_sheet.json"
data = json.loads(sheet.read_text(encoding="utf8"))
for cue in data["cues"]:
    cue["sourceFrame"] = cue["frame"] + 211
    if cue["seed"] is not None:
        cue["seed"] += 207 if cue["event"] == "cloth-pickup" else 211
sheet.write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")
