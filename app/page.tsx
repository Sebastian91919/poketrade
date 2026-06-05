import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getProfile, getMyCards, findMatches, getMyMatches } from "@/app/actions/trading"
import { Navbar } from "@/components/navbar"
import { DashboardContent } from "@/components/dashboard-content"

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const [profile, cards, potentialMatches, activeMatches] = await Promise.all([
    getProfile(),
    getMyCards(),
    findMatches(),
    getMyMatches(),
  ])

  const haveCards = cards.filter((c) => c.listingType === "have")
  const wantCards = cards.filter((c) => c.listingType === "want")

  return (
    <div className="min-h-screen">
      <Navbar />
      <DashboardContent
        user={session.user}
        profile={profile}
        haveCards={haveCards}
        wantCards={wantCards}
        potentialMatches={potentialMatches}
        activeMatches={activeMatches}
      />
    </div>
  )
}
