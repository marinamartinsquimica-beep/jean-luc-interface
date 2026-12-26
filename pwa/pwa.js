// MARINA MARTINS COSTA — 2026
'use strict';
let installEvent=null,registration=null;
const appStatus=t=>{document.getElementById('pwaStatus').textContent=t;};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;appStatus('Instalação disponível neste navegador.')});
window.addEventListener('appinstalled',()=>{installEvent=null;appStatus('Aplicativo instalado.')});
$('installPwa').addEventListener('click',async()=>{
 if(installEvent){const ev=installEvent;try{const r=await window.JLDialog.install(async()=>{await ev.prompt();return ev.userChoice});if(!r)return;appStatus(r.outcome==='accepted'?'Instalação solicitada.':'Instalação cancelada.');installEvent=null}catch{appStatus('Não foi possível abrir a instalação.')}return;}
 if(location.protocol==='file:'){appStatus('Instalação exige o endereço HTTPS do GitHub Pages.');return;}
 appStatus('No Android/Chrome, abra o menu ⋮ e procure Instalar aplicativo. No iPhone/Safari: Compartilhar → Adicionar à Tela de Início.');
});
$('updatePwa').addEventListener('click',async()=>{
 if(!registration){appStatus('Conecte-se ao GitHub Pages para verificar atualizações.');return;}
 try{await registration.update();if(registration.waiting){registration.waiting.postMessage('SKIP_WAITING');appStatus('Aplicando atualização…')}else if(registration.installing){appStatus('Baixando atualização. Após instalar, pressione Atualizar agora novamente.')}else appStatus('Nenhuma atualização aguardando.');}catch{appStatus('Não consegui verificar atualização.')}
});
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./service-worker.js').then(r=>{registration=r;appStatus('Interface PWA registrada. Projetos privados ficam no dispositivo.');if(r.waiting)appStatus('Nova versão aguardando Atualizar agora.');}).catch(()=>appStatus('Não foi possível registrar modo offline.'));
 let refreshing=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!refreshing){refreshing=true;location.reload()}});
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
