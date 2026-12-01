/* Mood-sic · Catálogo musical independiente
 * Solo reproduce archivos alojados por Mood-sic o por titulares que hayan
 * autorizado expresamente la distribución y reproducción en esta app.
 */
(() => {
  const $ = (tag, attrs = {}, value = '') => {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) key === 'class' ? node.className = val : node.setAttribute(key, val);
    if (value) node.textContent = value;
    return node;
  };
  const safeUrl = value => {
    try { const url = new URL(value, location.href); return url.protocol === 'https:' || (url.protocol === 'http:' && ['localhost','127.0.0.1'].includes(url.hostname)) ? url.href : ''; }
    catch { return ''; }
  };
  function mount() {
    const panel = $('section', { class: 'panel', id: 'online-catalog' });
    const head = $('div', { class: 'panel-head' });
    const heading = $('div');
    heading.append($('h3', {}, 'Catálogo independiente'), $('small', { class: 'muted' }, 'Música autorizada para Mood-sic'));
    head.append(heading, $('span', {}, '🌐'));
    const description = $('p', { class: 'muted' }, 'Descubre música de artistas independientes y, cuando contemos con licencias, también lanzamientos comerciales.');
    const search = $('input', { class: 'search', type: 'search', placeholder: 'Buscar canción, artista o género…', 'aria-label': 'Buscar en el catálogo independiente' });
    const list = $('div', { class: 'tracklist' });
    const status = $('div', { class: 'empty' }, 'Cargando catálogo…');
    const player = $('audio', { controls: '', preload: 'none' });
    player.style.cssText = 'width:100%;margin-top:12px;display:none';
    const ad = $('div', { class: 'empty', id: 'moodsic-ad-slot' }, 'Espacio reservado para anuncios. Se activará cuando Mood-sic tenga un proveedor publicitario aprobado.');
    ad.style.cssText = 'margin-top:14px;font-size:12px';
    panel.append(head, description, search, status, list, player, ad);
    const target = document.querySelector('.layout > section');
    if (target) target.insertBefore(panel, target.firstChild);
    let tracks = [];
    function render() {
      const term = search.value.trim().toLocaleLowerCase();
      const matches = tracks.filter(t => [t.title, t.artist, t.genre, t.mood].join(' ').toLocaleLowerCase().includes(term));
      list.replaceChildren();
      if (!matches.length) {
        status.hidden = false;
        status.textContent = tracks.length ? 'No hay coincidencias. Prueba con otro nombre.' : 'El catálogo está preparado, pero todavía no contiene canciones autorizadas. No mostraremos música sin permiso de sus titulares.';
        return;
      }
      status.hidden = true;
      for (const track of matches) {
        const row = $('div', { class: 'track' });
        const cover = $('div', { class: 'cover' }, '🎵');
        const coverUrl = safeUrl(track.coverUrl);
        if (coverUrl) {
          const img = $('img', { src: coverUrl, alt: 'Portada de ' + track.title, loading: 'lazy' });
          img.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:14px';
          cover.replaceChildren(img);
        }
        const info = $('div', { class: 'track-info' });
        info.append($('strong', {}, track.title), $('small', {}, track.artist + (track.genre ? ' · ' + track.genre : '')), $('small', { class: 'muted' }, track.attribution + ' · ' + track.license));
        const play = $('button', { type: 'button' }, '▶ Escuchar');
        play.addEventListener('click', () => {
          const src = safeUrl(track.audioUrl);
          if (!src) { status.hidden = false; status.textContent = 'Esta canción todavía no tiene un archivo de audio autorizado disponible.'; return; }
          player.src = src;
          player.style.display = 'block';
          player.play().catch(() => { status.hidden = false; status.textContent = 'No se pudo reproducir. Comprueba la conexión o disponibilidad del audio.'; });
          if (track.artist && track.title) player.setAttribute('aria-label', track.title + ' — ' + track.artist);
        });
        row.append(cover, info, play);
        list.append(row);
      }
    }
    search.addEventListener('input', render);
    fetch('./catalog.json', { cache: 'no-store' })
      .then(response => { if (!response.ok) throw new Error('No se pudo consultar el catálogo (' + response.status + ').'); return response.json(); })
      .then(data => {
        tracks = Array.isArray(data.tracks) ? data.tracks.filter(t => t && typeof t.title === 'string' && typeof t.artist === 'string' && typeof t.audioUrl === 'string' && t.license && t.attribution) : [];
        render();
      })
      .catch(error => { status.hidden = false; status.textContent = error.message; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();
