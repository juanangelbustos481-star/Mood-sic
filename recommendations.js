/* Recomendaciones de Mood-sic según el estado de ánimo elegido. */
(()=>{
 const moods=document.getElementById('moods');
 const layout=document.querySelector('.layout > section');
 if(!moods||!layout)return;
 const panel=document.createElement('section');
 panel.className='panel';
 panel.id='mood-recommendations';
 panel.innerHTML='<div class="panel-head"><div><h3>Para tu estado de ánimo</h3><small class="muted" id="mood-rec-caption">Elige cómo te sientes</small></div><span>✨</span></div><div class="tracklist" id="mood-rec-list"><div class="empty">Selecciona una emoción para recibir recomendaciones.</div></div>';
 layout.insertBefore(panel,layout.firstChild);
 const labels={feliz:'Canciones para acompañar tu alegría ☀️',triste:'Una selección tranquila para este momento 💙',relajado:'Música para bajar el ritmo 🌿',energia:'Canciones para recargar energía ⚡',romantico:'Música para el corazón 💗',all:'Selección para ti 🎧'};
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function render(mood){
  const list=document.getElementById('mood-rec-list');
  document.getElementById('mood-rec-caption').textContent=labels[mood]||'Selección para ti';
  const picks=window.MoodSicSync?.getRecommendations(mood)||[];
  list.innerHTML=picks.length?picks.map(s=>'<div class="track"><div class="cover">🎵</div><div class="track-info"><strong>'+esc(s.title)+'</strong><small>'+esc(s.artist||'Artista desconocido')+'</small></div><div class="track-actions"><button type="button" data-rec-play="'+esc(s.id)+'">▶ Escuchar</button></div></div>').join(''):'<div class="empty">Aún no encuentro canciones etiquetadas o con palabras relacionadas con este ánimo. Agrega canciones con títulos, artistas o géneros que coincidan y volveré a buscarlas.</div>';
 }
 moods.addEventListener('click',e=>{const button=e.target.closest('[data-mood]');if(button)render(button.dataset.mood);});
 document.addEventListener('click',e=>{const button=e.target.closest('[data-rec-play]');if(button)window.MoodSicSync?.play(button.dataset.recPlay);});
 document.addEventListener('moodsic-library-updated',()=>{const active=moods.querySelector('.mood.active')?.dataset.mood||'all';render(active);});
 render('all');
})();