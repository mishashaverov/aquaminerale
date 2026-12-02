import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(decodeURIComponent(new URL('..', import.meta.url).pathname));
const sourceFile = process.env.AQM_HUB_SOURCE || '/Users/mshaverov/Downloads/Aqua_Minerale_UX_Hub_edited.html';
const outputFile = path.join(root, 'Aqua_Minerale_UX_Hub.html');

if (!fs.existsSync(sourceFile)) {
  throw new Error(`Не найден единственный исходник хаба: ${sourceFile}`);
}

fs.copyFileSync(sourceFile, outputFile);
console.log(`Synced ${sourceFile} -> ${outputFile}`);
