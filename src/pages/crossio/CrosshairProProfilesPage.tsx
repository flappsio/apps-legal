import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Download, Search, Sliders, Smartphone, Trophy } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { CrosshairDisclaimer } from "@/components/crossio/CrosshairDisclaimer";
import { ProCrosshairEditorModal, ProCrosshairSvg } from "@/components/crossio/ProCrosshairEditorModal";
import { trackEvent } from "@/lib/analytics";
import {
  PRO_CROSSHAIR_PROFILES,
  ProCrosshairProfile,
  exportProProfilePng,
} from "@/data/proCrosshairProfiles";
import { Button } from "@/components/ui/button";

import desertScene from "@/components/crossio/editor/scenes/desert.webp";
import forestScene from "@/components/crossio/editor/scenes/forest.webp";
import corridorScene from "@/components/crossio/editor/scenes/corridor.webp";
import snowScene from "@/components/crossio/editor/scenes/snow.webp";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

type FilterId = "all" | "tr" | "global" | "dot" | "outline";
type SceneId = "dark" | "desert" | "forest" | "snow" | "corridor";

const SCENES: { id: SceneId; tr: string; en: string; bgImage?: string }[] = [
  { id: "dark", tr: "Koyu", en: "Dark" },
  { id: "desert", tr: "Çöl", en: "Desert", bgImage: desertScene },
  { id: "forest", tr: "Orman", en: "Forest", bgImage: forestScene },
  { id: "snow", tr: "Kar", en: "Snow", bgImage: snowScene },
  { id: "corridor", tr: "Koridor", en: "Corridor", bgImage: corridorScene },
];

