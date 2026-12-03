/* Mood-sic · playlists personales y compartibles */
(()=>{
 const layout=document.querySelector('.layout');
 const tracks=document.getElementById('tracks');
 if(!layout||!tracks||document.getElementById('ms-playlists'))return;
 const panel=document.createElement('section');
 panel.id='ms-playlists';panel.className='panel';
 panel.innerHTML=`
  <div class="panel-head"><div><h3>Mis playlists ♫</h3><small class="muted">Crea colecciones y compártelas.</small></div><span>💿</span></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><input id="ms-playlist-name" class="search" style="flex:1;min-width:140px" maxlength="45" placeholder="Nombre de la playlist"><button id="ms-create-playlist" type="button">＋ Crear</button></div>
  <div id="ms-playlist-list" class="tracklist"><div class="empty">Crea tu primera playlist.</div></div>
  <div id="ms-playlist-share" class="ms-note" aria-live="polite"></div>
  <div id="ms-shared-inbox" hidden></div>`;
 layout.querySelector(':scope > section')?.prepend(panel);
 const read=()=>{try{return JSON.parse(localStorage.getItem('ms_playlists')||'[]')}catch{return []}};
 const save=items=>localStorage.setItem('ms_playlists',JSON.stringify(items));
 let playlists=read(),active=null;
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const list=panel.querySelector('#ms-playlist-list');
 const shareStatus=panel.querySelector('#ms-playlist-share');
 const archiveLink=id=>String(id||'').startsWith('archive-')?'<a target="\_blank" rel="noopener" href="https://archive.org/details/'+encodeURIComponent(String(id).slice(8))+'">Abrir fuente</a>':'<small class="muted">Disponible solo en el dispositivo donde se agregó</small>';
 function render(){
  if(!playlists.length){list.innerHTML='<div class="empty">Crea tu primera playlist.</div>';return}
  list.innerHTML=playlists.map(p=>'<article class="track" data-pl="'+esc(p.id)+'"><div class="cover">♫</div><div class="track-info"><strong>'+esc(p.name)+'</strong><small>'+p.items.length+' canción(es)</small></div><div class="track-actions"><button type="button" data-open="'+esc(p.id)+'">Ver</button><button type="button" data-share="'+esc(p.id)+'">Compartir</button><button type="button" data-delete="'+esc(p.id)+'" aria-label="Eliminar playlist">×</button></div></article>').join('');
 }
 function attachAddButtons(){
  tracks.querySelectorAll('.track').forEach(row=>{
   if(row.querySelector('[data-add-playlist]'))return;
   const play=row.querySelector('[data-play]');if(!play)return;
   const title=row.querySelector('.track-info strong')?.textContent||'Canción';
   const artist=row.querySelector('.track-info small')?.textContent||'Artista desconocido';
   const id=play.dataset.play;
   const add=document.createElement('button');add.type='button';add.textContent='＋';add.title='Añadir a playlist';add.setAttribute('aria-label','Añadir '+title+' a playlist');add.dataset.addPlaylist=id;
   add.dataset.title=title;add.dataset.artist=artist;
   play.parentElement.insertBefore(add,play);
  });
 }
 const observer=new MutationObserver(attachAddButtons);observer.observe(tracks,{childList:true,subtree:true});attachAddButtons();
 panel.querySelector('#ms-create-playlist').addEventListener('click',()=>{
  const name=panel.querySelector('#ms-playlist-name').value.trim();
  if(!name){shareStatus.textContent='Escribe un nombre para tu playlist.';return}
  const item={id:'pl-'+Date.now(),name,items:[]};playlists.unshift(item);save(playlists);panel.querySelector('#ms-playlist-name').value='';render();shareStatus.textContent='Playlist creada. Usa ＋ junto a una canción para agregarla.';
 });
 tracks.addEventListener('click',e=>{
  const b=e.target.closest('[data-add-playlist]');if(!b)return;
  if(!playlists.length){shareStatus.textContent='Primero crea una playlist.';return}
  let choice=playlists.length===1?playlists[0]:null;
  if(!choice){const menu=playlists.map((p,i)=>(i+1)+'. '+p.name).join('\n');const answer=prompt('¿A qué playlist la agregamos?\n'+menu);const index=Number(answer)-1;if(!Number.isInteger(index)||!playlists[index])return;choice=playlists[index]}
  if(choice.items.some(x=>x.id===b.dataset.addPlaylist)){shareStatus.textContent='Esa canción ya está en '+choice.name+'.';return}
  choice.items.push({id:b.dataset.addPlaylist,title:b.dataset.title,artist:b.dataset.artist});save(playlists);render();shareStatus.textContent='Añadida a '+choice.name+' 💙';
 });
 list.addEventListener('click',async e=>{
  const open=e.target.closest('[data-open]'),share=e.target.closest('[data-share]'),del=e.target.closest('[data-delete]');
  if(del){playlists=playlists.filter(p=>p.id!==del.dataset.delete);save(playlists);render();shareStatus.textContent='Playlist eliminada.';return}
  const p=playlists.find(x=>x.id===(open?.dataset.open||share?.dataset.share));if(!p)return;
  if(open){active=p.id;const inbox=panel.querySelector('#ms-shared-inbox');inbox.hidden=false;inbox.innerHTML='<h3>'+esc(p.name)+'</h3>'+ (p.items.length?p.items.map(x=>'<div class="track"><div class="track-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.artist)+'</small></div>'+archiveLink(x.id)+'</div>').join(''):'<p class="muted">Todavía no hay canciones.</p>');inbox.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  const payload={v:1,name:p.name,items:p.items.map(x=>({id:x.id,title:x.title,artist:x.artist}))};
  const url=location.origin+location.pathname+'#playlist='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify(payload)))));
  try{if(navigator.share)await navigator.share({title:'Playlist Mood-sic: '+p.name,text:'Escucha esta playlist que compartí contigo.',url});else{await navigator.clipboard.writeText(url);shareStatus.textContent='Enlace copiado. ¡Compártelo con tus amigos!';}}
  catch(err){if(err.name!=='AbortError')shareStatus.textContent='No se pudo compartir automáticamente. Inténtalo desde el navegador.'}
 });
 function importShared(){
  const match=location.hash.match(/(?:^#|&)playlist=([^&]+)/);if(!match)return;
  try{
   const data=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(match[1])))));
   if(data.v!==1||!Array.isArray(data.items))return;
   const inbox=panel.querySelector('#ms-shared-inbox');inbox.hidden=false;
   inbox.innerHTML='<h3>Playlist compartida: '+esc(data.name||'Mood-sic')+'</h3><p class="muted">Te la compartieron. Abre cada fuente para escucharla en Internet Archive.</p>'+
    data.items.map(x=>'<div class="track"><div class="track-info"><strong>'+esc(x.title)+'</strong><small>'+esc(x.artist)+'</small></div>'+archiveLink(x.id)+'</div>').join('')+
    '<button type="button" id="ms-save-shared">Guardar en mis playlists</button>';
   inbox.querySelector('#ms-save-shared').onclick=()=>{playlists.unshift({id:'pl-'+Date.now(),name:data.name||'Playlist compartida',items:data.items});save(playlists);render();shareStatus.textContent='Playlist guardada en tu dispositivo.';};
  }catch{}
 }
 render();importShared();
})();