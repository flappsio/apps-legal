import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { Download, ShieldCheck, Sparkles } from "lucide-react";

export const CrosshairFinalCTA: React.FC = () => {
  const { t } = useLanguage();

  return (
    <section className="py-16 sm:py-24 border-t border-border/40 relative overflow-hidden">
      <div className="container max-w-5xl mx-auto px-4 sm:px-6">
        <div
          data-motion-reveal
          className="relative p-8 sm:p-14 rounded-2xl border border-border bg-card overflow-hidden text-center space-y-6"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
          />

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t("finalCta.badge")}</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight leading-[1.1]">
            {t("finalCta.titleLine1")} <br />
            <span className="text-primary">{t("finalCta.titleLine2")}</span>
          </h2>

          <p className="text-sm sm:text-base text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {t("finalCta.subtitle")}
          </p>

          <div className="pt-2 flex flex-col items-center justify-center gap-3">
            <Button asChild size="lg" className="min-h-12 px-8 rounded-xl font-bold gap-2.5 text-sm sm:text-base">
              <a
                href="https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{t("common.getOnGooglePlay")}</span>
              </a>
            </Button>

            <span className="text-xs font-mono text-muted-foreground pt-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>{t("finalCta.deviceReq")}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
