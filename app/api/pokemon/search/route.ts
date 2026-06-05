import { NextResponse } from "next/server"

const POKEMON_TCG_API = "https://api.pokemontcg.io/v2/cards"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q")
  const page = searchParams.get("page") || "1"
  const pageSize = searchParams.get("pageSize") || "20"

  if (!query) {
    return NextResponse.json({ data: [], totalCount: 0 })
  }

  try {
    const response = await fetch(
      `${POKEMON_TCG_API}?q=name:${encodeURIComponent(query)}*&page=${page}&pageSize=${pageSize}`,
      {
        headers: {
          "Content-Type": "application/json",
        },
        next: { revalidate: 3600 },
      }
    )

    if (!response.ok) {
      throw new Error("Failed to fetch from Pokemon TCG API")
    }

    const data = await response.json()
    return NextResponse.json({
      data: data.data || [],
      totalCount: data.totalCount || 0,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
    })
  } catch (error) {
    console.error("Pokemon API error:", error)
    return NextResponse.json({ data: [], totalCount: 0 }, { status: 500 })
  }
}
