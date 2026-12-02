import rawProductData from '../artifacts/AQM_products.json?raw'

export type LineId = 'core' | 'juicy' | 'active'
export type CategoryId = 'active' | 'functional' | 'water' | 'juice'
type Metric = { value: number; status: string; sourceRefs: string[] }
export type Line = { id: CategoryId; slug: string; name: string; summary: string; productIds: string[]; infographicMode: string; status: string; sourceRefs: string[]; sortOrder: number }
export type Sku = { id: string; productId: string; volumeMl: number; volumeLabel: string; assortmentStatus: string; retailerEvidenceRefs: string[]; packshot: { value: string | null; status: string } }
export type Source = { id: string; publisher: string; title: string; url: string; sourceType: string; checkedAt: string; status: string; appliesToSkuIds?: string[]; notes?: string }
export type Product = { id: string; slug: string; lineId: LineId; categoryId: CategoryId; name: string; flavor: string | null; carbonation: { value: string; status: string; sourceRefs: string[] }; summary: string; description: string; assortment: { volumeMl: number[]; status: string; sourceRefs: string[] }; composition: { summary: string; status: string; sourceRefs: string[]; publishMode: string; needsLabelCheck?: boolean; labelWarning?: string }; mineralClaims?: { key: string; value: string; unit: string; status: string; sourceRefs: string[] }[]; nutrition: { per100g: { energyKcal: Metric; carbohydratesG: Metric } | null; conflictingObservation?: { energyKcal: number; carbohydratesG: number; unitBasis: string; status: string; sourceRefs: string[] }; status: string; publishMode: string; needsLabelCheck?: boolean; note?: string }; retailerLinks: { sourceRef: string; appliesToSkuIds: string[]; status: string }[]; skuIds: string[]; faq: { question: string; answerTemplate: string; status: string; sourceRefs?: string[] }[]; relatedProductIds: string[]; contentSourceProductId?: string; temporaryContent?: boolean; requiresBrandVerification?: boolean }

type ProductData = { lines: { id: LineId; slug: string; name: string; summary: string; productIds: string[]; infographicMode: string; status: string; sourceRefs: string[] }[]; products: Omit<Product, 'categoryId'>[]; skus: Sku[]; sources: Source[] }
const productData = JSON.parse(rawProductData) as ProductData

const legacyCategoryMap: Record<LineId, CategoryId> = { active: 'active', core: 'water', juicy: 'juice' }
const normalizedProducts = productData.products.map((product) => ({ ...product, categoryId: legacyCategoryMap[product.lineId] }))

const functionalBase = normalizedProducts.find((product) => product.id === 'active-citrus')!
const functionalFaq = [
  { question: 'Какие продукты входят в Functional?', answerTemplate: 'В линейке представлены Цитрус и Гранат.', status: 'temporary_content' },
  { question: 'Где купить продукт?', answerTemplate: 'Доступность продукта зависит от выбранного ритейлера.', status: 'temporary_content' },
]
// TEMP_CONTENT_REUSED_FROM_ACTIVE_CITRUS
const functionalProducts: Product[] = [
  {
    ...functionalBase,
    id: 'functional-citrus',
    slug: 'citrus',
    name: 'Цитрус',
    categoryId: 'functional',
    flavor: 'Цитрус',
    summary: 'Functional со вкусом цитруса.',
    description: 'Functional со вкусом цитруса.',
    carbonation: { value: 'Не указана', status: 'not_verified', sourceRefs: [] },
    assortment: { volumeMl: [], status: 'not_verified', sourceRefs: [] },
    composition: { summary: 'Состав продукта будет дополнен после получения подтвержденных материалов.', status: 'not_verified', sourceRefs: [], publishMode: 'hide' },
    mineralClaims: [],
    nutrition: { per100g: null, status: 'not_verified', publishMode: 'hide' },
    retailerLinks: [],
    skuIds: [],
    faq: functionalFaq,
    relatedProductIds: ['functional-pomegranate', 'active-citrus', 'active-lime-mint'],
    contentSourceProductId: 'active-citrus',
    temporaryContent: true,
    requiresBrandVerification: true,
  },
  {
    ...functionalBase,
    id: 'functional-pomegranate',
    slug: 'pomegranate',
    name: 'Гранат',
    categoryId: 'functional',
    flavor: 'Гранат',
    summary: 'Functional со вкусом граната.',
    description: 'Functional со вкусом граната.',
    carbonation: { value: 'Не указана', status: 'not_verified', sourceRefs: [] },
    assortment: { volumeMl: [], status: 'not_verified', sourceRefs: [] },
    composition: { summary: 'Состав продукта будет дополнен после получения подтвержденных материалов.', status: 'not_verified', sourceRefs: [], publishMode: 'hide' },
    mineralClaims: [],
    nutrition: { per100g: null, status: 'not_verified', publishMode: 'hide' },
    retailerLinks: [],
    skuIds: [],
    faq: functionalFaq,
    relatedProductIds: ['functional-citrus', 'active-citrus', 'active-lime-mint'],
    contentSourceProductId: 'active-citrus',
    temporaryContent: true,
    requiresBrandVerification: true,
  },
]

