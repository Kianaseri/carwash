import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpLeft,
  Armchair,
  BadgeCheck,
  CalendarDays,
  CarFront,
  Check,
  Clock3,
  Droplets,
  Gauge,
  Instagram,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  WandSparkles,
  X,
  Zap,
  LayoutDashboard,
  ClipboardList,
  Images,
  Settings,
  Users,
  Wallet,
  TrendingUp,
  LogOut,
  Plus,
  Bell,
  Eye,
  CircleHelp,
  Send,
  Facebook,
  Youtube,
} from "lucide-react";
import { apiRequest, checkApi } from "./services/api";
import { services, gallery, testimonials } from "./data";

const iconMap = {
  sparkles: Sparkles,
  armchair: Armchair,
  "wand-sparkles": WandSparkles,
  gauge: Gauge,
  "shield-check": ShieldCheck,
  droplets: Droplets,
};
const navItems = [
  ["/", "خانه"],
  ["/services", "خدمات"],
  ["/about", "درباره ما"],
  ["/gallery", "گالری"],
  ["/contact", "تماس با ما"],
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [pathname]);
  return null;
}

function Header({ onBook }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  useEffect(() => setOpen(false), [location.pathname]);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">
            <Droplets size={24} />
          </span>
          <span>
            کارواش کردستان<span className="brand-dot">.</span>
            <small>CARE • DETAIL • SHINE</small>
          </span>
        </Link>
        <nav className={`main-nav ${open ? "is-open" : ""}`}>
          {navItems.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>
              {label}
            </NavLink>
          ))}
          <button className="mobile-book btn btn-primary" onClick={onBook}>
            رزرو نوبت <ArrowLeft size={17} />
          </button>
        </nav>
        <div className="header-actions">
          <a className="header-phone" href="tel:09120000000">
            <Phone size={16} /> 09183252045
          </a>
          <button className="btn btn-primary header-book" onClick={onBook}>
            رزرو نوبت <ArrowLeft size={17} />
          </button>
          <button
            className="menu-toggle"
            aria-label="باز کردن منو"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}

function Footer({ onBook }) {
  return (
    <footer className="footer">
      <div className="container footer-top">
        <div className="footer-brand">
          <Link to="/" className="brand">
            <span className="brand-mark">
              <Droplets size={24} />
            </span>
            <span>
              کارواش<span className="brand-dot">.</span>
              <small>CARE • DETAIL • SHINE</small>
            </span>
          </Link>
          <p>
            تمیزی فقط ظاهر خودرو نیست؛ حس خوب مراقبت از چیزی‌ست که دوستش دارید.
          </p>
          <div className="socials">
            <a href="#" aria-label="اینستاگرام">
              <Instagram />
            </a>
            <a href="#" aria-label="فیسبوک">
              <Facebook />
            </a>
            <a href="#" aria-label="یوتیوب">
              <Youtube />
            </a>
          </div>
        </div>
        <div>
          <h4>دسترسی سریع</h4>
          {navItems.map(([to, label]) => (
            <Link key={to} to={to}>
              {label}
            </Link>
          ))}
        </div>
        <div>
          <h4>خدمات محبوب</h4>
          <Link to="/services">شستشوی VIP</Link>
          <Link to="/services">صفرشویی کابین</Link>
          <Link to="/services">پولیش و احیای رنگ</Link>
          <Link to="/services">واکس بدنه</Link>
        </div>
        <div>
          <h4>با ما در ارتباط باشید</h4>
          <p>
            <MapPin size={16} /> آدرس کارواش شما، شهر شما
          </p>
          <p>
            <Phone size={16} /> 09183252045
          </p>
          <p>
            <Clock3 size={16} /> هر روز ۸ صبح تا ۱۰ شب
          </p>
          <button className="text-link" onClick={onBook}>
            برای رزرو نوبت کلیک کنید <ArrowLeft size={15} />
          </button>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© تمامی حقوق این وب‌سایت محفوظ است.</span>
        <span>
          طراحی‌شده برای تجربه‌ای تمیزتر <Sparkles size={14} />
        </span>
        <Link to="/admin/login">ورود مدیریت</Link>
      </div>
    </footer>
  );
}

