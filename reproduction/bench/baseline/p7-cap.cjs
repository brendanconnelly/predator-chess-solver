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
 let nodes=0,completed=0, attempted=0;
 const caches={w:new Map(),b:new Map()},maxMemo=180000;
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
  if(nodes>=options.maxNodes)throw STOP;
  nodes++;
  if((nodes&31)===1&&now()>=deadline)throw STOP;
  if(s.terminal)return s.terminal.winner===attacker?{plies:0,pv:[],reason:s.terminal.reason}:null;
  // A checkmate win at depth zero can only be present if the defender
  // is on move and is checked. No terminal stalemate is a forced win.
  if(d===0&&(s.turn===attacker||!R.inCheck(s,s.turn)))return null;
  const tab=caches[attacker],k=key(s),cached=tab.get(k),entry=cached||{no:-1,yes:null};
  if(entry.yes&&entry.yes.plies<=d)return entry.yes;
  if(entry.no>=d)return null;
  const legal=s===state?rootMoves:R.legalMoves(s);
  const end=R.outcome(s,legal);
  if(end)return end.winner===attacker?proven(tab,k,entry,{plies:0,pv:[],reason:end.reason}):fail(tab,k,entry,d);
  if(d===0)return fail(tab,k,entry,0);
  const existential=s.turn===attacker,king=s.board.indexOf(piece(s.turn,'k')),enemy=opposite(s.turn),
   enemyPred=s.board.indexOf(piece(enemy,'x')),enemyKing=s.board.indexOf(piece(enemy,'k'));
  // Ordering is only an optimization: nothing is excluded, and no
  // heuristic score is ever reported as a proof. Favor catch traps,
  // forcing moves, checking threats and moves already proved in deeper
  // bounded searches. Defender failures terminate that candidate early.
  const ranked=legal.map(m=>{
   const child=R.applyMove(s,m);
   const moving=s.board[m.from].toLowerCase(), capture=s.board[m.to],newKing=child.board.indexOf(piece(s.turn,'k')),
    theirPred=child.board.indexOf(piece(enemy,'x')),ourPred=child.board.indexOf(piece(s.turn,'x'));
   let score=0;
   if(child.terminal)score=child.terminal.winner===s.turn?1e7:-1e7;
   else{
    if(capture)score+=capture.toLowerCase()==='x'?35:12;
    if(m.promotion)score+=100;
    if(moving==='k')score+=9*(distance(king,enemyPred)-distance(newKing,theirPred));
    if(ourPred>=0&&enemyKing>=0)score+=distance(ourPred,enemyKing)*4;
    if(R.inCheck(child,enemy))score+=25;
    if(theirPred>=0&&distance(newKing,theirPred)<=1)score+=70;
    // The lure has considerable priority only when a predator is
    // actually aligned with the offered flock and our king can catch it.
    if(theirPred>=0&&['p','n','b'].includes(moving)&&distance(newKing,m.to)===1){
     const dr=Math.abs((m.to>>3)-(theirPred>>3)),df=Math.abs((m.to&7)-(theirPred&7));
     if(!dr||!df||dr===df)score+=90;
    }
   }
   const previous=child.terminal?null:tab.get(key(child));
   if(previous&&previous.yes&&previous.yes.plies<=d-1)score+=existential?1e8:-1e8;
   else if(previous&&previous.no>=d-1)score+=existential?-1e8:1e8;
   return {m,child,score};
  }).sort((a,b)=>b.score-a.score);
  let longest=null;
  for(const {m,child} of ranked){
   const p=search(child,attacker,d-1);
   if(existential&&p)return proven(tab,k,entry,{plies:p.plies+1,pv:[m,...p.pv],reason:p.reason});
   if(!existential&&!p)return fail(tab,k,entry,d);
   if(!existential&&(!longest||longest.plies<p.plies+1))longest={plies:p.plies+1,pv:[m,...p.pv],reason:p.reason};
  }
  if(!existential&&longest)return proven(tab,k,entry,longest);
  return fail(tab,k,entry,d);
 }
 try{
  for(attempted=1;attempted<=maxDepth;attempted++){
   if(now()>=deadline)throw STOP;
   const win=search(state,state.turn,attempted);
   if(win){const r=result('win',win,attempted);if(callback)callback(r);return r}
   const loss=search(state,opposite(state.turn),attempted);
   if(loss){const r=result('loss',loss,attempted);if(callback)callback(r);return r}
   completed=attempted;
   if(callback)callback(result('unknown',null,completed));
  }
 }catch(error){
  if(error!==STOP)throw error;
  return result('unknown',null,completed,{timedOut:true,attemptedDepth:attempted});
 }
 return result('unknown',null,completed,{timedOut:false});
}
const api={solve};root.PredatorProof=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:self);
