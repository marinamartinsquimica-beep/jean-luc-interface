// MARINA MARTINS COSTA — 2026 | carregamento explicitamente solicitado.
// Código carregado nunca é executado, nem persistido em storage ou service worker.
'use strict';
const MAX_FILE=512*1024, MAX_ZIP=80*1024*1024, MAX_ENTRIES=8000;
const workspaces=new Map(),localSummaries=new Map();
let currentSelection=null,previewed=null,importKind='local';
const excludedDirs=new Set(['.git','.github','.cache','.cache_metadados_pdf','node_modules','venv','.venv','__pycache__','dist','build','dados','backups-local','secrets']);
const protectedFiles=new Set(['credentials.json','secrets.json','config.json','settings.json','autoria.txt','integridade.json','jean_luc.py','executor_jl02.py','inteligencia.py','agents.md','readme.md','license','license.md','license.txt']);
function eligible(path,size){
 if(typeof path!=='string'||!Number.isSafeInteger(size)||size<0||size>MAX_FILE||!safeRelative(path))return false;
 const parts=path.toLowerCase().split('/');
 return !parts.some(p=>p.startsWith('.')||excludedDirs.has(p)||protectedFiles.has(p)||/secret|credential|token|password|senha/.test(p));
}
function rootReadme(path,size){return typeof path==='string'&&/^readme\.(md|txt)$/i.test(path)&&Number.isSafeInteger(size)&&size>=0&&size<=65536;}
function inventorySummary(files){
 const types={};for(const f of files){const ext=f.path.split('.').at(-1).toUpperCase();types[ext]=(types[ext]||0)+1;}
 const resources=files.filter(f=>/^(index\.(html|php)|app\.(js|py)|main\.py|manifest\.webmanifest|service-worker\.js|package\.json|requirements\.txt|pyproject\.toml)$/i.test(f.path.split('/').at(-1))).map(f=>f.path).slice(0,10);
 return {source:'Inventário local',description:'O objetivo funcional ainda não foi documentado. Os arquivos observados aparecem abaixo.',types:Object.entries(types).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+' '+v).join(' · '),resources};
}
function documentSummary(raw){
 let code=false;const out=[];for(let line of raw.split(/\r?\n/)){line=line.trim();if(line.startsWith('```')||line.startsWith('~~~')){code=!code;continue;}if(code||!line||/^(?:!\[|\[!|<|\||>|---)/.test(line)||/password|passwd|secret|token|credential|senha|api.?key|chave.?privada|https?:\/\/|@/i.test(line))continue;
 line=line.replace(/^#{1,6}\s+|^[-*]\s+/,'').replace(/[\*_`]+/g,'').trim();if(line.length>=16&&line.length<=400&&/[A-Za-zÀ-ÿ]{4}/.test(line))out.push(line);if(out.length>=3)break;}
 return out.join(' ').slice(0,850);
}
function appendSummary(box,summary){
 box.append(text('strong','Resumo do projeto'),text('p',summary.description),text('p','Fonte: '+summary.source));
 if(summary.types)box.append(text('p','Arquivos: '+summary.types));
 if(summary.resources.length)box.append(text('p','Recursos identificados: '+summary.resources.join(', ')));
}
function refreshLocalSummary(pr){const box=$('jlLocalSummary');if(!box)return;box.replaceChildren();box.hidden=false;box.append(text('strong',pr.name+' · consulta local'));appendSummary(box,localSummaries.get(pr.id));box.append(text('p','Os arquivos ficam nesta sessão do navegador. Missões executáveis locais ainda não integradas; nada enviado ao GitHub.'));}
async function makeSummary(pr,files,readme){
 const snapshot=workspaces.get(pr.id),summary=inventorySummary(files);if(readme){try{const bytes=await readme.read();if(bytes.length<=65536){const raw=new TextDecoder('utf-8',{fatal:true}).decode(bytes);if(!raw.includes('\0')){const d=documentSummary(raw);if(d){summary.source='README (somente leitura)';summary.description=d;}}}}catch{}}
 if(workspaces.get(pr.id)!==snapshot)return;localSummaries.set(pr.id,summary);if($('workspaceProject').value===pr.id){renderWorkspace();refreshLocalSummary(pr);}
}
function repoIdentity(raw){
 let u;try{u=new URL(raw.trim())}catch{throw Error('Informe a URL completa do repositório.')}
 if(u.protocol!=='https:'||u.hostname!=='github.com'||u.username||u.password||u.port)throw Error('Use um repositório em https://github.com.');
 const p=u.pathname.replace(/\/+$/,'').split('/').filter(Boolean);
 if(p.length!==2||!p.every(t=>/^[A-Za-z0-9_.-]{1,100}$/.test(t)&&t!=='.'&&t!=='..'))throw Error('Informe apenas usuário/repositório.');
 p[1]=p[1].replace(/\.git$/i,'');if(!p[1]||p[1]==='.'||p[1]==='..')throw Error('Nome de repositório inválido.');
 return {owner:p[0],repo:p[1],url:'https://github.com/'+p.join('/')};
}
function makeProject(name,source,repo,files,meta={}){
 const {readme=null,...storedMeta}=meta;
 if(!files.length&&!readme)throw Error('Nenhum arquivo de código/texto elegível localizado. Arquivos protegidos e binários são ignorados.');
 const existing=$('importTarget').value==='current'?state.projects.find(p=>p.id===$('project').value):null;
 const pr=existing||{id:uid(),name:name.slice(0,80)};
 Object.assign(pr,{source,repo:repo||null,importedAt:new Date().toISOString(),fileCount:files.length,commit:null,branch:null,...storedMeta});
 if(!existing)state.projects.push(pr);state.selectedProject=pr.id;
 workspaces.set(pr.id,new Map(files.slice(0,MAX_ENTRIES).map(f=>[f.path,f])));
 localSummaries.set(pr.id,inventorySummary(files));save();refreshProjects();$('importDialog').close();window.dispatchEvent(new CustomEvent('jl-local-project-opened'));refreshLocalSummary(pr);void makeSummary(pr,files,readme);
 msg('workspaceMsg','Projeto carregado: '+files.length+' arquivo(s) elegível(is). Nenhum conteúdo enviado.');
 return pr;
}
function folderFiles(list){
 const all=Array.from(list);if(all.length>MAX_ENTRIES)throw Error('Pasta acima de '+MAX_ENTRIES+' entradas. Selecione uma pasta de código menor.');
 const first=all[0]?.webkitRelativePath||all[0]?.name||'Projeto local';
 const name=first.split('/')[0];const files=[];let readme=null;
 for(const f of all){
   const path=(f.webkitRelativePath||f.name).split('/').slice(f.webkitRelativePath?1:0).join('/');
   const entry={path,size:f.size,read:()=>f.arrayBuffer().then(raw=>new Uint8Array(raw))};if(rootReadme(path,f.size)){if(!readme)readme=entry;continue;}if(eligible(path,f.size))files.push(entry);
 }
 return {name,files,readme};
}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
async function unzipEntry(buf,item){
 const dv=new DataView(buf),u8=new Uint8Array(buf);
 const off=item.offset;
 if(off+30>item.central||dv.getUint32(off,true)!==0x04034b50)throw Error('Entrada ZIP inválida.');
 const method=dv.getUint16(off+8,true),flags=dv.getUint16(off+6,true),n=dv.getUint16(off+26,true),x=dv.getUint16(off+28,true);
 const start=off+30+n+x,end=start+item.compressed;
 if((flags&1)||method!==item.method||end>item.central||item.size>MAX_FILE)throw Error('Conteúdo ZIP bloqueado.');
 const bytes=u8.slice(start,end);let out;
 if(method===0)out=bytes;
 else if(method===8){
   if(!globalThis.DecompressionStream)throw Error('Navegador sem suporte ZIP. Use seletor de pasta.');
   const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   const chunks=[];let len=0;try{while(true){const r=await reader.read();if(r.done)break;len+=r.value.length;if(len>item.size||len>MAX_FILE){await reader.cancel();throw Error('Limite de descompactação excedido.')}chunks.push(r.value)}}finally{reader.releaseLock()}
   out=new Uint8Array(len);let at=0;for(const ch of chunks){out.set(ch,at);at+=ch.length}
 }else throw Error('Compressão ZIP não suportada.');
 if(out.length!==item.size||crc32(out)!==item.crc)throw Error('Integridade do arquivo ZIP divergente.');
 return out;
}
async function zipFiles(file){
 if(!file||file.size>MAX_ZIP)throw Error('ZIP deve ter até 80 MiB.');
 const buf=await file.arrayBuffer();const dv=new DataView(buf),u8=new Uint8Array(buf);let end=-1;
 for(let p=buf.byteLength-22;p>=Math.max(0,buf.byteLength-65557);p--)if(dv.getUint32(p,true)===0x06054b50&&p+22+dv.getUint16(p+20,true)===buf.byteLength){end=p;break}
 if(end<0||dv.getUint16(end+4,true)||dv.getUint16(end+6,true))throw Error('ZIP inválido ou multipartes.');
 const count=dv.getUint16(end+10,true),size=dv.getUint32(end+12,true),offset=dv.getUint32(end+16,true);
 if(count>MAX_ENTRIES||count===65535||offset+size>end||dv.getUint16(end+8,true)!==count)throw Error('Índice ZIP acima do limite ou incompatível.');
 let ptr=offset;const entries=[];
 for(let i=0;i<count;i++){
   if(ptr+46>offset+size||dv.getUint32(ptr,true)!==0x02014b50)throw Error('Índice ZIP corrompido.');
   const flags=dv.getUint16(ptr+8,true),method=dv.getUint16(ptr+10,true),crc=dv.getUint32(ptr+16,true),compressed=dv.getUint32(ptr+20,true),len=dv.getUint32(ptr+24,true),n=dv.getUint16(ptr+28,true),x=dv.getUint16(ptr+30,true),comment=dv.getUint16(ptr+32,true),attrs=dv.getUint32(ptr+38,true),local=dv.getUint32(ptr+42,true);
   if(ptr+46+n+x+comment>offset+size)throw Error('Entrada ZIP truncada.');
   const path=new TextDecoder('utf-8',{fatal:true}).decode(u8.slice(ptr+46,ptr+46+n));ptr+=46+n+x+comment;
   if(path.endsWith('/')||path.includes('\\')||path.startsWith('/')||path.split('/').some(p=>p==='..'||p==='.'||!p)||flags&1||((attrs>>>16)&0xf000)===0xa000)continue;
   if(![0,8].includes(method))continue;
   entries.push({path,size:len,compressed,method,crc,offset:local,central:offset});
 }
 const parts=entries.map(e=>e.path.split('/'));const top=parts[0]?.[0];const single=parts.length&&parts.every(p=>p.length>1&&p[0]===top);
 const seen=new Set(),files=[];let readme=null;
 for(const e of entries){const path=single?e.path.split('/').slice(1).join('/'):e.path;if(seen.has(path.toLowerCase()))continue;seen.add(path.toLowerCase());const entry={path,size:e.size,read:()=>unzipEntry(buf,e)};if(rootReadme(path,e.size)){if(!readme)readme=entry;continue;}if(eligible(path,e.size))files.push(entry)}
 return {name:single?top:file.name.replace(/\.zip$/i,''),files,readme};
}
async function apiJson(url){
 const u=new URL(url);if(u.origin!=='https://api.github.com')throw Error('Origem API inválida.');
 const response=await fetch(u.href,{headers:{Accept:'application/vnd.github+json'},credentials:'omit',cache:'no-store',redirect:'error'});
 if(!response.ok)throw Error(response.status===404?'Repositório privado, inexistente ou sem acesso. Use o ZIP autenticado.':'GitHub indisponível ('+response.status+'). Use o ZIP se necessário.');
 return response.json();
}
async function publicRepository(raw){
 const r=repoIdentity(raw),base='https://api.github.com/repos/'+r.owner+'/'+r.repo;
 const meta=await apiJson(base);if(meta.private!==false||typeof meta.default_branch!=='string')throw Error('Somente repositórios públicos nesta rota.');
 const ref=await apiJson(base+'/branches/'+encodeURIComponent(meta.default_branch));
 const sha=ref?.commit?.commit?.tree?.sha,commit=ref?.commit?.sha;
 if(!/^[a-f0-9]{40}$/.test(sha||'')||!/^[a-f0-9]{40}$/.test(commit||''))throw Error('Não foi possível fixar a versão do projeto.');
 const tree=await apiJson(base+'/git/trees/'+sha+'?recursive=1');
 if(tree.truncated||!Array.isArray(tree.tree)||tree.tree.length>MAX_ENTRIES)throw Error('Repositório excede o limite. Importe uma pasta ou ZIP de código menor.');
 const files=tree.tree.filter(x=>x.type==='blob'&&['100644','100755'].includes(x.mode)&&(eligible(x.path,x.size)||rootReadme(x.path,x.size))&&/^[a-f0-9]{40}$/.test(x.sha||'')).map(x=>({path:x.path,size:x.size,read:async()=>{
   const blob=await apiJson(base+'/git/blobs/'+x.sha);
   if(blob.encoding!=='base64'||blob.sha!==x.sha||blob.size!==x.size||typeof blob.content!=='string')throw Error('Identidade do arquivo divergente.');
   const bytes=Uint8Array.from(atob(blob.content.replace(/\s/g,'')),ch=>ch.charCodeAt(0));
   if(bytes.length!==x.size)throw Error('Tamanho do arquivo divergente.');
   // Git identifica blobs com SHA-1 do cabeçalho canônico + bytes.
   const header=new TextEncoder().encode('blob '+bytes.length+'\0');const raw=new Uint8Array(header.length+bytes.length);raw.set(header);raw.set(bytes,header.length);
   const calc=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1',raw)),b=>b.toString(16).padStart(2,'0')).join('');
   if(calc!==x.sha)throw Error('Hash Git divergente.');
   return bytes;
 }}));
 const readme=files.find(f=>rootReadme(f.path,f.size))||null;return {r,files:files.filter(f=>!rootReadme(f.path,f.size)),readme,commit,branch:meta.default_branch};
}
function renderWorkspace(){
 const sel=$('workspaceProject');sel.replaceChildren();for(const pr of state.projects){const o=text('option',pr.name);o.value=pr.id;sel.append(o)}sel.value=$('project').value;const pr=state.projects.find(p=>p.id===sel.value);
 const box=$('workspaceInfo');box.replaceChildren();const ws=pr&&workspaces.get(pr.id);
 box.append(text('strong',pr?.name||'Projeto'),text('p',ws?ws.size+' arquivo(s) carregado(s) nesta sessão.':pr?.source?'Arquivos ainda não carregados nesta sessão. Importe novamente quando necessário.':'Projeto registrado. Carregue os arquivos para consultar o código.'));
 if(pr?.repo){const a=text('a','Abrir repositório ↗');a.href=pr.repo;a.target='_blank';a.rel='noopener noreferrer';box.append(a)}
 if(ws&&localSummaries.has(pr.id))appendSummary(box,localSummaries.get(pr.id));
 if(pr?.commit)box.append(text('p','Versão Git: '+pr.commit.slice(0,12)+' · '+pr.branch));
 $('workspaceState').textContent=ws?'Arquivos carregados':'Nenhum arquivo carregado';
 $('filePanel').classList.toggle('hide',!ws);$('fileFilter').value='';$('filePreview').classList.add('hide');$('filePreview').textContent='';previewed=null;currentSelection=null;
 if(ws)renderFiles(ws);
}
function renderFiles(ws){const q=$('fileFilter').value.toLowerCase();const sel=$('fileList');sel.replaceChildren();for(const item of ws.values()){if(!item.path.toLowerCase().includes(q))continue;const o=text('option',item.path);o.value=item.path;sel.append(o)}if(sel.options.length)sel.selectedIndex=0}
async function readSelected(){
 const pr=$('workspaceProject').value,ws=workspaces.get(pr),item=ws?.get($('fileList').value);
 if(!item)throw Error('Selecione um arquivo do projeto carregado.');
 const bytes=await item.read();if(bytes.length>MAX_FILE)throw Error('Arquivo acima do limite.');
 const content=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(bytes);if(content.includes('\0'))throw Error('Arquivo binário.');
 if($('workspaceProject').value!==pr||$('fileList').value!==item.path)throw Error('A seleção mudou. Selecione de novo.');
 return {project:pr,path:item.path,content};
}
function openImport(kind){
 importKind=kind;$('importForm').reset();msg('importMsg','');$('importTitle').textContent=kind==='github'?'Carregar do GitHub':'Carregar projeto do computador';
 $('githubPane').classList.toggle('hide',kind!=='github');$('folderPane').classList.toggle('hide',kind==='github');$('importDialog').showModal();
}
const oldRefresh=refreshProjects;refreshProjects=function(){oldRefresh();renderWorkspace()};
$('project').addEventListener('change',renderWorkspace);
$('workspaceProject').addEventListener('change',()=>{$('project').value=$('workspaceProject').value;state.selectedProject=$('project').value;save();renderWorkspace()});
$('loadLocal').onclick=()=>openImport('local');$('jlOpenLocalProject').onclick=()=>openImport('local');$('loadGithub').onclick=()=>openImport('github');$('newProject').onclick=()=>$('addProject').click();$('closeImport').onclick=()=>$('importDialog').close();
$('openRepo').onclick=()=>{try{const r=repoIdentity($('repoUrl').value);window.open(r.url,'_blank','noopener,noreferrer')}catch(e){msg('importMsg',e.message,true)}};
$('publicRepo').onclick=async()=>{const b=$('publicRepo');b.disabled=true;msg('importMsg','Consultando árvore de arquivos…');try{const x=await publicRepository($('repoUrl').value);makeProject(x.r.repo,'github_publico',x.r.url,x.files,{commit:x.commit,branch:x.branch,readme:x.readme})}catch(e){msg('importMsg',e.message,true)}finally{b.disabled=false}};
$('importForm').onsubmit=async e=>{e.preventDefault();const b=$('importFiles');b.disabled=true;try{
 const zip=$('zipInput').files[0];let r=null;if(importKind==='github'&&$('repoUrl').value.trim())r=repoIdentity($('repoUrl').value);
 const data=zip?await zipFiles(zip):importKind==='local'?folderFiles($('folderInput').files):null;
 if(!data)throw Error('Selecione um ZIP do projeto.');
 makeProject(r?.repo||data.name,importKind==='github'?'github_zip':'local',r?.url||null,data.files,{readme:data.readme});
 }catch(e){msg('importMsg',e.message,true)}finally{b.disabled=false}};
$('fileFilter').oninput=()=>{const ws=workspaces.get($('workspaceProject').value);if(ws)renderFiles(ws);$('filePreview').classList.add('hide');previewed=null};
$('fileList').onchange=()=>{$('filePreview').classList.add('hide');previewed=null};
$('previewFile').onclick=async()=>{try{previewed=await readSelected();$('filePreview').textContent=previewed.content.slice(0,16000)+(previewed.content.length>16000?'\n[Visualização limitada; original integral disponível para a solicitação.]':'');$('filePreview').classList.remove('hide');msg('workspaceMsg','Arquivo lido sem executar o código.')}catch(e){msg('workspaceMsg',e.message,true)}};
$('copyPath').onclick=async()=>{const p=$('fileList').value;if(!p)return msg('workspaceMsg','Selecione um arquivo.',true);try{await navigator.clipboard.writeText(p);msg('workspaceMsg','Caminho copiado.')}catch{msg('workspaceMsg','Caminho: '+p)}};
$('useWorkspaceFile').onclick=async()=>{try{if(!selectedMission||selectedMission.project!==$('workspaceProject').value)throw Error('Abra o projeto da missão e selecione o arquivo original.');const item=await readSelected();if(item.project!==selectedMission.project)throw Error('O projeto da missão mudou.');const dt=new DataTransfer();dt.items.add(new File([item.content],item.path.split('/').pop(),{type:'text/plain;charset=utf-8'}));$('beforeFile').files=dt.files;$('relpath').value=item.path;msg('technicalMsg','Original carregado. Escolha a versão candidata revisada.')}catch(e){msg('technicalMsg',e.message,true)}};
renderWorkspace();

