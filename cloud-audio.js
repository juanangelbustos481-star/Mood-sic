/* Biblioteca privada de audio de Mood-sic: Supabase Storage */
(()=>{
 const cfg=window.MOOD_SIC_SUPABASE||{};
 const $=id=>document.getElementById(id);
 const label=document.querySelector('.upload');
 if(!label)return;
 const panel=document.createElement('div');
 panel.style.cssText='margin-top:10px;padding:14px;border:1px solid #dce8f7;border-radius:15px;background:#f7fbff';
 panel.innerHTML='<strong>☁️ Mi música en la nube</strong><p style="margin:5px 0 10px;color:#72819b;font-size:13px">Sube tus archivos para escucharlos después de iniciar sesión, incluso en otro dispositivo.</p><input id="ms-cloud-file" type="file" accept="audio/*" multiple hidden><button id="ms-cloud-upload" type="button" style="width:100%;background:#78aeea;color:white">＋ Subir canciones a mi cuenta</button><small id="ms-cloud-status" role="status" style="display:block;margin-top:8px;color:#60718b"></small>';
 label.after(panel);
 const status=$('ms-cloud-status'),fileInput=$('ms-cloud-file'),uploadButton=$('ms-cloud-upload');
 const say=t=>{status.textContent=t;};
 if(!cfg.url||!cfg.anonKey){say('Falta configurar Supabase.');return;}
 const script=document.createElement('script');
 script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
 script.onload=init;
 script.onerror=()=>say('No se pudo cargar Supabase. Revisa tu conexión.');
 document.head.append(script);
 async function init(){
  if(!window.supabase?.createClient){say('No se pudo iniciar el almacenamiento.');return;}
  const client=window.supabase.createClient(cfg.url,cfg.anonKey);
  const bucket='mood-sic-audio';
  async function getUser(){
   const {data,error}=await client.auth.getUser();
   if(error)throw error;
   return data.user;
  }
  const communityScript=document.createElement('script');
  communityScript.src='community-catalog.js';
  communityScript.onload=()=>window.MoodSicCommunity?.init(client,{getUser,say,after:panel});
  communityScript.onerror=()=>say('No se pudo cargar el módulo del catálogo compartido.');
  document.head.append(communityScript);
  async function loadTracks(){
   try{
    const user=await getUser();
    if(!user){say('Inicia sesión para ver tu música guardada en la nube.');return;}
    const {data,error}=await client.from('user_tracks').select('id,title,artist,storage_path,mime_type').eq('user_id',user.id).order('created_at',{ascending:false});
    if(error)throw error;
    let loaded=0;
    for(const track of (data||[])){
     const {data:signed,error:signedError}=await client.storage.from(bucket).createSignedUrl(track.storage_path,3600);
     if(signedError){console.warn('No se pudo generar enlace de audio',signedError);continue;}
     window.MoodSicSync?.addCloudTrack({id:track.id,title:track.title,artist:track.artist,url:signed.signedUrl,cloud:true});
     loaded++;
    }
    say(loaded+' canción(es) disponibles en tu nube.');
   }catch(e){say('No se pudo cargar tu música: '+(e.message||'Error de conexión'));}
  }
  async function uploadOne(file,user){
   if(!file.type.startsWith('audio/'))throw new Error(file.name+': el archivo no parece ser audio.');
   if(file.size>50*1024*1024)throw new Error(file.name+': supera el límite de 50 MB.');
   const clean=file.name.replace(/[^\w.() -]/g,'_');
   const path=user.id+'/'+crypto.randomUUID()+'-'+clean;
   const {error:uploadError}=await client.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});
   if(uploadError)throw uploadError;
   const title=file.name.replace(/\.[^.]+$/,'');
   const {data,error:insertError}=await client.from('user_tracks').insert({user_id:user.id,title,artist:'Archivo personal',storage_path:path,mime_type:file.type,size_bytes:file.size}).select('id,title,artist,storage_path,mime_type').single();
   if(insertError){
    await client.storage.from(bucket).remove([path]);
    throw insertError;
   }
   const {data:signed,error:signedError}=await client.storage.from(bucket).createSignedUrl(path,3600);
   if(signedError)throw signedError;
   window.MoodSicSync?.addCloudTrack({id:data.id,title:data.title,artist:data.artist,url:signed.signedUrl,cloud:true});
  }
  uploadButton.onclick=async()=>{
   try{
    const user=await getUser();
    if(!user){say('Primero inicia sesión en Mood-sic.');return;}
    fileInput.click();
   }catch(e){say('No se pudo verificar tu sesión: '+(e.message||''));}
  };
  fileInput.onchange=async()=>{
   const files=Array.from(fileInput.files||[]);
   if(!files.length)return;
   uploadButton.disabled=true;
   try{
    const user=await getUser();
    if(!user)throw new Error('Tu sesión terminó. Inicia sesión nuevamente.');
    for(let i=0;i<files.length;i++){
     say('Subiendo '+(i+1)+' de '+files.length+': '+files[i].name);
     await uploadOne(files[i],user);
    }
    say('¡Listo! '+files.length+' canción(es) guardadas en tu nube.');
   }catch(e){say('No se completó la subida: '+(e.message||'Error desconocido'));}
   finally{uploadButton.disabled=false;fileInput.value='';}
  };
  await loadTracks();
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_IN'&&session)Promise.resolve().then(loadTracks);
   if(event==='SIGNED_OUT')say('Cerraste sesión. Tus archivos permanecen guardados en tu cuenta.');
  });
 }
})();