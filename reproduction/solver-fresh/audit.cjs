const fs=require('fs'),assert=require('assert/strict');
const P='../solver-experiments/structural/';
const R=require(P+'base/rules.js'),I=require(P+'independent-rules.cjs'),B=require(P+'base/proof.js'),C=require(P+'candidate/proof.js');require(P+'base/opening.js');const E=require(P+'base/endgame.js');
const INITIAL=R.fen(R.initial()),U=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||''),opp=c=>c==='w'?'b':'w',pc=(c,p)=>c==='w'?p.toUpperCase():p;
let seed=0x4d3e8a71;const rand=()=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return seed>>>0};
const key=f=>f.split(' ').filter((x,i)=>i!==4&&i!==5).join(' ').replace(/ 0,0$/,'');
const prior=new Set(),load=p=>{try{let j=JSON.parse(fs.readFileSync(p));for(const e of Array.isArray(j)?j:j.out||[]){if(e.fen)prior.add(key(e.fen));}}catch{}};
for(const p of ['prior/prior-0.json', 'prior/prior-1.json', 'prior/prior-2.json', 'prior/prior-3.json', 'prior/prior-4.json', 'prior/prior-5.json', 'prior/prior-6.json'])load(p);
let xs=[],stats={testPositions:0,testMoves:0,skip:0,skipChecks:0,alreadyChecked:0,castle:0,ep:0,relocation:0,terminal:0,promotion:0};
function audit(s){
 let r=R.parseFen(I.fen(s)),b=r.board,c=r.turn,e=opp(c),target=b.indexOf(pc(e,'k')),wasChecked=I.checked(s,e);
 assert.equal(wasChecked,R.inCheck(r,e));stats.testPositions++;stats.alreadyChecked+=+wasChecked;
 const im=I.legal(s).sort(),rm=R.legalMoves(r);assert.deepEqual(rm.map(U).sort(),im);
 const align=q=>{let dr=Math.abs((q>>3)-(target>>3)),df=Math.abs((q&7)-(target&7));return !dr||!df||dr===df};
 for(const m of rm){stats.testMoves++;
 const t=b[m.from].toLowerCase(),castle=t==='k'&&Math.abs((m.from&7)-(m.to&7))===2,ep=t==='p'&&m.to===r.ep&&!b[m.to]&&(m.from&7)!==(m.to&7),reloc=b[m.to]===pc(e,'x');stats.castle+=+castle;stats.ep+=+ep;stats.relocation+=+reloc;stats.promotion+=+!!m.promotion;
 const child=I.make(s,U(m));stats.terminal+=+!!child.terminal;
 if(!wasChecked&&target>=0&&!(castle||ep||reloc)&&!align(m.from)&&!align(m.to)&&!(t==='n'&&Math.abs((m.to>>3)-(target>>3))*Math.abs((m.to&7)-(target&7))===2)){stats.skip++;if(I.checked(child,e)){stats.skipChecks++;throw Error(I.fen(s)+' '+U(m));}if(child.terminal&&r.feast[c]!==11)throw Error('unhandled terminal');}
 }
 return im;
}
for(let slot=0;slot<48;slot++){const ply=9+slot%4*14+(slot%2===0?1:0);let attempts=0;for(;;){if(++attempts>100)throw Error('Fixture quota failure');let s=I.parse(INITIAL),path=[];for(let i=0;i<ply;i++){let ms=audit(s);if(!ms.length)break;let m=ms[rand()%ms.length];path.push(m);s=I.make(s,m);}
 if(path.length!==ply||I.outcome(s))continue;let f=I.fen(s),r=R.parseFen(f);if(prior.has(key(f))||PredatorOpening.lookup(r)||E.solve(r))continue;
 if(I.legal(s).some(m=>I.make(s,m).terminal))continue;
 prior.add(key(f));xs.push({id:slot,ply,path,fen:f});break;}
}
for(const f of ['4k3/8/8/3pP3/8/8/8/3K4 w - d6 0 1','4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1','4k3/8/8/8/4x3/8/4R3/7K w - - 0 1','4k3/8/8/8/8/8/4R3/7K w - - 0 1','7k/8/5KQ1/8/8/8/8/8 w - - 0 1','3k4/5P2/8/8/8/8/8/4K3 w - - 0 1','4k3/p7/X7/8/8/8/8/4K3 w - - 0 1 11,0'])audit(I.parse(f));
fs.writeFileSync('./fixtures.json',JSON.stringify(xs,null,2));fs.writeFileSync('./audit.json',JSON.stringify(stats,null,2));console.log(stats);
