"use client"

import { useState, useMemo, useEffect, useRef } from "react"
import Image from "next/image"
import Link from "next/link"
import { motion, AnimatePresence } from "motion/react"
import gsap from "gsap"
import {
  Search,
  SearchX,
  ArrowUpRight,
  LayoutGrid,
  LayoutList,
  ArrowRight,
  Play,
  Shuffle,
  ListMusic,
  Heart,
} from "lucide-react"
import { FaSpotify } from "@/components/brand-icons"
import Breadcrumb from "@/components/breadcrumb"
import WavWordmark from "@/components/wav-wordmark"
import AlbumRail from "@/components/album-rail"
import { albums, albumsList } from "@/lib/albums"
import { useSafeReducedMotion } from "@/lib/a11y"
import type { Album } from "@/types/album"

type CategoryFilter = "All" | "Full Group" | "Mini Album" | "Studio Album" | "Single" | "Japan"
type ViewMode = "crate" | "spreads"
type SortOrder = "newest" | "oldest"

interface CategoryOption {
  label: string
  value: CategoryFilter
}

const CATEGORIES: CategoryOption[] = [
  { label: "All Releases", value: "All" },
  { label: "Full Group (OT24)", value: "Full Group" },
  { label: "Mini Albums", value: "Mini Album" },
  { label: "Studio Albums", value: "Studio Album" },
  { label: "Singles", value: "Single" },
  { label: "Japan Dimension", value: "Japan" },
]

function getUnitLink(unit?: string): { href: string; label: string } | null {
  if (!unit) return null
  if (unit.includes("OT24") || unit.includes("S1–S10") || unit === "tripleS") {
    return { href: "/members", label: "OT24 Assembly" }
  }
  if (unit.includes("Acid Angel from Asia")) return { href: "/sub-units/acid-angel-from-asia", label: "Acid Angel from Asia" }
  if (unit.includes("+(KR)ystal Eyes")) return { href: "/sub-units/krystal-eyes", label: "+(KR)ystal Eyes" }
  if (unit.includes("ACID EYES")) return { href: "/sub-units/acid-eyes", label: "ACID EYES" }
  if (unit.includes("LOVElution")) return { href: "/sub-units/lovelution", label: "LOVElution" }
  if (unit.includes("EVOLution")) return { href: "/sub-units/evolution", label: "EVOLution" }
  if (unit.includes("NXT")) return { href: "/sub-units/nxt", label: "NXT" }
  if (unit.includes("Aria")) return { href: "/sub-units/aria", label: "Aria" }
  if (unit.includes("Glow")) return { href: "/sub-units/glow", label: "Glow" }
  if (unit.includes("Vision@ry Vision") || unit.includes("Visionary Vision")) return { href: "/sub-units/visionary-vision", label: "Visionary Vision" }
  if (unit.includes("Hatch")) return { href: "/sub-units/hatchi", label: "∞! (Hatch!)" }
  if (unit.includes("Moon")) return { href: "/sub-units/moon", label: "Moon (msnz)" }
  if (unit.includes("Sun")) return { href: "/sub-units/sun", label: "Sun (msnz)" }
  if (unit.includes("Neptune")) return { href: "/sub-units/neptune", label: "Neptune (msnz)" }
  if (unit.includes("Zenith")) return { href: "/sub-units/zenith", label: "Zenith (msnz)" }
  if (unit.includes("msnz")) return { href: "/sub-units", label: "msnz Project" }
  return null
}

function getSpotifyEmbedUrl(url: string): string {
  if (!url) return ""
  const clean = url.replace("https://open.spotify.com/", "https://open.spotify.com/embed/")
  return clean.includes("?")
    ? `${clean}&utm_source=generator&theme=0`
    : `${clean}?utm_source=generator&theme=0`
}

const POSTER_PALETTES: readonly [string, string, string, string, string, string][] = [
  ["#1A1817", "#3A312A", "#5C4D3C", "#7C6850", "#A68E78", "#C8BEB4"],
  ["#11131A", "#23293A", "#3B4664", "#586891", "#8596BE", "#B8C4DF"],
  ["#191216", "#3D1D2B", "#692B44", "#994264", "#C96D91", "#E7A8C0"],
  ["#131A17", "#23382F", "#38594B", "#527C6A", "#7DA694", "#B3CEC2"],
  ["#1C1712", "#423222", "#6E5236", "#9C774E", "#C49E72", "#E2CBB0"],
  ["#15141C", "#2E2A42", "#4B446B", "#6F6699", "#988FC2", "#C6C0E0"],
]

