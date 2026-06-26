import { documentPublicUrl } from "@/lib/api";
import type { MergedTemplateInput } from "@/lib/admin-preview-snapshot";

const FALLBACK_HERO_BG =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=80";

export type HeroBgKind = "image" | "color" | "gradient";

function docUrl(id: unknown): string | null {
  const n = Number(id);
  return documentPublicUrl(Number.isFinite(n) && n > 0 ? n : null);
}

/** Resolve document id from g6 gallery rows (camelCase or legacy snake_case keys). */
function galleryItemDocId(it: Record<string, unknown>): unknown {
  const keys = ["mediaDocId", "media_doc_id", "imageDocId", "image_doc_id"];
  for (const k of keys) {
    const v = it[k];
    const n = Number(v);
    if (Number.isFinite(n) && n > 0) {
      return v;
    }
  }
  return null;
}

function galleryItemMediaSrc(it: Record<string, unknown>): string | null {
  const preview = String(it["_previewImageUrl"] ?? it["_preview_image_url"] ?? "").trim();
  if (preview.length > 0) {
    return preview;
  }
  return docUrl(galleryItemDocId(it));
}

/** g11 isActive from API / snapshot (boolean, string, number). */
function overlayIsActiveOn(raw: unknown, whenMissing: boolean): boolean {
  if (raw === undefined || raw === null || raw === "") {
    return whenMissing;
  }
  if (raw === 1 || raw === true) {
    return true;
  }
  if (typeof raw === "string") {
    const t = raw.trim().toLowerCase();
    if (t === "1" || t === "true" || t === "yes" || t === "on") {
      return true;
    }
  }
  const n = Number(raw);
  return Number.isFinite(n) && n === 1;
}

function asRecordArray(v: unknown): Record<string, unknown>[] {
  return Array.isArray(v) ? (v as Record<string, unknown>[]) : [];
}

function dedupeAmenityLabels(labels: string[], max: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of labels) {
    const s = raw.trim();
    if (!s) continue;
    const k = s.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(s);
    if (out.length >= max) break;
  }
  return out;
}

