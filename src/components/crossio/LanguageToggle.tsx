import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

const languages = [
  { id: "tr", label: "TR", name: "Türkçe" },
  { id: "en", label: "EN", name: "English" },
] as const;

export function LanguageToggle({ className }: { className?: string }) {
  const { language, isTr } = useLanguage();
  const { pathname, search, hash } = useLocation();

  return (
    <nav
      aria-label={isTr ? "Site dili" : "Site language"}
      className={cn("inline-flex h-11 items-center gap-1 rounded-lg border border-border bg-background px-1 text-xs", className)}
    >
      {languages.map(({ id, label, name }) => {
        const params = new URLSearchParams(search);
        params.set("lang", id);
        const active = language === id;

        return (
          <Link
            key={id}
            to={{ pathname, search: params.toString(), hash }}
            replace
            preventScrollReset
            hrefLang={id}
            lang={id}
            aria-label={`${label} - ${name}`}
            aria-current={active ? "true" : undefined}
            className={cn(
              "inline-flex h-9 min-w-9 items-center justify-center rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
