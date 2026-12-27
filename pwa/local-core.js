// MARINA MARTINS COSTA — 2026 | executor local supervisionado.
// API de pasta concedida pelo navegador; nenhum acesso fora da raiz escolhida.
(function(root){
'use strict';
const MAX=12000,TOTAL=30000,PATH=/^[A-Za-z0-9_-][A-Za-z0-9_. -]{0,79}$/;
const deny=/(^\.|secret|credential|token|password|senha|prompt.mestre|autoria|integridade|(^|[_.-])key([_.-]|$))/i;
const protectedNames=new Set(['jean_luc.py','executor_jl02.py','inteligencia.py','agents.md','readme.md','license.md','license.txt','config.json','settings.json','.env','service-worker.js']);
const excludedDirs=new Set(['node_modules','venv','dist','build','dados','cache','backups-local','__pycache__']);
const secret=/-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9_-]{20,}|(?:api[_-]?key|password|senha|token|secret)\s*[:=]\s*["'][A-Za-z0-9_./+=-]{16,}/i;
const bytes=s=>new TextEncoder().encode(s);
const hash=async v=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',typeof v==='string'?bytes(v):v)),b=>b.toString(16).padStart(2,'0')).join('');
function validPath(p){return typeof p==='string'&&p.length<=180&&/\.(html|js|css|json|md|txt)$/i.test(p)&&p.split('/').every(x=>PATH.test(x)&&!/[ .]$/.test(x)&&!deny.test(x)&&!protectedNames.has(x.toLowerCase())&&!excludedDirs.has(x.toLowerCase())&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x))}
function safeContent(v){if(typeof v!=='string'||bytes(v).length>MAX||v.includes('\0')||secret.test(v))throw Error('Conteúdo protegido, binário ou acima do limite de 12 KB.');return v}
async function fileHandle(dir,path){let parts=path.split('/');let p=dir;for(const x of parts.slice(0,-1))p=await p.getDirectoryHandle(x);return {parent:p,name:parts.at(-1)}}
async function readPath(dir,path){const p=await fileHandle(dir,path);try{const h=await p.parent.getFileHandle(p.name);const b=new Uint8Array(await (await h.getFile()).arrayBuffer());return b}catch(e){if(e.name==='NotFoundError')return null;throw e}}
async function writePath(dir,path,b){const p=await fileHandle(dir,path);const h=await p.parent.getFileHandle(p.name,{create:true});const w=await h.createWritable();try{await w.write(b);await w.close()}catch(e){try{await w.abort()}catch{}throw e}}
async function removePath(dir,path){const p=await fileHandle(dir,path);await p.parent.removeEntry(p.name)}
async function scan(dir){const files=[];let count=0,truncated=false;async function walk(d,prefix,depth){if(depth>12){truncated=true;return}for await(const [name,h] of d.entries()){if(++count>8000){truncated=true;return}if(name.startsWith('.')||deny.test(name)||excludedDirs.has(name.toLowerCase()))continue;let path=prefix+name;if(h.kind==='directory'){if(PATH.test(name))await walk(h,path+'/',depth+1)}else if(validPath(path)){const f=await h.getFile();files.push({path,size:f.size,eligible:f.size<=MAX});}}}await walk(dir,'',0);return {files:files.sort((a,b)=>a.path.localeCompare(b.path)),truncated}}
function rank(files,goal){const terms=[...new Set(String(goal).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').match(/[a-z0-9_-]{3,}/g)||[])].filter(x=>!['para','como','com','criar','ajustar','alterar','projeto','arquivo','quero','deve','uma','novo'].includes(x));return files.filter(f=>f.eligible).map(f=>{const n=f.path.toLowerCase();return {...f,score:terms.reduce((s,t)=>s+(n.includes(t)?20:0),0)+(/^index\.html$/i.test(n)?7:/^(app|script|main)\.js$/i.test(n)?6:/^(style|styles)\.css$/i.test(n)?5:0)}}).sort((a,b)=>b.score-a.score||a.size-b.size||a.path.localeCompare(b.path)).slice(0,4)}
async function prepare(dir,mode,goal,criteria,paths,id=crypto.randomUUID()){
 if(!goal.trim()||goal.length>1500||secret.test(goal)||!criteria.length||criteria.length>20||criteria.join('\n').length>2000||criteria.some(x=>!x.trim()||x.length>300||secret.test(x)))throw Error('Informe objetivo e critérios válidos, sem segredos.');
 if(!['editar','criar'].includes(mode))throw Error('Modo inválido.');
 let allowed=mode==='criar'?['index.html','app.js','style.css']:paths;
 if(allowed.length<1||allowed.length>4||new Set(allowed.map(p=>p.toLowerCase())).size!==allowed.length||allowed.some(p=>!validPath(p)))throw Error('Seleção inválida: até quatro arquivos de código.');
 let files=[],total=0;
 for(const p of allowed){const b=await readPath(dir,p);if(mode==='criar'){if(b!==null)throw Error('Arquivo já existe: '+p+'. Use modo editar ou uma pasta nova.');continue}if(!b||b.length>MAX)throw Error('Arquivo não encontrado ou acima de 12 KB: '+p);const s=safeContent(new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b));if(await hash(s)!==await hash(b))throw Error('Codificação inválida: '+p);total+=b.length;files.push({caminho:p,conteudo:s,sha256:await hash(b)})}
 if(total>TOTAL)throw Error('Até 30 KB por missão. Reduza a seleção.');
 let req={schema:'jl-missao-local-v1',id,modo:mode,objetivo:goal,criterios:criteria,arquivos:files,permitidos:allowed};
 if(bytes(JSON.stringify(req)).length>48000)throw Error('Missão acima do limite de transporte.');
 return req;
}
async function validate(req,candidate){
 if(!candidate||candidate.schema!=='jl-candidato-local-v1'||candidate.id!==req.id||candidate.modo!==req.modo||candidate.objetivo!==req.objetivo||JSON.stringify(candidate.criterios)!==JSON.stringify(req.criterios)||candidate.estado!=='aguardando_revisao'||candidate.publicado!==false||candidate.aplicado!==false||!Array.isArray(candidate.arquivos)||!candidate.arquivos.length||candidate.arquivos.length>4)throw Error('Resultado privado inválido ou não aprovado tecnicamente.');
 let seen=new Set(),changes=[];const originals=new Map(req.arquivos.map(f=>[f.caminho,f]));let total=0;
 for(const f of candidate.arquivos){if(!validPath(f.caminho)||!req.permitidos.includes(f.caminho)||seen.has(f.caminho))throw Error('Candidato fora da seleção autorizada.');seen.add(f.caminho);let v=safeContent(f.conteudo);total+=bytes(v).length;
   const old=originals.get(f.caminho);const expected=old?.sha256??null;
   if(f.sha256_antes!==expected||await hash(v)!==f.sha256_depois||f.sha256_antes===f.sha256_depois)throw Error('Hash do candidato não confere.');
   if(old&&old.conteudo.split(/\r?\n/).filter(l=>/marina martins costa|copyright|criador[a]?\s*:/i.test(l)).some(l=>!v.split(/\r?\n/).includes(l)))throw Error('Autoria alterada.');
   changes.push({...f});}
 if(total>TOTAL||req.modo==='criar'&&!seen.has('index.html'))throw Error('Candidato excedeu o escopo.');
 return changes
}
async function verifyOriginals(dir,req,changes){const selected=new Map(req.arquivos.map(f=>[f.caminho,f.sha256]));for(const f of changes)if(!selected.has(f.caminho))selected.set(f.caminho,null);for(const [p,expected] of selected){const b=await readPath(dir,p);if((b===null?null:await hash(b))!==expected)throw Error('Arquivo mudou desde a preparação: '+p+'. Não foi salvo nada.');}}
async function restore(dir,record,strict=true){let errors=[];for(const f of [...record.arquivos].reverse()){try{const current=await readPath(dir,f.caminho),got=current===null?null:await hash(current);if(got===f.antes)continue;if(got!==f.depois){errors.push(f.caminho+': alterado por outro processo');continue;}if(f.antes===null)await removePath(dir,f.caminho);else{let backup=await dir.getDirectoryHandle(record.backup);let b=await readPath(backup,f.copia);if(b===null||await hash(b)!==f.antes)throw Error('backup divergente');await writePath(dir,f.caminho,b)}let b=await readPath(dir,f.caminho);if((b===null?null:await hash(b))!==f.antes)throw Error('restauração divergente')}catch(e){errors.push(f.caminho+': '+e.message)}}
 if(errors.length&&strict)throw Error('Restauração incompleta; preserve o backup. '+errors.join(' | '));return errors
}
async function apply(dir,req,candidate,review){
 if(!review||review.id!==req.id||review.autorizado!==true||review.aprovados.length!==req.criterios.length||!req.criterios.every((_,i)=>review.aprovados.includes(i)))throw Error('Aprovação operacional individual e autorização são obrigatórias.');
 const changes=await validate(req,candidate);await verifyOriginals(dir,req,changes);
 const backupName='.jl-restauracao-'+req.id;
 try{await dir.getDirectoryHandle(backupName);throw Error('Já existe ponto de restauração; consulte antes de repetir.')}catch(e){if(e.name!=='NotFoundError')throw e}
 const backup=await dir.getDirectoryHandle(backupName,{create:true});const rec={schema:'jl-restauracao-local-v1',id:req.id,backup:backupName,created:new Date().toISOString(),arquivos:[]};
 for(let i=0;i<changes.length;i++){const f=changes[i],original=await readPath(dir,f.caminho),got=original===null?null:await hash(original);if(got!==f.sha256_antes)throw Error('Original mudou antes do backup.');let copy=null;if(original!==null){copy='original-'+i+'.bin';await writePath(backup,copy,original);if(await hash(await readPath(backup,copy))!==got)throw Error('Backup divergente.');}rec.arquivos.push({caminho:f.caminho,antes:got,depois:f.sha256_depois,copia:copy})}
 const recordText=JSON.stringify(rec,null,2);await writePath(backup,'manifesto.json',bytes(recordText));if(await hash(await readPath(backup,'manifesto.json'))!==await hash(recordText))throw Error('Manifesto de restauração não foi verificado.');
 await verifyOriginals(dir,req,changes);
 try{for(const f of changes){const original=await readPath(dir,f.caminho);if((original===null?null:await hash(original))!==f.sha256_antes)throw Error('Arquivo mudou antes da escrita: '+f.caminho);await writePath(dir,f.caminho,bytes(f.conteudo));if(await hash(await readPath(dir,f.caminho))!==f.sha256_depois)throw Error('Escrita não verificada: '+f.caminho)}}catch(e){const errors=await restore(dir,rec,false);throw Error(errors.length?'Falha e restauração incompleta: '+errors.join('; ')+'; backup preservado.':'Falha na gravação. Originais restaurados; backup preservado. '+e.message)}
 return rec;
}
async function loadRestore(dir,id){if(!/^[a-f0-9-]{36}$/.test(id))throw Error('Identificador inválido.');const name='.jl-restauracao-'+id,backup=await dir.getDirectoryHandle(name);const record=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readPath(backup,'manifesto.json')));if(record.schema!=='jl-restauracao-local-v1'||record.id!==id||record.backup!==name||!Array.isArray(record.arquivos)||!record.arquivos.length||record.arquivos.length>4||new Set(record.arquivos.map(f=>f.caminho)).size!==record.arquivos.length)throw Error('Manifesto inválido.');for(const f of record.arquivos){if(!validPath(f.caminho)||!(/^[a-f0-9]{64}$/.test(f.depois))||(f.antes!==null&&(!/^[a-f0-9]{64}$/.test(f.antes)||!/^original-[0-3]\.bin$/.test(f.copia)))||(f.antes===null&&f.copia!==null))throw Error('Registro de restauração inválido.')}return record}
root.JLLocalCore={MAX,TOTAL,bytes,hash,validPath,safeContent,scan,rank,prepare,validate,verifyOriginals,apply,loadRestore,restore,readPath};
})(globalThis);
