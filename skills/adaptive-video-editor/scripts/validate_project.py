"""Validate manifest invariants and actual video metadata/decode, not artistic quality."""
import argparse, json, math, subprocess
from datetime import date
from fractions import Fraction
from pathlib import Path

REVIEW_KEYS=['storytelling','visual','motion','typography','audio','native_projects']

def validate(m,base,probe=False,decode=False,completion=False):
    errors=[]; warnings=[]; actual=None
    def check(ok,message):
        if not ok: errors.append(message)
    def file(value): return (base/str(value)).resolve() if value else None
    fps=Fraction(str(m.get('fps','0')))
    check(fps>0,'fps must be positive')
    total=m.get('duration_frames',0)
    check(type(total) is int and total>0,'duration_frames must be a positive integer')
    for k in ['width','height']: check(type(m.get(k)) is int and m[k]>0,k+' must be positive integer')
    scenes=m.get('scenes',[]); check(bool(scenes),'No scene coverage')
    last=0; ids=set()
    for s in scenes:
        sid=s.get('id'); start=s.get('start_frame'); end=s.get('end_frame')
        check(bool(sid) and sid not in ids,'Scene IDs missing/duplicated'); ids.add(sid)
        check(type(start) is int and type(end) is int and start==last and end>start,'Scene gap/overlap or invalid span: '+str(sid))
        last=end
    check(last==total,'Scene coverage does not end at duration_frames')
    output_seconds=float(Fraction(total,1)/fps) if fps>0 and type(total) is int else 0
    for s in m.get('sources',[]):
        src=file(s.get('path')); check(src is not None and src.is_file(),'Missing source: '+str(s.get('id')))
        duration=float(s.get('duration_seconds',0)); check(math.isfinite(duration) and duration>0,'Invalid source duration')
        if (probe or decode or completion) and src is not None and src.is_file():
            raw=subprocess.run(['ffprobe','-v','error','-show_format','-of','json',str(src)],capture_output=True,text=True,check=True)
            measured=float(json.loads(raw.stdout)['format']['duration'])
            # MP3 container durations may include encoder padding; PCM sources can
            # provide sample-accurate timing. A wider discrepancy needs a documented
            # corrected source, not quietly trusting a declared shorter duration.
            check(abs(measured-duration)<=.05,'Declared source duration differs from measured: '+str(s.get('id')))
        if not s.get('preserve_full'): continue
        sp=0.; tp=0.; segs=s.get('segments',[]); check(bool(segs),'Missing full-source mapping')
        for seg in segs:
            a,b,t,u=[float(seg[k]) for k in ['source_in','source_out','timeline_start','timeline_end']]
            check(all(math.isfinite(x) for x in [a,b,t,u]) and abs(a-sp)<=.001 and abs(t-tp)<=.001 and b>a and u>t and abs((b-a)-(u-t))<=.001,'Full-source mapping gap/cut/retime')
            sp=b; tp=u
        check(abs(sp-duration)<=.001,'Source ending truncated or extended')
        check(tp<=output_seconds+.001,'Output truncates mapped source tail')
    seen=set()
    for a in m.get('assets',[]):
        check(bool(a.get('id')) and a.get('id') not in seen,'Asset ID missing/duplicate'); seen.add(a.get('id'))
        if not a.get('used'): continue
        path=file(a.get('path')); check(path is not None and path.is_file(),'Missing used asset '+str(a.get('id')))
        if m.get('commercial'):
            check(a.get('license_status')=='VERIFIED','Unverified commercial asset '+str(a.get('id')))
            check('commercial_video' in a.get('allowed_usage',[]),'Commercial video usage not permitted '+str(a.get('id')))
            try: date.fromisoformat(a.get('license_verification_date') or '')
            except ValueError: errors.append('Missing license verification date '+str(a.get('id')))
            check(bool(a.get('license_evidence')),'Missing license evidence '+str(a.get('id')))
            check(a.get('attribution_requirement') in ['yes','no'],'Unknown attribution '+str(a.get('id')))
            if a.get('attribution_requirement')=='yes': check(bool(a.get('attribution_text')),'Missing attribution text')
    kinds=set()
    for d in m.get('deliverables',[]):
        path=file(d.get('path')); kind=d.get('kind'); kinds.add(kind)
        if d.get('required',True): check(path is not None and path.is_file() and path.stat().st_size>0,'Missing/empty deliverable '+str(d.get('path')))
        suffix={'premiere':'.prproj','after-effects':'.aep'}.get(kind)
        if suffix: check(path is not None and path.suffix.lower()==suffix,'Wrong native project extension')
    for kind in m.get('required_project_kinds',[]): check(kind in kinds,'Required project omitted: '+kind)
    for key in ['offline_assets','missing_fonts']:
        if m.get(key) is None:
            (errors if completion else warnings).append(key+' audit NOT_TESTED')
        else: check(m[key]==[],key+' unresolved')
    for key in REVIEW_KEYS:
        review=m.get('reviews',{}).get(key,{})
        if review.get('status')!='PASS' or not review.get('evidence'):
            (errors if completion else warnings).append(key+' review not evidenced PASS')
    final=file(m.get('final_video'))
    if probe or decode or completion:
        check(final is not None and final.is_file(),'Final video missing')
        if final is not None and final.is_file():
            raw=subprocess.run(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(final)],capture_output=True,text=True,check=True)
            actual=json.loads(raw.stdout); vids=[s for s in actual['streams'] if s['codec_type']=='video']; aud=[s for s in actual['streams'] if s['codec_type']=='audio']
            check(bool(vids),'No video stream')
            if vids:
                v=vids[0]; check(v.get('width')==m['width'] and v.get('height')==m['height'],'Resolution mismatch')
                check(Fraction(v.get('avg_frame_rate','0'))==fps,'Frame rate mismatch')
                dur=float(v.get('duration',actual['format']['duration']))
                check(abs(dur-output_seconds)<=float(1/fps)+.001,'Video duration mismatch')
                if v.get('nb_frames','N/A')!='N/A': check(int(v['nb_frames'])==total,'Frame count mismatch')
            if m.get('audio_required'): check(bool(aud),'Required audio missing')
            if decode or completion:
                proc=subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(final),'-f','null','-'],capture_output=True,text=True)
                check(proc.returncode==0 and not proc.stderr.strip(),'Decode failure: '+proc.stderr[:500])
    return {'status':'FAIL' if errors else 'PASS','errors':errors,'warnings':warnings,'actual':actual,'scope':'Technical/declarative checks only; native project validity and artistic/license judgments need evidenced reviews.'}

def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('manifest',type=Path)
    p.add_argument('--probe',action='store_true'); p.add_argument('--decode',action='store_true'); p.add_argument('--completion',action='store_true'); p.add_argument('--out',type=Path)
    a=p.parse_args()
    try: result=validate(json.loads(a.manifest.read_text(encoding='utf-8')),a.manifest.resolve().parent,a.probe,a.decode,a.completion)
    except (ValueError,TypeError,KeyError,OSError,subprocess.CalledProcessError) as e: result={'status':'FAIL','errors':['Invalid manifest or tool failure: '+str(e)],'warnings':[]}
    text=json.dumps(result,ensure_ascii=False,indent=2)
    if a.out: a.out.parent.mkdir(parents=True,exist_ok=True); a.out.write_text(text,encoding='utf-8')
    print(text); return int(result['status']!='PASS')

if __name__=='__main__': raise SystemExit(main())
