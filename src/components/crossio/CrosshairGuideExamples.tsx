import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

export function CrosshairGuideExamples({ kind }: { kind: "color" | "size" }) {
  const { isTr } = useLanguage();
  const examples = kind === "color" ? [
    { label: isTr ? "Beyaz" : "White", color: "#fff", thickness: 2, gap: 4 },
    { label: isTr ? "Siyah" : "Black", color: "#101114", thickness: 2, gap: 4 },
    { label: isTr ? "Camgöbeği" : "Cyan", color: "#00e5ff", thickness: 2, gap: 4 },
    { label: isTr ? "Koyu pembe" : "Dark magenta", color: "#a90061", thickness: 2, gap: 4 },
  ] : [
    { label: isTr ? "İnce çizgi" : "Thin lines", color: "#fff", thickness: 2, gap: 4 },
    { label: isTr ? "Kalın çizgi" : "Thick lines", color: "#fff", thickness: 4, gap: 4 },
    { label: isTr ? "Geniş boşluk" : "Wider gap", color: "#fff", thickness: 4, gap: 8 },
  ];

  return (
    <figure className="my-8">
      <figcaption className="mb-3 text-sm font-semibold">
        {kind === "color"
          ? (isTr ? "Aynı renk, iki farklı zemin" : "Same color, two different backgrounds")
          : (isTr ? "Kalınlık ve merkez boşluğu karşılaştırması" : "Thickness and center gap comparison")}
      </figcaption>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {examples.map(({ label, color, thickness, gap }) => (
          <li key={label} className="overflow-hidden rounded-lg border border-border">
            <div className={kind === "color" ? "grid grid-cols-2" : undefined}>
              {(kind === "color" ? ["#eeeee9", "#252933"] : ["#252933"]).map((background) => (
                <div
                  key={background}
                  aria-hidden="true"
                  className="relative h-20"
                  style={{ backgroundColor: background }}
                >
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2" style={{ width: thickness, height: 12, backgroundColor: color, marginTop: gap }} />
                  <span className="absolute bottom-1/2 left-1/2 -translate-x-1/2" style={{ width: thickness, height: 12, backgroundColor: color, marginBottom: gap }} />
                  <span className="absolute left-1/2 top-1/2 -translate-y-1/2" style={{ width: 12, height: thickness, backgroundColor: color, marginLeft: gap }} />
                  <span className="absolute right-1/2 top-1/2 -translate-y-1/2" style={{ width: 12, height: thickness, backgroundColor: color, marginRight: gap }} />
                </div>
              ))}
            </div>
            <p className="px-2 py-2 text-center text-sm font-medium">{label}</p>
          </li>
        ))}
      </ul>
      <Link
        to={isTr ? "/crossio/editor" : "/crossio/editor?lang=en"}
        className="mt-3 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
      >
        {isTr ? "Kendi nişangâhınızı editörde deneyin" : "Try your own crosshair in the editor"}
      </Link>
    </figure>
  );
}
