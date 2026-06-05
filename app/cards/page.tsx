import { auth } from "@/lib/auth"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getMyCards, getProfile } from "@/app/actions/trading"
import { CardsPageClient } from "./cards-client"

export default async function CardsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect("/sign-in")

  const [cards, profile] = await Promise.all([getMyCards(), getProfile()])

  if (!profile) {
    redirect("/profile/setup")
  }

  return <CardsPageClient initialCards={cards} />
}
