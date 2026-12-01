/* Interacciones del pingüino de Mood-sic */
(()=>{
 const bird=document.querySelector('.penguin .bird');
 const bubble=document.getElementById('bubble');
 if(!bird||!bubble)return;
 const messages=['¡Toca mi pancita! 🐧','¿Qué canción ponemos? 🎧','¡Vamos, tú puedes! 💙','Estoy aquí para acompañarte.','¡Me encanta la música! 🎵','Elige una emoción y te sigo el ritmo.'];
 let index=0;
 bird.setAttribute('role','button');
 bird.setAttribute('tabindex','0');
 bird.setAttribute('aria-label','Interactuar con el pingüino');
 bird.title='Tócame para jugar';
 const react=()=>{
  index=(index+1)%messages.length;
  bubble.textContent=messages[index];
  bird.animate([{transform:'scale(1)'},{transform:'scale(1.22) rotate(-8deg)'},{transform:'scale(1) rotate(8deg)'},{transform:'scale(1)'}],{duration:520,easing:'ease-in-out'});
 };
 bird.addEventListener('click',react);
 bird.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();react();}});
 bubble.addEventListener('click',react);
 document.getElementById('moods')?.addEventListener('click',e=>{
  const mood=e.target.closest('[data-mood]');
  if(mood){bubble.textContent=({feliz:'¡Ese ánimo me gusta! ☀️',triste:'Me quedo contigo. 💙',relajado:'Vamos a respirar y escuchar. 🌿',energia:'¡A mover las alitas! ⚡',romantico:'¡Qué bonito sentimiento! 💗',all:'¡Busquemos música juntos! 🎶'})[mood.dataset.mood]||'¡Hola! 🐧';}
 });
})();