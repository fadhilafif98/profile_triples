"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ThemeImage from "@/components/theme-image";
import { OFFICIAL_MEMBER_COLORS, getMemberImageUrl } from "@/lib/members";
import { useSafeReducedMotion } from "@/lib/a11y";
import { useIsDarkMode } from "@/lib/theme";
import type { Member } from "@/types/member";

interface MemberQuickStripProps {
  members: Member[];
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}

export default function MemberQuickStrip({ members }: MemberQuickStripProps) {
  const reduceMotion = useSafeReducedMotion();
  const isDark = useIsDarkMode();

  const orderedMembers = useMemo(
    () => members.toSorted((a, b) => a.id - b.id),
    [members]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragScrollLeftRef = useRef(0);
  const dragMovedRef = useRef(false);

  const totalMembers = orderedMembers.length;
  const safeActiveIndex =
    totalMembers > 0 ? Math.min(activeIndex, totalMembers - 1) : 0;
  const activeMember = orderedMembers[safeActiveIndex];

  const stepMember = useCallback(
    (delta: number) => {
      if (totalMembers === 0) return;
      setActiveIndex((prev) => (prev + delta + totalMembers) % totalMembers);
    },
    [totalMembers]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepMember(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepMember(1);
      }
    },
    [stepMember]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const isLg = window.innerWidth >= 1024;
    const collapsedW = isLg ? 56 : 52;
    const expandedW = isLg ? 320 : 288;
    const gap = 8;
    const cardCenter = safeActiveIndex * (collapsedW + gap) + expandedW / 2;
    const targetLeft = Math.max(0, cardCenter - track.clientWidth / 2);
    track.scrollTo({
      left: targetLeft,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }, [safeActiveIndex, reduceMotion]);

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const track = trackRef.current;
    if (!track) return;
    isDraggingRef.current = true;
    dragMovedRef.current = false;
    dragStartXRef.current = e.pageX;
    dragScrollLeftRef.current = track.scrollLeft;
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const track = trackRef.current;
    if (!track) return;
    const dx = e.pageX - dragStartXRef.current;
    if (Math.abs(dx) > 6) {
      dragMovedRef.current = true;
    }
    track.scrollLeft = dragScrollLeftRef.current - dx;
  }, []);

  const handleMouseUpOrLeave = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  if (!activeMember) return null;

  const activeSCode = `S${String(activeMember.id).padStart(2, "0")}`;
  const activeHex = OFFICIAL_MEMBER_COLORS[activeMember.id] ?? "#635BFF";

  return (
    <section
      id="members-lookbook"
      aria-labelledby="member-quick-strip-heading"
      className="relative py-20 sm:py-28 overflow-x-clip"
    >
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Top Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2
              id="member-quick-strip-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] leading-[1.05]"
            >
              Twenty-four, in{" "}
              <span className="font-accent text-4xl sm:text-5xl lg:text-6xl font-normal text-[#635BFF] dark:text-[#A89BFF] inline-block px-1">
                order
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#66627A] dark:text-[#A39EB8] max-w-2xl leading-relaxed">
              We are one and also twenty-four. Select any S-member to expand, or drag across S01 to S24.
            </p>
          </div>

          <Link
            href="/members"
            className="nav-draw-link inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-[#181624] dark:text-[#F6F5FA] pb-0.5 self-start md:self-auto shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
          >
            <span>All {totalMembers} Profiles</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Desktop & Tablet Unified 24-Member Scrollable Accordion Track */}
        <div
          ref={trackRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          onKeyDown={handleKeyDown}
          role="region"
          aria-label="tripleS S01 through S24 portrait filmstrip"
          className="hidden sm:flex h-115 lg:h-128 w-full gap-2 overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden select-none cursor-grab active:cursor-grabbing"
        >
          {orderedMembers.map((member, idx) => {
            const isExpanded = idx === safeActiveIndex;
            const memberHex = OFFICIAL_MEMBER_COLORS[member.id] ?? "#18181B";
            const lightBand = isLightHex(memberHex);
            const sCode = `S${String(member.id).padStart(2, "0")}`;

            if (!isExpanded) {
              return (
                <article
                  key={member.id}
                  className="group relative shrink-0 w-13 lg:w-14 hover:w-15.5 h-full overflow-hidden rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-900 transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                >
                  <ThemeImage
                    src={getMemberImageUrl(member, isDark)}
                    alt={`${sCode} ${member.name}`}
                    fill
                    draggable={false}
                    sizes="320px"
                    className="object-cover object-top origin-top scale-[1.05]"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      if (dragMovedRef.current) {
                        e.preventDefault();
                        return;
                      }
                      setActiveIndex(idx);
                    }}
                    aria-label={`Select ${sCode} ${member.name}`}
                    className="absolute inset-0 z-10 flex flex-col items-center justify-between py-4 px-1 bg-linear-to-t from-black/80 via-black/15 to-black/30 group-hover:via-black/5 transition-colors duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A89BFF]"
                  >
                    <span className="font-mono text-[10px] font-bold tracking-wider text-white/90">
                      {sCode}
                    </span>
                    <span
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 font-display text-xs font-bold tracking-tight text-white whitespace-nowrap"
                    >
                      {member.name}
                    </span>
                  </button>
                </article>
              );
            }

            return (
              <article
                key={member.id}
                className="group relative shrink-0 w-72 lg:w-80 h-full overflow-hidden rounded-2xl bg-zinc-900 shadow-xl transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              >
                <Link
                  href={`/members/${member.slug}`}
                  draggable={false}
                  onClick={(e) => {
                    if (dragMovedRef.current) {
                      e.preventDefault();
                    }
                  }}
                  aria-label={`View ${sCode} ${member.name} profile`}
                  className="block relative w-full h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#A89BFF]"
                >
                  <ThemeImage
                    src={getMemberImageUrl(member, isDark)}
                    alt={`${sCode} ${member.name} First Class Objekt portrait`}
                    fill
                    draggable={false}
                    sizes="320px"
                    className="object-cover object-top origin-top scale-[1.05] group-hover:scale-[1.07] transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                  />

                  {/* Subtle Bottom 26% Scrim — Face & Upper Portrait Stay Clear */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%] z-10 bg-linear-to-t from-black/90 via-black/45 to-transparent"
                  />

                  {/* Official MODHAUS COSMO Vertical Sideband */}
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: memberHex }}
                    className={`pointer-events-none absolute top-0 right-0 bottom-0 z-20 w-6.5 flex flex-col items-center justify-between py-4 px-0.5 select-none ${
                      lightBand ? "text-zinc-950" : "text-white"
                    }`}
                  >
                    <span className="font-mono text-[9px] font-bold tracking-tight">
                      {sCode}
                    </span>
                    <span
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 font-mono text-[9px] font-semibold uppercase tracking-[0.15em] truncate max-h-40"
                    >
                      {member.name}
                    </span>
                    <span
                      style={{ writingMode: "vertical-rl" }}
                      className="rotate-180 font-mono text-[7px] uppercase tracking-[0.2em] opacity-80"
                    >
                      COSMO
                    </span>
                  </div>

                  {/* Clean Identity Only: Stage Name + Single-Line Hangul */}
                  <div className="absolute inset-x-0 bottom-0 z-20 p-5 pr-10 flex items-baseline gap-2.5">
                    <h3 className="text-xl lg:text-2xl font-display font-black tracking-tight text-white leading-none whitespace-nowrap">
                      {member.name}
                    </h3>
                    {member.hangul ? (
                      <span className="text-sm font-medium text-white/80 shrink-0 whitespace-nowrap">
                        {member.hangul}
                      </span>
                    ) : null}
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        {/* Mobile Native Horizontal Scroll-Snap 24-Member Carousel */}
        <div
          role="region"
          aria-label="tripleS S01 through S24 mobile portrait gallery"
          className="sm:hidden flex overflow-x-auto snap-x snap-mandatory overscroll-x-contain gap-3.5 -mx-4 px-4 pb-2 no-scrollbar"
        >
          {orderedMembers.map((member) => {
            const sCode = `S${String(member.id).padStart(2, "0")}`;
            const memberHex = OFFICIAL_MEMBER_COLORS[member.id] ?? "#18181B";
            const lightBand = isLightHex(memberHex);

            return (
              <Link
                key={member.id}
                href={`/members/${member.slug}`}
                aria-label={`View ${sCode} ${member.name} profile`}
                className="group relative block w-[76vw] max-w-70 aspect-3/4 snap-center shrink-0 rounded-2xl overflow-hidden bg-zinc-900 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:focus-visible:ring-[#A89BFF]"
              >
                <ThemeImage
                  src={getMemberImageUrl(member, isDark)}
                  alt={`${sCode} ${member.name} First Class Objekt portrait`}
                  fill
                  sizes="320px"
                  className="object-cover object-top origin-top scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] z-10 bg-linear-to-t from-black/95 via-black/55 to-transparent"
                />
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: memberHex }}
                  className={`pointer-events-none absolute top-0 right-0 bottom-0 z-20 w-6 flex flex-col items-center justify-between py-3.5 px-0.5 select-none ${
                    lightBand ? "text-zinc-950" : "text-white"
                  }`}
                >
                  <span className="font-mono text-[9px] font-bold tracking-tight">
                    {sCode}
                  </span>
                  <span
                    style={{ writingMode: "vertical-rl" }}
                    className="rotate-180 font-mono text-[9px] font-semibold uppercase tracking-[0.15em] truncate max-h-35"
                  >
                    {member.name}
                  </span>
                  <span
                    style={{ writingMode: "vertical-rl" }}
                    className="rotate-180 font-mono text-[7px] uppercase tracking-[0.2em] opacity-80"
                  >
                    COSMO
                  </span>
                </div>
                <div className="absolute inset-x-0 bottom-0 z-20 p-4 pr-9 space-y-1.5">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#A89BFF] shrink-0">
                      {sCode}
                    </span>
                    <h3 className="text-lg font-display font-black tracking-tight text-white leading-none truncate">
                      {member.name}
                    </h3>
                    {member.hangul ? (
                      <span className="text-xs font-medium text-white/75 shrink-0 whitespace-nowrap">
                        {member.hangul}
                      </span>
                    ) : null}
                  </div>
                  {member.role ? (
                    <p className="text-[11px] font-mono text-zinc-300 truncate">
                      {member.role}
                    </p>
                  ) : null}
                  <span className="inline-flex items-center gap-1 pt-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/90">
                    View Profile
                    <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>

        {/* Bottom Utility Bar: Active Member Indicator + Prev/Next Controls */}
        <div className="hidden sm:flex items-center justify-between gap-4 pt-1">
          <div className="inline-flex items-center gap-2.5 font-mono text-xs text-zinc-600 dark:text-zinc-400">
            <span
              className="w-2.5 h-2.5 rounded-full border border-black/15 dark:border-white/20 shrink-0"
              style={{ backgroundColor: activeHex }}
              aria-hidden="true"
            />
            <span className="font-bold text-zinc-950 dark:text-white">
              {activeSCode}
            </span>
            <span aria-hidden="true">/</span>
            <span className="font-display font-bold text-sm text-zinc-950 dark:text-white">
              {activeMember.name}
            </span>
            {activeMember.hangul ? (
              <span lang="ko" className="text-zinc-400 dark:text-zinc-500">
                {activeMember.hangul}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Previous member"
              onClick={() => stepMember(-1)}
              style={{ touchAction: "manipulation" }}
              className="inline-flex items-center justify-center min-w-10 min-h-10 rounded-full border border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/5 hover:border-[#635BFF] dark:hover:border-[#A89BFF] active:scale-95 motion-reduce:active:scale-100 transition-[background-color,border-color,transform] duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next member"
              onClick={() => stepMember(1)}
              style={{ touchAction: "manipulation" }}
              className="inline-flex items-center justify-center min-w-10 min-h-10 rounded-full border border-zinc-300 dark:border-white/15 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/5 hover:border-[#635BFF] dark:hover:border-[#A89BFF] active:scale-95 motion-reduce:active:scale-100 transition-[background-color,border-color,transform] duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
            >
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
