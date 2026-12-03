import { useRef } from "react";
import { Link } from "react-router-dom";
import { usePageMotion } from "@/hooks/usePageMotion";
import { Download, Sliders, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CrosshairPhone } from "./CrosshairPhone";
import { Button } from "@/components/ui/button";

export function CrosshairHero() {
  const { t, isTr } = useLanguage();
  const heroRef = useRef<HTMLElement>(null);
  usePageMotion(heroRef);

  return (
    <section ref={heroRef} className="relative isolate overflow-hidden border-b border-border/40 py-10 sm:py-16">
      <div
        data-motion-background
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-full bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.12),transparent_65%)] lg:w-1/2"
      />
      <div className="container mx-auto grid max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:gap-12">
        <div className="min-w-0 space-y-4">
          <p data-motion-intro className="text-sm font-semibold text-primary">Crossio</p>
          <h1 data-motion-intro data-motion-title className="text-[2.5rem] font-bold leading-[1.12] sm:text-[3.25rem] lg:text-6xl tracking-tight text-foreground [text-wrap:balance]">
            {t("hero.title")}
          </h1>
          <p data-motion-intro className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t("hero.subtitle")}
          </p>
          <div data-motion-intro className="flex flex-wrap gap-3 pt-2">
            <Button asChild size="lg" className="min-h-11 gap-2 rounded-lg px-4">
              <a
                href="https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("common.getOnGooglePlay")}
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="min-h-11 gap-2 rounded-lg px-4">
              <Link to="/crossio/editor">
                <Sliders className="h-4 w-4 shrink-0" aria-hidden="true" />
                {isTr ? "Editörde Tasarla" : "Open Editor"}
              </Link>
            </Button>
          </div>
          <div data-motion-intro className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground/90">
              <ShieldCheck className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
              {isTr ? "v1.9.4 · 17 Dil · Root Gerektirmez" : "v1.9.4 · 17 Languages · No Root"}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isTr
                ? "37 renkli vektör, dış çizgi ve Quick Settings Tile"
                : "37 multicolor vectors, black outline & Quick Settings Tile"}
            </span>
            <span aria-hidden="true">·</span>
            <Link
              to="/crossio/guides/is-android-crosshair-safe"
              className="text-primary underline underline-offset-4 hover:text-primary/80"
            >
              {isTr ? "Güvenli mi?" : "Is it safe?"}
            </Link>
          </div>
        </div>
        <figure data-motion-intro className="mx-auto w-full max-w-[360px] text-center lg:max-w-[400px]">
          <CrosshairPhone alt={t("hero.screenshotAlt")} />
          <figcaption className="mt-2 text-xs leading-relaxed text-muted-foreground">
            <a
              href="https://sketchfab.com/3d-models/samsung-galaxy-s24-plus-deda550f064141c3bf3b9e7190a2ac39"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Samsung Galaxy S24+ · Davetheconqueror
            </a>
            {" · "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              className="underline underline-offset-2 hover:text-foreground"
            >
              CC BY 4.0
            </a>
            {" · "}
            {t("hero.renderCredit")}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
