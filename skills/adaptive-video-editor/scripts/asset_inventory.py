"""Initialize, register metadata and index assets without deleting/copying media."""
import argparse, hashlib, json
from pathlib import Path
from datetime import datetime, timezone, date

CATEGORIES='TEXTURES PHOTOS FOOTAGE ICONS VECTOR UI_ELEMENTS THREE_D PARTICLES OVERLAYS FONTS SFX MUSIC TRANSITIONS ANIMATION_PRESETS'.split()
REQUIRED='asset_id filename source_url author license license_status license_verification_date license_evidence attribution_requirement allowed_usage resolution format style_tags project_usage'.split()

def metadata_errors(m):
    errors=['missing '+k for k in REQUIRED if k not in m]
    for key in ['asset_id','filename','source_url','author','license','format']:
        if not isinstance(m.get(key),str) or not m[key].strip(): errors.append(key+' must be non-empty text')
    for key in ['allowed_usage','style_tags','project_usage']:
        if not isinstance(m.get(key),list): errors.append(key+' must be a list')
    if m.get('license_status') not in ['VERIFIED','LICENSE_UNVERIFIED']: errors.append('invalid license_status')
    if m.get('attribution_requirement') not in ['yes','no','unknown']: errors.append('invalid attribution_requirement')
    if m.get('license_status')=='VERIFIED':
        try: date.fromisoformat(m.get('license_verification_date') or '')
        except ValueError: errors.append('verified license needs ISO date')
        if not m.get('license_evidence') or not m.get('allowed_usage'): errors.append('verified license needs evidence and allowed usage')
        if m.get('attribution_requirement')=='unknown': errors.append('verified license needs attribution decision')
        if m.get('attribution_requirement')=='yes' and not m.get('attribution_text'): errors.append('required attribution text missing')
    return errors

def inventory(root,out,rehash=False):
    root=root.resolve(); out=out.resolve()
    if not root.is_dir(): raise ValueError('Library root does not exist')
    old={}
    if out.exists():
        old={r['path']:r for r in json.loads(out.read_text(encoding='utf-8')).get('assets',[])}
    rows=[]
    for f in sorted(root.rglob('*')):
        if not f.is_file() or f.resolve()==out or f.name.endswith('.asset.json') or f.name.startswith('.') or f.is_symlink(): continue
        s=f.stat(); rel=f.relative_to(root).as_posix(); prev=old.get(rel,{})
        digest=prev.get('sha256') if not rehash and prev.get('size')==s.st_size and prev.get('mtime_ns')==s.st_mtime_ns else None
        if not digest:
            h=hashlib.sha256()
            with f.open('rb') as stream:
                for chunk in iter(lambda:stream.read(1024*1024),b''): h.update(chunk)
            digest=h.hexdigest()
        side=f.with_name(f.name+'.asset.json'); m={}; errors=['MISSING_METADATA']
        if side.exists():
            try: m=json.loads(side.read_text(encoding='utf-8')); errors=metadata_errors(m)
            except (ValueError,TypeError) as e: errors=['INVALID_METADATA: '+str(e)]
        if m and m.get('filename')!=f.name: errors.append('metadata filename mismatch')
        rows.append({'path':rel,'size':s.st_size,'mtime_ns':s.st_mtime_ns,'sha256':digest,'metadata':m,'issues':errors})
    dup={}
    for field in ['sha256','source_url','asset_id','filename']:
        groups={}
        for r in rows:
            value=r['sha256'] if field=='sha256' else r['metadata'].get(field)
            if field=='filename': value=Path(r['path']).name.casefold()
            if value: groups.setdefault(value,[]).append(r['path'])
        dup[field]={k:v for k,v in groups.items() if len(v)>1}
    result={'root':str(root),'scanned_at':datetime.now(timezone.utc).isoformat(),'assets':rows,'duplicates':dup}
    out.parent.mkdir(parents=True,exist_ok=True); out.write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__); subs=p.add_subparsers(dest='command',required=True)
    init=subs.add_parser('init'); init.add_argument('root',type=Path)
    reg=subs.add_parser('register'); reg.add_argument('file',type=Path); reg.add_argument('metadata',type=Path)
    sc=subs.add_parser('scan'); sc.add_argument('root',type=Path); sc.add_argument('--out',type=Path,required=True); sc.add_argument('--rehash',action='store_true')
    a=p.parse_args()
    try:
        if a.command=='init':
            for c in CATEGORIES: (a.root/c).mkdir(parents=True,exist_ok=True)
            print(json.dumps({'root':str(a.root.resolve()),'categories':len(CATEGORIES)}))
        elif a.command=='register':
            if not a.file.is_file(): raise ValueError('Asset file missing')
            m=json.loads(a.metadata.read_text(encoding='utf-8')); errors=metadata_errors(m)
            if m.get('filename')!=a.file.name: errors.append('filename mismatch')
            if errors: raise ValueError('; '.join(errors))
            out=a.file.with_name(a.file.name+'.asset.json')
            with out.open('x',encoding='utf-8') as f: json.dump(m,f,ensure_ascii=False,indent=2)
            print(str(out))
        else:
            r=inventory(a.root,a.out,a.rehash)
            print(json.dumps({'count':len(r['assets']),'issues':sum(bool(x['issues']) for x in r['assets']),'duplicates':{k:len(v) for k,v in r['duplicates'].items()}}))
    except (ValueError,OSError,TypeError) as e: p.exit(2,str(e)+'\n')

if __name__=='__main__': main()
