import { Header as SiteHeader, type HeaderLink } from "@/components/ui/header-3";
import { useTheme } from "@/context/ThemeContext";
import { useLanguage } from "@/context/LanguageContext";

export function Header() {
  const { theme, isMinimal } = useTheme();
  const { t, isTr } = useLanguage();
  if (isMinimal) return null;
  const productLinks: HeaderLink[] = [
    { title: t("common.gallery"), href: "/crossio/gallery" },
    { title: isTr ? "Pro profiller" : "Pro profiles", href: "/crossio/pro-crosshairs" },
  ];
  const helpLinks: HeaderLink[] = [
    { title: isTr ? "Başlangıç rehberi" : "Getting started", href: "/crossio/how-to-use" },
    { title: t("common.guides"), href: "/crossio/guides" },
    { title: t("common.faq"), href: "/crossio/faq" },
    { title: isTr ? "Destek" : "Support", href: "/crossio/support" },
  ];
  return <SiteHeader logoSrc={theme === "light" ? "/assets/images/flappsio_black.png" : "/assets/images/flappsio_white.png"} homeLabel={t("common.brandHome")} productLinks={productLinks} helpLinks={helpLinks} isTr={isTr} />;
}
