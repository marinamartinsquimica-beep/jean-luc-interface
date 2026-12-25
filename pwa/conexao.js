// MARINA MARTINS COSTA — 2026 | Conexão privada, sessão volátil.
(()=>{
'use strict';
const $id=n=>document.getElementById(n), API='https://api.github.com', REPO='marinamartinsquimica-beep/jean-luc';
const statusPath='/repos/'+REPO+'/contents/cloud/pwa/status.json?ref=main';
const workflow='/repos/'+REPO+'/actions/workflows/jean-luc-pwa.yml';
const ops=new Set(['status','testar_competencia']);
let key=null,data=null,requestId=null,timer=null,last=0,busy=false,runId=null,privateOp=null;
let ghRequest=null,ghOperation=null,ghTimer=null,ghBusy=false,ghRepos=[],ghTree=null,editResult=null,ghFlow=null,ghRunId=null,ghStarted=0,ghApplyTarget=null;
let trial=null,internalReport=null,trialRows=[],recoverable=[];
const editWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-editar.yml';
const ghWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-github.yml';
const txt=(id,s)=>{$id(id).textContent=s;};
function el(tag,s){const x=document.createElement(tag);x.textContent=s;return x;}
function clear(id){$id(id).replaceChildren();}
const OP_LABEL={listar:'Listar repositórios',inspecionar:'Inspecionar projeto',ler:'Ler arquivo',criar:'Criar repositório',propor:'Preparar candidato',aplicar:'Aplicar candidato',status:'Verificar memória',testar_competencia:'Testar competência'};
const HIST_KEY='jean-luc-ui-historico-v06',PENDING_KEY='jean-luc-ui-pendente-v06';
const uuid=v=>typeof v==='string'&&/^[a-f0-9-]{36}$/.test(v);
function storageGet(store,k,fallback){try{return JSON.parse(store.getItem(k)||'null')??fallback;}catch{return fallback;}}
function storageSet(store,k,v){try{store.setItem(k,JSON.stringify(v));}catch{}}
function storageRemove(store,k){try{store.removeItem(k);}catch{}}
let history=storageGet(window.localStorage,HIST_KEY,[]);if(!Array.isArray(history))history=[];
function renderHistory(){
 const target=$id('jlExecutionHistory');if(!target)return;target.replaceChildren();
 const valid=history.filter(h=>h&&uuid(h.id)&&Object.hasOwn(OP_LABEL,h.op)&&Number.isSafeInteger(h.run));
 if(!valid.length){target.append(el('p','Nenhuma execução anterior registrada neste dispositivo.'));return;}
 for(const h of valid.slice(0,30)){const card=el('div','');card.className='statuscard';
  const d=el('div','');d.append(el('strong',OP_LABEL[h.op]+' · '+h.estado),el('p','Execução #'+h.numero+(Number.isSafeInteger(h.checkpoint)?' · checkpoint '+h.checkpoint:'')+' · '+new Date(h.time).toLocaleString('pt-BR')));
  const a=el('a','Abrir no GitHub ↗');a.href='https://github.com/'+REPO+'/actions/runs/'+h.run;a.target='_blank';a.rel='noopener noreferrer';if(h.estado==='Revisão pendente'&&Number.isSafeInteger(h.checkpoint)){const button=el('button','Reabrir revisão');button.className='secondary btnsm';button.setAttribute('data-jl-reopen','true');button.disabled=!key||!data||!!ghRequest||busy||ghBusy;button.addEventListener('click',()=>reopenReview(h));d.append(button);}card.append(d,a);target.append(card);
 }
}
function recordHistory(r,op,estado,checkpoint,id){if(!uuid(id)||!Object.hasOwn(OP_LABEL,op)||!Number.isSafeInteger(r.id))return;
 history=[{id,op,estado,run:r.id,numero:r.run_number,checkpoint:Number.isSafeInteger(checkpoint)?checkpoint:null,time:Date.now()},...history.filter(h=>h.id!==id)].slice(0,30);storageSet(window.localStorage,HIST_KEY,history);renderHistory();}
function progress(op,stage,detail,state,done,total){
 txt('jlProgressTitle',OP_LABEL[op]||'Pronto para começar');txt('jlProgressStage',stage);
 txt('jlProgressDetail',detail);txt('jlProgressBadge',state);
 const bar=$id('jlProgressBar');
 if(Number.isFinite(done)&&Number.isFinite(total)&&total>0){bar.max=total;bar.value=done;}
 else {bar.removeAttribute('value');bar.max=100;}
}
function clearProgress(){progress(null,'Nenhuma execução ativa.','A barra usa as etapas reais do GitHub, sem estimativa fictícia.','Aguardando',0,100);}
function liveProgress(op,r,jobs){
 const active=(jobs||[]).flatMap(j=>Array.isArray(j.steps)?j.steps:[]).filter(s=>s&&typeof s.name==='string'&&!/^Post |^Set up job$|^Complete job$/.test(s.name));
 const valid=active.filter(s=>s.conclusion!=='skipped');const done=valid.filter(s=>s.status==='completed').length;const total=valid.length;
 const current=valid.find(s=>s.status==='in_progress')||valid.find(s=>s.status==='queued'||s.status==='pending');
 if(r.status==='completed'){progress(op,'Execução do GitHub encerrada; verificando resultado privado.','Última consulta: '+new Date().toLocaleTimeString('pt-BR'),'Verificando',total||1,total||1);return;}
 progress(op,current?current.name:r.status==='queued'?'Na fila do GitHub':'Executando no GitHub',(total?done+' de '+total+' etapas concluídas · ':'')+'Última consulta: '+new Date().toLocaleTimeString('pt-BR'),r.status==='queued'?'Na fila':'Em andamento',total?done:NaN,total);
}
async function jobsFor(r){try{const v=await api('/repos/'+REPO+'/actions/runs/'+r.id+'/jobs?per_page=100');return Array.isArray(v.jobs)?v.jobs:[];}catch{return [];}}
function central(title,message,{confirm=false,action='Autorizar'}={}){
 const d=$id('jlDecision');if(!d||typeof d.showModal!=='function'){return Promise.resolve(confirm?window.confirm(message):true);}
 if(d.open)return Promise.resolve(false);
 txt('jlDecisionTitle',title);txt('jlDecisionText',message);txt('jlDecisionYes',confirm?action:'Entendi');$id('jlDecisionCancel').hidden=!confirm;d.returnValue='cancel';
 return new Promise(resolve=>{d.addEventListener('close',()=>resolve(d.returnValue==='yes'),{once:true});d.showModal();});
}
function finishGithub(r,estado,checkpoint,message){
 const op=ghOperation,id=ghRequest;if(op==='aplicar'&&estado==='Finalizado'&&ghApplyTarget){history=history.map(h=>h.id===ghApplyTarget?{...h,estado:'Aplicado em candidato'}:h);}recordHistory(r,op,estado,checkpoint,id);
 progress(op,message,'Execução #'+r.run_number+(Number.isSafeInteger(checkpoint)?' · checkpoint '+checkpoint:'')+' · '+new Date().toLocaleTimeString('pt-BR'),estado,1,1);
 clearInterval(ghTimer);ghTimer=null;ghRequest=null;ghOperation=null;ghRunId=null;ghStarted=0;ghApplyTarget=null;storageRemove(window.sessionStorage,PENDING_KEY);
 if(['propor','criar','aplicar'].includes(op)||estado==='Bloqueado'||estado==='Falhou')void central(estado==='Finalizado'?'Execução concluída':estado==='Revisão pendente'?'Candidato pronto para revisão':'Execução '+estado.toLowerCase(),message);
}
function clearTrial(){
 trial=null;internalReport=null;trialRows=[];
 const a=$id('jlTrialArea');if(a){a.classList.add('hide');clear('jlTrialCriteria');txt('jlTrialResult','');$id('jlOpenPreview').classList.add('hide');$id('jlTrialDownload').classList.add('hide');$id('jlTrialReport').disabled=true;}
}
function hexBytes(b){return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');}
async function digestText(text){return hexBytes(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));}
async function prepareTrial(r){
 const area=$id('jlTrialArea');if(!area)return;clearTrial();
 if(!r.manifesto_teste){area.classList.remove('hide');txt('jlTrialInfo','Candidato anterior: use seu pacote original e o relatório externo. Não é necessário gerar outra proposta.');return;}
 try{
  const m=r.manifesto_teste;
  if(m.schema!=='jl-teste-candidato-v1'||m.plano!==r.aprovacao_sha256||m.repositorio!==r.repositorio||m.commit!==r.commit_original||m.restore_sha256!==r.restore_sha256||! /^[a-f0-9]{64}$/.test(m.candidato_sha256||'')||!Array.isArray(m.criterios)||!m.criterios.length||m.criterios.length>20)throw Error('Manifesto de teste divergente.');
  if(await digestText(JSON.stringify(m,null,2))!==r.teste_manifesto_sha256)throw Error('Hash do manifesto divergente.');
  const ids=m.criterios.map(x=>x.id);if(new Set(ids).size!==ids.length||m.criterios.some(x=>typeof x.id!=='string'||typeof x.descricao!=='string'||x.descricao.length>1000))throw Error('Critérios inválidos.');
  let preview=null;
  if(r.modo==='automelhoria'&&r.repositorio===SELF_REPO&&r.arquivo===SELF_PATH&&typeof r.previa_extensoes==='string'){
   if(await digestText(r.previa_extensoes)!==m.candidato_sha256)throw Error('Hash da prévia divergente.');
   preview=registry(JSON.parse(r.previa_extensoes));
  }
  if(editResult!==r)return;
  trial={result:r,manifest:m,preview};area.classList.remove('hide');
  txt('jlTrialInfo',preview?'Prévia isolada vinculada ao checkpoint '+r.checkpoint+'. Abra e teste o recurso antes de preencher os critérios.':'Cenário de teste vinculado ao checkpoint '+r.checkpoint+'. Para este projeto, utilize o ambiente de teste específico e o pacote; nenhuma prévia visual foi gerada.');
  if(preview)$id('jlOpenPreview').classList.remove('hide');
  const wrap=$id('jlTrialCriteria');wrap.replaceChildren();
  for(const c of m.criterios){
   const box=el('div','');box.className='trial-check';box.append(el('strong',c.id+' · '+c.descricao));
   const row=el('div','');row.className='row';const sel=el('select','');sel.setAttribute('aria-label','Resultado do critério '+c.id);
   for(const [k,label] of [['NAO_TESTADO','Não testado'],['APROVADO','Aprovado'],['REPROVADO','Reprovado']])sel.append(repoOption(k,label));
   const obs=el('input','');obs.type='text';obs.maxLength=500;obs.placeholder='Observação opcional';obs.setAttribute('aria-label','Observação do critério '+c.id);
   for(const a of [sel,obs])a.addEventListener('change',()=>{internalReport=null;$id('jlTrialDownload').classList.add('hide');txt('jlTrialResult','Avaliação alterada; gere um novo relatório.');controls();});
   row.append(sel,obs);box.append(row);wrap.append(box);trialRows.push({id:c.id,sel,obs});
  }
  $id('jlTrialReport').disabled=false;
 }catch(e){if(editResult===r){area.classList.remove('hide');txt('jlTrialInfo',e.message+' Os testes continuam disponíveis para conferência externa.');}}
}
function makeTrialReport(){
 if(!trial||editResult!==trial.result)return;
 const m=trial.manifest;internalReport={schema:'jl-teste-resultado-v1',sintaxe:'APROVADO',plano:m.plano,repositorio:m.repositorio,commit:m.commit,restore_sha256:m.restore_sha256,candidato_sha256:m.candidato_sha256,criterios:trialRows.map(x=>({id:x.id,estado:x.sel.value,observacao:x.obs.value.slice(0,500)}))};
 const ok=internalReport.criterios.every(x=>x.estado==='APROVADO');$id('jlEditReport').value='';
 txt('jlTrialResult',ok?'Todos os critérios aprovados por você. A aplicação ainda exige autorização explícita.':'Avaliação reprovada ou incompleta. Aplicação bloqueada; o relatório pode ser baixado para correção.');
 $id('jlTrialDownload').classList.remove('hide');controls();
}
function downloadTrialReport(){
 if(!internalReport||!trial)return;const u=URL.createObjectURL(new Blob([JSON.stringify(internalReport,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download='RELATORIO_TESTE_CP'+trial.result.checkpoint+'_'+trial.result.solicitacao.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
async function publicFile(path,commit,limit=1000000){
 if(!/^[a-f0-9]{40}$/.test(commit)||!['pwa/index.html','pwa/assets/icon-192.png'].includes(path))throw Error('Base de prévia fora do escopo.');
 const u=API+'/repos/marinamartinsquimica-beep/'+SELF_REPO+'/contents/'+path+'?ref='+commit;
 const r=await fetch(u,{credentials:'omit',redirect:'error',cache:'no-store'});if(!r.ok)throw Error('Não foi possível recuperar a base pública da prévia.');
 const f=await r.json();if(f.path!==path||f.encoding!=='base64'||! /^[a-f0-9]{40}$/.test(f.sha||'')||!Number.isSafeInteger(f.size)||f.size>limit)throw Error('Base pública divergente.');
 const data=Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0));if(data.length!==f.size)throw Error('Tamanho da base divergente.');
 const header=new TextEncoder().encode('blob '+data.length+'\0'),blob=new Uint8Array(header.length+data.length);blob.set(header);blob.set(data,header.length);
 if(hexBytes(await crypto.subtle.digest('SHA-1',blob))!==f.sha)throw Error('Hash Git da base divergente.');
 return {data,base64:f.content.replace(/\s/g,'')};
}
function makeExtensionNode(doc,e){
 const a=doc.createElement('a');a.className='secondary';a.href='#'+e.acao;a.textContent=e.titulo;
 if(e.tipo==='botao'){a.title=e.descricao;return a;}
 const box=doc.createElement('details');box.className='statuscard';const summary=doc.createElement('summary');summary.textContent=e.titulo;const desc=doc.createElement('p');desc.textContent=e.descricao;box.append(summary,desc,a);return box;
}
function previewMarkup(base,icon,entries,r){
 const doc=new DOMParser().parseFromString(base,'text/html');
 for(const x of doc.querySelectorAll('script,link,base,iframe,object,embed,meta[http-equiv]'))x.remove();
 const csp=doc.createElement('meta');csp.httpEquiv='Content-Security-Policy';csp.content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; frame-src 'none'";doc.head.prepend(csp);
 for(const x of doc.querySelectorAll('*'))for(const a of [...x.attributes])if(/^on/i.test(a.name)||['srcset','action','formaction','poster','ping','autofocus'].includes(a.name.toLowerCase()))x.removeAttribute(a.name);
 for(const a of doc.querySelectorAll('a[href]'))if(!a.getAttribute('href').startsWith('#'))a.removeAttribute('href');
 for(const i of doc.querySelectorAll('img')){i.src='data:image/png;base64,'+icon;i.removeAttribute('srcset');}
 for(const f of doc.querySelectorAll('button,input,select,textarea')){f.disabled=true;if(f.matches('input,textarea')){f.value='';f.removeAttribute('value');}}
 const target=doc.getElementById('jlExtensions'),hist=doc.getElementById('jlExecutionHistory'),panel=doc.getElementById('auto-extensoes');
 if(!target||!hist||!panel)throw Error('Layout da base não contém as áreas necessárias ao teste.');
 target.replaceChildren(...entries.map(e=>makeExtensionNode(doc,e)));
 const row=doc.createElement('div');row.className='statuscard';row.textContent='EXEMPLO FICTÍCIO · execução concluída. Somente para avaliação da navegação.';hist.replaceChildren(row);
 const warning=doc.createElement('section');warning.className='card';warning.style.cssText='border:2px solid #b78a36;background:#fff9ec;margin:0 0 14px';
 const title=doc.createElement('strong');title.textContent='VERSÃO TEMPORÁRIA · CP'+r.checkpoint+' · '+r.aprovacao_sha256.slice(0,12);
 const text=doc.createElement('p');text.textContent='Teste o candidato nas extensões. Dados fictícios, sem credenciais nem rede. Não há alteração em produção.';const jump=doc.createElement('a');jump.className='primary';jump.href='#auto-extensoes';jump.textContent='Ir ao novo recurso';warning.append(title,text,jump);
 const main=doc.getElementById('inicio');main.prepend(warning);
 doc.title='PRÉVIA TEMPORÁRIA CP'+r.checkpoint+' — não publicada';
 // srcdoc inherits the embedding URL as base. Explicit about:srcdoc anchors
 // keep navigation inside the sandbox, never load the production PWA.
 for(const link of doc.querySelectorAll('a[href]')){const a=link.getAttribute('href');if(/^#[A-Za-z0-9_-]+$/.test(a))link.setAttribute('href','about:srcdoc'+a);else link.removeAttribute('href');}
 return '<!doctype html>'+doc.documentElement.outerHTML;
}
async function openTrialPreview(){
 if(!trial?.preview||editResult!==trial.result)return;
 const r=trial.result;try{
  $id('jlOpenPreview').disabled=true;txt('jlTrialResult','Carregando a versão base exata, sem autenticação…');
  const [base,icon]=await Promise.all([publicFile('pwa/index.html',r.commit_original),publicFile('pwa/assets/icon-192.png',r.commit_original,150000)]);
  if(editResult!==r)return;
  const frame=$id('jlPreviewFrame');frame.srcdoc=previewMarkup(new TextDecoder('utf-8',{fatal:true}).decode(base.data),icon.base64,trial.preview,r);
  txt('jlPreviewTitle','Prévia temporária · checkpoint '+r.checkpoint);$id('jlPreviewDialog').showModal();txt('jlTrialResult','Teste aberto. Ao voltar, marque o resultado de cada critério.');
 }catch(e){txt('jlTrialResult',e.message||'Prévia indisponível. Use o pacote de testes.');}
 finally{$id('jlOpenPreview').disabled=false;}
}
async function recoverReviews(){
 if(!key||!data||busy||ghBusy||ghRequest)return;ghBusy=true;controls();
 try{
  const releases=await api('/repos/'+REPO+'/releases?per_page=50');recoverable=[];
  for(const v of releases){try{const d=JSON.parse(v.body);if(d.schema==='jl-github-edicao-v1'&&d.estado==='aguardando_revisao'&&uuid(d.solicitacao)&&Number.isSafeInteger(d.checkpoint)&&v.tag_name==='jl-estado-cp-'+d.checkpoint+'-'+d.solicitacao&&!history.some(h=>h.id===d.solicitacao&&h.estado==='Aplicado em candidato'))recoverable.push({id:d.solicitacao,checkpoint:d.checkpoint,repo:d.repositorio,arquivo:d.arquivo});}catch{}}
  const s=$id('jlRecoverSelect');s.replaceChildren(repoOption('','Selecione o checkpoint do candidato'));
  for(const h of recoverable)s.append(repoOption(h.id,'CP'+h.checkpoint+' · '+h.repo+' · '+h.arquivo));
  s.classList.remove('hide');$id('jlRecoverOpen').classList.remove('hide');txt('jlEditInfo',recoverable.length?'Escolha a revisão existente. Não é necessária nova chamada ao modelo.':'Nenhum candidato aguardando revisão encontrado.');
 }catch(e){txt('jlEditInfo',e.message);}
 finally{ghBusy=false;controls();}
}
function clearCandidate(message='Nenhum candidato preparado.'){
 clearTrial();editResult=null;txt('jlEditInfo',message);txt('jlEditDiff','');clear('jlEditDownload');$id('jlEditReport').value='';
}
async function reopenReview(h){
 if(!key||!data||busy||ghBusy||ghRequest||!uuid(h.id)||!Number.isSafeInteger(h.checkpoint))return;
 ghBusy=true;ghRequest=h.id;ghOperation='propor';controls();
 try{const tag='jl-estado-cp-'+h.checkpoint+'-'+h.id;const r=await api('/repos/'+REPO+'/releases/tags/'+tag);
  const result=JSON.parse(r.body);const expected='TESTE_CANDIDATO_CP'+h.checkpoint+'_'+h.id.slice(0,8)+'.zip';
  if((r.assets||[]).some(x=>x.name===expected))result._assetName=expected;
  if(result.checkpoint!==h.checkpoint||result.estado!=='aguardando_revisao')throw Error('Revisão divergente.');
  ghRender(result,tag);$id('jlReviewPanel').scrollIntoView?.({behavior:'smooth',block:'start'});
 }catch(e){txt('jlEditInfo',e.message||'Não foi possível recuperar a revisão.');}
 finally{ghBusy=false;ghRequest=null;ghOperation=null;controls();renderHistory();}
}
function savePending(){storageSet(window.sessionStorage,PENDING_KEY,{id:ghRequest,op:ghOperation,started:ghStarted,run:ghRunId,source:ghApplyTarget});}
function resumePending(){const p=storageGet(window.sessionStorage,PENDING_KEY,null);if(!p||!uuid(p.id)||!['listar','inspecionar','ler','criar','propor','aplicar'].includes(p.op))return;
 ghRequest=p.id;ghOperation=p.op;ghStarted=Number.isFinite(p.started)?p.started:Date.now();ghRunId=Number.isSafeInteger(p.run)?p.run:null;ghApplyTarget=uuid(p.source)?p.source:null;ghFlow=['propor','aplicar'].includes(p.op)?editWorkflow:ghWorkflow;
 progress(ghOperation,'Recuperando execução anterior.','Não é necessário enviar uma nova solicitação.','Consultando');void ghCheck();if(!ghTimer)ghTimer=setInterval(ghCheck,10000);
}
const SELF_REPO='jean-luc-interface',SELF_PATH='pwa/extensoes.json';
const SELF_ACTIONS=new Set(['competencias','github-projetos','jlProgressCard','jlReviewPanel','jlHistory','projetos','missoes','conexao']);
function registry(raw){
 if(!raw||Object.keys(raw).sort().join(',')!=='extensoes,schema'||raw.schema!=='jl-extensoes-ui-v1'||!Array.isArray(raw.extensoes)||raw.extensoes.length>20)throw Error('Registro próprio inválido');
 const seen=new Set();for(const e of raw.extensoes){
  if(!e||Object.keys(e).sort().join(',')!=='acao,descricao,id,tipo,titulo'||typeof e.id!=='string'||! /^[a-z][a-z0-9_-]{2,39}$/.test(e.id)||seen.has(e.id)||!['botao','aba'].includes(e.tipo)||!SELF_ACTIONS.has(e.acao))throw Error('Extensão fora do escopo');
  for(const [s,n] of [[e.titulo,80],[e.descricao,400]])if(typeof s!=='string'||!s.trim()||s.length>n||/[<>\u0000]|https?:\/\/|javascript:|data:/i.test(s))throw Error('Texto da extensão inválido');
  seen.add(e.id);
 }return raw.extensoes;
}
async function renderExtensions(){
 const out=$id('jlExtensions');if(!out)return;
 try{const r=await fetch('./extensoes.json?v=0.8.2',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('Registro indisponível');const entries=registry(await r.json());out.replaceChildren();
  if(!entries.length){out.append(el('p','Nenhuma extensão própria aprovada ainda.'));return;}
  for(const e of entries)out.append(makeExtensionNode(document,e));
 }catch(e){txt('jlExtensions','Extensões indisponíveis; o núcleo permanece protegido.');}
}
async function inspectSelf(){
 if(!key||!data||busy||ghBusy||ghRequest)return;
 ghBusy=true;controls();clearCandidate();progress('inspecionar','Consultando registro próprio público','Somente leitura do registro de extensões.','Consultando');
 try{const base=API+'/repos/marinamartinsquimica-beep/'+SELF_REPO;
  const rr=await fetch(base+'/git/ref/heads/main',{cache:'no-store',credentials:'omit'});if(!rr.ok)throw Error('Versão da interface indisponível');
  const commit=(await rr.json()).object?.sha;if(!/^[a-f0-9]{40}$/.test(commit||''))throw Error('Versão própria divergente');
  const res=await fetch(base+'/contents/'+SELF_PATH+'?ref='+commit,{cache:'no-store',credentials:'omit'});if(!res.ok)throw Error('Registro de extensões indisponível');
  const f=await res.json();if(f.path!==SELF_PATH||f.encoding!=='base64'||! /^[a-f0-9]{40}$/.test(f.sha||'')||f.size>12000)throw Error('Registro próprio divergente');
  registry(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(f.content.replace(/\s/g,'')),x=>x.charCodeAt(0)))));
  ghTree={repositorio:SELF_REPO,ramo:'main',commit,arquivos:[{caminho:SELF_PATH,blob:f.sha,bytes:f.size}],automelhoria:true};
  const sel=$id('jlRepoFile');sel.replaceChildren(repoOption('', 'Selecione...'),repoOption(SELF_PATH,SELF_PATH));sel.value=SELF_PATH;
  txt('jlRepoInfo','Automelhoria supervisionada · revisão '+commit.slice(0,12)+' · apenas registro declarativo.');
  txt('jlRepoFileInfo','Registro lido e esquema validado. Nenhuma alteração.');
  progress('inspecionar','Registro próprio validado','Escopo: botões e abas declarativos.','Finalizado',1,1);
 }catch(e){txt('jlRepoInfo',e.message);progress('inspecionar',e.message,'Nenhuma alteração.','Bloqueado',1,1);}
 finally{ghBusy=false;controls();}
}
function controls(){const connected=!!key&&!!data;
 ['jlRefresh','jlRunStatus','jlRunSkill','jlDisconnect'].forEach(id=>$id(id).disabled=!connected||busy);
 $id('jlConnect').disabled=busy||connected;$id('jlCheckRun').disabled=!connected||!requestId||busy;
 if(connected&&(requestId||ghRequest)){$id('jlRunStatus').disabled=true;$id('jlRunSkill').disabled=true;}
 if(typeof ghControls==='function')ghControls();
}
function disconnect(){key=null;data=null;requestId=null;runId=null;busy=false;ghRequest=null;ghOperation=null;ghRepos=[];ghTree=null;editResult=null;ghFlow=null;ghBusy=false;clearInterval(ghTimer);ghTimer=null;resetRepoPanel();last=0;clearInterval(timer);timer=null;
 $id('jlPrivateToken').value='';txt('jlPrivateState','Desconectado');clear('jlPrivateSkills');txt('jlPrivateInfo','Conecte-se para consultar as competências aprovadas e o checkpoint.');txt('jlPrivateRun','Nenhuma execução solicitada.');controls();}
async function api(path,opt={}){
 if(!key||Date.now()-last>15*60*1000){disconnect();throw Error('Sessão encerrada. Conecte novamente.');}
 if(!path.startsWith('/repos/'+REPO+'/')&&path!=='/repos/'+REPO)throw Error('Destino não permitido.');
 last=Date.now();
 const controller=typeof AbortController==='function'?new AbortController():null;const timeout=controller?setTimeout(()=>controller.abort(),20000):null;let r;try{r=await fetch(API+path,{...(controller?{signal:controller.signal}:{}),method:opt.method||'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+key,...(opt.body?{'Content-Type':'application/json'}:{})},body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store',credentials:'omit',redirect:'error'});}finally{if(timeout!==null)clearTimeout(timeout);}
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
 finally{busy=false;controls();if(key&&data){renderHistory();resumePending();}}
}
async function check(){
 if(!key||!requestId||busy)return;
 busy=true;controls();
 try{
 let run;
 if(runId){run=await api('/repos/'+REPO+'/actions/runs/'+runId);}
 else{const r=await api(workflow+'/runs?event=workflow_dispatch&per_page=20');const matches=(r.workflow_runs||[]).filter(x=>x.display_title==='Jean Luc PWA '+requestId&&x.head_branch==='main'&&x.event==='workflow_dispatch');
 if(matches.length>1)throw Error('Execução ambígua. Confira no GitHub, sem repetir.');if(matches.length===1)run=matches[0];}
 if(!run){txt('jlPrivateRun','Aguardando registro no GitHub. Não dispare novamente.');progress(privateOp,'Aguardando registro no GitHub','Última consulta: '+new Date().toLocaleTimeString('pt-BR'),'Consultando');return;}
 if(!Number.isSafeInteger(run.id)||run.head_branch!=='main'||run.display_title!=='Jean Luc PWA '+requestId)throw Error('Execução divergente.');
 runId=run.id;liveProgress(privateOp,run,run.status==='completed'?[]:await jobsFor(run));const info=$id('jlPrivateRun');info.replaceChildren(el('strong','Execução #'+run.run_number),el('p',run.status==='completed'?(run.conclusion==='success'?'Concluída com sucesso.':'Concluída: '+run.conclusion):'Estado: '+run.status));
 const a=el('a','Abrir resultado privado no GitHub ↗');a.href='https://github.com/'+REPO+'/actions/runs/'+run.id;a.target='_blank';a.rel='noopener noreferrer';info.append(a);
 if(run.status==='completed'){const state=run.conclusion==='success'?'Finalizado':'Falhou';recordHistory(run,privateOp,state,null,requestId);progress(privateOp,state+' no GitHub.','Execução #'+run.run_number,state,1,1);clearInterval(timer);timer=null;requestId=null;runId=null;txt('jlPrivateMessage','Resultado da execução verificado no GitHub.');void central('Verificação '+state.toLowerCase(),'Resultado da execução '+run.run_number+' verificado no GitHub.');privateOp=null;}
 }catch(e){txt('jlPrivateMessage',e.message||'Falha na consulta.');}finally{busy=false;controls();}
}
async function dispatch(op){
 if(busy||requestId||ghRequest||!key||!data||!ops.has(op)||!data.operacoes.includes(op))return;
 if(!await central('Autorizar verificação privada',op==='status'?'Verificar checkpoint e memória privados agora?':'Executar teste privado da competência em dados fictícios? Não publica e não chama modelos.',{confirm:true,action:'Autorizar'}))return;
 requestId=crypto.randomUUID();runId=null;privateOp=op;busy=true;controls();progress(op,'Enviando solicitação privada','Aguarde o registro no GitHub.','Enviando');$id('jlProgressCard').scrollIntoView?.({behavior:'smooth',block:'start'});
 try{await api(workflow+'/dispatches',{method:'POST',body:{ref:'main',inputs:{operacao:op,solicitacao:requestId}}});
 txt('jlPrivateRun','Execução solicitada. Consultando o GitHub…');txt('jlPrivateMessage','Não é necessário clicar novamente.');
 }catch(e){txt('jlPrivateMessage','Não repita: '+(e.message||'Envio incerto')+'. Consulte o estado da execução.');}
 finally{busy=false;controls();}
 await check();if(requestId&&!timer)timer=setInterval(check,10000);
}
function resetRepoPanel(){
 for(const id of ['jlRepoSelect','jlRepoFile']){$id(id).replaceChildren(el('option',id==='jlRepoSelect'?'Liste os repositórios':'Selecione um projeto'));$id(id).firstChild.value='';}
 txt('jlRepoInfo','Nenhum projeto inspecionado.');txt('jlRepoFileInfo','Nenhum arquivo selecionado.');txt('jlRepoRun','Nenhuma operação solicitada.');txt('jlRepoState','Aguardando conexão');txt('jlRepoMessage','');editResult=null;txt('jlEditInfo','Nenhum candidato preparado.');txt('jlEditDiff','');clear('jlEditDownload');$id('jlEditReport').value='';
}
function ghControls(){
 const active=!!key&&!!data&&!busy&&!ghBusy&&!requestId;
 for(const b of document.querySelectorAll?.('[data-jl-reopen]')||[])b.disabled=!active||!!ghRequest;
 $id('jlRepoList').disabled=!active||!!ghRequest;
 $id('jlRepoSelect').disabled=!active||!!ghRequest||!ghRepos.length;
 $id('jlRepoOpen').disabled=!active||!!ghRequest||!$id('jlRepoSelect').value;
 $id('jlRepoFile').disabled=!active||!!ghRequest||!ghTree;
 $id('jlRepoRead').disabled=!active||!!ghRequest||!ghTree||!$id('jlRepoFile').value;
 $id('jlRepoCreate').disabled=!active||!!ghRequest;
 $id('jlRepoCheck').disabled=!active||!ghRequest;
 $id('jlEditPropose').disabled=!active||!!ghRequest||!ghTree||!$id('jlRepoFile').value;
 $id('jlEditReport').disabled=!active||!!ghRequest||!editResult;
 $id('jlEditApply').disabled=!active||!!ghRequest||!editResult||(! $id('jlEditReport').files?.length&&!internalReport?.criterios?.every(x=>x.estado==='APROVADO'));
 if($id('jlRecoverReview')){$id('jlRecoverReview').disabled=!active||!!ghRequest;$id('jlRecoverOpen').disabled=!active||!!ghRequest||!$id('jlRecoverSelect').value;}
}
function repoOption(name,label){const e=el('option',label);e.value=name;return e;}
function ghRender(result,tag){
 if(ghOperation==='propor'){
  if(result.schema!=='jl-github-edicao-v1'||result.solicitacao!==ghRequest||result.operacao!=='propor'||result.publicado!==false||result.alterou_projeto!==false)throw Error('Candidato divergente.');
  clearCandidate();
  const detail=result.estado==='aguardando_revisao'?'Candidato isolado. Sintaxe verificada; aguarda testes operacionais.':('Bloqueio: '+(result.bloqueio||result.diagnostico||'consulte o resultado privado'));
  const f=result.validacao_funcional;let functional='';
  if(f&&typeof f==='object'){
   if(['aprovada','reprovada'].includes(f.estado)){
    const p=f.parafrases,r=f.regressoes,n=f.negativos;
    const valid=(x,y)=>Number.isSafeInteger(x)&&Number.isSafeInteger(y)&&x>=0&&x<=y&&y>0;
    if(p&&r&&n&&valid(p.aprovadas,p.total)&&valid(r.preservadas,r.total)&&valid(n.aprovados,n.total)){
     functional=' · Testes funcionais automáticos: '+(f.estado==='aprovada'?'APROVADOS':'REPROVADOS')+' · '+p.aprovadas+'/'+p.total+' paráfrases · '+r.preservadas+'/'+r.total+' controles preservados · '+n.aprovados+'/'+n.total+' negativos.';
    }
   }else if(f.estado==='revisao_manual')functional=' · Sem perfil automático homologado para este escopo; execute os testes operacionais.';
   else if(f.estado==='bloqueada')functional=' · Validação funcional bloqueada; candidato não aprovado.';
  }
  txt('jlEditInfo',detail+' · checkpoint '+result.checkpoint+' · tentativas '+(result.tentativas||[]).length+functional);
  if(result.estado==='aguardando_revisao'&&result.sintaxe_validada===true&&/^[a-f0-9]{64}$/.test(result.aprovacao_sha256||'')&&/^[a-f0-9]{64}$/.test(result.restore_sha256||'')&&/^[a-f0-9]{64}$/.test(result.teste_zip_sha256||'')){
   editResult={...result,tag};txt('jlEditDiff',String(result.diff_preview||'').slice(0,12000));
   const a=el('a','Baixar testes · checkpoint '+result.checkpoint+' · '+result.solicitacao.slice(0,8)+' ↗');const assetName=result._assetName||'TESTE_CANDIDATO.zip';a.href='https://github.com/'+REPO+'/releases/download/'+encodeURIComponent(tag)+'/'+encodeURIComponent(assetName);a.target='_blank';a.rel='noopener noreferrer';$id('jlEditDownload').append(a);
   txt('jlRepoMessage','Proposta pronta, aguardando validação de Marina.');void prepareTrial(editResult);
  }else txt('jlRepoMessage','Jean Luc preservou o projeto. Consulte o diagnóstico.');
  return;
 }
 if(result.schema!=='jl-github-resultado-v1'||result.solicitacao!==ghRequest||result.operacao!==ghOperation||result.publicado!==false)throw Error('Resposta do núcleo divergente.');
 if(result.operacao==='listar'){
  ghRepos=Array.isArray(result.repositorios)?result.repositorios:[];ghTree=null;clearCandidate();
  const s=$id('jlRepoSelect');s.replaceChildren(repoOption('','Selecione...'));
  for(const r of ghRepos){if(typeof r.nome!=='string'||! /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.nome))continue;s.append(repoOption(r.nome,r.nome+(r.privado?' (privado)':' (público)')));}
  s.append(repoOption(SELF_REPO,'Jean Luc · automelhoria supervisionada'));txt('jlRepoState',ghRepos.length+' projetos autorizados + extensão própria');txt('jlRepoInfo','Escolha um repositório e inspecione a versão.');$id('jlRepoFile').replaceChildren(repoOption('','Selecione um projeto'));
 }else if(result.operacao==='inspecionar'){
  ghTree=result;const s=$id('jlRepoFile');s.replaceChildren(repoOption('','Selecione...'));
  for(const f of result.arquivos||[])s.append(repoOption(f.caminho,f.caminho));
  txt('jlRepoInfo',result.repositorio+' · '+result.ramo+' · commit '+result.commit.slice(0,12)+' · '+result.total_elegiveis+' arquivo(s) elegível(is)'+(result.incompleto?' (listagem parcial)':''));
 }else if(result.operacao==='ler'){
  txt('jlRepoFileInfo',result.arquivo+' · '+result.linhas+' linhas · '+result.bytes+' bytes · SHA verificado: '+result.sha256.slice(0,12)+'. Código lido pelo núcleo sem copiar sua íntegra para o catálogo.');
 }else if(result.operacao==='aplicar'){if(result.aplicado_em_main!==false||result.testes_operacionais_aprovados!==true||! /^[a-f0-9]{40}$/.test(result.commit||''))throw Error('Resultado de aplicação divergente.');editResult=null;txt('jlEditInfo','Candidato aplicado em '+result.ramo_candidato+' · commit '+result.commit+'. Main e publicação preservados.');clear('jlEditDownload');}else if(result.operacao==='criar'&&result.criado===true&&result.privado===true){
  const div=$id('jlRepoRun');div.replaceChildren(el('strong','Repositório privado criado: '+result.repositorio),el('p','Autorize o novo projeto na instalação da GitHub App e atualize a lista.'));
  const a=el('a','Abrir repositório privado ↗');a.href='https://github.com/marinamartinsquimica-beep/'+encodeURIComponent(result.repositorio);a.target='_blank';a.rel='noopener noreferrer';div.append(a);
 }
 txt('jlRepoMessage','Resultado privado verificado.');
}
async function ghCheck(){
 if(!ghRequest||ghBusy||!key)return;ghBusy=true;controls();
 try{
  const list=await api(ghFlow+'/runs?event=workflow_dispatch&per_page=20');
  const matches=(list.workflow_runs||[]).filter(x=>x.display_title===(ghFlow===editWorkflow?'Jean Luc Edicao ':'Jean Luc GitHub ')+ghRequest&&x.head_branch==='main'&&x.event==='workflow_dispatch');
  if(matches.length!==1){const msg=matches.length?'Execução ambígua; não repita.':'Aguardando registro no GitHub. Não repita.';txt('jlRepoRun',msg);progress(ghOperation,msg,'Última consulta: '+new Date().toLocaleTimeString('pt-BR'),'Consultando');return;}
  const r=matches[0];if(!Number.isSafeInteger(r.id))throw Error('Execução divergente.');
  if(ghRunId&&ghRunId!==r.id)throw Error('Execução divergente.');ghRunId=r.id;savePending();
  const div=$id('jlRepoRun');div.replaceChildren(el('strong','Execução #'+r.run_number),el('p',r.status==='completed'?'GitHub: '+r.conclusion:r.status==='queued'?'Na fila':'Em andamento'));
  const a=el('a','Abrir execução privada ↗');a.href='https://github.com/'+REPO+'/actions/runs/'+r.id;a.target='_blank';a.rel='noopener noreferrer';div.append(a);
  const jobs=r.status==='completed'?[]:await jobsFor(r);if(!ghRequest||!key)return;liveProgress(ghOperation,r,jobs);
  if(r.status!=='completed')return;
  if(r.conclusion!=='success'){const msg='Execução terminou sem sucesso; nenhum resultado foi homologado. Consulte o GitHub antes de tentar outra vez.';txt('jlRepoMessage',msg);finishGithub(r,'Falhou',null,msg);return;}
  let result,tag;
  if(ghOperation==='propor'){
   const releases=await api('/repos/'+REPO+'/releases?per_page=30');
   const found=releases.filter(x=>new RegExp('^jl-estado-cp-\\d+-'+ghRequest+'$').test(x.tag_name));
   if(found.length!==1){txt('jlRepoMessage','Aguardando registro do candidato na memória privada.');return;}
   tag=found[0].tag_name;result=JSON.parse(found[0].body);
   const expected='TESTE_CANDIDATO_CP'+result.checkpoint+'_'+ghRequest.slice(0,8)+'.zip';
   const asset=(found[0].assets||[]).find(x=>x.name===expected);
   if(asset)result._assetName=expected;
  }else {const release=await api('/repos/'+REPO+'/releases/tags/jl-github-'+ghRequest);tag=release.tag_name;result=JSON.parse(release.body);}
  ghRender(result,tag);
  const op=ghOperation;let state='Finalizado',message=(OP_LABEL[op]||'Operação')+' concluída. Resultado privado verificado.';
  if(op==='propor'){state=editResult?'Revisão pendente':'Bloqueado';message=editResult?'Candidato preparado. Confira os testes e o ponto de restauração antes de autorizar.':'Candidato não aprovado; consulte o diagnóstico. O projeto original foi preservado.';}
  if(op==='aplicar')message='Alteração aplicada somente em ramo candidato. Main e publicação preservados.';
  finishGithub(r,state,result.checkpoint,message);
 }catch(e){txt('jlRepoMessage',e.message||'Operação indisponível.');progress(ghOperation,'Aguardando confirmação do resultado','Última consulta: '+new Date().toLocaleTimeString('pt-BR')+' · '+(e.message||'Falha transitória'),'Consultando');}
 finally{ghBusy=false;controls();}
}
async function ghDispatch(op,fields={}){
 if(!key||!data||busy||ghBusy||ghRequest||requestId)return;
 if(!['listar','inspecionar','ler','criar','propor','aplicar'].includes(op))return;
 ghRequest=crypto.randomUUID();ghOperation=op;ghFlow=['propor','aplicar'].includes(op)?editWorkflow:ghWorkflow;ghRunId=null;ghStarted=Date.now();ghApplyTarget=op==='aplicar'?(String(fields.release||'').match(/^jl-estado-cp-\d+-([a-f0-9-]{36})$/)||[])[1]||null:null;ghBusy=true;savePending();controls();
 $id('jlProgressCard').scrollIntoView?.({behavior:'smooth',block:'start'});txt('jlRepoRun','Solicitação privada sendo enviada.');txt('jlRepoMessage','');progress(op,'Enviando solicitação privada','Aguarde o registro no GitHub. Não envie outra vez.','Enviando');
 if(op==='aplicar')clearCandidate('Aplicação em ramo candidato iniciada.');
 try{await api(ghFlow+'/dispatches',{method:'POST',body:{ref:'main',inputs:{operacao:op,solicitacao:ghRequest,...fields}}});txt('jlRepoRun','Solicitação privada enviada.');}
 catch(e){txt('jlRepoMessage','Não repita: '+(e.message||'Envio incerto'));}
 finally{ghBusy=false;controls();}
 await ghCheck();if(ghRequest&&!ghTimer)ghTimer=setInterval(ghCheck,10000);
}
$id('jlRepoList').addEventListener('click',()=>ghDispatch('listar'));
$id('jlRepoSelect').addEventListener('change',()=>{ghTree=null;clearCandidate();$id('jlRepoFile').replaceChildren(repoOption('','Inspecione o projeto'));txt('jlRepoInfo','');txt('jlRepoFileInfo','');controls();});
$id('jlRepoOpen').addEventListener('click',()=>{const n=$id('jlRepoSelect').value;if(n===SELF_REPO)return inspectSelf();if(!ghRepos.some(x=>x.nome===n))return;return ghDispatch('inspecionar',{repositorio:n});});
$id('jlRepoFile').addEventListener('change',()=>{clearCandidate();txt('jlRepoFileInfo','Arquivo selecionado; leia e valide a revisão.');controls();});
$id('jlRepoRead').addEventListener('click',()=>{
 const f=ghTree?.arquivos.find(v=>v.caminho===$id('jlRepoFile').value);if(!f)return;
 if(ghTree.automelhoria){txt('jlRepoFileInfo','Registro próprio já lido e validado na inspeção.');return;}
 return ghDispatch('ler',{repositorio:ghTree.repositorio,commit:ghTree.commit,arquivo:f.caminho,blob:f.blob});
});
$id('jlRepoCheck').addEventListener('click',ghCheck);
$id('jlRepoCreate').addEventListener('click',async()=>{
 const n=$id('jlRepoName').value.trim(),desc=$id('jlRepoDescription').value.trim();
 if(!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(n)||desc.length>250){txt('jlRepoMessage','Nome ou descrição inválido.');return;}
 if(!await central('Criar repositório privado','Criar '+n+' na sua conta GitHub, com README inicial? Nenhuma publicação.',{confirm:true,action:'Criar privado'}))return;
 return ghDispatch('criar',{repositorio:n,descricao:desc,confirmar:'CRIAR_PRIVADO'});
});
$id('jlEditReport').addEventListener('change',()=>{internalReport=null;controls();});
$id('jlOpenPreview')?.addEventListener('click',openTrialPreview);$id('jlTrialReport')?.addEventListener('click',makeTrialReport);$id('jlTrialDownload')?.addEventListener('click',downloadTrialReport);$id('jlPreviewDialog')?.addEventListener('close',()=>{$id('jlPreviewFrame').srcdoc='';});
$id('jlRecoverReview')?.addEventListener('click',recoverReviews);$id('jlRecoverSelect')?.addEventListener('change',controls);$id('jlRecoverOpen')?.addEventListener('click',()=>{const h=recoverable.find(x=>x.id===$id('jlRecoverSelect').value);if(h)void reopenReview(h);});
$id('jlEditPropose').addEventListener('click',async()=>{
 const f=ghTree?.arquivos.find(v=>v.caminho===$id('jlRepoFile').value);if(!f)return;
 const objetivo=$id('jlEditGoal').value.trim(),criterios=$id('jlEditCriteria').value.trim();
 if(!objetivo||!criterios||objetivo.length>2000||criterios.length>2000||f.bytes>900*1024){txt('jlEditInfo','Defina objetivo e critérios e selecione fonte até 900 KiB.');return;}
 const two=$id('jlEditTwo').checked,auto=ghTree.automelhoria===true;
 if(!await central(auto?'Autorizar automelhoria':'Preparar candidato',(auto?'Criar ou ajustar extensão declarativa própria. ':f.bytes>12000?'Enviar somente trechos selecionados do arquivo grande. ':'Enviar somente o arquivo selecionado, ' )+'Objetivo e critérios à Groq existente para '+(two?'até duas chamadas':'uma chamada')+' supervisionada(s)? Nenhuma alteração ou publicação no repositório.',{confirm:true,action:'Autorizar modelo'}))return;
 clearCandidate('Preparando um novo candidato.');
 return ghDispatch('propor',{repositorio:ghTree.repositorio,commit:ghTree.commit,arquivo:f.caminho,blob:f.blob,objetivo,criterios,modo:auto?'automelhoria':'externo',confirmar:auto?(two?'AUTO_ATE_DUAS_CHAMADAS_GROQ':'AUTO_UMA_CHAMADA_GROQ'):(two?'AUTORIZO_ATE_DUAS_CHAMADAS_GROQ':'AUTORIZO_UMA_CHAMADA_GROQ')});
});
$id('jlEditApply').addEventListener('click',async()=>{
 if(!editResult)return;
 let rel=internalReport;
 if($id('jlEditReport').files?.length){const f=$id('jlEditReport').files[0];if(f.size>16000){txt('jlEditInfo','Relatório acima do limite.');return;}
  try{rel=JSON.parse((await f.text()).replace(/^\uFEFF/,''));}catch{txt('jlEditInfo','Relatório inválido.');return;}}
 if(!rel)return;
 if(rel.schema!=='jl-teste-resultado-v1'||rel.plano!==editResult.aprovacao_sha256||rel.repositorio!==editResult.repositorio||rel.commit!==editResult.commit_original||! /^[a-f0-9]{64}$/.test(rel.candidato_sha256||'')||rel.restore_sha256!==editResult.restore_sha256||rel.sintaxe!=='APROVADO'||!Array.isArray(rel.criterios)||!rel.criterios.length||rel.criterios.some(x=>x.estado!=='APROVADO')){txt('jlEditInfo','Relatório divergente ou critérios reprovados.');return;}
 if(!await central('Autorizar aplicação','Aplicar EXCLUSIVAMENTE em ramo candidato do projeto '+editResult.repositorio+'? Nenhuma publicação nem alteração de main.',{confirm:true,action:'Aplicar candidato'}))return;
 return ghDispatch('aplicar',{repositorio:editResult.repositorio,release:editResult.tag,aprovacao:editResult.aprovacao_sha256,relatorio:JSON.stringify(rel),modo:editResult.modo==='automelhoria'?'automelhoria':'externo',confirmar:editResult.modo==='automelhoria'?'APLICAR_AUTOMELHORIA':'APLICAR_CANDIDATO'});
});
$id('jlConnect').addEventListener('click',connect);
$id('jlDisconnect').addEventListener('click',()=>{disconnect();txt('jlPrivateMessage','Sessão encerrada.');});
$id('jlRefresh').addEventListener('click',async()=>{if(busy)return;busy=true;controls();try{await refresh();txt('jlPrivateMessage','Memória atualizada.');}catch(e){txt('jlPrivateMessage',e.message);}finally{busy=false;controls();}});
$id('jlRunStatus').addEventListener('click',()=>dispatch('status'));$id('jlRunSkill').addEventListener('click',()=>dispatch('testar_competencia'));
$id('jlCheckRun').addEventListener('click',check);window.addEventListener('pagehide',disconnect);
setInterval(()=>{if(key&&Date.now()-last>15*60*1000){disconnect();txt('jlPrivateMessage','Sessão encerrada por inatividade.');}},30000);
clearProgress();renderHistory();void renderExtensions();controls();
})();
