/* Navegación visual de Mood-sic */
(()=> {
 const app=document.querySelector('main.app');
 const hero=document.querySelector('.hero');
 if(!app||!hero||document.querySelector('.moodsic-nav'))return;
 const nav=document.createElement('nav');
 nav.className='moodsic-nav';
 nav.setAttribute('aria-label','Navegación principal');
 nav.innerHTML='<button class="active" data-target="home"><span>⌂</span>Inicio</button><button data-target="search"><span>⌕</span>Buscar</button><button data-target="music"><span>♫</span>Tu música</button><button data-target="profile"><span>☻</span>Perfil</button>';
 hero.after(nav);
 const layout=document.querySelector('.layout');
 const search=document.getElementById('search');
 const profile=document.querySelector('.layout aside');
 const music=document.querySelector('.layout > section');
 const targets={home:hero,search:search,music:music,profile:profile};
 nav.addEventListener('click',e=>{
  const b=e.target.closest('button[data-target]');if(!b)return;
  nav.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));
  const target=targets[b.dataset.target];
  if(b.dataset.target==='search'){search?.scrollIntoView({behavior:'smooth',block:'center'});search?.focus();}
  else target?.scrollIntoView({behavior:'smooth',block:'start'});
 });
 const title=document.querySelector('.brand small');
 if(title)title.textContent='Conecta con lo que sientes ♡';
 const moodLabels={feliz:'Feliz',triste:'Triste',relajado:'Tranquilo',energia:'Motivado',romantico:'Enamorado'};
 document.querySelectorAll('.mood[data-mood]').forEach(b=>{
  const key=b.dataset.mood;if(moodLabels[key])b.textContent=moodLabels[key];
 });
 const plans=document.getElementById('moodsic-plans');
 if(plans&&layout)layout.after(plans);
})();
