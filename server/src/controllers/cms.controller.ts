import type { NextFunction, Request, Response } from "express";
import type { CmsService } from "../services/cms.service.js";

export class CmsController {
  constructor(private cmsService: CmsService) {}

  // Case Studies
  getCaseStudies = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const search = req.query.search ? String(req.query.search) : undefined;
      const data = await this.cmsService.getCaseStudies({ search, page });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  createCaseStudy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.createCaseStudy({ data: req.body, userId: req.user?.id });
      res.status(201).json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  updateCaseStudy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.updateCaseStudy({
        id: String(req.params.id),
        data: req.body,
        userId: req.user?.id
      });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  deleteCaseStudy = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cmsService.deleteCaseStudy({ id: String(req.params.id), userId: req.user?.id });
      res.json({ success: true, data: { ok: true }, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  // Clients
  getClients = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const search = req.query.search ? String(req.query.search) : undefined;
      const data = await this.cmsService.getClients({ search, page });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  createClient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.createClient({ data: req.body, userId: req.user?.id });
      res.status(201).json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  updateClient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.updateClient({
        id: String(req.params.id),
        data: req.body,
        userId: req.user?.id
      });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  deleteClient = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cmsService.deleteClient({ id: String(req.params.id), userId: req.user?.id });
      res.json({ success: true, data: { ok: true }, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  // Testimonials
  getTestimonials = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const search = req.query.search ? String(req.query.search) : undefined;
      const data = await this.cmsService.getTestimonials({ search, page });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  createTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.createTestimonial({ data: req.body, userId: req.user?.id });
      res.status(201).json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  updateTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.updateTestimonial({
        id: String(req.params.id),
        data: req.body,
        userId: req.user?.id
      });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  deleteTestimonial = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cmsService.deleteTestimonial({ id: String(req.params.id), userId: req.user?.id });
      res.json({ success: true, data: { ok: true }, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  // Blogs / Insights
  getBlogs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const search = req.query.search ? String(req.query.search) : undefined;
      const data = await this.cmsService.getBlogs({ search, page });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  createBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.createBlog({ data: req.body, userId: req.user?.id });
      res.status(201).json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  updateBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.updateBlog({
        id: String(req.params.id),
        data: req.body,
        userId: req.user?.id
      });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  deleteBlog = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await this.cmsService.deleteBlog({ id: String(req.params.id), userId: req.user?.id });
      res.json({ success: true, data: { ok: true }, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  // Founder Profile
  getFounder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.getFounder();
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };

  saveFounder = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const data = await this.cmsService.saveFounder({ data: req.body, userId: req.user?.id });
      res.json({ success: true, data, requestId: req.id });
    } catch (error) {
      next(error);
    }
  };
}
