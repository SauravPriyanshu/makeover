import { Router } from 'express';
import type { Env } from '../env.js';
import { createPublicController } from '../controllers/public.controller.js';
import { createRateLimiters } from '../middleware/rateLimit.js';

export function createPublicRouter(env: Env): Router {
  const router = Router();
  const controller = createPublicController(env);
  const { enquiryLimiter, uploadSignLimiter } = createRateLimiters(env.NODE_ENV === 'test');

  router.get('/looks', controller.getLooks);
  router.get('/looks/:slug', controller.getLookBySlug);
  router.get('/services', controller.getServices);
  router.get('/packages', controller.getPackages);
  router.get('/courses', controller.getCourses);
  router.get('/testimonials', controller.getTestimonials);
  router.get('/settings', controller.getSettings);
  router.post('/enquiries', enquiryLimiter, controller.createEnquiry);
  router.post('/uploads/sign', uploadSignLimiter, controller.signUpload);

  return router;
}
