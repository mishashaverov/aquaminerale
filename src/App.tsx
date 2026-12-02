import { FormEvent, ReactNode, RefObject, TouchEvent, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Button, Card, Input, Textarea } from './components/ui'
import { eventProjects, getLine, getProduct, getProductCopy, getProductLifestyle, getProductPath, getSku, getSource, homeCatalogCategories, homeCatalogItems, homeHeroSlides, lines, products, statusLabels, type CategoryId, type HomeCatalogCategory, type HomeCatalogItem, type LineId, type Product } from './data'

const headerNavItems = [['/products', 'Продукты'], ['/about', 'История бренда']]
const ecoUrl = 'https://aquaminerale.ru/eco'
const footerNavItems = [...headerNavItems]

function ProductMegaMenu({ open, activeCategoryId, onCategoryChange, onClose }: { open: boolean; activeCategoryId: CategoryId; onCategoryChange: (categoryId: CategoryId) => void; onClose: () => void }) {
  if (!open) return null
  const activeLine = lines.find((line) => line.id === activeCategoryId) ?? lines[0]
  return <div className="product-menu" role="dialog" aria-modal="true" aria-label="Меню продуктов">
    <button className="product-menu-close" type="button" aria-label="Закрыть меню" onClick={onClose}>×</button>
    <div className="product-menu-grid">
      <nav className="product-menu-lines" aria-label="Категории продуктов">
        {lines.map((line) => <button key={line.id} className={`product-menu-line ${line.id === activeLine.id ? 'is-active' : ''}`} type="button" aria-pressed={line.id === activeLine.id} onClick={() => onCategoryChange(line.id)}>{line.name}</button>)}
      </nav>
      <section className="product-menu-products" aria-label={activeLine.name}>
        <div className="product-menu-products-grid">{activeLine.productIds.map((productId) => { const product = getProduct(productId)!; return <Link key={product.id} className="product-menu-card" to={getProductPath(product)} onClick={onClose}><div className="product-menu-card-image"><img src="/assets/aqua-minerale-bottle.png" alt="" /></div><div className="product-menu-card-copy"><h3>{product.name}</h3><p>{product.summary}</p><span>Подробнее <span aria-hidden="true">→</span></span></div></Link> })}</div><Link className="product-menu-all" to="/products" onClick={onClose}>Смотреть все продукты <span aria-hidden="true">→</span></Link>
      </section>
    </div>
  </div>
}

function Header() {
  const [open, setOpen] = useState(false)
  const [activeCategoryId, setActiveCategoryId] = useState<CategoryId>('active')
  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', handleKeyDown)
    return () => { document.removeEventListener('keydown', handleKeyDown) }
  }, [open])
  const closeMenu = () => setOpen(false)
  return <header className="site-header sticky top-0 z-40 border-b"><div className="container relative z-[60] flex h-16 items-center"><nav className="hidden items-center gap-6 md:flex" aria-label="Основная навигация"><button className="flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground" type="button" aria-expanded={open} aria-controls="product-mega-menu" onClick={() => setOpen(!open)}>Продукты<span className={`product-nav-chevron ${open ? 'is-open' : ''}`} aria-hidden="true" /></button><NavLink className={({ isActive }) => `text-sm transition-colors hover:text-foreground ${isActive ? 'text-foreground' : 'text-muted-foreground'}`} to="/about">История бренда</NavLink><a className="text-sm text-muted-foreground transition-colors hover:text-foreground" href={ecoUrl}>ECO</a></nav><Button className="md:hidden" variant="outline" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Закрыть' : 'Меню'}</Button><Link className="absolute left-1/2 flex -translate-x-1/2 items-center" to="/" onClick={closeMenu}><img className="brand-logo object-center" src="/assets/aqua-minerale-logo.png" alt="Aqua Minerale" /></Link></div><div id="product-mega-menu">{open ? <button className="product-menu-backdrop" type="button" aria-label="Закрыть меню" onClick={closeMenu} /> : null}<ProductMegaMenu open={open} activeCategoryId={activeCategoryId} onCategoryChange={setActiveCategoryId} onClose={closeMenu} /></div></header>
}

