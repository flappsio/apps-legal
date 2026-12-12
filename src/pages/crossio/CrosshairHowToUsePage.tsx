import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { QuickAnswerBlock } from "@/components/crossio/QuickAnswerBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Download,
  ShieldCheck,
  Sliders,
  ImagePlus,
  Crosshair,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Star,
  Smartphone,
} from "lucide-react";
import { Link } from "react-router-dom";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

interface PhoneShot {
  label: string;
  src: string;
  alt: string;
}

const PhoneShowcase: React.FC<{ shots: PhoneShot[] }> = ({ shots }) => {
  const isPair = shots.length > 1;
  return (
    <div
      className={`flex w-full items-start justify-center ${
        isPair ? "gap-3 sm:gap-4" : ""
      }`}
    >
      {shots.map((shot) => (
        <figure
          key={shot.src}
          className={`flex flex-col items-center gap-2 ${
            isPair ? "w-1/2 max-w-[168px]" : "w-full max-w-[205px]"
          }`}
        >
          <div className="w-full overflow-hidden rounded-[20px] border border-border/80 bg-zinc-950 shadow-lg">
            <img
              src={shot.src}
              alt={shot.alt}
              className="block h-auto w-full"
              loading="lazy"
            />
          </div>
          <figcaption className="text-center text-[11px] font-medium text-muted-foreground">
            {shot.label}
          </figcaption>
        </figure>
      ))}
    </div>
  );
};

