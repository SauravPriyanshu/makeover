import { Router } from 'express';
import type { Env } from '../env.js';
import { createAdminController } from '../controllers/admin.controller.js';
import { createOriginGuard, createRequireAdmin } from '../middleware/auth.js';
import { createRateLimiters } from '../middleware/rateLimit.js';

export function createAdminRouter(env: Env): Router {
  const router = Router();
  const controller = createAdminController(env);
  const { loginLimiter } = createRateLimiters(env.NODE_ENV === 'test');
  const requireAdmin = createRequireAdmin();
  const originGuard = createOriginGuard(env);

  // Check Origin on all state-changing admin routes (CSRF defense)
  router.use(originGuard);

  // Auth
  router.post('/login', loginLimiter, controller.login);
  router.post('/logout', controller.logout);

  // All routes below require a valid DB-backed httpOnly admin session cookie
  router.use(requireAdmin);

  router.get('/me', controller.me);
  router.post('/change-password', controller.changePassword);
  router.post('/uploads/sign', controller.signUpload);

  // Looks / photos
  router.get('/looks', controller.listLooks);
  router.post('/looks', controller.createLook);
  router.patch('/looks/:id', controller.updateLook);
  router.delete('/looks/:id', controller.deleteLook);

  // Services
  router.get('/services', controller.listServices);
  router.patch('/services/:id', controller.updateService);

  // Packages
  router.get('/packages', controller.listPackages);
  router.patch('/packages/:id', controller.updatePackage);

  // Courses & batches
  router.get('/courses', controller.listCourses);
  router.post('/courses', controller.createCourse);
  router.patch('/courses/:id', controller.updateCourse);
  router.delete('/courses/:id', controller.deleteCourse);

  // Testimonials
  router.get('/testimonials', controller.listTestimonials);
  router.post('/testimonials', controller.createTestimonial);
  router.patch('/testimonials/:id', controller.updateTestimonial);
  router.delete('/testimonials/:id', controller.deleteTestimonial);

  // Enquiries
  router.get('/enquiries', controller.listEnquiries);
  router.patch('/enquiries/:id', controller.updateEnquiryStatus);
  router.delete('/enquiries/:id', controller.deleteEnquiry);

  // Settings
  router.get('/settings', controller.getSettings);
  router.put('/settings', controller.updateSettings);

  return router;
}
