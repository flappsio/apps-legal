import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy, Download, Sliders, Smartphone, Sparkles } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import {
  createLayer,
  exportProjectPng,
  projectSvg,
  type CrosshairLayer,
  type CrosshairProject,
} from "@/lib/crosshairEditor";
import { buildCrossioAppLink, buildCrossioWebShareLink } from "@/lib/crosshairAppLink";
import { trackEvent } from "@/lib/analytics";

interface GuidePreset {
  id: string;
  hex: string;
  isNeon?: boolean;
  role: { tr: string; en: string };
  label: { tr: string; en: string };
  spec: { tr: string; en: string };
  project: CrosshairProject;
}

function makeLayer(
  id: string,
  type: CrosshairLayer["type"],
  name: string,
  color: string,
  overrides: Partial<CrosshairLayer>,
): CrosshairLayer {
  return {
    ...createLayer(type, name, color),
    id,
    ...overrides,
  } as CrosshairLayer;
}

function buildProject(id: string, name: string, layers: CrosshairLayer[]): CrosshairProject {
  return { version: 1, id, name, width: 256, height: 256, layers };
}

const COLOR_PRESETS: GuidePreset[] = [
  {
    id: "tactical-cyan-neon",
    hex: "#00E5FF",
    isNeon: true,
    role: { tr: "Rifler / Entry", en: "Rifler / Entry" },
    label: { tr: "Taktik Camgöbeği", en: "Tactical Cyan Pulse" },
    spec: { tr: "Parçalı halka + artı · Neon", en: "Segmented ring + cross · Neon" },
    project: buildProject("guide-tactical-cyan", "Tactical Cyan Pulse", [
      makeLayer("guide-tactical-cyan-ring", "segmentedRing", "Outer Ring", "#00E5FF", {
        size: 16,
        thickness: 1.8,
        gap: 28,
        outlineColor: "#000000",
        outlineWidth: 0.9,
        hasNeon: true,
        neonColor: "#00E5FF",
        neonBlur: 8,
        cap: "round",
      }),
      makeLayer("guide-tactical-cyan-cross", "cross", "Inner Cross", "#00E5FF", {
        length: 6,
        thickness: 2,
        gap: 3.5,
        outlineColor: "#000000",
        outlineWidth: 1,
        cap: "round",
      }),
      makeLayer("guide-tactical-cyan-dot", "dot", "Center Dot", "#FFFFFF", {
        radius: 1.5,
        outlineColor: "#000000",
        outlineWidth: 0.6,
      }),
    ]),
  },
  {
    id: "sniper-green-mildot",
    hex: "#00FF66",
    isNeon: true,
    role: { tr: "Sniper / AWP", en: "Sniper / AWP" },
    label: { tr: "Neon Yeşil Mil-Dot", en: "Neon Green Mil-Dot" },
    spec: { tr: "Mil-Dot nişangâh + merkez nokta", en: "Mil-Dot reticle + center dot" },
    project: buildProject("guide-sniper-green", "Neon Green Mil-Dot", [
      makeLayer("guide-sniper-green-mildot", "milDot", "Mil-Dot", "#00FF66", {
        size: 20,
        thickness: 1.8,
        gap: 6,
        outlineColor: "#000000",
        outlineWidth: 0.9,
        hasNeon: true,
        neonColor: "#00FF66",
        neonBlur: 8,
        cap: "round",
      }),
      makeLayer("guide-sniper-green-dot", "dot", "Sniper Dot", "#FFFFFF", {
        radius: 1.8,
        outlineColor: "#000000",
        outlineWidth: 0.8,
        hasNeon: true,
        neonColor: "#00FF66",
        neonBlur: 5,
      }),
    ]),
  },
  {
    id: "smg-magenta-chevrons",
    hex: "#FF2BD6",
    isNeon: true,
    role: { tr: "SMG / Rush", en: "SMG / Rush" },
    label: { tr: "Neon Pembe Şevron", en: "Neon Magenta Chevrons" },
    spec: { tr: "İçe bakan şevron + nokta", en: "Inward chevrons + center dot" },
    project: buildProject("guide-smg-magenta", "Neon Magenta Chevrons", [
      makeLayer("guide-smg-magenta-chev", "inwardChevrons", "Inward Chevrons", "#FF2BD6", {
        size: 16,
        thickness: 2.3,
        gap: 9,
        outlineColor: "#000000",
        outlineWidth: 1,
        hasNeon: true,
        neonColor: "#FF2BD6",
        neonBlur: 9,
        cap: "round",
      }),
      makeLayer("guide-smg-magenta-dot", "dot", "Rush Dot", "#FFFFFF", {
        radius: 2,
        outlineColor: "#000000",
        outlineWidth: 0.9,
      }),
    ]),
  },
  {
    id: "onetap-white-t",
    hex: "#FFFFFF",
    role: { tr: "One-Tap / Pro", en: "One-Tap / Pro" },
    label: { tr: "Pro Beyaz T-Cross", en: "Pro White T-Cross" },
    spec: { tr: "Üstü açık T-nişangâh · 1.5 px outline", en: "Open-top T-reticle · 1.5 px outline" },
    project: buildProject("guide-onetap-white", "Pro White T-Cross", [
      makeLayer("guide-onetap-white-t", "t", "T Cross", "#FFFFFF", {
        length: 9,
        thickness: 2.2,
        gap: 4,
        outlineColor: "#000000",
        outlineWidth: 1.5,
        cap: "round",
      }),
      makeLayer("guide-onetap-white-dot", "dot", "Headshot Dot", "#FFFFFF", {
        radius: 1.8,
        outlineColor: "#000000",
        outlineWidth: 1,
      }),
    ]),
  },
  {
    id: "shotgun-amber-brackets",
    hex: "#FFE600",
    isNeon: true,
    role: { tr: "Pompalı / CQB", en: "Shotgun / CQB" },
    label: { tr: "Amber Köşe Parantez", en: "Amber CQB Brackets" },
    spec: { tr: "Gradient parantez + merkez nokta", en: "Gradient brackets + center dot" },
    project: buildProject("guide-shotgun-amber", "Amber CQB Brackets", [
      makeLayer("guide-shotgun-amber-brk", "brackets", "CQB Brackets", "#FFE600", {
        width: 28,
        height: 28,
        cornerLength: 8,
        thickness: 2.4,
        gradient: "orange-yellow",
        outlineColor: "#000000",
        outlineWidth: 1,
        hasNeon: true,
        neonColor: "#FF9800",
        neonBlur: 7,
        cap: "round",
      }),
      makeLayer("guide-shotgun-amber-dot", "dot", "Center Dot", "#FFE600", {
        radius: 2.2,
        outlineColor: "#000000",
        outlineWidth: 1,
      }),
    ]),
  },
  {
    id: "cyber-purple-diamond",
    hex: "#A855F7",
    isNeon: true,
    role: { tr: "Cyber / Özel", en: "Cyber / Custom" },
    label: { tr: "Siber Mor Elmas", en: "Cyber Purple Diamond" },
    spec: { tr: "Gradient elmas + cyan artı", en: "Gradient diamond + cyan cross" },
    project: buildProject("guide-cyber-purple", "Cyber Purple Diamond", [
      makeLayer("guide-cyber-purple-dia", "diamond", "Neon Diamond", "#A855F7", {
        size: 16,
        thickness: 2.2,
        gradient: "purple-deep-purple",
        outlineColor: "#000000",
        outlineWidth: 1,
        hasNeon: true,
        neonColor: "#A855F7",
        neonBlur: 9,
      }),
      makeLayer("guide-cyber-purple-cross", "cross", "Inner Cyan Cross", "#00E5FF", {
        length: 5,
        thickness: 1.8,
        gap: 3,
        outlineColor: "#000000",
        outlineWidth: 0.8,
        cap: "round",
      }),
    ]),
  },
];

