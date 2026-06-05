import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { matches, profiles, user } from "@/lib/db/schema"
import { and, eq, or } from "drizzle-orm"
import { getMessages, getRatingForMatch } from "@/app/actions/trading"
import { ChatClient } from "./chat-client"

interface ChatPageProps {
  params: Promise<{ matchId: string }>
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { matchId } = await params
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const matchIdNum = parseInt(matchId, 10)
  if (isNaN(matchIdNum)) redirect("/matches")

  // Get match and verify user is part of it
  const match = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.id, matchIdNum),
        or(eq(matches.user1Id, session.user.id), eq(matches.user2Id, session.user.id))
      )
    )
    .limit(1)

  if (match.length === 0) redirect("/matches")

  const currentMatch = match[0]
  const otherUserId = currentMatch.user1Id === session.user.id
    ? currentMatch.user2Id
    : currentMatch.user1Id

  // Get other user's profile
  const otherProfile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, otherUserId))
    .limit(1)

  const otherUser = await db
    .select()
    .from(user)
    .where(eq(user.id, otherUserId))
    .limit(1)

  const messagesData = await getMessages(matchIdNum)
  const existingRating = await getRatingForMatch(matchIdNum)

  return (
    <ChatClient
      match={currentMatch}
      otherProfile={otherProfile[0] || null}
      otherUser={otherUser[0] || null}
      initialMessages={messagesData}
      currentUserId={session.user.id}
      existingRating={existingRating}
    />
  )
}
