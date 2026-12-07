import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { CROSSIO_PRODUCT_CONTENT } from "@/data/crossioProduct";

export function CrossioProductFeatures() {
  const { language, isTr } = useLanguage();
  const content = CROSSIO_PRODUCT_CONTENT[language];
  const search = isTr ? "" : "?lang=en";

  return (
    <section id="features" aria-labelledby="crossio-features-heading" className="border-t border-border/40 py-14 sm:py-20">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <h2 id="crossio-features-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
          {content.heading}
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">{content.summary}</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {content.features.map(({ name, detail, path, link }) => (
            <article key={name} className="rounded-xl border border-border/70 bg-card/60 p-5">
              <h3 className="text-lg font-semibold">{name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>
              {path && (
                <Link to={{ pathname: path, search }} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                  {link}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </article>
          ))}
        </div>
        <Link to={{ pathname: "/crossio/changelog", search }} className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4">
          {content.releaseNotes}
        </Link>
      </div>
    </section>
  );
}
