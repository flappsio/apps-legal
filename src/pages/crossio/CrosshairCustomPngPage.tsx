import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { QuickAnswerBlock } from "@/components/crossio/QuickAnswerBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ImagePlus, Download, CheckCircle2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export const CrosshairCustomPngPage: React.FC = () => {
  const { t, isTr } = useLanguage();

  const title = t("pngPage.metaTitle");
  const description = t("pngPage.metaDesc");

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <SEOHead
        title={title}
        description={description}
        canonicalPath="/crossio/custom-png-crosshair"
        keywords={[
          "custom crosshair png",
          "crosshair png android",
          "transparent crosshair png",
          "import crosshair image"
        ]}
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: "Custom PNG", url: "/crossio/custom-png-crosshair" },
        ]}
      />

      <div className="container max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        {/* Header Title */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="brand" className="text-xs px-3 py-1 font-semibold">
            {t("pngPage.badge")}
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight">
            {t("pngPage.title")}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {t("pngPage.subtitle")}
          </p>
        </div>

        {/* How to Import? AEO Block */}
        <QuickAnswerBlock
          question={t("pngPage.howToTitle")}
          summary={t("pngPage.howToDesc")}
          keyPoints={[]}
        />

        {/* Recommended PNG Format */}
        <section className="bg-card/40 border border-border/70 rounded-3xl p-6 sm:p-10 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {t("pngPage.recommendTitle")}
            </h2>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            {t("pngPage.recommendDesc")}
          </p>
        </section>

        {/* Why Use Transparent PNG? */}
        <section className="bg-card/40 border border-border/70 rounded-3xl p-6 sm:p-10 backdrop-blur-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400">
              <ImagePlus className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {t("pngPage.whyPngTitle")}
            </h2>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            {t("pngPage.whyPngDesc")}
          </p>
          <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
            {isTr ? (
              <>
                Şeffaf görselinizi sıfırdan hazırlamak için{" "}
                <Link to="/crossio/editor" className="text-primary underline underline-offset-4">
                  online crosshair editörünü
                </Link>{" "}
                kullanabilir, ideal ölçekleme için{" "}
                <Link to="/crossio/guides/crosshair-size-guide" className="text-primary underline underline-offset-4">
                  mobil ekranlar için crosshair boyut rehberini
                </Link>{" "}
                ve kontrast için{" "}
                <Link to="/crossio/guides/best-crosshair-color" className="text-primary underline underline-offset-4">
                  FPS oyunlarında en iyi crosshair rengi
                </Link>{" "}
                kılavuzunu, oyun bazlı öneriler için{" "}
                <Link to="/crossio/guides/best-mobile-fps-crosshair-settings" className="text-primary underline underline-offset-4">
                  PUBG Mobile, CODM ve Standoff 2 crosshair ayarlarını
                </Link>{" "}
                ve{" "}
                <Link to="/crossio/guides/animated-outline-crosshair-android" className="text-primary underline underline-offset-4">
                  dış çizgili ve animasyonlu nişangah rehberini
                </Link>{" "}
                okuyabilirsiniz.
              </>
            ) : (
              <>
                Build a transparent reticle from scratch in the{" "}
                <Link to="/crossio/editor" className="text-primary underline underline-offset-4">
                  online crosshair editor
                </Link>
                , check ideal scaling in the{" "}
                <Link to="/crossio/guides/crosshair-size-guide" className="text-primary underline underline-offset-4">
                  mobile crosshair size guide
                </Link>
                , pick high-contrast tones with the{" "}
                <Link to="/crossio/guides/best-crosshair-color" className="text-primary underline underline-offset-4">
                  best crosshair color for mobile FPS
                </Link>
                , or explore{" "}
                <Link to="/crossio/guides/best-mobile-fps-crosshair-settings" className="text-primary underline underline-offset-4">
                  PUBG Mobile, CODM &amp; Standoff 2 crosshair settings
                </Link>{" "}
                and{" "}
                <Link to="/crossio/guides/animated-outline-crosshair-android" className="text-primary underline underline-offset-4">
                  animated outline crosshairs
                </Link>
                .
              </>
            )}
          </p>
        </section>
        
        {/* CTA */}
        <div className="text-center pt-8">
           <Button size="lg" className="rounded-full shadow-lg shadow-primary/25" onClick={() => { trackEvent("play_store_click", { placement: "png_landing_cta", language: isTr ? "tr" : "en" }); window.open('https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair', '_blank'); }}>
              <Download className="w-5 h-5 mr-2" />
              {t("common.getOnGooglePlay")}
           </Button>
        </div>
      </div>
    </div>
  );
};

export default CrosshairCustomPngPage;
