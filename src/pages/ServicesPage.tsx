import { useEffect } from "react";
import { ServicesSection } from "../features/services";
import { usePublicContent } from "../shared/hooks";
import { applySeo } from "../shared/utils";

export default function ServicesPage() {
  const { services, contentLoading } = usePublicContent();

  useEffect(() => {
    applySeo({
      title: "Services | UPRISE",
      description: "Strategic consulting, executive advisory, event media, and campaign services by UPRISE."
    });
  }, []);

  return (
    <main id="main-content" className="min-h-[calc(100vh-80px)] pt-20">
      <ServicesSection services={services} contentLoading={contentLoading} />
    </main>
  );
}
