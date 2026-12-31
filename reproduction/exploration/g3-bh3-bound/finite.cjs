'use strict';
const R=require(process.env.RULES||'../geom.cjs'),fs=require('fs'),crypto=require('crypto');
const argv=process.argv.slice(2), depth=Number(argv[0]||9), mode=argv[1]||'solve',path=argv[2]||'proof.json';
const names=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||'')+(m.rel===undefined?'':':'+m.rel);
const f=s=>R.fen(s);const key=(s,d)=>d+' '+f(s);
let s=R.initial();for(const a of (process.env.SEQ||'g2g3 g8f6 f1h3').split(' ')){const m=R.legalMoves(s).find(m=>names(m)===a);if(!m)throw Error(a);s=R.applyMove(s,m);}
let memo=new Map(), defense={},winchoice={}, proof=mode==='check'?JSON.parse(fs.readFileSync(path)):null,cap=Number(process.env.CAP||20000000);
let nodes=0,checks=0,ties=0;const start=Date.now();
function whiteInOne(s,ms){for(const m of ms){const n=R.applyMove(s,m);if(n.terminal?.winner==='w')return true;if(R.inCheck(n,'b')&&!R.legalMoves(n,true).length)return true;}return false;}
const dist=(a,b)=>Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));
function score(s,m){const p=s.board[m.from],v=s.board[m.to],k=s.board.indexOf('k'),W=s.board.indexOf('X');if(s.turn==='b')return (p==='k'&&v==='X'?9000:0)+(p==='x'?-20:0)+(p==='k'?10:0)+(v&&!['X','x'].includes(v)?30:0)+(p==='n'&&dist(m.to,35)<3?20:0)+(p==='p'&&m.from===11?-35:0);return (p==='K'&&v==='x'?9000:0)+(p==='N'&&dist(m.to,11)<3?24:0)+(p==='X'?10:0)+(v?10:0);}
function go(s,d,check=false){
 if(s.terminal)return s.terminal.winner==='w';if(++nodes>cap)throw Error('cap exceeded');if(!(nodes%250000))console.error(nodes,d,Math.round((Date.now()-start)/1000));
 const id=d>=2?key(s,d):null;if(id!==null&&memo.has(id))return memo.get(id);
 let ms=R.legalMoves(s);let result;if(!ms.length)result=s.turn==='b';else if(d===0)result=false;
 else if(d===1&&s.turn==='w')result=whiteInOne(s,ms);
 else if(s.turn==='w'){result=false;ms.sort((a,b)=>score(s,b)-score(s,a));for(const m of ms)if(go(R.applyMove(s,m),d-1,check)){result=true;winchoice[id]=names(m);break;}}
 else {result=true;if(check){const mv=(proof||{defense:globalThis.full}).defense[id],m=ms.find(x=>names(x)===mv);if(!m)throw Error('missing/illegal reply '+id+' '+mv);ms=[m];}else ms.sort((a,b)=>score(s,b)-score(s,a));for(const m of ms)if(!go(R.applyMove(s,m),d-1,check)){result=false;defense[id]=names(m);break;}}
 if(id!==null)memo.set(id,result);return result;}
let won=go(s,depth,mode==='check');let result={fen:f(s),depth,whiteCanForce:won,nodes,seconds:(Date.now()-start)/1000,defenses:Object.keys(defense).length};console.log(JSON.stringify(result));if(mode==='solve'&&!won){globalThis.full=defense;defense={};memo.clear();nodes=0;if(go(s,depth,true))throw Error('replay failed');fs.writeFileSync(path,JSON.stringify({...result,replayNodes:nodes,chosenDefenses:Object.keys(defense).length,defense}));}
