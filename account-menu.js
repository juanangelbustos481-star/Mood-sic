/* Menú de cuenta Mood-sic */
(()=>{
 const top=document.querySelector('.top');
 if(!top||document.getElementById('ms-account-menu'))return;
 const actions=top.querySelector('.top>div:last-child');
 if(!actions)return;
 const wrap=document.createElement('div');wrap.id='ms-account-menu';wrap.style.cssText='position:relative;display:inline-block;margin-left:6px';
 const toggle=document.createElement('button');toggle.id='ms-menu-toggle';toggle.className='soft';toggle.type='button';toggle.textContent='☰';toggle.setAttribute('aria-label','Abrir menú');toggle.setAttribute('aria-expanded','false');
 const panel=document.createElement('div');panel.id='ms-menu-panel';panel.hidden=true;panel.style.cssText='position:absolute;right:0;top:calc(100% + 8px);z-index:30;width:205px;padding:8px;background:#fff;border:1px solid #dce8fb;border-radius:16px;box-shadow:0 12px 30px #20314d24';
 const makeButton=(id,label)=>{const b=document.createElement('button');b.id=id;b.type='button';b.textContent=label;b.style.cssText='display:block;width:100%;text-align:left;padding:11px;border-radius:11px;background:transparent;font-weight:650';return b;};
 const downloads=makeButton('ms-menu-downloads','⬇ Descargas');
 const install=makeButton('ms-menu-install','📲 Instalar / crear acceso directo');
 const plans=makeButton('ms-menu-plans','💎 Planes y suscripciones');
 const profile=makeButton('ms-menu-profile','👤 Mi perfil');
 const logout=makeButton('ms-menu-logout','↪ Cerrar sesión');
 panel.append(downloads,install,plans,profile,logout);wrap.append(toggle,panel);actions.append(wrap);
 const account=document.getElementById('ms-account');
 const hideProfileLogout=()=>{const oldLogout=document.getElementById('ms-logout');if(oldLogout)oldLogout.style.display='none';};
 const profileHead=document.querySelector('.ms-profile-head');if(profileHead){new MutationObserver(hideProfileLogout).observe(profileHead,{childList:true});hideProfileLogout();}
 let signedIn=false;
 function setSignedIn(value){
  signedIn=!!value;
  if(account)account.hidden=signedIn;
  logout.hidden=!signedIn;
  plans.hidden=!signedIn;
  const section=document.getElementById('moodsic-plans');
  if(section)section.hidden=true;
 }
 document.addEventListener('moodsic-auth-state',e=>setSignedIn(!!e.detail?.signedIn));
 setSignedIn(false);
 function close(){panel.hidden=true;toggle.setAttribute('aria-expanded','false');}
 toggle.addEventListener('click',()=>{panel.hidden=!panel.hidden;toggle.setAttribute('aria-expanded',String(!panel.hidden));});
 downloads.addEventListener('click',()=>{const a=document.createElement('a');a.href='./descargas/app-debug.apk';a.download='Mood-sic.apk';document.body.append(a);a.click();a.remove();close();});
 install.addEventListener('click',()=>{const nativeButton=document.getElementById('install');if(nativeButton&&!nativeButton.hidden){nativeButton.click();}else{const toast=document.getElementById('toast');if(toast){toast.textContent='En Chrome: ⋮ > Instalar aplicación o Añadir a pantalla principal.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3500);}}close();});
 plans.addEventListener('click',()=>{
  const section=document.getElementById('moodsic-plans');
  if(section){section.hidden=false;section.scrollIntoView({behavior:'smooth',block:'start'});}
  close();
 });
 profile.addEventListener('click',()=>{document.getElementById('ms-profile')?.scrollIntoView({behavior:'smooth',block:'start'});close();});
 logout.addEventListener('click',()=>{document.getElementById('ms-logout')?.click();close();});
 document.addEventListener('click',e=>{if(!wrap.contains(e.target))close();});
})();