import type { CaseStudy, Client, Prisma, Testimonial } from "@prisma/client";
import type { BlogWithRelations, FounderWithRelations, ICmsRepository } from "../repositories/cms.repository.js";
import type {
  BlogDTO,
  CaseStudyDTO,
  ClientDTO,
  FounderProfileDTO,
  PaginatedResponseDTO,
  TestimonialDTO
} from "../shared/types.js";
import { writeAuditLog } from "./audit.js";

export class CmsService {
  private readonly limit = 20;

  constructor(
    private cmsRepo: ICmsRepository,
    private auditLog = writeAuditLog
  ) {}

  // Case Studies
  async getCaseStudies(params: {
    search?: string | undefined;
    page: number;
  }): Promise<PaginatedResponseDTO<CaseStudyDTO>> {
    const page = Math.max(1, params.page);
    const skip = (page - 1) * this.limit;
    const [rows, total] = await Promise.all([
      this.cmsRepo.findCaseStudies({ search: params.search, skip, take: this.limit }),
      this.cmsRepo.countCaseStudies({ search: params.search })
    ]);
    return { data: rows.map((r) => this.toCaseStudyDTO(r)), total, page, limit: this.limit };
  }

  async createCaseStudy(params: {
    data: Prisma.CaseStudyCreateInput;
    userId?: string | undefined;
  }): Promise<CaseStudyDTO> {
    const row = await this.cmsRepo.createCaseStudy(params.data);
    await this.auditLog({
      userId: params.userId,
      action: "CASE_STUDY_CREATED",
      entity: "case_studies",
      entityId: row.id
    });
    return this.toCaseStudyDTO(row);
  }

  async updateCaseStudy(params: {
    id: string;
    data: Prisma.CaseStudyUpdateInput;
    userId?: string | undefined;
  }): Promise<CaseStudyDTO> {
    const row = await this.cmsRepo.updateCaseStudy(params.id, params.data);
    await this.auditLog({
      userId: params.userId,
      action: "CASE_STUDY_UPDATED",
      entity: "case_studies",
      entityId: row.id
    });
    return this.toCaseStudyDTO(row);
  }

  async deleteCaseStudy(params: { id: string; userId?: string | undefined }): Promise<void> {
    await this.cmsRepo.deleteCaseStudy(params.id);
    await this.auditLog({
      userId: params.userId,
      action: "CASE_STUDY_DELETED",
      entity: "case_studies",
      entityId: params.id
    });
  }

  // Clients
  async getClients(params: { search?: string | undefined; page: number }): Promise<PaginatedResponseDTO<ClientDTO>> {
    const page = Math.max(1, params.page);
    const skip = (page - 1) * this.limit;
    const [rows, total] = await Promise.all([
      this.cmsRepo.findClients({ search: params.search, skip, take: this.limit }),
      this.cmsRepo.countClients({ search: params.search })
    ]);
    return { data: rows.map((r) => this.toClientDTO(r)), total, page, limit: this.limit };
  }

  async createClient(params: { data: Prisma.ClientCreateInput; userId?: string | undefined }): Promise<ClientDTO> {
    const row = await this.cmsRepo.createClient(params.data);
    await this.auditLog({ userId: params.userId, action: "CLIENT_CREATED", entity: "clients", entityId: row.id });
    return this.toClientDTO(row);
  }

  async updateClient(params: {
    id: string;
    data: Prisma.ClientUpdateInput;
    userId?: string | undefined;
  }): Promise<ClientDTO> {
    const row = await this.cmsRepo.updateClient(params.id, params.data);
    await this.auditLog({ userId: params.userId, action: "CLIENT_UPDATED", entity: "clients", entityId: row.id });
    return this.toClientDTO(row);
  }

  async deleteClient(params: { id: string; userId?: string | undefined }): Promise<void> {
    await this.cmsRepo.deleteClient(params.id);
    await this.auditLog({ userId: params.userId, action: "CLIENT_DELETED", entity: "clients", entityId: params.id });
  }

  // Testimonials
  async getTestimonials(params: {
    search?: string | undefined;
    page: number;
  }): Promise<PaginatedResponseDTO<TestimonialDTO>> {
    const page = Math.max(1, params.page);
    const skip = (page - 1) * this.limit;
    const [rows, total] = await Promise.all([
      this.cmsRepo.findTestimonials({ search: params.search, skip, take: this.limit }),
      this.cmsRepo.countTestimonials({ search: params.search })
    ]);
    return { data: rows.map((r) => this.toTestimonialDTO(r)), total, page, limit: this.limit };
  }

  async createTestimonial(params: {
    data: Prisma.TestimonialCreateInput;
    userId?: string | undefined;
  }): Promise<TestimonialDTO> {
    const row = await this.cmsRepo.createTestimonial(params.data);
    await this.auditLog({
      userId: params.userId,
      action: "TESTIMONIAL_CREATED",
      entity: "testimonials",
      entityId: row.id
    });
    return this.toTestimonialDTO(row);
  }

  async updateTestimonial(params: {
    id: string;
    data: Prisma.TestimonialUpdateInput;
    userId?: string | undefined;
  }): Promise<TestimonialDTO> {
    const row = await this.cmsRepo.updateTestimonial(params.id, params.data);
    await this.auditLog({
      userId: params.userId,
      action: "TESTIMONIAL_UPDATED",
      entity: "testimonials",
      entityId: row.id
    });
    return this.toTestimonialDTO(row);
  }

  async deleteTestimonial(params: { id: string; userId?: string | undefined }): Promise<void> {
    await this.cmsRepo.deleteTestimonial(params.id);
    await this.auditLog({
      userId: params.userId,
      action: "TESTIMONIAL_DELETED",
      entity: "testimonials",
      entityId: params.id
    });
  }

