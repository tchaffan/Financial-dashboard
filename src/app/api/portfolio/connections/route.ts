import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PortfolioService } from "@/lib/portfolio/portfolio-service";

// GET - Get all portfolio connections for the authenticated user
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const connections = await PortfolioService.getConnections(session.user.id);
    return NextResponse.json({ connections });
  } catch (error) {
    console.error("Error fetching portfolio connections:", error);
    return NextResponse.json({ error: "Failed to fetch connections" }, { status: 500 });
  }
}

// POST - Add a new portfolio connection
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { connectionType, provider, name, credentials, network } = body;

    if (!connectionType || !provider || !name || !credentials) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const connection = await PortfolioService.addConnection(
      session.user.id,
      connectionType,
      provider,
      name,
      credentials,
      network
    );

    return NextResponse.json({ connection }, { status: 201 });
  } catch (error) {
    console.error("Error adding portfolio connection:", error);
    return NextResponse.json({ error: "Failed to add connection" }, { status: 500 });
  }
}
