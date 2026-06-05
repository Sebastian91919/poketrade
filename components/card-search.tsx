"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Search, Plus, Loader2 } from "lucide-react"
import { searchPokemonCards, addCard } from "@/app/actions/trading"

interface PokemonCard {
  id: string
  name: string
  images: {
    small: string
    large: string
  }
  set: {
    name: string
  }
  rarity?: string
}

interface CardSearchProps {
  onCardAdded?: () => void
}

export function CardSearch({ onCardAdded }: CardSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<PokemonCard[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedCard, setSelectedCard] = useState<PokemonCard | null>(null)
  const [listingType, setListingType] = useState<"have" | "want">("have")
  const [condition, setCondition] = useState("")
  const [notes, setNotes] = useState("")
  const [addingCard, setAddingCard] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(async () => {
      if (query.length >= 2) {
        setLoading(true)
        try {
          const cards = await searchPokemonCards(query)
          setResults(cards)
        } catch (error) {
          console.error("Search error:", error)
        } finally {
          setLoading(false)
        }
      } else {
        setResults([])
      }
    }, 300)

    return () => clearTimeout(timeout)
  }, [query])

  const handleAddCard = async () => {
    if (!selectedCard) return
    setAddingCard(true)
    try {
      await addCard({
        cardId: selectedCard.id,
        cardName: selectedCard.name,
        cardImage: selectedCard.images.small,
        cardSet: selectedCard.set.name,
        cardRarity: selectedCard.rarity,
        listingType,
        condition,
        notes,
      })
      setSelectedCard(null)
      setCondition("")
      setNotes("")
      onCardAdded?.()
    } catch (error) {
      console.error("Error adding card:", error)
    } finally {
      setAddingCard(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search Pokemon cards..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      )}

      {results.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
          {results.map((card) => (
            <Card
              key={card.id}
              className="overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all"
              onClick={() => setSelectedCard(card)}
            >
              <CardContent className="p-2">
                <img
                  src={card.images.small}
                  alt={card.name}
                  className="w-full rounded"
                  crossOrigin="anonymous"
                />
                <div className="mt-2 space-y-1">
                  <p className="text-xs font-medium truncate">{card.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {card.set.name}
                  </p>
                  {card.rarity && (
                    <Badge variant="secondary" className="text-xs">
                      {card.rarity}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!selectedCard} onOpenChange={() => setSelectedCard(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Card to Collection</DialogTitle>
            <DialogDescription>
              Choose whether you have this card or want it
            </DialogDescription>
          </DialogHeader>
          {selectedCard && (
            <div className="space-y-4">
              <div className="flex gap-4">
                <img
                  src={selectedCard.images.small}
                  alt={selectedCard.name}
                  className="w-24 rounded"
                  crossOrigin="anonymous"
                />
                <div className="flex-1 space-y-2">
                  <h3 className="font-semibold">{selectedCard.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedCard.set.name}
                  </p>
                  {selectedCard.rarity && (
                    <Badge variant="secondary">{selectedCard.rarity}</Badge>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Listing Type</Label>
                <Select
                  value={listingType}
                  onValueChange={(v) => setListingType(v as "have" | "want")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="have">I Have This Card</SelectItem>
                    <SelectItem value="want">I Want This Card</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {listingType === "have" && (
                <div className="space-y-2">
                  <Label>Condition</Label>
                  <Select value={condition} onValueChange={setCondition}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mint">Mint</SelectItem>
                      <SelectItem value="near-mint">Near Mint</SelectItem>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="played">Played</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Notes (optional)</Label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any additional notes..."
                />
              </div>

              <Button
                onClick={handleAddCard}
                disabled={addingCard}
                className="w-full"
              >
                {addingCard ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                Add to {listingType === "have" ? "Collection" : "Wishlist"}
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
