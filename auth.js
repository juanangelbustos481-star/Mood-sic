/* Autenticación real de Mood-sic mediante Supabase Auth */
(()=> {
 const cfg=window.MOOD_SIC_SUPABASE||{};
 const $=id=>document.getElementById(id);
 const status=document.createElement('p');
 status.id='ms-auth-status';status.className='ms-auth-status';status.setAttribute('role','status');
 const form=$('ms-login');
 if(form){const reset=document.createElement('button');reset.type='button';reset.id='ms-reset-password';reset.className='ms-link';reset.textContent='¿Olvidaste tu contraseña?';form.append(reset);form.append(status);}
 const register=$('ms-register');
 if(register){const confirm=document.createElement('label');confirm.innerHTML='Confirmar contraseña<input id="ms-confirm-password" type="password" placeholder="Repite tu contraseña" required minlength="6">';register.insertBefore(confirm,register.querySelector('button'));}
 function say(message,error=false){status.textContent=message;status.dataset.error=error?'true':'false';}
 function ready(){return window.supabase&&cfg.url&&cfg.anonKey;}
 if(!cfg.url||!cfg.anonKey){say('Falta conectar el proyecto de autenticación. El siguiente paso es configurar Supabase.',true);return;}
 const script=document.createElement('script');script.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';script.onload=init;script.onerror=()=>say('No se pudo cargar el servicio de cuentas. Comprueba tu conexión a Internet.',true);document.head.append(script);
 async function init(){
  if(!window.supabase?.createClient){say('No se pudo iniciar el servicio de cuentas.',true);return;}
  const client=window.supabase.createClient(cfg.url,cfg.anonKey);
  const translate=e=>{const m=(e?.message||'').toLowerCase();if(m.includes('invalid login'))return 'Correo o contraseña incorrectos.';if(m.includes('already registered'))return 'Ese correo ya tiene una cuenta. Intenta iniciar sesión.';if(m.includes('password'))return 'La contraseña debe tener al menos 6 caracteres.';if(m.includes('rate limit'))return 'Demasiados intentos. Espera un momento y vuelve a intentarlo.';return e?.message||'Ocurrió un error. Inténtalo de nuevo.';};
  $('ms-register').onsubmit=async e=>{
   e.preventDefault();const inputs=e.currentTarget.querySelectorAll('input');const name=inputs[0].value.trim(),email=inputs[1].value.trim(),password=inputs[2].value,confirm=$('ms-confirm-password').value;
   if(password!==confirm){say('Las contraseñas no coinciden.',true);return;}
   const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Creando cuenta…';
   try{const {data,error}=await client.auth.signUp({email,password,options:{data:{display_name:name},emailRedirectTo:location.origin}});if(error)throw error;say(data.session?'¡Cuenta creada! Ya puedes usar Mood-sic.':'Te enviamos un correo para confirmar tu cuenta. Revisa también Spam.');if(data.user)$('ms-profile-name').textContent=name+' ♡';}
   catch(err){say(translate(err),true);}finally{btn.disabled=false;btn.textContent='Crear cuenta';}
  };
  $('ms-login').onsubmit=async e=>{
   e.preventDefault();const inputs=e.currentTarget.querySelectorAll('input');const email=inputs[0].value.trim(),password=inputs[1].value;const btn=e.currentTarget.querySelector('button[type=submit]');btn.disabled=true;btn.textContent='Iniciando…';
   try{const {data,error}=await client.auth.signInWithPassword({email,password});if(error)throw error;const name=data.user.user_metadata?.display_name||email.split('@')[0];$('ms-profile-name').textContent=name+' ♡';say('¡Bienvenido/a, '+name+'! Has iniciado sesión.');}
   catch(err){say(translate(err),true);}finally{btn.disabled=false;btn.textContent='Iniciar sesión';}
  };
  $('ms-reset-password').onclick=async()=>{const email=$('ms-login').querySelector('input[type=email]').value.trim();if(!email){say('Escribe tu correo para enviarte el enlace de recuperación.',true);return;}try{const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo:location.origin});if(error)throw error;say('Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.');}catch(err){say(translate(err),true);}};
  const {data:{session}}=await client.auth.getSession();if(session){const name=session.user.user_metadata?.display_name||session.user.email.split('@')[0];$('ms-profile-name').textContent=name+' ♡';say('Sesión activa: '+session.user.email);}
  client.auth.onAuthStateChange((_event,session)=>{if(session){const name=session.user.user_metadata?.display_name||session.user.email.split('@')[0];$('ms-profile-name').textContent=name+' ♡';}else $('ms-profile-name').textContent='Tu perfil ♡';});
  const logout=document.createElement('button');logout.id='ms-logout';logout.className='ms-secondary';logout.textContent='Cerrar sesión';$('ms-profile').querySelector('.ms-profile-head').append(logout);logout.onclick=async()=>{const {error}=await client.auth.signOut();if(error)say(translate(error),true);else say('Has cerrado sesión.');};
 }
})();