export const CrosshairProProfilesPage: React.FC = () => {
  const { t, isTr } = useLanguage();
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [scene, setScene] = useState<SceneId>("dark");
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [editingProfile, setEditingProfile] = useState<ProCrosshairProfile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRO_CROSSHAIR_PROFILES.filter((p) => {
      if (filter === "tr" && p.region !== "tr") return false;
      if (filter === "global" && p.region !== "global") return false;
      if (filter === "dot" && !p.centerDot) return false;
      if (filter === "outline" && !p.outline) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [filter, query]);

  const activeScene = SCENES.find((s) => s.id === scene) ?? SCENES[0];
  const sceneBgStyle: React.CSSProperties = activeScene.bgImage
    ? {
        backgroundImage: `linear-gradient(rgba(10,12,18,0.22), rgba(10,12,18,0.22)), url(${activeScene.bgImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#111319" };

  const handleDownloadPng = async (profile: ProCrosshairProfile) => {
    try {
      await exportProProfilePng(profile, 512);
      trackEvent("pro_download_png", { profile_name: profile.name, language: isTr ? "tr" : "en" });
      setDownloadedId(profile.id);
      window.setTimeout(() => setDownloadedId((prev) => (prev === profile.id ? null : prev)), 1800);
    } catch {
      // Ignore canvas export failures
    }
  };

  const handleOpenProEditor = (profile: ProCrosshairProfile) => {
    trackEvent("pro_open_in_editor", { profile_name: profile.name, language: isTr ? "tr" : "en" });
    setEditingProfile(profile);
  };

  const filters: { id: FilterId; tr: string; en: string; count: number }[] = [
    { id: "all", tr: "Tümü", en: "All", count: PRO_CROSSHAIR_PROFILES.length },
    { id: "tr", tr: "TR Espor & Yayıncı", en: "TR Esports & Creators", count: PRO_CROSSHAIR_PROFILES.filter((p) => p.region === "tr").length },
    { id: "global", tr: "Global Pro", en: "Global Pro", count: PRO_CROSSHAIR_PROFILES.filter((p) => p.region === "global").length },
    { id: "dot", tr: "Noktalı", en: "Center Dot", count: PRO_CROSSHAIR_PROFILES.filter((p) => p.centerDot).length },
    { id: "outline", tr: "Dış Çizgili", en: "Outlined", count: PRO_CROSSHAIR_PROFILES.filter((p) => p.outline).length },
  ];

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: isTr
      ? "Pro FPS & Valorant Tarzı Crosshair Profilleri"
      : "Pro FPS & Valorant Style Crosshair Profiles",
    numberOfItems: PRO_CROSSHAIR_PROFILES.length,
    itemListElement: PRO_CROSSHAIR_PROFILES.slice(0, 20).map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${p.name} Crosshair`,
    })),
  };

  return (
    <div className="min-h-screen py-10 sm:py-14">
      <SEOHead
        title={
          isTr
            ? "53 Pro FPS & Valorant Tarzı Crosshair Profili | Crossio"
            : "53 Pro FPS & Valorant Style Crosshair Profiles | Crossio"
        }
        description={
          isTr
            ? "TenZ, cNed, Shroud, ScreaM, Unlost, Mithrain ve 53 pro FPS & Valorant tarzı crosshair profili. Birebir editörde düzenle, şeffaf PNG indir ve Android'de kullan."
            : "Browse 53 pro FPS & Valorant-style crosshair profiles (TenZ, cNed, Shroud, ScreaM, Derke). Customize in the exact Pro Editor, export 512px PNGs, and use on Android."
        }
        canonicalPath="/crossio/pro-crosshairs"
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: isTr ? "Pro Crosshair Profilleri" : "Pro Crosshair Profiles", url: "/crossio/pro-crosshairs" },
        ]}
        jsonLd={itemListJsonLd}
      />

      <div className="container mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        {/* Header */}
        <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              {isTr ? "53 Espor & Pro Stil Profili" : "53 Esports & Pro Style Profiles"}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              {isTr
                ? "Pro FPS & Valorant Tarzı Crosshair Profilleri"
                : "Pro FPS & Valorant-Style Crosshair Profiles"}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {isTr
                ? "Popüler espor oyuncularından ve yayıncılardan ilham alan 53 nişangâh profilini gerçek oyun sahnelerinde incele. İç/dış çizgi, merkez nokta ve dış çizgi ayarlarını birebir Pro Editör'de düzenle, 512×512 şeffaf PNG olarak indir."
                : "Explore 53 crosshair profiles inspired by top esports players and creators. Fine-tune inner/outer lines, center dot, and outlines in the exact Pro Editor and export 512×512 transparent PNGs for Android."}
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
              <Link to="/crossio/gallery">
                {isTr ? "304+ PNG Galerisi" : "304+ PNG Gallery"}
              </Link>
            </Button>
          </div>
        </header>

        {/* Controls */}
        <section
          aria-label={isTr ? "Profil filtreleri" : "Profile filters"}
          className="rounded-2xl border border-border/80 bg-card/70 p-4 space-y-4 backdrop-blur-sm"
        >
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={isTr ? "Filtreler" : "Filters"}>
              {filters.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(f.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/70 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {isTr ? f.tr : f.en} <span className="opacity-75">({f.count})</span>
                  </button>
                );
              })}
            </div>

            <label className="relative flex items-center md:w-56">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={isTr ? "Oyuncu ara (TenZ, cNed…)" : "Search player (TenZ, cNed…)"}
                aria-label={isTr ? "Oyuncu profili ara" : "Search player profile"}
                className="h-9 w-full rounded-lg border border-border bg-background pl-8 pr-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-border/50 pt-3">
            <span className="text-xs font-medium text-muted-foreground mr-1">
              {isTr ? "Oyun sahnesi:" : "Game scene:"}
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
        </section>

        {/* Profiles Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-border/70 bg-card/40 py-16 text-center text-sm text-muted-foreground">
            {isTr ? "Aramanızla eşleşen profil bulunamadı." : "No profiles match your search."}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((profile) => {
              const isDownloaded = downloadedId === profile.id;
              return (
                <article
                  key={profile.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-border/75 bg-card/60 transition-colors hover:border-primary/50"
                >
                  <button
                    type="button"
                    onClick={() => handleOpenProEditor(profile)}
                    className="relative flex h-36 w-full items-center justify-center border-b border-border/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    style={sceneBgStyle}
                    aria-label={isTr ? `${profile.name} profilini düzenle` : `Edit ${profile.name} profile`}
                  >
                    <ProCrosshairSvg profile={profile} />
                    <div className="absolute left-3 top-3 flex items-center gap-1.5">
                      <span className="rounded-md bg-black/60 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white backdrop-blur-sm">
                        {profile.name}
                      </span>
                      {profile.outline && (
                        <span className="rounded-md bg-black/50 px-1.5 py-0.5 text-[10px] font-medium text-white/80 backdrop-blur-sm">
                          {isTr ? "Dış Çizgi" : "Outline"}
                        </span>
                      )}
                    </div>
                  </button>

                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-2.5 w-2.5 rounded-full border border-border"
                          style={{ backgroundColor: profile.color }}
                        />
                        <span className="font-mono">{profile.color}</span>
                      </span>
                      {profile.inner.show && (
                        <span>
                          {isTr ? "İç:" : "Inner:"} {Math.round(profile.inner.length)}-{Math.round(profile.inner.thickness)}-{Math.round(profile.inner.offset)}
                        </span>
                      )}
                      {profile.outer.show && (
                        <span>
                          {isTr ? "Dış:" : "Outer:"} {Math.round(profile.outer.length)}-{Math.round(profile.outer.thickness)}-{Math.round(profile.outer.offset)}
                        </span>
                      )}
                      {profile.centerDot && (
                        <span>{isTr ? "Merkez Nokta" : "Center Dot"}</span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenProEditor(profile)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                      >
                        <Sliders className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{isTr ? "Editörde Düzenle" : "Edit Profile"}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadPng(profile)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary/70 px-3 text-xs font-semibold text-foreground hover:bg-secondary transition-colors"
                      >
                        {isDownloaded ? <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> : <Download className="h-3.5 w-3.5" aria-hidden="true" />}
                        <span>{isDownloaded ? (isTr ? "İndi" : "Saved") : (isTr ? "PNG İndir" : "Download PNG")}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* SEO Guide & Internal Links */}
        <section className="rounded-3xl border border-border/70 bg-card/40 p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-bold text-foreground">
            {isTr
              ? "Pro & Valorant Tarzı Crosshair Android Oyunlarda Nasıl Kullanılır?"
              : "How to Use Pro & Valorant-Style Crosshairs on Android"}
          </h2>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isTr
              ? "Herhangi bir profilde 'Editörde Düzenle' butonuna basarak iç çizgi, dış çizgi, merkez nokta, dış çizgi kalınlığı ve rengi birebir özelleştirebilir; ardından 512×512 şeffaf PNG olarak indirip Crossio Android uygulamasına (PUBG Mobile, COD Mobile, Standoff 2, Fortnite) anında aktarabilirsin."
              : "Click 'Edit Profile' on any crosshair to fine-tune inner lines, outer lines, center dot, outlines, and color with exact precision, then export a 512×512 transparent PNG for Crossio on Android (PUBG Mobile, COD Mobile, Standoff 2, Fortnite)."}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
            <Link to="/crossio/gallery" className="text-primary underline underline-offset-4">
              {isTr ? "304+ Hazır Crosshair Galerisi" : "304+ Ready-Made Crosshair Gallery"}
            </Link>
            <Link to="/crossio/editor" className="text-primary underline underline-offset-4">
              {isTr ? "Katmanlı Crosshair Editörü" : "Layered Crosshair Editor"}
            </Link>
            <Link to="/crossio/guides/best-mobile-fps-crosshair-settings" className="text-primary underline underline-offset-4">
              {isTr ? "PUBG Mobile, CODM & Standoff 2 Ayarları" : "PUBG Mobile, CODM & Standoff 2 Settings"}
            </Link>
            <Link to="/crossio/guides/is-android-crosshair-safe" className="text-primary underline underline-offset-4">
              {isTr ? "Android Crosshair Güvenli mi?" : "Is Android Crosshair Safe?"}
            </Link>
          </div>
        </section>

        <CrosshairDisclaimer />
      </div>

      {editingProfile && (
        <ProCrosshairEditorModal
          initialProfile={editingProfile}
          sceneBgStyle={sceneBgStyle}
          isTr={isTr}
          onClose={() => setEditingProfile(null)}
        />
      )}
    </div>
  );
};

export default CrosshairProProfilesPage;
