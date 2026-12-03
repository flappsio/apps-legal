import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";

export function usePageMotion(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", (context) => {
      const intro = root.querySelectorAll("[data-motion-intro]");
      const background = root.querySelector("[data-motion-background]");
      if (!window.location.hash && intro.length) {
        gsap.from(intro, {
          y: 14,
          opacity: 0.78,
          duration: 0.65,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (background) {
        gsap.from(background, {
          x: -36,
          y: 24,
          scale: 0.88,
          opacity: 0.25,
          duration: 1.5,
          ease: "power2.out",
          clearProps: "transform,opacity",
        });
      }

      const pending = root.querySelectorAll<HTMLElement>("[data-motion-reveal]");
      if (!pending.length) return;
      const observer = new IntersectionObserver((entries) => {
        context.add(() => {
          for (const { isIntersecting, target } of entries) {
            if (!isIntersecting) continue;
            observer.unobserve(target);
            const activeElement = document.activeElement;
            const anchor = document.getElementById(window.location.hash.slice(1));
            if (target.contains(activeElement) || target.contains(anchor)) continue;

            gsap.from(target, {
              y: 16,
              opacity: 0.82,
              duration: 0.6,
              ease: "power3.out",
              clearProps: "transform,opacity",
            });
          }
        });
      }, { rootMargin: "0px 0px -24px 0px" });
      pending.forEach((element) => observer.observe(element));
      return () => observer.disconnect();
    }, root);

    return () => media.revert();
  }, [ref]);
}
