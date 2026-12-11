import { accessSync, constants, existsSync } from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { getSiteConfig, listAdminProducts } from "@/features/admin/auth-store";

export function GET() {
  const dataDir = path.join(process.cwd(), "data");
  const stateFile = path.join(dataDir, "cms-state.json");

  let diskWritable = false;
  try {
    accessSync(existsSync(stateFile) ? stateFile : process.cwd(), constants.W_OK);
    diskWritable = true;
  } catch {
    diskWritable = false;
  }

  const productsCount = listAdminProducts().length;
  const site = getSiteConfig();

  return NextResponse.json({
    ok: productsCount > 0 && Boolean(site.primaryEmail),
    productsCount,
    diskWritable,
    hasSessionSecret: Boolean(process.env.ADMIN_SESSION_SECRET),
    ts: Date.now(),
  });
}
