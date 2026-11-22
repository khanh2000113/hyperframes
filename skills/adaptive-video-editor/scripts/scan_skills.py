"""Read motion skill sources and fingerprint all files. Never modify sources."""
import argparse, hashlib, json, re
from pathlib import Path
from datetime import datetime, timezone

def scan(root):
    result=[]
    for d in sorted(Path(root).glob('motion-*')):
        if not d.is_dir() or not (d/'SKILL.md').is_file():
            continue
        md=(d/'SKILL.md').read_text(encoding='utf-8-sig')
        match=re.search(r'^name:\s*([^\n]+)',md,re.M)
        sections={m.group(1).strip():m.group(2).strip() for m in re.finditer(r'(?ms)^## ([^\n]+)\n(.*?)(?=^## |\Z)',md)}
        files={p.relative_to(d).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(d.rglob('*')) if p.is_file() and '__pycache__' not in p.parts}
        template=(d/'template.html').read_text(encoding='utf-8') if (d/'template.html').exists() else ''
        renderer=(d/'render.py').read_text(encoding='utf-8') if (d/'render.py').exists() else ''
        result.append({'id':match.group(1).strip().strip('"\'') if match else d.name,'directory':str(d.resolve()),'files':files,'sections':sections,'template_style_code':template.split('// ===== STYLE =====')[-1].split('// ---- shared harness foot')[0],'renderer_source':renderer,'missing':[n for n in ['SKILL.md','template.html','render.py','preview.jpg'] if n not in files]})
    return {'scanned_at':datetime.now(timezone.utc).isoformat(),'root':str(Path(root).resolve()),'count':len(result),'styles':result}

def main():
    a=argparse.ArgumentParser(description=__doc__)
    a.add_argument('--root',type=Path,default=Path(__file__).resolve().parents[2])
    a.add_argument('--out',type=Path)
    a.add_argument('--check',type=Path,help='Compare against an existing snapshot; exit 1 if stale')
    args=a.parse_args()
    now=scan(args.root)
    changes=[]
    if args.check:
        old=json.loads(args.check.read_text(encoding='utf-8'))
        before={s['id']:s['files'] for s in old['styles']}
        after={s['id']:s['files'] for s in now['styles']}
        changes=[n for n in sorted(before.keys()|after.keys()) if before.get(n)!=after.get(n)]
    if args.out:
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(now,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'count':now['count'],'changed':changes,'missing':{s['id']:s['missing'] for s in now['styles'] if s['missing']}},ensure_ascii=False))
    return int(bool(changes) or not now['styles'] or any(s['missing'] for s in now['styles']))

if __name__=='__main__':
    raise SystemExit(main())
