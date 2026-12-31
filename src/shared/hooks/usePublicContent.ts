import { useQuery } from "@tanstack/react-query";
import {
  staticServices,
  staticTimeline,
  staticHighlights,
  staticClients,
  staticCaseStudies,
  staticTestimonials,
  staticInsights
} from "../constants";
import { fetchPublicContent } from "../services";
import type { ApiService, ApiCaseStudy, ApiTestimonial, ApiBlog } from "../services";

export function usePublicContent() {
  const { data: content, isLoading: contentLoading } = useQuery({
    queryKey: ["public-content"],
    queryFn: fetchPublicContent,
    staleTime: 1000 * 60 * 5,
    retry: 1
  });

  const services: {
    title: string;
    slug: string;
    summary?: string;
    description?: string;
    deliverables: string[];
    benefits: string[];
    icon?: React.ElementType;
    story?: string;
    relatedCase?: string;
    successStories?: string[];
  }[] = content?.services?.length
    ? content.services.map((s: ApiService) => ({ ...s, summary: s.description }))
    : staticServices;

  const caseStudiesData: Array<Partial<ApiCaseStudy> & { image?: string }> = content?.caseStudies?.length
    ? content.caseStudies
    : staticCaseStudies.map((cs) => ({
        title: cs.title,
        category: cs.category,
        clientName: cs.client,
        challenge: cs.narrative,
        results: cs.metrics,
        image: cs.image
      }));

  const testimonialData: Partial<ApiTestimonial>[] = content?.testimonials?.length
    ? content.testimonials
    : staticTestimonials;

  const insightsData: Partial<ApiBlog>[] = content?.blogs?.length
    ? content.blogs
    : staticInsights.map((i) => ({ title: i.title, excerpt: i.excerpt, readTime: i.readTime }));

  const clientNames: string[] = content?.clients?.length ? content.clients.map((c) => c.name) : staticClients;

  const founderTimeline = content?.founder?.timeline?.length ? content.founder.timeline : staticTimeline;
  const founderHighlights = content?.founder?.highlights?.length
    ? content.founder.highlights.map((h) => `${h.value} ${h.label}`)
    : staticHighlights;

  return {
    content,
    contentLoading,
    services,
    caseStudiesData,
    testimonialData,
    insightsData,
    clientNames,
    founderTimeline,
    founderHighlights
  };
}
