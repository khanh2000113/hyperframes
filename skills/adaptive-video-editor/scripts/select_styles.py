"""Rank evidence-backed ratings; semantic judgments must come from the editor."""
import argparse, json, math
from pathlib import Path

WEIGHTS={'content':.30,'emotion':.20,'clarity':.20,'compatibility':.15,'assets':.10,'feasibility':.05}

def rank(data):
    if not str(data.get('brief','')).strip() or not data.get('candidates'):
        raise ValueError('brief and non-empty candidates are required')
    rows=[]; seen=set()
    for c in data['candidates']:
        if not c.get('id') or c['id'] in seen:
            raise ValueError('Candidate IDs must be present and unique')
        seen.add(c['id'])
        if type(c.get('eligible')) is not bool:
            raise ValueError('eligible must be an explicit boolean')
        if not c['eligible'] and not str(c.get('exclusion','')).strip():
            raise ValueError('Excluded candidate needs an explanation')
        contributions={}
        for axis,weight in WEIGHTS.items():
            value=c.get('ratings',{}).get(axis)
            if isinstance(value,bool) or not isinstance(value,(float,int)) or not math.isfinite(value) or not 0<=value<=5:
                raise ValueError(f'{c["id"]}: {axis} must be finite 0..5')
            if not str(c.get('evidence',{}).get(axis,'')).strip():
                raise ValueError(f'{c["id"]}: missing evidence for {axis}')
            contributions[axis]=round(weight*value/5*100,6)
        rows.append({**c,'score':round(sum(contributions.values()),6),'contributions':contributions})
    rows.sort(key=lambda c:(not c['eligible'],-c['score'],c['id']))
    eligible=[r for r in rows if r['eligible']]
    return {'brief':data['brief'],'weights':WEIGHTS,'ranking':rows,'top_candidate':eligible[0]['id'] if eligible else None,'tied_top':[r['id'] for r in eligible if abs(r['score']-eligible[0]['score'])<1e-6] if eligible else [],'note':'Ratings are editor judgments, not automatic content understanding. Re-score compatibility and justify any support/accent.'}

def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('input',type=Path); p.add_argument('--out',type=Path)
    a=p.parse_args()
    try: result=rank(json.loads(a.input.read_text(encoding='utf-8')))
    except (ValueError,KeyError,TypeError) as e: p.exit(2,str(e)+'\n')
    text=json.dumps(result,ensure_ascii=False,indent=2)
    if a.out: a.out.parent.mkdir(parents=True,exist_ok=True); a.out.write_text(text,encoding='utf-8')
    else: print(text)

if __name__=='__main__': main()