function Footer() { return <footer className="border-t"><div className="container grid gap-8 py-10 md:grid-cols-4"><div><Link className="flex items-center" to="/"><img className="brand-logo footer-logo" src="/assets/aqua-minerale-logo.png" alt="Aqua Minerale" /></Link><a className="mt-3 block text-sm text-muted-foreground hover:text-foreground" href="/analytics.html">Аналитика</a></div><nav className="grid content-start gap-3 text-sm" aria-label="Навигация в подвале">{footerNavItems.map(([to, label]) => <Link key={to} className="text-muted-foreground hover:text-foreground" to={to}>{label}</Link>)}<a className="text-muted-foreground hover:text-foreground" href={ecoUrl}>ECO</a></nav><div className="grid content-start gap-1 border-t pt-4 text-sm text-muted-foreground md:border-t-0 md:pt-0"><span>Горячая линия:</span><a className="text-foreground hover:underline" href="tel:88006009505">8 800 600 95 05</a><span>ПН–ПТ с 9:00 до 18:00 (по Москве)</span><span>E-mail: <a className="text-foreground hover:underline" href="mailto:contact.russia@pepsico.com">contact.russia@pepsico.com</a></span></div><div className="text-sm text-muted-foreground"><p className="m-0">© Aqua Minerale · 2026</p><div className="mt-4 grid gap-3"><Link className="text-muted-foreground hover:text-foreground" to="/contacts">Задать вопрос</Link><Link className="text-muted-foreground hover:text-foreground" to="/privacy">Политика конфиденциальности</Link></div></div></div></footer> }
function Layout({ children }: { children: ReactNode }) { return <><Header /><main>{children}</main><Footer /></> }
function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}
function Placeholder({ label, tall = false, wide = false, bottle = false, compact = false, productImage = false, className = '' }: { label: string; tall?: boolean; wide?: boolean; bottle?: boolean; compact?: boolean; productImage?: boolean; className?: string }) { return <div className={`placeholder ${tall ? 'min-h-[360px]' : ''} ${wide ? 'aspect-[2/1]' : ''} ${compact ? 'min-h-[42px] md:min-h-[48px]' : ''} ${productImage ? 'min-h-[180px] md:min-h-[240px]' : ''} ${className}`} aria-label={label}>{bottle ? <img className={`bottle-image ${compact ? 'h-[53%] w-[43%]' : ''} ${productImage ? 'h-[44%] w-[36%]' : ''}`} src="/assets/aqua-minerale-bottle.png" alt="" /> : null}{label && <small>{label}</small>}</div> }
function PageShell({ children }: { children: ReactNode }) { return <div className="container py-8 md:py-12">{children}</div> }
function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) { return <nav className="mb-10 flex flex-wrap gap-2 text-sm text-muted-foreground" aria-label="Хлебные крошки"><Link to="/">Главная</Link>{items.map((item) => <span key={item.label} className="flex gap-2"><span>/</span>{item.to ? <Link to={item.to}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}</span>)}</nav> }
function Label({ children }: { children: ReactNode }) { return <p className="mb-3 text-sm text-muted-foreground">{children}</p> }
function Heading({ children, className = '' }: { children: ReactNode; className?: string }) { return <h2 className={`text-[2.44rem] font-normal tracking-tight md:text-[3.25rem] ${className}`}>{children}</h2> }
function EcoBanner() { return <section className="container py-[2.8rem] md:py-[4.2rem]"><div className="grid min-h-[360px] gap-8 border bg-accent p-8 md:min-h-[480px] md:grid-cols-[1fr_auto] md:items-end md:p-12"><div><Label>ECO</Label><Heading>Делаем каждый день немного лучше</Heading><p className="mt-3 max-w-xl text-muted-foreground">Узнайте больше об экологических инициативах Aqua Minerale.</p></div><a className="button-outline" href={ecoUrl}>Узнать больше</a></div></section> }
function EventProjects() { return <section className="container py-[2.8rem] md:py-[4.2rem]"><Heading>События с Aqua Minerale</Heading><p className="mt-3 max-w-2xl text-muted-foreground">Спортивные мероприятия, фестивали и проекты с участием Aqua Minerale</p><div className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:overflow-visible">{eventProjects.map((event) => <a key={event.id} className="group min-w-[78vw] snap-start border bg-background p-3 no-underline transition-colors hover:bg-accent sm:min-w-[44vw] md:min-w-0" href={event.sourceUrl} target="_blank" rel="noopener noreferrer"><div className="flex aspect-[3/4] border bg-muted" aria-hidden="true" /><div className="p-3"><h3 className="text-xl font-normal leading-tight">{event.title}</h3><p className="mt-2 text-sm text-muted-foreground">{event.category}</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">{event.description}</p></div></a>)}</div></section> }

function HomeHero({ onMore }: { onMore: (slide: typeof homeHeroSlides[number]) => void }) {
  const [slideIndex, setSlideIndex] = useState(0)
  const touchStartX = useRef<number | null>(null)
  const slide = homeHeroSlides[slideIndex]
  const moveSlide = (direction: number) => setSlideIndex((current) => (current + direction + homeHeroSlides.length) % homeHeroSlides.length)
  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => { if (touchStartX.current === null) return; const delta = event.changedTouches[0].clientX - touchStartX.current; touchStartX.current = null; if (Math.abs(delta) > 40) moveSlide(delta > 0 ? -1 : 1) }
  return <section className="relative border-b bg-muted/70"><div className="container relative py-8 md:py-12" onTouchStart={(event) => { touchStartX.current = event.touches[0].clientX }} onTouchEnd={handleTouchEnd}><div className="flex min-h-[360px] items-center md:min-h-[480px]"><div className="max-w-3xl"><p className="mb-5 text-sm text-muted-foreground">{slide.title}</p><h1 className="max-w-3xl text-5xl font-normal leading-[0.95] tracking-tight md:text-7xl">{slide.headline}</h1><p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{slide.description}</p><button className="button-primary mt-8" type="button" onClick={() => onMore(slide)}>Подробнее</button></div></div><div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2" role="tablist" aria-label="Баннеры продуктов">{homeHeroSlides.map((item, index) => <button key={item.id} className={`h-2 w-8 border ${index === slideIndex ? 'bg-foreground' : 'bg-background'}`} type="button" role="tab" aria-selected={index === slideIndex} aria-label={`Баннер ${index + 1}: ${item.title}`} onClick={() => setSlideIndex(index)} />)}</div></div><button className="absolute left-3 top-1/2 z-10 grid h-14 w-14 -translate-y-1/2 place-items-center border bg-background text-3xl md:left-6 md:h-16 md:w-16" type="button" aria-label="Предыдущий баннер" onClick={() => moveSlide(-1)}>←</button><button className="absolute right-3 top-1/2 z-10 grid h-14 w-14 -translate-y-1/2 place-items-center border bg-background text-3xl md:right-6 md:h-16 md:w-16" type="button" aria-label="Следующий баннер" onClick={() => moveSlide(1)}>→</button></section>
}

