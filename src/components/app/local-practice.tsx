"use client";
import { useSyncExternalStore, type ReactNode } from "react";
import { LocalizedInline } from "@/components/app/localized-inline";
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

// Studios restore browser-only state in their initializers and some autosave.
// Mount only after hydration so server defaults cannot overwrite saved work.
export function LocalPractice({ children }: { children: ReactNode }) {
  const ready = useSyncExternalStore(subscribe, clientReady, serverReady);
  return ready ? children : <div role="status" className="lab-panel p-5 text-sm text-muted-foreground"><LocalizedInline value={{en:"Loading your local practice workspace…",fr:"Chargement de votre espace de pratique local…"}} /></div>;
}
