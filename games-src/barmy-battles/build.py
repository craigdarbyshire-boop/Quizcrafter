import re,os,subprocess
os.chdir(os.path.dirname(os.path.abspath(__file__)));R=lambda f:open(f).read()
sri=re.search(r"s\.integrity='([^']+)'",open('/home/claude/game/index.html').read()).group(1)
g=R('game_src.js').replace('//@@SOUND',R('sound.txt')).replace('//@@NET',R('net.txt').replace('@@SRI@@',sri))
h=R('page.html')
import base64
M=[('data:image/jpeg;base64,'+base64.b64encode(open(f'map{i}.jpg','rb').read()).decode()) if os.path.exists(f'map{i}.jpg') else '' for i in range(6)]
h=h.replace('/*MAPS*/',''.join(f'.m{i}{{background-image:url({u})}}' for i,u in enumerate(M)))
for k,v in {'CORE':R('core.js'),'TEX':R('tex.js'),'LOOK':R('look.js'),'FIGHT':R('fight.js'),'LINES':R('lines.js'),'GAME':g}.items():assert '@@'+k in h;h=h.replace('@@'+k,v,1)
open('index.html','w').write(h);print(len(h))
for i,s in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',h,re.S)):
    open('/tmp/s.js','w').write(s);r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode:print(i,r.stderr[:900])
