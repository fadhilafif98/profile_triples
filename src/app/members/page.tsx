import type { Metadata } from "next"
import MemberGrid from "@/components/member-grid"
import Breadcrumb from "@/components/breadcrumb"

export const metadata: Metadata = {
  title: "tripleS Members Profile | The Idol of All Possibilities",
  description: "Browse the profile database for all 24 members of tripleS (트리플에스). Get details on birthdays, zodiac signs, MBTI, nationalities, and roles.",
  openGraph: {
    title: "tripleS Members Profile | The Idol of All Possibilities",
    description: "Browse the profile database for all 24 members of tripleS (트리플에스). Get details on birthdays, zodiac signs, MBTI, nationalities, and roles.",
    url: "https://profile-triples.vercel.app/members",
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
    title: "tripleS Members Profile | The Idol of All Possibilities",
    description: "Browse the profile database for all 24 members of tripleS (트리플에스).",
    images: ["https://i.imgur.com/vHqYhWc.jpeg"],
  },
}

export default function MembersPage() {
  return (
    <div className="bg-[#FCFCFE] dark:bg-[#0B0A14] text-[#181624] dark:text-[#F6F5FA] pt-20 sm:pt-24 lg:pt-28 pb-24 sm:pb-28 selection:bg-[#635BFF] selection:text-white dark:selection:bg-[#A89BFF] dark:selection:text-[#0B0A14] transition-colors min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: "Members" }]} />

        <div className="mb-8 sm:mb-10">
          <h1 className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-display font-black tracking-tight text-[#181624] dark:text-[#F6F5FA] leading-[1.05] sm:whitespace-nowrap">
            Twenty-four,{" "}
            <span className="font-accent text-4xl xs:text-5xl sm:text-6xl md:text-7xl xl:text-8xl font-normal text-[#635BFF] dark:text-[#A89BFF] inline-block px-1">
              in order
            </span>
          </h1>
          <p className="text-base sm:text-lg text-[#66627A] dark:text-[#A39EB8] mt-2 max-w-2xl leading-relaxed pt-1">
            Revealed one by one through SIGNAL since May 2022.
          </p>
        </div>

        <MemberGrid />
      </div>
    </div>
  )
}

