import { Link } from "react-router-dom";
import { ArrowRight, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TiltCard } from "@/components/ui/tilt-card";
import { useLanguage } from "@/context/LanguageContext";
import { CROSSIO_PLAY_URL } from "@/data/crossioProduct";
import { CROSSHAIR_CATALOG, TOTAL_GALLERY_CROSSHAIRS } from "@/lib/crosshairGalleryCatalog";

import desertScene from "./editor/scenes/desert.webp";
import corridorScene from "./editor/scenes/corridor.webp";
import alleyScene from "./editor/scenes/alley.webp";
import forestScene from "./editor/scenes/forest.webp";
import snowScene from "./editor/scenes/snow.webp";
import hangarScene from "./editor/scenes/hangar.webp";

const GALLERY_BACKGROUNDS = [desertScene, corridorScene, alleyScene, forestScene, snowScene, hangarScene];

// GA4 crosshair_pinned event count by Cross ID for built-in catalog assets, Nov 9–Dec 6, 2026.
const MOST_PINNED_CROSSHAIRS = [1, 23, 0, 12, 45, 26, 33, 47, 8, 18, 4, 5].map((id) => CROSSHAIR_CATALOG[id]);

export function CrosshairGallerySection() {
  const { t, isTr } = useLanguage();

  return (
    <section id="gallery-section" className="scroll-mt-24 py-16 sm:py-24 border-t border-border/40 relative">
      <div className="container max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <h2 data-motion-reveal data-motion-title className="text-[2.125rem] sm:text-[3.125rem] font-extrabold text-foreground tracking-tight">
              {t("gallery.title")}
            </h2>
          </div>

          <Button
            asChild
            size="lg"
            className="h-12 px-6 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs gap-2 shadow-md shrink-0"
          >
            <a
              href={CROSSIO_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>{t("gallery.viewAllBtn")}</span>
            </a>
          </Button>
        </div>

        <div aria-labelledby="most-pinned-crosshairs">
          <h3 id="most-pinned-crosshairs" className="text-lg font-bold text-foreground sm:text-xl">
            {isTr ? "En çok sabitlenen nişangâhlar" : "Most-pinned crosshairs"}
          </h3>
          <p className="mb-4 mt-1 text-xs text-muted-foreground">
            {isTr ? "Android sabitlemeleri · 9 Kasım–6 Aralık 2026" : "Android pins · Nov 9–Dec 6, 2026"}
          </p>
          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MOST_PINNED_CROSSHAIRS.map((item, index) => (
              <li key={item.id}>
                <TiltCard className="rounded-3xl" rotateDepth={10}>
                  <article className="group rounded-3xl border border-border/70 bg-card/50 p-5 backdrop-blur-sm transition-colors hover:border-primary/40 hover:bg-card/80 sm:p-6">
                    <div className="relative isolate mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#090b10] transition-colors group-hover:border-primary/30">
                      <img
                        src={GALLERY_BACKGROUNDS[index % GALLERY_BACKGROUNDS.length]}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 size-full object-cover"
                      />
                      <div aria-hidden="true" className="absolute inset-0 bg-black/40" />
                      <img
                        src={item.src}
                        alt=""
                        width={64}
                        height={64}
                        loading="lazy"
                        decoding="async"
                        className="relative size-16 object-contain drop-shadow-[0_0_2px_black]"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="text-base font-bold text-foreground">
                        {isTr ? `Nişangâh ${item.code}` : `Crosshair ${item.code}`}
                      </h4>
                      <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5 rounded-xl">
                        <a
                          href={item.pngSrc}
                          download={`crossio-crosshair-${item.id + 1}.png`}
                          aria-label={isTr ? `Nişangâh ${item.code} PNG indir` : `Download crosshair ${item.code} as PNG`}
                        >
                          <Download className="size-3.5" aria-hidden="true" />
                          {isTr ? "PNG indir" : "Download PNG"}
                        </a>
                      </Button>
                    </div>
                  </article>
                </TiltCard>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 text-center">
          <Button asChild size="lg" variant="outline" className="min-h-11 gap-2 rounded-xl px-6 font-semibold">
            <Link to={isTr ? "/crossio/gallery" : "/crossio/gallery?lang=en"}>
              <span>{isTr ? `Tüm ${TOTAL_GALLERY_CROSSHAIRS} hazır nişangâhı keşfet` : `Browse all ${TOTAL_GALLERY_CROSSHAIRS} ready-made crosshairs`}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