function BookingModal({ open, onClose }) {
  const [form, setForm] = useState({
    customer_name: "",
    phone: "",
    reservation_date: "",
    reservation_time: "",
    service_id: "",
    description: "",
  });
  const [state, setState] = useState("idle");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!open) {
      setState("idle");
      setMessage("");
    }
  }, [open]);
  if (!open) return null;
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setState("loading");
    try {
      await apiRequest("/reservations", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setState("success");
      setMessage("درخواست رزرو شما ثبت شد. برای هماهنگی با شما تماس می‌گیریم.");
    } catch {
      setState("error");
      setMessage(
        "در حال حاضر ثبت آنلاین رزرو در دسترس نیست. لطفاً تلفنی با ما تماس بگیرید.",
      );
    }
  }
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="booking-modal">
        <button className="modal-close" onClick={onClose} aria-label="بستن">
          <X />
        </button>
        <div className="modal-kicker">
          <CalendarDays size={17} /> رزرو آنلاین
        </div>
        <h2>نوبت شستشوی خودت رو بگیر</h2>
        <p className="muted">
          فرم رو تکمیل کن تا برای هماهنگی باهات تماس بگیریم.
        </p>
        {state === "success" ? (
          <div className="form-result success">
            <Check size={30} />
            <h3>درخواست ثبت شد</h3>
            <p>{message}</p>
            <button className="btn btn-primary" onClick={onClose}>
              متوجه شدم
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="booking-form">
            <label>
              نام و نام خانوادگی
              <input
                name="customer_name"
                value={form.customer_name}
                onChange={update}
                required
                placeholder="نام شما"
              />
            </label>
            <label>
              شماره تماس
              <input
                name="phone"
                value={form.phone}
                onChange={update}
                required
                inputMode="tel"
                placeholder="09xxxxxxxxx"
              />
            </label>
            <label>
              خدمت موردنظر
              <select
                name="service_id"
                value={form.service_id}
                onChange={update}
              >
                <option value="">انتخاب خدمت (اختیاری)</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-grid">
              <label>
                تاریخ پیشنهادی
                <input
                  type="date"
                  name="reservation_date"
                  value={form.reservation_date}
                  onChange={update}
                  required
                />
              </label>
              <label>
                ساعت پیشنهادی
                <input
                  type="time"
                  name="reservation_time"
                  value={form.reservation_time}
                  onChange={update}
                  required
                />
              </label>
            </div>
            <label>
              توضیحات
              <textarea
                name="description"
                value={form.description}
                onChange={update}
                rows="3"
                placeholder="اگر نکته‌ای هست اینجا بنویس..."
              />
            </label>
            {state === "error" && <p className="form-error">{message}</p>}
            <button
              className="btn btn-primary btn-wide"
              disabled={state === "loading"}
            >
              {state === "loading" ? "در حال ارسال..." : "ثبت درخواست رزرو"}{" "}
              <ArrowLeft size={17} />
            </button>
            <small className="form-note">
              ثبت درخواست به معنی تأیید نهایی نوبت نیست؛ همکاران ما برای هماهنگی
              تماس می‌گیرند.
            </small>
          </form>
        )}
      </div>
    </div>
  );
}

