"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Search, SearchX, X } from "lucide-react"
import ThemeImage from "@/components/theme-image"
import { Member } from "@/types/member"
import { getAllMembers, getMemberColor, getMemberImageUrl } from "@/lib/members"
import { useIsDarkMode } from "@/lib/theme"

function isLightHex(hex: string): boolean {
  const clean = hex.replace("#", "")
  if (clean.length !== 6) return false
  const r = parseInt(clean.slice(0, 2), 16)
  const g = parseInt(clean.slice(2, 4), 16)
  const b = parseInt(clean.slice(4, 6), 16)
  return 0.299 * r + 0.587 * g + 0.114 * b > 165
}

const ObjektMemberCard = React.memo(
  ({ member, isDark }: { member: Member; isDark: boolean }) => {
    const memberColor = getMemberColor(member.id)
    const lightBand = isLightHex(memberColor)
    const formattedId = member.id < 10 ? `0${member.id}` : `${member.id}`
    const [hoverGifReady, setHoverGifReady] = useState(false)

    const activateHoverGif = () => {
      if (
        !hoverGifReady &&
        member.gif &&
        typeof window !== "undefined" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setHoverGifReady(true)
      }
    }

    return (
      <Link
        href={`/members/${member.slug}`}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") activateHoverGif()
        }}
        onFocus={activateHoverGif}
        aria-label={`View profile for S${formattedId} ${member.name}`}
        className="group relative block aspect-2/3 w-full rounded-2xl overflow-hidden bg-zinc-900 shadow-[0_14px_32px_-12px_rgba(24,22,36,0.18)] dark:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)] active:scale-[0.985] motion-reduce:active:scale-100 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
      >
        <ThemeImage
          src={getMemberImageUrl(member, isDark)}
          alt={`${member.name} (${member.birthName || member.name}) First Class Objekt portrait`}
          fill
          loading={member.id <= 8 ? "eager" : "lazy"}
          fetchPriority={member.id <= 4 ? "high" : undefined}
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover object-top scale-[1.03] transition-transform duration-400 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none"
        />

        {/* SIGNAL highlight GIF preview on hover */}
        {hoverGifReady && member.gif && (
          <img
            src={`https://i.giphy.com/media/v1.${member.gif}`}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 object-cover w-full h-full opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 transition-opacity duration-300 pointer-events-none motion-reduce:hidden"
            aria-hidden="true"
          />
        )}

        {/* Subtle bottom 28% scrim */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] z-10 bg-linear-to-t from-black/85 via-black/35 to-transparent"
        />

        {/* Official MODHAUS COSMO Vertical Sideband */}
        <div
          aria-hidden="true"
          style={{ backgroundColor: memberColor }}
          className={`pointer-events-none absolute top-0 right-0 bottom-0 z-20 w-6 sm:w-6.5 flex flex-col items-center justify-between py-4 px-0.5 select-none ${
            lightBand ? "text-zinc-950" : "text-white"
          }`}
        >
          <span className="font-mono text-[9px] font-bold tracking-tight">
            S{formattedId}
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

        {/* Clean Bottom-Left Identity */}
        <div className="absolute inset-x-0 bottom-0 z-20 p-4 pr-9 flex items-baseline gap-2">
          <h3 className="font-display font-black text-lg sm:text-xl tracking-tight text-white leading-none truncate">
            {member.name}
          </h3>
          {member.hangul ? (
            <span
              lang="ko"
              className="text-xs sm:text-sm font-medium text-white/75 shrink-0 whitespace-nowrap"
            >
              {member.hangul}
            </span>
          ) : null}
        </div>
      </Link>
    )
  }
)

ObjektMemberCard.displayName = "ObjektMemberCard"

export default function MemberGrid() {
  const isDark = useIsDarkMode()
  const allMembers = getAllMembers()
  const [searchQuery, setSearchQuery] = useState("")

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const filteredMembers = normalizedQuery
    ? allMembers.filter((member) => {
        const sShort = `s${member.id}`
        const sPadded = `s${member.id < 10 ? `0${member.id}` : member.id}`
        const haystack = [
          member.name,
          member.birthName,
          member.hangul,
          sShort,
          sPadded,
          member.mbti,
          ...(member.subUnits ?? []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
        return haystack.includes(normalizedQuery)
      })
    : allMembers

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Calm Minimal Search Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#181624]/8 dark:border-white/10">
        <p className="font-mono text-xs text-[#66627A] dark:text-[#A39EB8] tabular-nums">
          {normalizedQuery
            ? `${filteredMembers.length} of ${allMembers.length} Members`
            : `${allMembers.length} Members`}
        </p>

        <div className="relative w-full sm:w-64">
          <Search
            className="w-3.5 h-3.5 text-[#66627A] dark:text-[#A39EB8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, S#, MBTI..."
            aria-label="Search members"
            className="w-full h-9 pl-9 pr-8 rounded-full bg-[#F5F3FA] dark:bg-white/5 text-xs font-sans text-[#181624] dark:text-[#F6F5FA] placeholder:text-[#66627A]/70 dark:placeholder:text-[#A39EB8]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#635BFF] dark:focus-visible:outline-[#A89BFF]"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#66627A] hover:text-[#181624] dark:text-[#A39EB8] dark:hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Empty Search State or 4-Column Objekt Gallery */}
      {filteredMembers.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center gap-4">
          <SearchX
            className="w-8 h-8 text-[#66627A] dark:text-[#A39EB8]"
            aria-hidden="true"
          />
          <p className="text-sm sm:text-base text-[#66627A] dark:text-[#A39EB8]">
            No members match &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="btn-secondary"
          >
            Clear search
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7">
          {filteredMembers.map((member) => (
            <ObjektMemberCard key={member.id} member={member} isDark={isDark} />
          ))}
        </div>
      )}
    </div>
  )
}
