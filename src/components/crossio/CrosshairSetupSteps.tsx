import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";

export function CrosshairSetupSteps() {
  const { t, isTr } = useLanguage();
  const steps = [
    { title: t("setup.step1Title"), description: t("setup.step1Desc") },
    { title: t("setup.step2Title"), description: t("setup.step2Desc") },
    { title: t("setup.step3Title"), description: t("setup.step3Desc") },
  ];
  const resources = [
    { to: "/crossio/how-to-use", label: t("home.legalDir.howToUse.title") },
    { to: "/crossio/guides/android-overlay-permission", label: isTr ? "Android ekran katmanı izni" : "Android overlay permission" },
    { to: "/crossio/custom-png-crosshair", label: t("pngPage.navTitle") },
    { to: "/crossio/guides", label: t("footer.designGuides") },
    { to: "/crossio/faq", label: t("common.faq") },
    { to: "/crossio/support", label: t("common.support") },
  ];

  return (
    <section className="border-t border-border/40 py-12 sm:py-16">
      <div className="container mx-auto max-w-6xl px-4 sm:px-6">
        <h2 data-motion-reveal data-motion-title className="mb-5 text-3xl font-bold tracking-tight sm:text-4xl">{t("setup.title")}</h2>
        <ol data-motion-reveal className="mb-5 grid list-decimal gap-5 pl-5 marker:font-semibold md:grid-cols-3 md:gap-8">
          {steps.map((step) => (
            <li key={step.title} className="pl-1">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
            </li>
          ))}
        </ol>
        <p className="mb-4 text-sm text-muted-foreground">{t("setup.gameRules")}</p>
        <div className="flex flex-wrap gap-x-5 border-t border-border/40 pt-2">
          {resources.map(({ to, label }) => (
            <Link key={to} to={isTr ? to : `${to}?lang=en`} className="inline-flex min-h-11 items-center rounded text-sm font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              {label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