function HomeCatalog({ activeCategory, featuredItemId, onCategoryChange, catalogRef }: { activeCategory: HomeCatalogCategory; featuredItemId: string | null; onCategoryChange: (category: HomeCatalogCategory) => void; catalogRef: RefObject<HTMLElement | null> }) {
  const items = homeCatalogItems.filter((item) => item.category === activeCategory)
  const orderedItems = featuredItemId && items.some((item) => item.id === featuredItemId) ? [items.find((item) => item.id === featuredItemId)!, ...items.filter((item) => item.id !== featuredItemId)] : items
  return <section ref={catalogRef} id="product-catalog" className="container scroll-mt-24 py-[2.8rem] md:py-[4.2rem]"><div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between"><Heading>Наши продукты</Heading><div className="flex flex-wrap gap-2 md:justify-end" role="tablist" aria-label="Категории продуктов">{homeCatalogCategories.map((category) => <button key={category} className={`border px-4 py-2 text-sm transition-colors ${activeCategory === category ? 'bg-foreground text-background' : 'bg-background text-foreground hover:bg-accent'}`} type="button" role="tab" aria-selected={activeCategory === category} onClick={() => onCategoryChange(category)}>{category}</button>)}</div></div><div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">{orderedItems.map((item) => item.productId ? <ProductCard key={item.id} product={getProduct(item.productId)!} compact catalogItem={item} /> : <CatalogPlaceholderCard key={item.id} item={item} />)}</div></section>
}

function CatalogPlaceholderCard({ item }: { item: HomeCatalogItem }) { return <article className="group border transition-colors hover:bg-accent"><Placeholder label="" bottle compact /><div className="p-4"><p className="text-xs text-muted-foreground">{item.category}</p><h3 className="mt-2 text-xl font-normal">{item.name}</h3><span className="mt-4 block text-sm text-muted-foreground">Подробнее →</span></div></article> }

function Home() {
  const catalogRef = useRef<HTMLElement>(null)
  const [activeCategory, setActiveCategory] = useState<HomeCatalogCategory>('Active')
  const [featuredItemId, setFeaturedItemId] = useState<string | null>(null)
  const handleHeroMore = (slide: typeof homeHeroSlides[number]) => {
    setActiveCategory(slide.targetCategory)
    setFeaturedItemId(slide.targetItemId)
    window.requestAnimationFrame(() => {
      const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0
      const target = catalogRef.current
      if (!target) return
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - headerHeight - 16, behavior })
    })
  }
  return <><HomeHero onMore={handleHeroMore} /><HomeCatalog activeCategory={activeCategory} featuredItemId={featuredItemId} onCategoryChange={(category) => { setActiveCategory(category); setFeaturedItemId(null) }} catalogRef={catalogRef} /><HomeHistoryPreview /><EcoBanner /><EventProjects /></>
}

