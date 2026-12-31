'use strict';
/* Classic local worker: no network service, telemetry or position uploads.
   For cancellation, terminate the worker and construct a new Worker. */
const assetVersion=typeof location!=='undefined'?location.search:'';
importScripts(...['rules.js','endgame.js','opening.js','search.js'].map(p=>p+assetVersion));
self.onmessage=function(e){
  const d=e.data||{};if(d.type!=='analyze')return;
  try{
    if(!d.state||!Array.isArray(d.state.board)||d.state.board.length!==64||!['w','b'].includes(d.state.turn))throw Error('Invalid position');
    const opt=d.options||{};
    const result=PredatorSearch.analyze(d.state,{timeMs:opt.timeMs,maxDepth:opt.maxDepth,topN:opt.topN,
      onDepth:r=>self.postMessage({type:'depth',id:d.id,result:r})});
    self.postMessage({type:'result',id:d.id,result});
  }catch(e){self.postMessage({type:'error',id:d.id,error:e?.message||String(e)});}
};
