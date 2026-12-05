"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ExternalLink,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { Objekt, ObjektSide } from "@/types/objekt";
import ObjektImage from "./objekt-image";
import CosmoLogo from "./cosmo-logo";
import { getObjektCollectionSuffix } from "@/lib/objekts";
import { getAllMembers, getMemberColor } from "@/lib/members";
import { useObjektTilt } from "@/lib/objekt-tilt";
import { useDialogA11y, useSafeReducedMotion } from "@/lib/a11y";

interface ObjektModalProps {
  objekt: Objekt | null;
  variants?: Objekt[];
  onSelectVariant?: (variant: Objekt) => void;
  onClose: () => void;
}

export default function ObjektModal({
  objekt,
  variants,
  onSelectVariant,
  onClose,
}: ObjektModalProps) {
  const [activeSide, setActiveSide] = useState<ObjektSide>("front");
  const [hasFlipped, setHasFlipped] = useState(false);
  const [copied, setCopied] = useState(false);
  const [overrideVariant, setOverrideVariant] = useState<Objekt | null>(null);
  const [prevObjektId, setPrevObjektId] = useState<string | undefined>(objekt?.id);
  const modalRef = useRef<HTMLDialogElement>(null);
  const frontVideoRef = useRef<HTMLVideoElement>(null);
  const backVideoRef = useRef<HTMLVideoElement>(null);
  const shouldReduceMotion = useSafeReducedMotion();
  const { ref: tiltRef, handlers: tiltHandlers } = useObjektTilt<HTMLDivElement>({
    maxTilt: 11,
    holoOpacity: 0.28,
    allowTouch: true,
  });

  // Reset states when selected objekt changes
  if (objekt?.id !== prevObjektId) {
    setPrevObjektId(objekt?.id);
    setActiveSide("front");
    setHasFlipped(false);
    setCopied(false);
    setOverrideVariant(null);
  }

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  useDialogA11y(Boolean(objekt), modalRef, handleClose);

  useEffect(() => {
    if (shouldReduceMotion) {
      frontVideoRef.current?.pause();
      backVideoRef.current?.pause();
    }
  }, [shouldReduceMotion, objekt?.id, activeSide]);

  const activeObjekt = objekt ? (overrideVariant ?? objekt) : null;
  const hasMultipleVariants = Boolean(variants && variants.length > 1);

  // Match official member data (S-number, color, slug)
  const allMembers = getAllMembers();
  const memberData = activeObjekt
    ? allMembers.find(
        (m) =>
          m.name.toLowerCase() === activeObjekt.member.toLowerCase() ||
          (m.birthName && m.birthName.toLowerCase().includes(activeObjekt.member.toLowerCase()))
      )
    : undefined;
  const memberColor = memberData
    ? getMemberColor(memberData.id)
    : activeObjekt?.accentColor || "#7C3AED";

  const toggleFlip = () => {
    setActiveSide((prev) => {
      const next = prev === "front" ? "back" : "front";
      if (next === "back") setHasFlipped(true);
      return next;
    });
  };

  const handleSwitchVariant = (variant: Objekt) => {
    setCopied(false);
    if (onSelectVariant) {
      onSelectVariant(variant);
    } else {
      setOverrideVariant(variant);
    }
  };

  const handleCopyCode = async () => {
    if (!activeObjekt) return;
    try {
      await navigator.clipboard.writeText(
        `#${activeObjekt.collectionNo} (${activeObjekt.member} · ${activeObjekt.season})`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy collection code:", err);
    }
  };

  return (
    <AnimatePresence>
      {activeObjekt && (
      <dialog
        key="objekt-modal-root"
        ref={modalRef}
        closedby="any"
        aria-labelledby="objekt-modal-title"
        className="open:fixed open:inset-0 open:w-full open:h-dvh open:m-0 open:p-0 open:max-w-none open:max-h-none open:bg-transparent open:border-0 open:overflow-y-auto open:overscroll-contain backdrop:bg-[#080710]/88 backdrop:backdrop-blur-md backdrop:overflow-hidden backdrop:overscroll-contain focus:outline-none"
      >
        {/* Floating Viewport Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="fixed top-4 right-4 sm:top-6 sm:right-6 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white border border-white/15 backdrop-blur-md transition-colors z-50 shadow-lg cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Full-Height Scrollable Centering Wrapper */}
        <div
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose();
          }}
          className="min-h-full w-full flex items-center justify-center px-4 sm:px-6 md:px-8 pt-16 pb-8 md:py-10"
        >
          {/* Gallery Lightbox Layout: Floating 3D Photocard + Minimal Side Panel */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={
              shouldReduceMotion
                ? { duration: 0.01 }
                : { duration: 0.2, ease: [0.22, 1, 0.36, 1] }
            }
            className="relative w-full max-w-4xl lg:max-w-5xl flex flex-col md:flex-row items-center justify-center gap-6 md:gap-8 lg:gap-14 pointer-events-auto"
          >
            {/* ── Left Stage: Pure Floating 3D Photocard ── */}
            <div className="w-full md:w-auto flex flex-col items-center justify-center shrink-0 relative">
              {/* 3D Tilt + Flip Card Frame */}
              <div
                ref={tiltRef}
                {...tiltHandlers}
                className="objekt-tilt-stage group relative w-[min(260px,78vw)] sm:w-[290px] lg:w-[330px] aspect-[1/1.55] select-none touch-pan-y z-10"
              >
              {/* Primary click-to-flip button sits in 2D stage layer so it never intersects 3D faces */}
              <button
                type="button"
                onClick={toggleFlip}
                aria-pressed={activeSide === "back"}
                aria-label={`Flip ${activeObjekt.member} photocard to ${activeSide === "front" ? "back" : "front"} side`}
                title="Click photo to flip front/back"
                className="absolute inset-0 z-30 cursor-pointer rounded-2xl sm:rounded-3xl bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#0B0A14]"
              />

              {/* Pure 3D transform pivot: NO background/border here so nothing at Z=0 slices the rotating card */}
              <div className="objekt-tilt-body relative w-full h-full pointer-events-none">
                <div
                  className="w-full h-full relative transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none transform-3d"
                  style={{
                    transform: activeSide === "front" ? "rotateY(0deg)" : "rotateY(180deg)",
                  }}
                >
                  {/* Front Side */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-black/10 dark:border-white/10 shadow-xl shadow-zinc-950/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.9)] isolate"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(0deg) translateZ(1px)",
                    }}
                  >
                    {/* Member Color Top Foil Line */}
                    <div
                      className="absolute top-0 inset-x-0 h-1 z-20 shadow-sm pointer-events-none"
                      style={{ backgroundColor: memberColor }}
                      aria-hidden="true"
                    />

                    {activeObjekt.frontMedia ? (
                      <video
                        ref={frontVideoRef}
                        src={activeObjekt.frontMedia}
                        poster={activeObjekt.frontImage || activeObjekt.thumbnailImage}
                        autoPlay={!shouldReduceMotion}
                        loop={!shouldReduceMotion}
                        muted
                        playsInline
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <ObjektImage
                        season={activeObjekt.season}
                        member={activeObjekt.member}
                        slug={activeObjekt.slug}
                        side="front"
                        fallbackSrc={activeObjekt.frontImage || activeObjekt.thumbnailImage}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* Holographic Photocard Foil Overlay (active face only to preserve backface culling) */}
                    {activeSide === "front" && (
                      <div className="objekt-holo absolute inset-0 z-10" aria-hidden="true" />
                    )}

                    {/* Official COSMO Collection Code Overlay (Vertical Right Tab) */}
                    {activeObjekt.collectionNo && (
                      <div
                        className="absolute right-0 top-0 bottom-0 w-[11.2%] flex items-center justify-center pointer-events-none select-none z-10"
                        aria-hidden="true"
                      >
                        <span
                          className="font-bold text-xs sm:text-sm md:text-[15px] tracking-[0.06em] whitespace-nowrap rotate-90 leading-none select-none uppercase font-display"
                          style={{
                            color: activeObjekt.textColor || "#000000",
                          }}
                        >
                          {activeObjekt.collectionNo}
                        </span>
                      </div>
                    )}

                    {/* Motion Badge Indicator */}
                    {activeObjekt.frontMedia && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/80 border border-white/20 text-[0.6875rem] font-mono font-bold text-white uppercase tracking-wider shadow-md z-20 pointer-events-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>Motion MP4</span>
                      </div>
                    )}

                    {/* Subtle Polished Bevel Rim */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                    />
                  </div>

                  {/* Back Side (Lazy mounted on first flip; never reuses front photo if back is missing) */}
                  <div
                    className="absolute inset-0 w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0B0A14] border border-black/10 dark:border-white/10 shadow-xl shadow-zinc-950/10 dark:shadow-[0_20px_50px_rgba(0,0,0,0.9)] isolate"
                    style={{
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      transform: "rotateY(180deg) translateZ(1px)",
                    }}
                  >
                    {hasFlipped || activeSide === "back" ? (
                      activeObjekt.backMedia && activeObjekt.backMedia !== activeObjekt.frontMedia ? (
                        <video
                          ref={backVideoRef}
                          src={activeObjekt.backMedia}
                          poster={
                            activeObjekt.backImage && activeObjekt.backImage !== activeObjekt.frontImage
                              ? activeObjekt.backImage
                              : undefined
                          }
                          autoPlay={!shouldReduceMotion}
                          loop={!shouldReduceMotion}
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ObjektImage
                          season={activeObjekt.season}
                          member={activeObjekt.member}
                          slug={activeObjekt.slug}
                          side="back"
                          objektClass={activeObjekt.class}
                          accentColor={activeObjekt.backgroundColor || "#776968"}
                          fallbackSrc={
                            activeObjekt.backImage &&
                            activeObjekt.backImage !== activeObjekt.frontImage &&
                            activeObjekt.backImage !== activeObjekt.thumbnailImage
                              ? activeObjekt.backImage
                              : undefined
                          }
                          className="w-full h-full object-cover"
                        />
                      )
                    ) : (
                      <div className="w-full h-full bg-[#0B0A14]" />
                    )}

                    {/* Holographic Photocard Foil Overlay (active face only) */}
                    {activeSide === "back" && (
                      <div className="objekt-holo absolute inset-0 z-10" aria-hidden="true" />
                    )}

                    {/* Subtle Polished Bevel Rim */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),inset_0_0_0_1px_rgba(255,255,255,0.1)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Stage Controls: Front/Back Pill + Format Variant Switcher */}
            <div className="w-full flex flex-col items-center gap-2.5 pt-5 z-10">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <div className="flex items-center p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 shadow-lg">
                  <button
                    type="button"
                    onClick={() => setActiveSide("front")}
                    className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold transition-[background-color,color,box-shadow] cursor-pointer ${
                      activeSide === "front"
                        ? "bg-white text-zinc-950 shadow-sm"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Front
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHasFlipped(true);
                      setActiveSide("back");
                    }}
                    className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold transition-[background-color,color,box-shadow] cursor-pointer ${
                      activeSide === "back"
                        ? "bg-white text-zinc-950 shadow-sm"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    Back
                  </button>
                </div>

                {hasMultipleVariants && variants && (
                  <div
                    role="group"
                    aria-label="Switch edition format"
                    className="flex items-center p-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 shadow-lg"
                  >
                    {variants.map((variant) => {
                      const suffix = getObjektCollectionSuffix(variant);
                      const formatLabel =
                        variant.onOffline === "offline"
                          ? "Offline"
                          : variant.onOffline === "online"
                          ? "Online"
                          : suffix;
                      const isActive = variant.id === activeObjekt.id;
                      return (
                        <button
                          key={variant.id}
                          type="button"
                          onClick={() => handleSwitchVariant(variant)}
                          aria-pressed={isActive}
                          className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold transition-[background-color,color,box-shadow] cursor-pointer ${
                            isActive
                              ? "bg-[#A89BFF] text-[#0B0A14] shadow-sm"
                              : "text-white/70 hover:text-white"
                          }`}
                        >
                          {suffix ? `${suffix} · ${formatLabel}` : formatLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Right Stage: Unboxed Editorial Dossier ── */}
          <div className="w-full max-w-md md:w-96 lg:w-[420px] text-white space-y-6 shrink-0">
            <div className="space-y-5">
              {/* Single-line Metadata Header */}
              <div className="space-y-2.5">
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-white/60 flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-white font-semibold">
                    {activeObjekt.season}
                  </span>
                  <span aria-hidden="true">&middot;</span>
                  <span>{activeObjekt.class}</span>
                  {activeObjekt.onOffline && (
                    <>
                      <span aria-hidden="true">&middot;</span>
                      <span>{activeObjekt.onOffline}</span>
                    </>
                  )}
                </p>

                {/* Member Stage Name + Collection Number + Inline Copy */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2
                      id="objekt-modal-title"
                      className="text-3xl sm:text-4xl font-display font-black text-white tracking-tight leading-none"
                    >
                      {activeObjekt.member}
                      {memberData?.hangul && (
                        <span
                          lang="ko"
                          className="text-sm font-normal text-white/55 ml-2 font-display"
                        >
                          {memberData.hangul}
                        </span>
                      )}
                    </h2>

                    {memberData && (
                      <Link
                        href={`/members/${memberData.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-sans text-white/65 hover:text-white transition-colors mt-2 group"
                      >
                        <span>View {memberData.name}&apos;s profile</span>
                        <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>

                  <div className="inline-flex items-center gap-2 shrink-0">
                    <span className="text-lg sm:text-xl font-mono font-black text-[#A89BFF] tracking-tight tabular-nums">
                      #{activeObjekt.collectionNo}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      aria-label="Copy Objekt code"
                      title="Copy Objekt code"
                      className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-[background-color,color,transform] active:scale-95 cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Unboxed Description */}
              <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed font-sans">
                {activeObjekt.description ||
                  "Official tripleS collectible photocard on COSMO : the Gate. Collect Objekts to earn COMO and vote in Grand Gravity."}
              </p>

              {/* Compact Unboxed 3-Column Key Facts Strip */}
              <div className="grid grid-cols-3 gap-4 py-5 border-y border-white/12">
                <div className="space-y-1 min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                    Short Code
                  </p>
                  <p className="font-mono text-xs sm:text-sm font-bold text-white truncate">
                    {activeObjekt.shortCode || `#${activeObjekt.collectionNo}`}
                  </p>
                </div>

                <div className="space-y-1 min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                    COMO
                  </p>
                  <p className="font-mono text-xs sm:text-sm font-bold text-[#A89BFF] truncate">
                    {activeObjekt.comoAmount
                      ? `+${activeObjekt.comoAmount} COMO`
                      : "+1 COMO"}
                  </p>
                </div>

                <div className="space-y-1 min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                    Edition
                  </p>
                  <p className="font-mono text-xs sm:text-sm font-bold text-white capitalize truncate">
                    {activeObjekt.onOffline || activeObjekt.class}
                  </p>
                </div>
              </div>
            </div>

            {/* ── Cohesive 2-Button Action Dock ── */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href="https://bit.ly/4hQegaj"
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#A89BFF] hover:bg-[#B9AEFF] text-[#0B0A14] font-semibold py-3 px-5 text-xs font-mono transition-[background-color,transform] active:scale-[0.98]"
              >
                <CosmoLogo width={14} height={14} className="shrink-0" />
                <span>COSMO App</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-80" />
              </a>

              <a
                href={`https://apollo.cafe/objekts?member=${encodeURIComponent(
                  activeObjekt.member
                )}&season=${encodeURIComponent(activeObjekt.season)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-white/10 hover:bg-white/15 text-white border border-white/15 backdrop-blur-md font-semibold py-3 px-5 text-xs font-mono transition-[background-color,transform] active:scale-[0.98]"
              >
                <span>Apollo Cafe</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
              </a>
            </div>
          </div>
          </motion.div>
        </div>
      </dialog>
      )}
    </AnimatePresence>
  );
}