const SIZE_PRESETS: GuidePreset[] = [
  {
    id: "size-precision-dot",
    hex: "#00E5FF",
    isNeon: true,
    role: { tr: "Headshot / Uzak", en: "Headshot / Long" },
    label: { tr: "Hassas Nokta + İnce Halka", en: "Precision Dot + Halo" },
    spec: { tr: "2.4 px nokta · 10 px ince halka", en: "2.4 px dot · 10 px subtle halo" },
    project: buildProject("guide-size-dot", "Precision Dot Halo", [
      makeLayer("guide-size-dot-ring", "ring", "Subtle Halo", "#00E5FF", {
        radius: 11,
        thickness: 1.2,
        opacity: 0.45,
        outlineWidth: 0,
        hasNeon: true,
        neonColor: "#00E5FF",
        neonBlur: 5,
      }),
      makeLayer("guide-size-dot-center", "dot", "Precision Dot", "#00E5FF", {
        radius: 2.4,
        outlineColor: "#000000",
        outlineWidth: 1.1,
        hasNeon: true,
        neonColor: "#00E5FF",
        neonBlur: 7,
      }),
    ]),
  },
  {
    id: "size-balanced",
    hex: "#00E5FF",
    isNeon: true,
    role: { tr: "Rifler / Dengeli", en: "Rifler / Balanced" },
    label: { tr: "Dengeli Mobil FPS", en: "Balanced Mobile FPS" },
    spec: { tr: "2 px · 8 px kol · 4 px boşluk", en: "2 px · 8 px arm · 4 px gap" },
    project: buildProject("guide-size-balanced", "Balanced Mobile Crosshair", [
      makeLayer("guide-size-balanced-cross", "cross", "Balanced Cross", "#00E5FF", {
        length: 8,
        thickness: 2,
        gap: 4,
        outlineColor: "#000000",
        outlineWidth: 1,
        hasNeon: true,
        neonColor: "#00E5FF",
        neonBlur: 6,
        cap: "round",
      }),
      makeLayer("guide-size-balanced-dot", "dot", "Micro Dot", "#FFFFFF", {
        radius: 1.3,
        outlineColor: "#000000",
        outlineWidth: 0.6,
      }),
    ]),
  },
  {
    id: "size-close-range",
    hex: "#00FF66",
    isNeon: true,
    role: { tr: "SMG / Yakın", en: "SMG / Close" },
    label: { tr: "Geniş Boşluk + Halka", en: "Wide Gap + Segmented" },
    spec: { tr: "2.6 px · 6 px boşluk · dış halka", en: "2.6 px · 6 px gap · outer ring" },
    project: buildProject("guide-size-wide", "Close Range Wide Crosshair", [
      makeLayer("guide-size-wide-ring", "segmentedRing", "Outer Ring", "#00FF66", {
        size: 17,
        thickness: 2.2,
        gap: 24,
        outlineColor: "#000000",
        outlineWidth: 1,
        hasNeon: true,
        neonColor: "#00FF66",
        neonBlur: 8,
        cap: "round",
      }),
      makeLayer("guide-size-wide-cross", "cross", "Wide Cross", "#00FF66", {
        length: 7,
        thickness: 2.4,
        gap: 6,
        outlineColor: "#000000",
        outlineWidth: 1,
        cap: "round",
      }),
    ]),
  },
  {
    id: "size-tablet",
    hex: "#FFFFFF",
    role: { tr: "Tablet / Büyük Ekran", en: "Tablet / Large Screen" },
    label: { tr: "Geniş Ekran T-Cross", en: "Large-Screen T-Cross" },
    spec: { tr: "2.5 px · 10 px kol · 5 px boşluk", en: "2.5 px · 10 px arm · 5 px gap" },
    project: buildProject("guide-size-tablet", "Tablet T-Cross Crosshair", [
      makeLayer("guide-size-tablet-t", "t", "Tablet T-Cross", "#FFFFFF", {
        length: 10,
        thickness: 2.5,
        gap: 5,
        outlineColor: "#000000",
        outlineWidth: 1.5,
        cap: "round",
      }),
      makeLayer("guide-size-tablet-dot", "dot", "Center Dot", "#00E5FF", {
        radius: 1.6,
        outlineColor: "#000000",
        outlineWidth: 0.8,
      }),
    ]),
  },
];

