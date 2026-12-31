const assert=require('node:assert/strict'),fs=require('fs');
global.self=global;const msgs=[], mode=process.argv[2]||'candidate';
global.postMessage=m=>msgs.push(m);
global.importScripts=(...paths)=>paths.forEach(p=>{p=p.split('?')[0];require(p==='proof.js'?'./'+mode+'/proof.js':'./base/'+p);});
require('./base/proof-worker.js');
const R=PredatorRules;
const fixtures=[
 ['ordinary mate in one','7k/8/5KQ1/8/8/8/8/8 w - - 0 1','win','checkmate',1],
 ['ordinary stalemate','7k/5Q2/6K1/8/8/8/8/8 b - - 0 1','draw','stalemate',0],
 ['already mated','7k/6Q1/6K1/8/8/8/8/8 b - - 0 1','loss','checkmate',0],
 ['king catch despite check','4r2k/8/8/8/8/8/3x4/4K2X w - - 0 1','win','catch',1],
 ['mandatory feast on twelve','7k/8/8/8/3p4/8/3X4/7K w - - 0 1 11,0','win','feast',1],
 ['four-piece draw','7k/8/6x1/8/8/1X6/8/K7 w - - 0 1','draw','infinite-play draw (four-piece tablebase)',null],
 ['known opening',R.fen(R.initial()),'win','catch',13]
];
function run(f,o){msgs.length=0;self.onmessage({data:{type:'solve',id:5,state:R.parseFen(f),options:o}});assert.equal(msgs.at(-1)?.type,'result');return msgs.at(-1).result}
const out=[];for(const [id,f,st,reason,plies] of fixtures){const r=run(f,{maxDepth:7,timeMs:2e4});assert.equal(r.status,st,id);assert.equal(r.reason,reason,id);assert.equal(r.plies,plies,id);out.push([id,st,plies]);}
for(const x of require('./fixtures.json')){
 const s=R.parseFen(x.fen),m=PredatorOpening.lookup(s),z=run(x.fen,{maxDepth:4,timeMs:2e5});
 const standalone=PredatorProof.solve(s,{maxDepth:4,timeMs:2e5});
 if(!m?.win?.pv?.length&&!(m?.losses?.length===R.legalMoves(s).length)){assert.equal(standalone.status,z.status,x.id);assert.equal(standalone.plies,z.plies,x.id);}
 out.push([x.id,z.status,z.plies,!!z.openingProof]);
}
console.log(JSON.stringify(out,null,1));