function ProductCard({ product, compact = false, catalogItem }: { product: Product; compact?: boolean; catalogItem?: HomeCatalogItem }) { return <Link className="group border transition-colors hover:bg-accent" to={getProductPath(product)}><Placeholder label="" bottle compact={compact} /><div className={compact ? 'p-4' : 'p-5'}>{catalogItem && <p className="text-xs text-muted-foreground">{catalogItem.category}</p>}<h3 className={`${compact ? 'text-xl' : 'text-[1.95rem]'} mt-2 font-normal`}>{catalogItem?.name ?? product.name}</h3><p className="mt-2 text-sm text-muted-foreground">{catalogItem?.volumes.join(' / ') || product.summary}</p><span className={`${compact ? 'mt-4' : 'mt-6'} block text-sm`}>Подробнее →</span></div></Link> }
function Products() { const [activeCategoryId, setActiveCategoryId] = useState<CategoryId>('active'); const category = getLine(activeCategoryId)!; return <PageShell><Breadcrumbs items={[{ label: 'Продукты' }]} /><div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between"><div className="max-w-3xl"><h1 className="text-[3.9rem] font-normal leading-[0.95] tracking-tight md:text-[5.85rem]">Наши продукты</h1><p className="mt-6 text-lg text-muted-foreground">Четыре категории Aqua Minerale для разных моментов дня.</p></div><div className="flex flex-wrap gap-2" role="tablist" aria-label="Категории продуктов">{lines.map((item) => <button key={item.id} className={`border px-4 py-2 text-sm ${activeCategoryId === item.id ? 'bg-foreground text-background' : 'bg-background hover:bg-accent'}`} type="button" role="tab" aria-selected={activeCategoryId === item.id} onClick={() => setActiveCategoryId(item.id)}>{item.name}</button>)}</div></div><section className="mt-16"><div className="border-b pb-5"><h2 className="text-[2.93rem] font-normal">{category.name}</h2><p className="mt-2 max-w-xl text-sm text-muted-foreground">{category.summary}</p></div><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{category.productIds.map((id) => { const product = getProduct(id)!; return <ProductCard product={product} catalogItem={homeCatalogItems.find((item) => item.productId === id)} compact key={id} /> })}</div></section></PageShell> }
function LinePage() { const { lineSlug } = useParams(); const line = getLine(lineSlug ?? ''); if (!line) return <NotFound />; return <PageShell><Breadcrumbs items={[{ label: 'Продукты', to: '/products' }, { label: line.name }]} /><div className="relative isolate flex min-h-[520px] items-center justify-center overflow-hidden border-b text-center md:min-h-[620px]"><div className="absolute inset-0 -z-10 opacity-90"><Placeholder label="key visual" wide className="h-full min-h-0 w-full border-0" /></div><div className="relative z-10 max-w-4xl px-6"><h1 className="text-[4.88rem] font-normal leading-[0.92] tracking-tight md:text-[7.8rem]">{line.name}</h1><p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">{line.summary}</p></div></div><section className="mt-16"><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{line.productIds.map((id) => { const product = getProduct(id)!; return <ProductCard product={product} catalogItem={homeCatalogItems.find((item) => item.productId === id)} compact key={id} /> })}</div></section><div className="mt-16 pt-8"><h2 className="mb-4 text-[2.44rem] font-normal tracking-tight md:text-[3.25rem]">Другие категории</h2><div className="grid gap-3 md:grid-cols-2">{lines.filter((item) => item.id !== line.id).map((item) => <Link key={item.id} className="flex items-center justify-between border bg-accent p-4 text-lg no-underline transition-colors hover:bg-muted" to={`/products/${item.slug}`}><span>{item.name}</span><span aria-hidden="true">→</span></Link>)}</div></div></PageShell> }

function DataStatus({ status }: { status: string }) { return <p className="mt-3 text-sm text-muted-foreground">{statusLabels[status] ?? status}</p> }

function ProductInfographic({ product }: { product: Product }) {
  const title = product.categoryId === 'water' ? 'Минеральный состав' : product.categoryId === 'juice' ? 'Пищевая ценность' : product.categoryId === 'functional' ? 'О продукте' : 'Компоненты линейки'
  const claims = 'mineralClaims' in product ? product.mineralClaims ?? [] : []
  const claimLabels: Record<string, string> = { totalMineralization: 'Общая минерализация', potassium: 'Калий', calcium: 'Кальций', magnesium: 'Магний', sodium: 'Натрий' }
  const items: { label: string; value: string }[] = product.categoryId === 'water'
    ? claims.map((claim) => ({ label: claimLabels[claim.key] ?? claim.key, value: `${claim.value} ${claim.unit}` }))
    : product.categoryId === 'juice'
      ? [{ label: 'Энергетическая ценность', value: product.nutrition.per100g ? `${product.nutrition.per100g.energyKcal.value} ккал / 100 г` : 'Не указана' }, { label: 'Углеводы', value: product.nutrition.per100g ? `${product.nutrition.per100g.carbohydratesG.value} г / 100 г` : 'Не указаны' }]
      : product.categoryId === 'functional'
        ? [{ label: 'Линейка', value: 'Functional' }, { label: 'Вкус', value: product.name }]
        : [{ label: 'Витамины группы B', value: 'B' }, { label: 'Калий', value: 'K' }, { label: 'Магний', value: 'Mg' }]
  return <section className="mt-16 py-12"><Heading>{title}</Heading><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{items.map((item) => <div className="border p-5" key={item.label}><p className="text-sm text-muted-foreground">{item.label}</p><p className="mt-4 text-lg">{item.value}</p></div>)}</div></section>
}

function CompositionBlock({ product }: { product: Product }) {
  const nutrition = product.nutrition
  const per100g = nutrition.per100g
  const showNutrition = nutrition.publishMode === 'show_with_source_status' && per100g
  return <section className="mt-16 grid gap-12 pt-12 md:grid-cols-2"><div><Heading>Состав</Heading><p className="mt-4 max-w-xl text-lg leading-relaxed text-muted-foreground">{product.composition.summary}</p>{product.categoryId === 'water' && <p className="mt-4 text-muted-foreground">Минеральный состав: общая минерализация 0,05–0,5 г/л; калий 0,1–10 мг/л; кальций 0,1–30 мг/л; магний 0,1–20 мг/л; натрий 0,1–50 мг/л.</p>}{product.composition.labelWarning && <p className="mt-4 text-muted-foreground">{product.composition.labelWarning}</p>}</div><div><Heading>Пищевая ценность</Heading>{showNutrition ? <div className="mt-6 grid grid-cols-2 border-y"><div className="border-r py-4 pr-4"><span className="block text-sm text-muted-foreground">Энергетическая ценность</span><span className="mt-2 block">{per100g!.energyKcal.value} ккал / 100 г</span></div><div className="py-4 pl-4"><span className="block text-sm text-muted-foreground">Углеводы</span><span className="mt-2 block">{per100g!.carbohydratesG.value} г / 100 г</span></div></div> : <p className="mt-4 text-lg leading-relaxed text-muted-foreground">В доступном описании продукта пищевая ценность не указана.</p>}</div></section>
}

function LifestyleSection({ product }: { product: Product }) {
  const scenarios = getProductLifestyle(product.id)
  return <section className="mt-20 border-t pt-14"><Heading className="text-[3rem] md:text-[4.2rem]">Моменты с Aqua Minerale</Heading><div className="mt-8 grid gap-4 md:grid-cols-3">{scenarios.map((scenario) => <div className="flex min-h-[300px] flex-col justify-end border bg-accent p-6 text-2xl leading-tight md:min-h-[420px] md:p-8 md:text-3xl" key={scenario}>{scenario}</div>)}</div></section>
}

const retailerNames = ['Пятерочка', 'Лента', 'Перекресток', 'Магнит', 'Ашан', 'Магнолия']

function BuyDrawer({ product, skuId, open, onClose, returnFocusRef }: { product: Product; skuId: string; open: boolean; onClose: () => void; returnFocusRef: RefObject<HTMLDivElement | null> }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 0)
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || !panelRef.current) return
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      window.clearTimeout(focusTimer)
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKeyDown)
      window.setTimeout(() => returnFocusRef.current?.querySelector('button')?.focus(), 0)
    }
  }, [open, onClose, returnFocusRef])
  if (!open) return null
  const sku = getSku(skuId)
  const observedLinks = product.retailerLinks.filter((item) => item.appliesToSkuIds.includes(skuId)).map((item) => getSource(item.sourceRef)).filter(Boolean)
  return <div className="fixed inset-0 z-50" role="presentation" onMouseDown={onClose}><div className="absolute inset-0 bg-foreground/40" aria-hidden="true" /><aside ref={panelRef} className="absolute right-0 top-0 flex h-full w-full max-w-[480px] flex-col overflow-y-auto border-l bg-background p-6 shadow-2xl md:p-8" role="dialog" aria-modal="true" aria-labelledby="buy-drawer-title" onMouseDown={(event) => event.stopPropagation()}><div className="flex items-center justify-end"><button ref={closeRef} className="grid h-10 w-10 place-items-center border text-2xl font-normal leading-none" type="button" aria-label="Закрыть панель" onClick={onClose}>×</button></div><div className="mt-8"><h2 id="buy-drawer-title" className="text-3xl font-normal">{product.name}</h2><p className="mt-2 text-lg text-muted-foreground">{sku?.volumeLabel ?? 'Объем не выбран'}</p></div><div className="mt-8"><h3 className="text-xl font-normal">Где купить</h3><div className="mt-4 grid grid-cols-2 gap-3">{retailerNames.map((retailer) => { const source = retailer === 'Магнит' ? undefined : observedLinks.find((item) => item?.publisher === retailer); return source ? <a key={retailer} className="button-outline min-h-16 w-full text-lg" href={source.url} target="_blank" rel="noreferrer">{retailer}<span aria-hidden="true">↗</span></a> : <Button key={retailer} className="min-h-16 w-full text-lg" type="button" variant="outline" disabled>{retailer}</Button> })}</div></div></aside></div>
}

