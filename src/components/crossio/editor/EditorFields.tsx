import { useEffect, useId, useState, type ComponentProps, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { clamp, isColor, type CrosshairLayer } from "@/lib/crosshairEditor";

export function NumberField({ label, value, min, max, step = 1, unit = "", onChange }: {
  label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (value: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);
  const commit = () => {
    if (!draft.trim() || !Number.isFinite(Number(draft))) { setDraft(String(value)); return; }
    const next = Math.round(clamp(Number(draft), min, max) * 100) / 100;
    onChange(next);
    setDraft(String(next));
  };
  return <div className="editor-field">
    <div className="editor-field-heading">
      <label htmlFor={id}>{label}</label>
      <div className="editor-number" data-unit={unit || undefined}>
        <input id={id} type="number" min={min} max={max} step={step} value={draft}
          onChange={event => setDraft(event.target.value)} onBlur={commit}
          onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }} />
        {unit && <span aria-hidden="true">{unit}</span>}
      </div>
    </div>
    <Slider aria-label={label} value={value} min={min} max={max} step={step} marks={false} formatValue={n => `${n}${unit}`} onChange={e => onChange(Number(e.target.value))} />
  </div>;
}

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (color: string) => void }) {
  const id = useId();
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const commit = () => { if (isColor(draft)) onChange(draft); else setDraft(value); };
  return <div className="editor-color">
    <label htmlFor={id}>{label}</label>
    <input type="color" className="editor-color-chip" aria-label={label} value={value} onChange={e => onChange(e.target.value)} />
    <input id={id} value={draft} maxLength={7} spellCheck={false} onChange={e => setDraft(e.target.value)}
      onBlur={commit} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  </div>;
}

export function EditorSelect(props: ComponentProps<"select">) {
  return <span className="editor-select">
    <select {...props} />
    <ChevronDown size={15} aria-hidden="true" />
  </span>;
}

export function EffectControl({ label, icon, checked, onChange, children }: {
  label: string;
  icon: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return <div className="editor-effect" data-active={checked}>
    <label className="editor-effect-toggle">
      <span className="editor-effect-icon" aria-hidden="true">{icon}</span>
      <span>{label}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={event => onChange(event.target.checked)} />
      <span className="editor-switch-track" aria-hidden="true" />
    </label>
    {checked && <div className="editor-effect-settings">{children}</div>}
  </div>;
}

const COLORS = [
  ["#10b981", "Yeşil", "Green"],
  ["#36d9ff", "Camgöbeği", "Cyan"],
  ["#ffffff", "Beyaz", "White"],
  ["#facc15", "Sarı", "Yellow"],
  ["#f43f5e", "Pembe", "Pink"],
] as const;

export function SolidColorSwatches({ tx, layer, onChange }: {
  tx: (tr: string, en: string) => string;
  layer: Pick<CrosshairLayer, "color" | "gradient">;
  onChange: (color: string) => void;
}) {
  return COLORS.map(([hex, tr, en]) => {
    const label = tx(tr, en);
    const pressed = !layer.gradient && layer.color.toLowerCase() === hex;
    return <button key={hex} type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={() => onChange(hex)}>
      <span style={{ backgroundColor: hex }} aria-hidden="true" />
      {pressed && <Check size={13} aria-hidden="true" />}
    </button>;
  });
}
