from pathlib import Path
import sys, json, copy, importlib.util, subprocess, hashlib, re, wave, base64, urllib.parse
from datetime import datetime
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
VAL_DIR=Path(__file__).resolve().parent
import tempfile
TEST=Path(tempfile.mkdtemp(prefix='adaptive-skill-test-'))
TEST.mkdir(exist_ok=True)
def load(name):
    sp=importlib.util.spec_from_file_location(name,ROOT/'scripts'/f'{name}.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m
selection=load('select_styles'); inventory=load('asset_inventory'); validation=load('validate_project'); scanner=load('scan_skills')
def save(path,obj): path.parent.mkdir(parents=True,exist_ok=True); path.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding='utf-8')
results=[]
def check(name,ok,detail=''):
    results.append({'test':name,'status':'PASS' if ok else 'FAIL','detail':detail})
    if not ok: print('FAIL',name,detail)

# Input ratings are editorial judgments of the brief against the read registry,
# not a topic-to-style lookup inside the engine. No expected winner IDs are asserted.
names=['halftone','glassmorphism','kinetic-type','neo-brutalism','wireframe-3d','ascii-art','holographic','pixel-art','comic-book','neon-glow','retro-vhs','blueprint','isometric','clay-3d','art-deco','particles','liquid-morph','bauhaus','gradient-mesh','split-flap']
cases=[
{'id':'ai-talking-head','brief':'AI có thay thế con người? Talking head 60–75s, người nói là trung tâm. Phân biệt tốc độ xử lý và trải nghiệm con người; reflective, nghiêm túc, có khoảng lặng. Có footage người nói và ảnh ký ức, native Premiere + AE, giữ toàn voice. Không UI dữ liệu giả hay chữ cho mọi câu.',
'vectors':[[4.5,4.5,4.5,4,4,4],[4,3.5,4,4,4,3.5],[3.5,2.5,4,3.5,5,4.5],[2.5,2,3.5,2.5,4,4],[3.5,3,3.5,3.5,3.5,3],[2.5,2,2.5,2,4,3],[2,2,3,2,3,2.5],[1,1,2.5,1,4,3],[2,1.5,3,2,4,4],[1.5,1.5,3,1.5,4,3],[2.5,3,3,2.5,4,3],[3,2.5,4,3,4,4],[3,3,4,3.5,4,3.5],[2.5,3,4,3,3,2.5],[1.5,2,3,1.5,3,3.5],[2,2.5,3,2.5,4,3],[2,2.5,2.5,2,3,2.5],[2,2,3.5,2.5,4,4],[2.5,4,3.5,3.5,5,4],[2,2,3.5,2,4,3.5]],
'story_check':'Primary nên hỗ trợ người nói và trải nghiệm con người; tool tech chỉ vào beat về khả năng AI. Ảnh ký ức phải giữ đọc/cảm xúc, không chạy UI lên mặt.',
'plan':[{'beat':'hook/question','visual':'người nói + câu hỏi ngắn, mô tả tác vụ AI bằng object có hành động','density':'moderate'}, {'beat':'human experience','visual':'ảnh ký ức và khoảng lặng; không giải thích cảm xúc bằng dashboard','density':'low'},{'beat':'payoff','visual':'con người chọn mục tiêu và chủ động sắp kết quả','density':'moderate'}]},
{'id':'gaming-mouse-review','brief':'Review chuột gaming 45s: footage sản phẩm và tay sử dụng, ảnh chính diện/cạnh, bảng specs đã xác minh. Năng lượng nhanh nhưng rõ. Minh họa grip, nút, cảm giác click; không dựng số benchmark không có. Premiere + AE native, sản phẩm chiếm spotlight.',
'vectors':[[3,3,4,3,4,4],[3.5,3,4,3.5,4,3.5],[4,4,4,4,5,4.5],[4.5,4.5,4.5,4,4,4],[4,3.5,4,4,2.5,3],[2.5,3,2.5,2.5,4,3],[2.5,3.5,3,2.5,3,2.5],[3.5,4,3.5,3,4,3],[3.5,4.5,4,3.5,4,4],[3,4,3,3,4,3],[2.5,3.5,3,2.5,4,3],[4,3.5,4.5,4,4,4],[4,4,4.5,4,3.5,3.5],[2.5,3,3.5,2.5,2.5,2.5],[1.5,2,3,1.5,3,3.5],[2,3,2.5,2.5,4,3],[2,3,2.5,2,3,2.5],[3,3.5,4,3.5,4,4],[2.5,3,3,3,5,4],[2.5,3,3.5,2.5,4,3.5]],
'story_check':'Primary giữ hero footage và feature callouts. Blueprint có lý do cho cấu tạo thật; Pixel không tự thắng chỉ vì chữ gaming. Điểm asset thấp của wireframe phản ánh chưa có model chuột đúng.',
'plan':[{'beat':'product hero','visual':'ảnh/footage chuột thật + đường silhouette, một feature có bằng chứng','density':'moderate'},{'beat':'grip/click','visual':'tay và nút bấm thật, callout tracking theo sản phẩm','density':'moderate'},{'beat':'verdict','visual':'so sánh điểm mạnh/yếu đã nói, một câu kết có hold','density':'low'}]},
{'id':'vietnamese-culture-documentary','brief':'Một câu chuyện văn hóa Việt Nam: ký ức làng nghề, người thợ cao tuổi và bàn giao kỹ năng cho con cháu. Documentary tôn trọng văn hóa, chậm, dựa ảnh/footage gốc, không bịa thời gian hay địa điểm. Dùng caption tối giản có dấu Việt, nhiều khoảng nghỉ. Premiere + AE native.',
'vectors':[[4.5,4.5,4.5,4.5,4.5,4],[1.5,1.5,3.5,2,3.5,3.5],[2.5,2,4,3,5,4.5],[1.5,1,3,1.5,3.5,4],[1.5,1,3,1.5,2.5,3],[1,1,2,1,3.5,3],[1,1.5,2.5,1,3,2.5],[1,1,2.5,1,3.5,3],[1.5,1.5,3,1.5,3.5,4],[1,1,2.5,1,3,3],[2.5,3,3,2.5,4,3],[2.5,2.5,4,3,3.5,4],[2,2,3.5,2.5,3,3.5],[1.5,2,3,1.5,2.5,2.5],[2,2.5,3.5,2,3,3.5],[1.5,2.5,3,2,3.5,3],[1,1.5,2.5,1.5,3,2.5],[2,2,3.5,2.5,3.5,4],[2.5,3.5,3.5,3,4.5,4],[1.5,1.5,3,1.5,3,3.5]],
'story_check':'Ảnh/thợ thật dẫn chuyện, paper treatment nhẹ có thể hợp ký ức nhưng không biến thành collage giật. Retro VHS synthwave không đúng archive Việt Nam chỉ vì nostalgia. Gốc halftone chỉ có sphere/torus, cần native adaptation riêng.',
'plan':[{'beat':'place/person','visual':'footage thợ và không gian có xuất xứ, caption địa điểm đã kiểm','density':'low'},{'beat':'process','visual':'cận tay và nguyên liệu, sơ đồ chỉ khi giải thích cần thiết','density':'low'},{'beat':'passing knowledge','visual':'tương tác giữa thế hệ, giữ âm môi trường và khoảng nghỉ','density':'low'}]}]
scan=json.loads((ROOT/'references/skill-scan.json').read_text(encoding='utf-8'))
contracts={s['id']:s['sections'].get('Style contract (keep these to stay on-style)','') for s in scan['styles']}
case_results=[]
for case in cases:
    candidates=[]
    for n,values in zip(names,case['vectors']):
        sid='motion-'+n; ratings=dict(zip(selection.WEIGHTS,values))
        evidence={
          'content':f'Đối chiếu beat trong brief với chức năng {sid}; rating {ratings["content"]}/5. '+case['story_check'],
          'emotion':f'Material/motion contract {contracts[sid].splitlines()[0]} đối chiếu tone được nêu trong brief; {ratings["emotion"]}/5.',
          'clarity':f'Footage/subject vẫn ưu tiên; cần giảm mật độ và review glyphs. Khả năng hierarchy/legibility của style: {ratings["clarity"]}/5.',
          'compatibility':f'Đánh giá primary fit với footage, palette và nhịp trong brief: {ratings["compatibility"]}/5; chưa phải pairing score.',
          'assets':f'Đánh giá tài nguyên nêu trong brief và nhu cầu thêm model/font: {ratings["assets"]}/5; không giả định stock mới đã có quyền.',
          'feasibility':f'Template gốc Canvas chỉ dùng làm style reference vì native Adobe constraint; mức công port ước tính {ratings["feasibility"]}/5, không phải render benchmark.'}
        candidates.append({'id':sid,'eligible':True,'ratings':ratings,'evidence':evidence})
    inp={'brief':case['brief'],'candidates':candidates}
    out=selection.rank(inp)
    save(TEST/'cases'/f'{case["id"]}.input.json',inp); save(TEST/'cases'/f'{case["id"]}.ranking.json',out)
    save(VAL_DIR/'cases'/f'{case["id"]}.input.json',inp); save(VAL_DIR/'cases'/f'{case["id"]}.ranking.json',out)
    check(case['id']+' weighted arithmetic',all(abs(r['score']-sum(r['ratings'][a]*w/5*100 for a,w in selection.WEIGHTS.items()))<1e-5 for r in out['ranking']))
    check(case['id']+' all20 judged',len(out['ranking'])==20 and all(all(r['evidence'][a] for a in selection.WEIGHTS) for r in out['ranking']))
    changed=copy.deepcopy(inp); top=out['top_candidate']; row=next(c for c in changed['candidates'] if c['id']==top); row['eligible']=False; row['exclusion']='Unavailable under current native production constraint'
    alternative=selection.rank(changed)
    check(case['id']+' feasibility exclusion',alternative['top_candidate']!=top)
    shifted=copy.deepcopy(inp)
    for c in shifted['candidates']: c['ratings']['emotion']=5-c['ratings']['emotion']; c['evidence']['emotion']='Sensitivity test: opposite emotional target, not actual production rating.'
    shifted_out=selection.rank(shifted)
    check(case['id']+' emotion sensitivity',any(a['score']!=next(b for b in shifted_out['ranking'] if b['id']==a['id'])['score'] for a in out['ranking']))
    case_results.append({'id':case['id'],'top3':[(r['id'],r['score']) for r in out['ranking'][:3]],'fallback_after_exclusion':alternative['top_candidate'],'story_check':case['story_check'],'plan':case['plan'],'limitation':'Offline editor-supplied rating exercise. No full video generated, no independent model behavioral evaluation.'})
