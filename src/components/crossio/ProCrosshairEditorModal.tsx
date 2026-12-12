import React, { useId, useState } from "react";
import { Check, Download, RotateCcw, Smartphone, X } from "lucide-react";
import {
  PRO_CROSSHAIR_COLORS,
  ProCrosshairProfile,
  ProLineGroup,
  exportProProfilePng,
} from "@/data/proCrosshairProfiles";
import { trackEvent } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

/**
 * Pixel-faithful SVG renderer matching Android CrossPainter (cross_painter.dart):
 * 4 rotated inner/outer rects, square center dot, and outer black outline border.
 */
export function ProCrosshairSvg({
  profile,
  size = 76,
}: {
  profile: ProCrosshairProfile;
  size?: number;
}) {
  const s = 2.4;
  const ot = profile.outline ? profile.outlineThickness * s : 0;

  const renderRectWithOutline = (
    x: number,
    y: number,
    w: number,
    h: number,
    opacity: number,
    key: string,
  ) => (
    <g key={key}>
      {ot > 0 && (
        <rect
          x={x - ot}
          y={y - ot}
          width={w + ot * 2}
          height={h + ot * 2}
          fill="#000000"
          opacity={profile.outlineOpacity}
        />
      )}
      <rect x={x} y={y} width={w} height={h} fill={profile.color} opacity={opacity} />
    </g>
  );

  const renderArmGroup = (group: ProLineGroup, prefix: string) => {
    if (!group.show || group.length <= 0 || group.thickness <= 0) return null;
    const len = group.length * s;
    const thick = group.thickness * s;
    const dist = group.offset * s;
    return (
      <g key={prefix}>
        {[0, 90, 180, 270].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            {renderRectWithOutline(-(dist + len), -thick / 2, len, thick, group.opacity, `${prefix}-${deg}`)}
          </g>
        ))}
      </g>
    );
  };

  const dotSize = profile.centerDotThickness * s;

  return (
    <svg
      viewBox="-64 -64 128 128"
      width={size}
      height={size}
      aria-hidden="true"
      className="overflow-visible"
    >
      {renderArmGroup(profile.inner, "inner")}
      {profile.centerDot &&
        dotSize > 0 &&
        renderRectWithOutline(-dotSize / 2, -dotSize / 2, dotSize, dotSize, profile.centerDotOpacity, "dot")}
      {renderArmGroup(profile.outer, "outer")}
    </svg>
  );
}

interface SliderRowProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  onChange: (v: number) => void;
}

function SliderRow({ label, value, min, max, step, disabled, onChange }: SliderRowProps) {
  const id = useId();
  const formatValue = (number: number) => Number.isInteger(step) ? String(Math.round(number)) : number.toFixed(2);

  return (
    <div className="flex items-center gap-3 text-xs">
      <label htmlFor={id} className="w-24 shrink-0 text-muted-foreground">{label}</label>
      <Slider
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        formatValue={formatValue}
        onChange={(e) => onChange(Number(e.target.value))}
        className="min-w-0 flex-1"
      />
      <span className="w-9 shrink-0 text-right font-mono text-foreground tabular-nums">
        {formatValue(value)}
      </span>
    </div>
  );
}

