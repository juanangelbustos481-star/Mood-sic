/* Mood-sic · compañero pingüino interactivo */
(()=>{
 const bird=document.querySelector('.penguin .bird');
 const bubble=document.getElementById('bubble');
 if(!bird||!bubble||bird.dataset.moodsicInteractive)return;
 bird.dataset.moodsicInteractive='true';
 bird.setAttribute('role','button');bird.setAttribute('tabindex','0');
 bird.setAttribute('aria-label','Hablar con el pingüino de Mood-sic');
 bird.style.cursor='pointer';
 const phrases=[
  '¡Aquí estoy! ¿Qué canción ponemos? 🎧',
  'Tu música puede cambiar tu día. 💙',
  '¡Toca una emoción y busquemos tu ritmo! ✨',
  'Un descanso musical también cuenta. 🌿',
  '¡Gracias por escuchar conmigo! 🐧'
 ];
 let last=-1;
 const talk=()=>{
  let next;do{next=Math.floor(Math.random()*phrases.length)}while(next===last);
  last=next;bubble.textContent=phrases[next];
  bird.classList.remove('ms-penguin-hop');void bird.offsetWidth;bird.classList.add('ms-penguin-hop');
 };
 bird.addEventListener('click',talk);
 bird.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();talk()}});
 const style=document.createElement('style');
 style.textContent='.ms-penguin-hop{animation:msPenguinHop .55s ease}@keyframes msPenguinHop{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-17px) rotate(-8deg)}65%{transform:translateY(-5px) rotate(8deg)}}';
 document.head.append(style);
})();