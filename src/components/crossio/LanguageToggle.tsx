import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { cn } from "@/lib/utils";

export const LanguageToggle: React.FC<{ className?: string }> = ({ className }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div
      className={cn("inline-flex h-11 items-center gap-1 rounded-lg border border-border bg-background px-1 text-xs", className)}
    >
      <button
        type="button"
        onClick={() => setLanguage("tr")}
        className={`h-9 min-w-9 rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          language === "tr"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
        aria-label="TR - Türkçe"
        aria-pressed={language === "tr"}
      >
        TR
      </button>
      <button
        type="button"
        onClick={() => setLanguage("en")}
        className={`h-9 min-w-9 rounded-md font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          language === "en"
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:text-foreground"
        }`}
        aria-label="EN - English"
        aria-pressed={language === "en"}
      >
        EN
      </button>
    </div>
  );
};
