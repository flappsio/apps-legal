import React, { createContext, useContext, useEffect } from "react";
import { useLanguage } from "@/context/LanguageContext";

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface SEOHeadProps {
  title: string;
  description: string;
  canonicalPath: string; // e.g. "/crossio" or "/crossio/faq"
  localized?: boolean;
  ogType?: "website" | "article" | "product";
  ogImage?: string;
  keywords?: string[];
  breadcrumbs?: BreadcrumbItem[];
  jsonLd?: Record<string, any> | Record<string, any>[];
}

export const PrerenderSEOContext = createContext<((seo: SEOHeadProps) => void) | null>(null);

const BASE_URL = "https://flappsio.com";

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonicalPath,
  localized = true,
  ogType = "website",
  ogImage = "/assets/images/flappsio_black.png",
  keywords = [],
  breadcrumbs = [],
  jsonLd,
}) => {
  const { language } = useLanguage();
  const currentPath = canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`;
  const basePageUrl = `${BASE_URL}${currentPath}`;
  const fullUrl = localized && language === "en" ? `${basePageUrl}?lang=en` : basePageUrl;
  const captureSEO = useContext(PrerenderSEOContext);
  captureSEO?.({ title, description, canonicalPath: currentPath, localized, ogType, ogImage, breadcrumbs, jsonLd });
  const fullImageUrl = ogImage.startsWith("http") ? ogImage : `${BASE_URL}${ogImage}`;

  useEffect(() => {
    // 1. Update document title
    document.title = title;

    // Helper to set or update meta tag
    const setMeta = (nameOrProperty: "name" | "property", key: string, content: string) => {
      let element = document.querySelector(`meta[${nameOrProperty}="${key}"]`) as HTMLMetaElement | null;
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(nameOrProperty, key);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    // Helper to set or update link tag
    const setLink = (rel: string, href: string, extraAttributes: Record<string, string> = {}) => {
      let selector = `link[rel="${rel}"]`;
      if (extraAttributes.hreflang) {
        selector += `[hreflang="${extraAttributes.hreflang}"]`;
      }
      let element = document.querySelector(selector) as HTMLLinkElement | null;
      if (!element) {
        element = document.createElement("link");
        element.setAttribute("rel", rel);
        Object.entries(extraAttributes).forEach(([attr, val]) => {
          element!.setAttribute(attr, val);
        });
        document.head.appendChild(element);
      }
      element.setAttribute("href", href);
    };

    // 2. Standard Meta Tags
    setMeta("name", "description", description);
    if (keywords.length > 0) {
      setMeta("name", "keywords", keywords.join(", "));
    }
    setMeta("name", "robots", "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1");
    setMeta("name", "author", "flappsio");
    setMeta("name", "application-name", "flappsio");

    // GEO / AEO & AI Engine Hints
    setMeta("name", "rating", "General");
    setMeta("name", "googlebot", "index, follow");
    setMeta("name", "bingbot", "index, follow");

    // 3. Open Graph Tags
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:type", ogType);
    setMeta("property", "og:url", fullUrl);
    setMeta("property", "og:image", fullImageUrl);
    setMeta("property", "og:image:alt", "flappsio");
    setMeta("property", "og:site_name", "flappsio");
    setMeta("property", "og:locale", language === "tr" ? "tr_TR" : "en_US");
    setMeta("property", "og:locale:alternate", language === "tr" ? "en_US" : "tr_TR");

    // 4. Twitter Card Tags
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", fullImageUrl);

    // 5. Canonical & Hreflang Links
    setLink("canonical", fullUrl);
    if (localized) {
      setLink("alternate", basePageUrl, { hreflang: "tr" });
      setLink("alternate", `${basePageUrl}?lang=en`, { hreflang: "en" });
      setLink("alternate", basePageUrl, { hreflang: "x-default" });
    } else {
      document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((link) => link.remove());
    }

    // 6. JSON-LD Structured Data
    const defaultSchemas: Record<string, any>[] = [
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${BASE_URL}/#organization`,
        "name": "flappsio",
        "url": BASE_URL,
        "description": "flappsio develops Crossio, an Android app for creating and displaying customizable visual crosshair overlays.",
        "logo": `${BASE_URL}/assets/images/flappsio_black.png`,
        "sameAs": [
          "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "email": "info@flappsio.com",
          "contactType": "customer support"
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": "Crossio: Custom Crosshair",
        "operatingSystem": "Android",
        "applicationCategory": "UtilitiesApplication, GameApplication",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock"
        },
        "description": description,
        "downloadUrl": "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair",
        "screenshot": `${BASE_URL}/assets/images/logo.png`,
        "featureList": [
          "Import custom images (JPG and transparent PNG) from device gallery as reticles",
          "Advanced in-app custom reticle designer with granular pixel-level control",
          "7 core geometric reticle bases: cross, dot, circle, ring+dot, t-cross, diamond, box",
          "Fine-tune size, line thickness, center gap, opacity, and center dot",
          "High-contrast black outline mode for visibility across light and dark game scenes",
          "Floating quick-toggle HUD overlay for instant one-thumb visibility and position control",
          "Passive visual overlay with zero code injection or game memory modification",
          "No root required, utilizes standard Android SYSTEM_ALERT_WINDOW",
          "Lightweight passive canvas rendering optimized for minimal battery and GPU usage",
          "Crosshair designs and imported images remain in local app storage; see the privacy policy for analytics and service-provider details"
        ],
        "author": {
          "@type": "Organization",
          "name": "flappsio"
        }
      }
    ];

    if (breadcrumbs.length > 0) {
      defaultSchemas.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": breadcrumbs.map((crumb, idx) => ({
          "@type": "ListItem",
          "position": idx + 1,
          "name": crumb.name,
          "item": crumb.url.startsWith("http") ? crumb.url : `${BASE_URL}${crumb.url}`
        }))
      });
    }

    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        defaultSchemas.push(...jsonLd);
      } else {
        defaultSchemas.push(jsonLd);
      }
    }

    // Inject JSON-LD
    let scriptTag = document.getElementById("json-ld-structured-data") as HTMLScriptElement | null;
    if (!scriptTag) {
      scriptTag = document.createElement("script");
      scriptTag.id = "json-ld-structured-data";
      scriptTag.type = "application/ld+json";
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(defaultSchemas, null, 2);
  }, [title, description, canonicalPath, localized, ogType, ogImage, keywords, breadcrumbs, jsonLd, language, fullUrl, fullImageUrl, currentPath]);

  // Scroll to top upon page navigation (only when canonicalPath changes, not on language/state changes)
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [currentPath]);

  return null;
};
