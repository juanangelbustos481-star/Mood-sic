/* Cola de reproducción Mood-sic */
(()=> {
  const audio = document.getElementById('audio');
  if (!audio) return;
  let queue = [];
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const panel = document.createElement('section');
  panel.id = 'ms-queue-panel';
  panel.className = 'panel';
  panel.style.cssText = 'display:none;margin:0 0 18px;padding:16px';
  panel.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><div><h3 style="margin:0">Cola de reproducción</h3><small class="muted" id="ms-queue-count">0 canciones</small></div><div style="display:flex;gap:6px"><button type="button" id="ms-queue-clear">Vaciar</button><button type="button" id="ms-queue-close" aria-label="Cerrar cola">✕</button></div></div><div id="ms-queue-list" class="tracklist"><div class="empty">Agrega canciones con ＋ Cola.</div></div>';
  const layout = document.querySelector('.layout');
  if (layout) layout.parentNode.insertBefore(panel, layout);
  const toggle = document.createElement('button');
  toggle.type = 'button'; toggle.id = 'ms-queue-toggle'; toggle.textContent = '☷ Cola';
  toggle.style.cssText = 'padding:7px 10px;background:#edf5ff;border-radius:12px';
  const right = document.querySelector('.player .right');
  if (right) right.insertBefore(toggle, right.firstChild);
  function render() {
    const list = panel.querySelector('#ms-queue-list');
    panel.querySelector('#ms-queue-count').textContent = queue.length + (queue.length === 1 ? ' canción' : ' canciones');
    list.innerHTML = queue.length ? queue.map((item, i) => '<div class="track"><div class="cover">🎵</div><div class="track-info"><strong>'+esc(item.title)+'</strong><small>'+esc(item.artist)+'</small></div><div class="track-actions"><button type="button" data-ms-qplay="'+i+'" aria-label="Reproducir">▶</button><button type="button" data-ms-qremove="'+i+'" aria-label="Quitar">✕</button></div></div>').join('') : '<div class="empty">Agrega canciones con ＋ Cola.</div>';
  }
  function add(id, title, artist) {
    if (!id) return;
    if (queue.some(x => x.id === id)) { window.dispatchEvent(new CustomEvent('moodsic-toast',{detail:'Esa canción ya está en la cola.'})); return; }
    queue.push({id, title: title || 'Canción', artist: artist || 'Artista desconocido'});
    render();
  }
  function decorate() {
    document.querySelectorAll('#tracks [data-play]').forEach(btn => {
      if (btn.parentElement.querySelector('[data-ms-qadd]')) return;
      const addBtn = document.createElement('button');
      addBtn.type = 'button'; addBtn.textContent = '＋';
      addBtn.title = 'Agregar a la cola'; addBtn.setAttribute('aria-label','Agregar a la cola');
      addBtn.dataset.msQadd = btn.dataset.play;
      btn.parentElement.insertBefore(addBtn, btn);
    });
  }
  document.addEventListener('click', e => {
    const addBtn = e.target.closest('[data-ms-qadd]');
    if (addBtn) {
      const track = addBtn.closest('.track');
      add(addBtn.dataset.msQadd, track?.querySelector('strong')?.textContent, track?.querySelector('.track-info small')?.textContent);
      addBtn.textContent = '✓'; setTimeout(() => { if(addBtn.isConnected) addBtn.textContent = '＋'; }, 900);
    }
    const playBtn = e.target.closest('[data-ms-qplay]');
    if (playBtn) {
      const item = queue.splice(Number(playBtn.dataset.msQplay),1)[0];
      render();
      window.MoodSicSync?.play(item.id);
    }
    const removeBtn = e.target.closest('[data-ms-qremove]');
    if (removeBtn) { queue.splice(Number(removeBtn.dataset.msQremove),1); render(); }
  });
  toggle?.addEventListener('click', () => { panel.style.display = panel.style.display === 'none' ? 'block' : 'none'; });
  panel.querySelector('#ms-queue-close').addEventListener('click', () => panel.style.display = 'none');
  panel.querySelector('#ms-queue-clear').addEventListener('click', () => { queue = []; render(); });
  audio.addEventListener('ended', e => {
    if (!queue.length) return;
    e.stopImmediatePropagation();
    const item = queue.shift();
    render();
    window.MoodSicSync?.play(item.id);
  }, true);
  const observer = new MutationObserver(decorate);
  const tracks = document.getElementById('tracks');
  if (tracks) observer.observe(tracks, {childList:true, subtree:true});
  decorate(); render();
})();