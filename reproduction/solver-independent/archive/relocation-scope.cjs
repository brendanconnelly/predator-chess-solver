'use strict';const assert=require('node:assert/strict'),R=require('./audit-rules.cjs'),D=require('./solved-start-data.json');
let black=0,rawStrikes=0,checkedRaw=0,maskedByMandatoryHunt=0,notMasked=[];
function dig(s,plan){if(!plan.length)return;if(s.turn==='b'){black++;const raw=R.pseudo(s).filter(m=>s.b[m.slice(2,4)]==='X'&&s.b[m.slice(0,2)].toUpperCase()!=='K');if(raw.length){rawStrikes+=raw.length;if(R.checked(s,'b'))checkedRaw+=raw.length;let legal=R.legal(s);const forced=legal.every(m=>s.b[m.slice(0,2)]==='x'&&s.b[m.slice(2,4)]||s.b[m.slice(0,2)]==='k'&&s.b[m.slice(2,4)]==='X');if(forced)maskedByMandatoryHunt+=raw.length;else notMasked.push({fen:R.fen(s),raw,legal});}}
for(const [m,p] of plan)dig(R.make(s,m),p);}
dig(R.parse(D.fen),D.plan);console.log(JSON.stringify({black,rawStrikes,checkedRaw,maskedByMandatoryHunt,notMasked},null,2));
