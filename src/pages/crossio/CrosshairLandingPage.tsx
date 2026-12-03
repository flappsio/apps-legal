import React, { Suspense, lazy, useRef } from "react";
import { usePageMotion } from "@/hooks/usePageMotion";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { CrosshairHero } from "@/components/crossio/CrosshairHero";
import { CrosshairReviewsSection } from "@/components/crossio/CrosshairReviewsSection";

// Load secondary sections after the introduction and live preview.
const CrosshairPlayStoreShowcase = lazy(() =>
  import("@/components/crossio/CrosshairPlayStoreShowcase").then((m) => ({
    default: m.CrosshairPlayStoreShowcase,
  }))
);
const CrosshairGallerySection = lazy(() =>
  import("@/components/crossio/CrosshairGallerySection").then((m) => ({
    default: m.CrosshairGallerySection,
  }))
);
const CrosshairSetupSteps = lazy(() =>
  import("@/components/crossio/CrosshairSetupSteps").then((m) => ({
    default: m.CrosshairSetupSteps,
  }))
);
const MobileStickyCTA = lazy(() =>
  import("@/components/crossio/MobileStickyCTA").then((m) => ({
    default: m.MobileStickyCTA,
  }))
);

const SectionSkeleton: React.FC = () => (
  <div className="py-16 flex items-center justify-center opacity-30">
    <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
  </div>
);

function CrosshairSections() {
  const sections = useRef<HTMLDivElement>(null);
  usePageMotion(sections);

  return (
    <div ref={sections} className="crossio-sections">
      <CrosshairPlayStoreShowcase />
      <CrosshairGallerySection />
      <CrosshairSetupSteps />
      <MobileStickyCTA />
    </div>
  );
}

export const CrosshairLandingPage: React.FC = () => {
  const { t } = useLanguage();

  const title = t("landingPage.metaTitle");
  const description = t("landingPage.metaDesc");

  const keywords = [
    "crosshair app",
    "crosshair app Android",
    "custom crosshair Android",
    "crosshair overlay Android",
    "crosshair designer",
    "mobile crosshair",
    "passive visual overlay",
    "crosshair overlay",
    "click-through overlay",
    "custom crosshair app",
  ];

  return (
    <div className="crossio-landing min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <SEOHead
        title={title}
        description={description}
        canonicalPath="/crossio"
        keywords={keywords}
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
        ]}
      />

      <CrosshairHero />
      <CrosshairReviewsSection />

      <Suspense fallback={<SectionSkeleton />}>
        <CrosshairSections />
      </Suspense>
    </div>
  );
};

export default CrosshairLandingPage;
