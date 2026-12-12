import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";
import { ShieldCheck, ExternalLink } from "lucide-react";
import React from "react";
import { Link } from "react-router-dom";

export const Footer: React.FC = () => {
  const { theme, isMinimal } = useTheme();
  const { t } = useLanguage();
  const currentYear = new Date().getFullYear();

  const logoSrc =
    theme === "light"
      ? "/assets/images/flappsio_black.png"
      : "/assets/images/flappsio_white.png";

  if (isMinimal) {
    return (
      <footer className="py-6 border-t border-border/40 text-center text-xs text-muted-foreground">
        <p>© {currentYear} flappsio. {t("common.allRightsReserved")}</p>
      </footer>
    );
  }

  return (
    <footer className="border-t border-border/60 bg-card/40 backdrop-blur-sm mt-20 transition-colors">
      <div className="container mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-3.5">
            <Link
              to="/"
              className="inline-flex items-center justify-start transition-opacity hover:opacity-85 group"
              aria-label={t("common.brandHome")}
            >
              <img
                src={logoSrc}
                alt="flappsio logo"
                width={154}
                height={40}
                className="h-9 sm:h-10 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
              />
            </Link>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {t("footer.tagline")}
            </p>
            <div className="pt-1 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="w-4 h-4 text-primary" />
              <span>{t("footer.exclusivity")}</span>
            </div>
          </div>

          {/* Product Links */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-foreground uppercase tracking-wider">
              {t("footer.product")}
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link to="/crossio" className="hover:text-primary transition-colors">
                  {t("footer.overview")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/gallery" className="hover:text-primary transition-colors">
                  {t("common.gallery")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/pro-crosshairs" className="hover:text-primary transition-colors">
                  {t("common.proCrosshairs", { defaultValue: "Pro Crosshair Profilleri" })}
                </Link>
              </li>
              <li>
                <Link to="/crossio/crosshair-overlay-android" className="hover:text-primary transition-colors">
                  {t("overlayPage.navTitle")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/custom-png-crosshair" className="hover:text-primary transition-colors">
                  {t("pngPage.navTitle")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/how-to-use" className="hover:text-primary transition-colors">
                  {t("common.howItWorks")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/faq" className="hover:text-primary transition-colors">
                  {t("common.faq")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/guides" className="hover:text-primary transition-colors">
                  {t("footer.designGuides")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/about" className="hover:text-primary transition-colors">
                  {t("footer.aboutCrossio")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/mcp" className="hover:text-primary transition-colors">
                  {t("common.mcpServer", { defaultValue: "AI & MCP Server" })}
                </Link>
              </li>
              <li>
                <Link to="/crossio/changelog" className="hover:text-primary transition-colors">
                  {t("common.changelog", { defaultValue: "Sürüm Notları (Changelog)" })}
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-foreground uppercase tracking-wider">
              {t("footer.legalAndCompliance")}
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <Link to="/crossio/privacy-policy" className="hover:text-primary transition-colors">
                  {t("common.privacy")}
                </Link>
              </li>
              <li>
                <Link to="/crossio/terms-of-use" className="hover:text-primary transition-colors">
                  {t("common.terms")}
                </Link>
              </li>
              <li>
                <Link to="/license" className="hover:text-primary transition-colors">
                  {t("common.licenses")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Google Play */}
          <div className="space-y-3">
            <p className="text-xs font-bold text-foreground uppercase tracking-wider">
              {t("footer.store")}
            </p>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>
                <a
                  href="https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-primary hover:underline font-semibold"
                >
                  <span>{t("footer.storeBadge")}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  {t("common.allApps")}
                </Link>
              </li>
              <li>
                <a
                  href="https://play.google.com/store/apps/dev?id=7293872078280152833"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
                >
                  {t("home.googlePlayDevBtn")}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Disclaimer & Copyright Bar */}
        <div className="pt-8 border-t border-border/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>
            © {currentYear} <strong>flappsio</strong>. {t("common.allRightsReserved")}
          </p>
          <p className="text-center sm:text-right text-[11px] max-w-md">
            {t("common.disclaimer")}
          </p>
        </div>
      </div>
    </footer>
  );
};