check('different content produces different rank order',len({tuple(r[0] for r in c['top3']) for c in case_results})==3)
bad=copy.deepcopy(inp); bad['candidates'][0]['ratings']['emotion']=float('nan')
try: selection.rank(bad); ok=False
except ValueError: ok=True
check('reject nonfinite rating',ok)
bad=copy.deepcopy(inp); bad['candidates'][0]['evidence']['content']=''
try: selection.rank(bad); ok=False
except ValueError: ok=True
check('reject missing evidence',ok)

# Real asset duplicates and invalid metadata. Only synthetic test text, no stock copied.
lib=TEST/'asset-library'; (lib/'ICONS').mkdir(parents=True,exist_ok=True)
(lib/'ICONS/a.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg"/>',encoding='utf-8')
(lib/'ICONS/b.svg').write_bytes((lib/'ICONS/a.svg').read_bytes())
m={'asset_id':'fixture-svg','filename':'a.svg','source_url':'local:test-fixture','author':'validation fixture','license':'Authored test graphic','license_status':'VERIFIED','license_verification_date':'2026-10-23','license_evidence':'authored within isolated test','attribution_requirement':'no','attribution_text':'','allowed_usage':['commercial_video'],'resolution':None,'format':'svg','style_tags':['test'],'project_usage':['validation']}
save(lib/'ICONS/a.svg.asset.json',m)
idx=inventory.inventory(lib,TEST/'asset-index.json')
check('detect duplicate by checksum',len(idx['duplicates']['sha256'])==1)
check('flag missing asset metadata',any('MISSING_METADATA' in r['issues'] for r in idx['assets']))
check('verified metadata schema',not inventory.metadata_errors(m))
bad=copy.deepcopy(m); bad['license_evidence']=''; check('verified license without evidence rejected',bool(inventory.metadata_errors(bad)))
idx2=inventory.inventory(lib,TEST/'asset-index.json'); check('cached inventory stable',idx['assets']==idx2['assets'])

