const fs=require('fs'),R=require('./base/rules.js');require('./base/opening.js');
const prior=new Set([...require('../prior-v8-fixtures.json'),...require('../prior-arbiter-fixtures.json').out].flatMap(x=>x.fen?[x.fen]:[]));
let seed=0x4b99d13f;function rand(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0;}
for(const x of require('../fixtures.json'))prior.add(x.fen); const xs=[], counts={book:0,terminal:0,duplicate:0};
for(let j=0;j<60;){const ply=6+(13*j%31);let s=R.initial(), path=[],i=0;
for(;i<ply;i++){let ml=R.legalMoves(s);if(!ml.length)break;let m=ml[rand()%ml.length];s=R.applyMove(s,m);path.push(R.squareName(m.from)+R.squareName(m.to)+(m.promotion||''));}
if(i!==ply||R.outcome(s)){counts.terminal++;continue;}
if(PredatorOpening.lookup(s)){counts.book++;continue;}
const fen=R.fen(s);if(prior.has(fen)){counts.duplicate++;continue;}prior.add(fen);
xs.push({id:'fresh-'+j,ply,path,fen});j++;
}
fs.writeFileSync('fixtures.json',JSON.stringify(xs,null,2)+'\n');console.log(counts);
