"""Mix approved local Foley assets on the episode's 30 fps clock."""
import importlib.util
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
source = here.parent / "typography-object-morphing-05-1/sound.py"
spec = importlib.util.spec_from_file_location("series2", source)
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here / "work"
mixer.FRAMES = 900
mixer.main()
