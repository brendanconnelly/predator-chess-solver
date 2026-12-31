/* Exact closed four-piece tablebase: see tests/research/kxkx.cpp.
  13,660,584 normalized positions; all solved W/L/D by retrograde and
  independently forward-verified. Draw assumes infinite play is a draw.
  No full-game solve implied. */
(function(root){
'use strict';
const R=root.PredatorRules||(typeof require==='function'&&require('./rules.js'));
const win3=new Set([5264,5634,5642,5650,9360,9738,9746,13826,13834,13842,32976,32977,32978,33922,65745,65746,66690,73872,73873,74754,74762,98512,98513,98514,271568,271569,275664,275665,340176,340177,340178,1590550,1590551,1594646,1594647,1655061,1655062,1655063,1853381,1853389,1853397,1856855,1857485,1857493,1860951,1861573,1861581,1861589,1896725,1896726,1896727,1897797,1921366,1921367,1922501,1922509,1929493,1929494,1930565,1962261,1962262,1962263,2164354,2164362,2197122,2197130,2205186,2205194,2205202,4028229,4028237,4052933,4052941,4052949,4060997,4061005,12716210,12716218,12724266,12724274,12724282,12748978,12748986,14572013,14572021,14572029,14580085,14580093,14612853,14612861,14814952,14814953,14814954,14846650,14847721,14847722,14854706,14854714,14855848,14855849,14879418,14880488,14880489,14880490,14915626,14915634,14915642,14916264,14919722,14919730,14920360,14923818,14923826,14923834,15122152,15122153,15122154,15182568,15182569,15186664,15186665,16437037,16437038,16437039,16501550,16501551,16505646,16505647,16678701,16678702,16678703,16702453,16702461,16703342,16703343,16710525,16711469,16711470,16743293,16744237,16744238,16744239,16763373,16763381,16763389,16767469,16767477,16767855,16771565,16771573,16771581,16771951]);
const loss2=new Set([262674,262744,524818,524888,528979,787032,791123,1074068,1078175,1336212,1340319,1340373,1602463,1602517,2097234,2097731,3961237,3961732,4194386,4194883,4227674,4718672,4719106,4985411,5268356,5534103,5534661,6058389,6058884,6091677,6292035,6324826,6849112,7664543,8156036,8188829,8588386,8621179,9112672,9928103,10452389,10485180,10685538,10718331,10718826,11242554,11243112,11508859,11791804,12058109,12058543,12549541,12582332,12582829,12815483,12815978,14679484,14679981,15174698,15174752,15436842,15436896,15441003,15699040,15703147,15986092,15990183,16248236,16252327,16252397,16514471,16514541]);
const dist=(a,b)=>Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));
function lookup(s){
 if(!s||s.terminal||s.castling!==''||s.ep!==-1||(s.turn!=='w'&&s.turn!=='b')||!s.board||s.board.length!==64)return null;
 let count=0,a=-1,b=-1,c=-1,d=-1;
 const white=s.turn==='w';
 for(let i=0;i<64;i++){
  const p=s.board[i];if(!p)continue;
  if(++count>4)return null;
  if(p===(white?'K':'k'))a=i;
  else if(p===(white?'k':'K'))b=i;
  else if(p===(white?'X':'x'))c=i;
  else if(p===(white?'x':'X'))d=i;
  else return null;
 }
 if(count!==4||a<0||b<0||c<0||d<0||dist(a,b)<=1)return null;
 if(dist(a,d)===1)return {status:'win',plies:1};
 const k=a|(b<<6)|(c<<12)|(d<<18);
 if(win3.has(k))return {status:'win',plies:3};
 if(loss2.has(k))return {status:'loss',plies:2};
 return {status:'draw',plies:null};
}
function solve(state){
 const e=lookup(state);if(!e)return null;
 const result={...e,pv:[],exactEndgame:true,model:'K+predator vs K+predator; infinite play is a draw',reason:e.status==='draw'?'infinite-play draw (four-piece tablebase)':'four-piece tablebase'};
 if(e.status==='draw')return result;
 let s=state,remaining=e.plies,status=e.status;
 while(remaining>0){
  const moves=R.legalMoves(s);let selected=null;
  for(const m of moves){
   const child=R.applyMove(s,m);
   let target=lookup(child);
   if(child.terminal)target={status:child.terminal.winner===child.turn?'win':'loss',plies:0};
   if(target&&target.status===(status==='win'?'loss':'win')&&target.plies===remaining-1){selected={m,child,target};break;}
  }
  if(!selected)throw Error('Four-piece tablebase PV invariant failed');
  result.pv.push(selected.m);s=selected.child;remaining--;status=selected.target.status;
 }
 return result;
}
const api={lookup,solve};root.PredatorEndgame=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:self);
