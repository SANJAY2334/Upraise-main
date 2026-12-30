import { Router } from "express";
import { z } from "zod";
import { AdminController } from "../controllers/admin.controller.js";
import { CmsController } from "../controllers/cms.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { AdminRepository } from "../repositories/admin.repository.js";
import { CmsRepository } from "../repositories/cms.repository.js";
import { AdminService } from "../services/admin.service.js";
import { CmsService } from "../services/cms.service.js";

const statusSchema = z.object({
  status: z.enum(["NEW", "CONTACTED", "DISCUSSION", "PROPOSAL_SENT", "CONVERTED", "CLOSED"])
});

const serviceSchema = z.object({
  title: z.string().min(2).max(120),
  slug: z.string().min(2).max(120),
  description: z.string().min(2).max(2000),
  deliverables: z.array(z.string()).default([]),
  benefits: z.array(z.string()).default([]),
  successStories: z.array(z.string()).default([]),
  isPublished: z.boolean().default(false),
  sortOrder: z.number().int().default(0)
});

const projectSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200),
  category: z.string().min(2).max(100),
  clientName: z.string().min(2).max(200),
  story: z.string().min(2).max(5000),
  results: z.array(z.string()).default([]),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false)
});

const caseStudySchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200),
  category: z.string().min(2).max(100),
  clientName: z.string().min(2).max(200),
  challenge: z.string().min(2).max(5000),
  strategy: z.string().min(2).max(5000),
  execution: z.string().min(2).max(5000),
  results: z.array(z.string()).default([]),
  metrics: z.record(z.string(), z.string()).default({}),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false)
});

const clientSchema = z.object({
  name: z.string().min(2).max(200),
  industry: z.string().min(2).max(120),
  website: z.string().url().nullable().optional(),
  isPublished: z.boolean().default(false)
});

const testimonialSchema = z.object({
  quote: z.string().min(5).max(2000),
  name: z.string().min(2).max(120),
  title: z.string().max(120).nullable().optional(),
  company: z.string().max(120).nullable().optional(),
  rating: z.number().int().min(1).max(5).default(5),
  isPublished: z.boolean().default(false)
});

const blogSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z.string().min(2).max(200),
  excerpt: z.string().min(5).max(1000),
  content: z.string().min(10).max(20000),
  readTime: z.string().min(1).max(40).default("5 min read"),
  authorName: z.string().min(2).max(120).default("Ravi Ganeshan"),
  categoryName: z.string().min(2).max(80).default("Insights"),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(false)
});

const founderSchema = z.object({
  name: z.string().min(2).max(120),
  title: z.string().min(2).max(200),
  biography: z.string().min(10).max(5000),
  leadershipPhilosophy: z.string().min(2).max(2000).default(""),
  industriesServed: z.array(z.string()).default([]),
  strategicExpertise: z.array(z.string()).default([]),
  achievements: z.array(z.string()).default([]),
  clientImpact: z.string().max(2000).default(""),
  professionalSummary: z.string().max(2000).default(""),
  timeline: z
    .array(
      z.object({
        year: z.string().min(1).max(20),
        title: z.string().min(1).max(200),
        detail: z.string().min(1).max(2000)
      })
    )
    .default([]),
  highlights: z
    .array(
      z.object({
        label: z.string().min(1).max(120),
        value: z.string().min(1).max(60)
      })
    )
    .default([])
});

const idParamSchema = z.object({
  id: z.string().min(1, "ID is required.")
});

const listQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1)),
  search: z.string().optional()
});

const leadsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1)),
  status: z.enum(["NEW", "CONTACTED", "DISCUSSION", "PROPOSAL_SENT", "CONVERTED", "CLOSED"]).optional()
});

const mediaQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Math.max(1, parseInt(val, 10)) : 1))
});

const adminRepository = new AdminRepository();
const adminService = new AdminService(adminRepository);
const adminController = new AdminController(adminService);

const cmsRepository = new CmsRepository();
const cmsService = new CmsService(cmsRepository);
const cmsController = new CmsController(cmsService);

