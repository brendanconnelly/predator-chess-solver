'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),A=require('node:assert/strict'),V=require('./audit-rules.cjs');
const dir=path.resolve(process.argv[2]||'.'),S=JSON.parse(fs.readFileSync(path.join(dir,'global-union.json'))),start=V.parse(require('./solved-start-data.json').fen);A.deepEqual(V.legal(start).sort(),Object.keys(S).sort());
for(const [w,r] of Object.entries(S)){let b=r.black,p=cp.spawnSync(process.execPath,[path.resolve(__dirname,'verify-union-general.cjs'),path.join(dir,r.path)],{env:{...process.env,SEQ:w+' '+b},encoding:'utf8',maxBuffer:8000000});if(p.status!==0)throw Error(w+' '+b+' '+p.stderr);console.log(w,b,p.stdout.trim());}
