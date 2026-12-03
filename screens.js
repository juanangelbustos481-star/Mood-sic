/* Mood-sic · secciones completas inspiradas en las seis pantallas de referencia */
(()=> {
 const app=document.querySelector('main.app'); if(!app||document.getElementById('ms-account'))return;
 const layout=app.querySelector('.layout');
 const make=(id,html)=>{const s=document.createElement('section');s.className='panel ms-screen';s.id=id;s.innerHTML=html;return s};
 const account=make('ms-account',`
  <div class="ms-screen-head"><div><small class="ms-kicker">BIENVENIDO A MOOD-SIC</small><h2>Tu música entiende tus emociones ♡</h2><p>Entra a tu espacio musical o crea una cuenta.</p></div><span class="ms-big-icon">🐧</span></div>
  <div class="ms-auth-grid"><form id="ms-login" class="ms-auth-card"><h3>Iniciar sesión</h3><label>Correo electrónico<input type="email" placeholder="tu@correo.com" required></label><label>Contraseña<input type="password" placeholder="Tu contraseña" required minlength="6"></label><button class="ms-primary" type="submit">Iniciar sesión</button></form><form id="ms-register" class="ms-auth-card"><h3>Registrarse</h3><label>Tu nombre<input type="text" placeholder="¿Cómo te llamas?" required></label><label>Correo electrónico<input type="email" placeholder="tu@correo.com" required></label><label>Contraseña<input type="password" placeholder="Crea una contraseña" required minlength="6"></label><button class="ms-secondary" type="submit">Crear cuenta</button></form></div>
  <p class="ms-note">Tu cuenta se protege con inicio de sesión seguro. Puedes recuperar tu contraseña si la necesitas.</p>`);
 const recommend=make('ms-recommend',`
  <small class="ms-kicker">TU ESTADO DE ÁNIMO, TU PLAYLIST</small><h2>¡Creamos esto para ti ♡!</h2><p>Una playlist según tu emoción:</p><div class="ms-mood-pill" id="ms-selected-mood">😊 Feliz ✨</div>
  <div class="ms-playlist-hero"><div class="ms-cloud-art">Good<br>Vibes ♡</div><div><h3 id="ms-playlist-title">Good Vibes</h3><p>Mood-sic · Selección para tu día</p><small>♫ Playlist personalizada</small></div><button class="ms-round" id="ms-playlist-play" aria-label="Reproducir playlist">▶</button></div>
  <h3>También te podría gustar</h3><div class="ms-suggest-grid"><article><div>🌅</div><b>Atardecer</b><small>Relajación</small></article><article><div>🌊</div><b>Ocean Mood</b><small>Tranquilidad</small></article><article><div>🎧</div><b>Mix para ti</b><small>Descubrimientos</small></article></div>
  <p class="ms-note">Tus recomendaciones cambian según tu estado de ánimo. Reproduce música autorizada del catálogo o de tu biblioteca.</p>`);
 const player=make('ms-player-screen',`
  <div class="ms-player-top"><span>♫ Reproduciendo</span><span>•••</span></div><div class="ms-player-art">☁️<span>♡</span></div><h2 id="ms-big-title">Elige una canción</h2><p id="ms-big-artist">Tu música te espera</p><div class="ms-player-actions"><button id="ms-like">♡</button><button id="ms-prev">⏮</button><button id="ms-toggle">▶</button><button id="ms-next">⏭</button><button id="ms-repeat">↻</button></div><p class="ms-note">Los controles se conectan al reproductor de Mood-sic de la parte inferior.</p>`);
 const profile=make('ms-profile',`
  <div class="ms-profile-head"><div class="ms-avatar">🐧</div><h2 id="ms-profile-name">Tu perfil ♡</h2><p>Mood-sic lover</p><button id="ms-edit-profile" class="ms-secondary">Editar perfil</button></div>
  <div class="ms-profile-stats"><article><b id="ms-profile-minutes">0</b><small>min escuchados</small></article><article><b id="ms-profile-mood">—</b><small>Tu ánimo favorito</small></article></div>
  <h3>Tus emociones este mes</h3><div class="ms-emotion-bars"><div><i></i><small>Feliz</small></div><div><i></i><small>Triste</small></div><div><i></i><small>Tranquilo</small></div><div><i></i><small>Motivado</small></div><div><i></i><small>Enamorado</small></div></div>
  <h3>Tus playlists favoritas</h3><div class="ms-fav-playlist"><span>☁️♡</span><div><b>Good Vibes ♡</b><small>Tu selección personal</small></div><button id="ms-go-recommend">▶</button></div>
  <p class="ms-note">Tus estadísticas se completarán con tu actividad real dentro de la aplicación.</p>`);
 if(layout){app.insertBefore(account,layout);layout.after(recommend,player,profile);}
 const moodNames={all:'Para mí',feliz:'Feliz',triste:'Triste',relajado:'Tranquilo',energia:'Motivado',romantico:'Enamorado'};
 const moodEmoji={all:'✨',feliz:'😊',triste:'☁️',relajado:'😌',energia:'🤩',romantico:'💗'};
 const updateMood=()=>{const active=document.querySelector('.mood.active');if(!active)return;const key=active.dataset.mood||'all';const name=moodNames[key]||'Para mí';const pill=document.getElementById('ms-selected-mood');if(pill)pill.textContent=(moodEmoji[key]||'✨')+' '+name+' ✨';const title=document.getElementById('ms-playlist-title');if(title)title.textContent=key==='feliz'?'Good Vibes':key==='triste'?'Un abrazo musical':key==='relajado'?'Calma y paz':key==='energia'?'Activa tu día':key==='romantico'?'Música para el corazón':'Tu mix personal';};
 document.getElementById('moods')?.addEventListener('click',()=>setTimeout(updateMood,0));updateMood();
 document.getElementById('ms-playlist-play').onclick=()=>{const first=document.querySelector('#tracks [data-play]');if(first)first.click();else alert('El catálogo todavía no contiene canciones autorizadas. Puedes agregar archivos de audio propios desde Tu biblioteca.');};
 const clickOld=id=>document.getElementById(id)?.click();
 document.getElementById('ms-toggle').onclick=()=>clickOld('play');document.getElementById('ms-next').onclick=()=>clickOld('next');document.getElementById('ms-prev').onclick=()=>clickOld('prev');document.getElementById('ms-like').onclick=()=>clickOld('like');document.getElementById('ms-repeat').onclick=()=>clickOld('repeat');document.getElementById('ms-go-recommend').onclick=()=>document.getElementById('ms-recommend').scrollIntoView({behavior:'smooth'});
 document.getElementById('ms-login').onsubmit=e=>{e.preventDefault();alert('La pantalla de inicio de sesión está diseñada, pero todavía falta conectar un sistema seguro de cuentas.');};
 document.getElementById('ms-register').onsubmit=e=>{e.preventDefault();alert('El formulario está preparado visualmente. El registro real se habilitará al integrar autenticación segura.');};
 document.getElementById('ms-edit-profile').onclick=()=>{const n=prompt('¿Qué nombre quieres mostrar en tu perfil?');if(n)document.getElementById('ms-profile-name').textContent=n+' ♡';};
 const nav=document.querySelector('.moodsic-nav');
 if(nav){
  const items=[['home','Inicio','⌂'],['search','Buscar','⌕'],['music','Tu música','♫'],['stats','Estadísticas','▥'],['profile','Perfil','☻']];
  nav.innerHTML=items.map(([key,label,icon])=>'<button type="button" data-target="'+key+'"><span>'+icon+'</span>'+label+'</button>').join('');
  const targets={home:document.querySelector('.hero'),search:document.getElementById('search'),music:document.querySelector('.layout'),stats:document.getElementById('ms-statistics'),profile:document.getElementById('ms-profile')};
  nav.addEventListener('click',e=>{
   const b=e.target.closest('button[data-target]');if(!b)return;
   nav.querySelectorAll('button').forEach(x=>{x.classList.toggle('active',x===b);if(x===b)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current');});
   const target=targets[b.dataset.target];
   if(b.dataset.target==='search'){target?.scrollIntoView({behavior:'smooth',block:'center'});target?.focus();}
   else target?.scrollIntoView({behavior:'smooth',block:'start'});
  });
  nav.querySelector('[data-target="home"]')?.classList.add('active');
 }
 const refreshProfile=()=>{const min=document.getElementById('minutes')?.textContent||'0';const mood=document.getElementById('topMood')?.textContent||'—';document.getElementById('ms-profile-minutes').textContent=min;document.getElementById('ms-profile-mood').textContent=mood;};
 new MutationObserver(refreshProfile).observe(document.getElementById('minutes'),{childList:true,subtree:true});new MutationObserver(refreshProfile).observe(document.getElementById('topMood'),{childList:true,subtree:true});refreshProfile();
 new MutationObserver(()=>{const t=document.getElementById('title')?.textContent||'Elige una canción';const a=document.getElementById('artist')?.textContent||'Tu música te espera';document.getElementById('ms-big-title').textContent=t;document.getElementById('ms-big-artist').textContent=a;}).observe(document.getElementById('title'),{childList:true,subtree:true});
})();
