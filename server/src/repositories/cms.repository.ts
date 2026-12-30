import type {
  Blog,
  BlogCategory,
  BlogTag,
  CaseStudy,
  Client,
  FounderHighlight,
  FounderProfile,
  FounderTimeline,
  MediaAsset,
  Prisma,
  Testimonial
} from "@prisma/client";
import { prisma } from "../prisma.js";

export type BlogWithRelations = Blog & {
  category: BlogCategory;
  tags: BlogTag[];
};

export type FounderWithRelations = FounderProfile & {
  portraitMedia: MediaAsset | null;
  timeline: FounderTimeline[];
  highlights: FounderHighlight[];
};

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "general"
  );
}

export interface ICmsRepository {
  // Case Studies
  findCaseStudies(params: { search?: string | undefined; skip: number; take: number }): Promise<CaseStudy[]>;
  countCaseStudies(params: { search?: string | undefined }): Promise<number>;
  createCaseStudy(data: Prisma.CaseStudyCreateInput): Promise<CaseStudy>;
  updateCaseStudy(id: string, data: Prisma.CaseStudyUpdateInput): Promise<CaseStudy>;
  deleteCaseStudy(id: string): Promise<void>;

  // Clients
  findClients(params: { search?: string | undefined; skip: number; take: number }): Promise<Client[]>;
  countClients(params: { search?: string | undefined }): Promise<number>;
  createClient(data: Prisma.ClientCreateInput): Promise<Client>;
  updateClient(id: string, data: Prisma.ClientUpdateInput): Promise<Client>;
  deleteClient(id: string): Promise<void>;

  // Testimonials
  findTestimonials(params: { search?: string | undefined; skip: number; take: number }): Promise<Testimonial[]>;
  countTestimonials(params: { search?: string | undefined }): Promise<number>;
  createTestimonial(data: Prisma.TestimonialCreateInput): Promise<Testimonial>;
  updateTestimonial(id: string, data: Prisma.TestimonialUpdateInput): Promise<Testimonial>;
  deleteTestimonial(id: string): Promise<void>;

  // Blogs / Insights
  findBlogs(params: { search?: string | undefined; skip: number; take: number }): Promise<BlogWithRelations[]>;
  countBlogs(params: { search?: string | undefined }): Promise<number>;
  createBlog(data: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    readTime: string;
    authorName: string;
    categoryName: string;
    isFeatured: boolean;
    isPublished: boolean;
    publishedAt?: Date | null;
  }): Promise<BlogWithRelations>;
  updateBlog(
    id: string,
    data: {
      title?: string;
      slug?: string;
      excerpt?: string;
      content?: string;
      readTime?: string;
      authorName?: string;
      categoryName?: string;
      isFeatured?: boolean;
      isPublished?: boolean;
      publishedAt?: Date | null;
    }
  ): Promise<BlogWithRelations>;
  deleteBlog(id: string): Promise<void>;

  // Founder Profile
  findFounder(): Promise<FounderWithRelations | null>;
  saveFounder(data: {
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
  }): Promise<FounderWithRelations>;
}

export class CmsRepository implements ICmsRepository {
  constructor(private prismaClient = prisma) {}

