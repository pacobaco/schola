import { NextResponse } from "next/server";
import { corsHeaders } from "@/lib/server/security";
import { currentUser } from "@/lib/server/session";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return new NextResponse(null, { status: 204, headers: corsHeaders(req) });
}

export async function GET(req: Request) {
  const user = await currentUser().catch(() => null);
  return NextResponse.json(
    { user: user ? { email: user.email, name: user.name } : null },
    { headers: { ...corsHeaders(req), "Cache-Control": "private, no-store" } },
  );
}
