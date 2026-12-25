
'use strict';
const $=id=>document.getElementById(id), key='jean-luc-interface-01';
const defaultState={projects:[{id:'radar',name:'Radar Regulatório — Ária e Motor V5'}],missions:[],selectedProject:'radar'};
let state=structuredClone(defaultState),selectedMission=null;
try{const v=JSON.parse(localStorage.getItem(key)||'null');if(v&&Array.isArray(v.projects)&&v.projects.length&&Array.isArray(v.missions))state=v}catch{}
function msg(id,text,err=false){const el=$(id);el.textContent=text;el.classList.toggle('error',err)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));return true}catch{return false}}
function text(tag,content,cls){const el=document.createElement(tag);el.textContent=content;if(cls)el.className=cls;return el}
function button(label,fn,cls='subtle btnsm'){const el=text('button',label,cls);el.type='button';el.addEventListener('click',fn);return el}
function uid(){return globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)}
function projectName(id){return state.projects.find(p=>p.id===id)?.name||'Projeto'}
function refreshProjects(){const p=$('project');p.replaceChildren();for(const pr of state.projects){const o=text('option',pr.name);o.value=pr.id;p.append(o)}p.value=state.selectedProject;if(!p.value)p.selectedIndex=0}
function download(name,obj){const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function brief(m){return {tipo:'briefing_supervisionado_nao_executavel',criadora:'MARINA MARTINS COSTA',id:m.id,projeto:projectName(m.project),objetivo:m.goal,criterios:m.criteria,criado:m.created,estado:'rascunho',aplicar:false,publicar:false}}
function openTechnical(m){selectedMission=m;$('technicalForm').reset();msg('technicalMsg','');$('technicalDialog').showModal()}
function renderMissions(){const el=$('missionList');el.replaceChildren();$('count').textContent=state.missions.length+' '+(state.missions.length===1?'missão':'missões');if(!state.missions.length){el.append(text('div','Nenhuma missão registrada neste navegador. Comece pelo formulário acima.','empty'));return}
for(const m of [...state.missions].reverse()){const box=text('div','','mission');const info=document.createElement('div');info.append(text('span','Rascunho local','pill'),text('p',m.goal),text('small',projectName(m.project)+' · '+new Date(m.created).toLocaleDateString('pt-BR')));if(m.criteria)info.append(text('p','Critérios: '+m.criteria,'hint'));const actions=text('div','','row');actions.append(button('Briefing',()=>download('JEAN_LUC_MISSAO_'+m.id+'.json',brief(m))),button('Solicitação técnica',()=>openTechnical(m),'secondary btnsm'));box.append(info,actions);el.append(box)}}
$('missionForm').addEventListener('submit',e=>{e.preventDefault();const goal=$('goal').value.trim();if(!goal)return msg('missionMsg','Informe o objetivo.',true);const m={id:uid(),project:$('project').value,goal,criteria:$('criteria').value.trim(),created:new Date().toISOString()};state.missions.push(m);state.selectedProject=m.project;const saved=save();$('goal').value='';$('criteria').value='';renderMissions();msg('missionMsg',saved?'Rascunho registrado. Nenhuma execução iniciada.':'Rascunho somente nesta sessão. Exporte o briefing para preservar.');});
$('project').addEventListener('change',()=>{state.selectedProject=$('project').value;save()});
$('addProject').onclick=()=>{$('projectForm').reset();msg('projectMsg','');$('projectDialog').showModal()};
$('cancelProject').onclick=()=>$('projectDialog').close();
$('projectForm').onsubmit=e=>{e.preventDefault();const name=$('projectName').value.trim();if(!name||state.projects.some(p=>p.name.toLowerCase()===name.toLowerCase()))return msg('projectMsg','Escolha um nome novo.',true);const p={id:uid(),name};state.projects.push(p);state.selectedProject=p.id;save();refreshProjects();$('projectDialog').close()};
$('importStatus').onclick=()=>$('statusFile').click();
function resultadoAutonomia(r){
 if(!r||typeof r!=='object'||r.publicado!==false||r.radar_alterado!==false)return false;
 const estados=['bloqueado','bloqueado_pelo_modelo','aguardando_revisao_humana','reprovado','isolamento_indisponivel','tempo_excedido'];
 return typeof r.missao==='string'&&typeof r.projeto==='string'&&typeof r.modelo==='string'&&estados.includes(r.estado)&&r.homologado===false&&Array.isArray(r.tentativas)&&r.tentativas.length>=1&&r.tentativas.length<=2;
}
function resultadoRevisao(r){return r&&r.modo==='nuvem_supervisionada'&&r.operacao==='revisar'&&r.publicado===false&&r.radar_alterado===false&&r.estado==='aprovada'&&Number.isSafeInteger(r.experiencia)&&typeof r.reutilizavel==='boolean'}
function resultadoLegado(r){return r&&r.modo==='nuvem_supervisionada'&&typeof r.versao==='string'&&['status','preparar'].includes(r.operacao)&&r.publicado===false&&r.radar_alterado===false}
async function lerResultado(file){
 if(/\.zip$/i.test(file.name)){
  const pack=await zipFiles(file);const matches=pack.files.filter(x=>x.path==='resultado.json');
  if(matches.length!==1||matches[0].size>2*1024*1024)throw Error('ZIP sem resultado.json único e válido.');
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await matches[0].read()));
 }
 if(file.size>2*1024*1024)throw Error('Arquivo acima do limite');
 return JSON.parse(await file.text());
}
function renderResultado(r){
 const box=$('cloudStatus');
 if(resultadoAutonomia(r)){
  const status={bloqueado:'Bloqueada',bloqueado_pelo_modelo:'Bloqueada pelo modelo',aguardando_revisao_humana:'Teste do candidato aprovado; aguardando revisão',reprovado:'Candidato reprovado',isolamento_indisponivel:'Ambiente isolado indisponível',tempo_excedido:'Tempo excedido'};
  box.replaceChildren(text('strong','Missão privada — resultado importado'),text('p','Projeto: '+r.projeto),text('p','Modelo: '+r.modelo),text('p','Situação: '+status[r.estado]),text('p','Tentativas: '+r.tentativas.length),text('p','Homologação integral: não realizada'),text('p','Produção preservada segundo o relatório'));
  for(const t of r.tentativas){const code=t?.falha?.codigo, http=t?.falha?.http; if(typeof code==='string'&&/^[A-Z_]{1,70}$/.test(code))box.append(text('p','Diagnóstico: '+code+(Number.isInteger(http)?' (HTTP '+http+')':'')));else if(typeof t?.erro_tipo==='string')box.append(text('p','Falha: '+t.erro_tipo.slice(0,80)))}
  box.append(text('p','ID: '+r.missao));return;
 }
 if(resultadoRevisao(r)){box.replaceChildren(text('strong','Revisão de experiência — resultado importado'),text('p','Experiência: '+r.experiencia),text('p','Situação: aprovada no relatório'),text('p','Reutilização entre projetos: '+(r.reutilizavel?'autorizada':'não autorizada')),text('p','Promoção do checkpoint e atualização ao vivo não confirmadas'));return}
 if(resultadoLegado(r)){box.replaceChildren(text('strong','Resultado importado — não verificado ao vivo'),text('p','Versão relatada: '+r.versao+' · operação: '+r.operacao),text('p','Memória relatada: '+String(r.memoria||'não informada')),text('p','Missões relatadas: '+(Number.isSafeInteger(r.missoes)?r.missoes:'não informado')),text('p','Publicação relatada: não realizada'));if(r.candidato)box.append(text('pre',JSON.stringify(r.candidato,null,2)));return}
 throw Error('Resultado incompatível com o contrato privado');
}
$('statusFile').onchange=async()=>{const file=$('statusFile').files[0];if(!file)return;try{renderResultado(await lerResultado(file));msg('statusMsg','Resultado local; autenticidade e atualização não confirmadas. Nenhum arquivo enviado ou código executado.')}catch(e){msg('statusMsg',e.message,true)}finally{$('statusFile').value=''}};
$('cancelTechnical').onclick=()=>$('technicalDialog').close();
function safeRelative(p){const parts=p.split('/');const denied=/secret|credential|token|password|senha|(^|[_.-])key([_.-]|$)|prompt_mestre/i;const protectedNames=new Set(['autoria.txt','integridade.json','jean_luc.py','executor_jl02.py','inteligencia.py','agents.md']);return p.length<=240&&/\.(py|json|md|txt|js|css|html|csv)$/i.test(p)&&parts.every(x=>/^[A-Za-z0-9_-][A-Za-z0-9_. -]*$/.test(x)&&!/[ .]$/.test(x)&&!denied.test(x)&&!protectedNames.has(x.toLowerCase())&&!/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(x))}
async function readUtf8(file){if(!file||file.size>512*1024)throw Error('Cada arquivo deve ter até 512 KiB.');const raw=await file.arrayBuffer();const t=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(raw);if(t.includes('\0'))throw Error('Arquivo binário não permitido.');return t}
async function sha(t){if(!crypto.subtle)throw Error('SHA-256 indisponível neste navegador.');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).map(n=>n.toString(16).padStart(2,'0')).join('')}
$('technicalForm').onsubmit=async e=>{e.preventDefault();const b=$('makeRequest');b.disabled=true;try{if(!selectedMission||!$('reviewed').checked)throw Error('Confirme a revisão.');const p=$('relpath').value.trim();if(!safeRelative(p))throw Error('Caminho protegido ou inválido.');const before=await readUtf8($('beforeFile').files[0]),after=await readUtf8($('afterFile').files[0]);if(before===after)throw Error('Os arquivos são iguais.');const lines=before.split(/\r?\n/).filter(x=>/marina martins costa|copyright|criador[a]?\s*:/i.test(x));if(lines.some(x=>!after.split(/\r?\n/).includes(x)))throw Error('A autoria precisa ser preservada.');if(p.endsWith('.json'))JSON.parse(after);const hash=await sha(before);const m=selectedMission;const slug=projectName(m.project).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,45).replace(/_+$/,'')||'projeto';const req={projeto:'nuvem_'+slug+'_'+m.id.replace(/[^a-z0-9]/gi,'').slice(0,12),objetivo:m.goal+(m.criteria?'\nCritérios: '+m.criteria:''),originais:[{arquivo:p,conteudo:before,sha256:hash}],alteracoes:[{arquivo:p,sha256_anterior:hash,conteudo:after}]};download('solicitacao.json',req);msg('technicalMsg','Solicitação baixada. Nenhum arquivo enviado nem workflow iniciado.');$('reviewed').checked=false;}catch(e){msg('technicalMsg',e.message,true)}finally{b.disabled=false}};
refreshProjects();renderMissions();
