/* Mood-sic · acceso a búsqueda de letras */
(()=>{
 const now=document.querySelector('.player .now');
 const title=document.getElementById('title'),artist=document.getElementById('artist');
 if(!now||!title||!artist||document.getElementById('ms-lyrics-search'))return;
 const button=document.createElement('button');
 button.id='ms-lyrics-search';button.type='button';button.textContent='♫ Letra';
 button.title='Buscar la letra de la canción actual';
 button.style.cssText='font-size:12px;padding:7px 9px;white-space:nowrap;background:#edf4ff;color:#365b91;border-radius:10px;flex:none';
 button.addEventListener('click',()=>{
  const t=title.textContent.trim(),a=artist.textContent.trim();
  if(!t||t==='Elige una canción'){const toast=document.getElementById('toast');if(toast){toast.textContent='Primero selecciona una canción.';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2200)}return}
  const q=encodeURIComponent((a&&a!=='Tu música te espera'?a+' ':'')+t+' letra lyrics');
  window.open('https://www.google.com/search?q='+q,'_blank','noopener,noreferrer');
 });
 now.append(button);
 const style=document.createElement('style');
 style.textContent='@media(max-width:740px){#ms-lyrics-search{font-size:11px!important;padding:6px!important}}';
 document.head.append(style);
})();