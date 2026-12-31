'use strict';
/* Independent validation implementation: algebraic coordinates and an
   opponent-piece attack scan (not the production index/ray implementation).
   Only the published variant rules are shared. */
const files='abcdefgh',all=[];for(const f of files)for(let r=1;r<=8;r++)all.push(f+r);
const rowMajor=[...all].sort((a,b)=>Number(b[1])-Number(a[1])||files.indexOf(a[0])-files.indexOf(b[0]));
const color=p=>p===p.toUpperCase()?'w':'b',opp=c=>c==='w'?'b':'w',
 coords=q=>[files.indexOf(q[0]),Number(q[1])],
 at=(x,y)=>0<=x&&x<=7&&1<=y&&y<=8?files[x]+y:null,
 kind=p=>p?.toUpperCase(),piece=(p,c)=>c==='w'?p:p.toLowerCase();
function parse(fen){const [board,turn,castle,ep,half='0',full='1',count='0,0',terminal]=fen.trim().split(/\s+/),b={};
 let rank=8;for(const line of board.split('/')){let x=0;for(const c of line){if(/[1-8]/.test(c))x+=+c;else{b[files[x]+rank]=c;x++;}}if(x!==8)throw Error('bad FEN');rank--;}
 const [w,black]=count.split(',').map(Number);return {b,turn,castle:castle==='-'?'':castle,ep:ep==='-'?null:ep,half:+half,full:+full,feast:{w,b:black},terminal:terminal&&{winner:terminal.split(':')[0],reason:terminal.split(':')[1]}};}
function fen(s){let lines=[];for(let y=8;y>=1;y--){let line='',n=0;for(const f of files){const p=s.b[f+y];if(!p)n++;else{if(n)line+=n;n=0;line+=p;}}if(n)line+=n;lines.push(line);}
 let out=[lines.join('/'),s.turn,s.castle||'-',s.ep||'-',s.half,s.full].join(' ');if(s.feast.w||s.feast.b||s.terminal)out+=' '+s.feast.w+','+s.feast.b;if(s.terminal)out+=' '+s.terminal.winner+':'+s.terminal.reason;return out;}
