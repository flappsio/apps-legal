import { Circle, Dot, Download, Layers, Plus, Smartphone, Type } from "lucide-react";
import type { CrosshairLayer } from "@/lib/crosshairEditor";
import { EditorSelect, NumberField, SolidColorSwatches } from "./EditorFields";

export const QUICK_PRESETS = [
  { type: "cross", tr: "Artı", en: "Cross", Icon: Plus },
  { type: "dot", tr: "Nokta", en: "Dot", Icon: Dot },
  { type: "ring", tr: "Halka", en: "Ring", Icon: Circle },
  { type: "t", tr: "T şekli", en: "T-shape", Icon: Type },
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
  onTransfer: () => void;
  onEditLayers: () => void;
}

export function QuickCrosshairPanel({
  tx, layer, canChoosePreset, canExport, exporting, size, setSize, onPreset, onPatch, onDownload, onTransfer, onEditLayers,
}: Props) {
  const colorLabel = tx("Özel renk", "Custom color");
  return (
    <section className="editor-quick-panel" aria-labelledby="editor-quick-title">
      <h2 id="editor-quick-title">{canChoosePreset ? tx("Nişangâhı düzenle", "Customize crosshair") : tx("Tasarım önizlemesi", "Design preview")}</h2>
      {canChoosePreset ? (
        <fieldset className="editor-quick-presets">
          <legend>{tx("Hazır şekiller", "Presets")}</legend>
          <div>
            {QUICK_PRESETS.map(({ type, tr, en, Icon }) => (
              <button key={type} type="button" aria-pressed={layer?.type === type} onClick={() => onPreset(type, tx(tr, en))}>
                <Icon size={20} aria-hidden="true" /><span>{tx(tr, en)}</span>
              </button>
            ))}
          </div>
        </fieldset>
      ) : <button type="button" className="crosshair-editor-btn editor-quick-edit-layers" onClick={onEditLayers}>
        <Layers size={16} aria-hidden="true" />{tx("Katmanları düzenle", "Edit layers")}
      </button>}
      {layer && (
        <>
          <fieldset className="editor-quick-colors">
            <legend>{tx("Renk", "Color")}</legend>
            <div>
              <SolidColorSwatches tx={tx} layer={layer} onChange={color => onPatch({ color, gradient: undefined })} />
              <input type="color" className="editor-color-chip" aria-label={colorLabel} title={colorLabel} value={layer.color}
                onChange={event => onPatch({ color: event.target.value, gradient: undefined })} />
            </div>
          </fieldset>
          <div className="editor-quick-dimensions" key={layer.type}>
            {"length" in layer && <NumberField label={layer.type === "line" ? tx("Uzunluk", "Length") : tx("Kol uzunluğu", "Arm length")} value={layer.length} min={1} max={256} unit="px" onChange={length => onPatch({ length })} />}
            {"radius" in layer && <NumberField label={tx("Yarıçap", "Radius")} value={layer.radius} min={layer.type === "dot" || layer.type === "ring" ? 0.5 : 1} max={128} step={0.5} unit="px" onChange={radius => onPatch({ radius })} />}
            {"size" in layer && <NumberField label={tx("Boyut", "Size")} value={layer.size * 2} min={2} max={256} unit="px" onChange={size => onPatch({ size: size / 2 })} />}
            {"thickness" in layer && <NumberField label={tx("Kalınlık", "Thickness")} value={layer.thickness} min={0.5} max={64} step={0.5} unit="px" onChange={thickness => onPatch({ thickness })} />}
            {(layer.type === "cross" || layer.type === "t") && <NumberField label={tx("Merkez boşluğu", "Center gap")} value={layer.gap} min={0} max={128} unit="px" onChange={gap => onPatch({ gap })} />}
          </div>
        </>
      )}
      <div className="editor-quick-output">
        <QuickPngActions tx={tx} canExport={canExport} exporting={exporting} size={size} setSize={setSize} onDownload={onDownload} />
        <button type="button" className="crosshair-editor-btn" disabled={!canExport} onClick={onTransfer}>
          <Smartphone size={17} aria-hidden="true" />{tx("Android’e aktar", "Transfer to Android")}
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
