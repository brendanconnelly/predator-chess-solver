from pathlib import Path
s=Path('base/proof.js').read_text()
needle='''  if(existential&&d===1){
   for(const m of legal){
    const child=R.applyMove(s,m);'''
modify='''  if(existential&&d===1){
   const target=b.indexOf(piece(enemy,'k'));
   const wasChecked=R.inCheck(s,enemy);
   // On quiet ordinary moves a new check requires either moving a
   // potential line-blocker away, or placing the mover on a check
   // geometry square. Predators do not themselves check. All non-local
   // move effects and already-checked states use the authoritative path.
   const aligned=q=>{const dr=Math.abs((q>>3)-(target>>3)),df=Math.abs((q&7)-(target&7));return !dr||!df||dr===df;};
   for(const m of legal){
    if(!wasChecked&&target>=0){
     const mover=b[m.from].toLowerCase();
     const ordinary=!(mover==='k'&&Math.abs((m.from&7)-(m.to&7))===2)&&
      !(mover==='p'&&m.to===s.ep&&!b[m.to]&&(m.from&7)!==(m.to&7))&&
      b[m.to]!==piece(enemy,'x');
     if(ordinary&&!aligned(m.from)&&!aligned(m.to)&&
      !(mover==='n'&&Math.abs((m.to>>3)-(target>>3))*Math.abs((m.to&7)-(target&7))===2))continue;
    }
    const child=R.applyMove(s,m);'''
assert needle in s
Path('candidate/proof.js').write_text(s.replace(needle,modify))
