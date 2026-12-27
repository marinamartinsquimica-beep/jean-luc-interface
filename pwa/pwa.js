// MARINA MARTINS COSTA — 2026
'use strict';
let installEvent=null,registration=null,registrationReady=null,updating=false,refreshing=false;
const appStatus=t=>{document.getElementById('pwaStatus').textContent=t;const settings=document.getElementById('jlSettingsVersionStatus');if(settings)settings.textContent=t;};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;appStatus('Instalação disponível neste navegador.')});
window.addEventListener('appinstalled',()=>{installEvent=null;appStatus('Aplicativo instalado.')});
$('installPwa').addEventListener('click',async()=>{
 if(installEvent){const ev=installEvent;try{const r=await window.JLDialog.install(async()=>{await ev.prompt();return ev.userChoice});if(!r)return;appStatus(r.outcome==='accepted'?'Instalação solicitada.':'Instalação cancelada.');installEvent=null}catch{appStatus('Não foi possível abrir a instalação.')}return;}
 if(location.protocol==='file:'){appStatus('Instalação exige o endereço HTTPS do GitHub Pages.');return;}
 appStatus('No Android/Chrome, abra o menu ⋮ e procure Instalar aplicativo. No iPhone/Safari: Compartilhar → Adicionar à Tela de Início.');
});
// Um clique inicia a verificação, aguarda a instalação e solicita a ativação.
// Nunca apaga os dados locais ou ativa uma versão incompleta.
function recarregarAtualizacao(){if(refreshing)return;refreshing=true;if(updating){try{sessionStorage.setItem('jl-pwa-atualizacao-concluida','1')}catch{}}location.reload();}
function esperarAtivacao(worker){
 return new Promise((resolve,reject)=>{
  let requested=false,finished=false;
  const timer=setTimeout(()=>finish(new Error('tempo de instalação excedido')),90000);
  function finish(error){if(finished)return;finished=true;clearTimeout(timer);worker.removeEventListener('statechange',check);error?reject(error):resolve();}
  function check(){
   if(worker.state==='redundant'){finish(new Error('instalação rejeitada'));return;}
   if(worker.state==='activated'){finish();return;}
   if(worker.state==='activating'){appStatus('Aplicando atualização…');return;}
   if(worker.state==='installed'){
    if(!requested){requested=true;appStatus('Aplicando atualização…');try{worker.postMessage('SKIP_WAITING');}catch(error){finish(error);}}
    return;
   }
   appStatus('Baixando e instalando atualização… aguarde.');
  }
  worker.addEventListener('statechange',check);check();
 });
}
$('updatePwa').addEventListener('click',async()=>{
 if(updating)return;
 if(!registrationReady){appStatus('Conecte-se ao GitHub Pages para verificar atualizações.');return;}
 updating=true;$('updatePwa').disabled=true;const settingsButton=$('jlSettingsUpdate');if(settingsButton)settingsButton.disabled=true;
 appStatus('Verificando atualização…');
 try{
  const reg=registration||await registrationReady;
  if(!reg)throw Error('modo offline indisponível');
  // Um download já em andamento não precisa ser iniciado novamente.
  let worker=reg.waiting||reg.installing;
  if(!worker){
   let found=null;const discover=()=>{found=reg.installing||reg.waiting||found;};
   reg.addEventListener('updatefound',discover);
   try{await reg.update();worker=reg.waiting||reg.installing||found;}
   finally{reg.removeEventListener('updatefound',discover);}
  }
  if(!worker){appStatus('Você já está na versão disponível.');return;}
  await esperarAtivacao(worker);
  // controllerchange normalmente já iniciou a recarga. Este caminho cobre
  // uma ativação concluída antes da observação do evento, sem recarregar duas vezes.
  if(navigator.serviceWorker.controller===worker)recarregarAtualizacao();
 }catch{appStatus('Não foi possível concluir a atualização. Verifique a conexão e tente novamente. A versão anterior foi preservada.');}
 finally{updating=false;$('updatePwa').disabled=false;if(settingsButton)settingsButton.disabled=false;}
});
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.addEventListener('controllerchange',recarregarAtualizacao);
 registrationReady=navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).then(r=>{
  registration=r;
  let concluida=false;try{concluida=sessionStorage.getItem('jl-pwa-atualizacao-concluida')==='1';sessionStorage.removeItem('jl-pwa-atualizacao-concluida')}catch{}
  if(!updating)appStatus(r.waiting?'Nova versão aguardando Atualizar agora.':(concluida?'Atualização concluída. ':'')+'Interface PWA registrada. Projetos privados ficam no dispositivo.');
  r.addEventListener('updatefound',()=>{const worker=r.installing;if(!worker)return;worker.addEventListener('statechange',()=>{if(!updating&&worker.state==='installed'&&navigator.serviceWorker.controller)appStatus('Nova versão aguardando Atualizar agora.');});});
  return r;
 }).catch(()=>{if(!updating)appStatus('Não foi possível registrar modo offline.');return null;});
}else appStatus('Abra a versão hospedada em HTTPS para instalar.');

