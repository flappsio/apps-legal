import React, { useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePageMotion } from "@/hooks/usePageMotion";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { APPS_DATA } from "@/data/apps";
import { Button } from "@/components/ui/button";
import KineticGrid from "@/components/ui/kinetic-grid";
import { HeroWithCards } from "@/components/ui/hero-with-cards";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Crosshair,
  ExternalLink,
  Grid2x2,
  History,
  LifeBuoy,
  Sliders,
  Star,
} from "lucide-react";

export const HomePage: React.FC = () => {
  const { t, isTr } = useLanguage();
  const { hash, key, search } = useLocation();
  const pageRef = useRef<HTMLDivElement>(null);
  const tx = (tr: string, en: string) => (isTr ? tr : en);
  const langSearch = isTr ? "" : "?lang=en";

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

  const screenshotDir = isTr ? "/assets/images/playstore/tr" : "/assets/images/playstore/en";
  const heroCards = [
    {
      src: `${screenshotDir}/6.webp`,
      alt: tx("Crossio oyun içi nişangâh özelleştirme ekranı", "Crossio in-game crosshair customization screen"),
      href: `/crossio${langSearch}`,
    },
    {
      src: `${screenshotDir}/4.webp`,
      alt: tx("Crossio hazır nişangâh kütüphanesi", "Crossio ready-made crosshair library"),
      href: `/crossio/gallery${langSearch}`,
    },
    {
      src: `${screenshotDir}/3.webp`,
      alt: tx("Crossio özel katmanlı nişangâh editörü", "Crossio custom layered crosshair editor"),
      href: `/crossio/editor${langSearch}`,
    },
    {
      src: `${screenshotDir}/5.webp`,
      alt: tx("Crossio renk, boyut ve görünüm ayarları", "Crossio color, size, and appearance controls"),
      href: `/crossio${langSearch}`,
    },
    {
      src: `${screenshotDir}/7.webp`,
      alt: tx("Crossio pro ve özel nişangâh profilleri", "Crossio pro and custom crosshair profiles"),
      href: `/crossio/pro-crosshairs${langSearch}`,
    },
  ];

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

  const webTools = [
    {
      to: `/crossio/editor${langSearch}`,
      icon: Sliders,
      badge: tx("Ücretsiz · PNG & QR", "Free · PNG & QR"),
      title: tx("Online Crosshair Editörü", "Online Crosshair Editor"),
      desc: tx(
        "Hızlı veya çok katmanlı editörde kendi nişangâhını tasarla, oyun sahnelerinde test et, şeffaf PNG indir ya da QR kodla Android’e aktar.",
        "Design your own reticle in quick or multi-layer mode, test it on game scenes, export transparent PNGs, or transfer to Android via QR."
      ),
      cta: tx("Editörü aç", "Open editor"),
    },
    {
      to: `/crossio/gallery${langSearch}`,
      icon: Grid2x2,
      badge: tx("304 hazır tasarım", "304 presets"),
      title: tx("Hazır Crosshair Galerisi", "Ready-Made Crosshair Gallery"),
      desc: tx(
        "Crossio kütüphanesindeki 300’den fazla nişangâhı koleksiyonlara göre incele, anında önizle ve tek tıkla editörde özelleştir.",
        "Browse 300+ crosshairs from the Crossio library by collection, preview instantly, and customize any design in one click."
      ),
      cta: tx("Galeriyi incele", "Browse gallery"),
    },
    {
      to: `/crossio/pro-crosshairs${langSearch}`,
      icon: Crosshair,
      badge: tx("53 pro profil", "53 pro profiles"),
      title: tx("Pro Oyuncu Profilleri", "Pro Player Profiles"),
      desc: tx(
        "Valorant tarzı popüler e-spor nişangâh ayarlarını birebir önizle, iç/dış çizgi detaylarını düzenle ve kendi oyununa uyarla.",
        "Preview popular Valorant-style esports reticles with exact line geometry, tweak every detail, and adapt them to your game."
      ),
      cta: tx("Profillere göz at", "Explore profiles"),
    },
  ];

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

  return (
    <div ref={pageRef} className="min-w-0 text-foreground selection:bg-primary/20 selection:text-foreground">
      <SEOHead
        title={t("home.metaTitle")}
        description={
          isTr
            ? "flappsio’nun sade ve gizlilik odaklı Android uygulamalarını keşfedin. Crossio’yu inceleyin, 300+ nişangâha göz atın ve tarayıcıda kendi crosshair’ınızı tasarlayın."
            : "Discover privacy-focused Android apps built by flappsio. Explore Crossio, browse 300+ crosshairs, and design custom reticles in your browser."
        }
        canonicalPath="/"
        jsonLd={websiteJsonLd}
        keywords={["flappsio", "mobile apps", "android apps", "crossio", "crosshair maker", "flappsio apps"]}
      />

      {/* 1. Centered Studio Hero with Fanned Real App Screenshots */}
      <KineticGrid globalColor="theme">
        <HeroWithCards
          badge={
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card/85 px-3.5 py-1 text-xs font-medium text-muted-foreground backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span>{t("home.badge")}</span>
            </p>
          }
          title={
            <>
              {t("home.titleLine1")}{" "}
              <span className="text-muted-foreground font-bold">
                {t("home.titleLine2")}
              </span>
            </>
          }
          subtitle={t("home.subtitle")}
          actions={
            <>
              <Button
                asChild
                size="lg"
                className="min-h-11 h-12 px-6 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm gap-2 group"
              >
                <Link to={`/crossio${langSearch}`}>
                  <span>{tx("Crossio’yu Keşfet", "Explore Crossio")}</span>
                  <ArrowRight
                    className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                size="lg"
                className="min-h-11 h-12 px-5 rounded-lg border-border bg-card/80 hover:bg-secondary text-sm font-medium gap-2"
              >
                <Link to={`/crossio/editor${langSearch}`}>
                  <Sliders className="w-4 h-4 text-primary" aria-hidden="true" />
                  <span>{tx("Online Editörü Aç", "Open Online Editor")}</span>
                </Link>
              </Button>
            </>
          }
          meta={
            <dl className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                <dt className="sr-only">{tx("Google Play puanı", "Google Play rating")}</dt>
                <dd className="font-semibold text-foreground">4.5</dd>
                <span className="text-muted-foreground">({tx("379+ yorum", "379+ reviews")})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">{tx("Hazır nişangâh", "Ready crosshairs")}</dt>
                <dd className="font-semibold text-foreground">300+</dd>
                <span className="text-muted-foreground">{tx("hazır nişangâh", "crosshairs")}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <dt className="sr-only">{tx("Dil desteği", "Languages")}</dt>
                <dd className="font-semibold text-foreground">17</dd>
                <span className="text-muted-foreground">{tx("dil desteği", "languages")}</span>
              </div>
            </dl>
          }
          cards={heroCards}
        />
      </KineticGrid>

      {/* 2. Free Web Tools Bento Strip */}
      <section className="py-12 sm:py-16 border-t border-border/60">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div className="space-y-1">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-primary">
                {tx("Tarayıcıda hemen dene", "Try right in your browser")}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
                {tx("Ücretsiz Crosshair Araçları", "Free Crosshair Web Tools")}
              </h2>
            </div>
            <Link
              to={{ hash: "#apps", search }}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {tx("Android uygulamasını gör ↓", "See the Android app ↓")}
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {webTools.map(({ to, icon: Icon, badge, title, desc, cta }) => (
              <Link
                key={to}
                to={to}
                data-motion-reveal
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-5 sm:p-6 transition-all duration-200 hover:border-primary/50 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-background text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="rounded-full border border-border bg-background px-2.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                    {title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {desc}
                  </p>
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  <span>{cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Apps / Flagship Portfolio */}
      <section className="py-12 sm:py-16 border-t border-border/60 bg-card/25">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6">
          <h2 id="apps" tabIndex={-1} className="scroll-mt-24 mb-6 text-2xl sm:text-3xl font-bold tracking-tight">
            {t("home.appsSectionBadge")}
          </h2>

          <div className="space-y-6">
            {APPS_DATA.map((app) => (
              <article
                key={app.id}
                data-motion-reveal
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start rounded-2xl border border-border bg-card p-5 sm:p-8"
              >
                {/* Left: App info & actions */}
                <div className="min-w-0 lg:col-span-7 space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-border bg-background p-1.5">
                      <img
                        src={app.iconUrl}
                        alt={app.name}
                        width={56}
                        height={56}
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

                  <ul className="space-y-2 text-sm text-muted-foreground">
                    {(isTr
                      ? app.highlights
                      : [
                          "No account or sign-up required — ready in seconds.",
                          "Custom PNG crosshair images are processed locally on your device.",
                          "Never modifies game files, requires no root, and never blocks screen touches.",
                        ]
                    ).map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    {app.links.showcase && (
                      <Button
                        asChild
                        size="lg"
                        className="min-h-11 h-11 px-5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 font-semibold text-sm gap-2 group"
                      >
                        <Link to={`${app.links.showcase}${langSearch}`}>
                          <span>{t("home.showcaseBtn")}</span>
                          <ArrowRight
                            className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </Button>
                    )}

                    {app.links.storeUrl && (
                      <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="min-h-11 h-11 px-4 rounded-lg border-border hover:bg-secondary text-sm font-medium gap-1.5"
                      >
                        <a href={app.links.storeUrl} target="_blank" rel="noopener noreferrer">
                          <span>{t("home.viewOnPlayStore")}</span>
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>

                {/* Right: Quick Resources + Real User Review */}
                <div className="min-w-0 lg:col-span-5 space-y-4">
                  <div className="rounded-xl border border-border bg-background/80 p-4 space-y-2.5">
                    <div className="flex items-center gap-1 text-amber-400" aria-label="5/5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      ))}
                      <span className="ml-1.5 font-mono text-[11px] text-muted-foreground">
                        Google Play · {tx("Kasım 2026", "Nov 2026")}
                      </span>
                    </div>
                    <blockquote className="text-sm text-foreground/90 leading-relaxed">
                      {tx(
                        "“En iyi nişangâh uygulamasını bulmak için mağazadaki neredeyse tüm uygulamaları denedim ve sonunda bunu seçtim! Özellikleri en kapsamlı ve en güçlü olanı!”",
                        "“I tried almost every crosshair app on the store to find the best one, and finally chose this one! It has the most complete and powerful features!”"
                      )}
                    </blockquote>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                    <Link
                      to={`/crossio/guides${langSearch}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span>{tx("FPS Crosshair Rehberleri", "FPS Crosshair Guides")}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/crossio/changelog${langSearch}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <History className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span>{tx(`Sürüm Notları (${app.version})`, `Changelog (${app.version})`)}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/crossio/support${langSearch}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3 text-sm font-medium text-foreground hover:border-primary/50 hover:text-primary transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LifeBuoy className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span>{t("home.setupAndSupport")}</span>
                      </span>
                      <ArrowRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Compact 3-Column Studio Principles */}
      <section className="py-12 sm:py-16 border-t border-border/60">
        <div className="container max-w-6xl mx-auto px-4 sm:px-6">
          <h2 id="principles" tabIndex={-1} className="scroll-mt-24 mb-6 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            {t("home.pillarsTitle")}
          </h2>

          <ol className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
            {principles.map((item) => (
              <li
                key={item.num}
                data-motion-reveal
                className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-semibold text-primary">
                  {item.num}
                </span>
                <h3 className="text-base sm:text-lg font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
