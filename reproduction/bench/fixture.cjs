'use strict';
const fs=require('fs'),assert=require('assert'),V=require('./archive/independent-rules.cjs'),R=require('./baseline/rules.js');
require('./baseline/opening.js');const book=global.PredatorOpening;
const root='rnbxkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBXKBNR w KQkq - 0 1',seed=0x7E27CAFE;
let x=seed>>>0;function rnd(n){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;}
const out=[], sets=new Set(), counts={};
for(let k=0;k<10000&&out.length<24;k++){
 let s=V.parse(root), ply=5+rnd(31),path=[];
 for(let i=0;i<ply;i++){const legal=V.legal(s).sort();if(!legal.length)break;const m=legal[rnd(legal.length)];path.push(m);s=V.make(s,m);}
 if(path.length!==ply||s.terminal)continue;const l=V.legal(s).sort(),fen=V.fen(s);
 const p=R.parseFen(fen);if(!l.length||l.some(m=>V.make(s,m).terminal)||book.lookup(p)?.win||book.lookup(p)?.losses?.length||Object.keys(s.b).length<=4||sets.has(fen))continue;
 const hunting=l.every(m=>s.b[m.slice(0,2)]?.toLowerCase()==='x'&&s.b[m.slice(2,4)]),group=hunting?'hunt':'quiet';
 const category=group+'-'+s.turn;
 if((counts[category]||0)>=6)continue;
 counts[category]=(counts[category]||0)+1;sets.add(fen);out.push({id:String(out.length+1).padStart(2,'0'),category,l:l.length,fen,path:path.join(' ')});
}
assert.equal(out.length,24);
const data={seed:'0x7E27CAFE',selection:'First six nonterminal positions/category, both colors, on separate seeded random walks 5–35 plies from initial; sorted UCI legal moves, xorshift32, exclude direct terminal move, book wins/losses and four-piece tablebase. Quiet means no mandatory hunt; not necessarily no threats.',protocol:{proof:'all 24, each 12000 recursive nodes, maxDepth 9 per engine, generous wall timeout; outcome W/L from positive forced line only, UNKNOWN otherwise. Independently verify any new claimed outcome at given ply with separate rule implementation or check full certificate; not a proof of optimal distance unless shorter horizons also exhausted.',play:'all 24, node cap 4096 per analysis, 1 PV; count legality, achieved depth and elapsed. Paired matches first two per category alternating engines on both colors, 48-ply cap, 600 nodes per turn; capped/repetition recorded unresolved, not adjudicated as game-theoretic draws.',regression:'all 2368 public opening nodes must pass independent rule replay; tablebase asset check + exact draw and W/L sample checks.'},out};fs.writeFileSync('fixtures.json',JSON.stringify(data,null,2)+'\n');console.log(counts);
