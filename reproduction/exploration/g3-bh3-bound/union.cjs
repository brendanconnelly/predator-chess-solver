// Conservative replay/search game for lower bounds: White has all safe tied
// outcomes of nonking strikes; Black may use only moves without relocation.
// A rejected Black strike never establishes a forced win in the real game.
const R=require('./geom.cjs');const names=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||'')+(m.rel===undefined?'':':'+m.rel);
const d=(a,b)=>Math.max(Math.abs((a>>3)-(b>>3)),Math.abs((a&7)-(b&7)));
function moves(s){const M=R.legalMoves(s),b=s.board;
 if(s.turn==='b')return M.filter(m=>!(b[m.to]==='X'&&b[m.from]!=='k'));
 if(s.terminal||M.some(m=>b[m.from]==='K'&&b[m.to]==='x')||M.some(m=>b[m.from]==='X'&&b[m.to]))return M;
 const keep=M.filter(m=>!(b[m.to]==='x'&&b[m.from]!=='K'));
 const x=b.indexOf('x');
 for(const m of R.pseudo(s)){if(m.to!==x||b[m.from]==='K')continue;
 const child=R.applyMove(s,m),cb=child.board,v=cb.indexOf('x');cb[v]=null;let min=9;
 let man=99,eu=999;const a=j=>Math.abs((m.to>>3)-(j>>3)),dy=j=>Math.abs((m.to&7)-(j&7));for(let j=0;j<64;j++)if(!cb[j]){min=Math.min(min,d(m.to,j));man=Math.min(man,a(j)+dy(j));eu=Math.min(eu,a(j)**2+dy(j)**2);}
 for(let j=0;j<64;j++)if(!cb[j]&&(d(m.to,j)===min||a(j)+dy(j)===man||a(j)**2+dy(j)**2===eu)){cb[j]='x';if(!R.inCheck(child,'w'))keep.push({...m,rel:j});cb[j]=null;}
 }return keep;}
function apply(s,m){const n=R.applyMove(s,m);if(m.rel!==undefined){const j=n.board.indexOf('x');n.board[j]=null;n.board[m.rel]='x';}return n;}
module.exports={...R,legalMoves:moves,applyMove:apply,baseLegal:R.legalMoves};
