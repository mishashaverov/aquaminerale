import rawProductData from '../artifacts/AQM_products.json?raw'

export type LineId = 'core' | 'juicy' | 'active'
type Metric = { value: number; status: string; sourceRefs: string[] }
export type Line = { id: LineId; slug: string; name: string; summary: string; productIds: string[]; infographicMode: string; status: string; sourceRefs: string[] }
export type Sku = { id: string; productId: string; volumeMl: number; volumeLabel: string; assortmentStatus: string; retailerEvidenceRefs: string[]; packshot: { value: string | null; status: string } }
export type Source = { id: string; publisher: string; title: string; url: string; sourceType: string; checkedAt: string; status: string; appliesToSkuIds?: string[]; notes?: string }
export type Product = { id: string; slug: string; lineId: LineId; name: string; flavor: string | null; carbonation: { value: string; status: string; sourceRefs: string[] }; summary: string; description: string; assortment: { volumeMl: number[]; status: string; sourceRefs: string[] }; composition: { summary: string; status: string; sourceRefs: string[]; publishMode: string; needsLabelCheck?: boolean; labelWarning?: string }; mineralClaims?: { key: string; value: string; unit: string; status: string; sourceRefs: string[] }[]; nutrition: { per100g: { energyKcal: Metric; carbohydratesG: Metric } | null; conflictingObservation?: { energyKcal: number; carbohydratesG: number; unitBasis: string; status: string; sourceRefs: string[] }; status: string; publishMode: string; needsLabelCheck?: boolean; note?: string }; retailerLinks: { sourceRef: string; appliesToSkuIds: string[]; status: string }[]; skuIds: string[]; faq: { question: string; answerTemplate: string; status: string; sourceRefs?: string[] }[]; relatedProductIds: string[] }

type ProductData = { lines: Line[]; products: Product[]; skus: Sku[]; sources: Source[] }
const productData = JSON.parse(rawProductData) as ProductData

export const lines = productData.lines.map((line) => line.id === 'core' ? { ...line, name: 'Classic' } : line)
export const products = productData.products
export const skus = productData.skus
export const sources = productData.sources

export const statusLabels: Record<string, string> = {
  preliminary_customer_confirmed: 'Рабочий ассортимент, требует финального подтверждения',
  retailer_observed: 'Наблюдение в карточке ритейлера',
  retailer_observed_range: 'Диапазон по публичным карточкам',
  retailer_observed_conflict: 'Есть расхождение в публичных карточках',
  needs_pepsico_confirmation: 'Данные уточняются у производителя',
  not_verified: 'Данные не подтверждены',
}

export const productCopy: Record<string, { hero: string; detail: string }> = {
  'core-sparkling': { hero: 'Классическая газированная вода с лёгкой свежестью и выразительными пузырьками.', detail: 'Классическая газированная вода Aqua Minerale для повседневных моментов. Лёгкая свежесть и выразительные пузырьки сохраняют привычный характер продукта. В рабочем ассортименте доступны объёмы 0,5, 1, 1,5 и 2 л.' },
  'core-still': { hero: 'Классическая негазированная вода с мягким вкусом для повседневного выбора.', detail: 'Классическая негазированная вода Aqua Minerale для дома, работы и прогулок. Мягкий вкус подходит для разных повседневных сценариев. В рабочем ассортименте доступны объёмы 0,5, 1, 1,5 и 2 л.' },
  'juicy-lemon': { hero: 'Негазированная вода с лёгким вкусом лимона и концентрированными соками.', detail: 'Juicy со вкусом лимона — негазированный вариант с лёгкой цитрусовой нотой. В составе указаны концентрированные соки, а формат 0,5 л удобно взять с собой. Это спокойный фруктовый вкус для повседневного ритма.' },
  'juicy-citrus': { hero: 'Газированная вода с ярким цитрусовым вкусом и концентрированными соками.', detail: 'Juicy со вкусом цитруса — газированный вариант с ярким фруктовым характером. В составе указаны концентрированные соки, а формат 0,5 л рассчитан на один повседневный момент. Вкус собран вокруг свежей цитрусовой ноты и лёгкой газации.' },
  'active-citrus': { hero: 'Негазированная вода со вкусом цитруса, витаминами группы B, калием и магнием.', detail: 'Active со вкусом цитруса — негазированный вариант с яркой цитрусовой нотой. В составе указаны витамины группы B, калий и магний. Продукт доступен в объёмах 0,5 и 1 л и рассчитан на разные форматы дня — от короткой прогулки до более длительного маршрута.' },
  'active-lime-mint': { hero: 'Негазированная вода со вкусом лайма и мяты, витаминами группы B, калием и магнием.', detail: 'Active со вкусом лайма и мяты — негазированный вариант с прохладной мятной нотой и лёгкой кислинкой лайма. В составе указаны витамины группы B, калий и магний. Формат 0,5 л удобно взять с собой в течение дня.' },
  'active-strawberry-mint': { hero: 'Негазированная вода со вкусом клубники и мяты, витаминами группы B, калием и магнием.', detail: 'Active со вкусом клубники и мяты — негазированный вариант с сочетанием ягодной сладости и свежей мятной ноты. В составе указаны витамины группы B, калий и магний. Формат 0,5 л подходит для повседневного движения и прогулок.' },
}

export const productLifestyle: Record<string, string[]> = {
  'core-sparkling': ['Поставить рядом во время рабочего перерыва', 'Подать к обеду', 'Открыть во время встречи с друзьями'],
  'core-still': ['Взять с собой на прогулку', 'Поставить рядом во время рабочего перерыва', 'Положить в рюкзак для поездки'],
  'juicy-lemon': ['Взять с собой на прогулку', 'Открыть во время рабочего перерыва', 'Подать к обеду'],
  'juicy-citrus': ['Открыть во время встречи с друзьями', 'Подать к обеду', 'Взять с собой в дорогу'],
  'active-citrus': ['Положить в рюкзак для поездки', 'Взять с собой на прогулку', 'Открыть во время любительской активности'],
  'active-lime-mint': ['Взять с собой на прогулку', 'Поставить рядом во время рабочего перерыва', 'Положить в рюкзак для поездки'],
  'active-strawberry-mint': ['Открыть во время встречи с друзьями', 'Подать к обеду', 'Взять с собой на прогулку'],
}

export function formatVolume(volumeMl: number) { return `${volumeMl / 1000}`.replace('.', ',') + ' л' }
export function getLine(id: string) { return lines.find((line) => line.id === id) }
export function getProduct(id: string) { return products.find((product) => product.id === id) }
export function getSku(id: string) { return skus.find((sku) => sku.id === id) }
export function getSource(id: string) { return sources.find((source) => source.id === id) }
export function getProductCopy(id: string) { return productCopy[id] ?? { hero: '', detail: '' } }
export function getProductLifestyle(id: string) { return productLifestyle[id] ?? [] }
