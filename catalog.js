/* Mood-sic - Buscador de música de Internet Archive */
(() => {
  const $ = (tag, attrs = {}, value = '') => {
    const node = document.createElement(tag);
    for (const [key, val] of Object.entries(attrs)) {
      if (key === 'class') node.className = val;
      else node.setAttribute(key, val);
    }
    if (value) node.textContent = value;
    return node;
  };

  const panel = $('section', { class: 'panel', id: 'online-catalog' });
  const head = $('div', { class: 'panel-head' });
  const heading = $('div');
  heading.append(
    $('h3', {}, 'Música de Internet Archive'),
    $('small', { class: 'muted' }, 'Busca música con permisos de reutilización')
  );
  head.append(heading, $('span', {}, '🌐'));

  const description = $('p', { class: 'muted' },
    'Busca grabaciones y música. Solo se ofrecerá reproducción cuando podamos identificar una licencia compatible.'
  );

  const search = $('input', {
    class: 'search',
    type: 'search',
    placeholder: 'Buscar canción o artista...',
    'aria-label': 'Buscar música en Internet Archive'
  });

  const button = $('button', { type: 'button' }, 'Buscar música');
  const status = $('div', { class: 'empty' }, 'Escribe un artista o canción para comenzar.');
  const list = $('div', { class: 'tracklist' });

  panel.append(head, description, search, button, status, list);

  const target = document.querySelector('.layout > section');
  if (!target) return;
  target.insertBefore(panel, target.firstChild);

  const allowedLicenses = [
    'creativecommons.org/publicdomain/zero',
    'creativecommons.org/licenses/by/',
    'creativecommons.org/licenses/by-sa/'
  ];

  function permitted(metadata) {
    const text = [
      metadata.licenseurl,
      metadata.license,
      metadata.rights,
      metadata.usage
    ].filter(Boolean).join(' ').toLowerCase();

    return allowedLicenses.some(value => text.includes(value)) ||
      /public domain|dominio público/i.test(text);
  }

  function showMessage(message) {
    status.hidden = false;
    status.textContent = message;
  }

  async function getAudio(identifier, metadata) {
    const files = Array.isArray(metadata.files) ? metadata.files : [];
    const file = files.find(item => {
      const name = (item.name || '').toLowerCase();
      const format = (item.format || '').toLowerCase();
      return /\.(mp3|ogg|oga)$/i.test(name) ||
        format.includes('mpeg') ||
        format.includes('ogg');
    });

    if (!file || !file.name) return null;

    return 'https://archive.org/download/' +
      encodeURIComponent(identifier) + '/' +
      file.name.split('/').map(encodeURIComponent).join('/');
  }

  async function addResult(item) {
    const row = $('div', { class: 'track' });
    const info = $('div', { class: 'track-info' });
    const title = item.title || item.identifier;
    const artist = item.creator || 'Artista no identificado';
    const year = item.year || 'Año no disponible';

 info.append(
  $('strong', {}, title),
  $('small', {}, artist),
  $('small', {}, 'Año: ' + year),
  $('small', { class: 'muted' }, 'Consultando licencia y audio...')
);

    row.append($('div', { class: 'cover' }, '🎵'), info);
    list.append(row);
    try {
      const response = await fetch(
        'https://archive.org/metadata/' + encodeURIComponent(item.identifier)
      );
      if (!response.ok) throw new Error('No se pudieron consultar los metadatos.');

      const metadata = await response.json();
const archiveUrl = 'https://archive.org/details/' + encodeURIComponent(item.identifier);
      const licenseData = metadata.metadata || {};
const licenseOK = permitted({
  ...licenseData,
  licenseurl: licenseData.licenseurl || item.licenseurl,
  rights: licenseData.rights || item.rights
});
      const audioUrl = await getAudio(item.identifier, metadata);
const sourceLink = $('a', {
  href: archiveUrl,
  target: '_blank',
  rel: 'noopener noreferrer'
}, 'Ver en Internet Archive');

sourceLink.style.display = 'inline-block';
sourceLink.style.marginTop = '8px';
row.append(sourceLink);

      info.lastChild.textContent = licenseOK
        ? 'Licencia identificada · ' + (metadata.metadata.licenseurl || metadata.metadata.rights || 'Permiso por verificar')
        : 'Licencia no confirmada · Solo disponible como información del catálogo.';
      if (!licenseOK || !audioUrl) return;

      const play = $('button', { type: 'button' }, '▶ Escuchar');
      play.addEventListener('click', () => {
  window.MoodSicSync?.addCloudTrack({
    id: 'archive-' + item.identifier,
    title: item.title || 'Canción de Internet Archive',
    artist: item.creator || 'Artista desconocido',
    url: audioUrl,
    genre: item.subject || '',
    mood: (() => {
  const text = [
    item.title,
    item.creator,
    item.subject
  ].join(' ').toLowerCase();

  if (/happy|feliz|alegr|party|fiesta|dance|upbeat/.test(text)) return 'feliz';
  if (/sad|triste|melanc|blue|lluvia/.test(text)) return 'triste';
  if (/relax|calm|chill|ambient|lofi/.test(text)) return 'relajado';
  if (/energy|energ|rock|metal|gym|power/.test(text)) return 'energia';
  if (/love|amor|romantic|romant|heart|balada/.test(text)) return 'romantico';

  return 'all';
})()
});

  window.MoodSicSync?.play('archive-' + item.identifier);    });
      row.append(play);
    } catch (error) {
      info.lastChild.textContent = 'No se pudo verificar este resultado.';
    }
  }

  async function searchArchive() {
    const term = search.value.trim();
    if (!term) {
      showMessage('Escribe el nombre de una canción o artista.');
      return;
    }

    button.disabled = true;
    list.replaceChildren();
    showMessage('Buscando música...');

    try {
const query = encodeURIComponent(
  'mediatype:audio AND (' + term + ')'
);
      const url = 'https://archive.org/advancedsearch.php?q=' + query +
        '&fl[]=identifier,title,creator,licenseurl,rights,year&rows=50&page=1&output=json';
      const response = await fetch(url);
      if (!response.ok) throw new Error('Internet Archive no respondió.');

      const data = await response.json();
      const docs = data.response && data.response.docs
        ? data.response.docs : [];
console.log('Resultados de Internet Archive:', docs);

      if (!docs.length) {
        showMessage('No encontramos resultados. Prueba otra búsqueda.');
        return;
      }

      status.hidden = true;
      for (const item of docs) await addResult(item);
    } catch (error) {
      showMessage('No se pudo realizar la búsqueda. Comprueba tu conexión a Internet.');
    } finally {
      button.disabled = false;
    }
  }

  button.addEventListener('click', searchArchive);
  search.addEventListener('keydown', event => {
    if (event.key === 'Enter') searchArchive();
  });
})();