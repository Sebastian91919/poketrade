"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { MessageCircle, Star, Clock, ArrowRight } from "lucide-react"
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

interface ChatWithProfile {
  match: Match
  otherProfile: Profile | null
  otherUser: User | null
}

interface ChatsClientProps {
  chats: ChatWithProfile[]
  currentUserId: string
}

export function ChatsClient({ chats, currentUserId }: ChatsClientProps) {
  const router = useRouter()

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">Pending</Badge>
      case "accepted":
        return <Badge variant="default">Active</Badge>
      case "completed":
        return <Badge className="bg-green-500 text-white">Completed</Badge>
      case "cancelled":
        return <Badge variant="destructive">Cancelled</Badge>
      default:
        return null
    }
  }

  const formatDate = (date: Date) => {
    const d = new Date(date)
    const now = new Date()
    const diffMs = now.getTime() - d.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

    if (diffHours < 1) {
      return "Just now"
    } else if (diffHours < 24) {
      return `${diffHours}h ago`
    } else if (diffDays < 7) {
      return `${diffDays}d ago`
    } else {
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })
    }
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Chats</h1>
            <p className="text-muted-foreground mt-1">
              Your trade conversations
            </p>
          </div>
          <Button variant="outline" onClick={() => router.push("/find-matches")}>
            Find New Trades
          </Button>
        </div>

        {chats.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <p className="mt-4 text-muted-foreground">No conversations yet</p>
              <p className="text-sm text-muted-foreground">
                Start a trade to begin chatting with other collectors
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
          <div className="space-y-2">
            {chats.map(({ match, otherProfile, otherUser }) => {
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
                      <Avatar className="h-12 w-12">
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
                              <span>{otherProfile.averageRating}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(match.updatedAt)}</span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground" />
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
