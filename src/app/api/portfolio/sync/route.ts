import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PortfolioService } from "@/lib/portfolio/portfolio-service";

// POST - Sync portfolio data from a connection
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { connectionId } = body;

    if (!connectionId) {
      return NextResponse.json({ error: "Missing connection ID" }, { status: 400 });
    }

    const positions = await PortfolioService.syncConnection(parseInt(connectionId));
    return NextResponse.json({ positions, count: positions.length });
  } catch (error) {
    console.error("Error syncing portfolio:", error);
    return NextResponse.json({ error: "Failed to sync portfolio" }, { status: 500 });
  }
}