export const products: Product[] = [...normalizedProducts, ...functionalProducts]
export const skus = productData.skus
export const sources = productData.sources

export const lines: Line[] = [
  { id: 'active', slug: 'active', name: 'Active', summary: 'Вкусовая линейка с вариантами Цитрус, Лайм и мята, Клубника и мята.', productIds: ['active-citrus', 'active-lime-mint', 'active-strawberry-mint'], infographicMode: 'vitamins_and_minerals_presence_only', status: 'preliminary_customer_confirmed', sourceRefs: ['lenta_active_citrus_500', 'kuper_active_citrus_1000', 'lenta_active_lime_mint_500', 'lenta_active_strawberry_mint_500'], sortOrder: 1 },
  { id: 'functional', slug: 'functional', name: 'Functional', summary: 'Новая линейка со вкусами цитруса и граната.', productIds: ['functional-citrus', 'functional-pomegranate'], infographicMode: 'temporary_neutral', status: 'temporary_content', sourceRefs: [], sortOrder: 2 },
  { id: 'water', slug: 'water', name: 'Питьевая', summary: 'Классическая питьевая вода в газированном и негазированном вариантах.', productIds: ['core-sparkling', 'core-still'], infographicMode: 'mineral_composition_ranges', status: 'preliminary_customer_confirmed', sourceRefs: ['magnit_core_sparkling_500', 'lenta_core_still_500', 'kuper_core_still_1000'], sortOrder: 3 },
  { id: 'juice', slug: 'juice', name: 'С соком', summary: 'Aqua Minerale с лёгким фруктовым вкусом лимона.', productIds: ['juicy-lemon'], infographicMode: 'flavor_and_nutrition', status: 'preliminary_customer_confirmed', sourceRefs: ['lenta_juicy_lemon_500'], sortOrder: 4 },
]

export const statusLabels: Record<string, string> = {
  preliminary_customer_confirmed: 'Рабочий ассортимент, требует финального подтверждения',
  retailer_observed: 'Наблюдение в карточке ритейлера',
  retailer_observed_range: 'Диапазон по публичным карточкам',
  retailer_observed_conflict: 'Есть расхождение в публичных карточках',
  needs_pepsico_confirmation: 'Данные уточняются у производителя',
  not_verified: 'Данные не подтверждены',
}

