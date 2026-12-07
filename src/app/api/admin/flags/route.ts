import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/features/admin/auth-store";

const FlagSchema = z.object({
  blogEnabled: z.boolean(),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session || session.role !== "super_admin") {
    return NextResponse.json(
      { ok: false, error: "Forbidden: overall admin only." },
      { status: 403 }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = FlagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }

    revalidatePath("/");
    revalidatePath("/blog");

    const response = NextResponse.json({ ok: true, blogEnabled: parsed.data.blogEnabled });
    response.cookies.set("elab_blog_enabled", String(parsed.data.blogEnabled), {
      path: "/",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
    return response;
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}