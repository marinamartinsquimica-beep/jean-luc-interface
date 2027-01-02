// MARINA MARTINS COSTA — 2026 | Conexão privada, sessão volátil.
(()=>{
'use strict';
// MARINA MARTINS COSTA — 2026 | Organização local, revisável e sem chamadas de modelo.
(function(root){'use strict';
const normal=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
// Preservar pontuação, identificadores, citações, números e exemplos. Dividir
// apenas frases completas ou orações marcadas por mudança de função discursiva.
function segmentos(text){
 const source=String(text||'').trim(),out=[];let start=0,depth=0,quote=null;
 const push=end=>{const v=source.slice(start,end).trim();if(v)out.push(v);start=end;};
 for(let i=0;i<source.length;i++){
  const c=source[i],next=source.slice(i+1),prev=source.slice(start,i+1);
  if(c==='"'||c==='“'||c==='”'){quote=quote?null:c;continue;}
  if(quote)continue;
  if('([{'.includes(c))depth++;
  if(')]}'.includes(c))depth=Math.max(0,depth-1);
  if(depth)continue;
  if(c==='\n'||c===';'||(/[.!?]/.test(c)&&/^\s/.test(next)&&!/(?:\b(?:ex|sr|sra|dr|dra|art|etc|n)\.)$/i.test(prev))){push(i+1);continue;}
  if(c===','&&/^\s*(?:mas\b|por[eé]m\b|contudo\b|entretanto\b|pois\b|depois\s+(?:do|da|de|dos|das)\b|antes\s+(?:do|da|de|dos|das)\b|eu\s+(?:quero|preciso|gostaria|solicito)\b|somente\b|apenas\b|conserve\b|mantenha\b|preserve\b|e\s+(?:ele|ela|o sistema|a aplica[cç][aã]o)\s+(?:deve|tem que|precisa|faz| far[aá]|n[aã]o)\b)/i.test(next)){push(i+1);continue;}
 }
 push(source.length);return out;
}
function tipo(text){
 const s=normal(text).replace(/^\s*[-•]\s*/,'');
 // Uma solicitação, um problema e uma constatação não são novas regras.
 const desiderio=/\b(?:eu\s+)?(?:quero|gostaria|solicito|pretendo|preciso)\s+(?:que\b|de\b|corrig|ajust|cri|adicion|retir|alter|melhor|automatiz|inclu|elimin|implement)/;
 const problema=/\b(?:nao\s+(?:funciona|fez|faz|consegue|carrega|abre|atualiza|aparece|entende)|(?:esta|estao)\s+(?:des?atualizad|destualizad|incomplet|errad|duplicad)|(?:falha|erro|problema)\s+(?:ao|na|no|de)\b)/;
 const ordem=/^(?:(?:por favor|agora)\s*[,;]?\s*)?(?:corrij[ae]|ajuste|crie|adicione|retire|remova|inclua|implemente|melhore|automatize|elimine|altere|conserte|prepar[ea]|desenvolv[ae])\b/;
 if(desiderio.test(s)||problema.test(s)||ordem.test(s))return'pedido';
 const obrigacao=/\b(?:deve(?:m|ra|rao|ria|riam)?|tem\s+que|t[eê]m\s+que|precisa(?:m|ra|rao)?\s+(?:de|ser|ter|fazer|guardar|manter|usar|validar|comparar|conservar)|e\s+obrigatorio|e\s+necessario)\b/;
 const restricao=/\b(?:somente|apenas|exclusivamente|nao\s+(?:pode|deve|permita|altere|mude|envie|apague|duplicar|excluir|exclua|duplique|remova|retire|elimine|modifique|refatore|publique)|sem\s+(?:alterar|mudar|apagar|excluir|duplicar|enviar)|(?:sempre|nunca)\b|(?:preserve|mantenha|conserve|respeite|garanta)\b)/;
 const condicao=/\b(?:quando|caso|se)\b[^.!?]{4,}\b(?:entao|deve|tem que|precisa|informe|avise|mostre|exiba|bloqueie|informa|avisa|adicione|salve|guarde|adiciono|faca|faz|verifique|permita)\b/;
 const modo=/\b(?:cruzamento|comparacao|agrupamento|calculo|soma|identificacao|consolidacao|cruza|compara|agrupa|calcula|soma|consolida)\b[^.!?]{0,100}\b(?:por|com base em|a partir de|pela|pelo)\b/;
 const estrutura=/\b(?:dados|campos|codigos|identificadores|valores)\b[^.!?]{0,140}\b(?:fixos|variaveis|mudam|nao mudam|permanecem)\b/;
 if(obrigacao.test(s)||restricao.test(s)||condicao.test(s)||modo.test(s)||estrutura.test(s))return'regra';
 return'contexto';
}
function limparFrase(s){return String(s).trim().replace(/^(?:por[eé]m|contudo|entretanto|na verdade|pois bem|mas)\s*[,;]?\s*/i,'').replace(/[,;.!?\s]+$/,'').trim();}
function frase(s){s=limparFrase(s);return s?s[0].toLocaleUpperCase('pt-BR')+s.slice(1)+'.':'';}
function sintetizar(trechos){
 const usados=new Set(),acoes=[],evidencias=[];
 const add=(text,indices)=>{text=frase(text);if(!text)return;acoes.push(text);evidencias.push({objetivo:text,trechos:indices.map(i=>trechos[i].texto)});indices.forEach(i=>{if(trechos[i].tipo!=='regra')usados.add(i)});};
 const termos=t=>normal(t).match(/[a-z0-9]+/g)||[];
 // Resolve uma referência demonstrativa a uma operação somente quando o
 // próprio pedido declara essa operação de maneira inequívoca em outra oração.
 for(let i=0;i<trechos.length;i++){
  const t=trechos[i];if(t.tipo!=='pedido')continue;
  const auto=/\b(?:eu\s+)?(?:quero|gostaria|preciso)\s+que\s+(?:ele|ela|o sistema)\s+(?:fa[cç]a|realize|execute)\s+(?:isso\s+)?(?:sozinh[oa]|automaticamente|sem interven[cç][aã]o)\b/i;
  if(!auto.test(t.texto))continue;
  const sintomas=trechos.slice(0,i).map((x,j)=>({j,m:x.texto.match(/\bn[aã]o\s+(?:faz|realiza|executa)\s+(?:essa|esse|esta|este|a|o)\s+["“']([^"”']{2,75})["”']/i)})).filter(x=>x.m);
  if(sintomas.length!==1)continue;
  const {j,m}=sintomas[0],termo=m[1],token=normal(termo);
  const fontes=trechos.map((x,k)=>({k,texto:x.texto})).filter(x=>x.k!==j&&normal(x.texto).includes(token)&&/\b(?:deve(?:m)?|tem que|precisa)\s+(?:fazer|realizar|executar)\b/i.test(x.texto));
  if(fontes.length!==1)continue;
  const texto=fontes[0].texto,lower=normal(texto),inicial=lower.indexOf(token);
  if(inicial<0)continue;
  // Usar a finalidade conforme escrita, sem inventar um referente.
  const quoted=texto.slice(inicial+termo.length).replace(/^["”']\s*/,'').trim();
  let fim=quoted.match(/^para\s+[^,;]+/i)?.[0]||'';
  fim=fim.replace(/\s+que\s+(?:vem|est[aá]|[eé])\s+da?\s+forma\s+correta\s*$/i,'');
  add('Automatizar '+(/\b(?:essa|esta|a)\s+["“']/i.test(m[0])?'a ':'o ')+termo+(fim?' '+fim:''),[j,i,fontes[0].k]);
 }
 // De um diagnóstico de incompletude explícito, recuperar o nome da coleção
 // nas regras do próprio texto. Não gerar um nome ou uma medida ausente.
 for(let i=0;i<trechos.length;i++){
  const t=trechos[i];if(t.tipo!=='pedido'||usados.has(i))continue;
  const s=normal(t.texto);
  const hit=s.match(/\b(lista|cadastro|catalogo|tabela|inventario|base|memoria)\b[^.!?]{0,60}\b(?:des?atualizad[oa]\w*|destualizad[oa]\w*|incomplet[oa]\w*)\b/);
  if(!hit)continue;
  const noun=hit[1],refs=[];
  for(const [k,x] of trechos.entries()){
   if(x.tipo!=='regra')continue;
   const re=new RegExp('\\b'+noun+'(?:\\s+interna?|\\s+local|\\s+atual|\\s+existente)?\\s+(?:de|do|da|dos|das)\\s+[^,;.!?]{2,100}','i');
   const found=x.texto.match(re);if(!found)continue;
   const desc=found[0].split(/\s+(?:que|quando|e\s+(?:ele|ela|eu|o sistema|deve|tem))\b/i)[0].trim();
   refs.push({k,desc});
  }
  const unique=[...new Map(refs.map(x=>[normal(x.desc.replace(/\binterna?\b|\blocal\b/g,'').replace(/[+]/g,' e ').replace(/\s+/g,' ').trim()),x])).values()];
  const ref=unique.length===1?unique[0]:null;
  // Só remover o diagnóstico se o restante for a mesma deficiência,
  // não uma segunda tarefa ou restrição independente.
  const restante=s.slice(hit.index+hit[0].length);
  if(restante.trim()&&!/^\s*[,;]?\s*(?:ele|ela)?\s*(?:nao\s+(?:fez|gerou|criou|completou)\s+(?:a|o)\s+\w+\s+complet[oa]\w*\s*)?[.,;\s]*$/.test(restante))continue;
  const genero=['lista','tabela','base','memoria'].includes(noun)?'a ':'o ';
  const desc=ref?.desc||t.texto.match(new RegExp('\\b'+noun+'\\b','i'))?.[0]||noun;
  const completar=/incomplet|nao\s+(?:fez|gerou|criou|completou)[^.!?]{0,100}complet/.test(s);
  add((completar?'Atualizar e completar ':'Atualizar ')+genero+desc,[i,...(ref?[ref.k]:[])]);
 }
 // Pedidos diretos com infinitivo: retirada de prefácio, sem trocar o verbo.
 for(let i=0;i<trechos.length;i++){
  const t=trechos[i];if(t.tipo!=='pedido'||usados.has(i))continue;
  const m=limparFrase(t.texto).match(/^(?:eu\s+)?(?:quero|gostaria de|preciso|pretendo)\s+(\p{L}+(?:ar|er|ir)\b[\s\S]*)$/iu);
  if(m&&!/^(?:pedir|saber|entender)\b/i.test(m[1]))add(m[1],[i]);
 }
 if(!acoes.length)return null;
 // Não apagar um fato, um segundo pedido ou uma condição não resolvida.
 // Apenas prefácios conversacionais sem conteúdo de negócio deixam o objetivo.
 const contexto=[];
 for(const [i,t] of trechos.entries()){
  if(t.tipo==='regra'||usados.has(i))continue;
  const x=normal(t.texto);
  if(/^(?:[a-z\s]{0,25},\s*)?(?:eu\s+)?preciso pedir um (?:ajuste|pedido)\s+para\s+(?:o|a)\s+\w+\s*[,;.!?]?$/.test(x)||/^(?:mas\s+)?nao sei se (?:ele|ela|o sistema)\s+e capaz\s*[,;.!?]?$/.test(x))continue;
  contexto.push(t.texto);
 }
 // Restrições de aviso podem também deixar a finalidade explícita; continuam
 // no campo de regras, sem acrescentar nenhuma autorização ou exceção.
 const avisos=trechos.filter(t=>t.tipo==='regra').map(t=>limparFrase(t.texto).match(/^(somente|apenas)\s+me\s+(avise|informe|notifique)\s+(quando|se)\s+(.+)$/i)).filter(Boolean);
 for(const a of avisos){const verbs={avise:'Avisar',informe:'Informar',notifique:'Notificar'};const v=verbs[normal(a[2])];if(v)acoes.push(frase(v+' '+normal(a[1])+' '+a[3]+' '+a[4]));}
 const objetivo=acoes.join(' ')+(contexto.length?'\nContexto a preservar: '+contexto.join(' '):'');
 return {objetivo,evidencias,contexto,modo:'sintese_assistida'};
}

// Evidências explícitas, não completar lacunas com uma fonte inventada.
// As funções são independentes: transformação, origem autorizada e invariantes.
// Os campos editáveis permanecem a fonte da missão enviada.
function papeisPedido(trechos){
 const fontes=[],invariantes=[],condicoes=[];
 for(const t of trechos){
  const v=limparFrase(t.texto),n=normal(v);
  // Nunca promova uma fonte por mera menção ou instrução negativa.
  const forbidden=/\b(?:nao|nunca)\s+(?:use|usar|utilize|utilizar|considere|considerar|confie|confiar)\b/.test(n);
  if(!forbidden){
   const a=v.match(/\b(?:equiparar|comparar)\s+(?:ao|a|com o|com a)\s+([^,;.!?]{2,100}?)\s+que\s+(?:vem|est[aá]|[eé])\s+(?:da?\s+forma\s+)?(?:corret[oa]|confi[aá]vel|v[aá]lid[oa])/i);
   const b=v.match(/\b(?:use|utilize|considere|adote|consulte)\s+(?:o|a|os|as)?\s*([^,;.!?]{2,100}?)\s+como\s+(?:a\s+)?(?:fonte|refer[eê]ncia)\b/i);
   const c=v.match(/(?:^|\b(?:a|uma)\s+)(?:fonte|refer[eê]ncia)\s*(?:de\s+\w+\s*)?(?:é\s+|:\s*)([^,;.!?]{2,100})/i);
   const d=v.match(/\b(?:utilize|use|consulte)\b[^,;.!?]{0,100}\b(?:v[ií]nculos|cadastro|identidades)\b[^,;.!?]{0,80}\b(?:na|no|da|do)\s+(?:planilha\s+)?([^,;.!?]{2,100}?)(?:\s*,|\s+mesmo\b|\s+independentemente\b|$)/i);
   const f=(a||b||c||d)?.[1]?.trim();
   if(f)fontes.push({nome:f,evidencia:t.texto});
  }
  if(/\b(?:preserv\w*|mantenh\w*|conserv\w*|sem alterar|nao (?:alter\w*|mud\w*)|continua\w*|exatamente como)\b/.test(n)||/\b(?:cruzamento|comparacao|conferencia|agrupamento|calculo|consolidacao)\b[^.!?]{0,100}\b(?:por|com base em|pela|pelo)\b/.test(n))invariantes.push(t.texto);
  if(/\b(?:somente|apenas|quando|caso|se)\b/.test(n)&&/\b(?:avise|informe|confirm\w*|avis\w*|notific\w*|cadast\w*)\b/.test(n))condicoes.push(t.texto);
 }
 const unicas=[...new Map(fontes.map(f=>[normal(f.nome),f])).values()];
 return {fonte:unicas.length===1?unicas[0]:null,fontes:unicas,invariantes,condicoes,incerto:unicas.length>1};
}
function analisar(raw){
 const original=String(raw||'').trim(),trechos=segmentos(original).map(texto=>({texto,tipo:tipo(texto)}));
 // Se não houver uma ação inequívoca, preserve o texto integral como pedido;
 // não exija uma construção de frase ou palavra-chave para deixar avançar.
 const regras=trechos.filter(t=>t.tipo==='regra').map(t=>t.texto);
 const objetivo=trechos.filter(t=>t.tipo!=='regra').map(t=>t.texto).join(' ');
 const temPedido=trechos.some(t=>t.tipo==='pedido'),papeis=papeisPedido(trechos);
 if(!objetivo||!temPedido)return {original,objetivo:original,regras:[],trechos,papeis,incerto:true};
 const sintese=sintetizar(trechos); return {original,objetivo:sintese?.objetivo||objetivo,regras,trechos,papeis,incerto:!regras.length,sintese:sintese||null};
}
const states={};
const ids={github:{raw:'jlEditRaw',goal:'jlEditGoal',rules:'jlEditCriteria',button:'jlOrganizeGithub',status:'jlOrganizeGithubStatus',undo:'jlUndoGithub'},local:{raw:'jlLocalRaw',goal:'jlLocalGoal',rules:'jlLocalCriteria',button:'jlOrganizeLocal',status:'jlOrganizeLocalStatus',undo:'jlUndoLocal'}};
function bind(scope){
 const i=ids[scope],d=root.document,raw=d.getElementById(i.raw),goal=d.getElementById(i.goal),rules=d.getElementById(i.rules),button=d.getElementById(i.button),status=d.getElementById(i.status),undo=d.getElementById(i.undo);
 if(!raw||!goal||!rules||!button||!status)return;
 const state=states[scope]={raw,goal,rules,button,status,undo,organized:'',lastGoal:null,lastRules:null,previous:null};
 button.addEventListener('click',()=>{
  if(raw.disabled||goal.disabled||rules.disabled)return;
  const result=analisar(raw.value);
  if(!result.original){status.textContent='Escreva seu pedido completo acima.';return;}
  if(goal.value.trim()||rules.value.trim()){
   state.previous={goal:goal.value,rules:rules.value,organized:state.organized};
   if(undo)undo.hidden=false;
  }else{state.previous=null;if(undo)undo.hidden=true;}
  goal.value=result.objetivo;
  // Não truncar nem eliminar frases longas; a usuária pode editar antes do envio.
  rules.value=result.regras.join('\n');
  state.organized=raw.value;state.lastGoal=goal.value;state.lastRules=rules.value;
  goal.dispatchEvent(new Event('input',{bubbles:true}));rules.dispatchEvent(new Event('input',{bubbles:true}));
  status.textContent=result.incerto?'Texto preservado no pedido. Não identifiquei regras independentes com segurança; você pode incluí-las abaixo.':(result.sintese?'Objetivo sintetizado a partir do seu texto; ':'')+result.regras.length+' regra(s) sugerida(s). Confira os dois campos e edite se necessário. Nenhuma execução iniciada.';
  const roles=result.papeis;
  if(roles.fonte)status.textContent+=' Fonte de comprovação indicada: '+roles.fonte.nome+'.';
  if(roles.incerto)status.textContent+=' Existem várias possíveis fontes de comprovação; confira as regras, nenhuma foi escolhida automaticamente.';
  if(roles.invariantes.length)status.textContent+=' Regra(s) a preservar: '+roles.invariantes.map(limparFrase).join('; ')+'.';
 });
 undo?.addEventListener('click',()=>{
  if(!state.previous||raw.disabled||goal.disabled||rules.disabled)return;
  const previous=state.previous;state.previous=null;undo.hidden=true;
  goal.value=previous.goal;rules.value=previous.rules;state.organized=raw.value;
  state.lastGoal=goal.value;state.lastRules=rules.value;
  goal.dispatchEvent(new Event('input',{bubbles:true}));rules.dispatchEvent(new Event('input',{bubbles:true}));
  status.textContent='Campos anteriores restaurados. O texto livre continua disponível acima; organize novamente se quiser.';
 });
 raw.addEventListener('input',()=>{status.textContent=raw.value.trim()?'Clique em Organizar meu pedido para separar o texto.':'Você também pode preencher diretamente os campos abaixo.';goal.dispatchEvent(new Event('input',{bubbles:true}));});

}
function pendente(scope){const s=states[scope];return !!(s&&s.raw.value.trim()&&s.raw.value!==s.organized);}
function limpar(scope){const s=states[scope];if(!s)return;s.raw.value='';s.organized='';s.lastGoal=null;s.lastRules=null;s.previous=null;if(s.undo)s.undo.hidden=true;s.status.textContent='';}
function sincronizar(scope,locked){const s=states[scope];if(s){s.raw.disabled=!!locked;s.button.disabled=!!locked;if(s.undo)s.undo.disabled=!!locked;}}
root.JLPedido=Object.freeze({analisar,pendente,limpar,sincronizar});if(root.document)for(const scope of Object.keys(ids))bind(scope);
})(typeof window!=='undefined'?window:globalThis);

const $id=n=>document.getElementById(n), API='https://api.github.com';
// Perfil definido no build revisado. Nenhum parametro URL ou storage muda o destino.
const JL_SEDE_PERFIL='organizacao';
const JL_SEDES=Object.freeze({
 pessoal:Object.freeze({owner:'marinamartinsquimica-beep',core:'jean-luc',coreId:1507895165,self:'jean-luc-interface',selfId:1509878819,origin:'https://marinamartinsquimica-beep.github.io',base:'/jean-luc-interface/',conta:'pessoal'}),
 organizacao:Object.freeze({owner:'radar-regulatorio',core:'jean-luc',coreId:1507895165,self:'jean-luc-interface',selfId:1509878819,origin:'https://radar-regulatorio.github.io',base:'/jean-luc-interface/',conta:'organizacao'}),
 homologacao:Object.freeze({owner:'radar-regulatorio',core:'jean-luc-homologacao',coreId:1513051781,self:'jean-luc-interface-homologacao',selfId:1513052049,origin:null,base:null,conta:'organizacao'})
});
const JL_SEDE=JL_SEDES[JL_SEDE_PERFIL]; if(!JL_SEDE)throw Error('Sede de Jean Luc inválida.');
const REPO=JL_SEDE.owner+'/'+JL_SEDE.core;
const PROTECTED_NAMES=new Set(['jean-luc','jean-luc-interface','jean-luc-homologacao','jean-luc-interface-homologacao']);
const PROTECTED_IDS=new Set([1507895165,1509878819,1513051781,1513052049]);
function protectedRepo(r){return PROTECTED_NAMES.has(String(r?.nome||'').toLowerCase())||PROTECTED_IDS.has(r?.id)}
function officialOrigin(){return !!JL_SEDE.origin&&window.isSecureContext===true&&location.origin===JL_SEDE.origin&&location.pathname.startsWith(JL_SEDE.base)}
function validCore(meta){return meta?.full_name===REPO&&meta.private===true&&meta.id===JL_SEDE.coreId&&meta.default_branch==='main'}
function ownSelfEnabled(){return ['pessoal','organizacao'].includes(JL_SEDE_PERFIL)}
const statusPath='/repos/'+REPO+'/contents/cloud/pwa/status.json?ref=main';
const workflow='/repos/'+REPO+'/actions/workflows/jean-luc-pwa.yml';
const ops=new Set(['status','testar_competencia']);
let key=null,data=null,requestId=null,timer=null,last=0,busy=false,runId=null,privateOp=null;
// CP450: memória volátil; atividade real preserva a sessão durante o trabalho.
const JL_IDLE_MS=2*60*60*1000, JL_MAX_SESSION_MS=12*60*60*1000;
let sessionStarted=0;
function sessionExpired(now=Date.now()){return !!key&&(now-last>=JL_IDLE_MS||now-sessionStarted>=JL_MAX_SESSION_MS);}
function registerActivity(event){if(key&&data&&event.isTrusted&&document.visibilityState==='visible'&&!sessionExpired())last=Date.now();}

let reusable=null,operacional=null;
const learningPath='/repos/'+REPO+'/contents/cloud/pwa/aprendizado.json?ref=main';
const operationalPath='/repos/'+REPO+'/contents/cloud/pwa/aprendizado_operacional.json?ref=main';
const operationalSha256='d5ad6eef3940216b15107ffdeb9007e7a7fe1d6e963e41fa53c6519369e02813';
let ghRequest=null,ghOperation=null,ghTimer=null,ghBusy=false,ghRepos=[],ghTree=null,editResult=null,ghFlow=null,ghRunId=null,ghStarted=0,ghApplyTarget=null;
let publishReceipt=null,publishedReceipt=null;
let previewVerified=null,previewContext=null;
let trial=null,internalReport=null,trialRows=[],recoverable=[],missionHistory=[],revisionContext=null,latestPrivate=null,historyDirty=false,historyRefreshAfterPublish=false;
const editWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-editar.yml';
const ghWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-github.yml';
const ACCOUNT_OWNER={pessoal:'marinamartinsquimica-beep',organizacao:'radar-regulatorio'};
const ORG_ACCOUNT_ID=373993413;
let ghRequestProject=null;
const validOrgRepo=r=>r&&typeof r.nome==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.nome)&&Number.isSafeInteger(r.id)&&r.id>0&&r.privado===true&&!r.arquivado&&r.conta===ACCOUNT_OWNER.organizacao&&r.conta_id===ORG_ACCOUNT_ID;
const orgIdentity=r=>r&&typeof r.repositorio==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.repositorio)&&Number.isSafeInteger(r.repositorio_id)&&r.repositorio_id>0&&r.conta===ACCOUNT_OWNER.organizacao&&r.conta_id===ORG_ACCOUNT_ID;
let ghAccount='pessoal',ghRequestAccount='pessoal',personalRepos=[];
// CP462: catálogo autenticado e contexto do pedido, sem digitação de slug.
let avisoCatalogo=null,personalRefsComplete=true;
function ownerOf(r){return r?.conta||ACCOUNT_OWNER.pessoal}
function expectedOwner(account){if(!Object.hasOwn(ACCOUNT_OWNER,account))throw Error('Conta inválida');return ACCOUNT_OWNER[account]}
function assertResultAccount(r,account,expected=ghRequestProject){
 if(ownerOf(r)!==expectedOwner(account))throw Error('Resultado de outra conta bloqueado.');
 if(account==='organizacao'){
  if(r.conta_id!==ORG_ACCOUNT_ID)throw Error('Identidade da organização divergente.');
  if(r.repositorio!==undefined&&(!orgIdentity(r)||!expected||r.repositorio!==expected.nome||r.repositorio_id!==expected.id))throw Error('Identidade do projeto divergente.');
  if(r.repositorio===undefined&&(expected||r.operacao!=='listar'))throw Error('Resultado sem identidade do projeto.');
 }
}
function switchAccount(account){
 avisoCatalogo=null;expectedOwner(account);ghAccount=account;$id('jlContaGithub').value=account;
 ghRepos=[];ghTree=null;ghRequestProject=null;resetRevision();clearCandidate();resetRepoPanel();
 txt('jlContaGithubInfo',account==='organizacao'?'Organização Radar · usa sua credencial própria no núcleo. Carregue os projetos autorizados para verificar a conexão. Novas permissões, administração e publicação exigem autorização própria.':'Conta pessoal · usa sua credencial própria no núcleo. Carregue os projetos para verificar a conexão; não é preciso digitar outra chave.');
 controls();
}
const txt=(id,s)=>{$id(id).textContent=s;};
function el(tag,s){const x=document.createElement(tag);x.textContent=s;return x;}
function clear(id){$id(id).replaceChildren();}
const OP_LABEL={listar:'Listar repositórios',inspecionar:'Inspecionar projeto',ler:'Ler arquivo',criar:'Criar repositório',propor:'Preparar candidato',aplicar:'Aplicar candidato',publicar:'Publicar versão aprovada',verificar_publicacao:'Verificar endereço publicado',status:'Verificar memória',testar_competencia:'Testar competência'};
const HIST_KEY=JL_SEDE_PERFIL==='pessoal'?'jean-luc-ui-historico-v06':'jean-luc-ui-historico-v06-'+JL_SEDE_PERFIL,PENDING_KEY=JL_SEDE_PERFIL==='pessoal'?'jean-luc-ui-pendente-v06':'jean-luc-ui-pendente-v06-'+JL_SEDE_PERFIL;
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
  const d=el('div','');d.append(el('strong',OP_LABEL[h.op]+' · '+h.estado+' · '+(h.conta==='organizacao'?'Radar Regulatório':'Conta pessoal')),el('p','Execução #'+h.numero+(Number.isSafeInteger(h.checkpoint)?' · checkpoint '+h.checkpoint:'')+' · '+new Date(h.time).toLocaleString('pt-BR')));
  const a=el('a','Abrir no GitHub ↗');a.href='https://github.com/'+REPO+'/actions/runs/'+h.run;a.target='_blank';a.rel='noopener noreferrer';if(h.estado==='Revisão pendente'&&Number.isSafeInteger(h.checkpoint)){const button=el('button','Reabrir revisão');button.className='secondary btnsm';button.setAttribute('data-jl-reopen','true');button.disabled=!key||!data||!!ghRequest||busy||ghBusy;button.addEventListener('click',()=>reopenReview(h));d.append(button);}card.append(d,a);target.append(card);
 }
}
function recordHistory(r,op,estado,checkpoint,id){if(!uuid(id)||!Object.hasOwn(OP_LABEL,op)||!Number.isSafeInteger(r.id))return;
 history=[{id,op,estado,conta:id===ghRequest?ghRequestAccount:'pessoal',run:r.id,numero:r.run_number,checkpoint:Number.isSafeInteger(checkpoint)?checkpoint:null,time:Date.now()},...history.filter(h=>h.id!==id)].slice(0,30);storageSet(window.localStorage,HIST_KEY,history);renderHistory();}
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
function central(title,message,options={}){return window.JLDialog.open(title,message,options);}

function finishGithub(r,estado,checkpoint,message){
 const op=ghOperation,id=ghRequest,ref=(op==='listar'&&avisoCatalogo?.request===id)?avisoCatalogo:null;if(ref)avisoCatalogo=null;if(['propor','aplicar','publicar','verificar_publicacao'].includes(op)&&estado!=='Falhou')historyDirty=true;if(op==='aplicar'&&estado==='Finalizado'&&ghApplyTarget){history=history.map(h=>h.id===ghApplyTarget?{...h,estado:'Aplicado em candidato'}:h);missionHistory=missionHistory.map(h=>h.id===ghApplyTarget?{...h,state:'Aplicado em candidato'}:h);recoverable=recoverable.filter(h=>h.id!==ghApplyTarget);const sel=$id('jlRecoverSelect');sel.replaceChildren(repoOption('','Selecione uma missão para continuar'));for(const h of recoverable)sel.append(repoOption(h.id,'CP'+h.checkpoint+' · '+h.repo+' · '+(h.goal||h.arquivo).slice(0,120)));renderMissionHistory();}recordHistory(r,op,estado,checkpoint,id);
 progress(op,message,'Execução #'+r.run_number+(Number.isSafeInteger(checkpoint)?' · checkpoint '+checkpoint:'')+' · '+new Date().toLocaleTimeString('pt-BR'),estado,1,1);
 clearInterval(ghTimer);ghTimer=null;ghRequest=null;ghOperation=null;ghRunId=null;ghStarted=0;ghApplyTarget=null;storageRemove(window.sessionStorage,PENDING_KEY);
 if(['propor','criar','aplicar','publicar','verificar_publicacao'].includes(op)||estado==='Bloqueado'||estado==='Falhou')void central(estado==='Finalizado'?'Execução concluída':estado==='Revisão pendente'?'Candidato pronto para revisão':'Execução '+estado.toLowerCase(),message).then(()=>{if(op==='propor'||op==='aplicar'||op==='publicar'||op==='verificar_publicacao')openGuide('jlReviewPanel');});
 else if(estado==='Finalizado'&&op==='listar'&&!ref)openGuide('jlRepoSelect');
 else if(estado==='Finalizado'&&op==='inspecionar')openGuide('jlEditGoal');
 if(ref?.r&&key&&data)mostrarReferenciaAviso(ref.r,ref.tag,{auto:false,loaded:true,error:estado==='Finalizado'?'':'Não foi possível carregar a lista. Atualize a lista para tentar novamente; o pedido foi preservado.'});
}
function clearTrial(){
 trial=null;internalReport=null;trialRows=[];
 const a=$id('jlTrialArea');if(a){a.classList.add('hide');clear('jlTrialCriteria');txt('jlTrialResult','');$id('jlOpenPreview').classList.add('hide');$id('jlTrialDownload').classList.add('hide');$id('jlTrialReport').disabled=true;}
}
function hexBytes(b){return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');}
async function digestText(text){return hexBytes(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text)));}
function relatorioEscopoAprovado(r,rel){
 if(!rel||rel.schema!=='jl-teste-resultado-v1'||rel.plano!==r.aprovacao_sha256||rel.repositorio!==r.repositorio||rel.commit!==r.commit_original||! /^[a-f0-9]{64}$/.test(rel.candidato_sha256||'')||rel.restore_sha256!==r.restore_sha256||rel.sintaxe!=='APROVADO'||!Array.isArray(rel.criterios)||!rel.criterios.length||rel.criterios.length>20||rel.criterios.some(x=>!x||typeof x.id!=='string'||x.estado!=='APROVADO'))return false;
 const ids=rel.criterios.map(x=>x.id);if(new Set(ids).size!==ids.length)return false;
 const m=r.manifesto_teste;
 if(!m)return true; // Candidato histórico: o núcleo verifica os artefatos originais antes de gravar.
 if(m.schema!=='jl-teste-candidato-v1'||m.plano!==r.aprovacao_sha256||m.repositorio!==r.repositorio||m.commit!==r.commit_original||m.restore_sha256!==r.restore_sha256||m.candidato_sha256!==rel.candidato_sha256||!Array.isArray(m.criterios)||m.criterios.length!==ids.length)return false;
 const esperado=m.criterios.map(x=>x?.id);
 return new Set(esperado).size===esperado.length&&esperado.every(x=>ids.includes(x));
}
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
  }else if(r.previa_projeto?.tipo==='pagina_estatica_isolada'){
   const p=r.previa_projeto;if(typeof p.html!=='string'||new TextEncoder().encode(p.html).length>52000||await digestText(p.html)!==p.sha256)throw Error('Hash da versão temporária divergente.');
   preview={kind:'static',html:p.html,limites:String(p.limites||'')};
  }else if(r.previa_projeto?.tipo==='arquivo_modular_isolado'){
   const p=r.previa_projeto;if(p.arquivo!=='PREVIA_CANDIDATO.html'||! /^[a-f0-9]{64}$/.test(p.sha256||'')||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>2*1024*1024||typeof r.tag!=='string'||!/^jl-estado-cp-[0-9]+-[a-f0-9-]{36}$/.test(r.tag))throw Error('Metadados da prévia modular divergentes.');
   preview={kind:'asset',bytes:p.bytes,assetId:r._previewAssetId,url:'https://github.com/'+REPO+'/releases/download/'+encodeURIComponent(r.tag)+'/PREVIA_CANDIDATO.html',limites:p.limites||'',sha256:p.sha256};
  }
  if(editResult!==r)return;
  trial={result:r,manifest:m,preview,aberta:false};area.classList.remove('hide');
  txt('jlTrialInfo',preview?((preview.kind==='static'||preview.kind==='asset')?'Versão temporária real vinculada ao checkpoint '+r.checkpoint+'. '+preview.limites:'Prévia isolada vinculada ao checkpoint '+r.checkpoint+'. Abra e teste o recurso antes de preencher os critérios.'):'Cenário de teste vinculado ao checkpoint '+r.checkpoint+'. Para este projeto, utilize o ambiente de teste específico e o pacote; nenhuma prévia visual foi gerada.');
  if(preview){$id('jlOpenPreview').classList.remove('hide');txt('jlOpenPreview','Abrir versão temporária para teste');}
  const wrap=$id('jlTrialCriteria');wrap.replaceChildren();
  const details=el('details','');details.append(el('summary','O que testar (opcional)'));for(const c of m.criterios)details.append(el('p',c.descricao));wrap.append(details);
  $id('jlTrialReport').disabled=!!preview;controls();
  txt('jlTrialReport','Funcionou · aprovar teste');
  txt('jlTrialResult',preview?'Abra a versão temporária, use seus próprios dados e teste normalmente.':'Execute o teste específico do projeto antes de aprovar.');
  void recuperarTesteSeletivo(r);
 }catch(e){if(editResult===r){area.classList.remove('hide');txt('jlTrialInfo',e.message+' Os testes continuam disponíveis para conferência externa.');}}
}
const JL_SELETIVA_APROVACAO='jl-seletiva-aprovacao-v1:';
function radarSeletivo(r){return r?.repositorio==='radar-regulatorio'&&r.repositorio_id===1512923201&&r.conta==='radar-regulatorio'&&r.modo==='externo'&&r.estado==='aguardando_revisao'&&r.rota==='autonomia_execucao_controle_web'&&r.validacao_integrada?.estado==='aprovada'&&r.validacao_integrada?.total>0&&r.validacao_integrada?.aprovados===r.validacao_integrada.total&&r.publicado===false&&r.alterou_projeto===false&&uuid(r.solicitacao)&&/^jl-estado-cp-\d+-[a-f0-9-]{36}$/.test(r.tag||'');}
function mostrarPublicarSeletivo(r,rel){
 if(!radarSeletivo(r)||!relatorioEscopoAprovado(r,rel)||editResult!==r||!trial||trial.result!==r)return;
 internalReport=rel;storageSet(window.localStorage,JL_SELETIVA_APROVACAO+r.aprovacao_sha256,rel);
 const box=$id('jlNextStep');box.hidden=false;box.replaceChildren(el('h3','Teste aprovado · pronto para publicação'),el('p','O candidato e o teste aprovado foram preservados. Serão publicados somente os arquivos autorizados, com proteção da rotina Atualizar Normas, restauração e confirmação do endereço.' ));
 const b=el('button','PUBLICAR');b.type='button';b.className='primary';b.addEventListener('click',async()=>{
  if(!key||!data||busy||ghBusy||ghRequest||editResult!==r||expectedOwner(ghAccount)!=='radar-regulatorio'||!relatorioEscopoAprovado(r,internalReport))return;
  if(!await central('PUBLICAR Radar aprovado','Confirmar publicação seletiva do Radar, candidato CP'+r.checkpoint+'? Somente o escopo aprovado será gravado, incluindo a retirada do arquivo correspondente e a proteção do atualizador. O JL verificará restauração e endereço final. Não repita se a confirmação demorar.',{confirm:true,action:'PUBLICAR'}))return;
  b.disabled=true;return ghDispatch('publicar',{repositorio:r.repositorio,release:r.tag,aprovacao:r.aprovacao_sha256,commit:r.commit_original,relatorio:JSON.stringify(internalReport),modo:'externo',confirmar:'PUBLICAR_SELETIVO_RADAR'});
 });box.append(b,el('p','Nada foi publicado ainda.'));txt('jlTrialResult','Teste aprovado e preservado. Use PUBLICAR para autorizar a versão final.');
 controls();
}
async function recuperarTesteSeletivo(r){
 if(!radarSeletivo(r))return;
 let rel=storageGet(window.localStorage,JL_SELETIVA_APROVACAO+r.aprovacao_sha256,null);
 if(!relatorioEscopoAprovado(r,rel)){try{const tag='jl-teste-aprovado-'+r.solicitacao,record=await api('/repos/'+REPO+'/releases/tags/'+tag);if(record.tag_name!==tag)return;const saved=JSON.parse(record.body);if(saved.schema!=='jl-teste-operacional-guardado-v1'||saved.release_candidato!==r.tag||saved.solicitacao!==r.solicitacao||saved.aprovacao_sha256!==r.aprovacao_sha256||saved.publicado!==false)return;rel=saved.relatorio;}catch{return;}}
 if(editResult===r&&trial?.result===r&&relatorioEscopoAprovado(r,rel))mostrarPublicarSeletivo(r,rel);
}
async function makeTrialReport(){
 if(!trial||editResult!==trial.result||ghRequest||busy||ghBusy||trial.preview&&!trial.aberta)return;
 const r=trial.result,m=trial.manifest;
 // Only this explicit operational approval writes the approval report.
 internalReport={schema:'jl-teste-resultado-v1',sintaxe:'APROVADO',plano:m.plano,repositorio:m.repositorio,commit:m.commit,restore_sha256:m.restore_sha256,candidato_sha256:m.candidato_sha256,criterios:m.criterios.map(c=>({id:c.id,estado:'APROVADO',observacao:'Marina confirmou o funcionamento no teste operacional.'}))};
 $id('jlEditReport').value='';controls();
 if(r.repositorio?.toLowerCase()==='radar-regulatorio'){if(radarSeletivo(r)&&relatorioEscopoAprovado(r,internalReport))mostrarPublicarSeletivo(r,internalReport);else txt('jlTrialResult','Teste preservado. A rota seletiva deste escopo ainda não foi homologada.');return;}
 if(!relatorioEscopoAprovado(r,internalReport)||['reprovada','bloqueada'].includes(r.validacao_integrada?.estado)){txt('jlTrialResult','Validação técnica incompleta; aplicação bloqueada.');return;}
 txt('jlTrialResult','Teste aprovado. Preparando o ramo candidato para a publicação. A versão oficial continua intacta.');
 $id('jlTrialReport').disabled=true;
 return ghDispatch('aplicar',{repositorio:r.repositorio,release:r.tag,aprovacao:r.aprovacao_sha256,relatorio:JSON.stringify(internalReport),modo:r.modo==='automelhoria'?'automelhoria':'externo',confirmar:r.modo==='automelhoria'?'APLICAR_AUTOMELHORIA':'APLICAR_CANDIDATO'});
}
function downloadTrialReport(){
 if(!internalReport||!trial)return;const u=URL.createObjectURL(new Blob([JSON.stringify(internalReport,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=u;a.download='RELATORIO_TESTE_CP'+trial.result.checkpoint+'_'+trial.result.solicitacao.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
async function publicFile(path,commit,limit=1000000){
 if(!/^[a-f0-9]{40}$/.test(commit)||!['pwa/index.html','pwa/assets/icon-192.png'].includes(path))throw Error('Base de prévia fora do escopo.');
 const u=API+'/repos/'+JL_SEDE.owner+'/'+SELF_REPO+'/contents/'+path+'?ref='+commit;
 const r=await fetch(u,{credentials:'omit',redirect:'error',cache:'no-store'});if(!r.ok)throw Error('Não foi possível recuperar a base pública da prévia.');
 const f=await r.json();if(f.path!==path||f.encoding!=='base64'||! /^[a-f0-9]{40}$/.test(f.sha||'')||!Number.isSafeInteger(f.size)||f.size>limit)throw Error('Base pública divergente.');
 const data=Uint8Array.from(atob(f.content.replace(/\s/g,'')),c=>c.charCodeAt(0));if(data.length!==f.size)throw Error('Tamanho da base divergente.');
 const header=new TextEncoder().encode('blob '+data.length+'\0'),blob=new Uint8Array(header.length+data.length);blob.set(header);blob.set(data,header.length);
 if(hexBytes(await crypto.subtle.digest('SHA-1',blob))!==f.sha)throw Error('Hash Git da base divergente.');
 return {data,base64:f.content.replace(/\s/g,'')};
}
const ADVANCED_TARGETS=new Set(['projetos','missoes','conexao','jlAdvanced','auto-extensoes']);
const PAGE_TITLES={inicio:'Início',desenvolver:'Desenvolver projeto',execucao:'Acompanhar execução',revisao:'Testar e aprovar',historico:'Histórico','regras-permanentes':'Regras Permanentes',configuracoes:'Configurações'};
function showPage(t){
 const page=t?.closest?.('[data-jl-page]');if(!page)return;
 const name=page.dataset.jlPage;
 for(const panel of document.querySelectorAll('[data-jl-page]'))if(panel.dataset?.jlPage)panel.hidden=panel!==page;
 txt('jlPageTitle',PAGE_TITLES[name]||'Jean Luc');
 if(name==='historico'&&key&&data&&(historyDirty||!missionHistory.length)&&!busy&&!ghBusy&&!ghRequest)void recoverReviews();
 for(const link of document.querySelectorAll('nav a[href^="#"]')){
  const id=link.getAttribute?.('href')?.slice(1),dest=id&&$id(id)?.closest?.('[data-jl-page]');
  if(dest===page)link.setAttribute('aria-current','page');else link.removeAttribute?.('aria-current');
 }
}
function openGuide(id){
 const t=$id(id);if(!t)return;
 if(['projetos','missoes'].includes(id)){const p=$id('jlLocalTools');if(p)p.open=true;}else if(ADVANCED_TARGETS.has(id)){const p=$id('jlAdvanced');if(p)p.open=true;}
 if(id==='jlHistory'||id==='jlAdvanced')t.open=true;
 showPage(t);
 window.dispatchEvent(new CustomEvent('jl:guide-target',{detail:{id}}));
 t.scrollIntoView?.({behavior:'smooth',block:'start'});
}
function nextGuide(){
 const action=$id('jlNextAction'),hint=$id('jlNextHint');if(!action||!hint)return;
 let id='competencias',label='Começar: conectar ao GitHub →',detail='Conecte uma vez para começar. Se já salvou a chave, o botão abre o gerenciador de senhas.';
 if(key&&data){
  if(ghRequest||ghBusy||requestId||busy){id='jlProgressCard';label='Acompanhar execução →';detail='Jean Luc está trabalhando. Não repita o pedido.';}
  else if(revisionContext){id='jlRevisionFeedback';label='Continuar correção →';detail='A versão anterior foi preservada. Complete o que precisa mudar.';}
  else if(editResult){id='jlReviewPanel';label='Testar candidato preparado →';detail='Sua decisão é necessária antes de aplicar qualquer alteração.';}
  else if($id('jlAvisoReferencia')&& !$id('jlNextStep').hidden){id='jlReviewPanel';label='Escolher projeto de referência →';detail='Selecione um projeto autorizado para continuar o mesmo pedido.';}
  else if($id('jlRepoSelect').children.length<=1){id='github-projetos';label='Carregar meus projetos →';detail='Clique em Carregar meus projetos para consultar o catálogo privado.';}
  else if($id('jlRepoSelect').value===CORE_REPO){id='jlRepoInfo';label='Consultar núcleo protegido →';detail='Este é o repositório privado do motor. A edição comum permanece bloqueada.';}
  else if(!ghTree){id='jlRepoSelect';label='Escolher e abrir projeto →';detail='Selecione o repositório real e clique em Abrir projeto.';}
  else if(!$id('jlEditGoal').value.trim()){id='jlEditGoal';label='Escrever o que quero →';detail='Descreva a melhoria com suas palavras.';}
  else{id='jlEditPropose';label='Enviar pedido ao Jean Luc →';detail='Jean Luc analisará o conteúdo e preparará a alteração quando o escopo for seguro.';}
 }
 action.textContent=label;action.href='#'+id;hint.textContent=detail;
}
function suggestForGoal(){
 const out=$id('jlFileSuggestion');if(!out||!ghTree)return;
 const files=ghTree.arquivos||[],sel=$id('jlRepoFile'),goal=$id('jlEditGoal').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 if(!files.length){out.textContent='Não há arquivo textual elegível neste projeto.';return;}
 if(files.length===1){sel.value=files[0].caminho;out.textContent='Único arquivo elegível: '+files[0].caminho+'. Confira antes de preparar.';txt('jlRepoFileInfo','Arquivo selecionado. O executor conferirá o hash antes da proposta.');controls();return;}
 if(!goal){out.textContent='Escreva primeiro o que quer desenvolver.';return;}
 const ignored=new Set(['para','como','quero','arquivo','fazer','criar','alterar','corrigir','adicionar','melhorar','projeto','deve','com','sem','uma','que','por','todos','manter','funciona']);
 const tokens=[...new Set((goal.match(/[a-z0-9_-]{3,}/g)||[]).filter(t=>!ignored.has(t)))];
 const ranked=files.map(f=>{const path=f.caminho.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');const base=path.split('/').at(-1);let score=goal.includes(path)||goal.includes(base)?20:0;for(const t of tokens)if(path.split(/[^a-z0-9]+/).includes(t))score+=base.includes(t)?4:2;return {f,score};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
 if(ranked.length&&ranked[0].score>=4&&(!ranked[1]||ranked[0].score>ranked[1].score)){sel.value=ranked[0].f.caminho;txt('jlRepoFileInfo','Arquivo sugerido pelo nome; conteúdo será conferido pelo executor.');out.textContent='Sugestão: '+ranked[0].f.caminho+'. Confirme se é o arquivo desejado.';controls();return;}
 out.textContent=ranked.length?'Não encontrei um único arquivo com segurança. Opções pelo nome: '+ranked.slice(0,3).map(x=>x.f.caminho).join(', ')+'.':'Não encontrei correspondência segura pelo nome. Escolha o arquivo na lista ou refine o pedido.';
}
function makeExtensionNode(doc,e){
 const a=doc.createElement('a');a.className='secondary';a.href='#'+e.acao;a.textContent=e.titulo;if(doc===document)a.addEventListener('click',()=>openGuide(e.acao));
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
 // HTML independente, sem scripts: mostre as áreas e use somente âncoras locais.
 for(const section of doc.querySelectorAll('[data-jl-page]'))section.hidden=false;for(const section of [panel,hist]){const owner=section.closest('details');if(owner)owner.open=true;}
 for(const link of doc.querySelectorAll('a[href]')){const a=link.getAttribute('href');if(!/^#[A-Za-z0-9_-]+$/.test(a))link.removeAttribute('href');}
 return '<!doctype html>'+doc.documentElement.outerHTML;
}
function downloadPreviewHTML(html,checkpoint){
 const u=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));const a=el('a','');
 a.href=u;a.download='TESTE_JEAN_LUC_CP'+checkpoint+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(u),60000);
}
// A standalone, network-loaded host has its own CSP. Never relax JL's top-level
// script-src: srcdoc inherits it and blocks the candidate's inline/data scripts.
function montarFrameTemporario(container){
 const old=container.querySelector('iframe');if(!old)throw Error('Página de teste indisponível.');
 const frame=document.createElement('iframe');frame.id=old.id;frame.title=old.title||'Ambiente temporário de teste';frame.setAttribute('referrerpolicy','no-referrer');frame.setAttribute('sandbox','allow-scripts allow-downloads');
 old.replaceWith(frame);return frame;
}
function iniciarHostPrevia(frame,spec,onReady,onError){
 const nonce=spec.config?.nonce||crypto.randomUUID(),b={frame,listener:null,started:false,ready:false};
 previewHostBridge=b;
 b.listener=event=>{
  if(previewHostBridge!==b||event.source!==frame.contentWindow||event.origin!=='null')return;
  const d=event.data;
  if(d?.type==='jl-preview-host-ready'&&d.version==='1'&&!b.started){
   b.started=true;
   frame.contentWindow.postMessage({type:'jl-preview-host-open',nonce,html:spec.html,hasFiles:!!spec.fields.length},'*');
  }else if(d?.nonce===nonce&&((!spec.fields.length&&d.type==='jl-preview-host-loaded')||(spec.fields.length&&d.type==='jl-local-files-ready'))){
   b.ready=true;onReady();
  }else if(d?.type==='jl-preview-host-error'&&d.nonce===nonce){onError('O ambiente de teste não conseguiu iniciar.');}
 };
 window.addEventListener('message',b.listener);
 frame.src=new URL('preview-host.html?v=0.12.21-rev21h',location.href).href;
 setTimeout(()=>{if(previewHostBridge===b&&!b.ready)onError(b.started?'O sistema temporário não confirmou que seus scripts iniciaram.':'O ambiente isolado não carregou. Atualize o JL antes de tentar novamente.');},20000);
}
// The native file picker belongs to JL, not the restricted preview frame.
// Only files explicitly selected in this dialog cross the isolated frame boundary.
let previewFileBridge=null;
let previewHostBridge=null;
function encerrarEntradaLocal(){
 const host=previewHostBridge;previewHostBridge=null;if(host)window.removeEventListener('message',host.listener);
 const b=previewFileBridge;previewFileBridge=null;
 if(b){window.removeEventListener('message',b.listener);b.inputs.forEach(x=>{x.files=[];x.input.value='';});}
 const panel=$id('jlPreviewFiles');if(panel){panel.replaceChildren();panel.hidden=true;}
}
function receptorArquivosLocais(config){
 const fields=config.fields,ids=fields.map(x=>x.id);
 const send=(type,extra={})=>parent.postMessage({type,nonce:config.nonce,...extra},'*');
 let running=false,pending=null;
 const current=()=>ids.map(id=>document.getElementById(id));
 function safe(entries){
  return Array.isArray(entries)&&entries.length===ids.length&&entries.every((x,i)=>x.id===ids[i]&&Array.isArray(x.files)&&x.files.length<=(fields[i].multiple?20:1)&&x.files.every(f=>f instanceof File&&f.size<=config.maxFile))&&entries.reduce((n,x)=>n+x.files.reduce((a,f)=>a+f.size,0),0)<=config.maxTotal;
 }
 async function apply(){
  if(running||!pending)return;running=true;const next=pending;pending=null;
  try{
   // Await any synthetic scenario run already using the project controls.
   let input=current();for(let n=0;n<100&&input.some(x=>x?.disabled);n++){await new Promise(resolve=>setTimeout(resolve,100));input=current();}
   if(input.some(x=>!x||x.type!=='file'||x.disabled))throw Error('Campos do teste indisponíveis.');
   window.dispatchEvent(new Event('jl-own-files-mode'));
   let count=0;
   next.entries.forEach((entry,i)=>{const dt=new DataTransfer();for(const f of entry.files){dt.items.add(f);count++;}input[i].files=dt.files;if(input[i].files.length!==entry.files.length)throw Error('Seleção de arquivo recusada.');input[i].dispatchEvent(new Event('change',{bubbles:true}));});
   send('jl-local-files-result',{seq:next.seq,count,ok:true});
  }catch(e){send('jl-local-files-result',{seq:next.seq,count:0,ok:false});}
  finally{running=false;if(pending)void apply();}
 }
 window.addEventListener('jl-scenarios-mode',()=>send('jl-local-files-reset'));
 window.addEventListener('message',event=>{
  const d=event.data;
  if(event.source!==parent||!d||d.type!=='jl-local-files-set'||d.nonce!==config.nonce||!Number.isSafeInteger(d.seq)||!safe(d.entries))return;
  pending=d;void apply();
 });
 const ready=()=>{if(current().every(x=>x?.type==='file'&&!x.disabled))send('jl-local-files-ready');else{let n=0;const timer=setInterval(()=>{if(current().every(x=>x?.type==='file'&&!x.disabled)){clearInterval(timer);send('jl-local-files-ready');}else if(++n>=100)clearInterval(timer);},100);}};
 if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true});
}
function prepararEntradaLocal(html){
 const doc=new DOMParser().parseFromString(html,'text/html');
 const nested=doc.querySelectorAll('iframe');
 let target=doc;
 if(nested.length){
  if(nested.length!==1||nested[0].getAttribute('title')!=='Projeto candidato isolado'||nested[0].getAttribute('sandbox')!=='allow-scripts allow-downloads'||!nested[0].hasAttribute('srcdoc'))return {html,fields:[]};
  target=new DOMParser().parseFromString(nested[0].getAttribute('srcdoc'),'text/html');
 }
 const nodes=Array.from(target.querySelectorAll('input[type="file"]'));if(!nodes.length||nodes.length>12)return {html,fields:[]};
 const fields=[],seen=new Set();
 for(const node of nodes){
  const id=node.id;if(!/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(id)||seen.has(id)||target.getElementById(id)!==node)return {html,fields:[]};seen.add(id);
  const label=Array.from(target.querySelectorAll('label')).find(x=>x.getAttribute('for')===id)||node.closest('label');
  const title=String(label?.textContent||node.getAttribute('aria-label')||id).trim().slice(0,100);
  const accept=String(node.getAttribute('accept')||'').slice(0,200);
  fields.push({id,title,accept,multiple:node.hasAttribute('multiple')});
 }
 // Hide only duplicate file controls in the preview. The candidate's original
 // input elements stay alive and receive the exact same change events.
 for(const node of nodes){
  const labels=Array.from(target.querySelectorAll('label')).filter(x=>x.getAttribute('for')===node.id||x.contains(node));
  for(const label of labels){label.removeAttribute('for');label.style.setProperty('display','none','important');}
  const box=node.parentElement;
  if(box&&['DIV','LABEL','P','SPAN'].includes(box.tagName)&&box.querySelectorAll('input,button,select,textarea,a').length===1&&Array.from(box.children).every(x=>['LABEL','SMALL','SPAN','P','INPUT'].includes(x.tagName)))box.style.setProperty('display','none','important');
  node.style.setProperty('display','none','important');node.tabIndex=-1;
 }
 const config={nonce:crypto.randomUUID(),fields,maxFile:128*1024*1024,maxTotal:256*1024*1024};
 const script=target.createElement('script');
 script.textContent='('+receptorArquivosLocais.toString()+')('+JSON.stringify(config).replace(/</g,String.fromCharCode(92)+'u003c')+');';target.body.append(script);
 return {html:'<!doctype html>'+target.documentElement.outerHTML,fields,config};
}
// Browse without the OS custom-extension filter; validate the original
// candidate's accepted formats ourselves, including drag-and-drop.
function formatoEntradaPermitido(file,accept){
 const tokens=String(accept||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean);
 if(!tokens.length)return true;
 const name=String(file.name||'').toLowerCase(),type=String(file.type||'').toLowerCase();
 return tokens.some(t=>t.startsWith('.')?name.endsWith(t):t.endsWith('/*')?type.startsWith(t.slice(0,-1)):type===t);
}
function ativarEntradaLocal(frame,spec){
 const panel=$id('jlPreviewFiles');if(!panel||!spec.fields.length)return;
 panel.hidden=false;panel.replaceChildren(el('strong','Carregar minhas planilhas no teste'));
 const options=el('div','');options.className='jl-preview-file-grid';const status=el('p','Aguardando o sistema temporário…');status.setAttribute('role','status');
 const hint=el('p','Escolha ou arraste o arquivo para o campo correspondente. Se o Windows não permitir abrir um arquivo que está só na nuvem, disponibilize-o no dispositivo primeiro. Nenhum arquivo será enviado ao GitHub.');hint.className='hint';
 const inputs=spec.fields.map((field,i)=>{
  const row=el('div','');row.className='jl-preview-file';const label=el('label',field.title);label.setAttribute('for','jlPreviewLocalFile'+i);
  const input=el('input','');input.type='file';input.multiple=field.multiple;input.disabled=true;input.id='jlPreviewLocalFile'+i;
  const fileName=el('small','Nenhum arquivo escolhido');fileName.className='jl-file-names';const drop=el('div','ou arraste aqui');drop.className='jl-file-drop';
  row.append(label,input,drop,fileName);options.append(row);return {field,input,row,drop,fileName,files:[]};
 });
 const b={frame,inputs,ready:false,seq:0,ack:0,listener:null};previewFileBridge=b;
 function readWithLimit(f){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('tempo de leitura excedido')),30000);f.arrayBuffer().then(bytes=>{clearTimeout(timer);if(bytes.byteLength!==f.size)reject(Error('tamanho divergente'));else resolve(new File([bytes],f.name,{type:f.type,lastModified:f.lastModified}));},e=>{clearTimeout(timer);reject(e);});});}
 const transfer=async()=>{
  if(previewFileBridge!==b||!b.ready||!frame.contentWindow)return;
  const seq=++b.seq;const entries=inputs.map(({field,files})=>({id:field.id,files:[...files]}));
  if(entries.reduce((n,x)=>n+x.files.reduce((a,f)=>a+f.size,0),0)>spec.config.maxTotal||entries.some(x=>x.files.length>20||x.files.some(f=>f.size>spec.config.maxFile))){status.textContent='Arquivos acima do limite do teste (128 MB por arquivo, 256 MB no conjunto).';return;}
  status.textContent='Lendo os arquivos selecionados no dispositivo…';
  try{
   const local=await Promise.all(entries.map(async entry=>({id:entry.id,files:await Promise.all(entry.files.map(readWithLimit))})));
   if(previewFileBridge!==b||b.seq!==seq||!b.ready)return;
   status.textContent='Carregando arquivos no sistema…';
   frame.contentWindow.postMessage({type:'jl-local-files-set',nonce:spec.config.nonce,seq,entries:local},'*');
  }catch(e){if(previewFileBridge===b&&b.seq===seq)status.textContent='Não foi possível ler o arquivo. Se estiver no OneDrive, escolha Sempre manter neste dispositivo ou copie para Downloads. Nada foi enviado.';return;}
  setTimeout(()=>{if(previewFileBridge===b&&b.ack<seq&&b.seq===seq)status.textContent='O sistema ainda não confirmou os arquivos. Verifique a seleção e tente novamente.'},12000);
 };
 function select(x,files){
  if(previewFileBridge!==b||!b.ready||!files.length)return;
  if(files.length>(x.field.multiple?20:1)){status.textContent='Selecione '+(x.field.multiple?'até 20 arquivos.':'um arquivo neste campo.');return;}
  if(files.some(f=>!formatoEntradaPermitido(f,x.field.accept))){status.textContent='Formato não aceito em '+x.field.title+': '+(x.field.accept||'tipo de arquivo do projeto')+'.';x.input.value='';return;}
  x.files=files;x.fileName.textContent=files.map(f=>f.name).join(', ');void transfer();
 }
 for(const x of inputs){
  x.input.addEventListener('change',()=>select(x,Array.from(x.input.files||[])));
  x.row.addEventListener('dragover',event=>{event.preventDefault();if(b.ready)x.drop.classList.add('jl-drag-over');});
  x.row.addEventListener('dragleave',()=>x.drop.classList.remove('jl-drag-over'));
  x.row.addEventListener('drop',event=>{event.preventDefault();x.drop.classList.remove('jl-drag-over');select(x,Array.from(event.dataTransfer?.files||[]));});
 }
 b.listener=event=>{
  if(previewFileBridge!==b||event.source!==frame.contentWindow||event.origin!=='null'||event.data?.nonce!==spec.config.nonce)return;
  const d=event.data;
  if(d.type==='jl-local-files-ready'){b.ready=true;inputs.forEach(x=>x.input.disabled=false);status.textContent='Selecione ou arraste suas planilhas. Elas ficam somente neste dispositivo.';}
  else if(d.type==='jl-local-files-reset'){++b.seq;inputs.forEach(x=>{x.files=[];x.input.value='';x.fileName.textContent='Nenhum arquivo escolhido';});status.textContent='Cenários fictícios ativos. Selecione suas planilhas para um novo teste.';}
  else if(d.type==='jl-local-files-result'&&d.seq===b.seq&&Number.isSafeInteger(d.count)){b.ack=d.seq;status.textContent=d.ok?d.count+' arquivo(s) carregado(s). Use o botão de cálculo/conferência no sistema abaixo.':'O sistema não recebeu os arquivos. Selecione novamente.';}
 };
 window.addEventListener('message',b.listener);
 panel.append(hint,options,status);
 setTimeout(()=>{if(previewFileBridge===b&&!b.ready)status.textContent='O sistema ainda não confirmou o carregamento. Feche e abra o teste novamente.'},15000);
}
function mostrarPreviaInterna(html,r=null,selection=null){
 const dialog=$id('jlPreviewDialog');if(!dialog)throw Error('Página de teste indisponível.');previewContext=r;encerrarEntradaLocal();
 const sc=$id('jlPreviewScenarios');if(sc){sc.replaceChildren();sc.hidden=true;}
 if(r&&r.reconciliacao)html=montarPreviaComDados(html,r,selection||{tipo:'aprovados',indice:0});
 const spec=prepararEntradaLocal(html);const frame=montarFrameTemporario(dialog);ativarEntradaLocal(frame,spec);
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0;
 const activeTrial=trial;
 iniciarHostPrevia(frame,spec,()=>{if(trial!==activeTrial||!activeTrial)return;activeTrial.aberta=true;$id('jlTrialReport').disabled=false;txt('jlTrialResult','Ambiente pronto. Teste seus arquivos; se funcionar, clique em Funcionou · aprovar teste.');},message=>{if(trial!==activeTrial||!activeTrial)return;activeTrial.aberta=false;$id('jlTrialReport').disabled=true;txt('jlTrialResult',message+' A aprovação permanece pendente.');});

}
// A release asset can redirect to another host and fail inside Pages.
// Retrieve the exact same bytes from a read-only, private, content-addressed Git object.
async function lerPreviaPrivada(r){
 const p=r?.previa_projeto,session=key;
 if(!session||p?.tipo!=='arquivo_modular_isolado'||p.arquivo!=='PREVIA_CANDIDATO.html'||! /^[a-f0-9]{64}$/.test(p.sha256||'')||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>2*1024*1024)throw Error('Identidade do sistema temporário não confirmada.');
 if(previewVerified?.hash===p.sha256&&previewVerified.request===r.solicitacao)return previewVerified.html;
 let raw;
 const prefix='/repos/'+REPO+'/git/';
 try{
  const tree=await api(prefix+'trees/jl-previa-'+p.sha256);
  if(key!==session||tree?.truncated!==false||!Array.isArray(tree.tree))throw Error('Árvore da versão temporária divergente.');
  const files=tree.tree.filter(x=>x.path==='PREVIA_CANDIDATO.html');
  if(files.length!==1||files[0].type!=='blob'||files[0].size!==p.bytes||! /^[a-f0-9]{40}$/.test(files[0].sha||''))throw Error('Arquivo temporário não corresponde ao checkpoint.');
  const sha=files[0].sha,blob=await api(prefix+'blobs/'+sha);
  if(key!==session||blob?.sha!==sha||blob.encoding!=='base64'||blob.size!==p.bytes||typeof blob.content!=='string'||blob.content.length>3*1024*1024)throw Error('Conteúdo privado divergente.');
  const b64=blob.content.replace(/\s/g,'');raw=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
  const header=new TextEncoder().encode('blob '+raw.length+'\0'),bytes=new Uint8Array(header.length+raw.length);bytes.set(header);bytes.set(raw,header.length);
  if(hexBytes(await crypto.subtle.digest('SHA-1',bytes))!==sha)throw Error('Integridade do objeto Git divergente.');
 }catch(e){
  // Historical checkpoints without the private mirror keep their ordinary
  // asset route. Never hide a mismatched hash or security error with fallback.
  if(!String(e.message).startsWith('GitHub respondeu 404'))throw e;
  const id=r._previewAssetId;if(!Number.isSafeInteger(id)||id<=0)throw Error('Prévia privada ainda indisponível; reabra a missão.');
  try{
   const response=await fetch(API+'/repos/'+REPO+'/releases/assets/'+id,{headers:{Authorization:'Bearer '+session,Accept:'application/octet-stream'},credentials:'omit',cache:'no-store',redirect:'follow'});
   if(!response.ok)throw Error('Ativo indisponível');raw=new Uint8Array(await response.arrayBuffer());
  }catch{throw Error('Este checkpoint ainda não tem uma cópia privada para abertura interna. O projeto está preservado.');}
 }
 if(key!==session||raw.byteLength!==p.bytes||hexBytes(await crypto.subtle.digest('SHA-256',raw))!==p.sha256)throw Error('O HTML temporário diverge do checkpoint.');
 const html=new TextDecoder('utf-8',{fatal:true}).decode(raw);previewVerified={id:r._previewAssetId,hash:p.sha256,request:r.solicitacao,html};return html;
}
async function openTrialPreview(){
 if(!trial?.preview||editResult!==trial.result)return;const r=trial.result;
 try{
  $id('jlOpenPreview').disabled=true;let html;
  if(trial.preview.kind==='asset'){
   txt('jlTrialResult','Abrindo a versão temporária dentro do Jean Luc…');html=await lerPreviaPrivada(r);
  }else if(trial.preview.kind==='static'){html=trial.preview.html;}
  else{
   txt('jlTrialResult','Preparando a versão de teste...');
   const [base,icon]=await Promise.all([publicFile('pwa/index.html',r.commit_original),publicFile('pwa/assets/icon-192.png',r.commit_original,150000)]);
   if(editResult!==r)return;
   html=previewMarkup(new TextDecoder('utf-8',{fatal:true}).decode(base.data),icon.base64,trial.preview,r);
  }
  if(editResult!==r)return;let context=r;
  if(r.reconciliacao){try{await carregarFixturesRevisao(r);}catch{context=null;}if(editResult!==r)return;}
  trial.aberta=false;$id('jlTrialReport').disabled=true;txt('jlTrialResult','Iniciando o ambiente isolado. Aguarde a confirmação do sistema…');mostrarPreviaInterna(html,context&&r.reconciliacao?context:null);previewContext=r;
 }catch(e){txt('jlTrialResult',e.message+' A aprovação permanece pendente.');}
 finally{$id('jlOpenPreview').disabled=false;}
}
// Link persisted by the authenticated private publication receipt, never guessed
// from a project name or from an application-only candidate.
function reciboPublicadoValido(r){
 const owner=ownerOf(r);
 return r?.schema==='jl-github-resultado-v1'&&['publicar','verificar_publicacao'].includes(r.operacao)&&r.publicado===true&&r.estado==='codigo_publicado'&&uuid(r.solicitacao)&&Object.values(ACCOUNT_OWNER).includes(owner)&&(owner!==ACCOUNT_OWNER.organizacao||orgIdentity(r))&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.repositorio||'')&&Number.isSafeInteger(r.repositorio_id)&&r.repositorio_id>0&&/^[a-f0-9]{40}$/.test(r.commit||'')&&/^[a-f0-9]{40}$/.test(r.commit_original||'')&&/^[a-f0-9]{64}$/.test(r.aprovacao_sha256||'')&&r.ramo_restauracao==='jl-restauracao-'+r.aprovacao_sha256.slice(0,16)&&/^jl-estado-cp-[0-9]+-[a-f0-9-]{36}$/.test(r.release_candidato||'')&&/^jl-github-[a-f0-9-]{36}$/.test(r.release_publicacao||'')&&(r.operacao!=='publicar'||r.release_publicacao==='jl-github-'+r.solicitacao);
}
function linkPublicadoVerificado(r){
 if(!reciboPublicadoValido(r)||r.site_verificado!==true)return null;
 if(r.rota==='publicacao_seletiva_radar'&&r.repositorio==='radar-regulatorio'&&r.repositorio_id===1512923201&&ownerOf(r)==='radar-regulatorio')return r.url_site==='https://radarregulatorio.net.br/'?r.url_site:null;
 const link='https://'+ownerOf(r)+'.github.io/'+encodeURIComponent(r.repositorio)+'/';
 return r.url_site===link?link:null;
}
function reciboDaMissao(r,h){
 return reciboPublicadoValido(r)&&r.release_candidato===h.tag&&r.aprovacao_sha256===h.aprovacao&&r.repositorio===h.nomeRepo&&r.repositorio_id===h.repoId&&r.commit_original===h.commitOriginal&&ownerOf(r)===expectedOwner(h.conta);
}
function selecionarReciboPublicado(parsed,h){
 const valid=parsed.filter(({v,d})=>v.tag_name==='jl-github-'+d.solicitacao&&reciboDaMissao(d,h)).map(x=>x.d);
 const code=valid.filter(x=>x.operacao==='publicar');
 if(!code.length||new Set(code.map(x=>x.commit)).size!==1)return null;
 const verified=valid.filter(x=>linkPublicadoVerificado(x)&&code.some(c=>c.release_publicacao===x.release_publicacao&&c.commit===x.commit));
 // Prefer the actual verified receipt regardless of GitHub release listing order.
 return verified[0]||code[0];
}
function atualizarHistoricoPublicado(r){
 if(!reciboPublicadoValido(r))return;
 let found=missionHistory.find(h=>reciboDaMissao(r,h));
 // Receipt returned by the authenticated workflow is enough to create its
 // exact card immediately. Never reuse a different checkpoint or guess URL.
 if(!found){
  if(missionHistory.some(h=>h.tag===r.release_candidato))return;
  const m=r.release_candidato.match(/^jl-estado-cp-([0-9]+)-([a-f0-9-]{36})$/);const cp=Number(m?.[1]);
  if(!m||!Number.isSafeInteger(cp)||cp<1||!uuid(m[2]))return;
  const conta=ownerOf(r)===ACCOUNT_OWNER.organizacao?'organizacao':'pessoal';
  found={id:m[2],checkpoint:cp,repo:(conta==='organizacao'?ownerOf(r)+'/':'')+r.repositorio,nomeRepo:r.repositorio,repoId:r.repositorio_id,conta,commitOriginal:r.commit_original,aprovacao:r.aprovacao_sha256,tag:r.release_candidato,goal:'Pedido original será carregado do checkpoint privado.',arquivo:'',date:null,publishedReceipt:null};
  missionHistory.push(found);missionHistory.sort((a,b)=>b.checkpoint-a.checkpoint);
 }
 historyDirty=true;historyRefreshAfterPublish=true;
 if(found.publishedReceipt&&found.publishedReceipt.commit!==r.commit)return;
 if(!linkPublicadoVerificado(found.publishedReceipt)||linkPublicadoVerificado(r))found.publishedReceipt=r;
 found.state=linkPublicadoVerificado(found.publishedReceipt)?'Publicado e verificado':'Código publicado · site pendente';
 recoverable=recoverable.filter(h=>h.id!==found.id);
 const sel=$id('jlRecoverSelect');if(sel){sel.replaceChildren(repoOption('','Selecione uma missão para continuar'));for(const h of recoverable)sel.append(repoOption(h.id,'CP'+h.checkpoint+' · '+h.repo+' · '+(h.goal||h.arquivo).slice(0,120)));}
 history=history.map(h=>h.id===found.id?{...h,estado:found.state}:h);storageSet(window.localStorage,HIST_KEY,history);
 renderHistory();renderMissionHistory();
}
function renderMissionHistory(){
 const target=$id('jlMissionHistory');if(!target)return;target.replaceChildren();
 const query=($id('jlHistorySearch').value||'').trim().toLowerCase();
 const rows=missionHistory.filter(h=>[h.repo,h.goal,h.state,'CP'+h.checkpoint].join(' ').toLowerCase().includes(query));
 for(const h of rows){const card=el('div','');card.className='statuscard';
  const d=el('div','');d.append(el('strong',h.repo+' · '+h.state),el('p',h.goal||'Pedido original não registrado.'),el('p','CP'+h.checkpoint+(h.date?' · '+new Date(h.date).toLocaleString('pt-BR'):'')));
  if(['Revisão pendente','Opções para revisar','Aprendizado registrado'].includes(h.state)){const b=el('button',h.state==='Aprendizado registrado'?'Ver decisões e continuar':'Continuar teste');b.className='secondary';b.disabled=!key||!data||!!ghRequest||busy||ghBusy;b.addEventListener('click',()=>reopenReview(h));d.append(b);}
  if(h.state==='Bloqueado'&&['CONTRATOS_EXISTENTES_NAO_DEFINEM_NOVO_RESULTADO','SEM_ORACULO_FUNCIONAL_VERIFICADO','CONTRATO_CONTROLE_WEB_PREPARADO','EXECUCAO_CONTROLE_WEB_REPROVADA','EXECUCAO_LAYOUT_REPROVADA','WEB_AGUARDA_CONTRATO_E_EXECUCAO_ISOLADA'].includes(h.bloqueio)){const b=el('button','Retomar pedido salvo');b.type='button';b.className='primary';b.disabled=!key||!data||!!ghRequest||busy||ghBusy;b.addEventListener('click',()=>retomarPedidoBloqueado(h));d.append(b);}
  if(h.state==='Criação em laboratório')d.append(el('p','Candidato privado homologado; implantação não autorizada.'),linkCriacao(h.tag));
  if(h.state==='Correção solicitada'){const b=el('button','Retomar correção');b.type='button';b.className='primary';b.disabled=!key||!data||!!ghRequest||busy||ghBusy;b.addEventListener('click',()=>retomarCorrecaoSalva(h));d.append(b);}
  if(h.state==='Aplicado em candidato'&&h.appliedReceipt){const b=el('button','Continuar para PUBLICAR');b.type='button';b.className='primary';b.addEventListener('click',()=>{if(!key||!data||ghRequest||ghBusy||busy)return;if(ghAccount!==h.conta)switchAccount(h.conta);mostrarPublicacao(h.appliedReceipt);openGuide('jlReviewPanel');});d.append(b);}
  if(h.publishedReceipt){
   const link=linkPublicadoVerificado(h.publishedReceipt);
   if(link){const a=el('a','Abrir sistema publicado ↗');a.href=link;a.target='_blank';a.rel='noopener noreferrer';a.className='primary jl-history-site';d.append(a);}
   const b=el('button',link?'Ver detalhes da publicação':'Ver publicação');b.type='button';b.className='secondary';b.addEventListener('click',()=>{if(ghAccount!==h.conta)switchAccount(h.conta);mostrarPublicado(h.publishedReceipt);openGuide('jlReviewPanel');});d.append(b);const rb=botaoRestaurarRadar(h.publishedReceipt);if(rb)d.append(rb);
  }
  if(h.restoredReceipt){const a=el('a','Abrir sistema restaurado ↗');a.href=h.restoredReceipt.url_site;a.target='_blank';a.rel='noopener noreferrer';d.append(a);}
  if(h.execucaoPublicacao){const pub=el('a','Consultar publicação confirmada ↗');pub.href='https://github.com/'+expectedOwner(h.conta)+'/'+encodeURIComponent(h.nomeRepo||h.repo)+'/actions/runs/'+h.execucaoPublicacao;pub.target='_blank';pub.rel='noopener noreferrer';d.append(pub);}
  if(h.relatorio){const b=el('button','Relatório técnico');b.type='button';b.className='secondary';b.disabled=!key||!data;b.addEventListener('click',()=>abrirRelatorioHistorico(h,card));d.append(b);}
  const a=el('a','Consultar resultado privado ↗');a.href='https://github.com/'+REPO+'/releases/tag/'+encodeURIComponent(h.tag);a.target='_blank';a.rel='noopener noreferrer';card.append(d,a);target.append(card);
 }
 if(!rows.length)target.append(el('p',key?'Nenhuma missão corresponde à busca.':'Conecte-se para recuperar suas missões privadas.'));
}
const criacaoRecibosPath='/repos/'+REPO+'/contents/cloud/pwa/criacao_recibos.json?ref=main';
const criacaoRecibosSha256='57e64645df4e188da4c97072871f9775d2cab4bc37da484cd1c2b4c878f9725d';
function reciboCriacaoValido(x){
 const r=x?.recibo,h=/^[a-f0-9]{64}$/,g=/^[a-f0-9]{40}$/,n=/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}\/[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;
 return Number.isSafeInteger(x?.execucao)&&x.execucao>0&&/^CP[0-9]+$/.test(x.checkpoint||'')&&r?.schema==='jl-aplicacao-criacao-privada-v1'&&['aplicado','ja_aplicado'].includes(r.estado)&&typeof r.repositorio==='string'&&n.test(r.repositorio)&&Number.isSafeInteger(r.repositorio_id)&&r.repositorio_id>0&&g.test(r.commit_original||'')&&g.test(r.commit_candidato||'')&&r.commit_original!==r.commit_candidato&&h.test(r.aprovacao_sha256||'')&&h.test(r.sha256_zip||'')&&h.test(r.sha256_manifesto||'')&&h.test(r.readback_sha256||'')&&r.ramo_candidato==='jl-candidato-criacao-'+r.aprovacao_sha256.slice(0,16)&&r.ramo_restauracao==='jl-restauracao-criacao-'+r.aprovacao_sha256.slice(0,16)&&r.main_preservada===true&&r.aplicado_em_main===false&&r.publicado===false&&Number.isSafeInteger(r.arquivos_verificados)&&r.arquivos_verificados>0&&r.arquivos_verificados<=200&&r.origem&&['cp390_run','cp390_artefato','cp394_run','cp394_artefato'].every(k=>Number.isSafeInteger(r.origem[k])&&r.origem[k]>0);
}
async function atualizarRecibosCriacao(){
 const box=$id('jlCreationReceipts');if(!box)return;box.replaceChildren();if(!key||!data){box.append(el('p','Conecte-se para consultar a aplicação privada.'));return;}
 const session=key;
 try{
  const f=await api(criacaoRecibosPath);if(!f||f.path!=='cloud/pwa/criacao_recibos.json'||f.encoding!=='base64'||typeof f.content!=='string'||f.content.length>160000||! /^[a-f0-9]{40}$/.test(f.sha||''))throw Error('Recibo indisponível.');
  const raw=Uint8Array.from(atob(f.content.replace(/\s/g,'')),x=>x.charCodeAt(0)),head=new TextEncoder().encode('blob '+raw.length+'\0'),all=new Uint8Array(head.length+raw.length);all.set(head);all.set(raw,head.length);
  if(raw.length!==f.size||raw.length>110000||hexBytes(await crypto.subtle.digest('SHA-1',all))!==f.sha||hexBytes(await crypto.subtle.digest('SHA-256',raw))!==criacaoRecibosSha256)throw Error('Recibo divergente.');
  const d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));if(d.schema!=='jl-recibos-criacao-v1'||d.criadora!=='MARINA MARTINS COSTA'||!Array.isArray(d.recibos)||d.recibos.length>50||!d.recibos.every(reciboCriacaoValido))throw Error('Catálogo de recibos inválido.');
  if(new Set(d.recibos.map(x=>x.execucao)).size!==d.recibos.length)throw Error('Recibos duplicados.');
  if(key!==session)return;
  for(const x of d.recibos){
   const r=x.recibo,card=el('div','');card.className='statuscard';card.append(el('strong','Aplicação de criação em candidato privado · '+x.checkpoint),el('p',r.repositorio+' · '+r.arquivos_verificados+' arquivos verificados'),el('p','Main original e ponto de restauração preservados. Não publicado.'),el('p','Candidato: '+r.ramo_candidato),el('p','Restauração: '+r.ramo_restauracao));
   const a=el('a','Ver ramo candidato privado ↗');a.href='https://github.com/'+r.repositorio+'/tree/'+encodeURIComponent(r.ramo_candidato);a.target='_blank';a.rel='noopener noreferrer';const b=el('a','Consultar prova da aplicação ↗');b.href='https://github.com/'+REPO+'/actions/runs/'+x.execucao;b.target='_blank';b.rel='noopener noreferrer';card.append(a,b);box.append(card);
  }
 }catch{if(key===session)box.replaceChildren(el('p','Nenhum recibo de aplicação de criação confirmado.')); }
}
async function recoverReviews(){
 if(!key||!data||busy||ghBusy||ghRequest)return;ghBusy=true;controls();txt('jlHistoryStatus','Consultando missões privadas…');
 try{
  await refreshLearning();
  await atualizarRecibosCriacao();
  let releases=[],truncated=false;
  for(let page=1;page<=5;page++){const batch=await api('/repos/'+REPO+'/releases?per_page=100&page='+page);if(!Array.isArray(batch))throw Error('Histórico indisponível.');releases.push(...batch);if(batch.length<100)break;if(page===5)truncated=true;}
  const parsed=[];for(const v of releases){try{parsed.push({v,d:JSON.parse(v.body)});}catch{}}
  const aplicacoes=parsed.filter(({v,d})=>d.schema==='jl-github-resultado-v1'&&d.operacao==='aplicar'&&d.publicado===false&&d.aplicado_em_main===false&&d.testes_operacionais_aprovados===true&&/^[a-f0-9]{64}$/.test(d.aprovacao_sha256||'')&&v.tag_name==='jl-github-'+d.solicitacao);
  const applied=new Set(aplicacoes.map(({d})=>d.aprovacao_sha256));
  const previous=missionHistory.filter(h=>h.publishedReceipt&&reciboDaMissao(h.publishedReceipt,h));
  const recovered=[];const seen=new Set();
  for(const {v,d} of parsed){if(d.schema!=='jl-github-edicao-v1'||!uuid(d.solicitacao)||!Number.isSafeInteger(d.checkpoint)||v.tag_name!=='jl-estado-cp-'+d.checkpoint+'-'+d.solicitacao||seen.has(d.solicitacao))continue;seen.add(d.solicitacao);
   const local=history.find(h=>h.id===d.solicitacao&&h.estado==='Correção solicitada');
   const identidade={tag:v.tag_name,aprovacao:d.aprovacao_sha256,nomeRepo:d.repositorio,repoId:d.repositorio_id,commitOriginal:d.commit_original,conta:d.conta==='radar-regulatorio'?'organizacao':'pessoal'};const recibo=selecionarReciboPublicado(parsed,identidade);const restored=recibo?parsed.find(({v,d})=>v.tag_name==='jl-github-'+d.solicitacao&&reciboRestaurado(d,recibo))?.d:null;const pub=publicacaoDaMissao(d);const state=restored?'Versão anterior restaurada':recibo?(linkPublicadoVerificado(recibo)?'Publicado e verificado':'Código publicado · site pendente'):pub?'Publicado e verificado':applied.has(d.aprovacao_sha256)||history.some(h=>h.id===d.solicitacao&&h.estado==='Aplicado em candidato')?'Aplicado em candidato':local?'Correção solicitada':d.estado==='aguardando_revisao'?(/^[a-f0-9]{64}$/.test(d.aprovacao_sha256||'')?'Revisão pendente':'Revisão supervisionada'):d.previa_opcoes?.tipo==='opcoes_de_regra_isoladas'?'Opções para revisar':d.feedback_opcoes?.schema==='jl-feedback-opcoes-verificado-v1'?'Aprendizado registrado':criacaoPreparada(d,v.tag_name)?'Criação em laboratório':'Bloqueado';
   recovered.push({...identidade,id:d.solicitacao,checkpoint:d.checkpoint,repo:(d.conta?d.conta+'/':'')+String(d.repositorio||''),conta:d.conta==='radar-regulatorio'?'organizacao':'pessoal',goal:String(d.pedido?.objetivo||''),arquivo:String(d.arquivo||''),state,date:v.created_at,tag:v.tag_name,execucaoPublicacao:pub?.execucao_publicacao||null,appliedReceipt:aplicacoes.find(({d:a})=>a.aprovacao_sha256===d.aprovacao_sha256&&reciboPublicavel(a))?.d||null,publishedReceipt:restored?null:recibo,restoredReceipt:restored||null,bloqueio:String(d.bloqueio||''),relatorio:!!identidadeResumoRelatorio(d,v.tag_name),feedbackKey:d.feedback_opcoes?.plano_sha256||d.previa_opcoes?.plano_sha256||null});
  }
  // Eventual consistency: do not downgrade a verified receipt just observed
  // while the releases listing catches up; retain exact prior identity only.
  let pendingListing=false;
  for(const old of previous){
   const fresh=recovered.find(x=>x.id===old.id);
   if(!fresh){recovered.push(old);pendingListing=true;continue;}
   if(fresh.restoredReceipt||!reciboDaMissao(old.publishedReceipt,fresh))continue;
   if(fresh.publishedReceipt&&fresh.publishedReceipt.commit!==old.publishedReceipt.commit)continue;
   if(!fresh.publishedReceipt||(!linkPublicadoVerificado(fresh.publishedReceipt)&&linkPublicadoVerificado(old.publishedReceipt))){
    fresh.publishedReceipt=old.publishedReceipt;fresh.state=linkPublicadoVerificado(old.publishedReceipt)?'Publicado e verificado':'Código publicado · site pendente';pendingListing=true;
   }
  }
  missionHistory=recovered;historyDirty=pendingListing;
  missionHistory.sort((a,b)=>b.checkpoint-a.checkpoint);const latest=new Set();for(const h of missionHistory){if(h.feedbackKey){const k=h.repo+'|'+h.feedbackKey;if(latest.has(k)&&['Aprendizado registrado','Opções para revisar'].includes(h.state))h.state='Continuado em checkpoint posterior';latest.add(k);}}recoverable=missionHistory.filter(h=>['Revisão pendente','Opções para revisar','Aprendizado registrado','Correção solicitada'].includes(h.state));
  const select=$id('jlRecoverSelect');select.replaceChildren(repoOption('','Selecione uma missão para continuar'));
  for(const h of recoverable)select.append(repoOption(h.id,'CP'+h.checkpoint+' · '+h.repo+' · '+(h.goal||h.arquivo).slice(0,120)));
  select.classList.remove('hide');$id('jlRecoverOpen').classList.remove('hide');
  txt('jlHistoryStatus',missionHistory.length+' missão(ões) recuperada(s) · '+recoverable.length+' em revisão.'+(truncated?' Lista limitada às 500 publicações mais recentes.':'')+' Nenhuma chamada ao modelo.');
 }catch(e){txt('jlHistoryStatus',e.message);}
 finally{ghBusy=false;controls();renderMissionHistory();}
}
function clearCandidate(message='Aguardando o resultado. As opções de teste aparecerão quando houver um candidato.'){
 publishReceipt=null;publishedReceipt=null;clearTrial();editResult=null;if($id('jlNextStep')){$id('jlNextStep').hidden=true;$id('jlNextStep').replaceChildren();}$id('jlIntegratedTests').hidden=true;$id('jlIntegratedTests').replaceChildren();txt('jlPlanEvidence','');if($id('jlDiscoveredRules'))$id('jlDiscoveredRules').hidden=true;$id('jlDiscoveredRulesBody')?.replaceChildren();txt('jlEditInfo',message);txt('jlEditDiff','');clear('jlEditDownload');$id('jlEditReport').value='';
}
function avisoVisualIntent(r){
 const t=String(r?.pedido?.objetivo||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return r?.estado==='bloqueada'&&r?.bloqueio==='EXECUCAO_LAYOUT_REPROVADA'&&['REFERENCIA_VISUAL_NAO_UNIVOCA','REFERENCIA_AVISO_ESCOLHER','AVISO_COMPONENTE_NAO_SUPORTADO','AVISO_ALVO_FORMATO_NAO_SUPORTADO'].includes(r.falha_layout)&&/\b(avisos?|notificac\w*|alertas?|push|confirmacao|confirmacoes|confirmar|caixas? de dialogo)\b/.test(t)&&/\b(layout|visual|padrao|igual|aparencia|estilo|padroniz\w*)\b/.test(t)&&!/(segundo plano|app fechado|aplicativo fechado|notificacao nativa|enviar push)/.test(t);
}
function avisoPointer(r,tag){
 return {tag,id:r.solicitacao,checkpoint:r.checkpoint,sha:r.checkpoint_sha256,repo:r.repositorio,repoId:r.repositorio_id,commit:r.commit_original};
}
function validAvisoPointer(p){
 return p&&uuid(p.id)&&Number.isSafeInteger(p.checkpoint)&&p.tag==='jl-estado-cp-'+p.checkpoint+'-'+p.id&&/^[a-f0-9]{64}$/.test(p.sha||'')&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(p.repo||'')&&Number.isSafeInteger(p.repoId)&&p.repoId>0&&/^[a-f0-9]{40}$/.test(p.commit||'');
}
function avisoRefs(r){
 const source=ghAccount==='pessoal'&&ghRepos.length?ghRepos:personalRepos;
 const rows=source.filter(x=>x&&typeof x.nome==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(x.nome)&&Number.isSafeInteger(x.id)&&x.id>0&&(!x.conta||x.conta===ACCOUNT_OWNER.pessoal)&&x.id!==r.repositorio_id&&x.nome.toLowerCase()!==r.repositorio.toLowerCase()&&!x.arquivado&&!protectedRepo(x));
 const names=new Map(),ids=new Map();for(const x of rows){const n=x.nome.toLowerCase();names.set(n,(names.get(n)||0)+1);ids.set(x.id,(ids.get(x.id)||0)+1);}
 return rows.filter(x=>names.get(x.nome.toLowerCase())===1&&ids.get(x.id)===1).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
}
function avisoNome(nome){return nome.replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[-_]+/g,' ').replace(/\b[a-z]/g,a=>a.toUpperCase());}
function avisoSearch(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-_ ]+/g,' ').trim();}
function mostrarReferenciaAviso(r,tag,{auto=true,loaded=false,error=''}={}){
 if(!avisoVisualIntent(r)||ownerOf(r)!==ACCOUNT_OWNER.pessoal||!validAvisoPointer(avisoPointer(r,tag)))return false;
 const box=$id('jlNextStep');if(!box)return false;box.hidden=false;
 const refs=avisoRefs(r),pointer=avisoPointer(r,tag),fixed=r.falha_layout==='AVISO_ALVO_FORMATO_NAO_SUPORTADO'?r.aviso_continuidade?.reference:null;
 const goal=avisoSearch(r.pedido.objetivo);const named=refs.filter(x=>{const n=avisoSearch(avisoNome(x.nome));return n.length>4&&(' '+goal+' ').includes(' '+n+' ')});const preselect=fixed|| (named.length===1?named[0].nome:null);
 const search=el('input','');search.type='search';search.id='jlAvisoBusca';search.placeholder='Pesquisar projeto (ex.: Romaneio)';search.setAttribute('aria-label','Pesquisar projeto de referência');
 const choose=el('select','');choose.id='jlAvisoReferencia';choose.setAttribute('aria-label','Projeto de referência dos avisos');
 const status=el('p','');status.id='jlAvisoCatalogoStatus';status.setAttribute('role','status');
 const refresh=el('button','Carregar projetos');refresh.type='button';refresh.id='jlAvisoCarregar';refresh.className='secondary';
 const prepare=el('button',/\b(confirmacao|confirmacoes|confirmar|caixas? de dialogo)\b/.test(goal)?'Preparar confirmações visuais':'Preparar aviso visual');prepare.id='jlAvisoResume';prepare.type='button';prepare.className='primary';prepare.disabled=true;
 const linked=()=>box.contains(choose)&&key&&data;
 const valid=()=>refs.some(x=>x.nome===choose.value)&&ghAccount==='pessoal'&&(!fixed||fixed===choose.value);
 function filter(){
  const chosen=choose.value||preselect||'',q=avisoSearch(search.value),visible=refs.filter(x=>avisoSearch(avisoNome(x.nome)+' '+x.nome).includes(q));
  choose.replaceChildren(repoOption('','Selecione o projeto de referência'));
  for(const x of visible)choose.append(repoOption(x.nome,avisoNome(x.nome)+(avisoNome(x.nome)===x.nome?'':' · '+x.nome)+(x.privado?' (privado)':' (público)')));
  if(visible.some(x=>x.nome===chosen))choose.value=chosen;
  search.disabled=!refs.length;choose.disabled=!visible.length;prepare.disabled=!valid();
  status.textContent=error||(fixed&&refs.length?'A referência já foi confirmada. O formato do projeto não estava suportado. Diagnóstico: '+String(r.diagnostico||'Não identificado') : '')||(!refs.length?(loaded?'Não há projetos de referência autorizados nesta conta. Atualize a lista após conceder acesso.':'Carregando a lista autorizada do GitHub. O pedido continuará aqui.'):(visible.length?visible.length+' projeto(s) disponível(is). Selecione um da lista.'+(!personalRefsComplete?' A resposta do GitHub é parcial.':''):'Nenhum projeto encontrado para a pesquisa.'));
 }
 filter();search.addEventListener('input',filter);choose.addEventListener('change',()=>{prepare.disabled=!valid()});
 if(fixed){search.hidden=true;choose.disabled=true;prepare.textContent='Retomar a mesma referência';}
 
 refresh.textContent=refs.length||loaded?'Atualizar lista de projetos':'Carregar projetos';
 const load=async()=>{
  if(!linked()||busy||ghBusy||ghRequest||requestId)return;
  if(ghAccount!=='pessoal'){switchAccount('pessoal');mostrarReferenciaAviso(r,tag,{auto:false});return $id('jlAvisoCarregar')?.click();}
  avisoCatalogo={pointer,r,tag,request:null};refresh.disabled=true;search.disabled=true;choose.disabled=true;prepare.disabled=true;status.textContent='Consultando os projetos autorizados no GitHub. O pedido original será retomado automaticamente.';
  await ghDispatch('listar');
 };
 refresh.addEventListener('click',load);
 prepare.addEventListener('click',async()=>{if(!linked()||!valid()||ghBusy||ghRequest||busy||requestId)return;prepare.disabled=true;try{
  assertResultAccount(r,'pessoal',null);const reference=refs.find(x=>x.nome===choose.value);if(!reference)throw Error('Selecione um projeto autorizado na lista.');
  ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
  const payload={schema:'jl-retomar-aviso-v1',solicitacao_origem:r.solicitacao,checkpoint_sha256:r.checkpoint_sha256,reference:reference.nome};
  await ghDispatch('propor',{repositorio:r.repositorio,commit:r.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:r.pedido.objetivo,criterios:r.pedido.criterios,modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',release:tag,aprovacao:r.checkpoint_sha256,relatorio:JSON.stringify(payload)});
 }catch(e){txt('jlRepoMessage',String(e.message||e));prepare.disabled=!valid();}});
 box.replaceChildren(el('h3','Escolher referência dos avisos'),el('p','Pedido preservado: '+r.pedido.objetivo),el('p',r.falha_layout==='AVISO_COMPONENTE_NAO_SUPORTADO'?'A tentativa anterior foi interrompida: '+String(r.diagnostico||'Formato do projeto não suportado.') : 'Escolha confirmada somente quando iniciar a preparação.'),el('p','Pesquise e selecione o projeto de referência. O JL consultará os avisos informativos, preservando confirmações, botões existentes, laudos e atualização. Nenhuma publicação será iniciada.'),search,choose,status,refresh,prepare);
 openGuide('jlReviewPanel');
 if(!refs.length&&auto&&!loaded&&!error)setTimeout(()=>{if(linked()&&!busy&&!ghBusy&&!ghRequest&&!requestId)void load()},0);
 return true;
}
async function recuperarAvisoCatalogo(){
 const c=avisoCatalogo;if(!c||c.request!==ghRequest||!validAvisoPointer(c.pointer))return null;
 if(c.r)return c;
 const p=c.pointer,release=await api('/repos/'+REPO+'/releases/tags/'+p.tag);const r=JSON.parse(release.body);
 if(release.tag_name!==p.tag||r.schema!=='jl-github-edicao-v1'||r.publicado!==false||r.alterou_projeto!==false||!avisoVisualIntent(r)||ownerOf(r)!==ACCOUNT_OWNER.pessoal||JSON.stringify(avisoPointer(r,p.tag))!==JSON.stringify(p))throw Error('Pedido de referência divergente; reabra o Histórico.');
 c.r=r;c.tag=p.tag;return c;
}

async function retomarPedidoBloqueado(h){
 if(!key||!data||busy||ghBusy||ghRequest||h.state!=='Bloqueado'||!uuid(h.id)||!Number.isSafeInteger(h.checkpoint))return;
 ghBusy=true;controls();let result=null;
 try{
  const tag='jl-estado-cp-'+h.checkpoint+'-'+h.id,release=await api('/repos/'+REPO+'/releases/tags/'+tag);result=JSON.parse(release.body);
  if(release.tag_name!==tag||result.schema!=='jl-github-edicao-v1'||result.solicitacao!==h.id||result.checkpoint!==h.checkpoint||result.estado!=='bloqueada'||result.publicado!==false||result.alterou_projeto!==false||!['CONTRATOS_EXISTENTES_NAO_DEFINEM_NOVO_RESULTADO','SEM_ORACULO_FUNCIONAL_VERIFICADO','CONTRATO_CONTROLE_WEB_PREPARADO','EXECUCAO_CONTROLE_WEB_REPROVADA','EXECUCAO_LAYOUT_REPROVADA','WEB_AGUARDA_CONTRATO_E_EXECUCAO_ISOLADA'].includes(result.bloqueio)||! /^[a-f0-9]{64}$/.test(result.checkpoint_sha256||'')||typeof result.pedido.objetivo!=='string'||!result.pedido.objetivo||result.pedido.objetivo.length>2000)throw Error('Pedido salvo divergente.');
  if(ghAccount!==h.conta)switchAccount(h.conta);
  assertResultAccount(result,h.conta,h.conta==='organizacao'?{nome:result.repositorio,id:result.repositorio_id}:null);
  if(result.repositorio!==h.nomeRepo||result.repositorio_id!==h.repoId||result.commit_original!==h.commitOriginal)throw Error('Identidade do projeto divergente.');
  ghTree={repositorio:result.repositorio,commit:result.commit_original,arquivos:[],automelhoria:false,conta:result.conta,conta_id:result.conta_id,repositorio_id:result.repositorio_id};
 }catch(e){txt('jlHistoryStatus',e.message);result=null;}
 finally{ghBusy=false;controls();}
 if(result&&mostrarReferenciaAviso(result,'jl-estado-cp-'+result.checkpoint+'-'+result.solicitacao))return;
 if(result&&result.bloqueio==='WEB_AGUARDA_CONTRATO_E_EXECUCAO_ISOLADA'){openGuide('jlProgressCard');mostrarWebContinuity(result,'jl-estado-cp-'+result.checkpoint+'-'+result.solicitacao);return;}
 if(result){openGuide('jlProgressCard');const layout=result.bloqueio==='EXECUCAO_LAYOUT_REPROVADA';const tag='jl-estado-cp-'+result.checkpoint+'-'+result.solicitacao;return ghDispatch('propor',{repositorio:result.repositorio,commit:result.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:result.pedido.objetivo,criterios:layout?result.pedido.criterios:criteriosContinuidade(result.pedido.criterios),modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',...(layout?{release:tag,aprovacao:result.checkpoint_sha256,relatorio:JSON.stringify({schema:'jl-retomar-layout-v1',solicitacao_origem:result.solicitacao,checkpoint_sha256:result.checkpoint_sha256})}:{})});}
}
// Rascunho local da correção contém somente os campos editáveis, nunca
// credenciais, planilhas, candidatos ou aprovações. A identidade é conferida
// novamente contra o checkpoint privado antes de restaurar o estado.
const CORRECOES_KEY=HIST_KEY+'-rascunhos-correcao-v1';
function rascunhosCorrecao(){
 const d=storageGet(window.localStorage,CORRECOES_KEY,[]);
 return Array.isArray(d)?d.filter(x=>x&&uuid(x.id)&&Number.isSafeInteger(x.checkpoint)&&typeof x.repo==='string'&&/^[a-f0-9]{40}$/.test(x.commit||'')&&/^[a-f0-9]{64}$/.test(x.hash||'')&&['pessoal','organizacao'].includes(x.conta)&&Number.isSafeInteger(x.repoId)&&typeof x.objetivo==='string'&&x.objetivo.length<=2000&&typeof x.criterios==='string'&&x.criterios.length<=2000&&typeof x.feedback==='string'&&x.feedback.length<=1800).slice(0,30):[];
}
function salvarRascunhoCorrecao(){
 const r=revisionContext;if(!r||!uuid(r.id)||!ghTree||r.repo!==ghTree.repositorio||r.commit!==ghTree.commit||r.conta!==ghAccount)return;
 const d={id:r.id,checkpoint:r.checkpoint,repo:r.repo,commit:r.commit,hash:r.hash,conta:r.conta,repoId:r.repoId,objetivo:$id('jlEditGoal').value,criterios:$id('jlEditCriteria').value,feedback:$id('jlRevisionFeedback').value};
 if(d.objetivo.length>2000||d.criterios.length>2000||d.feedback.length>1800)return;
 storageSet(window.localStorage,CORRECOES_KEY,[d,...rascunhosCorrecao().filter(x=>x.id!==d.id)].slice(0,30));
}
async function retomarCorrecaoSalva(h){
 if(!key||!data||busy||ghBusy||ghRequest||h.state!=='Correção solicitada'||!uuid(h.id)||!Number.isSafeInteger(h.checkpoint)||h.publishedReceipt||h.appliedReceipt)return;
 ghBusy=true;controls();let r=null;
 try{
  const tag='jl-estado-cp-'+h.checkpoint+'-'+h.id,rel=await api('/repos/'+REPO+'/releases/tags/'+tag);
  r=JSON.parse(rel.body);
  if(rel.tag_name!==tag||r.schema!=='jl-github-edicao-v1'||r.solicitacao!==h.id||r.checkpoint!==h.checkpoint||r.estado!=='aguardando_revisao'||r.publicado!==false||r.alterou_projeto!==false||r.modo!=='externo'||! /^[a-f0-9]{64}$/.test(r.aprovacao_sha256||'')||! /^[a-f0-9]{64}$/.test(r.checkpoint_sha256||'')||typeof r.pedido?.objetivo!=='string'||!r.pedido.objetivo.trim()||r.pedido.objetivo.length>2000||typeof r.pedido.criterios!=='string'||r.pedido.criterios.length>2000||publicacaoDaMissao(r))throw Error('Correção salva divergente ou já publicada.');
  assertResultAccount(r,h.conta,h.conta==='organizacao'?{nome:h.nomeRepo,id:h.repoId}:null);
  if(r.repositorio!==h.nomeRepo||r.repositorio_id!==h.repoId||r.commit_original!==h.commitOriginal||r.aprovacao_sha256!==h.aprovacao)throw Error('Identidade do projeto ou candidato divergente.');
  const draft=rascunhosCorrecao().find(x=>x.id===h.id&&x.checkpoint===h.checkpoint&&x.repo===r.repositorio&&x.commit===r.commit_original&&x.hash===r.aprovacao_sha256&&x.conta===h.conta&&x.repoId===r.repositorio_id);
  if(ghAccount!==h.conta)switchAccount(h.conta);
  clearCandidate('Pedido e correções anteriores recuperados. Nenhuma execução ou publicação iniciada.');resetRevision();window.JLPedido?.limpar('github');
  ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
  const sel=$id('jlRepoSelect');if(![...sel.children].some(x=>x.value===r.repositorio))sel.append(repoOption(r.repositorio,r.repositorio));sel.value=r.repositorio;
  $id('jlManualFile').checked=false;$id('jlSemModelo').checked=true;
  $id('jlEditGoal').value=draft?.objetivo??r.pedido.objetivo;$id('jlEditCriteria').value=criteriosContinuidade(draft?.criterios??r.pedido.criterios);
  revisionContext={id:r.solicitacao,repo:r.repositorio,repoId:r.repositorio_id,conta:h.conta,commit:r.commit_original,tag,hash:r.aprovacao_sha256,checkpoint:r.checkpoint,retomada:true};
  $id('jlRevisionFeedback').value=draft?.feedback??'';$id('jlRevisionBox').hidden=false;
  txt('jlRevisionTitle','Correção recuperada · CP'+r.checkpoint+' · ajuste adicional opcional');
  txt('jlRepoInfo','CP'+r.checkpoint+' · '+r.repositorio+' · '+r.commit_original.slice(0,12));
  txt('jlHistoryStatus','Pedido e regras recuperados; nenhuma execução iniciada.');
  salvarRascunhoCorrecao();openGuide('jlEditGoal');
 }catch(e){txt('jlHistoryStatus',e.message||'Não foi possível recuperar a correção.');}
 finally{ghBusy=false;controls();}
}
async function reopenReview(h){
 if(!key||!data||busy||ghBusy||ghRequest||!uuid(h.id)||!Number.isSafeInteger(h.checkpoint))return;
 ghBusy=true;ghRequest=h.id;ghOperation='propor';controls();
 try{await refreshLearning();const tag='jl-estado-cp-'+h.checkpoint+'-'+h.id;const r=await api('/repos/'+REPO+'/releases/tags/'+tag);
  const result=JSON.parse(r.body);const expected='TESTE_CANDIDATO_CP'+h.checkpoint+'_'+h.id.slice(0,8)+'.zip';
  if((r.assets||[]).some(x=>x.name===expected))result._assetName=expected;
  const pp=(r.assets||[]).find(x=>x.name==='PREVIA_CANDIDATO.html'&&Number.isSafeInteger(x.id));if(pp)result._previewAssetId=pp.id;
  if(publicacaoDaMissao(result))throw Error('Esta missão já foi publicada e verificada. Consulte o histórico.');
  if(result.checkpoint!==h.checkpoint||(result.estado!=='aguardando_revisao'&&result.previa_opcoes?.tipo!=='opcoes_de_regra_isoladas'&&result.feedback_opcoes?.schema!=='jl-feedback-opcoes-verificado-v1'))throw Error('Revisão divergente.');
  const revisaoConta=result.conta==='radar-regulatorio'?'organizacao':'pessoal';const identidade=revisaoConta==='organizacao'?{nome:result.repositorio,id:result.repositorio_id}:null;assertResultAccount(result,revisaoConta,identidade);if(ghAccount!==revisaoConta)switchAccount(revisaoConta);ghRequestAccount=revisaoConta;ghRequestProject=identidade;
  if(result.previa_opcoes?.tipo==='opcoes_de_regra_isoladas'&&(!ghTree||ghTree.repositorio!==result.repositorio||ghTree.commit!==result.commit_original)){ghTree={repositorio:result.repositorio,commit:result.commit_original,arquivos:[],automelhoria:false,conta:result.conta,conta_id:result.conta_id,repositorio_id:result.repositorio_id};}
  ghRender(result,tag);openGuide('jlReviewPanel');
 }catch(e){txt('jlEditInfo',e.message||'Não foi possível recuperar a revisão.');txt('jlHistoryStatus',e.message||'Não foi possível recuperar a revisão.');}
 finally{ghBusy=false;ghRequest=null;ghOperation=null;controls();renderHistory();}
}
function savePending(){storageSet(window.sessionStorage,PENDING_KEY,{id:ghRequest,op:ghOperation,started:ghStarted,run:ghRunId,source:ghApplyTarget,conta:ghRequestAccount,projeto:ghRequestProject,...(ghOperation==='listar'&&avisoCatalogo?.request===ghRequest?{aviso:avisoCatalogo.pointer}:{})});}
function resumePending(){const p=storageGet(window.sessionStorage,PENDING_KEY,null);if(!p||!uuid(p.id)||!['listar','inspecionar','ler','criar','propor','aplicar','publicar','verificar_publicacao'].includes(p.op))return;
 ghRequestAccount=p.conta==='organizacao'?'organizacao':'pessoal';if(ghAccount!==ghRequestAccount)switchAccount(ghRequestAccount);
 if(ghRequestAccount==='organizacao'&&p.op!=='listar'&&(!p.projeto||!Number.isSafeInteger(p.projeto.id)||p.projeto.id<=0||typeof p.projeto.nome!=='string')){txt('jlRepoMessage','Execução sem identidade de projeto; reabra o histórico com segurança.');return;}
 ghRequestProject=ghRequestAccount==='organizacao'&&p.op!=='listar'?p.projeto:null;
 ghRequest=p.id;ghOperation=p.op;if(p.op==='listar'&&p.conta==='pessoal'&&validAvisoPointer(p.aviso))avisoCatalogo={pointer:p.aviso,r:null,tag:p.aviso.tag,request:p.id};ghStarted=Number.isFinite(p.started)?p.started:Date.now();ghRunId=Number.isSafeInteger(p.run)?p.run:null;ghApplyTarget=uuid(p.source)?p.source:null;ghFlow=['propor','aplicar','publicar','verificar_publicacao'].includes(p.op)?editWorkflow:ghWorkflow;
 progress(ghOperation,'Recuperando execução anterior.','Não é necessário enviar uma nova solicitação.','Consultando');void ghCheck();if(!ghTimer)ghTimer=setInterval(ghCheck,10000);
}
const SELF_REPO=JL_SEDE.self,SELF_PATH='pwa/extensoes.json',CORE_REPO=JL_SEDE.core;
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
 try{const r=await fetch('./extensoes.json?v=0.11.4',{cache:'no-store',credentials:'omit'});if(!r.ok)throw Error('Registro indisponível');const entries=registry(await r.json());out.replaceChildren();
  if(!entries.length){out.append(el('p','Nenhuma extensão própria aprovada ainda.'));return;}
  for(const e of entries)out.append(makeExtensionNode(document,e));
 }catch(e){txt('jlExtensions','Extensões indisponíveis; o núcleo permanece protegido.');}
}
async function inspectCore(){
 if(!key||!data||busy||ghBusy||ghRequest||requestId||$id('jlRepoSelect').value!==CORE_REPO)return;
 ghBusy=true;ghTree=null;clearCandidate();controls();progress('inspecionar','Consultando núcleo privado','Somente identificação, versão e memória. Nenhum arquivo será editado.','Consultando');
 try{
  const meta=await api('/repos/'+REPO);
  if(!validCore(meta))throw Error('Identidade do núcleo não confirmada.');
  const ref=await api('/repos/'+REPO+'/git/ref/heads/main');
  const commit=ref?.object?.sha;if(ref?.ref!=='refs/heads/main'||ref.object.type!=='commit'||! /^[a-f0-9]{40}$/.test(commit||''))throw Error('Revisão do núcleo não confirmada.');
  await refresh();
  if(!key||!data||$id('jlRepoSelect').value!==CORE_REPO)return;
  const box=$id('jlProjectSummary');box.replaceChildren(el('strong','Jean Luc · núcleo privado'),el('p','Motor, memória e habilidades. É o mesmo Jean Luc que você usa nesta interface.'),el('p',estadoResumoAtual()),el('p','Alterações do núcleo exigem uma missão própria supervisionada, com restauração e testes. A edição comum permanece bloqueada.'));
  const link=el('a','Abrir repositório privado jean-luc ↗');link.href='https://github.com/'+REPO;link.target='_blank';link.rel='noopener noreferrer';box.append(link);box.hidden=false;
  txt('jlRepoInfo','jean-luc (privado) · main · '+commit.slice(0,12)+' · Somente consulta supervisionada.');
  $id('jlRepoFile').replaceChildren(repoOption('','Núcleo protegido'));txt('jlRepoFileInfo','Alterações de código do núcleo não são habilitadas pela edição comum.');
  progress('inspecionar','Núcleo identificado e memória consultada','Somente leitura autenticada; nenhuma alteração.','Finalizado',1,1);
 }catch(e){$id('jlProjectSummary').hidden=true;txt('jlRepoInfo',e.message);progress('inspecionar',e.message,'Nenhuma alteração.','Bloqueado',1,1);}
 finally{ghTree=null;ghBusy=false;controls();}
}
function fillProjectChoices(s,repos){
 s.replaceChildren(repoOption('','Selecione...'));if(ghAccount===JL_SEDE.conta){s.append(repoOption(CORE_REPO,JL_SEDE.owner+'/'+CORE_REPO+' · Núcleo protegido'));if(ownSelfEnabled())s.append(repoOption(SELF_REPO,'jean-luc-interface · Automelhoria supervisionada'));}
 for(const r of repos){if(typeof r.nome!=='string'||! /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.nome)||protectedRepo(r))continue;s.append(repoOption(r.nome,expectedOwner(ghAccount)+'/'+r.nome+(r.privado?' (privado)':' (público)')));}
}
async function inspectSelf(){
 if(!ownSelfEnabled()||ghAccount!==JL_SEDE.conta){txt('jlRepoInfo','Automelhoria na nova sede depende de homologação específica. Núcleo e interface protegidos.');return;}
 if(!key||!data||busy||ghBusy||ghRequest)return;
 ghBusy=true;controls();clearCandidate();progress('inspecionar','Consultando registro próprio público','Somente leitura do registro de extensões.','Consultando');
 try{const base=API+'/repos/'+JL_SEDE.owner+'/'+SELF_REPO;
  const mr=await fetch(base,{cache:'no-store',credentials:'omit',redirect:'error'});if(!mr.ok)throw Error('Identidade da interface indisponível');
  const meta=await mr.json();if(meta.id!==JL_SEDE.selfId||meta.full_name!==JL_SEDE.owner+'/'+SELF_REPO||meta.private!==false||meta.archived||meta.default_branch!=='main'||(JL_SEDE_PERFIL==='organizacao'&&meta.owner?.id!==ORG_ACCOUNT_ID))throw Error('Identidade própria divergente');
  const rr=await fetch(base+'/git/ref/heads/main',{cache:'no-store',credentials:'omit'});if(!rr.ok)throw Error('Versão da interface indisponível');
  const commit=(await rr.json()).object?.sha;if(!/^[a-f0-9]{40}$/.test(commit||''))throw Error('Versão própria divergente');
  const res=await fetch(base+'/contents/'+SELF_PATH+'?ref='+commit,{cache:'no-store',credentials:'omit'});if(!res.ok)throw Error('Registro de extensões indisponível');
  const f=await res.json();if(f.path!==SELF_PATH||f.encoding!=='base64'||! /^[a-f0-9]{40}$/.test(f.sha||'')||!Number.isSafeInteger(f.size)||f.size<0||f.size>12000||typeof f.content!=='string')throw Error('Registro próprio divergente');
  const raw=Uint8Array.from(atob(f.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
  const header=new TextEncoder().encode('blob '+raw.length+'\0'),bytes=new Uint8Array(header.length+raw.length);bytes.set(header);bytes.set(raw,header.length);
  if(raw.length!==f.size||hexBytes(await crypto.subtle.digest('SHA-1',bytes))!==f.sha)throw Error('Hash do registro próprio divergente');
  registry(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));
  ghTree={repositorio:SELF_REPO,repositorio_id:JL_SEDE.selfId,ramo:'main',commit,arquivos:[{caminho:SELF_PATH,blob:f.sha,bytes:f.size}],automelhoria:true,...(JL_SEDE_PERFIL==='organizacao'?{conta:JL_SEDE.owner,conta_id:ORG_ACCOUNT_ID}:{})};
  const sel=$id('jlRepoFile');sel.replaceChildren(repoOption('', 'Selecione...'),repoOption(SELF_PATH,SELF_PATH));sel.value=SELF_PATH;
  txt('jlRepoInfo','Automelhoria supervisionada · revisão '+commit.slice(0,12)+' · apenas registro declarativo.');
  txt('jlRepoFileInfo','Registro lido e esquema validado. Nenhuma alteração.');
  progress('inspecionar','Registro próprio validado','Escopo: botões e abas declarativos.','Finalizado',1,1);
 }catch(e){txt('jlRepoInfo',e.message);progress('inspecionar',e.message,'Nenhuma alteração.','Bloqueado',1,1);}
 finally{ghBusy=false;controls();}
}
function publicacaoValida(p){
 return !!p&&p.publicacao_verificada===true&&Number.isSafeInteger(p.checkpoint)&&p.checkpoint>0&&Number.isSafeInteger(p.experiencia)&&p.experiencia>0&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(p.solicitacao||'')&&/^[a-f0-9]{64}$/.test(p.checkpoint_sha256||'')&&/^[a-f0-9]{40}$/.test(p.commit_publicado||'')&&/^[A-Za-z0-9_.-]{1,100}$/.test(p.repositorio||'')&&Number.isSafeInteger(p.execucao_privada)&&p.execucao_privada>0&&Number.isSafeInteger(p.execucao_publicacao)&&p.execucao_publicacao>0;
}
function publicacaoDaMissao(m){
 if(!m||!reusable||!Array.isArray(reusable.publicacoes))return null;
 return reusable.publicacoes.find(p=>p.checkpoint===m.checkpoint&&p.solicitacao===m.solicitacao&&p.checkpoint_sha256===m.checkpoint_sha256&&p.repositorio===m.repositorio)||null;
}
function missaoVerificada(v,tag){
 if(!v||v.schema!=='jl-github-edicao-v1'||! /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(v.solicitacao||'')||!Number.isSafeInteger(v.checkpoint)||v.checkpoint<1||tag!=='jl-estado-cp-'+v.checkpoint+'-'+v.solicitacao||! /^[a-f0-9]{64}$/.test(v.checkpoint_sha256||'')||! /^[A-Za-z0-9_.-]{1,100}$/.test(v.repositorio||''))return null;
 return {checkpoint:v.checkpoint,checkpoint_sha256:v.checkpoint_sha256,solicitacao:v.solicitacao,repositorio:v.repositorio,experiencia:Number.isSafeInteger(v.experiencia_candidata)&&v.experiencia_candidata>0?v.experiencia_candidata:null,estado:v.estado};
}
function estadoAtualMemoria(){
 if(!key||!data)return {titulo:'Conecte o Jean Luc para consultar a memória real.',estado:'Desconectado'};
 const pubs=Array.isArray(reusable?.publicacoes)?reusable.publicacoes.slice().sort((a,b)=>b.checkpoint-a.checkpoint):[];
 const ultima=pubs[0]||null;
 const latest=latestPrivate;
 if(latest&&(!ultima||latest.checkpoint>=ultima.checkpoint)){
  const p=publicacaoDaMissao(latest);
  const status=p?'Publicado e verificado':latest.estado==='aguardando_revisao'?'Candidato em revisão':latest.estado==='bloqueada'?'Bloqueado':'Estado não confirmado';
  return {titulo:'Checkpoint atual: CP'+latest.checkpoint,experiencia:latest.experiencia||p?.experiencia||null,estado:status,repo:latest.repositorio,publicacao:p,ultima:ultima&&(!p||p.checkpoint<ultima.checkpoint)?ultima:null};
 }
 if(ultima)return {titulo:'Último checkpoint com publicação verificada: CP'+ultima.checkpoint,experiencia:ultima.experiencia,estado:'Publicado e verificado · consulta ao estado atual pendente',repo:ultima.repositorio,publicacao:ultima};
 return {titulo:'Checkpoint atual indisponível',estado:'Atualize a memória para verificar o estado atual.'};
}
function estadoResumoAtual(){
 const a=estadoAtualMemoria();
 if(!key||!data)return a.titulo;
 return a.titulo+(a.experiencia?' · Experiência '+a.experiencia:'')+' · '+a.estado+(reusable?' · '+reusable.competencias.length+' aprendizados regulatórios'+(operacional?' + '+operacional.competencias.length+' operacionais':''):'')+(a.ultima?' · Última publicação verificada: CP'+a.ultima.checkpoint:'');
}
const LIMITES_MEMORIA_JL=Object.freeze({competencias:120,bytes:110000,base64:160000});
const LIMITES_MEMORIA_OPERACIONAL_JL=Object.freeze({competencias:256,bytes:192000,base64:264000});
function learningCatalog(obj){
 if(!obj||obj.schema!=='jl-aprendizado-reutilizavel-v1'||obj.criadora!=='MARINA MARTINS COSTA'||!Number.isSafeInteger(obj.checkpoint)||obj.checkpoint<133||!Number.isSafeInteger(obj.execucao)||obj.publicacao_validada!==true||!Array.isArray(obj.rotas)||!['github_arquivo','github_arquivo_grande','github_projeto','local'].every(r=>obj.rotas.includes(r))||!Array.isArray(obj.competencias)||obj.competencias.length<1||obj.competencias.length>LIMITES_MEMORIA_JL.competencias)throw Error('Catálogo de aprendizado incompatível.');
 const ids=new Set();
 for(const c of obj.competencias){
  if(!c||typeof c.id!=='string'||!/^CP[0-9]+-[A-Z0-9_-]+$/.test(c.id)||ids.has(c.id)||(c.execucao!==undefined&&(!Number.isSafeInteger(c.execucao)||c.execucao<1))||!['nome','descricao','evidencia','limite'].every(k=>typeof c[k]==='string'&&c[k].length>0&&c[k].length<=1000))throw Error('Competência divergente.');
  ids.add(c.id);
 }
 if(obj.publicacoes!==undefined){
  if(!Array.isArray(obj.publicacoes)||obj.publicacoes.length<1||obj.publicacoes.length>100||!obj.publicacoes.every(publicacaoValida))throw Error('Registro de publicações inválido.');
  const unicos=new Set(obj.publicacoes.map(p=>p.solicitacao));if(unicos.size!==obj.publicacoes.length||obj.publicacoes.some(p=>p.checkpoint>obj.checkpoint))throw Error('Registro de publicações divergente.');
  const atual=obj.publicacoes.slice().sort((a,b)=>b.checkpoint-a.checkpoint)[0];
  if(atual.checkpoint!==obj.checkpoint||atual.experiencia!==obj.experiencia||atual.execucao_privada!==obj.execucao)throw Error('Publicação atual divergente.');
 }
 return obj;
}
function operationalCatalog(o){
 if(!o||o.schema!=='jl-aprendizado-operacional-v1'||o.criadora!=='MARINA MARTINS COSTA'||o.validacao!=='evidencias_operacionais_verificadas'||typeof o.revisao!=='string'||!Array.isArray(o.competencias)||o.competencias.length<1||o.competencias.length>LIMITES_MEMORIA_OPERACIONAL_JL.competencias)throw Error('Aprendizado operacional incompatível.');
 const ids=new Set();
 for(const c of o.competencias){
  if(!c||typeof c.id!=='string'||!/^OP[0-9]{8}-[A-Z0-9_-]{1,80}$/.test(c.id)||ids.has(c.id)||!['nome','descricao','evidencia','limite','diretriz'].every(k=>typeof c[k]==='string'&&c[k].length>0&&c[k].length<=(k==='diretriz'?280:1000)))throw Error('Competência operacional divergente.');
  ids.add(c.id);
 }
 return o;
}
async function refreshOperational(){
 operacional=null;
 try{
  const f=await api(operationalPath);
  if(!f||f.encoding!=='base64'||f.path!=='cloud/pwa/aprendizado_operacional.json'||typeof f.content!=='string'||f.content.length>LIMITES_MEMORIA_OPERACIONAL_JL.base64||! /^[a-f0-9]{40}$/.test(f.sha||''))throw Error('Catálogo operacional indisponível.');
  const raw=Uint8Array.from(atob(f.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
  if(raw.length>LIMITES_MEMORIA_OPERACIONAL_JL.bytes||raw.length!==f.size)throw Error('Tamanho operacional divergente.');
  const head=new TextEncoder().encode('blob '+raw.length+'\0'),buf=new Uint8Array(head.length+raw.length);buf.set(head);buf.set(raw,head.length);
  if(hexBytes(await crypto.subtle.digest('SHA-1',buf))!==f.sha||hexBytes(await crypto.subtle.digest('SHA-256',raw))!==operationalSha256)throw Error('Hash operacional divergente.');
  operacional=operationalCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));
 }catch{operacional=null;}
}
async function refreshLearning(){
 reusable=null;operacional=null;
 try{
  const f=await api(learningPath);
  if(!f||f.encoding!=='base64'||f.path!=='cloud/pwa/aprendizado.json'||typeof f.content!=='string'||f.content.length>LIMITES_MEMORIA_JL.base64||! /^[a-f0-9]{40}$/.test(f.sha||''))throw Error('Catálogo indisponível.');
  const raw=Uint8Array.from(atob(f.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
  if(raw.length>LIMITES_MEMORIA_JL.bytes||raw.length!==f.size)throw Error('Tamanho do catálogo divergente.');
  const head=new TextEncoder().encode('blob '+raw.length+'\0'),buf=new Uint8Array(head.length+raw.length);buf.set(head);buf.set(raw,head.length);
  if(hexBytes(await crypto.subtle.digest('SHA-1',buf))!==f.sha)throw Error('Hash do catálogo divergente.');
  reusable=learningCatalog(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)));
 }catch{reusable=null;}
 await refreshOperational();
 renderLearning();
}
function renderLearning(){
 const active=!!key&&!!data&&!!reusable;
 const msg=active?reusable.competencias.length+' aprendizados regulatórios até CP'+reusable.checkpoint+(operacional?' e '+operacional.competencias.length+' operacionais':' · catálogo operacional não confirmado')+' incorporados às missões. Uso automático quando pertinente; sem chamadas extras ao modelo.':key&&data?'Não foi possível confirmar o catálogo atual. Atualize a memória em Configurações.':'Conecte o núcleo para verificar os aprendizados disponíveis.';
 for(const id of ['jlMissionLearning','jlLocalLearning','jlReusableState'])txt(id,msg);
 const list=$id('jlReusableSkills');list.replaceChildren();
 if(!active)return;
 for(const c of reusable.competencias){
  const card=el('div','');card.className='statuscard';card.append(el('strong',c.nome),el('p',c.descricao),el('p','Evidência: '+c.evidencia),el('p','Limite: '+c.limite));if(Number.isSafeInteger(c.execucao)){const prova=el('a','Consultar evidência desta competência ↗');prova.href='https://github.com/'+REPO+'/actions/runs/'+c.execucao;prova.target='_blank';prova.rel='noopener noreferrer';card.append(prova);}list.append(card);
 }
 if(operacional){
  list.append(el('h3','Competências operacionais reutilizáveis em todos os projetos'));
  for(const c of operacional.competencias){const card=el('div','');card.className='statuscard';card.append(el('strong',c.nome),el('p',c.descricao),el('p','Evidência: '+c.evidencia),el('p','Limite: '+c.limite));list.append(card);}
 }
 const link=el('a','Consultar execução privada comprovada ↗');link.href='https://github.com/'+REPO+'/actions/runs/'+reusable.execucao;link.target='_blank';link.rel='noopener noreferrer';list.append(link);
}
function showLearning(){const d=$id('jlLearningDetails');if(d)d.open=true;openGuide('jlReusableState');}
$id('jlMissionLearningOpen').addEventListener('click',showLearning);
$id('jlLocalLearningOpen').addEventListener('click',showLearning);
function renderSettings(){
 const active=!!key&&!!data, locked=busy||ghBusy||!!ghRequest||!!requestId;
 txt('jlSettingsConnection',active?'Conectado — privado':'Desconectado');
 txt('jlSettingsSession',active?'Conexão autenticada ao núcleo privado. '+(ghRepos.length?ghRepos.length+' projetos carregados.':'Catálogo ainda não carregado nesta sessão.'):'Conecte sua chave restrita para trabalhar com os projetos privados.');
 txt('jlSettingsMemory',estadoResumoAtual());
 $id('jlSettingsDisconnect').disabled=!active||locked;$id('jlSettingsRefresh').disabled=!active||locked;
}
$id('jlSettingsConnect').addEventListener('click',()=>{if(key&&data){openGuide('competencias');return;}void startConnection();});
$id('jlSettingsDisconnect').addEventListener('click',()=>disconnect());
$id('jlSettingsRefresh').addEventListener('click',async()=>{if(!key||!data||busy||ghBusy||ghRequest)return;busy=true;controls();try{await refresh();}catch(e){txt('jlSettingsMemory',e.message);}finally{busy=false;controls();}});
$id('jlSettingsSkills').addEventListener('click',()=>{const d=$id('jlPrivateInfo')?.closest?.('details');if(d)d.open=true;openGuide('jlPrivateInfo');});
$id('jlSettingsUpdate').addEventListener('click',()=>{txt('jlSettingsVersionStatus','Verificando atualização pelo mecanismo oficial do PWA…');$id('updatePwa').click();});
$id('jlHistorySearch').addEventListener('input',renderMissionHistory);
function controls(){const connected=!!key&&!!data;
 renderSettings();
 ['jlRefresh','jlRunStatus','jlRunSkill','jlDisconnect'].forEach(id=>$id(id).disabled=!connected||busy);
 $id('jlConnect').disabled=busy||connected;$id('jlCheckRun').disabled=!connected||!requestId||busy;
 if(connected&&(requestId||ghRequest)){$id('jlRunStatus').disabled=true;$id('jlRunSkill').disabled=true;}
 if(typeof ghControls==='function')ghControls();if(typeof nextGuide==='function')nextGuide();
}
function disconnect(){avisoCatalogo=null;if($id('jlCreationReceipts'))$id('jlCreationReceipts').replaceChildren(el('p','Conecte-se para consultar a aplicação privada.'));document.querySelectorAll('details[data-jl-report],details.jl-relatorio-privado').forEach(e=>e.remove());historyDirty=false;historyRefreshAfterPublish=false;previewVerified=null;previewContext=null;const modal=$id('jlPreviewDialog');if(modal?.open)modal.close();reusable=null;operacional=null;resetRevision();latestPrivate=null;missionHistory=[];recoverable=[];key=null;renderMissionHistory();$id('jlRecoverSelect').replaceChildren();txt('jlHistoryStatus','Conecte-se para consultar missões privadas.');key=null;data=null;requestId=null;runId=null;busy=false;ghRequest=null;ghOperation=null;ghRepos=[];personalRepos=[];ghAccount='pessoal';ghRequestAccount='pessoal';ghRequestProject=null;if($id('jlContaGithub'))$id('jlContaGithub').value='pessoal';window.dispatchEvent(new CustomEvent('jl-catalogo-desconectado'));ghTree=null;editResult=null;ghFlow=null;ghBusy=false;clearInterval(ghTimer);ghTimer=null;resetRepoPanel();last=0;sessionStarted=0;clearInterval(timer);timer=null;
 $id('jlPrivateToken').value='';txt('jlPrivateState','Desconectado');clear('jlPrivateSkills');txt('jlPrivateInfo','Conecte-se para consultar as competências aprovadas e o checkpoint.');txt('jlHistoricalSummary','Histórico indisponível enquanto desconectado.');txt('jlPrivateRun','Nenhuma execução solicitada.');renderLearning();controls();}
async function api(path,opt={}){
 if(!officialOrigin())throw Error('Origem não autorizada; nenhuma consulta enviada.');
 if(!key||sessionExpired()){disconnect();throw Error('Sessão encerrada. Conecte novamente.');}
 if(!path.startsWith('/repos/'+REPO+'/')&&path!=='/repos/'+REPO)throw Error('Destino não permitido.');
 last=Date.now();
 const controller=typeof AbortController==='function'?new AbortController():null;const timeout=controller?setTimeout(()=>controller.abort(),20000):null;let r;try{r=await fetch(API+path,{...(controller?{signal:controller.signal}:{}),method:opt.method||'GET',headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+key,...(opt.body?{'Content-Type':'application/json'}:{})},body:opt.body?JSON.stringify(opt.body):undefined,cache:'no-store',credentials:'omit',redirect:'error'});}finally{if(timeout!==null)clearTimeout(timeout);}
 if(!r.ok){if(r.status===401){disconnect();throw Error('Sessão inválida ou expirada.');}throw Error('GitHub respondeu '+r.status+'. Confira a autorização restrita.');}
 return r.status===204?null:r.json();
}
// Interface restrita de missões locais; token permanece dentro desta sessão.
const localWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-local.yml';
window.JLLocalBridge=Object.freeze({
 dispatch:async req=>{if(!uuid(req?.id)||req.schema!=='jl-missao-local-v1'||requestId||ghRequest||busy||ghBusy||!key||!data)throw Error('Conecte a sessão privada e aguarde outras missões.');if(new TextEncoder().encode(JSON.stringify(req)).length>48000)throw Error('Missão acima do limite.');return api(localWorkflow+'/dispatches',{method:'POST',body:{ref:'main',inputs:{solicitacao:req.id,payload:JSON.stringify(req),confirmar:'LOCAL_ATE_DUAS_CHAMADAS'}}})},
 status:async id=>{if(!uuid(id))throw Error('Solicitação inválida.');try{const release=await api('/repos/'+REPO+'/releases/tags/jl-local-'+id);if(release.tag_name!==('jl-local-'+id)||typeof release.body!=='string'||release.body.length>65000)throw Error('Resultado privado divergente.');const result=JSON.parse(release.body);if(result.id!==id||result.schema!=='jl-candidato-local-v1')throw Error('Resultado privado divergente.');return {result};}catch(e){if(!String(e.message).includes('404'))throw e;}
 const runs=await api(localWorkflow+'/runs?event=workflow_dispatch&per_page=20');const matches=(runs.workflow_runs||[]).filter(r=>r.display_title==='Jean Luc Local '+id&&r.head_branch==='main');if(matches.length>1)throw Error('Execução ambígua.');let r=matches[0];if(r?.status==='completed'&&r.conclusion!=='success')return {result:{estado:'bloqueada',motivo:'Execução falhou no GitHub; nenhum arquivo foi salvo.'}};return {status:r?.status||'aguardando registro'};}
});
const pubWorkflow='/repos/'+REPO+'/actions/workflows/jean-luc-publicacao-local.yml';
window.JLLocalPublishBridge=Object.freeze({
 ready:()=>ghAccount==='pessoal'&&!!key&&!!data&&!requestId&&!ghRequest&&!busy&&!ghBusy,
 list:()=>personalRepos.map(r=>({nome:r.nome,privado:r.privado})),
 github:async input=>{if(ghAccount!=='pessoal')throw Error('Volte à conta pessoal para criar ou publicar arquivos locais.');if(!key||!data||!uuid(input?.solicitacao)||requestId||ghRequest||busy||ghBusy||!['criar','listar'].includes(input.operacao))throw Error('Conecte a sessão e aguarde as outras operações.');return api('/repos/'+REPO+'/actions/workflows/jean-luc-github.yml/dispatches',{method:'POST',body:{ref:'main',inputs:input}})},
 dispatch:async input=>{if(ghAccount!=='pessoal')throw Error('Publicação local ainda limitada à conta pessoal.');if(!key||!data||!uuid(input?.solicitacao)||requestId||ghRequest||busy||ghBusy||!['preparar','publicar'].includes(input.operacao))throw Error('Conecte a sessão e aguarde as outras operações.');return api(pubWorkflow+'/dispatches',{method:'POST',body:{ref:'main',inputs:input}})},
 status:async (id,op)=>{if(!uuid(id))throw Error('Identificador inválido.');const gh=op==='criar'||op==='listar',prefix=gh?'jl-github-':'jl-publicacao-local-',wf=gh?'/repos/'+REPO+'/actions/workflows/jean-luc-github.yml':pubWorkflow,title=gh?'Jean Luc GitHub ':'Jean Luc Publicação Local ';try{const r=await api('/repos/'+REPO+'/releases/tags/'+prefix+id);if(r.tag_name!==prefix+id||typeof r.body!=='string'||r.body.length>64000)throw Error('Resultado divergente.');return {result:JSON.parse(r.body)}}catch(e){if(!String(e.message).includes('404'))throw e}
 const runs=await api(wf+'/runs?event=workflow_dispatch&per_page=20');const a=(runs.workflow_runs||[]).filter(r=>r.display_title===title+id&&r.head_branch==='main');if(a.length>1)throw Error('Execução ambígua.');const r=a[0];if(r?.status==='completed'&&r.conclusion!=='success')return {result:{estado:'bloqueada'}};return {status:r?.status||'aguardando registro'};
 }
});
window.JLAdminBridge=Object.freeze({
 dispatch:async input=>{if(ghAccount!=='pessoal')throw Error('Administração ainda limitada à conta pessoal.');if(!key||!data||!uuid(input?.solicitacao)||requestId||ghRequest||busy||ghBusy||!['preparar','aplicar','verificar'].includes(input.operacao))throw Error('Conecte a sessão e aguarde as outras operações.');return api('/repos/'+REPO+'/actions/workflows/jean-luc-admin.yml/dispatches',{method:'POST',body:{ref:'main',inputs:input}})},
 status:async id=>{if(!uuid(id))throw Error('Identificador inválido.');const prefix='jl-admin-';try{const r=await api('/repos/'+REPO+'/releases/tags/'+prefix+id);if(r.tag_name!==prefix+id||typeof r.body!=='string'||r.body.length>64000)throw Error('Resultado administrativo divergente.');return {result:JSON.parse(r.body)}}catch(e){if(!String(e.message).includes('404'))throw e}
 const x=await api('/repos/'+REPO+'/actions/workflows/jean-luc-admin.yml/runs?event=workflow_dispatch&per_page=20');const a=(x.workflow_runs||[]).filter(r=>r.display_title==='Jean Luc Administração '+id&&r.head_branch==='main');if(a.length>1)throw Error('Execução ambígua; não repita.');const r=a[0];if(r?.status==='completed'&&r.conclusion!=='success')return {result:{estado:'bloqueada',run:r.id}};return {status:r?.status||'aguardando registro',run:r?.id};
 }
});
function endpointData(raw){if(!raw||raw.schema!=='jl-pwa-status-v1'||raw.criadora!=='MARINA MARTINS COSTA'||!Number.isSafeInteger(raw.checkpoint)||!Array.isArray(raw.competencias)||!Array.isArray(raw.operacoes)||!raw.operacoes.every(x=>ops.has(x))||raw.publicacao_automatica!==false)throw Error('Resposta do núcleo incompatível.');return raw;}
function render(){
 renderLearning();
 const a=estadoAtualMemoria(),b=$id('jlPrivateInfo');
 b.replaceChildren(el('strong',a.titulo),el('p',a.experiencia?'Experiência atual: '+a.experiencia:'Experiência atual ainda não verificada.'),el('p','Situação: '+a.estado));
 if(a.repo)b.append(el('p','Projeto: '+a.repo));
 if(a.publicacao){const l=el('a','Consultar publicação verificada ↗');l.href='https://github.com/marinamartinsquimica-beep/'+encodeURIComponent(a.publicacao.repositorio)+'/actions/runs/'+a.publicacao.execucao_publicacao;l.target='_blank';l.rel='noopener noreferrer';b.append(l);}
 if(a.ultima)b.append(el('p','Última publicação anterior verificada: CP'+a.ultima.checkpoint));
 const hist=$id('jlHistoricalSummary');hist.textContent='Arquivo histórico · CP'+data.checkpoint+' · '+data.experiencias+' experiências registradas naquela época · '+data.licoes_reutilizaveis+' habilidade(s) da base antiga. Não é o checkpoint atual.';
 const list=$id('jlPrivateSkills');list.replaceChildren();
 for(const s of data.competencias){const n=el('div','');n.className='statuscard';n.append(el('strong',String(s.nome||s.id)),el('p','Estado: '+String(s.estado)+' · Reutilização: '+String(s.transferencia)));if(typeof s.descricao==='string'&&s.descricao.trim())n.append(el('p',s.descricao));list.append(n);}
 txt('jlPrivateState','Conectado — privado');
}
async function refresh(){
 const r=await api(statusPath);
 if(!r||r.encoding!=='base64'||typeof r.content!=='string'||r.content.length>100000)throw Error('Metadados indisponíveis.');
 const decoded=Uint8Array.from(atob(r.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
 data=endpointData(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decoded)));
 await refreshLearning();
 latestPrivate=null;try{const releases=await api('/repos/'+REPO+'/releases?per_page=100');for(const x of releases){try{const v=missaoVerificada(JSON.parse(x.body),x.tag_name);if(v&&v.checkpoint>=data.checkpoint&&(!latestPrivate||v.checkpoint>latestPrivate.checkpoint))latestPrivate=v;}catch{}}}catch{}
 render();
}
// Credencial somente no gerenciador de senhas do navegador, por opção expressa.
// Não usar localStorage/sessionStorage/IndexedDB/cache para o token.
// Exigir mediação do usuário em toda recuperação e restringir ao endereço oficial.
const JL_CREDENTIAL_ID=JL_SEDE_PERFIL==='pessoal'?'marina-jean-luc-chave-restrita':'marina-jean-luc-organizacao-chave-restrita';
const JL_TOKEN_PATTERN=/^github_pat_[A-Za-z0-9_]{40,250}$/;
function jlCredentialAvailable(){
 return officialOrigin()&&typeof window.PasswordCredential==='function'&&typeof navigator.credentials?.get==='function'&&typeof navigator.credentials?.store==='function';
}
async function startConnection(){
 openGuide('competencias');
 if(key&&data)return;
 const f=$id('jlPrivateToken'),section=$id('competencias');
 // Make the result of the CTA visible immediately; never leave the operator
 // looking at the hero while the native password manager waits.
 section.hidden=false;section.scrollIntoView({behavior:'instant',block:'center'});
 f.focus({preventScroll:true});
 if(!officialOrigin()){txt('jlPrivateMessage','Use o endereço oficial para conectar com segurança.');return;}
 txt('jlPrivateMessage',f.value.trim()?'Conectando ao núcleo privado…':jlCredentialAvailable()?'Selecione a chave no gerenciador de senhas. Se não aparecer, informe-a no campo abaixo.':'Informe a chave restrita e clique em Conectar Jean Luc.');
 if(f.value.trim()||jlCredentialAvailable())await connect();
 if(!key&&!busy){section.scrollIntoView({behavior:'instant',block:'center'});f.focus({preventScroll:true});if(!$id('jlPrivateMessage').textContent)txt('jlPrivateMessage','Informe sua chave restrita e clique em Conectar Jean Luc.');}
}
function jlCredentialUi(){
 const yes=jlCredentialAvailable();$id('jlRememberWrap').hidden=!yes;
 txt('jlCredentialHint',yes?'Se já salvou, deixe a chave vazia e toque em Conectar. O navegador pode solicitar confirmação. Para remover a chave salva, use o gerenciador de senhas do navegador.':'Este navegador não oferece recuperação da chave pelo aplicativo. Use seu gerenciador de senhas para preencher a chave. O JL não salva tokens no armazenamento.');
}
async function connect(){
 if(busy||key&&data)return;
 if(!officialOrigin()){txt('jlPrivateMessage','Ambiente temporário. Nenhuma chave deve ser informada aqui. Use a origem oficial após a autorização de publicação.');$id('jlPrivateToken').value='';return;}
 const f=$id('jlPrivateToken'),saveBox=$id('jlRememberCredential');
 let v=f.value.trim(),remember=!!v&&saveBox.checked&&jlCredentialAvailable();f.value='';saveBox.checked=false;
 busy=true;controls();
 try{
  if(!v){
   if(!jlCredentialAvailable()){txt('jlPrivateMessage','Preencha a chave restrita ou cole do gerenciador de senhas.');return;}
   let c;
   const credAbort=typeof AbortController==='function'?new AbortController():null;
   let credTimer;
   try{
    const query=navigator.credentials.get({password:true,mediation:'required',...(credAbort?{signal:credAbort.signal}:{})});
    c=await Promise.race([query,new Promise(resolve=>{credTimer=setTimeout(()=>{credAbort?.abort();resolve(null);},20000)})]);
   }catch{txt('jlPrivateMessage','Não foi possível abrir a chave salva. Informe a chave manualmente ou use o gerenciador de senhas.');return;}
   finally{clearTimeout(credTimer);}
   if(!c){txt('jlPrivateMessage','Nenhuma chave selecionada. Informe a sua chave restrita se ainda não a salvou.');return;}
   if(c.type!=='password'||c.id!==JL_CREDENTIAL_ID||typeof c.password!=='string'){txt('jlPrivateMessage','Selecione somente a credencial Jean Luc. Nenhuma tentativa de conexão foi realizada.');return;}
   v=c.password;remember=false;c=null;
  }
  if(!JL_TOKEN_PATTERN.test(v)){txt('jlPrivateMessage','Use um token fine-grained do GitHub, não o token clássico.');return;}
  key=v;last=Date.now();sessionStarted=last;
  const repo=await api('/repos/'+REPO);if(!validCore(repo))throw Error('Repositório privado divergente.');
  await refresh();txt('jlPrivateMessage','Conexão autenticada. A chave permanece apenas nesta sessão do Jean Luc.');
  if(remember&&jlCredentialAvailable()&&key===v&&data){
   try{await navigator.credentials.store(new window.PasswordCredential({id:JL_CREDENTIAL_ID,password:v,name:'Jean Luc — chave restrita'}));txt('jlPrivateMessage','Conexão autenticada. Solicitação de salvamento enviada ao gerenciador de senhas. Confirme no navegador se ele perguntar.');}
   catch{txt('jlPrivateMessage','Conexão autenticada. O navegador não confirmou o salvamento; use seu gerenciador de senhas.');}
  }
 }catch(e){disconnect();txt('jlPrivateMessage',e.message||'Conexão indisponível.');}
 finally{v='';busy=false;controls();if(key&&data){renderHistory();resumePending();}}
}
jlCredentialUi();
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
 if($id('jlNextStep')){$id('jlNextStep').hidden=true;$id('jlNextStep').replaceChildren();}
 $id('jlProjectSummary').hidden=true;
 for(const id of ['jlRepoSelect','jlRepoFile']){$id(id).replaceChildren(el('option',id==='jlRepoSelect'?'Liste os repositórios':'Selecione um projeto'));$id(id).firstChild.value='';}
 txt('jlRepoInfo','Nenhum projeto inspecionado.');txt('jlRepoFileInfo','Nenhum arquivo selecionado.');txt('jlRepoRun','Nenhuma operação solicitada.');txt('jlRepoState','Aguardando conexão');txt('jlRepoMessage','');editResult=null;txt('jlEditInfo','Aguardando o resultado. As opções de teste aparecerão quando houver um candidato.');txt('jlEditDiff','');clear('jlEditDownload');$id('jlEditReport').value='';
}
function ghControls(){
 const active=!!key&&!!data&&!busy&&!ghBusy&&!requestId;
 for(const b of document.querySelectorAll?.('[data-jl-reopen]')||[])b.disabled=!active||!!ghRequest;
 $id('jlRepoList').disabled=!active||!!ghRequest;
 $id('jlContaGithub').disabled=!active||!!ghRequest;
 $id('jlOpenLocalProject').disabled=!!ghRequest||ghBusy||busy;
 $id('jlRepoSelect').disabled=!active||!!ghRequest||$id('jlRepoSelect').children.length<=1;
 $id('jlRepoOpen').disabled=!active||!!ghRequest||!$id('jlRepoSelect').value;
 $id('jlRepoFile').disabled=!active||!!ghRequest||!ghTree;
 $id('jlRepoRead').disabled=!active||!!ghRequest||!ghTree||!$id('jlRepoFile').value;
 $id('jlRepoCreate').disabled=!active||!!ghRequest||ghAccount==='organizacao';
 $id('jlRepoCheck').disabled=!active||!ghRequest;
 window.JLPedido?.sincronizar('github',!!ghRequest||ghBusy||busy);
 $id('jlEditPropose').disabled=!!window.JLPedido?.pendente('github')||!active||!!ghRequest||!ghTree||!$id('jlEditGoal').value.trim()||(((!revisionContext&&$id('jlManualFile').checked)||ghTree?.automelhoria)&&!$id('jlRepoFile').value);
 $id('jlDecisionActions').hidden=!editResult;$id('jlDiffDetails').hidden=!editResult;$id('jlImportReport').hidden=!editResult||!!trial?.manifest;
 $id('jlEditReport').disabled=!active||!!ghRequest||!editResult;
 const hasReport=!!$id('jlEditReport').files?.length,autoBlocked=editResult?.validacao_integrada?.estado==='reprovada'||editResult?.validacao_integrada?.estado==='bloqueada',approved=!!internalReport?.criterios?.length&&internalReport.criterios.every(x=>x.estado==='APROVADO');
 const special=editResult?.repositorio?.toLowerCase()==='radar-regulatorio';
 $id('jlEditApply').hidden=!!trial?.manifest;$id('jlRequestCorrection').hidden=!!trial?.manifest;$id('jlEditApply').disabled=!active||!!ghRequest||!editResult||special||autoBlocked||(!hasReport&&!approved);
 $id('jlApprovalSummary').hidden=!editResult||!!trial?.manifest;
 if(editResult){
  const failed=!!internalReport?.criterios?.some(x=>x.estado==='REPROVADO');
  txt('jlOperationalState',approved?'Aprovada por você.':failed?'Reprovada — solicite correção.':hasReport?'Relatório recebido; ainda não validado.':'Aguardando conclusão e registro dos testes.');
  txt('jlApplicationState',autoBlocked?'Os testes automáticos não foram aprovados. Solicite correção.':special?'Este projeto exige um processo seletivo próprio. A aplicação genérica está indisponível.':!active||ghRequest?'Aguardando conexão ou conclusão da operação.':approved?'Disponível mediante sua autorização expressa. Será feito em ramo separado.':hasReport?'Valide o relatório antes de aplicar em ramo separado.':'Disponível somente depois que todos os critérios forem aprovados.');
  txt('jlPublicationState','Não solicitada. A publicação definitiva é uma autorização distinta para o projeto e a versão selecionados.');
  txt('jlEditApply',hasReport&&!approved?'Validar relatório e autorizar aplicação':'Autorizar aplicação em teste');
 }
 if($id('jlSuggestFile'))$id('jlSuggestFile').disabled=!active||!!ghRequest||!ghTree;
 if($id('jlRecoverReview')){$id('jlRecoverReview').disabled=!active||!!ghRequest;$id('jlRecoverOpen').disabled=!active||!!ghRequest||!$id('jlRecoverSelect').value;}
}
function repoOption(name,label){const e=el('option',label);e.value=name;return e;}
function showProjectSummary(r){
 const box=$id('jlProjectSummary');if(!box)return;box.replaceChildren();box.hidden=false;
 const summary=r?.resumo_projeto;
 if(!summary||summary.schema!=='jl-resumo-projeto-v1'){box.append(el('strong','Resumo do projeto'),el('p','O núcleo anterior ainda não fornece resumo documental.'));return;}
 box.append(el('strong','Resumo do projeto'),el('p',String(summary.descricao||'').slice(0,850)),el('p',summary.fonte==='readme'?'Fonte: '+String(summary.documento):'Fonte: inventário de arquivos (sem descrição documentada).'));
 if(Array.isArray(summary.tipos))box.append(el('p','Arquivos: '+summary.tipos.map(x=>String(x.tipo)+' '+Number(x.quantidade)).join(' · ')));
 if(Array.isArray(summary.recursos)&&summary.recursos.length)box.append(el('p','Recursos identificados: '+summary.recursos.join(', ')));
 if(summary.inventario_parcial)box.append(el('p','Inventário parcial.'));
}
function renderProjectRules(report){
 const card=$id('jlDiscoveredRules'),box=$id('jlDiscoveredRulesBody');if(!card||!box)return;box.replaceChildren();card.hidden=true;
 if(!report||report.schema!=='jl-regras-projeto-v1'||report.inferencia!==false||report.executou_codigo!==false)return;
 card.hidden=false;
 box.append(el('p','Regras extraídas da revisão selecionada. Evidências não substituem sua solicitação; testes precisam ser executados.'));
 const identities=Array.isArray(report.identidades)?report.identidades.slice(0,12):[],seen=new Set();
 for(const item of identities){
  if(!Array.isArray(item.campos)||!item.campos.length||item.campos.length>6)continue;
  const key=item.campos.map(x=>String(x).slice(0,40)).join(' + ');if(seen.has(key))continue;seen.add(key);
  box.append(el('strong','Identidade dos registros: '+key+(item.estado==='corroborada'?' · corroborada':' · evidência parcial')));
  const sources=[...(Array.isArray(item.documentacao)?item.documentacao.slice(0,1):[]),item.implementacao,...(Array.isArray(item.testes)?item.testes.slice(0,1):[])].filter(Boolean);
  for(const src of sources)box.append(el('p',String(src.caminho).slice(0,240)+' · linha '+Number(src.linha)+' — '+String(src.trecho).slice(0,360)));
 }
 const rules=Array.isArray(report.regras_documentais)?report.regras_documentais.slice(0,6):[];
 for(const x of rules){const e=x?.evidencia;if(e)box.append(el('p',(x.relacao_pedido==='relacionada_para_revisao'?'Revisar conforme o pedido: ':'Regra existente: ')+String(e.trecho).slice(0,360)+' ('+String(e.caminho).slice(0,240)+':'+Number(e.linha)+')'));}
 if(!identities.length&&!rules.length)box.append(el('p','Não foram encontradas evidências suficientes para determinar as regras do projeto.'));
 card.open=true;
}
function resumoReparoEstrutural(r){
 if(r?.schema!=='jl-reparo-dirigido-v1'||r.modelo!==false||r.groq!==false)return '';
 const loc=Array.isArray(r.locais)?r.locais.slice(0,5):[];
 if(!loc.length)return ' Nenhum ponto numérico corroborado neste escopo.';
 const where=loc.map(x=>String(x.arquivo).slice(0,160)+':'+Number(x.linha)).join(', ');
 const fail=r.melhor_hipotese_reprovada?.reprovados;
 return ' Localizou a lógica: '+where+'. '+(Array.isArray(fail)&&fail.length?'Melhor tentativa ainda reprova: '+fail.slice(0,8).join(', ')+'. ':'')+'A homologação integral permanece obrigatória.';
}
function resumoEquivalenciaPedido(r){
 if(r?.schema!=='jl-equivalencia-pedido-v1'||r.modelo!==false)return '';
 if(r.estado==='comprovada'){
  const fix=Array.isArray(r.correcoes_tipograficas)?r.correcoes_tipograficas.slice(0,2):[];
  return ' Pedido equivalente a um já testado; critérios preservados.'+(fix.length?' Termos conferidos no projeto: '+fix.map(x=>String(x.enviado).slice(0,40)+' → '+String(x.corroborado).slice(0,40)).join(', ')+'.':'');
 }
 return ' O resultado novo solicitado ainda não está comprovado pelas expectativas disponíveis. Nenhuma alteração foi realizada.';
}
function resumoContratoDescoberto(r){
 if(r?.schema!=='jl-contrato-descoberto-v1'||r.modelo!==false||r.executou_codigo!==false||!Number.isSafeInteger(r.assertivas_extraidas)||r.assertivas_extraidas<0)return '';
 const total=Number.isSafeInteger(r.total_testes_lidos)?r.total_testes_lidos:0;
 const inc=Number.isSafeInteger(r.testes_nao_interpretados)?r.testes_nao_interpretados:0;
 const o=Array.isArray(r.oportunidades)?r.oportunidades.filter(x=>x.resultado?.estado==='hipotese_validada_nos_casos').length:0;
 const conflicts=Array.isArray(r.conflitos)?r.conflitos.length:0;
 return ' Contrato descoberto no código: '+r.assertivas_extraidas+' expectativas explícitas; '+total+' testes localizados, '+inc+' fora do formato interpretado.'+(o?' '+o+' hipótese(s) de correção numérica, sem aplicar.':'')+(conflicts?' '+conflicts+' conflito(s) de expectativas.':'')+' As regras existentes não substituem o resultado novo solicitado.';
}
function resumoCenariosContrastantes(r){
 if(r?.schema!=='jl-cenarios-contrastantes-v1'||r.executou_codigo!==false||r.modelo_externo!==false||!Array.isArray(r.modelos))return '';
 const n=r.modelos.reduce((a,m)=>a+(Array.isArray(m.cenarios_contrastantes)?m.cenarios_contrastantes.length:0),0);
 const t=r.modelos.reduce((a,m)=>a+(Array.isArray(m.testes_regressao_gerados)?m.testes_regressao_gerados.length:0),0);
 return n?' '+n+' cenário(s) de alternativas e '+t+' teste(s) adicionais derivados das regras existentes. Nenhuma alternativa foi aprovada automaticamente.':'';
}
function validarFeedbackOpcoes(r,p){
 const m=r?.previa_opcoes,z=m?.plano;
 if(!p||p.schema!=='jl-feedback-opcoes-v1'||!z||p.repo!==r.repositorio||p.commit!==r.commit_original||p.solicitacao_origem!==r.solicitacao||p.plano_sha256!==m.plano_sha256||!Array.isArray(p.decisoes)||p.decisoes.length<1||p.decisoes.length>12)return false;
 const seen=new Set();
 return p.decisoes.every(d=>{const c=z.cenarios.find(c=>c.id===d.cenario);if(!c||seen.has(d.cenario)||typeof d.observacao!=='string'||d.observacao.length>500||!(d.opcao==='nenhuma'||c.opcoes.some(o=>o.id===d.opcao)))return false;seen.add(d.cenario);return true;});
}
function montarResumoCuradoria(plan,el){
 const c=plan?.curadoria,box=el('div','');if(!c||!Number.isSafeInteger(c.total_origem)||!Number.isSafeInteger(c.total_apresentados)||c.total_apresentados!==plan.cenarios.length||c.total_origem<c.total_apresentados)return box;
 box.className='jl-option-curadoria';
 box.append(el('p',c.total_apresentados+' situações de decisão distintas, selecionadas entre '+c.total_origem+' variações. As demais continuam no relatório técnico, sem exigir a mesma decisão repetida.'));
 if(Number.isSafeInteger(c.distintos_nao_apresentados)&&c.distintos_nao_apresentados>0)box.append(el('p',c.distintos_nao_apresentados+' decisões distintas adicionais não exibidas nesta rodada de revisão; permanecem pendentes no relatório.'));
 box.append(el('p',String(c.regressoes_total)+' expectativas anteriores mantidas como controles: nenhuma pode ser descartada automaticamente.'));
 const guards=Array.isArray(c.regressoes_preservadas)?c.regressoes_preservadas:[];
 if(guards.length){const details=el('details','');details.append(el('summary','Controles de preservação (sem voto)'));for(const g of guards.slice(0,12)){details.append(el('p',String(g.campo)+' = '+String(g.esperado)+' · '+String(g.arquivo||g.arquivo_modelo)+(g.linha?' linha '+g.linha:'')+' · todas as hipóteses mantêm a expectativa na projeção. Teste integral ainda obrigatório.'));}box.append(details);}
 return box;
}
function montarQuadroOpcoes(cenarios,el){
 const eligible=[],rows=[],rounds=[];
 for(const [i,c] of cenarios.entries()){
  if(!/^[a-f0-9]{20}$/.test(c.id||'')||!Array.isArray(c.opcoes)||c.opcoes.length<2||c.opcoes.length>8)continue;
  eligible.push({i,c});
 }
 const root=el('div','');root.className='jl-option-quadros';
 const fmt=v=>v==null?'—':typeof v==='number'?v.toLocaleString('pt-BR'):String(v).slice(0,250);
 const desc=v=>Object.entries(v||{}).map(([k,n])=>k+': '+fmt(n)).join(' · ');
 const bar=el('div','');bar.className='jl-option-roundnav';
 const prev=el('button','← Rodada anterior');prev.type='button';prev.className='secondary';
 const position=el('strong','');position.setAttribute('aria-live','polite');
 const next=el('button','Próximos 3 cenários →');next.type='button';next.className='secondary';
 bar.append(prev,position,next);root.append(bar);
 for(let offset=0;offset<eligible.length;offset+=3){
  const batch=eligible.slice(offset,offset+3),groups=new Map();
  const round=el('div','');round.className='jl-option-round';round.hidden=offset!==0;
  for(const {i,c} of batch){
   const v=c.visual;
   const visual=!!(v&&Array.isArray(v.colunas)&&v.colunas.length>=2&&v.colunas.length<=24&&c.opcoes.every(o=>Array.isArray(v.linhas?.[o.id])&&v.linhas[o.id].length===v.colunas.length));
   const key=visual?JSON.stringify(v.colunas.map(x=>[x.campo,x.rotulo])):'generico';
   if(!groups.has(key))groups.set(key,{visual,cols:visual?v.colunas:[{rotulo:'Entradas',campo:'entradas'},{rotulo:'Resultado previsto',campo:'resultados'}],items:[]});
   groups.get(key).items.push({i,c});
  }
  for(const g of groups.values()){
   const heading=el('h3',g.visual?'Resultado da conferência · comparação':'Resultados previstos · comparação');heading.className='jl-option-table-title';round.append(heading);
   const wrap=el('div','');wrap.className='jl-option-scroll';const table=el('table','');table.className='jl-option-table';
  for(const {i,c} of g.items){
   const v=c.visual,body=el('tbody','');body.className='jl-option-group';const heading=el('tr','');heading.className='jl-option-grouphead';
   const title=el('th','');title.colSpan=g.cols.length+1;title.scope='rowgroup';
   title.append(el('strong','Cenário '+(i+1)));
   const inputsText=g.visual?g.cols.filter(x=>Object.prototype.hasOwnProperty.call(c.entradas||{},x.campo)&&Number(c.entradas[x.campo])>0).map(x=>x.rotulo.replace(/\s*\(cx\)$/,'')+': '+fmt(c.entradas[x.campo])).join(' · '):desc(c.entradas);
   if(inputsText)title.append(el('span',' — '+inputsText));
   if(c.curadoria&&Array.isArray(c.curadoria.fontes_ativas)){
    const ls=c.curadoria.fontes_ativas.map(k=>g.cols.find(x=>x.campo===k)?.rotulo?.replace(/\s*\(cx\)$/,'')||k);
    title.append(el('small',' • O que está em avaliação: '+ls.join(' + ')+'; demais fontes ausentes.'));
    if(c.curadoria.quantidade_equivalentes>1)title.append(el('small',' • '+c.curadoria.quantidade_equivalentes+' variações representadas por este cenário.'));
   }
   if(g.visual)title.append(el('small',' • '+(v.saldo_tipo==='teste_existente'?'Saldo do teste':'Saldo simulado')+': '+fmt(v.saldo)));
   if(c.evidencia_existente){const e=c.evidencia_existente;const w=el('small',' • Regra anterior: '+fmt(e.esperado)+' em '+String(e.campo||'').slice(0,60));w.className='jl-option-warning';title.append(w);}
   heading.append(title);body.append(heading);
   const colhead=el('tr','');colhead.className='jl-option-colhead';
   const first=el('th','Escolha');first.scope='col';first.className='jl-option-pin';colhead.append(first);
   for(const col of g.cols){const th=el('th',String(col.rotulo).slice(0,120));th.scope='col';colhead.append(th);}
   body.append(colhead);

   const cells=g.visual?c.opcoes.map(o=>v.linhas[o.id]):c.opcoes.map(o=>[desc(c.entradas),desc(o.resultados)]);
   const fi=g.cols.findIndex(x=>g.visual&&x.campo===v.campo_falta);
   const inputs=[];
   for(const [j,o] of c.opcoes.entries()){
    const vals=cells[j],tr=el('tr','');tr.className=fi>=0?(Number(vals[fi])>0?'jl-option-falta':'jl-option-ok'):'';
    const pick=el('td','');pick.className='jl-option-pin';const lab=el('label','');lab.className='jl-option-choice';
    const input=el('input','');input.type='radio';input.name='jl-option-'+c.id;input.value=o.id;inputs.push(input);
    input.setAttribute('aria-label','Cenário '+(i+1)+' opção '+String.fromCharCode(65+j));
    lab.append(input,el('strong','Cenário '+(i+1)+' · '+String.fromCharCode(65+j)+' '+(j===0?'Atual':'Alternativa')));
    const meaning=el('small',String(o.rotulo||'').slice(0,150));lab.append(meaning);
    const previous=c.evidencia_existente;
    const diverge=previous&&Object.prototype.hasOwnProperty.call(o.resultados||{},previous.campo)&&o.resultados[previous.campo]!==previous.esperado;
    if(diverge||(o.id!=='vigente'&&Object.values(o.conflitos_por_estrategia||{}).flat().length)){const warn=el('small',diverge?'Diverge deste teste anterior':'Outros testes precisam revisão');warn.className='jl-option-warning';lab.append(warn);}
    pick.append(lab);tr.append(pick);
    for(const [k,n] of vals.entries()){
     const td=el('td',fmt(n));if(typeof n==='number')td.className='jl-option-num';
     if(j>0&&n!==cells[0][k])td.className+=' jl-option-changed';
     if(k===fi&&Number(n)>0)td.className+=' jl-option-falta-val';
     tr.append(td);
    }
    body.append(tr);
   }
   const foot=el('tr','');foot.className='jl-option-foot';const fc=el('td','');fc.colSpan=g.cols.length+1;
   const controls=el('div','');controls.className='jl-option-controls';
   for(const [id,labelText] of [['nenhuma','Nenhuma opção atende'],['adiar','Ainda não decidi']]){
    const label=el('label','');const input=el('input','');input.type='radio';input.name='jl-option-'+c.id;input.value=id;inputs.push(input);label.append(input,el('span',labelText));controls.append(label);
   }
   const details=el('details','');details.append(el('summary','Observação (opcional)'));const obs=el('textarea','');obs.maxLength=500;obs.placeholder='O que precisa mudar?';obs.setAttribute('aria-label','Observação cenário '+(i+1));details.append(obs);controls.append(details);fc.append(controls);foot.append(fc);body.append(foot);
   table.append(body);rows.push({c,inputs,obs});
  }
   wrap.append(table);round.append(wrap);
  }
  rounds.push(round);root.append(round);
 }
 let current=0;
 function switchRound(index){
  if(index<0||index>=rounds.length)return;
  current=index;rounds.forEach((r,i)=>r.hidden=i!==current);
  const first=eligible[current*3]?.i+1,last=eligible[Math.min(current*3+2,eligible.length-1)]?.i+1;
  position.textContent='Rodada '+(current+1)+' de '+rounds.length+' · Cenários '+first+' a '+last;
  prev.disabled=current===0;next.disabled=current>=rounds.length-1;
 }
 prev.addEventListener('click',()=>switchRound(current-1));next.addEventListener('click',()=>switchRound(current+1));
 if(rounds.length){switchRound(0);bar.hidden=rounds.length===1;}else bar.hidden=true;
 return {root,rows};
}
function mostrarOpcoesPrivadas(r,tag){
 const p=r?.previa_opcoes;
 if(p?.tipo!=='opcoes_de_regra_isoladas'||p.arquivo!=='PREVIA_OPCOES.html'||p.publicacao!==false||p.aplicacao!==false||! /^[a-f0-9]{64}$/.test(p.sha256||'')||! /^[a-f0-9]{64}$/.test(p.plano_sha256||'')||! /^jl-estado-cp-[0-9]+-[a-f0-9-]{36}$/.test(tag)||!Number.isSafeInteger(p.bytes)||p.bytes<1||p.bytes>2*1024*1024||!Array.isArray(p.plano?.cenarios)||p.plano.cenarios.length<1||p.plano.cenarios.length>12)return false;
 const box=$id('jlEditDownload');const panel=el('section','');panel.className='jl-option-panel';
 panel.append(el('h3','Avaliação de alternativas'),el('p','Compare situações distintas, até três por rodada. Use Próximos 3 cenários para continuar; suas escolhas permanecem marcadas. Escolha uma opção por cenário, rejeite todas ou deixe para depois. Diferenças da regra atual aparecem destacadas. Registre as decisões aqui; sem alterar ou publicar código.'));
 const count=el('p','0 de '+p.plano.cenarios.length+' cenários avaliados');const btn=el('button','Aprovar escolhas e continuar');btn.type='button';btn.className='primary';btn.disabled=true;const msg=el('p','');
 const quadro=montarQuadroOpcoes(p.plano.cenarios,el),rows=quadro.rows;panel.append(montarResumoCuradoria(p.plano,el),quadro.root);
 const payload=()=>({schema:'jl-feedback-opcoes-v1',repo:r.repositorio,commit:r.commit_original,solicitacao_origem:r.solicitacao,plano_sha256:p.plano_sha256,decisoes:rows.flatMap(({c,inputs,obs})=>{const k=inputs.find(x=>x.checked);return k&&k.value!=='adiar'?[{cenario:c.id,opcao:k.value,observacao:obs.value.trim()}]:[];})});
 const update=()=>{const d=payload();count.textContent=d.decisoes.length+' de '+rows.length+' cenários avaliados';btn.disabled=!validarFeedbackOpcoes(r,d);};
 quadro.root.addEventListener('change',update);quadro.root.addEventListener('input',update);
 async function submit(decisions){
  if(!validarFeedbackOpcoes(r,decisions)||ghRequest||ghBusy)return;
  if(!ghTree||ghTree.repositorio!==r.repositorio||ghTree.commit!==r.commit_original||ownerOf(r)!==expectedOwner(ghAccount)){msg.textContent='Inspecione a mesma revisão do projeto e reabra esta missão.';return;}
  const goal=r.pedido?.objetivo,criteria=r.pedido?.criterios;
  if(typeof goal!=='string'||typeof criteria!=='string'||goal.length>2000||criteria.length>2000){msg.textContent='Pedido original indisponível.';return;}

  btn.disabled=true;return ghDispatch('propor',{repositorio:r.repositorio,commit:r.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:goal,criterios:criteria,modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',release:tag,aprovacao:p.plano_sha256,relatorio:JSON.stringify(decisions)});
 }
 btn.addEventListener('click',()=>submit(payload()));
 panel.append(count,btn,msg);
 const offline=el('details','');offline.append(el('summary','Opção offline (não obrigatória)'));const a=el('a','Baixar arquivo temporário ↗');a.href='https://github.com/'+REPO+'/releases/download/'+encodeURIComponent(tag)+'/PREVIA_OPCOES.html';a.target='_blank';a.rel='noopener noreferrer';offline.append(a,el('p','Você pode importar as decisões feitas fora do JL.'));const file=el('input','');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Carregar decisões sobre as alternativas');offline.append(file);const fileBtn=el('button','Registrar relatório externo');fileBtn.type='button';fileBtn.disabled=true;offline.append(fileBtn);let imported=null;file.addEventListener('change',async()=>{imported=null;fileBtn.disabled=true;const f=file.files?.[0];if(!f||f.size>12000){msg.textContent='Selecione um relatório de decisões válido.';return;}try{const d=JSON.parse(await f.text());if(!validarFeedbackOpcoes(r,d))throw Error('As decisões são de outra versão ou missão.');imported=d;fileBtn.disabled=false;msg.textContent=d.decisoes.length+' cenário(s) prontos para registrar.';}catch(e){msg.textContent=e.message||'Relatório inválido.';}});fileBtn.addEventListener('click',()=>submit(imported));panel.append(offline);box.append(panel);update();return true;
}


// Recover only project-specific criteria; protected rules are always added by merge.
function criteriosContinuidade(raw){
 const automaticas=[...window.JLPermanentRules.FIXAS,...window.JLPermanentRules.carregar()];
 const normal=x=>String(x).trim().replace(/^[-•]\s*/,'');
 const remove=new Set(automaticas.map(normal));
 // Old releases may store exact fragments created by the former sentence splitter.
 // Exclude only exact matches, never approximate matches or a user's distinct rule.
 for(const rule of automaticas)for(const part of splitCriteria(rule,''))remove.add(normal(part));
 let lines=String(raw||'').split(/\r?\n/).map(normal).filter(Boolean);
 return [...new Set(lines.filter(x=>!remove.has(x)))].join('\n');
}
function escopoContinuidade(r,tag){
 return uuid(r.solicitacao)&&Number.isSafeInteger(r.checkpoint)&&/^[a-f0-9]{64}$/.test(r.checkpoint_sha256||'')&&tag==='jl-estado-cp-'+r.checkpoint+'-'+r.solicitacao&&ownerOf(r)===expectedOwner(ghAccount)&&typeof r.pedido?.objetivo==='string'&&typeof r.pedido?.criterios==='string';
}
async function enviarConciliacao(r,tag,schema,status,button){
 if(ghRequest||ghBusy||busy||!key||!data)return;
 if(!escopoContinuidade(r,tag)){status.textContent='Identidade da missão não confirmada. Reabra o checkpoint.';return;}
 const approve=['jl-aprovar-conciliacao-v1','jl-finalizar-validacao-v1'].includes(schema);
 const criteria=criteriosContinuidade(r.pedido.criterios);
 if(criteria.length>1200){status.textContent='As regras específicas excedem o limite. Reformule o pedido sem perder as decisões.';return;}
 // This continues the privately approved work; it is not another business decision.
 if(schema==='jl-aprovar-conciliacao-v1'&&!await central('Confirmar conciliação','Confirmar expectativas do teste anterior?',{confirm:true,action:'Preparar candidato'}))return;
 ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
 button.disabled=true;
 const payload={schema,solicitacao_origem:r.solicitacao,checkpoint_sha256:r.checkpoint_sha256,...(approve?{reconciliacao_sha256:r.reconciliacao_sha256}:{})};
 return ghDispatch('propor',{repositorio:r.repositorio,commit:r.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:r.pedido.objetivo,criterios:criteria,modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',release:tag,aprovacao:r.checkpoint_sha256,relatorio:JSON.stringify(payload)});
}
async function abrirPreviaConciliacao(r,selection=null){
 const html=await lerPreviaPrivada(r);mostrarPreviaInterna(html,r,selection);
}
function reformularConciliacao(r){
 ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
 const sel=$id('jlRepoSelect');if(sel&&![...sel.children].some(x=>x.value===r.repositorio))sel.append(repoOption(r.repositorio,r.repositorio));if(sel)sel.value=r.repositorio;
 window.JLPedido?.limpar('github');$id('jlEditGoal').value=r.pedido.objetivo;$id('jlEditCriteria').value=criteriosContinuidade(r.pedido.criterios);
 txt('jlRepoMessage','Decisões anteriores preservadas no histórico; descreva o que precisa mudar.');openGuide('jlEditGoal');controls();
}
function compararCampos(a,b){
 if(!a||!b||typeof a!=='object'||typeof b!=='object')return false;
 const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&a[k]===b[k]);
}
function visualCenarioAprovado(r,d){
 const strategy=r.reconciliacao?.estrategia,models=r.analise_projeto?.cenarios_contrastantes?.modelos||[];
 const matches=models.filter(m=>m.arquivo===d.arquivo&&m.funcao===d.funcao&&m.sha256_fonte===d.sha256_fonte).flatMap(m=>Array.isArray(m.cenarios_contrastantes)?m.cenarios_contrastantes:[]).filter(c=>compararCampos(c.entradas,d.entradas)&&compararCampos(c.resultados_possiveis?.[strategy],d.resultado_confirmado_usuario));
 if(matches.length!==1)return null;const c=matches[0],v=c.apresentacao;
 if(!v||!Array.isArray(v.colunas)||v.colunas.length<2||v.colunas.length>24)return null;
 const antes=v.linhas?.vigente,depois=v.linhas?.[strategy];
 if(!Array.isArray(antes)||!Array.isArray(depois)||antes.length!==v.colunas.length||depois.length!==v.colunas.length)return null;
 if(!Object.entries(d.resultado_confirmado_usuario||{}).every(([k,n])=>{const j=v.colunas.findIndex(x=>x.campo===k);return j>=0&&depois[j]===n;}))return null;
 return {v,antes,depois};
}
function tituloCampoCenario(k,cols=[]){
 const c=cols.find(x=>x.campo===k);return c?String(c.rotulo):String(k).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/_/g,' ').replace(/^./,x=>x.toUpperCase());
}
function montarCenariosAprovados(r,E=el){
 const root=E('section','');root.className='jl-option-panel jl-review-scenarios';
 const fb=r.feedback_opcoes?.decisoes||[];
 root.append(E('h3','Cenários que você aprovou'),E('p','Compare as entradas, o resultado anterior e a escolha registrada. São dados de teste, não estoque de produção. As decisões já registradas não precisam ser refeitas.'));
 const cases=Array.isArray(fb)?fb.filter(d=>d.resultado_confirmado_usuario&&typeof d.entradas==='object'):[];if(!cases.length){root.append(E('p','Nenhum cenário confirmado disponível.'));return root;}
 const boards=[],nav=E('div','');nav.className='jl-option-roundnav';let index=0;
 const prev=E('button','← Anteriores');prev.type='button';prev.className='secondary';const pos=E('strong','');const next=E('button','Próximos 3 →');next.type='button';next.className='secondary';
 nav.append(prev,pos,next);if(cases.length>3)root.append(nav);
 const fmt=x=>x===null||x===undefined?'—':typeof x==='number'?x.toLocaleString('pt-BR'):String(x).slice(0,160);
 for(let start=0;start<cases.length;start+=3){
  const page=E('div','');page.hidden=start!==0;boards.push(page);root.append(page);
  for(const [offset,d] of cases.slice(start,start+3).entries()){
   const card=E('div','');card.className='jl-option-scenario';
   const found=visualCenarioAprovado(r,d),cols=found?.v.colunas||[];
   card.append(E('h4','Cenário '+(start+offset+1)+' · aprovado'),E('p',Object.entries(d.entradas).map(([k,x])=>tituloCampoCenario(k,cols)+': '+fmt(x)).join(' · ')));
   const wrap=E('div','');wrap.className='jl-option-scroll';const table=E('table','');table.className='jl-review-table';const head=E('tr','');
   if(found){for(const v of ['Resultado',...cols.map(x=>x.rotulo)])head.append(E('th',String(v)));table.append(head);
     if(found.v.saldo_tipo==='simulado')card.append(E('p','Saldo fictício usado na comparação: '+fmt(found.v.saldo)+'.'));
     else if(found.v.saldo_tipo==='teste_existente')card.append(E('p','Saldo do teste existente: '+fmt(found.v.saldo)+'.'));
     for(const [title,row] of [['Antes',found.antes],['Sua escolha aprovada',found.depois]]){const tr=E('tr','');if(title!=='Antes')tr.className='jl-review-approved';tr.append(E('th',title));for(const val of row)tr.append(E('td',fmt(val)));table.append(tr);}
   }else{
     for(const title of ['Campo','Antes (se registrado)','Sua escolha aprovada'])head.append(E('th',title));table.append(head);
     for(const [k,val] of Object.entries(d.resultado_confirmado_usuario)){const tr=E('tr','');tr.className='jl-review-approved';tr.append(E('th',tituloCampoCenario(k)),E('td',d.regra_anterior?.campo===k?fmt(d.regra_anterior.esperado):'Não registrado'),E('td',fmt(val)));table.append(tr);}
   }
   wrap.append(table);card.append(wrap);if(d.observacao)card.append(E('p','Sua observação: '+String(d.observacao).slice(0,500)));page.append(card);
  }
 }
 function update(){boards.forEach((b,i)=>b.hidden=i!==index);pos.textContent='Cenários '+(index*3+1)+' a '+Math.min(index*3+3,cases.length)+' de '+cases.length;prev.disabled=index===0;next.disabled=index===boards.length-1;}
 prev.addEventListener('click',()=>{if(index>0)index--;update();});next.addEventListener('click',()=>{if(index<boards.length-1)index++;update();});update();return root;
}
function rotuloImpacto(r,x){
 const model=r.analise_projeto?.cenarios_contrastantes?.modelos?.find(m=>m.arquivo===r.continuidade_feedback?.grupos?.[0]?.arquivo);
 const v=model?.cenarios_contrastantes?.find(c=>Array.isArray(c.apresentacao?.colunas))?.apresentacao;
 const cols=v?.colunas||[];
 const cell=String(x.assertiva||'').match(/\.cells\[(\d+)\]\.textContent\s*,/);
 if(cell&&cols[Number(cell[1])])return String(cols[Number(cell[1])].rotulo);
 const campo=String(x.assertiva||'').match(/\.([A-Za-zÀ-ÿ_][\wÀ-ÿ]*)\s*,/)?.[1];
 return campo&&campo!=='textContent'?tituloCampoCenario(campo,cols):'Resultado verificado';
}

const FIXTURE_PREVIEW_SHA256='524b61b6ae1e0c2a13f88d0e0df20474abbf2665369c0954388018083d79ed0a';
const fixturePath='/repos/'+REPO+'/contents/cloud/pwa/fixtures_revisao.json?ref=main';
function validarFixtureRevisao(r,f){
 if(!f||f.schema!=='jl-fixtures-de-revisao-v1'||f.checkpoint!==r.checkpoint||f.solicitacao!==r.solicitacao||f.checkpoint_sha256!==r.checkpoint_sha256||f.reconciliacao_sha256!==r.reconciliacao_sha256||f.repositorio!==r.repositorio||f.commit!==r.commit_original||f.perfil!=='conferencia-xlsx-v1')return false;
 const decisions=r.feedback_opcoes?.decisoes||[],impacts=r.reconciliacao?.mudancas_testes||[];
 if(!Array.isArray(f.aprovados)||f.aprovados.length!==decisions.length||!Array.isArray(f.regressoes)||f.regressoes.length>20)return false;
 const validSheets=g=>g&&typeof g.title==='string'&&typeof g.sku==='string'&&typeof g.lote==='string'&&g.expected&&typeof g.expected==='object'&&g.sheets&&['rom','dir','pari'].every(k=>g.sheets[k]===null||(Array.isArray(g.sheets[k])&&g.sheets[k].length<=5&&g.sheets[k].every(s=>Array.isArray(s)&&typeof s[0]==='string'&&Array.isArray(s[1])&&s[1].length<=30&&s[1].every(row=>Array.isArray(row)&&row.length<=15&&row.every(v=>typeof v==='string'&&v.length<=250||typeof v==='number'&&Number.isFinite(v))))));
 if(!f.aprovados.every((x,i)=>validSheets(x)&&x.id===decisions[i].cenario&&compararCampos(x.entradas,decisions[i].entradas)&&compararCampos(x.resultado_confirmado_usuario,decisions[i].resultado_confirmado_usuario)&&Object.entries(decisions[i].resultado_confirmado_usuario).every(([k,v])=>x.expected[k]===v)))return false;
 const seen=new Set();for(const g of f.regressoes){if(!validSheets(g)||!Array.isArray(g.assertions)||!Array.isArray(g.impactos)||g.assertions.length!==g.impactos.length||g.covered_by!==null&&!decisions.some(d=>d.cenario===g.covered_by))return false;
  for(const [j,i] of g.assertions.entries()){if(!Number.isSafeInteger(i)||i<0||i>=impacts.length||seen.has(i))return false;seen.add(i);const x=g.impactos[j],v=impacts[i];if(!['arquivo','linha','assertiva','esperado','proposto'].every(k=>x[k]===v[k]))return false;}
 }
 return seen.size===impacts.length;
}
async function carregarFixturesRevisao(r){
 if(validarFixtureRevisao(r,r._fixtureRevisao))return r._fixtureRevisao;
 const session=key;const f=await api(fixturePath);
 if(!session||key!==session||!f||f.path!=='cloud/pwa/fixtures_revisao.json'||f.encoding!=='base64'||typeof f.content!=='string'||f.content.length>160000)throw Error('Casos de teste documentados indisponíveis.');
 const raw=Uint8Array.from(atob(f.content.replaceAll('.','')),x=>x.charCodeAt(0));
 if(raw.length!==f.size||hexBytes(await crypto.subtle.digest('SHA-256',raw))!==FIXTURE_PREVIEW_SHA256)throw Error('Arquivo de cenários divergente.');
 const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw));
 // Final candidate CP is different; the same immutable approved reconciliation digest binds the original fixture.
 const source=r.continuidade_origem;
 const compatible=parsed.reconciliacao_sha256===r.reconciliacao_sha256&&source?.release==='jl-estado-cp-'+parsed.checkpoint+'-'+parsed.solicitacao&&source?.checkpoint_sha256===parsed.checkpoint_sha256;
 if(compatible&&r.estado==='aguardando_revisao'){const original={...r,checkpoint:parsed.checkpoint,solicitacao:parsed.solicitacao,checkpoint_sha256:parsed.checkpoint_sha256};if(!validarFixtureRevisao(original,parsed))throw Error('Cenários não correspondem à missão.');r._fixtureRevisao={...parsed,checkpoint:r.checkpoint,solicitacao:r.solicitacao,checkpoint_sha256:r.checkpoint_sha256};}
 else{if(!validarFixtureRevisao(r,parsed))throw Error('Cenários não correspondem à missão.');r._fixtureRevisao=parsed;}
 return r._fixtureRevisao;
}
function executarFixtureNoSistema(payload){
 const $=id=>document.getElementById(id),appIds=['rom','dir','pari'],all=[...payload.aprovados,...payload.regressoes];
 function E(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
 const bar=E('section','');bar.id='jlFixtureBar';bar.style.cssText='background:#e6f3f5;padding:12px 16px;border:1px solid #aacbd3;border-radius:10px;margin:0 0 15px;color:#163b56';
 const heading=E('strong','Dados de teste carregados pelo Jean Luc');const line=E('p','');const state=E('p','Carregando planilhas fictícias…');state.setAttribute('role','status');
 const nav=E('div','');nav.style.cssText='display:flex;gap:8px;flex-wrap:wrap';bar.append(heading,line,nav,state);
 const tbody=$('linhas'),where=tbody?.closest('section')||document.querySelector('main');if(!where)throw Error('Resultado não encontrado');where.prepend(bar);
 let current=payload.inicio.tipo,idx=payload.inicio.indice,busy=false,ownFiles=false;
 if(typeof window!=='undefined')window.addEventListener('jl-own-files-mode',()=>{ownFiles=true;line.textContent='Teste com suas planilhas · processamento local';state.textContent='Arquivos selecionados pelo Jean Luc. Confira no sistema.';updateNav();});
 const approved=payload.aprovados,regressions=payload.regressoes;
 const choices=()=>current==='aprovados'?approved.slice(idx*3,idx*3+3):[regressions[idx]];
 // File API and real XLSX reader/writer: never set the result table manually.
 function setFiles(k,sheets,title){const dt=new DataTransfer();if(sheets!==null){const wb=XLSX.utils.book_new();for(const [name,rows] of sheets)XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),name);const bytes=XLSX.write(wb,{bookType:'xlsx',type:'array'});dt.items.add(new File([bytes],title+'-'+k+'.xlsx',{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));}$(k).files=dt.files;$(k).dispatchEvent(new Event('change',{bubbles:true}));}
 function merge(cases,k){const sets=cases.map(c=>c.sheets[k]).filter(Boolean);if(!sets.length)return null;if(sets.length===1)return sets[0];const m=new Map();for(const set of sets)for(const [name,rows] of set){if(!m.has(name))m.set(name,[rows[0],...rows.slice(1)]);else{const cur=m.get(name);if(JSON.stringify(cur[0])!==JSON.stringify(rows[0]))throw Error('Cabeçalhos de teste divergentes.');cur.push(...rows.slice(1));}}return [...m];}
 function updateNav(){
 nav.replaceChildren();const b=(label,on,disabled=false)=>{const x=E('button',label);x.type='button';x.className='secondary';x.disabled=disabled||busy;x.onclick=on;nav.append(x);};
 b('Cenários aprovados',()=>{window.dispatchEvent(new Event('jl-scenarios-mode'));ownFiles=false;current='aprovados';idx=0;void run()},current==='aprovados'&&!ownFiles);
 
 const max=current==='aprovados'?Math.ceil(approved.length/3):regressions.length;
 b('← Anterior',()=>{idx--;void run()},idx===0||ownFiles);b('Próximo →',()=>{idx++;void run()},idx>=max-1||ownFiles);
 }
 const fields={sobreposicao:5,esperado:6,paripassu:7,falta:8};
 async function run(){
  if(busy||ownFiles)return;busy=true;updateNav();const cases=choices();
  line.textContent=current==='aprovados'?'Cenários aprovados '+(idx*3+1)+' a '+Math.min(idx*3+3,approved.length)+' de '+approved.length+' · SKU fictício quando necessário.':cases[0].title+' · '+cases[0].explanation;
  state.textContent='Carregando planilhas fictícias e executando a conferência real…';
  try{
   if(!cases.length||!appIds.every(k=>$(k)?.type==='file')||typeof XLSX==='undefined'||typeof $('conferir')?.onclick!=='function')throw Error('Sistema ou leitor de planilhas não preparado.');
   for(const k of appIds)setFiles(k,merge(cases,k),'JL-teste-'+(idx+1));
   $('filtro').value='todos';$('busca').value='';await $('conferir').onclick();
   $('filtro').value='todos';$('filtro').dispatchEvent(new Event('change',{bubbles:true}));
   const rows=Array.from($('linhas').rows),num=x=>Number(String(x).replaceAll('.','').replace(',','.'));
   const verified=cases.every(c=>{const row=rows.find(t=>t.cells[0]?.textContent===c.sku&&t.cells[1]?.textContent===c.lote);return row&&Object.entries(c.expected).every(([k,v])=>fields[k]!==undefined&&row.cells[fields[k]]?.textContent!=='—'&&num(row.cells[fields[k]].textContent)===v);});
   state.textContent=(verified?'✓ Resultados calculados pelo sistema conferem com o teste registrado.':'Atenção: o sistema não reproduziu todos os resultados esperados; não aprove. Confira a conferência.')+' Nenhum dado gravado em produção.';
   state.style.color=verified?'#206541':'#a32e2a';
   state.dataset.resultado=verified?'verificado':'divergente';where.scrollIntoView({block:'start'});
  }catch(e){state.textContent='Não foi possível preencher o teste: '+e.message+' · Nenhuma aprovação automática.';state.dataset.resultado='erro';}
  finally{busy=false;updateNav();}
 }
 function ready(){if(typeof $('conferir')?.onclick==='function'&&typeof XLSX!=='undefined'){void run();return;}state.textContent='Preparando o sistema temporário…';let n=0;const timer=setInterval(()=>{if(typeof $('conferir')?.onclick==='function'&&typeof XLSX!=='undefined'){clearInterval(timer);void run();}else if(++n>=60){clearInterval(timer);state.textContent='O sistema temporário não terminou de carregar. Feche e abra novamente.';state.dataset.resultado='erro';}},100);}
 if(document.readyState==='complete')ready();else window.addEventListener('load',ready,{once:true});
}
function montarPreviaComDados(html,r,selection){
 const f=r._fixtureRevisao;if(!validarFixtureRevisao(r,f))throw Error('A prévia preenchida exige cenários vinculados e verificados. Nenhuma aprovação foi registrada.');
 const outer=new DOMParser().parseFromString(html,'text/html');const nested=outer.querySelector('iframe[title="Projeto candidato isolado"]');
 if(!nested||!nested.hasAttribute('srcdoc')||outer.querySelectorAll('iframe').length!==1||nested.getAttribute('sandbox')!=='allow-scripts allow-downloads')throw Error('Prévia modular não compatível com carga segura.');
 const inner=new DOMParser().parseFromString(nested.getAttribute('srcdoc'),'text/html');
 if(!['rom','dir','pari'].every(k=>inner.getElementById(k)?.getAttribute('type')==='file')||!inner.getElementById('conferir')||!inner.getElementById('linhas')||!inner.getElementById('filtro'))throw Error('Contrato de entrada do sistema não reconhecido.');
 const heads=Array.from(inner.querySelectorAll('thead th')).map(x=>x.textContent.trim());
 if(!['SKU','Lote completo','Esperado (cx)','PariPassu (cx)','Faltantes (cx)'].every(x=>heads.includes(x)))throw Error('Colunas do sistema divergentes.');
 const s=inner.createElement('script');const tipo=selection?.tipo==='regressoes'?'regressoes':'aprovados',max=tipo==='regressoes'?f.regressoes.length:Math.ceil(f.aprovados.length/3),indice=Math.max(0,Math.min(max-1,Number.isSafeInteger(selection?.indice)?selection.indice:0));
 const payload={aprovados:f.aprovados.map(g=>({sku:g.sku,lote:g.lote,sheets:g.sheets,expected:g.expected,title:g.title})),regressoes:f.regressoes.map(g=>({sku:g.sku,lote:g.lote,sheets:g.sheets,expected:g.expected,title:g.title,explanation:g.explanation})),inicio:{tipo,indice}};
 s.textContent='('+executarFixtureNoSistema.toString()+')('+JSON.stringify(payload).replace(/</g,String.fromCharCode(92)+'u003c')+');';inner.body.append(s);
 return '<!doctype html>'+inner.documentElement.outerHTML;
}
function mostrarConciliacao(r,tag,box){
 const d=r.reconciliacao;if(d?.schema!=='jl-reconciliacao-v1'||d.publicacao!==false||d.alterou_projeto!==false||d.repositorio!==r.repositorio||d.commit!==r.commit_original||! /^[a-f0-9]{64}$/.test(r.reconciliacao_sha256||'')||!Array.isArray(d.mudancas_testes)||d.mudancas_testes.length>40)return false;
 const status=el('p','');const reject=el('button','Ajustar pedido');reject.type='button';reject.className='secondary';reject.addEventListener('click',()=>reformularConciliacao(r));
 box.append(el('h3','Cenários aprovados ✓'),el('p','Suas escolhas já estão registradas. O Jean Luc confere os testes técnicos e prepara a versão temporária. Você não precisa aprovar os cenários novamente.'));
 if(r.bloqueio!=='CONCILIACAO_AGUARDA_APROVACAO'){box.append(el('p','Preparação técnica interrompida: '+String(r.bloqueio||'integridade não confirmada')+'. O projeto original está preservado.'),reject);return true;}
 const prepare=el('button','Preparar versão temporária');prepare.type='button';prepare.className='primary';prepare.addEventListener('click',()=>enviarConciliacao(r,tag,'jl-finalizar-validacao-v1',status,prepare));
 box.append(prepare,status,reject);return true;
}

function mostrarContinuidade(r,tag){
 const box=$id('jlNextStep'),fb=r.feedback_opcoes;
 if(!box||fb?.schema!=='jl-feedback-opcoes-verificado-v1'||fb.publicacao!==false||fb.alterou_projeto!==false||!Array.isArray(fb.decisoes)||!fb.decisoes.length)return false;
 box.hidden=false;box.replaceChildren(el('h3','Decisões registradas · CP'+r.checkpoint),el('p',fb.decisoes.length+' decisões guardadas. Você não precisa responder novamente. Nenhuma alteração foi aplicada.'));
 if(mostrarConciliacao(r,tag,box))return true;
 const c=r.continuidade_feedback;
 if(c?.schema==='jl-continuidade-feedback-v1'&&c.publicacao===false&&c.candidato_preparado===false&&c.decisoes_registradas===fb.decisoes.length){
  const text=c.estado==='resguardar_regressoes'?'O JL encontrou conflitos com testes anteriores. Precisa buscar uma hipótese que preserve o comportamento já aprovado.':c.estado==='buscar_alternativas'?'O JL precisa buscar uma alternativa coerente com as decisões.':'As expectativas são compatíveis com pelo menos uma estratégia projetada. Ainda falta gerar e testar um candidato funcional.';
  box.append(el('strong','Próximo passo: preparar e validar uma correção'),el('p',text),el('p','A análise foi concluída. Nenhum candidato funcional foi gerado; publicação indisponível.'));
  const d=el('details','');d.append(el('summary','Ver evidências que devem ser preservadas'));
  for(const g of c.grupos||[]){d.append(el('p',g.arquivo+' · '+g.confirmadas+' expectativas confirmadas'));for(const strategy of g.estrategias||[]){d.append(el('strong',strategy.testes_conflitantes+' testes anteriores precisam ser preservados'));for(const x of strategy.conflitos||[])d.append(el('p',String(x.arquivo||g.arquivo)+(x.linha?' · linha '+x.linha:'')+' · esperado '+JSON.stringify(x.esperado)+' · hipótese '+JSON.stringify(x.resultado)));}}
  const status=el('p','');const b=el('button','Preparar e testar correção');b.type='button';b.className='primary';b.dataset.jlReopen='true';b.addEventListener('click',()=>enviarConciliacao(r,tag,'jl-preparar-conciliacao-v1',status,b));const evidence=el('button','Revisar evidências e conflitos');evidence.type='button';evidence.className='secondary';evidence.addEventListener('click',()=>{d.open=true;d.scrollIntoView?.({block:'nearest'});});box.append(b,status,evidence,d);
  return true;
 }
 box.append(el('strong','Próximo passo: analisar as decisões e os testes anteriores'),el('p','O JL verificará a mesma revisão do projeto e buscará quais estratégias são coerentes com suas escolhas, sem descartar regras anteriores.'));
 const b=el('button','Continuar para análise da correção');b.type='button';b.className='primary';b.dataset.jlReopen='true';const status=el('p','');box.append(b,status);
 b.addEventListener('click',async()=>{
  if(ghRequest||ghBusy||busy||!key||!data)return;
  if(!uuid(r.solicitacao)||!Number.isSafeInteger(r.checkpoint)||! /^[a-f0-9]{64}$/.test(r.checkpoint_sha256||'')||tag!=='jl-estado-cp-'+r.checkpoint+'-'+r.solicitacao||ownerOf(r)!==expectedOwner(ghAccount)||typeof r.pedido?.objetivo!=='string'||typeof r.pedido?.criterios!=='string'){status.textContent='Identidade da missão não confirmada. Reabra o checkpoint no histórico.';return;}

  ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
  b.disabled=true;
  return ghDispatch('propor',{repositorio:r.repositorio,commit:r.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:r.pedido.objetivo,criterios:criteriosContinuidade(r.pedido.criterios),modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',release:tag,aprovacao:r.checkpoint_sha256,relatorio:JSON.stringify({schema:'jl-continuar-feedback-v1',solicitacao_origem:r.solicitacao,checkpoint_sha256:r.checkpoint_sha256})});
 });
 return true;
}
function mostrarMudancaRegra(r,box){
 const m=r?.mudanca_regra;if(m?.schema!=='jl-regra-explicita-v1'||m.publicacao!==false||!Array.isArray(m.cenarios)||m.cenarios.length<1||m.cenarios.length>8||!Number.isSafeInteger(m.final_aprovada)||m.final_aprovada!==r.validacao_integrada?.aprovados)return;
 const notice=el('section','');notice.className='statuscard jl-regra-revisada';
 notice.append(el('strong','Atenção: sua solicitação altera uma regra existente'),el('p','Campo: '+String(m.campo)+' · regra anterior: '+String(m.teste_anterior)),el('p',m.base_aprovada+' testes antes; '+m.final_aprovada+' depois. A regra solicitada foi substituída; as demais proteções foram testadas e mantidas.'));
 // The entries come from literal test fixtures and observations of the original
 // program, not from the user's worksheets. Show both results without fabricating.
 const details=el('details','');details.open=true;details.append(el('summary','Cenários de impacto · dados fictícios'));
 const renderTable=(headers,rows)=>{const w=el('div','');w.className='jl-option-scroll';const t=el('table','');t.className='jl-review-table';const tr=el('tr','');for(const h of headers)tr.append(el('th',String(h)));t.append(tr);for(const row of rows){const line=el('tr','');for(const v of row)line.append(el('td',String(v??'—')));t.append(line);}w.append(t);return w;};
 const describe=(a)=>{const b=el('div','');const result=a?.result||{};const groups=Object.entries(result).filter(([,v])=>Array.isArray(v)&&v.length&&v.every(x=>x&&typeof x==='object'&&!Array.isArray(x)));if(!groups.length)b.append(el('p','Nenhum registro nos grupos de resultado.'));for(const [k,rows] of groups){const cols=Object.keys(rows[0]).filter(x=>x!=='linha').slice(0,10);b.append(el('strong',k),renderTable(cols,rows.slice(0,10).map(x=>cols.map(c=>x[c]))));}b.append(el('p','Falhas identificadas: '+String(a?.erros?.length??0)));return b;};
 for(const c of m.cenarios){const section=el('div','');section.className='statuscard';const lines=c.entradas;if(!Array.isArray(lines)||!lines.length||!Array.isArray(lines[0]))continue;section.append(el('h4',String(c.nome)),renderTable(lines[0],lines.slice(1)),el('strong','Antes'),describe(c.antes),el('strong','Depois'),describe(c.depois));details.append(section);}
 notice.append(details);box.append(notice);
}
function mostrarEtapaCandidato(r){
 const box=$id('jlNextStep');if(!box)return;box.hidden=false;box.replaceChildren(el('h3','Próximo passo: testar a versão temporária'),el('p','Abra o sistema, carregue seus próprios arquivos e teste. Quando funcionar, aprove uma única vez; se não, peça ajuste.'));mostrarMudancaRegra(r,box);
 const b=el('button','Ir para o teste');b.type='button';b.className='primary';b.addEventListener('click',()=>{openGuide('jlTrialArea');void openTrialPreview();});box.append(b);mostrarRecuperacaoAutonoma(r,box);
}


function reciboPublicavel(r){
 return r?.schema==='jl-github-resultado-v1'&&r.operacao==='aplicar'&&r.publicado===false&&r.aplicado_em_main===false&&r.testes_operacionais_aprovados===true&&r.guarda_manifesto_verificada===true&&r.modo==='externo'&&uuid(r.solicitacao)&&Number.isSafeInteger(r.repositorio_id)&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(r.repositorio||'')&&r.repositorio.toLowerCase()!=='radar-regulatorio'&&!PROTECTED_NAMES.has(r.repositorio.toLowerCase())&&!PROTECTED_IDS.has(r.repositorio_id)&&/^[a-f0-9]{40}$/.test(r.commit||'')&&/^[a-f0-9]{40}$/.test(r.commit_original||'')&&/^[a-f0-9]{64}$/.test(r.aprovacao_sha256||'')&&r.ramo_candidato==='jl-candidato-'+r.aprovacao_sha256.slice(0,16)&&/^jl-estado-cp-\d+-[a-f0-9-]{36}$/.test(r.release_candidato||'');
}
function mostrarPublicacao(r){
 const box=$id('jlNextStep');if(!box)return;box.hidden=false;
 box.replaceChildren(el('h3','Aplicação em teste concluída'),el('p','A versão candidata foi gravada em ramo protegido. O projeto publicado permanece intacto.'));
 const a=el('a','Conferir versão candidata ↗');a.href='https://github.com/'+ownerOf(r)+'/'+encodeURIComponent(r.repositorio)+'/tree/'+r.commit;a.target='_blank';a.rel='noopener noreferrer';box.append(a);
 if(!reciboPublicavel(r)){box.append(el('p','Este recibo não contém as evidências exigidas para publicação neste fluxo.'));return;}
 publishReceipt=r;const b=el('button','PUBLICAR');b.type='button';b.className='primary';b.style.display='block';b.style.marginTop='16px';
 b.addEventListener('click',async()=>{if(ghRequest||ghBusy||busy||!key||!data||publishReceipt!==r||ownerOf(r)!==expectedOwner(ghAccount))return;
  if(!await central('PUBLICAR versão aprovada','Publicar '+ownerOf(r)+'/'+r.repositorio+' · commit '+r.commit+'? O JL verificará novamente o candidato e o ponto de restauração. Esta ação altera o ramo oficial.',{confirm:true,action:'PUBLICAR'}))return;
  b.disabled=true;return ghDispatch('publicar',{repositorio:r.repositorio,release:'jl-github-'+r.solicitacao,aprovacao:r.aprovacao_sha256,commit:r.commit,modo:'externo',confirmar:'PUBLICAR_CANDIDATO'});
 });box.append(b,el('p','Somente sua confirmação deste botão autoriza a publicação.'));
}
function mostrarRecuperacaoAutonoma(r,box){
 const x=r?.recuperacao_sftp;
 if(box&&x&&Number.isSafeInteger(x.reconexoes)&&x.reconexoes>=0&&x.reconexoes<=6&&Array.isArray(x.eventos)&&x.eventos.length<=13&&x.reconexoes===x.eventos.filter(e=>e?.estado==='RECONECTAR_CONFERIR').length&&x.reconexoes){const card=el('section','');card.className='statuscard';const recovered=x.eventos.filter(e=>e?.estado==='RECUPERADO').length;card.append(el('strong','Recuperação de conexão SFTP'),el('p',x.reconexoes+' tentativa(s) de reconexão; '+recovered+' etapa(s) confirmada(s). '+(r.site_verificado?'Resultado verificado.':'Publicação ainda não confirmada; não repita a operação.')));box.append(card);}
 const d=r?.recuperacao_autonoma;
 if(!box||!d||d.schema!=='jl-recuperacao-autonoma-v1'||d.groq!==false||d.limite_por_etapa!==2||!Number.isSafeInteger(d.recuperacoes)||d.recuperacoes<0||!Array.isArray(d.eventos)||d.eventos.length>24||d.recuperacoes!==d.eventos.filter(x=>x?.estado==='RECUPERADO').length)return;
 const labels={MAIN_MUDOU:'A versão-base mudou durante a verificação.',MAIN_MUDOU_SEM_DESPACHO:'A base mudou antes de publicar; nenhum envio foi feito.',BASE_REVALIDADA:'Base atualizada e arquivos autorizados conferidos.',CANDIDATO_REBASE_VALIDADO:'Novo candidato sobre a base atual, mantendo sua aprovação.',ANCORA_DIVERGENTE:'A localização do controle divergiu do código verificado.',CONTROLE_DIVERGENTE:'A estrutura do controle mudou de posição.',ESCOPO_INCOMPLETO:'Parte do projeto precisava ser relida.',CONTRATO_RECONSTRUIDO:'Contrato reconstruído a partir dos arquivos originais e testado.',RESPOSTA_INDETERMINADA:'Resposta da operação não chegou; conferindo sem repetir.',RECIBO_CONFERIDO:'Recibo confirmado, sem duplicar a operação.',FALHA_TRANSITORIA:'Falha temporária na leitura.',LEITURA_REVALIDADA:'Leitura recuperada e conferida.',REF_CONFERIDA:'Ponto de restauração reconhecido após resposta perdida.',RECIBO_AINDA_NAO_CONFIRMADO:'Ainda não há recibo confirmado; nenhum reenvio.',REF_E_BLOB_CONFERIDOS:'Relatório recuperado e bytes conferidos.'};
 const next={SFTP_ESTADO_INCERTO_NAO_REPETIR:'A reconexão não confirmou um estado seguro. O JL preservou as proteções e não repetirá uma gravação incerta. Consulte a execução antes de retomar.',NOVO_CANDIDATO_E_TESTE_NECESSARIOS:'O conteúdo mudou; é necessário preparar e testar um novo candidato. Sua aprovação anterior não pode cobrir essa mudança.',PROTECAO_MANTIDA_CORRECAO_SUPERVISIONADA:'A proteção impediu a operação. O JL não modificou permissões nem ignorou a verificação.',CONSULTAR_ESTADO_SEM_REENVIAR:'O resultado está incerto. Consulte a execução; não envie novamente.',BASE_INSTAVEL_SEM_NOVA_ESCRITA:'A base continuou mudando. Aguarde estabilizar e confira antes de tentar outra publicação.',CAUSA_NAO_HOMOLOGADA_SEM_ALTERAR_PRODUCAO:'Ainda não há recuperação comprovada para esta causa. O JL preservou as proteções.'};
 if(!d.eventos.length&&!r.proximo_passo)return;
 const card=el('section','');card.className='statuscard';card.append(el('strong',d.recuperacoes?'Recuperação autônoma: '+d.recuperacoes+' etapa(s) corrigida(s)':'Diagnóstico e proteção do projeto'));
 const list=el('ul','');for(const e of d.eventos){if(!e||!['TENTAR','RECUPERADO','BLOQUEADO'].includes(e.estado)||! /^[A-Z0-9_]{2,100}$/.test(e.causa||''))continue;const li=el('li',(e.estado==='RECUPERADO'?'Resolvido: ':e.estado==='BLOQUEADO'?'Bloqueado: ':'Investigado: ')+(labels[e.causa]||e.causa));list.append(li);}card.append(list);if(next[r.proximo_passo])card.append(el('p',next[r.proximo_passo]));card.append(el('p','Sem Groq. Tentativas limitadas e aprovação preservada quando o escopo não mudou.'));box.append(card);
}
function restauravelRadar(r){return reciboPublicadoValido(r)&&r.rota==='publicacao_seletiva_radar'&&r.repositorio_id===1512923201&&r.restauracao_disponivel===true&&r.backup_verificado===true&&r.site_verificado===true&&/^[a-f0-9]{40}$/.test(r.base_publicacao||'')&&uuid(r.tentativa_publicacao||r.solicitacao)&&r.ramo_restauracao_publicacao==='jl-restauracao-publicacao-'+(r.tentativa_publicacao||r.solicitacao);}
function reciboRestaurado(r,p){return r?.schema==='jl-github-resultado-v1'&&r.rota==='restauracao_seletiva_radar'&&r.operacao==='publicar'&&r.restaurado===true&&r.publicado===false&&r.site_verificado===true&&r.estado==='versao_restaurada'&&r.publicacao_original===p.solicitacao&&r.repositorio_id===p.repositorio_id&&r.release_candidato===p.release_candidato&&r.aprovacao_sha256===p.aprovacao_sha256&&r.commit_original===p.commit_original&&uuid(r.solicitacao)&&/^[a-f0-9]{40}$/.test(r.commit||'')&&r.url_site==='https://radarregulatorio.net.br/';}
function botaoRestaurarRadar(r){
 if(!restauravelRadar(r))return null;
 const b=el('button','Restaurar versão anterior');b.type='button';b.className='secondary';b.disabled=!key||!data||busy||ghBusy||!!ghRequest;
 b.addEventListener('click',async()=>{
  if(!key||!data||busy||ghBusy||ghRequest||!restauravelRadar(r))return;
  if(ghAccount!=='organizacao')switchAccount('organizacao');
  if(!await central('Restaurar versão anterior','Restaurar somente os arquivos da publicação do Radar '+r.commit.slice(0,12)+'? O JL verificará o backup e se não houver alteração posterior nesse escopo. Dados, catálogos e outras melhorias serão preservados.',{confirm:true,action:'CONFIRMAR RESTAURAÇÃO'}))return;
  publishedReceipt=r;b.disabled=true;
  return ghDispatch('publicar',{repositorio:r.repositorio,release:r.release_publicacao,aprovacao:r.aprovacao_sha256,commit:r.commit,modo:'externo',confirmar:'RESTAURAR_VERSAO_RADAR'});
 });return b;
}
function mostrarRestaurado(r){
 const box=$id('jlNextStep');box.hidden=false;box.replaceChildren(el('h3','Versão anterior restaurada'),el('p','O JL confirmou os arquivos, a versão do código e o endereço do sistema, preservando os demais dados.'));
 const a=el('a','Abrir sistema restaurado ↗');a.href=r.url_site;a.target='_blank';a.rel='noopener noreferrer';box.append(a);mostrarRecuperacaoAutonoma(r,box);
 publishedReceipt=null;publishReceipt=null;
 for(const h of missionHistory){if(h.publishedReceipt&&reciboRestaurado(r,h.publishedReceipt)){h.state='Versão anterior restaurada';h.restoredReceipt=r;h.publishedReceipt=null;}}
 renderMissionHistory();
}
function mostrarPublicado(r){
 const box=$id('jlNextStep');if(!box)return;box.hidden=false;
 box.replaceChildren(el('h3','PUBLICADO · versão gravada'),el('p','Commit oficial confirmado: '+r.commit),el('p','Ponto de restauração: '+r.ramo_restauracao));
 const link=linkPublicadoVerificado(r);
 if(link){const a=el('a','Abrir sistema publicado ↗');a.href=link;a.target='_blank';a.rel='noopener noreferrer';box.append(a);}
 else {box.append(el('p','Código publicado. O endereço do site ainda não está confirmado; não confunda publicação do código com atualização do site.'));const a=el('a','Verificar implantação no GitHub ↗');a.href='https://github.com/'+ownerOf(r)+'/'+encodeURIComponent(r.repositorio)+'/deployments';a.target='_blank';a.rel='noopener noreferrer';box.append(a);}
 mostrarRecuperacaoAutonoma(r,box);
 publishedReceipt=r;publishReceipt=null;
 const restoreButton=botaoRestaurarRadar(r);if(restoreButton){box.append(el('p','Backup de publicação verificado e guardado.'),restoreButton);}
 if(!link&&/^jl-github-[a-f0-9-]{36}$/.test(r.release_publicacao||'')){const b=el('button','Verificar endereço do site');b.type='button';b.className='secondary';b.addEventListener('click',()=>ghDispatch('verificar_publicacao',{repositorio:r.repositorio,release:r.release_publicacao,aprovacao:r.aprovacao_sha256,commit:r.commit,modo:'externo',confirmar:'VERIFICAR_PUBLICACAO'}));box.append(b);}
}


function identidadeResumoRelatorio(r,tag){
 return r?.schema==='jl-github-edicao-v1'&&uuid(r.solicitacao)&&Number.isSafeInteger(r.checkpoint)&&r.checkpoint>0&&/^[a-f0-9]{64}$/.test(r.checkpoint_sha256||'')&&/^[a-f0-9]{40}$/.test(r.commit_original||'')&&Number.isSafeInteger(r.repositorio_id)&&typeof r.repositorio==='string'&&tag==='jl-estado-cp-'+r.checkpoint+'-'+r.solicitacao;
}
function resumoRelatorio(r,tag,motivo){
 if(!identidadeResumoRelatorio(r,tag))throw Error('Identidade do resumo divergente.');
 const attempts=Array.isArray(r.tentativas)?r.tentativas.slice(0,40).map(t=>({numero:t.numero,estado:t.estado,motivo:String(t.motivo||'').slice(0,500)})):[];
 const obj={schema:'jl-resumo-checkpoint-v1',tipo:'RESUMO_DO_CHECKPOINT',relatorio_completo:false,motivo_indisponibilidade:String(motivo).slice(0,500),checkpoint:r.checkpoint,checkpoint_sha256:r.checkpoint_sha256,solicitacao:r.solicitacao,repositorio:r.repositorio,repositorio_id:r.repositorio_id,conta:r.conta,commit_original:r.commit_original,estado:r.estado,bloqueio:r.bloqueio,diagnostico:r.diagnostico,tentativas:attempts,publicado:r.publicado,alterou_projeto:r.alterou_projeto};
 const text=JSON.stringify(obj,null,2);
 return {raw:new TextEncoder().encode(text),text,verified:false,resumo:true};
}
function metaRelatorio(r,tag){
 const m=r?.relatorio_completo;
 return r?.schema==='jl-github-edicao-v1'&&uuid(r.solicitacao)&&Number.isSafeInteger(r.checkpoint)&&tag==='jl-estado-cp-'+r.checkpoint+'-'+r.solicitacao&&m?.arquivo==='RESULTADO_COMPLETO.json'&&/^[a-f0-9]{64}$/.test(m.sha256||'')&&Number.isSafeInteger(m.bytes)&&m.bytes>0&&m.bytes<=4*1024*1024?m:null;
}
async function lerRelatorioPrivado(r,tag){
 const m=metaRelatorio(r,tag),session=key;
 if(!m||!session)throw Error('Conecte-se para consultar o relatório privado.');
 const prefix='/repos/'+REPO+'/git/';let raw;
 try{
  const tree=await api(prefix+'trees/jl-relatorio-'+m.sha256);
  if(key!==session||tree?.truncated!==false||!Array.isArray(tree.tree)||tree.tree.length!==1)throw Error('Relatório privado divergente.');
  const file=tree.tree[0];
  if(file.path!=='RESULTADO_COMPLETO.json'||file.type!=='blob'||file.size!==m.bytes||! /^[a-f0-9]{40}$/.test(file.sha||''))throw Error('Identidade do relatório divergente.');
  const b=await api(prefix+'blobs/'+file.sha);
  if(key!==session||b?.sha!==file.sha||b.encoding!=='base64'||b.size!==m.bytes||typeof b.content!=='string'||b.content.length>6*1024*1024)throw Error('Conteúdo privado divergente.');
  raw=Uint8Array.from(atob(b.content.replace(/\s/g,'')),x=>x.charCodeAt(0));
  const head=new TextEncoder().encode('blob '+raw.length+'\0'),all=new Uint8Array(head.length+raw.length);all.set(head);all.set(raw,head.length);
  if(hexBytes(await crypto.subtle.digest('SHA-1',all))!==file.sha)throw Error('Integridade Git do relatório divergente.');
 }catch(e){
  if(!String(e.message).startsWith('GitHub respondeu 404'))throw e;
  const rel=await api('/repos/'+REPO+'/releases/tags/'+tag),saved=JSON.parse(rel.body);
  if(key!==session||rel.tag_name!==tag||!identidadeResumoRelatorio(saved,tag)||saved.checkpoint_sha256!==r.checkpoint_sha256||saved.repositorio_id!==r.repositorio_id||saved.commit_original!==r.commit_original||metaRelatorio(saved,tag)?.sha256!==m.sha256)throw Error('Release privada divergente.');
  const assets=(rel.assets||[]).filter(a=>a.name===m.arquivo&&a.size===m.bytes&&Number.isSafeInteger(a.id)&&a.id>0);
  if(assets.length!==1)throw Error('Arquivo original do relatório indisponível.');
  const response=await fetch(API+'/repos/'+REPO+'/releases/assets/'+assets[0].id,{headers:{Authorization:'Bearer '+session,Accept:'application/octet-stream'},credentials:'omit',cache:'no-store',redirect:'follow'});
  if(!response.ok)throw Error('Relatório original indisponível.');
  raw=new Uint8Array(await response.arrayBuffer());
 }
 if(key!==session||raw.length!==m.bytes||hexBytes(await crypto.subtle.digest('SHA-256',raw))!==m.sha256)throw Error('Integridade do relatório divergente.');
 const text=new TextDecoder('utf-8',{fatal:true}).decode(raw),report=JSON.parse(text);
 for(const k of ['schema','solicitacao','checkpoint','checkpoint_sha256','repositorio','repositorio_id','commit_original'])if(r[k]===undefined||report[k]!==r[k])throw Error('Relatório de outra missão.');
 for(const k of ['conta','conta_id'])if(Object.hasOwn(r,k)!==Object.hasOwn(report,k)||r[k]!==report[k])throw Error('Relatório de outra conta.');
 if(!Object.hasOwn(r,'conta')&&Object.hasOwn(r,'conta_id'))throw Error('Conta incompleta.');
 return {raw,text,verified:true};
}
function montarRelatorioPrivado(r,tag,box){
 if(!identidadeResumoRelatorio(r,tag))return;
 const details=el('details','');details.className='jl-relatorio-privado';details.append(el('summary','Relatório técnico opcional'));
 const b=el('button','Abrir relatório técnico');b.type='button';b.className='secondary';
 const d=el('button','Baixar relatório JSON');d.type='button';d.className='secondary';d.disabled=true;
 const info=el('p','O relatório é privado e será carregado pela sua conexão atual.');
 const pre=el('pre','');pre.hidden=true;pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:40vh;overflow:auto';
 let verified=null,active=null;
 b.addEventListener('click',async()=>{
  if(!key||!data){info.textContent='Conecte o JL novamente para abrir o relatório.';return;}
  const session=key;active=session;verified=null;d.textContent='Baixar relatório JSON';d.disabled=true;b.disabled=true;pre.hidden=true;pre.textContent='';info.textContent='Consultando o relatório privado…';
  try{
   if(!metaRelatorio(r,tag))throw Error('Checkpoint sem manifesto do relatório completo.');const loaded=await lerRelatorioPrivado(r,tag);if(!details.isConnected||key!==session)return;
   verified=loaded;pre.textContent=loaded.text;pre.hidden=false;d.disabled=false;info.textContent='Relatório completo verificado. Você pode ler ou baixar.';
  }catch(e){
   if(!details.isConnected)return;
   if(key===session&&identidadeResumoRelatorio(r,tag)){
    verified=resumoRelatorio(r,tag,e.message||'Cópia integral indisponível');
    pre.textContent=verified.text;pre.hidden=false;d.textContent='Baixar resumo JSON';d.disabled=false;info.textContent='Relatório completo indisponível. Você pode baixar o resumo do checkpoint identificado, que não substitui o relatório completo.';
   }else info.textContent='Conexão ou identidade divergente. Nada foi baixado.';
  }finally{b.disabled=false;}
 });
 d.addEventListener('click',()=>{
  if(!verified||(!verified.verified&&!verified.resumo)||!key||key!==active||!details.isConnected){d.disabled=true;pre.hidden=true;pre.textContent='';info.textContent='Reconecte o JL para recuperar o relatório.';return}
  const u=URL.createObjectURL(new Blob([verified.raw],{type:'application/json'})),a=el('a','');
  a.href=u;a.download=(verified.resumo?'RESUMO_CHECKPOINT_CP':'RELATORIO_TECNICO_CP')+r.checkpoint+'_'+r.solicitacao.slice(0,8)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);info.textContent='Download iniciado: CP'+r.checkpoint+'.';
 });
 details.append(b,d,info,pre);box.append(details);
}
async function abrirRelatorioHistorico(h,card){
 if(!key||!data||!uuid(h.id)||!Number.isSafeInteger(h.checkpoint))return;
 try{
  const tag='jl-estado-cp-'+h.checkpoint+'-'+h.id,rel=await api('/repos/'+REPO+'/releases/tags/'+tag),r=JSON.parse(rel.body);
  if(rel.tag_name!==tag||r.solicitacao!==h.id||r.checkpoint!==h.checkpoint||r.repositorio!==h.nomeRepo||r.repositorio_id!==h.repoId||r.commit_original!==h.commitOriginal||!identidadeResumoRelatorio(r,tag))throw Error('Relatório não confirmado para esta missão.');
  assertResultAccount(r,h.conta,h.conta==='organizacao'?{nome:r.repositorio,id:r.repositorio_id}:null);
  if(!card.isConnected)return;
  if(!card.querySelector('details[data-jl-report]')){
   const box=el('div','');montarRelatorioPrivado(r,tag,box);const de=box.querySelector('details');de.dataset.jlReport='true';de.open=true;card.append(box);de.querySelector('button').click();
  }
 }catch(e){card.append(el('p',e.message||'Relatório indisponível.'))}
}
function criacaoPreparada(r,tag){
 const c=r?.criacao_candidato,p=c?.prova,a=c?.alvo;
 if(!identidadeResumoRelatorio(r,tag)||r.rota!=='autonomia_criacao_local'||r.estado!=='bloqueada'||r.bloqueio!=='CRIACAO_APLICACAO_AINDA_NAO_HOMOLOGADA'||r.publicado!==false||r.alterou_projeto!==false||r.modelo!==null||r.plano_sha256||r.aprovacao_sha256||c?.schema!=='jl-criacao-integrada-v1'||c.estado!=='homologado_localmente'||c.aplicacao_disponivel!==false||c.arquivo!=='CANDIDATO_CRIACAO.zip'||! /^[a-f0-9]{64}$/.test(c.sha256||'')||a?.repo!==r.conta+'/'+r.repositorio||a.id!==r.repositorio_id||a.main!==r.commit_original||p?.estado!=='aprovado'||p.publicacao!==false||p.modelo!==false||p.push_real!==false||!['descoberta','backend','interface','interface_caso_independente'].every(k=>p.provas?.[k]?.estado==='aprovado'))return false;
 return true;
}
function linkCriacao(tag){
 const a=el('a','Baixar candidato privado de criação ↗');
 a.href='https://github.com/'+REPO+'/releases/download/'+encodeURIComponent(tag)+'/CANDIDATO_CRIACAO.zip';a.target='_blank';a.rel='noopener noreferrer';return a;
}
function mostrarCriacaoPrivada(r,tag){
 if(!criacaoPreparada(r,tag))return false;
 const box=$id('jlNextStep');if(!box)return false;
 box.hidden=false;box.replaceChildren(el('h3','Criação homologada em laboratório'),el('p','Dois aplicativos integrados preparados e testados com dados fictícios. Quatro etapas de prova aprovadas; nenhum sistema publicado ou alterado.'),el('p','O arquivo privado contém a implementação executável em laboratório, relatórios e instruções. Cópia publicada ou implantação real ainda não homologadas.'),linkCriacao(tag),el('p','O fluxo de aplicação de criação tem autorização e recibo próprios. Consulte Aplicações de criação no Histórico; não use o fluxo de edição ou publicação.'));
 txt('jlEditInfo','Criação em laboratório aprovada · checkpoint '+r.checkpoint+' · publicação bloqueada com segurança.');return true;
}
function mostrarContratoWeb(r,box){
 const c=r?.contrato_controle_web;
 if(c?.schema!=='jl-contrato-controle-web-v1'||c.repositorio!==r.repositorio||c.commit!==r.commit_original||c.publicacao!==false||c.alterou_projeto!==false||!Array.isArray(c.controles)||!Array.isArray(c.preservar))return;
 const section=el('section','');section.className='statuscard';
 section.append(el('strong',r.execucao_controle_web?'Candidato executado e testado':'Testes funcionais preparados a partir do código'),el('p','O JL encontrou '+c.controles.length+' controle(s) para retirar, além das regras a preservar. '+(r.execucao_controle_web?'Alterações preparadas somente na versão temporária. Produção intacta.':'O projeto ainda não foi alterado.')));
 for(const x of c.controles)section.append(el('p','Retirar: '+x.texto+' · '+x.arquivo+':'+x.linha));
 for(const x of c.preservar)section.append(el('p','Preservar: '+x.texto+(x.automatico?' · teste de identidade do controle':' · precisa de teste funcional')));
 if(Array.isArray(c.arquivos_dependentes))for(const x of c.arquivos_dependentes)section.append(el('p','Dependência: '+x.arquivo+' · verificar referências e remoção na publicação.'));
 section.append(el('p',r.execucao_controle_web?'Próximo passo: abrir a versão temporária e aprovar ou solicitar uma correção. A publicação exige sua autorização.':String(c.proximo_passo||'Candidato privado ainda pendente.')));box.append(section);
}

// CP430: explicit scope review in the normal authenticated GitHub workflow.
function webContinuityFields(r,tag,page){
 const e=r?.web_execution,w=r?.web_route;
 if(r?.schema!=='jl-github-edicao-v1'||r.estado!=='bloqueada'||r.bloqueio!=='WEB_AGUARDA_CONTRATO_E_EXECUCAO_ISOLADA'||r.publicado!==false||r.alterou_projeto!==false||!uuid(r.solicitacao)||!Number.isSafeInteger(r.checkpoint)||tag!=='jl-estado-cp-'+r.checkpoint+'-'+r.solicitacao||! /^[a-f0-9]{64}$/.test(r.checkpoint_sha256||''))return null;
 if(w?.schema!=='jl.web.route.v1'||e?.schema!=='jl.web.execution.v1'||w.repo!==r.repositorio||w.repo_id!==r.repositorio_id||w.commit!==r.commit_original||w.publicacao!==false||e.publication!==false||e.external_write!==false||e.receipt_sha256!==w.integridade_sha256||! /^[a-f0-9]{64}$/.test(w.integridade_sha256||'')||! /^[a-f0-9]{40}$/.test(w.commit||'')||!e.supported?.includes('acessibilidade')||!Array.isArray(w.pages)||w.pages.length>40||!w.pages.includes(page)||! /^[A-Za-z0-9_./ -]+\.html$/.test(page)||page.split('/').some(v=>v==='..'||v.startsWith('.')))return null;
 if(typeof w.request?.objective!=='string'||w.request.objective!==r.pedido?.objetivo||!w.request.objective||w.request.objective.length>2000||typeof w.request.criteria!=='string'||w.request.criteria.length>2000)return null;
 return {repositorio:r.repositorio,commit:r.commit_original,arquivo:'__PROJETO__',blob:'AUTO',objetivo:w.request.objective,criterios:w.request.criteria,modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO',release:tag,aprovacao:r.checkpoint_sha256,relatorio:JSON.stringify({schema:'jl-web-continuar-v1',solicitacao_origem:r.solicitacao,checkpoint_sha256:r.checkpoint_sha256,web_route_sha256:w.integridade_sha256,page,operation:'acessibilidade_html'})};
}
function webCanonical(v){if(Array.isArray(v))return '['+v.map(webCanonical).join(',')+']';if(v!==null&&typeof v==='object')return '{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+webCanonical(v[k])).join(',')+'}';return JSON.stringify(v);}
async function webMetricFields(r,tag,page,jsonText){
 const fields=webContinuityFields(r,tag,page);
 if(!fields||!r.web_execution?.supported?.includes('metrica_por_exemplos'))return null;
 if(typeof jsonText!=='string'||new TextEncoder().encode(jsonText).length>10000)throw Error('Contrato muito extenso.');
 const c=JSON.parse(jsonText);
 if(!c||Object.keys(c).sort().join(',')!=='holdout,request,review'||c.request?.operation!=='metrica_html'||c.request?.page!==page||!Array.isArray(c.review)||!c.review.length||!Array.isArray(c.holdout)||!c.holdout.length)throw Error('O contrato dos exemplos não corresponde à página escolhida.');
 const payload=JSON.parse(fields.relatorio);payload.operation='metrica_html';payload.contrato=c;payload.contrato_sha256=await digestText(webCanonical(c));
 fields.relatorio=JSON.stringify(payload);if(new TextEncoder().encode(fields.relatorio).length>12000)throw Error('Contrato muito extenso.');
 return fields;
}
function webFunctionalFields(r,tag){
 const pages=r?.web_route?.pages;
 if(!Array.isArray(pages)||!pages.length)return null;
 const fields=webContinuityFields(r,tag,pages[0]);if(!fields)return null;
 const payload=JSON.parse(fields.relatorio);payload.page='AUTO';payload.operation='formulario_html';
 fields.relatorio=JSON.stringify(payload);return fields;
}
function mostrarWebContinuity(r,tag){
 const pages=r?.web_route?.pages;
 if(!Array.isArray(pages)||!pages.length||!webContinuityFields(r,tag,pages[0]))return false;
 const box=$id('jlNextStep');if(!box)return false;box.hidden=false;
 const choose=el('select','');choose.setAttribute('aria-label','Página que será ajustada');choose.append(repoOption('','Escolha uma página'));
 for(const p of pages)if(webContinuityFields(r,tag,p))choose.append(repoOption(p,p));
 const operation=el('select','');operation.setAttribute('aria-label','Tipo de solução');operation.append(repoOption('acessibilidade_html','Acessibilidade da página'));
 const metric=r.web_execution?.supported?.includes('metrica_por_exemplos')===true;if(metric)operation.append(repoOption('metrica_html','Indicador por exemplos (contrato técnico)'));
 const contractBox=el('section','');contractBox.hidden=true;const contractInput=el('textarea','');contractInput.setAttribute('aria-label','Contrato técnico de exemplos');contractInput.rows=5;contractInput.maxLength=10000;const load=el('input','');load.type='file';load.accept='.json,application/json';load.setAttribute('aria-label','Carregar contrato de exemplos');load.addEventListener('change',async()=>{const f=load.files?.[0];if(!f||f.size>10000)return;contractInput.value=await f.text();contractInput.dispatchEvent(new Event('input'));});contractBox.append(el('p','Selecione o contrato técnico preparado para esta missão, contendo as entradas e resultados esperados. Não insira dados reais.'),load,contractInput);
 const note=el('label',''),check=el('input',''),consentText=document.createTextNode(' O ajuste de acessibilidade corresponde ao meu pedido (foco, zoom, rótulos existentes e movimento reduzido).');note.className='check jl-review-expectation';check.type='checkbox';check.id='jlWebScopeConfirmed';note.htmlFor=check.id;note.append(check,consentText);
 const button=el('button','Preparar versão temporária');button.type='button';button.className='primary';button.disabled=true;
 const enable=()=>{button.disabled=!check.checked||!choose.value||(operation.value==='metrica_html'&&!contractInput.value.trim());};check.addEventListener('change',enable);choose.addEventListener('change',()=>{check.checked=false;enable()});contractInput.addEventListener('input',()=>{check.checked=false;enable()});operation.addEventListener('change',()=>{check.checked=false;contractBox.hidden=operation.value!=='metrica_html';consentText.textContent=contractBox.hidden?' O ajuste de acessibilidade corresponde ao meu pedido (foco, zoom, rótulos existentes e movimento reduzido).':' Os exemplos e resultados deste contrato correspondem ao meu pedido; autorizo somente a versão temporária.';enable()});
 button.addEventListener('click',async()=>{
  if(!check.checked||ghBusy||ghRequest||!key||!data)return;
  button.disabled=true;
  try{
   const fields=operation.value==='metrica_html'?await webMetricFields(r,tag,choose.value,contractInput.value):webContinuityFields(r,tag,choose.value);
   if(!fields)throw Error('Escopo não homologado.');
   const owner=ownerOf(r)==='radar-regulatorio'?'organizacao':'pessoal';if(ghAccount!==owner)switchAccount(owner);
   assertResultAccount(r,owner,owner==='organizacao'?{nome:r.repositorio,id:r.repositorio_id}:null);
   ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
   await ghDispatch('propor',fields);
  }catch(e){txt('jlRepoMessage',String(e.message||e));enable();}
 });
 const functional=el('button','Preparar ajuste do pedido original');functional.type='button';functional.className='primary';functional.id='jlWebFunctionalResume';
 functional.addEventListener('click',async()=>{
  if(ghBusy||ghRequest||!key||!data)return;
  functional.disabled=true;try{
   const fields=webFunctionalFields(r,tag);if(!fields)throw Error('Pedido original divergente.');
   const owner=ownerOf(r)==='radar-regulatorio'?'organizacao':'pessoal';if(ghAccount!==owner)switchAccount(owner);
   assertResultAccount(r,owner,owner==='organizacao'?{nome:r.repositorio,id:r.repositorio_id}:null);
   ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};
   await ghDispatch('propor',fields);
  }catch(e){txt('jlRepoMessage',String(e.message||e));functional.disabled=false;}
 });
 const alternatives=el('details','');alternatives.append(el('summary','Outras soluções, somente se corresponderem ao pedido'),choose,operation,contractBox,note,button);
 box.replaceChildren(el('h3','Retomar pedido original'),el('p','Pedido preservado: '+r.pedido.objetivo),el('p','O JL localizará os campos e consultará referências autorizadas quando solicitadas. Nenhuma publicação será iniciada.'),functional,alternatives,el('p','Se essa alternativa não atende ao pedido, não confirme. Nenhuma publicação será iniciada.'));
 openGuide('jlReviewPanel');
 return true;
}

function ghRender(result,tag){
 assertResultAccount(result,ghRequestAccount);
 if(ghOperation==='publicar'&&result.rota==='restauracao_seletiva_radar'&&result.solicitacao===ghRequest&&tag==='jl-github-'+ghRequest&&result.repositorio_id===1512923201&&result.publicado===false){
  if(result.restaurado===true){if(!publishedReceipt||!reciboRestaurado(result,publishedReceipt))throw Error('Recibo da restauração divergente.');mostrarRestaurado(result);txt('jlEditInfo','Restauração confirmada.');}
  else{const box=$id('jlNextStep');box.hidden=false;box.replaceChildren(el('h3','Restauração bloqueada com segurança'),el('p',String(result.motivo||'Verifique a execução privada; não repita.')));mostrarRecuperacaoAutonoma(result,box);}
  return;
 }
 if(ghOperation==='propor'){
  if(result.schema!=='jl-github-edicao-v1'||result.solicitacao!==ghRequest||result.operacao!=='propor'||result.publicado!==false||result.alterou_projeto!==false)throw Error('Candidato divergente.');
  clearCandidate();
  const atual=missaoVerificada(result,tag);if(atual&&(!latestPrivate||atual.checkpoint>=latestPrivate.checkpoint)){latestPrivate=atual;if(data)render();}
  const analysis=result.analise_projeto;
 if(analysis&&analysis.schema==='jl-analise-projeto-v1'){const paths=(analysis.arquivos_relevantes||[]).map(x=>String(x.caminho));txt('jlPlanEvidence',String(analysis.diagnostico||'')+' · '+analysis.arquivos_lidos+' arquivos lidos.'+(paths.length?' Arquivos relevantes: '+paths.join(', '):''));}
 renderProjectRules(analysis?.regras_projeto);
 const contratoDescoberto=resumoContratoDescoberto(analysis?.contrato_descoberto);
 if(contratoDescoberto)txt('jlPlanEvidence',($id('jlPlanEvidence')?.textContent||'')+contratoDescoberto);
 const contrastes=resumoCenariosContrastantes(analysis?.cenarios_contrastantes);
 if(contrastes&&!result.feedback_opcoes)txt('jlPlanEvidence',($id('jlPlanEvidence')?.textContent||'')+contrastes);
 const ctx=result.contexto_modelo;
 if(ctx&&['fontes_integrais','unidades_estruturais'].includes(ctx.estrategia)&&Array.isArray(ctx.arquivos)&&ctx.arquivos.length>=2&&ctx.arquivos.length<=4&&Number.isSafeInteger(ctx.bytes_envelope)&&ctx.bytes_envelope>0&&ctx.bytes_envelope<=33000){
  const integrals=ctx.arquivos.filter(x=>x.integral===true).length;
  const units=ctx.arquivos.reduce((n,x)=>n+(Array.isArray(x.trechos)&&x.trechos.length<=20?x.trechos.length:0),0);
  const old=$id('jlPlanEvidence')?.textContent||'';
  const budget=Number.isSafeInteger(ctx.estimativa_tokens_total)&&Number.isSafeInteger(ctx.limite_estimado_tokens)&&ctx.estimativa_tokens_total>0&&ctx.estimativa_tokens_total<=ctx.limite_estimado_tokens?' Estimativa de tokens, incluindo saída: '+ctx.estimativa_tokens_total+'/'+ctx.limite_estimado_tokens+'.':'';
  const lessons=Array.isArray(ctx.aprendizados_pertinentes)?' '+ctx.aprendizados_pertinentes.length+' aprendizados selecionados para esta missão.':'';
  txt('jlPlanEvidence',old+' Contexto da missão: '+integrals+' arquivo(s) integral(is), '+units+' unidades documentadas. '+ctx.bytes_envelope+' bytes no orçamento.'+budget+lessons+' Seleção de contexto não significa correção aprovada.');
 }
 const aut=result.autonomia_local;
 if(!result.feedback_opcoes&&aut&&aut.modelo===false&&aut.groq===false&&Number.isSafeInteger(aut.alternativas_avaliadas)&&aut.alternativas_avaliadas>=0){
  const old=$id('jlPlanEvidence')?.textContent||'';
  txt('jlPlanEvidence',old+' Busca local sem Groq: '+aut.alternativas_avaliadas+' alternativas avaliadas. '+(aut.estado==='hipotese_validada_nos_casos'?'Hipótese numérica validada nos casos, projeto ainda não homologado.':'Bloqueio: '+String(aut.motivo||'evidência insuficiente')+'. Nenhuma chamada a modelo.')+resumoReparoEstrutural(aut.reparo_estrutural)+resumoEquivalenciaPedido(aut.equivalencia_pedido));
 }
 const detail=result.estado==='aguardando_revisao'?'Candidato isolado. Sintaxe verificada; aguarda testes operacionais.'+(Array.isArray(result.arquivos_alterados)?' '+result.arquivos_alterados.length+' arquivo(s) em um único candidato.':''):('Bloqueio: '+(result.bloqueio||result.diagnostico||'consulte o resultado privado'));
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
  const vi=result.validacao_integrada,basevi=result.validacao_integrada_base;
  const counts=x=>x?.schema==='jl-validacao-integrada-v1'&&Number.isSafeInteger(x.total)&&Number.isSafeInteger(x.aprovados)&&x.total>0&&x.aprovados>=0&&x.aprovados<=x.total;
  if(counts(vi)){
   const box=$id('jlIntegratedTests');box.hidden=false;box.replaceChildren(el('strong','Testes automáticos do projeto: '+vi.aprovados+'/'+vi.total+' '+(vi.estado==='aprovada'?'APROVADOS':'REPROVADOS')));
   if(counts(basevi))box.append(el('p','Antes: '+basevi.aprovados+'/'+basevi.total+' · Candidato: '+vi.aprovados+'/'+vi.total+'.'));
   if(Array.isArray(result.tentativas)){for(const t of result.tentativas){if(counts(t.validacao_integrada))box.append(el('p','Tentativa '+t.numero+': '+t.validacao_integrada.aprovados+'/'+t.validacao_integrada.total+' testes aprovados.'));}}
   if(Array.isArray(result.arquivos_alterados))box.append(el('p','Arquivos em um único candidato: '+result.arquivos_alterados.join(', ')));
   if(Array.isArray(vi.reprovados)&&vi.reprovados.length)box.append(el('p','Critérios reprovados: '+vi.reprovados.join(', ')));
   box.append(el('p','Validação isolada, sem rede ou credenciais. Sua avaliação operacional continua necessária.'));
   functional+=' · Contrato integrado: '+vi.aprovados+'/'+vi.total+' aprovados.';
  }
  txt('jlEditInfo',detail+' · checkpoint '+result.checkpoint+' · tentativas '+(result.tentativas||[]).length+functional);
  if(result.estado==='aguardando_revisao'&&result.sintaxe_validada===true&&/^[a-f0-9]{64}$/.test(result.aprovacao_sha256||'')&&/^[a-f0-9]{64}$/.test(result.restore_sha256||'')&&/^[a-f0-9]{64}$/.test(result.teste_zip_sha256||'')){
   editResult={...result,tag};txt('jlEditDiff',String(result.diff_preview||'').slice(0,12000));
   const a=el('a','Baixar testes · checkpoint '+result.checkpoint+' · '+result.solicitacao.slice(0,8)+' ↗');const assetName=result._assetName||'TESTE_CANDIDATO.zip';a.href='https://github.com/'+REPO+'/releases/download/'+encodeURIComponent(tag)+'/'+encodeURIComponent(assetName);a.target='_blank';a.rel='noopener noreferrer';const detalhe=el('details','');detalhe.append(el('summary','Arquivos técnicos opcionais'),a);$id('jlEditDownload').append(detalhe);
   txt('jlRepoMessage',result.repositorio?.toLowerCase()==='radar-regulatorio'?'Proposta pronta para teste. Este projeto possui publicação seletiva por outra etapa.':'Proposta pronta, aguardando validação de Marina.');mostrarEtapaCandidato(editResult);void prepareTrial(editResult);
  }else if(mostrarReferenciaAviso(result,tag)){txt('jlRepoMessage','Escolha a referência visual antes de continuar.');}else if(mostrarWebContinuity(result,tag)){txt('jlRepoMessage','Escopo disponível para avaliação.');}else if(mostrarCriacaoPrivada(result,tag)){txt('jlRepoMessage','Candidato de criação privado homologado; aplicação não habilitada.');}else if(result.feedback_opcoes?.schema==='jl-feedback-opcoes-verificado-v1'){if($id('jlDiscoveredRules'))$id('jlDiscoveredRules').open=false;txt('jlRepoMessage','Aprendizado registrado no checkpoint. Nenhuma correção aplicada.');mostrarContinuidade(result,tag);}else if(mostrarOpcoesPrivadas(result,tag)){txt('jlRepoMessage','Alternativas prontas para avaliação. Projeto preservado.');}else txt('jlRepoMessage','Jean Luc preservou o projeto. Consulte o diagnóstico.');
  mostrarContratoWeb(result,$id('jlEditDownload'));
  if(identidadeResumoRelatorio(result,tag)){
   montarRelatorioPrivado(result,tag,$id('jlEditDownload'));
  }
  return;
 }
 if(result.schema==='jl-github-resultado-v1'&&result.solicitacao===ghRequest&&ghOperation==='publicar'&&result.operacao==='publicar'&&result.rota==='publicacao_seletiva_radar'&&result.publicado===false&&result.repositorio==='radar-regulatorio'&&result.repositorio_id===1512923201){const box=$id('jlNextStep');box.hidden=false;box.replaceChildren(el('h3',result.estado==='publicacao_seletiva_em_verificacao'?'Publicação em verificação':'Publicação bloqueada com segurança'),el('p','Radar não confirmado como publicado. '+String(result.motivo||'Consulte a execução privada.')+(result.arquivo?' · '+result.arquivo:'')));mostrarRecuperacaoAutonoma(result,box);txt('jlEditInfo','Não repita antes de confirmar a execução. O candidato e a aprovação continuam no histórico.');return;}
 if(result.schema!=='jl-github-resultado-v1'||result.solicitacao!==ghRequest||result.operacao!==ghOperation||result.publicado!==(['publicar','verificar_publicacao'].includes(ghOperation)))throw Error('Resposta do núcleo divergente.');
 if(result.operacao==='listar'){
  ghRepos=Array.isArray(result.repositorios)?result.repositorios.filter(r=>typeof r?.nome==='string'&&!protectedRepo(r)&&(ghAccount==='pessoal'||validOrgRepo(r))):[];if(ghAccount==='organizacao'&&(new Set(ghRepos.map(r=>r.nome.toLowerCase())).size!==ghRepos.length||new Set(ghRepos.map(r=>r.id)).size!==ghRepos.length))throw Error('Catálogo da organização ambíguo.');if(ghAccount==='pessoal'){personalRefsComplete=result.lista_completa!==false;personalRepos=ghRepos.slice();window.dispatchEvent(new CustomEvent('jl-catalogo-projetos',{detail:personalRepos}));}ghTree=null;clearCandidate();
  fillProjectChoices($id('jlRepoSelect'),ghRepos);txt('jlRepoState',ghRepos.length+' projetos autorizados · '+expectedOwner(ghAccount)+(ghAccount===JL_SEDE.conta?' + núcleo próprio':''));txt('jlRepoInfo','Escolha um repositório e inspecione a versão.');$id('jlRepoFile').replaceChildren(repoOption('','Selecione um projeto'));
 }else if(result.operacao==='inspecionar'){
  ghTree=result;showProjectSummary(result);const s=$id('jlRepoFile');s.replaceChildren(repoOption('','Selecione...'));
  for(const f of result.arquivos||[])s.append(repoOption(f.caminho,f.caminho));
  if((result.arquivos||[]).length===1){s.value=result.arquivos[0].caminho;txt('jlRepoFileInfo','Único arquivo elegível selecionado.');}
  txt('jlRepoInfo',expectedOwner(ghAccount)+'/'+result.repositorio+' · '+result.ramo+' · commit '+result.commit.slice(0,12)+' · '+result.total_elegiveis+' arquivo(s) elegível(is)'+(result.incompleto?' (listagem parcial)':''));
 }else if(result.operacao==='ler'){
  txt('jlRepoFileInfo',result.arquivo+' · '+result.linhas+' linhas · '+result.bytes+' bytes · SHA verificado: '+result.sha256.slice(0,12)+'. Código lido pelo núcleo sem copiar sua íntegra para o catálogo.');
 }else if(result.operacao==='aplicar'){if(result.aplicado_em_main!==false||result.testes_operacionais_aprovados!==true||! /^[a-f0-9]{40}$/.test(result.commit||''))throw Error('Resultado de aplicação divergente.');editResult=null;txt('jlEditInfo','Candidato aplicado em '+result.ramo_candidato+' · commit '+result.commit+'. Main preservada.');clear('jlEditDownload');mostrarPublicacao(result);
 }else if(['publicar','verificar_publicacao'].includes(result.operacao)){if(result.estado!=='codigo_publicado'||! /^[a-f0-9]{40}$/.test(result.commit||'')||! /^[a-f0-9]{64}$/.test(result.aprovacao_sha256||'')||result.ramo_restauracao!=='jl-restauracao-'+result.aprovacao_sha256.slice(0,16))throw Error('Recibo de publicação divergente.');mostrarPublicado(result);atualizarHistoricoPublicado(result);txt('jlEditInfo',linkPublicadoVerificado(result)?'Código publicado e endereço do site confirmado.':'Código publicado e confirmado.');}else if(result.operacao==='criar'&&result.criado===true&&typeof result.privado==='boolean'&&result.publicado===false){
  const div=$id('jlRepoRun');div.replaceChildren(el('strong','Repositório '+(result.privado?'privado':'público')+' criado: '+result.repositorio),el('p','Autorize o novo projeto na instalação da GitHub App e atualize a lista.'));
  const a=el('a','Abrir repositório ↗');a.href='https://github.com/marinamartinsquimica-beep/'+encodeURIComponent(result.repositorio);a.target='_blank';a.rel='noopener noreferrer';div.append(a);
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
   const pp=(found[0].assets||[]).find(x=>x.name==='PREVIA_CANDIDATO.html'&&Number.isSafeInteger(x.id));if(pp)result._previewAssetId=pp.id;
  }else {const release=await api('/repos/'+REPO+'/releases/tags/jl-github-'+ghRequest);tag=release.tag_name;result=JSON.parse(release.body);}
  if(result.rota==='restauracao_seletiva_radar'&&result.restaurado===true){
   if(!uuid(result.publicacao_original))throw Error('Identidade da restauração divergente.');
   const tag0='jl-github-'+result.publicacao_original;const prior=await api('/repos/'+REPO+'/releases/tags/'+tag0);const r0=JSON.parse(prior.body);
   if(prior.tag_name!==tag0||!restauravelRadar(r0)||!reciboRestaurado(result,r0))throw Error('Recibo original divergente.');
   publishedReceipt=r0;
  }
  if(ghOperation==='listar'&&avisoCatalogo?.request===ghRequest)try{await recuperarAvisoCatalogo();}catch(e){avisoCatalogo=null;txt('jlHistoryStatus','O catálogo foi carregado, mas o pedido não pôde ser reaberto. Retome o checkpoint pelo Histórico.');}
  ghRender(result,tag);
  const op=ghOperation;let state='Finalizado',message=(OP_LABEL[op]||'Operação')+' concluída. Resultado privado verificado.';
  if(op==='propor'){state=editResult?'Revisão pendente':result.feedback_opcoes?.schema==='jl-feedback-opcoes-verificado-v1'?'Aprendizado registrado':result.previa_opcoes?.tipo==='opcoes_de_regra_isoladas'?'Opções para revisar':criacaoPreparada(result,tag)?'Criação em laboratório':'Bloqueado';message=editResult?'Candidato preparado. Confira os testes e o ponto de restauração antes de autorizar.':state==='Opções para revisar'?'Compare as alternativas no arquivo temporário e registre suas decisões.':state==='Aprendizado registrado'?'Decisões guardadas. Use o botão da próxima etapa para continuar; nenhuma publicação foi solicitada.':state==='Criação em laboratório'?'Criação homologada em laboratório. Baixe o candidato privado; implantação ainda bloqueada.':'Nenhuma alteração preparada. Veja o diagnóstico da análise; o projeto original foi preservado.';}
  if(op==='aplicar')message='Alteração aplicada somente em ramo candidato. Use PUBLICAR para autorizar a versão final.';
 if(['publicar','verificar_publicacao'].includes(op)){if(result.rota==='restauracao_seletiva_radar'){state=result.restaurado?'Restaurado':'Bloqueado';message=result.restaurado?'Versão anterior restaurada e site verificado.':'Restauração não confirmada. Não repita.';}else if(result.rota==='publicacao_seletiva_radar'&&!result.publicado){state='Bloqueado';message='Publicação não confirmada; consulte o resultado seguro, sem repetir.';}else message=result.site_verificado?'Publicação concluída. Site verificado.':'Código publicado. A confirmação do site está pendente.';}
  finishGithub(r,state,result.checkpoint,message);
 }catch(e){txt('jlRepoMessage',e.message||'Operação indisponível.');progress(ghOperation,'Aguardando confirmação do resultado','Última consulta: '+new Date().toLocaleTimeString('pt-BR')+' · '+(e.message||'Falha transitória'),'Consultando');}
 finally{ghBusy=false;controls();if(historyRefreshAfterPublish&&!ghRequest&&key&&data&&!busy){historyRefreshAfterPublish=false;void recoverReviews();}}
}
async function ghDispatch(op,fields={}){
 if(!key||!data||busy||ghBusy||ghRequest||requestId)return;
 if(!['listar','inspecionar','ler','criar','propor','aplicar','publicar','verificar_publicacao'].includes(op))return;
 let project=null;
 const seletivo=op==='publicar'&&fields.confirmar==='PUBLICAR_SELETIVO_RADAR';
 const restauracao=op==='publicar'&&fields.confirmar==='RESTAURAR_VERSAO_RADAR';
 if(restauracao&&(!restauravelRadar(publishedReceipt)||fields.repositorio!==publishedReceipt.repositorio||fields.release!==publishedReceipt.release_publicacao||fields.aprovacao!==publishedReceipt.aprovacao_sha256||fields.commit!==publishedReceipt.commit||ghAccount!=='organizacao'))return;
 if(seletivo&&(!radarSeletivo(editResult)||!relatorioEscopoAprovado(editResult,internalReport)||fields.repositorio!==editResult.repositorio||fields.release!==editResult.tag||fields.aprovacao!==editResult.aprovacao_sha256||fields.commit!==editResult.commit_original||fields.relatorio!==JSON.stringify(internalReport)))return;
 const auto=fields.modo==='automelhoria';
 const own=ownSelfEnabled()&&ghAccount===JL_SEDE.conta&&fields.repositorio===SELF_REPO&&['propor','aplicar'].includes(op);
 if(auto&&!own){txt('jlRepoMessage','Automelhoria fora da interface própria.');return;}
 if(ghAccount==='organizacao'){
  if(op==='criar'||(op==='aplicar'&&String(fields.repositorio||'').toLowerCase()==='radar-regulatorio')){txt('jlRepoMessage','Operação ainda não autorizada nesta organização.');return;}
  if(op!=='listar'){
   const chosen=op==='verificar_publicacao'?publishedReceipt:op==='publicar'?(restauracao?publishedReceipt:seletivo?editResult:publishReceipt):op==='aplicar'?editResult:['ler','propor'].includes(op)?ghTree:null;
   if(chosen){if(!orgIdentity(chosen)||chosen.repositorio!==fields.repositorio||(auto&&(chosen.repositorio_id!==JL_SEDE.selfId||!(chosen.automelhoria===true||chosen.modo==='automelhoria')))){txt('jlRepoMessage','Identidade do projeto divergente.');return;}project={nome:chosen.repositorio,id:chosen.repositorio_id};}
   else if(op==='inspecionar'){const matches=ghRepos.filter(r=>validOrgRepo(r)&&r.nome===fields.repositorio);if(matches.length!==1){txt('jlRepoMessage','Escolha um projeto autorizado da organização.');return;}project={nome:matches[0].nome,id:matches[0].id};}
   else {txt('jlRepoMessage','Escolha o projeto antes da missão.');return;}
  }
 }
 if(op==='verificar_publicacao'&&(!publishedReceipt||publishedReceipt.publicado!==true||fields.repositorio!==publishedReceipt.repositorio||fields.commit!==publishedReceipt.commit||fields.aprovacao!==publishedReceipt.aprovacao_sha256||fields.release!==publishedReceipt.release_publicacao||fields.confirmar!=='VERIFICAR_PUBLICACAO'||ownerOf(publishedReceipt)!==expectedOwner(ghAccount)))return;
 if(op==='publicar'&&!seletivo&&!restauracao&&(!publishReceipt||!reciboPublicavel(publishReceipt)||fields.repositorio!==publishReceipt.repositorio||fields.commit!==publishReceipt.commit||fields.aprovacao!==publishReceipt.aprovacao_sha256||fields.release!=='jl-github-'+publishReceipt.solicitacao||fields.confirmar!=='PUBLICAR_CANDIDATO'||ownerOf(publishReceipt)!==expectedOwner(ghAccount)))return;
 if(PROTECTED_NAMES.has(String(fields?.repositorio||'').toLowerCase())&&!(own&&auto)){txt('jlRepoMessage','Núcleo protegido: edição comum não permitida.');return;}
 ghRequestProject=project;ghRequestAccount=ghAccount;ghRequest=crypto.randomUUID();ghOperation=op;if(op==='listar'&&avisoCatalogo&&avisoCatalogo.request===null)avisoCatalogo.request=ghRequest;else if(avisoCatalogo&&op!=='listar')avisoCatalogo=null;ghFlow=['propor','aplicar','publicar','verificar_publicacao'].includes(op)?editWorkflow:ghWorkflow;ghRunId=null;ghStarted=Date.now();ghApplyTarget=op==='aplicar'?(String(fields.release||'').match(/^jl-estado-cp-\d+-([a-f0-9-]{36})$/)||[])[1]||null:null;ghBusy=true;savePending();controls();
 openGuide('jlProgressCard');txt('jlRepoRun','Solicitação privada sendo enviada.');txt('jlRepoMessage','');progress(op,'Enviando solicitação privada','Aguarde o registro no GitHub. Não envie outra vez.','Enviando');
 if(op==='aplicar')clearCandidate('Aplicação em ramo candidato iniciada.');
 try{await api(ghFlow+'/dispatches',{method:'POST',body:{ref:'main',inputs:{operacao:op,solicitacao:ghRequest,...fields,conta:ghRequestAccount,...(ghRequestProject?{repositorio_id:String(ghRequestProject.id)}:{})}}});txt('jlRepoRun','Solicitação privada enviada.');}
 catch(e){txt('jlRepoMessage','Não repita: '+(e.message||'Envio incerto'));}
 finally{ghBusy=false;controls();}
 await ghCheck();if(ghRequest&&!ghTimer)ghTimer=setInterval(ghCheck,10000);
}
window.addEventListener('jl-local-project-opened',()=>{if(ghRequest||ghBusy)return;resetRevision();ghTree=null;$id('jlRepoSelect').value='';$id('jlProjectSummary').hidden=true;clearCandidate('Projeto local em consulta. Nenhuma missão GitHub ativa.');txt('jlRepoInfo','Projeto do computador aberto apenas para consulta. Para enviar missão, selecione um projeto GitHub.');controls();openGuide('jlLocalSummary');});
$id('jlContaGithub').addEventListener('change',()=>{if(ghRequest||ghBusy||busy){$id('jlContaGithub').value=ghAccount;return;}switchAccount($id('jlContaGithub').value);});
$id('jlRepoList').addEventListener('click',()=>ghDispatch('listar'));
$id('jlRepoSelect').addEventListener('change',()=>{resetRevision();$id('jlManualFile').checked=false;ghTree=null;$id('jlProjectSummary').hidden=true;$id('jlLocalSummary').hidden=true;clearCandidate();$id('jlRepoFile').replaceChildren(repoOption('','Inspecione o projeto'));txt('jlRepoInfo','');txt('jlRepoFileInfo','');const out=$id('jlFileSuggestion');if(out)out.textContent='';controls();});
$id('jlRepoOpen').addEventListener('click',()=>{const n=$id('jlRepoSelect').value;if(n===CORE_REPO)return inspectCore();if(n===SELF_REPO)return inspectSelf();if(!ghRepos.some(x=>x.nome===n))return;return ghDispatch('inspecionar',{repositorio:n});});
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
 const priv=$id('jlRepoVisibility').value==='privado';
 if(!await central('Criar repositório '+(priv?'privado':'público'),'Criar '+n+' com README inicial? '+(priv?'Somente pessoas autorizadas poderão ver o repositório.':'O repositório ficará visível na internet.')+' Nenhum site será publicado.',{confirm:true,action:'Criar '+(priv?'privado':'público')}))return;
 return ghDispatch('criar',{repositorio:n,descricao:desc,confirmar:priv?'CRIAR_PRIVADO':'CRIAR_PUBLICO'});
});
$id('jlEditReport').addEventListener('change',()=>{internalReport=null;controls();});
$id('jlOpenPreview')?.addEventListener('click',openTrialPreview);$id('jlTrialReport')?.addEventListener('click',makeTrialReport);$id('jlTrialDownload')?.addEventListener('click',downloadTrialReport);$id('jlPreviewDialog')?.addEventListener('close',()=>{const dialog=$id('jlPreviewDialog');if(dialog?.open)return;previewContext=null;encerrarEntradaLocal();const f=$id('jlPreviewFrame');if(f){f.removeAttribute('srcdoc');f.setAttribute('sandbox','');f.src='about:blank';}const sc=$id('jlPreviewScenarios');if(sc){sc.replaceChildren();sc.hidden=true;}});
$id('jlRecoverReview')?.addEventListener('click',recoverReviews);$id('jlRecoverSelect')?.addEventListener('change',controls);$id('jlRecoverOpen')?.addEventListener('click',()=>{const h=recoverable.find(x=>x.id===$id('jlRecoverSelect').value);if(h)void (h.state==='Correção solicitada'?retomarCorrecaoSalva(h):reopenReview(h));});
function splitCriteria(raw,goal){
 const source=raw.trim()||'';
 const parts=[];let buf='',depth=0;
 const push=()=>{const x=buf.trim().replace(/^[-•]\s*/,'');if(x)parts.push(x);buf='';};
 for(let i=0;i<source.length;i++){const c=source[i];if(c==='('||c==='{'||c==='[')depth++;if(c===')'||c==='}'||c===']')depth=Math.max(0,depth-1);
  if(c==='\n'&&depth===0){push();continue;}
  buf+=c;
  if(depth===0&&(c===';'||((c==='.'||c==='!'||c==='?')&&/\s/.test(source[i+1]||'')&&!/\b(?:Ex|Sr|Sra|Art|Dr|Dra|n|etc)\.$/i.test(buf))))push();
 }
 push();return parts;
}
function organizeCriteria(){const box=$id('jlEditCriteria');let parts;
 try{parts=splitCriteria(criteriosContinuidade(box.value),$id('jlEditGoal').value);const effective=window.JLPermanentRules.merge(parts,$id('jlEditGoal').value.trim());box.value=parts.join('\n');txt('jlCriteriaHint',parts.length+' regra(s) específica(s) e '+(effective.length-parts.length)+' critério(s) automático(s). Revise o resumo antes de enviar.');return effective.join('\n');}catch(e){txt('jlCriteriaHint',e.message);return null;}
}
$id('jlSplitCriteria').addEventListener('click',organizeCriteria);
$id('jlEditPropose').addEventListener('click',async()=>{
 if(!ghTree||window.JLPedido?.pendente('github'))return;
 const manual=(!revisionContext&&$id('jlManualFile').checked)||ghTree.automelhoria===true;
 const f=manual?ghTree.arquivos.find(v=>v.caminho===$id('jlRepoFile').value):{caminho:'__PROJETO__',blob:'AUTO',bytes:0};if(!f)return;
 let objetivo=$id('jlEditGoal').value.trim();if(!objetivo)return;const criterios=organizeCriteria();if(!criterios){openGuide('jlEditCriteria');$id('jlEditCriteria').focus();return;}
 if($id('jlSemModelo')?.checked&&ghTree.automelhoria===true){txt('jlEditInfo','A automelhoria declarativa ainda não possui busca local homologada. Nenhuma chamada ao Groq será feita.');return;}
 if($id('jlSemModelo')?.checked){
  if(revisionContext){const feedback=$id('jlRevisionFeedback').value.trim();if(!feedback&&!revisionContext.retomada){txt('jlRevisionTitle','Descreva o que não funcionou.');return;}if(feedback)objetivo+='\nAjuste solicitado após o teste: '+feedback;if(objetivo.length>2000){txt('jlRevisionTitle','O pedido e o ajuste excedem o limite; encurte o texto.');return;}}
  if(!await central('Autonomia sem Groq','Buscar alternativas nos casos verificados do projeto, sem chamada a modelo externo. Se não houver evidência suficiente, o Jean Luc bloqueia e explica. Nenhuma publicação ou alteração no projeto.\n\nPedido revisado:\n'+objetivo+'\n\nRegras e critérios:\n'+criterios,{confirm:true,action:'Autorizar busca local'}))return;
  clearCandidate('Busca autônoma iniciada, sem Groq.');resetRevision();
  return ghDispatch('propor',{repositorio:ghTree.repositorio,commit:ghTree.commit,arquivo:'__PROJETO__',blob:'AUTO',objetivo,criterios,modo:'externo',confirmar:'AUTORIZO_AUTONOMIA_SEM_MODELO'});
 }
 // Editing the request directly after a candidate exists is also a revision.
 if(!revisionContext&&editResult&&editResult.repositorio===ghTree.repositorio){
  startRevision(false);txt('jlRevisionTitle','Ajustar o pedido anterior');return;
 }
 const revisao=revisionContext;
 const feedback=revisao?$id('jlRevisionFeedback').value.trim():'';
 if(revisao&&(!feedback||feedback.length>1800)){txt('jlRevisionTitle','Explique o que precisa ser diferente antes de enviar.');openGuide('jlRevisionFeedback');return;}
 if(revisao&&(revisao.repo!==ghTree.repositorio||revisao.commit!==ghTree.commit)){txt('jlRevisionTitle','A base do projeto mudou. Reabra a missão anterior para corrigir com segurança.');return;}

 if(!objetivo||!criterios||objetivo.length>2000||criterios.length>2000||f.bytes>900*1024){txt('jlEditInfo','Defina objetivo e critérios e selecione fonte até 900 KiB.');return;}
 const two=$id('jlEditTwo').checked,auto=ghTree.automelhoria===true;
 if(!await central(auto?'Autorizar automelhoria':'Preparar candidato',(auto?'Criar ou ajustar extensão declarativa própria. ':!manual?'Analisar o conteúdo do projeto selecionado no ambiente privado. Se localizar um escopo seguro, enviar somente os arquivos relevantes (até quatro) ou seus trechos ao modelo. Uma missão integrada nunca publica. ':f.bytes>12000?'Enviar somente trechos selecionados do arquivo grande. ':'Enviar somente o arquivo selecionado, ' )+(revisao?'O contexto e a correção do candidato anterior serão incluídos. ':'')+'Objetivo e critérios à Groq existente para '+(two?'até duas chamadas':'uma chamada')+' supervisionada(s)? Nenhuma alteração ou publicação no repositório.\n\nPedido revisado:\n'+objetivo+'\n\nCritérios independentes:\n'+criterios,{confirm:true,action:'Autorizar modelo'}))return;
 clearCandidate(revisao?'Preparando a nova versão corrigida.':'Preparando um novo candidato.');
 const revisaoFields=revisao?{release:revisao.tag,aprovacao:revisao.hash,relatorio:JSON.stringify({schema:'jl-revisao-v1',feedback})}:{};
 resetRevision();
 return ghDispatch('propor',{...revisaoFields,repositorio:ghTree.repositorio,commit:ghTree.commit,arquivo:f.caminho,blob:f.blob,objetivo,criterios,modo:auto?'automelhoria':'externo',confirmar:auto?(two?'AUTO_ATE_DUAS_CHAMADAS_GROQ':'AUTO_UMA_CHAMADA_GROQ'):(two?'AUTORIZO_ATE_DUAS_CHAMADAS_GROQ':'AUTORIZO_UMA_CHAMADA_GROQ')});
});
$id('jlEditApply').addEventListener('click',async()=>{
 if(!editResult)return;
 if(ownerOf(editResult)!==expectedOwner(ghAccount)){txt('jlApplicationState','Candidato de outra conta. Reabra a missão correta.');return;}
 if(['reprovada','bloqueada'].includes(editResult.validacao_integrada?.estado)){txt('jlApplicationState','Os testes automáticos não foram aprovados. Solicite correção.');return;}
 if(editResult.repositorio?.toLowerCase()==='radar-regulatorio'){txt('jlApplicationState','Este projeto exige publicação seletiva; a aplicação genérica está indisponível.');return;}
 let rel=internalReport;
 if($id('jlEditReport').files?.length){const f=$id('jlEditReport').files[0];if(f.size>16000){txt('jlEditInfo','Relatório acima do limite.');return;}
  try{rel=JSON.parse((await f.text()).replace(/^\uFEFF/,''));}catch{txt('jlEditInfo','Relatório inválido.');return;}}
 if(!rel)return;
 if(!relatorioEscopoAprovado(editResult,rel)){txt('jlEditInfo','Relatório não corresponde exatamente ao candidato ou contém critérios pendentes/reprovados.');return;}
 if(!await central('Autorizar aplicação','Aplicar EXCLUSIVAMENTE em ramo candidato do projeto '+expectedOwner(ghAccount)+'/'+editResult.repositorio+'? Nenhuma publicação nem alteração de main.',{confirm:true,action:'Aplicar candidato'}))return;
 return ghDispatch('aplicar',{repositorio:editResult.repositorio,release:editResult.tag,aprovacao:editResult.aprovacao_sha256,relatorio:JSON.stringify(rel),modo:editResult.modo==='automelhoria'?'automelhoria':'externo',confirmar:editResult.modo==='automelhoria'?'APLICAR_AUTOMELHORIA':'APLICAR_CANDIDATO'});
});
$id('jlConnect').addEventListener('click',connect);
$id('jlDisconnect').addEventListener('click',()=>{disconnect();txt('jlPrivateMessage','Sessão encerrada.');});
$id('jlRefresh').addEventListener('click',async()=>{if(busy)return;busy=true;controls();try{await refresh();txt('jlPrivateMessage','Memória atualizada.');}catch(e){txt('jlPrivateMessage',e.message);}finally{busy=false;controls();}});
$id('jlRunStatus').addEventListener('click',()=>dispatch('status'));$id('jlRunSkill').addEventListener('click',()=>dispatch('testar_competencia'));
$id('jlCheckRun').addEventListener('click',check);window.addEventListener('pagehide',e=>{if(!e.persisted)disconnect();});
window.addEventListener('pageshow',()=>{if(sessionExpired()){disconnect();txt('jlPrivateMessage','Sessão encerrada. Conecte novamente.');}});
document.addEventListener('pointerdown',registerActivity,{passive:true});
document.addEventListener('keydown',registerActivity);
setInterval(()=>{if(sessionExpired()){disconnect();txt('jlPrivateMessage','Sessão encerrada por segurança. Conecte novamente.');}},30000);
for(const link of document.querySelectorAll?.('a[href^="#"]')||[]){if(link.id==='jlNextAction')continue;link.addEventListener?.('click',e=>{const h=link.getAttribute?.('href');if(h&&/^#[A-Za-z0-9_-]+$/.test(h)){e?.preventDefault?.();openGuide(h.slice(1));}});}
$id('jlNextAction')?.addEventListener('click',e=>{e.preventDefault();if(!key||!data){void startConnection();return;}const h=$id('jlNextAction').href;const id=String(h||'').split('#').at(-1);if(id)openGuide(id);});
$id('jlSuggestFile')?.addEventListener('click',suggestForGoal);
$id('jlManualFile')?.addEventListener('change',controls);
function resetRevision(){revisionContext=null;$id('jlRevisionBox').hidden=true;$id('jlRevisionFeedback').value='';}
function startRevision(restoreFields=true){
 if(!editResult)return;
 const r=editResult;
 if(radarSeletivo(r)){try{window.localStorage.removeItem(JL_SELETIVA_APROVACAO+r.aprovacao_sha256);}catch{}}
 if(!uuid(r.solicitacao)||!Number.isSafeInteger(r.checkpoint)||! /^[a-f0-9]{64}$/.test(r.aprovacao_sha256||''))return;
 if(!ghTree||ghTree.repositorio!==r.repositorio||ghTree.commit!==r.commit_original){if(r.modo==='automelhoria'){txt('jlEditInfo','A automelhoria precisa ser reaberta na mesma revisão do registro.');openGuide('github-projetos');return;}ghTree={repositorio:r.repositorio,commit:r.commit_original,arquivos:[],automelhoria:false,conta:r.conta,conta_id:r.conta_id,repositorio_id:r.repositorio_id};const sel=$id('jlRepoSelect');if(![...sel.children].some(x=>x.value===r.repositorio))sel.append(repoOption(r.repositorio,r.repositorio));sel.value=r.repositorio;txt('jlRepoInfo','Revisão original do candidato carregada: '+r.repositorio+' · '+r.commit_original.slice(0,12));}
 $id('jlManualFile').checked=false;
 const goal=$id('jlEditGoal'),crit=$id('jlEditCriteria');
 if(restoreFields){window.JLPedido?.limpar('github');if(r.pedido?.objetivo)goal.value=r.pedido.objetivo;if(r.pedido?.criterios)crit.value=criteriosContinuidade(r.pedido.criterios);}
 const feedback=trialRows.filter(c=>c.sel.value==='REPROVADO').map(c=>'Não funcionou: '+c.descricao+(c.obs.value?' — '+c.obs.value:'')).join('; ');
 revisionContext={id:r.solicitacao,repo:r.repositorio,repoId:r.repositorio_id,conta:ghAccount,commit:r.commit_original,tag:r.tag,hash:r.aprovacao_sha256,checkpoint:r.checkpoint};
 $id('jlRevisionBox').hidden=false;txt('jlRevisionTitle','Corrigir a versão CP'+r.checkpoint+' — sem publicar');
 $id('jlRevisionFeedback').value=feedback.slice(0,1800);salvarRascunhoCorrecao();
 history=history.map(h=>h.id===r.solicitacao?{...h,estado:'Correção solicitada'}:h);storageSet(window.localStorage,HIST_KEY,history);renderHistory();
 clearCandidate('Você pediu correção. A versão anterior foi preservada no histórico.');
 const modal=$id('jlPreviewDialog');if(modal?.open)modal.close();
 controls();openGuide('jlRevisionFeedback');
}
function newRequest(){window.JLPedido?.limpar('github');resetRevision();clearCandidate('Novo pedido. Nenhuma versão em revisão.');$id('jlEditGoal').value='';$id('jlEditCriteria').value='';controls();openGuide('jlEditGoal');}
$id('jlRequestCorrection')?.addEventListener('click',()=>startRevision());
$id('jlTrialReject')?.addEventListener('click',()=>startRevision());
$id('jlPreviewReject')?.addEventListener('click',()=>{const r=previewContext;if(r&&r.reconciliacao&&r.estado!=='aguardando_revisao'){const modal=$id('jlPreviewDialog');if(modal?.open)modal.close();reformularConciliacao(r);return;}startRevision();});
$id('jlNewRequest')?.addEventListener('click',newRequest);
$id('jlCancelRevision')?.addEventListener('click',newRequest);
for(const field of ['jlEditGoal','jlEditCriteria','jlRevisionFeedback'])$id(field)?.addEventListener('input',salvarRascunhoCorrecao);
$id('jlEditGoal')?.addEventListener('input',()=>{const out=$id('jlFileSuggestion');if(out)out.textContent='';controls();});
clearProgress();renderHistory();void renderExtensions();controls();showPage($id('inicio'));
})();

// MARINA MARTINS COSTA — 2026 | Portabilidade local supervisionada.
// O arquivo é exclusivamente local; nunca contém sessões, tokens, chaves ou arquivos dos projetos.
(()=>{
'use strict';
const oldOrigin='https://marinamartinsquimica-beep.github.io',newOrigin='https://radar-regulatorio.github.io';
const allowed=[oldOrigin,newOrigin],origin=location.origin;
const $$=id=>document.getElementById(id),status=$$('jlMigrationStatus');
if(!status||!allowed.includes(origin)||!location.pathname.startsWith('/jean-luc-interface/'))return;
const schema='jl-migracao-local-v1',limit=2*1024*1024;
const keys={draft:'jean-luc-interface-01',local:'jl-local-historico-012',git:origin===oldOrigin?'jean-luc-ui-historico-v06':'jean-luc-ui-historico-v06-organizacao',rules:window.JLPermanentRules.KEY};
const secret=/-----BEGIN [A-Z ]*PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|AKIA[A-Z0-9]{16}|(?:api.?key|password|senha|token|secret|chave.?privada)\s*[:=]\s*['"]?[A-Za-z0-9_./+=-]{16,}|Bearer\s+[A-Za-z0-9_.-]{20,}/i;
const txt=(s,max=2000)=>{if(typeof s!=='string'||s.length>max||s.includes('\0')||secret.test(s))throw Error('Texto fora do limite ou com possível credencial. Revise os dados antes de continuar.');return s;};
const id=s=>{s=txt(s,80);if(!/^[A-Za-z0-9_-]{1,80}$/.test(s))throw Error('Identificador inválido no histórico.');return s;};
const uint=n=>{if(!Number.isSafeInteger(n)||n<0)throw Error('Número inválido no histórico.');return n;};
const date=s=>{s=txt(s,40);if(!Number.isFinite(Date.parse(s)))throw Error('Data inválida.');return s;};
const hash=s=>{if(typeof s!=='string'||!/^[0-9a-f]{64}$/.test(s))throw Error('Hash inválido.');return s;};
const arr=(a,max,fn)=>{if(!Array.isArray(a)||a.length>max)throw Error('Histórico fora dos limites; nenhum dado foi modificado.');return a.map(fn);};
const unique=(a,k)=>{const m=new Set();for(const i of a){const v=i[k];if(m.has(v))throw Error('Identificador duplicado.');m.add(v)}return a;};
const path=s=>{s=txt(s,240);if(!s||s.startsWith('/')||s.includes('\\')||s.split('/').some(x=>!x||x==='..'||x==='.'))throw Error('Caminho inválido no histórico.');return s;};
function draft(v){if(v===null)return null;if(!v||typeof v!=='object')throw Error('Rascunhos inválidos.');
 const projects=unique(arr(v.projects,200,p=>({id:id(p.id),name:txt(p.name,200)})),'id'),ids=new Set(projects.map(p=>p.id));
 const missions=unique(arr(v.missions,1000,m=>({id:id(m.id),project:id(m.project),goal:txt(m.goal,4000),criteria:txt(m.criteria,6000),created:date(m.created)})),'id');
 if(!projects.length||!ids.has(v.selectedProject)||missions.some(m=>!ids.has(m.project)))throw Error('Vínculo de projeto divergente.');
 return {projects,missions,selectedProject:v.selectedProject};}
function local(v){return unique(arr(v,30,h=>{
 const modo=txt(h.modo,20);if(!['criar','editar'].includes(modo))throw Error('Modo local inválido.');
 return {id:id(h.id),date:uint(h.date),estado:txt(h.estado,80),modo,objetivo:txt(h.objetivo,4000),criterios:arr(h.criterios,50,c=>txt(c,2000)),permitidos:arr(h.permitidos,60,path),originais:arr(h.originais,60,f=>({caminho:path(f.caminho),sha256:hash(f.sha256)}))};}),'id');}
function github(v){return unique(arr(v,30,h=>{
 const conta=h.conta??'pessoal';if(!['pessoal','organizacao'].includes(conta))throw Error('Conta inválida.');
 const op=txt(h.op,30);if(!['listar','inspecionar','ler','criar','propor','aplicar','status','testar_competencia'].includes(op))throw Error('Operação inválida.');
 return {id:id(h.id),op,estado:txt(h.estado,100),conta,run:uint(h.run),numero:uint(h.numero),checkpoint:h.checkpoint==null?null:uint(h.checkpoint),time:uint(h.time)};}),'id');}
function data(v){if(!v||typeof v!=='object'||!['execucoes,missoes_locais,rascunhos','execucoes,missoes_locais,rascunhos,regras_permanentes'].includes(Object.keys(v).sort().join(',')))throw Error('Formato de dados inválido.');return {rascunhos:draft(v.rascunhos),missoes_locais:local(v.missoes_locais),execucoes:github(v.execucoes),regras_permanentes:window.JLPermanentRules.validar(v.regras_permanentes??[])};}
function parse(v){if(typeof v!=='string'||new TextEncoder().encode(v).length>limit)throw Error('Arquivo de migração acima de 2 MB.');const r=JSON.parse(v);
 if(!r||Object.keys(r).sort().join(',')!=='dados,origem,salvo,schema'||r.schema!==schema||!allowed.includes(r.origem))throw Error('Arquivo não reconhecido.');
 return {schema,origem:r.origem,salvo:date(r.salvo),dados:data(r.dados)};}
function read(storage,k,def){const v=storage.getItem(k);return v===null?def:JSON.parse(v);}
function collect(storage){return data({rascunhos:read(storage,keys.draft,null),missoes_locais:read(storage,keys.local,[]),execucoes:read(storage,keys.git,[]),regras_permanentes:read(storage,keys.rules,[])});}
function equal(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function mergeRecords(current,incoming,max){const m=new Map(current.map(x=>[x.id,x]));for(const x of incoming){
 if(m.has(x.id)&&!equal(m.get(x.id),x))throw Error('Há versões diferentes do mesmo registro. Nada foi sobrescrito; preserve o backup.');
 m.set(x.id,x);
 }if(m.size>max)throw Error('A união ultrapassa o limite do histórico. Nada foi sobrescrito; preserve os dois backups.');return [...m.values()];}
function mergeDraft(a,b){if(!a)return b;if(!b)return a;return draft({projects:mergeRecords(a.projects,b.projects,200),missions:mergeRecords(a.missions,b.missions,1000),selectedProject:a.selectedProject});}
function merge(a,b){return data({rascunhos:mergeDraft(a.rascunhos,b.rascunhos),missoes_locais:mergeRecords(a.missoes_locais,b.missoes_locais,30).sort((x,y)=>y.date-x.date),execucoes:mergeRecords(a.execucoes,b.execucoes,30).sort((x,y)=>y.time-x.time),regras_permanentes:[...new Set([...a.regras_permanentes,...b.regras_permanentes])]});}
function write(storage,next){
 const entries=[[keys.draft,next.rascunhos],[keys.local,next.missoes_locais],[keys.git,next.execucoes],[keys.rules,next.regras_permanentes]],before=entries.map(([k])=>[k,storage.getItem(k)]);
 try{for(const [k,v] of entries){if(v===null)storage.removeItem(k);else storage.setItem(k,JSON.stringify(v));}
  if(!equal(collect(storage),next))throw Error('Gravação não confirmada.');
 }catch(e){let ok=true;for(const [k,v] of before){try{if(v===null)storage.removeItem(k);else storage.setItem(k,v);}catch{ok=false;}}throw Error(ok?'Não foi possível restaurar. Dados anteriores preservados.':'Falha de armazenamento. Preserve seu arquivo de backup antes de tentar novamente.');}}
const say=s=>{status.textContent=s;};
function counts(d){return (d.rascunhos?.projects.length||0)+' projeto(s), '+(d.rascunhos?.missions.length||0)+' rascunho(s), '+d.missoes_locais.length+' registro(s) local(is) e '+d.execucoes.length+' execução(ões) GitHub e '+d.regras_permanentes.length+' regra(s) permanente(s) adicional(is).';}
$$('jlMigrationExport').addEventListener('click',()=>{try{
 const d=collect(window.localStorage),obj={schema,origem:origin,salvo:new Date().toISOString(),dados:d},s=JSON.stringify(obj,null,2);parse(s);
 const u=URL.createObjectURL(new Blob([s],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='JEAN_LUC_BACKUP_LOCAL_'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);say('Backup gerado neste dispositivo: '+counts(d)+' Nenhuma credencial ou arquivo de projeto incluído.');
 }catch(e){say('Backup não gerado: '+e.message);}});
$$('jlMigrationImport').addEventListener('change',async e=>{try{
 const file=e.target.files?.[0];if(!file)return;if(file.size>limit)throw Error('Arquivo acima de 2 MB.');
 const parsed=parse(await file.text()),before=collect(window.localStorage),proposed=merge(before,parsed.dados);
 if(!window.JLDialog?.open)throw Error('Confirmação indisponível; nenhum dado foi modificado.');
 if(!await window.JLDialog.open('Restaurar histórico local',counts(parsed.dados)+' Os registros locais serão unidos sem sobrescrever conflitos. Nenhuma missão será enviada.',{confirm:true,action:'Autorizar restauração local'}))return;
 if(!equal(before,collect(window.localStorage)))throw Error('O histórico mudou durante a confirmação. Exporte novamente antes de restaurar.');
 write(window.localStorage,proposed);say('Histórico restaurado e conferido: '+counts(proposed)+' Clique em Recarregar. Nenhuma missão foi iniciada.');$$('jlMigrationReload').hidden=false;
 }catch(err){say('Não restaurado: '+err.message);}finally{e.target.value='';}});
$$('jlMigrationReload').addEventListener('click',()=>location.reload());
})();
