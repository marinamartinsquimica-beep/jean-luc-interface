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
 const restricao=/\b(?:somente|apenas|exclusivamente|nao\s+(?:pode|deve|permita|altere|mude|envie|apague|duplicar|excluir)|sem\s+(?:alterar|mudar|apagar|excluir|duplicar|enviar)|(?:sempre|nunca)\b|(?:preserve|mantenha|conserve|respeite|garanta)\b)/;
 const condicao=/\b(?:quando|caso|se)\b[^.!?]{4,}\b(?:entao|deve|tem que|precisa|informe|avise|mostre|exiba|bloqueie|informa|avisa|adicione|salve|guarde|adiciono|faca|faz|verifique|permita)\b/;
 const modo=/\b(?:cruzamento|comparacao|agrupamento|calculo|soma|identificacao|consolidacao|cruza|compara|agrupa|calcula|soma|consolida)\b[^.!?]{0,100}\b(?:por|com base em|a partir de|pela|pelo)\b/;
 const estrutura=/\b(?:dados|campos|codigos|identificadores|valores)\b[^.!?]{0,140}\b(?:fixos|variaveis|mudam|nao mudam|permanecem)\b/;
 if(obrigacao.test(s)||restricao.test(s)||condicao.test(s)||modo.test(s)||estrutura.test(s))return'regra';
 return'contexto';
}
function analisar(raw){
 const original=String(raw||'').trim(),trechos=segmentos(original).map(texto=>({texto,tipo:tipo(texto)}));
 // Se não houver uma ação inequívoca, preserve o texto integral como pedido;
 // não exija uma construção de frase ou palavra-chave para deixar avançar.
 const regras=trechos.filter(t=>t.tipo==='regra').map(t=>t.texto);
 const objetivo=trechos.filter(t=>t.tipo!=='regra').map(t=>t.texto).join(' ');
 const temPedido=trechos.some(t=>t.tipo==='pedido');
 if(!objetivo||!temPedido)return {original,objetivo:original,regras:[],trechos,incerto:true};
 return {original,objetivo,regras,trechos,incerto:!regras.length};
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
  status.textContent=result.incerto?'Texto preservado no pedido. Não identifiquei regras independentes com segurança; você pode incluí-las abaixo.':result.regras.length+' regra(s) sugerida(s). Confira os dois campos e edite se necessário. Nenhuma execução iniciada.';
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
