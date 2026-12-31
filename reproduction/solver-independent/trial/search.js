/* Predator Lab: original, time-limited multi-line alpha-beta search.
   Scores are heuristic centipawn-like units for the player to move, not win
   probabilities. Terminal wins/losses are ±(100000 – plies from the root).
   Each returned PV starts with its root move. Depth excludes tactical extensions. */
(function (g) {
  'use strict';
  const MATE=100000, INF=200000, STOP={}, now=()=>g.performance?.now?.() ?? Date.now(),
    value={p:100,n:305,b:321,r:495,q:860,k:0,x:0}, sq=[];
  const rays=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]],
    jumps=[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
  for (let i=0;i<64;i++){
    const r=i>>3,c=i&7, walks=rays.map(([dr,dc])=>{let y=r+dr,x=c+dc,ls=[];while(y>=0&&y<8&&x>=0&&x<8){ls.push(y*8+x);x+=dc;y+=dr;}return ls;});
    sq[i]={c,r,walks,knight:jumps.map(([dr,dc])=>[r+dr,c+dc]).filter(([y,x])=>x>=0&&x<8&&y>=0&&y<8).map(([y,x])=>y*8+x),center:7-(Math.abs(r-3.5)+Math.abs(c-3.5))};
  }
  const wh=p=>p>='A'&&p<='Z', dist=(a,b)=>Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7))),
    code=m=>m.from*64+m.to, feast=(s,white)=>s.feast?.[white?'w':'b']||0,
    mval=(s,m)=>{const p=s.board[m.from].toLowerCase(),target=s.board[m.to]?.toLowerCase(); if(p==='k'&&target==='x')return 99999;
      if(p==='x'&&target)return 3200+value[target];if(target==='x')return 70;
      return (m.promotion?2000:0)+(target?1000+value[target]-(value[p]||0)/12:0)+(p==='p'&&s.ep===m.to?1100:0);};
  function evaluate(s){
    let score=0, kings=[-1,-1], preds=[-1,-1], flock=[0,0], bishops=[0,0], activity=[0,0], b=s.board;
    const attacks=[new Uint8Array(64),new Uint8Array(64)], hunted=[[],[]], exits=[[],[]], screens=[0,0];
    for(let i=0;i<64;i++){
      const p=b[i];if(!p)continue;const a=wh(p)?0:1,sg=a?-1:1,t=p.toLowerCase(),q=sq[i],r=q.r,c=q.c;
      let v=value[t]||0;
      if(t==='p'){flock[a]++;const adv=a?r-1:6-r;v+=4*adv+5*Math.max(0,adv-3)**2+q.center*2;
        const row=r+(a?1:-1);if(row>=0&&row<8){if(c)attacks[a][row*8+c-1]++;if(c<7)attacks[a][row*8+c+1]++;}}
      if(t==='n'){flock[a]++;v+=q.center*5;for(const j of q.knight){attacks[a][j]++;if(!b[j]||wh(b[j])!==wh(p))activity[a]++;}}
      if(t==='k'){kings[a]=i;for(const ray of q.walks)if(ray.length)attacks[a][ray[0]]++;
        v+=(c===1||c===2||c===6?9:0);}
      if(t==='b'){flock[a]++;bishops[a]++;v+=q.center*2;}
      if(t==='x')preds[a]=i;
      if(t==='x'||t==='b'||t==='r'||t==='q'){
        for(let n=0;n<8;n++){const diag=!!(rays[n][0]&&rays[n][1]);if(t==='b'&&!diag||t==='r'&&diag)continue;
          for(const j of q.walks[n]){const z=b[j];if(t!=='x')attacks[a][j]++;
            if(!z){activity[a]+=t==='x'?.25:1;if(t==='x')exits[a].push(j);continue;}
            if(wh(z)!==wh(p)){if(t==='x'&&'pbn'.includes(z.toLowerCase()))hunted[a].push(j);else if(t!=='x')activity[a]++;
              if(t==='x'&&'rq'.includes(z.toLowerCase())){
                const walk=q.walks[n],start=walk.indexOf(j);
                for(let u=start+1;u<walk.length;u++){const shielded=b[walk[u]];if(!shielded)continue;
                  if(wh(shielded)===wh(z)&&'pbn'.includes(shielded.toLowerCase()))screens[1-a]++;break;}
              }
            }
            break;}
        }
      }
      score+=sg*v;
    }
    // Absolute pin of our predator to our own king: a predator cannot
    // abandon this ray, even to feed. This inexpensive filter is not a
    // full legal generator; check evasions are still decided by search.
    function pinRay(a){
      const king=kings[a],pred=preds[a];if(king<0||pred<0)return null;
      for(let n=0;n<8;n++){const walk=sq[king].walks[n];let seen=false;
        for(const j of walk){const z=b[j];if(!z)continue;
          if(!seen){if(j!==pred)break;seen=true;continue;}
          const t=z.toLowerCase(),diag=!!(rays[n][0]&&rays[n][1]);
          if((wh(z)?0:1)!==a&&(t==='q'||(diag?t==='b':t==='r')))return walk;
          break;
        }
      }return null;
    }
    const prof=[];
    for(let a=0;a<2;a++){
      const p=preds[a],k=kings[1-a],pin=pinRay(a),legal=j=>!pin||pin.includes(j);
      let feeds=0,safeFeeds=0,bestMeal=0,unsafeMeal=0,free=0,far=0;
      if(p>=0&&k>=0){
        for(const j of exits[a])if(legal(j)&&dist(j,k)>1){free++;if(dist(j,k)>=3)far++;}
        for(const j of hunted[a])if(legal(j)){
          feeds++;const material=value[b[j].toLowerCase()]||0;
          if(dist(j,k)>1){safeFeeds++;bestMeal=Math.max(bestMeal,material);}else unsafeMeal=Math.max(unsafeMeal,material);
        }
      }
      prof[a]={p,k,feeds,safeFeeds,bestMeal,unsafeMeal,free,far,pin};
    }
    // Potential bait squares: the opponent can move an edible
    // piece into an empty, visible square adjacent to its own king.
    // Threat is largest when our predator currently has no safe meals.
    // This is only a geometric heuristic. Actual exact threat detection
    // still replays all legal replies and respects pins/check.
    function baitable(a,j){
      const other=1-a,r=sq[j].r,c=sq[j].c,enemyPawn=other?'p':'P',enemyKnight=other?'n':'N',enemyBishop=other?'b':'B';
      const back=r+(other?-1:1);
      if(back>=0&&back<8&&b[back*8+c]===enemyPawn)return true;
      const doubleBack=r+(other?-2:2);
      if((other?r===3:r===4)&&doubleBack>=0&&doubleBack<8&&!b[back*8+c]&&b[doubleBack*8+c]===enemyPawn)return true;
      for(const i of sq[j].knight)if(b[i]===enemyKnight)return true;
      for(let n=0;n<8;n++)if(rays[n][0]&&rays[n][1]){
        for(const i of sq[j].walks[n]){
          if(!b[i])continue;
          if(b[i]===enemyBishop)return true;
          break;
        }
      }return false;
    }
    for(let a=0;a<=1;a++){
      const other=1-a,sg=a?-1:1,{p,k,feeds,safeFeeds,bestMeal,free,far,pin}=prof[a];let v=0;const ownTurn=s.turn===(a?'b':'w');
      if(p>=0&&k>=0&&safeFeeds<=1){let bait=0;
        for(const j of exits[a])if(dist(j,k)===1&&(!pin||pin.includes(j))&&baitable(a,j))bait++;
        const amount=Math.min(3,bait)*(safeFeeds===0?36:9);
        v-=amount*(ownTurn?.45:1.3);
      }
      if(p>=0&&k>=0&&feeds>0&&safeFeeds<=3){
        let appro=0;
        const targets=hunted[a].filter(j=>!pin||pin.includes(j));
        for(const ray of sq[k].walks){if(!ray.length)continue;const j=ray[0],z=b[j];
          if(attacks[a][j]||(z&&(wh(z)?0:1)===other))continue;
          if(targets.length&&targets.every(t=>dist(j,t)===1))appro++;
        }
        // Opponent can slide its king into the set of currently visible
        // prey squares, turning every legal-feeling meal into poison.
        // Exact check later models the relocation, check and forced rules.
        if(appro)v-=Math.min(2,appro)*(ownTurn?32:92);
      }
      v+=Math.min(46,activity[a])*1.4+(bishops[a]>=2?15:0)+Math.min(3,screens[a])*11;
      const fed=feast(s,!a),remaining=12-fed;
      const feastPossible=remaining<=flock[other];
      // Feast is valuable only if still mathematically possible and close;
      // every ordinary capture/promotion of an opposing original flock
      // member makes 12 unattainable.
      if(feastPossible&&remaining<5)v+=(5-remaining)**2*8;
      if(p>=0&&k>=0){
        const d=dist(p,k),choices=feeds?safeFeeds:free;
        if(d===1)v-=ownTurn?120:1000; // exact catches are handled elsewhere
        else if(d===2)v-=40;else if(d===3)v-=12;
        if(d<=3&&choices<=2)v-=(3-choices)*(d<=2?65:26);
        if(d<=2&&far===0)v-=45;
        if(pin&&d<=3)v-=30;
        if(!feeds&&d>2)v+=Math.min(10,free)*2;
      }
      if(feeds){
        v+=Math.min(3,safeFeeds)*7+bestMeal*(ownTurn?.22:.08);
        // The tactical score must distinguish choice of safe feed from
        // forced poison. If all pseudo-legal feeds are poisoned, punish
        // heavily even if it isn't this side's turn yet.
        if(!safeFeeds&&!(feastPossible&&remaining===1))v-=ownTurn?550:280;
        else if(safeFeeds===1&&feeds>1)v-=45;
        if(feastPossible&&remaining===1)v+=ownTurn?900:220;
      }
      // The king is an attacking piece in this variant but must survive
      // standard checks. Assess reachable stopping squares, not phantom
      // predator attacks (the predator never gives check).
      const king=kings[a],ep=preds[other];if(king>=0){
        let mobility=0,approaches=0,danger=0;const kd=ep>=0?dist(king,ep):9;
        for(const ray of sq[king].walks){if(!ray.length)continue;const j=ray[0],z=b[j];
          if(attacks[other][j]){danger++;continue;}
          if(z&&(wh(z)?0:1)===a)continue;
          mobility++;if(ep>=0&&dist(j,ep)<kd)approaches++;
        }
        v+=mobility*4-danger*5;
        if(ep>=0&&kd<=4){
          const trap=prof[other].feeds?prof[other].safeFeeds:prof[other].free;
          v+=approaches*(trap<=2?16:7);
          if(kd===2&&approaches>0&&trap<=2)v+=40;
        }
      }
      score+=sg*v;
    }
    return Math.round(s.turn==='w'?score:-score);
  }
  function analyze(state,opts={}){
    const R=g.PredatorRules,E=g.PredatorEndgame,O=g.PredatorOpening;if(!R)throw Error('Rules are not loaded');
    const enter=now(), clamp=(x,def,lo,hi)=>Number.isFinite(+x)?Math.max(lo,Math.min(hi,+x)):def,
      budget=clamp(opts.timeMs,600,5,30000), depthLimit=clamp(opts.maxDepth,5,1,32)|0,
      nBest=clamp(opts.topN,3,1,16)|0, deadline=enter+budget;
    let nodes=0,hits=0;const table=new Map(),history=[new Int16Array(4096),new Int16Array(4096)],
      killers=new Int16Array(128).fill(-1),elapsed=()=>Math.max(0,Math.round(now()-enter)),
      check=()=>{if((opts.maxNodes&&nodes>=opts.maxNodes)||now()>=deadline)throw STOP;},
      // Current variant has no fifty-move or repetition rule, so clocks do not affect legal play.
      key=s=>s.board.join(',')+'|'+s.turn+s.castling+':'+s.ep+':'+feast(s,true)+','+feast(s,false),
      apply=(s,m)=>R.applyLegal?R.applyLegal(s,m):R.applyMove(s,m,true),
      terminal=(s,o,ply)=>o.winner==null?0:o.winner===s.turn?MATE-ply:-MATE+ply,
      encode=(v,ply)=>v>MATE-1000?v+ply:v<1000-MATE?v-ply:v,
      decode=(v,ply)=>v>MATE-1000?v-ply:v<1000-MATE?v+ply:v;
    // Optional exact closed four-piece endgame tablebase. All scores have the same
    // root-relative ply convention as terminal search results. Draws mean that
    // neither player can force a finite win under the documented rules.
    const lookup=s=>E?.lookup(s)||null;
    function exactScore(e,ply){return e.status==='draw'?0:e.status==='win'?MATE-ply-e.plies:-MATE+ply+e.plies;}
    function solvedScore(s,ply){
      if(s.terminal)return terminal(s,s.terminal,ply);
      const e=lookup(s);return e?exactScore(e,ply):null;
    }
    function solvedPV(s,ply,result,max=24){
      if(result.status==='draw')return []; // no finite terminal line to report
      const pv=[];let p=s,remaining=result.plies;
      while(remaining>0&&pv.length<max&&!p.terminal){
        check();const expectation=exactScore(result,ply);
        let found=null,nextResult=null,nextState=null;
        for(const m of R.legalMoves(p)){
          const child=apply(p,m),score=solvedScore(child,ply+1);
          if(score!==null&&-score===expectation){found=m;nextState=child;nextResult=lookup(child);break;}
        }
        if(!found)break;
        pv.push(found);p=nextState;ply++;remaining--;
        if(!nextResult)break;
        result=nextResult;
      }
      return pv;
    }
    function info(s){
      const w=s.turn==='w', b=s.board;
      return {king:b.indexOf(w?'K':'k'),enemyKing:b.indexOf(w?'k':'K'),pred:b.indexOf(w?'X':'x'),enemyPred:b.indexOf(w?'x':'X')};
    }
    function rayVisible(b,start,to,ignore){
      if(start<0||to===start)return false;
      const dr=(to>>3)-(start>>3),dc=(to&7)-(start&7);if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return false;
      const step=Math.sign(dr)*8+Math.sign(dc);
      for(let j=start+step;j!==to;j+=step)if(j!==ignore&&b[j])return false;
      return true;
    }
    function lure(s,m,ix){
      // Move an edible piece into the predator's sight beside our king.
      if(ix.enemyPred<0||ix.king<0||dist(ix.king,m.to)>1)return false;
      const p=s.board[m.from].toLowerCase();
      return !m.promotion&&'pbn'.includes(p)&&rayVisible(s.board,ix.enemyPred,m.to,m.from);
    }
    const quiet=(s,m)=>!s.board[m.to]&&!m.promotion&&!(s.board[m.from].toLowerCase()==='p'&&s.ep===m.to);
    // Broad geometric lure detector. A discovery moving a blocker AWAY
    // from a predator ray can be just as deadly as offering a new pawn.
    const aligned=(a,b)=>a>=0&&b>=0&&((a>>3)===(b>>3)||(a&7)===(b&7)||Math.abs((a>>3)-(b>>3))===Math.abs((a&7)-(b&7)));
    function potentialFeedChange(s,m,ix){
      if(ix.enemyPred<0||ix.king<0)return false;
      const type=s.board[m.from].toLowerCase(),victim=s.board[m.to]?.toLowerCase();
      return type==='k'||victim==='x'||aligned(ix.enemyPred,m.from)||aligned(ix.enemyPred,m.to)||
        type==='p'&&s.ep===m.to;
    }
    // Inspect pseudo-ray meals cheaply before legal generation. It is only
    // a filter: the legal generator below handles pins, check and the
    // unconditional priority of a king catch. A nonpoison meal may be
    // pinned, hence any geometrically poisoned meal merits a full check.
    function rayMeals(s,ix){
      const b=s.board,p=ix.pred,k=ix.enemyKing;if(p<0||k<0)return {poison:0,other:0};
      let poison=0,other=0;
      for(const walk of sq[p].walks)for(const i of walk){
        const z=b[i];if(!z)continue;
        if(wh(z)!==wh(b[p])&&'pnb'.includes(z.toLowerCase())){if(dist(i,k)===1)poison++;else other++;}
        break;
      }
      return {poison,other};
    }
    function forcedPoisonReply(child){
      if(child.terminal||feast(child,child.turn==='w')===11)return null;
      const ix=info(child);
      if(ix.king>=0&&ix.enemyPred>=0&&dist(ix.king,ix.enemyPred)===1)return null;
      if(!rayMeals(child,ix).poison)return null;
      const replies=R.legalMoves(child,true);
      if(!replies.length||!replies.every(z=>child.board[z.from]?.toLowerCase()==='x'&&child.board[z.to]&&dist(ix.enemyKing,z.to)===1))return null;
      return [replies[0],{from:ix.enemyKing,to:replies[0].to}];
    }
    function forcesPoison(s,m,ix){
      if(!potentialFeedChange(s,m,ix))return false;
      const child=apply(s,m);return !!child.terminal||!!forcedPoisonReply(child);
    }
    // Separate finite proof kernel for feed leashes. Selective ATTACKER
    // candidates may omit a win; every included defender move must be
    // covered. Positive results are proofs, absent results never losses.
    const probeMemo=new Map();
    function proveCatch(s,max,limit,provided){
      if(max<1||!limit())return null;
      nodes++;check();
      const ix=info(s),b=s.board,k=key(s)+'|catch'+max;
      if(s.terminal)return null;
      if(ix.king>=0&&ix.enemyPred>=0&&dist(ix.king,ix.enemyPred)===1)
        return [{from:ix.king,to:ix.enemyPred}];
      if(probeMemo.has(k))return probeMemo.get(k);
      const moves=provided||R.legalMoves(s);
      if(!moves.length)return null;
      if(feast(s,s.turn==='w')===11&&b[moves[0].from]?.toLowerCase()==='x'&&b[moves[0].to]&&'pnb'.includes(b[moves[0].to].toLowerCase()))return [moves[0]];
      if(max<3)return null;
      // Try all moves that can change predator feeding lines, including
      // quiet king moves. A move can also terminally win by direct capture.
      const candidates=moves.filter(m=>potentialFeedChange(s,m,ix));
      let prepared=[];
      for(const m of candidates){
        if(!limit())return null;
        nodes++;check();
        const child=apply(s,m);
        if(child.terminal&&child.terminal.winner===s.turn)return [m];
        const reply=forcedPoisonReply(child);
        if(reply){const pv=[m,...reply];probeMemo.set(k,pv);return pv;}
        if(max>=5){
          const ci=info(child);
          if(feast(child,child.turn==='w')===11||!rayMeals(child,ci).poison&&!rayMeals(child,ci).other)continue;
          const replies=R.legalMoves(child,true);
          if(replies.length&&replies.length<=5&&replies.every(z=>child.board[z.from]?.toLowerCase()==='x'&&child.board[z.to]))prepared.push({m,child,replies});
        }
      }
      if(max>=5)for(const {m,child,replies} of prepared){
        let longest=null,ok=true;
        for(const reply of replies){
          if(!limit())return null;
          const continuation=proveCatch(apply(child,reply),max-2,limit);
          if(!continuation){ok=false;break;}
          if(!longest||continuation.length+1>longest.length)longest=[reply,...continuation];
        }
        if(ok&&longest){const pv=[m,...longest];probeMemo.set(k,pv);return pv;}
      }
      // Only cache negative probes when all selected candidates were
      // checked before budget exhaustion (still not a global disproof).
      if(limit())probeMemo.set(k,null);return null;
    }
    function order(s,moves,prefer,ply,ix){
      if(moves.length<2)return moves;
      const h=history[s.turn==='w'?0:1], k1=killers[ply*2], k2=killers[ply*2+1];
      return moves.map(m=>{const c=code(m),p=s.board[m.from].toLowerCase(),t=s.board[m.to]?.toLowerCase();
        const risk=ix.enemyKing>=0&&p==='x'&&dist(ix.enemyKing,m.to)===1? -90000:0;
        let bait=0;
        if(lure(s,m,ix))bait=forcesPoison(s,m,ix)?20000:600;
        const hunt=t==='x'&&p!=='k'&&ix.king>=0&&dist(ix.king,m.to)<=2?3000:0;
        const approach=p==='k'&&ix.enemyPred>=0&&dist(ix.king,ix.enemyPred)<=4?35*(dist(ix.king,ix.enemyPred)-dist(m.to,ix.enemyPred)):0;
        const distanceRisk=p==='x'&&ix.enemyKing>=0&&dist(m.to,ix.enemyKing)===2?-30:0;
        return [m,(prefer===c?1e6:0)+mval(s,m)+risk+bait+hunt+approach+distanceRisk+h[c]*0.7+(k1===c?800:k2===c?650:0)];
      }).sort((a,b)=>b[1]-a[1]).map(x=>x[0]);
    }
    function record(k,entry){
      if(!table.has(k)&&table.size>=32000)return;table.set(k,entry);
    }
    function tree(s,depth,alpha,beta,ply,qleft){
      nodes++;check();
      if(s.terminal)return {score:terminal(s,s.terminal,ply),pv:[]};
      const ix=info(s),b=s.board;
      // A king catch is unconditional even when checked and when x is guarded.
      if(ix.king>=0&&ix.enemyPred>=0&&dist(ix.king,ix.enemyPred)===1)
        return {score:MATE-ply-1,pv:[{from:ix.king,to:ix.enemyPred}]};
      const solved=lookup(s);
      if(solved)return {score:exactScore(solved,ply),pv:solvedPV(s,ply,solved)};
      const oldAlpha=alpha,oldBeta=beta, k=key(s), hit=table.get(k);
      const useful=hit&&hit.depth>=Math.max(0,depth)&&hit.qleft>=qleft;
      if(useful&&hit.bound!==undefined){
        const v=decode(hit.score,ply);
        if(hit.bound===0||hit.bound===1&&v>=beta||hit.bound===-1&&v<=alpha){hits++;return {score:v,pv:hit.pv};}
      }
      let moves=hit?.moves||R.legalMoves(s,depth<=0&&qleft<=0);
      const o=R.outcome(s,moves);
      if(o)return {score:terminal(s,o,ply),pv:[]};
      let best=-INF,pv=[],stand;
      const p0=b[moves[0].from].toLowerCase(),to0=b[moves[0].to]?.toLowerCase(),forced=p0==='x'&&to0&&'pbn'.includes(to0);
      if(forced&&feast(s,s.turn==='w')===11)return {score:MATE-ply-1,pv:[moves[0]]};
      // Every legal hunt leads directly into the opposing king's capture range.
      // This is an exact two-ply loss, not merely a material-evaluation penalty.
      if(forced&&ix.enemyKing>=0&&moves.every(m=>dist(ix.enemyKing,m.to)===1))
        return {score:-MATE+ply+2,pv:[moves[0],{from:ix.enemyKing,to:moves[0].to}]};
      const rawMoves=moves;
      // Exact bound: in a nonterminal node with legal moves, the player
      // can win no sooner than its next ply and lose no sooner than the
      // opponent's next ply. Fail-soft bounds only, not proof/PV labels.
      if(alpha>=MATE-ply-1)return {score:MATE-ply-1,pv:[]};
      if(beta<=-MATE+ply+2)return {score:-MATE+ply+2,pv:[]};
      // At feast < 11, hunting into the enemy king's ring loses in two
      // plies EVEN IF that king is checked, pinned, or its catch square
      // is defended. All-poison case returned an explicit witness above.
      // With a nonpoison alternative, a two-ply loss can never outrank
      // that alternative (it can at most tie). Internal nodes only; root
      // MultiPV, forced book and proof search still expose all replies.
      if(forced&&moves.length>1&&ix.enemyKing>=0&&moves.some(m=>dist(ix.enemyKing,m.to)===1))
        moves=moves.filter(m=>dist(ix.enemyKing,m.to)!==1);
      if(depth<=0){
        // Never stand pat in a compulsory hunt. Extend a short forced-capture
        // chain past the nominal quiescence limit; each such ply eats a flock
        // member, and the extra tail is explicitly bounded at three plies.
        if(qleft<=0&&(!forced||qleft<=-3)){const score=hit?.staticEval??evaluate(s);if(!hit)record(k,{score,pv:[],depth:0,qleft,staticEval:score,bound:0});return {score,pv:[]};}
        if(!forced&&!R.inCheck(s,s.turn)){
          best=stand=hit?.staticEval??evaluate(s);if(best>=beta)return {score:best,pv:[]};if(best>alpha)alpha=best;
        }
      }
      const allMoves=rawMoves;
      if(depth<=0&&stand!==undefined){
        moves=moves.filter(m=>!quiet(s,m)&&b[m.to]?.toLowerCase()!=='x'||qleft>=2&&(lure(s,m,ix)||
          b[m.to]?.toLowerCase()==='x'&&ix.king>=0&&dist(ix.king,m.to)<=3)||forcesPoison(s,m,ix));
        if(!moves.length){if(!hit||hit.depth<=0&&hit.qleft<=qleft)record(k,{score:stand,pv:[],staticEval:stand,depth:0,qleft,bound:0});return {score:best,pv:[]};}
      }
      moves=order(s,moves,hit?.pv?.length?code(hit.pv[0]):-1,ply,ix);
      // Forced moves do not justify null-move pruning. Search every candidate, using
      // a narrow principal-variation probe for siblings and re-search improvements.
      let count=0;
      for(const m of moves){
        const next=apply(s,m),nd=depth-1,nq=depth>0?qleft:qleft-1;
        let child;
        if(count++&&alpha> -INF&&alpha+1<beta){
          child=tree(next,nd,-alpha-1,-alpha,ply+1,nq);
          if(-child.score>alpha&&-child.score<beta)child=tree(next,nd,-beta,-alpha,ply+1,nq);
        }else child=tree(next,nd,-beta,-alpha,ply+1,nq);
        const v=-child.score;if(v>best){best=v;pv=[m,...child.pv];}
        if(v>alpha)alpha=v;if(alpha>=beta){
          if(depth>0&&quiet(s,m)){
            const c=code(m),h=history[s.turn==='w'?0:1];h[c]=Math.min(8000,h[c]+depth*depth*10);
            if(ply<64&&killers[ply*2]!==c){killers[ply*2+1]=killers[ply*2];killers[ply*2]=c;}
          }break;
        }
      }
      const result={score:best,pv};
      if(!hit||hit.depth<=Math.max(depth,0))record(k,{score:encode(best,ply),pv,depth:Math.max(depth,0),qleft,moves:depth>0?allMoves:undefined,
        staticEval:stand??hit?.staticEval,bound:best<=oldAlpha?-1:best>=oldBeta?1:0});return result;
    }
    let rootMoves=R.legalMoves(state);const ro=R.outcome(state,rootMoves);
    if(ro||!rootMoves.length)return {lines:[],depth:0,nodes,elapsedMs:elapsed(),ttHits:hits};
    const solvedRoot=lookup(state);
    if(solvedRoot){
      // Score every legal move before building the top variations; a table hit
      // fully settles the root, regardless of the ordinary depth limit.
      const exactLines=[];for(const move of rootMoves){const child=apply(state,move),score=solvedScore(child,1);
        if(score===null){exactLines.length=0;break;}
        exactLines.push({move,score:score===0?0:-score,child,pv:[move]});}
      if(exactLines.length===rootMoves.length){
        exactLines.sort((a,b)=>b.score-a.score);
        const lines=exactLines.slice(0,nBest).map(({move,score,child,pv})=>{
          // A short deadline can truncate a displayed line, but cannot change
          // the exact root ranking. Terminal distance still comes from lookup.
          const childResult=lookup(child);
          if(childResult&&childResult.status!=='draw')try{pv.push(...solvedPV(child,1,childResult));}catch(e){if(e!==STOP)throw e;}
          return {move,score,pv};
        });
        const result={lines,depth:1,nodes:rootMoves.length,elapsedMs:elapsed(),ttHits:0,exact:true,source:'four-piece tablebase'};
        if(typeof opts.onDepth==='function')opts.onDepth(result);return result;
      }
    }
    // Opening entries are independently replayed by the opening module, with
    // every defending reply forced. A witness establishes a win WITHIN its
    // length, not an exact shortest distance. Never prefer a proved losing
    // move to an unproved alternative, including the emergency fallback.
    let excluded=[];
    if(O&&state.fullmove<=7){
      const book=O.lookup(state);
      if(book?.win?.pv?.length){
        const pv=book.win.pv,result={lines:[{move:pv[0],score:MATE-pv.length,pv,proofBound:true}],
          depth:1,nodes,elapsedMs:elapsed(),ttHits:hits,openingProof:true,solvedStart:!!book.solvedStart,source:book.solvedStart?'verified initial-game strategy':'verified opening proof'};
        if(typeof opts.onDepth==='function')opts.onDepth(result);return result;
      }
      const known=new Map((book?.losses||[]).map(l=>[code(l.move),l]));
      // A separately proved win in one of the immediate children is also a
      // proved loss for that root move, even if no avoid entry was supplied.
      for(const move of rootMoves){
        if(known.has(code(move)))continue;
        if(now()>=deadline)break;
        const answer=O.lookup(apply(state,move))?.win;
        if(answer?.pv?.length)known.set(code(move),{move,pv:[move,...answer.pv],reason:answer.reason});
      }
      excluded=Array.from(known.values()).map(l=>({...l,score:-MATE+l.pv.length,proofBound:true}));
      if(known.size){
        const remaining=rootMoves.filter(m=>!known.has(code(m)));
        if(!remaining.length){
          const lines=excluded.slice().sort((a,b)=>b.score-a.score).slice(0,nBest),
            result={lines,depth:1,nodes,elapsedMs:elapsed(),ttHits:hits,openingProof:true,solvedStart:!!book?.solvedStart,source:book?.solvedStart?'verified initial-game strategy':'verified opening proofs',excluded};
          if(typeof opts.onDepth==='function')opts.onDepth(result);return result;
        }
        rootMoves=remaining;
      }
    }
    // Before spending all remaining time on heuristic depth, run a
    // bounded exact tactical scan. Every examined move is charged to the
    // node budget. A proof can prune a definite blunder, not an unknown.
    const tacticalStart=nodes,tacticalDeadline=Math.min(deadline,enter+budget*.27);
    const tacticalNodeLimit=opts.maxNodes?Math.max(8,Math.floor(opts.maxNodes*.30)):Math.min(500,Math.floor(budget*1.6)+20);
    const limit=()=>nodes-tacticalStart<tacticalNodeLimit&&now()<tacticalDeadline;
    if(budget>=30&&limit())try{
      const pv=proveCatch(state,5,limit,rootMoves);
      if(pv?.length){
        const result={lines:[{move:pv[0],score:MATE-pv.length,pv,proofBound:true}],depth:1,nodes,elapsedMs:elapsed(),ttHits:hits,tacticalProof:true,source:'verified tactical leash',excluded};
        if(typeof opts.onDepth==='function')opts.onDepth(result);return result;
      }
      const losses=[];
      for(const move of rootMoves){
        if(!limit())break;
        const child=apply(state,move),pv=proveCatch(child,3,limit);
        if(pv?.length)losses.push({move,pv:[move,...pv],score:-MATE+1+pv.length,proofBound:true,reason:'proved opposing tactical catch'});
      }
      if(losses.length){
        const denied=new Set(losses.map(x=>code(x.move))),others=rootMoves.filter(m=>!denied.has(code(m)));
        if(!others.length){
          const lines=losses.sort((a,b)=>b.score-a.score).slice(0,nBest),result={lines,depth:1,nodes,elapsedMs:elapsed(),ttHits:hits,tacticalProof:true,source:'verified tactical losses',excluded:excluded.concat(losses)};
          if(typeof opts.onDepth==='function')opts.onDepth(result);return result;
        }
        rootMoves=others;excluded=excluded.concat(losses);
      }
    }catch(e){if(e!==STOP)throw e;}
    let ordered=order(state,rootMoves,-1,0,info(state)),complete=[],depthDone=0, partial=[];
    const fallback=()=>ordered.slice(0,nBest).map(move=>{const child=apply(state,move),ix=info(child);
      const catchMove=!child.terminal&&ix.enemyPred>=0&&ix.king>=0&&dist(ix.enemyPred,ix.king)===1?{from:ix.king,to:ix.enemyPred}:null;
      return {move,score:child.terminal?-terminal(child,child.terminal,1):catchMove?-MATE+2:-evaluate(child),pv:catchMove?[move,catchMove]:[move]};}).sort((a,b)=>b.score-a.score);
    try {
      for(let depth=1;depth<=depthLimit;depth++){
        const entries=[],rootScores=[];partial=entries;
        for(const move of ordered){
          check();const gate=entries.length<nBest?-INF:entries[nBest-1].score;
          const child=tree(apply(state,move),depth-1,-INF,-gate,1,depth===1?0:2),score=-child.score;
          rootScores.push({move,score});
          if(entries.length<nBest||score>gate){
            entries.push({move,score,pv:[move,...child.pv]});entries.sort((a,b)=>b.score-a.score);
            if(entries.length>nBest)entries.pop();
          }
        }
        depthDone=depth;complete=entries;
        if(typeof opts.onDepth==='function')opts.onDepth({depth,lines:complete,nodes,elapsedMs:elapsed(),ttHits:hits,excluded});
        if(complete.every(l=>l.score>=MATE-1)&&complete.length===Math.min(nBest,rootMoves.length))break;
        if(complete.length&&complete[0].score===-MATE+2&&complete.every(l=>l.score===-MATE+2&&l.pv.length===2))break;
        rootScores.sort((a,b)=>b.score-a.score);ordered=rootScores.map(x=>x.move);
      }
    }catch(e){if(e!==STOP)throw e;}
    if(!complete.length){
      const fill=fallback(), seen=new Set(partial.map(l=>code(l.move)));
      complete=[...partial,...fill.filter(l=>!seen.has(code(l.move)))].sort((a,b)=>b.score-a.score).slice(0,nBest);
    }
    return {lines:complete,depth:depthDone,nodes,elapsedMs:elapsed(),ttHits:hits,excluded};
  }
  g.PredatorSearch=Object.freeze({analyze,evaluate,MATE});
})(globalThis);