function ProductPage() {
  const { lineSlug, productSlug } = useParams()
  const category = getLine(lineSlug ?? '')
  const product = products.find((item) => item.categoryId === category?.id && item.slug === productSlug)
  if (!product) return <NotFound />
  return <ProductPageContent product={product} line={category!} />
}

function ProductPageContent({ product, line }: { product: Product; line: (typeof lines)[number] }) {
  const [selectedSku, setSelectedSku] = useState(product.skuIds[0] ?? '')
  const [openFaq, setOpenFaq] = useState<number | null>(null)
  const [buyOpen, setBuyOpen] = useState(false)
  const buyTriggerRef = useRef<HTMLDivElement>(null)
  const copy = getProductCopy(product.id)
  useEffect(() => { setSelectedSku(product.skuIds[0] ?? '') }, [product.id, product.skuIds])
  return <PageShell><Breadcrumbs items={[{ label: 'Продукты', to: '/products' }, { label: line.name, to: `/products/${line.slug}` }, { label: product.name }]} /><div className="grid gap-10 md:grid-cols-[0.85fr_1fr] md:items-center"><div><Placeholder label="" tall bottle productImage /></div><div><p className="mb-3 text-sm text-muted-foreground">{line.name.toLowerCase()}</p><h1 className="text-6xl font-normal tracking-tight">{product.name}</h1><p className="mt-5 max-w-xl text-xl leading-relaxed text-muted-foreground">{copy.detail}</p>{product.categoryId === 'water' && product.flavor && <div className="mt-10 border-y py-4"><span className="block text-sm text-muted-foreground">Вкус</span><span className="mt-2 block text-lg">{product.flavor}</span></div>}{product.skuIds.length > 1 && <div className="mt-8"><Label>Выберите объем</Label><div className="flex flex-wrap gap-2" role="group" aria-label="Выберите объем">{product.skuIds.map((skuId) => { const item = getSku(skuId)!; return <Button key={skuId} type="button" variant={selectedSku === skuId ? 'default' : 'outline'} onClick={() => setSelectedSku(skuId)} aria-pressed={selectedSku === skuId}>{item.volumeLabel}</Button> })}</div></div>}<div ref={buyTriggerRef}><Button className="mt-8 h-20 px-8 text-2xl" type="button" onClick={() => setBuyOpen(true)}>Купить</Button></div></div></div><ProductInfographic product={product} /><LifestyleSection product={product} /><section className="mt-16 grid gap-12 md:grid-cols-[0.8fr_1fr]"><div><Heading>Частые вопросы</Heading></div><div className="border-t">{product.faq.map((item, index) => <div className="border-b" key={item.question}><button className="flex min-h-14 w-full items-center justify-between gap-4 text-left text-sm" type="button" aria-expanded={openFaq === index} onClick={() => setOpenFaq(openFaq === index ? null : index)}><span>{item.question}</span><span aria-hidden="true">{openFaq === index ? '−' : '+'}</span></button>{openFaq === index && <p className="pb-5 text-sm text-muted-foreground">{item.answerTemplate}</p>}</div>)}</div></section><section className="mt-16 pt-12"><div className="flex items-end justify-between gap-4"><Heading>Похожие продукты</Heading><Link className="button-outline" to="/products">Все продукты</Link></div><div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{product.relatedProductIds.map((id) => <ProductCard product={getProduct(id)!} compact key={id} />)}</div></section><EcoBanner /><BuyDrawer product={product} skuId={selectedSku} open={buyOpen} onClose={() => setBuyOpen(false)} returnFocusRef={buyTriggerRef} /></PageShell>
}

