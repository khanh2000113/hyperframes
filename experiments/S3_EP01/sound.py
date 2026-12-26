"""Use the approved event-driven mixer with the episode's 750-frame cue map."""
import importlib.util
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("foley", here.parent / "typography-object-morphing-05-1/sound.py")
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here
mixer.FRAMES = 750
mixer.main()
