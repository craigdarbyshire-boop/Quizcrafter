import re,os,subprocess
os.chdir('/home/claude/doodle');R=lambda f:open(f).read()
sri=re.search(r"s\.integrity='([^']+)'",open('/home/claude/game/index.html').read()).group(1)
g=R('game_src.js').replace('//@@SOUND',R('p_sound.txt')).replace('//@@NET',R('p_net.txt').replace('@@SRI@@',sri))
h=R('page.html').replace('@@WORDS',R('words.js'),1).replace('@@GAME',g,1)
open('index.html','w').write(h);print(len(h))
for i,s in enumerate(re.findall(r'<script[^>]*>(.*?)</script>',h,re.S)):
    open('/tmp/s.js','w').write(s);r=subprocess.run(['node','--check','/tmp/s.js'],capture_output=True,text=True)
    if r.returncode:print(i,r.stderr[:900])
