import type { Metadata } from "next";

import { AiCoachClient } from "@/components/ai/ai-coach-client";

export const metadata: Metadata = {
  title: "AI Coach",
  description: "Ask questions grounded in AlgoNotes documentation or get a personalized DSA study plan.",
  alternates: { canonical: "/ai-coach" },
};

export default function AiCoachPage() {
  return <AiCoachClient />;
}
