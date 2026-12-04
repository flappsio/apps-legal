import { Header as SiteHeader, type HeaderLink } from "@/components/ui/header-3";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

export function Header() {
  const { theme, isMinimal } = useTheme();
  const { t, isTr } = useLanguage();
  if (isMinimal) return null;
  const productLinks: HeaderLink[] = [
    { title: isTr ? "Crossio’yu keşfet" : "Discover Crossio", description: isTr ? "Android için kişisel nişangahın." : "Your personal crosshair for Android.", href: "/crossio" },
    { title: isTr ? "Nişangâh oluşturma aracı" : "Online crosshair maker", description: isTr ? "Tasarla, özelleştir ve PNG olarak kaydet." : "Design, customize, and export as PNG.", href: "/crossio/editor" },
    { title: t("common.gallery"), description: isTr ? "Nişangah tasarımlarını keşfet." : "Browse the crosshair collection.", href: "/crossio#gallery-section" },
    { title: t("common.howItWorks"), description: isTr ? "İlk nişangahını adım adım ayarla." : "Set up your first crosshair, step by step.", href: "/crossio/how-to-use" },
    { title: isTr ? "Android Katmanı" : "Android Overlay", description: isTr ? "Root gerektirmeyen bağımsız nişangah katmanı." : "Independent overlay technology without root.", href: "/crossio/crosshair-overlay-android" },
    { title: isTr ? "PNG İçeri Aktar" : "Import PNG", description: isTr ? "Kendi şeffaf görselini nişangah yap." : "Use your own transparent image.", href: "/crossio/custom-png-crosshair" },
  ];
  const resourceLinks: HeaderLink[] = [
    { title: t("common.guides"), description: isTr ? "İpuçları ve kullanım rehberleri." : "Tips and practical walkthroughs.", href: "/crossio/guides" },
    { title: t("common.faq"), description: isTr ? "Merak ettiklerine hızlı yanıtlar." : "Quick answers to common questions.", href: "/crossio/faq" },
    { title: isTr ? "Sürüm Notları" : "Changelog", description: isTr ? "Tüm güncellemeler ve sürüm geçmişi." : "All updates and release notes.", href: "/crossio/changelog" },
    { title: isTr ? "Destek" : "Support", description: isTr ? "Yardıma mı ihtiyacın var? Bize ulaş." : "Need a hand? Get in touch.", href: "/crossio/support" },
  ];
  const legalLinks: HeaderLink[] = [
    { title: isTr ? "Crossio hakkında" : "About Crossio", href: "/crossio/about" },
    { title: t("common.privacy"), href: "/crossio/privacy-policy" },
    { title: t("common.terms"), href: "/crossio/terms-of-use" },
    { title: t("common.licenses"), href: "/license" },
  ];
  return <SiteHeader logoSrc={theme === "light" ? "/assets/images/flappsio_black.png" : "/assets/images/flappsio_white.png"} homeLabel={t("common.brandHome")} productLinks={productLinks} resourceLinks={resourceLinks} legalLinks={legalLinks} isTr={isTr} />;
}
