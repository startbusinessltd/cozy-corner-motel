import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import type { LucideIcon } from "lucide-react";
import { useCozyLandingView } from "@/hooks/use-cozy-landing-view";
import type { CozyContactFormField, CozyLegalPageBlock } from "@/lib/map-template-to-cozy-landing";
import {
  Wifi,
  Waves,
  Car,
  PawPrint,
  Coffee,
  Snowflake,
  BedDouble,
  Bath,
  Tv,
  Wind,
  MapPin,
  Phone,
  Mail,
  Star,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cedar Pine Motel — Restful Stays on the Open Road" },
      {
        name: "description",
        content:
          "Cedar Pine Motel offers warm, modern rooms, free WiFi, pool, parking and pet-friendly stays for road travelers and families.",
      },
      { property: "og:title", content: "Cedar Pine Motel" },
      {
        property: "og:description",
        content: "Warm, modern motel rooms for road travelers and families.",
      },
      {
        property: "og:image",
        content:
          "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=80",
      },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@300;400;500;600&display=swap",
      },
    ],
  }),
  component: Index,
});

const DEFAULT_ROOMS = [
  {
    name: "Standard Room",
    price: 89,
    img: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
    blurb: "Cozy queen bed, perfect for solo travelers or couples passing through.",
    amenities: ["1 Queen Bed", "Free WiFi", "Smart TV", "AC"],
  },
  {
    name: "Deluxe Room",
    price: 129,
    img: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
    blurb: "Spacious two-bed retreat with a sitting nook and premium linens.",
    amenities: ["2 Queen Beds", "Free WiFi", "Smart TV", "Mini Fridge"],
  },
  {
    name: "Pine Suite",
    price: 189,
    img: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    blurb: "Our largest stay — king bed, lounge area, and a soaking tub.",
    amenities: ["King Bed", "Soaking Tub", "Lounge", "Kitchenette"],
  },
];

const DEFAULT_AMENITIES: { icon: LucideIcon; label: string }[] = [
  { icon: Wifi, label: "Free WiFi" },
  { icon: Waves, label: "Outdoor Pool" },
  { icon: Car, label: "Free Parking" },
  { icon: PawPrint, label: "Pet-Friendly" },
  { icon: Coffee, label: "Hot Breakfast" },
  { icon: Snowflake, label: "Air Conditioning" },
  { icon: Tv, label: "Smart TVs" },
  { icon: Bath, label: "Fresh Linens" },
];

const DEFAULT_MAP_EMBED =
  "https://www.openstreetmap.org/export/embed.html?bbox=-110.5%2C45.5%2C-110.2%2C45.7&layer=mapnik";

function pickAmenityIcon(label: string): LucideIcon {
  const k = label.toLowerCase();
  if (/wifi|wi-?fi|internet/.test(k)) return Wifi;
  if (/pool|swim|wave/.test(k)) return Waves;
  if (/park|car|vehicle/.test(k)) return Car;
  if (/pet|dog|cat/.test(k)) return PawPrint;
  if (/coffee|breakfast|dining|kitchen/.test(k)) return Coffee;
  if (/air conditioning|^ac\b|\bac\b|climate|hvac|cooling|heat/.test(k)) return Snowflake;
  if (/bed|sleep|linen|pillow/.test(k)) return BedDouble;
  if (/bath|tub|shower/.test(k)) return Bath;
  if (/tv|screen|entertain/.test(k)) return Tv;
  if (/fan\b|ceiling fan|ventilation/.test(k)) return Wind;
  return Sparkles;
}

