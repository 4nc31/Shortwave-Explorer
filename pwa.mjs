// Install UI only. No CAT or saved data changes.
const installButton=document.getElementById("installApp");
const dialog=document.getElementById("installDialog");
let promptEvent=null;
const standalone=()=>window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
function updateButton(){installButton.hidden=standalone();}
updateButton();
window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();promptEvent=event;updateButton();});
window.addEventListener("appinstalled",()=>{promptEvent=null;installButton.hidden=true;});
window.matchMedia("(display-mode: standalone)").addEventListener("change",updateButton);
installButton.addEventListener("click",async()=>{
 if(!promptEvent){dialog.showModal();return;}
 const pending=promptEvent;promptEvent=null;installButton.disabled=true;
 try{await pending.prompt();const result=await pending.userChoice;if(result.outcome==="accepted")installButton.hidden=true;}
 catch{dialog.showModal();}finally{installButton.disabled=false;}
});
document.getElementById("closeInstall").addEventListener("click",()=>dialog.close());
document.getElementById("dismissInstall").addEventListener("click",()=>dialog.close());
