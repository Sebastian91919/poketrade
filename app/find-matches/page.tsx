import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { findMatches, getProfile } from "@/app/actions/trading"
import { MatchesClient } from "./matches-client"

export default async function FindMatchesPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const profile = await getProfile()
  if (!profile) redirect("/profile/setup")

  const matches = await findMatches()

  return <MatchesClient initialMatches={matches} />
}
