"use client";

import { Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguageMode } from "@/components/app/language-provider";
import { cn } from "@/lib/utils";

export function LanguageToggle({ className }: { className?: string }) {
  const { mode, setMode } = useLanguageMode();

  const nextMode = mode === "en" ? "fr" : "en";
  const label = mode === "en" ? "FR" : "EN";

  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      className={cn(
        "gap-2 rounded-md border-border bg-card px-3.5 text-xs font-semibold text-[#c1c3ca]  hover:bg-card hover:text-foreground",
        className,
      )}
      onClick={() => setMode(nextMode)}
      aria-label={`Switch to ${nextMode === "en" ? "English" : "French"}`}
    >
      <Globe className="size-3.5" />
      {label}
    </Button>
  );
}