# Timeline and render workflow checks:
# 1) Self-contained render workflow (Playwright + Chromium + FFmpeg + WAV source + render_preview.py + validate_project.py)
# 2) Existing Adobe export probe/decode if E:\test\AI_V03_EDITABLE_17s.mp4 is present.
wav_path = TEST / 'synthetic_voice.wav'
fps_val = 30
dur_sec = 1.0
num_frames = 30
sr = 48000
with wave.open(str(wav_path), 'wb') as wf:
    wf.setnchannels(1)
    wf.setsampwidth(2)
    wf.setframerate(sr)
    wf.writeframes(b'\x00\x00' * int(sr * dur_sec))

rendered_mp4 = TEST / 'rendered_smoke.mp4'
chrome_candidates = [
    Path(r'C:\Users\Computer\AppData\Local\ms-playwright\chromium-1208\chrome-win64\chrome.exe'),
    Path(r'C:\Program Files\Google\Chrome\Application\chrome.exe'),
]
chrome_exe = next((p for p in chrome_candidates if p.is_file()), None)
tpl_url = (ROOT.parent / 'motion-kinetic-type' / 'template.html').resolve().as_uri() + '?' + urllib.parse.urlencode({
    'render': '1', 'w': 540, 'h': 960, 'dur': dur_sec, 'text': 'AI STORY', 'sub': 'CHECK'
})
with sync_playwright() as pw:
    launch_kwargs = {'args': ['--disable-gpu-vsync']}
    if chrome_exe:
        launch_kwargs['executable_path'] = str(chrome_exe)
    br = pw.chromium.launch(**launch_kwargs)
    pg = br.new_page(viewport={'width': 540, 'height': 960})
    pg.goto(tpl_url)
    pg.wait_for_function('typeof window.renderFrame === "function"', timeout=15000)
    grab = "([t,f])=>{renderFrame(t);return document.getElementById('c').toDataURL(f,0.95)}"
    cmd = [
        'ffmpeg', '-y', '-loglevel', 'error',
        '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', str(fps_val), '-i', '-',
        '-i', str(wav_path), '-map', '0:v:0', '-map', '1:a:0',
        '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', '20', '-pix_fmt', 'yuv420p',
        '-c:a', 'aac', '-b:a', '128k', '-frames:v', str(num_frames),
        str(rendered_mp4)
    ]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(num_frames):
        d = pg.evaluate(grab, [i / fps_val, 'image/jpeg'])
        ff.stdin.write(base64.b64decode(d.split(',', 1)[1]))
    ff.stdin.close()
    rc = ff.wait()
    br.close()