const BARCODE_HEIGHTS = [4, 9, 14, 7, 16, 11, 5, 13, 18, 9, 15, 6, 12, 17, 8, 14, 10, 5]

function getPosterPalette(id: string): readonly [string, string, string, string, string, string] {
  let hash = 0
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0
  }
  return POSTER_PALETTES[hash % POSTER_PALETTES.length]
}

interface AlbumPosterCardProps {
  album: Album
  catalogNo: number
  isSelected?: boolean
  priority?: boolean
  onInspect: () => void
  inspectLabel: string
  variant?: "featured" | "crate" | "spreads"
}

function AlbumPosterCard({
  album,
  catalogNo,
  isSelected = false,
  priority = false,
  onInspect,
  inspectLabel,
  variant = "crate",
}: AlbumPosterCardProps) {
  const palette = getPosterPalette(album.id)
  const imageSizes =
    variant === "featured"
      ? "(max-width: 640px) 90vw, (max-width: 1024px) 420px, 440px"
      : variant === "spreads"
        ? "(max-width: 640px) 90vw, (max-width: 1024px) 50vw, 400px"
        : "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 30vw"

  return (
    <div
      className={`group/poster flex flex-col p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#141224] text-[#181624] dark:text-[#F6F5FA] border transition-all duration-300 ${
        isSelected
          ? "border-[#635BFF] dark:border-[#A89BFF] shadow-[0_16px_40px_-14px_rgba(99,91,255,0.22)] dark:shadow-[0_16px_44px_-14px_rgba(168,155,255,0.2)]"
          : "border-[#181624]/8 dark:border-white/10 shadow-[0_8px_28px_-12px_rgba(24,22,36,0.12)] dark:shadow-[0_12px_32px_-14px_rgba(0,0,0,0.65)] hover:border-[#635BFF]/35 dark:hover:border-[#A89BFF]/35 hover:shadow-[0_14px_36px_-12px_rgba(99,91,255,0.18)]"
      }`}
    >
      {/* 1. Clean 1:1 Square Cover Art (Zero Text Overlaid) */}
      <button
        type="button"
        onClick={onInspect}
        aria-label={inspectLabel}
        className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F5F3FA] dark:bg-[#0B0A14] cursor-pointer block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
      >
        <Image
          src={album.cover}
          alt={`${album.title} album cover`}
          fill
          sizes={imageSizes}
          preload={priority}
          fetchPriority={priority ? "high" : undefined}
          loading={priority || isSelected ? "eager" : "lazy"}
          className="object-cover transition-transform duration-500 ease-out-expo group-hover/poster:scale-[1.02] motion-reduce:transition-none motion-reduce:transform-none"
        />
      </button>

      {/* 2. 6-Segment Color Palette Bar */}
      <div
        aria-hidden="true"
        className="mt-3 sm:mt-3.5 h-2.5 sm:h-3 w-full grid grid-cols-6 overflow-hidden rounded-xs"
      >
        {palette.map((hex, i) => (
          <span key={`${album.id}-swatch-${i}`} style={{ backgroundColor: hex }} />
        ))}
      </div>

      {/* 3. Title & Meta Row */}
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          {variant === "crate" ? (
            <h3 className="font-display font-black uppercase tracking-tight text-lg sm:text-xl leading-none text-[#181624] dark:text-[#F6F5FA]">
              <button
                type="button"
                onClick={onInspect}
                className="text-left block w-full uppercase truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-xs"
              >
                {album.title}
              </button>
            </h3>
          ) : (
            <button
              type="button"
              onClick={onInspect}
              className="text-left block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-xs"
            >
              <span className="block font-display font-black uppercase tracking-tight text-lg sm:text-xl leading-none text-[#181624] dark:text-[#F6F5FA] truncate">
                {album.title}
              </span>
            </button>
          )}
          <p className="mt-1 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
            {album.unit ?? "tripleS"}
          </p>
        </div>

        <div className="shrink-0 flex flex-col items-end gap-1.5">
          <span className="font-mono text-xs sm:text-sm font-semibold tabular-nums text-zinc-700 dark:text-zinc-300">
            #{String(catalogNo).padStart(2, "0")}
          </span>
          <div className="flex items-center gap-1.5 text-[#66627A] dark:text-[#A39EB8]" aria-hidden="true">
            <span className="w-4 h-4 rounded-full bg-[#635BFF] text-white dark:bg-[#A89BFF] dark:text-[#0B0A14] inline-flex items-center justify-center">
              <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
            </span>
            <Shuffle className="w-3 h-3" />
            <ListMusic className="w-3 h-3" />
            <Heart className="w-3 h-3 fill-current" />
          </div>
        </div>
      </div>

      {/* 4. Editorial Description Block */}
      <p className="mt-3 text-[11px] sm:text-xs leading-relaxed text-zinc-700 dark:text-zinc-300 line-clamp-3 min-h-13">
        {album.description}
      </p>

      {/* 5. Poster Footer Row: Spotify Barcode (Left) + 2-Line Micro-Metadata (Right) */}
      <div className="mt-4 pt-3 border-t border-zinc-300/70 dark:border-white/10 flex items-center justify-between gap-2">
        <a
          href={album.spotifyLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Listen to ${album.title} on Spotify`}
          className="inline-flex items-center gap-2 min-h-6 pointer-coarse:min-h-11 text-[#181624] dark:text-[#F6F5FA] hover:opacity-75 transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-xs py-0.5"
        >
          <FaSpotify className="w-4 h-4 shrink-0 text-[#635BFF] dark:text-[#A89BFF]" aria-hidden="true" />
          <svg
            width="68"
            height="18"
            viewBox="0 0 68 18"
            fill="currentColor"
            aria-hidden="true"
            className="h-4 w-auto"
          >
            {BARCODE_HEIGHTS.map((h, idx) => (
              <rect
                key={idx}
                x={idx * 3.8}
                y={(18 - h) / 2}
                width="2"
                height={h}
                rx="1"
              />
            ))}
          </svg>
        </a>

        <div className="font-mono text-[10px] leading-tight text-right text-zinc-600 dark:text-zinc-400 shrink-0">
          <div>{album.releaseDate}</div>
          <div className="uppercase">{album.type}</div>
        </div>
      </div>
    </div>
  )
}

export default function AlbumsClient() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>("All")
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<ViewMode>("crate")
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest")
  const shouldReduceMotion = useSafeReducedMotion()

  // Featured Hero Record (defaults to newest)
  const [featuredAlbum, setFeaturedAlbum] = useState<Album>(
    albumsList[albumsList.length - 1]
  )
  // Debounced album for Spotify iframe so rapid rail scrubbing doesn't spam reloads
  const [settledAlbum, setSettledAlbum] = useState<Album>(featuredAlbum)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSettledAlbum(featuredAlbum)
    }, 350)
    return () => window.clearTimeout(timer)
  }, [featuredAlbum])

  const featuredIndex = Math.max(
    0,
    albums.findIndex((a) => a.id === featuredAlbum.id)
  )

  // GSAP Kinetic Header Reveal
  const headerRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!headerRef.current) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gsap-title-word",
        { y: 35, opacity: 0, rotateX: -15 },
        { y: 0, opacity: 1, rotateX: 0, duration: 0.8, stagger: 0.05, ease: "power4.out" }
      )
      gsap.fromTo(
        ".gsap-subtext",
        { opacity: 0, y: 15 },
        { opacity: 1, y: 0, duration: 0.6, delay: 0.2, ease: "power3.out" }
      )
    }, headerRef)

    return () => ctx.revert()
  }, [])

  // Catalog number lookup (1..18 based on chronological debut order)
  const getCatalogNo = (id: string) => albumsList.findIndex((a) => a.id === id) + 1

  // Smoothly inspect album on the featured deck
  const inspectOnDeck = (album: Album) => {
    setFeaturedAlbum(album)
    const el = document.getElementById("featured-record-section")
    if (el) {
      el.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      })
    }
  }

  // Handle URL hash on mount or change
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.replace("#", "")
      if (hash) {
        const found = albumsList.find((a) => a.id === hash)
        if (found) {
          setFeaturedAlbum(found)
          const el = document.getElementById(hash)
          if (el) {
            const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
            el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" })
          }
        }
      }
    }
    handleHash()
    window.addEventListener("hashchange", handleHash)
    return () => window.removeEventListener("hashchange", handleHash)
  }, [])

  // Filter & Sort
  const filteredAlbums = useMemo(() => {
    const list = [...albumsList]
    if (sortOrder === "newest") {
      list.reverse()
    }

    return list.filter((album) => {
      // Category filter
      let matchCat = true
      if (selectedCategory === "Full Group") {
        matchCat = Boolean(
          album.unit?.includes("OT24") ||
          album.unit?.includes("S1–S10") ||
          album.unit === "tripleS"
        )
      } else if (selectedCategory === "Studio Album") {
        matchCat = album.type === "Studio Album"
      } else if (selectedCategory === "Mini Album") {
        matchCat = album.type === "Mini Album"
      } else if (selectedCategory === "Single") {
        matchCat = album.type === "Digital Single" || album.type === "Single Album"
      } else if (selectedCategory === "Japan") {
        matchCat = Boolean(album.type?.includes("Japanese") || album.unit?.includes("Hatch"))
      }

      // Live search filter
      const q = searchQuery.toLowerCase().trim()
      const matchQuery =
        !q ||
        album.title.toLowerCase().includes(q) ||
        (album.unit && album.unit.toLowerCase().includes(q)) ||
        (album.type && album.type.toLowerCase().includes(q)) ||
        album.description.toLowerCase().includes(q) ||
        album.releaseDate.toLowerCase().includes(q)

      return matchCat && matchQuery
    })
  }, [selectedCategory, searchQuery, sortOrder])

  const featuredUnitLink = getUnitLink(featuredAlbum.unit)
  const featuredEmbedUrl = getSpotifyEmbedUrl(settledAlbum.spotifyLink)

  return (
    <div className="bg-[#FCFCFE] dark:bg-[#0B0A14] text-[#181624] dark:text-[#F6F5FA] pt-18 sm:pt-24 lg:pt-28 pb-20 sm:pb-36 selection:bg-[#635BFF]/20 dark:selection:bg-[#A89BFF]/30 min-h-dvh transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: "Discography" }]} />

        {/* ── 1. Unboxed Editorial Header (Pure Typography & Breathing Room) ── */}
        <header ref={headerRef} className="pt-2 pb-6 sm:pb-12 border-b border-[#181624]/10 dark:border-white/10">
          <div className="space-y-3">
            <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] leading-[1.05] sm:whitespace-nowrap">
              <span className="gsap-title-word inline-block mr-2 sm:mr-3">Official</span>
              <span className="gsap-title-word font-accent text-4xl xs:text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-normal text-[#635BFF] dark:text-[#A89BFF] inline-block px-1">
                Discography
              </span>
            </h1>

            <p className="gsap-subtext text-base sm:text-lg text-[#66627A] dark:text-[#A39EB8] max-w-2xl leading-relaxed pt-1">
              The complete sonic journey of tripleS and its Dimensions, voted into existence by{" "}
              <span className="inline-flex items-baseline align-baseline text-[#635BFF] dark:text-[#A89BFF]">
                <WavWordmark className="h-[0.85em] inline-block align-baseline -mb-px" />
              </span>{" "}
              through Grand Gravity events across each era.
            </p>
          </div>
        </header>

        {/* ── 2. Featured Comeback (3D Album Rail + Editorial Details) ── */}
        <section
          id="featured-record-section"
          aria-labelledby="featured-record-title"
          className="py-8 sm:py-14 lg:py-16 border-b border-zinc-200/70 dark:border-white/10 relative scroll-mt-24 space-y-8 sm:space-y-12"
        >
          {/* Top: Interactive 3D Fanned Album Rail */}
          <AlbumRail
            albums={albums}
            activeIndex={featuredIndex}
            onActiveIndexChange={(idx) => {
              const next = albums[idx]
              if (next) setFeaturedAlbum(next)
            }}
            getCatalogNo={(album) => getCatalogNo(album.id)}
            size="compact"
            ariaLabel="Featured releases rail"
          />

          {/* Bottom: Unboxed Editorial Details & Debounced Spotify Embed */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#66627A] dark:text-[#A39EB8]">
                <span className="uppercase tracking-wider font-semibold text-[#635BFF] dark:text-[#A89BFF]">
                  Featured Release
                </span>
                <span aria-hidden="true">&bull;</span>
                <span>#{String(getCatalogNo(featuredAlbum.id)).padStart(2, "0")}</span>
                <span aria-hidden="true">&bull;</span>
                <span className="uppercase">{featuredAlbum.type}</span>
              </div>

              <h2
                id="featured-record-title"
                className="font-display font-black text-3xl sm:text-4xl lg:text-5xl tracking-[-0.04em] leading-[1.02] text-[#181624] dark:text-[#F6F5FA]"
              >
                {featuredAlbum.title}
              </h2>

              <div className="flex items-center gap-3 text-sm text-[#181624]/80 dark:text-[#F6F5FA]/80">
                {featuredUnitLink ? (
                  <Link
                    href={featuredUnitLink.href}
                    className="font-semibold text-[#635BFF] dark:text-[#A89BFF] hover:underline inline-flex items-center gap-1"
                  >
                    <span>{featuredAlbum.unit}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </Link>
                ) : (
                  <span className="font-semibold">{featuredAlbum.unit ?? "tripleS"}</span>
                )}
                <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">&bull;</span>
                <span className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  {featuredAlbum.releaseDate}
                </span>
              </div>

              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed text-pretty max-w-[52ch]">
                {featuredAlbum.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={featuredAlbum.spotifyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#635BFF] text-white dark:bg-[#A89BFF] dark:text-[#0B0A14] px-6 py-3 pointer-coarse:min-h-11 text-sm font-sans font-semibold hover:bg-[#5249F5] dark:hover:bg-[#B8ADFF] active:scale-[0.98] transition-[background-color,transform] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
                >
                  <FaSpotify className="w-4 h-4 text-white dark:text-[#0B0A14]" aria-hidden="true" />
                  <span>Stream on Spotify</span>
                  <ArrowUpRight className="btn-arrow w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById(featuredAlbum.id)
                    if (el) {
                      el.scrollIntoView({ behavior: shouldReduceMotion ? "auto" : "smooth" })
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-3 pointer-coarse:min-h-11 rounded-full bg-[#F5F3FA] hover:bg-[#EAE6F6] dark:bg-white/5 dark:hover:bg-white/10 text-xs font-sans font-medium text-[#181624] dark:text-[#F6F5FA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
                >
                  <span>Locate in Catalog</span>
                </button>
              </div>
            </div>

            {/* Right: Embedded Spotify Player */}
            {featuredEmbedUrl && (
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 bg-black shadow-md">
                  <iframe
                    src={featuredEmbedUrl}
                    width="100%"
                    height="152"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    title={`${settledAlbum.title} Spotify player`}
                    className="w-full border-0"
                  />
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── 3. Focused Filter & Search Bar (1:1 with Dimensions) ── */}
        <div className="py-4 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 border-b border-zinc-200/70 dark:border-white/10 mb-6 sm:mb-12">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.value
              return (
                <button
                  type="button"
                  key={cat.value}
                  aria-pressed={isActive}
                  onClick={() => setSelectedCategory(cat.value)}
                  className={`px-3 sm:px-3.5 py-2 pointer-coarse:min-h-11 rounded-full text-xs font-sans transition-[background-color,color] shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                    isActive
                      ? "bg-[#635BFF] text-white dark:bg-[#A89BFF] dark:text-[#0B0A14] font-semibold shadow-xs"
                      : "font-medium text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA] hover:bg-[#F5F3FA] dark:hover:bg-white/5"
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>

          {/* Right Controls: Count, Search, Sort, View Toggle */}
          <div className="flex items-center gap-2.5 sm:gap-3 w-full md:w-auto">
            <span
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="sr-only xl:not-sr-only xl:inline-block text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0 mr-1"
            >
              {filteredAlbums.length} {filteredAlbums.length === 1 ? "release" : "releases"}
            </span>
            {/* Live Search */}
            <div className="relative grow md:w-48 xl:w-52">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search album or song..."
                aria-label="Search album or song"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-10 py-2 pointer-coarse:min-h-11 rounded-full bg-[#F5F3FA] dark:bg-white/5 text-xs text-[#181624] dark:text-[#F6F5FA] placeholder-[#66627A]/70 dark:placeholder-[#A39EB8]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] font-sans transition-[box-shadow,background-color]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-7 min-w-7 pointer-coarse:min-h-11 pointer-coarse:min-w-11 inline-flex items-center justify-center rounded-full text-xs font-sans text-[#66627A] hover:text-[#181624] dark:hover:text-[#F6F5FA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
                  aria-label="Clear search"
                >
                  &times;
                </button>
              )}
            </div>

            {/* Sort Toggle */}
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))}
              className="px-3.5 py-2 pointer-coarse:min-h-11 rounded-full bg-[#F5F3FA] dark:bg-white/5 text-xs font-sans font-medium text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
              aria-label={`Sort releases: currently ${sortOrder === "newest" ? "Newest" : "Oldest"}`}
            >
              {sortOrder === "newest" ? "Newest" : "Oldest"}
            </button>

            {/* View Mode Toggle: Desktop & Tablet Only (Hidden on Mobile) */}
            <div className="hidden sm:inline-flex items-center p-1 rounded-full bg-[#F5F3FA] dark:bg-white/5 border border-[#181624]/10 dark:border-white/10 shrink-0">
              <button
                type="button"
                aria-pressed={viewMode === "crate"}
                onClick={() => setViewMode("crate")}
                aria-label="Poster grid view"
                className={`p-1.5 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                  viewMode === "crate"
                    ? "bg-white dark:bg-[#141224] text-[#181624] dark:text-[#F6F5FA] shadow-xs"
                    : "text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA]"
                }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "spreads"}
                onClick={() => setViewMode("spreads")}
                aria-label="Editorial spreads view"
                className={`p-1.5 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] ${
                  viewMode === "spreads"
                    ? "bg-white dark:bg-[#141224] text-[#181624] dark:text-[#F6F5FA] shadow-xs"
                    : "text-[#66627A] dark:text-[#A39EB8] hover:text-[#181624] dark:hover:text-[#F6F5FA]"
                }`}
              >
                <LayoutList className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* ── 4. The Complete Unboxed Discography (No Boxes, Pure Music) ── */}
        <h2 className="sr-only">Discography Catalog</h2>
        <AnimatePresence mode="popLayout">
          {filteredAlbums.length === 0 ? (
            /* Clean Empty State */
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
              className="text-center py-16 sm:py-24"
            >
              <SearchX className="w-8 h-8 text-zinc-400 mx-auto mb-3 opacity-60" aria-hidden="true" />
              <p className="text-zinc-500 dark:text-zinc-400 font-mono text-sm">
                No releases found matching &ldquo;{searchQuery}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("All")
                  setSearchQuery("")
                  setSortOrder("newest")
                }}
                className="mt-4 pointer-coarse:min-h-11 px-4 text-xs font-sans font-semibold text-[#635BFF] dark:text-[#A89BFF] underline cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-sm"
              >
                Reset filters
              </button>
            </motion.div>
          ) : viewMode === "crate" ? (
            /* ── A. Music Poster Grid (1-col mobile, 2-col tablet, 3-col desktop) ── */
            <motion.ul
              role="list"
              layout={!shouldReduceMotion}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10"
            >
              {filteredAlbums.map((album, index) => {
                const catNo = getCatalogNo(album.id)
                const isSelected = featuredAlbum.id === album.id

                return (
                  <motion.li
                    layout={!shouldReduceMotion}
                    key={album.id}
                    id={album.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.01 : 0.4,
                      delay: shouldReduceMotion ? 0 : index * 0.02,
                    }}
                    className="scroll-mt-28 w-full"
                  >
                    <article className="h-full">
                      <AlbumPosterCard
                        album={album}
                        catalogNo={catNo}
                        isSelected={isSelected}
                        onInspect={() => inspectOnDeck(album)}
                        inspectLabel={`Inspect ${album.title} on deck`}
                        variant="crate"
                      />
                    </article>
                  </motion.li>
                )
              })}
            </motion.ul>
          ) : (
            /* ── B. Unboxed Lookbook Spreads (1:1 with Dimensions) ── */
            <motion.ul
              role="list"
              layout={!shouldReduceMotion}
              className="divide-y divide-zinc-200/70 dark:divide-white/10"
            >
              {filteredAlbums.map((album, index) => {
                const catNo = getCatalogNo(album.id)
                const unitLink = getUnitLink(album.unit)
                const isEven = index % 2 === 0
                const isSelected = featuredAlbum.id === album.id

                return (
                  <motion.li
                    layout={!shouldReduceMotion}
                    key={album.id}
                    id={album.id}
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.01 : 0.4,
                      delay: shouldReduceMotion ? 0 : index * 0.02,
                    }}
                    className="py-10 sm:py-16 lg:py-20 first:pt-4 last:pb-12 scroll-mt-28"
                  >
                    <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-12 lg:gap-16 items-center">
                      {/* Column 1: Album Poster Card */}
                      <div className={`lg:col-span-5 ${isEven ? "lg:order-1" : "lg:order-2"}`}>
                        <div className="w-full max-w-sm sm:max-w-md mx-auto">
                          <AlbumPosterCard
                            album={album}
                            catalogNo={catNo}
                            isSelected={isSelected}
                            onInspect={() => inspectOnDeck(album)}
                            inspectLabel={`Inspect ${album.title} on deck`}
                            variant="spreads"
                          />
                        </div>
                      </div>

                      {/* Column 2: Unboxed Typography & Lore */}
                      <div className={`lg:col-span-7 space-y-4 ${isEven ? "lg:order-2" : "lg:order-1"}`}>
                        {/* Kicker */}
                        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-[#66627A] dark:text-[#A39EB8]">
                          <span className="font-display font-black text-sm text-[#635BFF] dark:text-[#A89BFF]">
                            #{String(catNo).padStart(2, "0")}
                          </span>
                          <span className="text-[#181624]/20 dark:text-white/20" aria-hidden="true">&bull;</span>
                          <span className="uppercase tracking-wider font-semibold text-[#181624]/80 dark:text-[#F6F5FA]/80">
                            {album.releaseDate}
                          </span>
                          <span className="text-[#181624]/20 dark:text-white/20" aria-hidden="true">&bull;</span>
                          <span className="text-[#66627A] dark:text-[#A39EB8] uppercase tracking-wider">{album.type}</span>

                          {isSelected && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#635BFF] text-white dark:bg-[#A89BFF] dark:text-[#0B0A14] font-sans text-[11px] font-semibold shrink-0 ml-auto">
                              <span className="w-1.5 h-1.5 rounded-full bg-white dark:bg-[#0B0A14] animate-pulse motion-reduce:animate-none" aria-hidden="true" />
                              On Deck
                            </span>
                          )}
                        </div>

                        {/* Title */}
                        <div>
                          <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] text-balance leading-snug">
                            <button
                              type="button"
                              onClick={() => inspectOnDeck(album)}
                              className="text-left hover:opacity-80 transition-opacity cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF] rounded-sm"
                            >
                              {album.title}
                            </button>
                          </h3>
                          <div className="flex items-center gap-2 text-xs font-mono mt-2">
                            <span className="text-[#66627A] dark:text-[#A39EB8]">Unit:</span>
                            {unitLink ? (
                              <Link
                                href={unitLink.href}
                                className="font-semibold text-[#635BFF] dark:text-[#A89BFF] hover:underline underline-offset-2 inline-flex items-center gap-1"
                              >
                                <span>{album.unit}</span>
                                <ArrowRight className="w-3 h-3" aria-hidden="true" />
                              </Link>
                            ) : (
                              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                                {album.unit ?? "tripleS"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Description Lore */}
                        <p className="text-zinc-600 dark:text-zinc-300 text-sm sm:text-base leading-relaxed text-pretty max-w-xl">
                          {album.description}
                        </p>

                        {/* Actions */}
                        <div className="pt-2 flex flex-wrap items-center gap-3">
                          <a
                            href={album.spotifyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#635BFF] text-white dark:bg-[#A89BFF] dark:text-[#0B0A14] px-5 py-2.5 pointer-coarse:min-h-11 text-xs font-sans font-semibold hover:bg-[#5249F5] dark:hover:bg-[#B8ADFF] transition-colors shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
                          >
                            <FaSpotify className="w-4 h-4 text-white dark:text-[#0B0A14]" aria-hidden="true" />
                            <span>Stream on Spotify</span>
                            <span className="sr-only"> {album.title}</span>
                            <ArrowUpRight className="btn-arrow w-3.5 h-3.5" aria-hidden="true" />
                          </a>

                          <button
                            type="button"
                            onClick={() => inspectOnDeck(album)}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 pointer-coarse:min-h-11 rounded-full bg-[#F5F3FA] hover:bg-[#EAE6F6] dark:bg-white/5 dark:hover:bg-white/10 text-xs font-sans font-medium text-[#181624] dark:text-[#F6F5FA] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
                          >
                            <span>Inspect on Deck</span>
                            <span className="sr-only"> {album.title}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  </motion.li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
