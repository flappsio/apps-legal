import * as React from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface HeroFanCard {
  src: string;
  alt: string;
  href?: string;
}

export interface HeroWithCardsProps {
  badge?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  meta?: React.ReactNode;
  cards: HeroFanCard[];
  className?: string;
}

const FAN_LAYOUT = [
  {
    rotate: -20,
    delay: 0.6,
    z: 10,
    offset: -2,
    archY: 68,
    shadow: "0 10px 24px -8px rgba(0, 0, 0, 0.28), 0 4px 10px -4px rgba(0, 0, 0, 0.16)",
  },
  {
    rotate: -10,
    delay: 0.48,
    z: 20,
    offset: -1,
    archY: 22,
    shadow: "0 18px 40px -10px rgba(0, 0, 0, 0.42), 0 6px 16px -6px rgba(0, 0, 0, 0.24)",
  },
  {
    rotate: 0,
    delay: 0.36,
    z: 30,
    offset: 0,
    archY: 0,
    shadow: "0 28px 64px -12px rgba(0, 0, 0, 0.56), 0 12px 26px -8px rgba(0, 0, 0, 0.34)",
  },
  {
    rotate: 10,
    delay: 0.48,
    z: 20,
    offset: 1,
    archY: 22,
    shadow: "0 18px 40px -10px rgba(0, 0, 0, 0.42), 0 6px 16px -6px rgba(0, 0, 0, 0.24)",
  },
  {
    rotate: 20,
    delay: 0.6,
    z: 10,
    offset: 2,
    archY: 68,
    shadow: "0 10px 24px -8px rgba(0, 0, 0, 0.28), 0 4px 10px -4px rgba(0, 0, 0, 0.16)",
  },
] as const;

export const HeroWithCards: React.FC<HeroWithCardsProps> = ({
  badge,
  title,
  subtitle,
  actions,
  meta,
  cards,
  className,
}) => {
  const visibleCards = cards.slice(0, 5);

  return (
    <section
      className={cn(
        "relative w-full overflow-hidden pt-10 sm:pt-14 pb-0 text-center",
        className
      )}
    >
      <style>{`
        @keyframes hero-fade-up {
          from { opacity: 0; transform: translate3d(0, 20px, 0); }
          to { opacity: 1; transform: translate3d(0, 0, 0); }
        }
        @keyframes hero-card-rise {
          from { opacity: 0; transform: translate3d(var(--fan-x), calc(var(--fan-y) + 56px), 0) rotate(var(--fan-rot)); }
          to { opacity: 1; transform: translate3d(var(--fan-x), var(--fan-y), 0) rotate(var(--fan-rot)); }
        }
        .hero-animate-up {
          animation: hero-fade-up 0.52s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .hero-fan-card {
          --fan-step: 58px;
          --fan-y-scale: 0.65;
          --fan-x: calc(var(--fan-offset) * var(--fan-step));
          --fan-y: calc(var(--fan-arch-y) * var(--fan-y-scale));
          transform: translate3d(var(--fan-x), var(--fan-y), 0) rotate(var(--fan-rot));
          animation: hero-card-rise 0.62s cubic-bezier(0.22, 1, 0.36, 1) var(--fan-delay) both;
        }
        @media (min-width: 640px) {
          .hero-fan-card { --fan-step: 92px; --fan-y-scale: 0.85; }
        }
        @media (min-width: 768px) {
          .hero-fan-card { --fan-step: 118px; --fan-y-scale: 1; }
        }
        .hero-fan-card:hover {
          z-index: 40 !important;
        }
        .hero-fan-card-surface {
          box-shadow: var(--fan-shadow);
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 280ms ease;
        }
        .hero-fan-card:hover .hero-fan-card-surface {
          box-shadow: 0 32px 72px -12px rgba(0, 0, 0, 0.62), 0 14px 30px -8px rgba(0, 0, 0, 0.38);
        }
        @media (prefers-reduced-motion: reduce) {
          .hero-animate-up,
          .hero-fan-card {
            animation: none !important;
            opacity: 1 !important;
          }
        }
      `}</style>

      <div className="container max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center">
        {badge && (
          <div
            className="hero-animate-up"
            style={{ animationDelay: "0.02s" }}
          >
            {badge}
          </div>
        )}

        <h1
          className="hero-animate-up mt-4 text-[clamp(2.2rem,5vw,4rem)] font-extrabold tracking-[-0.035em] leading-[1.06] text-foreground max-w-3xl [text-wrap:balance]"
          style={{ animationDelay: "0.1s" }}
        >
          {title}
        </h1>

        {subtitle && (
          <p
            className="hero-animate-up mt-4 text-base sm:text-lg text-muted-foreground max-w-xl leading-relaxed"
            style={{ animationDelay: "0.22s" }}
          >
            {subtitle}
          </p>
        )}

        {actions && (
          <div
            className="hero-animate-up mt-7 flex flex-wrap items-center justify-center gap-3"
            style={{ animationDelay: "0.32s" }}
          >
            {actions}
          </div>
        )}

        {meta && (
          <div
            className="hero-animate-up mt-5"
            style={{ animationDelay: "0.38s" }}
          >
            {meta}
          </div>
        )}

        <div
          className="relative mt-10 sm:mt-12 flex items-end justify-center w-full h-[270px] sm:h-[335px] md:h-[385px]"
          aria-label="App screenshots showcase"
        >
          {visibleCards.map((card, i) => {
            const slot = FAN_LAYOUT[i] ?? FAN_LAYOUT[2];
            const cardVisual = (
              <Card className="hero-fan-card-surface w-[136px] aspect-[9/16] sm:w-[172px] md:w-[196px] p-0 overflow-hidden ring-2 ring-background/85 dark:ring-white/15 border-0 rounded-2xl bg-card group-hover:-translate-y-4">
                <CardContent className="p-0 w-full h-full">
                  <img
                    src={card.src}
                    alt={card.alt}
                    width={1080}
                    height={1920}
                    loading={i === 2 ? "eager" : "lazy"}
                    className="w-full h-full object-cover object-center select-none"
                  />
                </CardContent>
              </Card>
            );

            return (
              <div
                key={card.src}
                className="hero-fan-card group absolute -bottom-4 sm:-bottom-5 origin-bottom"
                style={
                  {
                    zIndex: slot.z,
                    "--fan-rot": `${slot.rotate}deg`,
                    "--fan-delay": `${slot.delay}s`,
                    "--fan-offset": slot.offset,
                    "--fan-arch-y": `${slot.archY}px`,
                    "--fan-shadow": slot.shadow,
                  } as React.CSSProperties
                }
              >
                {card.href ? (
                  <Link
                    to={card.href}
                    className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {cardVisual}
                  </Link>
                ) : (
                  cardVisual
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default HeroWithCards;
