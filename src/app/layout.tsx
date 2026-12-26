import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";
import { LocalizedInline } from "@/components/app/localized-inline";
import { LanguageProvider } from "@/components/app/language-provider";
import { SiteHeader } from "@/components/app/site-header";
import { SiteFooter } from "@/components/app/site-footer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "ISO 27001 Lab",
    template: "%s | ISO 27001 Lab",
  },
  description:
    "A bilingual interactive learning platform for practical ISO/IEC 27001 understanding in English and French.",
};

async function getInitialEmail() {
  if (!isSupabaseConfigured) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    return user?.email ?? null;
  } catch {
    return null;
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialEmail = await getInitialEmail();

  return (
    <html lang="en">
      <body className="dark">
        <LanguageProvider>
          <div className="lab-shell">
            <a className="lab-skip-link" href="#workspace-content"><LocalizedInline value={{en:"Skip to content",fr:"Aller au contenu"}} /></a>
            <SiteHeader initialEmail={initialEmail} />
            <div className="lab-main" id="workspace-content" tabIndex={-1}>{children}<SiteFooter /></div>
          </div>
          <Toaster richColors position="top-right" />
        </LanguageProvider>
      </body>
    </html>
  );
}
