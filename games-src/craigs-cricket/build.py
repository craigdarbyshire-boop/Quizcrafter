import re,os,subprocess
os.chdir('/home/claude/cricket');R=lambda f:open(f).read();subprocess.run(['python3','mk3d.py'],check=True)
sri=re.search(r"s\.integrity='([^']+)'",open('/home/claude/game/index.html').read()).group(1)
const="const COL=['#e23d4b','#f7b500','#2b5fd9','#16935a'],DK=['#9d1f2c','#b57f00','#183c96','#0b6039'],LT=['#ffd9dc','#fff0c2','#d5e1ff','#cdf0de'];\nconst cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lp=(a,b,k)=>a+(b-a)*k;\n"
g=R('game_src.js').replace('//@@SOUND',R('p_sound.txt')).replace('//@@NET',R('p_net.txt').replace('@@SRI@@',sri)).replace('//@@CHAT',R('p_chat.txt').replace("'Good shot!','Unlucky','Fore!','Hurry up'","'Shot!','Howzat!','Unlucky','Hurry up'"))
h=R('page.html')
for k,v in {'CONST':const,'CORE':R('core.js'),'F3D':R('field3d.js'),'GAME':g}.items():assert '@@'+k in h;h=h.replace('@@'+k,v,1)
assert '@@' not in h.replace('//@@',''),'left over'
open('index.html','w').write(h);print(len(h))
for i,s in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',h,re.S)):
    open('/tmp/s.js','w').write(s);r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode:print(i,r.stderr[:900])
