"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"
import { removeCard } from "@/app/actions/trading"
import { useState } from "react"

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
}

interface CardListProps {
  cards: CardListing[]
  type: "have" | "want"
  onCardRemoved?: () => void
}

export function CardList({ cards, type, onCardRemoved }: CardListProps) {
  const [removing, setRemoving] = useState<number | null>(null)

  const filteredCards = cards.filter((card) => card.listingType === type)

  const handleRemove = async (id: number) => {
    setRemoving(id)
    try {
      await removeCard(id)
      onCardRemoved?.()
    } catch (error) {
      console.error("Error removing card:", error)
    } finally {
      setRemoving(null)
    }
  }

  if (filteredCards.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No cards in your {type === "have" ? "collection" : "wishlist"} yet.
        <br />
        Search and add cards above.
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
      {filteredCards.map((card) => (
        <Card key={card.id} className="overflow-hidden group relative">
          <CardContent className="p-2">
            <img
              src={card.cardImage}
              alt={card.cardName}
              className="w-full rounded"
              crossOrigin="anonymous"
            />
            <div className="mt-2 space-y-1">
              <p className="text-xs font-medium truncate">{card.cardName}</p>
              {card.cardSet && (
                <p className="text-xs text-muted-foreground truncate">
                  {card.cardSet}
                </p>
              )}
              <div className="flex flex-wrap gap-1">
                {card.cardRarity && (
                  <Badge variant="secondary" className="text-xs">
                    {card.cardRarity}
                  </Badge>
                )}
                {card.condition && (
                  <Badge variant="outline" className="text-xs">
                    {card.condition}
                  </Badge>
                )}
              </div>
            </div>
            <Button
              variant="destructive"
              size="icon"
              className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleRemove(card.id)}
              disabled={removing === card.id}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
