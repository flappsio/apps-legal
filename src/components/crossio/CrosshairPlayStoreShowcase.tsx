import React, { useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import SocialCards from "@/components/ui/card-fan-carousel";
import { X, ZoomIn } from "lucide-react";

export const CrosshairPlayStoreShowcase: React.FC = () => {
  const { t, isTr } = useLanguage();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const screenshotNames = ["1", "2", "3", "4", "5", "6", "7", "8"];
  const screenshotDescriptions: Record<string, string> = isTr ? {
    "3": "Nişangâh koleksiyonundan bir tasarım seçin.",
    "4": "Galerinizden PNG veya JPG içe aktararak kendi nişangâhınızı ekleyin.",
    "5": "Nişangâhınızı PNG olarak kaydedin veya paylaşın.",
    "6": "Nişangâhın boyutunu, konumunu, açısını ve opaklığını ayarlayın.",
    "7": "Açık veya koyu temayı seçin.",
    "8": "Ana ekrandan nişangâhı seçin, rengini ayarlayın ve kullanmaya başlayın.",
  } : {
    "3": "Explore the crosshair collection and choose a design that suits your style.",
    "4": "Import a PNG or JPG from your gallery to add your own crosshair.",
    "5": "Save your crosshair as a PNG or share it with others.",
    "6": "Customize your crosshair’s size, position, rotation, and opacity.",
    "7": "Choose the look that suits you with light and dark themes.",
    "8": "Choose your crosshair, adjust its color, and get started from the home screen.",
  };
  const screenshots = screenshotNames
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((name, index) => ({
      src: `/assets/images/playstore/${isTr ? "tr" : "en"}/${name}.webp`,
      title: `${t("store.appName")} ${index + 1}`,
      description: screenshotDescriptions[name],
      orientation: Number(name) <= 2 ? "landscape" : "portrait",
    }));
  const landscapeScreenshots = screenshots.filter((s) => s.orientation === "landscape");
  const portraitScreenshots = screenshots.filter((s) => s.orientation === "portrait");
  const selectedScreenshot = screenshots.find((s) => s.src === selectedImage);

  return (
    <section className="border-t border-border/40 py-12 sm:py-16">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <h2 data-motion-reveal data-motion-title className="mb-6 text-3xl font-bold tracking-tight sm:text-4xl">
          {t("store.screenshotsTitle")}
        </h2>
        <div id="playstore-screens-container">
          <div data-motion-reveal className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6">
            {landscapeScreenshots.map((s) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setSelectedImage(s.src)}
                aria-label={isTr ? `${s.title} — büyüt` : `${s.title} — enlarge`}
                className="relative block w-full overflow-hidden rounded-2xl border border-border/80 bg-card cursor-zoom-in transition-colors hover:border-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-4 focus-visible:ring-offset-background"
              >
                <img
                  src={s.src}
                  alt={s.title}
                  loading="lazy"
                  className="block aspect-video w-full object-contain"
                />
                <span aria-hidden="true" className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>
            ))}
          </div>
          <SocialCards
            cards={portraitScreenshots.map((s) => ({ imgUrl: s.src, alt: s.title, description: s.description }))}
            onSelect={(card) => setSelectedImage(card.imgUrl)}
            label={t("store.screenshotsTitle")}
            previousLabel={isTr ? "Önceki görsel" : "Previous screenshot"}
            nextLabel={isTr ? "Sonraki görsel" : "Next screenshot"}
          />
        </div>
      </div>

      {/* Lightbox Modal for Full Screenshot View */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className={`relative w-full bg-card rounded-3xl overflow-hidden border border-border/80 shadow-2xl ${selectedScreenshot?.orientation === "landscape" ? "max-w-5xl" : "max-w-sm sm:max-w-md"}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/60 text-white hover:bg-black/90 transition-colors"
              aria-label={isTr ? "Önizlemeyi kapat" : "Close preview"}
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedImage}
              alt={selectedScreenshot?.title || t("store.screenshotsTitle")}
              className="w-full h-auto object-contain max-h-[85vh]"
            />
          </div>
        </div>
      )}
    </section>
  );
};
