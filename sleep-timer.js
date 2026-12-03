/* Mood-sic · temporizador para detener la música */
(()=>{
 const right=document.querySelector('.player .right');
 const audio=document.getElementById('audio');
 if(!right||!audio||document.getElementById('ms-sleep-timer'))return;
 let timer=null;
 const button=document.createElement('button');
 button.id='ms-sleep-timer';button.type='button';button.className='control';
 button.textContent='⏲';button.title='Temporizador de apagado';
 button.setAttribute('aria-label','Temporizador para detener la música');
 button.addEventListener('click',()=>{
  const answer=prompt('¿En cuántos minutos quieres que Mood-sic detenga la música? Escribe 0 para cancelar el temporizador.');
  if(answer===null)return;
  const minutes=Number(answer);
  if(!Number.isFinite(minutes)||minutes<0||minutes>480){alert('Escribe un número entre 0 y 480 minutos.');return}
  if(timer!==null){clearTimeout(timer);timer=null}
  if(minutes===0){button.textContent='⏲';alert('Temporizador cancelado.');return}
  button.textContent='⏱';
  timer=setTimeout(()=>{
   audio.pause();
   const play=document.getElementById('play');if(play)play.textContent='▶';
   timer=null;button.textContent='⏲';
   const toast=document.getElementById('toast');
   if(toast){toast.textContent='Temporizador: música detenida. Buen descanso 💙';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),3000)}
   else alert('La música se ha detenido.');
  },minutes*60000);
  alert('Listo. La música se detendrá en '+minutes+' minuto(s).');
 });
 right.insertBefore(button,right.firstChild);
})();