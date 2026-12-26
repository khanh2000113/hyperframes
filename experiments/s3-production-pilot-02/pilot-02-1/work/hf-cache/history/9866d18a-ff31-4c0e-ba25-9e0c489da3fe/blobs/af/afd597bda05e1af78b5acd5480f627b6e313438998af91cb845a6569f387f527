"""Route the episode clock through the existing offline Foley mixer."""
import importlib.util
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
source = here.parents[1] / "typography-object-morphing-05-1/sound.py"
spec = importlib.util.spec_from_file_location("series2", source)
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here
mixer.FRAMES = 750
mixer.main()

