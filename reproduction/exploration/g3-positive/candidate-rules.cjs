/* Predator Lab: original independent rules implementation.
   Coordinates run a8=0 to h1=63. A nearest-square tie is resolved in that order. */
(function(root){
'use strict';
const opp=c=>c==='w'?'b':'w', side=p=>p===p.toUpperCase()?'w':'b', pc=(p,c)=>c==='w'?p.toUpperCase():p,
 rank=i=>i>>3,file=i=>i&7, sq=(r,f)=>r*8+f, inside=(r,f)=>r>=0&&r<8&&f>=0&&f<8,
 squareName=i=>String.fromCharCode(97+file(i))+(8-rank(i)), fromName=n=>sq(8-Number(n[1]),n.charCodeAt(0)-97);
const OR=[[1,0],[-1,0],[0,1],[0,-1]], DI=[[1,1],[1,-1],[-1,1],[-1,-1]], ALL=OR.concat(DI),
 KN=[[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[-2,1],[2,-1],[-2,-1]];
// Immutable geometry prepared once. The king-safety pass uses direct piece
// comparisons and detects absolute pins once per position.
const geom=Array.from({length:64},(_,i)=>{
 const r=rank(i),f=file(i),rays=ALL.map(([dr,df])=>{const a=[];for(let y=r+dr,x=f+df;inside(y,x);y+=dr,x+=df)a.push(sq(y,x));return a;});
 const knights=KN.map(([dr,df])=>[r+dr,f+df]).filter(([y,x])=>inside(y,x)).map(([y,x])=>sq(y,x));
 const pawn=[1,-1].map(d=>[-1,1].filter(df=>inside(r+d,f+df)).map(df=>sq(r+d,f+df)));
 return {rays,knights,pawn};});
const initial=()=>parseFen('rnbxkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBXKBNR w KQkq - 0 1');
function parseFen(s){
 const a=String(s).trim().split(/\s+/);if(a.length<4||a.length>8)throw Error('Use FEN: board, turn, castling and en passant; optional move counters and feast.');
 const rows=a[0].split('/'), board=[];if(rows.length!==8)throw Error('Eight ranks required.');
 for(const row of rows){let t=0;for(const ch of row){if(/[1-8]/.test(ch)){let n=+ch;while(n--){board.push(null);t++}}else if(/^[pnbrqkx]$/i.test(ch)){board.push(ch);t++}else throw Error('Unknown piece. Use X or x for a predator.')}if(t!==8)throw Error('Each rank must have eight squares.')}
 if(!/^[wb]$/.test(a[1])||!/^(-|K?Q?k?q?)$/.test(a[2])||!/^(-|[a-h][36])$/.test(a[3]))throw Error('Invalid side, castling or en passant field.');
 if(board.filter(p=>p==='K').length!==1||board.filter(p=>p==='k').length!==1||board.filter(p=>p==='X').length>1||board.filter(p=>p==='x').length>1)throw Error('One king and at most one predator per side required.');
 const half=a[4]||'0',full=a[5]||'1',ft=(a[6]||'0,0').split(',');if(!/^\d+$/.test(half)||!/^\d+$/.test(full)||!Number(full)||ft.length!==2||ft.some(v=>!/^\d+$/.test(v)||+v>12))throw Error('Invalid move counters or feast totals.');
 let terminal=null;if(a[7]){let m=/^([wb]):(catch|feast)$/.exec(a[7]);if(!m)throw Error('Invalid result field.');terminal={winner:m[1],reason:m[2]}}
 else if(+ft[0]===12||+ft[1]===12)terminal={winner:+ft[0]===12?'w':'b',reason:'feast'};
 return {board,turn:a[1],castling:a[2]==='-'?'':a[2],ep:a[3]==='-'?-1:fromName(a[3]),halfmove:+half,fullmove:+full,feast:{w:+ft[0],b:+ft[1]},terminal};
}
function fen(s){let rows=[];for(let r=0;r<8;r++){let row='',n=0;for(let f=0;f<8;f++){const p=s.board[sq(r,f)];if(!p){n++;continue}if(n)row+=n;n=0;row+=p}if(n)row+=n;rows.push(row)}
 return [rows.join('/'),s.turn,s.castling||'-',s.ep===-1?'-':squareName(s.ep),s.halfmove,s.fullmove].join(' ')+(s.feast.w||s.feast.b||s.terminal?' '+s.feast.w+','+s.feast.b:'')+(s.terminal?' '+s.terminal.winner+':'+s.terminal.reason:'');
}
const sides={w:{p:'P',n:'N',b:'B',r:'R',q:'Q',k:'K'},b:{p:'p',n:'n',b:'b',r:'r',q:'q',k:'k'}};
function attacked(b,i,c){
 const geo=geom[i],ps=sides[c];
 for(const j of geo.pawn[c==='w'?0:1])if(b[j]===ps.p)return true;
 for(const j of geo.knights)if(b[j]===ps.n)return true;
 for(let d=0;d<8;d++){
  const ray=geo.rays[d],slider=d<4?ps.r:ps.b;
  for(let n=0;n<ray.length;n++){const p=b[ray[n]];if(p){if(p===slider||p===ps.q||n===0&&p===ps.k)return true;break;}}
 }
 return false;
}
function pinnedPieces(board,i,c,e){
 let pins=null;const geo=geom[i],ps=sides[e];
 for(let d=0;d<8;d++){const ray=geo.rays[d],slider=d<4?ps.r:ps.b;let first=-1;
  for(const j of ray){const p=board[j];if(!p)continue;
   if(first===-1){if(side(p)!==c)break;first=j;}
   else{if(p===slider||p===ps.q){if(!pins)pins=new Uint8Array(64);pins[first]=1;}break;}
  }
 }
 return pins;
}
function inCheck(s,c=s.turn){const i=s.board.indexOf(pc('k',c));return i<0||attacked(s.board,i,opp(c))}
function pseudo(s,only=-1){
 const b=s.board,c=s.turn,e=opp(c),out=[];
 for(let i=only<0?0:only;i<(only<0?64:only+1);i++){const p=b[i];if(!p||side(p)!==c)continue;const k=p.toLowerCase(),r=rank(i),f=file(i),emit=(t)=>{let m={from:i,to:t};if(k==='p'&&(rank(t)===0||rank(t)===7))m.promotion='q';out.push(m)};
 if(k==='p'){const d=c==='w'?-1:1,r1=r+d;if(!inside(r1,f))continue;let t=sq(r1,f);if(!b[t]){emit(t);if(r===(c==='w'?6:1)&&!b[sq(r+2*d,f)])emit(sq(r+2*d,f))}
 for(const df of [-1,1]){if(!inside(r1,f+df))continue;t=sq(r1,f+df);const v=b[t];if((v&&side(v)===e&&v.toLowerCase()!=='k')||(!v&&s.ep===t&&r===(c==='w'?3:4)&&b[sq(r,f+df)]===pc('p',e)))emit(t)}continue}
 if(k==='n'||k==='k'){for(const [dr,df] of k==='n'?KN:ALL){if(!inside(r+dr,f+df))continue;const t=sq(r+dr,f+df),v=b[t];if(!v||(side(v)!==c&&v.toLowerCase()!=='k'))emit(t)}
  if(k==='k'&&f===4&&r===(c==='w'?7:0)&&!attacked(b,i,e)){
   for(const d of [1,-1]){const flag=pc(d===1?'k':'q',c);if(!s.castling.includes(flag))continue;
   const rook=sq(r,d===1?7:0),pass=i+d,t=i+2*d;if(b[rook]!==pc('r',c)||b[pass]||b[t]||(d<0&&b[i-3]))continue;
   const interim=b.slice();interim[i]=null;interim[pass]=p;if(!attacked(interim,pass,e))emit(t)}
  }continue;
 }
 for(const [dr,df] of k==='b'?DI:k==='r'?OR:ALL){let rr=r+dr,ff=f+df;while(inside(rr,ff)){const t=sq(rr,ff),v=b[t];if(!v)emit(t);else{const target=v.toLowerCase();if(side(v)!==c&&target!=='k'&&(k!=='x'||'pnb'.includes(target)))emit(t);break}rr+=dr;ff+=df}}
 }return out;
}
const corners={0:'q',7:'k',56:'Q',63:'K'};
function applyMove(s,m){
 const b=s.board.slice(),c=s.turn,e=opp(c),i=m.from,t=m.to,p=b[i],k=p.toLowerCase(),v=b[t];let flags=s.castling,terminal=null;
 let feast=s.feast;if(k==='x'&&v&&'pnb'.includes(v.toLowerCase())){feast={...feast,[c]:feast[c]+1};if(feast[c]===12)terminal={winner:c,reason:'feast'}}
 b[i]=null;b[t]=p;
 if(k==='p'&&t===s.ep&&!v&&file(i)!==file(t))b[t+(c==='w'?8:-8)]=null;
 if(k==='p'&&(rank(t)===0||rank(t)===7))b[t]=pc('q',c);
 if(k==='k'){flags=flags.replace(c==='w'?/[KQ]/g:/[kq]/g,'');if(Math.abs(file(t)-file(i))===2){const d=t>i?1:-1,j=sq(rank(i),d===1?7:0);b[j]=null;b[i+d]=pc('r',c)}}
 if(k==='r'&&corners[i])flags=flags.replace(corners[i],'');if(v&&v.toLowerCase()==='r'&&corners[t])flags=flags.replace(corners[t],'');
 if(v&&v.toLowerCase()==='x'){if(k==='k')terminal={winner:c,reason:'catch'};else{let pick=-1,best=9;for(let j=0;j<64;j++){if(b[j])continue;const distance=Math.max(Math.abs(rank(t)-rank(j)),Math.abs(file(t)-file(j)));if(distance<best){best=distance;pick=j}}if(pick>=0)b[pick]=v}}
 return {board:b,turn:e,castling:flags,ep:k==='p'&&Math.abs(i-t)===16?(i+t)>>1:-1,halfmove:k==='p'||v?0:s.halfmove+1,fullmove:s.fullmove+(c==='b'?1:0),feast,terminal};
}
function legalMoves(s,firstOnly=false){
 if(s.terminal)return [];const c=s.turn,e=opp(c),b=s.board,ki=b.indexOf(pc('k',c)),xi=b.indexOf(pc('x',e));
 // The catcher wins even if currently checked or its destination is defended.
 if(ki>=0&&xi>=0&&Math.max(Math.abs(rank(ki)-rank(xi)),Math.abs(file(ki)-file(xi)))===1)return [{from:ki,to:xi}];
 if(ki<0)return [];
 const pi=b.indexOf(pc('x',c)),hunts=pi<0?[]:pseudo(s,pi).filter(m=>b[m.to]);
 const checked=attacked(b,ki,e),pins=checked?null:pinnedPieces(b,ki,c,e);
 const scratch=b.slice(),king=pc('k',c),pawn=pc('p',c),pred=pc('x',e);
 function safe(m){
  const i=m.from,t=m.to,p=b[i],v=b[t],kingMove=p===king;
  const ep=p===pawn&&t===s.ep&&!v&&file(i)!==file(t);
  if(!checked&&!kingMove&&!ep&&!(pins&&pins[i]))return true;
  // Special moves change more than origin and destination. Construct the
  // authoritative child only when the fast pin rule cannot settle legality.
  if(ep||v===pred||kingMove&&Math.abs(file(t)-file(i))===2)return !inCheck(applyMove(s,m),c);
  scratch[i]=null;scratch[t]=p;
  const result=!attacked(scratch,kingMove?t:ki,e);
  scratch[i]=p;scratch[t]=v;
  return result;
 }
 if(hunts.length){const legal=hunts.filter(safe);if(legal.length)return legal}
 // On quiet horizon nodes the search only needs to distinguish no legal
 // move from at least one. Forced hunts above still return *every* choice.
 if(firstOnly){
  for(let i=0;i<64;i++)if(b[i]&&side(b[i])===c)
   for(const m of pseudo(s,i))if(safe(m))return [m];
  return [];
 }
 return pseudo(s).filter(safe);
}
function outcome(s,moves){if(s.terminal)return s.terminal;if((moves||legalMoves(s)).length)return null;return inCheck(s)?{winner:opp(s.turn),reason:'checkmate'}:{winner:null,reason:'stalemate'}}
const api={pseudo,initial,legalMoves,applyMove,outcome,inCheck,squareName,parseFen,fen};root.PredatorRules=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:self);
