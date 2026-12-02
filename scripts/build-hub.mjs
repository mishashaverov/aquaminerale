import fs from 'node:fs';
import path from 'node:path';
import { build as buildBundle } from 'esbuild';

const root = path.resolve(decodeURIComponent(new URL('..', import.meta.url).pathname));
const artifactsDir = path.join(root, 'artifacts');
const outFile = path.join(root, 'Aqua_Minerale_UX_Hub.html');
const canonicalSource = process.env.AQM_HUB_SOURCE || '/Users/mshaverov/Downloads/Aqua_Minerale_UX_Hub_edited.html';

if (fs.existsSync(canonicalSource)) {
  fs.copyFileSync(canonicalSource, outFile);
  console.log(`Synced canonical hub source ${canonicalSource} -> ${outFile}`);
  process.exit(0);
}

const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const fileUrl = (relative) => `./${relative.split(path.sep).join('/')}`;

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"' && line[i + 1] === '"') { current += '"'; i += 1; continue; }
    if (char === '"') { quoted = !quoted; continue; }
    if (char === ',' && !quoted) { values.push(current); current = ''; continue; }
    current += char;
  }
  values.push(current);
  return values;
}

function readGoogle(relative) {
  const raw = fs.readFileSync(path.join(root, relative), 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter(Boolean);
  const headerIndex = lines.findIndex((line) => line.startsWith('Неделя,'));
  const headers = parseCsvLine(lines[headerIndex]);
  const rows = lines.slice(headerIndex + 1).map((line) => parseCsvLine(line));
  return { headers, rows };
}

function readWordstat(relative) {
  const raw = fs.readFileSync(path.join(root, relative), 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = raw.split('\n').filter(Boolean);
  const header = lines[0] || '';
  const rows = lines.slice(1).map((line) => line.split(';')).filter((row) => row[0]);
  return {
    header,
    query: (header.match(/«([^»]+)»/) || [])[1] || header.split(';')[0],
    rows: rows.map((row) => ({ label: row[0], value: Number((row[1] || '0').replaceAll(' ', '').replace(',', '.')) || 0 }))
  };
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const absolute = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(absolute) : [absolute];
  });
}

const products = JSON.parse(fs.readFileSync(path.join(artifactsDir, 'AQM_products.json'), 'utf8'));
const lineNames = Object.fromEntries(products.lines.map((line) => [line.id, line.name]));
const productRows = products.products.map((product) => ({
  line: lineNames[product.lineId],
  product: product.name,
  volumes: product.assortment.volumeMl.map((value) => `${value / 1000}`.replace('.', ',') + ' л').join(' / '),
  sku: product.skuIds.length,
  status: product.assortment.status === 'preliminary_customer_confirmed' ? 'рабочий ассортимент' : product.assortment.status
}));

const googleSets = {
  global: readGoogle('artifacts/google-trends-global.csv'),
  russia: readGoogle('artifacts/google-trends-russia-brands.csv'),
  spellings: readGoogle('artifacts/google-trends-russia-spellings.csv')
};
const trendPayload = Object.fromEntries(Object.entries(googleSets).map(([key, set]) => [key, {
  labels: set.headers.slice(1),
  rows: set.rows.map((row) => ({ date: row[0], values: row.slice(1).map((value) => Number(value || 0)) }))
}]));

const wordstatDynamics = {};
for (const file of fs.readdirSync(path.join(artifactsDir, 'wordstat', 'dynamics')).filter((name) => name.endsWith('.csv')).sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }))) {
  const relative = path.join('artifacts', 'wordstat', 'dynamics', file);
  const data = readWordstat(relative);
  wordstatDynamics[file] = { query: data.query, rows: data.rows };
}
const topSemantic = readWordstat('artifacts/wordstat/semantic/wordstat_top_queries.csv');

const trendStats = Object.fromEntries(Object.entries(trendPayload).map(([key, set]) => [key, set.labels.map((label, index) => ({
  label,
  average: set.rows.reduce((sum, row) => sum + row.values[index], 0) / set.rows.length,
  nonzero: set.rows.filter((row) => row.values[index] > 0).length
}))]));

const personas = [
  ['Выбирает в моменте', 'Быстро проверить вкус, газированность и доступный объём.', 'Короткая карточка продукта и ключевые характеристики.', 'Путь: линейка → продукт → объём.'],
  ['Планирует запас', 'Сравнить форматы упаковки для нескольких людей.', 'Варианты SKU рядом, без отдельных URL для объёмов.', 'Путь: продукт → переключатель объёма.'],
  ['Проверяет факты', 'Найти состав, характеристики и ответ на практический вопрос.', 'HTML-текст, атрибуты, FAQ и статусы подтверждения.', 'Путь: продукт → FAQ → источник.'],
  ['Идёт за брендом', 'Узнать историю, ECO и официальный канал связи.', 'Связанные разделы с возвратом к продуктам.', 'Путь: главная → история / ECO → продукты.']
];

const scenarios = [
  ['Выбор продукта', 'Главная → линейка → продукт → характеристика → объём → «Где купить».', 'Проверка входа через линейки и видимости следующего шага.'],
  ['Поиск ответа', 'Запрос → продуктовая страница → FAQ → подтверждённый факт.', 'Проверка, понятно ли, где заканчиваются подтверждённые данные.'],
  ['Сравнение объёмов', 'Продукт → переключатель вариантов → выбор упаковки без смены URL.', 'Проверка сохранения контекста и обновления SKU.'],
  ['Знакомство с брендом', 'Главная → история или ECO → возврат к продуктам.', 'Проверка связности брендового и продуктового пути.']
];