export const productCopy: Record<string, { hero: string; detail: string }> = {
  'core-sparkling': { hero: 'Классическая газированная вода с лёгкой свежестью и выразительными пузырьками.', detail: 'Классическая газированная вода Aqua Minerale для повседневных моментов. Лёгкая свежесть и выразительные пузырьки сохраняют привычный характер продукта.' },
  'core-still': { hero: 'Классическая негазированная вода с мягким вкусом для повседневного выбора.', detail: 'Классическая негазированная вода Aqua Minerale для дома, работы и прогулок. Мягкий вкус подходит для разных повседневных сценариев.' },
  'juicy-lemon': { hero: 'Негазированная вода с лёгким вкусом лимона и концентрированными соками.', detail: 'Juicy со вкусом лимона — негазированный вариант с лёгкой цитрусовой нотой. В составе указаны концентрированные соки, а формат 0,5 л удобно взять с собой. Это спокойный фруктовый вкус для повседневного ритма.' },
  'juicy-citrus': { hero: 'Газированная вода с ярким цитрусовым вкусом и концентрированными соками.', detail: 'Juicy со вкусом цитруса — газированный вариант с ярким фруктовым характером. В составе указаны концентрированные соки, а формат 0,5 л рассчитан на один повседневный момент. Вкус собран вокруг свежей цитрусовой ноты и лёгкой газации.' },
  'active-citrus': { hero: 'Негазированная вода со вкусом цитруса, витаминами группы B, калием и магнием.', detail: 'Active со вкусом цитруса — негазированный вариант с яркой цитрусовой нотой. В составе указаны витамины группы B, калий и магний. Продукт доступен в объёмах 0,5 и 1 л и рассчитан на разные форматы дня — от короткой прогулки до более длительного маршрута.' },
  'active-lime-mint': { hero: 'Негазированная вода со вкусом лайма и мяты, витаминами группы B, калием и магнием.', detail: 'Active со вкусом лайма и мяты — негазированный вариант с прохладной мятной нотой и лёгкой кислинкой лайма. В составе указаны витамины группы B, калий и магний. Формат 0,5 л удобно взять с собой в течение дня.' },
  'active-strawberry-mint': { hero: 'Негазированная вода со вкусом клубники и мяты, витаминами группы B, калием и магнием.', detail: 'Active со вкусом клубники и мяты — негазированный вариант с сочетанием ягодной сладости и свежей мятной ноты. В составе указаны витамины группы B, калий и магний. Формат 0,5 л подходит для повседневного движения и прогулок.' },
  'functional-citrus': { hero: 'Functional со вкусом цитруса.', detail: 'Aqua Minerale Functional со вкусом цитруса. Страница использует временные визуальные материалы до получения финальных продуктовых материалов.' },
  'functional-pomegranate': { hero: 'Functional со вкусом граната.', detail: 'Aqua Minerale Functional со вкусом граната. Страница использует временные визуальные материалы до получения финальных продуктовых материалов.' },
}

export const productLifestyle: Record<string, string[]> = {
  'core-sparkling': ['Поставить рядом во время рабочего перерыва', 'Подать к обеду', 'Открыть во время встречи с друзьями'],
  'core-still': ['Взять с собой на прогулку', 'Поставить рядом во время рабочего перерыва', 'Положить в рюкзак для поездки'],
  'juicy-lemon': ['Взять с собой на прогулку', 'Открыть во время рабочего перерыва', 'Подать к обеду'],
  'juicy-citrus': ['Открыть во время встречи с друзьями', 'Подать к обеду', 'Взять с собой в дорогу'],
  'active-citrus': ['Положить в рюкзак для поездки', 'Взять с собой на прогулку', 'Открыть во время любительской активности'],
  'active-lime-mint': ['Взять с собой на прогулку', 'Поставить рядом во время рабочего перерыва', 'Положить в рюкзак для поездки'],
  'active-strawberry-mint': ['Открыть во время встречи с друзьями', 'Подать к обеду', 'Взять с собой на прогулку'],
  'functional-citrus': ['Взять с собой на прогулку', 'Поставить рядом во время рабочего перерыва', 'Открыть во время встречи с друзьями'],
  'functional-pomegranate': ['Положить в рюкзак для поездки', 'Подать к обеду', 'Открыть во время встречи с друзьями'],
}

export type EventProject = {
  id: string
  title: string
  category: string
  description: string
  sourceUrl: string
}

export const eventProjects: EventProject[] = [
  {
    id: 'moscow-marathon',
    title: 'Московский марафон',
    category: 'Спорт',
    description: 'Aqua Minerale Active — официальный партнер Московского марафона. В рамках кампании представлен беговой Active-плейлист.',
    sourceUrl: 'https://www.sostav.ru/publication/kejs-aqua-minerale-i-rodnya-razrabotali-kampaniyu-o-vode-i-muzyk-29071.html',
  },
  {
    id: 'severnaya-stolitsa',
    title: 'Полумарафон «Северная столица»',
    category: 'Спорт',
    description: 'Интеграция Aqua Minerale Active с раздачей напитков, зоной освежения и интерактивной фотозоной.',
    sourceUrl: 'https://i-p-m.ru/our-kejsy/',
  },
  {
    id: 'marathon-ready',
    title: 'К марафону готов!',
    category: 'Спортивный проект',
    description: 'Совместный проект Aqua Minerale Active и «Пятерочки» с беговыми тренировками и благотворительной инициативой.',
    sourceUrl: 'https://360.ru/news/obschestvo/pjaterochka-i-brend-aqua-minerale-pomogut-podgotovitsja-k-marafonu/',
  },
  {
    id: 'vkusnaya-kazan',
    title: 'Вкусная Казань',
    category: 'Гастрономический фестиваль',
    description: 'Брендированная площадка Aqua Minerale с соком и интерактивным серф-тренажером.',
    sourceUrl: 'https://admkir63.ru/allfiles/202406/Prezentatsiya-1718962049-ip9dC.pdf#page=7',
  },
]