function SectionSwitch({
  checked,
  label,
  onLabel,
  offLabel,
  onChange,
}: {
  checked: boolean;
  label: string;
  onLabel: string;
  offLabel: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="group inline-flex items-center gap-2 rounded-full text-xs font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span className={checked ? "text-foreground" : "text-muted-foreground"}>
        {checked ? onLabel : offLabel}
      </span>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full border transition-colors ${
          checked
            ? "border-primary bg-primary"
            : "border-border bg-muted group-hover:border-foreground/30"
        }`}
      >
        <span
          className={`pointer-events-none block h-[14px] w-[14px] rounded-full transition-transform ${
            checked
              ? "translate-x-[21px] bg-primary-foreground"
              : "translate-x-[3px] bg-muted-foreground"
          }`}
        />
      </span>
    </button>
  );
}

interface ProCrosshairEditorModalProps {
  initialProfile: ProCrosshairProfile;
  sceneBgStyle: React.CSSProperties;
  isTr: boolean;
  onClose: () => void;
}

export const ProCrosshairEditorModal: React.FC<ProCrosshairEditorModalProps> = ({
  initialProfile,
  sceneBgStyle,
  isTr,
  onClose,
}) => {
  const [draft, setDraft] = useState<ProCrosshairProfile>(() => ({
    ...initialProfile,
    inner: { ...initialProfile.inner },
    outer: { ...initialProfile.outer },
  }));
  const [downloaded, setDownloaded] = useState(false);

  const updateInner = (patch: Partial<ProLineGroup>) =>
    setDraft((prev) => ({ ...prev, inner: { ...prev.inner, ...patch } }));

  const updateOuter = (patch: Partial<ProLineGroup>) =>
    setDraft((prev) => ({ ...prev, outer: { ...prev.outer, ...patch } }));

  const handleReset = () =>
    setDraft({
      ...initialProfile,
      inner: { ...initialProfile.inner },
      outer: { ...initialProfile.outer },
    });

  const handleDownload = async () => {
    try {
      await exportProProfilePng(draft, 512);
      trackEvent("pro_editor_download_png", {
        profile_name: draft.name,
        language: isTr ? "tr" : "en",
      });
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 1800);
    } catch {
      // Ignore canvas export failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${draft.name} ${isTr ? "Pro Nişangâh Editörü" : "Pro Crosshair Editor"}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-base sm:text-lg font-bold text-foreground">
              {draft.name} — {isTr ? "Valorant Tarzı Pro Editör" : "Valorant-Style Pro Editor"}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isTr ? "Sıfırla" : "Reset"}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={isTr ? "Kapat" : "Close"}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="grid flex-1 min-h-0 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left: Sticky Live Preview + Actions */}
          <div className="flex flex-col justify-between gap-4 border-b border-border/70 p-5 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div
              className="flex h-52 sm:h-64 w-full items-center justify-center rounded-2xl border border-border/70"
              style={sceneBgStyle}
            >
              <ProCrosshairSvg profile={draft} size={136} />
            </div>

            {/* Color Palette */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-foreground">
                {isTr ? "Nişangâh Rengi" : "Crosshair Color"}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {PRO_CROSSHAIR_COLORS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    aria-label={c.label}
                    aria-pressed={draft.color.toUpperCase() === c.hex}
                    onClick={() => setDraft((prev) => ({ ...prev, color: c.hex }))}
                    className={`h-7 w-7 rounded-full border transition-transform ${
                      draft.color.toUpperCase() === c.hex
                        ? "scale-110 border-primary ring-2 ring-primary/40"
                        : "border-border hover:scale-105"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={draft.color}
                  onChange={(e) => setDraft((prev) => ({ ...prev, color: e.target.value.toUpperCase() }))}
                  aria-label={isTr ? "Özel renk" : "Custom color"}
                  className="h-7 w-8 cursor-pointer rounded border border-border bg-transparent p-0"
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Button
                type="button"
                size="lg"
                className="min-h-11 w-full gap-2 rounded-xl font-bold"
                onClick={handleDownload}
              >
                {downloaded ? <Check className="h-4 w-4" aria-hidden="true" /> : <Download className="h-4 w-4" aria-hidden="true" />}
                <span>
                  {downloaded
                    ? isTr
                      ? "Şeffaf PNG İndirildi"
                      : "Transparent PNG Saved"
                    : isTr
                      ? "Şeffaf PNG İndir (512×512)"
                      : "Download Transparent PNG (512×512)"}
                </span>
              </Button>
              <Button asChild variant="outline" size="lg" className="min-h-11 w-full gap-2 rounded-xl">
                <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer">
                  <Smartphone className="h-4 w-4" aria-hidden="true" />
                  <span>{isTr ? "Crossio Android'de Kullan" : "Use on Crossio Android"}</span>
                </a>
              </Button>
            </div>
          </div>

          {/* Right: Exact Android CrossModel Controls */}
          <div className="space-y-5 p-5 lg:col-span-7 lg:overflow-y-auto">
            {/* Outlines */}
            <fieldset className="space-y-2.5 rounded-2xl border border-border/70 bg-background/50 p-4">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {isTr ? "Ana Dış Çizgi (Outline)" : "Outlines"}
                </legend>
                <SectionSwitch
                  checked={draft.outline}
                  label={isTr ? "Ana Dış Çizgi (Outline)" : "Outlines"}
                  onLabel={isTr ? "Açık" : "On"}
                  offLabel={isTr ? "Kapalı" : "Off"}
                  onChange={(checked) => setDraft((prev) => ({ ...prev, outline: checked }))}
                />
              </div>
              <SliderRow
                label={isTr ? "Saydamlık" : "Opacity"}
                value={draft.outlineOpacity}
                min={0}
                max={1}
                step={0.05}
                disabled={!draft.outline}
                onChange={(v) => setDraft((prev) => ({ ...prev, outlineOpacity: v }))}
              />
              <SliderRow
                label={isTr ? "Kalınlık" : "Thickness"}
                value={draft.outlineThickness}
                min={1}
                max={6}
                step={1}
                disabled={!draft.outline}
                onChange={(v) => setDraft((prev) => ({ ...prev, outlineThickness: v }))}
              />
            </fieldset>

            {/* Center Dot */}
            <fieldset className="space-y-2.5 rounded-2xl border border-border/70 bg-background/50 p-4">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {isTr ? "Merkez Nokta" : "Center Dot"}
                </legend>
                <SectionSwitch
                  checked={draft.centerDot}
                  label={isTr ? "Merkez Nokta" : "Center Dot"}
                  onLabel={isTr ? "Açık" : "On"}
                  offLabel={isTr ? "Kapalı" : "Off"}
                  onChange={(checked) => setDraft((prev) => ({ ...prev, centerDot: checked }))}
                />
              </div>
              <SliderRow
                label={isTr ? "Saydamlık" : "Opacity"}
                value={draft.centerDotOpacity}
                min={0}
                max={1}
                step={0.05}
                disabled={!draft.centerDot}
                onChange={(v) => setDraft((prev) => ({ ...prev, centerDotOpacity: v }))}
              />
              <SliderRow
                label={isTr ? "Kalınlık" : "Thickness"}
                value={draft.centerDotThickness}
                min={1}
                max={6}
                step={1}
                disabled={!draft.centerDot}
                onChange={(v) => setDraft((prev) => ({ ...prev, centerDotThickness: v }))}
              />
            </fieldset>

            {/* Inner Lines */}
            <fieldset className="space-y-2.5 rounded-2xl border border-border/70 bg-background/50 p-4">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {isTr ? "İç Çizgiler" : "Inner Lines"}
                </legend>
                <SectionSwitch
                  checked={draft.inner.show}
                  label={isTr ? "İç Çizgiler" : "Inner Lines"}
                  onLabel={isTr ? "Açık" : "On"}
                  offLabel={isTr ? "Kapalı" : "Off"}
                  onChange={(checked) => updateInner({ show: checked })}
                />
              </div>
              <SliderRow label={isTr ? "Saydamlık" : "Opacity"} value={draft.inner.opacity} min={0} max={1} step={0.05} disabled={!draft.inner.show} onChange={(v) => updateInner({ opacity: v })} />
              <SliderRow label={isTr ? "Uzunluk" : "Length"} value={draft.inner.length} min={0} max={20} step={1} disabled={!draft.inner.show} onChange={(v) => updateInner({ length: v })} />
              <SliderRow label={isTr ? "Kalınlık" : "Thickness"} value={draft.inner.thickness} min={1} max={10} step={1} disabled={!draft.inner.show} onChange={(v) => updateInner({ thickness: v })} />
              <SliderRow label={isTr ? "Aralık" : "Offset"} value={draft.inner.offset} min={0} max={20} step={1} disabled={!draft.inner.show} onChange={(v) => updateInner({ offset: v })} />
            </fieldset>

            {/* Outer Lines */}
            <fieldset className="space-y-2.5 rounded-2xl border border-border/70 bg-background/50 p-4">
              <div className="flex items-center justify-between">
                <legend className="text-xs font-bold uppercase tracking-wider text-foreground">
                  {isTr ? "Dış Çizgiler" : "Outer Lines"}
                </legend>
                <SectionSwitch
                  checked={draft.outer.show}
                  label={isTr ? "Dış Çizgiler" : "Outer Lines"}
                  onLabel={isTr ? "Açık" : "On"}
                  offLabel={isTr ? "Kapalı" : "Off"}
                  onChange={(checked) => updateOuter({ show: checked })}
                />
              </div>
              <SliderRow label={isTr ? "Saydamlık" : "Opacity"} value={draft.outer.opacity} min={0} max={1} step={0.05} disabled={!draft.outer.show} onChange={(v) => updateOuter({ opacity: v })} />
              <SliderRow label={isTr ? "Uzunluk" : "Length"} value={draft.outer.length} min={0} max={10} step={1} disabled={!draft.outer.show} onChange={(v) => updateOuter({ length: v })} />
              <SliderRow label={isTr ? "Kalınlık" : "Thickness"} value={draft.outer.thickness} min={1} max={10} step={1} disabled={!draft.outer.show} onChange={(v) => updateOuter({ thickness: v })} />
              <SliderRow label={isTr ? "Aralık" : "Offset"} value={draft.outer.offset} min={0} max={40} step={1} disabled={!draft.outer.show} onChange={(v) => updateOuter({ offset: v })} />
            </fieldset>
          </div>
        </div>
      </div>
    </div>
  );
};
