"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MenuToggleIcon } from "@/components/ui/menu-toggle-icon";
import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "@/components/ui/navigation-menu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LanguageToggle } from "@/components/crossio/LanguageToggle";
import { cn } from "@/lib/utils";

export interface HeaderLink {
  title: string;
  href: string;
}
interface HeaderProps {
  logoSrc: string;
  homeLabel: string;
  productLinks: HeaderLink[];
  helpLinks: HeaderLink[];
  isTr: boolean;
}
const storeUrl = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";
const compactHeaderScroll = 96;

export function Header({ logoSrc, homeLabel, productLinks, helpLinks, isTr }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const [scrollState, setScrollState] = useState<"top" | "scrolled" | "compact">("top");
  const [desktopMenu, setDesktopMenu] = useState("");
  const compact = scrollState === "compact";
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { pathname: routePath, hash } = useLocation();
  const pathname = routePath.replace(/\/+$/, "") || "/";
  const showProductActions = pathname === "/crossio";
  const editorLabel = isTr ? "Editörü aç" : "Open editor";
  const crosshairsLabel = isTr ? "Nişangâhlar" : "Crosshairs";
  const helpLabel = isTr ? "Yardım" : "Help";
  const crossioLink = { title: "Crossio", href: "/crossio" };
  const editorLink = { title: isTr ? "Nişangâh oluştur" : "Crosshair editor", href: "/crossio/editor" };
  const desktopProductLinks = showProductActions ? productLinks : [editorLink, ...productLinks];
  const helpActive = helpLinks.some(link => pathname === link.href || pathname.startsWith(`${link.href}/`));

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      setScrollState(scrollY >= compactHeaderScroll ? "compact" : scrollY > 10 ? "scrolled" : "top");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDesktopMenu("");
    if (pathname !== "/crossio" || hash !== "#gallery-section") return;
    const scrollToGallery = () => {
      const section = document.getElementById("gallery-section");
      if (!section) return false;
      section.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: "start" });
      return true;
    };
    if (scrollToGallery()) return;
    const observer = new MutationObserver(() => { if (scrollToGallery()) observer.disconnect(); });
    observer.observe(document.body, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), 5000);
    return () => { observer.disconnect(); window.clearTimeout(timeout); };
  }, [pathname, hash]);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const media = window.matchMedia("(min-width: 1024px)");
    const onResize = () => { if (media.matches) setOpen(false); };
    media.addEventListener("change", onResize);
    return () => {
      dialog?.close();
      document.body.style.overflow = previousOverflow;
      media.removeEventListener("change", onResize);
    };
  }, [open]);

  const closeMenus = () => { setOpen(false); setDesktopMenu(""); };
  const item = (link: HeaderLink, desktop = false, topLevel = false) => {
    const active = pathname === link.href;
    const content = (
      <Link to={link.href} onClick={closeMenus} aria-current={active ? "page" : undefined} className={cn(
        "flex min-h-11 items-center rounded-lg px-3 py-2 text-sm font-medium hover:bg-accent/15 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        topLevel && "text-muted-foreground",
        active && "bg-accent/15 text-foreground",
      )}>
        {link.title}
      </Link>
    );
    return desktop ? <NavigationMenuLink asChild active={active}>{content}</NavigationMenuLink> : content;
  };
  const storeButton = <Button asChild className="h-11 rounded-lg"><a href={storeUrl} target="_blank" rel="noopener noreferrer">Google Play</a></Button>;

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full border-b border-transparent bg-background transition-colors duration-200 ease-out motion-reduce:transition-none",
      scrollState !== "top" && "max-lg:border-border max-lg:bg-background/95 max-lg:backdrop-blur-lg max-lg:supports-[backdrop-filter]:bg-background/80",
      compact && "lg:pointer-events-none lg:bg-transparent",
    )}>
      <div className={cn(
        "mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:border lg:border-transparent lg:transition-[width,max-width,transform,border-radius,background-color,border-color,box-shadow] lg:duration-200 lg:ease-out lg:motion-reduce:transition-none",
        compact && "lg:pointer-events-auto lg:w-[calc(100%_-_3rem)] lg:max-w-5xl lg:translate-y-2 lg:rounded-2xl lg:border-border lg:bg-popover/95 lg:shadow-lg lg:backdrop-blur-lg lg:supports-[backdrop-filter]:bg-popover/85",
      )}>
        <div className="flex min-w-0 items-center gap-5">
          <Link to="/" aria-label={homeLabel} className="flex h-11 shrink-0 items-center rounded-lg px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><img src={logoSrc} alt="flappsio" width={139} height={36} className="h-7 sm:h-8 w-auto object-contain" /></Link>
          <NavigationMenu value={desktopMenu} onValueChange={setDesktopMenu} className="relative hidden lg:block" aria-label={isTr ? "Ana menü" : "Main navigation"}>
            <NavigationMenuList className="flex items-center gap-1">
              <NavigationMenuItem>{item(crossioLink, true, true)}</NavigationMenuItem>
              <NavigationMenuItem value="crosshairs" className="relative">
                <NavigationMenuTrigger className={productLinks.some(link => pathname === link.href) ? "text-foreground" : undefined}>{crosshairsLabel}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="space-y-0.5">{desktopProductLinks.map(link => <li key={link.href}>{item(link, true)}</li>)}</ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
              <NavigationMenuItem value="help" className="relative">
                <NavigationMenuTrigger className={helpActive ? "text-foreground" : undefined}>{helpLabel}</NavigationMenuTrigger>
                <NavigationMenuContent>
                  <ul className="space-y-0.5">{helpLinks.map(link => <li key={link.href}>{item(link, true)}</li>)}</ul>
                </NavigationMenuContent>
              </NavigationMenuItem>
            </NavigationMenuList>
          </NavigationMenu>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            <LanguageToggle />
            <ThemeToggle />
            {showProductActions && <>
              <Button asChild variant="outline" className="h-11 rounded-lg"><Link to={editorLink.href} onClick={closeMenus}>{editorLabel}</Link></Button>
              {storeButton}
            </>}
          </div>
          <Button type="button" size="icon" variant="outline" className="h-11 w-11 rounded-lg lg:hidden" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu" aria-label={isTr ? "Menüyü aç" : "Open menu"}><MenuToggleIcon open={open} /></Button>
        </div>
      </div>
      {open && createPortal(
        <dialog ref={dialogRef} id="mobile-menu" aria-labelledby="mobile-menu-title" onCancel={() => setOpen(false)} onClose={() => setOpen(false)} className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-background p-0 text-foreground backdrop:bg-background">
          <div className="flex h-full flex-col">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4"><h2 id="mobile-menu-title" className="text-lg font-semibold">{isTr ? "Menü" : "Menu"}</h2><Button type="button" autoFocus variant="outline" size="icon" className="h-11 w-11" onClick={() => setOpen(false)} aria-label={isTr ? "Menüyü kapat" : "Close menu"}><MenuToggleIcon open /></Button></div>
            <nav className="flex-1 overflow-y-auto px-4 py-4" aria-label={isTr ? "Mobil menü" : "Mobile navigation"}>
              <ul className="space-y-0.5">
                {[crossioLink, editorLink, ...productLinks].map(link => <li key={link.href}>{item(link)}</li>)}
              </ul>
              <details open={helpActive || undefined} className="group mt-3 border-t border-border pt-3">
                <summary className={cn("flex min-h-11 cursor-pointer list-none items-center justify-between rounded-lg px-3 text-sm font-medium hover:bg-accent/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden", helpActive && "text-foreground")}>
                  {helpLabel}
                  <ChevronDown aria-hidden="true" className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <ul className="mt-1 space-y-0.5 border-l border-border pl-2 ml-3">
                  {helpLinks.map(link => <li key={link.href}>{item(link)}</li>)}
                </ul>
              </details>
            </nav>
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              <LanguageToggle />
              <ThemeToggle />
              {showProductActions && <div className="ml-auto">{storeButton}</div>}
            </div>
          </div>
        </dialog>, document.body
      )}
    </header>
  );
}
