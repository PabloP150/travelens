import { NextResponse } from "next/server";
import { generateItinerary } from "@/services/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { destination, context } = body;

    if (!destination) {
      return NextResponse.json({ error: "Destination is required" }, { status: 400 });
    }

    const plan = await generateItinerary(destination, context);

    if (!plan) {
      return NextResponse.json({ error: "Failed to generate AI plan" }, { status: 500 });
    }

    return NextResponse.json({ plan });
  } catch (error) {
    console.error("API /ai-plan error", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
