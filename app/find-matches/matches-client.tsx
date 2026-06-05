"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Star, MessageCircle, RefreshCw, ArrowRight } from "lucide-react"
import { createMatch, findMatches } from "@/app/actions/trading"
import { useRouter } from "next/navigation"

interface CardListing {
  id: number
  cardId: string
  cardName: string
  cardImage: string
  cardSet: string | null
  cardRarity: string | null
}

interface Profile {
  id: number
  userId: string
  username: string
  bio: string | null
  location: string | null
  averageRating: string | null
  totalRatings: number | null
}

interface MatchDetail {
  profile: Profile
  theyHaveIWant: CardListing[]
  theyWantIHave: CardListing[]
}

interface MatchesClientProps {
  initialMatches: MatchDetail[]
}

export function MatchesClient({ initialMatches }: MatchesClientProps) {
  const router = useRouter()
  const [matches, setMatches] = useState(initialMatches)
  const [loading, setLoading] = useState(false)
  const [startingChat, setStartingChat] = useState<string | null>(null)

  const refreshMatches = async () => {
    setLoading(true)
    try {
      const updated = await findMatches()
      setMatches(updated)
    } catch (error) {
      console.error("Error refreshing matches:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartChat = async (userId: string) => {
    setStartingChat(userId)
    try {
      const match = await createMatch(userId)
      router.push(`/chat/${match.id}`)
    } catch (error) {
      console.error("Error starting chat:", error)
      setStartingChat(null)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Find Trades</h1>
            <p className="text-muted-foreground mt-1">
              Users who have cards you want and want cards you have
            </p>
          </div>
          <Button
            variant="outline"
            onClick={refreshMatches}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>

        {matches.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No matches found yet. Add more cards to your collection and wishlist to find trading partners.
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push("/cards")}
              >
                Manage Cards
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {matches.map((match) => (
              <Card key={match.profile.userId} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {match.profile.username.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {match.profile.username}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {match.profile.location && (
                          <span>{match.profile.location}</span>
                        )}
                        {match.profile.totalRatings && match.profile.totalRatings > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>
                              {match.profile.averageRating} ({match.profile.totalRatings})
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      They have cards you want
                      <Badge variant="secondary">{match.theyHaveIWant.length}</Badge>
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {match.theyHaveIWant.slice(0, 4).map((card) => (
                        <img
                          key={card.id}
                          src={card.cardImage}
                          alt={card.cardName}
                          className="w-16 h-auto rounded flex-shrink-0"
                          title={card.cardName}
                          crossOrigin="anonymous"
                        />
                      ))}
                      {match.theyHaveIWant.length > 4 && (
                        <div className="w-16 h-22 rounded bg-muted flex items-center justify-center flex-shrink-0">
                          <span className="text-sm text-muted-foreground">
                            +{match.theyHaveIWant.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2 flex items-center gap-2">
                      They want cards you have
                      <Badge variant="secondary">{match.theyWantIHave.length}</Badge>
                    </p>
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {match.theyWantIHave.slice(0, 4).map((card) => (
                        <img
                          key={card.id}
                          src={card.cardImage}
                          alt={card.cardName}
                          className="w-16 h-auto rounded flex-shrink-0"
                          title={card.cardName}
                          crossOrigin="anonymous"
                        />
                      ))}
                      {match.theyWantIHave.length > 4 && (
                        <div className="w-16 h-22 rounded bg-muted flex items-center justify-center flex-shrink-0">
                          <span className="text-sm text-muted-foreground">
                            +{match.theyWantIHave.length - 4}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    onClick={() => handleStartChat(match.profile.userId)}
                    disabled={startingChat === match.profile.userId}
                  >
                    {startingChat === match.profile.userId ? (
                      "Starting..."
                    ) : (
                      <>
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Start Trade Chat
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
