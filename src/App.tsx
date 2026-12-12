import React, { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { trackEvent } from "@/lib/analytics";
import { Header } from "@/components/layout/Header";
import { CinematicFooter } from "@/components/ui/motion-footer";
import { Footer } from "@/components/layout/Footer";
import { ConsentBanner } from "@/components/layout/ConsentBanner";
import { Toaster } from "@/components/ui/toaster";
import { HomePage } from "@/pages/HomePage";
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage";
import { TermsOfUsePage } from "@/pages/TermsOfUsePage";
import { LicensePage } from "@/pages/LicensePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { LegacyRedirect, CrosshairLegacyRedirect } from "@/pages/LegacyRedirect";
import { CrosshairLandingPage } from "@/pages/crossio/CrosshairLandingPage";
import { CrosshairHowToUsePage } from "@/pages/crossio/CrosshairHowToUsePage";
import { CrosshairFAQPage } from "@/pages/crossio/CrosshairFAQPage";
import { CrosshairGuidesPage } from "@/pages/crossio/CrosshairGuidesPage";
import { CrosshairGuideDetailPage } from "@/pages/crossio/CrosshairGuideDetailPage";
import { CrosshairAboutPage } from "@/pages/crossio/CrosshairAboutPage";
import { CrosshairSupportPage } from "@/pages/crossio/CrosshairSupportPage";
import { CrosshairOverlayAndroidPage } from "@/pages/crossio/CrosshairOverlayAndroidPage";
import { CrosshairCustomPngPage } from "@/pages/crossio/CrosshairCustomPngPage";
import { CrosshairChangelogPage } from "@/pages/crossio/CrosshairChangelogPage";
import { CrosshairImportPage } from "@/pages/crossio/CrosshairImportPage";
import { CrosshairMcpPage } from "@/pages/crossio/CrosshairMcpPage";

const CrosshairEditorPage = lazy(() => import("@/pages/crossio/CrosshairEditorPage"));
const CrosshairGalleryPage = lazy(() => import("@/pages/crossio/CrosshairGalleryPage"));
const CrosshairProProfilesPage = lazy(() => import("@/pages/crossio/CrosshairProProfilesPage"));
const ModelPreviewPage = lazy(() => import("@/pages/ModelPreviewPage"));

export const App: React.FC = () => {
  const location = useLocation();
  const isEditor = location.pathname.replace(/\/$/, "") === "/crossio/editor";

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute("href") || "";
      const placement = anchor.closest("header") ? "header" : anchor.closest("footer") ? "footer" : "body";
      const language = document.documentElement.lang || "tr";
      if (href.includes("play.google.com")) {
        trackEvent("play_store_click", { placement, language });
      } else if (href === "/crossio/editor" || href.startsWith("/crossio/editor?")) {
        trackEvent("editor_open_click", { placement, language });
      }
    };
    document.addEventListener("click", onDocumentClick);
    return () => document.removeEventListener("click", onDocumentClick);
  }, []);
  return (
    <div className="flex flex-col min-h-screen">
      <a href="#main-content" className="skip-link">
        Ana içeriğe geç / Skip to content
      </a>
      {!isEditor && <Header />}
      <main id="main-content" className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/crossio" element={<CrosshairLandingPage />} />
          <Route path="/crossio/editor" element={<Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}><CrosshairEditorPage /></Suspense>} />
          <Route path="/crossio/gallery" element={<Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}><CrosshairGalleryPage /></Suspense>} />
          <Route path="/crossio/pro-crosshairs" element={<Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}><CrosshairProProfilesPage /></Suspense>} />
          <Route path="/crossio/import" element={<CrosshairImportPage />} />
          <Route path="/crossio/how-to-use" element={<CrosshairHowToUsePage />} />
          <Route path="/crossio/faq" element={<CrosshairFAQPage />} />
          <Route path="/crossio/guides" element={<CrosshairGuidesPage />} />
          <Route path="/crossio/guides/:slug" element={<CrosshairGuideDetailPage />} />
          <Route path="/crossio/about" element={<CrosshairAboutPage />} />
          <Route path="/crossio/support" element={<CrosshairSupportPage />} />
          <Route path="/crossio/crosshair-overlay-android" element={<CrosshairOverlayAndroidPage />} />
          <Route path="/crossio/custom-png-crosshair" element={<CrosshairCustomPngPage />} />
          <Route path="/crossio/mcp" element={<CrosshairMcpPage />} />
          <Route path="/crossio/changelog" element={<CrosshairChangelogPage />} />
          <Route path="/changelog" element={<LegacyRedirect to="/crossio/changelog" />} />
          <Route path="/changelog.html" element={<LegacyRedirect to="/crossio/changelog" />} />
          <Route path="/crossio/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/crossio/privacy-policy.html" element={<LegacyRedirect to="/crossio/privacy-policy" />} />
          <Route path="/crossio/terms-of-use" element={<TermsOfUsePage />} />
          <Route path="/crossio/terms-of-use.html" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/crossio/terms-of-service" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/crossio/terms-of-service.html" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/license" element={<LicensePage />} />
          <Route path="/mit-license" element={<LegacyRedirect to="/license" />} />
          <Route path="/license.html" element={<LegacyRedirect to="/license" />} />
          <Route path="/how-to-use" element={<LegacyRedirect to="/crossio/how-to-use" />} />
          <Route path="/faq" element={<LegacyRedirect to="/crossio/faq" />} />
          <Route path="/guides" element={<LegacyRedirect to="/crossio/guides" />} />
          <Route path="/about" element={<LegacyRedirect to="/crossio/about" />} />
          <Route path="/support" element={<LegacyRedirect to="/crossio/support" />} />
          <Route path="/privacy-policy" element={<LegacyRedirect to="/crossio/privacy-policy" />} />
          <Route path="/privacy-policy.html" element={<LegacyRedirect to="/crossio/privacy-policy" />} />
          <Route path="/terms-of-use" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/terms-of-use.html" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/terms-of-service" element={<LegacyRedirect to="/crossio/terms-of-use" />} />
          <Route path="/crosshair/*" element={<CrosshairLegacyRedirect />} />
          {import.meta.env.DEV && (
            <Route
              path="/model-preview"
              element={
                <Suspense fallback={<div className="min-h-screen bg-background" aria-busy="true" />}>
                  <ModelPreviewPage />
                </Suspense>
              }
            />
          )}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      {!isEditor && (location.pathname.replace(/\/$/, "") === "/crossio" ? <CinematicFooter /> : <Footer />)}
      <ConsentBanner />
      <Toaster />
    </div>
  );
};

export default App;
