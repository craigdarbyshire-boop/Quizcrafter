const fs=require('fs');eval(fs.readFileSync(__dirname+'/core.js','utf8')+`
let T0=Date.now(),stats={};
for(const[map,teams]of[[0,2],[1,2],[2,2],[3,2],[0,4],[1,3],[2,4],[3,4]]){let R=[],draws=0,dur=[],wins=[0,0,0,0],sea=0,ko=0,ms=0,calls=0,dm=0,nan=0,use=Array(11).fill(0),dmgw=0;
 for(let g=0;g<14;g++){const W=newWorld({seed:g*77+map*1000+teams,map,teams:[...Array(teams).keys()]});const r=rng(g+99);let n=0;while(winner(W)===null&&n<30){const o={};for(const p of teamsUp(W)){const a=Date.now();o[p]=botOrder(W,p,1,r);ms+=Date.now()-a;calls++;if(o[p])use[o[p].w]++}const q=simRound(W,o,true);dur.push(q.end);n++;for(const e of q.ev){if(e.e==='splash')sea++;if(e.e==='out')ko++;if(e.e==='hurt')dm+=e.d}if(W.men.some(m=>!isFinite(m.x+m.y+m.z)))nan++}R.push(n);const w=winner(W);w===-1?draws++:w===null?0:wins[w]++}
 const av=a=>(a.reduce((x,y)=>x+y,0)/a.length).toFixed(1);console.log(MAPS[map].n,teams,'rounds',av(R),Math.min(...R),Math.max(...R),'secs',av(dur),Math.max(...dur).toFixed(1),'wins',wins.join(),'draw',draws,'sea',sea,'ko',ko,'dmg/round',(dm/dur.length).toFixed(0),'bot ms',(ms/calls).toFixed(0),'nan',nan,'use',use.join())}
`);
