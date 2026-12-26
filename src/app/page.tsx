import type { Metadata } from "next";
import { publicPageMetadata } from "@/lib/seo";
import { HomePageShell } from "@/components/app/homepage-shell";

export const metadata: Metadata = publicPageMetadata("/");

export default function HomePage() {
  return <HomePageShell />;
}
