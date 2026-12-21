import { useState } from "react";
import { CheckCircle2, Play, ShieldCheck, Smartphone, XCircle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

type BrandId = "samsung" | "xiaomi" | "pixel" | "oppo";

interface BrandGuide {
  id: BrandId;
  name: string;
  os: string;
  settingLabel: { tr: string; en: string };
  steps: { tr: string[]; en: string[] };
  note: { tr: string; en: string };
}

const BRAND_GUIDES: BrandGuide[] = [
  {
    id: "samsung",
    name: "Samsung Galaxy",
    os: "One UI",
    settingLabel: { tr: "Üstte görünme", en: "Appear on top" },
    steps: {
      tr: [
        "Ayarlar > Uygulamalar ekranını açın.",
        "Sağ üstteki üç nokta (⋮) menüsünden Özel erişim bölümüne dokunun.",
        "Üstte görünme (Appear on top) seçeneğini açın.",
        "İzin vermek veya kaldırmak istediğiniz uygulamanın anahtarını değiştirin.",
      ],
      en: [
        "Open Settings > Apps.",
        "Tap the three-dot menu (⋮) in the top right and select Special access.",
        "Tap Appear on top.",
        "Toggle the switch on or off for the app you want to control.",
      ],
    },
    note: {
      tr: "Kısayol: Ayarlar arama çubuğuna doğrudan “Üstte görünme” yazabilirsiniz.",
      en: "Shortcut: Search Settings directly for “Appear on top”.",
    },
  },
  {
    id: "xiaomi",
    name: "Xiaomi / Poco / Redmi",
    os: "HyperOS / MIUI",
    settingLabel: { tr: "Diğer uygulamaların üzerinde göster", en: "Display over other apps" },
    steps: {
      tr: [
        "Ayarlar > Uygulamalar > İzinler (veya Gizlilik koruması > Özel izinler) yolunu açın.",
        "Diğer uygulamaların üzerinde göster menüsüne girin.",
        "Uygulamayı seçip Diğer uygulamaların üzerinde göstermeye izin ver anahtarını açın.",
        "Gerekirse Uygulama Bilgileri > Diğer izinler içinden 'Arka planda çalışırken açılır pencereleri görüntüle' seçeneğini de etkinleştirin.",
      ],
      en: [
        "Open Settings > Apps > Permissions (or Privacy protection > Special permissions).",
        "Tap Display over other apps.",
        "Select the app and turn on Allow display over other apps.",
        "If the overlay still does not appear, also enable Display pop-up windows while running in the background under App Info > Other permissions.",
      ],
    },
    note: {
      tr: "Oyun içinde katman kapanıyorsa Pil Tasarrufu ayarını 'Kısıtlama Yok' yapın.",
      en: "If the overlay closes during a game, set Battery Saver to No restrictions.",
    },
  },
  {
    id: "pixel",
    name: "Google Pixel / Saf Android",
    os: "Android 13–15",
    settingLabel: { tr: "Diğer uygulamaların üzerinde göster", en: "Display over other apps" },
    steps: {
      tr: [
        "Ayarlar > Uygulamalar > Özel uygulama erişimi bölümünü açın.",
        "Diğer uygulamaların üzerinde göster seçeneğine dokunun.",
        "Listeden uygulamayı bulup Diğer uygulamaların üzerinde göstermeye izin ver anahtarını açın veya kapatın.",
      ],
      en: [
        "Open Settings > Apps > Special app access.",
        "Tap Display over other apps.",
        "Choose the app and toggle Allow display over other apps on or off.",
      ],
    },
    note: {
      tr: "Android 13+ sürümlerinde anahtar gri/kilitli görünüyorsa Uygulama Bilgileri > sağ üst (⋮) > Kısıtlı ayarlara izin ver adımı gerekebilir.",
      en: "On Android 13+, if the switch is grayed out, open App Info > three-dot menu (⋮) > Allow restricted settings.",
    },
  },
  {
    id: "oppo",
    name: "Oppo / Realme / OnePlus",
    os: "ColorOS / OxygenOS",
    settingLabel: { tr: "Diğer uygulamaların üzerinde göster", en: "Display over other apps" },
    steps: {
      tr: [
        "Ayarlar > Uygulamalar > Özel uygulama erişimi yolunu izleyin.",
        "Diğer uygulamaların üzerinde göster bölümüne dokunun.",
        "Uygulamayı seçip izni açın veya kapatın.",
      ],
      en: [
        "Go to Settings > Apps > Special app access.",
        "Tap Display over other apps.",
        "Select the app and switch the permission on or off.",
      ],
    },
    note: {
      tr: "Kısayol: Uygulama simgesine uzun basıp Uygulama Bilgileri > Diğer uygulamaların üzerinde göster yolundan da ulaşabilirsiniz.",
      en: "Shortcut: Long-press the app icon > App Info > Display over other apps.",
    },
  },
];

export function AndroidOverlayPermissionHelper() {
  const { isTr } = useLanguage();
  const [brand, setBrand] = useState<BrandId>("samsung");
  const active = BRAND_GUIDES.find((item) => item.id === brand) ?? BRAND_GUIDES[0];

  const allows = isTr
    ? [
        "Başka bir uygulamanın üstünde görsel katman (sohbet balonu, zamanlayıcı, nişangâh) çizer.",
        "İstediğiniz an Ayarlar'dan tek dokunuşla kapatılabilir.",
      ]
    : [
        "Draws a floating visual layer (chat bubbles, timers, crosshair) over other apps.",
        "Can be revoked anytime from Android Settings in one tap.",
      ];

  const doesNotAllow = isTr
    ? [
        "Başka uygulamaların dosyalarını, şifrelerini veya belleğini okuyamaz.",
        "Ekrana otomatik dokunma, makro veya hile girdisi üretemez.",
      ]
    : [
        "Cannot read another app's files, passwords, or memory.",
        "Cannot tap the screen automatically, run macros, or inject game input.",
      ];

  return (
    <div className="my-8 space-y-6">
      {/* Quick Safety Matrix */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border/70 bg-card/55 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" aria-hidden="true" />
            <span>{isTr ? "Bu izin neye izin verir?" : "What this permission allows"}</span>
          </div>
          <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            {allows.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-border/70 bg-card/55 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-foreground">
            <XCircle className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
            <span>{isTr ? "Neye izin VERMEZ?" : "What it does NOT allow"}</span>
          </div>
          <ul className="space-y-2 text-xs text-muted-foreground leading-relaxed">
            {doesNotAllow.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <XCircle className="h-3.5 w-3.5 text-rose-400/80 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Brand Selector */}
      <section className="rounded-2xl border border-border/70 bg-card/55 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
            <h2 className="text-sm sm:text-base font-bold text-foreground">
              {isTr ? "Telefon markana göre açma / kapatma adımları" : "How to turn it on or off by phone brand"}
            </h2>
          </div>
          <span className="rounded-md bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
            {active.os}
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label={isTr ? "Telefon markası seç" : "Select phone brand"}>
          {BRAND_GUIDES.map((item) => {
            const isSelected = item.id === brand;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setBrand(item.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 active:scale-[0.98] ${
                  isSelected
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="space-y-3 pt-1">
          <p className="text-xs text-muted-foreground">
            {isTr ? "Menü adı: " : "Setting name: "}
            <strong className="text-foreground">{isTr ? active.settingLabel.tr : active.settingLabel.en}</strong>
          </p>

          <ol className="space-y-2 text-xs sm:text-sm text-foreground/90">
            {(isTr ? active.steps.tr : active.steps.en).map((step, idx) => (
              <li key={step} className="flex items-start gap-2.5">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-bold text-foreground">
                  {idx + 1}
                </span>
                <span className="leading-relaxed text-muted-foreground">{step}</span>
              </li>
            ))}
          </ol>

          <p className="rounded-xl bg-secondary/45 px-3.5 py-2.5 text-xs text-muted-foreground">
            {isTr ? active.note.tr : active.note.en}
          </p>
        </div>
      </section>

      {/* Real Setup Video */}
      <figure className="overflow-hidden rounded-2xl border border-border/70 bg-card/55">
        <div className="flex items-center justify-between gap-2 border-b border-border/50 px-4 py-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-foreground">
            <Play className="h-3.5 w-3.5 text-primary shrink-0" aria-hidden="true" />
            <span>
              {isTr ? "Örnek: Android'de izin nasıl verilir? (Video)" : "Example: Granting the permission on Android (Video)"}
            </span>
          </div>
          <span className="text-[11px] text-muted-foreground">SYSTEM_ALERT_WINDOW</span>
        </div>
        <div className="flex justify-center bg-black/80 p-4">
          <video
            controls
            muted
            playsInline
            preload="none"
            poster="/assets/videos/crossio-overlay-permission-poster.webp"
            className="max-h-[420px] w-auto rounded-xl"
          >
            <source src="/assets/videos/crossio-overlay-permission.mp4" type="video/mp4" />
          </video>
        </div>
      </figure>
    </div>
  );
}
