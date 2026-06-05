"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CardSearch } from "@/components/card-search"
import { CardList } from "@/components/card-list"
import { getMyCards } from "@/app/actions/trading"

interface CardListing {
  id: number
  cardId: string
  cardName: string
  cardImage: string
  cardSet: string | null
  cardRarity: string | null
  listingType: string
  condition: string | null
  notes: string | null
  userId: string
  createdAt: Date
}

interface CardsPageClientProps {
  initialCards: CardListing[]
}

export function CardsPageClient({ initialCards }: CardsPageClientProps) {
  const [cards, setCards] = useState(initialCards)

  const refreshCards = async () => {
    const updated = await getMyCards()
    setCards(updated)
  }

  const haveCount = cards.filter((c) => c.listingType === "have").length
  const wantCount = cards.filter((c) => c.listingType === "want").length

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Cards</h1>
          <p className="text-muted-foreground mt-1">
            Manage your Pokemon card collection and wishlist
          </p>
        </div>

        <CardSearch onCardAdded={refreshCards} />

        <Tabs defaultValue="have" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="have">
              Collection ({haveCount})
            </TabsTrigger>
            <TabsTrigger value="want">
              Wishlist ({wantCount})
            </TabsTrigger>
          </TabsList>
          <TabsContent value="have" className="mt-4">
            <CardList cards={cards} type="have" onCardRemoved={refreshCards} />
          </TabsContent>
          <TabsContent value="want" className="mt-4">
            <CardList cards={cards} type="want" onCardRemoved={refreshCards} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
