import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ExternalLink, Smartphone } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { trackEvent } from "@/lib/analytics";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";
const ANDROID_PACKAGE = "com.hasan.apps.crosshair";

function buildAndroidIntentUrl(search: string, hash: string): string {
  const fallback = encodeURIComponent(PLAY_STORE_URL);
  return `intent://flappsio.com/crossio/import${search}${hash}#Intent;scheme=https;package=${ANDROID_PACKAGE};S.browser_fallback_url=${fallback};end`;
}

export const CrosshairImportPage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();
  const isTr = language === "tr";
  const tx = (tr: string, en: string) => (isTr ? tr : en);

  const [isAndroid, setIsAndroid] = useState(false);
  const intentUrl = buildAndroidIntentUrl(location.search, location.hash);
  const editorParams = new URLSearchParams(location.search);
  const isShortLink = editorParams.has("s");
  const fragmentParams = new URLSearchParams(location.hash.slice(1));
  for (const key of ["z", "d"]) {
    const value = fragmentParams.get(key);
    if (value && !editorParams.has(key)) editorParams.set(key, value);
  }

  useEffect(() => {
    const android = /android/i.test(navigator.userAgent);
    setIsAndroid(android);
    if (!android || isShortLink) return;

    trackEvent("import_fallback_android_redirect", {
      has_payload: Boolean(location.search || location.hash),
      language,
    });

    const timer = window.setTimeout(() => {
      window.location.replace(buildAndroidIntentUrl(location.search, location.hash));
    }, 150);

    return () => window.clearTimeout(timer);
  }, [location.search, location.hash, language, isShortLink]);

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-16">
      <SEOHead
        title={tx("Crossio Uygulamasında Aç | flappsio", "Open in Crossio App | flappsio")}
        description={tx(
          "Web editöründe hazırlanan nişangâhı Android Crossio uygulamasında açın veya Google Play'den indirin.",
          "Open your custom crosshair in the Crossio Android app or install Crossio from Google Play.",
        )}
        canonicalPath="/crossio/import"
      />

      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-7 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/15 text-primary">
          <Smartphone className="h-7 w-7" aria-hidden="true" />
        </div>

        <h1 className="text-xl font-bold text-foreground">
          {tx("Crossio’da Nişangâhı Aç", "Open Crosshair in Crossio")}
        </h1>

        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          {isShortLink
            ? tx(
                "Bu nişangâhı Crossio’da veya web editöründe açabilirsin.",
                "Open this crosshair in Crossio or in the web editor.",
              )
            : isAndroid
            ? tx(
                "Crossio yüklüyse uygulama açılacak; yüklü değilse otomatik olarak Google Play’e yönlendirileceksin.",
                "If Crossio is installed, the app will open; otherwise you will be redirected to Google Play.",
              )
            : tx(
                "Bu bağlantı Android’deki Crossio uygulaması içindir. Crossio’yu Google Play’den indirebilir veya web editöründe devam edebilirsin.",
                "This link is designed for the Crossio Android app. Install Crossio from Google Play or continue in the web editor.",
              )}
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <a
            href={PLAY_STORE_URL}
            onClick={() => trackEvent("play_store_click", { placement: "import_fallback_page", language })}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <span>{tx("Google Play’den Crossio’yu İndir", "Get Crossio on Google Play")}</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>

          {isAndroid && (
            <a
              href={intentUrl}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-border bg-secondary px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>{tx("Crossio uygulamasında aç", "Open in Crossio")}</span>
            </a>
          )}

          <Link
            to={{ pathname: "/crossio/editor", search: editorParams.toString() }}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <span>{tx("Web editörüne git", "Go to web editor")}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
