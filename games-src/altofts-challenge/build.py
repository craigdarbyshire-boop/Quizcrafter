import re,os,subprocess
os.chdir('/home/claude/cricket');R=lambda f:open(f).read();subprocess.run(['python3','mk3d.py'],check=True)
const="const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,k)=>a+(b-a)*k;\n"
g=R('game_src.js').replace('//@@SOUND',R('sound.txt'))
h=R('page.html')
for k,v in {'CONST':const,'CORE':R('core.js'),'F3D':R('field3d.js'),'GAME':g}.items():assert '@@'+k in h;h=h.replace('@@'+k,v,1)
assert '@@' not in h.replace('//@@',''),'left over'
open('index.html','w').write(h);print(len(h))
for i,s in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',h,re.S)):
    open('/tmp/s.js','w').write(s);r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode:print(i,r.stderr[:900])
