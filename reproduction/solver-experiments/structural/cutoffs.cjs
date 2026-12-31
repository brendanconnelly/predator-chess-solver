const assert=require('assert/strict'),fs=require('fs');const R=require('./base/rules.js'),E=require('./base/endgame.js'),C=require('./candidate/proof.js'),s=R.parseFen(require('./fixtures.json')[0].fen);const a=[];
for(const [name,opts,expected] of [
 ['zero time',{maxDepth:9,timeMs:0},['unknown',true,0]],
 ['empty horizon',{maxDepth:0,timeMs:5000},['unknown',false,0]],
 ['zero nodes',{maxDepth:9,maxNodes:0},['unknown',false,0]]
]){
 const x=C.solve(s,opts);assert.deepEqual([x.status,x.timedOut,x.depth],expected);if(name==='zero nodes')assert.equal(x.nodeLimited,true);a.push([name,x]);
}
const opts={maxDepth:9,maxNodes:3,timeMs:1e4},a1=C.solve(s,opts),a2=C.solve(s,opts);assert.equal(a1.nodeLimited,true);assert.equal(a1.nodes,3);assert.equal(a1.status,'unknown');assert.equal(a1.depth,a2.depth);a.push(['interrupted iteration',a1]);
// No persisted partial result: a fresh solve without interruption returns a known forced win.
const m=R.parseFen('7k/8/5KQ1/8/8/8/8/8 w - - 0 1');assert.equal(C.solve(m,{maxNodes:0}).status,'unknown');assert.equal(C.solve(m,{maxNodes:20}).status,'win');
const src=fs.readFileSync('./base/endgame.js','utf8'),ids=['win3','loss2'].map(x=>+src.match(new RegExp(x+'=new Set\\(\\[(\\d+)'))[1]);
for(const id of ids){const s=R.parseFen('7k/8/6x1/8/8/1X6/8/K7 w - - 0 1');s.board.fill(null);for(let i=0;i<4;i++)s.board[id>>6*i&63]='KkXx'[i];const q=C.solve(s,{maxDepth:0,maxNodes:0,timeMs:0});assert.equal(q.exactEndgame,true);assert.equal(q.plies,E.lookup(s).plies);assert.equal(q.status,E.lookup(s).status);a.push(['exact before budget',q]);}
console.log(JSON.stringify(a,null,1));