check('playwright template render workflow', rc == 0 and rendered_mp4.is_file() and rendered_mp4.stat().st_size > 0)

preview_dir = TEST / 'previews'
p_prev = subprocess.run([
    sys.executable, str(ROOT / 'scripts/render_preview.py'),
    str(rendered_mp4), '--out-dir', str(preview_dir),
    '--times', '0.0', '0.3', '0.7', '--sample-start', '0.1', '--sample-duration', '0.5'
], capture_output=True, text=True)
check('render_preview extracts stills and sample clip', p_prev.returncode == 0 and (preview_dir / 'sample.mp4').is_file())

manifest={'schema_version':1,'fps':'30','width':540,'height':960,'duration_frames':30,'commercial':False,'audio_required':True,'sources':[{'id':'voice','path':str(wav_path),'duration_seconds':1.0,'preserve_full':True,'segments':[{'source_in':0,'source_out':1.0,'timeline_start':0,'timeline_end':1.0}]}],'scenes':[{'id':'whole','start_frame':0,'end_frame':30}],'assets':[],'required_project_kinds':[],'deliverables':[{'kind':'video','path':str(rendered_mp4),'required':True}],'final_video':str(rendered_mp4),'offline_assets':None,'missing_fonts':None,'reviews':{}}
save(TEST/'project-valid-technical.json',manifest)
valid=validation.validate(manifest,TEST,probe=True,decode=True)
save(TEST/'video-technical-result.json',valid)
save(VAL_DIR/'video-technical-result.json',valid)
check('real video probe and full decode',valid['status']=='PASS',valid['errors'])
check('technical pass does not imply human QC',bool(valid['warnings']))
bad=copy.deepcopy(manifest); bad['scenes'][0]['end_frame']=29
check('reject scene tail gap',validation.validate(bad,TEST)['status']=='FAIL')
bad=copy.deepcopy(manifest); bad['sources'][0]['segments'][0]['source_out']=0.5
check('reject trimmed source ending',validation.validate(bad,TEST)['status']=='FAIL')
bad=copy.deepcopy(manifest); bad['sources'][0]['segments'][0]['timeline_end']=0.5
check('reject retimed voice',validation.validate(bad,TEST)['status']=='FAIL')
bad=copy.deepcopy(manifest); bad['commercial']=True; bad['assets']=[{'id':'unverified','path':str(lib/'ICONS/a.svg'),'used':True,'license_status':'LICENSE_UNVERIFIED'}]
check('block unverified commercial asset',validation.validate(bad,TEST)['status']=='FAIL')
bad=copy.deepcopy(manifest); bad['required_project_kinds']=['premiere','after-effects']
check('reject omitted editable project',validation.validate(bad,TEST)['status']=='FAIL')
check('completion blocks unreviewed final',validation.validate(manifest,TEST,completion=True)['status']=='FAIL')
check('manifest template intentionally incomplete',validation.validate(json.loads((ROOT/'assets/project-templates/project-manifest.json').read_text(encoding='utf-8')),ROOT)['status']=='FAIL')

