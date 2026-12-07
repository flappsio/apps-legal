import { CROSSIO_PUBLIC_VERSION } from "@/data/crossioProduct";
import React, { useEffect, useId, useRef, useState } from "react";
import { Star, ExternalLink, Download, Check, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { usePageMotion } from "@/hooks/usePageMotion";
import { Button } from "@/components/ui/button";

interface PlayReview {
  id: string;
  language: string;
  excerpt?: boolean;
  date: { tr: string; en: string };
  tr: string;
  en: string;
}

const REAL_REVIEWS: PlayReview[] = [
  {
    id: "zh-hant-nov-2026",
    language: "zh-Hant",
    excerpt: true,
    date: { tr: "Kasım 2026", en: "Nov 2026" },
    tr: "En iyi nişangah uygulamasını bulmak için mağazadaki neredeyse tüm uygulamaları denedim ve sonunda bunu seçtim! Özellikleri en kapsamlı ve en güçlü olanı!",
    en: "I tried almost every crosshair app on the store to find the best one, and finally chose this one! It has the most complete and powerful features!",
  },
  {
    id: "pt-aug-2026",
    language: "pt",
    date: { tr: "Ağustos 2026", en: "Aug 2026" },
    tr: "En iyi uygulama — daha önce hangi nişangahı kullanacağımı bilmiyordum ama artık biliyorum.",
    en: "Best app — before I didn't know which crosshair to use, now I do.",
  },
  {
    id: "en-jun-2026",
    language: "en",
    date: { tr: "Haziran 2026", en: "Jun 2026" },
    tr: "Fortnite'ta kullanmak gerçekten harika.",
    en: "It's real great to use in Fortnite.",
  },
  {
    id: "en-oct-2026",
    language: "en",
    date: { tr: "Ekim 2026", en: "Oct 2026" },
    tr: "Bu uygulama oyunlarımı oynarken gerçekten işime yarıyor.",
    en: "this app really help me play my games",
  },
  {
    id: "es-nov-2026",
    language: "es",
    excerpt: true,
    date: { tr: "Kasım 2026", en: "Nov 2026" },
    tr: "Güzel ama normal bir kırmızı ve daha koyu bir kırmızı da olsa iyi olurdu. […] 10/10",
    en: "It’s good, but it could use a regular red and a darker red. […] 10/10",
  },
];

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";
const PLAY_STORE_RATING = 4.5;
const PLAY_STORE_REVIEW_COUNT = 379;

export const CrosshairReviewsSection: React.FC = () => {
  const { t, isTr, language } = useLanguage();
  const sectionRef = useRef<HTMLElement>(null);
  const reviewsRef = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(true);
  const reviewsId = useId();
  const reviewsHeadingId = useId();
  usePageMotion(sectionRef);

  useEffect(() => {
    const track = reviewsRef.current;
    if (!track) return;

    const updateControls = () => {
      setCanGoBack(track.scrollLeft > 1);
      setCanGoForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 1);
    };

    const observer = new ResizeObserver(updateControls);
    observer.observe(track);
    track.addEventListener("scroll", updateControls, { passive: true });
    updateControls();
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", updateControls);
    };
  }, []);

  function moveReviews(direction: -1 | 1) {
    const track = reviewsRef.current;
    if (!track || (direction === -1 ? !canGoBack : !canGoForward)) return;
    const [first, second] = track.children;
    if (!second) return;
    const step = second.getBoundingClientRect().left - first.getBoundingClientRect().left;
    track.scrollBy({
      left: direction * step,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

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
                  <span className="text-muted-foreground">v{CROSSIO_PUBLIC_VERSION}</span>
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
            <div className="space-y-0.5 px-1 sm:px-2">
              <div className="flex items-center justify-center gap-1 whitespace-nowrap text-base font-extrabold text-foreground sm:text-2xl">
                <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>{PLAY_STORE_RATING.toLocaleString(language)}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.rating")}</p>
            </div>

            <div className="space-y-0.5 px-1 sm:px-2">
              <div className="flex items-center justify-center gap-1 whitespace-nowrap text-base font-extrabold text-foreground sm:text-2xl">
                <MessageCircle className="h-4 w-4 sm:h-5 sm:w-5 text-primary" aria-hidden="true" />
                <span>{PLAY_STORE_REVIEW_COUNT}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.totalReviews")}</p>
            </div>

            <div className="space-y-0.5 px-1 sm:px-2">
              <div className="flex items-center justify-center gap-1 whitespace-nowrap text-base font-extrabold text-foreground sm:text-2xl">
                <Download className="h-4 w-4 sm:h-5 sm:w-5 text-primary" aria-hidden="true" />
                <span>{isTr ? "50 B+" : "50K+"}</span>
              </div>
              <p className="text-[11px] text-muted-foreground">{t("store.totalDownloads")}</p>
            </div>
          </div>
        </div>

        {/* Real Google Play Reviews */}
        <section aria-labelledby={reviewsHeadingId}>
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <h3 id={reviewsHeadingId} className="text-lg font-bold tracking-tight text-foreground sm:text-2xl">
              {isTr ? "Oyuncular ne diyor?" : "What players say"}
            </h3>
            <div className="flex shrink-0 items-center gap-2">
              <Button type="button" variant="outline" size="icon" className="size-11 aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-background aria-disabled:hover:text-foreground" aria-controls={reviewsId}
                aria-label={isTr ? "Önceki yorum" : "Previous review"} aria-disabled={!canGoBack} onClick={() => moveReviews(-1)}>
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
              <Button type="button" variant="outline" size="icon" className="size-11 aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-background aria-disabled:hover:text-foreground" aria-controls={reviewsId}
                aria-label={isTr ? "Sonraki yorum" : "Next review"} aria-disabled={!canGoForward} onClick={() => moveReviews(1)}>
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>

          <ul
            id={reviewsId}
            ref={reviewsRef}
            role="list"
            tabIndex={0}
            aria-labelledby={reviewsHeadingId}
            className="grid min-w-0 snap-x snap-mandatory auto-cols-[100%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:auto-cols-[calc((100%_-_2rem)_/_3)]"
          >
            {REAL_REVIEWS.map((review) => {
              const translated = review.language !== language;
              return (
                <li key={review.id} className="min-w-0 snap-start">
                  <figure className="flex h-full flex-col justify-between gap-4 rounded-2xl border border-border/70 bg-card/50 p-5">
                    <blockquote className="space-y-3">
                      <div className="flex items-center gap-0.5 text-amber-400" role="img" aria-label={isTr ? "5 üzerinden 5 yıldız" : "5 out of 5 stars"}>
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star key={idx} className="size-4 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                      <p className="text-sm leading-relaxed text-foreground">“{review[language]}”</p>
                    </blockquote>
                    <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border/40 pt-3 text-xs text-muted-foreground">
                      <span>{review.date[language]}</span>
                      {translated && <span>{review.excerpt
                        ? (isTr ? "Çevrilmiş alıntı" : "Translated excerpt")
                        : (isTr ? "Çeviri" : "Translation")}</span>}
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ul>

          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            {isTr ? "Tüm yorumları Google Play'de gör" : "Read all reviews on Google Play"}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </section>
      </div>
    </section>
  );
};
