import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(decodeURIComponent(new URL('..', import.meta.url).pathname));
const dist = path.join(root, 'dist');
const output = '/Users/mshaverov/Downloads/Aqua_Minerale_Prototype.html';
const deployOutput = '/Users/mshaverov/Downloads/Aqua_Minerale_index.html';
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const jsFile = fs.readdirSync(path.join(dist, 'assets')).find((file) => file.endsWith('.js'));
const cssFile = fs.readdirSync(path.join(dist, 'assets')).find((file) => file.endsWith('.css'));

if (!jsFile || !cssFile) throw new Error('В dist не найдены JS и CSS сборки');

const imageData = (file, mime) => `data:${mime};base64,${fs.readFileSync(path.join(dist, 'assets', file)).toString('base64')}`;
const logo = imageData('aqua-minerale-logo.png', 'image/png');
const bottle = imageData('aqua-minerale-bottle.png', 'image/png');
const js = fs.readFileSync(path.join(dist, 'assets', jsFile), 'utf8')
  .replaceAll('/assets/aqua-minerale-logo.png', logo)
  .replaceAll('/assets/aqua-minerale-bottle.png', bottle);
const css = fs.readFileSync(path.join(dist, 'assets', cssFile), 'utf8');

const safeJs = js.replaceAll('</script', '<\\/script');
const standaloneBootstrap = `if (window.location.pathname.endsWith('.html')) { try { window.history.replaceState(null, '', '/'); } catch {} }`;
const standalone = html
  // Use function replacements so `$&` sequences inside the bundle are not
  // interpreted by String.replace as replacement-pattern tokens.
  .replace(/<script type="module" crossorigin src="[^"]+"><\/script>/, () => `<script>${standaloneBootstrap}window.addEventListener('DOMContentLoaded',()=>{${safeJs}\n});</script>`)
  .replace(/<link rel="stylesheet" crossorigin href="[^"]+">/, () => `<style>${css}</style>`);

fs.writeFileSync(output, standalone);
fs.writeFileSync(deployOutput, standalone);
console.log(`Wrote ${output} and ${deployOutput} (${Buffer.byteLength(standalone)} bytes each)`);
