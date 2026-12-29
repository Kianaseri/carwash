// انتخاب تاریخ شمسی. مقدار ورودی و خروجی همان تاریخ میلادی YYYY-MM-DD است که API و دیتابیس استفاده می‌کنند.
const months = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']
const formatter = new Intl.DateTimeFormat('en-US-u-ca-persian', { year: 'numeric', month: 'numeric', day: 'numeric' })

function toJalali(date) {
  const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]))
  return { year: parseInt(parts.year, 10), month: Number(parts.month), day: Number(parts.day) }
}

// اول فروردین هر سال شمسی همیشه بین ۱۹ تا ۲۲ مارس است.
function newYear(year) {
  for (let day = 19; day <= 22; day++) {
    const date = new Date(year + 621, 2, day, 12)
    const j = toJalali(date)
    if (j.month === 1 && j.day === 1) return date
  }
  return new Date(year + 621, 2, 21, 12)
}

function monthLength(year, month) {
  if (month <= 6) return 31
  if (month <= 11) return 30
  return Math.round((newYear(year + 1) - newYear(year)) / 86400000) === 366 ? 30 : 29
}

function toIso({ year, month, day }) {
  const date = newYear(year)
  date.setDate(date.getDate() + (month <= 7 ? (month - 1) * 31 : 186 + (month - 7) * 30) + day - 1)
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

const fa = (n) => n.toLocaleString('fa-IR', { useGrouping: false })
const list = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i)

export default function JalaliDateInput({ label, value, onChange }) {
  const current = toJalali(new Date(`${value}T12:00:00`))
  const thisYear = toJalali(new Date()).year
  const years = list(Math.min(thisYear - 5, current.year), Math.max(thisYear + 1, current.year))

  function change(part, number) {
    const next = { ...current, [part]: Number(number) }
    next.day = Math.min(next.day, monthLength(next.year, next.month))
    onChange(toIso(next))
  }

  return (
    <div className="date-field" role="group" aria-label={label}>
      <span>{label}</span>
      <div className="date-selects">
        <select aria-label={`${label}: روز`} value={current.day} onChange={(e) => change('day', e.target.value)}>
          {list(1, monthLength(current.year, current.month)).map((d) => <option key={d} value={d}>{fa(d)}</option>)}
        </select>
        <select aria-label={`${label}: ماه`} value={current.month} onChange={(e) => change('month', e.target.value)}>
          {months.map((name, i) => <option key={name} value={i + 1}>{name}</option>)}
        </select>
        <select aria-label={`${label}: سال`} value={current.year} onChange={(e) => change('year', e.target.value)}>
          {years.map((y) => <option key={y} value={y}>{fa(y)}</option>)}
        </select>
      </div>
    </div>
  )
}
