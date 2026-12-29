// داده‌های سایت عمومی: از پنل مدیریت خوانده می‌شود و اگر API در دسترس نبود، مقادیر ثابت قبلی نمایش داده می‌شود.
import { useEffect, useState } from 'react'
import { apiRequest, API_URL } from './services/api'
import { services, gallery } from './data'

const defaultInfo = {
  phone: '09183252045',
  address: 'آدرس کارواش شما، شهر شما',
  working_hours: 'هر روز ۸ صبح تا ۱۰ شب',
}

// عکس‌های ثابت سایت که از «مدیریت گالری» قابل تغییرند.
export const imageSlots = {
  image_hero: { label: 'عکس اصلی صفحه خانه', url: 'https://images.unsplash.com/photo-1605164599901-4c4f8b5c8d1b?auto=format&fit=crop&w=1500&q=90' },
  image_hero_bg: { label: 'پس‌زمینه بالای صفحه خانه', url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1800&q=80' },
  image_feature: { label: 'عکس بخش «چرا ما؟»', url: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1200&q=85' },
  image_about: { label: 'عکس صفحه «درباره ما»', url: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=85' },
}
gallery.forEach((url, i) => {
  imageSlots[`image_gallery_${i + 1}`] = { label: `تصویر ${(i + 1).toLocaleString('fa-IR')} گالری`, url, removable: true }
})

export function imageUrl(value) {
  return value && value.startsWith('uploads/') ? `${API_URL}/${value}` : value || ''
}

// مقدار ذخیره‌شده خالی = عکس پیش‌فرض، «none» = حذف از گالری
export function slotUrl(info, key) {
  return info[key] === 'none' ? '' : imageUrl(info[key]) || imageSlots[key].url
}

const cache = new Map()

function useApiData(path, fallback, transform) {
  const [value, setValue] = useState(() => cache.get(path) ?? fallback)
  useEffect(() => {
    let active = true
    apiRequest(path)
      .then((r) => {
        const next = transform(r.data || [])
        cache.set(path, next)
        if (active) setValue(next)
      })
      .catch(() => {})
    return () => { active = false }
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps
  return value
}

export function useServices() {
  return useApiData('/api/services', services, (rows) => (rows.length ? rows : services))
}

// عکس‌های جدید پنل بعد از شش تصویر اصلی گالری نمایش داده می‌شوند.
export function useGallery() {
  const info = useSiteInfo()
  const added = useApiData('/api/gallery', [], (rows) => rows.map((x) => imageUrl(x.image)))
  const base = gallery.map((_, i) => slotUrl(info, `image_gallery_${i + 1}`)).filter(Boolean)
  return [...new Set([...base, ...added])]
}

export function useSiteInfo() {
  return useApiData('/api/site-info', defaultInfo, (rows) => {
    const info = { ...defaultInfo }
    rows.forEach((x) => { if (x.setting_value) info[x.setting_key] = x.setting_value })
    return info
  })
}

export function phoneHref(phone) {
  const latin = String(phone).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
  return `tel:${latin.replace(/[^\d+]/g, '')}`
}
