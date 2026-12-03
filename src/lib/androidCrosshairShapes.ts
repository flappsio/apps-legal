export const ANDROID_CROSSHAIR_SHAPES = {
  arc: { tr: "Yay", en: "Arc", gap: 50 },
  pentagon: { tr: "Beşgen", en: "Pentagon" },
  hexagon: { tr: "Altıgen", en: "Hexagon" },
  arrow: { tr: "Ok", en: "Arrow" },
  plus: { tr: "Artı ve halka", en: "Plus and ring" },
  minus: { tr: "Eksi ve halka", en: "Minus and ring" },
  hash: { tr: "Kare işareti", en: "Hash" },
  spiral: { tr: "Spiral", en: "Spiral" },
  wave: { tr: "Dalga", en: "Wave" },
  target: { tr: "Hedef halkaları", en: "Target rings", gap: 10 },
  crosshair: { tr: "Halkalı nişangâh", en: "Ring crosshair", gap: 6 },
  scope: { tr: "Dürbün", en: "Scope" },
  chevron: { tr: "Şevron", en: "Chevron" },
  segmentedRing: { tr: "Parçalı halka", en: "Segmented ring", gap: 22 },
  milDot: { tr: "Mil-Dot", en: "Mil-Dot", gap: 6 },
  inwardChevrons: { tr: "İçe bakan şevronlar", en: "Inward chevrons", gap: 10 },
  shuriken: { tr: "Shuriken", en: "Shuriken" },
  sparkle: { tr: "Parıltı", en: "Sparkle" },
} satisfies Record<string, { tr: string; en: string; gap?: number }>;

export type AndroidCrosshairShape = keyof typeof ANDROID_CROSSHAIR_SHAPES;

export function isAndroidCrosshairShape(type: unknown): type is AndroidCrosshairShape {
  return typeof type === "string" && Object.prototype.hasOwnProperty.call(ANDROID_CROSSHAIR_SHAPES, type);
}

// Coordinates follow the Android editor's DrawHelper, measured from the aim origin.
export function androidCrosshairPath(type: AndroidCrosshairShape, r: number, gap: number): string {
  const point = (angle: number, radius = r) => `${Math.cos(angle) * radius} ${Math.sin(angle) * radius}`;
  const circle = (radius: number) => radius === 0 ? "" :
    `M ${radius} 0 A ${radius} ${radius} 0 1 1 ${-radius} 0 A ${radius} ${radius} 0 1 1 ${radius} 0 Z`;
  const arc = (start: number, sweep: number) => {
    if (sweep <= 0) return "";
    if (sweep >= Math.PI * 2) return circle(r);
    return `M ${point(start)} A ${r} ${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${point(start + sweep)}`;
  };
  const arms = () => `M 0 ${-r} V ${-gap} M 0 ${gap} V ${r} M ${-r} 0 H ${-gap} M ${gap} 0 H ${r}`;
  const polygon = (sides: number, start: number) =>
    `M ${Array.from({ length: sides }, (_, i) => point(start + i * 2 * Math.PI / sides)).join(" L ")} Z`;

  switch (type) {
    case "arc": return arc(-Math.PI / 2, Math.PI * 2 * Math.min(gap, 100) / 100);
    case "pentagon": return polygon(5, -Math.PI / 2);
    case "hexagon": return polygon(6, 0);
    case "arrow": return `M 0 ${-r} V ${r * 0.3} M 0 ${-r} L ${-r * 0.3} ${-r * 0.7} M 0 ${-r} L ${r * 0.3} ${-r * 0.7}`;
    case "plus": return `M 0 ${-r} V ${r} M ${-r} 0 H ${r} ${circle(r * 0.2)}`;
    case "minus": return `M ${-r} 0 H ${r} ${circle(r * 0.2)}`;
    case "hash": {
      const d = r * 0.6;
      return `M ${-d} ${-r} V ${r} M ${d} ${-r} V ${r} M ${-r} ${-d} H ${r} M ${-r} ${d} H ${r}`;
    }
    case "spiral":
      return `M 0 0 ${Array.from({ length: 126 }, (_, i) => {
        const angle = i / 10;
        return `L ${point(angle, r * angle / (4 * Math.PI))}`;
      }).join(" ")}`;
    case "wave":
      return `M ${-r} 0 ${Array.from({ length: Math.floor(r) + 1 }, (_, i) => {
        const x = -r + 2 * i;
        return `L ${x} ${r * 0.3 * Math.sin(x * Math.PI / r)}`;
      }).join(" ")}`;
    case "target": {
      const fraction = Math.min(gap, 100) / 100;
      return [r, r * (0.7 + fraction * 0.3), r * (0.4 + fraction * 0.3), r * (0.1 + fraction * 0.2)].map(circle).join(" ");
    }
    case "crosshair": return `${arms()} ${circle(gap)}`;
    case "scope": return `${circle(r)} ${circle(r * 0.8)} M 0 ${-r} V ${r} M ${-r} 0 H ${r}`;
    case "chevron": return `M ${-r * 0.8} ${r * 0.45} L 0 ${-r * 0.5} L ${r * 0.8} ${r * 0.45}`;
    case "segmentedRing": {
      const quarter = Math.PI / 2;
      const space = quarter * Math.min(65, Math.max(4, gap)) / 100;
      return Array.from({ length: 4 }, (_, i) => arc(i * quarter + space / 2, quarter - space)).join(" ");
    }
    case "milDot": {
      const span = Math.max(0, r - gap);
      const ticks = [0.42, 0.74].map((fraction, i) => {
        const d = gap + span * fraction;
        const t = r * (i === 0 ? 0.12 : 0.08);
        return `M ${-t} ${-d} H ${t} M ${-t} ${d} H ${t} M ${-d} ${-t} V ${t} M ${d} ${-t} V ${t}`;
      });
      return `${arms()} ${ticks.join(" ")}`;
    }
    case "inwardChevrons": {
      const tip = Math.min(gap, r * 0.72);
      const wing = Math.min(r - tip, r * 0.42);
      const spread = wing * 0.72;
      const outer = tip + wing;
      return `M ${-spread} ${-outer} L 0 ${-tip} L ${spread} ${-outer} M ${-spread} ${outer} L 0 ${tip} L ${spread} ${outer} M ${-outer} ${-spread} L ${-tip} 0 L ${-outer} ${spread} M ${outer} ${-spread} L ${tip} 0 L ${outer} ${spread}`;
    }
    case "shuriken":
      return `M ${Array.from({ length: 4 }, (_, i) => {
        const a = i * Math.PI / 2 - Math.PI / 2;
        return [point(a, r * 0.26), point(a + 0.14), point(a + 0.72, r * 0.42)].join(" L ");
      }).join(" L ")} Z`;
    case "sparkle": {
      const c = r * 0.22;
      return `M 0 ${-r} Q ${c} ${-c} ${r} 0 Q ${c} ${c} 0 ${r} Q ${-c} ${c} ${-r} 0 Q ${-c} ${-c} 0 ${-r} Z`;
    }
  }
}
