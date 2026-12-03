/* Mood-sic · catálogo público de la comunidad */
(()=>{
  function init(client,ctx){
    if(document.getElementById('ms-community-catalog'))return;
    const bucket='mood-sic-community';
    const panel=document.createElement('section');
    panel.id='ms-community-catalog';
    panel.style.cssText='margin-top:12px;padding:14px;border:1px solid #dce8f7;border-radius:16px;background:#fff';
    const heading=document.createElement('strong');heading.textContent='🌎 Catálogo compartido';
    const intro=document.createElement('p');intro.textContent='Escucha canciones que otros usuarios eligieron compartir con toda la comunidad.';
    intro.style.cssText='margin:5px 0 12px;color:#72819b;font-size:13px';
    const list=document.createElement('div');list.className='tracklist';
    const status=document.createElement('small');status.setAttribute('role','status');status.style.cssText='display:block;margin-top:9px;color:#60718b';
    const publishTitle=document.createElement('strong');publishTitle.textContent='Compartir mis canciones';
    publishTitle.style.display='block';publishTitle.style.marginTop='16px';
    const warning=document.createElement('p');warning.textContent='Publica únicamente audios que hayas creado o para los que tengas autorización de distribución pública. Tener una canción descargada no significa que puedas publicarla.';
    warning.style.cssText='font-size:12px;color:#72819b;margin:5px 0 10px';
    const rightsLabel=document.createElement('label');rightsLabel.style.cssText='display:flex;gap:8px;align-items:flex-start;font-size:13px;margin-bottom:10px';
    const rights=document.createElement('input');rights.type='checkbox';
    const rightsText=document.createElement('span');rightsText.textContent='Confirmo que tengo los derechos o permiso necesarios para compartir públicamente estos archivos.';
    rightsLabel.append(rights,rightsText);
    const file=document.createElement('input');file.type='file';file.accept='audio/*';file.multiple=true;file.hidden=true;
    const button=document.createElement('button');button.type='button';button.textContent='＋ Compartir canciones con todos';button.style.cssText='width:100%;background:#78aeea;color:white';
    panel.append(heading,intro,list,publishTitle,warning,rightsLabel,file,button,status);
    ctx.after.after(panel);
    const say=message=>{status.textContent=message;};
    const escName=name=>String(name||'Canción').replace(/[\\/]/g,'_').slice(0,100);
    let tracks=[];
    function addToPlayer(track){
      const id='community-'+track.id;
      const url=client.storage.from(bucket).getPublicUrl(track.storage_path).data.publicUrl;
      window.MoodSicSync?.addCloudTrack({id,title:track.title,artist:track.artist||'Comunidad Mood-sic',url,cloud:true,genre:'Comunidad'});
      return id;
    }
    function render(){
      list.replaceChildren();
      if(!tracks.length){const empty=document.createElement('div');empty.className='empty';empty.textContent='Todavía no hay canciones compartidas. ¡Puedes publicar la primera!';list.append(empty);return;}
      for(const track of tracks){
        const row=document.createElement('div');row.className='track';
        const cover=document.createElement('div');cover.className='cover';cover.textContent='🌐';
        const info=document.createElement('div');info.className='track-info';
        const title=document.createElement('strong');title.textContent=track.title;
        const artist=document.createElement('small');artist.textContent=track.artist||'Comunidad Mood-sic';
        info.append(title,artist);
        const actions=document.createElement('div');actions.className='track-actions';
        const play=document.createElement('button');play.type='button';play.textContent='▶';play.setAttribute('aria-label','Escuchar '+track.title);
        play.onclick=()=>{const id=addToPlayer(track);window.MoodSicSync?.play(id);};
        const report=document.createElement('button');report.type='button';report.textContent='⚑';report.title='Reportar canción';
        report.onclick=async()=>{
          try{
            const user=await ctx.getUser();if(!user){say('Inicia sesión para reportar una canción.');return;}
            const reason=prompt('¿Por qué quieres reportar esta canción? (por ejemplo, derechos de autor o contenido inapropiado)');
            if(!reason?.trim())return;
            const {error}=await client.from('shared_song_reports').insert({song_id:track.id,reporter_id:user.id,reason:reason.trim().slice(0,500)});
            if(error)throw error;say('Reporte enviado. Gracias por ayudarnos a cuidar el catálogo.');
          }catch(e){say('No se pudo enviar el reporte: '+(e.message||'Error'));}
        };
        actions.append(play,report);row.append(cover,info,actions);list.append(row);
      }
    }
    async function load(){
      try{
        const {data,error}=await client.from('shared_songs').select('id,title,artist,storage_path,mime_type,size_bytes,created_at').order('created_at',{ascending:false}).limit(100);
        if(error)throw error;
        tracks=data||[];render();say(tracks.length+' canción(es) en el catálogo compartido.');
      }catch(e){say('No se pudo cargar el catálogo. Comprueba que aplicaste la migración de Supabase: '+(e.message||'Error'));}
    }
    button.onclick=async()=>{
      if(!rights.checked){say('Marca la confirmación de derechos antes de compartir.');return;}
      try{const user=await ctx.getUser();if(!user){say('Inicia sesión para compartir canciones.');return;}file.click();}
      catch(e){say('No se pudo verificar tu sesión: '+(e.message||'Error'));}
    };
    file.onchange=async()=>{
      const files=Array.from(file.files||[]);if(!files.length)return;
      button.disabled=true;
      try{
        const user=await ctx.getUser();if(!user)throw new Error('Tu sesión terminó. Inicia sesión otra vez.');
        let uploaded=0;
        for(let i=0;i<files.length;i++){
          const audio=files[i];
          if(!audio.type.startsWith('audio/'))throw new Error(audio.name+': el archivo no parece ser audio.');
          if(audio.size>50*1024*1024)throw new Error(audio.name+': supera el límite de 50 MB.');
          say('Publicando automáticamente '+(i+1)+' de '+files.length+': '+audio.name);
          const clean=escName(audio.name);
          const path=user.id+'/'+crypto.randomUUID()+'-'+clean;
          const {error:uploadError}=await client.storage.from(bucket).upload(path,audio,{contentType:audio.type,upsert:false});
          if(uploadError)throw uploadError;
          const title=audio.name.replace(/\\.[^.]+$/,'');
          const {data,error}=await client.from('shared_songs').insert({user_id:user.id,title,artist:'Comunidad Mood-sic',storage_path:path,mime_type:audio.type,size_bytes:audio.size,rights_confirmed:true}).select('id,title,artist,storage_path,mime_type,size_bytes,created_at').single();
          if(error){await client.storage.from(bucket).remove([path]);throw error;}
          tracks.unshift(data);addToPlayer(data);uploaded++;
        }
        render();say('¡Listo! '+uploaded+' canción(es) publicadas y visibles para la comunidad.');
      }catch(e){say('No se completó la publicación: '+(e.message||'Error desconocido'));}
      finally{button.disabled=false;file.value='';}
    };
    load();
    client.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_IN'&&session)load();});
  }
  window.MoodSicCommunity={init};
})();