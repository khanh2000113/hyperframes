"""Extract stills/sample from an already rendered video. Does not author animation."""
import argparse, json, math, shutil, subprocess
from pathlib import Path

def run(cmd):
    return subprocess.run(cmd,check=True,capture_output=True,text=True,encoding='utf-8',errors='replace')

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('video',type=Path); p.add_argument('--out-dir',type=Path,required=True)
    p.add_argument('--times',nargs='+',type=float); p.add_argument('--sample-start',type=float); p.add_argument('--sample-duration',type=float,default=2)
    a=p.parse_args()
    if not shutil.which('ffmpeg') or not shutil.which('ffprobe'): p.exit(2,'Need ffmpeg and ffprobe on PATH\n')
    if not a.video.is_file(): p.exit(2,'Video missing\n')
    try:
        info=json.loads(run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(a.video)]).stdout)
        v=next(s for s in info['streams'] if s['codec_type']=='video')
        dur=float(v.get('duration',info['format']['duration']))
        fps=v.get('avg_frame_rate','30/1'); n,d=map(int,fps.split('/')); step=d/n
        times=a.times if a.times is not None else [0,dur*.1,dur*.4,dur*.8,max(0,dur-step)]
        if not times or any(not math.isfinite(t) or t<0 or t>=dur for t in times): raise ValueError('times must be finite and within video')
        if a.sample_start is not None and (not math.isfinite(a.sample_start) or a.sample_start<0 or not math.isfinite(a.sample_duration) or a.sample_duration<=0 or a.sample_start+a.sample_duration>dur): raise ValueError('sample outside video')
        # Dedicated fresh folder avoids silent overwrite of a prior good preview.
        a.out_dir.mkdir(parents=True,exist_ok=False)
        files=[]
        for i,t in enumerate(times):
            out=a.out_dir/f'frame_{i:02d}_{t:.3f}.png'
            run(['ffmpeg','-v','error','-n','-ss',str(t),'-i',str(a.video),'-frames:v','1',str(out)])
            if not out.is_file() or not out.stat().st_size: raise ValueError('No decoded frame at '+str(t))
            files.append(str(out.resolve()))
        if a.sample_start is not None:
            out=a.out_dir/'sample.mp4'
            run(['ffmpeg','-v','error','-n','-ss',str(a.sample_start),'-i',str(a.video),'-t',str(a.sample_duration),'-map','0:v:0','-map','0:a?','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac',str(out)])
            run(['ffmpeg','-v','error','-i',str(out),'-f','null','-'])
        report={'input':str(a.video.resolve()),'times':times,'frames':files,'sample':a.sample_start is not None,'method':'FFmpeg extraction from rendered input, not native Adobe animation render','stream':v}
        (a.out_dir/'preview.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
        print(json.dumps({'frames':len(files),'sample':report['sample'],'output':str(a.out_dir.resolve())}))
    except (ValueError,OSError,StopIteration,KeyError,subprocess.CalledProcessError) as e: p.exit(2,str(e)+'\n')

if __name__=='__main__': main()
