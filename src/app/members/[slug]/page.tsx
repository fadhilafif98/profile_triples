import { notFound } from "next/navigation"
import { getAllMembers, getMemberBySlug, getMemberImageUrl } from "@/lib/members"
import { getLatestObjektForMember } from "@/lib/objekts"
import MemberProfileClient from "./MemberProfileClient"
import type { Metadata } from "next"

export const dynamic = "force-static"
export const revalidate = 86400

interface PageProps {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getAllMembers().map((member) => ({
    slug: member.slug,
  }))
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const member = getMemberBySlug(slug)
  if (!member) {
    return {
      title: "Member Not Found | tripleS Profile DB",
    }
  }

  const title = `${member.name} (${member.mbti}) | tripleS Member Profile`
  const description = `Explore full profile, roles, and stats for tripleS member ${member.name} (${member.representativeEmoji}). Role: ${member.role}. Nationality: ${member.nationality}.`
  const rawImageUrl = getMemberImageUrl(member)
  const fullImageUrl = rawImageUrl.startsWith("http")
    ? rawImageUrl
    : `https://profile-triples.vercel.app${rawImageUrl.startsWith("/") ? "" : "/"}${rawImageUrl}`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://profile-triples.vercel.app/members/${slug}`,
      siteName: "tripleS Profile DB",
      images: [
        {
          url: fullImageUrl,
          alt: `${member.name} Profile Photo`,
        },
      ],
      locale: "en_US",
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [fullImageUrl],
    },
  }
}

export default async function MemberProfilePage({ params }: PageProps) {
  const { slug } = await params
  const member = getMemberBySlug(slug)

  if (!member) notFound()

  const latestObjekt = await getLatestObjektForMember(member.name)

  return <MemberProfileClient slug={slug} initialLatestObjekt={latestObjekt} />
}
