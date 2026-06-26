/**
 * sb-template-service API client (public GET bundles by websiteId).
 * Same contract as carbon-scroll-studio; Cozy dev server runs on port 5200 with `/api` → gateway.
 */

const STORAGE_API_BASE = "sb_template_api_base";

export function setTemplateServiceApiBaseFromParent(base: string | undefined | null): void {
  if (base == null || typeof base !== "string" || !base.trim()) return;
  let normalized = base.trim();
  if (!normalized.endsWith("/")) normalized = `${normalized}/`;
  try {
    sessionStorage.setItem(STORAGE_API_BASE, normalized);
  } catch {
    /* ignore */
  }
}

function readApiBaseFromPreviewQuery(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = new URLSearchParams(window.location.search).get("apiBase");
    if (!raw || !raw.trim()) return null;
    const t = decodeURIComponent(raw.trim());
    return t.endsWith("/") ? t : `${t}/`;
  } catch {
    return null;
  }
}

export function getTemplateServiceApiBase(): string {
  try {
    const s = sessionStorage.getItem(STORAGE_API_BASE);
    if (s && s.length > 0) return s;
  } catch {
    /* ignore */
  }
  const fromQuery = readApiBaseFromPreviewQuery();
  if (fromQuery) return fromQuery;
  if (typeof window !== "undefined") {
    const { protocol, hostname, port } = window.location;
    if (hostname === "localhost" && (port === "5100" || port === "5200")) {
      return `${protocol}//${hostname}:${port}/api/`;
    }
  }
  return "/api/";
}

export function documentPublicUrl(documentUploadId: number | string | null | undefined): string | null {
  const n = Number(documentUploadId);
  if (!Number.isFinite(n) || n <= 0) return null;
  const base = getTemplateServiceApiBase();
  return `${base}document/public/document/by/document-upload-id/get/${n}`;
}

function authHeaders(): HeadersInit {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  try {
    const t = localStorage.getItem("access_token");
    if (t) headers["Authorization"] = `Bearer ${t}`;
  } catch {
    /* ignore */
  }
  return headers;
}

function publicBundleUrl(segment: string, websiteId: number): string {
  const base = getTemplateServiceApiBase();
  const tail = `template/public/${segment}/${websiteId}`;
  if (base.startsWith("http://") || base.startsWith("https://")) {
    const b = base.endsWith("/") ? base : `${base}/`;
    return `${b}${tail}`;
  }
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const prefix = base.startsWith("/") ? base : `/${base}`;
  const normalized = prefix.endsWith("/") ? prefix.slice(0, -1) : prefix;
  return `${origin}${normalized}/${tail}`;
}

async function get<T>(segment: string, websiteId: number): Promise<T | null> {
  const url = publicBundleUrl(segment, websiteId);
  try {
    const res = await fetch(url, { headers: authHeaders() });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.responsePayload ?? json) as T;
  } catch {
    return null;
  }
}

export const templateApi = {
  topHeaderNav: (id: number) => get("top-header-navigation", id),
  heroCarousel: (id: number) => get("hero-carousel", id),
  trustedBrandLogos: (id: number) => get("trusted-brand-logos", id),
  statsPartners: (id: number) => get("stats-and-partners", id),
  aboutTeamMilestones: (id: number) => get("about-team-milestones", id),
  reviewsPortfolioGallery: (id: number) => get("reviews-portfolio-gallery", id),
  servicesFeaturesPricing: (id: number) => get("services-features-pricing", id),
  contentFaqLegal: (id: number) => get("content-faq-legal", id),
  contactCtaNewsletter: (id: number) => get("contact-cta-newsletter", id),
  footer: (id: number) => get("footer", id),
  siteOverlays: (id: number) => get("site-overlays", id),
  brandingSeoPages: (id: number) => get("branding-seo-pages", id),
};
