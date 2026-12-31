from pathlib import Path
p=Path('base/proof.js').read_text()
# Two killer slots indexed by side and attacker (history for existential vs universal), horizon. 
# Saturating history accumulates successful witness/refutation moves; denominator penalizes
# failed trials. No speculation creates proof table data.
p=p.replace("const caches={w:new Map(),b:new Map()},maxMemo=180000;", """const caches={w:new Map(),b:new Map()},maxMemo=180000;
 // Bounded proof cutoff history, separated by side and OR/AND role.
 // All data is local to a single call. These hints solely order legal moves.
 const stats=Array.from({length:4},()=>new Int32Array(4096));
 const killers=Array.from({length:4},()=>Array.from({length:65},()=>[-1,-1]));
 const moveId=m=>m.from*64+m.to;
 function cutoff(bucket,d,m){
  const id=moveId(m),k=killers[bucket][d],h=stats[bucket];
  if(k[0]!==id){k[1]=k[0];k[0]=id;}
  const bonus=Math.min(128,d*d*2);
  h[id]+=bonus-Math.trunc(Math.abs(h[id])*bonus/1024);
 }
 function miss(bucket,d,m){
  const id=moveId(m),h=stats[bucket],bonus=Math.min(32,d*d);
  h[id]+=-bonus-Math.trunc(h[id]*bonus/1024);
 }""")
p=p.replace("const existential=s.turn===attacker;", """const existential=s.turn===attacker;
  const bucket=(s.turn==='w'?0:2)+(existential?0:1);""")
p=p.replace("    return n;\n   };", """    const id=moveId(m),recent=killers[bucket][d];
    // Tactical geometry remains primary. Historical refutations supplement
    // it, but can never skip an unsearched reply.
    n+=stats[bucket][id]/8;
    if(id===recent[0])n+=24;else if(id===recent[1])n+=12;
    return n;
   };""")
p=p.replace("if(existential&&p){entry.hint=m;", "if(existential&&p){cutoff(bucket,d,m);entry.hint=m;").replace("if(!existential&&!p){entry.hint=m;","if(!existential&&!p){cutoff(bucket,d,m);entry.hint=m;")
p=p.replace("   if(!existential&&(!longest", "   miss(bucket,d,m);\n   if(!existential&&(!longest")
Path('candidate/proof.js').write_text(p)
