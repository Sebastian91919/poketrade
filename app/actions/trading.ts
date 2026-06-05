"use server"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { profiles, cardListings, matches, messages, ratings, user } from "@/lib/db/schema"
import { and, eq, or, desc, inArray, sql, ne } from "drizzle-orm"
import { headers } from "next/headers"
import { revalidatePath } from "next/cache"

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error("Unauthorized")
  return session.user.id
}

// Profile actions
export async function getProfile() {
  const userId = await getUserId()
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1)
  return profile[0] || null
}

export async function createProfile(data: { username: string; bio?: string; location?: string }) {
  const userId = await getUserId()
  const existing = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, userId))
    .limit(1)
  
  if (existing.length > 0) {
    await db
      .update(profiles)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(profiles.userId, userId))
  } else {
    await db.insert(profiles).values({ userId, ...data })
  }
  revalidatePath("/")
  revalidatePath("/profile")
}

export async function getProfileByUserId(targetUserId: string) {
  const profile = await db
    .select()
    .from(profiles)
    .where(eq(profiles.userId, targetUserId))
    .limit(1)
  return profile[0] || null
}

// Card listing actions
export async function getMyCards() {
  const userId = await getUserId()
  return db
    .select()
    .from(cardListings)
    .where(eq(cardListings.userId, userId))
    .orderBy(desc(cardListings.createdAt))
}

export async function addCard(data: {
  cardId: string
  cardName: string
  cardImage: string
  cardSet?: string
  cardRarity?: string
  listingType: "have" | "want"
  condition?: string
  notes?: string
}) {
  const userId = await getUserId()
  await db.insert(cardListings).values({ userId, ...data })
  revalidatePath("/cards")
  revalidatePath("/")
}

export async function removeCard(cardListingId: number) {
  const userId = await getUserId()
  await db
    .delete(cardListings)
    .where(and(eq(cardListings.id, cardListingId), eq(cardListings.userId, userId)))
  revalidatePath("/cards")
  revalidatePath("/")
}

// Matching actions
export async function findMatches() {
  const userId = await getUserId()
  
  // Get my want list and have list
  const myWants = await db
    .select()
    .from(cardListings)
    .where(and(eq(cardListings.userId, userId), eq(cardListings.listingType, "want")))
  
  const myHaves = await db
    .select()
    .from(cardListings)
    .where(and(eq(cardListings.userId, userId), eq(cardListings.listingType, "have")))
  
  if (myWants.length === 0 || myHaves.length === 0) {
    return []
  }
  
  const myWantCardIds = myWants.map((c) => c.cardId)
  const myHaveCardIds = myHaves.map((c) => c.cardId)
  
  // Find users who have what I want
  const usersWhoHaveWhatIWant = await db
    .select({ userId: cardListings.userId })
    .from(cardListings)
    .where(
      and(
        inArray(cardListings.cardId, myWantCardIds),
        eq(cardListings.listingType, "have"),
        ne(cardListings.userId, userId)
      )
    )
  
  const potentialUserIds = [...new Set(usersWhoHaveWhatIWant.map((u) => u.userId))]
  
  if (potentialUserIds.length === 0) {
    return []
  }
  
  // Check which of those users want what I have
  const matchedUsers = await db
    .select({ userId: cardListings.userId })
    .from(cardListings)
    .where(
      and(
        inArray(cardListings.userId, potentialUserIds),
        inArray(cardListings.cardId, myHaveCardIds),
        eq(cardListings.listingType, "want")
      )
    )
  
  const finalMatchedUserIds = [...new Set(matchedUsers.map((u) => u.userId))]
  
  if (finalMatchedUserIds.length === 0) {
    return []
  }
  
  // Get profiles for matched users
  const matchedProfiles = await db
    .select()
    .from(profiles)
    .where(inArray(profiles.userId, finalMatchedUserIds))
  
  // For each matched user, get what cards they have that I want and what I have that they want
  const matchDetails = await Promise.all(
    matchedProfiles.map(async (profile) => {
      const theirHaves = await db
        .select()
        .from(cardListings)
        .where(
          and(
            eq(cardListings.userId, profile.userId),
            eq(cardListings.listingType, "have"),
            inArray(cardListings.cardId, myWantCardIds)
          )
        )
      
      const theirWants = await db
        .select()
        .from(cardListings)
        .where(
          and(
            eq(cardListings.userId, profile.userId),
            eq(cardListings.listingType, "want"),
            inArray(cardListings.cardId, myHaveCardIds)
          )
        )
      
      return {
        profile,
        theyHaveIWant: theirHaves,
        theyWantIHave: theirWants,
      }
    })
  )
  
  return matchDetails
}

