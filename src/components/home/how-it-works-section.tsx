"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers, RotateCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import ObjektBackCard from "@/components/objekt-back-card";
import ThemeImage from "@/components/theme-image";
import WavWordmark from "@/components/wav-wordmark";
import { OFFICIAL_MEMBER_COLORS, getMemberImageUrl } from "@/lib/members";
import { useSafeReducedMotion } from "@/lib/a11y";
import { useIsDarkMode } from "@/lib/theme";
import type { Member } from "@/types/member";

interface HowItWorksSectionProps {
  members: Member[];
}

interface EcosystemTab {
  id: "collect" | "como" | "gravity";
  label: string;
  headline: string;
  description: string;
}

const ECOSYSTEM_TABS: EcosystemTab[] = [
  {
    id: "collect",
    label: "Collect Objekts",
    headline: "Physical & digital photocards.",
    description:
      "Every First Class Objekt pairs a member portrait with its official MODHAUS color band and unique serial.",
  },
  {
    id: "como",
    label: "Earn COMO",
    headline: "Each Objekt mints COMO.",
    description:
      "Scanning or holding Objekts on COSMO generates COMO voting tokens tied to your collection.",
  },
  {
    id: "gravity",
    label: "Vote in Gravity",
    headline: "WAV assemble every Dimension.",
    description:
      "Spend COMO in Gravity polls to decide sub-unit lineups, title tracks, and seasonal concepts.",
  },
];

const FEATURED_OBJEKT_IDS = [1, 5, 14, 16, 24];

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
}

