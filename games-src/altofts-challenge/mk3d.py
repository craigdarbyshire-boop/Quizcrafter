D='/home/claude/cricket/';R=lambda f:open(D+f).read()
b=open('/home/claude/golf/g_b.js').read();i=b.index('function burst(');j=b.index('\n',b.index('function parts('))
s=(R('world.js')+R('people.js')+R('stroke.js')+R('play.js')).replace('//@@KIT',R('kit.js')).replace('//@@ENV',R('env.js')).replace('//@@BURST',b[i:j]).replace('if(calm)return;for(let i=0;i<n','if(calm&&n>12)return;for(let i=0;i<n')
open(D+'field3d.js','w').write(s)