const historyEvents = [
  ['1938', 'Торговый знак Pepsi-Cola зарегистрирован на территории СССР.'],
  ['1959', 'Никита Хрущев, Генеральный Секретарь ЦК КПСС, пробует Pepsi на первой Американской национальной выставке в СССР. Всего во время выставки было выпито более трех миллионов стаканчиков Pepsi.'],
  ['1974', 'В СССР (Новороссийск) открыта первая франшизная линия по розливу Pepsi.'],
  ['1993', 'Начались поставки снеков Frito Lay в Россию.'],
  ['1995', 'В России появился бренд питьевой воды Aqua Minerale®.'],
  ['1997', 'В России (Самара) открыт первый завод по производству Pepsi и других газированных напитков компании.'],
  ['2002', 'Запущено производство тонизирующих безалкогольных напитков Adrenaline Rush®.'],
  ['2002', 'Открыт первый российский завод PepsiCo по производству снеков в подмосковной Кашире.'],
  ['2006', 'Началось производство сухариков под брендом «Хрусteam».'],
  ['2008', 'Крупнейший в России производитель натуральных соков «Лебедянский» становится частью PepsiCo.'],
  ['2010', 'Компания запускает производство кваса «Русский дар».'],
  ['2011', 'PepsiCo заключила одну из самых крупных сделок в истории компании: приобретен крупнейший российский производитель соков и молочной продукции «Вимм-Билль-Данн».'],
  ['2015', 'В портфеле PepsiCo в России появляется бренд «Чудо детки».'],
  ['2016', 'PepsiCo анонсирует план устойчивого развития до 2025 года.'],
  ['2017', 'Компания запускает акселератор PepsiCo LAB для стартапов.'],
  ['2017', 'Открыт центр поддержки продаж в Воронеже.'],
  ['2017', 'Портфель наших напитков пополнился новинками c фруктовыми вкусами.'],
  ['2018', 'Новый завод по производству детского питания «Агуша» открыт в Краснодарском крае.'],
  ['2018', 'Lipton Ice Tea® представляет новые вкусы холодного чая – «Облепиха» и «Черника».'],
  ['2018', 'PepsiCo выпускает прорывную новинку Lay’s® – картофельные чипсы «Из печи», приготовленные путем выпекания, а не обжаривания.'],
  ['2019', 'В портфеле соковой продукции появляется новая категория – охлажденные натуральные соки.'],
  ['2019', 'Pepsi отмечает 60 лет в России.'],
  ['2020', 'Заложен первый камень будущего завода по производству чипсов Lay’s® и сухариков «ХрусTeam» в Новосибирске.'],
  ['2021', 'На Лианозовском молочном комбинате открывается линия по производству йогуртов «Чудо» и BioMax® со сладкими насыпками в двухсекционном стаканчике.'],
  ['2021', 'PepsiCo объявляет о стратегической трансформации PepsiCo Positive (pep+).'],
] as const

