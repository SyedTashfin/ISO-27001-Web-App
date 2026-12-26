import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { withBasePath } from "@/lib/base-path";

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const next = requestUrl.searchParams.get("next") ?? "/";
  const code = requestUrl.searchParams.get("code");
  const home = new URL(withBasePath("/"), requestUrl.origin);
  // Only accept a relative application path. Reject host changes, backslashes,
  // encoded separators and traversal outside the configured app prefix.
  let destination = home;
  if (next.startsWith("/") && !next.startsWith("//") && !/[\\]|%2f|%5c/i.test(next)) {
    const target = new URL(withBasePath(next), requestUrl.origin);
    if (target.origin === home.origin && target.pathname.startsWith(home.pathname)) {
      destination = target;
    }
  }

  if (!isSupabaseConfigured) {
    return NextResponse.redirect(destination);
  }

  if (code) {
    try {
      const supabase = await createSupabaseServerClient();
      await supabase.auth.exchangeCodeForSession(code);
    } catch {
      return NextResponse.redirect(home);
    }
  }

  return NextResponse.redirect(destination);
}