existing_adobe = Path(r'E:\test\AI_V03_EDITABLE_17s.mp4')
if existing_adobe.is_file():
    adobe_manifest = {'schema_version':1,'fps':'30','width':1080,'height':1920,'duration_frames':517,'commercial':False,'audio_required':True,'sources':[],'scenes':[{'id':'v03','start_frame':0,'end_frame':517}],'assets':[],'required_project_kinds':[],'deliverables':[{'kind':'video','path':str(existing_adobe),'required':True}],'final_video':str(existing_adobe),'offline_assets':None,'missing_fonts':None,'reviews':{}}
    adobe_valid = validation.validate(adobe_manifest, TEST, probe=True, decode=True)
    check('existing Adobe V03 export probe and decode', adobe_valid['status']=='PASS', adobe_valid['errors'])

# Snapshot and skill links.
current=scanner.scan(ROOT.parent)
check('all20 complete source entries',current['count']==20 and not any(s['missing'] for s in current['styles']))
check('no source skill changed',all(a['files']==b['files'] for a,b in zip(current['styles'],scan['styles'])))
broken=[]
for p in ROOT.rglob('*.md'):
    for dest in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
        if '://' in dest or dest.startswith('#'): continue
        path=(p.parent/dest.split('#')[0])
        if not path.exists(): broken.append(str(path))
check('all markdown local references resolve',not broken,broken)
mat=json.loads((ROOT/'references/compatibility.json').read_text(encoding='utf-8'))
check('matrix20x20 symmetric',len(mat)==20 and all(len(row)==20 and all(mat[a][b]==mat[b][a] for b in mat) for a,row in mat.items()))
# CLI entrypoints and meaningful failure behavior.
for name in ['scan_skills','select_styles','asset_inventory','render_preview','validate_project']:
    p=subprocess.run([sys.executable,str(ROOT/'scripts'/f'{name}.py'),'--help'],capture_output=True,text=True)
    check(name+' CLI help',p.returncode==0 and 'usage:' in p.stdout)
regfile=lib/'ICONS/c.svg'; regfile.write_text('<svg/>',encoding='utf-8')
regmeta=copy.deepcopy(m); regmeta['asset_id']='fixture-c'; regmeta['filename']='c.svg'; regmeta['source_url']='local:fixture-c'
save(TEST/'c-meta.json',regmeta)
side=regfile.with_name(regfile.name+'.asset.json')
if side.exists() and side.resolve().is_relative_to(TEST.resolve()): side.unlink()
p=subprocess.run([sys.executable,str(ROOT/'scripts/asset_inventory.py'),'register',str(regfile),str(TEST/'c-meta.json')],capture_output=True,text=True)
check('register CLI creates metadata',p.returncode==0 and side.is_file())
p=subprocess.run([sys.executable,str(ROOT/'scripts/asset_inventory.py'),'register',str(regfile),str(TEST/'c-meta.json')],capture_output=True,text=True)
check('register refuses overwrite',p.returncode!=0)
isolated=TEST/'scan-fixture'; ds=isolated/'motion-fixture'; ds.mkdir(parents=True,exist_ok=True)
for name,content in [('SKILL.md','---\nname: motion-fixture\ndescription: fixture\n---\n## Motion\nMove'),('template.html','test'),('render.py','# test'),('preview.jpg','test-only')]: (ds/name).write_text(content,encoding='utf-8')
save(TEST/'scan-before.json',scanner.scan(isolated)); (ds/'template.html').write_text('changed',encoding='utf-8')
p=subprocess.run([sys.executable,str(ROOT/'scripts/scan_skills.py'),'--root',str(isolated),'--check',str(TEST/'scan-before.json')],capture_output=True,text=True)
check('scan CLI flags stale fingerprint',p.returncode==1 and 'motion-fixture' in p.stdout)
old=inventory.inventory(lib,TEST/'asset-index.json'); before=next(r['sha256'] for r in old['assets'] if r['path']=='ICONS/c.svg')
regfile.write_text('<svg>changed content</svg>',encoding='utf-8'); changed=inventory.inventory(lib,TEST/'asset-index.json')
check('inventory invalidates changed asset',before!=next(r['sha256'] for r in changed['assets'] if r['path']=='ICONS/c.svg'))
summary={'cases':case_results,'checks':results,'passed':sum(r['status']=='PASS' for r in results),'failed':sum(r['status']=='FAIL' for r in results)}
save(TEST/'test-results.json',summary)
save(VAL_DIR/'test-results.json',summary)
print(json.dumps({'passed':summary['passed'],'failed':summary['failed'],'case_top3':[{c['id']:c['top3']} for c in case_results]},ensure_ascii=False))
raise SystemExit(int(any(r['status']=='FAIL' for r in results)))
