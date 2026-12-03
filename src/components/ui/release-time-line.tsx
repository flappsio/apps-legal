"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ReleaseTimeLineEntry {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  label: string;
  subtitle: string;
  description: string;
  metadata?: ReactNode;
  content: ReactNode;
}

export default function ReleaseTimeLine({ entries, className }: {
  entries: ReleaseTimeLineEntry[];
  className?: string;
}) {
  const [activeId, setActiveId] = useState(entries[0]?.id);
  const rows = useRef(new Map<string, HTMLDivElement>());

  useEffect(() => {
    let frame = 0;
    const activateHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (rows.current.has(id)) {
        setActiveId(id);
        rows.current.get(id)?.scrollIntoView({ block: "start" });
      }
    };
    // Measure only on user scrolling, so expanding a card cannot trigger a feedback loop.
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (rows.current.size === 0) return;
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && focused.closest('[id^="details-"]')) return;
        let nearest = "";
        let distance = Infinity;
        rows.current.forEach((row, id) => {
          const rect = row.getBoundingClientRect();
          const target = window.innerHeight / 3;
          const delta = rect.top <= target && rect.bottom >= target ? 0 : Math.min(Math.abs(rect.top - target), Math.abs(rect.bottom - target));
          if (delta < distance) { distance = delta; nearest = id; }
        });
        if (nearest) setActiveId(nearest);
      });
    };
    activateHash();
    window.addEventListener("wheel", onScroll, { passive: true });
    window.addEventListener("touchmove", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("hashchange", activateHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onScroll);
      window.removeEventListener("touchmove", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", activateHash);
    };
  }, []);

  return (
    <div className={cn("space-y-12 md:space-y-20", className)}>
      {entries.map(entry => {
        const active = entry.id === activeId;
        const Icon = entry.icon;
        return (
          <div key={entry.id} id={entry.id} ref={node => { if (node) rows.current.set(entry.id, node); else rows.current.delete(entry.id); }}
            className="relative grid scroll-mt-28 gap-5 md:grid-cols-[220px_minmax(0,1fr)] md:gap-12" aria-current={active ? "step" : undefined}>
            <div className="flex h-fit items-start gap-3 md:sticky md:top-28">
              <div className={cn("rounded-xl p-2.5 transition-colors motion-reduce:transition-none", active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}><Icon className="h-4 w-4" /></div>
              <div className="min-w-0 pt-0.5">
                <a href={`#${entry.id}`} className="text-sm font-semibold hover:text-primary">{entry.label}</a>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{entry.subtitle.split(" • ").slice(1).join(" • ")}</p>
              </div>
            </div>
            <article className={cn("min-w-0 rounded-2xl border bg-card p-5 transition-colors duration-300 sm:p-7 motion-reduce:transition-none", active ? "border-primary/30 shadow-lg" : "border-border")}>
              {entry.metadata}
              <h2>
                <button type="button" className="flex w-full items-start justify-between gap-4 text-left text-lg font-semibold leading-snug tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded" aria-expanded={active} aria-controls={`details-${entry.id}`} onClick={() => setActiveId(entry.id)}>
                  {entry.title}<ChevronDown className={cn("mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none", active && "rotate-180")} />
                </button>
              </h2>
              <p className={cn("mt-3 text-sm leading-relaxed text-muted-foreground", !active && "line-clamp-2")}>{entry.description}</p>
              <div id={`details-${entry.id}`} aria-hidden={!active} className={cn("grid transition-[grid-template-rows,opacity] duration-500 motion-reduce:transition-none", active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                <div className="min-h-0 overflow-hidden"><div className={cn("pt-6", !active && "invisible")}>{entry.content}</div></div>
              </div>
            </article>
          </div>
        );
      })}
    </div>
  );
}