export async function createMatch(otherUserId: string) {
  const userId = await getUserId()
  
  // Check if match already exists
  const existing = await db
    .select()
    .from(matches)
    .where(
      or(
        and(eq(matches.user1Id, userId), eq(matches.user2Id, otherUserId)),
        and(eq(matches.user1Id, otherUserId), eq(matches.user2Id, userId))
      )
    )
    .limit(1)
  
  if (existing.length > 0) {
    return existing[0]
  }
  
  const result = await db
    .insert(matches)
    .values({ user1Id: userId, user2Id: otherUserId })
    .returning()
  
  revalidatePath("/matches")
  return result[0]
}

export async function getMyMatches() {
  const userId = await getUserId()
  
  const myMatches = await db
    .select()
    .from(matches)
    .where(or(eq(matches.user1Id, userId), eq(matches.user2Id, userId)))
    .orderBy(desc(matches.updatedAt))
  
  // Get profiles for the other users
  const matchDetails = await Promise.all(
    myMatches.map(async (match) => {
      const otherUserId = match.user1Id === userId ? match.user2Id : match.user1Id
      const profile = await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, otherUserId))
        .limit(1)
      
      // Get user info if no profile
      const userInfo = profile.length === 0 
        ? await db.select().from(user).where(eq(user.id, otherUserId)).limit(1)
        : null
      
      return {
        match,
        otherProfile: profile[0] || null,
        otherUser: userInfo?.[0] || null,
      }
    })
  )
  
  return matchDetails
}

export async function updateMatchStatus(matchId: number, status: "accepted" | "completed" | "cancelled") {
  const userId = await getUserId()
  
  // Verify user is part of this match
  const match = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.id, matchId),
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId))
      )
    )
    .limit(1)
  
  if (match.length === 0) {
    throw new Error("Match not found")
  }
  
  await db
    .update(matches)
    .set({ status, updatedAt: new Date() })
    .where(eq(matches.id, matchId))
  
  revalidatePath("/matches")
  revalidatePath(`/chat/${matchId}`)
}

// Message actions
export async function getMessages(matchId: number) {
  const userId = await getUserId()
  
  // Verify user is part of this match
  const match = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.id, matchId),
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId))
      )
    )
    .limit(1)
  
  if (match.length === 0) {
    throw new Error("Match not found")
  }
  
  return db
    .select()
    .from(messages)
    .where(eq(messages.matchId, matchId))
    .orderBy(messages.createdAt)
}

export async function sendMessage(matchId: number, content: string) {
  const userId = await getUserId()
  
  // Verify user is part of this match
  const match = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.id, matchId),
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId))
      )
    )
    .limit(1)
  
  if (match.length === 0) {
    throw new Error("Match not found")
  }
  
  await db.insert(messages).values({ matchId, senderId: userId, content })
  
  // Update match timestamp
  await db
    .update(matches)
    .set({ updatedAt: new Date() })
    .where(eq(matches.id, matchId))
  
  revalidatePath(`/chat/${matchId}`)
}

// Rating actions
export async function rateUser(matchId: number, rating: number, comment?: string) {
  const userId = await getUserId()
  
  // Verify match exists and is completed
  const match = await db
    .select()
    .from(matches)
    .where(
      and(
        eq(matches.id, matchId),
        eq(matches.status, "completed"),
        or(eq(matches.user1Id, userId), eq(matches.user2Id, userId))
      )
    )
    .limit(1)
  
  if (match.length === 0) {
    throw new Error("Match not found or not completed")
  }
  
  const otherUserId = match[0].user1Id === userId ? match[0].user2Id : match[0].user1Id
  
  // Check if already rated
  const existingRating = await db
    .select()
    .from(ratings)
    .where(and(eq(ratings.matchId, matchId), eq(ratings.raterId, userId)))
    .limit(1)
  
  if (existingRating.length > 0) {
    throw new Error("Already rated")
  }
  
  await db.insert(ratings).values({
    matchId,
    raterId: userId,
    ratedId: otherUserId,
    rating,
    comment,
  })
  
  // Update user's average rating
  const allRatings = await db
    .select({ rating: ratings.rating })
    .from(ratings)
    .where(eq(ratings.ratedId, otherUserId))
  
  const avgRating = allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length
  
  await db
    .update(profiles)
    .set({
      averageRating: avgRating.toFixed(2),
      totalRatings: allRatings.length,
      updatedAt: new Date(),
    })
    .where(eq(profiles.userId, otherUserId))
  
  revalidatePath(`/chat/${matchId}`)
  revalidatePath("/matches")
}

export async function getRatingForMatch(matchId: number) {
  const userId = await getUserId()
  
  const rating = await db
    .select()
    .from(ratings)
    .where(and(eq(ratings.matchId, matchId), eq(ratings.raterId, userId)))
    .limit(1)
  
  return rating[0] || null
}

// Pokemon TCG API helper
export async function searchPokemonCards(query: string) {
  const response = await fetch(
    `https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(query)}*&pageSize=20`
  )
  const data = await response.json()
  return data.data || []
}