function SectionHeading({ eyebrow, title, text, align = "center" }) {
  return (
    <div className={`section-heading align-${align}`}>
      <span className="eyebrow">
        <i />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function ServiceCard({ service, index }) {
  const Icon = iconMap[service.icon] || Sparkles;
  return (
    <article
      className="service-card reveal"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      <div className="service-image">
        <img src={service.image} alt={service.title} loading="lazy" />
        <span className="service-number">۰{index + 1}</span>
      </div>
      <div className="service-content">
        <div className="service-icon">
          <Icon size={21} />
        </div>
        <span className="service-category">{service.category}</span>
        <h3>{service.title}</h3>
        <p>{service.description}</p>
        <div className="service-meta">
          <span>
            <Clock3 size={15} />
            {service.duration}
          </span>
          <Link to="/contact" aria-label={`اطلاعات ${service.title}`}>
            <ArrowUpLeft size={20} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function Home({ onBook }) {
  const [apiStatus, setApiStatus] = useState("checking");
  useEffect(() => {
    checkApi()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="container hero-inner">
          <div className="hero-copy">
            <span className="hero-tag">
              <span className="pulse-dot" /> مراقبت حرفه‌ای از خودروی شما
            </span>
            <h1>
              درخشش واقعی،
              <br />
              <em>از جزئیات</em> شروع می‌شه.
            </h1>
            <p>
              با خدمات تخصصی شستشو و دیتیلینگ، خودروی شما دوباره حس تازگی و
              زیبایی رو تجربه می‌کنه.
            </p>
            <div className="hero-actions">
              <button className="btn btn-primary btn-lg" onClick={onBook}>
                رزرو نوبت <ArrowLeft size={18} />
              </button>
              <Link className="btn btn-outline btn-lg" to="/services">
                مشاهده خدمات <ArrowUpLeft size={18} />
              </Link>
            </div>
            <div className="hero-proof">
              <div className="avatar-stack">
                <span>م</span>
                <span>ع</span>
                <span>ر</span>
                <span>+</span>
              </div>
              <div>
                <strong>مراقبت با وسواس و دقت</strong>
                <small>رضایت شما، معیار کیفیت ماست</small>
              </div>
              <div className="hero-stars">
                <Star fill="currentColor" size={15} />
                <Star fill="currentColor" size={15} />
                <Star fill="currentColor" size={15} />
                <Star fill="currentColor" size={15} />
                <Star fill="currentColor" size={15} />
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1605164599901-4c4f8b5c8d1b?auto=format&fit=crop&w=1500&q=90"
                alt="خودروی تمیز و براق"
              />
              <div className="image-shade"></div>
              <div className="floating-card">
                <span className="floating-icon">
                  <BadgeCheck size={22} />
                </span>
                <div>
                  <strong>کیفیت در هر مرحله</strong>
                  <small>توجه به کوچک‌ترین جزئیات</small>
                </div>
              </div>
              <div className="hero-vertical">PREMIUM CAR CARE — EST. 2026</div>
            </div>
            <div className="hero-orbit orbit-one"></div>
            <div className="hero-orbit orbit-two"></div>
          </div>
        </div>
        <div className="hero-bottom container">
          <span>01 / 04</span>
          <span className="hero-line"></span>
          <span>SCROLL TO EXPLORE</span>
          <span className={`api-indicator ${apiStatus}`}>
            <i />
            {apiStatus === "online"
              ? "اتصال سرور برقرار است"
              : apiStatus === "offline"
                ? "سرور در دسترس نیست"
                : "بررسی اتصال سرور"}
          </span>
        </div>
      </section>
      <section className="stats-strip">
        <div className="container stats-grid">
          <div>
            <strong>۱۰۰٪</strong>
            <span>توجه به کیفیت</span>
          </div>
          <div>
            <strong>۶+</strong>
            <span>خدمات تخصصی</span>
          </div>
          <div>
            <strong>۷ روز</strong>
            <span>در هفته همراه شما</span>
          </div>
          <div>
            <strong>با عشق</strong>
            <span>مراقبت از خودروی شما</span>
          </div>
        </div>
      </section>
      <section className="section section-services">
        <div className="container">
          <SectionHeading
            eyebrow="خدمات ما"
            title="هر چیزی که خودروی شما نیاز داره"
            text="از یک شستشوی سریع تا مراقبت تخصصی؛ خدمات متنوع با دقت و استاندارد بالا."
          />
          <div className="services-grid">
            {services.slice(0, 3).map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
          <div className="center-action">
            <Link to="/services" className="btn btn-dark">
              مشاهده همه خدمات <ArrowLeft size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="feature-section">
        <div className="container feature-grid">
          <div className="feature-photo">
            <img
              src="https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&w=1200&q=85"
              alt="جزئیات مراقبت از خودرو"
            />
            <div className="feature-stamp">
              <Sparkles size={25} />
              <strong>
                جزئیات،
                <br />
                تفاوت می‌سازند.
              </strong>
            </div>
          </div>
          <div className="feature-copy">
            <span className="eyebrow">
              <i /> چرا ما؟
            </span>
            <h2>
              فقط شستن خودرو نیست؛
              <br />
              <em>مراقبت از ارزششه.</em>
            </h2>
            <p>
              ما باور داریم خودروی شما شایسته بهترین مراقبته. برای همین در هر
              مرحله از مواد مناسب، تجهیزات استاندارد و نیروی باتجربه استفاده
              می‌کنیم.
            </p>
            <div className="feature-points">
              <div>
                <span>
                  <ShieldCheck />
                </span>
                <div>
                  <strong>مواد شوینده استاندارد</strong>
                  <small>مراقبت از رنگ و قطعات خودرو</small>
                </div>
              </div>
              <div>
                <span>
                  <Zap />
                </span>
                <div>
                  <strong>دقت و سرعت در اجرا</strong>
                  <small>کیفیت بالا بدون اتلاف وقت</small>
                </div>
              </div>
              <div>
                <span>
                  <BadgeCheck />
                </span>
                <div>
                  <strong>توجه به جزئیات</strong>
                  <small>نتیجه‌ای که به چشم میاد</small>
                </div>
              </div>
            </div>
            <Link to="/about" className="text-link">
              بیشتر درباره ما <ArrowLeft size={16} />
            </Link>
          </div>
        </div>
      </section>
      <section className="section gallery-preview">
        <div className="container">
          <SectionHeading
            eyebrow="گالری تصاویر"
            title="تمیزی رو از نزدیک ببین"
            text="نگاهی به فضای کار و نتیجه خدمات تخصصی ما."
          />
          <div className="gallery-grid">
            {gallery.slice(0, 4).map((img, i) => (
              <Link
                to="/gallery"
                className={`gallery-tile tile-${i + 1}`}
                key={img}
              >
                <img
                  src={img}
                  alt={`نمونه خدمات کارواش ${i + 1}`}
                  loading="lazy"
                />
                <span>
                  مشاهده گالری <ArrowUpLeft size={17} />
                </span>
              </Link>
            ))}
          </div>
          <div className="center-action">
            <Link to="/gallery" className="btn btn-outline-dark">
              دیدن همه تصاویر <ArrowLeft size={17} />
            </Link>
          </div>
        </div>
      </section>
      <section className="testimonial-section">
        <div className="container">
          <SectionHeading
            eyebrow="تجربه مشتریان"
            title="اعتماد شما، انگیزه ماست"
            text="مهم‌ترین بخش کار ما، رضایت کسانیه که خودروهاشون رو به ما می‌سپارن."
          />
          <div className="testimonial-grid">
            {testimonials.map((t, i) => (
              <article className="testimonial-card" key={t.name}>
                <div className="quote-mark">“</div>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} size={14} fill="currentColor" />
                  ))}
                </div>
                <p>{t.text}</p>
                <div className="testimonial-person">
                  <span>{t.name[0]}</span>
                  <div>
                    <strong>{t.name}</strong>
                    <small>{t.role}</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <CallToAction onBook={onBook} />
    </>
  );
}

function CallToAction({ onBook }) {
  return (
    <section className="cta-wrap">
      <div className="container">
        <div className="cta">
          <div>
            <span className="eyebrow">
              <i /> وقتشه بدرخشه
            </span>
            <h2>
              خودروی شما آماده یه
              <br />
              تجربه تازه‌ست؟
            </h2>
            <p>همین حالا نوبتت رو رزرو کن.</p>
          </div>
          <button className="btn btn-primary btn-lg" onClick={onBook}>
            رزرو نوبت <ArrowLeft size={18} />
          </button>
          <div className="cta-watermark">
            <Droplets />
          </div>
        </div>
      </div>
    </section>
  );
}

function PageHero({ eyebrow, title, description }) {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="eyebrow">
          <i />
          {eyebrow}
        </span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="breadcrumbs">
          <Link to="/">خانه</Link>
          <span>/</span>
          <span>{eyebrow}</span>
        </div>
      </div>
    </section>
  );
}

function ServicesPage({ onBook }) {
  return (
    <>
      <PageHero
        eyebrow="خدمات ما"
        title={
          <>
            مراقبت کامل،
            <br />
            <em>از ابتدا تا انتها.</em>
          </>
        }
        description="برای هر نیاز خودرو، یک راهکار حرفه‌ای و دقیق داریم."
      />
      <section className="section">
        <div className="container">
          <div className="services-grid services-grid-full">
            {services.map((s, i) => (
              <ServiceCard key={s.id} service={s} index={i} />
            ))}
          </div>
          <div className="service-note">
            <div>
              <Sparkles />
              <strong>برای انتخاب خدمت مناسب مطمئن نیستی؟</strong>
              <span>با ما تماس بگیر تا راهنماییت کنیم.</span>
            </div>
            <button className="btn btn-primary" onClick={onBook}>
              درخواست مشاوره <ArrowLeft size={17} />
            </button>
          </div>
        </div>
      </section>
      <CallToAction onBook={onBook} />
    </>
  );
}

function AboutPage({ onBook }) {
  return (
    <>
      <PageHero
        eyebrow="درباره ما"
        title={
          <>
            ما عاشق درخششیم؛
            <br />
            <em>در هر جزئیات.</em>
          </>
        }
        description="داستان ما از یک باور ساده شروع شد: هر خودرو شایسته مراقبت درست است."
      />
      <section className="section">
        <div className="container about-layout">
          <div className="about-image">
            <img
              src="https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?auto=format&fit=crop&w=1200&q=85"
              alt="تجهیزات تخصصی کارواش"
            />
          </div>
          <div className="about-copy">
            <span className="eyebrow">
              <i /> داستان ما
            </span>
            <h2>
              کیفیت اتفاقی نیست؛
              <br />
              <em>انتخاب هر روز ماست.</em>
            </h2>
            <p>
              ما اینجا هستیم تا تجربه‌ای فراتر از یک شستشوی معمولی ارائه بدیم.
              از انتخاب مواد شوینده تا آخرین مرحله خشک‌کردن، همه‌چیز با دقت
              انجام می‌شه.
            </p>
            <p>
              هدف ما ساختن رابطه‌ای بلندمدت با مشتریانه؛ رابطه‌ای بر پایه
              اعتماد، کیفیت و احترام به زمان شما.
            </p>
            <button className="btn btn-primary" onClick={onBook}>
              ما رو امتحان کن <ArrowLeft size={17} />
            </button>
          </div>
        </div>
      </section>
      <section className="stats-strip">
        <div className="container stats-grid">
          <div>
            <strong>دقت</strong>
            <span>در تمام مراحل</span>
          </div>
          <div>
            <strong>تعهد</strong>
            <span>به کیفیت</span>
          </div>
          <div>
            <strong>احترام</strong>
            <span>به زمان شما</span>
          </div>
          <div>
            <strong>اعتماد</strong>
            <span>سرمایه ما</span>
          </div>
        </div>
      </section>
      <CallToAction onBook={onBook} />
    </>
  );
}

function GalleryPage() {
  const [active, setActive] = useState("همه");
  const [selected, setSelected] = useState(null);
  return (
    <>
      <PageHero
        eyebrow="گالری"
        title={
          <>
            نتیجه کار،
            <br />
            <em>بهترین معرفی ماست.</em>
          </>
        }
        description="نمونه‌هایی از مراقبت و رسیدگی به خودروها."
      />
      <section className="section">
        <div className="container">
          <div className="gallery-filter">
            {["همه", "شستشو", "دیتیلینگ", "فضای کار"].map((x) => (
              <button
                className={active === x ? "active" : ""}
                key={x}
                onClick={() => setActive(x)}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="gallery-grid gallery-full">
            {gallery.map((img, i) => (
              <button
                className={`gallery-tile tile-${(i % 4) + 1}`}
                key={img}
                onClick={() => setSelected(img)}
              >
                <img src={img} alt={`تصویر گالری ${i + 1}`} loading="lazy" />
                <span>
                  مشاهده تصویر <Eye size={17} />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
      {selected && (
        <div className="lightbox" onClick={() => setSelected(null)}>
          <button aria-label="بستن">
            <X />
          </button>
          <img src={selected} alt="نمای بزرگ تصویر" />
        </div>
      )}
    </>
  );
}

function ContactPage({ onBook }) {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    subject: "",
    message: "",
  });
  async function submit(e) {
    e.preventDefault();
    try {
      await apiRequest("/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSent(true);
    } catch {
      setSent(false);
      alert(
        "ارسال آنلاین پیام در حال حاضر فعال نیست. لطفاً تلفنی تماس بگیرید.",
      );
    }
  }
  return (
    <>
      <PageHero
        eyebrow="تماس با ما"
        title={
          <>
            برای شروع یک تجربه
            <br />
            <em>تمیزتر، کنار شماییم.</em>
          </>
        }
        description="سؤال، پیشنهاد یا درخواستی داری؟ خوشحال می‌شیم صدات رو بشنویم."
      />
      <section className="section">
        <div className="container contact-layout">
          <div className="contact-info">
            <span className="eyebrow">
              <i /> راه‌های ارتباطی
            </span>
            <h2>در تماس باشیم.</h2>
            <p>
              برای مشاوره خدمات یا هماهنگی نوبت از راه‌های زیر با ما در ارتباط
              باش.
            </p>
            <div className="contact-method">
              <span>
                <Phone />
              </span>
              <div>
                <small>شماره تماس</small>
                <strong>۰۹۱۲ ۰۰۰ ۰۰۰۰</strong>
              </div>
            </div>
            <div className="contact-method">
              <span>
                <MapPin />
              </span>
              <div>
                <small>آدرس</small>
                <strong>آدرس کارواش شما، شهر شما</strong>
              </div>
            </div>
            <div className="contact-method">
              <span>
                <Clock3 />
              </span>
              <div>
                <small>ساعات کاری</small>
                <strong>هر روز، ۸ صبح تا ۱۰ شب</strong>
              </div>
            </div>
            <button className="btn btn-outline-dark" onClick={onBook}>
              رزرو آنلاین نوبت <ArrowLeft size={17} />
            </button>
          </div>
          <form className="contact-form" onSubmit={submit}>
            <h3>پیامت رو برامون بنویس</h3>
            <p className="muted">در اولین فرصت پاسخ‌گوی شما هستیم.</p>
            {sent ? (
              <div className="form-result success">
                <Check />
                <strong>پیام شما ثبت شد.</strong>
              </div>
            ) : (
              <>
                <label>
                  نام و نام خانوادگی
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </label>
                <label>
                  شماره تماس
                  <input
                    required
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </label>
                <label>
                  موضوع
                  <input
                    value={form.subject}
                    onChange={(e) =>
                      setForm({ ...form, subject: e.target.value })
                    }
                  />
                </label>
                <label>
                  پیام
                  <textarea
                    required
                    rows="4"
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                  />
                </label>
                <button className="btn btn-primary btn-wide">
                  ارسال پیام <Send size={17} />
                </button>
              </>
            )}
          </form>
        </div>
      </section>
    </>
  );
}

const adminLinks = [
  [LayoutDashboard, "نمای کلی", "/admin"],
  [ClipboardList, "مدیریت رزروها", "/admin/reservations"],
  [Sparkles, "مدیریت خدمات", "/admin/services"],
  [Images, "مدیریت گالری", "/admin/gallery"],
  [Wallet, "درآمد و هزینه‌ها", "/admin/finance"],
  [TrendingUp, "گزارش‌های مالی", "/admin/reports"],
  [Users, "مدیران", "/admin/users"],
  [Settings, "تنظیمات سایت", "/admin/settings"],
];

function AdminLayout({ children }) {
  const navigate = useNavigate();
  const [sideOpen, setSideOpen] = useState(false);
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${sideOpen ? "open" : ""}`}>
        <Link to="/" className="admin-brand">
          <span className="brand-mark">
            <Droplets />
          </span>
          <span>
            کارواش<span className="brand-dot">.</span>
            <small>پنل مدیریت</small>
          </span>
        </Link>
        <div className="admin-profile">
          <div className="admin-avatar">م</div>
          <div>
            <strong>مدیر سیستم</strong>
            <small>مدیر کل</small>
          </div>
          <span className="online-dot" />
        </div>
        <nav>
          {adminLinks.map(([Icon, label, to]) => (
            <NavLink
              end={to === "/admin"}
              key={to}
              to={to}
              onClick={() => setSideOpen(false)}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <button
          className="admin-logout"
          onClick={() => navigate("/admin/login")}
        >
          <LogOut size={18} /> خروج از پنل
        </button>
        <div className="sidebar-foot">
          CARWASH MANAGEMENT <span>نسخه ۱.۰.۰</span>
        </div>
      </aside>
      {sideOpen && (
        <div className="admin-overlay" onClick={() => setSideOpen(false)} />
      )}
      <main className="admin-main">
        <header className="admin-topbar">
          <button
            className="menu-toggle admin-menu"
            onClick={() => setSideOpen(!sideOpen)}
          >
            <Menu />
          </button>
          <div>
            <strong>پنل مدیریت</strong>
            <small>خوش آمدید، روز خوبی داشته باشید.</small>
          </div>
          <div className="admin-top-actions">
            <button className="icon-btn">
              <Bell size={19} />
              <i />
            </button>
            <span className="admin-top-avatar">م</span>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}

function AdminOverview() {
  const [api, setApi] = useState("در حال بررسی");
  useEffect(() => {
    checkApi()
      .then(() => setApi("متصل"))
      .catch(() => setApi("قطع"));
  }, []);
  const cards = [
    [Wallet, "درآمد امروز", "۰ تومان", "+۰٪ نسبت به دیروز"],
    [ClipboardList, "رزروهای امروز", "۰", "در انتظار بررسی"],
    [CarFront, "تعداد شستشو", "۰", "در این ماه"],
    [TrendingUp, "سود خالص", "۰ تومان", "در این ماه"],
  ];
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">
            <i /> داشبورد
          </span>
          <h1>نمای کلی</h1>
          <p>خلاصه‌ای از وضعیت فعالیت کارواش</p>
        </div>
        <span className="admin-date">
          <CalendarDays size={16} /> امروز
        </span>
      </div>
      <div className="admin-stat-grid">
        {cards.map(([Icon, title, value, note]) => (
          <div className="admin-stat-card" key={title}>
            <span>
              <Icon />
            </span>
            <small>{title}</small>
            <strong>{value}</strong>
            <em>{note}</em>
          </div>
        ))}
      </div>
      <div className="admin-panels">
        <section className="admin-panel chart-panel">
          <div className="panel-heading">
            <div>
              <h3>گزارش درآمد</h3>
              <p>نمایش اطلاعات پس از ثبت تراکنش‌ها</p>
            </div>
            <select>
              <option>۷ روز اخیر</option>
              <option>۳۰ روز اخیر</option>
            </select>
          </div>
          <div className="empty-chart">
            <div className="chart-bars">
              {[25, 42, 34, 60, 46, 78, 54, 90, 65, 45, 72, 55].map((h, i) => (
                <i key={i} style={{ height: `${h}%` }} />
              ))}
            </div>
            <div className="chart-labels">
              <span>شنبه</span>
              <span>دوشنبه</span>
              <span>چهارشنبه</span>
              <span>جمعه</span>
            </div>
          </div>
        </section>
        <section className="admin-panel quick-panel">
          <div className="panel-heading">
            <div>
              <h3>وضعیت سیستم</h3>
              <p>وضعیت ارتباط با سرویس‌ها</p>
            </div>
            <span className={`status-pill ${api === "متصل" ? "good" : "bad"}`}>
              {api}
            </span>
          </div>
          <div className="system-row">
            <span>
              <i className="system-dot" /> API بک‌اند
            </span>
            <strong>{api}</strong>
          </div>
          <div className="system-row">
            <span>
              <i className="system-dot good-dot" /> رابط کاربری
            </span>
            <strong>فعال</strong>
          </div>
          <div className="quick-tip">
            <CircleHelp size={18} />
            <p>
              برای نمایش آمار واقعی، ابتدا اطلاعات رزرو، درآمد و هزینه را در
              سامانه ثبت کنید.
            </p>
          </div>
        </section>
      </div>
      <section className="admin-panel recent-panel">
        <div className="panel-heading">
          <div>
            <h3>آخرین رزروها</h3>
            <p>درخواست‌های اخیر مشتریان</p>
          </div>
          <Link to="/admin/reservations">
            مشاهده همه <ArrowLeft size={15} />
          </Link>
        </div>
        <div className="admin-empty">
          <CalendarDays size={30} />
          <strong>هنوز رزروی ثبت نشده</strong>
          <span>درخواست‌های رزرو مشتریان در این بخش نمایش داده می‌شوند.</span>
        </div>
      </section>
    </>
  );
}

function AdminPlaceholder({ title, description }) {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="eyebrow">
            <i /> مدیریت سایت
          </span>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <button className="btn btn-primary">
          <Plus size={17} /> افزودن مورد جدید
        </button>
      </div>
      <section className="admin-panel admin-placeholder">
        <div className="placeholder-icon">
          <Settings size={28} />
        </div>
        <h3>بخش {title}</h3>
        <p>
          ساختار این بخش آماده است؛ پس از تکمیل API بک‌اند، اطلاعات واقعی در این
          قسمت مدیریت می‌شوند.
        </p>
      </section>
    </>
  );
}

function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    setError("احراز هویت هنوز به API ورود مدیر متصل نشده است.");
  }
  return (
    <div className="login-page">
      <Link to="/" className="login-back">
        <ArrowLeft /> بازگشت به سایت
      </Link>
      <div className="login-card">
        <div className="brand-mark">
          <Droplets />
        </div>
        <span className="eyebrow">
          <i /> پنل مدیریت
        </span>
        <h1>خوش اومدی!</h1>
        <p>برای ورود، اطلاعات حساب مدیریت رو وارد کن.</p>
        <form onSubmit={submit}>
          <label>
            نام کاربری
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="نام کاربری"
            />
          </label>
          <label>
            رمز عبور
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="رمز عبور"
            />
          </label>
          {error && <p className="form-error">{error}</p>}
          <button className="btn btn-primary btn-wide">
            ورود به پنل <ArrowLeft size={17} />
          </button>
        </form>
        <small>
          برای فعال شدن ورود، ابتدا API احراز هویت مدیران باید پیاده‌سازی شود.
        </small>
      </div>
    </div>
  );
}

function AdminRouter() {
  return (
    <AdminLayout>
      <Routes>
        <Route path="/admin" element={<AdminOverview />} />
        <Route
          path="/admin/reservations"
          element={
            <AdminPlaceholder
              title="رزروها"
              description="بررسی، تأیید و مدیریت درخواست‌های مشتریان."
            />
          }
        />
        <Route
          path="/admin/services"
          element={
            <AdminPlaceholder
              title="خدمات"
              description="مدیریت خدمات قابل نمایش در وب‌سایت."
            />
          }
        />
        <Route
          path="/admin/gallery"
          element={
            <AdminPlaceholder
              title="گالری تصاویر"
              description="مدیریت تصاویر و نمونه‌کارهای کارواش."
            />
          }
        />
        <Route
          path="/admin/finance"
          element={
            <AdminPlaceholder
              title="درآمد و هزینه‌ها"
              description="ثبت درآمد روزانه و هزینه‌های مجموعه."
            />
          }
        />
        <Route
          path="/admin/reports"
          element={
            <AdminPlaceholder
              title="گزارش‌های مالی"
              description="گزارش درآمد، هزینه و سود در بازه‌های زمانی."
            />
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminPlaceholder
              title="مدیران"
              description="مدیریت حساب‌های کاربری و سطح دسترسی."
            />
          }
        />
        <Route
          path="/admin/settings"
          element={
            <AdminPlaceholder
              title="تنظیمات سایت"
              description="اطلاعات تماس و تنظیمات عمومی وب‌سایت."
            />
          }
        />
      </Routes>
    </AdminLayout>
  );
}

export default function App() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const location = useLocation();
  const isAdmin =
    location.pathname.startsWith("/admin") &&
    location.pathname !== "/admin/login";
  return (
    <>
      <ScrollToTop />
      {location.pathname === "/admin/login" ? (
        <AdminLogin />
      ) : isAdmin ? (
        <AdminRouter />
      ) : (
        <>
          <Header onBook={() => setBookingOpen(true)} />
          <main>
            <Routes>
              <Route
                path="/"
                element={<Home onBook={() => setBookingOpen(true)} />}
              />
              <Route
                path="/services"
                element={<ServicesPage onBook={() => setBookingOpen(true)} />}
              />
              <Route
                path="/about"
                element={<AboutPage onBook={() => setBookingOpen(true)} />}
              />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route
                path="/contact"
                element={<ContactPage onBook={() => setBookingOpen(true)} />}
              />
              <Route
                path="*"
                element={
                  <PageHero
                    eyebrow="۴۰۴"
                    title="صفحه پیدا نشد"
                    description="صفحه‌ای که دنبالش هستید وجود ندارد."
                  />
                }
              />
            </Routes>
          </main>
          <Footer onBook={() => setBookingOpen(true)} />
        </>
      )}
      <BookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} />
      <a
        className="floating-call"
        href="tel:09120000000"
        aria-label="تماس با ما"
      >
        <Phone size={20} />
      </a>
    </>
  );
}
