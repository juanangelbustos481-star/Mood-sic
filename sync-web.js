const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const webDir = path.join(root, 'www');
fs.mkdirSync(webDir, { recursive: true });

const files = fs.readdirSync(root).filter(name =>
  name === 'index.html' ||
  name === 'manifest.json' ||
  name === 'sw.js' ||
  name === 'catalog.json' ||
  /\\.(js|css)$/.test(name)
);

for (const name of files) {
  const source = path.join(root, name);
  if (fs.statSync(source).isFile()) {
    fs.copyFileSync(source, path.join(webDir, name));
    console.log('Copiado:', name);
  }
}
console.log('Archivos web preparados en www.');
