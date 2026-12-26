"""Use the existing Series 2 Foley mixer with the composer event map."""
import importlib.util
import json
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
source = here.parent/"typography-object-morphing-05-1/sound.py"
spec = importlib.util.spec_from_file_location("series2", source)
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here.parents[1]/"out/test 08.1"
mixer.FRAMES = 840
material = mixer.material


def source_seed(kind, samples, seed):
    if kind == "scrape" and seed == 50845 + 297:
        seed -= 4
    return material(kind, samples, seed)


mixer.material = source_seed
mixer.main()
sheet = mixer.OUT / "sfx_cue_sheet.json"
data = json.loads(sheet.read_text(encoding="utf8"))
for cue in data["cues"]:
    if cue["event"] == "cloth-pickup":
        cue["seed"] -= 4
sheet.write_text(json.dumps(data, indent=2) + "\n", encoding="utf8")




