const fs=require('fs'),R=require('../candidate-rules.cjs');
const fmt=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||''),dist=(a,b)=>Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));
const cap=+(process.env.CAP||2000000),memo=new Map(),U=Symbol('unknown');let nodes=0,lim=0;
const key=(s,n)=>s.board.map(x=>x||'.').join('')+'_'+s.turn+s.castling+'_'+s.ep+'_'+s.feast.w+','+s.feast.b+'/'+n;
const isStrike=(s,m)=>s.board[m.to]===(s.turn==='w'?'x':'X')&&s.board[m.from].toUpperCase()!=='K';
function score(s,m,n){
 const w=s.turn==='w',b=s.board,p=b[m.from],v=b[m.to],king=b.indexOf(w?'K':'k'),pred=b.indexOf(w?'x':'X');let sc=0;
 if(p.toUpperCase()==='K'&&v?.toUpperCase()==='X')return 100000;
 if(w){
   if(s.fullmove===2&&m.from===61&&m.to===47&&process.env.BH3)sc+=2000;
   if(m.from===57&&m.to===42)sc+=22;
   if(p==='N'&&m.from===42&&[25,27].includes(m.to))sc+=22;
   let child=R.applyMove(s,m),k=child.board.indexOf('K'),x=child.board.indexOf('x');
   let H=x>=0?R.pseudo(child,x).filter(m=>child.board[m.to]):[];
   if(H.length){let max=Math.max(...H.map(m=>dist(m.to,k)));sc+=55+35*(8-max);if(max<=1)sc+=10000;}
   if(p==='X'&&v)sc+=25;
   if(v&&v!=='x')sc+=12;
   if(p==='K')sc+=12*(dist(pred,king)-dist(pred,m.to));
   const other=child.board.indexOf('k'),own=child.board.indexOf('X');if(dist(own,other)===1)return -100000;
   sc+=15*(7-dist(k,x))+4*dist(other,own);
   if((p==='N'||p==='B')&&dist(m.to,x)<3)sc+=18;
 }else{if(p==='x')sc-=20; if(p==='k')sc+=10;if(v&&v!=='X')sc+=45;
   if(p==='n'&&dist(m.to,35)<3)sc+=25;
   if(p==='p'&&m.from===11)sc-=50;
   if(p==='x')sc+=35*(dist(m.to,b.indexOf('K'))-dist(m.from,b.indexOf('K')));
 }
 return sc;
}
function win(s,n){
 if(++nodes>lim)return U;
 if(s.terminal)return s.terminal.winner==='w'&&s.terminal.reason==='catch'?[]:false;
 if(!n)return false;
 let w=s.turn==='w',ki=s.board.indexOf(w?'K':'k'),xi=s.board.indexOf(w?'x':'X');
 if(dist(ki,xi)===1)return w?[[R.squareName(ki)+R.squareName(xi),[]]]:false;
 if(n===1)return false;
 let k=key(s,n),known=memo.get(k);if(known!==undefined)return known;
 let moves=R.legalMoves(s);
 if(!moves.length)return false;
 if(!w&&!moves.some(m=>s.board[m.from]==='x'&&s.board[m.to])&&R.pseudo(s).some(m=>isStrike(s,m)))return false;
 if(w){moves=moves.filter(m=>!isStrike(s,m));if(process.env.ROOT_BH3&&s.fullmove===2)moves=moves.filter(m=>fmt(m)==='f1h3');}
 if(n===2&&!w){
 // Every Black reply has to place its predator next to White king. White forced king catch is unconditional.
 if(moves.some(m=>dist(s.board[m.from]==='x'?m.to:s.board.indexOf('x'),s.board.indexOf('K'))!==1))return false;
 }
 if(n>3)moves=moves.map(m=>[score(s,m,n),m]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
 if(w&&process.env.WIDTH&&n>5)moves=moves.slice(0,+process.env.WIDTH);
 let out=[];
 for(let m of moves){let c=win(R.applyMove(s,m),n-1);
  if(c===U)return U;
  if(w){if(c!==false){let a=[[fmt(m),c]];memo.set(k,a);return a}}
  else {if(c===false){memo.set(k,false);return false}out.push([fmt(m),c]);}
 }
 let val=w?false:out;memo.set(k,val);return val;
}
let initial=R.initial(),g3=R.legalMoves(initial).find(m=>fmt(m)==='g2g3'),s=R.applyMove(initial,g3);
let n=+(process.env.DEPTH||13),branches=R.legalMoves(s);if(process.env.BRANCH)branches=branches.filter(m=>process.env.BRANCH.split(",").includes(fmt(m)));else branches.sort((a,b)=>+(fmt(b)==='g8f6')-+(fmt(a)==='g8f6'));
let wins=[];for(let m of branches){let u=fmt(m),p=R.applyMove(s,m),bn=nodes;let oldMemo=memo.size,begin=Date.now();lim=nodes+cap;let a=win(p,n-2);console.log(JSON.stringify({n,reply:u,status:a===U?'unknown':a===false?'no restricted catch strategy':'win',calls:nodes-bn,memo:memo.size-oldMemo,seconds:(Date.now()-begin)/1000}));
 if(a!==false&&a!==U){wins.push([u,a]);fs.writeFileSync((process.env.ROOT_BH3?'g3-bh3-':'g3-fast-')+n+'-'+u+'.json',JSON.stringify({fen:R.fen(p),n:n-2,plan:a}));}
 if(memo.size>1200000)memo.clear();
}
if(wins.length===20)fs.writeFileSync('g3-proof-'+n+'.json',JSON.stringify({fen:R.fen(initial),plan:[['g2g3',wins]]}));