function find(s,p){return Object.keys(s.b).find(q=>s.b[q]===p)||null;}
const near=(a,b)=>{if(!a||!b)return false;const [x,y]=coords(a),[u,v]=coords(b);return Math.max(Math.abs(x-u),Math.abs(y-v))===1;};
function clear(s,a,b){const [x,y]=coords(a),[u,v]=coords(b),dx=Math.sign(u-x),dy=Math.sign(v-y);for(let i=x+dx,j=y+dy;i!==u||j!==v;i+=dx,j+=dy)if(s.b[at(i,j)])return false;return true;}
function attacks(s,a,b){const p=s.b[a],t=kind(p),[x,y]=coords(a),[u,v]=coords(b),dx=Math.abs(u-x),dy=Math.abs(v-y);
 if(t==='X'||a===b)return false;
 if(t==='P')return dx===1&&v-y===(color(p)==='w'?1:-1);
 if(t==='K')return Math.max(dx,dy)===1;
 if(t==='N')return dx*dy===2;
 const diag=dx===dy,orth=(dx===0||dy===0);return (t==='Q'&&(diag||orth)||t==='R'&&orth||t==='B'&&diag)&&clear(s,a,b);
}
function checked(s,c){const k=find(s,piece('K',c));if(!k)return true;return Object.keys(s.b).some(a=>color(s.b[a])!==c&&attacks(s,a,k));}
function make(s,m,tie='normal'){
 const a=m.slice(0,2),z=m.slice(2,4),p=s.b[a],t=kind(p),v=s.b[z],c=s.turn,e=opp(c),[x,y]=coords(a),[u,w]=coords(z);
 let b={...s.b},castle=s.castle,ep=null,terminal=null,relocation=null,feast={...s.feast};delete b[a];b[z]=p;
 if(t==='P'){
   if(z===s.ep&&!v&&x!==u)delete b[at(u,y)];
   if(Math.abs(y-w)===2)ep=at(x,(y+w)/2);
   if(w===1||w===8)b[z]=piece('Q',c);
 }
 if(t==='K'){castle=castle.replace(c==='w'?/[KQ]/g:/[kq]/g,'');if(Math.abs(u-x)===2){const corner=at(u>x?7:0,y),rook=at(x+Math.sign(u-x),y);delete b[corner];b[rook]=piece('R',c);}}
 const cs={a1:'Q',h1:'K',a8:'q',h8:'k'};
 if(t==='R'&&cs[a])castle=castle.replace(cs[a],'');
 if(kind(v)==='R'&&cs[z])castle=castle.replace(cs[z],'');
 if(t==='X'&&v&&'PNB'.includes(kind(v))){if(++feast[c]===12)terminal={winner:c,reason:'feast'};}
 if(kind(v)==='X'){
  if(t==='K')terminal={winner:c,reason:'catch'};
  else{
    const free=rowMajor.filter(q=>!b[q]);let best=Infinity,nearest=[];
    for(const q of free){const [qx,qy]=coords(q),d=Math.max(Math.abs(qx-u),Math.abs(qy-w));if(d<best){best=d;nearest=[q];}else if(d===best)nearest.push(q);}
    if(nearest.length){const pick=tie==='reverse'?nearest.at(-1):nearest[0];b[pick]=v;relocation={from:z,to:pick,tied:nearest};}
  }
 }
 return {b,turn:e,castle,ep,half:t==='P'||v?0:s.half+1,full:s.full+(c==='b'?1:0),feast,terminal,relocation};
}
function pseudo(s){const out=[],c=s.turn,e=opp(c);
 const friendly=q=>q&&s.b[q]&&color(s.b[q])===c;
 const enemy=q=>q&&s.b[q]&&color(s.b[q])===e;
 for(const a of Object.keys(s.b)){
  const p=s.b[a];if(color(p)!==c)continue;const t=kind(p),[x,y]=coords(a);
  const put=q=>{if(q)out.push(a+q+(t==='P'&&(q[1]==='8'||q[1]==='1')?'q':''));};
  if(t==='P'){
   const d=c==='w'?1:-1,q=at(x,y+d);if(q&&!s.b[q]){put(q);let q2=at(x,y+2*d);if(y===(c==='w'?2:7)&&q2&&!s.b[q2])put(q2);}
   for(const dx of [-1,1]){let q=at(x+dx,y+d);if(!q)continue;if(enemy(q)&&kind(s.b[q])!=='K'||q===s.ep&&!s.b[q]&&s.b[at(x+dx,y)]===piece('P',e))put(q);}continue;
  }
  if(t==='N'||t==='K'){
   for(const q of all){if(q===a||friendly(q)||kind(s.b[q])==='K')continue;const [u,v]=coords(q),dx=Math.abs(u-x),dy=Math.abs(v-y);if(t==='N'?dx*dy===2:Math.max(dx,dy)===1)put(q);}
   if(t==='K'&&a===(c==='w'?'e1':'e8')&&!checked(s,c)){
    for(const d of [-1,1]){const flag=piece(d<0?'Q':'K',c),rook=at(d<0?0:7,y),pass=at(x+d,y),to=at(x+2*d,y);
     if(!s.castle.includes(flag)||s.b[rook]!==piece('R',c)||s.b[pass]||s.b[to]||d<0&&s.b[at(x-3,y)])continue;
     const interim={...s,b:{...s.b}};delete interim.b[a];interim.b[pass]=p;if(!checked(interim,c))put(to);
    }
   }continue;
  }
  for(const q of all){if(q===a||friendly(q)||kind(s.b[q])==='K')continue;if(t==='X'&&s.b[q]&&!['P','N','B'].includes(kind(s.b[q])))continue;
   const [u,v]=coords(q),dx=Math.abs(u-x),dy=Math.abs(v-y),diag=dx===dy,orth=dx===0||dy===0;
   if((t==='R'&&orth||t==='B'&&diag||(t==='Q'||t==='X')&&(diag||orth))&&clear(s,a,q))put(q);
  }
 }
 return out;
}
function legal(s,tie='normal'){
 if(s.terminal)return [];
 const k=find(s,piece('K',s.turn)),x=find(s,piece('X',opp(s.turn)));
 if(near(k,x))return [k+x];
 const safe=pseudo(s).filter(m=>!checked(make(s,m,tie),s.turn));
 const hunts=safe.filter(m=>kind(s.b[m.slice(0,2)])==='X'&&s.b[m.slice(2,4)]);
 return hunts.length?hunts:safe;
}
function outcome(s){if(s.terminal)return s.terminal;if(legal(s).length)return null;return checked(s,s.turn)?{winner:opp(s.turn),reason:'checkmate'}:{winner:null,reason:'stalemate'};}
module.exports={parse,fen,legal,make,outcome,checked};

module.exports.pseudo=pseudo;
