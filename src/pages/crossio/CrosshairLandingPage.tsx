import React, { Suspense, lazy, useRef } from "react";
import { usePageMotion } from "@/hooks/usePageMotion";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { CROSSIO_APP_NAME, CROSSIO_PLAY_URL, CROSSIO_PRODUCT_CONTENT, CROSSIO_PUBLIC_VERSION } from "@/data/crossioProduct";
import { CrossioProductFeatures } from "@/components/crossio/CrossioProductFeatures";
import { CrosshairHero } from "@/components/crossio/CrosshairHero";
import { CrossioAppDemo } from "@/components/crossio/CrossioAppDemo";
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
  const { language, t } = useLanguage();
  const content = CROSSIO_PRODUCT_CONTENT[language];

  return (
    <div className="crossio-landing min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary">
      <SEOHead
        title={content.title}
        description={content.description}
        canonicalPath="/crossio"
        ogImage={`/assets/images/playstore/${language}/feature.webp`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": "https://flappsio.com/crossio#app",
          name: CROSSIO_APP_NAME,
          description: content.description,
          softwareVersion: CROSSIO_PUBLIC_VERSION,
          operatingSystem: "Android",
          applicationCategory: "UtilitiesApplication",
          inLanguage: language,
          downloadUrl: CROSSIO_PLAY_URL,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.5",
            ratingCount: 379,
            bestRating: "5",
            worstRating: "1",
          },
          featureList: content.features.map(({ name }) => name),
          author: { "@id": "https://flappsio.com/#organization" },
        }}
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
        ]}
      />

      <CrosshairHero />
      <CrossioAppDemo />
      <CrossioProductFeatures />
      <CrosshairReviewsSection />

      <Suspense fallback={<SectionSkeleton />}>
        <CrosshairSections />
      </Suspense>
    </div>
  );
};

export default CrosshairLandingPage;
