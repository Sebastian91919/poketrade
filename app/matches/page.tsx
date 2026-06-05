import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getMyMatches, getProfile } from "@/app/actions/trading"
import { MyMatchesClient } from "./my-matches-client"

export default async function MatchesPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const profile = await getProfile()
  if (!profile) redirect("/profile/setup")

  const matches = await getMyMatches()

  return <MyMatchesClient matches={matches} currentUserId={session.user.id} />
}
