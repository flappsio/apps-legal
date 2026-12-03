import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePageMotion } from "@/hooks/usePageMotion";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { APPS_DATA } from "@/data/apps";
import { Button } from "@/components/ui/button";
import KineticGrid from "@/components/ui/kinetic-grid";
import { ArrowDown, ArrowRight, ExternalLink, Sliders } from "lucide-react";

export const HomePage: React.FC = () => {
  const { t, isTr } = useLanguage();
  const { hash, key, search } = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hash !== "#apps" && hash !== "#principles") return;

    const frame = window.requestAnimationFrame(() => {
      const heading = document.getElementById(hash.slice(1));
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [hash, key]);

  usePageMotion(pageRef);

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "flappsio",
    url: "https://flappsio.com",
    description: "Independent Android software studio focused on simplicity and privacy.",
    publisher: {
      "@type": "Organization",
      name: "flappsio",
      url: "https://flappsio.com",
    },
  };

  const principles = [
    {
      num: "01",
      title: t("home.pillar1Title"),
      desc: t("home.pillar1Desc"),
    },
    {
      num: "02",
      title: t("home.pillar2Title"),
      desc: t("home.pillar2Desc"),
    },
    {
      num: "03",
      title: t("home.pillar3Title"),
      desc: t("home.pillar3Desc"),
    },
  ];

  const featureImageSrc = isTr
    ? "/assets/images/playstore/tr/feature.webp"
    : "/assets/images/playstore/en/feature.webp";

  return (
    <div ref={pageRef} className="min-w-0 text-foreground selection:bg-primary/20 selection:text-foreground">
      <SEOHead
        title={t("home.metaTitle")}
        description={isTr
          ? "flappsio’nun sade ve gizlilik odaklı Android uygulamalarını keşfedin. Crossio’yu inceleyin ve tarayıcıda deneyin."
          : "Discover Android apps built by flappsio. Explore Crossio and try a custom crosshair in your browser."}
        canonicalPath="/"
        jsonLd={websiteJsonLd}
        keywords={["flappsio", "mobile apps", "android apps", "crossio", "flappsio apps"]}
      />

      {/* 1. Studio Hero (100% flappsio identity) */}
      <KineticGrid globalColor="theme">
        <section className="py-12 sm:py-20">
          <div className="container max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-3xl space-y-6">
              <p data-motion-intro className="text-sm font-medium text-muted-foreground">
                {t("home.badge")}
              </p>

              <h1 data-motion-intro className="text-[clamp(2.35rem,5.4vw,4.35rem)] font-extrabold tracking-[-0.035em] leading-[1.04] text-foreground [text-wrap:balance]">
                {t("home.titleLine1")}{" "}
                <span className="text-muted-foreground font-bold">
                  {t("home.titleLine2")}
                </span>
              </h1>

              <p data-motion-intro className="text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl">
                {t("home.subtitle")}
              </p>

              <div data-motion-intro className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  asChild
                  size="lg"
                  className="min-h-11 h-12 px-6 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm gap-2 group"
                >
                  <Link to={{ hash: "#apps", search }}>
                    <span>{t("home.heroAppsCta")}</span>
                    <ArrowDown
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-y-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="min-h-11 h-12 px-6 rounded-lg border-border hover:bg-secondary text-sm font-medium"
                >
                  <Link to={{ hash: "#principles", search }}>{t("home.heroPrinciplesCta")}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </KineticGrid>

      {/* 2. Our Apps / Projects Portfolio (Crossio lives here) */}
      <section className="py-12 sm:py-16 border-t border-border/60">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6">
          <h2 id="apps" tabIndex={-1} className="scroll-mt-24 mb-6 text-2xl sm:text-3xl font-bold tracking-tight">
            {t("home.appsSectionBadge")}
          </h2>

          <div className="space-y-8">
            {APPS_DATA.map((app) => (
              <article
                key={app.id}
                data-motion-reveal
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center rounded-xl border border-border bg-card p-4 sm:p-8"
              >
                {/* Left: App info & actions */}
                <div className="min-w-0 lg:col-span-6 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1.5">
                      <img
                        src={app.iconUrl}
                        alt={app.name}
                        className="h-full w-full object-contain rounded-lg"
                      />
                    </div>
                    <div>
                      <p className="font-mono text-xs text-primary">
                        {t("home.appStatusLive")}
                      </p>
                      <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
                        {app.name}
                      </h3>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">
                        {app.version} · {t("home.googlePlayVerified")}
                      </p>
                    </div>
                  </div>

                  <p className="text-[15px] text-muted-foreground leading-relaxed">
                    {t("home.flagshipDesc")}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {app.links.showcase && (
                      <Button
                        asChild
                        size="lg"
                        className="min-h-11 h-11 px-5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm gap-2 group"
                      >
                        <Link to={app.links.showcase}>
                          <span>{t("home.showcaseBtn")}</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </Button>
                    )}

                    <Button
                      asChild
                      variant="outline"
                      size="lg"
                      className="min-h-11 h-auto max-w-full whitespace-normal px-4 py-2 rounded-lg border-border hover:bg-secondary text-sm font-medium gap-2"
                    >
                      <Link to="/crossio/editor">
                        <Sliders className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
                        <span>{t("home.editorBtn")}</span>
                      </Link>
                    </Button>

                    {app.links.storeUrl && (
                      <a
                        href={app.links.storeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span>{t("home.viewOnPlayStore")}</span>
                        <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                  <Link
                    to="/crossio/support"
                    className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-muted-foreground hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {t("home.setupAndSupport")}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>

                {/* Right: Real product feature visual */}
                <div className="min-w-0 lg:col-span-6">
                  {app.links.storeUrl && (
                    <a
                      href={app.links.storeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={t("home.viewOnPlayStore") + " · " + app.name}
                      className="group block overflow-hidden rounded-lg border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <img
                        src={featureImageSrc}
                        alt={isTr ? "Crossio Android özel crosshair uygulaması ekran görüntüsü" : "Crossio custom crosshair Android app preview"}
                        width={1024}
                        height={500}
                        loading="lazy"
                        className="block h-auto w-full motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.025]"
                      />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Studio Principles (How flappsio builds) */}
      <section className="py-16 sm:py-24 border-t border-border/60">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 space-y-2">
              <h2 id="principles" tabIndex={-1} className="scroll-mt-24 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {t("home.pillarsTitle")}
              </h2>
            </div>

            <ol className="lg:col-span-8 divide-y divide-border/70 border-y border-border/70">
              {principles.map((item) => (
                <li
                  key={item.num}
                  data-motion-reveal
                  className="py-7 first:pt-6 last:pb-6"
                >
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold text-foreground">{item.title}</h3>
                    <p className="text-[15px] text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
};
