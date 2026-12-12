/* App chrome only: never mutates mathematical values, saved sessions or caches. */
(function(){'use strict';
const standalone=matchMedia('(display-mode: standalone)'),installed=()=>standalone.matches||navigator.standalone===true;
function presentation(){document.documentElement.classList.toggle('calculator-app-window',installed());document.body?.classList.toggle('calculator-standalone',installed());}
presentation();
let deferred,accepted=false,busy=false,previousFocus;
const toolbar=document.querySelector('.calculator-utilities');if(!toolbar)return;
const button=(id,label,fn)=>{const b=document.createElement('button');b.type='button';b.id=id;b.textContent=label;b.addEventListener('click',fn);toolbar.append(b);return b;};
const status=document.createElement('span');status.id='calculatorOfflineStatus';status.className='calculator-app-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');toolbar.append(status);
const install=button('calculatorInstall','Install App',()=>open('install'));
const retry=button('calculatorOfflineRetry','Retry offline download',async()=>{retry.disabled=true;try{await window.PYCalculatorOffline?.retry();}finally{retry.disabled=false;}});
const update=button('calculatorUpdate','Update available',()=>open('update'));
const dialog=document.createElement('dialog');dialog.className='calculator-app-dialog';dialog.id='calculatorAppDialog';dialog.setAttribute('aria-labelledby','calculatorAppTitle');document.body.append(dialog);
dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.addEventListener('close',()=>{(previousFocus?.isConnected?previousFocus:install).focus({preventScroll:true});});
function add(tag,text){const n=document.createElement(tag);n.textContent=text;dialog.append(n);return n;}
function action(text,fn,primary=false){const b=add('button',text);b.type='button';if(primary)b.className='primary';b.addEventListener('click',fn);return b;}
function instructions(title,steps){add('h3',title);const ol=add('ol','');for(const s of steps){const li=document.createElement('li');li.textContent=s;ol.append(li);}}
function open(kind){if(dialog.open)return;previousFocus=kind==='update'?update:install;dialog.replaceChildren();const image=document.createElement('img');image.src='/assets/calculator-icon-192.png';image.alt='';image.width=64;image.height=64;dialog.append(image);add('h2',kind==='update'?'Calculator update':'Install PY Calculator').id='calculatorAppTitle';
 if(kind==='update'){add('p','A verified update is ready. Finish your work, then close every PY Calculator tab and app window. Reopen the calculator to use the update.');add('p','No update will be forced during a calculation. Saved variables, history, statistical data and settings are retained in this browser.');action('Continue calculating',()=>dialog.close(),true);}
 else{add('p','Install a standalone calculator with the same functions. Installation is optional and separate from downloading the verified offline files.');if(deferred)action('Install on this device',requestInstall,true);
 instructions('iPhone and iPad · Safari',['Open this page in Safari. Tap Share (in some versions, open More first).','Choose Add to Home Screen. Enable Open as Web App if shown, then tap Add.']);
 instructions('Android · Chrome',['Open the browser menu (⋮), then Install app or Add to Home screen.','Confirm installation. If unavailable, keep using this page and try again when your browser offers installation.']);
 instructions('Windows · Chrome or Edge',['Use the install icon in the address bar, or the browser menu → Install / Apps → Install this site as an app.','If installation is unavailable, use the calculator in a normal browser tab.']);
 add('p','Open the installed app online once and wait for “Ready offline” before disconnecting. Browser and installed-app storage can differ, particularly on Apple devices; check your saved data in the app. No data is sent to a server.');action('Close',()=>dialog.close());}
 dialog.showModal();const heading=dialog.querySelector('h2');heading.tabIndex=-1;heading.focus({preventScroll:true});dialog.scrollTop=0;
}
async function requestInstall(){if(!deferred||busy)return;busy=true;const event=deferred;deferred=null;dialog.close();try{await event.prompt();const choice=await event.userChoice;if(choice.outcome==='accepted')accepted=true;}catch{/* Manual instructions remain available. */}finally{busy=false;render();}}
function render(){const s=window.PYCalculatorOffline?.status||{phase:'preparing',ready:false};install.hidden=installed()||accepted;install.dataset.installAvailable=String(Boolean(deferred));install.title=deferred?'Install using your browser':'Installation instructions';retry.hidden=s.phase!=='unavailable'||!s.supported;update.hidden=!s.updateAvailable;status.dataset.state=s.phase;status.textContent=s.ready?(navigator.onLine?'Ready offline':'Offline · ready'):s.phase==='unsupported'?'Online only':s.phase==='unavailable'?'Offline download incomplete':'Preparing offline…';status.title=s.ready?'Calculator files have been verified. Browser storage may be cleared by the device.':'Keep this page open online until the calculator files have downloaded and passed verification.';window.dispatchEvent(new Event('resize'));}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;render();});window.addEventListener('appinstalled',()=>{accepted=true;deferred=null;render();});
standalone.addEventListener('change',()=>{presentation();render();});window.addEventListener('calculatorofflinechange',render);window.addEventListener('online',render);window.addEventListener('offline',render);render();
})();
