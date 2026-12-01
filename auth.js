/* Autenticación y perfil real de Mood-sic mediante Supabase */
(()=>{
 const cfg=window.MOOD_SIC_SUPABASE||{};
 const $=id=>document.getElementById(id);
 const status=document.createElement('p');
 status.id='ms-auth-status';status.className='ms-auth-status';status.setAttribute('role','status');
 const login=$('ms-login');
 if(login){
  const reset=document.createElement('button');reset.type='button';reset.id='ms-reset-password';reset.className='ms-link';reset.textContent='¿Olvidaste tu contraseña?';login.append(reset,status);
 }
 const register=$('ms-register');
 if(register){
  const confirm=document.createElement('label');
  confirm.innerHTML='Confirmar contraseña<input id="ms-confirm-password" type="password" placeholder="Repite tu contraseña" required minlength="6">';
  register.insertBefore(confirm,register.querySelector('button'));
 }
 function say(message,error=false){status.textContent=message;status.dataset.error=error?'true':'false';}
 if(!cfg.url||!cfg.anonKey){say('Falta conectar el proyecto de autenticación.',true);return;}
 const script=document.createElement('script');
 script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';
 script.onload=init;
 script.onerror=()=>say('No se pudo cargar el servicio de cuentas. Comprueba tu conexión a Internet.',true);
 document.head.append(script);
 async function init(){
  if(!window.supabase?.createClient){say('No se pudo iniciar el servicio de cuentas.',true);return;}
  const client=window.supabase.createClient(cfg.url,cfg.anonKey);
  window.MoodSicBilling = {
   async invoke(name,body={}){
    const {data,error}=await client.functions.invoke(name,{body});
    if(error)throw new Error(data?.error||error.message||'No se pudo contactar con el sistema de pagos.');
    if(data?.error)throw new Error(data.error);
    return data;
   },
   async subscribe(plan){
    try{const result=await this.invoke('stripe-checkout',{plan});if(!result.url)throw new Error('Stripe no devolvió el enlace de pago.');location.href=result.url;}
    catch(error){alert(error.message);throw error;}
   },
   async manage(){
    try{const result=await this.invoke('stripe-portal');if(!result.url)throw new Error('Stripe no devolvió el enlace de administración.');location.href=result.url;}
    catch(error){alert(error.message);throw error;}
   },
   async refresh(){
    const {data,error}=await client.from('subscriptions').select('plan_id,status,current_period_end,cancel_at_period_end,seats_limit,stripe_customer_id').maybeSingle();
    if(error){console.error('No se pudo consultar la suscripción:',error);return null;}
    window.dispatchEvent(new CustomEvent('moodsic-subscription-updated',{detail:{subscription:data||null}}));
    return data||null;
   }
  };
  window.dispatchEvent(new Event('moodsic-billing-ready'));

  const profileHead=$('ms-profile').querySelector('.ms-profile-head');
  let emailLine=$('ms-profile-email');
  if(!emailLine){emailLine=document.createElement('p');emailLine.id='ms-profile-email';emailLine.className='ms-profile-email';profileHead.append(emailLine);}
  function setAuthUI(user){const account=$('ms-account');if(account)account.hidden=!!user;document.dispatchEvent(new CustomEvent('moodsic-auth-state',{detail:{signedIn:!!user}}));}
  const translate=e=>{
   const m=(e?.message||'').toLowerCase();
   if(m.includes('invalid login'))return 'Correo o contraseña incorrectos.';
   if(m.includes('already registered'))return 'Ese correo ya tiene una cuenta. Intenta iniciar sesión.';
   if(m.includes('password'))return 'La contraseña debe tener al menos 6 caracteres.';
   if(m.includes('rate limit'))return 'Demasiados intentos. Espera un momento y vuelve a intentarlo.';
   if(m.includes('row-level security')||m.includes('permission denied'))return 'No tienes permiso para realizar esta acción. Revisa las políticas de profiles.';
   return e?.message||'Ocurrió un error. Inténtalo de nuevo.';
  };
  async function loadProfile(user){
   if(!user)return;
   const {data,error}=await client.from('profiles').select('username,email').eq('id',user.id).maybeSingle();
   if(error){say('Iniciaste sesión, pero no pudimos cargar tu perfil: '+translate(error),true);return;}
   const name=data?.username||user.user_metadata?.display_name||user.email.split('@')[0];
   $('ms-profile-name').textContent=name+' ♡';
   emailLine.textContent=data?.email||user.email||'';
  }
  $('ms-register').onsubmit=async e=>{
   e.preventDefault();
   const inputs=e.currentTarget.querySelectorAll('input');
   const name=inputs[0].value.trim(),email=inputs[1].value.trim(),password=inputs[2].value,confirm=$('ms-confirm-password').value;
   if(password!==confirm){say('Las contraseñas no coinciden.',true);return;}
   const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Creando cuenta…';
   try{
    const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:name},emailRedirectTo:location.origin}});
    if(error)throw error;
    if(data.session&&data.user){await loadProfile(data.user);setAuthUI(data.user);}
    else if(data.user)$('ms-profile-name').textContent=name+' ♡';
    say(data.session?'¡Cuenta creada! Tu perfil está listo.':'Te enviamos un correo para confirmar tu cuenta. Revisa también Spam.');
   }catch(err){say(translate(err),true);}
   finally{btn.disabled=false;btn.textContent='Crear cuenta';}
  };
  $('ms-login').onsubmit=async e=>{
   e.preventDefault();
   const inputs=e.currentTarget.querySelectorAll('input');
   const email=inputs[0].value.trim(),password=inputs[1].value;
   const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Iniciando…';
   try{
    const {data,error}=await client.auth.signInWithPassword({email,password});
    if(error)throw error;
    await loadProfile(data.user);
    setAuthUI(data.user);
    await loadCloudActivity(data.user);
    say('¡Bienvenido/a! Tus datos se han sincronizado.');
   }catch(err){say(translate(err),true);}
   finally{btn.disabled=false;btn.textContent='Iniciar sesión';}
  };
  $('ms-reset-password').onclick=async()=>{
   const email=$('ms-login').querySelector('input[type=email]').value.trim();
   if(!email){say('Escribe tu correo para enviarte el enlace de recuperación.',true);return;}
   try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin});if(error)throw error;say('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');}
   catch(err){say(translate(err),true);}
  };
  $('ms-edit-profile').onclick=async()=>{
   const {data:{user}}=await client.auth.getUser();
   if(!user){say('Inicia sesión para editar tu perfil.',true);return;}
   const current=$('ms-profile-name').textContent.replace(/\s*♡$/,'');
   const name=prompt('¿Qué nombre quieres mostrar en tu perfil?',current);
   if(name===null)return;
   if(!name.trim()){say('El nombre no puede estar vacío.',true);return;}
   const clean=name.trim();
   const {error}=await client.from('profiles').update({username:clean}).eq('id',user.id);
   if(error){say(translate(error),true);return;}
   const {error:metaError}=await client.auth.updateUser({data:{display_name:clean}});
   $('ms-profile-name').textContent=clean+' ♡';
   if(metaError)say('Nombre actualizado en tu perfil.');else say('Nombre de perfil actualizado correctamente.');
  };
  const logout=document.createElement('button');
  logout.id='ms-logout';logout.className='ms-secondary';logout.textContent='Cerrar sesión';profileHead.append(logout);
  logout.onclick=async()=>{const {error}=await client.auth.signOut();if(error)say(translate(error),true);else{setAuthUI(null);say('Has cerrado sesión.');}};
  // Sincronización básica de favoritos, reproducciones y emociones por cuenta
  async function currentUser(){const {data:{user}}=await client.auth.getUser();return user;}
  async function loadCloudActivity(user){
   if(!user)return;
   const {data:favoriteRows,error}=await client.from('user_favorites').select('song_id,title,artist,created_at').eq('user_id',user.id).order('created_at',{ascending:false});
   if(error){say('No se pudieron recuperar tus favoritos: '+translate(error),true);return;}
   window.MoodSicSync?.setCloudFavorites(favoriteRows||[]);
   const [{data:historyRows,count:playCount,error:playError},{data:moodRows,count:moodCount,error:moodError}]=await Promise.all([
    client.from('listening_history').select('song_id,title,artist,played_at',{count:'exact'}).eq('user_id',user.id).order('played_at',{ascending:false}).limit(30),
    client.from('mood_history').select('mood,created_at',{count:'exact'}).eq('user_id',user.id).order('created_at',{ascending:false}).limit(500)
   ]);
   if(playError||moodError){say('Favoritos recuperados, pero no se pudo cargar todo el historial: '+translate(playError||moodError),true);return;}
   window.MoodSicSync?.setCloudActivity(historyRows||[],moodRows||[],playCount||0);
   say('Datos recuperados: '+(favoriteRows||[]).length+' favoritos, '+(playCount||0)+' reproducciones y '+(moodCount||0)+' estados de ánimo.');
  }
  async function saveFavorite(button){
   const user=await currentUser();if(!user){say('Inicia sesión para guardar favoritos.',true);return;}
   const track=button.closest('.track');if(!track)return;
   const songId=button.dataset.fav;
   const title=track.querySelector('.track-info strong')?.textContent||'Canción';
   const artist=track.querySelector('.track-info small')?.textContent||'';
   const savedIds=JSON.parse(localStorage.getItem('ms_favs')||'[]');
   if(savedIds.includes(songId)){
    const {error}=await client.from('user_favorites').upsert({user_id:user.id,song_id:songId,title,artist},{onConflict:'user_id,song_id'});
    if(error)say(translate(error),true);else say('Favorito guardado en tu cuenta.');
   }else{
    const {error}=await client.from('user_favorites').delete().eq('user_id',user.id).eq('song_id',songId);
    if(error){say(translate(error),true);return;}
    cloudFavorites=cloudFavorites.filter(item=>item.song_id!==songId);
    say('Favorito quitado de tu cuenta.');
   }
   await loadCloudActivity(user);
  }
  async function savePlay(button){
   const user=await currentUser();if(!user)return;
   const track=button.closest('.track');if(!track)return;
   const {error}=await client.from('listening_history').insert({
    user_id:user.id,
    song_id:button.dataset.play,
    title:track.querySelector('.track-info strong')?.textContent||'Canción',
    artist:track.querySelector('.track-info small')?.textContent||''
   });
   if(error)say('No se pudo guardar la reproducción: '+translate(error),true);
  }
  document.addEventListener('click',e=>{
   const fav=e.target.closest('[data-fav]');if(fav)saveFavorite(fav);
   const play=e.target.closest('[data-play]');if(play)savePlay(play);
   const mood=e.target.closest('#moods [data-mood]');if(mood)currentUser().then(user=>{
    if(user)client.from('mood_history').insert({user_id:user.id,mood:mood.dataset.mood}).then(({error})=>{if(error)say('No se pudo guardar el estado de ánimo: '+translate(error),true);});
   });
  });
  const {data:{session}}=await client.auth.getSession();
  if(session){setAuthUI(session.user);await loadProfile(session.user);await loadCloudActivity(session.user);await window.MoodSicBilling.refresh();say('Sesión activa: '+session.user.email);}else setAuthUI(null);
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='SIGNED_OUT'){$('ms-profile-name').textContent='Tu perfil ♡';emailLine.textContent='';setAuthUI(null);}
   else if(session){setAuthUI(session.user);Promise.resolve().then(async()=>{await loadProfile(session.user);await loadCloudActivity(session.user);await window.MoodSicBilling.refresh();});}
  });
 }
})();