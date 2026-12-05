import type { Metadata } from "next"
import dynamic from "next/dynamic"
import HeroSection from "@/components/home/hero-section"
import MemberQuickStrip from "@/components/home/member-quick-strip"
import DimensionsCardStack from "@/components/home/dimensions-card-stack"
import { getAllMembers } from "@/lib/members"
import { getAllAlbums } from "@/lib/albums"
import { getAllSubUnits } from "@/lib/sub-units"

const VideoShowreelSection = dynamic(() => import("@/components/home/video-showreel-section"), { ssr: true })
const HowItWorksSection = dynamic(() => import("@/components/home/how-it-works-section"), { ssr: true })
const MusicArchiveSection = dynamic(() => import("@/components/home/music-archive-section"), { ssr: true })
const BirthdayCountdown = dynamic(() => import("@/components/birthday-countdown"), { ssr: true })

export const metadata: Metadata = {
  title: "tripleS | Fanmade Website",
  description: "Explore tripleS (트리플에스), the 24-member decentralized K-pop girl group. View member profiles, sub-units, discography, and upcoming events.",
  openGraph: {
    title: "tripleS | Fanmade Website",
    description: "Explore tripleS (트리플에스), the 24-member decentralized K-pop girl group. View member profiles, sub-units, discography, and upcoming events.",
    url: "https://profile-triples.vercel.app",
    siteName: "tripleS Profile DB",
    images: [
      {
        url: "https://i.imgur.com/vHqYhWc.jpeg",
        width: 1200,
        height: 630,
        alt: "tripleS Group Photo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "tripleS | Official Fan Directory & Profile Database",
    description: "Explore tripleS (트리플에스), the 24-member decentralized K-pop girl group.",
    images: ["https://i.imgur.com/vHqYhWc.jpeg"],
  },
}

export default function Home() {
  const membersList = getAllMembers()
  const allAlbums = getAllAlbums()
  const allSubUnits = getAllSubUnits()

  return (
    <div className="relative bg-[#FCFCFE] dark:bg-[#0B0A14] text-[#181624] dark:text-[#F6F5FA] selection:bg-[#635BFF]/20 dark:selection:bg-[#A89BFF]/30 transition-colors">
      {/* 1. Full-Viewport K-Pop Editorial Hero */}
      <HeroSection latestAlbum={allAlbums[0]} />

      {/* 2. Pinned MV Showreel & Editorial Statement */}
      <VideoShowreelSection />

      {/* 3. Full-Width 24-Member Filmstrip Lookbook */}
      <MemberQuickStrip members={membersList} />

      {/* 4. Music Archive (Unboxed Vinyl Sleeve + Spotify + Record Crate) */}
      <MusicArchiveSection albums={allAlbums} />

      {/* 5. Featured Dimensions (24-Matrix Dimension Assembler) */}
      <DimensionsCardStack subUnits={allSubUnits} members={membersList} />

      {/* 6. COSMO & Objekts (Interactive Objekt Showcase) */}
      <HowItWorksSection members={membersList} />

      {/* 7. Upcoming Birthdays */}
      <BirthdayCountdown members={membersList} />
    </div>
  )
}
