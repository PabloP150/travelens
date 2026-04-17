import { NextResponse } from "next/server";
import { searchDestinations, fetchPopular } from "@/services/unsplash";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    let results;
    if (query) {
      results = await searchDestinations(query);
    } else {
      results = await fetchPopular();
    }

    return NextResponse.json({ data: results });
  } catch (error) {
    console.error("API /search error", error);
    return NextResponse.json({ error: "Failed to fetch destinations" }, { status: 500 });
  }
}
