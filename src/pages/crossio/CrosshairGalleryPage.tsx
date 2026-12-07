import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Search, Sliders, Smartphone, Check, X, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { trackEvent } from "@/lib/analytics";
import {
  CatalogCrosshair,
  GalleryCollectionId,
  TOTAL_GALLERY_CROSSHAIRS,
  downloadTintedCrosshairPng,
  filterCatalogCrosshairs,
} from "@/lib/crosshairGalleryCatalog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

import desertScene from "@/components/crossio/editor/scenes/desert.webp";
import forestScene from "@/components/crossio/editor/scenes/forest.webp";
import corridorScene from "@/components/crossio/editor/scenes/corridor.webp";
import snowScene from "@/components/crossio/editor/scenes/snow.webp";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";
const PAGE_SIZE = 48;

const COLOR_PRESETS = [
  { hex: "#69F0AE", label: "Crossio Green" },
  { hex: "#00E5FF", label: "Cyan" },
  { hex: "#FFFFFF", label: "White" },
  { hex: "#FF4655", label: "Red" },
  { hex: "#FFB300", label: "Amber" },
  { hex: "#E040FB", label: "Magenta" },
  { hex: "#00FF66", label: "Neon Green" },
  { hex: "#111111", label: "Black" },
];

type SceneId = "dark" | "desert" | "forest" | "snow" | "corridor";

const SCENES: { id: SceneId; tr: string; en: string; bgImage?: string }[] = [
  { id: "dark", tr: "Koyu", en: "Dark" },
  { id: "desert", tr: "Çöl", en: "Desert", bgImage: desertScene },
  { id: "forest", tr: "Orman", en: "Forest", bgImage: forestScene },
  { id: "snow", tr: "Kar", en: "Snow", bgImage: snowScene },
  { id: "corridor", tr: "Koridor", en: "Corridor", bgImage: corridorScene },
];

const COLLECTIONS: { id: GalleryCollectionId; tr: string; en: string; count: number }[] = [
  { id: "all", tr: "Tümü", en: "All", count: TOTAL_GALLERY_CROSSHAIRS },
  { id: "starter", tr: "Başlangıç", en: "Starter", count: 50 },
  { id: "tactical", tr: "Taktik", en: "Tactical", count: 100 },
  { id: "pro", tr: "Pro & Hassas", en: "Pro & Precision", count: 100 },
  { id: "unique", tr: "Özel & Eğlenceli", en: "Unique & Fun", count: 54 },
];

