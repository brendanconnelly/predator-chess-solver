const fs=require('fs'),A=require('node:assert/strict'),R=require('./audit-rules.cjs'),initial='rnbxkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBXKBNR w KQkq - 0 1';
let report=[];for(let f of fs.readdirSync('.').filter(f=>/g3-(?:fast|bh3)-\d+-[a-h][1-8][a-h][1-8]\.json/.test(f))){let C=JSON.parse(fs.readFileSync(f)),s=R.parse(initial),reply=f.slice(-9,-5); // XXXX.json
for(const m of ['g2g3',reply]){A(R.legal(s).includes(m),m);s=R.make(s,m)}A.equal(R.fen(s),C.fen);
let counts={file:f,reply,move:C.plan[0][0],nodes:0,leaves:0,max:0,rawBlackStrikesMasked:0,relocations:0,whitePromotion:0,blackPromotion:0};
function walk(s,p,d){counts.nodes++;if(!p.length){A.equal(s.terminal?.winner,'w');A.equal(s.terminal?.reason,'catch');counts.leaves++;counts.max=Math.max(counts.max,d);return;}
const moves=R.legal(s).sort(),chosen=p.map(x=>x[0]).sort();A.equal(chosen.length,new Set(chosen).size);
if(s.turn==='b'){
A.deepEqual(moves,chosen);
const raw=R.pseudo(s).filter(m=>s.b[m.slice(2,4)]==='X'&&s.b[m.slice(0,2)]!=='k');
if(raw.length){A(moves.every(m=>s.b[m.slice(0,2)]==='x'&&s.b[m.slice(2,4)]||s.b[m.slice(0,2)]==='k'&&s.b[m.slice(2,4)]==='X'));counts.rawBlackStrikesMasked+=raw.length;}
}else{A.equal(chosen.length,1);A(moves.includes(chosen[0]));}
for(const [m,q] of p){if(m.length===5)counts[s.turn==='w'?'whitePromotion':'blackPromotion']++;let c=R.make(s,m);A(!c.relocation);walk(c,q,d+1)}
}walk(s,C.plan,2);A(counts.max<=C.n+2);A.equal(counts.blackPromotion,0,'requires Black underpromotion audit');report.push(counts);console.log(JSON.stringify(counts));}
fs.writeFileSync('g3-audit.json',JSON.stringify(report,null,2));
