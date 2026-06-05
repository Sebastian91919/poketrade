"use client"

import { useState, useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import {
  ArrowLeft,
  Send,
  Star,
  CheckCircle,
  XCircle,
} from "lucide-react"
import {
  sendMessage,
  getMessages,
  updateMatchStatus,
  rateUser,
} from "@/app/actions/trading"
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

interface Message {
  id: number
  matchId: number
  senderId: string
  content: string
  createdAt: Date
}

interface Rating {
  id: number
  matchId: number
  raterId: string
  ratedId: string
  rating: number
  comment: string | null
}

interface ChatClientProps {
  match: Match
  otherProfile: Profile | null
  otherUser: User | null
  initialMessages: Message[]
  currentUserId: string
  existingRating: Rating | null
}

export function ChatClient({
  match,
  otherProfile,
  otherUser,
  initialMessages,
  currentUserId,
  existingRating,
}: ChatClientProps) {
  const router = useRouter()
  const [messages, setMessages] = useState(initialMessages)
  const [newMessage, setNewMessage] = useState("")
  const [sending, setSending] = useState(false)
  const [showRatingDialog, setShowRatingDialog] = useState(false)
  const [rating, setRating] = useState(5)
  const [ratingComment, setRatingComment] = useState("")
  const [submittingRating, setSubmittingRating] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const displayName = otherProfile?.username || otherUser?.name || "Unknown User"
  const initials = displayName.slice(0, 2).toUpperCase()

  // Poll for new messages
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const updated = await getMessages(match.id)
        setMessages(updated)
      } catch (error) {
        console.error("Error fetching messages:", error)
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [match.id])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!newMessage.trim()) return
    setSending(true)
    try {
      await sendMessage(match.id, newMessage.trim())
      setNewMessage("")
      const updated = await getMessages(match.id)
      setMessages(updated)
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSending(false)
    }
  }

  const handleStatusUpdate = async (status: "accepted" | "completed" | "cancelled") => {
    try {
      await updateMatchStatus(match.id, status)
      router.refresh()
    } catch (error) {
      console.error("Error updating status:", error)
    }
  }

  const handleSubmitRating = async () => {
    setSubmittingRating(true)
    try {
      await rateUser(match.id, rating, ratingComment)
      setShowRatingDialog(false)
      router.refresh()
    } catch (error) {
      console.error("Error submitting rating:", error)
    } finally {
      setSubmittingRating(false)
    }
  }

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

  return (
    <div className="container mx-auto px-4 py-4 max-w-3xl h-screen flex flex-col">
      {/* Header */}
      <Card className="mb-4">
        <CardHeader className="py-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/matches")}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <Avatar>
              <AvatarFallback className="bg-primary text-primary-foreground">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{displayName}</CardTitle>
                {getStatusBadge(match.status)}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {otherProfile?.location && <span>{otherProfile.location}</span>}
                {otherProfile?.totalRatings && otherProfile.totalRatings > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                    <span>{otherProfile.averageRating}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Status Actions */}
      {match.status === "pending" && (
        <Card className="mb-4">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Accept this trade to continue chatting
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleStatusUpdate("cancelled")}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Decline
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleStatusUpdate("accepted")}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Accept
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {match.status === "accepted" && (
        <Card className="mb-4">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Mark as complete when the trade is done
              </p>
              <Button
                size="sm"
                onClick={() => handleStatusUpdate("completed")}
              >
                <CheckCircle className="h-4 w-4 mr-1" />
                Complete Trade
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {match.status === "completed" && !existingRating && (
        <Card className="mb-4">
          <CardContent className="py-3">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Rate your trading experience
              </p>
              <Button size="sm" onClick={() => setShowRatingDialog(true)}>
                <Star className="h-4 w-4 mr-1" />
                Leave Rating
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {existingRating && (
        <Card className="mb-4">
          <CardContent className="py-3">
            <div className="flex items-center gap-2">
              <p className="text-sm text-muted-foreground">You rated this trade:</p>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < existingRating.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-muted-foreground"
                    }`}
                  />
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Messages */}
      <Card className="flex-1 overflow-hidden flex flex-col">
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center text-muted-foreground">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.senderId === currentUserId
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 ${
                      isMe
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                      }`}
                    >
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Input */}
        {match.status !== "cancelled" && (
          <div className="p-4 border-t">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSend()
              }}
              className="flex gap-2"
            >
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                disabled={sending}
              />
              <Button type="submit" disabled={sending || !newMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        )}
      </Card>

      {/* Rating Dialog */}
      <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Your Trade</DialogTitle>
            <DialogDescription>
              How was your trading experience with {displayName}?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`h-8 w-8 ${
                        star <= rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Comment (optional)</Label>
              <Textarea
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Share your experience..."
              />
            </div>
            <Button
              onClick={handleSubmitRating}
              disabled={submittingRating}
              className="w-full"
            >
              {submittingRating ? "Submitting..." : "Submit Rating"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