export type HomeCatalogCategory = 'Active' | 'Functional' | 'Питьевая' | 'С соком'
export type HomeCatalogItem = {
  id: string
  category: HomeCatalogCategory
  name: string
  volumes: string[]
  productId?: string
}

export const homeCatalogCategories: HomeCatalogCategory[] = ['Active', 'Functional', 'Питьевая', 'С соком']

export const homeCatalogItems: HomeCatalogItem[] = [
  { id: 'active-citrus', category: 'Active', name: 'Цитрус', volumes: ['0,5 л', '1 л'], productId: 'active-citrus' },
  { id: 'active-lime-mint', category: 'Active', name: 'Лайм-мята', volumes: ['0,5 л'], productId: 'active-lime-mint' },
  { id: 'active-strawberry-mint', category: 'Active', name: 'Клубника-мята', volumes: ['0,5 л'], productId: 'active-strawberry-mint' },
  { id: 'functional-citrus', category: 'Functional', name: 'Цитрус', volumes: [], productId: 'functional-citrus' },
  { id: 'functional-pomegranate', category: 'Functional', name: 'Гранат', volumes: [], productId: 'functional-pomegranate' },
  { id: 'core-sparkling', category: 'Питьевая', name: 'Газированная', volumes: ['0,5 л', '1 л', '1,5 л', '2 л'], productId: 'core-sparkling' },
  { id: 'core-still', category: 'Питьевая', name: 'Негазированная', volumes: ['0,5 л', '1 л', '1,5 л', '2 л'], productId: 'core-still' },
  { id: 'fresh-lemon', category: 'С соком', name: 'Fresh Лимон', volumes: ['0,5 л', '1 л'], productId: 'juicy-lemon' },
]

export const homeHeroSlides = [
  { id: 'active-citrus', category: 'Active' as const, title: 'Active Citrus', headline: 'В движении и в своем ритме', description: 'Aqua Minerale Active с освежающим цитрусовым вкусом для насыщенного дня', targetCategory: 'Active' as HomeCatalogCategory, targetItemId: 'active-citrus' },
  { id: 'functional', category: 'Functional' as const, title: 'Functional (NEW)', headline: 'Больше чем просто вкус', description: 'Новая линейка Aqua Minerale Functional со вкусами цитруса и граната', targetCategory: 'Functional' as HomeCatalogCategory, targetItemId: 'functional-citrus' },
  { id: 'drinking-still', category: 'Питьевая' as const, title: 'Питьевая негазированная', headline: 'Просто вода на каждый день', description: 'Классическая Aqua Minerale без газа в четырех объемах для разных моментов жизни', targetCategory: 'Питьевая' as HomeCatalogCategory, targetItemId: 'core-still' },
  { id: 'fresh-lemon', category: 'С соком' as const, title: 'Fresh Лимон', headline: 'Добавь свежести в свой день', description: 'Aqua Minerale с соком лимона для тех кто любит легкие фруктовые вкусы', targetCategory: 'С соком' as HomeCatalogCategory, targetItemId: 'fresh-lemon' },
]

export function formatVolume(volumeMl: number) { return `${volumeMl / 1000}`.replace('.', ',') + ' л' }
export function getLine(idOrSlug: string) { return lines.find((line) => line.id === idOrSlug || line.slug === idOrSlug) }
export function getProduct(id: string) { return products.find((product) => product.id === id) }
export function getSku(id: string) { return skus.find((sku) => sku.id === id) }
export function getSource(id: string) { return sources.find((source) => source.id === id) }
export function getProductCopy(id: string) { return productCopy[id] ?? { hero: '', detail: '' } }
export function getProductLifestyle(id: string) { return productLifestyle[id] ?? [] }
export function getProductPath(product: Product) { return `/products/${getLine(product.categoryId)!.slug}/${product.slug}` }
