const R=require('./base/rules.js');const old=require('./base/proof.js'),cand=require('./candidate/proof.js'),fs=require('fs');
const xs=JSON.parse(fs.readFileSync('fixtures.json')),out=[];
const md=Number(process.argv[2]||7),ncap=Number(process.argv[3]||4000),tcap=Number(process.argv[4]||3e5);
for(const [j,x] of (process.env.REVERSE ? xs.toReversed ? xs.toReversed() : xs.slice().reverse() : xs).entries()){
 let row={id:x.id};for(const who of j%2?['candidate','base']:['base','candidate']){
 const data=(who==='base'?old:cand).solve(R.parseFen(x.fen),{maxDepth:md,maxNodes:ncap,timeMs:tcap}); row[who]=data;
 }
 out.push(row);fs.writeFileSync('bench-'+md+'-'+ncap+'-'+tcap+(process.env.REP||'')+'.json',JSON.stringify(out));
}
