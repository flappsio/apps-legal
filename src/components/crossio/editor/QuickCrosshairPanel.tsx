import { Circle, Diamond, Dot, Download, Layers, Plus, RotateCw, Scan, SlidersHorizontal, Sparkles, Type } from "lucide-react";
import type { CrosshairLayer } from "@/lib/crosshairEditor";
import { EditorSelect, NumberField, SolidColorSwatches } from "./EditorFields";

export const QUICK_PRESETS = [
  { type: "cross", tr: "Artı", en: "Cross", Icon: Plus },
  { type: "dot", tr: "Nokta", en: "Dot", Icon: Dot },
  { type: "ring", tr: "Halka", en: "Ring", Icon: Circle },
  { type: "t", tr: "T şekli", en: "T-shape", Icon: Type },
  { type: "diamond", tr: "Elmas", en: "Diamond", Icon: Diamond },
  { type: "brackets", tr: "Köşeler", en: "Brackets", Icon: Scan },
] as const;

interface Props {
  tx: (tr: string, en: string) => string;
  layer?: CrosshairLayer;
  canChoosePreset: boolean;
  canExport: boolean;
  exporting: boolean;
  size: 256 | 512 | 1024;
  setSize: (size: 256 | 512 | 1024) => void;
  onPreset: (type: typeof QUICK_PRESETS[number]["type"], name: string) => void;
  onPatch: (patch: Partial<CrosshairLayer>) => void;
  onDownload: () => void;
  onExport?: () => void;
  onEditLayers: () => void;
  onNewQuick: () => void;
}

