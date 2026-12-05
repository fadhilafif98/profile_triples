"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import AlbumRail from "@/components/album-rail";
import { albumsList } from "@/lib/albums";
import { useSafeReducedMotion } from "@/lib/a11y";
import type { Album } from "@/types/album";

interface MusicArchiveSectionProps {
  albums: Album[];
}

export function MusicArchiveSection({ albums }: MusicArchiveSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useSafeReducedMotion();

  if (!albums || albums.length === 0) return null;

  const activeAlbum = albums[activeIndex] ?? albums[0];
  const getCatalogNo = (album: Album) => {
    const idx = albumsList.findIndex((a) => a.id === album.id);
    return idx >= 0 ? idx + 1 : 1;
  };
  const catalogNo = getCatalogNo(activeAlbum);

  return (
    <section
      id="music-archive"
      aria-labelledby="music-archive-heading"
      className="relative flex flex-col justify-between max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 gap-8 lg:gap-10 overflow-x-clip"
    >
      {/* Centered Editorial Header */}
      <div className="flex flex-col items-center text-center gap-2.5 max-w-2xl mx-auto">
        <h2
          id="music-archive-heading"
          className="text-3xl sm:text-4xl lg:text-5xl font-display font-black tracking-tight text-zinc-950 dark:text-white leading-[1.05]"
        >
          Music Archive
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          Full-group and Dimension discography, newest first.
        </p>
        <Link
          href="/albums"
          className="nav-draw-link inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-zinc-950 dark:text-zinc-200 pb-0.5 mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
        >
          All {albums.length} Releases
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>

      {/* Middle: 3D Fanned Album Rail */}
      <div className="my-auto py-2">
        <AlbumRail
          albums={albums}
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          getCatalogNo={getCatalogNo}
          size="default"
          ariaLabel="tripleS discography rail"
        />
      </div>

      {/* Bottom: Editorial Details & CTA */}
      <motion.div
        key={activeAlbum.id}
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.18,
          ease: [0.23, 1, 0.32, 1],
        }}
        className="flex flex-col items-center text-center gap-3 sm:gap-4 max-w-2xl mx-auto pb-2"
      >
        <p className="font-mono text-xs uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
          <span className="text-[#635BFF] dark:text-[#A89BFF] font-semibold">
            #{String(catalogNo).padStart(2, "0")}
          </span>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-950 dark:text-zinc-200 font-medium">
            {activeAlbum.unit ?? "tripleS"}
          </span>
          <span aria-hidden="true">/</span>
          <span>{activeAlbum.type}</span>
          <span aria-hidden="true">/</span>
          <span className="tabular-nums">{activeAlbum.releaseDate}</span>
        </p>

        <h3 className="text-2xl sm:text-4xl lg:text-[2.75rem] font-display font-black tracking-tight text-zinc-950 dark:text-white leading-[1.06]">
          {activeAlbum.title}
        </h3>

        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed line-clamp-2">
          {activeAlbum.description}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5 pt-1">
          <Link
            href={`/albums#${activeAlbum.id}`}
            className="btn-primary btn-magnetic inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-mono uppercase tracking-[0.15em]"
          >
            Inspect Release
            <ArrowUpRight className="btn-arrow w-3.5 h-3.5" aria-hidden="true" />
          </Link>

          {activeAlbum.spotifyLink && (
            <a
              href={activeAlbum.spotifyLink}
              target="_blank"
              rel="noopener noreferrer"
              className="nav-draw-link inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-[0.16em] text-zinc-950 dark:text-zinc-200 pb-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#635BFF] dark:focus-visible:ring-[#A89BFF]"
            >
              Stream on Spotify
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </motion.div>
    </section>
  );
}

export default MusicArchiveSection;
