/* Mood-sic · Integración inicial con Spotify Web API
 * OAuth Authorization Code + PKCE. No usa Client Secret.
 * La URI registrada debe coincidir exactamente con REDIRECT_URI.
 */
(() => {
  const CLIENT_ID = '7bb750d79fb14368b391c770a6f358e6';
  const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
  const SCOPES = [
    'user-read-private',
    'user-read-email',
    'user-read-playback-state',
    'user-modify-playback-state',
    'user-read-currently-playing',
    'playlist-read-private',
    'user-library-read'
  ].join(' ');
  const TOKEN_KEY = 'moodsic_spotify_token';
  const VERIFIER_KEY = 'moodsic_spotify_verifier';
  const STATE_KEY = 'moodsic_spotify_state';
  const $ = (tag, attrs = {}, text = '') => {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => k === 'class' ? el.className = v : el.setAttribute(k, v));
    if (text) el.textContent = text;
    return el;
  };
  const enc = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const random = n => { const a = new Uint8Array(n); crypto.getRandomValues(a); return a; };
  const hash = async s => enc(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const getToken = () => {
    try { const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null'); return t && t.expires_at > Date.now() + 60000 ? t : null; }
    catch { return null; }
  };
  const saveToken = t => localStorage.setItem(TOKEN_KEY, JSON.stringify({ ...t, expires_at: Date.now() + t.expires_in * 1000 }));
  const tokenRequest = async (params) => {
    const r = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params)
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error_description || data.error || 'No se pudo obtener el acceso de Spotify.');
    return data;
  };
  async function handleCallback() {
    const url = new URL(location.href);
    const code = url.searchParams.get('code');
    const returnedState = url.searchParams.get('state');
    if (!code) return;
    const expectedState = sessionStorage.getItem(STATE_KEY);
    const verifier = sessionStorage.getItem(VERIFIER_KEY);
    if (!expectedState || returnedState !== expectedState || !verifier) throw new Error('La verificación de inicio de sesión no coincide. Inténtalo de nuevo.');
    const data = await tokenRequest({
      client_id: CLIENT_ID, grant_type: 'authorization_code', code,
      redirect_uri: REDIRECT_URI, code_verifier: verifier
    });
    saveToken(data);
    sessionStorage.removeItem(STATE_KEY);
    sessionStorage.removeItem(VERIFIER_KEY);
    history.replaceState({}, document.title, location.pathname);
    location.replace('/');
    return true;
  }
  async function login() {
    const verifier = enc(random(64));
    const state = enc(random(16));
    sessionStorage.setItem(VERIFIER_KEY, verifier);
    sessionStorage.setItem(STATE_KEY, state);
    const challenge = await hash(verifier);
    const params = new URLSearchParams({
      client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT_URI,
      code_challenge_method: 'S256', code_challenge: challenge, state, scope: SCOPES
    });
    location.href = 'https://accounts.spotify.com/authorize?' + params;
  }
  async function api(path) {
    let token = getToken();
    if (!token) throw new Error('Inicia sesión con Spotify para continuar.');
    let r = await fetch('https://api.spotify.com/v1/' + path, { headers: { Authorization: 'Bearer ' + token.access_token } });
    if (r.status === 401 && token.refresh_token) {
      const refreshed = await tokenRequest({ client_id: CLIENT_ID, grant_type: 'refresh_token', refresh_token: token.refresh_token });
      saveToken({ ...refreshed, refresh_token: refreshed.refresh_token || token.refresh_token });
      token = getToken();
      r = await fetch('https://api.spotify.com/v1/' + path, { headers: { Authorization: 'Bearer ' + token.access_token } });
    }
    const raw = await r.text();
    let data;
    try { data = raw ? JSON.parse(raw) : {}; }
    catch { data = { error: { message: raw || 'Spotify devolvió una respuesta no válida.' } }; }
    if (!r.ok) {
      const message = data.error?.message || 'Spotify no pudo completar la búsqueda.';
      if (/active premium subscription required/i.test(message)) {
        throw new Error('Spotify exige que la cuenta propietaria de esta aplicación tenga una suscripción Premium activa. Revisa que tu cuenta de Spotify Developer tenga Premium y que hayas iniciado sesión con esa misma cuenta.');
      }
      if (r.status === 403) {
        throw new Error('Spotify rechazó el acceso (403): ' + message + ' Comprueba que la cuenta esté autorizada en Users Management de tu aplicación.');
      }
      throw new Error('Spotify (' + r.status + '): ' + message);
    }
    return data;
  }
  function mount() {
    const section = $('section', { class: 'panel', id: 'spotify-panel' });
    const head = $('div', { class: 'panel-head' });
    const titleWrap = $('div');
    titleWrap.append($('h3', {}, 'Spotify en línea'), $('small', { class: 'muted' }, 'Conecta tu cuenta para buscar música'));
    head.append(titleWrap, $('span', {}, '🟢'));
    section.append(head);
    const status = $('p', { class: 'muted', id: 'spotify-status' }, 'Conecta Spotify para comenzar.');
    const connect = $('button', { type: 'button' }, 'Conectar con Spotify');
    connect.style.cssText = 'background:#1ed760;color:#102b19;font-weight:700;width:100%;margin:4px 0 12px';
    const searchWrap = $('div');
    searchWrap.style.cssText = 'display:flex;gap:8px';
    const input = $('input', { type: 'search', placeholder: 'Buscar canciones, artistas o álbumes…', 'aria-label': 'Buscar en Spotify' });
    input.className = 'search';
    const search = $('button', { type: 'button' }, 'Buscar');
    search.style.cssText = 'background:#e3f0ff;white-space:nowrap';
    searchWrap.append(input, search);
    const results = $('div', { class: 'tracklist', id: 'spotify-results' });
    section.append(status, connect, searchWrap, results);
    const localPanel = document.querySelector('.layout > section > .panel');
    if (localPanel) localPanel.parentNode.insertBefore(section, localPanel);
    else document.querySelector('.layout')?.prepend(section);
    const showStatus = () => {
      const t = getToken();
      status.textContent = t ? 'Spotify conectado. Ya puedes buscar en su catálogo.' : 'Tu biblioteca local seguirá funcionando. Conecta Spotify para buscar música en línea.';
      connect.textContent = t ? 'Desconectar Spotify' : 'Conectar con Spotify';
    };
    connect.addEventListener('click', async () => {
      if (getToken()) {
        localStorage.removeItem(TOKEN_KEY);
        results.replaceChildren();
        showStatus();
      } else {
        try { await login(); } catch (e) { status.textContent = e.message; }
      }
    });
    async function doSearch() {
      const q = input.value.trim();
      if (!q) { status.textContent = 'Escribe el nombre de una canción o artista.'; return; }
      results.replaceChildren($('div', { class: 'empty' }, 'Buscando en Spotify…'));
      try {
        const data = await api('search?' + new URLSearchParams({ q, type: 'track,artist,album', limit: '8' }));
        results.replaceChildren();
        const tracks = data.tracks?.items || [];
        if (!tracks.length) results.append($('div', { class: 'empty' }, 'No se encontraron canciones.'));
        tracks.forEach(track => {
          const item = $('div', { class: 'track' });
          const cover = $('div', { class: 'cover' }, '🎵');
          const img = track.album?.images?.[2]?.url || track.album?.images?.[0]?.url;
          if (img) { cover.textContent = ''; const image = $('img', { src: img, alt: 'Portada', loading: 'lazy' }); image.style.cssText = 'width:100%;height:100%;object-fit:cover;border-radius:14px'; cover.append(image); }
          const info = $('div', { class: 'track-info' });
          info.append($('strong', {}, track.name), $('small', {}, (track.artists || []).map(a => a.name).join(', ')));
          const open = $('button', { type: 'button' }, 'Abrir ↗');
          open.addEventListener('click', () => window.open(track.external_urls.spotify, '_blank', 'noopener'));
          item.append(cover, info, open);
          results.append(item);
        });
        status.textContent = 'Resultados de Spotify. Pulsa “Abrir” para escuchar en Spotify.';
      } catch (e) {
        results.replaceChildren($('div', { class: 'empty' }, e.message));
      }
    }
    search.addEventListener('click', doSearch);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
    showStatus();
  }
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const returned = await handleCallback();
      mount();
      if (returned) document.getElementById('spotify-status').textContent = '¡Spotify se conectó correctamente!';
    } catch (e) {
      mount();
      const s = document.getElementById('spotify-status');
      if (s) s.textContent = e.message;
    }
  });
})();