export function QuickCrosshairPanel({
  tx, layer, canChoosePreset, canExport, exporting, size, setSize, onPreset, onPatch, onDownload, onExport, onEditLayers, onNewQuick,
}: Props) {
  const colorLabel = tx("Özel renk", "Custom color");
  const supportsQuickRotate = Boolean(layer && layer.type !== "dot" && layer.type !== "ring");
  const isRotated45 = layer?.rotation === 45;

  return (
    <section className="editor-quick-panel" aria-labelledby="editor-quick-title">
      <div className="editor-quick-panel-head">
        <h2 id="editor-quick-title">{canChoosePreset ? tx("Nişangâhı düzenle", "Customize crosshair") : tx("Tasarım önizlemesi", "Design preview")}</h2>
        {canChoosePreset && (
          <button type="button" className="editor-quick-advanced-link" onClick={onEditLayers}>
            <SlidersHorizontal size={13} aria-hidden="true" />
            <span>{tx("Gelişmiş", "Advanced")}</span>
          </button>
        )}
      </div>

      {canChoosePreset ? (
        <fieldset className="editor-quick-presets">
          <legend>{tx("Hazır şekiller", "Presets")}</legend>
          <div>
            {QUICK_PRESETS.map(({ type, tr, en, Icon }) => (
              <button key={type} type="button" aria-pressed={layer?.type === type} onClick={() => onPreset(type, tx(tr, en))}>
                <Icon size={19} aria-hidden="true" /><span>{tx(tr, en)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : (
        <div className="editor-quick-multilayer">
          <p className="editor-hint">
            {tx(
              "Bu tasarım birden fazla katman veya özel ayar içeriyor. Katmanları düzenleyebilir ya da mevcut çalışmayı saklayıp yeni bir nişangâh oluşturabilirsin.",
              "This design has multiple layers or custom settings. Edit its layers or start a fresh crosshair while keeping this one saved."
            )}
          </p>
          <div className="editor-quick-multilayer-actions">
            <button type="button" className="crosshair-editor-btn editor-primary" onClick={onEditLayers}>
              <Layers size={16} aria-hidden="true" />{tx("Katmanları düzenle", "Edit layers")}
            </button>
            <button type="button" className="crosshair-editor-btn" onClick={onNewQuick}>
              <Plus size={16} aria-hidden="true" />{tx("Yeni nişangâh oluştur", "Create new crosshair")}
            </button>
          </div>
        </div>
      )}

      {layer && (
        <>
          <fieldset className="editor-quick-colors">
            <legend>{tx("Renk", "Color")}</legend>
            <div>
              <SolidColorSwatches tx={tx} layer={layer} onChange={color => onPatch({ color, neonColor: color, gradient: undefined })} />
              <input type="color" className="editor-color-chip" aria-label={colorLabel} title={colorLabel} value={layer.color}
                onChange={event => onPatch({ color: event.target.value, neonColor: event.target.value, gradient: undefined })} />
            </div>
          </fieldset>

          <div className="editor-quick-dimensions" key={layer.type}>
            {"length" in layer && <NumberField label={layer.type === "line" ? tx("Uzunluk", "Length") : tx("Kol uzunluğu", "Arm length")} value={layer.length} min={1} max={120} unit="px" onChange={length => onPatch({ length })} />}
            {"radius" in layer && <NumberField label={tx("Yarıçap", "Radius")} value={layer.radius} min={layer.type === "dot" || layer.type === "ring" ? 0.5 : 1} max={96} step={0.5} unit="px" onChange={radius => onPatch({ radius })} />}
            {"size" in layer && <NumberField label={tx("Boyut", "Size")} value={layer.size * 2} min={4} max={160} unit="px" onChange={v => onPatch({ size: v / 2 })} />}
            {layer.type === "brackets" && (
              <NumberField
                label={tx("Boyut", "Size")}
                value={Math.round((layer.width + layer.height) / 2)}
                min={12}
                max={160}
                unit="px"
                onChange={v => onPatch({ width: v, height: v, cornerLength: Math.max(4, Math.round(v * 0.25)) })}
              />
            )}
            {"thickness" in layer && <NumberField label={tx("Kalınlık", "Thickness")} value={layer.thickness} min={0.5} max={24} step={0.5} unit="px" onChange={thickness => onPatch({ thickness })} />}
            {(layer.type === "cross" || layer.type === "t") && <NumberField label={tx("Merkez boşluğu", "Center gap")} value={layer.gap} min={0} max={64} unit="px" onChange={gap => onPatch({ gap })} />}
            <NumberField label={tx("Dış çizgi", "Outline")} value={layer.outlineWidth} min={0} max={6} step={0.5} unit="px" onChange={outlineWidth => onPatch({ outlineWidth })} />
            <NumberField label={tx("Opaklık", "Opacity")} value={Math.round(layer.opacity * 100)} min={10} max={100} unit="%" onChange={v => onPatch({ opacity: v / 100 })} />
          </div>

          <div className="editor-quick-toggles" role="group" aria-label={tx("Hızlı stil seçenekleri", "Quick style options")}>
            {supportsQuickRotate && (
              <button
                type="button"
                className="editor-quick-toggle-chip"
                aria-pressed={isRotated45}
                onClick={() => onPatch({ rotation: isRotated45 ? 0 : 45 })}
              >
                <RotateCw size={14} aria-hidden="true" />
                <span>{tx("45° çevir", "Rotate 45°")}</span>
              </button>
            )}
            <button
              type="button"
              className="editor-quick-toggle-chip"
              aria-pressed={layer.hasNeon}
              onClick={() => onPatch({ hasNeon: !layer.hasNeon, neonColor: layer.color })}
            >
              <Sparkles size={14} aria-hidden="true" />
              <span>{tx("Neon parıltı", "Neon glow")}</span>
            </button>
          </div>
        </>
      )}

      <div className="editor-quick-output">
        <QuickPngActions tx={tx} canExport={canExport} exporting={exporting} size={size} setSize={setSize} onDownload={onDownload} />
        <button type="button" className="crosshair-editor-btn editor-quick-export-trigger" aria-haspopup="dialog" disabled={!onExport} onClick={onExport}>
          <Download size={17} aria-hidden="true" />{tx("İndir / Kullan", "Download / Use")}
        </button>
      </div>
    </section>
  );
}

function QuickPngActions({
  tx, canExport, exporting, size, setSize, onDownload,
}: Pick<Props, "tx" | "canExport" | "exporting" | "size" | "setSize" | "onDownload">) {
  return <div className="editor-quick-png-actions editor-desktop-png">
    <button type="button" className="crosshair-editor-btn editor-primary" disabled={!canExport || exporting} onClick={onDownload}>
      <Download size={17} aria-hidden="true" />{exporting ? tx("Hazırlanıyor…", "Exporting…") : tx("PNG indir", "Download PNG")}
    </button>
    <EditorSelect aria-label={tx("PNG boyutu", "PNG size")} value={size} onChange={event => setSize(Number(event.target.value) as Props["size"])}>
      {[256, 512, 1024].map(value => <option key={value} value={value}>{value} × {value}</option>)}
    </EditorSelect>
  </div>;
}
