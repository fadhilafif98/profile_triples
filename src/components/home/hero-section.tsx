"use client"

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type MouseEvent } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, useMotionValue, useSpring } from "motion/react"
import WavWordmark from "@/components/wav-wordmark"
import { getHeroCoverImageUrl } from "@/lib/members"
import { useIsDarkMode } from "@/lib/theme"
import type { Album } from "@/types/album"

interface HeroSectionProps {
  latestAlbum?: Album
}

export default function HeroSection({ latestAlbum }: HeroSectionProps) {
  const isDark = useIsDarkMode()
  const darkLayerRef = useRef<HTMLDivElement>(null)
  const prevDarkRef = useRef<boolean | null>(null)
  const reduceMotionRef = useRef(false)

  const parallaxX = useMotionValue(0)
  const parallaxY = useMotionValue(0)
  const smoothX = useSpring(parallaxX, { stiffness: 120, damping: 24 })
  const smoothY = useSpring(parallaxY, { stiffness: 120, damping: 24 })

  useEffect(() => {
    if (typeof window === "undefined") return
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    reduceMotionRef.current = query.matches
    const handleChange = () => {
      reduceMotionRef.current = query.matches
    }
    query.addEventListener("change", handleChange)
    return () => query.removeEventListener("change", handleChange)
  }, [])

  // Editorial focal-plane shutter reveal on theme toggle using WAAPI so it stays
  // immune to next-themes' `disableTransitionOnChange` CSS reset while keeping
  // initial SSR/hydration instant via CSS `.dark` opacity classes.
  useLayoutEffect(() => {
    if (prevDarkRef.current === null) {
      prevDarkRef.current = isDark
      return
    }
    if (prevDarkRef.current === isDark) return
    prevDarkRef.current = isDark

    const el = darkLayerRef.current
    if (!el || typeof el.animate !== "function") return

    for (const anim of el.getAnimations()) {
      anim.cancel()
    }

    if (reduceMotionRef.current) {
      el.animate(
        [{ opacity: isDark ? 0 : 1 }, { opacity: isDark ? 1 : 0 }],
        {
          duration: 160,
          easing: "ease-out",
        }
      )
      return
    }

    // Ascending editorial curtain: Light -> Dark sweeps in from bottom;
    // Dark -> Light retracts upward so both directions share one physical gesture.
    const keyframes: Keyframe[] = isDark
      ? [
          {
            opacity: 0.85,
            clipPath: "inset(100% 0% 0% 0%)",
            transform: "scale(1.035)",
          },
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            transform: "scale(1)",
          },
        ]
      : [
          {
            opacity: 1,
            clipPath: "inset(0% 0% 0% 0%)",
            transform: "scale(1)",
          },
          {
            opacity: 0.9,
            clipPath: "inset(0% 0% 100% 0%)",
            transform: "scale(1.025)",
          },
        ]

    el.animate(keyframes, {
      duration: 680,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    })
  }, [isDark])

  // Subtle spring-physics mouse movement for photographic depth (disabled on reduced motion & touch)
  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (reduceMotionRef.current || window.innerWidth < 1024) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5
    parallaxX.set(x * 12)
    parallaxY.set(y * 12)
  }

  const handleMouseLeave = () => {
    if (reduceMotionRef.current) return
    parallaxX.set(0)
    parallaxY.set(0)
  }

  return (
    <section
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-labelledby="hero-main-heading"
      className="relative h-dvh min-h-dvh w-full flex flex-col justify-end overflow-hidden select-none bg-zinc-950"
    >
      {/* Full-Viewport 24-Member Group Portrait */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothX, y: smoothY, scale: 1.02 }}
        className="absolute inset-0 z-0 origin-center"
      >
        {/* Light mode full-group portrait (LCP candidate, stays opaque underneath) */}
        <Image
          src={getHeroCoverImageUrl(false)}
          alt="tripleS 24-member full group assemble portrait"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          quality={90}
          className="object-cover brightness-[1.02] contrast-[1.04] object-[center_28%] sm:object-[center_28%] lg:object-[center_25%]"
        />

        {/* Dark mode full-group portrait (fades 0 <-> 1 on top for 100% opaque crossfade) */}
        <div
          ref={darkLayerRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none"
        >
          <Image
            src={getHeroCoverImageUrl(true)}
            alt=""
            fill
            fetchPriority="low"
            sizes="100vw"
            quality={90}
            className="object-cover brightness-[1.02] contrast-[1.04] object-[center_58%] sm:object-[center_56%] lg:object-[center_55%] scale-[1.06]"
          />
        </div>

        {/* Top Vignette: Preserves fixed navbar legibility */}
        <div className="absolute inset-x-0 top-0 h-36 sm:h-44 bg-linear-to-b from-[#0B0A14]/60 via-[#0B0A14]/20 to-transparent pointer-events-none" />

        {/* Subtle Ambient Scrim */}
        <div className="absolute inset-0 bg-[#0B0A14]/10 pointer-events-none" />

        {/* Optical Contrast Well: Keeps lower-third typography legible without hiding member styling */}
        <div className="absolute inset-x-0 bottom-0 h-[44vh] sm:h-[38vh] bg-linear-to-t from-[#0B0A14]/65 via-[#0B0A14]/20 to-transparent pointer-events-none" />
      </motion.div>

      {/* Screen Reader Group Roster Context */}
      <div className="sr-only">
        <p className="font-bold">tripleS: The Idol of All Possibilities</p>
        <p>
          24-member South Korean girl group under MODHAUS featuring Yoon SeoYeon, Jeong HyeRin, Lee JiWoo, Kim ChaeYeon, Kim YooYeon, Kim SooMin, Kim NaKyoung, Gong YuBin, Kaede, Seo DaHyun, Kotone, Kwak YeonJi, Nien, Park SoHyun, Xinyu, Mayu, Lynn, JooBin, Jeong HaYeon, Park ShiOn, Kim ChaeWon, Sullin, SeoAh, and JiYeon.
        </p>
      </div>

      {/* Lower-Third Pure K-Pop Editorial Typography */}
      <div className="relative z-10 w-full px-5 sm:px-8 md:px-12 lg:px-16 pb-6 sm:pb-12 max-w-7xl mx-auto">
        <div
          className="hero-eyebrow hero-rise mb-1.5 sm:mb-2.5"
          style={{ "--hero-delay": "80ms" } as CSSProperties}
        >
          <p className="text-xs sm:text-sm font-sans tracking-[0.14em] uppercase text-white/90 font-medium flex items-center gap-2">
            <span>The Idol of All Possibilities</span>
            <span className="text-white/40" aria-hidden="true">&bull;</span>
            <span className="font-sans font-normal tracking-normal text-white/90" lang="ko">트리플에스</span>
          </p>
        </div>

        <h1
          id="hero-main-heading"
          className="hero-main-title hero-rise text-4xl xs:text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-[6.5rem] 2xl:text-[7.5rem] font-black tracking-[-0.04em] leading-[0.9] sm:leading-[0.88] font-display text-white select-none drop-shadow-[0_4px_24px_rgba(11,10,20,0.55)]"
          style={{ "--hero-delay": "160ms" } as CSSProperties}
        >
          tripleS
        </h1>

        <div
          className="hero-rise mt-5 sm:mt-8 h-0.5 w-full bg-linear-to-r from-[#17A7FE] via-[#C084FC] via-50% to-[#FF95C8] opacity-85 rounded-full"
          style={{ "--hero-delay": "220ms" } as CSSProperties}
          aria-hidden="true"
        />

        <nav
          aria-label="Hero Dimension Quick Links"
          className="hero-bottom-bar hero-rise pt-3.5 sm:pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 text-sm font-sans text-white/90"
          style={{ "--hero-delay": "240ms" } as CSSProperties}
        >
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/members"
              className="inline-flex items-center gap-2 bg-white/95 text-[#181624] hover:bg-white rounded-full px-5 py-2.5 text-sm font-semibold shadow-lg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-[#A89BFF] focus-visible:outline-offset-2 pointer-events-auto"
            >
              <span>Meet the 24 Members</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
            <WavWordmark className="h-3.5 text-white/90 hidden sm:inline-block" />
          </div>

          {latestAlbum && (
            <Link
              href={`/albums#${latestAlbum.id}`}
              className="group inline-flex items-center gap-3 bg-white/15 hover:bg-white/20 backdrop-blur-md border border-white/25 rounded-2xl p-1.5 pr-4 transition-colors pointer-events-auto focus-visible:outline-2 focus-visible:outline-[#A89BFF] focus-visible:outline-offset-2 self-start sm:self-auto"
            >
              <div className="relative w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-[#141224]">
                <Image
                  src={latestAlbum.cover}
                  alt={latestAlbum.title}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-sans uppercase tracking-wider text-white/75 leading-tight">
                  Latest Release
                </span>
                <span className="text-xs sm:text-sm font-semibold text-white leading-tight line-clamp-1">
                  {latestAlbum.title}
                </span>
              </div>
            </Link>
          )}
        </nav>
      </div>
    </section>
  )
}
