const R=require('./union.cjs');let promotions=0,underpromotions=0;
function moves(s){const ms=R.legalMoves(s);if(s.turn!=='w')return ms;let out=[];for(const m of ms){out.push(m);if(m.promotion){promotions++;for(const p of ['r','b','n']){out.push({...m,promotion:p});underpromotions++;}}}return out;}
function apply(s,m){const n=R.applyMove(s,m);if(m.promotion&&m.promotion!=='q')n.board[m.to]=s.turn==='w'?m.promotion.toUpperCase():m.promotion;return n;}
process.on('exit',()=>console.error('White promotion moves tested',promotions,'extra underpromotions',underpromotions));module.exports={...R,legalMoves:moves,applyMove:apply};