const competitors = [
  ['Святой Источник', 'Брендовая главная, каталог, история, покупка', 'Сохранить брендовый вход и продуктовый путь'],
  ['Сенежская', 'Каталог, объёмы, характеристики, история', 'Показывать характеристики, не копировать корпоративный масштаб'],
  ['Черноголовка', 'Портфельный каталог', 'Использовать как вторичный ориентир; запрос неоднозначен'],
  ['BonAqua', 'Ограниченный SEO-референс', 'Не использовать как основание отдельного UX-решения']
];

const contentGap = [
  ['Линейки и каталог', 'Нет единой структуры', 'Каталог + Core / Juicy / Active', 'P1'],
  ['Описание продуктов', 'Нет официальных страниц', '«О продукте», вкус, характеристики', 'P1'],
  ['Объёмы и упаковка', 'Нет единой точки', 'Переключатель внутри продукта', 'P1'],
  ['Где купить', 'Нет полноценного пути', 'Ссылки на ритейлеров после проверки', 'P1'],
  ['FAQ', 'Отсутствует', 'FAQ на уровне продукта', 'P1'],
  ['История бренда', 'Нужен отдельный вход', 'Раздел `/about` с подтверждёнными фактами', 'P1'],
  ['ECO', 'Контент не связан с основной структурой', 'Сохранить `/eco` и связать с навигацией', 'P1'],
  ['Контакты', 'Нужно проверить', 'Раздел `/contacts`, форма и контакты', 'P2'],
  ['Производство', 'Не подтверждено', 'Не добавлять без источника', 'P2']
];

const routes = [
  ['/', 'Главная', 'брендовый вход, линейки, ECO, история, где купить'],
  ['/products', 'Все продукты', 'каталог трёх линеек'],
  ['/products/core', 'Core', 'газированная и негазированная'],
  ['/products/core/sparkling', 'Core · Газированная', '0,5 / 1 / 1,5 / 2 л'],
  ['/products/core/still', 'Core · Негазированная', '0,5 / 1 / 1,5 / 2 л'],
  ['/products/juicy', 'Juicy', 'лимон и цитрус'],
  ['/products/juicy/lemon', 'Juicy · Лимон', '0,5 л'],
  ['/products/juicy/citrus', 'Juicy · Цитрус', '0,5 л'],
  ['/products/active', 'Active', 'цитрус, лайм и мята, клубника и мята'],
  ['/products/active/citrus', 'Active · Цитрус', '0,5 и 1 л'],
  ['/products/active/lime-mint', 'Active · Лайм и мята', '0,5 л'],
  ['/products/active/strawberry-mint', 'Active · Клубника и мята', '0,5 л'],
  ['/about', 'История бренда', 'подтверждённые события'],
  ['/eco', 'ECO', 'внешний существующий лендинг'],
  ['/contacts', 'Контакты', 'форма и подтверждённые каналы'],
  ['/privacy', 'Политика', 'юридический текст ожидается']
];

const table = (headers, rows) => `<div class="table-wrap"><table><thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const htmlTable = (headers, rows) => `<div class="table-wrap"><table><thead><tr>${headers.map((header) => `<th>${esc(header)}</th>`).join('')}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const routeLink = (label, route) => `<a href="#ia" data-route="${esc(route)}">${esc(label)}</a>`;
const lineLinks = [['Core', '/products/core'], ['Juicy', '/products/juicy'], ['Active', '/products/active']].map(([label, route]) => routeLink(label, route)).join(', ');