function HomeHistoryPreview() {
  const previewEvents = historyEvents.slice(0, 5)
  return <section className="container py-16 md:py-24"><div className="max-w-3xl"><Heading>История бренда</Heading><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">История бренда, который стал частью повседневной жизни миллионов людей.</p></div><div className="mt-10 overflow-x-auto pb-4"><div className="relative min-w-[1120px] md:min-w-[calc(100%+360px)]"><div className="absolute left-0 right-0 top-5 border-t" /><div className="relative grid grid-cols-6 gap-4">{previewEvents.map(([year, text]) => <article className="min-w-0" key={year}><div className="relative z-10 grid h-10 w-10 place-items-center rounded-full border bg-background text-sm">{year.slice(-2)}</div><p className="mt-4 text-2xl font-normal">{year}</p><p className="mt-3 pr-4 text-sm leading-relaxed text-muted-foreground">{text}</p></article>)}<Link className="flex min-h-[220px] flex-col justify-between border bg-accent p-5 no-underline transition-colors hover:bg-muted" to="/about"><span className="text-xl font-normal">Смотреть всю историю</span><span className="text-2xl" aria-hidden="true">→</span></Link></div></div></div></section>
}

function HistoryVisual({ featured = false }: { featured?: boolean }) { return <div className={`history-visual ${featured ? 'history-visual-featured' : ''}`} aria-hidden="true"><span className="history-visual-name">{featured ? 'Aqua Minerale' : 'PepsiCo'}</span><span className="history-visual-line" /></div> }
function HistoryReveal({ children, className = '' }: { children: ReactNode; className?: string }) { const ref = useRef<HTMLDivElement>(null); const [visible, setVisible] = useState(true); useEffect(() => { const node = ref.current; if (!node || !('IntersectionObserver' in window)) return; setVisible(false); const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { setVisible(true); observer.unobserve(node) } }, { rootMargin: '0px 0px -12% 0px' }); observer.observe(node); return () => observer.disconnect() }, []); return <div ref={ref} className={`${className} history-reveal ${visible ? 'history-reveal-visible' : ''}`}>{children}</div> }
function HistoryEvent({ year, text, index }: { year: string; text: string; index: number }) { const side = index % 2 === 0 ? 'text-first' : 'visual-first'; return <HistoryReveal className="history-event"><article className={`grid gap-8 md:grid-cols-2 md:items-center md:gap-16 ${side}`}><div className="history-event-copy"><span className="history-event-year">{year}</span><h3 className="mt-5 max-w-2xl text-2xl font-normal leading-tight md:text-4xl">{text}</h3></div><HistoryVisual /></article><span className="sr-only">Событие {index + 1} из {historyEvents.length}</span></HistoryReveal> }
function About() { const beforeAqua = historyEvents.slice(0, 4); const aquaEvent = historyEvents[4]; const afterAqua = historyEvents.slice(5); return <PageShell><Breadcrumbs items={[{ label: 'История бренда' }]} /><section className="history-hero"><div className="mx-auto max-w-5xl text-center"><h1 className="text-[3.2rem] font-normal leading-[0.92] tracking-tight md:text-[6rem]">История Aqua Minerale<br />и PepsiCo в России</h1><p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">PepsiCo развивает в России широкий портфель продуктов питания и напитков, включая бутилированную воду Aqua Minerale.</p></div></section><section className="mt-24"><div className="mt-16 space-y-24 md:space-y-32">{beforeAqua.map(([year, text], index) => <HistoryEvent key={`${year}-${index}`} year={year} text={text} index={index} />)}<HistoryReveal className="history-event history-event-featured"><article className="history-featured-grid"><div className="history-event-copy"><span className="history-event-year history-event-year-featured">{aquaEvent[0]}</span><h3 className="mt-6 max-w-3xl text-3xl font-normal leading-tight md:text-6xl">{aquaEvent[1]}</h3></div><HistoryVisual featured /></article></HistoryReveal>{afterAqua.map(([year, text], index) => <HistoryEvent key={`${year}-${index + 5}`} year={year} text={text} index={index + 5} />)}</div></section><section className="mt-24 pt-12"><Heading>Aqua Minerale сегодня</Heading><p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">В продуктовом портфеле Aqua Minerale — Active, Functional, питьевая вода и напиток с соком.</p><div className="mt-10 grid gap-4 md:grid-cols-4">{lines.map((line) => <Link key={line.id} className="group border p-6 no-underline transition-colors hover:bg-accent" to={`/products/${line.slug}`}><h3 className="text-2xl font-normal">{line.name}</h3><p className="mt-3 text-sm text-muted-foreground">{line.summary}</p><span className="mt-8 block text-sm">Смотреть категорию →</span></Link>)}</div></section></PageShell> }

