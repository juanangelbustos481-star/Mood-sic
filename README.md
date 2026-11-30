# Mood-sic 🎧🐧

Primera base funcional de la aplicación musical Mood-sic, adaptable a móvil y escritorio, con interfaz azul pastel y mascota pingüino.

## Funciones de esta versión
- Selector de estado de ánimo: feliz, triste, relajado, energía y romántico.
- Biblioteca de archivos de audio locales.
- Reproductor: reproducir, pausar, anterior, siguiente, repetir, volumen y barra de progreso.
- Favoritos, recientes, búsqueda y estadísticas sencillas.
- Aplicación web progresiva (PWA) con caché para abrir la interfaz sin conexión.

## Límites importantes
- Los archivos se reproducen localmente y no se cargan a un servidor.
- El modo sin conexión reproduce archivos que el usuario haya agregado; no descarga música comercial.
- Los enlaces deben ser directos a archivos de audio autorizados y el servidor debe permitir reproducción externa.
- Todavía no existe integración oficial con Spotify, YouTube Music ni IA remota. La selección por ánimo es una primera base de reglas.

## Probar
Abre `index.html` en un navegador moderno. Para instalar como PWA, publica la carpeta en un alojamiento HTTPS o usa localhost.

## Siguientes etapas
1. Persistencia de biblioteca y archivos con IndexedDB.
2. Empaquetado Android con Capacitor y Windows con Electron.
3. Pruebas reales en Android Studio y Windows.
4. Integraciones autorizadas de catálogos musicales y recomendaciones inteligentes.
