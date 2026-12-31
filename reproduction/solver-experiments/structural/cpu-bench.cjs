const R=require('./base/rules.js'),A=require('./base/proof.js'),B=require('./candidate/proof.js'),fs=require('fs'),assert=require('assert/strict');
const xs=require('./fixtures.json');
let out=[];for(const [i,x] of xs.entries()){let row={id:x.id};for(const who of i%2?['candidate','base']:['base','candidate']){
 const s=R.parseFen(x.fen),st=process.cpuUsage(),d=(who==='base'?A:B).solve(s,{maxDepth:9,maxNodes:20000,timeMs:300000}),t=process.cpuUsage(st);row[who]={nodes:d.nodes,status:d.status,plies:d.plies,depth:d.depth,cpuMs:(t.user+t.system)/1000};}
 assert.deepEqual([row.base.status,row.base.plies,row.base.nodes,row.base.depth],[row.candidate.status,row.candidate.plies,row.candidate.nodes,row.candidate.depth]);
 out.push(row);fs.writeFileSync('cpu-bench.json',JSON.stringify(out));
}
