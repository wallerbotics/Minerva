// Después de `expo export --platform web`: agrega descripción, color y la vista previa
// para redes al index.html exportado, y copia la imagen de la vista previa.
const fs = require('fs');
const path = require('path');

const dist = process.env.DIST || path.join(__dirname, '..', 'dist');
const url = 'https://wallerbotics.github.io/Minerva/';
const title = 'Minerva · la app para lectores';
const desc = 'Tu biblioteca de PDF y un club de lectura en tiempo real: chats privados, grupos y una sala por libro. Para iOS, Android y web.';

const tags = [
  '<meta name="theme-color" content="#3a0b78">',
  `<meta name="description" content="${desc}">`,
  '<meta property="og:type" content="website">',
  '<meta property="og:locale" content="es_AR">',
  `<meta property="og:title" content="${title}">`,
  `<meta property="og:description" content="${desc}">`,
  `<meta property="og:url" content="${url}">`,
  `<meta property="og:image" content="${url}og-image.png">`,
  '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
  '<meta name="twitter:card" content="summary_large_image">',
].join('\n');

for (const file of ['index.html', '404.html']) {
  const p = path.join(dist, file);
  if (!fs.existsSync(p)) continue;
  let html = fs.readFileSync(p, 'utf8');
  html = html.replace(/<meta name="(theme-color|description|twitter:card)"[^>]*>\n?/g, '')
    .replace(/<meta property="og:[^"]+"[^>]*>\n?/g, '');
  html = html.replace('</head>', `${tags}\n</head>`);
  fs.writeFileSync(p, html);
}
fs.copyFileSync(path.join(__dirname, '..', 'assets', 'og-image.png'), path.join(dist, 'og-image.png'));
console.log('web-meta: listo');
