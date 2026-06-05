"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageCircle, Star, Clock } from "lucide-react"
import { useRouter } from "next/navigation"

interface Profile {
  id: number
  userId: string
  username: string
  bio: string | null
  location: string | null
  averageRating: string | null
  totalRatings: number | null
}

interface User {
  id: string
  name: string
  email: string
}

interface Match {
  id: number
  user1Id: string
  user2Id: string
  status: string
  createdAt: Date
  updatedAt: Date
}

interface MatchWithProfile {
  match: Match
  otherProfile: Profile | null
  otherUser: User | null
}

interface MyMatchesClientProps {
  matches: MatchWithProfile[]
  currentUserId: string
}

export function MyMatchesClient({ matches, currentUserId }: MyMatchesClientProps) {
  const router = useRouter()

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
      case "accepted":
        return <Badge variant="default">Active</Badge>
      case "completed":
        return <Badge className="bg-green-500">Completed</Badge>
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>
      default:
        return null
    }
  }

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Trades</h1>
            <p className="text-muted-foreground mt-1">
              Manage your ongoing and past trades
            </p>
          </div>
          <Button onClick={() => router.push("/find-matches")}>
            Find New Trades
          </Button>
        </div>

        {matches.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No trades yet. Find matching traders to start your first trade.
              </p>
              <Button
                className="mt-4"
                onClick={() => router.push("/find-matches")}
              >
                Find Trades
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {matches.map(({ match, otherProfile, otherUser }) => {
              const displayName = otherProfile?.username || otherUser?.name || "Unknown User"
              const initials = displayName.slice(0, 2).toUpperCase()

              return (
                <Card
                  key={match.id}
                  className="cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => router.push(`/chat/${match.id}`)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium truncate">{displayName}</h3>
                          {getStatusBadge(match.status)}
                        </div>
                        <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                          {otherProfile?.location && (
                            <span>{otherProfile.location}</span>
                          )}
                          {otherProfile?.totalRatings && otherProfile.totalRatings > 0 && (
                            <div className="flex items-center gap-1">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span>
                                {otherProfile.averageRating}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(match.updatedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <MessageCircle className="h-5 w-5 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
