import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAdminSession,
  listTeamMembers,
  listUserActivities,
  recordUserActivity,
} from "@/features/admin/auth-store";

const ActivitySchema = z.object({
  action: z.string().min(2),
  target: z.string().min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  return NextResponse.json({
    ok: true,
    activities: listUserActivities(),
    team: listTeamMembers(),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const body: unknown = await request.json();
  const parsed = ActivitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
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
}