import { useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { ContactSection } from "../features/contact";
import { usePublicContent } from "../shared/hooks";
import { submitContact } from "../shared/services";
import { applySeo } from "../shared/utils";

export default function ContactPage() {
  const mutation = useMutation({ mutationFn: submitContact });
  const { services } = usePublicContent();

  useEffect(() => {
    applySeo({
      title: "Contact | UPRISE",
      description: "Start a mandate or strategic conversation with the UPRISE advisory team."
    });
  }, []);

  return (
    <main id="main-content" className="min-h-[calc(100vh-80px)] pt-20">
      <ContactSection services={services} mutation={mutation} />
    </main>
  );
}