export default function HowItWorksSection({ members }: HowItWorksSectionProps) {
  const isDark = useIsDarkMode();
  const reduceMotion = useSafeReducedMotion();

  const byId = new Map(members.map((m) => [m.id, m]));
  const picked = FEATURED_OBJEKT_IDS.map((id) => byId.get(id)).filter(
    (m): m is Member => Boolean(m)
  );
  const showcaseMembers =
    picked.length >= 5
      ? picked.slice(0, 5)
      : members.toSorted((a, b) => a.id - b.id).slice(0, 5);

  const [focusedIdx, setFocusedIdx] = useState(2);
  const [isFlipped, setIsFlipped] = useState(false);
  const [activeTab, setActiveTab] = useState<EcosystemTab["id"]>("collect");

  if (showcaseMembers.length === 0) return null;

  const safeFocusedIdx = Math.min(focusedIdx, showcaseMembers.length - 1);
  const activeObjekt = showcaseMembers[safeFocusedIdx];
  const currentTab =
    ECOSYSTEM_TABS.find((t) => t.id === activeTab) ?? ECOSYSTEM_TABS[0];

  const handleTabSelect = (tabId: EcosystemTab["id"]) => {
    setActiveTab(tabId);
    if (tabId === "collect") {
      setIsFlipped(false);
    } else if (tabId === "como") {
      setIsFlipped(true);
    } else if (tabId === "gravity") {
      setIsFlipped(false);
      setFocusedIdx((prev) => (prev + 1) % showcaseMembers.length);
    }
  };

  return (
    <section
      id="how-it-works"
      aria-labelledby="lookbook-heading"
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-x-clip"
    >
      <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-12 items-center">
        {/* Left Column (7 Cols): Interactive Fanned First Class Objekt Showcase */}
        <div className="lg:col-span-7 flex flex-col items-center gap-6">
          <div
            className="relative w-full h-96 sm:h-112 flex items-center justify-center"
            style={{ perspective: "1200px" }}
          >
            {showcaseMembers.map((member, idx) => {
              const offset = idx - safeFocusedIdx;
              const isFocused = idx === safeFocusedIdx;
              const sCode = `S${String(member.id).padStart(2, "0")}`;
              const memberHex = OFFICIAL_MEMBER_COLORS[member.id] ?? "#635BFF";
              const lightBand = isLightHex(memberHex);

              const translateX = offset * 48;
              const translateY = Math.abs(offset) * 10;
              const rotate = offset * 6;
              const scale = isFocused ? 1 : Math.max(0.84, 1 - Math.abs(offset) * 0.06);
              const zIndex = showcaseMembers.length - Math.abs(offset);

              return (
                <motion.div
                  key={member.id}
                  initial={false}
                  animate={
                    reduceMotion
                      ? {
                          x: translateX,
                          y: translateY,
                          scale,
                          opacity: isFocused ? 1 : 0.78,
                        }
                      : {
                          x: translateX,
                          y: translateY,
                          rotate,
                          scale,
                          opacity: isFocused ? 1 : 0.85,
                        }
                  }
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 260, damping: 26 }
                  }
                  style={{ zIndex }}
                  className="absolute w-52 sm:w-60 aspect-2/3"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (isFocused) {
                        setIsFlipped((prev) => !prev);
                      } else {
                        setFocusedIdx(idx);
                        setIsFlipped(false);
                      }
                    }}
                    aria-label={
                      isFocused
                        ? `Flip ${sCode} ${member.name} Objekt card`
                        : `Focus ${sCode} ${member.name} Objekt card`
                    }
                    className="group relative w-full h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] cursor-pointer"
                    style={{ perspective: "1000px" }}
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        rotateY: isFocused && isFlipped && !reduceMotion ? 180 : 0,
                      }}
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 220, damping: 24 }
                      }
                      style={{ transformStyle: "preserve-3d" }}
                      className="relative w-full h-full rounded-2xl shadow-[0_24px_48px_-14px_rgba(24,22,36,0.22)] dark:shadow-[0_28px_56px_-16px_rgba(0,0,0,0.85)]"
                    >
                      {/* Front Face: Official Portrait + COSMO Sideband */}
                      <div
                        style={{ backfaceVisibility: "hidden" }}
                        className={`absolute inset-0 rounded-2xl overflow-hidden bg-zinc-900 ${
                          isFocused && isFlipped && reduceMotion ? "hidden" : ""
                        }`}
                      >
                        <ThemeImage
                          src={getMemberImageUrl(member, isDark)}
                          alt={`${sCode} ${member.name} First Class Objekt`}
                          fill
                          sizes="240px"
                          className="object-cover object-top scale-[1.04]"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-linear-to-t from-black/85 via-black/35 to-transparent"
                        />
                        <div
                          aria-hidden="true"
                          style={{ backgroundColor: memberHex }}
                          className={`pointer-events-none absolute top-0 right-0 bottom-0 w-6 flex flex-col items-center justify-between py-3.5 px-0.5 select-none ${
                            lightBand ? "text-zinc-950" : "text-white"
                          }`}
                        >
                          <span className="font-mono text-[8px] font-bold tracking-tight">
                            {sCode}
                          </span>
                          <span
                            style={{ writingMode: "vertical-rl" }}
                            className="rotate-180 font-mono text-[8px] font-semibold uppercase tracking-[0.15em] truncate max-h-32"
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
                        <div className="absolute inset-x-0 bottom-0 p-4 pr-8 text-left">
                          <p className="font-display font-black text-lg text-white leading-none">
                            {member.name}
                          </p>
                        </div>
                      </div>

                      {/* Back Face: Authentic MODHAUS Physical Objekt Reverse */}
                      <div
                        style={{
                          backfaceVisibility: "hidden",
                          transform: reduceMotion ? undefined : "rotateY(180deg)",
                        }}
                        className={`absolute inset-0 rounded-2xl overflow-hidden ${
                          isFocused && isFlipped && reduceMotion
                            ? ""
                            : reduceMotion
                              ? "hidden"
                              : ""
                        }`}
                      >
                        <ObjektBackCard
                          member={member.name}
                          objektClass="First"
                          season="Divine02"
                          backgroundColor={memberHex}
                          compact
                        />
                      </div>
                    </motion.div>
                  </button>
                </motion.div>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFlipped((prev) => !prev)}
              className="btn-secondary inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.14em]"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {isFlipped ? "Show Front" : "Flip"} {activeObjekt.name}
              </span>
            </button>
          </div>
        </div>

        {/* Right Column (5 Cols): Interactive COSMO Ecosystem Narrative */}
        <div className="lg:col-span-5 space-y-7">
          <div className="space-y-3">
            <h2
              id="lookbook-heading"
              className="text-3xl sm:text-4xl lg:text-5xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] leading-[1.05]"
            >
              COSMO &amp;{" "}
              <span className="font-accent font-normal text-4xl sm:text-5xl lg:text-6xl text-[#635BFF] dark:text-[#A89BFF] inline-block px-1">
                Objekts
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#66627A] dark:text-[#A39EB8] leading-relaxed max-w-[44ch]">
              Every Dimension begins on
              <WavWordmark
                alt="COSMO"
                className="h-[0.82em] mx-1.5 text-[#635BFF] dark:text-[#A89BFF] align-baseline"
              />
              through fan-powered Gravity.
            </p>
          </div>

          {/* 3 Interactive Pill Tabs */}
          <div className="space-y-4">
            <div
              role="tablist"
              aria-label="COSMO and Objekt lifecycle"
              className="flex flex-wrap gap-2"
            >
              {ECOSYSTEM_TABS.map((tab) => {
                const isSelected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => handleTabSelect(tab.id)}
                    className={`px-3.5 py-2 rounded-full text-xs font-mono uppercase tracking-[0.12em] transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                      isSelected
                        ? "tab-pill-active"
                        : "tab-pill-inactive border border-zinc-200 dark:border-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role="tabpanel"
              className="min-h-24 rounded-2xl bg-[#F5F3FA]/80 dark:bg-[#141224]/80 border border-zinc-200/80 dark:border-white/10 p-5"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={currentTab.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.18,
                    ease: [0.23, 1, 0.32, 1],
                  }}
                  className="space-y-1.5"
                >
                  <h3 className="text-base font-display font-bold tracking-tight text-zinc-950 dark:text-white">
                    {currentTab.headline}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {currentTab.description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link href="/objekts" className="btn-primary btn-magnetic">
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Open Objekts Vault</span>
              <ArrowUpRight className="w-4 h-4 btn-arrow" aria-hidden="true" />
            </Link>
            <Link
              href="/about"
              className="nav-draw-link font-sans text-sm font-medium text-[#66627A] dark:text-[#A39EB8] hover:text-[#635BFF] dark:hover:text-[#A89BFF] transition-colors duration-200"
            >
              How COSMO works
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
