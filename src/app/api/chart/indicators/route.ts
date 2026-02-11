import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ChartIndicatorsService } from "@/lib/settings/user-settings-service";

// GET - Get all indicators for a user (optionally filtered by symbol)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");

    let indicators;
    if (symbol) {
      indicators = await ChartIndicatorsService.getIndicators(session.user.id, symbol);
    } else {
      indicators = await ChartIndicatorsService.getAllIndicators(session.user.id);
    }

    return NextResponse.json({ indicators });
  } catch (error) {
    console.error("Error fetching chart indicators:", error);
    return NextResponse.json({ error: "Failed to fetch indicators" }, { status: 500 });
  }
}

// POST - Save an indicator
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { symbol, indicatorType, parameters, timeframe, isEnabled, color, id } = body;

    if (!symbol || !indicatorType || !parameters || !timeframe) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const indicatorId = await ChartIndicatorsService.saveIndicator({
      userId: session.user.id,
      symbol,
      indicatorType,
      parameters,
      timeframe,
      isEnabled: isEnabled ?? true,
      color,
      id,
    });

    return NextResponse.json({ id: indicatorId }, { status: id ? 200 : 201 });
  } catch (error) {
    console.error("Error saving chart indicator:", error);
    return NextResponse.json({ error: "Failed to save indicator" }, { status: 500 });
  }
}

// DELETE - Delete an indicator
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing indicator ID" }, { status: 400 });
    }

    await ChartIndicatorsService.deleteIndicator(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting chart indicator:", error);
    return NextResponse.json({ error: "Failed to delete indicator" }, { status: 500 });
  }
}