export const adminRouter = Router();

// Apply auth and role protection to all routes below
adminRouter.use(requireAuth, requireRole(["ADMIN", "EDITOR"]));

// Dashboard
adminRouter.get("/dashboard", adminController.getDashboard);

// Leads
adminRouter.get("/leads", validate({ query: leadsQuerySchema }), adminController.getLeads);
adminRouter.patch(
  "/leads/:id/status",
  validate({ params: idParamSchema, body: statusSchema }),
  adminController.updateLeadStatus
);

// Contact Messages
adminRouter.get("/messages", validate({ query: listQuerySchema }), adminController.getContactMessages);
adminRouter.delete("/messages/:id", validate({ params: idParamSchema }), adminController.deleteContactMessage);

// Services
adminRouter.get("/services", validate({ query: listQuerySchema }), adminController.getServices);
adminRouter.post("/services", validate({ body: serviceSchema }), adminController.createService);
adminRouter.patch(
  "/services/:id",
  validate({ params: idParamSchema, body: serviceSchema.partial() }),
  adminController.updateService
);
adminRouter.delete("/services/:id", validate({ params: idParamSchema }), adminController.deleteService);

// Projects
adminRouter.get("/projects", validate({ query: listQuerySchema }), adminController.getProjects);
adminRouter.post("/projects", validate({ body: projectSchema }), adminController.createProject);
adminRouter.patch(
  "/projects/:id",
  validate({ params: idParamSchema, body: projectSchema.partial() }),
  adminController.updateProject
);
adminRouter.delete("/projects/:id", validate({ params: idParamSchema }), adminController.deleteProject);

// Case Studies
adminRouter.get("/case-studies", validate({ query: listQuerySchema }), cmsController.getCaseStudies);
adminRouter.post("/case-studies", validate({ body: caseStudySchema }), cmsController.createCaseStudy);
adminRouter.patch(
  "/case-studies/:id",
  validate({ params: idParamSchema, body: caseStudySchema.partial() }),
  cmsController.updateCaseStudy
);
adminRouter.delete("/case-studies/:id", validate({ params: idParamSchema }), cmsController.deleteCaseStudy);

// Clients
adminRouter.get("/clients", validate({ query: listQuerySchema }), cmsController.getClients);
adminRouter.post("/clients", validate({ body: clientSchema }), cmsController.createClient);
adminRouter.patch(
  "/clients/:id",
  validate({ params: idParamSchema, body: clientSchema.partial() }),
  cmsController.updateClient
);
adminRouter.delete("/clients/:id", validate({ params: idParamSchema }), cmsController.deleteClient);

// Testimonials
adminRouter.get("/testimonials", validate({ query: listQuerySchema }), cmsController.getTestimonials);
adminRouter.post("/testimonials", validate({ body: testimonialSchema }), cmsController.createTestimonial);
adminRouter.patch(
  "/testimonials/:id",
  validate({ params: idParamSchema, body: testimonialSchema.partial() }),
  cmsController.updateTestimonial
);
adminRouter.delete("/testimonials/:id", validate({ params: idParamSchema }), cmsController.deleteTestimonial);

// Blogs / Insights
adminRouter.get("/blogs", validate({ query: listQuerySchema }), cmsController.getBlogs);
adminRouter.post("/blogs", validate({ body: blogSchema }), cmsController.createBlog);
adminRouter.patch(
  "/blogs/:id",
  validate({ params: idParamSchema, body: blogSchema.partial() }),
  cmsController.updateBlog
);
adminRouter.delete("/blogs/:id", validate({ params: idParamSchema }), cmsController.deleteBlog);

// Founder Profile
adminRouter.get("/founder", cmsController.getFounder);
adminRouter.put("/founder", validate({ body: founderSchema }), cmsController.saveFounder);

// Media
adminRouter.get("/media", validate({ query: mediaQuerySchema }), adminController.getMediaAssets);
adminRouter.delete("/media/:id", validate({ params: idParamSchema }), adminController.deleteMediaAsset);
