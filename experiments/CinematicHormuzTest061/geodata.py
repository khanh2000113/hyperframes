"""Pack Natural Earth land masks and Mapzen Terrarium elevation into render assets."""
import base64
from hashlib import sha256
import json
from pathlib import Path
import struct
import subprocess
import zlib

import numpy as np

ROOT = Path(__file__).resolve().parent
C = ROOT / "work"
BOUNDS = [51,22,62,31]

def raster_mask(file, bounds, w, h):
    west,south,east,north = bounds
    mask = np.zeros((h,w),np.uint8)
    source = json.loads(file.read_text(encoding="utf-8"))
    for item in source["features"]:
        geom = item["geometry"]
        polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for poly in polys:
            for ring_i, ring in enumerate(poly):
                coords = np.asarray(ring,np.float64)
                if coords[:,0].max()<west or coords[:,0].min()>east or coords[:,1].max()<south or coords[:,1].min()>north:
                    continue
                xx = (coords[:,0]-west)*w/(east-west)
                yy = (north-coords[:,1])*h/(north-south)
                left,right = xx[:-1],xx[1:]
                low,high = yy[:-1],yy[1:]
                for row in range(max(0,int(yy.min())),min(h,int(yy.max())+1)):
                    sel = (low>row+.5)!=(high>row+.5)
                    cross = np.sort(left[sel]+(right[sel]-left[sel])*(row+.5-low[sel])/(high[sel]-low[sel]))
                    for j in range(0,len(cross)-1,2):
                        a,b = np.clip(np.ceil(cross[j:j+2]-.5).astype(int),0,w)
                        mask[row,a:b]=255 if ring_i==0 else 0
    return mask

def terrarium(z,xs,ys):
    atlas=np.zeros((256*len(ys),256*len(xs)),np.float32)
    for xi,x in enumerate(xs):
        for yi,y in enumerate(ys):
            src=C/"tiles"/f"{z}-{x}-{y}.png"
            raw=subprocess.check_output(["ffmpeg","-v","error","-i",str(src),"-frames:v","1","-threads","1","-f","rawvideo","-pix_fmt","rgb24","pipe:1"])
            rgb=np.frombuffer(raw,dtype=np.uint8).astype(np.float32).reshape(256,256,3)
            atlas[yi*256:(yi+1)*256,xi*256:(xi+1)*256]=rgb[:,:,0]*256+rgb[:,:,1]+rgb[:,:,2]/256-32768
    def sample(bounds,w,h):
        west,south,east,north=bounds
        lat=np.linspace(north,south,h)
        lon=np.linspace(west,east,w)
        u=np.clip((2**z*(lon+180)/360-xs[0])*256,0,atlas.shape[1]-1.001)
        v=np.clip((2**z*(1-np.arcsinh(np.tan(np.radians(np.clip(lat,-85,85))))/np.pi)/2-ys[0])*256,0,atlas.shape[0]-1.001)
        x=np.floor(u).astype(int); y=np.floor(v).astype(int)
        frac_x=u-x; frac_y=(v-y)[:,None]
        hi=atlas[y[:,None],x]*(1-frac_x)+atlas[y[:,None],x+1]*frac_x
        lo=atlas[y[:,None]+1,x]*(1-frac_x)+atlas[y[:,None]+1,x+1]*frac_x
        return hi*(1-frac_y)+lo*frac_y
    return sample

def png(a):
    """Write an RGB asset without an image package or compression metadata."""
    header=b"\x89PNG\r\n\x1a\n"
    def chunk(name,data):
        return struct.pack(">I",len(data))+name+data+struct.pack(">I",zlib.crc32(name+data))
    h,w,_=a.shape
    raw=zlib.compress(b"".join(b"\0"+row.tobytes() for row in a),9)
    return header+chunk(b"IHDR",struct.pack(">IIBBBBB",w,h,8,2,0,0,0))+chunk(b"IDAT",raw)+chunk(b"IEND",b"")

def b64(data):
    return base64.b64encode(data).decode("ascii")

global_h=terrarium(2,range(4),range(4))
region_h=terrarium(7,range(82,87),range(52,57))
world=[-180,-90,180,90]
a=raster_mask(C/"ne_110m_land.geojson",world,1536,768)
b=raster_mask(C/"ne_10m_land.geojson",BOUNDS,1536,1256)
ha=global_h(world,1536,768)
hb=region_h(BOUNDS,1536,1256)
q=np.clip(np.maximum(0,ha)*.041,0,255).astype(np.uint8)
r=np.clip(np.maximum(0,hb)*.080,0,255).astype(np.uint8)
adj=np.clip(-hb*.19,0,255).astype(np.uint8)
g=np.clip(-ha*.03,0,255).astype(np.uint8)
world_png=png(np.stack((a,q,g),axis=2)); region_png=png(np.stack((b,r,adj),axis=2))
raw=region_h(BOUNDS,361,301)
m=raster_mask(C/"ne_10m_land.geojson",BOUNDS,361,301)>127
heights=np.where(m,np.maximum(1,raw),0).round().astype("<i2").tobytes()
out=ROOT/"assets/atlas.mjs"
out.write_text("/* Packed by geodata.py. See geographic_sources.md for provenance. */\n"+
               f"export const worldPNG = '{b64(world_png)}';\n"+
               f"export const regionPNG = '{b64(region_png)}';\n"+
               f"export const heightData = '{b64(heights)}';\n",encoding="utf-8")
print("Packed asset",out.stat().st_size,"bytes",sha256(out.read_bytes()).hexdigest())
def land(lon,lat):
    return bool(b[int((31-lat)*1256/9),int((lon-51)*1536/11)])
for lon in [56.35,56.4,56.45,56.50,56.55,56.60,56.65,56.70]:
    seg=[round(26.25+i*.005,3) for i in range(141) if land(lon,26.25+i*.005)]
    print(lon, [v for i,v in enumerate(seg) if i==0 or i==len(seg)-1 or round(v-seg[i-1],3)>.005 or round(seg[i+1]-v,3)>.005])

