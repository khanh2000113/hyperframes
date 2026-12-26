"""Use the existing Series 2 Foley mixer with the composer event map."""
import importlib.util
from pathlib import Path
import sys

sys.dont_write_bytecode = True
here = Path(__file__).resolve().parent
source = here.parents[1]/"typography-object-morphing-05-1/sound.py"
spec = importlib.util.spec_from_file_location("series2", source)
mixer = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mixer)
mixer.HERE = here
mixer.OUT = here.parents[2]/"out/test 07.1"
mixer.FRAMES = 360
mixer.main()

