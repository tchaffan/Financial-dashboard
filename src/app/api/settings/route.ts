import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { UserSettingsService } from "@/lib/settings/user-settings-service";

// GET - Get all user settings
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const settings = await UserSettingsService.getAllSettings(session.user.id);
    return NextResponse.json({ settings });
  } catch (error) {
    console.error("Error fetching user settings:", error);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}

// POST - Set a user setting
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { key, value } = body;

    if (!key || value === undefined) {
      return NextResponse.json({ error: "Missing key or value" }, { status: 400 });
    }

    await UserSettingsService.setSetting(session.user.id, key, value);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error setting user setting:", error);
    return NextResponse.json({ error: "Failed to set setting" }, { status: 500 });
  }
}

// DELETE - Delete a user setting
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key");

    if (!key) {
      return NextResponse.json({ error: "Missing key" }, { status: 400 });
    }

    await UserSettingsService.deleteSetting(session.user.id, key);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting user setting:", error);
    return NextResponse.json({ error: "Failed to delete setting" }, { status: 500 });
  }
}
