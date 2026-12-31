'use strict';
const assetVersion=typeof location!=='undefined'?location.search:'';
importScripts(...['rules.js','endgame.js','opening.js','proof.js'].map(p=>p+assetVersion));
self.onmessage=e=>{
 const {type,id,state,options}=e.data||{};
 if(type!=='solve')return;
 try{
  const book=self.PredatorOpening?.lookup(state);
  const legal=self.PredatorRules.legalMoves(state);
  if(book?.win?.pv?.length){
   const pv=book.win.pv;self.postMessage({type:'result',id,result:{status:'win',plies:pv.length,pv,depth:pv.length,nodes:0,elapsedMs:0,openingProof:true,solvedStart:!!book.solvedStart,reason:'catch'}});return;
  }
  if(legal.length&&book?.losses?.length===legal.length){
   const pv=book.losses.slice().sort((a,b)=>b.pv.length-a.pv.length)[0].pv;
   self.postMessage({type:'result',id,result:{status:'loss',plies:pv.length,pv,depth:pv.length,nodes:0,elapsedMs:0,openingProof:true,solvedStart:!!book.solvedStart,reason:'catch'}});return;
  }
  const result=self.PredatorProof.solve(state,{...(options||{}),onDepth:result=>self.postMessage({type:'depth',id,result})});
  self.postMessage({type:'result',id,result});
 }catch(error){self.postMessage({type:'error',id,error:String(error&&error.message||error)})}
};