  // Case Studies
  async findCaseStudies(params: { search?: string | undefined; skip: number; take: number }): Promise<CaseStudy[]> {
    const where = params.search ? { title: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.caseStudy.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take
    });
  }

  async countCaseStudies(params: { search?: string | undefined }): Promise<number> {
    const where = params.search ? { title: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.caseStudy.count({ where });
  }

  async createCaseStudy(data: Prisma.CaseStudyCreateInput): Promise<CaseStudy> {
    return this.prismaClient.caseStudy.create({ data });
  }

  async updateCaseStudy(id: string, data: Prisma.CaseStudyUpdateInput): Promise<CaseStudy> {
    return this.prismaClient.caseStudy.update({ where: { id }, data });
  }

  async deleteCaseStudy(id: string): Promise<void> {
    await this.prismaClient.caseStudy.delete({ where: { id } });
  }

  // Clients
  async findClients(params: { search?: string | undefined; skip: number; take: number }): Promise<Client[]> {
    const where = params.search ? { name: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.client.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take
    });
  }

  async countClients(params: { search?: string | undefined }): Promise<number> {
    const where = params.search ? { name: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.client.count({ where });
  }

  async createClient(data: Prisma.ClientCreateInput): Promise<Client> {
    return this.prismaClient.client.create({ data });
  }

  async updateClient(id: string, data: Prisma.ClientUpdateInput): Promise<Client> {
    return this.prismaClient.client.update({ where: { id }, data });
  }

  async deleteClient(id: string): Promise<void> {
    await this.prismaClient.client.delete({ where: { id } });
  }

  // Testimonials
  async findTestimonials(params: { search?: string | undefined; skip: number; take: number }): Promise<Testimonial[]> {
    const where = params.search ? { name: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.testimonial.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take
    });
  }

  async countTestimonials(params: { search?: string | undefined }): Promise<number> {
    const where = params.search ? { name: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.testimonial.count({ where });
  }

  async createTestimonial(data: Prisma.TestimonialCreateInput): Promise<Testimonial> {
    return this.prismaClient.testimonial.create({ data });
  }

  async updateTestimonial(id: string, data: Prisma.TestimonialUpdateInput): Promise<Testimonial> {
    return this.prismaClient.testimonial.update({ where: { id }, data });
  }

  async deleteTestimonial(id: string): Promise<void> {
    await this.prismaClient.testimonial.delete({ where: { id } });
  }

  // Blogs / Insights
  async findBlogs(params: { search?: string | undefined; skip: number; take: number }): Promise<BlogWithRelations[]> {
    const where = params.search ? { title: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.blog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: params.skip,
      take: params.take,
      include: { category: true, tags: true }
    });
  }

  async countBlogs(params: { search?: string | undefined }): Promise<number> {
    const where = params.search ? { title: { contains: params.search, mode: "insensitive" as const } } : {};
    return this.prismaClient.blog.count({ where });
  }

  async createBlog(data: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    readTime: string;
    authorName: string;
    categoryName: string;
    isFeatured: boolean;
    isPublished: boolean;
    publishedAt?: Date | null;
  }): Promise<BlogWithRelations> {
    const catSlug = slugify(data.categoryName);
    return this.prismaClient.blog.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        readTime: data.readTime,
        authorName: data.authorName,
        isFeatured: data.isFeatured,
        isPublished: data.isPublished,
        publishedAt: data.isPublished ? (data.publishedAt ?? new Date()) : null,
        category: {
          connectOrCreate: {
            where: { slug: catSlug },
            create: { name: data.categoryName, slug: catSlug }
          }
        }
      },
      include: { category: true, tags: true }
    });
  }

  async updateBlog(
    id: string,
    data: {
      title?: string;
      slug?: string;
      excerpt?: string;
      content?: string;
      readTime?: string;
      authorName?: string;
      categoryName?: string;
      isFeatured?: boolean;
      isPublished?: boolean;
      publishedAt?: Date | null;
    }
  ): Promise<BlogWithRelations> {
    const updateData: Prisma.BlogUpdateInput = {};
    if (data.title !== undefined) updateData.title = data.title;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.excerpt !== undefined) updateData.excerpt = data.excerpt;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.readTime !== undefined) updateData.readTime = data.readTime;
    if (data.authorName !== undefined) updateData.authorName = data.authorName;
    if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;
    if (data.isPublished !== undefined) {
      updateData.isPublished = data.isPublished;
      updateData.publishedAt = data.isPublished ? (data.publishedAt ?? new Date()) : null;
    }
    if (data.categoryName !== undefined) {
      const catSlug = slugify(data.categoryName);
      updateData.category = {
        connectOrCreate: {
          where: { slug: catSlug },
          create: { name: data.categoryName, slug: catSlug }
        }
      };
    }

    return this.prismaClient.blog.update({
      where: { id },
      data: updateData,
      include: { category: true, tags: true }
    });
  }

  async deleteBlog(id: string): Promise<void> {
    await this.prismaClient.blog.delete({ where: { id } });
  }

  // Founder Profile
  async findFounder(): Promise<FounderWithRelations | null> {
    return this.prismaClient.founderProfile.findFirst({
      include: {
        portraitMedia: true,
        timeline: { orderBy: { sortOrder: "asc" } },
        highlights: { orderBy: { sortOrder: "asc" } }
      }
    });
  }

  async saveFounder(data: {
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
  }): Promise<FounderWithRelations> {
    const existing = await this.prismaClient.founderProfile.findFirst();

    return this.prismaClient.$transaction(async (tx) => {
      const baseData = {
        name: data.name,
        title: data.title,
        biography: data.biography,
        leadershipPhilosophy: data.leadershipPhilosophy,
        industriesServed: data.industriesServed,
        strategicExpertise: data.strategicExpertise,
        achievements: data.achievements,
        clientImpact: data.clientImpact,
        professionalSummary: data.professionalSummary
      };

      const profile = existing
        ? await tx.founderProfile.update({ where: { id: existing.id }, data: baseData })
        : await tx.founderProfile.create({ data: { ...baseData, companiesWorkedWith: [] } });

      await tx.founderTimeline.deleteMany({ where: { founderId: profile.id } });
      if (data.timeline.length > 0) {
        await tx.founderTimeline.createMany({
          data: data.timeline.map((t, index) => ({
            founderId: profile.id,
            year: t.year,
            title: t.title,
            detail: t.detail,
            sortOrder: index + 1
          }))
        });
      }

      await tx.founderHighlight.deleteMany({ where: { founderId: profile.id } });
      if (data.highlights.length > 0) {
        await tx.founderHighlight.createMany({
          data: data.highlights.map((h, index) => ({
            founderId: profile.id,
            label: h.label,
            value: h.value,
            sortOrder: index + 1
          }))
        });
      }

      return tx.founderProfile.findUniqueOrThrow({
        where: { id: profile.id },
        include: {
          portraitMedia: true,
          timeline: { orderBy: { sortOrder: "asc" } },
          highlights: { orderBy: { sortOrder: "asc" } }
        }
      });
    });
  }
}
