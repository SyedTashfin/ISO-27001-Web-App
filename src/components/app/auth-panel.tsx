"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LogIn, LogOut, Mail, ShieldEllipsis } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { LocalizedInline } from "@/components/app/localized-inline";
import { withBasePath } from "@/lib/base-path";

type AuthPanelProps = {
  initialEmail?: string | null;
};

export function AuthPanel({ initialEmail }: AuthPanelProps) {
  const [email, setEmail] = useState(initialEmail ?? "");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const summary = useMemo(() => {
    if (!isSupabaseConfigured) {
      return "Guest mode";
    }

    return initialEmail ? initialEmail : "Save progress";
  }, [initialEmail]);

  async function handleSendMagicLink() {
    if (!email) {
      toast.error("Enter an email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const redirectTo = `${window.location.origin}${withBasePath("/auth/callback")}?next=${encodeURIComponent(pathname)}`;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: redirectTo,
        },
      });

      if (error) {
        throw error;
      }

      toast.success("Magic link sent. Check your inbox.");
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to send the magic link.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSignOut() {
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      toast.success("Signed out.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign out.");
    }
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="inline-flex items-center gap-2 rounded-md border border-dashed border-border bg-card px-3 py-2 text-sm text-[#c1c3ca]">
        <ShieldEllipsis className="size-4 text-muted-foreground" />
        <LocalizedInline value={{en:"Guest mode",fr:"Mode invité"}} />
      </div>
    );
  }

  if (initialEmail) {
    return (
      <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm shadow-none">
        <span className="max-w-40 truncate text-[#c1c3ca]">{summary}</span>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className="rounded-md px-2 text-[#c1c3ca] hover:bg-muted"
          onClick={handleSignOut}
        >
          <LogOut className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogTrigger render={<Button className="rounded-md" variant="outline" size="sm" />}>
        <LogIn className="size-4" />
        Save progress
      </DialogTrigger>
      <DialogContent className="max-w-md rounded-md border-border bg-card p-6">
        <DialogHeader>
          <DialogTitle>Sign in with magic link</DialogTitle>
          <DialogDescription>
            Use Supabase authentication to keep quiz results and simulations attached to your account.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <label className="text-sm font-medium text-[#c1c3ca]" htmlFor="email">
            Email address
          </label>
          <div className="flex gap-2">
            <Input
              id="email"
              type="email"
              value={email}
              placeholder="you@example.com"
              onChange={(event) => setEmail(event.target.value)}
            />
            <Button type="button" disabled={isSubmitting} onClick={handleSendMagicLink}>
              <Mail className="size-4" />
              Send
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            The app still works in guest mode, but Supabase-backed progress will only sync after sign-in.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