function navHref(url: string | undefined | null): string {
  const u = (url || "").trim();
  if (!u) return "#home";
  if (u.startsWith("#")) return u;
  if (u === "/" || u === "/home") return "#home";
  const m = u.match(/^\/([^#?]+)/);
  if (m) return `#${m[1].split("/").pop() || "home"}`;
  return u;
}

export type CozyLegalPageSection = { heading: string; body: string };

export type CozyLegalPageBlock = {
  sectionId: string;
  href: string;
  visible: boolean;
  pageTitle: string;
  intro: string;
  lastUpdated: string;
  sections: CozyLegalPageSection[];
};

function mapCozyLegalPageBlock(
  meta: Record<string, unknown>,
  sectionsRaw: unknown,
  fallbackSlug: string,
  fallbackTitle: string,
): CozyLegalPageBlock {
  const slug = String(meta["slug"] || fallbackSlug).trim() || fallbackSlug;
  const path = slug.startsWith("/") ? slug : `/${slug}`;
  const href = navHref(path);
  const sectionId = href.startsWith("#") ? href.slice(1) : "privacy";
  const sections = asRecordArray(sectionsRaw)
    .filter((s) => Number(s["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((s) => ({
      heading: String(s["heading"] || "").trim(),
      body: String(s["content"] || "").trim(),
    }))
    .filter((s) => s.heading.length > 0 || s.body.length > 0);
  const lastUp = String(meta["lastUpdated"] ?? meta["last_updated"] ?? "").trim();
  const eff = String(meta["effectiveDate"] ?? meta["effective_date"] ?? "").trim();
  const lastUpdated = [lastUp, eff].filter(Boolean).join(lastUp && eff ? " · " : "");
  return {
    sectionId,
    href,
    visible: Number(meta["isActive"] ?? meta["is_active"] ?? 1) !== 0,
    pageTitle: String(meta["pageTitle"] ?? meta["page_title"] ?? fallbackTitle).trim() || fallbackTitle,
    intro: String(meta["intro"] || "").trim(),
    lastUpdated,
    sections,
  };
}

function externalHref(url: string): string {
  const u = (url || "").trim();
  if (!u) return "#";
  if (u.startsWith("http://") || u.startsWith("https://")) return u;
  if (u.startsWith("/")) return u;
  return `https://${u}`;
}

function platformShortLabel(platform: string): string {
  const p = (platform || "").toLowerCase();
  if (p.includes("instagram")) return "Instagram";
  if (p.includes("twitter") || p === "x") return "X";
  if (p.includes("youtube")) return "YouTube";
  if (p.includes("linkedin")) return "LinkedIn";
  if (p.includes("facebook")) return "Facebook";
  if (p.includes("tiktok")) return "TikTok";
  const t = (platform || "").trim();
  return t.length > 0 ? t.slice(0, 18) : "Social";
}

function headerCtaHref(raw: string, fallback: string): string {
  const t = raw.trim();
  if (!t) return fallback;
  if (t.startsWith("http://") || t.startsWith("https://")) return t;
  return navHref(t);
}

function parseHeaderBool01(raw: unknown, defaultVal: boolean): boolean {
  if (raw === undefined || raw === null || raw === "") return defaultVal;
  if (typeof raw === "boolean") return raw;
  const n = Number(raw);
  if (Number.isFinite(n)) return n !== 0;
  const s = String(raw).toLowerCase();
  if (s === "true" || s === "yes" || s === "on") return true;
  if (s === "false" || s === "no" || s === "off") return false;
  return defaultVal;
}

function clamp01(n: number): number {
  if (!Number.isFinite(n)) return 0.45;
  return Math.min(1, Math.max(0, n));
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace("#", "").trim();
  if (h.length === 3) {
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
    };
  }
  if (h.length === 6) {
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return { r, g, b };
    }
  }
  return { r: 15, g: 23, b: 42 };
}

function hexToRgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r},${g},${b},${clamp01(alpha)})`;
}

function normalizeHeroBgKind(raw: unknown): HeroBgKind {
  const t = String(raw || "image").toLowerCase();
  if (t === "color" || t === "solid") return "color";
  if (t === "gradient") return "gradient";
  return "image";
}

function pickHeroImageLayerUrl(hero: Record<string, unknown> | null, slides: unknown[] | null): string {
  const h = hero || {};
  const previewHero = String(h["_previewBgUrl"] || "").trim();
  if (previewHero) return previewHero;
  const fromHero = docUrl(h["bgImageDocId"]);
  if (fromHero) return fromHero;
  const slide0 = (slides && slides[0]) as Record<string, unknown> | undefined;
  if (slide0) {
    const pv = String(slide0["_previewBgUrl"] || "").trim();
    if (pv) return pv;
    const u = docUrl(slide0["bgImageDocId"]) || docUrl(slide0["mediaDocId"]);
    if (u) return u;
  }
  return FALLBACK_HERO_BG;
}

function slideHasOwnImage(slide: Record<string, unknown>): boolean {
  if (String(slide["_previewBgUrl"] || "").trim()) return true;
  return Boolean(docUrl(slide["bgImageDocId"]) || docUrl(slide["mediaDocId"]));
}

function pickSlideImageUrl(slide: Record<string, unknown>): string {
  const pv = String(slide["_previewBgUrl"] || "").trim();
  if (pv) return pv;
  return docUrl(slide["bgImageDocId"]) || docUrl(slide["mediaDocId"]) || FALLBACK_HERO_BG;
}

type CozyHeroLayerPack = {
  heroBgKind: HeroBgKind;
  heroBackgroundColor: string;
  heroBackgroundImage: string;
  heroBackgroundSize: string;
  heroBackgroundPosition: string;
};

function packCozyHeroLayersFromHero(hero: Record<string, unknown>, slidesFallback: Record<string, unknown>[]): CozyHeroLayerPack {
  const heroBgKind = normalizeHeroBgKind(hero["bgType"] ?? hero["bg_type"]);
  const heroBgColor = String(hero["bgColor"] || "#0f172a").trim() || "#0f172a";
  const heroOverlayColor = String(hero["overlayColor"] || "#020617").trim() || "#020617";
  const heroOverlayOpacity = clamp01(Number(hero["overlayOpacity"] ?? 0.45));
  if (heroBgKind === "image") {
    const imgUrl = pickHeroImageLayerUrl(hero, slidesFallback);
    return {
      heroBgKind: "image",
      heroBackgroundColor: "#0A0A0A",
      heroBackgroundImage: `linear-gradient(180deg, ${hexToRgba(heroOverlayColor, heroOverlayOpacity * 0.45)} 0%, ${hexToRgba(heroOverlayColor, heroOverlayOpacity * 0.75)} 55%, rgba(0,0,0,.82) 100%), url(${imgUrl})`,
      heroBackgroundSize: "cover, cover",
      heroBackgroundPosition: "center center, center center",
    };
  }
  if (heroBgKind === "color") {
    return {
      heroBgKind: "color",
      heroBackgroundColor: heroBgColor,
      heroBackgroundImage: `linear-gradient(180deg, ${hexToRgba(heroOverlayColor, heroOverlayOpacity * 0.65)} 0%, ${hexToRgba(heroOverlayColor, heroOverlayOpacity * 0.18)} 55%, transparent 90%)`,
      heroBackgroundSize: "100% 100%",
      heroBackgroundPosition: "center center",
    };
  }
  return {
    heroBgKind: "gradient",
    heroBackgroundColor: heroBgColor,
    heroBackgroundImage: `linear-gradient(135deg, ${heroBgColor} 0%, ${heroOverlayColor} 100%)`,
    heroBackgroundSize: "100% 100%",
    heroBackgroundPosition: "center center",
  };
}

function packCozyHeroLayersFromSlide(
  slide: Record<string, unknown>,
  hero: Record<string, unknown>,
  heroFallback: CozyHeroLayerPack,
): CozyHeroLayerPack {
  const slideBg = String(slide["bgColor"] || "").trim();
  const overlayColor = String(slide["overlayColor"] || hero["overlayColor"] || "#020617").trim() || "#020617";
  const overlayOpacity = clamp01(Number(slide["overlayOpacity"] ?? hero["overlayOpacity"] ?? 0.45));
  if (slideHasOwnImage(slide)) {
    const imgUrl = pickSlideImageUrl(slide);
    return {
      heroBgKind: "image",
      heroBackgroundColor: "#0A0A0A",
      heroBackgroundImage: `linear-gradient(180deg, ${hexToRgba(overlayColor, overlayOpacity * 0.45)} 0%, ${hexToRgba(overlayColor, overlayOpacity * 0.75)} 55%, rgba(0,0,0,.82) 100%), url(${imgUrl})`,
      heroBackgroundSize: "cover, cover",
      heroBackgroundPosition: "center center, center center",
    };
  }
  if (slideBg) {
    return {
      heroBgKind: "color",
      heroBackgroundColor: slideBg,
      heroBackgroundImage: `linear-gradient(180deg, ${hexToRgba(overlayColor, overlayOpacity * 0.65)} 0%, ${hexToRgba(overlayColor, overlayOpacity * 0.18)} 55%, transparent 90%)`,
      heroBackgroundSize: "100% 100%",
      heroBackgroundPosition: "center center",
    };
  }
  return { ...heroFallback };
}

function mediaPosFor(record: Record<string, unknown>, hero: Record<string, unknown>): "left" | "right" | "center" {
  const pos = String(record["mediaPosition"] || hero["mediaPosition"] || "right").toLowerCase();
  return pos === "left" ? "left" : pos === "center" || pos === "centre" ? "center" : "right";
}

export type CozyNavLink = { label: string; href: string; highlighted: boolean };

export type CozyNavChrome = {
  isSticky: boolean;
  isTransparent: boolean;
  bgColor: string;
  textColor: string;
  stickyBgColor: string;
};

export type CozyTopBarStrip = {
  visible: boolean;
  announcement: string;
  /** Resolved href (internal paths mapped with `navHref`). */
  announcementUrl: string;
  email: string;
  phone: string;
  showEmail: boolean;
  showPhone: boolean;
  showSocial: boolean;
  bgColor: string;
  textColor: string;
};

export type CozyRoomCard = {
  name: string;
  price: number;
  img: string;
  blurb: string;
  amenities: string[];
};

export type CozyGalleryTile = { src: string; h: "tall" | "short"; isVideo?: boolean };

/** g3 `trusted-brand-logos` — `clientLogos` + `clientLogoItems`. */
export type CozyTrustedLogoItem = { src: string; label: string; href: string };
export type CozyTrustedStrip = {
  visible: boolean;
  title: string;
  subtitle: string;
  isGrayscale: boolean;
  items: CozyTrustedLogoItem[];
};

/** g4 `stats-and-partners` — `statsSection` + `statItems`. */
export type CozyStatChip = {
  figure: string;
  suffix: string;
  label: string;
  description: string;
};
export type CozyStatsSection = {
  visible: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  items: CozyStatChip[];
};

export type CozyAmenityRow = { label: string };

export type CozyContactFormField = {
  label: string;
  fieldName: string;
  fieldType: string;
  placeholder: string;
  required: boolean;
  options: string;
};

export type CozyFooterLink = { label: string; href: string };

export type CozySocialLink = { label: string; href: string; ariaLabel: string };

export type CozyCookieBar = {
  visible: boolean;
  message: string;
  acceptLabel: string;
  rejectLabel: string;
  policyLabel: string;
  policyHref: string;
  bgColor: string;
  textColor: string;
};

export type CozyFloatingAction = {
  label: string;
  href: string;
  bgColor: string;
  iconColor: string;
};

export type CozyLeadPopup = {
  visible: boolean;
  title: string;
  bodyHtml: string;
  btnLabel: string;
  btnHref: string;
  triggerDelayMs: number;
  imageUrl: string | null;
};

export type CozyPageMeta = {
  documentTitle: string;
  metaDescription: string;
  ogTitle: string;
  ogImageUrl: string | null;
};

/** One hero frame (single hero or carousel slide). */
export type CozyHeroSlideVisual = {
  heroBgKind: HeroBgKind;
  heroBackgroundColor: string;
  heroBackgroundImage: string;
  heroBackgroundSize: string;
  heroBackgroundPosition: string;
  heroEyebrow: string;
  heroTitleHtml: string;
  heroLede: string;
  heroCopyCentered: boolean;
  heroCtaPrimary: { label: string; href: string };
  heroCtaSecondary: { label: string; href: string };
  heroMediaUrl: string | null;
  heroMediaPosition: "left" | "right" | "center";
};

export type CozyMilestone = { year: string; label: string };
export type CozyTeamMember = { name: string; role: string; bio: string; photoUrl: string | null };
export type CozyStorySection = {
  visible: boolean;
  aboutEyebrow: string;
  aboutTitleHtml: string;
  aboutParas: string[];
  founderName: string;
  founderTitle: string;
  portraitUrl: string | null;
  milestones: CozyMilestone[];
  teamVisible: boolean;
  teamTag: string;
  teamTitleHtml: string;
  teamIntro: string;
  teamCols: number;
  teamMembers: CozyTeamMember[];
};

export type CozyTestimonialItem = {
  quote: string;
  author: string;
  role: string;
  avatarUrl: string | null;
  rating: number;
};
export type CozyTestimonialsBlock = {
  visible: boolean;
  tag: string;
  titleHtml: string;
  sub: string;
  items: CozyTestimonialItem[];
};

export type CozyAwardItem = { name: string; issuer: string; year: string; description: string; badgeUrl: string | null };
export type CozyAwardsStrip = {
  visible: boolean;
  title: string;
  subtitle: string;
  items: CozyAwardItem[];
};

export type CozyFaqItem = { question: string; answer: string };
export type CozyFaqBlock = {
  visible: boolean;
  tag: string;
  titleHtml: string;
  items: CozyFaqItem[];
};

export type CozyLandingView = {
  revision: string;
  isLoading: boolean;
  websiteId: number | null;
  brandInitial: string;
  brandName: string;
  logoUrl: string | null;
  /** Optional logo for light / solid header bar (e.g. after scroll). */
  logoUrlDark: string | null;
  navChrome: CozyNavChrome;
  topBarStrip: CozyTopBarStrip;
  navLinks: CozyNavLink[];
  headerCta: { label: string; href: string; visible: boolean; openNewTab: boolean };
  heroEyebrow: string;
  heroTitleHtml: string;
  heroLede: string;
  heroBgKind: HeroBgKind;
  heroBackgroundColor: string;
  heroBackgroundImage: string;
  heroBackgroundSize: string;
  heroBackgroundPosition: string;
  heroCopyCentered: boolean;
  heroCtaPrimary: { label: string; href: string };
  heroCtaSecondary: { label: string; href: string };
  heroMediaUrl: string | null;
  heroMediaPosition: "left" | "right" | "center";
  /** Multi-slide hero (empty → use flat hero* fields only). */
  heroSlides: CozyHeroSlideVisual[];
  heroCarouselAutoplay: boolean;
  heroCarouselIntervalMs: number;
  heroCarouselShowDots: boolean;
  heroCarouselShowArrows: boolean;
  heroCarouselLoop: boolean;
  /** g5 */
  storySection: CozyStorySection;
  /** From g6 portfolio; empty → page uses built-in static room cards. */
  roomCards: CozyRoomCard[];
  roomsSectionEyebrow: string;
  roomsSectionTitle: string;
  roomsSectionSub: string;
  /** From g6 gallery; empty → page uses built-in static gallery. */
  galleryTiles: CozyGalleryTile[];
  gallerySectionEyebrow: string;
  gallerySectionTitle: string;
  /** g6 — guest voices */
  testimonials: CozyTestimonialsBlock;
  /** g6 — badges / recognition */
  awards: CozyAwardsStrip;
  /** g3 */
  trustedStrip: CozyTrustedStrip;
  /** g4 */
  statsSection: CozyStatsSection;
  /** g7 — empty → static amenity icons in the page. */
  amenityRows: CozyAmenityRow[];
  amenitiesSectionEyebrow: string;
  amenitiesSectionTitle: string;
  amenitiesSectionSub: string;
  /** g8 */
  faq: CozyFaqBlock;
  legalPrivacyPage: CozyLegalPageBlock;
  legalTermsPage: CozyLegalPageBlock;
  legalRefundPage: CozyLegalPageBlock;
  /** g9 */
  contactTag: string;
  contactTitleHtml: string;
  contactSub: string;
  contactShowForm: boolean;
  contactSuccessMessage: string;
  contactFormTitle: string;
  contactFormFields: CozyContactFormField[];
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  contactMapEmbedUrl: string | null;
  contactShowMap: boolean;
  /** g10 */
  footerMainVisible: boolean;
  footerBottomVisible: boolean;
  footerBlurb: string;
  footerCopyright: string;
  footerExplore: { heading: string; links: CozyFooterLink[] };
  footerOwners: { heading: string; links: CozyFooterLink[] };
  footerShowSocial: boolean;
  footerSocials: CozySocialLink[];
  legalPrivacyLabel: string;
  legalTermsLabel: string;
  legalRefundLabel: string;
  legalPrivacyHref: string;
  legalTermsHref: string;
  legalRefundHref: string;
  legalRefundVisible: boolean;
  /** g11 */
  cookieBar: CozyCookieBar;
  floatingActions: CozyFloatingAction[];
  leadPopup: CozyLeadPopup;
  /** g12 + runtime head sync in the page component */
  pageMeta: CozyPageMeta;
};

const DEFAULT_NAV: CozyNavLink[] = [
  { label: "Rooms", href: "#rooms", highlighted: false },
  { label: "Amenities", href: "#amenities", highlighted: false },
  { label: "Gallery", href: "#gallery", highlighted: false },
  { label: "Contact", href: "#contact", highlighted: false },
];

export function buildCozyLandingView(data: MergedTemplateInput): CozyLandingView {
  const g1 = (data.topHeaderNav || {}) as Record<string, unknown>;
  const header = (g1["header"] || {}) as Record<string, unknown>;
  const menus = (g1["navMenus"] || []) as Record<string, unknown>[];

  const headerMenu =
    menus.find((m) => String(m["location"] || "").toLowerCase() === "header") || menus[0] || {};
  const items = (headerMenu["items"] || []) as Record<string, unknown>[];
  let navLinks: CozyNavLink[] =
    items.length > 0
      ? items
          .filter((it) => Number(it["isActive"]) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .map((it) => ({
            label: String(it["label"] || "Link"),
            href: navHref(String(it["url"] || "#")),
            highlighted: Number(it["isHighlighted"]) === 1,
          }))
      : DEFAULT_NAV;

  const logoPreview = String(header["_previewLogoUrl"] || "").trim();
  const logoDarkPreview = String(header["_previewLogoDarkUrl"] || "").trim();
  const logoUrl =
    (logoPreview || docUrl(header["logoDocId"] ?? header["logo_doc_id"]) || "").trim() || null;
  const logoUrlDark =
    (logoDarkPreview || docUrl(header["logoDarkDocId"] ?? header["logo_dark_doc_id"]) || "").trim() || null;
  const logoAlt = String(header["logoAlt"] || "Cedar Pine Motel").trim();
  const brandName = logoAlt.length > 0 ? logoAlt : "Cedar Pine Motel";
  const brandInitial = brandName.trim().charAt(0).toUpperCase() || "C";

  const showCta = parseHeaderBool01(header["showCtaButton"] ?? header["show_cta_button"], true);
  const headerCta = {
    visible: showCta,
    label: String(header["ctaLabel"] || "Book Now").trim() || "Book Now",
    href: headerCtaHref(String(header["ctaUrl"] ?? header["cta_url"] ?? "").trim(), "#rooms"),
    openNewTab: parseHeaderBool01(header["ctaOpenNewTab"] ?? header["cta_open_new_tab"], false),
  };

  const navChrome: CozyNavChrome = {
    isSticky: parseHeaderBool01(header["isSticky"] ?? header["is_sticky"], true),
    isTransparent: parseHeaderBool01(header["isTransparent"] ?? header["is_transparent"], true),
    bgColor: String(header["bgColor"] ?? header["bg_color"] ?? "#FFF8F0").trim() || "#FFF8F0",
    textColor: String(header["textColor"] ?? header["text_color"] ?? "#1A1A1A").trim() || "#1A1A1A",
    stickyBgColor:
      String(header["stickyBgColor"] ?? header["sticky_bg_color"] ?? "").trim() || "rgba(255, 248, 240, 0.92)",
  };

  const topBar = (g1["topBar"] || {}) as Record<string, unknown>;
  const topBarActive = Number(topBar["isActive"] ?? topBar["is_active"] ?? 1) !== 0;
  /** Public bundles may omit `isEnabled`; default on so announcement text still shows. */
  const topBarEnabled = Number(topBar["isEnabled"] ?? topBar["is_enabled"] ?? 1) !== 0;
  const announcement = String(topBar["announcement"] ?? "").trim();
  const announcementUrlRaw = String(topBar["announcementUrl"] ?? topBar["announcement_url"] ?? "").trim();
  const announcementUrl = (() => {
    if (!announcementUrlRaw) return "";
    if (announcementUrlRaw.startsWith("http://") || announcementUrlRaw.startsWith("https://")) {
      return announcementUrlRaw;
    }
    return navHref(announcementUrlRaw);
  })();
  const tbEmail = String(topBar["email"] ?? "").trim();
  const tbPhone = String(topBar["phone"] ?? "").trim();
  const showEmail = Number(topBar["showEmail"] ?? topBar["show_email"] ?? 0) === 1 && tbEmail.length > 0;
  const showPhone = Number(topBar["showPhone"] ?? topBar["show_phone"] ?? 0) === 1 && tbPhone.length > 0;
  const showSocial = Number(topBar["showSocial"] ?? topBar["show_social"] ?? 0) === 1;
  const tbBg = String(topBar["bgColor"] ?? topBar["bg_color"] ?? "#1a1510").trim() || "#1a1510";
  const tbFg = String(topBar["textColor"] ?? topBar["text_color"] ?? "#FFF8F0").trim() || "#FFF8F0";
  const topBarHasContent = announcement.length > 0 || showEmail || showPhone || showSocial;
  const topBarStrip: CozyTopBarStrip = {
    visible: topBarActive && topBarEnabled && topBarHasContent,
    announcement,
    announcementUrl,
    email: tbEmail,
    phone: tbPhone,
    showEmail,
    showPhone,
    showSocial,
    bgColor: tbBg,
    textColor: tbFg,
  };

  const g2 = (data.heroCarousel || {}) as Record<string, unknown>;
  const hero = (g2["hero"] || {}) as Record<string, unknown>;
  const slides = asRecordArray(g2["carouselSlides"]);
  const carouselMeta = (g2["carousel"] || {}) as Record<string, unknown>;

  const titleRawDefault =
    String(
      hero["title"] ??
        hero["hero_title"] ??
        hero["heading"] ??
        "Restful stays on the open road.",
    ).trim() || "Restful stays on the open road.";
  const heroEyebrowDefault =
    String(
      hero["subtitle"] ?? hero["hero_subtitle"] ?? hero["tagline"] ?? "Highway 41 · Est. 1972",
    ).trim() || "Highway 41 · Est. 1972";
  const heroLedeDefault = String(
    hero["description"] ??
      hero["hero_description"] ??
      "A warm welcome, a soft pillow, and a strong cup of coffee in the morning — everything you need for the long drive ahead.",
  ).trim();

  const defaultHeroPrimary = {
    label: String(hero["primaryBtnLabel"] || "Book Now"),
    href: navHref(String(hero["primaryBtnUrl"] || "#rooms")),
  };
  const heroCtaSecondary = {
    label: String(hero["secondaryBtnLabel"] || "Explore the Motel"),
    href: navHref(String(hero["secondaryBtnUrl"] || "#amenities")),
  };

  const heroFallbackLayers = packCozyHeroLayersFromHero(hero, slides);
  const carouselActive = Number(carouselMeta["isActive"] ?? 1) !== 0;
  const activeCarouselSlides = slides
    .filter((s) => Number(s["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]));

  const mediaPreview = String(hero["_previewMediaUrl"] || "").trim();
  const heroMediaUrlHeroLevel = mediaPreview || docUrl(hero["mediaDocId"]) || null;

  const heroSlides: CozyHeroSlideVisual[] =
    carouselActive && activeCarouselSlides.length > 0
      ? activeCarouselSlides.map((slide) => {
          const layers = packCozyHeroLayersFromSlide(slide, hero, heroFallbackLayers);
          // Hero tab copy is the single source of truth for the visible headline. Slides
          // control backgrounds, media, and per-slide CTAs — not alternate H1/tagline text.
          const titleRaw = titleRawDefault;
          const heroTitleHtmlSlide = titleRaw.replace(/\n/g, "<br />");
          const heroEyebrowSlide = heroEyebrowDefault;
          const heroLedeSlide = heroLedeDefault;
          const btnLbl = String(slide["btnLabel"] || "").trim();
          const btnUrlRaw = String(slide["btnUrl"] || "").trim();
          const heroCtaPrimarySlide = {
            label: btnLbl || defaultHeroPrimary.label,
            href: navHref(btnUrlRaw || String(hero["primaryBtnUrl"] || "#rooms")),
          };
          const mprev = String(slide["_previewMediaUrl"] || "").trim();
          const heroMediaUrlSlide = mprev || docUrl(slide["mediaDocId"]) || heroMediaUrlHeroLevel;
          const heroMediaPositionSlide = mediaPosFor(slide, hero);
          const heroCopyCenteredSlide = Boolean(heroMediaUrlSlide && heroMediaPositionSlide === "center");
          return {
            ...layers,
            heroEyebrow: heroEyebrowSlide,
            heroTitleHtml: heroTitleHtmlSlide,
            heroLede: heroLedeSlide,
            heroCopyCentered: heroCopyCenteredSlide,
            heroCtaPrimary: heroCtaPrimarySlide,
            heroCtaSecondary: { ...heroCtaSecondary },
            heroMediaUrl: heroMediaUrlSlide,
            heroMediaPosition: heroMediaPositionSlide,
          };
        })
      : [];

  const firstSlide = heroSlides[0];
  const heroTitleHtml = firstSlide?.heroTitleHtml ?? titleRawDefault.replace(/\n/g, "<br />");
  const heroEyebrow = firstSlide?.heroEyebrow ?? heroEyebrowDefault;
  const heroLede = firstSlide?.heroLede ?? heroLedeDefault;
  const heroBgKind = firstSlide?.heroBgKind ?? heroFallbackLayers.heroBgKind;
  const heroBackgroundColor = firstSlide?.heroBackgroundColor ?? heroFallbackLayers.heroBackgroundColor;
  const heroBackgroundImage = firstSlide?.heroBackgroundImage ?? heroFallbackLayers.heroBackgroundImage;
  const heroBackgroundSize = firstSlide?.heroBackgroundSize ?? heroFallbackLayers.heroBackgroundSize;
  const heroBackgroundPosition = firstSlide?.heroBackgroundPosition ?? heroFallbackLayers.heroBackgroundPosition;
  const heroCtaPrimary = firstSlide?.heroCtaPrimary ?? defaultHeroPrimary;

  const speedRaw = Number(carouselMeta["autoplaySpeed"]);
  const secRaw = Number(carouselMeta["autoplaySeconds"]);
  const heroCarouselIntervalMs =
    Number.isFinite(speedRaw) && speedRaw >= 500
      ? Math.min(60_000, Math.max(1500, Math.round(speedRaw)))
      : Math.min(60_000, Math.max(1500, Math.round((Number.isFinite(secRaw) ? secRaw : 5) * 1000)));
  const heroCarouselAutoplay =
    carouselActive && heroSlides.length > 1 && Number(carouselMeta["autoplay"] ?? 1) !== 0;
  const heroCarouselShowDots =
    carouselActive && heroSlides.length > 1 && Number(carouselMeta["showDots"] ?? 1) !== 0;
  const heroCarouselShowArrows =
    carouselActive && heroSlides.length > 1 && Number(carouselMeta["showArrows"] ?? 1) !== 0;
  const heroCarouselLoop = Number(carouselMeta["loop"] ?? 1) !== 0;

  const heroMediaPosition = firstSlide?.heroMediaPosition ?? mediaPosFor({}, hero);
  const heroMediaUrl = firstSlide?.heroMediaUrl ?? heroMediaUrlHeroLevel;
  const heroCopyCentered =
    firstSlide?.heroCopyCentered ?? Boolean(heroMediaUrl && heroMediaPosition === "center");

  const g3api = (data.trustedBrandLogos || {}) as Record<string, unknown>;
  const clientLogosMeta = (g3api["clientLogos"] || {}) as Record<string, unknown>;
  const clientLogoRows = asRecordArray(g3api["clientLogoItems"]);
  const trustedLogoItems: CozyTrustedLogoItem[] =
    clientLogoRows.length > 0
      ? clientLogoRows
          .filter((it) => Number(it["isActive"]) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .map((it) => {
            const preview = String(it["_previewLogoUrl"] || "").trim();
            const src = (preview || docUrl(it["logoDocId"]) || "").trim();
            const nameRaw = String(
              it["name"] ?? it["company_name"] ?? it["partner_name"] ?? it["title"] ?? "",
            ).trim();
            const websiteUrl = String(it["websiteUrl"] ?? it["website_url"] ?? "").trim();
            const href =
              websiteUrl && (websiteUrl.startsWith("http") || websiteUrl.startsWith("/"))
                ? websiteUrl
                : "#";
            return { src, label: nameRaw || "Partner", href };
          })
          .filter((t) => t.src.length > 0)
      : [];
  const trustedStrip: CozyTrustedStrip = {
    visible:
      Number(clientLogosMeta["isActive"] ?? clientLogosMeta["is_active"] ?? 1) !== 0 &&
      trustedLogoItems.length > 0,
    title: String(clientLogosMeta["title"] || "As featured in").trim() || "As featured in",
    subtitle: String(clientLogosMeta["subtitle"] || "").trim(),
    isGrayscale: Number(clientLogosMeta["isGrayscale"] ?? clientLogosMeta["is_grayscale"] ?? 1) === 1,
    items: trustedLogoItems,
  };

  const g4 = (data.statsPartners || {}) as Record<string, unknown>;
  const statSection = (g4["statsSection"] || {}) as Record<string, unknown>;
  const statItemsRaw = asRecordArray(g4["statItems"]);
  const statSectionActive = Number(statSection["isActive"] ?? statSection["is_active"] ?? 1) !== 0;
  const statsItems: CozyStatChip[] =
    statSectionActive && statItemsRaw.length > 0
      ? statItemsRaw
          .filter((it) => Number(it["isActive"]) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .slice(0, 6)
          .map((it) => ({
            figure: String(it["number"] ?? it["statNumber"] ?? "").trim() || "—",
            suffix: String(it["suffix"] || "").trim(),
            label: String(it["label"] || "").trim() || "Stat",
            description: String(it["description"] ?? "").trim(),
          }))
      : [];
  const statsSection: CozyStatsSection = {
    visible: statSectionActive && statsItems.length > 0,
    eyebrow: String(statSection["subtitle"] || "").trim() || "By the numbers",
    title: String(statSection["title"] || "The motel, in a glance.").trim() || "The motel, in a glance.",
    subtitle: String(statSection["description"] || "").trim(),
    items: statsItems,
  };

  const g5 = (data.aboutTeamMilestones || {}) as Record<string, unknown>;
  const about = (g5["about"] || {}) as Record<string, unknown>;
  const aboutActive = Number(about["isActive"] ?? about["is_active"] ?? 1) !== 0;
  const aboutTitleRaw = String(about["title"] || "").trim();
  const aboutTitleHtml = aboutTitleRaw.replace(/\n/g, "<br />") || "Family-run since<br />1972 on Highway 41.";
  const aboutEyebrow = String(about["subtitle"] || "").trim() || "Our story";
  const aboutParas = [about["description"], about["mission"], about["vision"]]
    .map((x) => String(x || "").trim())
    .filter(Boolean);
  const milestonesRaw = asRecordArray(g5["milestones"]);
  const milestones: CozyMilestone[] =
    milestonesRaw.length > 0
      ? milestonesRaw
          .filter((m) => Number(m["isActive"]) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .map((m) => ({
            year: String(m["year"] || "").trim(),
            label: String(m["title"] || "").trim(),
          }))
          .filter((m) => m.year.length > 0 || m.label.length > 0)
      : [];
  const founderName = String(about["founderName"] ?? about["founder_name"] ?? "").trim();
  const founderTitle = String(about["founderTitle"] ?? about["founder_title"] ?? "").trim();
  const portraitUrl =
    String(about["_previewImageUrl"] || "").trim() || docUrl(about["imageDocId"]) || null;

  const teamSection = (g5["teamSection"] || {}) as Record<string, unknown>;
  const teamMembersRaw = asRecordArray(g5["teamMembers"]);
  const teamColsRaw = Number(teamSection["cols"]);
  const teamMemberCols = Math.min(
    4,
    Math.max(1, Number.isFinite(teamColsRaw) && teamColsRaw > 0 ? Math.floor(teamColsRaw) : 3),
  );
  const teamMemberRows: CozyTeamMember[] = teamMembersRaw
    .filter((m) => Number(m["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((m) => {
      const prev = String(m["_previewPhotoUrl"] || "").trim();
      const src = (prev || docUrl(m["photoDocId"]) || "").trim();
      const nm = String(m["name"] || "").trim();
      const designation = String(m["designation"] ?? "").trim();
      const dept = String(m["department"] ?? "").trim();
      const role = [designation, dept].filter(Boolean).join(" · ");
      return {
        name: nm || "Team member",
        role: role || "Staff",
        bio: String(m["bio"] || "").trim(),
        photoUrl: src.length > 0 ? src : null,
      };
    });
  const teamSectionActive = Number(teamSection["isActive"] ?? teamSection["is_active"] ?? 1) !== 0;
  const teamVisible = teamSectionActive && teamMemberRows.length > 0;
  const teamTitleRaw = String(teamSection["title"] || "Meet the team").trim();
  const teamTitleHtml = teamTitleRaw.replace(/\n/g, "<br />") || "Meet the team";
  const teamIntro = String(teamSection["description"] || "").trim();
  const teamTag = String(teamSection["subtitle"] || "").trim() || "People";

  const storySection: CozyStorySection = {
    visible:
      aboutActive &&
      (Boolean(aboutTitleRaw) ||
        aboutParas.length > 0 ||
        milestones.length > 0 ||
        teamVisible ||
        Boolean(portraitUrl)),
    aboutEyebrow: aboutEyebrow,
    aboutTitleHtml,
    aboutParas,
    founderName,
    founderTitle,
    portraitUrl,
    milestones,
    teamVisible,
    teamTag,
    teamTitleHtml,
    teamIntro,
    teamCols: teamMemberCols,
    teamMembers: teamMemberRows,
  };

  const g6 = (data.reviewsPortfolioGallery || {}) as Record<string, unknown>;
  const portfolioSection = (g6["portfolioSection"] || {}) as Record<string, unknown>;
  const portfolioItems = asRecordArray(g6["portfolioItems"]);
  const portfolioSectionActive =
    Number(portfolioSection["isActive"] ?? portfolioSection["is_active"] ?? 1) !== 0;

  const activePortfolioItems =
    portfolioItems.length > 0
      ? portfolioItems
          .filter((it) => Number(it["isActive"]) !== 0)
          .sort((a, b) => {
            const fa = Number(a["isFeatured"] ?? a["is_featured"] ?? 0) === 1 ? 1 : 0;
            const fb = Number(b["isFeatured"] ?? b["is_featured"] ?? 0) === 1 ? 1 : 0;
            if (fa !== fb) return fb - fa;
            return Number(a["displayOrder"]) - Number(b["displayOrder"]);
          })
      : [];

  const FALLBACK_ROOM_IMG =
    "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80";

  const roomCards: CozyRoomCard[] =
    portfolioSectionActive && activePortfolioItems.length > 0
      ? activePortfolioItems.map((it) => {
          const desc = String(it["description"] || "").trim();
          const dollar = desc.match(/\$\s*([\d,]+)/);
          const perNight = desc.match(/([\d,]+)\s*(?:\/|\sper)\s*night/i);
          const raw = dollar ? dollar[1] : perNight ? perNight[1] : "";
          const priceNum = Number(String(raw).replace(/,/g, ""));
          const price = Number.isFinite(priceNum) && priceNum > 0 ? priceNum : 99;
          const thumb =
            String(it["_previewImageUrl"] || "").trim() ||
            docUrl(it["thumbnailDocId"]) ||
            docUrl(it["mediaDocId"]) ||
            "";
          const category = String(it["category"] || "").trim();
          const amenities = category
            ? category.split(/[,|]/).map((s) => s.trim()).filter(Boolean)
            : ["WiFi", "TV", "AC"];
          return {
            name: (String(it["title"] || "").trim() || "Room").trim(),
            price,
            img: thumb || FALLBACK_ROOM_IMG,
            blurb: desc.length > 0 ? desc.slice(0, 220) : "Comfortable stay with the essentials.",
            amenities: amenities.length > 0 ? amenities.slice(0, 6) : ["WiFi", "TV", "AC"],
          };
        })
      : [];

  const roomsSectionEyebrow = String(portfolioSection["subtitle"] || "Rooms & Rates").trim() || "Rooms & Rates";
  const roomsSectionTitle =
    String(portfolioSection["title"] || "Pick the room that fits your trip.").trim() ||
    "Pick the room that fits your trip.";
  const roomsSectionSub =
    String(
      portfolioSection["description"] ||
        "Every room comes with fresh linens, fast WiFi, and a quiet night's sleep.",
    ).trim() ||
    "Every room comes with fresh linens, fast WiFi, and a quiet night's sleep.";

  const gallerySection = (g6["gallerySection"] || {}) as Record<string, unknown>;
  const galleryItems = asRecordArray(g6["galleryItems"]);

  const galleryTiles: CozyGalleryTile[] =
    galleryItems.length > 0
      ? galleryItems
          .filter((it) => Number(it["isActive"] ?? it["is_active"] ?? 1) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .map((it, i) => {
            const src = galleryItemMediaSrc(it);
            if (!src) {
              return null;
            }
            const isVideo =
              String(it["mediaType"] ?? it["media_type"] ?? "")
                .toLowerCase()
                .trim() === "video";
            return { src, h: i % 3 === 0 ? "tall" : "short", isVideo };
          })
          .filter((t): t is CozyGalleryTile => t != null)
      : [];

  const gallerySectionEyebrow = String(gallerySection["subtitle"] || "Gallery").trim() || "Gallery";
  const gallerySectionTitle = String(gallerySection["title"] || "A look around.").trim() || "A look around.";

  const testimonialSection = (g6["testimonialSection"] || {}) as Record<string, unknown>;
  const testimonialsRaw = asRecordArray(g6["testimonials"]);
  const testimonialRows: CozyTestimonialItem[] = testimonialsRaw
    .filter((t) => Number(t["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((t) => {
      const designation = String(t["designation"] || "").trim();
      const company = String(t["company"] || "").trim();
      const role = [designation, company].filter(Boolean).join(" · ");
      const preview = String(t["_previewPhotoUrl"] || "").trim();
      const avatarUrl = preview || docUrl(t["photoDocId"]);
      return {
        quote: String(t["review"] || "").trim(),
        author: String(t["authorName"] || "Guest").trim(),
        role,
        avatarUrl: avatarUrl || null,
        rating: Math.min(5, Math.max(0, Number(t["rating"]) || 0)),
      };
    });
  const testimonials: CozyTestimonialsBlock = {
    visible:
      Number(testimonialSection["isActive"] ?? testimonialSection["is_active"] ?? 1) !== 0 &&
      testimonialRows.length > 0 &&
      testimonialRows.some((r) => r.quote.length > 0),
    tag: String(testimonialSection["subtitle"] || "").trim() || "Guest reviews",
    titleHtml: String(testimonialSection["title"] || "What travelers <em>say.</em>")
      .trim()
      .replace(/\n/g, "<br />") || "What travelers <em>say.</em>",
    sub: String(testimonialSection["description"] || "").trim() || "Word from the highway.",
    items: testimonialRows.filter((r) => r.quote.length > 0),
  };

  const awardSection = (g6["awardSection"] || {}) as Record<string, unknown>;
  const awardItemsRaw = asRecordArray(g6["awardItems"]);
  const awardSectionActive = Number(awardSection["isActive"] ?? awardSection["is_active"] ?? 1) !== 0;
  const awardsItems: CozyAwardItem[] =
    awardSectionActive && awardItemsRaw.length > 0
      ? awardItemsRaw
          .filter((a) => Number(a["isActive"]) !== 0)
          .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
          .map((a) => {
            const prev = String(a["_previewBadgeUrl"] || "").trim();
            const badgeUrl = prev || docUrl(a["badgeDocId"]) || null;
            return {
              name: String(a["name"] || "").trim() || "Award",
              issuer: String(a["issuer"] || "").trim(),
              year: String(a["year"] || "").trim(),
              description: String(a["description"] || "").trim(),
              badgeUrl,
            };
          })
          .filter((a) => a.name.length > 0 || a.description.length > 0 || Boolean(a.badgeUrl))
      : [];
  const awards: CozyAwardsStrip = {
    visible: awardSectionActive && awardsItems.length > 0,
    title: String(awardSection["title"] || "Awards & recognition").trim() || "Awards & recognition",
    subtitle: String(awardSection["subtitle"] || "").trim(),
    items: awardsItems,
  };

  const g7 = (data.servicesFeaturesPricing || {}) as Record<string, unknown>;
  const serviceSection = (g7["serviceSection"] || {}) as Record<string, unknown>;
  const servicesRaw = asRecordArray(g7["services"]);
  const serviceSectionActive =
    Number(serviceSection["isActive"] ?? serviceSection["is_active"] ?? 1) !== 0;
  const activeServices = serviceSectionActive
    ? servicesRaw
        .filter((it) => Number(it["isActive"]) !== 0)
        .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    : [];

  const featureSection = (g7["featureSection"] || {}) as Record<string, unknown>;
  const featureItemsRaw = asRecordArray(g7["featureItems"]);
  const featureSectionActive =
    Number(featureSection["isActive"] ?? featureSection["is_active"] ?? 1) !== 0;
  const activeFeatureItems = featureSectionActive
    ? featureItemsRaw
        .filter((it) => Number(it["isActive"]) !== 0)
        .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    : [];

  const amenityLabelCandidates: string[] = [];
  for (const s of activeServices) {
    const t = String(s["title"] || "").trim();
    if (t) amenityLabelCandidates.push(t);
  }
  for (const f of activeFeatureItems) {
    const t = String(f["title"] || "").trim();
    if (t) amenityLabelCandidates.push(t);
  }
  const amenityLabels = dedupeAmenityLabels(amenityLabelCandidates, 12);
  const amenityRows: CozyAmenityRow[] = amenityLabels.map((label) => ({ label }));

  const usingFeatureHead = activeFeatureItems.length > 0;
  const amenitiesSectionEyebrow = String(
    (usingFeatureHead ? featureSection["subtitle"] : serviceSection["subtitle"]) ||
      featureSection["subtitle"] ||
      serviceSection["subtitle"] ||
      "Amenities"
  ).trim() || "Amenities";
  const amenitiesSectionTitle = String(
    (usingFeatureHead ? featureSection["title"] : serviceSection["title"]) ||
      featureSection["title"] ||
      serviceSection["title"] ||
      "Everything you need, nothing you don't."
  ).trim() || "Everything you need, nothing you don't.";
  const amenitiesSectionSub = String(
    (usingFeatureHead ? featureSection["description"] : serviceSection["description"]) ||
      featureSection["description"] ||
      serviceSection["description"] ||
      ""
  ).trim();

  const g8 = (data.contentFaqLegal || {}) as Record<string, unknown>;
  const faqSection = (g8["faqSection"] || {}) as Record<string, unknown>;
  const faqItemsRaw = asRecordArray(g8["faqItems"]);
  const faqRows: CozyFaqItem[] = faqItemsRaw
    .filter((q) => Number(q["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((q) => ({
      question: String(q["question"] || "").trim(),
      answer: String(q["answer"] || "").trim(),
    }))
    .filter((q) => q.question.length > 0);
  const faq: CozyFaqBlock = {
    visible: Number(faqSection["isActive"] ?? faqSection["is_active"] ?? 1) !== 0 && faqRows.length > 0,
    tag: String(faqSection["subtitle"] || "").trim() || "FAQ",
    titleHtml: String(faqSection["title"] || "Questions & answers")
      .trim()
      .replace(/\n/g, "<br />") || "Questions & answers",
    items: faqRows,
  };

  const legalPrivacyMeta = (g8["legalPrivacy"] || {}) as Record<string, unknown>;
  const legalTermsMeta = (g8["legalTerms"] || {}) as Record<string, unknown>;
  const legalRefundMeta = (g8["legalRefund"] || {}) as Record<string, unknown>;
  const legalPrivacyPage = mapCozyLegalPageBlock(
    legalPrivacyMeta,
    g8["legalPrivacySections"],
    "/privacy",
    "Privacy Policy",
  );
  const legalTermsPage = mapCozyLegalPageBlock(
    legalTermsMeta,
    g8["legalTermsSections"],
    "/terms",
    "Terms of Service",
  );
  const legalRefundPage = mapCozyLegalPageBlock(
    legalRefundMeta,
    g8["legalRefundSections"],
    "/refund",
    "Refunds",
  );

  const g9 = (data.contactCtaNewsletter || {}) as Record<string, unknown>;
  const contact = (g9["contactSection"] || {}) as Record<string, unknown>;
  const contactSectionActive =
    Number(contact["isActive"] ?? contact["is_active"] ?? 1) !== 0;
  const offices = asRecordArray(g9["officeLocations"]);
  const activeOffices = offices
    .filter((o) => Number(o["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]));
  const hq = activeOffices[0];
  const officeAddressLine = hq
    ? [
        String(hq["branchName"] || "").trim(),
        [hq["addressLine1"], hq["addressLine2"], hq["city"], hq["state"], hq["pincode"], hq["country"]]
          .map((x) => String(x ?? "").trim())
          .filter(Boolean)
          .join(", "),
      ]
        .filter(Boolean)
        .join(" — ")
    : "";

  const contactAddress = (
    String(contact["address"] || "").trim() ||
    officeAddressLine ||
    "412 Old Highway 41, Pinecrest, MT 59823"
  ).trim();
  const contactPhone = (
    String(contact["phone"] || "").trim() ||
    String(hq?.["phone"] || "").trim() ||
    "(406) 555-0142"
  ).trim();
  const contactEmail = (
    String(contact["email"] || "").trim() ||
    String(hq?.["email"] || "").trim() ||
    "stay@cedarpinemotel.com"
  ).trim();
  const rawMapEmbed =
    String(contact["mapEmbedUrl"] ?? contact["map_embed_url"] ?? "").trim() ||
    String(hq?.["mapEmbedUrl"] ?? hq?.["map_embed_url"] ?? "").trim();
  const contactMapEmbedUrl = rawMapEmbed.length > 0 ? rawMapEmbed : null;
  const contactShowMap =
    contactSectionActive &&
    Number(contact["showMap"] ?? contact["show_map"] ?? 0) === 1 &&
    Boolean(contactMapEmbedUrl);

  const contactTag =
    String(contact["subtitle"] || "").trim() || "Location & Contact";
  const contactTitleRaw = String(contact["title"] || "").trim() || "Come find us off the highway.";
  const contactTitleHtml = contactTitleRaw.replace(/\n/g, "<br />");
  const contactSub = String(
    contact["description"] ||
      "Just two minutes from Exit 14 on Highway 41 — look for the warm glow of our vintage neon sign."
  ).trim();

  const contactFieldsRaw = asRecordArray(g9["contactFormFields"]);
  const contactFormFields: CozyContactFormField[] = contactFieldsRaw
    .filter((f) => Number(f["isActive"]) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((f, idx) => {
      const fieldTypeRaw = String(f["fieldType"] ?? f["field_type"] ?? "text").toLowerCase();
      return {
        label: String(f["label"] || "").trim(),
        fieldName: String(f["fieldName"] ?? f["field_name"] ?? `field_${idx}`).trim() || `field_${idx}`,
        fieldType: fieldTypeRaw,
        placeholder: String(f["placeholder"] || "").trim(),
        required: Number(f["isRequired"] ?? f["is_required"] ?? 0) === 1,
        options: String(f["options"] || "").trim(),
      };
    })
    .filter((f) => f.label.length > 0);

  const contactShowForm =
    contactSectionActive && Number(contact["showForm"] ?? contact["show_form"] ?? 1) !== 0;
  const contactSuccessMessage =
    String(contact["successMessage"] ?? contact["success_message"] ?? "").trim() ||
    "Thanks — we'll be in touch!";
  const contactFormTitle =
    String(contact["formTitle"] ?? contact["form_title"] ?? "").trim() || "Send a message";

  const g10 = (data.footer || {}) as Record<string, unknown>;
  const footer = (g10["footer"] || {}) as Record<string, unknown>;
  const footerBottom = (g10["footerBottom"] || {}) as Record<string, unknown>;
  const footerMainVisible = Number(footer["isActive"] ?? 1) !== 0;
  const footerBottomVisible = Number(footerBottom["isActive"] ?? 1) !== 0;
  const footerCols = asRecordArray(footer["columns"]);
  const exploreCol = footerCols[0] || {};
  const ownersCol = footerCols[1] || {};
  const exploreLinks = asRecordArray(exploreCol["links"]).map((l) => ({
    label: String(l["label"] || "").trim(),
    href: navHref(String(l["url"] || "#")),
  }));
  const ownersLinks = asRecordArray(ownersCol["links"]).map((l) => ({
    label: String(l["label"] || "").trim(),
    href: navHref(String(l["url"] || "#")),
  }));
  const footerExplore = {
    heading: String(exploreCol["heading"] || "Explore").trim() || "Explore",
    links:
      exploreLinks.length > 0 && exploreLinks.some((l) => l.label)
        ? exploreLinks
        : [
            { label: "Rooms", href: "#rooms" },
            { label: "Amenities", href: "#amenities" },
            { label: "Gallery", href: "#gallery" },
          ],
  };
  const footerOwners = {
    heading: String(ownersCol["heading"] || "Contact").trim() || "Contact",
    links:
      ownersLinks.length > 0 && ownersLinks.some((l) => l.label)
        ? ownersLinks
        : [{ label: "Get in touch", href: "#contact" }],
  };
  const footerShowSocial = Number(footer["showSocial"] ?? 1) !== 0;
  const g12pre = (data.brandingSeoPages || {}) as Record<string, unknown>;
  const socialRows = asRecordArray(g12pre["socialLinks"]);
  const footerSocials: CozySocialLink[] = socialRows
    .filter((s) => Number(s["isActive"]) !== 0 && Number(s["showFooter"] ?? s["show_footer"] ?? 1) !== 0)
    .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
    .map((s) => {
      const pl = String(s["platform"] || "link").trim();
      const label = platformShortLabel(pl);
      return {
        label: label.slice(0, 18),
        href: externalHref(String(s["url"] || "#")),
        ariaLabel: label,
      };
    });

  const legalPrivacyLabel = String(footerBottom["privacyLabel"] || "Privacy").trim() || "Privacy";
  const legalTermsLabel = String(footerBottom["termsLabel"] || "Terms").trim() || "Terms";
  const legalRefundLabel = String(footerBottom["refundLabel"] || "Refunds").trim() || "Refunds";
  const legalRefundVisible = Number(footerBottom["showRefund"] ?? footerBottom["show_refund"] ?? 0) === 1;
  const legalPrivacyHref = (() => {
    const u = String(footerBottom["privacyUrl"] || "").trim();
    if (u) return u.startsWith("http") ? u : navHref(u);
    return legalPrivacyPage.visible ? legalPrivacyPage.href : "#";
  })();
  const legalTermsHref = (() => {
    const u = String(footerBottom["termsUrl"] || "").trim();
    if (u) return u.startsWith("http") ? u : navHref(u);
    return legalTermsPage.visible ? legalTermsPage.href : "#";
  })();
  const legalRefundHref = (() => {
    const u = String(footerBottom["refundUrl"] || "").trim();
    if (u) return u.startsWith("http") ? u : navHref(u);
    return legalRefundPage.visible ? legalRefundPage.href : "#";
  })();

  const pushNav = (href: string, label: string) => {
    if (!navLinks.some((n) => n.href === href)) {
      navLinks.push({ label, href, highlighted: false });
    }
  };
  if (storySection.visible) pushNav("#story", "Our story");
  if (testimonials.visible) pushNav("#reviews", "Reviews");
  if (faq.visible) pushNav("#faq", "FAQ");

  const g11 = (data.siteOverlays || {}) as Record<string, unknown>;
  const cookieConsent = (g11["cookieConsent"] || {}) as Record<string, unknown>;
  const cookieBar: CozyCookieBar = {
    visible:
      overlayIsActiveOn(cookieConsent["isActive"], false) &&
      String(cookieConsent["message"] || "").trim().length > 0,
    message: String(cookieConsent["message"] || ""),
    acceptLabel: String(cookieConsent["acceptLabel"] || "Accept").trim() || "Accept",
    rejectLabel: String(cookieConsent["rejectLabel"] || "").trim() || "Decline",
    policyLabel: String(cookieConsent["policyLabel"] || "Privacy policy").trim() || "Privacy policy",
    policyHref: (() => {
      const pu = String(cookieConsent["policyUrl"] || "").trim();
      if (!pu) return legalPrivacyHref !== "#" ? legalPrivacyHref : "#";
      if (pu.startsWith("http://") || pu.startsWith("https://")) return pu;
      return navHref(pu);
    })(),
    bgColor: String(cookieConsent["bgColor"] || "#0A0A0A"),
    textColor: String(cookieConsent["textColor"] || "#ECECEC"),
  };

  const floatingWrap = (g11["floatingButtons"] || {}) as Record<string, unknown>;
  const floatingCfgActive = overlayIsActiveOn(floatingWrap["isActive"], true);
  const floatingItems = asRecordArray(floatingWrap["items"]);
  const floatingActions: CozyFloatingAction[] = floatingCfgActive
    ? floatingItems
        .filter((it) => overlayIsActiveOn(it["isActive"], true))
        .sort((a, b) => Number(a["displayOrder"]) - Number(b["displayOrder"]))
        .map((it) => ({
          label: String(it["label"] || "Action").trim() || "Action",
          href: navHref(String(it["url"] || "#contact")),
          bgColor: String(it["bgColor"] || "#C9A227"),
          iconColor: String(it["iconColor"] || "#1A1A1A"),
        }))
    : [];

  const popupRaw = (g11["popup"] || {}) as Record<string, unknown>;
  const popupPreview = String(popupRaw["_previewImageUrl"] || "").trim();
  const popupImg = popupPreview || docUrl(popupRaw["imageDocId"]);
  const leadPopup: CozyLeadPopup = {
    visible:
      overlayIsActiveOn(popupRaw["isActive"], false) &&
      (String(popupRaw["title"] || "").trim().length > 0 ||
        String(popupRaw["content"] || "").trim().length > 0),
    title: String(popupRaw["title"] || "").trim(),
    bodyHtml: String(popupRaw["content"] || "")
      .trim()
      .replace(/\n/g, "<br />"),
    btnLabel: String(popupRaw["btnLabel"] || "OK").trim() || "OK",
    btnHref: navHref(String(popupRaw["btnUrl"] || "#")),
    triggerDelayMs: Math.min(60_000, Math.max(500, (Number(popupRaw["triggerDelay"]) || 2) * 1000)),
    imageUrl: popupImg,
  };

  const g12 = (data.brandingSeoPages || {}) as Record<string, unknown>;
  const branding = (g12["branding"] || {}) as Record<string, unknown>;
  const seoSettings = asRecordArray(g12["seoSettings"]);
  const homeSeo =
    seoSettings.find((s) => {
      const ref = String(s["pageRef"] || "")
        .toLowerCase()
        .trim();
      return ref === "home" || ref === "/" || ref === "index" || ref === "homepage";
    }) ||
    seoSettings.find((s) => Number(s["isActive"]) !== 0) ||
    seoSettings[0] ||
    ({} as Record<string, unknown>);
  const siteNameBranding = String(branding["siteName"] || "").trim() || brandName;
  const taglineBr = String(branding["tagline"] || "").trim();
  const metaT = String(homeSeo["metaTitle"] || "").trim();
  const metaD = String(homeSeo["metaDesc"] || "").trim();
  const documentTitle =
    metaT ||
    (taglineBr ? `${siteNameBranding} — ${taglineBr}` : `${siteNameBranding} — Restful stays on the open road`);
  const metaDescription =
    metaD ||
    taglineBr ||
    "Warm, modern motel rooms for road travelers and families.";
  const ogImageUrl = docUrl(homeSeo["ogImageDocId"]) || docUrl(branding["ogImageDocId"]);
  const pageMeta: CozyPageMeta = {
    documentTitle,
    metaDescription,
    ogTitle: metaT || siteNameBranding,
    ogImageUrl,
  };

  let revision: string;
  try {
    revision = JSON.stringify({
      w: data.websiteId,
      l: data.isLoading,
      g1: data.topHeaderNav,
      g2: data.heroCarousel,
      g3: data.trustedBrandLogos,
      g4: data.statsPartners,
      g5: data.aboutTeamMilestones,
      g6: data.reviewsPortfolioGallery,
      g7: data.servicesFeaturesPricing,
      g8: data.contentFaqLegal,
      g9: data.contactCtaNewsletter,
      g10: data.footer,
      g11: data.siteOverlays,
      g12: data.brandingSeoPages,
    });
  } catch {
    revision = `err:${String(data.websiteId)}:${data.isLoading ? 1 : 0}:${Date.now()}`;
  }

  return {
    revision,
    isLoading: data.isLoading,
    websiteId: data.websiteId,
    brandInitial,
    brandName,
    logoUrl,
    logoUrlDark,
    navChrome,
    topBarStrip,
    navLinks,
    headerCta,
    heroEyebrow,
    heroTitleHtml,
    heroLede,
    heroBgKind,
    heroBackgroundColor,
    heroBackgroundImage,
    heroBackgroundSize,
    heroBackgroundPosition,
    heroCopyCentered,
    heroCtaPrimary,
    heroCtaSecondary,
    heroMediaUrl,
    heroMediaPosition,
    heroSlides,
    heroCarouselAutoplay,
    heroCarouselIntervalMs,
    heroCarouselShowDots,
    heroCarouselShowArrows,
    heroCarouselLoop,
    storySection,
    roomCards,
    roomsSectionEyebrow,
    roomsSectionTitle,
    roomsSectionSub,
    galleryTiles,
    gallerySectionEyebrow,
    gallerySectionTitle,
    testimonials,
    awards,
    trustedStrip,
    statsSection,
    amenityRows,
    amenitiesSectionEyebrow,
    amenitiesSectionTitle,
    amenitiesSectionSub,
    faq,
    legalPrivacyPage,
    legalTermsPage,
    legalRefundPage,
    contactTag,
    contactTitleHtml,
    contactSub,
    contactShowForm,
    contactSuccessMessage,
    contactFormTitle,
    contactFormFields,
    contactAddress,
    contactPhone,
    contactEmail,
    contactMapEmbedUrl,
    contactShowMap,
    footerMainVisible,
    footerBottomVisible,
    footerBlurb: String(footer["description"] || "").trim() || `A quiet stay off the highway — ${brandName}.`,
    footerCopyright: String(
      footerBottom["copyrightText"] ||
        `© ${new Date().getFullYear()} ${brandName} · Pinecrest, Montana`
    ).trim(),
    footerExplore,
    footerOwners,
    footerShowSocial,
    footerSocials,
    legalPrivacyLabel,
    legalTermsLabel,
    legalRefundLabel,
    legalPrivacyHref,
    legalTermsHref,
    legalRefundHref,
    legalRefundVisible,
    cookieBar,
    floatingActions,
    leadPopup,
    pageMeta,
  };
}
