import { useEffect, useRef, useState } from "react";
import {
  Link,
  Navigate,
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
  Trash2,
  Pencil,
} from "lucide-react";
import { apiRequest, checkApi, getAdminToken, setAdminToken, UNAUTHORIZED_EVENT } from "./services/api";
import { services, testimonials } from "./data";
import { useServices, useGallery, useSiteInfo, phoneHref, imageUrl, slotUrl } from "./siteData";
import AdminGallery, { ImagePicker } from "./AdminGallery";
import JalaliDateInput from "./JalaliDateInput";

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
  const info = useSiteInfo();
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
          <a className="header-phone" href={phoneHref(info.phone)}>
            <Phone size={16} /> {info.phone}
          </a>
          <Link className="header-admin" to="/admin" aria-label="ورود به پنل مدیریت" title="پنل مدیریت">
            <LayoutDashboard size={17} />
            <span>پنل مدیریت</span>
          </Link>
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
  const info = useSiteInfo();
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
            <MapPin size={16} /> {info.address}
          </p>
          <p>
            <Phone size={16} /> {info.phone}
          </p>
          <p>
            <Clock3 size={16} /> {info.working_hours}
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
      await apiRequest("/api/reservations", {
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
        <img src={imageUrl(service.image)} alt={service.title} loading="lazy" />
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
  const siteServices = useServices();
  const gallery = useGallery();
  const info = useSiteInfo();
  const [apiStatus, setApiStatus] = useState("checking");
  useEffect(() => {
    checkApi()
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);
  return (
    <>
      <section className="hero">
        <div
          className="hero-bg"
          style={info.image_hero_bg ? { backgroundImage: `linear-gradient(90deg, #101411 0%, #101411e8 35%, #10141138 100%), url("${slotUrl(info, "image_hero_bg")}")` } : undefined}
        ></div>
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
                src={slotUrl(info, "image_hero")}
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
            {siteServices.slice(0, 3).map((s, i) => (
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
              src={slotUrl(info, "image_feature")}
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
  const siteServices = useServices();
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
            {siteServices.map((s, i) => (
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
  const info = useSiteInfo();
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
              src={slotUrl(info, "image_about")}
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
  const gallery = useGallery();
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
  const info = useSiteInfo();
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
      await apiRequest("/api/contact", {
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
                <strong dir="ltr">{info.phone}</strong>
              </div>
            </div>
            <div className="contact-method">
              <span>
                <MapPin />
              </span>
              <div>
                <small>آدرس</small>
                <strong>{info.address}</strong>
              </div>
            </div>
            <div className="contact-method">
              <span>
                <Clock3 />
              </span>
              <div>
                <small>ساعات کاری</small>
                <strong>{info.working_hours}</strong>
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
  [ClipboardList, "رزروها (نمایشی)", "/admin/reservations"],
  [Sparkles, "مدیریت خدمات", "/admin/services"],
  [Images, "مدیریت گالری", "/admin/gallery"],
  [Wallet, "درآمد و هزینه‌ها", "/admin/finance"],
  [TrendingUp, "گزارش‌های مالی", "/admin/reports"],
  [Users, "مدیران", "/admin/users"],
  [Settings, "تنظیمات سایت", "/admin/settings"],
];

function AdminLayout({ user, children }) {
  const navigate = useNavigate();
  const [sideOpen, setSideOpen] = useState(false);
  const initial = (user.name || "م").trim().charAt(0);
  const isSuper = user.role === "super_admin";
  useEffect(() => {
    if (!sideOpen) return;
    const onKey = (e) => e.key === "Escape" && setSideOpen(false);
    const wide = window.matchMedia("(min-width: 801px)");
    const onWide = (e) => e.matches && setSideOpen(false);
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
      document.body.style.overflow = "";
    };
  }, [sideOpen]);
  return (
    <div className="admin-shell">
      <aside id="admin-menu" className={`admin-sidebar ${sideOpen ? "open" : ""}`}>
        <button type="button" className="admin-close" aria-label="بستن منو" onClick={() => setSideOpen(false)}>
          <X size={18} />
        </button>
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
          <div className="admin-avatar">{initial}</div>
          <div>
            <strong>{user.name}</strong>
            <small>{isSuper ? "مدیر کل" : "مدیر"}</small>
          </div>
          <span className="online-dot" />
        </div>
        <nav>
          {adminLinks.filter(([, , to]) => isSuper || to !== "/admin/users").map(([Icon, label, to]) => (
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
          onClick={async () => {
            try { await apiRequest("/api/auth/logout", { method: "POST" }); } catch { /* خروج محلی در هر حال انجام می‌شود */ }
            setAdminToken(null);
            localStorage.removeItem("carwash_admin_user");
            navigate("/admin/login");
          }}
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
            type="button"
            className="menu-toggle admin-menu"
            aria-label="باز کردن منوی مدیریت"
            aria-expanded={sideOpen}
            aria-controls="admin-menu"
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
            <span className="admin-top-avatar">{initial}</span>
          </div>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}

function money(value) {
  return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}
function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function jalaliDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", { year:"numeric", month:"2-digit", day:"2-digit" }).format(date);
}
function isoDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
const persianParts = new Intl.DateTimeFormat("en-US-u-ca-persian", { month:"numeric", day:"numeric" });
// اولین روز ماه یا سال شمسی جاری (به‌صورت تاریخ میلادی)
function jalaliStart(unit) {
  const d = new Date();
  d.setHours(12,0,0,0);
  for (;;) {
    const parts = Object.fromEntries(persianParts.formatToParts(d).map(p=>[p.type,p.value]));
    if (Number(parts.day) === 1 && (unit === "month" || Number(parts.month) === 1)) return d;
    d.setDate(d.getDate()-1);
  }
}
function rangeFor(period) {
  const end = new Date();
  let start = new Date(end);
  if (period === "week") start.setDate(end.getDate()-6);
  if (period === "month" || period === "year") start = jalaliStart(period);
  return { from:isoDate(start), to:isoDate(end) };
}
// ارقام فارسی و عربی و جداکننده هزارگان را به عدد لاتین تبدیل می‌کند.
function digitsOnly(value) {
  return String(value)
    .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[^0-9]/g, "")
    .slice(0, 15);
}
function rangeError({ from, to }) {
  if (!from || !to) return "هر دو تاریخ بازه را وارد کنید.";
  if (from > to) return "«از تاریخ» نباید بعد از «تا تاریخ» باشد.";
  return "";
}

function AdminOverview({ isSuper }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest(`/api/dashboard?today=${todayISO()}&month_start=${rangeFor("month").from}`).then(r => setStats(r.data)).catch(e => setError(e.message));
  }, []);
  const cards = [
    [Wallet, "درآمد امروز", money(stats?.today_revenue)],
    [TrendingUp, "هزینه امروز", money(stats?.today_expenses)],
    [CarFront, "سود امروز", money(stats?.today_profit)],
    [CalendarDays, "سود خالص ماه", money(stats?.month_profit)],
  ];
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow"><i /> داشبورد مالی</span><h1>نمای کلی</h1><p>خلاصه وضعیت درآمد، هزینه و سود مجموعه</p></div><span className="admin-date"><CalendarDays size={16}/>{jalaliDate(todayISO())}</span></div>
    {error && <p className="form-error">{error}</p>}
    <div className="admin-stat-grid">{cards.map(([Icon,title,value])=><div className="admin-stat-card" key={title}><span><Icon/></span><small>{title}</small><strong>{stats ? value : error ? "—" : "..."}</strong><em>بر اساس اطلاعات ثبت‌شده</em></div>)}</div>
    <div className="admin-panels">
      <section className="admin-panel chart-panel"><div className="panel-heading"><div><h3>عملکرد مالی ماه جاری</h3><p>جمع مبالغ ثبت‌شده از ابتدای ماه</p></div></div>
        <div className="finance-progress-row"><span>درآمد</span><strong>{stats ? money(stats.month_revenue) : "—"}</strong></div>
        <div className="finance-progress-row"><span>هزینه</span><strong>{stats ? money(stats.month_expenses) : "—"}</strong></div>
        <div className="finance-progress-row profit"><span>سود خالص</span><strong>{stats ? money(stats.month_profit) : "—"}</strong></div>
      </section>
      <section className="admin-panel quick-panel"><div className="panel-heading"><div><h3>دسترسی سریع</h3><p>ثبت و بررسی امور مالی</p></div></div>
        <div className="finance-shortcuts"><Link to="/admin/finance"><Plus/> ثبت درآمد یا هزینه</Link><Link to="/admin/reports"><TrendingUp/> مشاهده گزارش‌های مالی</Link>{isSuper && <Link to="/admin/users"><Users/> مدیریت مدیران</Link>}</div>
      </section>
    </div>
    <section className="admin-panel recent-panel"><div className="panel-heading"><div><h3>بخش رزروها</h3><p>این بخش فعلاً صرفاً نمایشی است.</p></div><Link to="/admin/reservations">مشاهده بخش <ArrowLeft size={15}/></Link></div><div className="admin-empty"><CalendarDays size={30}/><strong>مدیریت رزروها غیرفعال است</strong><span>تمرکز پنل در حال حاضر بر حسابداری و امور مالی است.</span></div></section>
  </>;
}

function AdminFinance() {
  const emptyIncome=()=>({entry_date:todayISO(),amount:"",wash_count:"1",description:""});
  const emptyExpense=()=>({expense_date:todayISO(),amount:"",category_id:"",description:""});
  const [data,setData]=useState({revenue:[],expenses:[],categories:[]});
  const [range,setRange]=useState(()=>rangeFor("month"));
  const [tab,setTab]=useState("revenue");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [error,setError]=useState("");
  const [loadError,setLoadError]=useState("");
  const [notice,setNotice]=useState("");
  const [categoryName,setCategoryName]=useState("");
  const [income,setIncome]=useState(emptyIncome);
  const [expense,setExpense]=useState(emptyExpense);
  const [editing,setEditing]=useState(null);
  const request=useRef(0);
  const formRef=useRef(null);
  async function load(current=range){
    const id=++request.current;
    const invalid=rangeError(current);
    if(invalid){setLoadError(invalid);setData(d=>({...d,revenue:[],expenses:[]}));setLoading(false);return;}
    setLoading(true);setLoadError("");
    try{const r=await apiRequest(`/api/finance?from=${current.from}&to=${current.to}`);if(id===request.current)setData(r.data);}
    catch(e){if(id===request.current){setLoadError(e.message);setData(d=>({...d,revenue:[],expenses:[]}));}}
    finally{if(id===request.current)setLoading(false);}
  }
  useEffect(()=>{load(range);},[range]); // eslint-disable-line react-hooks/exhaustive-deps
  const rangeRef=useRef(range);
  rangeRef.current=range;
  function cancelEdit(){setEditing(null);setIncome(emptyIncome());setExpense(emptyExpense());}
  function chooseTab(value){if(editing)cancelEdit();setTab(value);setError("");setNotice("");}
  function startEdit(type,x){
    setError("");setNotice("");setEditing({type,id:x.id});setTab(type);
    if(type==="revenue")setIncome({entry_date:x.entry_date,amount:String(x.amount),wash_count:String(x.wash_count),description:x.description||""});
    else setExpense({expense_date:x.expense_date,amount:String(x.amount),category_id:x.category_id?String(x.category_id):"",description:x.description||""});
    formRef.current?.scrollIntoView({behavior:"smooth",block:"start"});
  }
  async function save(type,path,body,date,label){
    const editId=editing?.type===type?editing.id:null;
    setSaving(true);setError("");setNotice("");
    try{
      await apiRequest(editId?`${path}/${editId}`:path,{method:editId?"PUT":"POST",body:JSON.stringify(body)});
      if(editId)cancelEdit();
      else if(type==="revenue")setIncome(f=>({...f,amount:"",wash_count:"1",description:""}));
      else setExpense(f=>({...f,amount:"",description:""}));
      const {from,to}=rangeRef.current;
      setNotice(`${label} با موفقیت ${editId?"ویرایش":"ثبت"} شد.${date<from||date>to?" تاریخ آن خارج از بازه انتخاب‌شده است و در فهرست پایین دیده نمی‌شود.":""}`);
      await load(rangeRef.current);
    }catch(e){setError(e.message);}finally{setSaving(false);}
  }
  function submitIncome(e){e.preventDefault();save("revenue","/api/revenue",{...income,amount:Number(income.amount),wash_count:Number(income.wash_count)},income.entry_date,"درآمد");}
  function submitExpense(e){e.preventDefault();save("expense","/api/expenses",{...expense,amount:Number(expense.amount)},expense.expense_date,"هزینه");}
  async function remove(type,x){
    const title=type==="revenue"?"درآمد":"هزینه";
    if(!window.confirm(`${title} به مبلغ ${money(x.amount)} برای همیشه حذف شود؟`))return;
    setError("");setNotice("");
    try{
      await apiRequest(`/api/${type==="revenue"?"revenue":"expenses"}/${x.id}`,{method:"DELETE"});
      if(editing?.type===type&&editing.id===x.id)cancelEdit();
      setNotice(`${title} حذف شد.`);await load(rangeRef.current);
    }catch(e){setError(e.message);}
  }
  async function addCategory(e){e.preventDefault();if(!categoryName.trim())return;setSaving(true);setError("");setNotice("");try{const r=await apiRequest("/api/expense-categories",{method:"POST",body:JSON.stringify({name:categoryName.trim()})});setCategoryName("");setExpense(f=>({...f,category_id:String(r.id)}));setNotice("دسته‌بندی اضافه شد.");await load(rangeRef.current);}catch(e){setError(e.message);}finally{setSaving(false);}}
  const rowActions=(type,x)=><td className="row-actions"><button type="button" className="table-action" disabled={saving} onClick={()=>startEdit(type,x)}><Pencil size={15}/> ویرایش</button><button type="button" className="table-action danger" disabled={saving} onClick={()=>remove(type,x)}><Trash2 size={15}/> حذف</button></td>;
  const totalRevenue=data.revenue.reduce((n,x)=>n+Number(x.amount||0),0);
  const totalExpenses=data.expenses.reduce((n,x)=>n+Number(x.amount||0),0);
  return <>
    <div className="admin-page-heading"><div><span className="eyebrow"><i/> حسابداری</span><h1>درآمد و هزینه‌ها</h1><p>ثبت تراکنش‌ها و مشاهده گردش مالی کارواش</p></div><span className="admin-date"><CalendarDays size={16}/>{jalaliDate(todayISO())}</span></div>
    {error&&<p className="form-error" role="alert">{error}</p>}{loadError&&<p className="form-error" role="alert">{loadError} <button type="button" className="table-action" onClick={()=>load()}>تلاش دوباره</button></p>}{notice&&<p className="form-success" role="status">{notice}</p>}
    <div className="admin-stat-grid finance-summary"><div className="admin-stat-card"><span><Wallet/></span><small>مجموع درآمد این بازه</small><strong>{loading?"...":loadError?"—":money(totalRevenue)}</strong></div><div className="admin-stat-card"><span><TrendingUp/></span><small>مجموع هزینه این بازه</small><strong>{loading?"...":loadError?"—":money(totalExpenses)}</strong></div><div className="admin-stat-card"><span><BadgeCheck/></span><small>سود خالص</small><strong>{loading?"...":loadError?"—":money(totalRevenue-totalExpenses)}</strong></div></div>
    <section className="admin-panel finance-filter"><div className="panel-heading"><div><h3>بازه زمانی</h3><p>تاریخ‌ها را به شمسی انتخاب کنید.</p></div></div><div className="finance-date-fields"><JalaliDateInput label="از تاریخ" value={range.from} onChange={v=>setRange(r=>({...r,from:v}))}/><JalaliDateInput label="تا تاریخ" value={range.to} onChange={v=>setRange(r=>({...r,to:v}))}/></div></section>
    <div className="finance-tabs"><button className={tab==="revenue"?"active":""} onClick={()=>chooseTab("revenue")}>ثبت درآمد</button><button className={tab==="expense"?"active":""} onClick={()=>chooseTab("expense")}>ثبت هزینه</button></div>
    <section className="admin-panel finance-form-panel" ref={formRef}>
      {tab==="revenue"?<><div className="panel-heading"><div><h3>{editing?"ویرایش درآمد":"ثبت درآمد جدید"}</h3><p>برای ثبت هر نوبت یا درآمد گروهی از این فرم استفاده کنید.</p></div></div><form className="admin-form-grid" onSubmit={submitIncome}>
        <JalaliDateInput label="تاریخ درآمد" value={income.entry_date} onChange={v=>setIncome(f=>({...f,entry_date:v}))}/>
        <label>مبلغ دریافتی (تومان)<input type="text" inputMode="numeric" dir="ltr" required pattern="0*[1-9][0-9]*" title="عددی بزرگ‌تر از صفر وارد کنید" value={income.amount} onChange={e=>setIncome({...income,amount:digitsOnly(e.target.value)})} placeholder="مثلاً 250000"/>{income.amount&&<small>{money(income.amount)}</small>}</label>
        <label>تعداد خودرو / شستشو<input type="text" inputMode="numeric" dir="ltr" required pattern="0*[1-9][0-9]*" title="عددی بزرگ‌تر از صفر وارد کنید" value={income.wash_count} onChange={e=>setIncome({...income,wash_count:digitsOnly(e.target.value)})}/></label>
        <label className="wide-field">توضیحات<textarea rows="2" value={income.description} onChange={e=>setIncome({...income,description:e.target.value})} placeholder="مثلاً درآمد شستشوی گروهی یا توضیحات دیگر"/></label>
        <button className="btn btn-primary" disabled={saving}>{saving?"در حال ثبت...":editing?"ذخیره تغییرات":"ثبت درآمد"} <Plus size={17}/></button>{editing&&<button type="button" className="btn btn-outline-dark" onClick={cancelEdit}>انصراف</button>}
      </form></>:<><div className="panel-heading"><div><h3>{editing?"ویرایش هزینه":"ثبت هزینه جدید"}</h3><p>هزینه‌های روزانه و جاری مجموعه را ثبت کنید.</p></div></div><form className="admin-form-grid" onSubmit={submitExpense}>
        <JalaliDateInput label="تاریخ هزینه" value={expense.expense_date} onChange={v=>setExpense(f=>({...f,expense_date:v}))}/>
        <label>مبلغ هزینه (تومان)<input type="text" inputMode="numeric" dir="ltr" required pattern="0*[1-9][0-9]*" title="عددی بزرگ‌تر از صفر وارد کنید" value={expense.amount} onChange={e=>setExpense({...expense,amount:digitsOnly(e.target.value)})} placeholder="مثلاً 500000"/>{expense.amount&&<small>{money(expense.amount)}</small>}</label>
        <label>دسته‌بندی<select value={expense.category_id} onChange={e=>setExpense({...expense,category_id:e.target.value})}><option value="">بدون دسته‌بندی</option>{data.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label className="wide-field">توضیحات<textarea rows="2" value={expense.description} onChange={e=>setExpense({...expense,description:e.target.value})} placeholder="شرح هزینه"/></label>
        <button className="btn btn-primary" disabled={saving}>{saving?"در حال ثبت...":editing?"ذخیره تغییرات":"ثبت هزینه"} <Plus size={17}/></button>{editing&&<button type="button" className="btn btn-outline-dark" onClick={cancelEdit}>انصراف</button>}
      </form><form className="category-add-form" onSubmit={addCategory}><label>افزودن دسته‌بندی جدید<input value={categoryName} onChange={e=>setCategoryName(e.target.value)} placeholder="مثلاً تعمیرات و نگهداری"/></label><button className="btn btn-outline-dark" disabled={saving}>افزودن دسته‌بندی</button></form></>}
    </section>
    <section className="admin-panel recent-panel"><div className="panel-heading"><div><h3>تراکنش‌های ثبت‌شده</h3><p>فهرست درآمدها و هزینه‌های بازه انتخاب‌شده</p></div><span className="status-pill good">{loading?"در حال دریافت":`${(data.revenue.length+data.expenses.length).toLocaleString("fa-IR")} مورد`}</span></div>
      {loading?<div className="admin-empty">در حال بارگذاری اطلاعات...</div>:<><h4 className="table-subtitle">درآمدها</h4><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>تاریخ</th><th>مبلغ</th><th>تعداد شستشو</th><th>توضیحات</th><th>عملیات</th></tr></thead><tbody>{data.revenue.map(x=><tr key={`r${x.id}`}><td>{jalaliDate(x.entry_date)}</td><td>{money(x.amount)}</td><td>{Number(x.wash_count).toLocaleString("fa-IR")}</td><td>{x.description||"—"}</td>{rowActions("revenue",x)}</tr>)}{!data.revenue.length&&<tr><td colSpan="5">درآمدی در این بازه ثبت نشده است.</td></tr>}</tbody></table></div>
      <h4 className="table-subtitle">هزینه‌ها</h4><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>تاریخ</th><th>مبلغ</th><th>دسته‌بندی</th><th>توضیحات</th><th>عملیات</th></tr></thead><tbody>{data.expenses.map(x=><tr key={`e${x.id}`}><td>{jalaliDate(x.expense_date)}</td><td>{money(x.amount)}</td><td>{x.category||"—"}</td><td>{x.description||"—"}</td>{rowActions("expense",x)}</tr>)}{!data.expenses.length&&<tr><td colSpan="5">هزینه‌ای در این بازه ثبت نشده است.</td></tr>}</tbody></table></div></>}
    </section>
  </>;
}

function AdminReports(){
  const [period,setPeriod]=useState("month");
  const [range,setRange]=useState(()=>rangeFor("month"));
  const [report,setReport]=useState(null);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const request=useRef(0);
  async function load(){
    const id=++request.current;
    const invalid=rangeError(range);
    setReport(null);setError(invalid);setLoading(!invalid);
    if(invalid)return;
    try{const r=await apiRequest(`/api/reports?from=${range.from}&to=${range.to}`);if(id===request.current)setReport(r.data);}
    catch(e){if(id===request.current)setError(e.message);}
    finally{if(id===request.current)setLoading(false);}
  }
  useEffect(()=>{load();},[range]); // eslint-disable-line react-hooks/exhaustive-deps
  function choose(value){setPeriod(value);setRange(rangeFor(value));}
  const periods=[["day","روزانه"],["week","هفتگی"],["month","ماهانه"],["year","سالانه"]];
  return <><div className="admin-page-heading"><div><span className="eyebrow"><i/> تحلیل مالی</span><h1>گزارش‌های مالی</h1><p>بررسی درآمد، هزینه و سود در بازه‌های مختلف</p></div></div>
    <section className="admin-panel finance-filter"><div className="panel-heading"><div><h3>نوع گزارش</h3><p>گزارش آماده یا بازه دلخواه را انتخاب کنید.</p></div></div><div className="report-periods">{periods.map(([v,label])=><button key={v} className={period===v?"active":""} onClick={()=>choose(v)}>{label}</button>)}</div><div className="finance-date-fields"><JalaliDateInput label="از تاریخ" value={range.from} onChange={v=>{setPeriod("custom");setRange(r=>({...r,from:v}))}}/><JalaliDateInput label="تا تاریخ" value={range.to} onChange={v=>{setPeriod("custom");setRange(r=>({...r,to:v}))}}/></div></section>
    {error&&<p className="form-error">{error}</p>}
    <div className="admin-stat-grid finance-summary"><div className="admin-stat-card"><span><Wallet/></span><small>کل درآمد</small><strong>{loading?"...":money(report?.revenue)}</strong></div><div className="admin-stat-card"><span><TrendingUp/></span><small>کل هزینه</small><strong>{loading?"...":money(report?.expenses)}</strong></div><div className="admin-stat-card"><span><BadgeCheck/></span><small>سود خالص</small><strong>{loading?"...":money(report?.profit)}</strong></div><div className="admin-stat-card"><span><CarFront/></span><small>تعداد شستشو</small><strong>{loading?"...":Number(report?.washes||0).toLocaleString("fa-IR")}</strong></div></div>
    <section className="admin-panel report-summary"><h3>خلاصه گزارش</h3><p>از {jalaliDate(range.from)} تا {jalaliDate(range.to)}</p><div className="system-row"><span>درآمد کل</span><strong>{report?money(report.revenue):"—"}</strong></div><div className="system-row"><span>هزینه کل</span><strong>{report?money(report.expenses):"—"}</strong></div><div className="system-row"><span>سود / زیان خالص</span><strong>{report?money(report.profit):"—"}</strong></div><div className="system-row"><span>تعداد شستشو</span><strong>{report?Number(report.washes).toLocaleString("fa-IR"):"—"}</strong></div></section>
  </>;
}

function AdminUsers(){
  const [users,setUsers]=useState([]);
  const [form,setForm]=useState({name:"",username:"",password:"",role:"admin"});
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [saving,setSaving]=useState(false);
  async function load(){try{const r=await apiRequest("/api/admin-users");setUsers(r.data||[]);}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[]);
  async function submit(e){e.preventDefault();setSaving(true);setError("");setNotice("");try{await apiRequest("/api/admin-users",{method:"POST",body:JSON.stringify(form)});setForm({name:"",username:"",password:"",role:"admin"});setNotice("حساب مدیر با موفقیت ساخته شد.");await load();}catch(e){setError(e.message);}finally{setSaving(false);}}
  return <><div className="admin-page-heading"><div><span className="eyebrow"><i/> دسترسی‌ها</span><h1>مدیریت مدیران</h1><p>ساخت حساب‌های مدیریتی جدید</p></div></div>{error&&<p className="form-error">{error}</p>}{notice&&<p className="form-success">{notice}</p>}
    <section className="admin-panel finance-form-panel"><div className="panel-heading"><div><h3>افزودن مدیر جدید</h3><p>رمز عبور باید حداقل ۱۰ کاراکتر باشد.</p></div></div><form className="admin-form-grid" onSubmit={submit}><label>نام و نام خانوادگی<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>نام کاربری<input required value={form.username} onChange={e=>setForm({...form,username:e.target.value})}/></label><label>رمز عبور<input type="password" minLength="10" required value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/></label><label>سطح دسترسی<select value={form.role} onChange={e=>setForm({...form,role:e.target.value})}><option value="admin">مدیر</option><option value="super_admin">مدیر کل</option></select></label><button className="btn btn-primary" disabled={saving}>{saving?"در حال ساخت...":"ایجاد حساب مدیر"} <Plus size={17}/></button></form></section>
    <section className="admin-panel recent-panel"><div className="panel-heading"><div><h3>مدیران ثبت‌شده</h3><p>حساب‌های دارای دسترسی به پنل</p></div></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>نام</th><th>نام کاربری</th><th>نقش</th><th>وضعیت</th></tr></thead><tbody>{users.map(u=><tr key={u.id}><td>{u.name}</td><td>{u.username}</td><td>{u.role==="super_admin"?"مدیر کل":"مدیر"}</td><td>{Number(u.is_active)===1?"فعال":"غیرفعال"}</td></tr>)}{!users.length&&<tr><td colSpan="4">مدیری ثبت نشده است.</td></tr>}</tbody></table></div></section>
  </>;
}

function AdminServices(){
  const [items,setItems]=useState([]);const [error,setError]=useState("");const [notice,setNotice]=useState("");const [saving,setSaving]=useState(false);
  const empty={title:"",category:"",description:"",duration:"",image:"",icon:"sparkles"};
  const [form,setForm]=useState(empty);const [editingId,setEditingId]=useState(null);
  async function load(){try{const r=await apiRequest("/api/services");setItems(r.data||[]);}catch(e){setError(e.message);}}
  useEffect(()=>{load();},[]);
  async function submit(e){e.preventDefault();setSaving(true);setError("");setNotice("");try{await apiRequest(editingId?`/api/services/${editingId}`:"/api/services",{method:editingId?"PUT":"POST",body:JSON.stringify({...form,is_active:true})});setForm(empty);setEditingId(null);setNotice(editingId?"خدمت ویرایش شد.":"خدمت جدید ثبت شد.");await load();}catch(e){setError(e.message);}finally{setSaving(false);}}
  async function remove(id){if(!window.confirm("این خدمت از سایت غیرفعال شود؟"))return;try{await apiRequest(`/api/services/${id}`,{method:"DELETE"});setNotice("خدمت غیرفعال شد.");await load();}catch(e){setError(e.message);}}
  return <><div className="admin-page-heading"><div><span className="eyebrow"><i/> محتوای سایت</span><h1>مدیریت خدمات</h1><p>افزودن و غیرفعال‌کردن خدمات قابل نمایش در سایت</p></div></div>{error&&<p className="form-error">{error}</p>}{notice&&<p className="form-success">{notice}</p>}
    <section className="admin-panel finance-form-panel"><div className="panel-heading"><div><h3>{editingId?"ویرایش خدمت":"افزودن خدمت"}</h3><p>عکس را از گوشی یا سیستم انتخاب کنید و سپس خدمت را ذخیره کنید.</p></div></div><form className="admin-form-grid" onSubmit={submit}><label>عنوان خدمت<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>دسته‌بندی<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})}/></label><label>مدت زمان<input value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})}/></label><label>آیکون<input value={form.icon} onChange={e=>setForm({...form,icon:e.target.value})}/></label><ImagePicker label="عکس خدمت" value={form.image} onUploaded={path=>setForm(f=>({...f,image:path}))} onError={setError}/><label className="wide-field">توضیحات<textarea rows="2" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><button className="btn btn-primary" disabled={saving}>{saving?"در حال ذخیره...":editingId?"ذخیره ویرایش":"ثبت خدمت"} <Plus size={17}/></button>{editingId&&<button type="button" className="btn btn-outline-dark" onClick={()=>{setEditingId(null);setForm(empty);}}>انصراف</button>}</form></section>
    <section className="admin-panel recent-panel"><div className="panel-heading"><div><h3>خدمات فعال</h3><p>این خدمات در وب‌سایت نمایش داده می‌شوند.</p></div></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>عنوان</th><th>دسته‌بندی</th><th>مدت زمان</th><th>عملیات</th></tr></thead><tbody>{items.map(x=><tr key={x.id}><td>{x.title}</td><td>{x.category||"—"}</td><td>{x.duration||"—"}</td><td><button className="table-action" onClick={()=>{setEditingId(x.id);setForm({title:x.title||"",category:x.category||"",description:x.description||"",duration:x.duration||"",image:x.image||"",icon:x.icon||"sparkles"});}}><Pencil size={15}/> ویرایش</button><button className="table-action danger" onClick={()=>remove(x.id)}><Trash2 size={15}/> غیرفعال‌سازی</button></td></tr>)}{!items.length&&<tr><td colSpan="4">خدمتی ثبت نشده است.</td></tr>}</tbody></table></div></section>
  </>;
}

function AdminSettings(){
  const [settings,setSettings]=useState({phone:"",address:"",working_hours:""});
  const [error,setError]=useState("");const [notice,setNotice]=useState("");const [saving,setSaving]=useState(false);
  useEffect(()=>{apiRequest("/api/settings").then(r=>{const next={...settings};(r.data||[]).forEach(x=>{next[x.setting_key]=x.setting_value});setSettings(next);}).catch(e=>setError(e.message));},[]);
  async function submit(e){e.preventDefault();setSaving(true);setError("");setNotice("");try{await apiRequest("/api/settings",{method:"PUT",body:JSON.stringify({settings})});setNotice("تنظیمات ذخیره شد.");}catch(e){setError(e.message);}finally{setSaving(false);}}
  return <><div className="admin-page-heading"><div><span className="eyebrow"><i/> پیکربندی</span><h1>تنظیمات سایت</h1><p>اطلاعات تماس و ساعات کاری مجموعه</p></div></div>{error&&<p className="form-error">{error}</p>}{notice&&<p className="form-success">{notice}</p>}<section className="admin-panel finance-form-panel"><form className="admin-form-grid" onSubmit={submit}><label>شماره تماس<input value={settings.phone||""} onChange={e=>setSettings({...settings,phone:e.target.value})}/></label><label>ساعات کاری<input value={settings.working_hours||""} onChange={e=>setSettings({...settings,working_hours:e.target.value})}/></label><label className="wide-field">آدرس<textarea rows="3" value={settings.address||""} onChange={e=>setSettings({...settings,address:e.target.value})}/></label><button className="btn btn-primary" disabled={saving}>{saving?"در حال ذخیره...":"ذخیره تنظیمات"}</button></form></section></>;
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
      </div>
      <section className="admin-panel admin-placeholder">
        <div className="placeholder-icon">
          <Settings size={28} />
        </div>
        <h3>بخش {title}</h3>
        <p>
          این قسمت فعلاً فقط برای مشاهده در نظر گرفته شده و عملیات رزرو از پنل مدیریت انجام نمی‌شود.
        </p>
      </section>
    </>
  );
}

function AdminLogin() {
  const navigate = useNavigate();
  const [username,setUsername]=useState(""); const [password,setPassword]=useState("");
  const [error,setError]=useState(""); const [loading,setLoading]=useState(false);
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const result=await apiRequest("/api/auth/login",{method:"POST",body:JSON.stringify({username,password})});
      setAdminToken(result.token); localStorage.setItem("carwash_admin_user",JSON.stringify(result.user)); navigate("/admin");
    } catch(err) { setError(err.message); } finally { setLoading(false); }
  }
  return <div className="login-page"><Link to="/" className="login-back"><ArrowLeft/> بازگشت به سایت</Link><div className="login-card"><div className="brand-mark"><Droplets/></div><span className="eyebrow"><i/> پنل مدیریت</span><h1>خوش اومدی!</h1><p>برای ورود، اطلاعات حساب مدیریت رو وارد کن.</p><form onSubmit={submit}><label>نام کاربری<input value={username} onChange={e=>setUsername(e.target.value)} required placeholder="نام کاربری" autoComplete="username"/></label><label>رمز عبور<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required placeholder="رمز عبور" autoComplete="current-password"/></label>{error&&<p className="form-error">{error}</p>}<button className="btn btn-primary btn-wide" disabled={loading}>{loading?"در حال ورود...":"ورود به پنل"} <ArrowLeft size={17}/></button></form></div></div>;
}

function AdminRouter() {
  const navigate = useNavigate();
  const [user,setUser]=useState(null);
  const [error,setError]=useState("");
  const [attempt,setAttempt]=useState(0);
  useEffect(()=>{
    const toLogin=()=>{localStorage.removeItem("carwash_admin_user");navigate("/admin/login",{replace:true});};
    window.addEventListener(UNAUTHORIZED_EVENT,toLogin);
    return ()=>window.removeEventListener(UNAUTHORIZED_EVENT,toLogin);
  },[navigate]);
  useEffect(()=>{
    if (!getAdminToken()) { navigate("/admin/login",{replace:true}); return; }
    setError("");
    // خطای ۴۰۱ در رویداد بالا مدیریت می‌شود؛ قطعی شبکه نباید کاربر را خارج کند.
    apiRequest("/api/auth/me").then(r=>setUser(r.user)).catch(e=>setError(e.message));
  },[navigate,attempt]);
  if (!user) return <div className="login-page"><div className="login-card">{error?<><p className="form-error">{error}</p><button className="btn btn-primary btn-wide" onClick={()=>setAttempt(n=>n+1)}>تلاش دوباره</button></>:"در حال بررسی دسترسی..."}</div></div>;
  const isSuper = user.role === "super_admin";
  return (
    <AdminLayout user={user}>
      <Routes>
        <Route path="/admin" element={<AdminOverview isSuper={isSuper} />} />
        <Route
          path="/admin/reservations"
          element={
            <AdminPlaceholder
              title="رزروها"
              description="بررسی، تأیید و مدیریت درخواست‌های مشتریان."
            />
          }
        />
        <Route path="/admin/services" element={<AdminServices />} />
        <Route path="/admin/gallery" element={<AdminGallery />} />
        <Route path="/admin/finance" element={<AdminFinance />} />
        <Route path="/admin/reports" element={<AdminReports />} />
        <Route path="/admin/users" element={isSuper ? <AdminUsers /> : <Navigate to="/admin" replace />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AdminLayout>
  );
}

export default function App() {
  const info = useSiteInfo();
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
      {!location.pathname.startsWith("/admin") && (
        <a className="floating-call" href={phoneHref(info.phone)} aria-label="تماس با ما">
          <Phone size={20} />
        </a>
      )}
    </>
  );
}
