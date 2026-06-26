export type AdminPreviewSnapshot = Record<string, unknown>;

export interface TemplateDataLike {
  websiteId: number | null;
  canEdit: boolean;
  isLoading: boolean;
  topHeaderNav: unknown;
  heroCarousel: unknown;
  trustedBrandLogos: unknown;
  statsPartners: unknown;
  aboutTeamMilestones: unknown;
  reviewsPortfolioGallery: unknown;
  servicesFeaturesPricing: unknown;
  contentFaqLegal: unknown;
  contactCtaNewsletter: unknown;
  footer: unknown;
  siteOverlays: unknown;
  brandingSeoPages: unknown;
  previewSnapshot?: AdminPreviewSnapshot | null;
}

export type MergedTemplateInput = Omit<TemplateDataLike, "previewSnapshot">;

export function toMergedTemplateInput(d: TemplateDataLike): MergedTemplateInput {
  const { previewSnapshot, ...rest } = d;
  return mergePreviewSnapshotIntoBundles(rest, previewSnapshot ?? null);
}

function mergePreviewSnapshotIntoBundles(
  base: MergedTemplateInput,
  snap: AdminPreviewSnapshot | null
): MergedTemplateInput {
  if (!snap) {
    return base;
  }
  const out: MergedTemplateInput = { ...base };
  if (snap.g1) {
    const baseG1 =
      base.topHeaderNav && typeof base.topHeaderNav === "object"
        ? (base.topHeaderNav as Record<string, unknown>)
        : {};
    const snapG1 = snap.g1 as Record<string, unknown>;
    const baseHeader =
      baseG1["header"] && typeof baseG1["header"] === "object" ? (baseG1["header"] as Record<string, unknown>) : {};
    const snapHeader =
      snapG1["header"] && typeof snapG1["header"] === "object" ? (snapG1["header"] as Record<string, unknown>) : {};
    const baseTopBar =
      baseG1["topBar"] && typeof baseG1["topBar"] === "object" ? (baseG1["topBar"] as Record<string, unknown>) : {};
    const snapTopBar =
      snapG1["topBar"] && typeof snapG1["topBar"] === "object" ? (snapG1["topBar"] as Record<string, unknown>) : {};
    out.topHeaderNav = {
      ...baseG1,
      ...snapG1,
      header: { ...baseHeader, ...snapHeader },
      topBar: { ...baseTopBar, ...snapTopBar },
      navMenus: Array.isArray(snapG1["navMenus"]) ? snapG1["navMenus"] : baseG1["navMenus"],
    };
  }
  if (snap.g2) {
    const baseHc =
      base.heroCarousel && typeof base.heroCarousel === "object"
        ? (base.heroCarousel as Record<string, unknown>)
        : {};
    const snapHc = snap.g2 as Record<string, unknown>;
    const baseHero =
      baseHc["hero"] && typeof baseHc["hero"] === "object" ? (baseHc["hero"] as Record<string, unknown>) : {};
    const snapHero =
      snapHc["hero"] && typeof snapHc["hero"] === "object" ? (snapHc["hero"] as Record<string, unknown>) : {};
    const baseCarousel =
      baseHc["carousel"] && typeof baseHc["carousel"] === "object"
        ? (baseHc["carousel"] as Record<string, unknown>)
        : {};
    const snapCarousel =
      snapHc["carousel"] && typeof snapHc["carousel"] === "object"
        ? (snapHc["carousel"] as Record<string, unknown>)
        : {};
    out.heroCarousel = {
      ...baseHc,
      ...snapHc,
      hero: { ...baseHero, ...snapHero },
      carousel: { ...baseCarousel, ...snapCarousel },
      carouselSlides: Array.isArray(snapHc["carouselSlides"])
        ? snapHc["carouselSlides"]
        : baseHc["carouselSlides"],
    };
  }
  if (snap.g3) out.trustedBrandLogos = snap.g3;
  if (snap.g4) out.statsPartners = snap.g4;
  if (snap.g5) out.aboutTeamMilestones = snap.g5;
  if (snap.g6) out.reviewsPortfolioGallery = snap.g6;
  if (snap.g7) out.servicesFeaturesPricing = snap.g7;
  if (snap.g8) out.contentFaqLegal = snap.g8;
  if (snap.g9) out.contactCtaNewsletter = snap.g9;
  if (snap.g10) out.footer = snap.g10;
  if (snap.g11) out.siteOverlays = snap.g11;
  if (snap.g12) out.brandingSeoPages = snap.g12;
  return out;
}
