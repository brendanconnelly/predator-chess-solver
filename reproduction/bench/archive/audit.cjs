'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),V=require('./independent-rules.cjs');
const path=process.argv[2]||'./solved-start-data.json',raw=fs.readFileSync(path),data=JSON.parse(raw);
const start=V.parse(data.fen),expected='rnbxkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBXKBNR w KQkq - 0 1';
assert.equal(V.fen(start),expected);let nodes=0,leaves=0,max=0,whiteNodes=0,blackNodes=0,relocations=0,checks=0,feasts=0;const leafDepths={},branches={};
function walk(s,plan,ply,tie='normal'){
 nodes++;assert(Array.isArray(plan));if(V.checked(s,s.turn))checks++;
 if(!plan.length){const o=V.outcome(s);assert.deepEqual(o,{winner:'w',reason:'catch'},V.fen(s));assert(s.terminal?.winner==='w');leaves++;max=Math.max(max,ply);leafDepths[ply]=(leafDepths[ply]||0)+1;return;}
 assert(!s.terminal,V.fen(s));const legal=V.legal(s,tie).sort(),chosen=plan.map(([m])=>m).sort();
 assert(chosen.length===new Set(chosen).size,'duplicate response');
 if(s.turn==='w'){whiteNodes++;assert.equal(chosen.length,1);assert(legal.includes(chosen[0]),'invalid White '+chosen[0]+' @ '+V.fen(s)+' legal '+legal);}
 else {blackNodes++;assert.deepEqual(chosen,legal,'incomplete Black defense '+V.fen(s));}
 if(ply===1)assert.equal(legal.length,20);
 for(const [m,p] of plan){const child=V.make(s,m,tie);if(child.relocation)relocations++;if(child.feast.w!==s.feast.w||child.feast.b!==s.feast.b)feasts++;
  if(ply===1){const before=leaves;walk(child,p,ply+1,tie);branches[m]=leaves-before;}else walk(child,p,ply+1,tie);
 }
}
walk(start,data.plan,0);
const result={sha256:crypto.createHash('sha256').update(raw).digest('hex'),root:data.fen,firstMove:data.plan[0][0],
 nodes,leaves,max,whiteNodes,blackNodes,relocations,checks,feasts,leafDepths,allBlackFirstReplies:branches};
console.log(JSON.stringify(result,null,2));fs.writeFileSync('independent-audit.json',JSON.stringify(result,null,2)+'\n');
