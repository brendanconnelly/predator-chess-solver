'use strict';
const A=require('node:assert/strict'),V=require('./audit-rules.cjs'),R=require('./search-rules.cjs'),fs=require('fs');
const examples=[
['xnX2K1k/RR6/8/8/8/8/8/8 w - - 0 1','c8b8'],
['k3B1Rx/2K3pR/6X1/2B5/8/8/8/8 w - - 0 1','g6g7']
];
function verify(fen,move){const s=V.parse(fen);A.equal(V.outcome(s),null);A(!V.checked(s,'w'));A(!V.checked(s,'b'));A.deepEqual(V.legal(s),[move]);const t=V.make(s,move);A(!t.relocation);A(!V.checked(t,'b'));A.deepEqual(V.legal(t),[]);A.deepEqual(V.outcome(t),{winner:null,reason:'stalemate'});const a=R.parseFen(fen);A.equal(R.outcome(a),null);const ms=R.legalMoves(a),fmt=m=>R.squareName(m.from)+R.squareName(m.to)+(m.promotion||'');A.deepEqual(ms.map(fmt),[move]);const b=R.applyMove(a,ms[0]);A.deepEqual(R.legalMoves(b),[]);A.deepEqual(R.outcome(b),{winner:null,reason:'stalemate'});A.equal(R.fen(b),V.fen(t));return {startingFEN:fen,condition:'nonterminal, forced move',legalMoves:[move],endingFEN:V.fen(t),result:V.outcome(t),repetitionNeeded:false,fromNormalStart:'not established',engines:2};}
console.log(JSON.stringify(examples.map(x=>verify(...x)),null,2));
