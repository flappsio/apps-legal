import { useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { clamp, isColor, type CrosshairLayer } from "@/lib/crosshairEditor";

export function NumberField({ label, value, min, max, step = 1, unit = "", mixedLabel, onChange }: {
  label: string; value: number | null; min: number; max: number; step?: number; unit?: string; mixedLabel?: string; onChange: (value: number) => void;
}) {
  const id = useId();
  const text = value?.toString() ?? "";
  const [draft, setDraft] = useState(text);
  useEffect(() => setDraft(text), [text]);
  const commit = () => {
    if (draft === text) return;
    if (!draft.trim() || !Number.isFinite(Number(draft))) { setDraft(text); return; }
    const next = Math.round(clamp(Number(draft), min, max) * 100) / 100;
    onChange(next);
    setDraft(String(next));
  };
  return <div className="editor-field">
    <div className="editor-field-heading">
      <label htmlFor={id}>{label}</label>
      <div className="editor-number" data-unit={unit || undefined}>
        <input id={id} type="number" min={min} max={max} step={step} value={draft}
          placeholder={value === null ? "—" : undefined} aria-describedby={value === null ? `${id}-mixed` : undefined}
          onChange={event => setDraft(event.target.value)} onBlur={commit}
          onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }} />
        {unit && <span aria-hidden="true">{unit}</span>}
      </div>
    </div>
    {value === null && <span className="sr-only" id={`${id}-mixed`}>{mixedLabel}</span>}
    <Slider aria-label={label} value={value ?? min + Math.round((max - min) / (2 * step)) * step} min={min} max={max} step={step}
      formatValue={n => value === null && mixedLabel ? mixedLabel : `${n}${unit}`} onChange={e => onChange(Number(e.target.value))} />
  </div>;
}

export function ColorField({ label, value, mixedLabel, onChange }: {
  label: string; value: string | null; mixedLabel?: string; onChange: (color: string) => void;
}) {
  const id = useId();
  const text = value ?? "";
  const [draft, setDraft] = useState(text);
  useEffect(() => setDraft(text), [text]);
  const commit = () => {
    if (draft === text) return;
    if (isColor(draft)) onChange(draft);
    else setDraft(text);
  };
  return <div className="editor-color">
    <label htmlFor={id}>{label}</label>
    {value === null && <span className="sr-only" id={`${id}-mixed`}>{mixedLabel}</span>}
    <input type="color" className="editor-color-chip" aria-label={label} data-mixed={value === null || undefined}
      aria-describedby={value === null ? `${id}-mixed` : undefined} value={value ?? "#000000"} onChange={e => onChange(e.target.value)} />
    <input id={id} value={draft} maxLength={7} spellCheck={false} placeholder={value === null ? "—" : undefined}
      aria-describedby={value === null ? `${id}-mixed` : undefined} onChange={e => setDraft(e.target.value)}
      onBlur={commit} onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }} />
  </div>;
}

export function EditorSelect(props: ComponentProps<"select">) {
  return <span className="editor-select">
    <select {...props} />
    <ChevronDown size={15} aria-hidden="true" />
  </span>;
}

export function EffectControl({ label, icon, checked, mixed = false, onChange, children }: {
  label: string;
  icon: ReactNode;
  checked: boolean;
  mixed?: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (input.current) input.current.indeterminate = mixed; }, [mixed]);

  return <div className="editor-effect" data-active={checked || mixed}>
    <label className="editor-effect-toggle">
      <span className="editor-effect-icon" aria-hidden="true">{icon}</span>
      <span>{label}</span>
      <input ref={input} type="checkbox" role={mixed ? "checkbox" : "switch"} checked={checked} onChange={event => onChange(event.target.checked)} />
      <span className="editor-switch-track" aria-hidden="true" />
    </label>
    {(checked || mixed) && <div className="editor-effect-settings">{children}</div>}
  </div>;
}

const COLORS = [
  ["#10b981", "Yeşil", "Green"],
  ["#36d9ff", "Camgöbeği", "Cyan"],
  ["#ffffff", "Beyaz", "White"],
  ["#000000", "Siyah", "Black"],
  ["#facc15", "Sarı", "Yellow"],
  ["#f43f5e", "Pembe", "Pink"],
] as const;

export function SolidColorSwatches({ tx, layer, onChange }: {
  tx: (tr: string, en: string) => string;
  layer?: Pick<CrosshairLayer, "color" | "gradient">;
  onChange: (color: string) => void;
}) {
  return COLORS.map(([hex, tr, en]) => {
    const label = tx(tr, en);
    const pressed = !!layer && !layer.gradient && layer.color.toLowerCase() === hex;
    return <button key={hex} type="button" aria-label={label} title={label} aria-pressed={pressed} onClick={() => onChange(hex)}>
      <span style={{ backgroundColor: hex }} aria-hidden="true" />
      {pressed && <Check size={13} style={hex === "#000000" ? { color: "#ffffff" } : undefined} aria-hidden="true" />}
    </button>;
  });
}
