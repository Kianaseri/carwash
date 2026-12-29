import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { apiRequest } from './services/api'
import { imageSlots, imageUrl, slotUrl, useServices } from './siteData'

// عکس گوشی قبل از ارسال کوچک می‌شود تا سریع آپلود شود و سایت سنگین نشود.
async function uploadImage(file) {
  const source = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = source
    await image.decode().catch(() => { throw new Error('این فرمت عکس پشتیبانی نمی‌شود؛ عکس JPG یا PNG انتخاب کنید.') })
    const scale = Math.min(1, 1920 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(image.naturalWidth * scale)
    canvas.height = Math.round(image.naturalHeight * scale)
    const context = canvas.getContext('2d')
    context.fillStyle = '#fff'
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85))
    const body = new FormData()
    body.append('image', blob, 'photo.jpg')
    return (await apiRequest('/api/upload', { method: 'POST', body })).path
  } finally {
    URL.revokeObjectURL(source)
  }
}

function UploadButton({ text, onUploaded, onError }) {
  const [busy, setBusy] = useState(false)
  async function choose(e) {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    onError('')
    try { await onUploaded(await uploadImage(file)) }
    catch (error) { onError(error.message) }
    finally { setBusy(false) }
  }
  return (
    <label className="table-action upload-button">
      {busy ? 'در حال آپلود...' : text}
      <input type="file" accept="image/*" disabled={busy} onChange={choose} />
    </label>
  )
}

export function ImagePicker({ label, value, onUploaded, onError }) {
  return (
    <div className="image-picker">
      <span>{label}</span>
      {value && <img src={imageUrl(value)} alt="پیش‌نمایش" />}
      <UploadButton text={value ? 'تغییر عکس' : 'انتخاب عکس از گوشی یا سیستم'} onUploaded={onUploaded} onError={onError} />
    </div>
  )
}

function ImageCard({ title, src, children }) {
  return (
    <article className="gallery-admin-card">
      {src ? <img src={src} alt={title} /> : <p>از گالری حذف شده</p>}
      <div className="card-actions">
        <strong>{title}</strong>
        {children}
      </div>
    </article>
  )
}

function Section({ title, text, children }) {
  return (
    <section className="admin-panel recent-panel">
      <div className="panel-heading"><div><h3>{title}</h3><p>{text}</p></div></div>
      <div className="gallery-admin-grid">{children}</div>
    </section>
  )
}

export default function AdminGallery() {
  const [settings, setSettings] = useState(null)
  const [items, setItems] = useState([])
  const [services, setServices] = useState([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const siteServices = useServices()

  async function load() {
    try {
      const [s, g, v] = await Promise.all(['/api/settings', '/api/gallery', '/api/services'].map((path) => apiRequest(path)))
      setSettings(Object.fromEntries(s.data.map((x) => [x.setting_key, x.setting_value])))
      setItems(g.data)
      setServices(v.data)
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [])

  async function run(path, method, body, message) {
    setError('')
    setNotice('')
    try {
      await apiRequest(path, { method, body: body && JSON.stringify(body) })
      setNotice(message)
      await load()
    } catch (e) { setError(e.message) }
  }
  const setSlot = (key, value) => run('/api/settings', 'PUT', { settings: { [key]: value } }, 'تغییر ذخیره شد.')

  const slotCards = (keys) => keys.map((key) => (
    <ImageCard key={key} title={imageSlots[key].label} src={slotUrl(settings, key)}>
      <UploadButton text="تغییر عکس" onUploaded={(path) => setSlot(key, path)} onError={setError} />
      {settings[key] && <button type="button" className="table-action" onClick={() => setSlot(key, '')}>بازگشت به عکس اصلی</button>}
      {imageSlots[key].removable && settings[key] !== 'none' && (
        <button type="button" className="table-action danger" onClick={() => window.confirm('این تصویر از گالری حذف شود؟') && setSlot(key, 'none')}><Trash2 size={15} /> حذف</button>
      )}
    </ImageCard>
  ))
  const keys = Object.keys(imageSlots)

  return <>
    <div className="admin-page-heading"><div><span className="eyebrow"><i /> محتوای سایت</span><h1>مدیریت گالری</h1><p>تغییر همه عکس‌های سایت از گوشی یا سیستم</p></div></div>
    {error && <p className="form-error" role="alert">{error}</p>}
    {notice && <p className="form-success" role="status">{notice}</p>}
    <section className="admin-panel finance-form-panel">
      <div className="panel-heading"><div><h3>افزودن تصویر به گالری</h3><p>ابتدا عنوان دلخواه را بنویسید، سپس عکس را انتخاب کنید.</p></div></div>
      <div className="admin-form-grid">
        <label>عنوان تصویر (اختیاری)<input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <ImagePicker label="عکس جدید" onError={setError} onUploaded={async (path) => { await run('/api/gallery', 'POST', { title, image: path, description: '' }, 'تصویر به گالری اضافه شد.'); setTitle('') }} />
      </div>
    </section>
    {settings && <>
      <Section title="عکس‌های صفحات سایت" text="صفحه خانه و درباره ما">{slotCards(keys.filter((k) => !imageSlots[k].removable))}</Section>
      <Section title="تصاویر گالری" text="تصاویر اصلی و تصاویر اضافه‌شده">
        {slotCards(keys.filter((k) => imageSlots[k].removable))}
        {items.map((x) => (
          <ImageCard key={x.id} title={x.title || 'بدون عنوان'} src={imageUrl(x.image)}>
            <button type="button" className="table-action danger" onClick={() => window.confirm('این تصویر از گالری حذف شود؟') && run(`/api/gallery/${x.id}`, 'DELETE', undefined, 'تصویر حذف شد.')}><Trash2 size={15} /> حذف</button>
          </ImageCard>
        ))}
      </Section>
      <Section title="عکس خدمات" text="عکس کارت هر خدمت">
        {(services.length ? services : siteServices).map((x) => (
          <ImageCard key={x.id} title={x.title} src={imageUrl(x.image)}>
            {services.length > 0 && <UploadButton text="تغییر عکس" onError={setError} onUploaded={(path) => run(`/api/services/${x.id}`, 'PUT', { ...x, image: path, is_active: true }, 'عکس خدمت ذخیره شد.')} />}
          </ImageCard>
        ))}
      </Section>
    </>}
  </>
}
