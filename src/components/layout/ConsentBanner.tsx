import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

const CONSENT_KEY = "flappsio_consent";

export const ConsentBanner: React.FC = () => {
  const { isTr } = useLanguage();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_KEY)) {
        setVisible(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  if (!visible) return null;

  const choose = (choice: "granted" | "denied") => {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      // Ignore storage restrictions
    }
    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("consent", "update", {
        analytics_storage: choice,
        ad_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
      });
    }
    setVisible(false);
  };

  return (
    <aside
      role="dialog"
      aria-label={isTr ? "Analitik çerez tercihi" : "Analytics cookie preference"}
      className="fixed bottom-4 right-4 z-50 max-w-sm rounded-2xl border border-border bg-card/95 p-4 text-xs text-muted-foreground shadow-xl backdrop-blur-md"
    >
      <p className="leading-relaxed">
        {isTr ? (
          <>
            Site trafiğini ölçmek için Google Analytics kullanıyoruz. Ayrıntılar için{" "}
            <Link to="/crossio/privacy-policy" className="text-foreground underline underline-offset-2 hover:text-primary">
              Gizlilik Politikası
            </Link>{" "}
            ve{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              Google veri politikası
            </a>{" "}
            sayfalarına bakabilirsiniz.
          </>
        ) : (
          <>
            We use Google Analytics to measure site usage. See our{" "}
            <Link to="/crossio/privacy-policy" className="text-foreground underline underline-offset-2 hover:text-primary">
              Privacy Policy
            </Link>{" "}
            and{" "}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline underline-offset-2 hover:text-primary"
            >
              how Google uses data
            </a>
            .
          </>
        )}
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => choose("denied")}
          className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          {isTr ? "Reddet" : "Decline"}
        </button>
        <button
          type="button"
          onClick={() => choose("granted")}
          className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {isTr ? "Kabul Et" : "Accept"}
        </button>
      </div>
    </aside>
  );
};
