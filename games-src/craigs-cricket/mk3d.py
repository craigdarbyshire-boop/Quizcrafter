b=open('/home/claude/golf/g_b.js').read();i=b.index('function burst(');j=b.index('\n',b.index('function parts('))
s=open('/home/claude/cricket/field_src.js').read().replace('//@@KIT',open('/home/claude/cricket/kit.js').read()).replace('//@@ENV',open('/home/claude/cricket/env.js').read()).replace('//@@BURST',b[i:j])
open('/home/claude/cricket/field3d.js','w').write(s)