function CrosshairTintGlyph({
  src,
  color,
  sizePx = 56,
}: {
  src: string;
  color: string;
  sizePx?: number;
}) {
  return (
    <span
      aria-hidden="true"
      style={{
        width: sizePx,
        height: sizePx,
        display: "inline-block",
        backgroundColor: color,
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}

export const CrosshairGalleryPage: React.FC = () => {
  const { t, isTr } = useLanguage();
  const [collection, setCollection] = useState<GalleryCollectionId>("all");
  const [query, setQuery] = useState("");
  const [color, setColor] = useState("#69F0AE");
  const [scene, setScene] = useState<SceneId>("dark");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [downloadedId, setDownloadedId] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogCrosshair | null>(null);
  const [previewSize, setPreviewSize] = useState(88);

  const filtered = useMemo(
    () => filterCatalogCrosshairs(collection, query),
    [collection, query],
  );
  const visibleItems = filtered.slice(0, visibleCount);
  const activeScene = SCENES.find((s) => s.id === scene) ?? SCENES[0];

  const handleCollectionChange = (next: GalleryCollectionId) => {
    setCollection(next);
    setVisibleCount(PAGE_SIZE);
  };

  const handleDownload = async (item: CatalogCrosshair, placement: "card" | "modal") => {
    try {
      await downloadTintedCrosshairPng(item, color, 512);
      trackEvent("gallery_download_png", {
        crosshair_id: item.id + 1,
        collection: item.collection,
        placement,
        language: isTr ? "tr" : "en",
      });
      setDownloadedId(item.id);
      window.setTimeout(() => setDownloadedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      // Fallback: open original PNG directly
      window.open(item.pngSrc, "_blank", "noopener,noreferrer");
    }
  };

  const sceneBgStyle: React.CSSProperties = activeScene.bgImage
    ? {
        backgroundImage: `linear-gradient(rgba(10,12,18,0.22), rgba(10,12,18,0.22)), url(${activeScene.bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#111319" };

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: isTr
      ? "300+ Hazır Crosshair Galerisi – Şeffaf PNG İndir | Crossio"
      : "300+ Crosshair Gallery – Free Transparent PNG | Crossio",
    description: isTr
      ? "Android ve PC FPS oyunları için 304 hazır crosshair tasarımı. Rengini seç, oyun haritasında dene ve şeffaf PNG olarak tek tıkla indir."
      : "Browse 304 ready-made crosshair designs for Android and PC FPS games. Tint to any color, preview on game maps, and download transparent PNGs.",
    url: `https://flappsio.com/crossio/gallery${isTr ? "" : "?lang=en"}`,
    numberOfItems: TOTAL_GALLERY_CROSSHAIRS,
  };

  return (
    <div className="min-h-screen py-10 sm:py-14">
      <SEOHead
        title={
          isTr
            ? "300+ Hazır Crosshair Galerisi – Şeffaf PNG İndir | Crossio"
            : "300+ Crosshair Gallery – Free Transparent PNG | Crossio"
        }
        description={
          isTr
            ? "Crossio uygulamasındaki 304 hazır crosshair tasarımını keşfet. Rengini seç, oyun sahnelerinde test et ve 512×512 şeffaf PNG olarak ücretsiz indir."
            : "Explore all 304 ready-made crosshairs from Crossio. Pick your color, test on game map backgrounds, and download crisp 512×512 transparent PNGs."
        }
        canonicalPath="/crossio/gallery"
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: isTr ? "Crosshair Galerisi" : "Crosshair Gallery", url: "/crossio/gallery" },
        ]}
        jsonLd={collectionJsonLd}
      />

      <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        {/* Hero Header */}
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {isTr ? `${TOTAL_GALLERY_CROSSHAIRS} Hazır Nişangâh` : `${TOTAL_GALLERY_CROSSHAIRS} Ready-Made Crosshairs`}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {isTr
                ? "300+ Hazır Crosshair Galerisi"
                : "300+ Ready-Made Crosshair Gallery"}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {isTr
                ? "Android Crossio uygulamasındaki tüm hazır nişangâhları istediğin renkte ve oyun sahnesinde dene, 512×512 şeffaf PNG olarak indir veya uygulamada tek dokunuşla kullan."
                : "Preview all 304 Crossio crosshairs in any color over real game backgrounds, download 512×512 transparent PNGs, or use them live on Android."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button asChild size="lg" className="min-h-11 gap-2 rounded-xl font-semibold">
              <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                <Smartphone className="h-4 w-4" aria-hidden="true" />
                {t("common.getOnGooglePlay")}
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="min-h-11 gap-2 rounded-xl">
              <Link to="/crossio/editor">
                <Sliders className="h-4 w-4" aria-hidden="true" />
                {isTr ? "Sıfırdan Tasarla" : "Custom Editor"}
              </Link>
            </Button>
          </div>
        </header>

        {/* Controls Bar: Collections, Search, Tint Color, Game Scene */}
        <section
          aria-label={isTr ? "Galeri filtreleri" : "Gallery filters"}
          className="rounded-2xl border border-border/80 bg-card/70 p-4 space-y-4 backdrop-blur-sm"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Collection Pills */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isTr ? "Kategoriler" : "Categories"}>
              {COLLECTIONS.map((c) => {
                const active = collection === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleCollectionChange(c.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/70 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isTr ? c.tr : c.en} <span className="opacity-75">({c.count})</span>
                  </button>
                );
              })}
            </div>

            {/* Search by number */}
            <label className="relative flex items-center md:w-52">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder={isTr ? "Numara ara (ör. #42)" : "Search number (e.g. #42)"}
                aria-label={isTr ? "Crosshair numarası ara" : "Search crosshair number"}
                className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/50 pt-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Tint Color */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                {isTr ? "Renk:" : "Color:"}
              </span>
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setColor(preset.hex)}
                  aria-label={preset.label}
                  aria-pressed={color.toLowerCase() === preset.hex.toLowerCase()}
                  className={`h-6 w-6 rounded-full border transition-transform ${
                    color.toLowerCase() === preset.hex.toLowerCase()
                      ? "scale-110 border-primary ring-2 ring-primary/40"
                      : "border-border/80 hover:scale-105"
                  }`}
                  style={{ backgroundColor: preset.hex }}
                />
              ))}
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                aria-label={isTr ? "Özel renk seç" : "Pick custom color"}
                className="h-6 w-7 cursor-pointer rounded border border-border bg-transparent p-0"
              />
            </div>

            {/* Game Background Scene */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-muted-foreground mr-1">
                {isTr ? "Sahne:" : "Scene:"}
              </span>
              {SCENES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setScene(s.id)}
                  aria-pressed={scene === s.id}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    scene === s.id
                      ? "bg-foreground text-background"
                      : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isTr ? s.tr : s.en}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Crosshair Grid */}
        {visibleItems.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/40 py-16 text-center text-sm text-muted-foreground">
            {isTr ? "Aramanızla eşleşen nişangâh bulunamadı." : "No crosshairs match your search."}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {visibleItems.map((item) => {
              const isDownloaded = downloadedId === item.id;
              return (
                <article
                  key={item.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 transition-colors hover:border-primary/50"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    className="relative flex aspect-square w-full items-center justify-center overflow-hidden p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    style={sceneBgStyle}
                    aria-label={
                      isTr
                        ? `Crosshair ${item.code} büyüt ve önizle`
                        : `Preview Crosshair ${item.code}`
                    }
                  >
                    <CrosshairTintGlyph src={item.src} color={color} sizePx={56} />
                    <span className="absolute left-2 top-2 rounded-md bg-black/55 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                      {item.code}
                    </span>
                  </button>

                  <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                    <span className="text-[11px] font-medium text-muted-foreground truncate">
                      Crossio {item.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDownload(item, "card")}
                      className="inline-flex h-7 items-center gap-1 rounded-lg bg-secondary/80 px-2 text-[11px] font-semibold text-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={isTr ? `Crosshair ${item.code} PNG indir` : `Download Crosshair ${item.code} PNG`}
                    >
                      {isDownloaded ? <Check className="h-3 w-3" aria-hidden="true" /> : <Download className="h-3 w-3" aria-hidden="true" />}
                      <span>{isDownloaded ? (isTr ? "İndi" : "Saved") : "PNG"}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Load More */}
        {visibleCount < filtered.length && (
          <div className="text-center pt-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="min-h-11 rounded-xl px-8"
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
            >
              {isTr
                ? `Daha fazla göster (${filtered.length - visibleCount} kaldı)`
                : `Load more (${filtered.length - visibleCount} remaining)`}
            </Button>
          </div>
        )}

        {/* Short SEO & Usage Context */}
        <section className="rounded-3xl border border-border/70 bg-card/40 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-foreground">
            {isTr
              ? "İndirdiğin PNG Crosshair Android Oyunlarda Nasıl Kullanılır?"
              : "How to Use Downloaded PNG Crosshairs on Android"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isTr
              ? "Galeriden beğendiğin herhangi bir nişangâhı seçtiğin renkte 512×512 şeffaf PNG olarak indirebilirsin. Crossio Android uygulamasını Google Play'den kurduktan sonra Galeri → İçe Aktar adımından indirdiğin PNG'yi seçerek PUBG Mobile, COD Mobile, Standoff 2 veya Fortnite oynarken root gerektirmeyen ekran katmanı olarak kullanabilirsin."
              : "Download any crosshair from the gallery as a 512×512 transparent PNG in your preferred color. Install Crossio from Google Play, import the PNG from your device gallery, and display it as a passive, root-free overlay in PUBG Mobile, COD Mobile, Standoff 2, or Fortnite."}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
            <Link to="/crossio/pro-crosshairs" className="text-primary underline underline-offset-4">
              {isTr ? "53 Pro FPS & Valorant Tarzı Profil (Pro Editör + PNG)" : "53 Pro FPS & Valorant-Style Profiles (Pro Editor + PNG)"}
            </Link>
            <Link to="/crossio/custom-png-crosshair" className="text-primary underline underline-offset-4">
              {isTr ? "Özel PNG İçe Aktarma Rehberi" : "Custom PNG Import Guide"}
            </Link>
            <Link to="/crossio/guides/best-crosshair-color" className="text-primary underline underline-offset-4">
              {isTr ? "En İyi Crosshair Rengi Hangisi?" : "Best Crosshair Color Guide"}
            </Link>
            <Link to="/crossio/guides/best-mobile-fps-crosshair-settings" className="text-primary underline underline-offset-4">
              {isTr ? "PUBG Mobile, CODM & Standoff 2 Ayarları" : "PUBG Mobile, CODM & Standoff 2 Settings"}
            </Link>
          </div>
        </section>
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Crosshair ${previewItem.code}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-foreground">
                Crossio Crosshair {previewItem.code}
              </h2>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label={isTr ? "Kapat" : "Close"}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              className="flex h-56 w-full items-center justify-center rounded-2xl border border-border/70"
              style={sceneBgStyle}
            >
              <CrosshairTintGlyph src={previewItem.src} color={color} sizePx={previewSize} />
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <label htmlFor="gallery-preview-size" className="shrink-0">
                {isTr ? "Önizleme boyutu" : "Preview size"}
              </label>
              <Slider
                id="gallery-preview-size"
                min={32}
                max={144}
                value={previewSize}
                formatValue={(value) => `${value}px`}
                onChange={(e) => setPreviewSize(Number(e.target.value))}
                className="min-w-0 flex-1"
              />
              <span className="w-[5ch] shrink-0 text-right font-mono text-foreground tabular-nums">{previewSize}px</span>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                type="button"
                className="flex-1 gap-2 rounded-xl font-bold"
                onClick={() => handleDownload(previewItem, "modal")}
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {isTr ? "Şeffaf PNG İndir (512px)" : "Download PNG (512px)"}
              </Button>
              <Button asChild variant="outline" className="flex-1 gap-2 rounded-xl">
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  {isTr ? "Crossio'yu İndir" : "Get Crossio"}
                </a>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CrosshairGalleryPage;
