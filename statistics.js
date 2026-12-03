/* Mood-sic · panel de estadísticas musicales */
(()=>{
 const app=document.querySelector('main.app');
 if(!app||document.getElementById('ms-statistics'))return;
 const panel=document.createElement('section');
 panel.id='ms-statistics';panel.className='panel ms-screen';
 panel.innerHTML=`
  <div class="ms-screen-head"><div><small class="ms-kicker">TUS HÁBITOS MUSICALES</small><h2>Tu resumen musical 📊</h2><p>Descubre cómo suena tu día.</p></div><span class="ms-big-icon">🎧</span></div>
  <div class="ms-stat-grid">
   <article><strong id="ms-stat-plays">0</strong><small>Reproducciones</small></article>
   <article><strong id="ms-stat-minutes">0</strong><small>Minutos escuchados</small></article>
   <article><strong id="ms-stat-songs">0</strong><small>Canciones diferentes</small></article>
   <article><strong id="ms-stat-mood">—</strong><small>Ánimo más elegido</small></article>
  </div>
  <h3>Actividad de los últimos 7 días</h3><div id="ms-week-chart" class="ms-week-chart" aria-label="Gráfica de reproducciones por día"></div>
  <h3>Tus canciones más escuchadas</h3><div id="ms-top-songs" class="tracklist"><div class="empty">Reproduce música para crear tus estadísticas.</div></div>
  <p class="ms-note">Las estadísticas comienzan a contar las reproducciones desde esta actualización en este dispositivo. Los minutos se calculan al terminar cada canción.</p>`;
 const style=document.createElement('style');
 style.textContent=`
 #ms-statistics .ms-stat-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:14px 0 20px}
 #ms-statistics .ms-stat-grid article{padding:15px;border:1px solid #e0eafb;border-radius:16px;background:linear-gradient(145deg,#f5f9ff,#fff7fb);min-width:0}
 #ms-statistics .ms-stat-grid strong{display:block;font-size:26px;line-height:1.2;color:#304b91;overflow-wrap:anywhere}
 #ms-statistics .ms-stat-grid small{color:#7b89a5;font-size:12px}
 #ms-statistics h3{margin:18px 0 9px;color:#263f7d;font-size:16px}
 #ms-statistics .ms-week-chart{height:155px;display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;align-items:end;padding:12px 8px 7px;border-radius:16px;background:#f7f9ff}
 #ms-statistics .ms-day{height:100%;display:flex;flex-direction:column;justify-content:end;align-items:center;gap:7px;min-width:0}
 #ms-statistics .ms-day b{font-size:10px;color:#7183a3}
 #ms-statistics .ms-day i{display:block;width:min(100%,25px);min-height:4px;border-radius:8px 8px 3px 3px;background:linear-gradient(180deg,#80b5ed,#c5dafa)}
 #ms-statistics .ms-day small{font-size:10px;color:#7b89a5}
 @media(max-width:380px){#ms-statistics .ms-stat-grid strong{font-size:22px}#ms-statistics .ms-week-chart{gap:4px}}
 `;
 document.head.append(style);
 const profile=document.getElementById('ms-profile');
 if(profile)profile.after(panel);else app.append(panel);
 const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const render=()=>{
  let plays=Number(localStorage.getItem('ms_plays')||0);
  let minutes=Number(localStorage.getItem('ms_mins')||0);
  let songs={};try{songs=JSON.parse(localStorage.getItem('ms_song_plays')||'{}')}catch{}
  let events=[];try{events=JSON.parse(localStorage.getItem('ms_play_events')||'[]')}catch{}
  let moods={};try{moods=JSON.parse(localStorage.getItem('ms_moods')||'{}')}catch{}
  const topMood=Object.entries(moods).sort((a,b)=>b[1]-a[1])[0];
  panel.querySelector('#ms-stat-plays').textContent=plays.toLocaleString('es-MX');
  panel.querySelector('#ms-stat-minutes').textContent=minutes.toLocaleString('es-MX');
  panel.querySelector('#ms-stat-songs').textContent=Object.keys(songs).length.toLocaleString('es-MX');
  panel.querySelector('#ms-stat-mood').textContent=topMood?({feliz:'Feliz',triste:'Triste',relajado:'Relajado',energia:'Energía',romantico:'Romántico',all:'Variado'}[topMood[0]]||topMood[0]):'—';
  const now=new Date();const days=[];
  for(let i=6;i>=0;i--){const d=new Date(now);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);const start=d.getTime(),end=start+86400000;const count=events.filter(x=>x.at>=start&&x.at<end).length;days.push({label:d.toLocaleDateString('es-MX',{weekday:'short'}).replace('.',''),count});}
  const max=Math.max(1,...days.map(d=>d.count));
  panel.querySelector('#ms-week-chart').innerHTML=days.map(d=>'<div class="ms-day"><b>'+d.count+'</b><i style="height:'+Math.max(4,d.count/max*85)+'px"></i><small>'+esc(d.label)+'</small></div>').join('');
  const ranked=Object.values(songs).sort((a,b)=>b.count-a.count).slice(0,5);
  panel.querySelector('#ms-top-songs').innerHTML=ranked.length?ranked.map((s,i)=>'<div class="track"><div class="cover">'+(i+1)+'</div><div class="track-info"><strong>'+esc(s.title)+'</strong><small>'+esc(s.artist)+'</small></div><span class="muted">'+s.count+' ▶</span></div>').join(''):'<div class="empty">Todavía no hay canciones reproducidas desde esta actualización. 🎵</div>';
 };
 render();
 window.addEventListener('moodsic-stats-updated',render);
 window.addEventListener('storage',e=>{if(e.key?.startsWith('ms_'))render();});
})();
