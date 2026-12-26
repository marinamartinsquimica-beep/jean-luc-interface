// MARINA MARTINS COSTA — 2026
'use strict';
let installEvent=null,registration=null;
const appStatus=t=>{document.getElementById('pwaStatus').textContent=t;};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;appStatus('Instalação disponível neste navegador.')});
window.addEventListener('appinstalled',()=>{installEvent=null;appStatus('Aplicativo instalado.')});
$('installPwa').addEventListener('click',async()=>{
 if(installEvent){await installEvent.prompt();const r=await installEvent.userChoice;appStatus(r.outcome==='accepted'?'Instalação solicitada.':'Instalação cancelada.');installEvent=null;return;}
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

// 0.12.1 — Mobile-first navigation e localização dos controles PWA.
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
