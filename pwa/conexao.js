// MARINA MARTINS COSTA — 2026 | Conexão privada, sessão volátil.
(()=>{
'use strict';
const $id=n=>document.getElementById(n), API='https://api.github.com', REPO='marinamartinsquimica-beep/jean-luc';
const statusPath='/repos/'+REPO+'/contents/cloud/pwa/status.json?ref=main';
const workflow='/repos/'+REPO+'/actions/workflows/jean-luc-pwa.yml';
const ops=new Set(['status','testar_competencia']);
let key=null,data=null,requestId=null,timer=null,last=0,busy=false,runId=null;
const txt=(id,s)=>{$id(id).textContent=s;};
function el(tag,s){const x=document.createElement(tag);x.textContent=s;return x;}
function clear(id){$id(id).replaceChildren();}
function controls(){const connected=!!key&&!!data;
 ['jlRefresh','jlRunStatus','jlRunSkill','jlDisconnect'].forEach(id=>$id(id).disabled=!connected||busy);
 $id('jlConnect').disabled=busy||connected;$id('jlCheckRun').disabled=!connected||!requestId||busy;
 if(connected&&requestId){$id('jlRunStatus').disabled=true;$id('jlRunSkill').disabled=true;}
}
function disconnect(){key=null;data=null;requestId=null;runId=null;busy=false;last=0;clearInterval(timer);timer=null;
 $id('jlPrivateToken').value='';txt('jlPrivateState','Desconectado');clear('jlPrivateSkills');txt('jlPrivateInfo','Conecte-se para consultar as competências aprovadas e o checkpoint.');txt('jlPrivateRun','Nenhuma execução solicitada.');controls();}
async function api(path,opt={}){
 if(!key||Date.now()-last>15*60*1000){disconnect();throw Error('Sessão encerrada. Conecte novamente.');}
 if(!path.startsWith('/repos/'+REPO+'/')&&path!=='/repos/'+REPO)throw Error('Destino não permitido.');
 last=Date.now();
 const r=await fetch(API+path,{method:opt.method||'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+key,...(opt.body?{'Content-Type':'application/json'}:{})},body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store',credentials:'omit',redirect:'error'});
 if(!r.ok){if(r.status===401){disconnect();throw Error('Sessão inválida ou expirada.');}throw Error('GitHub respondeu '+r.status+'. Confira a autorização restrita.');}
 return r.status===204?null:r.json();
}
function endpointData(raw){if(!raw||raw.schema!=='jl-pwa-status-v1'||raw.criadora!=='MARINA MARTINS COSTA'||!Number.isSafeInteger(raw.checkpoint)||!Array.isArray(raw.competencias)||!Array.isArray(raw.operacoes)||!raw.operacoes.every(x=>ops.has(x))||raw.publicacao_automatica!==false)throw Error('Resposta do núcleo incompatível.');return raw;}
function render(){
 const b=$id('jlPrivateInfo');b.replaceChildren(el('strong','Checkpoint '+data.checkpoint),el('p','Experiências: '+data.experiencias+' · Competências reutilizáveis: '+data.licoes_reutilizaveis));
 const list=$id('jlPrivateSkills');list.replaceChildren();
 for(const s of data.competencias){const n=el('div',s.id+' · '+s.nome+' · '+s.estado+' · '+s.transferencia);n.className='statuscard';list.append(n);}
 txt('jlPrivateState','Conectado — privado');
}
async function refresh(){
 const r=await api(statusPath);
 if(!r||r.encoding!=='base64'||typeof r.content!=='string'||r.content.length>100000)throw Error('Metadados indisponíveis.');
 const decoded=Uint8Array.from(atob(r.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
 data=endpointData(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decoded)));render();
}
async function connect(){
 const f=$id('jlPrivateToken'),v=f.value.trim();f.value='';
 if(!/^github_pat_[A-Za-z0-9_]{40,250}$/.test(v)){txt('jlPrivateMessage','Use um token fine-grained do GitHub, não o token clássico.');return;}
 key=v;last=Date.now();busy=true;controls();
 try{const repo=await api('/repos/'+REPO);if(repo.full_name.toLowerCase()!==REPO||repo.private!==true)throw Error('Repositório privado divergente.');
 await refresh();txt('jlPrivateMessage','Conexão autenticada. A chave não será gravada no navegador.');
 }catch(e){disconnect();txt('jlPrivateMessage',e.message||'Conexão indisponível.');}
 finally{busy=false;controls();}
}
async function check(){
 if(!key||!requestId||busy)return;
 busy=true;controls();
 try{
 let run;
 if(runId){run=await api('/repos/'+REPO+'/actions/runs/'+runId);}
 else{const r=await api(workflow+'/runs?event=workflow_dispatch&per_page=20');const matches=(r.workflow_runs||[]).filter(x=>x.display_title==='Jean Luc PWA '+requestId&&x.head_branch==='main'&&x.event==='workflow_dispatch');
 if(matches.length>1)throw Error('Execução ambígua. Confira no GitHub, sem repetir.');if(matches.length===1)run=matches[0];}
 if(!run){txt('jlPrivateRun','Aguardando registro no GitHub. Não dispare novamente.');return;}
 if(!Number.isSafeInteger(run.id)||run.head_branch!=='main'||run.display_title!=='Jean Luc PWA '+requestId)throw Error('Execução divergente.');
 runId=run.id;const info=$id('jlPrivateRun');info.replaceChildren(el('strong','Execução #'+run.run_number),el('p',run.status==='completed'?(run.conclusion==='success'?'Concluída com sucesso.':'Concluída: '+run.conclusion):'Estado: '+run.status));
 const a=el('a','Abrir resultado privado no GitHub ↗');a.href='https://github.com/'+REPO+'/actions/runs/'+run.id;a.target='_blank';a.rel='noopener noreferrer';info.append(a);
 if(run.status==='completed'){clearInterval(timer);timer=null;requestId=null;runId=null;txt('jlPrivateMessage','Resultado da execução verificado no GitHub.');}
 }catch(e){txt('jlPrivateMessage',e.message||'Falha na consulta.');}finally{busy=false;controls();}
}
async function dispatch(op){
 if(busy||requestId||!key||!data||!ops.has(op)||!data.operacoes.includes(op))return;
 if(!window.confirm(op==='status'?'Verificar checkpoint e memória privados agora?':'Executar teste privado da competência em dados fictícios? Não publica e não chama modelos.'))return;
 requestId=crypto.randomUUID();runId=null;busy=true;controls();
 try{await api(workflow+'/dispatches',{method:'POST',body:{ref:'main',inputs:{operacao:op,solicitacao:requestId}}});
 txt('jlPrivateRun','Execução solicitada. Consultando o GitHub…');txt('jlPrivateMessage','Não é necessário clicar novamente.');
 }catch(e){txt('jlPrivateMessage','Não repita: '+(e.message||'Envio incerto')+'. Consulte o estado da execução.');}
 finally{busy=false;controls();}
 await check();if(requestId&&!timer)timer=setInterval(check,10000);
}
$id('jlConnect').addEventListener('click',connect);
$id('jlDisconnect').addEventListener('click',()=>{disconnect();txt('jlPrivateMessage','Sessão encerrada.');});
$id('jlRefresh').addEventListener('click',async()=>{if(busy)return;busy=true;controls();try{await refresh();txt('jlPrivateMessage','Memória atualizada.');}catch(e){txt('jlPrivateMessage',e.message);}finally{busy=false;controls();}});
$id('jlRunStatus').addEventListener('click',()=>dispatch('status'));$id('jlRunSkill').addEventListener('click',()=>dispatch('testar_competencia'));
$id('jlCheckRun').addEventListener('click',check);window.addEventListener('pagehide',disconnect);
setInterval(()=>{if(key&&Date.now()-last>15*60*1000){disconnect();txt('jlPrivateMessage','Sessão encerrada por inatividade.');}},30000);
controls();
})();
