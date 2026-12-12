import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Download, Power, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/context/LanguageContext";
import { CROSSIO_PLAY_URL } from "@/data/crossioProduct";
import { trackEvent } from "@/lib/analytics";
import "./crossioAppDemo.css";

const assets = "/assets/images/crossio-demo";
const columns = 5;
const rows = 8;
const presets = Array.from({ length: columns * rows }, (_, index) => index);
const defaultSize = 32;

type Screen = "home" | "catalog" | "adjust" | "arena";

function DemoCrosshair({ preset, size }: { preset: number; size: number }) {
  const style: CSSProperties = {
    width: size,
    height: size,
    maskPosition: `${(preset % columns) / (columns - 1) * 100}% ${Math.floor(preset / columns) / (rows - 1) * 100}%`,
  };

  return (
    <span className="crossio-demo-crosshair" style={{ width: size, height: size }} aria-hidden="true">
      <span className="crossio-demo-crosshair-shape" style={style} />
    </span>
  );
}

export function CrossioAppDemo() {
  const { isTr, language } = useLanguage();
  const [screen, setScreen] = useState<Screen>("home");
  const [preset, setPreset] = useState<number | null>(null);
  const [size, setSize] = useState(defaultSize);
  const [overlay, setOverlay] = useState(false);
  const phone = useRef<HTMLDivElement>(null);
  const focusScreen = useRef(false);
  const started = useRef(false);

  const copy = isTr ? {
    title: "Crossio’yu uygulamayı indirmeden dene",
    intro: "Android ekranlarında bir nişangâh seç ve örnek oyun sahnesinde nasıl göründüğüne bak.",
    steps: ["Nişangâh seç", "Boyutu ayarla", "Oyunda gör"],
    home: "Nişangâh kartına dokun ve bir model seç.",
    catalog: "Galeriden istediğin nişangâha dokun.",
    adjust: "Boyutu değiştir, ardından güç düğmesine dokun.",
    arena: "Farkı görmek için nişangâhı açıp kapat.",
    change: "Nişangâhı değiştir",
    back: "Geri dön",
    preview: "Oyun önizlemesini aç",
    simulation: "Oyun simülasyonu",
    size: "Nişangâh boyutu",
    power: "Nişangâhı aç veya kapat",
    on: "Nişangâh açık",
    off: "Nişangâh kapalı",
    reset: "Yeniden başla",
    store: "Google Play’de indir",
    preset: "Nişangâh",
  } : {
    title: "Try Crossio before you download",
    intro: "Pick a crosshair in the Android screens and see how it looks in a sample game scene.",
    steps: ["Pick a crosshair", "Adjust the size", "See it in game"],
    home: "Tap the Crosshair card to pick a preset.",
    catalog: "Tap any crosshair in the catalog.",
    adjust: "Adjust the size, then tap the power button.",
    arena: "Toggle the crosshair to see the difference.",
    change: "Change crosshair",
    back: "Go back",
    preview: "Open game preview",
    simulation: "Game simulation",
    size: "Crosshair size",
    power: "Toggle crosshair",
    on: "Crosshair on",
    off: "Crosshair off",
    reset: "Start again",
    store: "Get it on Google Play",
    preset: "Crosshair",
  };
  const step = screen === "arena" ? 2 : screen === "adjust" ? 1 : 0;

  useEffect(() => {
    if (!focusScreen.current) return;
    focusScreen.current = false;
    const target = phone.current?.querySelector<HTMLElement>("[data-demo-focus]");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [screen]);

  function goTo(next: Screen) {
    focusScreen.current = true;
    setScreen(next);
  }

  function openCatalog() {
    if (!started.current) {
      trackEvent("crossio_demo_start", { language });
      started.current = true;
    }
    goTo("catalog");
  }

  function openArena() {
    setOverlay(true);
    trackEvent("crossio_demo_preview", { language });
    goTo("arena");
  }

  function reset() {
    started.current = false;
    setOverlay(false);
    setPreset(null);
    setSize(defaultSize);
    goTo("home");
  }

  return (
    <section id="crossio-demo" tabIndex={-1} aria-labelledby="crossio-demo-title" className="scroll-mt-24 border-b border-border/40 bg-card/30">
      <div className="container mx-auto grid max-w-6xl items-center gap-x-16 gap-y-6 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto_1fr]">
        <div className="max-w-md self-end space-y-3">
          <h2 id="crossio-demo-title" className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">{copy.title}</h2>
          <p className="leading-relaxed text-muted-foreground">{copy.intro}</p>
        </div>

        <div className="max-w-md space-y-3 self-start lg:col-start-1 lg:row-start-2">
          <ol className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold">
            {copy.steps.map((label, index) => (
              <li key={label} aria-current={step === index ? "step" : undefined} className={step === index ? "text-primary" : "text-muted-foreground"}>
                {index + 1}. {label}
              </li>
            ))}
          </ol>
          <p className="text-sm text-foreground" aria-live="polite">{copy[screen]}</p>
          {screen === "home" && (
            <Button type="button" variant="outline" className="gap-2" onClick={openCatalog}>
              {copy.steps[0]}
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          )}
        </div>

        <div ref={phone} className="crossio-demo-phone lg:col-start-2 lg:row-span-3 lg:row-start-1" role="group" aria-label={copy.steps[step]}>
          {screen === "arena" ? (
            <>
              <img src={`${assets}/arena.webp`} className="crossio-demo-backdrop object-cover" alt="" width="700" height="1050" />
              <span className="crossio-demo-arena-label">{copy.simulation}</span>
              {overlay && preset !== null && <div className="crossio-demo-aim"><DemoCrosshair preset={preset} size={size} /></div>}
              <div className="crossio-demo-arena-controls">
                <button type="button" className="crossio-demo-control" aria-label={copy.back} onClick={() => goTo("adjust")}>
                  <ArrowLeft size={18} />
                </button>
                <span className="text-center text-xs font-medium" role="status">{overlay ? copy.on : copy.off}</span>
                <button type="button" data-demo-focus className="crossio-demo-control" aria-label={copy.power} aria-pressed={overlay} onClick={() => setOverlay(!overlay)}>
                  <Power size={18} />
                </button>
              </div>
            </>
          ) : (
            <img src={`${assets}/${language}-${screen === "catalog" ? "catalog" : "home"}.webp`} className="crossio-demo-backdrop" alt="" width="680" height="1462" loading="lazy" />
          )}

          {screen === "catalog" && (
            <>
              <button
                type="button"
                className="crossio-demo-hit crossio-demo-catalog-back"
                aria-label={copy.back}
                onClick={() => goTo(preset === null ? "home" : "adjust")}
              />
              <div className="crossio-demo-catalog">
                {presets.map(index => (
                  <button
                    type="button"
                    key={index}
                    data-demo-focus={index === 0 ? "" : undefined}
                    className="crossio-demo-hit"
                    aria-label={`${copy.preset} ${index + 1}`}
                    aria-pressed={preset === index}
                    onClick={() => {
                      setPreset(index);
                      goTo("adjust");
                    }}
                  />
                ))}
              </div>
            </>
          )}

          {(screen === "home" || screen === "adjust") && (
            <button type="button" data-demo-focus={screen === "home" ? "" : undefined} className="crossio-demo-hit crossio-demo-picker" aria-label={preset === null ? copy.steps[0] : copy.change} onClick={openCatalog}>
              {preset !== null && <span className="crossio-demo-picker-icon"><DemoCrosshair preset={preset} size={24} /></span>}
            </button>
          )}

          {screen === "adjust" && preset !== null && (
            <>
              <button type="button" className="crossio-demo-hit crossio-demo-power" aria-label={copy.preview} onClick={openArena} />
              <div className="crossio-demo-size">
                <label htmlFor="crossio-demo-size" className="flex items-center justify-between gap-2 text-xs font-semibold">
                  {copy.size}
                  <span className="font-mono tabular-nums" aria-hidden="true">{size} px</span>
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="crossio-demo-size"
                    data-demo-focus
                    type="range"
                    min={16}
                    max={56}
                    value={size}
                    aria-valuetext={`${size} px`}
                    onChange={(event) => setSize(event.currentTarget.valueAsNumber)}
                    className="min-h-11 w-full"
                  />
                  <div className="crossio-demo-size-swatch"><DemoCrosshair preset={preset} size={size} /></div>
                </div>
              </div>
            </>
          )}
        </div>

        {screen === "arena" && (
          <div className="flex flex-wrap items-center gap-2 self-start lg:col-start-1 lg:row-start-3">
            <Button asChild size="lg" className="gap-2">
              <a href={CROSSIO_PLAY_URL} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent("crossio_demo_store_click", { language })}>
                <Download size={16} aria-hidden="true" />
                {copy.store}
              </a>
            </Button>
            <Button type="button" variant="ghost" className="gap-2" onClick={reset}>
              <RotateCcw size={16} aria-hidden="true" />
              {copy.reset}
            </Button>
          </div>
        )}

      </div>
    </section>
  );
}