function Contacts() { const [form, setForm] = useState({ name: '', email: '', message: '', privacy: false }); const [submitted, setSubmitted] = useState(false); const [errors, setErrors] = useState<Record<string, string>>({}); const submit = (event: FormEvent) => { event.preventDefault(); const next: Record<string, string> = {}; if (!form.name.trim()) next.name = 'Введите имя'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Введите корректный email'; if (!form.message.trim()) next.message = 'Напишите вопрос'; if (!form.privacy) next.privacy = 'Нужно согласие на обработку данных'; setErrors(next); if (!Object.keys(next).length) setSubmitted(true) }; return <PageShell><Breadcrumbs items={[{ label: 'Задать вопрос' }]} /><div className="grid gap-12 md:grid-cols-[0.8fr_1fr]"><div><Label>Контакты</Label><h1 className="text-7xl font-normal tracking-tight">Задать<br />вопрос</h1><p className="mt-6 max-w-md text-lg text-muted-foreground">Мы всегда рады вам помочь.</p><div className="mt-10 border-t pt-5 text-sm text-muted-foreground"><span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full border text-xs">i</span>Напишите нам, и мы ответим в ближайшее время.</div></div><Card className="p-6 md:p-8">{submitted ? <div className="py-12"><Label>Готово</Label><h2 className="text-4xl font-normal">Спасибо за сообщение</h2><p className="mt-4 text-muted-foreground">Мы получили ваш вопрос.</p><Button className="mt-8" variant="outline" type="button" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', message: '', privacy: false }) }}>Задать еще вопрос</Button></div> : <form noValidate onSubmit={submit} className="grid gap-6"><Field label="Имя" error={errors.name}><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={Boolean(errors.name)} /></Field><Field label="Email" error={errors.email}><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={Boolean(errors.email)} /></Field><Field label="Ваш вопрос" error={errors.message}><Textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} aria-invalid={Boolean(errors.message)} /></Field><label className="flex gap-3 text-sm"><input className="mt-1 h-4 w-4 accent-black" type="checkbox" checked={form.privacy} onChange={(e) => setForm({ ...form, privacy: e.target.checked })} /><span>Я согласен(а) на обработку персональных данных. <Link className="underline underline-offset-4" to="/privacy">Подробнее</Link></span></label>{errors.privacy && <p className="-mt-4 text-sm text-muted-foreground">{errors.privacy}</p>}<Button className="w-full" type="submit">Отправить</Button></form>}</Card></div></PageShell> }
function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) { return <label className="grid gap-2 text-sm"><span>{label} <span className="text-muted-foreground">*</span></span>{children}{error && <span className="text-xs text-muted-foreground">{error}</span>}</label> }
function Privacy() { return <PageShell><Breadcrumbs items={[{ label: 'Политика конфиденциальности' }]} /><div className="max-w-2xl"><Label>Правовая информация</Label><h1 className="text-6xl font-normal tracking-tight">Политика<br />конфиденциальности</h1><Card className="mt-12 p-6"><h2 className="text-2xl font-normal">Конфиденциальность — наш приоритет</h2><p className="mt-3 text-muted-foreground">Мы бережно относимся к вашим данным и используем их только для ответа на ваши обращения.</p></Card><Link className="mt-8 inline-block text-sm underline underline-offset-4" to="/contacts">Задать вопрос →</Link></div></PageShell> }
function NotFound() { const navigate = useNavigate(); return <PageShell><div className="flex min-h-[60vh] flex-col items-start justify-center"><span className="text-7xl font-normal tracking-tight">404</span><h1 className="mt-6 text-3xl font-normal">Страница не найдена</h1><p className="mt-3 text-muted-foreground">Проверьте адрес или вернитесь на главную.</p><Button className="mt-8" onClick={() => navigate('/')}>На главную</Button></div></PageShell> }
function AssortmentNotice() { return <PageShell><Breadcrumbs items={[{ label: 'Продукты', to: '/products' }]} /><div className="max-w-2xl py-16"><h1 className="text-6xl font-normal tracking-tight">Ассортимент обновился</h1><p className="mt-6 text-lg leading-relaxed text-muted-foreground">Этот продукт больше не входит в текущий каталог. Посмотрите актуальную категорию напитков с соком.</p><Link className="button-primary mt-8" to="/products/juice">Смотреть категорию</Link></div></PageShell> }
export default function App() { return <><ScrollToTop /><Layout><Routes><Route path="/" element={<Home />} /><Route path="/products" element={<Products />} /><Route path="/products/core" element={<Navigate to="/products/water" replace />} /><Route path="/products/core/sparkling" element={<Navigate to="/products/water/sparkling" replace />} /><Route path="/products/core/still" element={<Navigate to="/products/water/still" replace />} /><Route path="/products/juicy" element={<Navigate to="/products/juice" replace />} /><Route path="/products/juicy/lemon" element={<Navigate to="/products/juice/lemon" replace />} /><Route path="/products/juicy/citrus" element={<AssortmentNotice />} /><Route path="/products/juice/citrus" element={<AssortmentNotice />} /><Route path="/products/:lineSlug" element={<LinePage />} /><Route path="/products/:lineSlug/:productSlug" element={<ProductPage />} /><Route path="/about" element={<About />} /><Route path="/contacts" element={<Contacts />} /><Route path="/privacy" element={<Privacy />} /><Route path="*" element={<NotFound />} /></Routes></Layout></> }
