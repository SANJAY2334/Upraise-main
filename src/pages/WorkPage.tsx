import { useEffect } from "react";
import { PortfolioSection } from "../features/portfolio";
import { usePublicContent } from "../shared/hooks";
import { applySeo } from "../shared/utils";

export default function WorkPage() {
  const { clientNames, caseStudiesData, testimonialData, contentLoading } = usePublicContent();

  useEffect(() => {
    applySeo({
      title: "Work & Case Studies | UPRISE",
      description: "Selected mandates, client impact stories, and executive testimonials from UPRISE."
    });
  }, []);

  return (
    <main id="main-content" className="min-h-[calc(100vh-80px)] pt-20">
      <PortfolioSection
        clientNames={clientNames}
        caseStudiesData={caseStudiesData}
        testimonialData={testimonialData}
        contentLoading={contentLoading}
      />
    </main>
  );
}
