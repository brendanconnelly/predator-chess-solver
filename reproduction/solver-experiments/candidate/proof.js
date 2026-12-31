/* Bounded forced-result proof search.
   This is not an evaluation or a draw adjudicator. An attacker needs ONE
   successful move, a defender needs ALL replies covered. A failed bounded
   proof is merely a failure to establish the desired win at that horizon. */
(function(root){
'use strict';
const R=root.PredatorRules || (typeof require==='function'&&require('./rules.js'));
const E=root.PredatorEndgame||(typeof require==='function'&&require('./endgame.js'));
if(!R)throw Error('Load PredatorRules before PredatorProof');
const now=()=>typeof performance!=='undefined'?performance.now():Date.now();
const opposite=c=>c==='w'?'b':'w', distance=(a,b)=>a<0||b<0?9:Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));
const STOP={};
const key=s=>s.board.map(p=>p||'.').join('')+'|'+s.turn+'|'+s.castling+'|'+s.ep+'|'+s.feast.w+','+s.feast.b;
const piece=(c,p)=>c==='w'?p.toUpperCase():p;
function solve(state,options={}){
 const start=now(),maxDepth=Number.isFinite(options.maxDepth)?Math.max(0,Math.min(64,Math.floor(options.maxDepth))):12,
 timeMs=Number.isFinite(options.timeMs)?Math.max(0,options.timeMs):15000,
 deadline=start+timeMs, callback=options.onDepth;
 let nodes=0,completed=0, attempted=0, nodeLimited=false;
 const cap=Number.isFinite(options.maxNodes)?Math.max(0,Math.floor(options.maxNodes)):Infinity;
 const caches={w:new Map(),b:new Map()},maxMemo=180000;
 // Bounded proof cutoff history, separated by side and OR/AND role.
 // All data is local to a single call. These hints solely order legal moves.
 const stats=Array.from({length:4},()=>new Int32Array(4096));
 const killers=Array.from({length:4},()=>Array.from({length:65},()=>[-1,-1]));
 const moveId=m=>m.from*64+m.to;
 function cutoff(bucket,d,m){
  const id=moveId(m),k=killers[bucket][d],h=stats[bucket];
  if(k[0]!==id){k[1]=k[0];k[0]=id;}
  const bonus=Math.min(128,d*d*2);
  h[id]+=bonus-Math.trunc(Math.abs(h[id])*bonus/1024);
 }
 function miss(bucket,d,m){
  const id=moveId(m),h=stats[bucket],bonus=Math.min(32,d*d);
  h[id]+=-bonus-Math.trunc(h[id]*bonus/1024);
 }
 const result=(status,proof=null,depth=completed,extra={})=>({
  status,plies:proof?proof.plies:null,pv:proof?proof.pv:[],depth,nodes,elapsedMs:Math.round((now()-start)*10)/10,
  ...(proof&&proof.reason?{reason:proof.reason}:{}),...extra
 });
 const rootMoves=R.legalMoves(state),initial=R.outcome(state,rootMoves);
 if(initial)return result(initial.winner===null?'draw':initial.winner===state.turn?'win':'loss',{plies:0,pv:[],reason:initial.reason},0);
 const exact=E&&E.solve(state);
 if(exact)return {...result(exact.status,null,0),...exact};
 function record(tab,k,entry){
  if(!tab.has(k)&&tab.size>=maxMemo)tab.clear(); // performance only
  tab.set(k,entry);
 }
 function fail(tab,k,entry,d){
  entry.no=Math.max(d,entry.no);record(tab,k,entry);return null;
 }
 function proven(tab,k,entry,x){
  if(!entry.yes||entry.yes.plies>x.plies)entry.yes=x;
  record(tab,k,entry);return x;
 }
 function search(s,attacker,d){
  if(nodes>=cap){nodeLimited=true;throw STOP;}
  nodes++;
  if((nodes&31)===1&&now()>=deadline)throw STOP;
  if(s.terminal)return s.terminal.winner===attacker?{plies:0,pv:[],reason:s.terminal.reason}:null;
  // A checkmate win at depth zero can only be present if the defender
  // is on move and is checked. No terminal stalemate is a forced win.
  if(d===0&&(s.turn===attacker||!R.inCheck(s,s.turn)))return null;
  const tab=caches[attacker],k=key(s),cached=tab.get(k),entry=cached||{no:-1,yes:null};
  if(entry.yes&&entry.yes.plies<=d)return entry.yes;
  if(entry.no>=d)return null;
  const legal=s===state?rootMoves:R.legalMoves(s,d===0);
  const end=R.outcome(s,legal);
  if(end)return end.winner===attacker?proven(tab,k,entry,{plies:0,pv:[],reason:end.reason}):fail(tab,k,entry,d);
  if(d===0)return fail(tab,k,entry,0);
  const existential=s.turn===attacker;
  const bucket=(s.turn==='w'?0:2)+(existential?0:1);
  const b=s.board,c=s.turn,enemy=opposite(c),ki=b.indexOf(piece(c,'k')),xi=b.indexOf(piece(enemy,'x'));
  // The king catch is the only legal move; a legal hunt when the mover is
  // already on eleven wins at once. Both sides' perspectives are handled.
  const first=legal[0],firstKind=b[first.from].toLowerCase();
  if(firstKind==='k'&&first.to===xi||firstKind==='x'&&b[first.to]&&s.feast[c]===11){
   return existential?proven(tab,k,entry,{plies:1,pv:[first],reason:firstKind==='k'?'catch':'feast'}):fail(tab,k,entry,d);
  }
  // With a single attacker ply left the only other winning move is
  // checkmate. Avoid scoring children, but validate any check with the
  // authoritative legal generator (including compulsory king catches).
  if(existential&&d===1){
   for(const m of legal){
    const child=R.applyMove(s,m);
    if(!R.inCheck(child,enemy))continue;
    if(R.legalMoves(child,true).length===0)return proven(tab,k,entry,{plies:1,pv:[m],reason:'checkmate'});
   }
   return fail(tab,k,entry,d);
  }
  // Try a previous bounded refutation first, without creating every
  // sibling. A hint affects ordering only. All alternatives remain legal.
  let ordered=legal;
  if(legal.length>1){
   const ownX=b.indexOf(piece(c,'x')),ek=b.indexOf(piece(enemy,'k'));
   const score=m=>{
    if(entry.hint&&entry.hint.from===m.from&&entry.hint.to===m.to)return 1e7;
    const mk=b[m.from].toLowerCase(),v=b[m.to],newK=mk==='k'?m.to:ki;
    let n=m.promotion?100:0;
    if(v)n+=v.toLowerCase()==='x'?35:12;
    if(mk==='k')n+=9*(distance(ki,xi)-distance(newK,xi));
    if(mk==='x')n+=4*distance(m.to,ek);else if(ownX>=0)n+=4*distance(ownX,ek);
    if(xi>=0&&distance(newK,xi)===1)n+=70;
    if(xi>=0&&'pnb'.includes(mk)&&distance(newK,m.to)===1){const dr=Math.abs((m.to>>3)-(xi>>3)),df=Math.abs((m.to&7)-(xi&7));if(!dr||!df||dr===df)n+=90;}
    const id=moveId(m),recent=killers[bucket][d];
    // Tactical geometry remains primary. Historical refutations supplement
    // it, but can never skip an unsearched reply.
    n+=stats[bucket][id]/8;
    if(id===recent[0])n+=24;else if(id===recent[1])n+=12;
    return n;
   };
   ordered=legal.map(m=>({m,v:score(m)})).sort((a,b)=>b.v-a.v).map(a=>a.m);
  }
  let longest=null;
  for(const m of ordered){
   const child=R.applyMove(s,m),p=search(child,attacker,d-1);
   if(existential&&p){cutoff(bucket,d,m);entry.hint=m;return proven(tab,k,entry,{plies:p.plies+1,pv:[m,...p.pv],reason:p.reason});}
   if(!existential&&!p){cutoff(bucket,d,m);entry.hint=m;return fail(tab,k,entry,d);}
   miss(bucket,d,m);
   if(!existential&&(!longest||longest.plies<p.plies+1))longest={plies:p.plies+1,pv:[m,...p.pv],reason:p.reason};
  }
  if(!existential&&longest)return proven(tab,k,entry,longest);
  return fail(tab,k,entry,d);
 }
 try{
  for(attempted=1;attempted<=maxDepth;attempted++){
   if(now()>=deadline)throw STOP;
   // A catch, feast or checkmate is delivered on the winner's own
   // ply. Root terminals were handled above. At an unchanged parity no
   // NEW win can exist since the last completed opposite-color iteration.
   const win=(attempted&1)&&search(state,state.turn,attempted);
   if(win){const r=result('win',win,attempted);if(callback)callback(r);return r}
   const loss=!(attempted&1)&&search(state,opposite(state.turn),attempted);
   if(loss){const r=result('loss',loss,attempted);if(callback)callback(r);return r}
   completed=attempted;
   if(callback)callback(result('unknown',null,completed));
  }
 }catch(error){
  if(error!==STOP)throw error;
  return result('unknown',null,completed,{timedOut:!nodeLimited,nodeLimited,attemptedDepth:attempted});
 }
 return result('unknown',null,completed,{timedOut:false});
}
const api={solve};root.PredatorProof=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:self);
