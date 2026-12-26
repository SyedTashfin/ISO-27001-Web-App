import { LearnWorkspace } from "@/components/app/learn-workspace";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata("/learn");

export default function LearnPage() {
  return <LearnWorkspace />;
}
