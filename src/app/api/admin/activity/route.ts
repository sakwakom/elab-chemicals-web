import { NextResponse } from "next/server";
import { z } from "zod";
import {
  listTeamMembers,
  listUserActivities,
  recordUserActivity,
} from "@/features/admin/auth-store";
import { jsonError, withAdminAuth } from "@/features/admin/http";

const ActivitySchema = z.object({
  action: z.string().min(2),
  target: z.string().min(1),
});

export async function GET() {
  return withAdminAuth({}, async (session) => {
    return NextResponse.json({
      ok: true,
      activities: listUserActivities(),
      team: session.role === "super_admin" ? listTeamMembers() : [],
    });
  });
}

export async function POST(request: Request) {
  return withAdminAuth({}, async (session) => {
    const body: unknown = await request.json();
    const parsed = ActivitySchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid activity entry.");
    }
    const entry = recordUserActivity({
      actorEmail: session.email,
      actorName: session.name,
      actorRole: session.role,
      action: parsed.data.action,
      target: parsed.data.target,
    });
    return NextResponse.json({
      ok: true,
      entry,
      activities: listUserActivities(),
    });
  });
}