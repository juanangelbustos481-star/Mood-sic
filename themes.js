/* Mood-sic · temas claro y oscuro */
(()=>{
 const header=document.querySelector('main.app .top');
 if(!header||document.getElementById('ms-theme-toggle'))return;
 const button=document.createElement('button');
 button.id='ms-theme-toggle';button.type='button';button.className='soft';
 button.setAttribute('aria-label','Cambiar tema');
 const apply=theme=>{
  document.documentElement.dataset.theme=theme;
  button.textContent=theme==='dark'?'☀️':'🌙';
  button.title=theme==='dark'?'Usar tema claro':'Usar tema oscuro';
  try{localStorage.setItem('ms_theme',theme)}catch{}
 };
 let saved='light';try{saved=localStorage.getItem('ms_theme')||'light'}catch{}
 button.addEventListener('click',()=>apply(document.documentElement.dataset.theme==='dark'?'light':'dark'));
 const controls=header.querySelector('div:last-child');
 controls?.insertBefore(button,controls.firstChild);
 const style=document.createElement('style');
 style.textContent=`
 :root[data-theme="dark"]{color-scheme:dark;--ink:#e7eefb;--muted:#a8b7cf;--line:#34445f}
 :root[data-theme="dark"] body{background:linear-gradient(145deg,#111827,#17243a 55%,#241d32);color:#e7eefb}
 :root[data-theme="dark"] .welcome,:root[data-theme="dark"] .panel,:root[data-theme="dark"] .penguin{background:#202d43;color:#e7eefb;border-color:#354762}
 :root[data-theme="dark"] .panel h2,:root[data-theme="dark"] .panel h3,:root[data-theme="dark"] .ms-screen h2,:root[data-theme="dark"] .ms-screen h3{color:#d8e6ff}
 :root[data-theme="dark"] .track,:root[data-theme="dark"] .stat,:root[data-theme="dark"] .empty,:root[data-theme="dark"] .search,:root[data-theme="dark"] .mood,:root[data-theme="dark"] .ms-auth-card,:root[data-theme="dark"] .ms-stat-grid article,:root[data-theme="dark"] .ms-week-chart{background:#263650;color:#e7eefb;border-color:#405371}
 :root[data-theme="dark"] .track.playing,:root[data-theme="dark"] .mood.active{background:#304c70;color:#fff}
 :root[data-theme="dark"] button,:root[data-theme="dark"] .control{background-color:#2b3b55;color:#e7eefb}
 :root[data-theme="dark"] .play,:root[data-theme="dark"] .ms-primary{background:#548bc8;color:#fff}
 :root[data-theme="dark"] .player{background:rgba(25,37,56,.96);border-color:#3a4c67}
 :root[data-theme="dark"] .ms-screen{background:#202d43;border-color:#354762}
 :root[data-theme="dark"] .ms-profile-stats article,:root[data-theme="dark"] .ms-fav-playlist{background:#263650;border-color:#405371}
 :root[data-theme="dark"] .ms-cloud-art{filter:brightness(.8)}
 :root[data-theme="dark"] .ms-auth-card input{background:#17243a;color:#e7eefb;border-color:#405371}
 :root[data-theme="dark"] .ms-note,:root[data-theme="dark"] .muted,:root[data-theme="dark"] small{color:#a8b7cf}
 :root[data-theme="dark"] .player .cover,:root[data-theme="dark"] .track .cover{color:#24344e}
 @media(max-width:740px){:root[data-theme="dark"] body{background:#111827}}
 `;
 document.head.append(style);apply(saved);
})();