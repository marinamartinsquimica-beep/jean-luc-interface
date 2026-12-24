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
