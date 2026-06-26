# Cozy Corner Motel — sb-template-service & Website Admin integration

## Backend (`sb-template-service`): public API catalogue

**Base path:** `PUBLIC_BASE_API` = `/api/template/public` (see `com.sb.template.common.URLConstants`).

| Bundle | Public GET path | `MergedTemplateInput` key | Admin snapshot |
|--------|-----------------|----------------------------|------------------|
| Top header / nav / top bar | `/api/template/public/top-header-navigation/{websiteId}` | `topHeaderNav` | `g1` |
| Hero + carousel | `/api/template/public/hero-carousel/{websiteId}` | `heroCarousel` | `g2` |
| Trusted brand logos | `/api/template/public/trusted-brand-logos/{websiteId}` | `trustedBrandLogos` | `g3` |
| Stats + partners | `/api/template/public/stats-and-partners/{websiteId}` | `statsPartners` | `g4` |
| About / team / milestones | `/api/template/public/about-team-milestones/{websiteId}` | `aboutTeamMilestones` | `g5` |
| Reviews / portfolio / gallery / awards | `/api/template/public/reviews-portfolio-gallery/{websiteId}` | `reviewsPortfolioGallery` | `g6` |
| Services / features / pricing / process | `/api/template/public/services-features-pricing/{websiteId}` | `servicesFeaturesPricing` | `g7` |
| Content / FAQ / legal / blog / tabs | `/api/template/public/content-faq-legal/{websiteId}` | `contentFaqLegal` | `g8` |
| Contact / CTA / newsletter / offices | `/api/template/public/contact-cta-newsletter/{websiteId}` | `contactCtaNewsletter` | `g9` |
| Footer | `/api/template/public/footer/{websiteId}` | `footer` | `g10` |
| Site overlays | `/api/template/public/site-overlays/{websiteId}` | `siteOverlays` | `g11` |
| Branding / SEO / social | `/api/template/public/branding-seo-pages/{websiteId}` | `brandingSeoPages` | `g12` |

**Ping:** `GET /api/template/public/ping`

**Documents (same contract as Website Admin):**  
`{apiBase}document/public/document/by/document-upload-id/get/{documentUploadId}`  
The Cozy Vite app uses `documentPublicUrl()` in `src/lib/api.ts` with the gateway `apiBase` from `SET_API_BASE` / query string.

---

## Cozy template ↔ bundle coverage (landing)

| Snapshot | Wired in `buildCozyLandingView` + `index.tsx` |
|----------|-----------------------------------------------|
| g1 | Nav, header CTA, chrome, logos |
| g2 | Hero copy, backgrounds, CTAs, media; **multi-slide** `heroSlides`, dots/arrows/autoplay (`revision` includes g2) |
| g3 | Trusted logo strip |
| g4 | Stats row (`#stats`) |
| **g5** | **Story** (`#story`): about, portrait, milestones, team |
| g6 | Portfolio → rooms; gallery; **testimonials** (`#reviews`); **awards** strip |
| g7 | Amenities from services + feature items |
| **g8** | **FAQ** (`#faq`); **legal** in-page blocks (`#privacy`, `#terms`, `#refund` from slugs); footer links fall back to g8 when footer URLs empty |
| g9 | Contact block, form fields, map |
| g10 | Footer columns, socials, legal labels + refund when enabled, copyright |
| g11 | Cookie bar, floating buttons, lead popup |
| g12 | `pageMeta` + runtime `<head>` sync |

---

## Website Admin live preview (no full page refresh)

- `startbusinessltd-ui` posts `SET_API_BASE`, `APPLY_PREVIEW_SNAPSHOT` (`g1`–`g12`), `REFRESH_TEMPLATE_DATA`, etc.
- `cozy-corner-motel` merges snapshots in `admin-preview-snapshot.ts` and recomputes `revision` (includes **g5** and **g8**) so the UI updates without reload.

---

## Master TODO (verify after each block)

### Phase 1 — **done** (verify in Website Admin preview)

1. **[x] T1** — Backend path catalogue + document URL (this doc, § above).
2. **[x] T2** — Coverage matrix (this doc, § “Cozy template ↔ bundle coverage”).
3. **[x] T3** — **g3** trusted brands strip + **g4** stats strip in mapper, `revision`, and `index.tsx`.

### Phase 2 — **done** (verify after Phase 1)

4. **[x] T4** — **g5** about / team / milestones + **g6** testimonials & awards (`map-template-to-cozy-landing.ts`, `index.tsx`).
5. **[x] T5** — **g8** FAQ accordion + legal pages + footer / cookie link fallbacks.
6. **[x] T6** — **g2** multi-slide carousel in mapper + preview; **admin defaults** — second hero slide + nav hashes + `CAROUSEL` in `cozy-corner-motel-static-defaults.ts`.

---

## Notes

- Extra admin modules (blog, pricing tables, custom pages) can map into existing sections or a future “More” block so data is not silently dropped.
- Writes stay in Website Admin APIs; the template consumes public GETs + preview snapshots.
