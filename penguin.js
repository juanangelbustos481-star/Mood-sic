/* Mascota interactiva y animada de Mood-sic */
(()=>{
 const pet=document.querySelector('.penguin');
 const bird=pet?.querySelector('.bird');
 const bubble=document.getElementById('bubble');
 if(!pet||!bird||!bubble)return;
 const messages=['¡Toca mi pancita! 🐧','¿Qué canción ponemos? 🎧','¡Vamos, tú puedes! 💙','Estoy aquí para acompañarte.','¡Me encanta la música! 🎵','Elige una emoción y te sigo el ritmo.'];
 let index=0,actionTimer;
 const animate=(kind='pet-hop')=>{
  pet.classList.remove('pet-hop','pet-dance','pet-wiggle','pet-happy');
  void bird.offsetWidth;
  pet.classList.add(kind);
  if(actionTimer)clearTimeout(actionTimer);
  actionTimer=setTimeout(()=>pet.classList.remove(kind),1300);
 };
 const greet=()=>{
  bubble.textContent='¡Hola! ¡Qué alegría verte! 👋';
  pet.classList.remove('pet-welcome');
  void bird.offsetWidth;
  pet.classList.add('pet-welcome');
  setTimeout(()=>pet.classList.remove('pet-welcome'),2600);
 };
 greet();
 const react=()=>{
  index=(index+1)%messages.length;
  bubble.textContent=messages[index];
  animate(['pet-hop','pet-dance','pet-wiggle'][index%3]);
  pet.classList.add('pet-happy');
 };
 bird.setAttribute('role','button');
 bird.setAttribute('tabindex','0');
 bird.setAttribute('aria-label','Interactuar con el pingüino');
 bird.title='Tócame para jugar';
 bird.addEventListener('click',react);
 bird.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();react();}});
 bubble.addEventListener('click',react);
 document.getElementById('moods')?.addEventListener('click',e=>{
  const mood=e.target.closest('[data-mood]');
  if(!mood)return;
  const lines={feliz:'¡Ese ánimo me gusta! ☀️',triste:'Me quedo contigo. 💙',relajado:'Vamos a respirar y escuchar. 🌿',energia:'¡A mover las alitas! ⚡',romantico:'¡Qué bonito sentimiento! 💗',all:'¡Busquemos música juntos! 🎶'};
  bubble.textContent=lines[mood.dataset.mood]||'¡Hola! 🐧';
  animate(mood.dataset.mood==='energia'?'pet-dance':'pet-hop');
 });
 // Pequeños movimientos espontáneos para que no permanezca estático.
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const randomMove=()=>{animate(['pet-hop','pet-wiggle','pet-dance'][Math.floor(Math.random()*3)]);};
  setInterval(randomMove,9500);
 }
})();