const productTable = table(['Линейка', 'Продукт', 'Объёмы', 'SKU', 'Статус'], productRows.map((row) => [row.line, row.product, row.volumes, row.sku, row.status]));
const routeTable = table(['URL', 'Страница', 'Роль'], routes);
const competitorAnalysisTable = htmlTable(['Что предлагаем', 'Почему', 'Где реализуем'], [
  ['Общий каталог продуктов', 'Позволяет увидеть весь ассортимент бренда', routeLink('Каталог', '/products')],
  ['Отдельные страницы линеек', 'Помогают разобраться в различиях между линейками', lineLinks],
  ['Отдельные страницы продуктов', 'Позволяют подробно рассказать о каждом продукте, его составе и особенностях', routeLink('Страница продукта', '/products/core/sparkling')],
  ['Объединение объёмов одного продукта', 'Не нужно создавать отдельную страницу под каждую упаковку', 'Переключатель объёма'],
  ['Покупка со страницы продукта', 'Пользователь может перейти к покупке выбранного продукта', 'E-commerce-виджет'],
  ['Отдельные имиджевые разделы', 'История бренда и экологические инициативы не перегружают продуктовый каталог', `${routeLink('О бренде', '/about')}, ${routeLink('ECO', '/eco')}`]
]);
const contentRequirementsTable = htmlTable(['Что хочет узнать пользователь', 'Какую информацию предоставляем', 'Где'], [
  ['Какие продукты выпускает Aqua Minerale?', 'Весь ассортимент бренда', routeLink('Каталог', '/products')],
  ['Чем отличаются продуктовые линейки?', 'Особенности каждой линейки', lineLinks],
  ['Какой продукт мне подходит?', 'Описание, вкус, состав и характеристики', routeLink('Страница продукта', '/products/core/sparkling')],
  ['Какие есть объёмы?', 'Доступные форматы упаковки', routeLink('Страница продукта', '/products/core/sparkling')],
  ['Где купить продукт?', 'Переход к магазинам', routeLink('Страница продукта', '/products/core/sparkling')],
  ['Где найти дополнительную информацию о продукте?', 'Ответы на частые вопросы', routeLink('FAQ на странице продукта', '/products/core/sparkling')],
  ['Что это за бренд?', 'История бренда', routeLink('О бренде', '/about')],
  ['Что бренд делает для экологии?', 'Экологические проекты и инициативы', routeLink('ECO', '/eco')],
  ['Как связаться с компанией?', 'Контакты и обратная связь', routeLink('Контакты', '/contacts')]
]);
const iaRationaleTable = htmlTable(['Страница', 'Задача'], [
  [routeLink('Главная', '/'), 'Познакомить с брендом и направить пользователя в нужный раздел'],
  [routeLink('Каталог', '/products'), 'Показать весь ассортимент'],
  [routeLink('Страница линейки', '/products/core'), 'Объяснить особенности линейки и помочь выбрать продукт'],
  [routeLink('Страница продукта', '/products/core/sparkling'), 'Рассказать о продукте и дать возможность его купить'],
  [routeLink('О бренде', '/about'), 'Рассказать об истории Aqua Minerale'],
  [routeLink('ECO', '/eco'), 'Рассказать об экологических инициативах'],
  [routeLink('Контакты', '/contacts'), 'Дать возможность связаться с компанией']
]);
const competitorSources = [
  ['Святой Источник', 'https://svyatoyistochnik.com/'],
  ['Сенежская', 'https://senegskaya.ru/'],
  ['Черноголовка', 'https://chernogolovka.com/catalog/drinks/'],
  ['BonAqua', 'https://www.coca-colahellenic.com/en/our-24-7-portfolio/hydration/bonaqua']
];
const competitorSourcesTable = `<div class="table-wrap"><table><thead><tr><th>Референс</th><th>Ссылка</th></tr></thead><tbody>${competitorSources.map(([name, url]) => `<tr><td>${esc(name)}</td><td><a href="${esc(url)}" target="_blank" rel="noopener">Открыть сайт</a></td></tr>`).join('')}</tbody></table></div>`;
const contentModelTable = table(['Сущность', 'Назначение', 'Основные поля', 'Статус'], [
  ['Line', 'Продуктовая линейка', 'id, slug, name, summary, productIds, seo', 'Core / Juicy / Active'],
  ['Product', 'Продуктовая страница', 'name, flavor, carbonation, description, skuIds, attributes, faqIds, retailerLinks, seo', '7 страниц; объёмы внутри'],
  ['SKU', 'Вариант упаковки', 'productId, volumeMl, packshotPlaceholder, retailerLinks', '14 вариантов'],
  ['FAQ', 'Вопрос и ответ', 'productId, question, answer, verificationStatus', 'Только подтверждённые факты'],
  ['RetailerLink', 'Ссылка на покупку', 'retailerName, url, productId, skuId, verified', 'URL после проверки'],
  ['HistoryEvent', 'Событие истории', 'year, title, text, sourceUrl, verified', 'Источники требуют подтверждения'],
  ['HomeSection', 'Блок главной страницы', 'id, type, title, description, cta, imagePlaceholder', 'Управляемая сборка главной'],
  ['SEO', 'Метаданные страницы', 'title, description, h1, canonicalPath', 'Спецификация прототипа'],
  ['ContactForm', 'Состояние формы', 'name, email, message, privacyAccepted', 'Демонстрационная форма']
]);
const aiPageTable = table(['Страница', 'Разметка', 'Что должно быть видно', 'Статус'], [
  ['/', 'Organization, WebSite, WebPage', 'бренд, линейки, каталог, ECO, история', 'структура готова'],
  ['/products', 'CollectionPage, ItemList, BreadcrumbList', 'каталог линеек и переходы к продуктам', 'структура готова'],
  ['/products/{line}', 'CollectionPage, ItemList, BreadcrumbList', 'название линейки и продукты', 'структура готова'],
  ['/products/{line}/{product}', 'Product / ProductGroup, BreadcrumbList, FAQPage при наличии FAQ', 'продукт, вкус, газированность, объёмы, FAQ', 'данные требуют подтверждения'],
  ['/about', 'AboutPage, Organization при подтверждении', 'история с датами и источниками', 'контент не собран'],
  ['/eco', 'WebPage', 'ECO-контент и виджеты', 'исходники отсутствуют'],
  ['/contacts', 'ContactPage, contactPoint при подтверждении', 'официальные каналы связи', 'данные не подтверждены']
]);
const aiTaskTable = table(['Приоритет', 'Задача', 'Готовность'], [
  ['P1', 'Подтвердить Organization / Brand, логотип и официальный URL', 'ожидает данных PepsiCo'],
  ['P1', 'Добавить BreadcrumbList на каталог, линейки и продукты', 'готово на уровне архитектуры'],
  ['P1', 'Связать Product / ProductGroup с вариантами SKU', 'модель есть, контент требует подтверждения'],
  ['P1', 'Опубликовать FAQ только с видимыми подтверждёнными ответами', 'FAQ отсутствует'],
  ['P2', 'Добавить ItemList, AboutPage и ContactPage', 'требует реализации и исходных данных'],
  ['P2', 'Проверить JSON-LD, sitemap и URL Inspection после публикации', 'после разработки']
]);

const trendRows = Object.fromEntries(Object.entries(trendPayload).map(([key, set]) => [key, set.labels.map((label, index) => ({ label, average: trendStats[key][index].average, nonzero: trendStats[key][index].nonzero }))]));
const initialTrend = trendRows.russia;

