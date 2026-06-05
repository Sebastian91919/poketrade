import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getMyMatches, getProfile } from "@/app/actions/trading"
import { ChatsClient } from "./chats-client"

export default async function ChatsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const profile = await getProfile()
  if (!profile) redirect("/profile/setup")

  const allMatches = await getMyMatches()
  
  // Filter to only show matches with active conversations (accepted or have messages)
  const activeChats = allMatches.filter(
    ({ match }) => match.status === "accepted" || match.status === "pending" || match.status === "completed"
  )

  return <ChatsClient chats={activeChats} currentUserId={session.user.id} />
}
