'use strict';
const fs=require('fs'),assert=require('assert/strict'),F=require('./fixtures.json').out,V=require('./archive/independent-rules.cjs'),R=require('./baseline/rules.js');
require('./baseline/opening.js');global.PredatorEndgame=require('./baseline/endgame.js');
const mtag=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||'');
const p7=require('./baseline/p7-cap.cjs'),p8=require('./trial/proof.js');
require('./baseline/search.js');const s7=global.PredatorSearch;require('./trial/search.js');const s8=global.PredatorSearch;
function tag(s){return [s.b,s.turn,s.castle,s.ep,s.feast]}
const proof=(engine,fen)=>engine.solve(R.parseFen(fen),{timeMs:300000,maxDepth:9,maxNodes:20000});
function play(e,state,ind,cap){const result=e.analyze(state,{topN:1,maxDepth:16,timeMs:30000,maxNodes:cap}),move=result.lines[0].move,uci=mtag(move);assert(V.legal(ind).includes(uci),'illegal best move '+uci+' '+V.fen(ind));return {depth:result.depth,ms:result.elapsedMs,nodes:result.nodes,uci,score:result.lines[0].score,source:result.source||'search'};}
const [,,mode]=process.argv;
let data=[];function save(o){data.push(o);fs.writeFileSync(mode+'.json',JSON.stringify(data,null,1)+'\n');console.log(o.id,o.out||'',o.a?.status||'',o.b?.status||'');}
if(mode==='proof')for(const f of F){let a,b;for(const j of Number(f.id)%2?[0,1]:[1,0]){const z=proof([p7,p8][j],f.fen);if(j)b=z;else a=z;}save({id:f.id,a,b});}
if(mode==='play')for(const f of F){let a,b;for(const j of Number(f.id)%2?[0,1]:[1,0]){const z=play([s7,s8][j],R.parseFen(f.fen),V.parse(f.fen),4096);if(j)b=z;else a=z;}save({id:f.id,a,b});}
if(mode==='match'){const seenCat={};for(const f of F){if((seenCat[f.category]||0)>=2)continue;seenCat[f.category]=(seenCat[f.category]||0)+1;for(const color of ['w','b']){let s=V.parse(f.fen),history=[],seen=new Set(),o;for(let ply=0;ply<48;ply++){if(o=V.outcome(s))break;const serial=V.fen(s).split(' ');serial.splice(4,2);const key=serial.join('|');if(seen.has(key)){o={reason:'unresolved-repeat'};break;}seen.add(key);const z=play(s.turn===color?s8:s7,R.parseFen(V.fen(s)),s,600);history.push(z);s=V.make(s,z.uci);}o=o||V.outcome(s)||{reason:'unresolved-ply-limit'};save({id:f.id,color,out:o.winner?(color===o.winner?'W':'L'):o.reason,history});}}}
if(mode==='sound'){const prior=require('./proof.json');for(const f of F){const row=prior.find(x=>x.id===f.id);if(row.b.status==='unknown')continue;const init=V.parse(f.fen),att=row.b.status==='win'?init.turn:(init.turn==='w'?'b':'w');let visited=0,or=0,and=0,terminal=0;const memo=new Set();
 function witness(s,d){visited++;const fen=V.fen(s),k=fen+'#'+d;if(memo.has(k))return;const legal=V.legal(s),end=s.terminal||(!legal.length?V.outcome(s):null);if(end){assert.equal(end.winner,att);terminal++;return;}assert(d>0,fen+' not terminal');if(s.turn===att){or++;const hint=p8.solve(R.parseFen(fen),{maxDepth:d,timeMs:60000,maxNodes:500000});assert.equal(hint.status,'win',fen);const move=mtag(hint.pv[0]);assert(legal.includes(move));witness(V.make(s,move),d-1);}else{and++;for(const move of legal)witness(V.make(s,move),d-1);}memo.add(k);}
 witness(init,row.b.plies);save({id:f.id,visited,or,and,terminal});}}