  // Blogs / Insights
  async getBlogs(params: { search?: string | undefined; page: number }): Promise<PaginatedResponseDTO<BlogDTO>> {
    const page = Math.max(1, params.page);
    const skip = (page - 1) * this.limit;
    const [rows, total] = await Promise.all([
      this.cmsRepo.findBlogs({ search: params.search, skip, take: this.limit }),
      this.cmsRepo.countBlogs({ search: params.search })
    ]);
    return { data: rows.map((r) => this.toBlogDTO(r)), total, page, limit: this.limit };
  }

  async createBlog(params: {
    data: {
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      readTime: string;
      authorName: string;
      categoryName: string;
      isFeatured: boolean;
      isPublished: boolean;
    };
    userId?: string | undefined;
  }): Promise<BlogDTO> {
    const row = await this.cmsRepo.createBlog(params.data);
    await this.auditLog({ userId: params.userId, action: "BLOG_CREATED", entity: "blogs", entityId: row.id });
    return this.toBlogDTO(row);
  }

  async updateBlog(params: {
    id: string;
    data: Partial<{
      title: string;
      slug: string;
      excerpt: string;
      content: string;
      readTime: string;
      authorName: string;
      categoryName: string;
      isFeatured: boolean;
      isPublished: boolean;
    }>;
    userId?: string | undefined;
  }): Promise<BlogDTO> {
    const row = await this.cmsRepo.updateBlog(params.id, params.data);
    await this.auditLog({ userId: params.userId, action: "BLOG_UPDATED", entity: "blogs", entityId: row.id });
    return this.toBlogDTO(row);
  }

  async deleteBlog(params: { id: string; userId?: string | undefined }): Promise<void> {
    await this.cmsRepo.deleteBlog(params.id);
    await this.auditLog({ userId: params.userId, action: "BLOG_DELETED", entity: "blogs", entityId: params.id });
  }

  // Founder Profile
  async getFounder(): Promise<FounderProfileDTO | null> {
    const row = await this.cmsRepo.findFounder();
    return row ? this.toFounderDTO(row) : null;
  }

  async saveFounder(params: {
    data: {
      name: string;
      title: string;
      biography: string;
      leadershipPhilosophy: string;
      industriesServed: string[];
      strategicExpertise: string[];
      achievements: string[];
      clientImpact: string;
      professionalSummary: string;
      timeline: Array<{ year: string; title: string; detail: string }>;
      highlights: Array<{ label: string; value: string }>;
    };
    userId?: string | undefined;
  }): Promise<FounderProfileDTO> {
    const row = await this.cmsRepo.saveFounder(params.data);
    await this.auditLog({
      userId: params.userId,
      action: "FOUNDER_UPDATED",
      entity: "founder_profile",
      entityId: row.id
    });
    return this.toFounderDTO(row);
  }

  // Mappers
  private toCaseStudyDTO(r: CaseStudy): CaseStudyDTO {
    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      category: r.category,
      clientName: r.clientName,
      challenge: r.challenge,
      strategy: r.strategy,
      execution: r.execution,
      results: r.results,
      metrics: (r.metrics as Record<string, string>) ?? null,
      isFeatured: r.isFeatured,
      isPublished: r.isPublished
    };
  }

  private toClientDTO(r: Client): ClientDTO {
    return {
      id: r.id,
      name: r.name,
      industry: r.industry,
      website: r.website ?? null,
      isPublished: r.isPublished
    };
  }

  private toTestimonialDTO(r: Testimonial): TestimonialDTO {
    return {
      id: r.id,
      quote: r.quote,
      name: r.name,
      title: r.title ?? null,
      company: r.company ?? null,
      rating: r.rating,
      isPublished: r.isPublished
    };
  }

  private toBlogDTO(r: BlogWithRelations): BlogDTO {
    return {
      id: r.id,
      title: r.title,
      slug: r.slug,
      excerpt: r.excerpt,
      content: r.content,
      readTime: r.readTime,
      authorName: r.authorName,
      isFeatured: r.isFeatured,
      isPublished: r.isPublished,
      publishedAt: r.publishedAt ? r.publishedAt.toISOString() : null,
      category: { name: r.category.name, slug: r.category.slug },
      tags: r.tags.map((t) => ({ name: t.name, slug: t.slug }))
    };
  }

  private toFounderDTO(r: FounderWithRelations): FounderProfileDTO {
    return {
      id: r.id,
      name: r.name,
      title: r.title,
      biography: r.biography,
      leadershipPhilosophy: r.leadershipPhilosophy,
      industriesServed: r.industriesServed,
      strategicExpertise: r.strategicExpertise,
      achievements: r.achievements,
      professionalSummary: r.professionalSummary,
      clientImpact: r.clientImpact,
      portraitMedia: r.portraitMedia
        ? {
            id: r.portraitMedia.id,
            publicId: r.portraitMedia.publicId,
            url: r.portraitMedia.url,
            resourceType: r.portraitMedia.resourceType,
            format: r.portraitMedia.format ?? null,
            bytes: r.portraitMedia.bytes ?? null,
            width: r.portraitMedia.width ?? null,
            height: r.portraitMedia.height ?? null,
            alt: r.portraitMedia.alt ?? null,
            createdAt: r.portraitMedia.createdAt.toISOString()
          }
        : null,
      timeline: r.timeline.map((t) => ({ year: t.year, title: t.title, detail: t.detail })),
      highlights: r.highlights.map((h) => ({ label: h.label, value: h.value }))
    };
  }
}
