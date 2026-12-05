import React, { useRef } from "react";
import { Star, ExternalLink, Download, Check, MessageCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePageMotion } from "@/hooks/usePageMotion";
import { Button } from "@/components/ui/button";

interface PlayReview {
  id: string;
  lang: string;
  date: { tr: string; en: string };
  tr: string;
  en: string;
}

const REAL_REVIEWS: PlayReview[] = [
  {
    id: "zh-hant-nov-2026",
    lang: "ZH · v1.9.2",
    date: { tr: "Kasım 2026", en: "Nov 2026" },
    tr: "En iyi nişangah uygulamasını bulmak için mağazadaki neredeyse tüm uygulamaları denedim ve sonunda bunu seçtim! Özellikleri en kapsamlı ve en güçlü olanı!",
    en: "I tried almost every crosshair app on the store to find the best one, and finally chose this one! It has the most complete and powerful features!",
  },
  {
    id: "pt-aug-2026",
    lang: "PT · Google Play",
    date: { tr: "Ağustos 2026", en: "Aug 2026" },
    tr: "En iyi uygulama — daha önce hangi nişangahı kullanacağımı bilmiyordum ama artık biliyorum.",
    en: "Best app — before I didn't know which crosshair to use, now I do.",
  },
  {
    id: "en-jun-2026",
    lang: "EN · Google Play",
    date: { tr: "Haziran 2026", en: "Jun 2026" },
    tr: "Fortnite'ta kullanmak gerçekten harika.",
    en: "It's real great to use in Fortnite.",
  },
];

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

export const CrosshairReviewsSection: React.FC = () => {
  const { t, isTr } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  usePageMotion(sectionRef);

  return (
    <section ref={sectionRef} className="border-b border-border/40 py-12 sm:py-16">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        {/* Google Play Store Summary Card */}
        <div data-motion-reveal className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between pb-6 border-b border-border/60">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 sm:h-20 sm:w-20 shrink-0 rounded-2xl border border-border/80 bg-secondary/70 p-2 overflow-hidden">
                <img
                  src="/assets/images/playstore/icons/crosshair_playstore_512.png"
                  alt="Crossio: Custom Crosshair"
                  width={80}
                  height={80}
                  className="h-full w-full object-contain rounded-xl"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-foreground leading-tight">
                  {t("store.appName")}
                </h2>
                <div className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm">
                  <span className="font-semibold text-primary inline-flex items-center gap-1">
                    flappsio
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary/15 text-primary">
                      <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">{t("store.appCategory")}</span>
                  <span className="text-muted-foreground">·</span>
                  <span className="text-muted-foreground">v1.9.4</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-1">
                  {t("store.appDesc")}
                </p>
              </div>
            </div>

            <Button asChild size="lg" className="min-h-11 w-full lg:w-auto gap-2 rounded-xl px-6 font-bold">
              <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("store.installPlayStore")}
              </a>
            </Button>
          </div>

          <div className="grid grid-cols-3 divide-x divide-border/60 pt-5 text-center">
            <div className="space-y-0.5 px-2">
              <div className="flex items-center justify-center gap-1 text-lg sm:text-2xl font-extrabold text-foreground">
                <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>{isTr ? "4,5" : "4.5"}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.rating")}</p>
            </div>

            <div className="space-y-0.5 px-2">
              <div className="flex items-center justify-center gap-1 text-lg sm:text-2xl font-extrabold text-foreground">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary" aria-hidden="true" />
                <span>318+</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.totalReviews")}</p>
            </div>

            <div className="space-y-0.5 px-2">
              <div className="flex items-center justify-center gap-1 text-lg sm:text-2xl font-extrabold text-foreground">
                <Download className="h-4 w-4 sm:h-5 sm:w-5 text-primary" aria-hidden="true" />
                <span>{isTr ? "50 B+" : "50K+"}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.totalDownloads")}</p>
            </div>
          </div>
        </div>

        {/* Real Google Play Reviews */}
        <div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between mb-6">
            <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
              {isTr ? "Oyuncular ne diyor?" : "What players say"}
            </h3>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline underline-offset-4"
            >
              {isTr ? "Tüm yorumları Google Play'de gör" : "Read all reviews on Google Play"}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {REAL_REVIEWS.map((review) => (
              <blockquote
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-border/70 bg-card/50 p-5 space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-0.5 text-amber-400" aria-label="5 / 5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" aria-hidden="true" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-foreground">
                    “{isTr ? review.tr : review.en}”
                  </p>
                </div>
                <footer className="flex items-center justify-between border-t border-border/40 pt-3 text-xs text-muted-foreground">
                  <span>{review.lang}</span>
                  <span>{isTr ? review.date.tr : review.date.en}</span>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
