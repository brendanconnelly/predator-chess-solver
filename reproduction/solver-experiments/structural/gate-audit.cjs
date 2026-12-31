const assert=require('assert/strict'),R=require('./base/rules.js'),I=require('./independent-rules.cjs'),B=require('./base/proof.js'),C=require('./candidate/proof.js');
let seed=0xb1a0ee45;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};const opp=c=>c==='w'?'b':'w',piece=(c,p)=>c==='w'?p.toUpperCase():p;
let totals={positions:0,checkedMoves:0,skipped:0,checkedSkipped:0,alreadyChecked:0,special:0,EP:0,castle:0,relocation:0},s=R.initial();
function audit(s){const b=s.board,c=s.turn,enemy=opp(c),target=b.indexOf(piece(enemy,'k')),wasChecked=R.inCheck(s,enemy);if(wasChecked)totals.alreadyChecked++;totals.positions++;const aligned=q=>{const dr=Math.abs((q>>3)-(target>>3)),df=Math.abs((q&7)-(target&7));return !dr||!df||dr===df;};
for(const m of R.legalMoves(s)){totals.checkedMoves++;
const mover=b[m.from].toLowerCase(),castle=mover==='k'&&Math.abs((m.from&7)-(m.to&7))===2,ep=mover==='p'&&m.to===s.ep&&!b[m.to]&&(m.from&7)!==(m.to&7),relocation=b[m.to]===piece(enemy,'x');
if(castle)totals.castle++;if(ep)totals.EP++;if(relocation)totals.relocation++;if(castle||ep||relocation)totals.special++;
if(!wasChecked&&target>=0&&!(castle||ep||relocation)&&!aligned(m.from)&&!aligned(m.to)&&!(mover==='n'&&Math.abs((m.to>>3)-(target>>3))*Math.abs((m.to&7)-(target&7))===2)){totals.skipped++;const child=R.applyMove(s,m);if(R.inCheck(child,enemy))totals.checkedSkipped++;assert(!R.inCheck(child,enemy),R.fen(s)+' '+JSON.stringify(m));}
}}
for(let i=0;i<16000;i++){audit(s);let ms=R.legalMoves(s);if(!ms.length){s=R.initial();continue;}s=R.applyMove(s,ms[rand()%ms.length]);}
const special=[
 '4k3/8/8/3pP3/8/8/8/3K4 w - d6 0 1',
 '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
 '4k3/8/8/8/4x3/8/4R3/7K w - - 0 1',
 '4k3/8/8/8/8/8/4R3/7K w - - 0 1',
 '7k/8/5KQ1/8/8/8/8/8 w - - 0 1'];
for(const f of special)audit(R.parseFen(f));console.log(JSON.stringify(totals));
