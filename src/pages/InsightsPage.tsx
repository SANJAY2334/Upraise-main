import { useEffect } from "react";
import { InsightsSection } from "../features/blog";
import { usePublicContent } from "../shared/hooks";
import { applySeo } from "../shared/utils";

export default function InsightsPage() {
  const { insightsData, contentLoading } = usePublicContent();

  useEffect(() => {
    applySeo({
      title: "Insights | UPRISE",
      description: "Editorial perspectives on brand authority, event media, and strategic leadership."
    });
  }, []);

  return (
    <main id="main-content" className="min-h-[calc(100vh-80px)] pt-20">
      <InsightsSection insightsData={insightsData} contentLoading={contentLoading} />
    </main>
  );
}
