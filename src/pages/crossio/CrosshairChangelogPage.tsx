import React, { useState, useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { CrosshairDisclaimer } from "@/components/crossio/CrosshairDisclaimer";
import ReleaseTimeLine from "@/components/ui/release-time-line";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CROSSIO_PLAY_URL, CROSSIO_PUBLIC_VERSION } from "@/data/crossioProduct";
import { CROSSIO_CHANGELOG_DATA } from "@/data/crosshairChangelogData";
import { 
  Sparkles, 
  Search, 
  Check, 
  Copy, 
  Zap, 
  Bug, 
  Layers, 
  ExternalLink,
  History,
  Palette
} from "lucide-react";

export const CrosshairChangelogPage: React.FC = () => {
  const { isTr } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [copiedVersion, setCopiedVersion] = useState<string | null>(null);

  const filterCategories = [
    { id: "all", label: isTr ? "Tüm Sürümler" : "All Releases" },
    { id: "major", label: isTr ? "⭐ Büyük Sürümler" : "⭐ Major Releases" },
    { id: "features", label: isTr ? "🚀 Yeni Özellikler" : "🚀 Features" },
    { id: "improvements", label: isTr ? "⚡ Performans & İyileştirme" : "⚡ Improvements" },
    { id: "fixes", label: isTr ? "🐛 Düzeltmeler" : "🐛 Bug Fixes" },
  ];

  const filteredReleases = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return CROSSIO_CHANGELOG_DATA.filter((release) => {
      const matchesCategory =
        selectedCategory === "all" || release.category.includes(selectedCategory as (typeof release.category)[number]);

      if (!matchesCategory) return false;
      if (!q) return true;

      const title = isTr ? release.title.tr : release.title.en;
      const desc = isTr ? release.description.tr : release.description.en;
      const changesText = release.changes
        .flatMap((c) => c.items.map((i) => (isTr ? i.tr : i.en)))
        .join(" ");

      return (
        release.version.toLowerCase().includes(q) ||
        title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        changesText.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedCategory, isTr]);

  const handleCopyLink = (version: string) => {
    const url = `${window.location.origin}/crossio/changelog${isTr ? "" : "?lang=en"}#${encodeURIComponent(version.replace(/\s+/g, "-"))}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedVersion(version);
      setTimeout(() => setCopiedVersion(null), 2000);
    });
  };

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case "feature":
        return <Sparkles className="w-4 h-4 text-primary" />;
      case "improvement":
        return <Zap className="w-4 h-4 text-indigo-400" />;
      case "fix":
        return <Bug className="w-4 h-4 text-amber-400" />;
      case "design":
        return <Palette className="w-4 h-4 text-cyan-400" />;
      default:
        return <Layers className="w-4 h-4 text-primary" />;
    }
  };

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <SEOHead
        title={
          isTr
            ? "Crossio Sürüm Günlükleri & Changelog | flappsio"
            : "Crossio Changelog & Release Notes | flappsio"
        }
        description={
          isTr
            ? "Crossio Android nişangah katmanının tüm sürüm geçmişi, yeni özellikleri, performans güncellemeleri ve hata düzeltmeleri."
            : "Explore Crossio Android crosshair overlay version history, custom studio features, gallery import updates, and performance patch notes."
        }
        canonicalPath="/crossio/changelog"
        keywords={[
          "crossio changelog",
          "crossio sürüm notları",
          "crosshair updates",
          "android overlay updates",
          "flappsio crossio changelog",
        ]}
        breadcrumbs={[
          { name: isTr ? "Ana Sayfa" : "Home", url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: isTr ? "Sürüm Notları" : "Changelog", url: "/crossio/changelog" },
        ]}
      />

      <div className="container max-w-5xl mx-auto px-4 sm:px-6">
        
        {/* Page Header */}
        <div className="max-w-3xl mb-12 space-y-4">
          <Badge variant="brand" className="text-xs px-3 py-1 font-semibold inline-flex items-center gap-1.5">
            <History className="w-3.5 h-3.5" />
            {isTr ? "Sürüm Günlükleri & Geçmişi" : "Release History & Changelog"}
          </Badge>
          
          <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight">
            {isTr ? "Crossio Sürüm Notları" : "Crossio Changelog"}
          </h1>
          
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {isTr
              ? "Crossio’nun Google Play güncellemelerini, hata düzeltmelerini ve kapalı testteki yenilikleri keşfet."
              : "Explore Crossio’s Google Play updates, bug fixes, and new features in closed testing."}
          </p>

          <div className="pt-2 flex items-center flex-wrap gap-3">
            <Badge variant="secondary" className="font-mono text-xs px-3 py-1">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse mr-2 inline-block"></span>
              {isTr ? `Google Play sürümü v${CROSSIO_PUBLIC_VERSION}` : `Google Play release v${CROSSIO_PUBLIC_VERSION}`}
            </Badge>
            <a
              href={CROSSIO_PLAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <span>{isTr ? "Google Play'de Gör" : "View on Google Play"}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-card/70 border border-border/70 rounded-2xl p-4 sm:p-5 mb-10 shadow-lg backdrop-blur-md space-y-3.5">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <Input
              aria-label={isTr ? "Sürüm notlarında ara" : "Search release notes"}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isTr
                  ? "Sürüm, özellik veya kelime ara (stüdyo, galeri, nişangah, overlay, dil, kod)..."
                  : "Search version, features, keywords (studio, gallery, crosshair, overlay, language)..."
              }
              className="pl-10 bg-background/60 border-border/80 text-xs sm:text-sm h-11"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground hover:text-foreground bg-muted/50 px-2 py-0.5 rounded"
              >
                {isTr ? "Temizle" : "Clear"}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap text-xs">
            <span className="text-muted-foreground font-medium mr-1 hidden sm:inline">
              {isTr ? "Filtrele:" : "Filter:"}
            </span>
            {filterCategories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                size="sm"
                aria-pressed={selectedCategory === cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-xs h-8 ${selectedCategory === cat.id ? "font-bold shadow-sm" : "text-muted-foreground"}`}
              >
                {cat.label}
              </Button>
            ))}
          </div>
        </div>

        {filteredReleases.length === 0 ? (
          <div className="rounded-2xl border border-border py-16 text-center" role="status">
            <p className="mb-4 text-muted-foreground">{isTr ? "Eşleşen sürüm bulunamadı." : "No matching releases found."}</p>
            <Button variant="outline" onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}>
              {isTr ? "Filtreleri Sıfırla" : "Reset Filters"}
            </Button>
          </div>
        ) : (
          <ReleaseTimeLine
            key={`${selectedCategory}:${searchQuery}`}
            entries={filteredReleases.map((release) => ({
              id: release.version.replace(/\s+/g, "-"),
              icon: release.isLatest ? Sparkles : release.category.includes("fixes") ? Bug : Zap,
              title: isTr ? release.title.tr : release.title.en,
              subtitle: `${release.version} • ${isTr ? release.date.tr : release.date.en}`,
              label: release.version,
              description: isTr ? release.description.tr : release.description.en,
              metadata: (
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  {release.isLatest && <Badge variant="brand">{isTr ? "Son üretim güncellemesi" : "Latest production update"}</Badge>}
                  <Badge variant="outline">{release.buildNumber}</Badge>
                  <Badge variant="secondary">{isTr ? release.type.tr : release.type.en}</Badge>
                  <Button variant="ghost" size="icon" className="ml-auto" aria-label={isTr ? "Bağlantıyı kopyala" : "Copy release link"} onClick={() => handleCopyLink(release.version)}>
                    {copiedVersion === release.version ? <Check /> : <Copy />}
                  </Button>
                </div>
              ),
              content: <>
                    {/* Highlights Pills if available */}
                    {release.highlights && (
                      <div className="flex items-center gap-2 flex-wrap mb-6">
                        {release.highlights.map((h, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-primary/10 text-primary border border-primary/20"
                          >
                            ✦ {isTr ? h.tr : h.en}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Categorized Changes List */}
                    <div className="space-y-6 pt-2">
                      {release.changes.map((group, gIdx) => (
                        <div key={gIdx} className="space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
                            {getCategoryIcon(group.iconType)}
                            <span>{isTr ? group.category.tr : group.category.en}</span>
                          </div>

                          <ul className="space-y-2 text-xs sm:text-sm text-muted-foreground pl-1">
                            {group.items.map((item, iIdx) => (
                              <li key={iIdx} className="flex items-start gap-2.5">
                                <span className="text-primary mt-1 text-[10px]">●</span>
                                <span className="leading-relaxed">
                                  {isTr ? item.tr : item.en}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

              </>,
            }))}
          />
        )}

        {/* Disclaimer Box */}
        <div className="mt-16">
          <CrosshairDisclaimer />
        </div>

      </div>
    </div>
  );
};

export default CrosshairChangelogPage;
