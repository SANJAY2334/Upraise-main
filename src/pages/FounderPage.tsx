import { useEffect } from "react";
import { FounderSection } from "../features/home";
import { usePublicContent } from "../shared/hooks";
import { applySeo } from "../shared/utils";

export default function FounderPage() {
  const { content, contentLoading, founderTimeline, founderHighlights } = usePublicContent();

  useEffect(() => {
    applySeo({
      title: "Founder | UPRISE",
      description: "Leadership profile, career timeline, and strategic philosophy behind UPRISE."
    });
  }, []);

  return (
    <main id="main-content" className="min-h-[calc(100vh-80px)] pt-20">
      <FounderSection
        content={content}
        contentLoading={contentLoading}
        founderTimeline={founderTimeline}
        founderHighlights={founderHighlights}
      />
    </main>
  );
}
