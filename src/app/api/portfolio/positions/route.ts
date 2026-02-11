import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PortfolioService } from "@/lib/portfolio/portfolio-service";

// GET - Get all portfolio positions for the authenticated user
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const positions = await PortfolioService.getPositions(session.user.id);
    return NextResponse.json({ positions });
  } catch (error) {
    console.error("Error fetching portfolio positions:", error);
    return NextResponse.json({ error: "Failed to fetch positions" }, { status: 500 });
  }
}
