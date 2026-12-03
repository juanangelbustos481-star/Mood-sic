/* Búsqueda de artistas y canciones en el catálogo de Apple Music/iTunes.
   Solo muestra metadatos y enlaces oficiales; no extrae ni reproduce música protegida. */
(()=>{
  const host=document.querySelector('.layout > section');
  if(!host)return;
  const panel=document.createElement('section');
  panel.className='panel ms-webmusic';
  panel.innerHTML='<div class="panel-head"><div><h3>Buscar artistas y canciones</h3><small class="muted">Catálogo musical internacional</small></div><span>🌎</span></div><p class="muted">Busca artistas actuales y consulta sus canciones. La reproducción completa se abre en el servicio oficial cuando esté disponible.</p><div class="ms-webmusic-search"><input class="search" type="search" aria-label="Buscar artista o canción" placeholder="Ej. Maluma, C-Kan, MC Davo..."><button type="button">Buscar</button></div><div class="empty" role="status">Escribe un artista o canción para comenzar.</div><div class="ms-webmusic-results"></div><small class="muted ms-webmusic-note">Resultados y enlaces proporcionados por Apple. Mood-sic no descarga ni aloja estas canciones.</small>';
  const archive=document.getElementById('online-catalog');
  if(archive&&archive.parentNode===host)host.insertBefore(panel,archive.nextSibling);
  else host.insertBefore(panel,host.firstChild);
  const input=panel.querySelector('input'),button=panel.querySelector('button'),status=panel.querySelector('[role="status"]'),results=panel.querySelector('.ms-webmusic-results');
  function jsonp(params){
    return new Promise((resolve,reject)=>{
      const callback='moodsicApple_'+Date.now()+'_'+Math.random().toString(36).slice(2);
      const script=document.createElement('script');
      const timer=setTimeout(()=>{cleanup();reject(new Error('Tiempo de espera agotado'));},12000);
      function cleanup(){clearTimeout(timer);delete window[callback];script.remove();}
      window[callback]=data=>{cleanup();resolve(data);};
      const url=new URL('https://itunes.apple.com/search');
      Object.entries({...params,country:'mx',limit:18,callback}).forEach(([k,v])=>url.searchParams.set(k,v));
      script.src=url.toString();script.onerror=()=>{cleanup();reject(new Error('No se pudo consultar el catálogo'));};
      document.head.appendChild(script);
    });
  }
  function link(url,label){
    if(!url)return null;
    const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;return a;
  }
  function renderArtist(item){
    const row=document.createElement('article');row.className='ms-webmusic-row';
    const info=document.createElement('div');info.className='ms-webmusic-info';
    const name=document.createElement('strong');name.textContent=item.artistName||'Artista';info.append(name);
    const type=document.createElement('small');type.textContent='Artista';info.append(type);
    row.append(info);
    const a=link(item.artistViewUrl,'Ver en Apple Music');if(a)row.append(a);
    results.append(row);
  }
  function renderTrack(item){
    const row=document.createElement('article');row.className='ms-webmusic-row';
    const info=document.createElement('div');info.className='ms-webmusic-info';
    const title=document.createElement('strong');title.textContent=item.trackName||'Canción';info.append(title);
    const artist=document.createElement('small');artist.textContent=(item.artistName||'Artista desconocido')+(item.collectionName?' · '+item.collectionName:'');info.append(artist);
    row.append(info);
    const a=link(item.trackViewUrl,'Abrir canción');if(a)row.append(a);
    results.append(row);
  }
  async function search(){
    const term=input.value.trim();if(!term){status.hidden=false;status.textContent='Escribe el nombre de un artista o canción.';return;}
    button.disabled=true;results.replaceChildren();status.hidden=false;status.textContent='Buscando artistas y canciones...';
    try{
      const [artists,songs]=await Promise.all([
        jsonp({term,media:'music',entity:'musicArtist',limit:8}),
        jsonp({term,media:'music',entity:'song',limit:18})
      ]);
      const artistRows=(artists.results||[]).filter(x=>x.artistName);
      const songRows=(songs.results||[]).filter(x=>x.trackName);
      if(!artistRows.length&&!songRows.length){status.textContent='No encontramos resultados. Prueba con otro nombre.';return;}
      status.hidden=true;
      if(artistRows.length){const h=document.createElement('h4');h.textContent='Artistas';results.append(h);artistRows.forEach(renderArtist);}
      if(songRows.length){const h=document.createElement('h4');h.textContent='Canciones';results.append(h);songRows.forEach(renderTrack);}
    }catch(e){status.textContent='No se pudo consultar el catálogo. Comprueba tu conexión e inténtalo de nuevo.';}
    finally{button.disabled=false;}
  }
  button.addEventListener('click',search);
  input.addEventListener('keydown',e=>{if(e.key==='Enter')search();});
})();