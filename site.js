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
const tabs = [...all('[role=tab]')]
function pick(tab) {
  const id = tab.id.slice(4)
  const [name, points] = SHOPS[id]
  for (const other of tabs) {
    other.setAttribute('aria-selected', String(other === tab))
    other.tabIndex = other === tab ? 0 : -1
  }
  const image = document.getElementById('panel-img')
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