export const CrosshairHowToUsePage: React.FC = () => {
  const { t, language, isTr } = useLanguage();
  const langPath = language === "en" ? "en" : "tr";

  const title = t("howToUsePage.metaTitle");
  const description = t("howToUsePage.metaDesc");

  const stepMeta = [
    {
      number: "01",
      short: isTr ? "İndir" : "Download",
      title: t("howToUsePage.step1Title"),
      desc: t("howToUsePage.step1Desc"),
      badge: "GOOGLE PLAY",
      icon: Download,
    },
    {
      number: "02",
      short: isTr ? "İzin Ver" : "Permission",
      title: t("howToUsePage.step2Title"),
      desc: t("howToUsePage.step2Desc"),
      badge: "SYSTEM_ALERT_WINDOW",
      icon: ShieldCheck,
    },
    {
      number: "03",
      short: isTr ? "Seç / Tasarla" : "Pick / Design",
      title: t("howToUsePage.step3Title"),
      desc: t("howToUsePage.step3Desc"),
      badge: isTr ? "300+ GALERİ & EDİTÖR" : "300+ GALLERY & EDITOR",
      icon: Sliders,
    },
    {
      number: "04",
      short: isTr ? "PNG Ekle" : "Import PNG",
      title: t("howToUsePage.step4Title"),
      desc: t("howToUsePage.step4Desc"),
      badge: isTr ? "GALERİDEN EKLE (OPSİYONEL)" : "GALLERY IMPORT (OPTIONAL)",
      icon: ImagePlus,
    },
    {
      number: "05",
      short: isTr ? "Başlat & Yönet" : "Start & Control",
      title: t("howToUsePage.step5Title"),
      desc: t("howToUsePage.step5Desc"),
      badge: isTr ? "HASSAS KONTROL & OYUN İÇİ" : "FINE-TUNE & IN-GAME",
      icon: Crosshair,
    },
  ];

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: t("howToUse.title"),
    description,
    totalTime: "PT2M",
    step: stepMeta.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.title,
      text: s.desc,
      url: `https://flappsio.com/crossio/how-to-use#step-${s.number}`,
    })),
  };

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <SEOHead
        title={title}
        description={description}
        canonicalPath="/crossio/how-to-use"
        keywords={[
          "crosshair nasıl kullanılır",
          "crosshair overlay izni",
          "android nişangah açma",
          "crosshair kurulum rehberi",
          "how to use crosshair android",
          "enable crosshair overlay android",
        ]}
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: t("common.howItWorks"), url: "/crossio/how-to-use" },
        ]}
        jsonLd={howToJsonLd}
      />

      <div className="container mx-auto max-w-5xl px-4 sm:px-6">
        {/* Header Title */}
        <div className="mx-auto mb-10 max-w-2xl space-y-3 text-center">
          <Badge variant="brand" className="px-3 py-1 text-xs font-semibold">
            {t("howToUse.badge")}
          </Badge>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {t("howToUse.title")}
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            {t("howToUse.subtitle")}
          </p>
        </div>

        {/* Quick Answer Box for AEO & AI Search */}
        <QuickAnswerBlock
          question={t("howToUse.quickAnswerQ")}
          summary={t("howToUse.quickAnswerSummary")}
          keyPoints={[
            t("howToUsePage.point1"),
            t("howToUsePage.point2"),
            t("howToUsePage.point3"),
          ]}
        />

        {/* Quick Step Jump Navigation */}
        <nav
          aria-label={isTr ? "Kurulum adımları" : "Setup steps"}
          className="mt-8 flex flex-wrap items-center justify-center gap-2"
        >
          {stepMeta.map((s) => (
            <a
              key={s.number}
              href={`#step-${s.number}`}
              className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <span className="font-mono font-bold text-foreground">{s.number}</span>
              <span>{s.short}</span>
            </a>
          ))}
        </nav>

        {/* Step-by-Step Cards */}
        <div className="my-10 space-y-8">
          {/* STEP 01: Google Play Store Card */}
          <section
            id="step-01"
            className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border/80 bg-card/70 p-6 shadow-sm backdrop-blur-sm sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xl font-black text-muted-foreground/50 sm:text-3xl">
                    01
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-foreground">
                    {stepMeta[0].badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                    {stepMeta[0].title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {stepMeta[0].desc}
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Ücretsiz indirme · Hesap gerektirmez" : "Free download · No account required"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Android 7.0+ · Root gerektirmez" : "Android 7.0+ · No root needed"}</span>
                  </li>
                </ul>
              </div>

              {/* Authentic Google Play Store Listing Card */}
              <div className="md:col-span-6">
                <div className="rounded-2xl border border-border bg-background p-5 shadow-md">
                  <div className="flex items-center justify-between border-b border-border/60 pb-3 text-[11px] font-medium text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5 text-foreground" />
                      Google Play
                    </span>
                    <span>com.hasan.apps.crosshair</span>
                  </div>

                  <div className="mt-4 flex items-center gap-4">
                    <img
                      src="/assets/images/logo.png"
                      alt="Crossio: Custom Crosshair"
                      className="h-16 w-16 shrink-0 rounded-2xl border border-border/70 object-cover shadow-sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-base font-bold text-foreground">
                        Crossio: Custom Crosshair
                      </p>
                      <p className="text-xs font-medium text-muted-foreground">flappsio</p>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-foreground">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          4.6 <Star className="h-3 w-3 fill-foreground text-foreground" />
                        </span>
                        <span className="text-border">|</span>
                        <span className="font-semibold">100K+</span>
                        <span className="text-border">|</span>
                        <span className="text-muted-foreground">{isTr ? "Ücretsiz" : "Free"}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button asChild size="default" className="flex-1 gap-2 rounded-xl font-bold">
                      <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                        <Download className="h-4 w-4" />
                        <span>{t("common.installOnGooglePlay")}</span>
                      </a>
                    </Button>
                    <div className="flex items-center justify-center gap-2.5 rounded-xl border border-border/70 bg-secondary/40 px-3 py-2">
                      <img
                        src="/assets/images/crossio-play-qr.svg"
                        alt={isTr ? "Google Play QR kodu" : "Google Play QR code"}
                        className="h-10 w-10 rounded bg-white p-0.5"
                      />
                      <span className="text-[11px] leading-tight text-muted-foreground">
                        {isTr ? "Telefonla\ntara" : "Scan on\nphone"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* STEP 02: Interactive Android Permission Walkthrough */}
          <section
            id="step-02"
            className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border/80 bg-card/70 p-6 shadow-sm backdrop-blur-sm sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xl font-black text-muted-foreground/50 sm:text-3xl">
                    02
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-foreground">
                    {stepMeta[1].badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                    {stepMeta[1].title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {stepMeta[1].desc}
                  </p>
                </div>

                {/* Exact Android settings breadcrumb */}
                <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border/70 bg-secondary/40 px-3.5 py-2.5 font-mono text-[11px] text-foreground">
                  <span>{isTr ? "Ayarlar" : "Settings"}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span>{isTr ? "Uygulamalar" : "Apps"}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span>Crossio</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <span className="font-bold">
                    {isTr ? "Diğer uygulamaların üzerinde göster" : "Display over other apps"}
                  </span>
                </div>

                <div className="flex items-start gap-2.5 rounded-2xl border border-border/70 bg-secondary/30 p-3.5 text-xs text-foreground/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                  <span>{t("howToUsePage.step2Tip")}</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-2 md:col-span-5">
                <div className="relative w-full max-w-[220px] overflow-hidden rounded-[24px] border-2 border-border bg-zinc-950 shadow-xl aspect-[9/16]">
                  <video
                    src="/assets/videos/crossio-overlay-permission.mp4"
                    poster="/assets/videos/crossio-overlay-permission-poster.webp"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    preload="metadata"
                    className="h-full w-full object-cover"
                    aria-label={
                      isTr
                        ? "Android ekran üstü gösterim izni verme videosu"
                        : "Video showing how to grant Android overlay permission"
                    }
                  />
                </div>
                <p className="text-center text-[11px] font-medium text-muted-foreground">
                  {isTr
                    ? "Gerçek Android ekran kaydı · İzin verme akışı"
                    : "Real Android screen recording · Permission flow"}
                </p>
              </div>
            </div>
          </section>

          {/* STEP 03: 300+ Gallery & Advanced Editor */}
          <section
            id="step-03"
            className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border/80 bg-card/70 p-6 shadow-sm backdrop-blur-sm sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xl font-black text-muted-foreground/50 sm:text-3xl">
                    03
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-foreground">
                    {stepMeta[2].badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                    {stepMeta[2].title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {stepMeta[2].desc}
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Özel, Renkli, Rastgele ve E-Spor kategorileri" : "Custom, Colorful, Random, and Esports categories"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Katmanlı editörde şekil, gradyan, neon ve gölge desteği" : "Layered editor with shapes, gradients, neon, and shadow"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Web editöründe tasarlayıp QR kodla telefona aktarabilirsin" : "Design in the web editor and transfer via QR code"}</span>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Button asChild size="sm" variant="default" className="rounded-xl text-xs font-semibold">
                    <Link to="/crossio/editor">
                      {isTr ? "Web Editöründe Dene" : "Try Web Editor"}
                    </Link>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold">
                    <Link to="/crossio/gallery">
                      {isTr ? "300+ Galeriyi İncele" : "Browse 300+ Gallery"}
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="flex justify-center md:col-span-6">
                <PhoneShowcase
                  shots={[
                    {
                      label: isTr ? "300+ Hazır Galeri" : "300+ Gallery",
                      src: `/assets/images/how-to-use/${langPath}/store_catalog.webp`,
                      alt: isTr ? "Crossio 300+ hazır nişangâh seçimi ekranı" : "Crossio 300+ crosshair selection screen",
                    },
                    {
                      label: isTr ? "Gelişmiş Editör" : "Advanced Editor",
                      src: `/assets/images/how-to-use/${langPath}/store_editor.webp`,
                      alt: isTr ? "Crossio katmanlı nişangâh editörü" : "Crossio layered crosshair editor",
                    },
                  ]}
                />
              </div>
            </div>
          </section>

          {/* STEP 04: Import Custom PNG / JPG */}
          <section
            id="step-04"
            className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border/80 bg-card/70 p-6 shadow-sm backdrop-blur-sm sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xl font-black text-muted-foreground/50 sm:text-3xl">
                    04
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-foreground">
                    {stepMeta[3].badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                    {stepMeta[3].title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {stepMeta[3].desc}
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Şeffaf arka planlı PNG dosyaları en temiz sonucu verir" : "Transparent-background PNGs produce the sharpest edges"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Görseller yalnızca cihazında yerel olarak saklanır" : "Imported images stay stored locally on your device"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Boyut, döndürme ve opaklık tüm görsellere uygulanır" : "Size, rotation, and opacity work on any imported image"}</span>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Button asChild size="sm" variant="outline" className="rounded-xl text-xs font-semibold">
                    <Link to="/crossio/pro-crosshairs">
                      {isTr ? "Pro Profillerden Şeffaf PNG İndir" : "Download Pro Transparent PNGs"}
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="flex justify-center md:col-span-5">
                <PhoneShowcase
                  shots={[
                    {
                      label: isTr ? "Galerim · PNG / JPG İçe Aktar" : "My Gallery · Import PNG / JPG",
                      src: `/assets/images/how-to-use/${langPath}/store_gallery.webp`,
                      alt: isTr ? "Galeriden PNG ve JPG nişangâh ekleme ekranı" : "Import PNG and JPG crosshair from gallery",
                    },
                  ]}
                />
              </div>
            </div>
          </section>

          {/* STEP 05: Fine-Tune Position, Start & In-Game Control */}
          <section
            id="step-05"
            className="scroll-mt-24 overflow-hidden rounded-[28px] border border-border/80 bg-card/70 p-6 shadow-sm backdrop-blur-sm sm:p-8"
          >
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-12">
              <div className="space-y-4 md:col-span-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-2xl font-black text-muted-foreground/50 sm:text-3xl">
                    05
                  </span>
                  <span className="rounded-md border border-border/70 bg-secondary px-2.5 py-1 font-mono text-[10px] font-bold text-foreground">
                    {stepMeta[4].badge}
                  </span>
                </div>
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-foreground sm:text-2xl">
                    {stepMeta[4].title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {stepMeta[4].desc}
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "0.1 px hassasiyetle X/Y konum, boyut ve açı ayarı" : "0.1 px precision X/Y position, size, and rotation"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Parlak haritalar için tek dokunuşta Siyah Dış Çizgi" : "One-tap Black Outline for bright maps and skies"}</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-foreground" />
                    <span>{isTr ? "Oyun içi mini kontrolle gizle, kaydır veya bildirimden durdur" : "Toggle or nudge via floating mini controls, or stop from notification"}</span>
                  </li>
                </ul>
              </div>

              <div className="flex justify-center md:col-span-6">
                <PhoneShowcase
                  shots={[
                    {
                      label: isTr ? "Hassas Konum & Boyut" : "Position & Size",
                      src: `/assets/images/how-to-use/${langPath}/store_position.webp`,
                      alt: isTr ? "Hassas X/Y konum, boyut, döndürme ve siyah dış çizgi ayarları" : "Fine X/Y position, size, rotation and black outline settings",
                    },
                    {
                      label: isTr ? "Güç Düğmesi & Mini Panel" : "Power & Mini Controls",
                      src: `/assets/images/how-to-use/${langPath}/store_home.webp`,
                      alt: isTr ? "Crossio ana ekran güç düğmesi ve mini ayarlar anahtarı" : "Crossio home screen power button and mini controls toggle",
                    },
                  ]}
                />
              </div>
            </div>
          </section>
        </div>

        {/* OEM Troubleshooting Notice */}
        <div className="my-8 space-y-4 rounded-3xl border border-border/80 bg-secondary/40 p-6 backdrop-blur-sm sm:p-8">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-foreground" />
            <h2 className="text-sm font-bold text-foreground sm:text-base">
              {t("howToUsePage.oemTitle")}
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
            {t("howToUsePage.oemDesc")}
          </p>
          <div className="pt-2">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="gap-1.5 rounded-xl border-border/80 text-xs"
            >
              <Link
                to={
                  language === "tr"
                    ? "/crossio/guides/android-overlay-permission"
                    : "/crossio/guides/android-overlay-permission?lang=en"
                }
              >
                <span>{t("howToUsePage.oemBtn")}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Bottom CTA Card */}
        <div className="space-y-4 py-12 text-center">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            {t("howToUsePage.readyTitle")}
          </h2>
          <p className="mx-auto max-w-md text-xs text-muted-foreground sm:text-sm">
            {t("howToUsePage.readyDesc")}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Button
              asChild
              size="lg"
              className="h-12 gap-2 rounded-2xl bg-primary px-6 text-xs font-bold text-primary-foreground shadow-lg hover:bg-primary/90 sm:text-sm"
            >
              <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4" />
                <span>{t("common.installOnGooglePlay")}</span>
              </a>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 rounded-2xl border-border/80 px-6 text-xs sm:text-sm"
            >
              <Link to="/crossio/faq">
                <span>{t("howToUsePage.visitFaq")}</span>
                <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
