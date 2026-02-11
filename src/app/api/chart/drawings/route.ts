import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ChartDrawingsService } from "@/lib/settings/user-settings-service";

// GET - Get all drawings for a user (optionally filtered by symbol)
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const symbol = searchParams.get("symbol");

    let drawings;
    if (symbol) {
      drawings = await ChartDrawingsService.getDrawings(session.user.id, symbol);
    } else {
      drawings = await ChartDrawingsService.getAllDrawings(session.user.id);
    }

    return NextResponse.json({ drawings });
  } catch (error) {
    console.error("Error fetching chart drawings:", error);
    return NextResponse.json({ error: "Failed to fetch drawings" }, { status: 500 });
  }
}

// POST - Save a drawing
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { symbol, drawingType, coordinates, properties, timeframe, id } = body;

    if (!symbol || !drawingType || !coordinates || !properties || !timeframe) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const drawingId = await ChartDrawingsService.saveDrawing({
      userId: session.user.id,
      symbol,
      drawingType,
      coordinates,
      properties,
      timeframe,
      id,
    });

    return NextResponse.json({ id: drawingId }, { status: id ? 200 : 201 });
  } catch (error) {
    console.error("Error saving chart drawing:", error);
    return NextResponse.json({ error: "Failed to save drawing" }, { status: 500 });
  }
}

// DELETE - Delete a drawing
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing drawing ID" }, { status: 400 });
    }

    await ChartDrawingsService.deleteDrawing(parseInt(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting chart drawing:", error);
    return NextResponse.json({ error: "Failed to delete drawing" }, { status: 500 });
  }
}

// PUT - Batch save drawings (replace all drawings for a symbol)
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { symbol, drawings } = body;

    if (!symbol || !Array.isArray(drawings)) {
      return NextResponse.json({ error: "Missing symbol or drawings" }, { status: 400 });
    }

    await ChartDrawingsService.batchSaveDrawings(session.user.id, symbol, drawings);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error batch saving chart drawings:", error);
    return NextResponse.json({ error: "Failed to batch save drawings" }, { status: 500 });
  }
}
