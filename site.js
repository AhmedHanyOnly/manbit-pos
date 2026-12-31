// Switches the screenshot and the points for each kind of shop.
const all = (selector) => document.querySelectorAll(selector)

const SHOPS = {
  market: ['سوبر ماركت', ['بيع بقارئ الباركود، وطباعة ملصقات الأسعار', 'أصناف بالوزن، وقراءة ملصق الميزان', 'تنبيه بالنواقص وتواريخ الصلاحية', 'بيع آجل بحساب لكل عميل']],
  rest: ['مطعم', ['صالة بالترابيزات، وتيك أواي، وتوصيل', 'الطلب يوصل لشاشة المطبخ', 'وصفات تخصم الخامات من المخزون', 'تعليق الفاتورة والرجوع لها']],
  cafe: ['كافيه', ['حساب مفتوح لكل ترابيزة', 'أحجام وأنواع للصنف الواحد', 'شاشة لتجهيز الطلبات', 'ورديات بحساب الدرج']],
  bakery: ['مخبز وحلويات', ['بيع بالقطعة أو بالكيلو', 'وصفات تحسب تكلفة الصنف', 'تواريخ صلاحية للأصناف', 'أكثر الأصناف بيعًا كل يوم']],
  wear: ['ملابس', ['مقاسات وألوان لكل صنف برصيدها', 'باركود لكل مقاس ولون', 'مرتجعات ترجع للمخزون', 'خصم على الفاتورة']],
  shop: ['تجزئة', ['استيراد الأصناف من ملف CSV', 'مشتريات وحسابات موردين', 'أكثر من مخزن وتحويل بينهم', 'تقارير أرباح في أي فترة']],
}
function replay(element, name) {
  element.classList.remove(name)
  void element.offsetWidth
  element.classList.add(name)
}
const tabs = [...all('[role=tab]')]
function pick(tab) {
  const id = tab.id.slice(4)
  const [name, points] = SHOPS[id]
  for (const other of tabs) {
    other.setAttribute('aria-selected', String(other === tab))
    other.tabIndex = other === tab ? 0 : -1
  }
  const image = document.getElementById('panel-img')
  replay(document.getElementById('panel'), 'swap')
  image.src = `img/${id}.webp`
  image.alt = `شاشة البيع في ${name}`
  document.getElementById('panel').setAttribute('aria-labelledby', tab.id)
  document.getElementById('panel-list').replaceChildren(...points.map((text) => Object.assign(document.createElement('li'), { textContent: text })))
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => pick(tab))
  tab.addEventListener('keydown', (event) => {
    // Right to left: the left arrow goes forward.
    const step = { ArrowLeft: 1, ArrowRight: -1 }[event.key]
    if (!step) return
    const next = tabs[(index + step + tabs.length) % tabs.length]
    next.focus()
    pick(next)
  })
})

const root = document.documentElement
const welcome = document.getElementById('welcome')

// Welcome: the logo grows, then flies to its place in the header while the page opens.
if (root.classList.contains('intro')) {
  const skips = ['pointerdown', 'keydown', 'wheel', 'touchmove']
  const leave = () => {
    clearTimeout(timer)
    for (const name of skips) removeEventListener(name, leave)
    const seed = welcome.querySelector('.seed')
    const from = seed.getBoundingClientRect()
    const to = document.querySelector('.brand img').getBoundingClientRect()
    seed.style.transform = `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${to.width / from.width}, ${to.height / from.height})`
    root.classList.add('leaving', 'go')
    setTimeout(() => {
      root.classList.remove('intro', 'leaving')
      welcome.remove()
    }, 900)
  }
  const timer = setTimeout(leave, 2700)
  for (const name of skips) addEventListener(name, leave, { passive: true })
} else welcome.remove()

if (root.classList.contains('motion')) {
  // Numbers count up to the value already written in the page.
  const format = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const count = (element) => {
    const total = Number(element.dataset.count)
    const start = performance.now()
    const step = (now) => {
      const part = Math.min(1, Math.max(0, (now - start) / 1600))
      element.textContent = format.format(total * (1 - (1 - part) ** 4))
      if (part < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
  const seen = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      seen.unobserve(target)
      target.classList.add('in')
      target.querySelectorAll('[data-count]').forEach(count)
    }
  }, { rootMargin: '0px 0px -20% 0px' })
  for (const element of all('.printer, .sums, .phones, .install ol, .panel, .download .wrap')) seen.observe(element)

  // The hero screen follows the mouse and lies flat as the page scrolls.
  const hero = document.querySelector('.hero')
  if (matchMedia('(hover: hover) and (min-width: 901px)').matches) {
    hero.addEventListener('pointermove', (event) => {
      const box = hero.getBoundingClientRect()
      hero.style.setProperty('--x', ((event.clientX - box.x) / box.width - 0.5).toFixed(3))
      hero.style.setProperty('--y', ((event.clientY - box.y) / box.height - 0.5).toFixed(3))
    })
  }
  let waiting = false
  addEventListener('scroll', () => {
    if (waiting) return
    waiting = true
    requestAnimationFrame(() => {
      waiting = false
      hero.style.setProperty('--s', Math.min(1, scrollY / 500).toFixed(3))
    })
  }, { passive: true })
}
