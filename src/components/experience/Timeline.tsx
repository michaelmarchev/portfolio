"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { MetaLabel } from "@/components/ui/MetaLabel";
import type { ExperienceEntry } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { logoFor } from "@/content/logos";

const KIND_LABEL: Record<ExperienceEntry["kind"], string> = {
  engineering: "Engineering",
  leadership: "Leadership",
  research: "Research",
  trade: "Trade",
  volunteer: "Volunteer",
};

/**
 * Expandable timeline. Every entry's summary is visible without interaction;
 * expanding reveals the detail. The first entry with detail opens by default so the page
 * is never a column of closed rows.
 *
 * Each entry is a link target (`/experience#stryker`; the homepage logos
 * use these). Arriving on one opens that entry and scrolls it into view
 * once it has expanded.
 */
export function Timeline({ entries }: { entries: ExperienceEntry[] }) {
  // An incoming role has no detail yet, so the first entry that does opens.
  const [open, setOpen] = useState<string[]>(() => {
    const first = entries.find((e) => e.detail.length > 0);
    return first ? [first.id] : [];
  });
  const base = useId();

  useEffect(() => {
    const reveal = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!entries.some((e) => e.id === id)) return;
      setOpen((current) => (current.includes(id) ? current : [...current, id]));

      // The page keeps changing height after this — the entry expanding,
      // images loading, GridSnap padding blocks — so a single scroll lands
      // short. Keep the entry aligned while the layout settles: for up to 5s,
      // ending the moment the visitor scrolls, clicks, taps or types, so it
      // never fights them. Instant, not the page's smooth
      // scrolling: each re-align would restart the animation and never land.
      const align = () =>
        document
          .getElementById(id)
          ?.scrollIntoView({ block: "start", behavior: "instant" });
      const resizes = new ResizeObserver(align);
      const stop = () => {
        resizes.disconnect();
        window.removeEventListener("wheel", stop);
        window.removeEventListener("touchstart", stop);
        window.removeEventListener("keydown", stop);
        window.removeEventListener("pointerdown", stop);
      };
      setTimeout(() => {
        align();
        resizes.observe(document.body);
      }, 0);
      window.addEventListener("wheel", stop, { passive: true });
      window.addEventListener("touchstart", stop, { passive: true });
      window.addEventListener("keydown", stop);
      window.addEventListener("pointerdown", stop);
      setTimeout(stop, 5000);
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [entries]);

  const toggle = (id: string) =>
    setOpen((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );

  return (
    <ol className="m-0 list-none border-t border-line p-0">
      {entries.map((entry) => {
        const isOpen = open.includes(entry.id);
        const panelId = `${base}-${entry.id}`;

        return (
          <li key={entry.id} id={entry.id} className="border-b border-line">
            <div className="relative grid grid-cols-1 gap-x-10 py-8 lg:grid-cols-[13rem_minmax(0,1fr)]">
              {/* Timeline marker: filled for the current role, hairline otherwise. */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute left-0 top-0 h-[3px] w-[3px]",
                  isOpen ? "bg-accent" : "bg-tick",
                )}
              />

              <div className="flex flex-col gap-1">
                {/* Logo sits in the left rail rather than inline beside the
                    organization name, so the column scans as a single
                    identifying block. */}
                {(() => {
                  const logo = logoFor(entry.organization);
                  return logo ? (
                    <Logo logo={logo} size={26} className="mb-3" />
                  ) : null;
                })()}

                <MetaLabel
                  tone={entry.timeline.includes("Present") ? "accent" : "muted"}
                >
                  {entry.timeline}
                </MetaLabel>
                <MetaLabel className="text-fg-4">
                  {KIND_LABEL[entry.kind]}
                  {entry.location && ` · ${entry.location}`}
                </MetaLabel>
              </div>

              <div className="mt-4 lg:mt-0">
                <h3 className="text-h3 font-medium tracking-[-0.018em] text-fg">
                  {entry.role}
                </h3>
                <p className="mt-4 text-caption text-fg-3">
                  {entry.organization}
                </p>
                <p className="mt-4 max-w-[62ch] text-body text-fg-2">
                  {entry.summary}
                </p>

                {(entry.detail.length > 0 || entry.projectSlug) && (
                  <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                    {entry.detail.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggle(entry.id)}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        className="u-meta inline-flex items-center gap-2 border-b border-line-strong pb-1 text-fg-2 transition-[color,background-color,border-color,scale] duration-300 ease-[var(--ease)] active:scale-[0.98] hover:border-accent hover:text-accent-text focus-visible:border-accent"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block w-[0.7em] text-center"
                        >
                          {isOpen ? "–" : "+"}
                        </span>
                        <span className="caption-shift">
                          {isOpen ? "Hide detail" : "Detail"}
                        </span>
                      </button>
                    )}

                    {entry.projectSlug && (
                      <Link
                        href={`/projects/${entry.projectSlug}`}
                        className="u-meta text-accent-text u-link"
                      >
                        Read the case study
                      </Link>
                    )}
                  </div>
                )}

                {entry.detail.length > 0 && (
                  <div
                    id={panelId}
                    hidden={!isOpen}
                    className="mt-6 border border-line bg-bg-deep px-6 py-4"
                  >
                    <ul className="m-0 list-none p-0">
                      {entry.detail.map((line) => (
                        <li
                          key={line}
                          className="relative max-w-[70ch] py-2 pl-6 text-caption leading-[1.65] text-fg-2"
                        >
                          <span
                            aria-hidden="true"
                            className="absolute left-0 top-[0.85em] h-px w-2.5 bg-tick"
                          />
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** Small key explaining the timeline's registers. Static, no interaction. */
export function TimelineLegend() {
  return (
    <p className="u-meta text-fg-4">
      {Object.values(KIND_LABEL).join("  ·  ")}
    </p>
  );
}
