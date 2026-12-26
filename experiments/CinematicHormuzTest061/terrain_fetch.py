"""Fetch openly licensed Mapzen Terrarium raster tiles to the geographic source cache."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlretrieve

ROOT = Path(__file__).resolve().parent
CACHE = ROOT / "work/tiles"
CACHE.mkdir(parents=True, exist_ok=True)

def fetch(tile):
    z,x,y = tile
    path = CACHE / f"{z}-{x}-{y}.png"
    if not path.is_file():
        urlretrieve(f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",path)
    if path.read_bytes()[:8] != bytes.fromhex("89504e470d0a1a0a"):
        raise ValueError(f"Not a PNG: {path}")
    return tile

tiles = [(7,x,y) for x in range(82,87) for y in range(52,57)]
tiles += [(2,x,y) for x in range(4) for y in range(4)]
with ThreadPoolExecutor(max_workers=10) as pool:
    for tile in pool.map(fetch,tiles):
        print(*tile,flush=True)