function renderLegalPageBlock(p: CozyLegalPageBlock) {
  if (!p.visible || (p.sections.length === 0 && !p.intro)) return null;
  return (
    <section id={p.sectionId} className="py-20 px-6 lg:px-10 max-w-3xl mx-auto border-t border-border reveal">
      <h2 className="text-3xl font-serif font-medium mb-2">{p.pageTitle}</h2>
      {p.lastUpdated ? <p className="text-xs text-muted-foreground mb-6">{p.lastUpdated}</p> : null}
      {p.intro ? <p className="text-muted-foreground mb-8 leading-relaxed">{p.intro}</p> : null}
      <div className="space-y-8">
        {p.sections.map((s, i) => (
          <div key={`${s.heading}-${i}`}>
            {s.heading ? <h3 className="text-lg font-medium mb-2">{s.heading}</h3> : null}
            {s.body ? <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed">{s.body}</p> : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function CozyDynamicContactField({ field }: { field: CozyContactFormField }) {
  const cls =
    "w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition";
  const name = field.fieldName;
  const ph = field.placeholder;
  if (field.fieldType === "textarea") {
    return (
      <textarea
        name={name}
        required={field.required}
        placeholder={ph}
        rows={4}
        className={`${cls} resize-none`}
      />
    );
  }
  if (field.fieldType === "email") {
    return <input name={name} type="email" required={field.required} placeholder={ph} className={cls} />;
  }
  if (field.fieldType === "tel" || field.fieldType === "phone") {
    return <input name={name} type="tel" required={field.required} placeholder={ph} className={cls} />;
  }
  if (field.fieldType === "select") {
    const opts = field.options
      .split(/[,;|]/)
      .map((s) => s.trim())
      .filter(Boolean);
    return (
      <select name={name} required={field.required} className={cls} defaultValue="">
        <option value="" disabled>
          {ph || "Select…"}
        </option>
        {opts.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    );
  }
  return <input name={name} type="text" required={field.required} placeholder={ph} className={cls} />;
}

const DEFAULT_GALLERY = [
  { src: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80", h: "tall" as const },
  { src: "https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=1200&q=80", h: "short" as const },
  { src: "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80", h: "short" as const },
  { src: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80", h: "tall" as const },
  { src: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80", h: "short" as const },
  { src: "https://images.unsplash.com/photo-1551776235-dde6d4829808?auto=format&fit=crop&w=1200&q=80", h: "tall" as const },
  { src: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80", h: "short" as const },
  { src: "https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?auto=format&fit=crop&w=1200&q=80", h: "short" as const },
];

function HeroSidePanel({ src }: { src: string }) {
  return (
    <div className="hidden lg:block w-full max-w-md shrink-0 reveal">
      <img
        src={src}
        alt=""
        className="w-full rounded-2xl border border-white/15 object-cover aspect-[4/5] shadow-2xl"
        loading="lazy"
      />
    </div>
  );
}

function useReveal(revision: string) {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [revision]);
}

function Index() {
  const v = useCozyLandingView();
  useReveal(v.revision);
  const displayRooms = v.roomCards.length > 0 ? v.roomCards : DEFAULT_ROOMS;
  const displayGallery = v.galleryTiles.length > 0 ? v.galleryTiles : DEFAULT_GALLERY;
  const displayAmenities =
    v.amenityRows.length > 0
      ? v.amenityRows.map((r) => ({ icon: pickAmenityIcon(r.label), label: r.label }))
      : DEFAULT_AMENITIES;
  const mapIframeSrc =
    v.contactShowMap && v.contactMapEmbedUrl ? v.contactMapEmbedUrl : DEFAULT_MAP_EMBED;
  const telDigits = v.contactPhone.replace(/[^\d+]/g, "");
  const telHref = telDigits.length > 0 ? `tel:${telDigits}` : "tel:+14065550142";

  const [scrolled, setScrolled] = useState(false);
  const [lightbox, setLightbox] = useState<{ src: string; isVideo?: boolean } | null>(null);
  const [sent, setSent] = useState(false);
  const [cookieDismissed, setCookieDismissed] = useState(false);
  const [leadOpen, setLeadOpen] = useState(false);
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [faqOpenIdx, setFaqOpenIdx] = useState<number | null>(0);

  useEffect(() => {
    setHeroSlideIdx(0);
    setFaqOpenIdx(0);
  }, [v.revision]);

  useEffect(() => {
    if (!v.heroCarouselAutoplay || v.heroSlides.length <= 1) return;
    const t = window.setInterval(() => {
      setHeroSlideIdx((i) => {
        const last = v.heroSlides.length - 1;
        if (i >= last) return v.heroCarouselLoop ? 0 : i;
        return i + 1;
      });
    }, v.heroCarouselIntervalMs);
    return () => window.clearInterval(t);
  }, [v.heroCarouselAutoplay, v.heroCarouselIntervalMs, v.heroCarouselLoop, v.heroSlides.length, v.revision]);

  const heroSlide =
    v.heroSlides.length > 0
      ? v.heroSlides[Math.min(heroSlideIdx, v.heroSlides.length - 1)]
      : null;
  const hBgColor = heroSlide?.heroBackgroundColor ?? v.heroBackgroundColor;
  const hBgImage = heroSlide?.heroBackgroundImage ?? v.heroBackgroundImage;
  const hBgSize = heroSlide?.heroBackgroundSize ?? v.heroBackgroundSize;
  const hBgPos = heroSlide?.heroBackgroundPosition ?? v.heroBackgroundPosition;
  const hEyebrow = heroSlide?.heroEyebrow ?? v.heroEyebrow;
  const hTitleHtml = heroSlide?.heroTitleHtml ?? v.heroTitleHtml;
  const hLede = heroSlide?.heroLede ?? v.heroLede;
  const hPrimary = heroSlide?.heroCtaPrimary ?? v.heroCtaPrimary;
  const hSecondary = heroSlide?.heroCtaSecondary ?? v.heroCtaSecondary;
  const hMediaUrl = heroSlide?.heroMediaUrl ?? v.heroMediaUrl;
  const hMediaPos = heroSlide?.heroMediaPosition ?? v.heroMediaPosition;
  const hCopyCentered = heroSlide?.heroCopyCentered ?? v.heroCopyCentered;

  const heroSideLeft = Boolean(hMediaUrl && hMediaPos === "left");
  const heroSideRight = Boolean(hMediaUrl && hMediaPos === "right");
  const heroSideCenter = Boolean(hMediaUrl && hMediaPos === "center");
  const heroRowSides = heroSideLeft || heroSideRight;
  const heroIsCarousel = v.heroSlides.length > 1;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = v.pageMeta.documentTitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", v.pageMeta.metaDescription);
    let ogTitle = document.querySelector('meta[property="og:title"]');
    if (!ogTitle) {
      ogTitle = document.createElement("meta");
      ogTitle.setAttribute("property", "og:title");
      document.head.appendChild(ogTitle);
    }
    ogTitle.setAttribute("content", v.pageMeta.ogTitle);
    let ogDesc = document.querySelector('meta[property="og:description"]');
    if (!ogDesc) {
      ogDesc = document.createElement("meta");
      ogDesc.setAttribute("property", "og:description");
      document.head.appendChild(ogDesc);
    }
    ogDesc.setAttribute("content", v.pageMeta.metaDescription);
    if (v.pageMeta.ogImageUrl) {
      let og = document.querySelector('meta[property="og:image"]');
      if (!og) {
        og = document.createElement("meta");
        og.setAttribute("property", "og:image");
        document.head.appendChild(og);
      }
      og.setAttribute("content", v.pageMeta.ogImageUrl);
    }
  }, [v.pageMeta.documentTitle, v.pageMeta.metaDescription, v.pageMeta.ogTitle, v.pageMeta.ogImageUrl]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!v.leadPopup.visible) {
      setLeadOpen(false);
      return;
    }
    setLeadOpen(false);
    const t = window.setTimeout(() => setLeadOpen(true), v.leadPopup.triggerDelayMs);
    return () => window.clearTimeout(t);
  }, [v.leadPopup.visible, v.leadPopup.triggerDelayMs, v.revision]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => setSent(false), 4000);
    (e.target as HTMLFormElement).reset();
  };

  const topBarOffsetPx = v.topBarStrip.visible ? 38 : 0;
  const headerStickyTop = v.navChrome.isSticky ? topBarOffsetPx : undefined;

  return (
    <div className="min-h-screen">
      {v.isLoading && v.websiteId != null ? (
        <div
          className="fixed top-24 right-4 z-[100] rounded-lg border border-border bg-card px-4 py-2 text-xs text-foreground shadow-lg"
          role="status"
        >
          Updating preview…
        </div>
      ) : null}

      {v.topBarStrip.visible ? (
        <div
          className="fixed left-0 right-0 top-0 z-[60] border-b border-white/10 py-2 text-[11px] sm:text-xs tracking-wide"
          style={{ backgroundColor: v.topBarStrip.bgColor, color: v.topBarStrip.textColor }}
        >
          <div className="max-w-7xl mx-auto px-6 lg:px-10 flex flex-wrap items-center justify-center sm:justify-between gap-x-6 gap-y-2">
            <div className="text-center sm:text-left flex-1 min-w-[12rem] max-w-3xl">
              {v.topBarStrip.announcementUrl ? (
                <a
                  href={v.topBarStrip.announcementUrl}
                  className="underline underline-offset-2 decoration-current/30 hover:decoration-current"
                  {...(v.topBarStrip.announcementUrl.startsWith("http")
                    ? { target: "_blank", rel: "noreferrer noopener" }
                    : {})}
                >
                  {v.topBarStrip.announcement}
                </a>
              ) : (
                <span>{v.topBarStrip.announcement}</span>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-4 font-medium opacity-90">
              {v.topBarStrip.showEmail ? (
                <a href={`mailto:${v.topBarStrip.email}`} className="hover:opacity-100">
                  {v.topBarStrip.email}
                </a>
              ) : null}
              {v.topBarStrip.showPhone ? (
                <a href={`tel:${v.topBarStrip.phone.replace(/\s/g, "")}`} className="hover:opacity-100">
                  {v.topBarStrip.phone}
                </a>
              ) : null}
              {v.topBarStrip.showSocial ? <span className="opacity-75">Follow us</span> : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* NAV */}
      <header
        className={`left-0 right-0 z-50 transition-all duration-300 ${
          v.navChrome.isSticky ? "fixed" : "relative"
        }${v.topBarStrip.visible && !v.navChrome.isSticky ? " mt-[38px]" : ""}`}
        style={{
          top: headerStickyTop,
          backgroundColor: (() => {
            const h = v.navChrome;
            const barOn = h.isSticky && scrolled;
            if (!h.isSticky) return h.isTransparent ? "transparent" : h.bgColor;
            if (barOn) return h.stickyBgColor;
            return h.isTransparent ? "transparent" : h.bgColor;
          })(),
          color: v.navChrome.textColor,
          borderBottom:
            v.navChrome.isSticky && scrolled
              ? `1px solid color-mix(in srgb, ${v.navChrome.textColor} 14%, transparent)`
              : "1px solid transparent",
          backdropFilter: v.navChrome.isSticky && scrolled ? "blur(12px)" : "none",
        }}
      >
        <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center gap-6 text-inherit">
          <a href="#home" className="flex items-center gap-2 min-w-0 shrink-0 text-inherit">
            <span className="w-9 h-9 shrink-0 rounded-full bg-gold flex items-center justify-center text-gold-foreground font-serif text-lg overflow-hidden">
              {(() => {
                const markSrc =
                  scrolled && v.logoUrlDark ? v.logoUrlDark : v.logoUrl || v.logoUrlDark;
                return markSrc ? (
                  <img src={markSrc} alt="" className="w-full h-full object-contain p-0.5" loading="lazy" />
                ) : (
                  v.brandInitial
                );
              })()}
            </span>
            <span className="font-serif text-xl tracking-wide truncate text-inherit">{v.brandName}</span>
          </a>
          <div className="flex flex-1 items-center justify-end gap-6 md:gap-8 min-w-0 text-inherit">
            <ul className="hidden md:flex items-center gap-8 text-sm font-medium text-inherit">
              {v.navLinks.map((link) => (
                <li key={link.href + link.label}>
                  <a
                    href={link.href}
                    className={`relative transition-colors after:content-[''] after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-gold after:transition-all hover:after:w-full text-inherit ${
                      link.highlighted ? "text-gold" : "opacity-80 hover:opacity-100"
                    }`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            {v.headerCta.visible ? (
              <a
                href={v.headerCta.href}
                className="shrink-0 px-5 py-2.5 rounded-full bg-gold text-gold-foreground font-medium text-sm hover:brightness-95 hover:-translate-y-0.5 transition-all shadow-md"
                {...(v.headerCta.openNewTab && /^https?:\/\//i.test(v.headerCta.href)
                  ? { target: "_blank", rel: "noreferrer" }
                  : {})}
              >
                {v.headerCta.label}
              </a>
            ) : null}
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section id="home" className="relative h-screen min-h-[640px] w-full overflow-hidden flex flex-col">
        <div
          className="absolute inset-0 w-full h-full transition-[background-color,background-image] duration-500"
          style={{
            backgroundColor: hBgColor,
            backgroundImage: hBgImage,
            backgroundSize: hBgSize,
            backgroundPosition: hBgPos,
            backgroundRepeat: "no-repeat",
          }}
        />
        <div
          className={
            heroSideCenter
              ? "relative z-10 flex-1 flex flex-col items-center justify-center gap-8 px-6 py-24 text-white w-full max-w-7xl mx-auto"
              : heroRowSides
                ? "relative z-10 flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-14 px-6 py-28 text-white w-full max-w-7xl mx-auto"
                : "relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6 py-28 text-white w-full"
          }
        >
          {heroSideLeft ? <HeroSidePanel src={hMediaUrl!} /> : null}
          <div
            className={
              heroRowSides
                ? "flex flex-col max-w-2xl min-w-0 lg:items-start lg:text-left"
                : hCopyCentered
                  ? "flex flex-col max-w-3xl min-w-0 items-center text-center"
                  : "flex flex-col items-center max-w-5xl text-center"
            }
          >
            <div
              className={`flex items-center gap-1 mb-6 text-gold ${
                heroRowSides ? "justify-start" : "justify-center"
              }`}
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
              <span className="ml-2 text-xs uppercase tracking-[0.2em] text-white/80">{hEyebrow}</span>
            </div>
            <h1
              key={`hero-title-${v.revision}`}
              className="font-serif text-5xl md:text-7xl lg:text-8xl font-medium text-balance leading-[1.05]"
              dangerouslySetInnerHTML={{ __html: hTitleHtml }}
            />
            <p
              className={`mt-6 max-w-xl text-base md:text-lg text-white/85 text-balance ${
                heroRowSides ? "" : "mx-auto"
              }`}
            >
              {hLede}
            </p>
            <div
              className={`mt-10 flex flex-wrap gap-4 ${heroRowSides ? "justify-start" : "justify-center"}`}
            >
              <a
                href={hPrimary.href}
                className="px-8 py-4 rounded-full bg-gold text-gold-foreground font-semibold hover:-translate-y-0.5 hover:brightness-95 transition-all shadow-xl"
              >
                {hPrimary.label}
              </a>
              <a
                href={hSecondary.href}
                className="px-8 py-4 rounded-full border border-white/40 text-white hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                {hSecondary.label}
              </a>
            </div>
          </div>
          {heroSideRight ? <HeroSidePanel src={hMediaUrl!} /> : null}
          {heroSideCenter ? (
            <div className="w-full max-w-lg reveal">
              <img
                src={hMediaUrl!}
                alt=""
                className="w-full rounded-2xl border border-white/15 object-cover aspect-[4/3] shadow-2xl"
                loading="lazy"
              />
            </div>
          ) : null}
        </div>
        {heroIsCarousel && (v.heroCarouselShowDots || v.heroCarouselShowArrows) ? (
          <div className="absolute bottom-14 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-3">
            {v.heroCarouselShowArrows ? (
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  aria-label="Previous slide"
                  className="rounded-full border border-white/30 bg-black/30 p-2 text-white backdrop-blur hover:bg-white/10"
                  onClick={() =>
                    setHeroSlideIdx((i) => {
                      if (i <= 0) return v.heroCarouselLoop ? v.heroSlides.length - 1 : 0;
                      return i - 1;
                    })
                  }
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  className="rounded-full border border-white/30 bg-black/30 p-2 text-white backdrop-blur hover:bg-white/10"
                  onClick={() =>
                    setHeroSlideIdx((i) => {
                      const last = v.heroSlides.length - 1;
                      if (i >= last) return v.heroCarouselLoop ? 0 : last;
                      return i + 1;
                    })
                  }
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            ) : null}
            {v.heroCarouselShowDots ? (
              <div className="flex gap-2">
                {v.heroSlides.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Go to slide ${i + 1}`}
                    aria-current={i === Math.min(heroSlideIdx, v.heroSlides.length - 1)}
                    className={`h-2 rounded-full transition-all ${
                      i === Math.min(heroSlideIdx, v.heroSlides.length - 1)
                        ? "w-8 bg-gold"
                        : "w-2 bg-white/40 hover:bg-white/70"
                    }`}
                    onClick={() => setHeroSlideIdx(i)}
                  />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 text-xs tracking-widest uppercase animate-pulse">
          Scroll
        </div>
      </section>

      {v.trustedStrip.visible ? (
        <section className="border-y border-border bg-secondary/40 py-12 px-6 lg:px-10 reveal">
          <div className="max-w-7xl mx-auto text-center mb-10">
            {v.trustedStrip.subtitle ? (
              <p className="text-xs uppercase tracking-[0.25em] text-gold mb-2">{v.trustedStrip.subtitle}</p>
            ) : null}
            <h2 className="text-2xl md:text-3xl font-serif font-medium text-foreground">{v.trustedStrip.title}</h2>
          </div>
          <div className="max-w-7xl mx-auto flex flex-wrap justify-center items-center gap-10 md:gap-16">
            {v.trustedStrip.items.map((logo, i) => {
              const inner = (
                <img
                  src={logo.src}
                  alt={logo.label}
                  className={`h-9 md:h-11 w-auto max-w-[160px] object-contain ${
                    v.trustedStrip.isGrayscale ? "grayscale opacity-75 hover:opacity-100 transition-opacity" : ""
                  }`}
                  loading="lazy"
                />
              );
              return logo.href && logo.href !== "#" ? (
                <a
                  key={`${logo.src}-${i}`}
                  href={logo.href}
                  className="shrink-0"
                  {...(logo.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                >
                  {inner}
                </a>
              ) : (
                <span key={`${logo.src}-${i}`} className="shrink-0">
                  {inner}
                </span>
              );
            })}
          </div>
        </section>
      ) : null}

      {v.statsSection.visible ? (
        <section id="stats" className="py-20 px-6 lg:px-10 bg-card border-y border-border reveal">
          <div className="max-w-7xl mx-auto text-center mb-12">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.statsSection.eyebrow}</p>
            <h2 className="text-3xl md:text-4xl font-serif font-medium">{v.statsSection.title}</h2>
            {v.statsSection.subtitle ? (
              <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{v.statsSection.subtitle}</p>
            ) : null}
          </div>
          <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
            {v.statsSection.items.map((s, i) => (
              <div key={`${s.label}-${i}`} className="text-center">
                <p className="text-3xl md:text-4xl font-serif text-gold">
                  {s.figure}
                  {s.suffix ? (
                    <span className="text-lg md:text-xl text-muted-foreground font-sans ml-0.5">{s.suffix}</span>
                  ) : null}
                </p>
                <p className="mt-2 font-medium text-foreground">{s.label}</p>
                {s.description ? (
                  <p className="mt-1 text-xs text-muted-foreground leading-snug">{s.description}</p>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {v.storySection.visible ? (
        <section id="story" className="py-28 px-6 lg:px-10 bg-secondary/30 border-y border-border">
          <div className="max-w-7xl mx-auto grid gap-14 lg:grid-cols-2 items-start">
            <div className="reveal">
              <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.storySection.aboutEyebrow}</p>
              <h2
                className="text-4xl md:text-5xl font-serif font-medium text-balance mb-6"
                dangerouslySetInnerHTML={{ __html: v.storySection.aboutTitleHtml }}
              />
              {v.storySection.aboutParas.map((p, i) => (
                <p key={i} className="text-muted-foreground leading-relaxed mb-4 last:mb-0">
                  {p}
                </p>
              ))}
              {v.storySection.founderName ? (
                <p className="mt-8 text-sm">
                  <span className="font-medium text-foreground">{v.storySection.founderName}</span>
                  {v.storySection.founderTitle ? (
                    <span className="text-muted-foreground"> — {v.storySection.founderTitle}</span>
                  ) : null}
                </p>
              ) : null}
            </div>
            <div className="reveal space-y-10">
              {v.storySection.portraitUrl ? (
                <img
                  src={v.storySection.portraitUrl}
                  alt=""
                  className="w-full rounded-2xl border border-border object-cover aspect-[4/3] shadow-lg"
                  loading="lazy"
                />
              ) : null}
              {v.storySection.milestones.length > 0 ? (
                <div>
                  <p className="text-xs uppercase tracking-[0.25em] text-gold mb-4">Milestones</p>
                  <ul className="space-y-4">
                    {v.storySection.milestones.map((m, i) => (
                      <li key={`${m.year}-${i}`} className="flex gap-4 border-l-2 border-gold/40 pl-4">
                        <span className="font-serif text-xl text-gold shrink-0 w-14">{m.year}</span>
                        <span className="text-foreground pt-0.5">{m.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
          {v.storySection.teamVisible ? (
            <div className="max-w-7xl mx-auto mt-20">
              <div className="text-center mb-12 reveal">
                <p className="text-xs uppercase tracking-[0.25em] text-gold mb-2">{v.storySection.teamTag}</p>
                <h3
                  className="text-3xl md:text-4xl font-serif font-medium"
                  dangerouslySetInnerHTML={{ __html: v.storySection.teamTitleHtml }}
                />
                {v.storySection.teamIntro ? (
                  <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">{v.storySection.teamIntro}</p>
                ) : null}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 reveal max-w-5xl mx-auto">
                {v.storySection.teamMembers.map((m, i) => (
                  <article
                    key={`${m.name}-${i}`}
                    className="rounded-2xl border border-border bg-card p-6 text-center"
                  >
                    {m.photoUrl ? (
                      <img
                        src={m.photoUrl}
                        alt=""
                        className="mx-auto mb-4 h-24 w-24 rounded-full object-cover border border-border"
                        loading="lazy"
                      />
                    ) : (
                      <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-gold/15 text-gold font-serif text-2xl">
                        {m.name.charAt(0)}
                      </div>
                    )}
                    <h4 className="font-medium text-lg">{m.name}</h4>
                    <p className="text-sm text-gold mt-1">{m.role}</p>
                    {m.bio ? <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{m.bio}</p> : null}
                  </article>
                ))}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ROOMS */}
      <section id="rooms" className="py-28 px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.roomsSectionEyebrow}</p>
          <h2 className="text-4xl md:text-5xl font-medium">{v.roomsSectionTitle}</h2>
          <p className="mt-4 text-muted-foreground max-w-xl mx-auto">{v.roomsSectionSub}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {displayRooms.map((r, idx) => (
            <article
              key={`${r.name}-${idx}`}
              className="reveal group bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={r.img}
                  alt={r.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="p-7">
                <div className="flex items-baseline justify-between mb-3">
                  <h3 className="text-2xl font-medium">{r.name}</h3>
                  <p className="text-gold font-semibold">
                    <span className="text-2xl font-serif">${r.price}</span>
                    <span className="text-xs text-muted-foreground">/night</span>
                  </p>
                </div>
                <p className="text-sm text-muted-foreground mb-5">{r.blurb}</p>
                <ul className="flex flex-wrap gap-2 mb-6">
                  {r.amenities.map((a) => (
                    <li
                      key={a}
                      className="text-xs px-3 py-1 rounded-full bg-secondary text-secondary-foreground"
                    >
                      {a}
                    </li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className="block text-center w-full py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-gold hover:text-gold-foreground transition-colors"
                >
                  Reserve
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* AMENITIES */}
      <section id="amenities" className="py-28 px-6 lg:px-10 bg-secondary/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16 reveal">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.amenitiesSectionEyebrow}</p>
            <h2 className="text-4xl md:text-5xl font-medium">{v.amenitiesSectionTitle}</h2>
            {v.amenitiesSectionSub ? (
              <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{v.amenitiesSectionSub}</p>
            ) : null}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {displayAmenities.map(({ icon: Icon, label }, i) => (
              <div
                key={`${label}-${i}`}
                className="reveal flex flex-col items-center text-center p-8 bg-card rounded-2xl border border-border hover:border-gold hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-full bg-gold/15 flex items-center justify-center mb-4">
                  <Icon className="w-7 h-7 text-gold" />
                </div>
                <p className="font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="py-28 px-6 lg:px-10 max-w-7xl mx-auto">
        <div className="text-center mb-16 reveal">
          <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.gallerySectionEyebrow}</p>
          <h2 className="text-4xl md:text-5xl font-medium">{v.gallerySectionTitle}</h2>
        </div>
        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {displayGallery.map((g, i) => (
            <button
              key={`${g.src}-${i}`}
              type="button"
              onClick={() => setLightbox({ src: g.src, isVideo: Boolean(g.isVideo) })}
              className={`reveal block w-full overflow-hidden rounded-xl group ${
                g.h === "tall" ? "row-span-2" : ""
              }`}
            >
              {g.isVideo ? (
                <video
                  src={g.src}
                  muted
                  playsInline
                  loop
                  className={`w-full object-cover group-hover:scale-105 transition-transform duration-700 ${
                    g.h === "tall" ? "h-[420px]" : "h-[260px]"
                  }`}
                />
              ) : (
                <img
                  src={g.src}
                  alt=""
                  className={`w-full object-cover group-hover:scale-105 transition-transform duration-700 ${
                    g.h === "tall" ? "h-[420px]" : "h-[260px]"
                  }`}
                  loading="lazy"
                />
              )}
            </button>
          ))}
        </div>
      </section>

      {v.testimonials.visible ? (
        <section id="reviews" className="py-28 px-6 lg:px-10 bg-card border-y border-border">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-14 reveal">
              <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.testimonials.tag}</p>
              <h2
                className="text-4xl md:text-5xl font-serif font-medium"
                dangerouslySetInnerHTML={{ __html: v.testimonials.titleHtml }}
              />
              {v.testimonials.sub ? (
                <p className="mt-4 text-muted-foreground max-w-2xl mx-auto">{v.testimonials.sub}</p>
              ) : null}
            </div>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {v.testimonials.items.map((t, i) => (
                <blockquote
                  key={`${t.author}-${i}`}
                  className="reveal rounded-2xl border border-border bg-secondary/40 p-8 flex flex-col"
                >
                  <div className="flex gap-1 text-gold mb-4">
                    {Array.from({ length: 5 }).map((_, ri) => (
                      <Star
                        key={ri}
                        className={`h-4 w-4 ${ri < t.rating ? "fill-current" : "opacity-25"}`}
                      />
                    ))}
                  </div>
                  <p className="text-foreground leading-relaxed flex-1">&ldquo;{t.quote}&rdquo;</p>
                  <footer className="mt-6 flex items-center gap-3">
                    {t.avatarUrl ? (
                      <img src={t.avatarUrl} alt="" className="h-12 w-12 rounded-full object-cover border border-border" />
                    ) : null}
                    <div>
                      <cite className="not-italic font-medium block">{t.author}</cite>
                      {t.role ? <span className="text-sm text-muted-foreground">{t.role}</span> : null}
                    </div>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {v.awards.visible ? (
        <section className="py-16 px-6 lg:px-10 bg-secondary/40 border-b border-border">
          <div className="max-w-7xl mx-auto text-center mb-10 reveal">
            <h2 className="text-2xl md:text-3xl font-serif font-medium">{v.awards.title}</h2>
            {v.awards.subtitle ? <p className="mt-2 text-muted-foreground text-sm">{v.awards.subtitle}</p> : null}
          </div>
          <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-10 md:gap-14">
            {v.awards.items.map((a, i) => (
              <div key={`${a.name}-${i}`} className="reveal flex max-w-xs flex-col items-center text-center gap-3">
                {a.badgeUrl ? (
                  <img src={a.badgeUrl} alt="" className="h-16 w-auto object-contain" loading="lazy" />
                ) : null}
                <div>
                  <p className="font-medium">{a.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {[a.issuer, a.year].filter(Boolean).join(" · ")}
                  </p>
                  {a.description ? <p className="mt-2 text-sm text-muted-foreground">{a.description}</p> : null}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {v.faq.visible ? (
        <section id="faq" className="py-28 px-6 lg:px-10 max-w-3xl mx-auto">
          <div className="text-center mb-12 reveal">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.faq.tag}</p>
            <h2
              className="text-4xl md:text-5xl font-serif font-medium"
              dangerouslySetInnerHTML={{ __html: v.faq.titleHtml }}
            />
          </div>
          <div className="space-y-3">
            {v.faq.items.map((item, i) => (
              <div key={i} className="reveal rounded-xl border border-border bg-card overflow-hidden">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-medium hover:bg-secondary/50 transition-colors"
                  onClick={() => setFaqOpenIdx((cur) => (cur === i ? null : i))}
                  aria-expanded={faqOpenIdx === i}
                >
                  {item.question}
                  <ChevronRight
                    className={`h-5 w-5 shrink-0 text-gold transition-transform ${faqOpenIdx === i ? "rotate-90" : ""}`}
                  />
                </button>
                {faqOpenIdx === i ? (
                  <div className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed border-t border-border/60 pt-3">
                    {item.answer}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {renderLegalPageBlock(v.legalPrivacyPage)}
      {renderLegalPageBlock(v.legalTermsPage)}
      {renderLegalPageBlock(v.legalRefundPage)}

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-6 cursor-zoom-out backdrop-blur-sm"
        >
          <div
            role="presentation"
            onClick={(e) => e.stopPropagation()}
            className="max-w-[min(100%,96vw)] max-h-[min(100%,92vh)] flex items-center justify-center"
          >
            {lightbox.isVideo ? (
              <video
                src={lightbox.src}
                controls
                className="max-w-full max-h-[min(92vh,900px)] rounded-lg shadow-2xl bg-black"
              />
            ) : (
              <img src={lightbox.src} alt="" className="max-w-full max-h-full rounded-lg shadow-2xl" />
            )}
          </div>
        </div>
      )}

      {/* CONTACT */}
      <section id="contact" className="py-28 px-6 lg:px-10 bg-primary text-primary-foreground">
        <div className={v.contactShowForm ? "max-w-7xl mx-auto grid gap-16 lg:grid-cols-2" : "max-w-3xl mx-auto"}>
          <div className="reveal">
            <p className="text-xs uppercase tracking-[0.25em] text-gold mb-3">{v.contactTag}</p>
            <h2
              className="text-4xl md:text-5xl font-medium mb-6"
              dangerouslySetInnerHTML={{ __html: v.contactTitleHtml }}
            />
            <p className="text-primary-foreground/70 mb-10 max-w-md">{v.contactSub}</p>
            <ul className="space-y-5 mb-10">
              <li className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-gold mt-1 shrink-0" />
                <div>
                  <p className="font-medium">{v.brandName}</p>
                  <p className="text-primary-foreground/70 text-sm">{v.contactAddress}</p>
                </div>
              </li>
              <li className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-gold mt-1 shrink-0" />
                <a href={telHref} className="hover:text-gold transition-colors">
                  {v.contactPhone}
                </a>
              </li>
              <li className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-gold mt-1 shrink-0" />
                <a href={`mailto:${v.contactEmail}`} className="hover:text-gold transition-colors">
                  {v.contactEmail}
                </a>
              </li>
            </ul>
            <div className="rounded-2xl overflow-hidden border border-white/10 h-64">
              <iframe title="Map" src={mapIframeSrc} className="w-full h-full" loading="lazy" />
            </div>
          </div>

          {v.contactShowForm ? (
            <form
              onSubmit={handleSubmit}
              className="reveal bg-background text-foreground rounded-2xl p-8 md:p-10 shadow-2xl"
            >
              <h3 className="text-2xl font-medium mb-2">{v.contactFormTitle}</h3>
              <p className="text-muted-foreground text-sm mb-8">
                Questions about availability, pets, or long stays? Drop us a line.
              </p>
              <div className="space-y-5">
                {v.contactFormFields.length > 0 ? (
                  v.contactFormFields.map((field) => (
                    <div key={field.fieldName + field.label}>
                      <label className="block text-xs font-medium mb-2 uppercase tracking-wider">
                        {field.label}
                        {field.required ? " *" : ""}
                      </label>
                      <CozyDynamicContactField field={field} />
                    </div>
                  ))
                ) : (
                  <>
                    <div>
                      <label className="block text-xs font-medium mb-2 uppercase tracking-wider">Name</label>
                      <input
                        required
                        name="name"
                        className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-2 uppercase tracking-wider">Email</label>
                      <input
                        type="email"
                        name="email"
                        required
                        className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-2 uppercase tracking-wider">Message</label>
                      <textarea
                        name="message"
                        required
                        rows={4}
                        className="w-full px-4 py-3 rounded-lg bg-secondary border border-border focus:border-gold focus:ring-2 focus:ring-gold/30 outline-none transition resize-none"
                      />
                    </div>
                  </>
                )}
                <button
                  type="submit"
                  className="w-full py-4 rounded-full bg-gold text-gold-foreground font-semibold hover:brightness-95 transition-all shadow-md"
                >
                  {sent ? "Thanks — we'll be in touch!" : "Send Message"}
                </button>
                {sent ? (
                  <p className="text-sm text-center text-gold" role="status">
                    {v.contactSuccessMessage}
                  </p>
                ) : null}
              </div>
            </form>
          ) : null}
        </div>
      </section>

      {/* FOOTER */}
      {v.footerMainVisible || v.footerBottomVisible ? (
        <footer className="bg-primary border-t border-white/10 text-primary-foreground/80 text-sm px-6 py-12">
          <div className="max-w-7xl mx-auto">
            {v.footerMainVisible ? (
              <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4 mb-10 text-left">
                <div className="md:col-span-2">
                  <p className="text-primary-foreground/90 font-serif text-xl text-white mb-3">{v.brandName}</p>
                  <p className="text-primary-foreground/70 max-w-md">{v.footerBlurb}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gold mb-3">{v.footerExplore.heading}</p>
                  <ul className="space-y-2">
                    {v.footerExplore.links.map((l) => (
                      <li key={l.label + l.href}>
                        <a href={l.href} className="hover:text-gold transition-colors">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gold mb-3">{v.footerOwners.heading}</p>
                  <ul className="space-y-2">
                    {v.footerOwners.links.map((l) => (
                      <li key={l.label + l.href}>
                        <a href={l.href} className="hover:text-gold transition-colors">
                          {l.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : null}
            {v.footerShowSocial && v.footerSocials.length > 0 ? (
              <div className="flex flex-wrap justify-center gap-3 mb-8">
                {v.footerSocials.map((s) => (
                  <a
                    key={s.href + s.label}
                    href={s.href}
                    className="px-3 py-1.5 rounded-full border border-white/15 text-xs hover:border-gold hover:text-gold transition-colors"
                    aria-label={s.ariaLabel}
                    {...(s.href.startsWith("http")
                      ? { target: "_blank", rel: "noreferrer noopener" }
                      : {})}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            ) : null}
            {v.footerBottomVisible ? (
              <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-primary-foreground/60">
                <p>{v.footerCopyright}</p>
                <div className="flex flex-wrap justify-center gap-6">
                  {v.legalPrivacyHref !== "#" ? (
                    <a href={v.legalPrivacyHref} className="hover:text-gold transition-colors">
                      {v.legalPrivacyLabel}
                    </a>
                  ) : null}
                  {v.legalTermsHref !== "#" ? (
                    <a href={v.legalTermsHref} className="hover:text-gold transition-colors">
                      {v.legalTermsLabel}
                    </a>
                  ) : null}
                  {v.legalRefundVisible && v.legalRefundHref !== "#" ? (
                    <a href={v.legalRefundHref} className="hover:text-gold transition-colors">
                      {v.legalRefundLabel}
                    </a>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </footer>
      ) : (
        <footer className="bg-primary border-t border-white/10 text-primary-foreground/60 text-sm py-8 text-center px-6">
          © {new Date().getFullYear()} {v.brandName} · Pinecrest, Montana
        </footer>
      )}

      {v.cookieBar.visible && !cookieDismissed ? (
        <div
          className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:max-w-lg z-[80] rounded-xl border border-white/10 p-4 shadow-2xl text-sm flex flex-col gap-3"
          style={{ backgroundColor: v.cookieBar.bgColor, color: v.cookieBar.textColor }}
          role="dialog"
          aria-label="Cookie notice"
        >
          <p>{v.cookieBar.message}</p>
          <div className="flex flex-wrap gap-2 justify-end">
            {v.cookieBar.policyHref !== "#" ? (
              <a href={v.cookieBar.policyHref} className="underline opacity-90 hover:opacity-100">
                {v.cookieBar.policyLabel}
              </a>
            ) : null}
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg border border-current/30 hover:bg-white/10"
              onClick={() => setCookieDismissed(true)}
            >
              {v.cookieBar.rejectLabel}
            </button>
            <button
              type="button"
              className="px-3 py-1.5 rounded-lg bg-gold text-gold-foreground font-medium"
              onClick={() => setCookieDismissed(true)}
            >
              {v.cookieBar.acceptLabel}
            </button>
          </div>
        </div>
      ) : null}

      {v.floatingActions.length > 0 ? (
        <div className="fixed bottom-6 right-6 z-[70] flex flex-col gap-2" aria-label="Quick links">
          {v.floatingActions.map((f, i) => (
            <a
              key={f.label + i}
              href={f.href}
              className="shadow-lg px-4 py-2 rounded-full text-xs font-semibold border border-white/10"
              style={{ backgroundColor: f.bgColor, color: f.iconColor }}
            >
              {f.label}
            </a>
          ))}
        </div>
      ) : null}

      {v.leadPopup.visible && leadOpen ? (
        <div
          className="fixed inset-0 z-[90] bg-black/70 flex items-center justify-center p-6"
          role="presentation"
          onClick={() => setLeadOpen(false)}
        >
          <div
            className="bg-card text-card-foreground max-w-lg w-full rounded-2xl border border-border shadow-2xl overflow-hidden"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            {v.leadPopup.imageUrl ? (
              <img src={v.leadPopup.imageUrl} alt="" className="w-full max-h-48 object-cover" loading="lazy" />
            ) : null}
            <div className="p-6 md:p-8">
              <h3 className="text-xl font-serif font-medium mb-3">{v.leadPopup.title}</h3>
              {v.leadPopup.bodyHtml ? (
                <div
                  className="text-sm text-muted-foreground mb-6 space-y-2"
                  dangerouslySetInnerHTML={{ __html: v.leadPopup.bodyHtml }}
                />
              ) : null}
              <div className="flex flex-wrap gap-3">
                <a
                  href={v.leadPopup.btnHref}
                  className="inline-flex px-5 py-2.5 rounded-full bg-gold text-gold-foreground font-medium"
                  onClick={() => setLeadOpen(false)}
                >
                  {v.leadPopup.btnLabel}
                </a>
                <button
                  type="button"
                  className="inline-flex px-5 py-2.5 rounded-full border border-border hover:bg-secondary"
                  onClick={() => setLeadOpen(false)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