// 0.12.5 — Mobile-first navigation e localização dos controles PWA.
// Não altera conexão privada, autorizações, execução, arquivos ou publicação.
(()=>{
const q=id=>document.getElementById(id),mq=window.matchMedia('(max-width:760px)');
const top=document.querySelector('.top-right'),side=document.querySelector('.side'),footer=document.querySelector('.side-footer'),install=q('installPwa'),update=q('updatePwa'),status=q('pwaStatus'),settings=q('jlMobilePwaActions'),settingsStatus=q('jlMobilePwaStatus');
const panel=q('github-projetos'),sourceButtons=[...q('jlMobileSources').querySelectorAll('button[data-source]')];
function choose(source,scroll=false){if(!['github','local','publicar'].includes(source))return;panel.dataset.mobileSource=source;for(const b of sourceButtons)b.setAttribute('aria-pressed',String(b.dataset.source===source));if(scroll&&mq.matches)q('jlMobileSources').scrollIntoView({block:'start',behavior:'smooth'})}
for(const b of sourceButtons)b.addEventListener('click',()=>choose(b.dataset.source,true));
function updatePlacement(){
 const mobile=mq.matches;const noDirectory=typeof window.showDirectoryPicker!=='function';document.documentElement.classList.toggle('jl-mobile-no-folder',mobile&&noDirectory);
 if(mobile){settings.append(install,update);settingsStatus.append(status)}else{top.append(install,update);side.insertBefore(status,footer)}
 q('jlLocalMobileLimit').hidden=!(mobile&&noDirectory);q('jlPubMobileLimit').hidden=!(mobile&&noDirectory);
 if(!panel.dataset.mobileSource)choose('github')
}
mq.addEventListener('change',updatePlacement);updatePlacement();
q('jlOpenLocalProject').addEventListener('click',e=>{if(!mq.matches)return;choose('local',true);if(typeof window.showDirectoryPicker!=='function'){e.preventDefault();e.stopImmediatePropagation()}},true);
window.addEventListener('jl:guide-target',e=>{if(!mq.matches)return;const t=q(e.detail?.id);if(!t)return;if(t.closest('#jlLocalExecution,#jlLocalTools'))choose('local');else if(t.closest('#jlPubPanel'))choose('publicar');else if(t.closest('#jlMobileGithubWork')||t===panel)choose('github')});
const banner=q('jlMobileUpdateNotice');
function refreshNotice(){banner.hidden=!(mq.matches&&(registration?.waiting||status.textContent.includes('Nova versão aguardando')))}
new MutationObserver(refreshNotice).observe(status,{childList:true,subtree:true,characterData:true});
mq.addEventListener('change',refreshNotice);refreshNotice();
})();

// JEAN LUC — 0.12.5 | Um padrão de avisos, decisões e permissões nativas.
// O navegador conserva os próprios avisos de segurança. A ação nativa só é chamada
// no clique explícito de confirmação, conservando a ativação do usuário.
window.JLDialog=(()=>{
 const q=id=>document.getElementById(id);
 function open(title,message,{confirm=false,action='Autorizar',perform=null}={}){
  const d=q('jlDecision'),yes=q('jlDecisionYes'),no=q('jlDecisionCancel');
  if(!d||typeof d.showModal!=='function'||d.open||!yes||!no)return Promise.resolve(false);
  q('jlDecisionTitle').textContent=title;q('jlDecisionText').textContent=message;
  yes.textContent=confirm?action:'Entendi';no.hidden=!confirm;d.returnValue='cancel';
  return new Promise((resolve,reject)=>{
   const cleanup=()=>{d.removeEventListener('close',closed);yes.removeEventListener('click',nativeClick)};
   function closed(){cleanup();resolve(d.returnValue==='yes')}
   function nativeClick(e){e.preventDefault();cleanup();d.close('yes');try{Promise.resolve(perform()).then(resolve,reject)}catch(err){reject(err)}}
   d.addEventListener('close',closed,{once:true});
   if(perform)yes.addEventListener('click',nativeClick,{once:true});
   try{d.showModal()}catch{cleanup();resolve(false)}
  })
 }
 return Object.freeze({
  open,
  notice:(title,message)=>open(title,message),
  folder:()=>open('Abrir uma pasta do computador','Na próxima janela, escolha somente a pasta do projeto. O navegador poderá pedir permissão para ler e copiar os arquivos selecionados. Jean Luc não enviará nem alterará arquivos nesta etapa.',{confirm:true,action:'Escolher pasta',perform:()=>window.showDirectoryPicker({mode:'read'})}),
  install:perform=>open('Instalar Jean Luc','O navegador abrirá sua confirmação de instalação. Você decide se deseja adicionar o aplicativo ao dispositivo.',{confirm:true,action:'Continuar para instalação',perform})
 })
})();
