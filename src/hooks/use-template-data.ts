/**
 * useTemplateData — sb-template-service + Website Admin iframe bridge (same as carbon-scroll-studio).
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { setTemplateServiceApiBaseFromParent, templateApi } from "@/lib/api";
import type { AdminPreviewSnapshot } from "@/lib/admin-preview-snapshot";

export interface TemplateData {
  websiteId: number | null;
  canEdit: boolean;
  isLoading: boolean;
  previewSnapshot: AdminPreviewSnapshot | null;
  topHeaderNav: unknown | null;
  heroCarousel: unknown | null;
  trustedBrandLogos: unknown | null;
  statsPartners: unknown | null;
  aboutTeamMilestones: unknown | null;
  reviewsPortfolioGallery: unknown | null;
  servicesFeaturesPricing: unknown | null;
  contentFaqLegal: unknown | null;
  contactCtaNewsletter: unknown | null;
  footer: unknown | null;
  siteOverlays: unknown | null;
  brandingSeoPages: unknown | null;
}

const INITIAL: TemplateData = {
  websiteId: null,
  canEdit: false,
  isLoading: false,
  previewSnapshot: null,
  topHeaderNav: null,
  heroCarousel: null,
  trustedBrandLogos: null,
  statsPartners: null,
  aboutTeamMilestones: null,
  reviewsPortfolioGallery: null,
  servicesFeaturesPricing: null,
  contentFaqLegal: null,
  contactCtaNewsletter: null,
  footer: null,
  siteOverlays: null,
  brandingSeoPages: null,
};

export function useTemplateData(): TemplateData {
  const [data, setData] = useState<TemplateData>(INITIAL);
  const fetchedIdRef = useRef<number | null>(null);

  const fetchAll = useCallback(async (id: number) => {
    fetchedIdRef.current = id;
    setData((prev) => ({ ...prev, isLoading: true, websiteId: id }));

    try {
      const [
        topHeaderNav,
        heroCarousel,
        trustedBrandLogos,
        statsPartners,
        aboutTeamMilestones,
        reviewsPortfolioGallery,
        servicesFeaturesPricing,
        contentFaqLegal,
        contactCtaNewsletter,
        footer,
        siteOverlays,
        brandingSeoPages,
      ] = await Promise.all([
        templateApi.topHeaderNav(id),
        templateApi.heroCarousel(id),
        templateApi.trustedBrandLogos(id),
        templateApi.statsPartners(id),
        templateApi.aboutTeamMilestones(id),
        templateApi.reviewsPortfolioGallery(id),
        templateApi.servicesFeaturesPricing(id),
        templateApi.contentFaqLegal(id),
        templateApi.contactCtaNewsletter(id),
        templateApi.footer(id),
        templateApi.siteOverlays(id),
        templateApi.brandingSeoPages(id),
      ]);

      setData((prev) => ({
        ...prev,
        isLoading: false,
        topHeaderNav,
        heroCarousel,
        trustedBrandLogos,
        statsPartners,
        aboutTeamMilestones,
        reviewsPortfolioGallery,
        servicesFeaturesPricing,
        contentFaqLegal,
        contactCtaNewsletter,
        footer,
        siteOverlays,
        brandingSeoPages,
      }));
    } catch {
      setData((prev) => ({ ...prev, isLoading: false }));
    }
  }, []);

  useEffect(() => {
    if (window.parent !== window) {
      window.parent.postMessage({ action: "REQUEST_TOKEN" }, "*");
      window.parent.postMessage({ action: "REQUEST_WEBSITE_ID" }, "*");
      window.parent.postMessage({ action: "REQUEST_USER_WEBSITE_ID" }, "*");
      window.parent.postMessage({ action: "REQUEST_CAN_EDIT" }, "*");
    }

    const handler = (event: MessageEvent) => {
      const { action } = event.data ?? {};
      if (!action) return;

      if (action === "PREVIEW_MODE" && event.data.isPreview === true) {
        fetchedIdRef.current = null;
        localStorage.removeItem("website_id");
        localStorage.removeItem("user_website_id");
        localStorage.setItem("can_edit", "false");
        setData({ ...INITIAL });
        return;
      }

      if (action === "APPLY_PREVIEW_SNAPSHOT" && event.data.snapshot && typeof event.data.snapshot === "object") {
        setData((prev) => ({
          ...prev,
          previewSnapshot: event.data.snapshot as AdminPreviewSnapshot,
        }));
        return;
      }

      if (action === "REFRESH_DATA" || action === "REFRESH_TEMPLATE_DATA") {
        setData((prev) => ({ ...prev, previewSnapshot: null }));
        const storedId = localStorage.getItem("website_id") || localStorage.getItem("user_website_id");
        if (storedId) {
          fetchedIdRef.current = null;
          fetchAll(Number(storedId));
        }
        return;
      }

      if (action === "SET_API_BASE" && typeof event.data.apiBase === "string") {
        setTemplateServiceApiBaseFromParent(event.data.apiBase);
        const storedId = localStorage.getItem("website_id") || localStorage.getItem("user_website_id");
        if (storedId) {
          fetchedIdRef.current = null;
          fetchAll(Number(storedId));
        }
        return;
      }

      if (action === "SET_TOKEN" && event.data.token) {
        localStorage.setItem("access_token", event.data.token);
        if (event.data.userData) {
          localStorage.setItem(
            "user_data",
            typeof event.data.userData === "string" ? event.data.userData : JSON.stringify(event.data.userData)
          );
        }
        const storedId = localStorage.getItem("website_id") || localStorage.getItem("user_website_id");
        if (storedId) {
          fetchedIdRef.current = null;
          fetchAll(Number(storedId));
        }
        return;
      }

      if (action === "SET_WEBSITE_ID" && event.data.websiteId) {
        const id = Number(event.data.websiteId);
        localStorage.setItem("website_id", String(id));
        fetchedIdRef.current = null;
        fetchAll(id);
        return;
      }

      if (action === "SET_USER_WEBSITE_ID" && event.data.userWebsiteId) {
        const id = Number(event.data.userWebsiteId);
        localStorage.setItem("user_website_id", String(id));
        const existingId = localStorage.getItem("website_id");
        fetchedIdRef.current = null;
        fetchAll(existingId ? Number(existingId) : id);
        return;
      }

      if (action === "SET_CAN_EDIT") {
        const canEdit = Boolean(event.data.canEdit);
        localStorage.setItem("can_edit", canEdit ? "true" : "false");
        setData((prev) => ({ ...prev, canEdit }));
        return;
      }
    };

    window.addEventListener("message", handler);

    const params = new URLSearchParams(window.location.search);
    const waPreview = params.get("wa_preview") === "1";
    const qWebsiteId = params.get("websiteId");
    const restoredId = localStorage.getItem("website_id") || localStorage.getItem("user_website_id");
    const restoredCanEdit = localStorage.getItem("can_edit") === "true";

    let idToFetch: number | null = null;
    if (waPreview && qWebsiteId) {
      const n = Number(qWebsiteId);
      if (Number.isFinite(n) && n > 0) {
        localStorage.setItem("website_id", String(n));
        idToFetch = n;
      }
    }
    if (idToFetch == null && restoredId) {
      idToFetch = Number(restoredId);
    }

    setData((prev) => ({ ...prev, canEdit: restoredCanEdit }));
    if (idToFetch != null && Number.isFinite(idToFetch) && idToFetch > 0) {
      fetchAll(idToFetch);
    }

    return () => window.removeEventListener("message", handler);
  }, [fetchAll]);

  return data;
}
