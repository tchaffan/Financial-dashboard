import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { PortfolioService } from "@/lib/portfolio/portfolio-service";

// DELETE - Delete a portfolio connection
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const connectionId = parseInt(id);
    if (isNaN(connectionId)) {
      return NextResponse.json({ error: "Invalid connection ID" }, { status: 400 });
    }

    await PortfolioService.deleteConnection(connectionId);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting portfolio connection:", error);
    return NextResponse.json({ error: "Failed to delete connection" }, { status: 500 });
  }
}

// PATCH - Update a portfolio connection
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const connectionId = parseInt(id);
    if (isNaN(connectionId)) {
      return NextResponse.json({ error: "Invalid connection ID" }, { status: 400 });
    }

    const body = await request.json();
    const { name, credentials, isEnabled } = body;

    await PortfolioService.updateConnection(connectionId, {
      name,
      credentials,
      isEnabled,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating portfolio connection:", error);
    return NextResponse.json({ error: "Failed to update connection" }, { status: 500 });
  }
}
