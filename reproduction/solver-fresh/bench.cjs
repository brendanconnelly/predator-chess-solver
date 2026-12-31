const fs=require('fs'),assert=require('assert/strict'),P='../solver-experiments/structural/';
const R=require(P+'base/rules.js'),B=require(P+'base/proof.js'),C=require(P+'candidate/proof.js'),xs=require('./fixtures.json'),data=[];
const kind=process.argv[2],options=kind==='nodes'?{maxNodes:20000,maxDepth:11,timeMs:300000}:{maxNodes:1e9,maxDepth:11,timeMs:180};
const desc=z=>[z.status,z.plies,z.depth,z.nodes,z.elapsedMs];
for(const [j,x] of xs.entries()){
 const row={id:x.id};
 for(const who of j%2?['C','B']:['B','C']){
   row[who]=(who==='B'?B:C).solve(R.parseFen(x.fen),options);
 }
 data.push(row);
 fs.writeFileSync('./'+kind+'.json',JSON.stringify(data,null,1));
 console.log(j,JSON.stringify(desc(row.B)),JSON.stringify(desc(row.C)));
 if(row.B.status!=='unknown'&&row.C.status!=='unknown'){assert.equal(row.B.status,row.C.status);assert.equal(row.B.plies,row.C.plies);}
 if(kind==='nodes'){assert.equal(row.B.status,row.C.status);assert.equal(row.B.plies,row.C.plies);assert.equal(row.B.nodes,row.C.nodes);assert.equal(row.B.depth,row.C.depth);}
}
