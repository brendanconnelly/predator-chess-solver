const fs=require('fs'),assert=require('node:assert/strict'),I=require('./independent-rules.cjs'),R=require('./base/rules.js'),C=require('./candidate/proof.js');
const cases=require('./fixtures.json');const file=process.argv[2]||'bench-7-4000-300000.json', rows=JSON.parse(fs.readFileSync(file)),checks=[];
const uci=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||'');
for(const row of rows){
 const z=row.candidate;if(!['win','loss'].includes(z.status))continue;const x=cases.find(y=>y.id===row.id),initial=I.parse(x.fen),w=z.status==='win'?initial.turn:initial.turn==='w'?'b':'w';
 const seen=new Map();let nodes=0,edges=0,defenses=0,leaves=0,maxD=0;
 function verify(s,d){
   const f=I.fen(s),k=f+'|'+d;if(seen.has(k))return;seen.set(k,1);nodes++;const ms=I.legal(s),terminal=s.terminal||(!ms.length?I.outcome(s):null);
   if(terminal){assert.equal(terminal.winner,w);leaves++;maxD=Math.max(maxD,z.plies-d);return;}
   assert.ok(d>0,f+' horizon exhausted');
   if(s.turn===w){const q=C.solve(R.parseFen(f),{maxDepth:d,timeMs:300000});assert.equal(q.status,'win');const m=uci(q.pv[0]);assert.ok(ms.includes(m),m+' illegal');edges++;verify(I.make(s,m),d-1);}
   else{defenses+=ms.length;for(const m of ms){edges++;verify(I.make(s,m),d-1);}}
 }
 verify(initial,z.plies);checks.push({id:x.id,status:z.status,plies:z.plies,nodes,edges,defenses,leaves,maxD});
}
console.log(JSON.stringify(checks,null,1));
