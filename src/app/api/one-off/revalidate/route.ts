import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { updateSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await updateSettings({ deadline: "2026-12-07T23:59:00+06:00" });
  revalidatePath("/", "layout");
  return NextResponse.json({ deadline: settings.deadline });
}