const wordstatSummary = Object.entries(wordstatDynamics).map(([file, data]) => {
  const values = data.rows.map((row) => row.value);
  const peak = data.rows.reduce((max, row) => row.value > max.value ? row : max, { label: '—', value: 0 });
  const average = Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 100) / 100;
  return [data.query, String(average).replace('.', ','), peak.label, String(peak.value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')];
});
const topQueriesTable = `<div class="table-wrap"><table><thead><tr><th>Запрос</th><th>Число запросов</th></tr></thead><tbody>${topSemantic.rows.map((row, index) => `<tr class="query-row${index >= 10 ? ' query-extra hidden' : ''}"><td>${esc(row.label)}</td><td>${String(row.value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}</td></tr>`).join('')}</tbody></table></div><button class="button query-more" type="button" data-query-more>Показать ещё</button>`;

function artifactStatus(relative) {
  if (relative === 'artifacts/PepsiCo_brief_AQM_Site.pptx' || relative.startsWith('artifacts/wordstat/') || relative.startsWith('artifacts/google-trends-source/')) return 'исходник, подключён';
  if (['AQM_Competitive_Audit.md', 'AQM_Content_Gap_Analysis.md', 'AQM_Content_Model.md', 'AQM_Synthetic_Personas_and_Scenarios.md'].some((name) => relative.endsWith(name))) return 'восстановлено, не оригинал';
  if (relative.includes('reconstructed')) return 'восстановлено, не оригинал';
  if (relative.includes('recovery/')) return 'служебный снимок';
  if (relative.endsWith('.drawio')) return 'производная схема';
  if (relative.startsWith('artifacts/google-trends-')) return 'рабочая копия CSV';
  if (relative.includes('Codex')) return 'рабочий документ';
  if (relative.endsWith('AQM_products.json')) return 'рабочая модель данных';
  return 'файл проекта';
}

const artifactFiles = [
  'Aqua_Minerale_UX_Hub.html',
  ...walk(artifactsDir).map((file) => path.relative(root, file)).filter((relative) => !relative.includes('__MACOSX'))
].filter((relative, index, array) => array.indexOf(relative) === index)
  .filter((relative) => !relative.toLowerCase().includes('codex'))
  .filter((relative) => !relative.startsWith('artifacts/recovery/'))
  .filter((relative) => relative !== 'artifacts/README.md')
  .sort((a, b) => a.localeCompare(b, 'ru', { numeric: true }));

const artifactRows = artifactFiles.map((relative) => {
  const ext = path.extname(relative).slice(1).toUpperCase() || 'FILE';
  return `<tr data-artifact-row><td><code>${esc(relative)}</code></td><td>${ext}</td><td>${esc(artifactStatus(relative))}</td><td class="artifact-actions"><a href="${fileUrl(relative)}" download>Скачать</a></td></tr>`;
}).join('');

const dataJson = JSON.stringify({ trendPayload, trendStats, wordstatDynamics });

const agentationBuild = await buildBundle({
  stdin: {
    contents: `
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import { Agentation } from 'agentation';
      const mount = document.createElement('div');
      mount.id = 'agentation-root';
      document.body.appendChild(mount);
      createRoot(mount).render(React.createElement(Agentation, {
        endpoint: 'http://localhost:4747',
        appName: 'Aqua Minerale UX Hub',
        useHashLocation: true
      }));
    `,
    resolveDir: root,
    sourcefile: 'hub-agentation-entry.jsx',
    loader: 'jsx'
  },
  bundle: true,
  minify: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  write: false
});
const agentationScript = `<script data-agentation>${agentationBuild.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`;

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Aqua Minerale — рабочий UX Hub с исходными артефактами, исследованиями и архитектурой.">
  <title>Сайт для Aqua Minerale</title>
  <style>
    :root{--bg:#fafafa;--surface:#fff;--muted:#f4f4f5;--border:#e4e4e7;--border-strong:#d4d4d8;--text:#18181b;--sub:#71717a;--soft:#a1a1aa;--accent:#18181b;--ok:#166534;--warn:#92400e;--radius:8px}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 Inter,ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}a{color:inherit}button,input,select{font:inherit}button{cursor:pointer}.sidebar{position:fixed;inset:0 auto 0 0;width:254px;padding:22px 16px;background:var(--surface);border-right:1px solid var(--border);overflow:auto}.brand{padding:0 10px 18px;border-bottom:1px solid var(--border)}.brand-name{font-size:14px}.brand-sub{display:block;margin-top:2px;color:var(--sub);font-size:12px}.nav-group{margin-top:20px}.nav-label{padding:0 10px 6px;color:var(--soft);font-size:11px;text-transform:uppercase;letter-spacing:.05em}.nav a{display:block;padding:7px 10px;border-radius:6px;color:var(--sub);text-decoration:none;font-size:13px}.nav a:hover,.nav a:focus-visible,.nav a.active{background:var(--muted);color:var(--text);outline:none}.side-note{margin:24px 10px 0;padding-top:14px;border-top:1px solid var(--border);color:var(--soft);font-size:12px}.main{margin-left:254px;min-width:0}.topbar{position:sticky;top:0;z-index:4;display:flex;justify-content:space-between;align-items:center;min-height:58px;padding:0 42px;background:rgba(250,250,250,.96);border-bottom:1px solid var(--border);backdrop-filter:blur(8px)}.crumbs{color:var(--sub);font-size:13px}.top-actions{display:flex;gap:8px}.button,.link-button{display:inline-flex;align-items:center;min-height:32px;padding:0 10px;border:1px solid var(--border-strong);border-radius:6px;background:var(--surface);color:var(--text);text-decoration:none;font-size:13px}.button:hover,.link-button:hover{background:var(--muted)}.link-button{border:0;padding:0;background:none;text-decoration:underline;text-underline-offset:3px}.content{max-width:1200px;padding:48px 42px 90px}.page-header{padding-bottom:28px;border-bottom:1px solid var(--border)}h1,h2,h3,p{margin-top:0}h1{margin-bottom:8px;font-size:32px;line-height:1.2;font-weight:500;letter-spacing:-.03em}h2{margin-bottom:8px;font-size:23px;line-height:1.25;font-weight:500;letter-spacing:-.02em;scroll-margin-top:78px}h3{margin-bottom:7px;font-size:16px;font-weight:500}.lede{max-width:760px;margin:0;color:var(--sub)}.badges{display:flex;flex-wrap:wrap;gap:7px;margin-top:16px}.badge{display:inline-flex;align-items:center;min-height:24px;padding:0 8px;border:1px solid var(--border-strong);border-radius:6px;color:var(--sub);font-size:12px}.section{padding-top:46px;scroll-margin-top:78px}.section-head{display:flex;justify-content:space-between;gap:22px;align-items:end;margin-bottom:16px}.section-description{max-width:650px;margin:0;color:var(--sub);font-size:14px}.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:18px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.grid.two{grid-template-columns:repeat(2,minmax(0,1fr))}.grid.four{grid-template-columns:repeat(4,minmax(0,1fr))}.fact{font-size:24px;line-height:1.15;font-variant-numeric:tabular-nums}.fact-label{margin-top:4px;color:var(--sub);font-size:13px}.muted{color:var(--sub)}.small{font-size:13px}.status-ok{color:var(--ok)}.status-warn{color:var(--warn)}.list{margin:0;padding-left:19px;color:var(--sub)}.list li+li{margin-top:6px}.table-wrap{overflow:auto;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}table{width:100%;border-collapse:collapse;min-width:700px}th,td{padding:11px 13px;border-bottom:1px solid var(--border);text-align:left;vertical-align:top;font-size:13px}th{background:var(--muted);color:var(--sub);font-weight:400}tr:last-child td{border-bottom:0}code{font:12px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}.pill{display:inline-flex;min-height:22px;padding:0 7px;align-items:center;border:1px solid var(--border-strong);border-radius:5px;color:var(--sub);font-size:12px}.persona-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.persona{min-height:216px}.persona .label{margin-top:12px;color:var(--soft);font-size:12px}.persona p{margin-bottom:8px;color:var(--sub);font-size:13px}.scenario{display:grid;grid-template-columns:170px 1fr 1.1fr;gap:16px;padding:13px 0;border-top:1px solid var(--border)}.scenario:first-child{border-top:0;padding-top:0}.scenario p{margin:0;color:var(--sub);font-size:13px}.chart-card{display:grid;gap:16px}.bar-chart{display:grid;gap:10px}.bar-row{display:grid;grid-template-columns:180px 1fr 74px;gap:10px;align-items:center;font-size:13px}.bar-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sub)}.track{height:9px;background:var(--muted);border-radius:999px;overflow:hidden}.fill{height:100%;background:var(--accent);border-radius:inherit}.bar-value{text-align:right;font-variant-numeric:tabular-nums}.controls{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.controls label{color:var(--sub);font-size:13px}.controls select,.controls input{min-height:34px;padding:0 9px;border:1px solid var(--border-strong);border-radius:6px;background:var(--surface);color:var(--text)}.line-chart{width:100%;height:auto;overflow:visible}.line-chart text{fill:var(--sub);font-size:11px}.line-chart .gridline{stroke:var(--border);stroke-width:1}.line-chart .series{fill:none;stroke-width:2}.legend{display:flex;flex-wrap:wrap;gap:10px;color:var(--sub);font-size:12px}.legend span{display:inline-flex;gap:5px;align-items:center}.legend i{display:block;width:18px;height:2px;background:var(--text)}.legend i.alt{background:#71717a}.legend i.third{background:#a1a1aa}.sitemap{display:grid;gap:10px}.site-root{justify-self:center}.site-branches{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.site-branch{display:grid;gap:7px}.site-node{display:block;width:100%;padding:10px 11px;border:1px solid var(--border-strong);border-radius:7px;background:var(--surface);text-align:left;color:var(--text)}.site-node:hover,.site-node.active{background:var(--muted);border-color:var(--text)}.site-node small{display:block;margin-top:3px;color:var(--sub);font-size:12px}.site-children{display:grid;gap:6px;padding-left:16px;border-left:1px solid var(--border-strong)}.route-detail{margin-top:14px}.model{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:center}.model-box{min-height:76px;padding:12px;border:1px solid var(--border-strong);border-radius:7px;background:var(--surface)}.model-box small{display:block;margin-top:4px;color:var(--sub);font-size:12px}.model-arrow{text-align:center;color:var(--soft);font-size:20px}.artifact-tools{display:flex;justify-content:space-between;gap:12px;align-items:center;margin-bottom:12px}.artifact-actions{display:flex;flex-wrap:wrap;gap:10px;white-space:nowrap}.artifact-actions a{font-size:13px}.conclusion{margin:16px 0 0;padding-top:14px;border-top:1px solid var(--border);color:var(--sub);font-size:14px}.callout{padding:13px 15px;border:1px solid var(--border);border-left:3px solid var(--text);border-radius:var(--radius);background:var(--muted);color:var(--sub);font-size:13px}.callout+.callout{margin-top:10px}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:12px}footer{margin-top:42px;padding-top:16px;border-top:1px solid var(--border);color:var(--soft);font-size:12px}.hidden{display:none}dialog{width:min(900px,calc(100% - 30px));max-height:85vh;padding:0;border:1px solid var(--border-strong);border-radius:9px;box-shadow:0 16px 50px rgba(0,0,0,.18)}dialog::backdrop{background:rgba(24,24,27,.34)}.dialog-head{display:flex;justify-content:space-between;gap:12px;padding:15px 18px;border-bottom:1px solid var(--border)}.dialog-body{padding:18px;overflow:auto;max-height:70vh}.preview-pre{margin:0;white-space:pre-wrap;word-break:break-word;font:12px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}.close{border:0;background:none;font-size:20px;color:var(--sub)}
    @media(max-width:900px){.sidebar{position:static;width:auto;height:auto;padding:16px 18px;border-right:0;border-bottom:1px solid var(--border)}.brand{padding-bottom:13px}.nav{display:flex;gap:3px;overflow:auto;padding-top:11px}.nav-group{margin:0}.nav-label,.side-note{display:none}.main{margin-left:0}.topbar{padding:0 18px}.content{padding:34px 18px 70px}.grid.four,.persona-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.site-branches{grid-template-columns:1fr}.model{grid-template-columns:1fr}.model-arrow{transform:rotate(90deg)}}
    @media(max-width:620px){.topbar{min-height:54px}.top-actions .button:first-child{display:none}h1{font-size:29px}h2{font-size:21px}.section{padding-top:38px}.section-head{display:block}.section-description{margin-top:7px}.grid,.grid.two,.grid.four,.persona-grid,.two-col{grid-template-columns:1fr}.scenario{grid-template-columns:1fr;gap:4px}.bar-row{grid-template-columns:130px 1fr 64px}.artifact-tools{display:block}.artifact-tools input{width:100%;margin-top:10px}}
  </style>
  <style>.site-root{justify-self:stretch}</style>
</head>
<body>
  <aside class="sidebar">
    <nav class="nav" aria-label="Навигация по проекту">
      <div class="nav-group"><div class="nav-label">Проект</div><a href="#overview">Обзор</a><a href="#brief">Бриф и scope</a><a href="#artifacts">Артефакты</a></div>
      <div class="nav-group"><div class="nav-label">Исследования</div><a href="#audience">Аудитория</a><a href="#synthesis">Синтез пользователей</a><a href="#strategy">UX-стратегия</a></div>
      <div class="nav-group"><div class="nav-label">Структура</div><a href="#ia">Информационная архитектура</a><a href="#seo">SEO и контент</a><a href="#ai">AI Search Readiness</a></div>
    </nav>
    <div class="side-note">Обновлено 25 ноября 2026</div>
  </aside>
  <div class="main">
    <main class="content">
      <header class="page-header" id="overview"><div style="display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap"><h1 style="margin-bottom:0">Сайт для Aqua Minerale</h1><a class="button" href="https://mishashaverov-aquaminerale-5898.twc1.net/" target="_blank" rel="noopener">Открыть прототип</a></div></header>

      <section class="section" id="brief"><div class="section-head"><div><h2>Бриф и scope</h2></div></div>${table(['Область брифа', 'Результат'], [['Бизнес и контент', 'Разделы сайта, продуктовый портфель, категории, форматы, масштабирование'], ['UX', 'Навигация, IA, сокращение шагов до ключевой информации'], ['SEO / AI', 'Структурированный контент, иерархия, семантическая разметка, полнота ответов'], ['Ожидаемый результат', 'Архитектура, sitemap, логика разделов, взаимосвязи, SEO/AI-рекомендации'], ['Ограничение', 'Визуальную дизайн-концепцию передаёт дизайн-центр PepsiCo на этапе реализации']])}</section>

      <section class="section" id="audience"><div class="section-head"><div><h2>Аудитория</h2><p class="section-description">Сегментация для проектирования. Это синтетические модели, не результаты полевого исследования.</p></div></div><div class="persona-grid">${personas.map(([title, task, need]) => `<article class="card persona"><h3>${esc(title)}</h3><p><span class="pill">Задача</span> ${esc(task)}</p><p><span class="pill">Интерфейс</span> ${esc(need)}</p></article>`).join('')}</div></section>

      <section class="section" id="synthesis"><div class="section-head"><div><h2>Синтез пользователей</h2><p class="section-description">Связь задач пользователей с проектными решениями и проверяемыми сценариями.</p></div></div>${table(['Сценарий', 'Маршрут'], scenarios.map(([name, route]) => [name, route]))}</section>

      <section class="section" id="strategy"><div class="section-head"><div><h2>UX-стратегия</h2></div></div><div class="card"><h3>Конкурентный анализ</h3>${competitorAnalysisTable}<h3 style="margin-top:20px">Рассматривались</h3>${competitorSourcesTable}</div><div class="card" style="margin-top:12px"><h3>Пользовательские потребности</h3>${contentRequirementsTable}</div><div class="card" style="margin-top:12px"><h3>Логика структуры сайта</h3>${iaRationaleTable}<p class="muted" style="margin:10px 0 0">Структура позволяет добавлять новые продукты, объёмы упаковки и линейки, включая запланированную на 2027 год, без переработки всего сайта.</p><p style="margin:14px 0 0"><a class="button" href="#ia">Перейти к карте сайта</a></p></div></section>

      <section class="section" id="ia"><div class="section-head"><div><h2>Информационная архитектура</h2><p class="section-description">Кликабельная схема 16 URL. Это восстановленная производная схема, не оригинальный файл PepsiCo.</p></div></div><div class="card sitemap"><div class="site-root"><button class="site-node active" data-route="/">Главная<small>/</small></button></div><div class="site-branches"><div class="site-branch"><button class="site-node" data-route="/products">Все продукты<small>/products</small></button><div class="site-children"><button class="site-node" data-route="/products/core">Core<small>/products/core</small></button><button class="site-node" data-route="/products/core/sparkling">Газированная<small>/products/core/sparkling</small></button><button class="site-node" data-route="/products/core/still">Негазированная<small>/products/core/still</small></button></div></div><div class="site-branch"><button class="site-node" data-route="/products/juicy">Juicy<small>/products/juicy</small></button><div class="site-children"><button class="site-node" data-route="/products/juicy/lemon">Лимон<small>/products/juicy/lemon</small></button><button class="site-node" data-route="/products/juicy/citrus">Цитрус<small>/products/juicy/citrus</small></button></div></div><div class="site-branch"><button class="site-node" data-route="/products/active">Active<small>/products/active</small></button><div class="site-children"><button class="site-node" data-route="/products/active/citrus">Цитрус<small>/products/active/citrus</small></button><button class="site-node" data-route="/products/active/lime-mint">Лайм и мята<small>/products/active/lime-mint</small></button><button class="site-node" data-route="/products/active/strawberry-mint">Клубника и мята<small>/products/active/strawberry-mint</small></button></div></div></div><div class="site-branches" style="grid-template-columns:repeat(4,1fr)"><button class="site-node" data-route="/about">История<small>/about</small></button><button class="site-node" data-route="/eco">ECO<small>/eco</small></button><button class="site-node" data-route="/contacts">Контакты<small>/contacts</small></button><button class="site-node" data-route="/privacy">Политика<small>/privacy</small></button></div></div><div class="card" style="margin-top:12px"><h3>Полная контентная модель</h3>${contentModelTable}</div><div style="margin-top:12px">${routeTable}</div></section>

      <section class="section" id="seo"><div class="section-head"><div><h2>SEO и контент</h2><p class="section-description">Графики построены из подключённых CSV Google Trends и Wordstat. Индексы и частотность не смешиваются.</p></div></div><div class="grid two"><div class="card chart-card"><div class="controls"><label for="trendSet">Google Trends</label><select id="trendSet"><option value="russia">Россия · бренды</option><option value="global">По всему миру · бренды</option><option value="spellings">Россия · написания</option></select></div><div id="trendBars" class="bar-chart"></div><p id="trendNote" class="small muted" style="margin:0"></p></div><div class="card chart-card"><div class="controls"><label for="wordstatSet">Wordstat · динамика</label><select id="wordstatSet">${Object.entries(wordstatDynamics).map(([file, data]) => `<option value="${esc(file)}">${esc(data.query)}</option>`).join('')}</select></div><svg id="wordstatChart" class="line-chart" viewBox="0 0 760 230" role="img" aria-label="График динамики Wordstat"></svg><p id="wordstatNote" class="small muted" style="margin:0"></p></div></div><div class="card" style="margin-top:12px"><h3>Wordstat сводка</h3>${table(['Запрос', 'Среднее за период', 'Пиковый месяц', 'Пик'], wordstatSummary)}<h3 style="margin-top:20px">Топ-запросы</h3>${topQueriesTable}<p class="small muted" style="margin:12px 0 0">Показаны все строки подключённого файла; сначала 10, остальные открываются кнопкой. Отдельные CSV доступны в библиотеке артефактов.</p><p class="small muted" style="margin:12px 0 0">Период динамик: ноябрь 2024 — октябрь 2026, все регионы, все устройства.</p></div><div class="card" style="margin-top:12px"><h3>Google Trends · исходные данные</h3><svg id="trendChart" class="line-chart" viewBox="0 0 760 250" role="img" aria-label="График Google Trends"></svg><div id="trendLegend" class="legend"></div><p class="small muted" style="margin:12px 0 0">В каждом подключённом CSV 263 строки данных. В прежнем Hub было указано 262 недели — расхождение отмечено и требует сверки методики периода.</p></div><div class="card" style="margin-top:12px"><h3>Перевод SEO-данных в структуру</h3>${table(['Тип страницы', 'Роль'], [['Главная', 'Брендовый вход'], ['Каталог и линейки', 'Ассортимент и продуктовые группы'], ['Продуктовые страницы', 'Продукт, вкус, газированность, объём'], ['История / ECO', 'Брендовый контекст'], ['Статьи / новости', 'Не подтверждены спросом и scope']])}</div></section>

      <section class="section" id="ai"><div class="section-head"><div><h2>AI Search Readiness</h2></div></div><div class="card">${aiPageTable}<p class="small muted" style="margin:12px 0 0">Полный документ: <a href="./artifacts/AQM_AI_Search_Readiness.md" download>скачать AI Search Readiness</a>.</p></div></section>

      <section class="section" id="artifacts"><div class="section-head"><div><h2>Библиотека артефактов</h2></div></div><div class="card"><div class="artifact-tools"><span class="small muted">${artifactFiles.length} файлов доступно</span></div><div class="table-wrap"><table><thead><tr><th>Файл</th><th>Формат</th><th>Статус</th><th>Действия</th></tr></thead><tbody>${artifactRows}</tbody></table></div></div></section>

    </main>
  </div>
  <script>
    const DATA = ${dataJson};
    const ROUTES = ${JSON.stringify(routes)};
    const navLinks = [...document.querySelectorAll('.nav a')];
    const sections = navLinks.map((link) => document.querySelector(link.getAttribute('href'))).filter(Boolean);
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) navLinks.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === '#' + entry.target.id)); }), { rootMargin: '-20% 0px -70% 0px' });
    sections.forEach((section) => observer.observe(section));
    const fmt = (value) => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 }).format(value);
    const trendSet = document.querySelector('#trendSet');
    const trendBars = document.querySelector('#trendBars');
    const trendNote = document.querySelector('#trendNote');
    const trendChart = document.querySelector('#trendChart');
    const trendLegend = document.querySelector('#trendLegend');
    const colors = ['#2563eb', '#0f766e', '#ea580c', '#7c3aed', '#be123c'];
    function drawTrendBars() {
      const key = trendSet.value;
      const stats = DATA.trendStats[key];
      const max = Math.max(...stats.map((item) => item.average), 1);
      trendBars.innerHTML = stats.map((item, index) => '<div class="bar-row"><span class="bar-label">' + item.label.replace(/:.*$/, '') + '</span><span class="track"><span class="fill" style="width:' + (item.average / max * 100).toFixed(2) + '%;background:' + colors[index % colors.length] + '"></span></span><span class="bar-value">' + fmt(item.average) + '</span></div>').join('');
      trendNote.textContent = 'Средний относительный индекс; ненулевых недель: ' + stats.map((item) => item.label.replace(/:.*$/, '') + ' — ' + item.nonzero).join(', ') + '.';
      drawTrendChart();
    }
    function drawTrendChart() {
      const key = trendSet.value;
      const set = DATA.trendPayload[key];
      const width = 760, height = 250, left = 36, top = 12, right = 12, bottom = 28;
      const plotW = width - left - right, plotH = height - top - bottom;
      const max = Math.max(...set.rows.flatMap((row) => row.values), 1);
      const x = (i) => left + i / Math.max(set.rows.length - 1, 1) * plotW;
      const y = (value) => top + plotH - value / max * plotH;
      const grid = [0, .25, .5, .75, 1].map((ratio) => '<line class="gridline" x1="' + left + '" y1="' + (top + plotH * ratio) + '" x2="' + (width - right) + '" y2="' + (top + plotH * ratio) + '"></line>').join('');
      const lines = set.labels.map((label, index) => '<polyline class="series" stroke="' + colors[index % colors.length] + '" points="' + set.rows.map((row, i) => x(i) + ',' + y(row.values[index])).join(' ') + '"></polyline>').join('');
      const labels = [set.rows[0]?.date, set.rows[Math.floor(set.rows.length / 2)]?.date, set.rows[set.rows.length - 1]?.date].map((label, index) => '<text x="' + [left, left + plotW / 2, left + plotW][index] + '" y="' + (height - 7) + '" text-anchor="' + (index === 0 ? 'start' : index === 2 ? 'end' : 'middle') + '">' + (label || '') + '</text>').join('');
      trendChart.innerHTML = grid + lines + labels;
      trendLegend.innerHTML = set.labels.map((label, index) => '<span><i style="background:' + colors[index % colors.length] + '"></i>' + label.replace(/:.*$/, '') + '</span>').join('');
    }
    trendSet.addEventListener('change', drawTrendBars); drawTrendBars();
    const wordstatSet = document.querySelector('#wordstatSet');
    const wordstatChart = document.querySelector('#wordstatChart');
    const wordstatNote = document.querySelector('#wordstatNote');
    function drawWordstat() {
      const data = DATA.wordstatDynamics[wordstatSet.value];
      const width = 760, height = 230, left = 44, top = 12, right = 12, bottom = 30;
      const plotW = width - left - right, plotH = height - top - bottom;
      const max = Math.max(...data.rows.map((row) => row.value), 1);
      const x = (i) => left + i / Math.max(data.rows.length - 1, 1) * plotW;
      const y = (value) => top + plotH - value / max * plotH;
      const grid = [0, .25, .5, .75, 1].map((ratio) => '<line class="gridline" x1="' + left + '" y1="' + (top + plotH * ratio) + '" x2="' + (width - right) + '" y2="' + (top + plotH * ratio) + '"></line><text x="4" y="' + (top + plotH * ratio + 4) + '">' + fmt(max * (1 - ratio)) + '</text>').join('');
      const points = data.rows.map((row, i) => x(i) + ',' + y(row.value)).join(' ');
      const labels = [data.rows[0]?.label, data.rows[Math.floor(data.rows.length / 2)]?.label, data.rows[data.rows.length - 1]?.label].map((label, index) => '<text x="' + [left, left + plotW / 2, left + plotW][index] + '" y="' + (height - 7) + '" text-anchor="' + (index === 0 ? 'start' : index === 2 ? 'end' : 'middle') + '">' + (label || '') + '</text>').join('');
      wordstatChart.innerHTML = grid + '<polyline class="series" stroke="#2563eb" points="' + points + '"></polyline>' + labels;
      const peak = data.rows.reduce((maxRow, row) => row.value > maxRow.value ? row : maxRow, { label: '—', value: 0 });
      wordstatNote.textContent = 'Пик: ' + peak.label + ' — ' + fmt(peak.value) + ' запросов; среднее за 24 месяца — ' + fmt(data.rows.reduce((sum, row) => sum + row.value, 0) / data.rows.length) + '.';
    }
    wordstatSet.addEventListener('change', drawWordstat); drawWordstat();
    const routeDetail = document.querySelector('#route-detail');
    document.querySelectorAll('[data-route]').forEach((button) => button.addEventListener('click', () => {
      const route = ROUTES.find((item) => item[0] === button.dataset.route);
      document.querySelectorAll('[data-route]').forEach((node) => node.classList.toggle('active', node.dataset.route === button.dataset.route));
      if (route && routeDetail) routeDetail.innerHTML = '<h3>' + route[1] + '</h3><p class="muted" style="margin:0"><code>' + route[0] + '</code> · ' + route[2] + '</p>';
    }));
    const queryMore = document.querySelector('[data-query-more]');
    queryMore?.addEventListener('click', () => { document.querySelectorAll('.query-extra').forEach((row) => row.classList.remove('hidden')); queryMore.remove(); });
  </script>
  ${agentationScript}
</body>
</html>`;

fs.writeFileSync(outFile, html);
console.log(`Wrote ${outFile} (${Buffer.byteLength(html)} bytes)`);
