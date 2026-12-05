"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { motion } from "motion/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { useSafeReducedMotion } from "@/lib/a11y"
import type { Album } from "@/types/album"

export interface AlbumRailProps {
  albums: Album[]
  activeIndex: number
  onActiveIndexChange: (index: number) => void
  getCatalogNo?: (album: Album, index: number) => number
  size?: "default" | "compact"
  ariaLabel?: string
}

function getCircularOffset(index: number, activeIndex: number, length: number): number {
  let d = index - activeIndex
  const half = length / 2
  if (d > half) d -= length
  if (d < -half) d += length
  return d
}

export function AlbumRail({
  albums,
  activeIndex,
  onActiveIndexChange,
  size = "default",
  ariaLabel = "Album rail",
}: AlbumRailProps) {
  const shouldReduceMotion = useSafeReducedMotion()
  const [spinningAlbumId, setSpinningAlbumId] = useState<string | null>(null)
  const lastWheelRef = useRef(0)

  const pointerRef = useRef({
    down: false,
    startX: 0,
    startY: 0,
    lockedAxis: null as "x" | "y" | null,
    dragged: false,
  })

  const count = albums.length
  if (count === 0) return null

  const safeActive = ((activeIndex % count) + count) % count
  const activeAlbum = albums[safeActive]
  const isSpinning = spinningAlbumId === activeAlbum.id
  const toggleSpin = () =>
    setSpinningAlbumId((prev) => (prev === activeAlbum.id ? null : activeAlbum.id))

  const step = (delta: number) => {
    onActiveIndexChange((safeActive + delta + count) % count)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault()
      step(-1)
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      step(1)
    } else if (e.key === "Enter" || e.key === " ") {
      // Only toggle spin if focus is on the rail stage itself, not a child button
      if (e.target === e.currentTarget) {
        e.preventDefault()
        toggleSpin()
      }
    }
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    // Only handle horizontal trackpad gestures; never hijack vertical page scroll
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 20) return
    e.preventDefault()
    const now = Date.now()
    if (now - lastWheelRef.current < 280) return
    lastWheelRef.current = now
    step(e.deltaX > 0 ? 1 : -1)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    pointerRef.current = {
      down: true,
      startX: e.clientX,
      startY: e.clientY,
      lockedAxis: null,
      dragged: false,
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerRef.current
    if (!state.down) return

    const dx = e.clientX - state.startX
    const dy = e.clientY - state.startY

    if (!state.lockedAxis) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
      state.lockedAxis = Math.abs(dx) >= Math.abs(dy) ? "x" : "y"
    }

    if (state.lockedAxis !== "x") return

    state.dragged = true
    if (Math.abs(dx) >= 48) {
      step(dx < 0 ? 1 : -1)
      state.startX = e.clientX
      state.startY = e.clientY
    }
  }

  const endPointer = () => {
    const state = pointerRef.current
    state.down = false
    state.lockedAxis = null
    if (state.dragged) {
      window.setTimeout(() => {
        pointerRef.current.dragged = false
      }, 0)
    }
  }

  const isCompact = size === "compact"
  const stageHeightClass = isCompact
    ? "h-60 sm:h-68 lg:h-74"
    : "h-68 sm:h-80 lg:h-88"
  const sleeveWidthClass = isCompact
    ? "w-44 sm:w-52 lg:w-56"
    : "w-52 sm:w-60 lg:w-68"
  const baseSpread = isCompact ? 132 : 156
  const stackFactor = isCompact ? 18 : 22

  return (
    <div className="w-full select-none">
      {/* 3D Fanned Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={endPointer}
        className={`relative w-full ${stageHeightClass} flex items-center justify-center overflow-visible touch-pan-y cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-2xl`}
        style={{ perspective: "1200px" }}
      >
        {albums.map((album, idx) => {
          const d = getCircularOffset(idx, safeActive, count)
          const abs = Math.abs(d)
          if (abs > 3) return null

          const sign = Math.sign(d)
          const isFocused = d === 0

          const responsiveVisibility =
            abs === 2 ? "hidden sm:block" : abs === 3 ? "hidden lg:block" : "block"

          const x = shouldReduceMotion
            ? d * (baseSpread * 0.85)
            : isFocused
              ? 0
              : sign * (baseSpread * abs - stackFactor * (abs - 1) * abs)
          const y = shouldReduceMotion || isFocused ? 0 : abs * 6
          const scale = shouldReduceMotion
            ? isFocused
              ? 1
              : 0.84
            : isFocused
              ? 1
              : Math.max(0.68, 1 - abs * 0.11)
          const rotateY = shouldReduceMotion || isFocused
            ? 0
            : -sign * Math.min(26, 16 + (abs - 1) * 5)
          const rotateZ = shouldReduceMotion || isFocused ? 0 : sign * (4.5 * abs)
          const opacity = shouldReduceMotion
            ? isFocused
              ? 1
              : 0.45
            : isFocused
              ? 1
              : Math.max(0.32, 1 - abs * 0.22)
          const zIndex = 30 - abs * 5

          return (
            <motion.div
              key={album.id}
              style={{ zIndex, transformStyle: "preserve-3d" }}
              initial={false}
              animate={{ x, y, scale, rotateY, rotateZ, opacity }}
              whileHover={
                !isFocused && !shouldReduceMotion
                  ? { opacity: Math.min(0.95, opacity + 0.25), y: y - 6 }
                  : undefined
              }
              transition={
                shouldReduceMotion
                  ? { duration: 0.15 }
                  : { type: "spring", stiffness: 280, damping: 28, mass: 0.9 }
              }
              className={`absolute ${sleeveWidthClass} ${responsiveVisibility}`}
            >
              <button
                type="button"
                aria-label={
                  isFocused
                    ? `${album.title} — ${isSpinning ? "tuck vinyl back in" : "slide out and spin vinyl"}`
                    : `Focus ${album.title}`
                }
                aria-pressed={isFocused ? isSpinning : undefined}
                draggable={false}
                onClick={() => {
                  if (pointerRef.current.dragged) return
                  if (isFocused) {
                    toggleSpin()
                  } else {
                    onActiveIndexChange(idx)
                  }
                }}
                className={`relative w-full aspect-square block text-left rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                  isFocused ? "group/focused cursor-pointer" : "cursor-pointer"
                }`}
              >
                {/* Tucked / Spinning Vinyl Disc (focused sleeve only) */}
                {isFocused && (
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-[4%] right-0 w-[92%] h-[92%] transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${
                      isSpinning
                        ? "translate-x-[42%] sm:translate-x-[50%]"
                        : "translate-x-[16%] group-hover/focused:translate-x-[34%]"
                    }`}
                  >
                    <div
                      className={`relative w-full h-full rounded-full shadow-[0_20px_40px_-14px_rgba(9,9,11,0.55)] flex items-center justify-center ${
                        isSpinning ? "album-vinyl-spinning" : ""
                      }`}
                      style={{
                        background:
                          "radial-gradient(circle, #18181B 0%, #09090B 68%, #141418 100%)",
                      }}
                    >
                      <div className="absolute inset-[12%] rounded-full border border-white/8" />
                      <div className="absolute inset-[22%] rounded-full border border-white/5" />
                      <div className="relative w-[34%] h-[34%] rounded-full overflow-hidden ring-2 ring-black/70">
                        <Image
                          src={album.cover}
                          alt=""
                          fill
                          sizes="120px"
                          className="object-cover"
                        />
                        <span className="absolute inset-0 m-auto w-2.5 h-2.5 rounded-full bg-[#09090B] ring-1 ring-white/25" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Square Album Jacket Sleeve */}
                <div
                  className={`relative z-10 w-full h-full rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 ${
                    isFocused
                      ? "shadow-[0_24px_48px_-18px_rgba(9,9,11,0.48)] dark:shadow-[0_28px_56px_-16px_rgba(0,0,0,0.88)] ring-1 ring-black/8 dark:ring-white/12"
                      : "shadow-[0_14px_28px_-14px_rgba(9,9,11,0.35)] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.75)]"
                  }`}
                >
                  <Image
                    src={album.cover}
                    alt={`${album.title} album cover`}
                    fill
                    sizes={isCompact ? "(max-width: 640px) 176px, 224px" : "(max-width: 640px) 208px, 272px"}
                    priority={isFocused}
                    draggable={false}
                    className="object-cover pointer-events-none"
                  />
                </div>
              </button>
            </motion.div>
          )
        })}
      </div>

      {/* Compact Rail HUD Controls */}
      <div className="mt-4 flex items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous release"
          className="w-9 h-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11 rounded-full inline-flex items-center justify-center border border-[#181624]/10 dark:border-white/10 bg-white dark:bg-[#141224] text-[#181624] dark:text-[#F6F5FA] hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        <span className="font-mono text-xs tabular-nums text-[#66627A] dark:text-[#A39EB8] px-2">
          {String(safeActive + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next release"
          className="w-9 h-9 pointer-coarse:min-h-11 pointer-coarse:min-w-11 rounded-full inline-flex items-center justify-center border border-[#181624]/10 dark:border-white/10 bg-white dark:bg-[#141224] text-[#181624] dark:text-[#F6F5FA] hover:border-[#635BFF]/40 dark:hover:border-[#A89BFF]/40 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

export default AlbumRail