function previewSvg(project: CrosshairProject, suffix: string): string {
  const scoped: CrosshairProject = {
    ...project,
    layers: project.layers.map((layer) => ({ ...layer, id: `${layer.id}-${suffix}` })),
  };
  return projectSvg(scoped).replace(
    'width="256" height="256" viewBox="-128 -128 256 256"',
    'width="84" height="84" viewBox="-36 -36 72 72"',
  );
}

export function CrosshairGuideExamples({ kind }: { kind: "color" | "size" }) {
  const { isTr } = useLanguage();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);

  const presets = kind === "color" ? COLOR_PRESETS : SIZE_PRESETS;

  const handleCopyHex = async (preset: GuidePreset) => {
    try {
      await navigator.clipboard.writeText(preset.hex);
      setCopiedId(preset.id);
      window.setTimeout(() => setCopiedId((prev) => (prev === preset.id ? null : prev)), 1600);
    } catch {
      // Ignore clipboard failures on restricted contexts
    }
  };

  const handleDownloadPng = async (preset: GuidePreset) => {
    try {
      setBusyAction(`png-${preset.id}`);
      await exportProjectPng(preset.project, 512);
      trackEvent("guide_preset_download_png", { preset_id: preset.id, kind, language: isTr ? "tr" : "en" });
      setDownloadedId(preset.id);
      window.setTimeout(() => setDownloadedId((prev) => (prev === preset.id ? null : prev)), 1800);
    } catch {
      // Ignore canvas export failures
    } finally {
      setBusyAction(null);
    }
  };

  const handleOpenEditor = async (preset: GuidePreset) => {
    try {
      setBusyAction(`editor-${preset.id}`);
      const shareUrl = await buildCrossioWebShareLink(preset.project);
      const parsed = new URL(shareUrl);
      if (!isTr) parsed.searchParams.set("lang", "en");
      trackEvent("guide_preset_open_editor", { preset_id: preset.id, kind, language: isTr ? "tr" : "en" });
      window.location.assign(`${parsed.pathname}${parsed.search}`);
    } catch {
      window.location.assign(isTr ? "/crossio/editor" : "/crossio/editor?lang=en");
    } finally {
      setBusyAction(null);
    }
  };

  const handleOpenApp = async (preset: GuidePreset) => {
    try {
      setBusyAction(`app-${preset.id}`);
      const appUrl = await buildCrossioAppLink(preset.project);
      const parsed = new URL(appUrl);
      if (!isTr) parsed.searchParams.set("lang", "en");
      trackEvent("guide_preset_open_app", { preset_id: preset.id, kind, language: isTr ? "tr" : "en" });
      window.location.assign(`${parsed.pathname}${parsed.search}`);
    } catch {
      window.location.assign(isTr ? "/crossio/import" : "/crossio/import?lang=en");
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <figure className="my-8 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <figcaption className="text-sm sm:text-base font-bold text-foreground">
          {kind === "color"
            ? (isTr ? "Oyuncu tipine göre canlı renk & neon nişangâhlar" : "Live color & neon crosshairs by player style")
            : (isTr ? "Oyun tarzına göre hazır boyut reçeteleri" : "Ready-to-use size presets by playstyle")}
        </figcaption>
        <span className="text-xs text-muted-foreground">
          {isTr ? "Tek tıkla editörde aç, PNG indir veya uygulamaya aktar" : "Edit, export 512px PNG, or open in the Android app"}
        </span>
      </div>

      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {presets.map((preset) => {
          const isCopied = copiedId === preset.id;
          const isDownloaded = downloadedId === preset.id;

          return (
            <li
              key={preset.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/55 transition-colors duration-150 hover:bg-card/80"
            >
              {/* Visual Preview with Role Badge */}
              <div className="relative border-b border-border/50">
                <span className="pointer-events-none absolute left-2.5 top-2.5 z-10 rounded-md bg-black/65 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm">
                  {isTr ? preset.role.tr : preset.role.en}
                </span>
                {preset.isNeon && (
                  <span className="pointer-events-none absolute right-2.5 top-2.5 z-10 inline-flex items-center gap-0.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[10px] font-semibold text-cyan-300 backdrop-blur-sm">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    Neon
                  </span>
                )}
                <div className={kind === "color" ? "grid grid-cols-2" : undefined}>
                  {(kind === "color" ? ["#e6e8ec", "#111520"] : ["#111520"]).map((background, bgIdx) => (
                    <div
                      key={background}
                      aria-hidden="true"
                      className="relative flex h-32 items-center justify-center overflow-hidden pt-3"
                      style={{ backgroundColor: background }}
                      dangerouslySetInnerHTML={{
                        __html: previewSvg(preset.project, `${preset.id}-${bgIdx}`),
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Metadata + Color Swatch + HEX */}
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-foreground/20"
                      style={{
                        backgroundColor: preset.hex,
                        boxShadow: preset.isNeon ? `0 0 8px ${preset.hex}` : undefined,
                      }}
                      aria-hidden="true"
                    />
                    <p className="truncate text-sm font-semibold text-foreground">
                      {isTr ? preset.label.tr : preset.label.en}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">
                      {isTr ? preset.spec.tr : preset.spec.en}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyHex(preset)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-foreground/90 transition-colors duration-150 hover:bg-secondary active:scale-[0.98]"
                      title={isTr ? "HEX kodunu kopyala" : "Copy HEX code"}
                    >
                      {isCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3 opacity-70" />}
                      <span>{preset.hex}</span>
                    </button>
                  </div>
                </div>

                {/* 3 Direct Action Buttons */}
                <div className="mt-auto grid grid-cols-3 gap-2 pt-1">
                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleOpenEditor(preset)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 text-xs font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90 active:scale-[0.98] disabled:opacity-60"
                  >
                    <Sliders className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{isTr ? "Düzenle" : "Edit"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleDownloadPng(preset)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-secondary/70 px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary active:scale-[0.98] disabled:opacity-60"
                  >
                    {isDownloaded ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                    ) : (
                      <Download className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    )}
                    <span>{isDownloaded ? (isTr ? "İndi" : "Saved") : "PNG"}</span>
                  </button>

                  <button
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void handleOpenApp(preset)}
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-secondary/70 px-2.5 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-secondary active:scale-[0.98] disabled:opacity-60"
                  >
                    <Smartphone className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden="true" />
                    <span>{isTr ? "Uygulama" : "App"}</span>
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs sm:text-sm">
        <span className="text-foreground/90">
          {isTr
            ? "Kendi rengini, neon efektini ve katmanlarını sıfırdan oluşturmak ister misin?"
            : "Want to customize colors, neon glow, and layers from scratch?"}
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={isTr ? "/crossio/editor" : "/crossio/editor?lang=en"}
            className="font-semibold text-primary underline underline-offset-4"
          >
            {isTr ? "Ücretsiz Editörü Aç →" : "Open Free Editor →"}
          </Link>
          <Link
            to={isTr ? "/crossio/pro-crosshairs" : "/crossio/pro-crosshairs?lang=en"}
            className="font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {isTr ? "53 Pro Profili" : "53 Pro Profiles"}
          </Link>
        </div>
      </div>
    </figure>
  );
}
