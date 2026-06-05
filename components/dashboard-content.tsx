"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { CreditCard, Users, MessageSquare, Star, ArrowRight, Plus } from "lucide-react"
import { createProfile, createMatch } from "@/app/actions/trading"
import Link from "next/link"

interface DashboardContentProps {
  user: { id: string; name: string; email: string }
  profile: { username: string; bio?: string | null; location?: string | null; averageRating?: string | null; totalRatings?: number | null } | null
  haveCards: Array<{ id: number; cardName: string; cardImage: string; cardSet?: string | null }>
  wantCards: Array<{ id: number; cardName: string; cardImage: string; cardSet?: string | null }>
  potentialMatches: Array<{
    profile: { userId: string; username: string; averageRating?: string | null; totalRatings?: number | null }
    theyHaveIWant: Array<{ cardName: string; cardImage: string }>
    theyWantIHave: Array<{ cardName: string; cardImage: string }>
  }>
  activeMatches: Array<{
    match: { id: number; status: string }
    otherProfile: { username: string } | null
  }>
}

export function DashboardContent({
  user,
  profile,
  haveCards,
  wantCards,
  potentialMatches,
  activeMatches,
}: DashboardContentProps) {
  const router = useRouter()
  const [showProfileSetup, setShowProfileSetup] = useState(!profile)
  const [username, setUsername] = useState("")
  const [bio, setBio] = useState("")
  const [location, setLocation] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await createProfile({ username, bio, location })
      setShowProfileSetup(false)
      router.refresh()
    } catch (error) {
      console.error("Error creating profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleStartTrade = async (otherUserId: string) => {
    try {
      const match = await createMatch(otherUserId)
      router.push(`/chat/${match.id}`)
    } catch (error) {
      console.error("Error creating match:", error)
    }
  }

  if (showProfileSetup) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Complete Your Profile</CardTitle>
            <CardDescription>
              Set up your trader profile to start swapping Pokemon cards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateProfile} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Username</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Choose a username"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Bio (optional)</label>
                <Textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others about yourself..."
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Location (optional)</label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City, Country"
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Creating..." : "Create Profile"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Welcome back, {profile?.username || user.name}</h1>
        <p className="text-muted-foreground">Here&apos;s your trading overview</p>
      </div>

      {/* Stats Cards */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{haveCards.length}</p>
              <p className="text-sm text-muted-foreground">Cards to Trade</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary/50">
              <CreditCard className="h-6 w-6 text-secondary-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{wantCards.length}</p>
              <p className="text-sm text-muted-foreground">Cards Wanted</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent">
              <Users className="h-6 w-6 text-accent-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{potentialMatches.length}</p>
              <p className="text-sm text-muted-foreground">Potential Matches</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
              <Star className="h-6 w-6 text-muted-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {profile?.averageRating ? Number(profile.averageRating).toFixed(1) : "N/A"}
              </p>
              <p className="text-sm text-muted-foreground">Rating ({profile?.totalRatings || 0})</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Potential Matches */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Potential Matches</CardTitle>
              <CardDescription>Traders who have cards you want and want cards you have</CardDescription>
            </div>
            <Link href="/matches">
              <Button variant="outline" size="sm">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {potentialMatches.length === 0 ? (
              <div className="py-8 text-center">
                <Users className="mx-auto h-12 w-12 text-muted-foreground/50" />
                <p className="mt-4 text-muted-foreground">No matches found yet</p>
                <p className="text-sm text-muted-foreground">Add more cards to find trading partners</p>
                <Link href="/cards">
                  <Button className="mt-4">
                    <Plus className="mr-2 h-4 w-4" /> Add Cards
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {potentialMatches.slice(0, 3).map((match) => (
                  <div
                    key={match.profile.userId}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {match.profile.username.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{match.profile.username}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{match.theyHaveIWant.length} cards you want</span>
                          <span>•</span>
                          <span>{match.theyWantIHave.length} cards they want</span>
                        </div>
                        {match.profile.averageRating && (
                          <div className="flex items-center gap-1 text-sm">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            <span>{Number(match.profile.averageRating).toFixed(1)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button size="sm">View Match</Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Match with {match.profile.username}</DialogTitle>
                        </DialogHeader>
                        <div className="grid gap-6 py-4 md:grid-cols-2">
                          <div>
                            <h4 className="mb-3 font-medium">Cards they have that you want:</h4>
                            <div className="grid grid-cols-3 gap-2">
                              {match.theyHaveIWant.map((card, idx) => (
                                <div key={idx} className="overflow-hidden rounded border">
                                  <img
                                    src={card.cardImage}
                                    alt={card.cardName}
                                    className="w-full"
                                    crossOrigin="anonymous"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="mb-3 font-medium">Cards you have that they want:</h4>
                            <div className="grid grid-cols-3 gap-2">
                              {match.theyWantIHave.map((card, idx) => (
                                <div key={idx} className="overflow-hidden rounded border">
                                  <img
                                    src={card.cardImage}
                                    alt={card.cardName}
                                    className="w-full"
                                    crossOrigin="anonymous"
                                  />
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                        <Button onClick={() => handleStartTrade(match.profile.userId)} className="w-full">
                          <MessageSquare className="mr-2 h-4 w-4" />
                          Start Chat
                        </Button>
                      </DialogContent>
                    </Dialog>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Cards Preview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Cards to Trade</CardTitle>
              <CardDescription>Cards you have available</CardDescription>
            </div>
            <Link href="/cards">
              <Button variant="outline" size="sm">
                Manage <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {haveCards.length === 0 ? (
              <div className="py-6 text-center text-muted-foreground">
                <p>No cards added yet</p>
                <Link href="/cards">
                  <Button variant="link" className="mt-2">Add your first card</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                {haveCards.slice(0, 8).map((card) => (
                  <div key={card.id} className="overflow-hidden rounded border">
                    <img src={card.cardImage} alt={card.cardName} className="w-full" crossOrigin="anonymous" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Trades */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Trades</CardTitle>
              <CardDescription>Your ongoing conversations</CardDescription>
            </div>
            <Link href="/chats">
              <Button variant="outline" size="sm">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {activeMatches.length === 0 ? (
              <div className="py-6 text-center text-muted-foreground">
                <p>No active trades</p>
                <p className="text-sm">Start a conversation from your matches</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeMatches.slice(0, 4).map(({ match, otherProfile }) => (
                  <Link
                    key={match.id}
                    href={`/chat/${match.id}`}
                    className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback>
                          {otherProfile?.username?.charAt(0).toUpperCase() || "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{otherProfile?.username || "Unknown"}</p>
                        <Badge variant={match.status === "completed" ? "default" : "secondary"} className="text-xs">
                          {match.status}
                        </Badge>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
